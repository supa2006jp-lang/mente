(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
    const unitScale={mm:1,cm:10,m:1000};
    // Keep calculations unrounded. Match the readable precision used
    // on photo measurements when displaying a comparison.
    const shorten=x=>{
        const v=Math.abs(x);
        return +x.toFixed(v>=100?1:v>=1?2:4)||+x.toPrecision(2);
    };
    const valueText=n=>Number.isFinite(n)?String(shorten(n)):'—';
    const signed=n=>(n>0?'+':'')+valueText(n);
    const size=img=>[img.naturalWidth||img.width,img.naturalHeight||img.height];
    function pair(ui,refresh){
        const {body,wraps,selected,select,row,button,wrapOf,photoName}=ui;
        const bar=row(body),names=wraps.map(photoName);
        const index=wraps.indexOf(selected[0]&&wrapOf(selected[0]));
        const left=select(bar,'変更前',names,0),right=select(bar,'変更後',names,index>0?index:1);
        if(ui.context._sheetPair){
            const [a,b]=ui.context._sheetPair.map(w=>wraps.indexOf(w));
            if(a>=0&&b>=0&&a!==b){left.value=a;right.value=b;}
        }
        function swap(){
            [left.value,right.value]=[right.value,left.value];refresh();
        }
        let previous=[left.value,right.value];
        function change(){
            if(left.value===right.value)(this===left?right:left).value=previous[this===left?0:1];
            previous=[left.value,right.value];refresh();
        }
        left.onchange=right.onchange=change;
        button(bar,'入れ替え',()=>{swap();previous=[left.value,right.value];},'pair-swap');
        return {bar,get wraps(){return [wraps[+left.value],wraps[+right.value]];}};
    }
    P.photoPairControls=pair;
    function panels(ui){
        const grid=ui.node(ui.body,'div',null,'pa-pair-grid');
        return [0,1].map(i=>{
            const pane=ui.node(grid,'div',null,'pa-pair-view'),bar=ui.row(pane);
            const title=ui.node(bar,'strong',i?'変更後':'変更前');
            const pad=ui.node(pane,'div',null,'pa-pair-pad'),canvas=ui.node(pad,'canvas');
            canvas.setAttribute('aria-label',title.textContent+'の写真');
            canvas.width=1;canvas.height=1;
            return {canvas,bar,pad,title};
        });
    }
    // Always render masked photos through the opaque review compositor,
    // including masks on the common layer even when annotations are hidden.
    P.photoPairSurface=async function(scene,ink=false,detail=false){
        if(!scene?.image||!scene.photo?.width)throw Error('写真を読み込んでから開いてください。');
        if(!scene.masks.length&&(!ink||detail&&!scene.marks.some(m=>m.dataset.mode==='image')))return scene.image;
        const hide=scene.marks.filter(m=>!ink||detail&&m.dataset.mode!=='image');
        return scene.render(scene.photo,new Map(hide.map(m=>[m,null])),ink&&!detail);
    };
    P.photoSyncViewport=function(current,z,from=[.5,.5],to=from){
        const zoom=clamp(z,1,12),r=.5/zoom;
        const [x,y]=['x','y'].map((key,i)=>clamp(current[key]+(from[i]-.5)/current.zoom-(to[i]-.5)/zoom,r,1-r));
        return {x,y,zoom};
    };
    P.photoSyncEditor=function(ui){
        const {app,body,node,button,check,row,hint,wraps,say,keyboard,photoName}=ui;
        if(wraps.length<2){hint(body,'同期拡大には写真を2枚以上開いてください。');return;}
        const set=pair(ui,load),ink=check(set.bar,'描画も表示',true);
        const tools=row(body);
        set.bar.classList.add('pa-pair-selection');
        tools.classList.add('pa-sync-zoom');
        const minus=button(tools,'−',()=>zoomAt(view.zoom/1.4),'sync-minus');
        minus.setAttribute('aria-label','縮小');
        const zoom=node(tools,'input');zoom.type='range';zoom.min=1;zoom.max=12;zoom.step=.01;
        zoom.setAttribute('aria-label','同期倍率');
        const plus=button(tools,'＋',()=>zoomAt(view.zoom*1.4),'sync-plus');
        plus.setAttribute('aria-label','拡大');
        const level=node(tools,'output');
        button(tools,'全体に戻す',()=>zoomAt(1),'sync-fit');
        const lines=check(tools,'十字線',true);
        const panes=panels(ui);
        hint(body,'片方をホイール・ピンチで拡大し、ドラッグで2枚を同時に動かします。ダブルクリックでその場所を拡大します。');
        let sources=[],view={x:.5,y:.5,zoom:1},seq=0,gesture,ready=false,origin;
        const sketch=app.photoSyncSketch(ui,set,panes,paint,()=>view,ink);
        function zoomAt(z,p){if(!ready||gesture?.drawing)return;view=app.photoSyncViewport(view,z,p);paint();}
        function paint(){
            zoom.value=view.zoom;level.textContent=+view.zoom.toFixed(2)+'倍';
            minus.disabled=!ready||view.zoom<=1;plus.disabled=!ready||view.zoom>=12;zoom.disabled=!ready;
            if(!ready)return;
            panes.forEach(({canvas},i)=>{
                const ctx=canvas.getContext('2d'),img=sketch.edit.surface(i)||sources[i],[w,h]=size(img);
                const sx=(view.x-.5/view.zoom)*w,sy=(view.y-.5/view.zoom)*h;
                ctx.clearRect(0,0,canvas.width,canvas.height);
                ctx.drawImage(img,sx,sy,w/view.zoom,h/view.zoom,0,0,canvas.width,canvas.height);
                canvas.dataset.viewport=[view.zoom,view.x,view.y].map(x=>x.toFixed(6)).join(',');
                sketch.draw(i,canvas,ctx);
                if(lines.checked){
                    const x=canvas.width/2,y=canvas.height/2,k=canvas.width/Math.max(1,canvas.clientWidth);
                    ctx.beginPath();
                    for(const a of [-1,1]){
                        ctx.moveTo(x+4*k*a,y);ctx.lineTo(x+15*k*a,y);
                        ctx.moveTo(x,y+4*k*a);ctx.lineTo(x,y+15*k*a);
                    }
                    ctx.lineWidth=3*k;ctx.strokeStyle='#071224';ctx.stroke();
                    ctx.lineWidth=1.5*k;ctx.strokeStyle='#5eead4';ctx.stroke();
                }
            });
        }
        async function load(reset=true){
            const id=++seq;ready=false;sketch.cancel();gesture=null;sources=[];origin=null;
            if(reset)view={x:.5,y:.5,zoom:1};
            const pair=set.wraps;
            panes.forEach(({canvas,title},i)=>{
                title.textContent=(i?'変更後  ':'変更前  ')+photoName(pair[i]);
                canvas.width=canvas.height=1;delete canvas.dataset.viewport;
            });
            paint();say('写真を準備しています…');
            try{
                const images=await Promise.all(pair.map(w=>app.photoPairSurface(app.photoReviewScene(w),ink.checked)));
                if(id!==seq)return;
                sources=images;ready=true;
                panes.forEach(({canvas},i)=>{
                    const [w,h]=size(sources[i]),k=1800/Math.max(w,h);
                    canvas.width=Math.max(1,Math.round(w*k));canvas.height=Math.max(1,Math.round(h*k));
                    canvas.style.setProperty('--pair-ratio',String(w/h));
                });
                sketch.edit.load();paint();if(!sketch.edit.enabled)say('同じ倍率・相対位置で表示中。撮影位置が違うときは「位置合わせ」で補正できます。');
            }catch{if(id===seq)say('写真を読み込めませんでした。2枚とも表示されてからお試しください。');}
        }
        for(const {canvas:c} of panes){
            c.tabIndex=0;
            // A selection change can reveal a second-photo field or hide the
            // stroke control. Keep a tap stationary even if the pane reflows.
            const point=e=>{const r=gesture?.drawing?gesture.frame:c.getBoundingClientRect();return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];};
            const measure=()=>{
                const [a,b=a]=[...gesture.values()];
                return {mid:a.map((x,i)=>(x+b[i])/2),
                    length:Math.max(1,Math.hypot((a[0]-b[0])*c.clientWidth,(a[1]-b[1])*c.clientHeight))};
            };
            // Prevent page scrolling only over a comparison image.
            c.addEventListener('wheel',e=>e.preventDefault(),{passive:false});
            c.ondblclick=e=>{
                if(sketch.enabled)return;
                if(!ready)return;
                view=app.photoSyncViewport(view,view.zoom>=11.99?1:view.zoom*2,point(e),[.5,.5]);paint();
            };
            c.onpointerdown=e=>{
                if(!ready||e.button||gesture&&(gesture.target!==c||gesture.size>=2))return;
                e.preventDefault();c.focus({preventScroll:true});c.setPointerCapture(e.pointerId);
                if(!gesture){gesture=new Map();gesture.target=c;gesture.frame=c.getBoundingClientRect();}
                gesture.set(e.pointerId,point(e));origin={...measure(),view};
                if(gesture.size===1)gesture.drawing=sketch.start(e.pointerId,c,point(e));
                else{sketch.cancel();gesture.drawing=false;}
                if(!gesture.drawing)c.classList.add('is-dragging');
            };
            c.onpointermove=e=>{
                if(!gesture?.has(e.pointerId))return;
                if(gesture.drawing){gesture.set(e.pointerId,point(e));sketch.move(e.pointerId,point(e));return;}
                gesture.set(e.pointerId,point(e));const {mid,length}=measure();
                view=app.photoSyncViewport(origin.view,origin.view.zoom*length/origin.length,origin.mid,mid);paint();
            };
            c.onlostpointercapture=c.onpointercancel=c.onpointerup=e=>{
                if(!gesture?.delete(e.pointerId))return;
                if(gesture.drawing)sketch.end(e.pointerId,point(e),e.type==='pointerup');
                if(!gesture.size){gesture=null;c.classList.remove('is-dragging');}
                else origin={...measure(),view};
            };
        }
        keyboard(e=>{
            if(!ready||!panes.some(p=>p.canvas===e.target))return false;
            if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z')return sketch.undo();
            if(gesture?.drawing)return true;
            if(sketch.edit.key(e))return true;
            if(['+','=','-','0'].includes(e.key)){zoomAt(e.key==='0'?1:view.zoom*(e.key==='-' ? .8 : 1.25));return true;}
            if(!e.key.startsWith('Arrow'))return false;
            const shift=e.shiftKey ? .2 : .05;
            view=app.photoSyncViewport(view,view.zoom,[.5+shift*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),
                .5+shift*((e.key==='ArrowDown')-(e.key==='ArrowUp'))],[.5,.5]);paint();return true;
        });
        // Edge can omit the first wheel event on a freshly swapped canvas
        // after several modal edits. Read it in passive capture, and leave
        // scroll cancellation to the two canvas targets above.
        const wheel=e=>{
            if(gesture||!ready||!panes.some(p=>p.canvas===e.target))return;
            const r=e.target.getBoundingClientRect();
            if(!r.width||!r.height)return;
            const anchor=[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];
            zoomAt(view.zoom*Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-240,240)*.0025),anchor);
        };
        window.addEventListener('wheel',wheel,{passive:true,capture:true});
        zoom.oninput=()=>zoomAt(+zoom.value);ink.onchange=()=>load(false);lines.onchange=paint;
        const observer=new ResizeObserver(()=>{if(ready&&!gesture)paint();});
        for(const {canvas} of panes)observer.observe(canvas);
        load();return ()=>{observer.disconnect();window.removeEventListener('wheel',wheel,true);sketch.edit.dispose();seq++;sources=[];for(const p of panes)p.canvas.width=p.canvas.height=1;};
    };

    P.photoMetricDelta=function(before,after,kind='length'){
        const dimension=kind==='area'?2:1;
        if(!before||!after||![before,after].every(a=>Number.isFinite(a.value)&&a.value>=0&&Object.hasOwn(unitScale,a.unit)))return null;
        const a=before.value,b=after.value*(unitScale[after.unit]/unitScale[before.unit])**dimension;
        let delta=b-a;
        if(Math.abs(delta)<Math.max(a,b)*1e-12)delta=0;
        const rate=a>0?100*delta/a:null;
        return [b,delta,rate??0].every(Number.isFinite)?{before:a,after:b,unit:before.unit+(dimension===2?'²':''),delta,rate}:null;
    };
    P.photoMetricRows=function(wrap,scene){
        if(!scene?.image)return [];
        const scale=this.photoGuideState(wrap)?.scale;
        const {width,height}=scene.photo,b=scene.bounds;
        return scene.marks.flatMap((m,i)=>{
            const d=m.dataset;
            if(d.measureKind==='chain'){
                const pts=this.photoPathPixels(d,b);
                return pts.length>1?[{i,mark:m,kind:'length',value:this.photoEstimateLength(scale,width,height,this.photoPathLength(pts)),unit:scale?.unit,g:{pts},auto:true}]:[];
            }
            if(this.isPhotoCurve?.(d.measureKind)){
                const g=this.photoTraceGeometry(m,scene.projection);
                return g?[{i,mark:m,kind:'length',value:this.photoEstimateLength(scale,width,height,g.pixels),unit:scale?.unit,g,auto:true}]:[];
            }
            const kind=d.measureKind||(d.mode==='dimension'?'length':d.mode==='circle'&&!d.arcSweep?'diameter':
                ['rect','triangle'].includes(d.mode)?'area':null);
            if(!kind||kind==='angle'||d.lensZoom||d.spotlight)return [];
            let g;
            if(kind==='length'){
                const ends=this.getShiftPhotoCompareArrowEndpointPixels(m,wrap);
                if(ends)g={pts:[ends.start,ends.end].map(p=>[p.x-b.left,p.y-b.top])};
            }else g=this.photoMeasureGeometry({dataset:{...d,measureKind:kind},style:m.style},scene.projection);
            if(!g)return [];
            let value=this.photoMeasureValue(kind==='length'?'test':kind,g.pts,scale,width,height);
            if(scale&&g.rings?.length>1){
                const k=this.photoEstimateLength(scale,width,height,1);
                let area=0;
                for(const r of g.rings)for(let j=0;j<r.length;j++){
                    const [x,y]=r[j],[u,v]=r[(j+1)%r.length];area+=x*v-y*u;
                }
                value=Math.abs(area)*k*k/2;
            }
            return [{i,mark:m,kind,value,unit:scale?.unit,g,auto:!!d.measureKind||d.autoMeasure==='1'}];
        }).sort((a,b)=>Number(b.auto)-Number(a.auto));
    };
    P.photoMetricEditor=function(ui){
        const {app,body,wraps,selected,node,select,hint,button,row,say,photoName}=ui;
        if(wraps.length<2){hint(body,'寸法比較には写真を2枚以上開いてください。');return;}
        const set=pair(ui,load),kinds=['length','diameter','area'],labels=['長さ','直径・幅','面積'];
        const kind=select(set.bar,'比べる寸法',labels);
        const result=node(body,'div',null,'pa-metric-result');result.setAttribute('role','status');
        const panes=panels(ui);
        for(const [i,p]of panes.entries()){
            p.pick=select(p.bar,i?'変更後の対象':'変更前の対象',[]);
            p.pick.onchange=draw;
            p.value=node(p.pad.parentElement,'div',null,'pa-metric-value');
            p.edit=button(p.value,'寸法測定へ',()=>{
                ui.context._measureTarget=set.wraps[i];ui.render('measure');delete ui.context._measureTarget;
            },'metrics-measure-'+i);
            p.reading=node(p.value,'strong');
            p.canvas.onclick=e=>{
                const r=p.canvas.getBoundingClientRect(),f=p.scene?.photo;
                if(!f||!r.width)return;
                const x=f.x+(e.clientX-r.left)*f.width/r.width,y=f.y+(e.clientY-r.top)*f.height/r.height;
                const near=p.list?.map(({g},j)=>{
                    const d=Math.min(...g.pts.map(([a,b],k)=>{
                        const [u,v]=g.pts[(k+1)%g.pts.length],dx=u-a,dy=v-b;
                        const t=clamp(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1),0,1);
                        return Math.hypot(x-a-dx*t,y-b-dy*t);
                    }));
                    return {j,d};
                }).sort((a,b)=>a.d-b.d)[0];
                if(near){p.pick.value=near.j;draw();}
            };
        }
        hint(body,'同じ部位を左右で選びます。写真上の線を押しても切り替えできます。各写真の基準から計算した目安です。斜め撮影や奥行きで誤差が出ます。');
        let seq=0;
        function choose(){
            for(const p of panes){
                p.list=p.rows.filter(r=>r.kind===kinds[+kind.value]);
                p.pick.replaceChildren(...p.list.map((r,i)=>new Option(
                    (r.g.ellipse?'幅':r.kind==='diameter'?'直径':labels[+kind.value])+' '+(i+1)+(r.auto?'':'（図形）'),i)));
                if(!p.list.length)p.pick.add(new Option('対象なし',''));
                p.pick.disabled=!p.list.length;
                p.pick.selectedIndex=Math.max(0,p.list.findIndex(r=>selected.includes(r.mark)));
            }
            draw();
        }
        function draw(){
            const items=panes.map(p=>p.list[+p.pick.value]);
            let missing=false;
            for(const [i,p] of panes.entries()){
                const r=items[i],c=p.canvas,ctx=c.getContext('2d'),scene=p.scene;
                p.reading.textContent=!p.scale?'基準を指定してください':!r?'対象を追加してください':
                    r.value>0?'約 '+valueText(r.value)+' '+r.unit+(r.kind==='area'?'²':''):'測定できません';
                if(!p.scale)missing=true;
                if(!p.img)continue;
                ctx.drawImage(p.img,0,0,c.width,c.height);
                if(!r)continue;
                const f=scene.photo,k=c.width/f.width,u=f.width/Math.max(1,c.clientWidth);
                ctx.save();ctx.scale(k,c.height/f.height);ctx.translate(-f.x,-f.y);
                ctx.lineCap=ctx.lineJoin='round';ctx.beginPath();
                for(const pts of r.g.rings||[r.g.pts]){
                    pts.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));
                    if(r.kind==='area')ctx.closePath();
                }
                if(r.kind==='area'){ctx.fillStyle='rgba(94,234,212,.24)';ctx.fill('evenodd');}
                const color=i?'#facc15':'#5eead4';
                ctx.strokeStyle='#0b1325';ctx.lineWidth=6*u;ctx.stroke();ctx.strokeStyle=color;ctx.lineWidth=3*u;ctx.stroke();
                if(r.kind!=='area'&&r.g.pts.length<=3)for(const [x,y] of r.g.pts){
                    ctx.beginPath();ctx.arc(x,y,4.5*u,0,2*Math.PI);ctx.fillStyle=color;ctx.fill();
                    ctx.lineWidth=u*1.5;ctx.strokeStyle='#081126';ctx.stroke();
                }
                ctx.restore();
            }
            const diff=app.photoMetricDelta(...items,kinds[+kind.value]);
            result.replaceChildren();
            if(!diff){
                const reason=missing?'両方の写真で「寸法測定」から基準の長さを指定してください。':
                    '同じ種類の寸法線や図形を両方の写真に追加してください。';
                node(result,'span',reason);say('変更前と変更後の対象がそろうと差と変化率を表示します。');return;
            }
            node(result,'span',valueText(diff.before)+' → '+valueText(diff.after)+' '+diff.unit);
            node(result,'strong','差 '+signed(diff.delta)+' '+diff.unit);
            node(result,'strong','変化率 '+(diff.rate==null?'—':signed(+diff.rate.toFixed(2))+'%'));
            say((items.some(r=>r.g.ellipse)?'楕円の値は横軸の幅です。':'')+'変更前の単位にそろえて計算しました。');
        }
        async function load(){
            const id=++seq;const pair=set.wraps;
            for(const [i,p]of panes.entries()){
                const w=pair[i];p.title.textContent=(i?'変更後  ':'変更前  ')+photoName(w);
                p.scene=app.photoReviewScene(w);p.img=null;p.scale=app.photoGuideState(w)?.scale;
                p.rows=app.photoMetricRows(w,p.scene);p.canvas.width=p.canvas.height=1;
            }
            const common=k=>panes.every(p=>p.rows.some(r=>r.kind===k));
            const current=panes.flatMap(p=>p.rows).find(r=>selected.includes(r.mark)&&common(r.kind));
            kind.selectedIndex= Math.max(0,current?kinds.indexOf(current.kind):common(kinds[+kind.value])?+kind.value:kinds.findIndex(common));
            choose();
            try{
                const images=await Promise.all(panes.map(p=>app.photoPairSurface(p.scene,true)));
                if(id!==seq)return;
                panes.forEach((p,i)=>{
                    p.img=images[i];const [w,h]=size(p.img);
                    p.canvas.width=w;p.canvas.height=h;p.canvas.style.setProperty('--pair-ratio',String(w/h));
                });
                draw();
            }catch{if(id===seq)say('写真を読み込んでからもう一度開いてください。');}
        }
        kind.onchange=choose;load();return ()=>{seq++;for(const p of panes){p.img=null;p.canvas.width=p.canvas.height=1;}};
    };
})();
