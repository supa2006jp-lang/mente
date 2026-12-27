(function () {
    'use strict';
    const P=MaintenanceApp.prototype;
    const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
    // Work relative to the first pick, avoiding cancellation on large photos.
    P.photoCircleThrough=function(pts){
        if(!Array.isArray(pts)||pts.length!==3||
            !pts.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))return null;
        const [[x,y],p,q]=pts,a=p[0]-x,b=p[1]-y,c=q[0]-x,d=q[1]-y;
        const u=a*a+b*b,v=c*c+d*d,k=2*(a*d-b*c);
        if(!Number.isFinite(k)||Math.abs(k)<=Math.max(u,v)*1e-7)return null;
        const dx=(u*d-b*v)/k,dy=(a*v-u*c)/k,r=Math.hypot(dx,dy);
        if(!r||!Number.isFinite(x+dx+y+dy+r))return null;
        return {center:[x+dx,y+dy],r};
    };
    P.photoCircleReading=function(wrap,photo,diameter,scale,kind){
        const value=n=>this.photoLinkedLength(wrap,photo,n,scale);
        const d='直径 '+value(diameter),r='半径 '+value(diameter/2);
        return kind==='center'?'中心':kind==='radius'?r:kind==='diameter'?d:kind==='width'?'幅 '+value(diameter):d+'　'+r;
    };
    P.paintPhotoCenterPoint=function(g,p,u,color){
        g.save();
        for(const [ink,width] of [['#fff',4],[color,2]]){
            g.strokeStyle=ink;g.lineWidth=width*u;g.beginPath();
            g.moveTo(p[0]-7*u,p[1]);g.lineTo(p[0]+7*u,p[1]);
            g.moveTo(p[0],p[1]-7*u);g.lineTo(p[0],p[1]+7*u);g.stroke();
        }
        g.restore();
    };
    P.photoThreePointEditor=function(ui){
        const {app,body,wraps,selected,wrapOf,photoName,select,row,button,hint,primary,say,commit}=ui;
        if(!wraps.length)return hint(body,'写真を開いてください。');
        const top=row(body);
        const pick=select(top,'対象の写真',wraps.map(photoName),Math.max(0,selected[0]?wraps.indexOf(wrapOf(selected[0])):0));
        const style=select(top,'円に表示する値',['直径と半径','直径','半径','中心のみ','円のみ']);
        const mode=()=>['both','diameter','radius','center','none'][+style.value];
        const color=app.photoEditorColor(ui,top,'円の色');
        const bar=row(body),undo=button(bar,'1点戻す',()=>{cancel();pts.pop();active=null;view.draw();},'circle-back');
        const clear=button(bar,'やり直す',()=>{cancel();pts=[];active=null;view.draw();},'circle-reset');
        const steps=[0,1,2].map(i=>button(bar,(i+1)+'点目',()=>{if(!drag){active=i;view.draw();}},'circle-point-'+i));
        hint(body,'円周の離れた3か所を押します。点はドラッグで調整できます。点の番号を選んで置き直すこともできます。実寸は「寸法測定」の基準と同じ平面上での目安です。');
        let wrap,pts=[],drag,active,scale,record;
        const view=app.photoStudioCanvas(ui,'円周上の3点を指定',paint);
        const apply=primary('円を追加',()=>{
            if(!record||drag||!view.ready||apply.disabled)return;
            commit(()=>app.photoCreateMany(wrap,[record]),'3点を通る円を追加しました',true);
        },'circle-apply');
        function paint({ctx:g,scene,unit:u}){
            const {photo:r}=scene;
            record=null;apply.disabled=true;
            undo.disabled=clear.disabled=!pts.length;
            steps.forEach((btn,i)=>{
                btn.disabled=i>pts.length;
                btn.setAttribute('aria-pressed',String(i===(active??pts.length)));
            });
            const circle=app.photoCircleThrough(pts);
            let message=pts.length===3?'3点が直線に近すぎます。1点をずらしてください。':(active??pts.length)+1+'点目を円周上に置いてください。';
            if(circle){
                const {center:p,r:radius}=circle,[x,y]=p;
                if(x<r.x||x>r.x+r.width||y<r.y||y>r.y+r.height)message='円の中心が写真の外です。3点を調整してください。';
                else if(radius*2<12||radius*2>3500)message='描ける円の大きさを超えています。点の間隔を調整してください。';
                else{
                    const a=[x-radius,y],z=[x+radius,y],kind=mode();
                    const reading=k=>app.photoCircleReading(wrap,r,radius*2,scale,k);
                    const data=app.photoMeasureMark('diameter',[a,z],scene,reading(kind));
                    if(data){
                        if(kind==='none'){delete data.measureKind;delete data.measureText;}
                        else data.circleReading=kind;
                        record={...data,color:color.value};
                        g.beginPath();g.arc(x,y,radius,0,Math.PI*2);
                        g.strokeStyle='#fff';g.lineWidth=5*u;g.stroke();g.strokeStyle=color.value;g.lineWidth=2.5*u;g.stroke();
                        if(kind!=='none'&&kind!=='center'){
                            g.setLineDash([5*u,4*u]);
                            app.photoPathEditorStroke(g,[kind==='radius'?p:a,z],color.value,2*u);g.setLineDash([]);
                        }
                        if(kind!=='none')app.paintPhotoCenterPoint(g,p,u,color.value);
                        message=reading('both');apply.disabled=!!drag;
                    }
                }
            }
            pts.forEach((p,i)=>{
                g.beginPath();g.arc(...p,9*u,0,2*Math.PI);g.fillStyle=i===active?'#fde047':'#5eead4';g.fill();
                g.strokeStyle='#0f172a';g.lineWidth=1.5*u;g.stroke();g.fillStyle='#0f172a';
                g.font='bold '+12*u+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(i+1,...p);
            });
            say(message);
        }
        const cancel=app.photoStrokeInput(ui,view,{
            start(p){
                const nearest=pts.reduce((j,q,i)=>j===-1||dist(q,p)<dist(pts[j],p)?i:j,-1);
                const idx=active??(nearest>=0&&(pts.length===3||dist(pts[nearest],p)<12*view.unit)?nearest:pts.length);
                drag={idx,prior:pts.slice()};active=idx;
            },
            move(_,p){pts[drag.idx]=p;},
            end(_,p){pts[drag.idx]=p;drag=null;active=null;},
            cancel(){pts=drag.prior;drag=null;active=null;}
        });
        function load(){
            cancel();wrap=wraps[+pick.value];pts=[];active=null;record=null;apply.disabled=true;
            scale=app.photoGuideState(wrap)?.scale;view.load(wrap);
        }
        pick.onchange=load;style.onchange=color.oninput=()=>view.draw();load();
        return ()=>{cancel();view.dispose();};
    };
})();
