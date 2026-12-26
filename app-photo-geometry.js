(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const rect = [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]];
    const tri = [[0,-.34],[.38,.32],[-.38,.32]];
    const diff = (a,b) => [a[0]-b[0],a[1]-b[1]];
    const cross = (a,b) => a[0]*b[1]-a[1]*b[0];
    const lerp = (a,b,t) => [a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
    const area = points => points.reduce((sum,p,i)=>sum+cross(p,points[(i+1)%points.length]),0)/2;
    const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
    const round = v => Math.round(v*1e6)/1e6;
    // Rounding never destroys the original handles. Each side contributes at
    // most half its length so the tangents cannot cross on short edges.
    P.photoRoundCorners = function (points, percent, sx=1, sy=1) {
        if (!(percent>0) || points.length<3) return points;
        const out=[], f=clamp(percent,0,100)/200;
        // The editor works in pixels, while stored vertices use each axis's
        // own scale. Measure in the displayed plane before trimming an edge.
        const distance=(a,b)=>Math.hypot((a[0]-b[0])*sx,(a[1]-b[1])*sy);
        for(let i=0;i<points.length;i++){
            const p=points[i], prev=points[(i+points.length-1)%points.length], next=points[(i+1)%points.length];
            const a=distance(p,prev), b=distance(p,next);
            const inset=Math.min(a,b)*f;
            if(!inset){out.push(p);continue;}
            const u=lerp(p,prev,inset/a), v=lerp(p,next,inset/b);
            const n=points.length>24 ? 5 : 14;
            for(let k=0;k<=n;k++) {
                const t=k/n;
                out.push(lerp(lerp(u,p,t),lerp(p,v,t),t));
            }
        }
        return out;
    };
    P.photoExtraContours = function (data) {
        let extra=data?.extraContours;
        if(data?.polygon!=='1'||!extra||extra.length>28000)return [];
        if(typeof extra==='string'){
            try {extra=JSON.parse(extra);} catch {return [];}
        }
        if(!Array.isArray(extra)||extra.length>24)return [];
        let remaining=520;
        for(const v of extra){
            if(!Array.isArray(v)||(remaining-=v.length)<0||
                !this.photoVertices({mode:'rect',polygon:'1',shapeVertices:v}))return [];
        }
        return extra;
    };
    P.photoOutlineRings = function (d, original=false) {
        if(!d||!['rect','triangle'].includes(d.mode))return null;
        let points=this.photoVertices(d);
        if(!points && !original && !(+d.cornerRound>0)) return null;
        if(!points)points=d.mode==='triangle'?tri:rect;
        const rings=[points,...this.photoExtraContours(d)];
        return original?rings:rings.map(r=>this.photoRoundCorners(r,+d.cornerRound,+d.stretch||1,+d.stretchY||1));
    };
    P.photoOutlineHit = function (rings,x,y,w,h) {
        let inside=false,distance=Infinity;
        for(const r of rings){
            const hit=this.photoPolygonHit(r,x,y,w,h);
            if(hit.inside)inside=!inside;
            distance=Math.min(distance,hit.distance);
        }
        return {inside,distance};
    };

    // Split at all crossings, including collinear overlaps. Keep directed
    // edges whose two sides differ in the boolean result, filled side on
    // the left. Inner contours then have the opposite winding. This edits
    // only the annotation, never the photograph or other marks under it.
    P.photoEditContours = function (rings, pen, cut=false) {
        if(!Array.isArray(rings)||!rings.length||rings.length>25||!Array.isArray(pen))return null;
        const other=Array.isArray(pen[0]?.[0])?pen:[pen];
        if(!other.length||other.length>25)return null;
        const good=r=>Array.isArray(r)&&r.length>=3&&r.length<=120&&r.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite));
        if(!rings.every(good)||!other.every(good)||rings.flat().length>640||other.flat().length>640)return null;
        const size=Math.max(1,...rings.concat(other).flat(2).map(Math.abs));
        const eps=size*1e-8;
        const contains=(r,x,y)=>{
            let hit=false;
            for(let i=0,j=r.length-1;i<r.length;j=i++){
                const a=r[j],b=r[i];
                if((a[1]>y)!==(b[1]>y) && x<a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]))hit=!hit;
            }
            return hit;
        };
        const region=(x,y)=>{
            let hit=false,mask=false;
            for(const r of other)if(contains(r,x,y))mask=!mask;
            if(cut!=='intersection'&&mask)return !cut;
            if(cut==='intersection'&&!mask)return false;
            for(const r of rings)if(contains(r,x,y))hit=!hit;
            return hit;
        };
        const edges=r=>r.map((a,i)=>{
            const b=r[(i+1)%r.length],v=diff(b,a);
            return {a,b,v,len:Math.hypot(...v),t:[0,1]};
        }).filter(e=>e.len>eps);
        const existing=rings.flatMap(edges),stroke=other.flatMap(edges);
        const split=(e,t)=>{ if(t>0&&t<1)e.t.push(t); };
        const project=(e,p)=>((p[0]-e.a[0])*e.v[0]+(p[1]-e.a[1])*e.v[1])/(e.len*e.len);
        for(const a of existing)for(const b of stroke){
            const k=cross(a.v,b.v), w=diff(b.a,a.a);
            if(Math.abs(k)<1e-12*a.len*b.len){
                if(Math.abs(cross(w,a.v))<=eps*a.len){
                    split(a,project(a,b.a));split(a,project(a,b.b));split(b,project(b,a.a));split(b,project(b,a.b));
                }
                continue;
            }
            const t=cross(w,b.v)/k,u=cross(w,a.v)/k;
            if(t>=-1e-9&&t<=1+1e-9&&u>=-1e-9&&u<=1+1e-9){split(a,t);split(b,u);}
        }
        const key=p=>Math.round(p[0]/eps)+','+Math.round(p[1]/eps);
        const lines=new Map(),visited=new Set();
        for(const e of [...existing,...stroke]){
            e.t.sort((a,b)=>a-b);
            for(let k=1;k<e.t.length;k++){
                const t=e.t[k-1],u=e.t[k];
                if((u-t)*e.len<=eps)continue;
                const [x,y]=lerp(e.a,e.b,(t+u)*.5);
                const h=Math.min(2*eps,(u-t)*e.len/10)/e.len;
                const dx=-e.v[1]*h,dy=e.v[0]*h;
                const l=region(x+dx,y+dy);
                if(l===region(x-dx,y-dy))continue;
                const p=lerp(e.a,e.b,l?t:u),q=lerp(e.a,e.b,l?u:t),a=key(p),b=key(q);
                if(a===b||visited.has(a+'/'+b))continue;
                visited.add(a+'/'+b);
                if(!lines.has(a))lines.set(a,[]);
                lines.get(a).push({p,q,b});
            }
        }
        const result=[];
        while(lines.size){
            const first=lines.keys().next().value, r=[];
            let cur=first,prev;
            do {
                const choices=lines.get(cur);
                if(!choices?.length||r.length>800)return null;
                // At a point contact follow the boundary of the same face.
                if(prev&&choices.length>1){
                    const turn=e=>{
                        const v=diff(e.q,e.p);
                        return Math.atan2(cross(prev,v),prev[0]*v[0]+prev[1]*v[1]);
                    };
                    choices.sort((a,b)=>turn(a)-turn(b));
                }
                const edge=choices.pop();
                if(!choices.length)lines.delete(cur);
                r.push(edge.p);prev=diff(edge.q,edge.p);cur=edge.b;
            }while(cur!==first);
            const clean=r.filter((p,i)=>{
                const a=diff(p,r[(i+r.length-1)%r.length]),b=diff(r[(i+1)%r.length],p);
                return Math.abs(cross(a,b))>eps*Math.max(Math.hypot(...a),Math.hypot(...b));
            });
            if(clean.length>=3&&Math.abs(area(clean))>eps*eps)result.push(clean);
        }
        return result.sort((a,b)=>Math.abs(area(b))-Math.abs(area(a)));
    };
    P.photoContourPose = function (rings,box,size) {
        if(!rings?.length || rings.length>25 || rings.slice(1).flat().length>520)return null;
        const points=rings.flat(),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
        const l=Math.min(...xs),t=Math.min(...ys),w=Math.max(...xs)-l,h=Math.max(...ys)-t;
        const cx=l+w*.5,cy=t+h*.5,c=Math.cos(box.angle),s=Math.sin(box.angle);
        size=Math.max(24,size,w/5,h/5);
        if(size>700||w<2||h<2)return null;
        const width=Math.max(w,size/2),height=Math.max(h,size/2);
        const normalized=rings.map(r=>r.map(([x,y])=>[round((x-cx)/width),round((y-cy)/height)]));
        if(normalized.some(r=>!this.photoVertices({mode:'rect',shapeVertices:r,polygon:'1'})))return null;
        return {size,stretch:width/size,stretchY:height/size,x:box.x+cx*c-cy*s,y:box.y+cx*s+cy*c,
            polygon:'1',shapeVertices:JSON.stringify(normalized[0]),extraContours:normalized.length>1?JSON.stringify(normalized.slice(1)):''};
    };

    P.photoContourEditor = function (ui) {
        const {app,body,selected,wraps,global,wrapOf,markSelector,button,row,say,hint,select,node,keyboard,commit,stateOf}=ui;
        const marks=[...wraps,global].filter(Boolean).flatMap(w=>Array.from(w.querySelectorAll(markSelector)))
            .filter(m=>['rect','triangle'].includes(m.dataset.mode) && !m.dataset.mosaicMode);
        if(!marks.length){
            hint(body,'自由塗り・四角・三角・多角形を選ぶと、描き足しや削り、角の丸みを調整できます。');
            button(row(body),'自由塗りを描く',()=>{ui.context._newPhotoShape='contour';ui.render('shape');},'contour-new');
            return;
        }
        const bar=row(body);
        const choose=select(bar,'編集する図形',marks.map((m,i)=>ui.photoName(wrapOf(m))+' ・ '+
            (m.dataset.polygon?(m.dataset.fillWithBorder==='1'?'自由塗り':'多角形'):ui.names[m.dataset.mode])+' '+(i+1)+
            (app.isShiftPhotoCompareMarkLocked(m)?'（ロック中）':'')),Math.max(0,marks.findIndex(m=>selected.includes(m))));
        const add=button(bar,'＋ 描き足す',()=>{cut=false;view.draw();},'contour-add');
        const trim=button(bar,'－ 削る',()=>{cut=true;view.draw();},'contour-trim');
        const undo=button(bar,'戻す',()=>jump(history,future),'undo');
        const redo=button(bar,'やり直す',()=>jump(future,history),'redo');
        const opts=row(body),field=node(opts,'label','角丸','pa-field pa-curve-range'),slider=node(field,'input');
        Object.assign(slider,{type:'range',min:0,max:100,step:1,value:0});
        slider.setAttribute('aria-label','角の丸み');
        const display=node(field,'output','0%');
        const flat=button(opts,'角を直線に戻す',()=>{if(rounded){save();rounded=0;view.draw();}},'corners-clear');
        const reset=button(opts,'最初に戻す',()=>{save();rings=initial;rounded=initialRadius;view.draw();},'contour-reset');
        hint(body,'写真をなぞって範囲を囲み、指を離すと反映されます。削る範囲を内側に収めると穴を開けられます。');
        let mark,box,rings,initial,initialRadius,rounded,drag,cut=false,locked,history,future,adjusting=false;
        const view=app.photoStudioCanvas(ui,'描き足し・削りと角の丸みを調整',paint);
        const c=view.canvas;
        const apply=ui.primary('輪郭を反映',()=>{
            if(!view.ready||!mark.isConnected||drag||locked||app.isShiftPhotoCompareMarkLocked(mark))return;
            const pose=rings===initial?null:app.photoContourPose(rings,box,+mark.dataset.size||56);
            if(rings!==initial&&!pose)return;
            commit(()=>{
                if(pose){
                    app.applyShiftPhotoCompareSettingsToMark(mark,{size:pose.size,stretch:pose.stretch,stretchY:pose.stretchY});
                    mark.dataset.shapeVertices=pose.shapeVertices;
                    mark.dataset.polygon='1';
                    if(pose.extraContours)mark.dataset.extraContours=pose.extraContours;
                    else delete mark.dataset.extraContours;
                    mark.style.left=pose.x*100/view.scene.bounds.width+'%';
                    mark.style.top=pose.y*100/view.scene.bounds.height+'%';
                    mark.dataset.fitPhoto='1';
                }
                if(rounded)mark.dataset.cornerRound=String(rounded);
                else delete mark.dataset.cornerRound;
                app.renderPhotoAnnotationMarks(view.scene.layer);
                return [stateOf(mark)];
            },'輪郭と角の丸みを更新しました',true);
        });
        const snapshot=()=>({rings,rounded});
        function save(){history.push(snapshot());if(history.length>50)history.shift();future=[];}
        function jump(from,to){
            if(!from.length||drag||locked)return;
            to.push(snapshot());({rings,rounded}=from.pop());adjusting=false;view.draw();
        }
        slider.oninput=()=>{
            if(!adjusting){save();adjusting=true;}
            rounded=+slider.value;view.draw();
        };
        slider.onchange=slider.onblur=()=>{adjusting=false;};
        function paint({ctx,unit}){
            const dirty=rings!==initial||rounded!==initialRadius;
            const busy=!!drag||locked;
            choose.disabled=!!drag||dirty;
            apply.disabled=reset.disabled=busy||!dirty;
            undo.disabled=busy||!history.length;redo.disabled=busy||!future.length;
            slider.disabled=add.disabled=trim.disabled=busy;flat.disabled=busy||!rounded;
            slider.value=rounded;display.textContent=rounded+'%';
            add.setAttribute('aria-pressed',String(!cut));trim.setAttribute('aria-pressed',String(cut));
            const d=mark.dataset;
            ctx.save();ctx.translate(box.x,box.y);ctx.rotate(box.angle);
            const trace=(points)=>{
                points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
            };
            ctx.beginPath();
            for(const r of rings)trace(app.photoRoundCorners(r,rounded));
            ctx.fillStyle=ctx.strokeStyle=d.color;
            if(d.fillWithBorder==='1'){
                ctx.globalAlpha=Number(d.fillAlpha??100)/100;ctx.fill('evenodd');
            }
            ctx.globalAlpha=Number(d.lineAlpha??100)/100;
            ctx.lineWidth=Math.max(1.5*unit,Math.sqrt(box.w*box.h)*.08*(+d.stroke||1));ctx.stroke();
            ctx.globalAlpha=1;
            if(d.lineAlpha==='0'||d.fillWithBorder!=='1'){
                ctx.save();ctx.setLineDash([6*unit,5*unit]);ctx.strokeStyle='#fff';ctx.lineWidth=unit;ctx.stroke();ctx.restore();
            }
            if(drag){
                ctx.beginPath();trace(drag.points);
                ctx.fillStyle=ctx.strokeStyle=cut?'#fb7185':'#2dd4bf';
                ctx.globalAlpha=.38;ctx.fill();ctx.globalAlpha=1;
                ctx.lineWidth=3*unit;ctx.stroke();ctx.setLineDash([5*unit,5*unit]);ctx.lineWidth=unit;ctx.strokeStyle='#062036';ctx.stroke();
            }
            ctx.restore();
            say(locked?'ロックを解除してから編集してください。':(cut?'削る部分を囲みます':'描き足す部分を囲みます')+
                (d.fillWithBorder!=='1'?' ・ 枠線のみの図形です':'')+(d.copyGroup||d.lensGroup?' ・ 連動先にも反映':''));
        }
        function point(e){
            const [x,y]=view.project(e),a=x-box.x,b=y-box.y,cs=Math.cos(box.angle),sn=Math.sin(box.angle);
            return [a*cs+b*sn,b*cs-a*sn];
        }
        c.onpointerdown=e=>{
            if(!view.ready||locked||drag||e.button)return;
            e.preventDefault();c.setPointerCapture(e.pointerId);
            drag={id:e.pointerId,points:[point(e)]};view.draw();
        };
        c.onpointermove=e=>{
            if(drag?.id!==e.pointerId)return;
            const p=point(e);
            if(drag.points.length<4095&&Math.hypot(...diff(p,drag.points.at(-1)))>=view.unit*1.3){
                drag.points.push(p);view.draw();
            }
        };
        c.onpointercancel=c.onlostpointercapture=e=>{if(drag?.id===e.pointerId){drag=null;view.draw();}};
        c.onpointerup=e=>{
            if(drag?.id!==e.pointerId)return;
            const points=app.simplifyPhotoContour([...drag.points,point(e)],view.unit*1.35);
            drag=null;view.draw();
            if(!app.photoVertexPose(points,box,24))return say('線が交差しないよう、もう少し広く囲んでください。');
            let next=app.photoEditContours(rings,points,cut);
            if(!next?.length)return say('図形を残すように範囲を調整してください。');
            if(next.some(r=>r.length>120))next=next.map(r=>r.length>120?app.simplifyPhotoContour(r,view.unit*.45):r);
            if(!app.photoContourPose(next,box,+mark.dataset.size||56))return say('輪郭が複雑すぎます。少しずつ範囲を分けてお試しください。');
            const total=paths=>Math.abs(paths.reduce((s,r)=>s+area(r),0));
            if(Math.abs(total(next)-total(rings))<.0001)return say(cut?'削りたい図形と重ねて囲んでください。':'輪郭の外まで囲んでください。');
            save();rings=next;view.draw();
        };
        keyboard(e=>{
            if(e.key==='Escape'&&drag){drag=null;view.draw();return true;}
            if((e.ctrlKey||e.metaKey)&&/^[zy]$/i.test(e.key)){
                (e.shiftKey||e.key.toLowerCase()==='y'?redo:undo).click();return true;
            }
        });
        function load(){
            mark=marks[+choose.value];history=[];future=[];adjusting=false;drag=null;
            locked=app.isShiftPhotoCompareMarkLocked(mark);
            apply.disabled=reset.disabled=add.disabled=trim.disabled=undo.disabled=redo.disabled=slider.disabled=flat.disabled=true;
            view.load(wrapOf(mark),[mark]);
            if(!view.scene)return;
            box=app.photoMaskGeometry(mark,view.scene.projection);
            rings=initial=app.photoOutlineRings(mark.dataset,true).map(r=>r.map(([x,y])=>[x*box.w,y*box.h]));
            rounded=initialRadius=+mark.dataset.cornerRound||0;
        }
        choose.onchange=load;load();return view.dispose;
    };

})();
