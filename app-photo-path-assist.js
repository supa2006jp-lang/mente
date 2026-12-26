(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const limit=(x,l,h)=>Math.max(l,Math.min(h,x));
    const dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
    const mix=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
    function nearest(path,p){
        let best=null;
        for(let i=1;i<path.length;i++){
            const a=path[i-1],b=path[i],x=b[0]-a[0],y=b[1]-a[1];
            const t=limit(((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y||1),0,1);
            const point=mix(a,b,t),distance=dist(point,p);
            if(!best||distance<best.distance)best={index:i-1+t,distance,point};
        }
        return best;
    }
    // Space samples by arclength. The last sample is always retained, even
    // when a long pen stroke must fit the existing 500 point save format.
    function sample(points,count){
        if(count<2||points.length<2)return points.slice(0,count);
        const arc=[0];
        for(let i=1;i<points.length;i++)arc.push(arc[i-1]+dist(points[i-1],points[i]));
        const out=[points[0]];let k=1;
        for(let i=1;i<count-1;i++){
            const t=arc.at(-1)*i/(count-1);
            while(k<arc.length-1&&arc[k]<t)k++;
            out.push(mix(points[k-1],points[k],(t-arc[k-1])/(arc[k]-arc[k-1]||1)));
        }
        out.push(points.at(-1));return out;
    }
    P.replacePhotoPenSection=function(path,newLine,range) {
        if(!Array.isArray(path)||path.length<2||!Array.isArray(newLine)||newLine.length<2||
            ![...path,...newLine].every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))return null;
        let start=nearest(path,newLine[0]),end=nearest(path,newLine.at(-1));
        if(Math.max(start.distance,end.distance)>range||Math.abs(start.index-end.index)<1e-5)return null;
        if(start.index>end.index){[start,end]=[end,start];newLine=newLine.slice().reverse();}
        const left=path.slice(0,Math.ceil(start.index)),right=path.slice(Math.floor(end.index)+1);
        const bridge=[start.point,...newLine.slice(1,-1),end.point];
        const budget=500-left.length-right.length;
        const merged=[...left,...(bridge.length<=budget?bridge:sample(bridge,Math.max(3,budget))),...right];
        return merged.length>500?sample(merged,500):merged;
    };
    // RGB Sobel response, retaining the direction of the strongest channel.
    // Search normal to the trace instead of snapping to unrelated high contrast
    // along it. A small continuity cost suppresses jumps between parallel edges.
    P.photoEdgeMap=function(data,w,h) {
        if(!data||!Number.isInteger(w)||!Number.isInteger(h)||w<3||h<3||w*h>2600000||data.length!==w*h*4)return null;
        const x=new Int16Array(w*h),y=new Int16Array(w*h),step=w*4;
        for(let row=1;row<h-1;row++)for(let col=1;col<w-1;col++){
            const index=row*w+col;let peak=0;
            for(let ch=0;ch<3;ch++){
                const i=index*4+ch;
                const gx=data[i-step+4]+2*data[i+4]+data[i+step+4]-data[i-step-4]-2*data[i-4]-data[i+step-4];
                const gy=data[i+step-4]+2*data[i+step]+data[i+step+4]-data[i-step-4]-2*data[i-step]-data[i-step+4];
                const score=gx*gx+gy*gy;
                if(score>peak){peak=score;x[index]=gx;y[index]=gy;}
            }
        }
        return {x,y,w,h};
    };
    P.snapPhotoContour=function(points,map,rect,radius,amount=1) {
        if(!map||points.length<2||!(radius>0)||!rect?.width||!rect.height)return points;
        const {w,h,x,y}=map,sx=w/rect.width,sy=h/rect.height;
        const n=limit(Math.round(radius*sx),2,70);
        const raw=points.map(([u,v])=>[(u-rect.x)*sx,(v-rect.y)*sy]);
        const total=raw.reduce((s,p,i)=>i?s+dist(raw[i-1],p):0,0);
        if(!(total>1))return points;
        const p=sample(raw,limit(Math.round(total/2)+1,3,1400));
        const offsets=[];let hits=0;
        for(let i=0;i<p.length;i++){
            const a=p[Math.max(0,i-2)],b=p[Math.min(p.length-1,i+2)],length=dist(a,b)||1;
            const nx=(a[1]-b[1])/length,ny=(b[0]-a[0])/length;
            let score=52,best=0;
            for(let k=-n;k<=n;k++){
                const u=Math.floor(p[i][0]+nx*k),v=Math.floor(p[i][1]+ny*k);
                if(u<1||u>=w-1||v<1||v>=h-1)continue;
                const j=v*w+u;
                const energy=Math.abs(x[j]*nx+y[j]*ny);
                const previous=offsets.at(-1);
                const reward=energy*(1-.48*Math.abs(k)/n)-Math.abs(k)*.9-
                    (previous?Math.min(80,Math.hypot(previous[0]-nx*k,previous[1]-ny*k)*6):0);
                if(reward>score){score=reward;best=k;}
            }
            if(best)hits++;
            offsets.push([nx*best,ny*best]);
        }
        if(!hits)return points;
        // A sharp turn has no unique normal. Blend back towards the
        // drawn corner within one search radius to avoid small folded loops.
        const reach=Math.max(2,Math.ceil(n*(p.length-1)/total)),weight=new Float32Array(p.length).fill(1);
        const soften=i=>{
            for(let j=Math.max(0,i-reach);j<=Math.min(p.length-1,i+reach);j++)
                weight[j]=Math.min(weight[j],Math.abs(i-j)/reach);
        };
        if(dist(p[0],p.at(-1))<n*1.25){soften(0);soften(p.length-1);}
        for(let i=2;i<p.length-2;i++){
            const a=p[i-2],b=p[i],c=p[i+2];
            const dot=(b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1]);
            if(dot<.78*dist(a,b)*dist(b,c))soften(i);
        }
        const axis=(i,j)=>weight[i]*.25*(offsets[Math.max(0,i-1)][j]+2*offsets[i][j]+offsets[Math.min(i+1,p.length-1)][j]);
        return p.map(([u,v],i)=>[rect.x+limit(u+axis(i,0)*amount,0,w)/sx,rect.y+limit(v+axis(i,1)*amount,0,h)/sy]);
    };
    P.photoEdgeSource=async function(scene){
        // Use the normal masked renderer. Existing markup must not turn into a
        // false edge when an annotated photo is reopened.
        const excluded=scene.marks.filter(m=>m.dataset.mode!=='image').map(m=>[m,null]);
        const pad=await scene.render(scene.photo,new Map(excluded),false);
        try{
            const data=pad.getContext('2d').getImageData(0,0,pad.width,pad.height);
            return this.photoEdgeMap(data.data,pad.width,pad.height);
        }finally{pad.width=pad.height=1;}
    };
    function pathOf(ctx,pts,close=false) {
        ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));if(close)ctx.closePath();
    }
    function handle(ctx,p,unit,color='#2dd4bf'){
        ctx.fillStyle=color;ctx.strokeStyle='#122437';ctx.lineWidth=1.6*unit;ctx.beginPath();ctx.arc(...p,5*unit,0,Math.PI*2);
        ctx.fill();ctx.stroke();
    }
    function inputStroke(ui,view,handlers){
        const c=view.canvas;
        let press=null;
        c.onpointerdown=e=>{
            if(press||e.button||!view.ready)return;
            const p=view.project(e);
            if(handlers.start?.(p,e)===false)return;
            e.preventDefault();c.focus({preventScroll:true});c.setPointerCapture(e.pointerId);
            press={id:e.pointerId,path:[p]};
            handlers.move(press.path,p);
        };
        c.onpointermove=e=>{
            if(e.pointerId!==press?.id)return;
            const p=view.project(e);
            if(press.path.length<4094&&dist(press.path.at(-1),p)>.55*view.unit)press.path.push(p);
            handlers.move(press.path,p);
        };
        c.onpointerup=e=>{
            if(e.pointerId!==press?.id)return;
            const p=view.project(e),path=press.path;
            if(dist(path.at(-1),p)>.01)path.push(p);
            press=null;handlers.end(path,p,e);
        };
        function cancel(){if(!press)return false;press=null;handlers.cancel();return true;}
        c.onpointercancel=c.onlostpointercapture=e=>{if(e.pointerId===press?.id)cancel();};
        ui.keyboard(e=>e.key==='Escape'&&cancel());
        return cancel;
    }

    P.photoRedrawEditor=function(ui) {
        const {app,body,selected,wraps,global,context,wrapOf,photoName,markSelector,button,check,select,node,primary,commit,stateOf,say,hint,row}=ui;
        const layers=[...wraps,global].filter(Boolean);
        const pens=layers.flatMap(w=>[...w.querySelectorAll(markSelector)].filter(m=>m.dataset.mode==='freehand'&&app.parseShiftPhotoCompareFreehandPoints(m.dataset.points).length>=2));
        const bar=row(body);
        const fix=button(bar,'部分描き直し',()=>{fresh=false;load();},'redraw-repair');
        const trace=button(bar,'輪郭ペン',()=>{fresh=true;load();},'redraw-trace');
        const source=select(bar,'描画する写真',layers.map(photoName),Math.max(0,layers.indexOf(selected[0]&&wrapOf(selected[0]))));
        const pen=select(bar,'直す線',pens.map((m,i)=>photoName(wrapOf(m))+' ・ '+(m.dataset.highlighter?'蛍光ペン':'ペン')+' '+(i+1)+' '+m.dataset.color),
            Math.max(0,pens.findIndex(m=>selected.includes(m))));
        const controls=row(body);
        const snap=check(controls,'輪郭に吸着',false);
        const range=app.photoNumericField(ui,controls,'吸着範囲 px',12,2,40);
        const mix=select(controls,'吸着の強さ',['弱','中','強'],2);
        const color=node(node(controls,'label','色','pa-field'),'input');color.type='color';color.setAttribute('aria-label','輪郭ペンの色');
        color.value=app._shiftPhotoCompareMarkColor||'#dc2626';
        const width=app.photoNumericField(ui,controls,'線幅 px',3,1,30);
        const fill=check(controls,'囲んで塗る',false);
        const undo=button(controls,'1つ戻す',()=>{
            if(history.length){line=history.pop();raw=null;view.draw();}
        },'redraw-back');
        const clear=button(controls,'最初に戻す',()=>{line=original;history=[];raw=null;view.draw();},'redraw-reset');
        const help=hint(body,'');
        let fresh=!!context._startEdge||!pens.length,mark,wrap,original=[],line=[],active,raw,prior,history=[],seq=0,edges,pending=false,ready=false,shape,locked=false;
        const view=app.photoStudioCanvas(ui,'ペンの区間修正と写真の輪郭に沿う線',paint);
        const apply=primary('線を修正',()=>{
            if(apply.disabled||!view.ready||active||locked)return;
            const b=view.scene.bounds,points=line.map(([x,y])=>({x:x*100/b.width,y:y*100/b.height}));
            commit(()=>{
                if(!fresh){
                    if(!mark.isConnected||app.isShiftPhotoCompareMarkLocked(mark))return [];
                    app.updateShiftPhotoCompareFreehandMark(mark,points);
                    delete mark.dataset.freehandSourcePoints;
                    return [stateOf(mark)];
                }
                const size=limit(+width.value/.08,24,700);
                const entry=fill.checked?{...shape,fillWithBorder:true,fillPattern:'solid',fillAlpha:52,stroke:.45}
                    :{mode:'freehand',size,stroke:+width.value/(size*.08),points,x:points[0].x,y:points[0].y};
                const next=app.newPhotoAnnotation(wrap,{...entry,fitPhoto:true,color:color.value,outline:false});
                return next?[stateOf(next)]:[];
            },!fresh?'なぞった区間だけ描き直しました':fill.checked?'輪郭に沿った塗りを追加しました':'輪郭に沿ったペン線を追加しました',true);
        });
        function paint({ctx,unit,scene}){
            const busy=!!active,solid=fresh&&fill.checked;
            let pts=active||line;
            const d=mark?.dataset;
            shape=null;
            if(solid&&!busy&&line.length>2){
                for(const scale of [.78,1.3,2.2,3.6]){
                    const contour=app.simplifyPhotoContour(line,unit*scale);
                    shape=app.photoStudioPolygon(contour,scene);
                    if(shape){pts=contour;break;}
                }
            }
            const px=fresh?+width.value:Math.max(.5,(+d.size||56)*(+d.stroke||1)*(d.highlighter ? .16 : .08));
            const brush=fresh?color.value:d.color;
            const render=(path,colour,alpha,thickness)=>{
                if(!path?.length)return;
                ctx.globalAlpha=alpha;ctx.strokeStyle=colour;ctx.lineWidth=thickness;
                pathOf(ctx,path,solid);ctx.stroke();
            };
            if(!fresh&&busy)render(line,brush,.42,px);
            if(solid&&pts.length>=3){
                pathOf(ctx,pts,true);ctx.fillStyle=brush;ctx.globalAlpha=.52;ctx.fill();
            }
            render(pts,brush,d?.highlighter ? .46 : 1,px);ctx.globalAlpha=1;
            if(!fresh&&busy){
                for(const p of [pts[0],pts.at(-1)]){
                    const hit=nearest(line,p);if(hit?.distance<22*unit)handle(ctx,hit.point,unit);
                }
            }
            if(!fresh&&!busy&&line.length){handle(ctx,line[0],unit);handle(ctx,line.at(-1),unit);}
            
            apply.disabled=busy||locked||!ready||pending||line===original||line.length<2||solid&&!shape||fresh&&!width.checkValidity();
            apply.textContent=fresh?(solid?'塗りを追加':'線を追加'):'線を修正';
            undo.disabled=busy||!history.length;clear.disabled=busy||line===original;
            trace.disabled=fix.disabled=busy;pen.disabled=source.disabled=busy;
            for(const el of [range,mix,fill,width,color,snap])el.disabled=busy||locked;
            if(locked)return say('ロックを解除してから編集してください。');
            if(pending)return say('写真の境界を読み取っています…');
            if(snap.checked&&!edges&&ready)return say('輪郭を検出できませんでした。通常の線として描けます。');
            if(solid&&!shape&&!busy&&line.length>1)return say('交差しないように広く囲んでください。');
            say(!fresh&&line!==original?'描き直しを確認し、よければ「線を修正」を押します。':
                snap.checked?'細部は「吸着範囲」で調整できます。境界が弱い場所は手描きの線を使います。':
                fresh?'描いた位置に線を置きます。':'線の途中から描き始め、同じ線の別の位置までなぞります。');
        }
        const cursor=inputStroke(ui,view,{
            start(p){
                if(locked||pending||!ready)return false;
                if(!fresh&&nearest(line,p).distance>22*view.unit){
                    say('修正したい線の上から描き始めてください。');return false;
                }
                return true;
            },
            move(path){active=path;view.draw();},
            end(path){
                active=null;
                if(path.length<2||dist(path[0],path.at(-1))<view.unit&&path.length<4){view.draw();return;}
                prior=line;raw=path;history.push(prior);if(history.length>40)history.shift();
                if(!recompute()){
                    history.pop();raw=null;line=prior;view.draw();say('描き終わりを元の線に重ねてください。');
                }
            },
            cancel(){active=null;view.draw();}
        });
        function recompute(){
            range.parentElement.hidden=mix.parentElement.hidden=!snap.checked;
            width.parentElement.hidden=!fresh||fill.checked;
            if(raw){
                const snapped=snap.checked?app.snapPhotoContour(raw,edges,view.scene.photo,
                    limit(+range.value||12,2,40)*view.unit,[.38,.7,1][+mix.value]):raw;
                if(fresh)line=snapped.length>500?sample(snapped,500):snapped;
                else{
                    const path=[raw[0],...snapped.slice(1,-1),raw.at(-1)];
                    const patch=app.replacePhotoPenSection(prior,path,22*view.unit);
                    if(!patch)return false;
                    line=patch;
                }
            }
            view.draw();return true;
        }
        async function getEdges(){
            if(!snap.checked||edges||pending||!view.scene)return recompute();
            const id=seq;pending=true;view.draw();
            let next=null;try{next=await app.photoEdgeSource(view.scene);}catch{}
            if(id!==seq)return;edges=next;pending=false;recompute();
        }
        async function load(){
            const id=++seq;cursor();apply.disabled=true;
            mark=fresh?null:pens[+pen.value];wrap=fresh?layers[+source.value]:wrapOf(mark);
            fresh=!!fresh;locked=!!mark&&app.isShiftPhotoCompareMarkLocked(mark);
            trace.setAttribute('aria-pressed',String(fresh));fix.setAttribute('aria-pressed',String(!fresh));fix.hidden=!pens.length;
            source.parentElement.hidden=color.parentElement.hidden=fill.parentElement.hidden=!fresh;
            pen.parentElement.hidden=fresh;
            snap.checked=fresh;edges=null;history=[];active=raw=null;pending=false;ready=false;
            help.textContent=fresh?'なぞった線を近くの境界に寄せます。囲んで塗るときは、始点近くまで一周してください。':
                '直したい区間の始めと終わりを元の線に重ねます。その間だけを新しい線で置き換えます。逆方向からでも描けます。';
            const task=view.load(wrap,mark?[mark]:[]);
            if(!view.scene)return;
            const b=view.scene.bounds;
            original=line=fresh?[]:app.parseShiftPhotoCompareFreehandPoints(mark.dataset.points).map(p=>[p.x*b.width/100,p.y*b.height/100]);
            recompute();await task;
            if(id!==seq||!view.ready)return;ready=true;view.draw();await getEdges();
        }
        for(const input of [color,mix,range,fill,width])input.oninput=input.onchange=recompute;
        snap.onchange=getEdges;source.onchange=pen.onchange=load;
        load();return ()=>{seq++;view.dispose();};
    };

    // Crop the image resource in its own coordinates. Keep the original
    // extent so that rotation, size, page switching and placement still agree.
    P.photoClipPath=function(ctx,points,w,h,invert) {
        if(!Array.isArray(points)||points.length<3||points.length>512||
            !points.every(p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isFinite(n)&&n>=0&&n<=1)))return false;
        const area=points.reduce((a,[x,y],i)=>{
            const [u,v]=points[(i+1)%points.length];return a+x*v-u*y;
        },0);
        if(Math.abs(area)<.00001)return false;
        ctx.beginPath();
        if(invert)ctx.rect(0,0,w,h);
        points.forEach(([x,y],i)=>i?ctx.lineTo(x*w,y*h):ctx.moveTo(x*w,y*h));
        ctx.closePath();return true;
    };
    // Keep just the editable mask and corrections next to the normal PNG.
    // The untouched source remains available to old viewers and the undo stack.
    P.photoClipState=function(raw){
        if(typeof raw==='string'){
            if(raw.length>300000)return null;
            try{raw=JSON.parse(raw);}catch{return null;}
        }
        const ok=p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&v>=0&&v<=1);
        if(!raw||!Array.isArray(raw.points)||raw.points.length<3||raw.points.length>512||
            !raw.points.every(ok)||!Array.isArray(raw.strokes)||raw.strokes.length>100)return null;
        const round=v=>+v.toFixed(6),copy=p=>p.map(round);
        const strokes=[];let total=0;
        for(const s of raw.strokes){
            if(!s||!Array.isArray(s.pts)||!s.pts.length||(total+=s.pts.length)>12000||!s.pts.every(ok)||
                !Number.isFinite(s.w)||s.w<.001||s.w>.6)return null;
            strokes.push({erase:!!s.erase,w:round(s.w),pts:s.pts.map(copy)});
        }
        const record={points:raw.points.map(copy),inverse:!!raw.inverse,strokes};
        if(Number.isFinite(raw.feather)&&raw.feather>0)record.feather=limit(round(raw.feather),0,60);
        return record;
    };
    // Snap to the strongest nearby boundary with a distance penalty. Avoid
    // moving a handle when the neighbourhood is effectively uniform.
    P.photoClipVertex=function(p,map,radius){
        if(!map||!Array.isArray(p)||!(radius>0))return p;
        const {w,h,x,y}=map,u=p[0]*w,v=p[1]*h,r=limit(radius,1,65);
        let high=76,best=p;
        for(let j=Math.max(1,Math.floor(v-r));j<=Math.min(h-2,v+r);j++){
            for(let i=Math.max(1,Math.floor(u-r));i<=Math.min(w-2,u+r);i++){
                const d=Math.hypot(i+.5-u,j+.5-v);if(d>r)continue;
                const score=Math.hypot(x[j*w+i],y[j*w+i])*(1-.72*d/r);
                if(score>high){best=[(i+.5)/w,(j+.5)/h];high=score;}
            }
        }
        return best;
    };
    P.paintPhotoClipState=function(ctx,img,points,inverse,strokes,feather=0){
        const {width:w,height:h}=ctx.canvas;
        ctx.save();ctx.clearRect(0,0,w,h);
        if(!this.photoClipPath(ctx,points,w,h,inverse)){ctx.restore();return false;}
        ctx.fillStyle='#fff';ctx.fill('evenodd');ctx.strokeStyle='#fff';ctx.lineCap=ctx.lineJoin='round';
        for(const s of strokes){
            ctx.globalCompositeOperation=s.erase?'destination-out':'source-over';
            const pts=s.pts.map(([x,y])=>[x*w,y*h]);
            ctx.lineWidth=s.w*Math.min(w,h);ctx.beginPath();
            if(pts.length===1){
                ctx.arc(...pts[0],ctx.lineWidth/2,0,Math.PI*2);ctx.fill();
            }else{pathOf(ctx,pts);ctx.stroke();}
        }
        // Feather the alpha mask only. Image detail and any transparent source
        // pixels must not be smeared into the surrounding photograph.
        if(feather>0){
            const mask=document.createElement('canvas');mask.width=w;mask.height=h;
            const g=mask.getContext('2d');g.filter='blur('+(limit(feather,0,60)*w/(img.naturalWidth||img.width||w))+'px)';
            g.drawImage(ctx.canvas,0,0);
            ctx.globalCompositeOperation='copy';ctx.drawImage(mask,0,0);
            mask.width=mask.height=1;
        }
        ctx.globalCompositeOperation='source-in';ctx.drawImage(img,0,0,w,h);
        ctx.restore();return true;
    };
    P.photoClipEditor=function(ui){
        const {app,body,wraps,global,selected,markSelector,wrapOf,stateOf,photoName,node,row,select,button,check,hint,say,primary,commit}=ui;
        const list=[...wraps,global].filter(Boolean).flatMap(w=>[...w.querySelectorAll(markSelector+'[data-mode="image"]')])
            .filter(m=>/^data:image\//i.test(m.dataset.imageSrc||''));
        if(!list.length){
            hint(body,'貼り付けた画像を囲んで切り抜きます。先に「画像」から画像を追加するか、Ctrl＋V で画像を貼り付けてください。');
            return;
        }
        let mark,img,src,points=[],prior=[],mode=0,drag,seq=0,locked;
        const top=row(body),pick=select(top,'切り抜く画像',list.map((m,i)=>photoName(wrapOf(m))+' ・ 画像 '+(i+1)),
            Math.max(0,list.findIndex(m=>selected.includes(m))));
        const free=button(top,'なぞる',()=>setMode(0),'clip-draw');
        const polygon=button(top,'点をつなぐ',()=>setMode(1),'clip-points');
        const options=row(body),inverse=check(options,'内側をくり抜く',false),preview=check(options,'仕上がりを見る',false);
        let strokes=[],buffer=document.createElement('canvas');
        const del=button(top,'頂点を削除',()=>setMode(2),'clip-delete');
        const brush=button(top,'復元ブラシ',()=>setMode(3),'clip-brush');
        const erase=button(top,'消すブラシ',()=>setMode(4),'clip-erase');
        const brushSize=app.photoNumericField(ui,options,'ブラシ径 %',9,1,45);
        const control=row(body),edges=check(control,'輪郭に吸着',false);
        const feather=app.photoNumericField(ui,control,'境界ぼかし px',0,0,60,.5);
        let zoom={x:.5,y:.5,zoom:1},pan=false,edgeMap,cache,gesture,lastFeather=0;
        const minus=button(control,'−',()=>zoomAt(zoom.zoom/1.5),'clip-minus');
        minus.setAttribute('aria-label','切り抜きを縮小');
        const level=node(control,'output',null,'pa-clip-level');
        const plus=button(control,'＋',()=>zoomAt(zoom.zoom*1.5),'clip-plus');
        plus.setAttribute('aria-label','切り抜きを拡大');
        const hand=button(control,'移動',()=>{pan=!pan;paint();},'clip-pan');
        const home=button(control,'全体',()=>{pan=false;zoomAt(1);},'clip-home');
        const back=button(options,'1つ戻す',()=>{
            if(prior.length){
                const prev=prior.pop();points=prev.points;strokes=prev.strokes;inverse.checked=prev.inverse;preview.checked=false;
                feather.value=lastFeather=prev.feather;
            }
            paint();
        },'clip-back');
        const clear=button(options,'囲みを消す',()=>{save();points=[];strokes=[];setMode(0);},'clip-clear');
        const restore=button(options,'元の画像に戻す',()=>change(mark.dataset.originalImageSrc,true),'clip-restore');
        const help=hint(body,''),stage=node(body,'div',null,'pa-pad pa-studio pa-clip');
        const canvas=node(stage,'canvas'),ctx=canvas.getContext('2d');
        canvas.setAttribute('aria-label','貼り付け画像で残したい範囲を囲む');canvas.tabIndex=0;canvas.dataset.touchAim='1';
        const apply=primary('切り抜きを反映',()=>{
            if(apply.disabled||!img||drag)return;
            const out=document.createElement('canvas');
            const k=Math.min(1,4096/Math.max(img.naturalWidth,img.naturalHeight));
            out.width=Math.max(1,Math.round(img.naturalWidth*k));out.height=Math.max(1,Math.round(img.naturalHeight*k));
            try{
                if(!app.paintPhotoClipState(out.getContext('2d'),img,points,inverse.checked,strokes,+feather.value))return;
                change(out.toDataURL('image/png'),false);
            }catch{say('切り抜きを作成できません。画像サイズを小さくしてお試しください。');}
            finally{out.width=out.height=1;}
        });
        function change(url,reset){
            if(!img||drag||locked||!mark.isConnected||app.isShiftPhotoCompareMarkLocked(mark)||mark.dataset.imageSrc!==src)return;
            const record=!reset&&app.photoClipState({points,inverse:inverse.checked,strokes,feather:+feather.value});
            if(!reset&&!record)return say('ブラシ線が多すぎます。1つ戻してから反映してください。');
            commit(()=>{
                const original=mark.dataset.originalImageSrc;
                const background=mark.dataset.clipBaseSrc||(mark.dataset.clipEdit?original:src);
                if(!app.setShiftPhotoImageMarkSource(mark,url,!reset))return [];
                delete mark.dataset.clipEdit;delete mark.dataset.clipBaseSrc;
                if(!reset){
                    mark.dataset.clipEdit=JSON.stringify(record);
                    if(background&&background!==mark.dataset.originalImageSrc)mark.dataset.clipBaseSrc=background;
                }
                return [stateOf(mark)];
            },reset?'元の画像に戻しました':'切り抜きました。自由切抜きで輪郭を再編集できます',true);
        }
        function save(p=points,s=strokes,inv=inverse.checked,f=+feather.value){
            prior.push({points:p,strokes:s,inverse:inv,feather:f});if(prior.length>64)prior.shift();
        }
        const modes=[free,polygon,del,brush,erase];
        function setMode(m){
            if(drag)return;
            pan=false;mode=m;modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)));
            if(m<3)preview.checked=false;
            brushSize.parentElement.hidden=m<3;
            help.textContent=[
                '新しい輪郭をなぞります。離すと始点と終点を結びます。',
                '頂点をドラッグして調整。辺を押すと途中に点を追加できます。',
                '削除したい頂点を押してください。輪郭には3点以上必要です。',
                '消しすぎたところをなぞると、元画像からその部分だけ復元できます。',
                '不要な部分をなぞって透明にします。'
            ][m]+' 市松模様の部分は透明です。';
            paint();
        }
        function paint(){
            const w=canvas.width,h=canvas.height,k=w/Math.max(1,canvas.clientWidth)/zoom.zoom;
            level.textContent=+zoom.zoom.toFixed(2)+'倍';
            minus.disabled=home.disabled=!img||!!drag||zoom.zoom<=1;
            plus.disabled=!img||!!drag||zoom.zoom>=12;
            hand.disabled=!img||!!drag||zoom.zoom<=1;
            if(zoom.zoom<=1)pan=false;
            hand.setAttribute('aria-pressed',String(pan));canvas.style.cursor=pan?'grab':'crosshair';
            canvas.dataset.viewport=[zoom.zoom,zoom.x,zoom.y].map(v=>v.toFixed(6)).join(',');
            if(buffer.width!==w||buffer.height!==h){buffer.width=w;buffer.height=h;}
            const busy=!!drag;
            if(!cache||cache.points!==points||cache.strokes!==strokes||cache.inv!==inverse.checked||cache.f!==+feather.value){
                const valid=!!img&&app.paintPhotoClipState(buffer.getContext('2d'),img,points,inverse.checked,strokes,+feather.value);
                cache={valid,points,strokes,inv:inverse.checked,f:+feather.value};
            }
            const valid=cache.valid;
            ctx.clearRect(0,0,w,h);pick.disabled=busy;
            for(const el of [...modes,restore,inverse,brushSize,edges,feather])el.disabled=busy||!img||locked;
            if(!valid||!points.length)brush.disabled=erase.disabled=true;
            if(points.length<=3)del.disabled=true;
            back.disabled=busy||!prior.length||locked;clear.disabled=busy||!points.length||locked;
            preview.disabled=!valid||busy;
            if(!valid)preview.checked=false;
            apply.disabled=busy||!valid||locked;
            restore.hidden=!mark?.dataset.originalImageSrc||mark.dataset.originalImageSrc===src;
            if(!img)return;
            ctx.save();ctx.translate(w/2,h/2);ctx.scale(zoom.zoom,zoom.zoom);ctx.translate(-w*zoom.x,-h*zoom.y);
            if(!valid||!preview.checked){
                ctx.save();if(valid)ctx.globalAlpha=.18;ctx.drawImage(img,0,0,w,h);ctx.restore();
            }
            if(valid)ctx.drawImage(buffer,0,0);
            if(!preview.checked&&points.length&&mode<3){
                const pixels=points.map(([x,y])=>[x*w,y*h]);
                ctx.save();ctx.lineJoin='round';
                pathOf(ctx,pixels,valid);ctx.strokeStyle='#082f49';ctx.lineWidth=3.6*k;ctx.stroke();
                ctx.strokeStyle='#5eead4';ctx.lineWidth=1.7*k;ctx.stroke();
                if(mode||!busy)for(const p of mode?pixels:[pixels[0]])handle(ctx,p,k,mode===2?'#f97316':'#2dd4bf');
                ctx.restore();
            }
            if(drag&&mode>=3){
                const p=strokes.at(-1).pts.at(-1);
                ctx.beginPath();ctx.arc(p[0]*w,p[1]*h,strokes.at(-1).w*Math.min(w,h)/2,0,Math.PI*2);
                ctx.strokeStyle=mode===3?'#14b8a6':'#e11d48';ctx.lineWidth=2*k;ctx.stroke();
            }
            ctx.restore();
            say(locked?'画像のロックを解除してください。':pan?'ドラッグで移動。「移動」をもう一度押すと編集に戻ります。':valid?'輪郭 '+points.length+'点 ・ ブラシ '+strokes.length+'本。再度開いて調整できます。':
                mode?'3点以上で囲んでください。':'囲んだ範囲の外側が透明になります。');
        }
        const view={
            canvas,get ready(){return !!img;},get unit(){return 1/(zoom.zoom*Math.max(1,canvas.clientWidth));},
            project(e){
                const pt=app.photoCursorEvent?.(e)||e,r=canvas.getBoundingClientRect();
                const p=app.photoSyncDocumentPoint(zoom,[(pt.clientX-r.left)/r.width,(pt.clientY-r.top)/r.height]);
                if(mode===1&&edges.checked&&!e.altKey)return app.photoClipVertex(p,getEdges(),10*view.unit*canvas.width);
                return p;
            }
        };
        function edit(path,p){
            if(mode>=3){
                const pts=path.length>360?sample(path,360):path.slice();
                strokes=[...drag.was,{w:limit(+brushSize.value||9,1,45)/100,pts,erase:mode===4}];
            }else if(mode===2)points=drag.old.filter((q,i)=>i!==drag.index);
            else if(mode===1){
                points=drag.old.slice();
                if(drag.add)points.splice(drag.index,0,p);else points[drag.index]=p;
            }else{points=path;strokes=[];}
        }
        const cancel=inputStroke(ui,view,{
            start(p,e){
                if(locked){touches.delete(e.pointerId);return false;}
                const pixel=([x,y])=>[x*canvas.clientWidth*zoom.zoom,y*canvas.clientHeight*zoom.zoom],pt=pixel(p);
                const d=points.map(q=>dist(pt,pixel(q))),limitPx=e.pointerType==='touch'?17:10;
                let index=Math.min(...d)<limitPx?d.indexOf(Math.min(...d)):-1;
                if(mode===2&&(index<0||points.length<=3))return false;
                if(mode>=3&&(points.length<3||strokes.length>=100||strokes.reduce((n,s)=>n+s.pts.length,0)>11640)){
                    say('ブラシはここまでです。1つ戻すか、切り抜きを反映してください。');return false;
                }
                const add=index<0;
                if(add&&mode===1){
                    if(points.length>=512)return false;
                    index=points.length;
                    if(points.length>=3){
                        let closest=limitPx;
                        points.forEach((q,i)=>{
                            const [x,y]=pixel(q),[u,v]=pixel(points[(i+1)%points.length]),dx=u-x,dy=v-y;
                            const t=limit(((pt[0]-x)*dx+(pt[1]-y)*dy)/(dx*dx+dy*dy||1),0,1);
                            const delta=dist(pt,[x+t*dx,y+t*dy]);
                            if(delta<closest){closest=delta;index=i+1;}
                        });
                    }
                }
                preview.checked=false;drag={old:points,was:strokes,index,add};
            },
            move(path,p){edit(path,p);paint();},
            end(path,p){
                edit(path,p);
                if(!mode){
                    let pix=path.map(([x,y])=>[x*canvas.width,y*canvas.height]);
                    if(dist(path.at(-1),p)>.00001)pix.push([p[0]*canvas.width,p[1]*canvas.height]);
                    if(edges.checked&&pix.length>2){
                        const b={x:0,y:0,width:canvas.width,height:canvas.height};
                        pix=app.snapPhotoContour(pix.concat([pix[0]]),getEdges(),b,view.unit*canvas.width*9);
                    }
                    points=app.simplifyPhotoContour(pix,view.unit*canvas.width*.65).map(([x,y])=>[x/canvas.width,y/canvas.height]);
                }
                if(!mode&&!app.photoClipPath(ctx,points,1,1,false)){points=drag.old;strokes=drag.was;}
                else save(drag.old,drag.was);
                drag=null;paint();
            },
            cancel(){points=drag.old;strokes=drag.was;drag=null;paint();}
        });
        async function load(){
            cancel();const id=++seq;
            mark=list[+pick.value];src=mark.dataset.imageSrc;img=null;points=[];prior=[];
            edgeMap=cache=gesture=null;touches.clear();zoom={x:.5,y:.5,zoom:1};
            locked=app.isShiftPhotoCompareMarkLocked(mark);inverse.checked=preview.checked=false;strokes=[];
            const saved=app.photoClipState(mark.dataset.clipEdit);
            feather.value=lastFeather=saved?.feather||0;
            if(saved){points=saved.points;strokes=saved.strokes;inverse.checked=saved.inverse;mode=1;}else mode=0;
            canvas.hidden=true;setMode(mode);
            const scene=app.photoReviewScene(wrapOf(mark));
            if(scene?.masks.length){
                const box=app.photoMaskGeometry(mark,scene.projection);
                if(scene.masks.some(r=>Math.hypot(r.x-box.x,r.y-box.y)<=(Math.hypot(r.w,r.h)+Math.hypot(box.w,box.h))/2))
                    return say('モザイクと重なる可能性があるため元画像は表示しません。画像を離してから編集してください。');
            }
            say('画像を読み込んでいます…');
            try{
                const next=await app.loadShiftPhotoCompareImage(saved?(mark.dataset.clipBaseSrc||mark.dataset.originalImageSrc||src):src);
                if(id!==seq||!canvas.isConnected)return;
                img=next;const k=Math.min(3,1600/Math.max(img.naturalWidth,img.naturalHeight));
                canvas.width=Math.max(1,Math.round(img.naturalWidth*k));canvas.height=Math.max(1,Math.round(img.naturalHeight*k));
                canvas.style.setProperty('--pad-ratio',String(canvas.width/canvas.height));canvas.hidden=false;cache=null;paint();
            }catch{if(id===seq)say('切り抜き用の画像を読み込めませんでした。');}
        }
        function getEdges(){
            if(!edgeMap&&img){
                const pad=document.createElement('canvas');pad.width=canvas.width;pad.height=canvas.height;
                const g=pad.getContext('2d');g.drawImage(img,0,0,pad.width,pad.height);
                const data=g.getImageData(0,0,pad.width,pad.height).data;
                edgeMap=app.photoEdgeMap(data,pad.width,pad.height);
                pad.width=pad.height=1;
            }
            return edgeMap;
        }
        const pos=e=>{
            const r=canvas.getBoundingClientRect();
            return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];
        };
        function zoomAt(n,p=[.5,.5]){
            if(!img||drag)return;
            zoom=app.photoSyncViewport(zoom,n,p);paint();
        }
        canvas.addEventListener('wheel',e=>{
            if(!img||drag)return;
            e.preventDefault();zoomAt(zoom.zoom*Math.exp(limit(-.002*e.deltaY,-.65,.65)),pos(e));
        },{passive:false});
        const touches=new Map();
        function gestureState(){
            const [a,b=a]=Array.from(touches.values());
            return {zoom,mid:mix(a,b,.5),span:Math.max(1,Math.hypot((a[0]-b[0])*canvas.clientWidth,(a[1]-b[1])*canvas.clientHeight))};
        }
        canvas.addEventListener('pointerdown',e=>{
            if(!img||e.button>1||touches.size>=2)return;
            canvas.setPointerCapture(e.pointerId);
            touches.set(e.pointerId,pos(e));
            if(!pan&&touches.size===1&&e.button!==1)return;
            e.stopImmediatePropagation();e.preventDefault();cancel();
            gesture=gestureState();
        },true);
        canvas.addEventListener('pointermove',e=>{
            if(!touches.has(e.pointerId))return;
            touches.set(e.pointerId,pos(e));if(!gesture)return;
            e.stopImmediatePropagation();const {mid,span}=gestureState();
            zoom=app.photoSyncViewport(gesture.zoom,gesture.zoom.zoom*span/gesture.span,gesture.mid,mid);paint();
        },true);
        for(const type of ['pointerup','lostpointercapture','pointercancel'])canvas.addEventListener(type,e=>{
            if(!touches.delete(e.pointerId)||!gesture)return;
            e.stopImmediatePropagation();gesture=touches.size?gestureState():null;
        },true);
        ui.keyboard(e=>{
            if(e.key==='Escape')return cancel();
            if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&e.target===canvas){back.click();return true;}
            if(e.target!==canvas||drag||!img)return false;
            if(['+','=','-','0'].includes(e.key)){zoomAt(e.key==='0'?1:zoom.zoom*(e.key==='-'?1/1.5:1.5));return true;}
            if(!e.key.startsWith('Arrow'))return false;
            const step=e.shiftKey ? .25 : .07;
            zoom=app.photoSyncViewport(zoom,zoom.zoom,[.5+step*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),
                .5+step*((e.key==='ArrowDown')-(e.key==='ArrowUp'))],[.5,.5]);paint();return true;
        });
        feather.oninput=paint;feather.onchange=()=>{
            if(lastFeather!==+feather.value)save(points,strokes,inverse.checked,lastFeather);
            lastFeather=+feather.value;paint();
        };
        edges.onchange=()=>{if(edges.checked)getEdges();};
        pick.onchange=load;inverse.onchange=()=>{save(points,strokes,!inverse.checked);paint();};preview.onchange=paint;
        load();return ()=>{seq++;img=edgeMap=cache=null;touches.clear();buffer.width=buffer.height=canvas.width=canvas.height=1;};
    };
})();
