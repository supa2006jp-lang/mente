(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
    const dist = (p,q) => Math.hypot(p[0]-q[0],p[1]-q[1]);
    const rect = [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]];
    const tri = [[0,-.34],[.38,.32],[-.38,.32]];
    const sub = (p,q) => [p[0]-q[0],p[1]-q[1]];
    const cross = (p,q) => p[0]*q[1]-p[1]*q[0];
    const at = (p,v,k) => [p[0]+v[0]*k,p[1]+v[1]*k];
    const wrapOf = m => m.closest('.shift-photo-compare-image-wrap,.shift-photo-compare-global-layer');
    const drawable = '.shift-photo-compare-mark:not([data-animation-ghost="1"]):not([data-drawing-preview="1"])';
    function nearest(p,a,b) {
        const [dx,dy]=sub(p,a),v=sub(b,a);
        return at(a,v,clamp((dx*v[0]+dy*v[1])/(v[0]**2+v[1]**2||1),0,1));
    }
    P.photoSnapCandidate = function (p,paths,limit) {
        let best=Infinity,choice=null;
        const edges=[];
        function test(point,label,priority) {
            const d=dist(point,p);
            if(d<=limit && d+priority<best){
                best=d+priority;
                choice=Object.assign(point.slice(),{label});
            }
        }
        for(const {center,points,closed,round} of paths) {
            if(center)test(center,'中心',0);
            for(let i=0;i<points.length;i++) {
                const a=points[i];
                if(!round||round&&i%16===0)test(a,round?'円周':'頂点',0);
                if(!closed&&i===points.length-1)break;
                const b=points[(i+1)%points.length];
                if(p[0]<Math.min(a[0],b[0])-limit || p[0]>Math.max(a[0],b[0])+limit ||
                    p[1]<Math.min(a[1],b[1])-limit || p[1]>Math.max(a[1],b[1])+limit)continue;
                const v=sub(b,a);
                test(nearest(p,a,b),'辺',limit);
                if(!round)test(at(a,v,.5),'辺の中央',.2*limit);
                // Only intersect local segments. The work stays bounded even for a dense pen path.
                for(const [c,w]of edges){
                    const denom=cross(v,w);
                    if(Math.abs(denom)<.000001)continue;
                    const diff=sub(c,a),u=cross(diff,w)/denom,t=cross(diff,v)/denom;
                    if(u>0 && u<1 && t>0 && t<1)test(at(a,v,u),'交点',-.15*limit);
                }
                if(edges.length<72)edges.push([a,v]);
            }
        }
        return choice;
    };
    function geometry(app,m,scene){
        const d=m.dataset, b=scene.bounds;
        const box=app.photoMaskGeometry(m,scene.projection);
        const center=[box.x,box.y],c=Math.cos(box.angle),s=Math.sin(box.angle);
        const world=([x,y])=>[box.x+x*box.w*c-y*box.h*s,box.y+x*box.w*s+y*box.h*c];
        if(d.mode==='arrow'||d.mode==='dimension'){
            const a=(+d.size||56)*Math.max(.7,.86*(+d.stretch||1))*.5;
            const ends=[[box.x-a*c,box.y-a*s],[box.x+a*c,box.y+a*s]];
            const points=d.curve?Array.from({length:33},(_,i)=>{
                const t=i/32, x=(2*t-1)*a,y=8*a*Number(d.curve)*t*(1-t);
                return [box.x+x*c-y*s,box.y+x*s+y*c];
            }):ends;
            return {center,points,round:!!d.curve};
        }
        if(app.isShiftPhotoComparePointPathMode(d.mode)){
            const points=app.parseShiftPhotoCompareFreehandPoints(d.points).map(p=>[p.x*b.width/100,p.y*b.height/100]);
            return {points};
        }
        if(d.mode==='circle'){
            const angles=Array.from({length:64},(_,i)=>[.5*Math.cos(Math.PI*i/32),.5*Math.sin(Math.PI*i/32)]);
            return {center,points:(d.arcSweep ? app.photoArcPoints(+d.arcSweep,64) : angles).map(world),closed:!d.arcSweep,round:true};
        }
        return {center,points:(box.corners||(d.mode==='triangle'?tri:rect)).map(world),closed:true};
    }
    P.snapPhotoScenePoint = function (scene,p,exclude=[],limit=8) {
        if(!this._photoGeometrySnap||!scene)return null;
        const paths=[];
        for(const m of scene.marks) {
            if(exclude.includes(m)||m.hidden||m.classList.contains('shift-photo-compare-animation-hidden')||
                !['circle','rect','triangle','arrow','polyline','dimension','freehand'].includes(m.dataset.mode))continue;
            paths.push(geometry(this,m,scene));
        }
        return this.photoSnapCandidate(p,paths,limit);
    };
    P.drawPhotoSnapAim = function (ctx,p,unit) {
        ctx.save();ctx.lineWidth=2*unit;ctx.strokeStyle='#22d3ee';ctx.fillStyle='#083344';
        ctx.beginPath();ctx.arc(...p,7*unit,0,Math.PI*2);ctx.stroke();
        ctx.setLineDash([4*unit,4*unit]);ctx.beginPath();ctx.moveTo(p[0]-45*unit,p[1]);ctx.lineTo(p[0]+45*unit,p[1]);
        ctx.moveTo(p[0],p[1]-45*unit);ctx.lineTo(p[0],p[1]+45*unit);ctx.stroke();ctx.restore();
    };
    P.snapPhotoPixel = function (wrap,point,exclude=[],bypass=false) {
        if(!this._photoGeometrySnap) return null;
        const b=this.getShiftPhotoCompareMarkLayerRect(wrap);
        if(!b?.width||!b.height||bypass){this.clearShiftPhotoCompareSnapGuides();return null;}
        const scene={bounds:b,marks:wrap.querySelectorAll(drawable),projection:{rect:{x:0,y:0,width:b.width,height:b.height},sizeScale:1}};
        const strength={weak:5,standard:9,strong:14}[this.getShiftPhotoCompareSnapGuideMode()]||8;
        const pos=this.snapPhotoScenePoint(scene,[point.x-b.left,point.y-b.top],exclude,strength);
        if(!pos){this.clearShiftPhotoCompareSnapGuides();return null;}
        const xy={x:pos[0]*100/b.width,y:pos[1]*100/b.height};
        this.renderShiftPhotoCompareSnapGuides(wrap,xy.x,xy.y);
        this.renderShiftPhotoCompareSnapStatus(wrap,xy,[pos.label]);
        return {x:pos[0]+b.left,y:pos[1]+b.top,percent:xy};
    };
    P.photoSnapToggle = function (ui,bar) {
        const el=ui.check(bar,'図形に吸着',!!this._photoGeometrySnap);
        el.title='頂点・中心・辺・交点に吸着。Altで一時解除';
        el.onchange=()=>this.setPhotoGeometrySnap(el.checked);
        el.dataset.photoGeometry='1';
        return el;
    };
    P.setPhotoGeometrySnap = function (enabled) {
        queueMicrotask(()=>this._shiftPhotoCompareContext?.refreshFavorites?.());
        this._photoGeometrySnap=!!enabled;
        this.clearShiftPhotoCompareSnapGuides();
        for (const el of document.querySelectorAll('[data-photo-geometry]')) el.checked=!!enabled;
    };
    P.initializePhotoAssist164 = function (overlay,context,signal) {
        const app=this;
        const tools=overlay.querySelector('.photo-draw-extras');
        const panel=overlay.querySelector('#photo-assist');
        const group=document.createElement('div');
        group.className='photo-new-actions';
        group.innerHTML='<label class="photo-option"><input type="checkbox" data-photo-geometry="1">図形に吸着</label>'+
            '<small>頂点・中心・辺・交点に合わせます。Altで一時解除</small>'+
            '<div class="photo-shape-options"><button type="button" data-quick="repeat">連続複製</button><button type="button" data-quick="measure">寸法測定</button></div>';
        panel?.append(group);
        const snap=group.querySelector('input');
        snap.checked=!!app._photoGeometrySnap;
        snap.onchange=()=>app.setPhotoGeometrySnap(snap.checked);
        for(const el of group.querySelectorAll('[data-quick]'))el.onclick=()=>{
            panel.hidePopover();context.openAnnotation(el.dataset.quick);
        };
        const add=document.createElement('button');
        add.type='button';add.className='photo-shape-add';add.title='多角形・自由塗り・円弧矢印';
        add.setAttribute('aria-label','図形追加');
        add.innerHTML='<i class="fa-solid fa-draw-polygon" aria-hidden="true"></i><span>図形＋</span>';
        add.onclick=()=>{context._newPhotoShape='polygon';context.openAnnotation('shape');delete context._newPhotoShape;};
        tools?.append(add);
        const yes=e=>app._shiftPhotoCompareContext===context&&!context._imageComparison&&!context._saving&&!context._closing&&
            !context.cancelDrawing&&!context.directColor&&!app._shiftPhotoCompareEyedropperTarget&&!app._shiftPhotoCompareAnimationState?.playing&&
            app._shiftPhotoCompareMarkMode==='move'&&!e.button&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&
            overlay.contains(e.target)&&e.target.closest('.shift-photo-compare-grid')&&
            !e.target.closest('input,textarea,button,select,[contenteditable="true"],.shift-photo-compare-mini-toolbar,.photo-bend,.photo-annotations');
        function hit(e){
            const target=e.target.closest(drawable);
            const grid=e.target.closest('.shift-photo-compare-grid');
            const w=e.target.closest('.shift-photo-compare-image-wrap');
            return target||app.findPhotoDrawingAt(e,grid.querySelector('.shift-photo-compare-global-layer'),false)||
                (w&&app.findPhotoDrawingAt(e,w,false));
        }
        function open(e,m){
            if(!m||!m.isConnected||app.isShiftPhotoCompareMarkLocked(m))return;
            const d=m.dataset;
            const key=d.measureKind==='chain'?'chain':d.sector?'sector':app.isPhotoCurve?.(d.measureKind)?'lengths':d.lensZoom?'ink':d.arcSweep?'shape':d.leaderId||d.leaderFor?'leaders':d.mode==='dimension'||d.measureKind?'measure':d.extraContours||d.cornerRound?'contour':['rect','triangle'].includes(d.mode)?'vertices':'';
            if(!key||d.fillPattern==='svg'&&!d.lensZoom)return;
            e.stopImmediatePropagation();e.preventDefault();
            app.selectShiftPhotoCompareMark(m);
            context.openAnnotation(key);
        }
        const opts={capture:true,signal};
        // Pointer capture retargets a mouse double click to the common panel.
        // Remember the actual hit from the press, after ruling out a drag.
        window.addEventListener('dblclick',e=>{
            if(yes(e))open(e,hit(e));
            else if(e.target.matches('.shift-photo-compare-panel') && overlay.contains(e.target) &&
                last && performance.now()-last.time<160 && dist(last.p,[e.clientX,e.clientY])<9 &&
                !context.cancelDrawing && app._shiftPhotoCompareMarkMode==='move')open(e,last.m);
        },opts);
        let tap=null,last=null;
        window.addEventListener('pointerdown',e=>{
            tap=null;
            if(!yes(e)){last=null;return;}
            const m=hit(e),p=[e.clientX,e.clientY];
            if(e.pointerType!=='mouse'&&m&&last?.m===m&&performance.now()-last.time<390&&dist(last.p,p)<19){
                last=null;open(e,m);return;
            }
            tap=m?{m,p,id:e.pointerId}:null;
        },opts);
        window.addEventListener('pointerup',e=>{
            if(tap?.id===e.pointerId&&dist(tap.p,[e.clientX,e.clientY])<8)last={...tap,time:performance.now()};
            tap=null;
        },opts);
        signal.addEventListener('abort',()=>{add.remove();group.remove();});
    };

    // Layout protection and measuring scale are photograph settings. They are
    // stored outside the visible marks and never become selectable ink.
    const unitNames=['mm','cm','m'];
    const validPair=p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&v>=0&&v<=1);
    P.normalizePhotoGuide=function (raw) {
        if(!raw||typeof raw!=='object')return null;
        const zones=Array.isArray(raw.zones)?raw.zones.slice(0,24).filter(z=>Array.isArray(z)&&z.length===4&&
            validPair(z.slice(0,2))&&validPair(z.slice(2))&&z[2]>z[0]&&z[3]>z[1]):[];
        const out={mode:'photoGuide'}, c=raw.scale;
        if(zones.length)out.zones=zones;
        if(c&&validPair(c.a)&&validPair(c.b)&&dist(c.a,c.b)>.0001&&unitNames.includes(c.unit)&&
            Number.isFinite(c.length)&&c.length>0&&c.length<=1e7)
            out.scale={a:c.a.slice(),b:c.b.slice(),unit:c.unit,length:c.length};
        const checks=this.photoSavedChecks?.(raw.checks),reports=this.photoSavedReports?.(raw.reports);
        if(checks?.length)out.checks=checks;
        if(reports?.length)out.reports=reports;
        const margin=this.photoMarginSpec?.(raw.margin);
        if(margin)out.margin=margin;
    const ruler=out.scale&&this.photoScaleBarSpec?.(raw.scaleBar);
    if(ruler)out.scaleBar=ruler;
        return out.zones||out.scale||out.checks||out.reports||out.margin?out:null;
    };
    P.photoGuideState=function (wrap) {
        const raw=wrap?.querySelector('.photo-work-guides')?.dataset.guide;
        if(!raw||raw.length>1800000)return null;
        try{return this.normalizePhotoGuide(JSON.parse(raw));}catch{return null;}
    };
    P.photoGuideHTML=function (data) {
        const guide=this.normalizePhotoGuide(data);
        return guide?'<i class="photo-work-guides" hidden data-guide="'+JSON.stringify(guide).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')+'"></i>':'';
    };
    P.savePhotoGuide=function (wrap,changes) {
        const layer=wrap.querySelector('.shift-photo-compare-mark-layer')||wrap;
        const next=this.normalizePhotoGuide({...this.photoGuideState(wrap),...changes});
        if(changes.scale&&next?.scaleBar?.length&&this.photoAdaptScaleBar)
            next.scaleBar=this.photoAdaptScaleBar(this.getShiftPhotoCompareDisplayImageRect(wrap),next.scale,next.scaleBar);
        layer.querySelector('.photo-work-guides')?.remove();
        if(next)layer.insertAdjacentHTML('beforeend',this.photoGuideHTML(next));
    };

    P.photoEstimateLength=function (scale,width,height,pixels) {
        if(!scale||!(width>0&&height>0)||!(pixels>0))return null;
        const ref=Math.hypot((scale.b[0]-scale.a[0])*width,(scale.b[1]-scale.a[1])*height);
        const n=scale.length*pixels/ref;
        return Number.isFinite(n)&&n>0 ? n:null;
    };
    function label(n,unit) {
        if(!n)return '';
        const decimals=n>=100?1:n>=1?2:4;
        return '約 '+(+n.toFixed(decimals)||n.toPrecision(2))+' '+unit;
    }
    P.updatePhotoMeasurements=function (wrap) {
        const scale=this.photoGuideState(wrap)?.scale;
        this.updatePhotoReadings?.(wrap,scale);
        if(!scale)return;
        const photo=this.getShiftPhotoCompareDisplayImageRect(wrap);
        if(!photo?.width)return;
        const marks=wrap.querySelectorAll(drawable+'[data-mode="dimension"][data-auto-measure="1"]');
        for(const m of marks){
            if(this.isShiftPhotoCompareMarkLocked(m))continue;
            const {start,end}=this.getShiftPhotoCompareArrowEndpointPixels(m,wrap)||{};
            if(!start)continue;
            const v=this.photoEstimateLength(scale,photo.width,photo.height,Math.hypot(end.x-start.x,end.y-start.y));
            const text=label(v,scale.unit);
            if(!text||m.dataset.text===text)continue;
            m.dataset.text=text;
            const el=m.querySelector('.shift-photo-dimension-value');
            if(el)el.textContent=text;
        }
    };
    // After a drag some touch browsers send touchend without a click.
    // Accept a single tap inside its original button and leave scrolling alone.
    P.photoEnableTap=function(control,busy){
        let start=null;
        control.addEventListener('touchstart',e=>{
            start=!control.disabled && e.touches.length===1 ? e.touches[0] : null;
        },{passive:true});
        control.addEventListener('touchmove',e=>{
            const p=e.touches[0];
            if(start && (e.touches.length!==1 || p.identifier!==start.identifier ||
                Math.hypot(p.clientX-start.clientX,p.clientY-start.clientY)>10))start=null;
        },{passive:true});
        control.addEventListener('touchcancel',()=>{start=null;},{passive:true});
        control.addEventListener('touchend',e=>{
            const from=start;
            start=null;
            if(!from || control.disabled || busy?.() || !e.cancelable || e.touches.length || e.changedTouches.length!==1)return;
            const p=e.changedTouches[0];
            if(p.identifier!==from.identifier || Math.hypot(p.clientX-from.clientX,p.clientY-from.clientY)>10 ||
                !control.contains(document.elementFromPoint(p.clientX,p.clientY)))return;
            e.preventDefault();
            control.focus({preventScroll:true});
            control.click();
        },{passive:false});
    };
    P.photoMeasureEditor=function (ui) {
        const {app,selected,wraps,body,row,select,button,check,hint,wrapOf,photoName,primary,say,commit,stateOf,keyboard}=ui;
        if(!wraps.length)return hint(body,'写真を開いてください。');
        const top=row(body), target=select(top,'測定する写真',wraps.map(photoName),Math.max(0,wraps.indexOf(ui.context._measureTarget||(selected[0]&&wrapOf(selected[0])))));
        const size=app.photoNumericField(ui,top,'基準の長さ',100,.0001,1e7,.01);
        const unit=select(top,'単位',unitNames);
        const controls=row(body);
        const calibrate=button(controls,'① 基準を指定',()=>setMode('ref'),'calibrate');
        const measure=button(controls,'② 長さを測る',()=>setMode('test'),'measure');
        const kinds={area:'面積',angle:'角度',diameter:'直径'},buttons={};
        for(const [k,name] of Object.entries(kinds)) buttons[k]=button(controls,name,()=>setMode(k),'measure-'+k);
        const back=button(controls,'点を戻す',()=>{if(!drag){sets[mode].pop();active=0;view.draw();}},'measure-back');
        const clear=button(controls,'基準を解除',()=>{
            if(!saved)return;
            commit(()=>{
                app.savePhotoGuide(wrap,{scale:null});
                for(const m of wrap.querySelectorAll('[data-auto-measure]'))delete m.dataset.autoMeasure;
                return [{wrap}];
            },'基準を解除しました。縮尺バーは外れ、寸法線は表示中の値で残ります。');
        },'clear-scale');
        app.photoSnapToggle(ui,controls);
        button(controls,'縮尺バー',()=>{ui.context.realPhoto=wraps[target.selectedIndex];ui.render('scaleBar');},'measure-bar');
    const exact=button(controls,'実寸で作図',()=>{ui.context.realPhoto=wraps[target.selectedIndex];ui.render('realDraw');},'draw-to-scale');
        const guide=hint(body,'');
        let wrap,saved,sets,mode,active,drag,ref,reading,eligible=[];
        const view=app.photoStudioCanvas(ui,'基準と測定する区間を指定',paint);
        const convert=check(row(body),'選択中の寸法線も自動計算に変更',false);
        hint(body,'基準と同じ平面上での推定値です。遠近・傾きで誤差が出ます。精密な寸法は実測してください。');
        const apply=primary('基準を保存',()=>{
            if((!ref&&mode!=='angle')||!view.ready||drag||apply.disabled)return;
            const custom=kinds[mode], result=reading;
            const text=custom?app.photoMeasureLabel(mode,reading,ref?.unit):'';
            const data=custom&&app.photoMeasureMark(mode,sets[mode].map(world),view.scene,text);
            const bar=app.photoGuideState(wrap)?.scaleBar;
            const changed=bar?.length&&ref&&app.photoAdaptScaleBar(view.scene.photo,ref,bar)!==bar;
            if(custom&&!data)return;
            commit(()=>{
                if(ref)app.savePhotoGuide(wrap,{scale:ref});
                const states=[{wrap}];
                if(ref&&convert.checked)for(const m of eligible) {
                    if(!app.isShiftPhotoCompareMarkLocked(m)){m.dataset.autoMeasure='1';m.dataset.fitPhoto='1';states.push(stateOf(m));}
                }
                if(data){
                    const m=app.newPhotoAnnotation(wrap,data);
                    if(m){
                        if(data.mode==='polyline')app.updateShiftPhotoCompareFreehandMark(m,data.points);
                        states.push(stateOf(m));
                    }
                }else if(result) {
                    const [a,b]=sets.test.map(world),geo=app.getShiftPhotoCompareDragGeometry('dimension',
                        {x:a[0],y:a[1]},{x:b[0],y:b[1]},50);
                    const dims=view.scene.bounds;
                    if(geo){
                        const mark=app.newPhotoAnnotation(wrap,{...geo,mode:'dimension',x:100*geo.x/dims.width,y:100*geo.y/dims.height,
                            fitPhoto:true,autoMeasure:'1',color:app._shiftPhotoCompareMarkColor||'#dc2626',
                            text:label(result,ref.unit),stroke:.7,outline:true});
                        if(mark)states.push(stateOf(mark));
                    }
                }
                app.updatePhotoMeasurements(wrap);
                return states;
            },(custom?text+' を追加しました':result?'寸法線を追加しました　'+label(result,ref.unit):'基準を保存しました。次の寸法線から自動計算します')+
                (changed?'。この基準に合わせて縮尺バーを自動の長さに戻しました。':''),!!custom||!!result);
        });
        for (const control of [calibrate,measure,...Object.values(buttons),back,clear,apply])
            app.photoEnableTap(control,()=>!!drag);
        function world([x,y]){const r=view.scene.photo;return [r.x+x*r.width,r.y+y*r.height];}
        function relative([x,y]){const r=view.scene.photo;return [clamp((x-r.x)/r.width,0,1),clamp((y-r.y)/r.height,0,1)];}
        function setMode(key){if(drag)return;mode=key;active=0;view.draw();}
        function paint({ctx,scene,unit:u}){
            const r=scene.photo;
            const valid=sets.ref.length===2&&dist(...sets.ref.map(world))>=5&&size.valueAsNumber>0&&size.valueAsNumber<=1e7;
            ref=valid?{a:sets.ref[0],b:sets.ref[1],length:size.valueAsNumber,unit:unitNames[+unit.value]}:null;
            const pixels=sets.test.length===2?dist(...sets.test.map(world)):0;
            reading=ref&&pixels>=16.8?app.photoEstimateLength(ref,r.width,r.height,pixels):null;
            calibrate.setAttribute('aria-pressed',String(mode==='ref'));
            measure.setAttribute('aria-pressed',String(mode==='test'));
            for(const [k,b]of Object.entries(buttons)){
                b.setAttribute('aria-pressed',String(mode===k));b.disabled=!!drag||(k!=='angle'&&!ref);
                b.title=k!=='angle'&&!ref?'先に①で基準の長さを指定してください':'';
            }
            measure.disabled=!ref||!!drag;calibrate.disabled=!!drag;
            back.disabled=!sets[mode].length||!!drag;
            clear.disabled=!saved||!!drag;target.disabled=!!drag;
            guide.textContent=mode==='ref'?'写真の中で長さが分かる物の両端を押すか、端から端までドラッグして、長さと単位を入力します。':
                '測る区間をドラッグ、または両端を順に押します。点はドラッグか矢印キーで調整できます。';
            apply.textContent=reading?'寸法線を追加':'基準を保存';
            apply.disabled=!ref||!!drag||(!reading&&sets.test.length>0);
            const custom=kinds[mode];
            if(custom){
                const points=sets[mode].map(world);
                reading=app.photoMeasureValue(mode,points,ref,r.width,r.height);
                if(reading!==null&&!app.photoMeasureMark(mode,points,scene,''))reading=null;
                guide.textContent=mode==='angle'?'始点、角の頂点、終点の順に3点を押します。基準の長さは不要です。':
                    mode==='area'?'外周に沿って3点以上を押します。最後の点と最初の点は自動で閉じます。':
                    '円の中心を通るよう、円周の端から反対側の端までドラッグします。';
                apply.textContent=custom+'を追加';apply.disabled=!!drag||reading===null;
            }
            const text=custom?app.photoMeasureLabel(mode,reading,ref?.unit):reading?label(reading,ref.unit):'';
            for(const key of ['ref',custom?mode:'test']){
                if(key==='ref'&&mode==='angle')continue;
                const pts=sets[key].map(world), shade=key==='ref'?'#2dd4bf':'#fbbf24';
                if(!pts.length)continue;
                ctx.strokeStyle='#0f172a';ctx.lineWidth=5*u;
                if(pts.length>=2){
                    ctx.beginPath();ctx.moveTo(...pts[0]);
                    for(const p of pts.slice(1))ctx.lineTo(...p);
                    if(key==='area'&&pts.length>=3){
                        ctx.closePath();ctx.fillStyle='rgba(251,191,36,.22)';ctx.fill();
                    }else if(key==='diameter'){
                        const x=(pts[0][0]+pts[1][0])/2,y=(pts[0][1]+pts[1][1])/2,radius=dist(...pts)/2;
                        ctx.moveTo(x+radius,y);ctx.arc(x,y,radius,0,2*Math.PI);
                    }else if(key==='angle'&&pts.length===3){
                        const [a,b,c]=pts,t=Math.atan2(a[1]-b[1],a[0]-b[0]),end=Math.atan2(c[1]-b[1],c[0]-b[0]);
                        const radius=Math.min(25*u,dist(a,b)*.44,dist(b,c)*.44);
                        ctx.moveTo(b[0]+radius*Math.cos(t),b[1]+radius*Math.sin(t));
                        ctx.arc(...b,radius,t,end,Math.sin(end-t)<0);
                    }
                    ctx.stroke();
                    ctx.lineWidth=2.5*u;ctx.strokeStyle=shade;ctx.stroke();
                    const caption=key==='ref'&&ref?ref.length+' '+ref.unit:text;
                    if(caption){
                        ctx.font='bold '+13*u+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
                        const w=ctx.measureText(caption).width+12*u,x=clamp((pts[0][0]+pts[1][0])/2,r.x+w/2,r.x+r.width-w/2);
                        const y=clamp((pts[0][1]+pts[1][1])/2-20*u,r.y+12*u,r.y+r.height-12*u);
                        ctx.fillStyle='#0f172a';ctx.fillRect(x-w/2,y-11*u,w,22*u);ctx.fillStyle=shade;ctx.fillText(caption,x,y);
                    }
                }
                pts.forEach((p,i)=>{
                    ctx.beginPath();ctx.arc(...p,(mode===key&&i===active?8:6)*u,0,Math.PI*2);
                    ctx.fillStyle=shade;ctx.fill();ctx.lineWidth=2*u;ctx.strokeStyle='#0f172a';ctx.stroke();
                });
            }
            if(drag?.snap)app.drawPhotoSnapAim(ctx,drag.snap,u);
            if(custom){
                say(reading!==null?text+' ・ '+sets[mode].length+'点'+(mode==='angle'?'':' ・ 基準 '+ref.length+' '+ref.unit):
                    !ref&&mode!=='angle'?'基準の両端と長さを確認してください。':
                    mode==='area'&&sets.area.length>=3?'辺を交差させずに囲んでください。':
                    mode==='diameter'&&sets.diameter.length===2?'両端をもう少し離してください。':
                    (mode==='area'?'3点以上':mode==='angle'?'3点':'2点')+'を指定 ・ 現在 '+sets[mode].length+'点');
                return;
            }
            say(!ref?'基準の両端を離して指定し、正の長さを入力してください。':reading?'推定 '+text+' ・ 基準 '+ref.length+' '+ref.unit:
                sets.test.length===2?'短い区間です。両端をもう少し離してください。':'基準 '+ref.length+' '+ref.unit+' ・ メインの寸法線にも適用');
        }
        function load(){
            wrap=wraps[+target.value];saved=app.photoGuideState(wrap)?.scale;
            size.value=saved?.length||100;unit.value=String(Math.max(0,unitNames.indexOf(saved?.unit)));
            sets={ref:saved?[saved.a,saved.b]:[],test:[],area:[],angle:[],diameter:[]};mode=saved?'test':'ref';active=0;drag=null;
            eligible=selected.filter(m=>m.dataset.mode==='dimension'&&wrapOf(m)===wrap&&!app.isShiftPhotoCompareMarkLocked(m));
            convert.parentElement.hidden=!eligible.length;convert.checked=!!eligible.length;
            apply.disabled=true;view.load(wrap);
        }
        const c=view.canvas;
        function point(e) {
            const p=view.project(e),snap=!e.altKey&&app.snapPhotoScenePoint(view.scene,p,[],8*view.unit);
            if(drag)drag.snap=snap;
            return relative(snap||p);
        }
        c.onpointerdown=e=>{
            if(!view.ready||e.button||drag)return;
            e.preventDefault();c.setPointerCapture(e.pointerId);c.focus({preventScroll:true});
            const before=sets[mode].slice(),p=point(e);
            const dists=before.map(v=>dist(world(v),world(p))/view.unit), nearest=dists.indexOf(Math.min(...dists));
            const near=nearest>=0&&dists[nearest]<(e.pointerType==='touch'?15:9);
            const max=mode==='area'?120:mode==='angle'?3:2;
            if(!near&&mode==='area'&&before.length>=max)return say('面積は120点までです。点を戻すか反映してください。');
            active=near?nearest:before.length<max?before.length:0;
            if(!near&&active===0)sets[mode]=[];
            drag={id:e.pointerId,before,p,first:!near&&!active};
            sets[mode][active]=p;view.draw();
        };
        c.onpointermove=e=>{
            if(drag?.id!==e.pointerId)return;
            const p=point(e);
            if(drag.first&&!['angle','area'].includes(mode)&&dist(world(drag.p),world(p))>4*view.unit)active=1;
            sets[mode][active]=p;view.draw();
        };
        c.onpointerup=e=>{if(e.pointerId===drag?.id){c.onpointermove(e);drag=null;view.draw();}};
        const cancel=()=>{sets[mode]=drag.before;drag=null;view.draw();};
        c.onlostpointercapture=c.onpointercancel=e=>{if(e.pointerId===drag?.id)cancel();};
        keyboard(e=>{
            if(drag&&e.key==='Escape'){cancel();return true;}
            if(drag||e.target!==c||!sets[mode][active]||!/^Arrow(Up|Down|Left|Right)$/.test(e.key))return false;
            const [x,y]=world(sets[mode][active]),d=(e.shiftKey?10:1)*view.unit;
            sets[mode][active]=relative([x+d*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),y+d*((e.key==='ArrowDown')-(e.key==='ArrowUp'))]);
            view.draw();return true;
        });
        size.oninput=size.onchange=unit.onchange=()=>view.draw();target.onchange=load;
        load();return view.dispose;
    };
})();
