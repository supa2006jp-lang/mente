(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const length=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
    const lerp=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
    const diff=(a,b)=>[a[0]-b[0],a[1]-b[1]],cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
    const valid=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);
    const close=p=>p.concat([p[0]]);
    const stroke=(ctx,a,closed=false)=>{
        if(!a.length)return;
        ctx.beginPath();a.forEach(p=>ctx.lineTo(...p));if(closed)ctx.closePath();ctx.stroke();
    };
    const drawDot=(g,p,unit,fill='#2dd4bf',n=5)=>{
        g.beginPath();g.arc(...p,n*unit,0,Math.PI*2);g.fillStyle=fill;g.fill();
        g.strokeStyle='#10243c';g.lineWidth=1.4*unit;g.stroke();
    };
    const inside=(x,y,paths)=>{
        let yes=false;
        for(const ring of paths)for(let i=0,j=ring.length-1;i<ring.length;j=i++){
            const [ax,ay]=ring[j],[bx,by]=ring[i];
            if((ay>y)!==(by>y)&&x<ax+(bx-ax)*(y-ay)/(by-ay))yes=!yes;
        }
        return yes;
    };
    function meet(a,b,c,d){
        const u=diff(b,a),v=diff(d,c),w=diff(c,a),k=cross(u,v);
        if(Math.abs(k)<1e-9)return null;
        const t=cross(w,v)/k,s=cross(w,u)/k;
        return t>=-1e-9&&t<=1+1e-9&&s>=-1e-9&&s<=1+1e-9?{t,s,p:lerp(a,b,t)}:null;
    }
    P.photoPathPixels=function(d,{width,height}){
        return this.parseShiftPhotoCompareFreehandPoints(d.points).map(p=>[p.x*width/100,p.y*height/100]);
    };
    P.photoPathPercent=(p,b)=>p.map(([x,y])=>({x:x*100/b.width,y:y*100/b.height}));
    P.photoPathLength=function(points,closed=false){
        if(!Array.isArray(points)||points.length<2||!points.every(valid))return 0;
        let n=closed?length(points[0],points.at(-1)):0;
        for(let j=1;j<points.length;j++)n+=length(points[j-1],points[j]);
        return n;
    };
    P.photoClosestPoint=function(points,p){
        let best;
        for(let i=1;i<points.length;i++){
            const a=points[i-1],b=points[i],v=diff(b,a),k=length(a,b);
            if(k<1e-7)continue;
            const delta=diff(p,a),t=Math.min(1,Math.max(0,(delta[0]*v[0]+delta[1]*v[1])/(k*k)));
            const q=lerp(a,b,t),distance=length(p,q);
            if(!best||best.distance>distance)best={point:q,at:i-1+t,distance};
        }
        return best;
    };
    // Keep a true editable pen path. Split its centreline at every edge
    // first so that invisible pieces cannot be picked or restored by moving.
    P.photoClipPen=function(points,paths,outside=false){
        if(!Array.isArray(points)||!points.every(valid)||!paths?.length||!paths.every(r=>r.length>=3&&r.every(valid)))return [];
        const runs=[];let run;
        for(let i=1;i<points.length;i++){
            const a=points[i-1],b=points[i],t=[0,1];
            if(length(a,b)<1e-7)continue;
            for(const r of paths)for(let j=0;j<r.length;j++){
                const v=meet(a,b,r[j],r[(j+1)%r.length]);
                if(v&&v.t>0&&v.t<1)t.push(v.t);
            }
            t.sort((x,y)=>x-y);
            for(let k=1;k<t.length;k++){
                const v=t[k-1],w=t[k];
                if(w-v<1e-8)continue;
                if(inside(...lerp(a,b,(v+w)/2),paths)===!!outside){run=null;continue;}
                if(!run){run=[lerp(a,b,v)];runs.push(run);}
                run.push(lerp(a,b,w));
            }
        }
        return runs.filter(p=>this.photoPathLength(p)>.1);
    };
    // Store the clipping boundary in the line's own frame. The end caps
    // and outer half of a thick stroke stay clipped after resize/rotation.
    P.photoPenFrame=function(pts,paths,outside){
        const p=pts[0];
        let i=1;
        for(let j=2;j<pts.length;j++)if(length(p,pts[j])>length(p,pts[i]))i=j;
        const q=pts[i],k=q&&length(p,q)**2;
        if(!k||k<.0001)return null;
        const [u,v]=diff(q,p);
        return {i,outside:!!outside,rings:paths.map(r=>r.map(t=>{
            const [x,y]=diff(t,p);return [+((x*u+y*v)/k).toFixed(7),+((y*u-x*v)/k).toFixed(7)];
        }))};
    };
    P.readPhotoPenFrame=function(raw){
        if(typeof raw==='string'){if(raw.length>84000)return null;try{raw=JSON.parse(raw);}catch{return null;}}
        if(!raw||!Number.isInteger(raw.i)||raw.i<1||raw.i>=500||!Array.isArray(raw.rings)||!raw.rings.length||raw.rings.length>25)return null;
        let n=0;const rings=[];
        for(const r of raw.rings){
            if(!Array.isArray(r)||r.length<3||(n+=r.length)>2400||!r.every(p=>valid(p)&&Math.max(...p.map(Math.abs))<1e7))return null;
            rings.push(r);
        }
        return {i:raw.i,outside:!!raw.outside,rings};
    };
    P.photoPenClipRings=function(data,rect){
        const f=this.readPhotoPenFrame(data.penFrame);
        if(!f)return null;
        const pts=this.photoPathPixels(data,rect),a=pts[0],z=pts[f.i];
        if(!z)return null;
        const [u,v]=diff(z,a);
        const rings=f.rings.map(r=>r.map(([x,y])=>[rect.x+a[0]+x*u-y*v,rect.y+a[1]+x*v+y*u]));
        if(f.outside){
            const {x,y,width:w,height:h}=rect;
            rings.unshift([[x,y],[x+w,y],[x+w,y+h],[x,y+h]]);
        }
        return rings;
    };
    P.clipPhotoPenCanvas=function(ctx,d,rect){
        const rings=this.photoPenClipRings(d,rect);if(!rings)return;
        ctx.beginPath();
        for(const r of rings){r.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();}
        ctx.clip('evenodd');
    };
    P.clipPhotoPensInLayer=function(layer){
        const list=layer.querySelectorAll('.shift-photo-compare-mark[data-pen-frame]');
        if(!list.length)return;
        const {width,height}=layer.getBoundingClientRect();
        if(!width||!height)return;
        for(const m of list){
            const svg=m.querySelector('svg'),paths=this.photoPenClipRings(m.dataset,{x:0,y:0,width,height});
            if(!paths||!svg)continue;
            const root=paths[0][0],pts=[];
            for(const path of paths)pts.push(...path,path[0],root);
            const clip='polygon(evenodd,'+pts.map(([x,y])=>(x*100/width).toFixed(6)+'% '+(y*100/height).toFixed(6)+'%').join(',')+')';
            if(svg.dataset.penClip!==clip){svg.dataset.penClip=clip;svg.style.clipPath=clip;}
        }
    };
    P.photoPathEditorStroke=function(ctx,pts,color,width){
        ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle=color;ctx.lineWidth=width;stroke(ctx,pts);
    };
    P.photoStrokeInput=function(ui,view,events){
        const canvas=view.canvas;let op;
        function cancel(){
            if(!op)return false;
            op=null;events.cancel?.();view.draw();return true;
        }
        canvas.onpointerdown=e=>{
            if(!view.ready||e.button||op)return;
            const p=view.project(e);if(events.start?.(p,e)===false)return;
            e.preventDefault();canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
            op={id:e.pointerId,pts:[p]};events.move?.(op.pts,p,e);view.draw();
        };
        canvas.onpointermove=e=>{
            if(op?.id!==e.pointerId)return;
            const p=view.project(e);
            if(op.pts.length<4090&&length(p,op.pts.at(-1))>=view.unit*.75)op.pts.push(p);
            events.move?.(op.pts,p,e);view.draw();
        };
        canvas.onpointerup=e=>{
            if(op?.id!==e.pointerId)return;
            const p=view.project(e),q=op.pts;
            op=null;if(length(q.at(-1),p)>.001)q.push(p);
            events.end(q,p,e);view.draw();
        };
        canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(op?.id===e.pointerId)cancel();};
        ui.keyboard(e=>e.key==='Escape'&&cancel());
        return cancel;
    };
    const shapes=m=>['triangle','circle','rect'].includes(m.dataset.mode)&&!m.dataset.arcSweep&&!m.dataset.lensZoom;
    const strokes=m=>['freehand','polyline'].includes(m.dataset.mode);
    function eligible(app,m){
        const d=m.dataset;
        return strokes(m)&&!d.leaderFor&&!d.measureKind&&!d.penFrame&&!d.copyGroup&&d.polylineFill!=='1'&&
            !app.isShiftPhotoCompareMarkLocked(m)&&!app.normalizeShiftPhotoComparePolylineRegionFills(d.polylineRegionFills).length;
    }
    function ringsFor(app,m,scene){
        const b=app.photoMaskGeometry(m,scene.projection);
        if(m.dataset.mode!=='circle')return app.photoShapePath(m.dataset,b);
        const c=Math.cos(b.angle),s=Math.sin(b.angle);
        return [Array.from({length:144},(_,i)=>{
            const a=i*Math.PI/72,u=.5*b.w*Math.cos(a),v=.5*b.h*Math.sin(a);
            return [b.x+u*c-v*s,b.y+u*s+v*c];
        })];
    }
    P.photoFrameRings=function(m,scene){return ringsFor(this,m,scene);};
    P.photoRegionPenEditor=function(ui){
        const {app,body,row,node,wraps,global,selected,markSelector,select,check,photoName,wrapOf,button,primary,commit,say,stateOf,hint}=ui;
        const list=[...wraps,global].filter(Boolean).flatMap(w=>[...w.querySelectorAll(markSelector)].filter(shapes));
        if(!list.length){hint(body,'先に丸・四角・三角・多角形で描ける範囲を囲みます。');button(row(body),'図形を追加',()=>ui.render('shape'));return;}
        const top=row(body),pick=select(top,'基準の図形',list.map((m,i)=>photoName(wrapOf(m))+' ・ '+(i+1)+' '+(m.dataset.polygon?'多角形':ui.names[m.dataset.mode])),Math.max(0,list.findIndex(m=>selected.includes(m))));
        const selectedPens=selected.filter(m=>m.dataset.penFrame&&!app.isShiftPhotoCompareMarkLocked(m));
        const owner=list.findIndex(m=>m.dataset.shapeId&&selectedPens.some(p=>p.dataset.penParent===m.dataset.shapeId&&wrapOf(p)===wrapOf(m)));
        if(owner>=0)pick.value=String(owner);
        const side=select(top,'描ける範囲',['図形の内側','図形の外側']);
        const color=node(top,'input');color.type='color';color.value=app._shiftPhotoCompareMarkColor||'#dc2626';color.setAttribute('aria-label','範囲ペンの色');
        const width=app.photoNumericField(ui,top,'線幅 px',5,1,50);
        const link=check(top,'枠と連動',true);
        const history=[];let active,wrap,mark,rings,notice;
        const manage=row(body);
        const attach=button(manage,'選んだ線を枠に連動',()=>modify(true),'region-link');
        const detach=button(manage,'連動を解除',()=>modify(false),'region-unlink');
        const children=()=>mark.dataset.shapeId?Array.from(wrap.querySelectorAll(markSelector+'[data-pen-parent]')).filter(m=>
            m.dataset.penParent===mark.dataset.shapeId&&!app.isShiftPhotoCompareMarkLocked(m)):[];
        const targetPens=()=>selectedPens.length?selectedPens.filter(m=>wrapOf(m)===wrap):children();
        function modify(enabled){
            if(!view.ready||active||history.length||enabled&&app.isShiftPhotoCompareMarkLocked(mark))return;
            const list=targetPens();
            if(enabled&&list.some(m=>!app.readPhotoPenFrame(m.dataset.penFrame)))return;
            commit(()=>{
                const states=[];
                for(const m of list){
                    if(enabled){if(!app.bindPhotoPen(m,mark,view.scene.bounds))continue;}
                    else {if(!m.dataset.penParent)continue;app.releasePhotoPen(m);}
                    states.push(stateOf(m));
                }
                return states;
            },enabled?'選んだペン線を枠に連動しました':'線を残して枠との連動を解除しました',true);
        }
        const back=button(top,'1つ戻す',()=>{history.pop();notice='';view.draw();},'region-back');
        hint(body,'水色の枠を目印になぞります。「枠と連動」で移動・拡縮・回転に追従します。解除するには枠または線を選んでここを開きます。');
        const view=app.photoStudioCanvas(ui,'選んだ図形の内側または外側に描画',paint);
        const apply=primary('ペン線を反映',()=>{
            if(!view.ready||active||!history.length||!mark.isConnected)return;
            const entries=[];
            for(const s of history)for(const p of s.parts){
                const frame=app.photoPenFrame(p,rings,s.outside);
                if(!frame||!app.readPhotoPenFrame(frame))return say('輪郭が細かすぎます。対象の形を単純にしてください。');
                const pts=app.photoPathPercent(p,view.scene.bounds),size=Math.max(24,s.w/.08);
                entries.push({mode:'freehand',...pts[0],fitPhoto:true,points:pts,outline:false,size,stroke:s.w/(size*.08),color:s.color,penFrame:JSON.stringify(frame)});
            }
            commit(()=>{
                const states=app.photoCreateMany(wrap,entries);
                if(link.checked&&!link.disabled)for(const s of states)app.bindPhotoPen(s.mark,mark,view.scene.bounds);
                return states;
            },entries.length+'本のペン線を追加しました'+(link.checked&&!link.disabled?'（枠と連動）':''),true);
        });
        function paint({ctx:g,unit,scene}){
            rings=ringsFor(app,mark,scene);
            attach.hidden=link.disabled||!selectedPens.length||!targetPens().length;
            detach.hidden=!targetPens().some(m=>m.dataset.penParent);
            attach.disabled=detach.disabled=!!active||!!history.length;
            manage.hidden=attach.hidden&&detach.hidden;
            const outside=side.value==='1';
            for(const s of active?[...history,active]:history){
                g.save();g.beginPath();
                if(s.outside){const r=scene.photo;g.rect(r.x,r.y,r.width,r.height);}
                for(const r of rings){r.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();}
                g.clip('evenodd');
                for(const pts of s.parts)app.photoPathEditorStroke(g,pts,s.color,s.w);
                g.restore();
            }
            g.strokeStyle='#064e57';g.lineWidth=3*unit;for(const p of rings)stroke(g,p,true);
            g.strokeStyle='#5eead4';g.lineWidth=1.4*unit;g.setLineDash([6*unit,3*unit]);for(const p of rings)stroke(g,p,true);
            pick.disabled=!!active||!!history.length;back.disabled=apply.disabled=!!active||!history.length;
            say(notice||((outside?'外側':'内側')+'に描画 ・ '+history.length+'回　'+history.reduce((n,v)=>n+v.parts.length,0)+'本'));
        }
        const cancel=app.photoStrokeInput(ui,view,{
            start(){notice='';},
            move(pts){active={color:color.value,w:Math.min(50,Math.max(1,+width.value||5)),outside:side.value==='1',parts:[pts]};},
            end(pts){
                const path=pts.length>500?pts.filter((_,i)=>i===pts.length-1||i%Math.ceil(pts.length/499)===0):pts;
                const parts=app.photoClipPen(path,rings,active.outside);
                if(!parts.length)notice='指定範囲に残る線がありません。枠の近くをなぞってください。';
                else if(history.reduce((n,s)=>n+s.parts.length,parts.length)>100||parts.some(p=>p.length>500))notice='線が多いため、分けて反映してください。';
                else history.push({...active,parts});
                active=null;
            },cancel(){active=null;}
        });
        function load(){cancel();mark=list[+pick.value];wrap=wrapOf(mark);apply.disabled=true;link.disabled=app.isShiftPhotoCompareMarkLocked(mark);link.checked=!link.disabled;view.load(wrap);}
        side.onchange=()=>{notice='';view.draw();};pick.onchange=load;load();
        return view.dispose;
    };

    P.photoSplitStroke=function(p,at){
        if(!p?.length||!Number.isFinite(at)||at<=1e-6||at>=p.length-1-1e-6)return null;
        const i=Math.floor(at),t=at-i,q=lerp(p[i],p[i+1],t);
        const left=p.slice(0,i+1),right=p.slice(i+1);
        if(length(left.at(-1),q)>1e-7)left.push(q);
        if(length(right[0],q)>1e-7)right.unshift(q);
        return left.length>1&&right.length>1?[left,right]:null;
    };
    P.photoJoinStrokes=function(a,b,startA=false,endB=false){
        if(!a?.length||!b?.length||a.length<2||b.length<2)return null;
        const l=startA?a.slice().reverse():a.slice(),r=endB?b.slice().reverse():b.slice();
        if(length(l.at(-1),r[0])<.01)r.shift();
        return l.length+r.length<=500?l.concat(r):null;
    };
    function arcAt(p,at){
        let size=0;
        for(let i=1;i<p.length&&i-1<at;i++)size+=length(p[i],p[i-1])*Math.min(1,at-i+1);
        return size;
    }
    function indexAt(p,s){
        for(let i=1;i<p.length;i++){
            const d=length(p[i-1],p[i]);
            if(d>1e-8&&s<=d)return i-1+s/d;
            s-=d;
        }
        return p.length-1;
    }
    P.photoWireCrossings=function(a,b){
        const sites=[];
        for(let i=1;i<a.length;i++)for(let j=1;j<b.length;j++){
            const h=meet(a[i-1],a[i],b[j-1],b[j]);if(!h)continue;
            const x=i-1+h.t,y=j-1+h.s;
            if(sites.some(s=>length(s.p,h.p)<.08))continue;
            const first=arcAt(a,x),second=arcAt(b,y);
            sites.push({p:h.p,first,second});
            if(sites.length>=64)return sites;
        }
        return sites;
    };
    // The passing conductor is one editable path. Trim a small gap in
    // the lower path at the arch so it cannot look like a junction.
    P.photoWireBridge=function(a,b,site,radius,flip=false,clearance=2,live=false){
        if(!site||!(radius>0))return null;
        const distA=site.first,distB=site.second;
        const cut=(line,at,r)=>{
            if(at-r<=.2||at+r>=this.photoPathLength(line)-.2)return null;
            const left=this.photoSplitStroke(line,indexAt(line,at-r)),right=this.photoSplitStroke(line,indexAt(line,at+r));
            return left&&right?[left[0],right[1]]:null;
        };
        const halves=cut(a,distA,radius);
        if(!halves)return null;
        const [left,right]=halves,x=left.at(-1),z=right[0],center=lerp(x,z,.5),[u,v]=diff(x,center);
        if(Math.hypot(u,v)<.5)return null;
        const arc=Array.from({length:23},(_,i)=>{
            const t=(i+1)*Math.PI/24*(flip?-1:1),c=Math.cos(t),s=Math.sin(t);
            return [center[0]+u*c-v*s,center[1]+u*s+v*c];
        });
        const bridges=[x,...arc,z],hits=this.photoWireCrossings(bridges,b);
        if(!hits.length)return null;
        const meeting=hits.sort((l,r)=>Math.abs(l.second-distB)-Math.abs(r.second-distB))[0];
        const gap=cut(b,meeting.second,Math.max(2,clearance));
        if(!gap||!live&&left.length+right.length+arc.length>500)return null;
        return {passing:left.concat(arc,right),lower:gap,arc:bridges};
    };
    function replaceLine(app,m,wrap,scene,paths,flags){
        const saved=app.readShiftPhotoCompareMarksFromWrap(wrap)[scene.marks.indexOf(m)];
        if(!saved)return [];
        const marks=[];
        const source=saved.lineSections&&app.photoPathLength(app.photoPathPixels(m.dataset,scene.bounds));
        for(const [i,p] of paths.entries()){
            const points=app.photoPathPercent(p,scene.bounds);
            const data={...saved,...points[0],points,fitPhoto:true,freehandSourcePoints:[],polylineArrowPoints:[],wireId:'',wireLinks:'',wirePaint:'',
                polylineStartArrow:!i&&(flags?.start??saved.polylineStartArrow),
                polylineEndArrow:i===paths.length-1&&(flags?.end??saved.polylineEndArrow)};
            if(flags?.sections)data.lineSections=JSON.stringify(flags.sections);
            else if(source&&paths.length===2){
                const part=app.photoPathLength(p)/source;
                const spans=app.photoMapLineSections(saved.lineSections,t=>i?1-(1-t)/part:t/part);
                data.lineSections=spans.length?JSON.stringify(spans):'';
            }
            for(const key of ['imageX','imageY','imageDisplayWidth','imageDisplayHeight','wrapWidth','wrapHeight'])delete data[key];
            const next=app.newPhotoAnnotation(wrap,data);
            if(!next){marks.forEach(x=>x.remove());return [];}
            m.before(next);marks.push(next);
        }
        return marks;
    }
    function lineEditor(ui,wire){
        const {app,body,row,button,select,wraps,global,markSelector,selected,hint,photoName,say,primary,stateOf,commit,check}=ui;
        const layers=[...wraps,global].filter(Boolean).map(w=>({w,list:[...w.querySelectorAll(markSelector)].filter(m=>eligible(app,m)&&
            !m.dataset.layerHidden&&!app.normalizeShiftPhotoComparePolylineArrowPoints(m.dataset.polylineArrowPoints).length)})).filter(v=>v.list.length>(wire?1:0));
        if(!layers.length){
            hint(body,wire?'同じ写真で、ペンまたは直線を2本以上交差させます。':'手描きのペンまたは直線を先に描きます。');
            hint(body,'ロック、塗り、連動、途中の矢印、範囲ペンが付いた線は対象外です。');return;
        }
        const bar=row(body),photo=select(bar,'線を編集する写真',layers.map(s=>photoName(s.w)),Math.max(0,layers.findIndex(s=>s.list.some(m=>selected.includes(m)))));
        const first=select(bar,wire?'上を通す線':'1本目',[]),aSide=select(bar,'1本目の接続側',['終点','始点']);
        const second=select(bar,'2本目',[]),bSide=select(bar,'2本目の接続側',['始点','終点']);
        const controls=row(body);
        let mode=ui.context._startJoin&&!wire?1:0,wrap,scene,items=[],hit=null,pathA,pathB,sites=[],idx=0,plan,anchor;
        const choices=(wire?['半円で越える','黒丸で接続']:['ハサミで切る','端をつなぐ']).map((s,i)=>
            button(controls,s,()=>{mode=i;anchor=null;refresh();},(wire?'wire-':'cut-')+i));
        const size=app.photoNumericField(ui,controls,'半径 px',9,6,48);
        const flip=check(controls,'半円の向きを反転',false);
        const cycle=button(controls,'次の交点',()=>{idx++;refresh();},'wire-next');
        const range=wire&&select(controls,'交点の範囲',['この交点','この2本の全交点','上の線と交差する全ての線']);
        const batch=()=>wire&&range.value!=='0',all=()=>wire&&range.value==='2';
        const tips=hint(body,'');
        const unlink=wire&&button(controls,'追従を解除',()=>follow(false),'wire-unlink');
        const live=wire&&primary('移動に追従',()=>follow(true),'wire-follow');
        function follow(enabled){
            if(!wire||!itemOK()||enabled&&(!plan||live.disabled))return;
            const ma=items[+first.value],mb=items[+second.value],site=sites[idx];
            if(batch()){
                const others=enabled?plan.touched:items.filter(m=>(all()||m===mb)&&app.photoWirePair(ma,m));
                if(!others.length||others.some(m=>!eligible(app,m)))return;
                commit(()=>{
                    if(!app.setPhotoWireBatch(ma,others,enabled?plan.config:null))return [];
                    app.renderPhotoAnnotationMarks(scene.layer);
                    return [ma,...others].map(stateOf);
                },enabled?plan.plans.length+'か所に'+(mode?'黒丸':'半円')+'を設定しました':'交点の追従を解除しました',true);
                return;
            }
            if(!mb||ma===mb)return;
            const entry=enabled?{at:site.first/app.photoPathLength(pathA),radius:radius(),dot:!!mode,flip:flip.checked}:null;
            commit(()=>{
                if(!app.setPhotoWirePair(ma,mb,entry))return [];
                app.renderPhotoAnnotationMarks(scene.layer);
                return [stateOf(ma),stateOf(mb)];
            },enabled?(mode?'黒丸':'半円')+'が交点に追従します':'交点の追従を解除しました',true);
        }
        const view=app.photoStudioCanvas(ui,wire?'交点を選んで半円または黒丸を付ける':'写真上の線を押して切断・結合',paint);
        const apply=primary('反映',()=>{
            if(batch()||!plan||apply.disabled||!itemOK())return;
            const {a,b,point,flags}=plan;
            commit(()=>{
                if(wire&&app.photoWirePair(items[+first.value],items[+second.value]))app.setPhotoWirePair(items[+first.value],items[+second.value],null);
                if(point){
                    const mark=app.newPhotoAnnotation(wrap,{mode:'circle',size:2*radius(),x:point[0]*100/scene.bounds.width,
                        y:point[1]*100/scene.bounds.height,fitPhoto:true,fillWithBorder:true,outline:false,fillColor:'#000000',color:'#000000',stroke:.35});
                    return mark?[stateOf(mark)]:[];
                }
                const ma=items[+first.value],mb=items[+second.value],created=replaceLine(app,ma,wrap,scene,a,flags);
                if(!created.length)return [];
                if(b?.length){
                    const extra=replaceLine(app,mb,wrap,scene,b);
                    if(!extra.length){created.forEach(m=>m.remove());return [];}
                    created.push(...extra);
                }
                ma.remove();if(b)mb.remove();
                return created.map(stateOf);
            },wire?(point?'接続点に黒丸を追加しました':'交差部分を半円にして下の線に隙間を作りました'):mode?'2本の線をつなぎました':'選んだ位置で切り分けました',true);
        });
        if(wire)apply.classList.remove('pa-primary');
        const radius=()=>Math.min(48,Math.max(6,+size.value||9));
        const color=i=>items[+i.value]?.dataset.color||'#dc2626';
        const lineSize=i=>Math.max(.5,+items[+i.value].dataset.size*.08*(+items[+i.value].dataset.stroke||1));
        const itemOK=()=>[first,...(wire&&!all()||!wire&&mode?[second]:[])].every(el=>items[+el.value]?.isConnected&&eligible(app,items[+el.value]));
        function paint({ctx:g,unit}){
            if(!pathA)return;
            if(batch()&&plan?.paint){
                const rect={x:0,y:0,width:scene.bounds.width,height:scene.bounds.height};
                for(const [m,fx] of [...plan.paint].reverse()){
                    const copy=m.cloneNode(false);
                    copy.dataset.wirePaint=JSON.stringify(fx);
                    if(!app.paintPhotoStyledLine(g,copy,rect))app.photoPathEditorStroke(g,app.photoPathPixels(m.dataset,rect),m.dataset.color,Math.max(1,+m.dataset.size*.08*(+m.dataset.stroke||1)));
                }
                return;
            }
            const show=(p,c,w)=>{strokeLine(p,'#0f172a',w+2*unit);strokeLine(p,c,w);};
            const strokeLine=(p,c,w)=>app.photoPathEditorStroke(g,p,c,w);
            const preview=wire&&!mode&&plan;
            const primaryPaths=plan?.a||[pathA],secondPaths=plan?.b||(pathB?[pathB]:[]);
            for(const p of secondPaths)show(p,color(second),lineSize(second));
            for(const p of primaryPaths)show(p,color(first),lineSize(first));
            if(wire){
                for(const [i,q]of sites.entries()){
                    if(i!==idx)drawDot(g,q.p,unit,'#67e8f9',4);
                    else if(mode){g.fillStyle='#000';g.beginPath();g.arc(...q.p,radius(),0,Math.PI*2);g.fill();}
                    else if(!preview)drawDot(g,q.p,unit,'#fbbf24',6);
                }
            }else if(!mode&&hit)drawDot(g,hit.point,unit,'#fbbf24',6);
            else if(mode){
                for(const [i,item]of items.entries()){
                    const p=app.photoPathPixels(item.dataset,scene.bounds);
                    if(p.length<2)continue;
                    for(const j of [0,1]){
                        const key=i===+first.value&&j===1-(+aSide.value)?'#fbbf24':i===+second.value&&j===+bSide.value?'#2dd4bf':'#e2e8f0';
                        drawDot(g,j?p.at(-1):p[0],unit,key,5);
                    }
                }
            }
        }
        function recallCrossing(restoreOrder=false){
            idx=0;
            if(!wire||!scene)return;
            const a=items[+first.value],b=items[+second.value],info=app.photoWirePair(a,b);
            if(!info)return;
            if(!all())range.value=info.all?'1':'0';
            if(info.reversed&&restoreOrder){const t=second.value;second.value=first.value;first.value=t;}
            mode=info.dot?1:0;size.value=info.radius;flip.checked=info.flip;
            const path=app.photoPathPixels(items[+first.value].dataset,scene.bounds);
            const other=app.photoPathPixels(items[+second.value].dataset,scene.bounds);
            const axis=info.reversed&&!restoreOrder?'second':'first';
            const pos=info.at*app.photoPathLength(axis==='first'?path:other);
            const hits=app.photoWireCrossings(path,other);
            for(let i=1;i<hits.length;i++)if(Math.abs(hits[i][axis]-pos)<Math.abs(hits[idx][axis]-pos))idx=i;
        }
        function compute(){
            if(!pathA?.length)return '線を選んでください。';
            if(wire&&batch()){
                const top=items[+first.value],others=all()?items:[items[+second.value]];
                if(!all()&&(first.value===second.value||!others[0]))return '別の線を選んでください。';
                const config={at:.5,all:true,dot:!!mode,radius:radius(),flip:flip.checked};
                const next=app.photoWireBatchPreview(top,others,config,scene.bounds);
                if(next.excess)return '対象が多いため、2本ずつ指定してください（1本につき32本、64交点まで）。';
                if(!next.count)return '交点がありません。ほかの線を選んでください。';
                plan=next;
                const n=next.plans.length;
                return '交点 '+n+' / '+next.count+'　相手の線 '+next.touched.length+'本'+
                    (n===next.count?'　線を動かしても追従します。':'　端に近い交点などは表示できません。半径や向きを調整してください。');
            }
            if((wire||mode)&&(!pathB||first.value===second.value))return '同じ写真で別の線を2本選んでください。';
            if(wire){
                sites=app.photoWireCrossings(pathA,pathB);idx=sites.length?idx%sites.length:0;
                cycle.disabled=sites.length<2;
                if(!sites.length)return '交点がありません。別の2本を選んでください。';
                const site=sites[idx];
                if(mode)plan={point:site.p};
                else{
                    const gap=(lineSize(first)+lineSize(second))*.5+2;
                    const result=app.photoWireBridge(pathA,pathB,site,radius(),flip.checked,gap);
                    if(!result)return '端や曲がり角に近いため、半径や向きを変えてください。';
                    const {width:w,height:h}=scene.bounds;
                    if(result.passing.some(([x,y])=>x<0||x>w||y<0||y>h))return '半円が枠の外です。向きを反転してください。';
                    const len=app.photoPathLength(pathA),out=app.photoPathLength(result.passing);
                    const k=site.first-radius(),end=site.first+radius(),arc=app.photoPathLength(result.arc);
                    const sections=app.photoMapLineSections(items[+first.value].dataset.lineSections,t=>{
                        const p=t*len;
                        return (p<=k?p:p>=end?p+out-len:k+(p-k)*arc/(end-k))/out;
                    });
                    plan={a:[result.passing],b:result.lower,flags:{sections}};
                }
                return '交点 '+(idx+1)+' / '+sites.length+'　「移動に追従」で元の2本を保ちます。';
            }
            if(!mode){
                if(!hit)return '線の途中を押して、切る位置を決めます。';
                const a=app.photoSplitStroke(pathA,hit.at);
                if(!a||a.some(p=>app.photoPathLength(p)<1))return '端に近すぎます。線の途中を押してください。';
                plan={a};return '2本に分けます。反映後は個別に動かせます。';
            }
            const a=app.photoJoinStrokes(pathA,pathB,+aSide.value,+bSide.value);
            if(!a)return '500点を超えます。区間を短くしてください。';
            const ma=items[+first.value].dataset,mb=items[+second.value].dataset;
            const out=app.photoPathLength(a),k=app.photoPathLength(pathA)/out,j=app.photoPathLength(pathB)/out;
            const joint=1-j<k?(k+1-j)/2:k;
            const sections=[
                ...app.photoMapLineSections(ma.lineSections,t=>joint*(+aSide.value?1-t:t)),
                ...app.photoMapLineSections(mb.lineSections,t=>1-Math.min(j,1-joint)*(+bSide.value?t:1-t))
            ];
            if(sections.length>100)return '合わせて100区間を超えます。「区間の色・太さ」で区間を減らしてください。';
            plan={a:[a],b:[],flags:{sections,start:ma[+aSide.value?'polylineEndArrow':'polylineStartArrow']==='1',
                end:mb[+bSide.value?'polylineStartArrow':'polylineEndArrow']==='1'}};
            return anchor?'もう一方の線の端を押してください。':'黄色と緑の点をつなぎます。1本目の種類と色を使います。';
        }
        let seq=0;
        async function refresh(){
            const n=++seq;plan=null;apply.disabled=true;sites=[];if(wire){live.disabled=true;unlink.hidden=true;}
            choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)));
            for(const el of [aSide,bSide])el.parentElement.hidden=wire||!mode;
            second.parentElement.hidden=all()||!wire&&!mode;size.parentElement.hidden=!wire;flip.parentElement.hidden=!wire||!!mode;cycle.hidden=!wire||batch();
            apply.hidden=!!batch();
            apply.textContent=wire?(mode?'黒丸を固定':'半円を固定'):mode?'2本をつなぐ':'ここで切る';
            tips.textContent=batch()?'交点をまとめて設定します。元の線は残り、線を移動すると印も追従します。選んだ線同士の設定を置き換えます。':wire?'線を2本選び、交点を押します。「移動に追従」なら線を動かすと交点も移ります。固定すると下の線を分けるか、別の黒丸を置きます。':
                mode?'2本の端点を順に押すか、上の一覧で接続する端を選びます。':'手描き線・折れ線を押して切ります。位置は何度でも指定し直せます。';
            const ma=items[+first.value],mb=(wire||mode)&&items[+second.value];
            if(!scene||!ma)return;
            pathA=app.photoPathPixels(ma.dataset,scene.bounds);
            pathB=mb&&mb!==ma?app.photoPathPixels(mb.dataset,scene.bounds):null;
            const message=compute();
            await view.load(wrap,plan?.paint?[...plan.paint.keys()]:[ma,...(pathB?[mb]:[])]);
            if(n!==seq||!view.ready)return;
            say(message);apply.disabled=!plan||!!anchor;
            if(wire){
                if(batch()){
                    live.disabled=!plan?.plans?.length;
                    live.textContent=(plan?.plans?.length||0)+'か所に'+(mode?'黒丸':'半円')+'を設定';
                    unlink.hidden=!items.some(m=>(all()||m===mb)&&app.photoWirePair(ma,m));
                    return;
                }
                const paired=app.photoWirePair(ma,mb);
                unlink.hidden=!paired;live.disabled=!plan;
                live.textContent=paired?'追従を更新':'移動に追従';
                if(paired&&!sites.length)say('追従中です。2本が交差すると印が戻ります。');
            }
        }
        function load(){
            ({w:wrap,list:items}=layers[+photo.value]);scene=app.photoReviewScene(wrap);
            const selectedIds=[];
            for(const field of [first,second]){
                field.replaceChildren();
                items.forEach((m,i)=>field.add(new Option((i+1)+' '+ui.names[m.dataset.mode]+' '+m.dataset.color,String(i))));
                const next=items.findIndex((m,i)=>selected.includes(m)&&!selectedIds.includes(i));
                field.selectedIndex=next>=0?next:items.findIndex((_,i)=>!selectedIds.includes(i));
                selectedIds.push(field.selectedIndex);
            }
            if(wire){
                const ma=items[+first.value];
                const paired=items.findIndex(m=>app.photoWirePair(ma,m));
                if(paired>=0&&!selected.includes(items[+second.value]))second.value=String(paired);
                recallCrossing(true);
            }
            if(items.length===1)choices[1].disabled=true;
            else choices[1].disabled=false;
            if(items.length===1)mode=0;
            hit=anchor=null;refresh();
        }
        view.canvas.onpointerdown=e=>{
            if(!view.ready||e.button)return;e.preventDefault();
            const p=view.project(e),d=(e.pointerType==='touch'?25:17)*view.unit;
            if(wire){
                if(batch()||!sites.length)return;
                idx=sites.map(s=>length(s.p,p)).reduce((j,v,i,a)=>v<a[j]?i:j,0);
            }else{
                let best;
                for(const [i,m]of items.entries()){
                    const pts=app.photoPathPixels(m.dataset,scene.bounds);
                    if(mode){
                        if(pts.length<2)continue;
                        for(const j of [0,1]){
                            const distance=length(p,j?pts.at(-1):pts[0]);
                            if((!best||distance<best.distance)&&i!==anchor?.i)best={distance,i,j};
                        }
                    }else{
                        const pt=app.photoClosestPoint(pts,p);
                        if(pt&&(!best||pt.distance<best.distance))best={...pt,i};
                    }
                }
                if(!best||best.distance>d)return say('線の近くを押してください。');
                if(!mode){first.value=best.i;hit=best;}
                else if(!anchor){first.value=best.i;aSide.value=1-best.j;anchor=best;if(first.value===second.value)second.value=best.i===0?1:0;}
                else{second.value=best.i;bSide.value=best.j;anchor=null;}
            }
            refresh();
        };
        photo.onchange=load;
        for(const ctrl of [first,second,aSide,bSide])ctrl.onchange=()=>{hit=anchor=null;recallCrossing();refresh();};
        if(wire)range.onchange=()=>{idx=0;refresh();};
        size.onchange=flip.onchange=()=>refresh();
        load();return ()=>{seq++;view.dispose();};
    }
    P.photoCutEditor=ui=>lineEditor(ui,false);
    P.photoCrossEditor=ui=>lineEditor(ui,true);

    const traceKinds=['path','perimeter','boundary'];
    P.isPhotoCurve=k=>traceKinds.includes(k);
    P.photoTraceGeometry=function(m,projection){
        const b=projection.rect,d=m.dataset;
        if(d.measureKind==='path'){
            const pts=this.photoPathPixels(d,b).map(([x,y])=>[x+b.x,y+b.y]);
            return pts.length>=2?{pts,anchor:pts[Math.floor(pts.length/2)],pixels:this.photoPathLength(pts)}:null;
        }
        if(!shapes(m))return null;
        const rings=ringsFor(this,m,{projection});
        if(!rings?.length)return null;
        const boundary=d.measureKind==='boundary';
        // Ignore holes for the external perimeter, count separate islands.
        const loops=boundary?rings:rings.filter((r,i)=>!inside(...r[0],rings.filter((_,j)=>i!==j)));
        if(!loops.length)return null;
        const box=this.photoMaskGeometry(m,projection);
        return {pts:close(loops[0]),rings:loops.map(close),anchor:[box.x,box.y],
            pixels:loops.reduce((n,r)=>n+this.photoPathLength(r,true),0)};
    };
    P.photoLengthEditor=function(ui){
        const {app,body,row,button,select,wraps,selected,wrapOf,markSelector,hint,photoName,say,commit,primary,stateOf,check,node}=ui;
        if(!wraps.length){hint(body,'写真を開いてください。');return;}
        const eligible=m=>(strokes(m)||shapes(m))&&!m.dataset.arcSweep&&!m.dataset.leaderFor&&
            (!m.dataset.measureKind||app.isPhotoCurve(m.dataset.measureKind));
        const top=row(body),pick=select(top,'測定する写真',wraps.map(photoName),Math.max(0,wraps.indexOf(selected[0]&&wrapOf(selected[0]))));
        const from=select(top,'測る線・輪郭',[]);
        const options=row(body),holes=check(options,'穴の周囲も含める',false);
        const back=button(options,'最後の線を消す',()=>{path=[];view.draw();},'length-clear');
        button(options,'基準を設定',()=>ui.render('measure'),'length-scale');
        const output=node(options,'output',null,'pa-measured-length');output.setAttribute('aria-live','polite');
        const tips=hint(body,'');
        let wrap,items=[],path=[],active,scale,record,mark,kind;
        const view=app.photoStudioCanvas(ui,'写真の曲線をなぞるか、選んだ図形の周囲を測る',paint);
        const drop=button(ui.actions,'測定表示を外す',()=>{
            if(!mark||!app.isPhotoCurve(mark.dataset.measureKind)||app.isShiftPhotoCompareMarkLocked(mark))return;
            commit(()=>{delete mark.dataset.measureKind;delete mark.dataset.measureText;return [stateOf(mark)];},'線を残して数値を外しました',true);
        },'length-remove');
        const save=primary('測定値を付ける',()=>{
            if(!view.ready||!record||save.disabled)return;
            const text=record;
            commit(()=>{
                if(!mark){
                    const pts=app.photoPathPercent(path,view.scene.bounds);
                    mark=app.newPhotoAnnotation(wrap,{...pts[0],mode:'freehand',points:pts,fitPhoto:true,size:36,stroke:1,outline:true,color:app._shiftPhotoCompareMarkColor||'#dc2626'});
                }
                if(!mark||app.isShiftPhotoCompareMarkLocked(mark))return [];
                mark.dataset.measureKind=kind;mark.dataset.measureText=text;mark.dataset.fitPhoto='1';
                return [stateOf(mark)];
            },text+' を追加しました',true);
        });
        function paint({ctx:g,unit,scene}){
            mark=items[+from.value-1]||null;
            const shape=!!mark&&shapes(mark);
            kind=shape?(holes.checked?'boundary':'perimeter'):'path';
            const geometry=mark&&app.photoTraceGeometry({dataset:{...mark.dataset,measureKind:kind},style:mark.style},scene.projection);
            const rings=geometry?.rings||[geometry?.pts||active||path];
            const pixels=geometry?.pixels||app.photoPathLength(rings[0]);
            const value=app.photoEstimateLength(scale,scene.photo.width,scene.photo.height,pixels);
            const locked=mark&&app.isShiftPhotoCompareMarkLocked(mark);
            record=value?app.photoMeasureLabel(kind,value,scale.unit):'';
            output.textContent=record||(pixels?'画面上 '+(+pixels.toFixed(2))+' px':'');
            holes.parentElement.hidden=!shape;
            from.disabled=pick.disabled=!!active;back.hidden=!!mark;back.disabled=!!active||!path.length;
            drop.hidden=!mark||!app.isPhotoCurve(mark.dataset.measureKind);drop.disabled=!!locked;
            save.disabled=!record||!!active||!!locked;
            for(const r of rings)if(r?.length>1){
                app.photoPathEditorStroke(g,r,'#081a30',6*unit);app.photoPathEditorStroke(g,r,'#2dd4bf',3*unit);
                if(!shape){drawDot(g,r[0],unit);drawDot(g,r.at(-1),unit,'#fbbf24');}
            }
            tips.textContent=shape?'塗りの輪郭を一周した長さです。くり抜いた穴を加算することもできます。':
                mark?'選んだ線に沿った長さです。線の太さは含めません。':'始点から終点まで、配管や亀裂の中心を一筆でなぞってください。';
            say(!scale?'先に「寸法測定」で基準を保存してください。px は現在の表示上の長さです。':
                locked?'ロック中です。測定値を付けるにはロックを解除します。':'測定は目安です。測る部位と同じ平面上の基準を使ってください。');
        }
        const cancel=app.photoStrokeInput(ui,view,{
            start(){return !mark;},move(pts){active=pts;},
            end(pts){
                const simplified=pts.length>500?pts.filter((_,i)=>i===pts.length-1||i%Math.ceil(pts.length/499)===0):pts;
                if(simplified.length>1)path=simplified;
                active=null;
            },cancel(){active=null;}
        });
        function load(){
            cancel();wrap=wraps[+pick.value];scale=app.photoGuideState(wrap)?.scale;path=[];mark=null;
            items=Array.from(wrap.querySelectorAll(markSelector)).filter(eligible);
            from.replaceChildren(new Option('新しくなぞる','0'));
            items.forEach((m,i)=>from.add(new Option((i+1)+' '+(m.dataset.polygon?'多角形':ui.names[m.dataset.mode])+' '+m.dataset.color,String(i+1))));
            from.value=items.findIndex(m=>selected.includes(m))+1;
            holes.checked=items[+from.value-1]?.dataset.measureKind==='boundary';
            save.disabled=true;drop.hidden=true;view.load(wrap);
        }
        from.onchange=()=>{holes.checked=items[+from.value-1]?.dataset.measureKind==='boundary';view.draw();};
        holes.onchange=()=>view.draw();pick.onchange=load;load();return view.dispose;
    };
})();
