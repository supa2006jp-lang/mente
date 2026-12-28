(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const limit = (v,lo,hi) => Math.max(lo,Math.min(hi,v));
    const dist = (a,b) => Math.hypot(b[0]-a[0],b[1]-a[1]);
    const rad = angle => angle * Math.PI / 180;
    const cleanAngle = v => (v % 360 + 360) % 360;
    const value = field => limit(field.valueAsNumber || 0,Number(field.min),Number(field.max));
    P.photoNumericField = function (ui, parent, label, n, min, max, step = 1) {
        const el = ui.node(ui.node(parent,'label',label,'pa-field'),'input');
        Object.assign(el,{ type:'number',min,max,step,value:n,inputMode:'decimal' });
        el.setAttribute('aria-label',label);
        el.addEventListener('change', () => { el.value = value(el); });
        return el;
    };
    // One visible-photo projection is shared by the drawing, spacing and scale panels.
    // Its background always goes through the main masking and annotation renderer.
    P.photoStudioCanvas = function (ui, title, paint) {
        const stage = ui.node(ui.body,'div',null,'pa-pad pa-studio');
        const canvas = ui.node(stage,'canvas'), ctx = canvas.getContext('2d');
        canvas.tabIndex = 0;
        canvas.setAttribute('aria-label',title);
        let base, scene, seq=0;
        const view = {
            canvas, ctx, get scene() { return scene; },
            get unit() { return scene.photo.width / Math.max(1,canvas.clientWidth); },
            get ready() { return !!base; },
            project(pt) {
                pt=ui.app.photoCursorEvent?.(pt)||pt;
                const bounds = canvas.getBoundingClientRect(), r = scene.photo;
                return [r.x+r.width*limit((pt.clientX-bounds.left)/bounds.width,0,1),
                    r.y+r.height*limit((pt.clientY-bounds.top)/bounds.height,0,1)];
            },
            draw() {
                if (!base) return;
                const r = scene.photo;
                ctx.setTransform(1,0,0,1,0,0);
                ctx.drawImage(base,0,0);
                ctx.save(); ctx.scale(canvas.width/r.width,canvas.height/r.height); ctx.translate(-r.x,-r.y);
                ctx.lineCap = ctx.lineJoin = 'round';
                try { paint(view); } finally { ctx.restore(); }
            },
            async load(wrap, exclude=[], renderOptions={}) {
                const stamp = ++seq;
                base = null; scene = ui.app.photoReviewScene(wrap);
                canvas.width=1;canvas.height=1;
                ui.say('写真を準備しています…');
                if (!scene?.photo?.width) return ui.say('写真を読み込んでから開いてください。');
                try {
                    const pad = await scene.render(scene.photo,new Map(exclude.map(m=>[m,null])),true,renderOptions);
                    if (seq !== stamp || !canvas.isConnected) return;
                    canvas.width=pad.width;canvas.height=pad.height;
                    canvas.style.setProperty('--pad-ratio',String(canvas.width/canvas.height));
                    base=pad; view.draw();
                } catch (error) {
                    if (seq === stamp) { console.warn('Photo editor preview',error); ui.say('この写真をプレビューできません。'); }
                }
            },
            dispose() { seq++; base=null; }
        };
        return view;
    };

    P.photoArcPoints = function (sweep, steps = 80) {
        const theta=rad(sweep), c=Math.cos(theta), s=Math.sin(theta);
        const u=Math.sign(sweep), radius=.5;
        const end=[radius*c,radius*s];
        const head = [.10,.19].map(k => [(radius+.14-k)*c + u*.153*s,(radius+.14-k)*s - u*.153*c]);
        // The head follows the tangent even on counterclockwise and short arcs.
        const path=Array.from({length:steps+1},(_,i) => [radius*Math.cos(theta*i/steps),radius*Math.sin(theta*i/steps)]);
        return [...path, head[0], end, head[1]];
    };
    P.tracePhotoArc = function (ctx,size,sweep) {
        const points = this.photoArcPoints(sweep,2), end = rad(sweep);
        ctx.beginPath(); ctx.arc(0,0,size/2,0,end,sweep < 0);
        ctx.lineTo(points[3][0]*size,points[3][1]*size);
        ctx.moveTo(points[2][0]*size,points[2][1]*size);
        ctx.lineTo(points[5][0]*size,points[5][1]*size);
    };
    P.photoArcDistance = function (d,x,y,w,h) {
        const points=this.photoArcPoints(Number(d.arcSweep));
        let best=Infinity;
        for(let i=1;i<points.length;i++){
            const a=points[i-1],b=points[i],sx=x-a[0]*w,sy=y-a[1]*h;
            const u=(b[0]-a[0])*w,v=(b[1]-a[1])*h,t=limit((sx*u+sy*v)/(u*u+v*v||1),0,1);
            best=Math.min(best, Math.hypot(sx-u*t,sy-v*t));
        }
        return best;
    };

    // Simplify a closed pen outline in screen space. Split at the farthest
    // point first, so a coincident start/end does not erase the whole stroke.
    P.simplifyPhotoContour = function (raw, tolerance) {
        if (!Array.isArray(raw) || raw.length < 3) return [];
        const p=raw.slice(0,4096);
        if (dist(p[0],p.at(-1))<tolerance) p.pop();
        if (p.length<3) return [];
        let far=1;
        for(let i=2;i<p.length;i++)if(dist(p[0],p[i])>dist(p[0],p[far])) far=i;
        p.push(p[0]);
        let result=[];
        for(let run=0;run<16;run++){
            const keep=new Set([0,far]), stack=[[0,far],[far,p.length-1]];
            while(stack.length && keep.size<=120) {
                const [a,b]=stack.pop(), [x,y]=p[a],u=p[b][0]-x,v=p[b][1]-y;
                let d=tolerance, idx=-1;
                for(let i=a+1;i<b;i++){
                    const dx=p[i][0]-x,dy=p[i][1]-y,t=limit((dx*u+dy*v)/(u*u+v*v||1),0,1);
                    const r=Math.hypot(dx-t*u,dy-t*v);
                    if(r>d){d=r;idx=i;}
                }
                if(idx>0){keep.add(idx);stack.push([a,idx],[idx,b]);}
            }
            result=p.filter((_,i)=>keep.has(i));
            if(result.length<=120) return result;
            tolerance=Math.max(.05,tolerance*1.5);
        }
        return [];
    };
    P.photoStudioPolygon = function (points,scene) {
        if(points.length<3 || points.length>120) return null;
        const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
        const size=limit(Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys))/3,24,700);
        const pose=this.photoVertexPose(points,{x:0,y:0,angle:0},size);
        return pose && { ...pose, x:pose.x*100/scene.bounds.width, y:pose.y*100/scene.bounds.height,
            mode:'rect',polygon:'1',fitPhoto:true,angle:0 };
    };

    P.photoShapeStudio = function (ui) {
        const { app, selected, wraps, body, row, button, node, select, check, hint, photoName, wrapOf, stateOf,
            primary, say, commit, keyboard, context } = ui;
        const editing=selected.length===1 && selected[0].dataset.arcSweep && !context._newPhotoShape ? selected[0] : null;
        let mode=editing ? 'arc' : context._newPhotoShape || 'polygon';
        delete context._newPhotoShape;
        const targets=[...wraps,...(ui.global ? [ui.global] : [])];
        const bar=row(body), source=select(bar,'配置先',targets.map(photoName),Math.max(0,targets.indexOf(selected[0]&&wrapOf(selected[0]))));
        const items={};
        for(const [key,text] of [['polygon','多角形'],['contour','自由塗り'],['arc','円弧矢印']]) {
            items[key]=button(bar,text,()=>{ if(key!==mode) {mode=key;reset();} },'shape-'+key);
            items[key].hidden=!!editing && key!=='arc';
        }
        if(!editing)button(bar,'輪郭ペン',()=>{context._startEdge=true;ui.render('redraw');delete context._startEdge;},'shape-edge');
        if(!editing&&selected.length===1&&['rect','triangle'].includes(selected[0].dataset.mode))
            button(bar,'選択中の輪郭・角丸を編集',()=>ui.render('contour'),'edit-contour');
        const options=row(body);
        const color=node(node(options,'label','色','pa-field'),'input');
        color.type='color';color.setAttribute('aria-label','図形の色');
        color.value=editing?.dataset.color || app._shiftPhotoCompareMarkColor || '#dc2626';
        const fill=check(options,'塗りつぶす',false);
        const alpha=app.photoNumericField(ui,options,'塗りの濃さ %',45,0,100);
        const undo=button(options,'1点戻す',()=>{points=points.slice(0,-1); hover=null; view.draw();},'shape-back');
        const clear=button(options,'描き直す',()=>reset(),'shape-clear');
        const snap=app.photoSnapToggle(ui,options);
        const arc=row(body);
        const radius=app.photoNumericField(ui,arc,'半径 px',52,6,1750,.5);
        const start=app.photoNumericField(ui,arc,'開始角度',270,0,360);
        const sweep=app.photoNumericField(ui,arc,'弧の角度',240,10,355);
        const turn=select(arc,'回転方向',['時計回り','反時計回り']);
        const guide=hint(body,'');
        let points=[], center, drag, hover, target, current, locked=false;
        const view=app.photoStudioCanvas(ui,'新しい図形を描く',paint);
        const storeShape=primary(editing ? '円弧を更新' : '図形を追加',()=>{
            if(!view.ready || !current || drag || locked) return;
            commit(()=>{
                const data={...current,color:color.value,fitPhoto:true};
                if(editing){
                    if(app.isShiftPhotoCompareMarkLocked(editing))return [];
                    app.applyShiftPhotoCompareSettingsToMark(editing,data);
                    editing.dataset.arcSweep=String(data.arcSweep);editing.dataset.color=color.value;
                    editing.style.left=data.x+'%';editing.style.top=data.y+'%';editing.dataset.fitPhoto='1';
                    app.renderPhotoAnnotationMarks(view.scene.layer);
                    return [stateOf(editing)];
                }
                const m=app.newPhotoAnnotation(target,{...data,outline:false,stroke:Math.max(.35,Math.min(1,32/data.size))});
                return m?[stateOf(m)]:[];
            },editing?'円弧矢印を更新しました':items[mode].textContent+'を追加しました',true);
        });
        function arcData(){
            if(!center) return null;
            const w=2*value(radius), size=limit(w,24,700);
            return { mode:'circle', x:center[0]*100/view.scene.bounds.width,y:center[1]*100/view.scene.bounds.height,
                size,stretch:w/size,stretchY:w/size,angle:value(start),arcSweep:(+turn.value?-1:1)*value(sweep) };
        }
        function paint({ctx,unit,scene}) {
            const isArc=mode==='arc', solid=mode==='contour'||fill.checked;
            alpha.parentElement.hidden=isArc||!solid;
            ctx.strokeStyle=color.value; ctx.fillStyle=color.value; ctx.lineWidth=3*unit;
            current=null;
            if(isArc && center) {
                current=arcData();
                ctx.save();ctx.translate(...center);ctx.rotate(rad(current.angle));
                app.tracePhotoArc(ctx,value(radius)*2,current.arcSweep);ctx.stroke();ctx.restore();
            } else if(!isArc && points.length) {
                const path=new Path2D();path.moveTo(...points[0]);
                for(const p of points.slice(1))path.lineTo(...p);
                if(hover && mode==='polygon') path.lineTo(...hover);
                if(points.length>=3){
                    if(!drag)current=app.photoStudioPolygon(points,scene);
                    if(current){ current.fillWithBorder=solid;current.fillPattern='solid';current.fillAlpha=value(alpha); }
                    if(solid){ctx.save();ctx.globalAlpha=value(alpha)/100;ctx.fill(path);ctx.restore();}
                }
                ctx.stroke(path);
                if(points.length>=2){
                    ctx.save();ctx.setLineDash([6*unit,5*unit]);ctx.beginPath();
                    ctx.moveTo(...(hover||points.at(-1)));ctx.lineTo(...points[0]);ctx.stroke();ctx.restore();
                }
            }
            const pins=isArc ? (center ? [center]:[]) : mode==='contour' ? [] : points;
            pins.forEach((p,i)=>{
                ctx.beginPath();ctx.arc(...p,(i?4:6)*unit,0,Math.PI*2);
                ctx.fillStyle=i?'#f8fafc':'#5eead4';ctx.fill();ctx.lineWidth=1.5*unit;ctx.strokeStyle='#0f172a';ctx.stroke();
            });
            const aim=drag?.snap||hover;
            if(aim?.label)app.drawPhotoSnapAim(ctx,aim,unit);
            storeShape.disabled=locked||!!drag||!current;
            undo.disabled=!points.length||!!drag;
            clear.disabled=!!drag;source.disabled=!!editing||!!drag||!!points.length||!!center;
            if(locked) return say('ロックを解除してから編集してください。');
            if(aim?.label)return say(aim.label+'に吸着');
            say(isArc ? center ? '中心を押し直して移動 ・ 半径 '+value(radius)+' px' : '写真で中心を指定してください。' :
                points.length>=3 && !current && !drag ? '辺が交差しています。重ならないように描いてください。' :
                points.length+'点'+(current?' ・ 追加後は「頂点編集」で修正できます':' ・ 3点以上で囲んでください'));
        }
        function reset(){
            drag=hover=center=current=null;points=[];
            target=targets[+source.value];locked=!!editing&&app.isShiftPhotoCompareMarkLocked(editing);
            for(const [k,b]of Object.entries(items))b.setAttribute('aria-pressed',String(k===mode));
            arc.hidden=mode!=='arc';undo.hidden=fill.parentElement.hidden=mode!=='polygon';
            snap.parentElement.hidden=mode==='contour';
            guide.textContent=mode==='arc'?'中心からドラッグして半径と開始位置を決めます。弧の角度と向きは上で調整できます。':
                mode==='contour'?'塗りたい所をペンでなぞります。指を離すと始点と終点をつないで閉じます。':
                '角を順に押し、最初の点をもう一度押すか「図形を追加」で確定。最大120点。';
            if(editing){
                const d=editing.dataset,b=app.getShiftPhotoCompareMarkLayerRect(target);
                center=[parseFloat(editing.style.left)*b.width/100,parseFloat(editing.style.top)*b.height/100];
                radius.value=+d.size*(+d.stretch||1)/2;start.value=d.angle||0;sweep.value=Math.abs(d.arcSweep);
                turn.value=Number(d.arcSweep)<0?'1':'0';color.value=d.color;
            }
            storeShape.disabled=true;view.load(target,editing?[editing]:[]);
        }
        for(const el of [color,fill,radius,start,sweep,turn,alpha])el.oninput=el.onchange=()=>view.draw();
        source.onchange=reset;
        const canvas=view.canvas;
        function point(e) {
            const p=view.project(e);
            return mode==='contour'||e.altKey? p : app.snapPhotoScenePoint(view.scene,p,[editing],10*view.unit)||p;
        }
        canvas.onpointerdown=e=>{
            if(!view.ready||locked||drag||e.button)return;
            e.preventDefault();canvas.focus({preventScroll:true});
            const p=point(e);
            if(mode==='polygon'&&points.length>=3&&dist(p,points[0])<11*view.unit){storeShape.click();return;}
            drag={id:e.pointerId,p,points,center,start:start.value,radius:radius.value,snap:p};
            canvas.setPointerCapture(e.pointerId);
            hover=null;
            if(mode==='arc')center=p;
            else if(mode==='contour')points=[p];
            view.draw();
        };
        canvas.onpointermove=e=>{
            if(!view.ready||locked||drag&&drag.id!==e.pointerId)return;
            const p=point(e);
            if(!drag){if(mode==='polygon'){hover=p;view.draw();}return;}
            drag.snap=p;
            if(mode==='arc'&&dist(p,center)>5*view.unit){
                radius.value=limit(Math.round(dist(p,center)*2)/2,6,1750);
                start.value=Math.round(cleanAngle(Math.atan2(p[1]-center[1],p[0]-center[0])*180/Math.PI));
            }else if(mode==='contour'&&points.length<4096&&dist(points.at(-1),p)>view.unit*.65) points.push(p);
            else if(mode==='polygon') hover=p;
            view.draw();
        };
        canvas.onpointerup=e=>{
            if(drag?.id!==e.pointerId)return;
            canvas.onpointermove(e);
            if(mode==='polygon'){
                const p=point(e);
                if(points.length<120&&(!points.length||dist(points.at(-1),p)>1.5*view.unit))points.push(p);
            }else if(mode==='contour') {
                points=app.simplifyPhotoContour(points,1.25*view.unit);
            }
            drag=hover=null;view.draw();
        };
        canvas.onpointerleave=()=>{if(!drag&&hover){hover=null;view.draw();}};
        function cancel(){
            ({points,center}=drag);radius.value=drag.radius;start.value=drag.start;drag=hover=null;view.draw();
        }
        canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(drag?.id===e.pointerId)cancel();};
        keyboard(e=>{
            if(e.key==='Escape'&&drag){cancel();return true;}
            if(e.target.matches('input,select,textarea'))return false;
            if(mode==='polygon'&&(e.key==='Backspace'||(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z')) {undo.click();return true;}
            if(e.key==='Enter'&&e.target===canvas){storeShape.click();return true;}
            return false;
        });
        reset();return view.dispose;
    };

    // Copies are independent. Compute the offsets from the original positions
    // every time, without accumulating rounding errors between repetitions.
    P.photoRepeatOffsets = function (axis,count,spacing,anchor,pivot,reverse=false) {
        const offsets=[];
        if(!Number.isInteger(count)||count<2||count>48||!Number.isFinite(spacing))return offsets;
        const sign=reverse?-1:1;
        for(let i=1;i<count;i++) {
            const a=i*sign*2*Math.PI/count;
            if(axis==='radial'){
                const u=anchor[0]-pivot[0],v=anchor[1]-pivot[1];
                offsets.push([u*(Math.cos(a)-1)-v*Math.sin(a),v*(Math.cos(a)-1)+u*Math.sin(a)]);
            }else offsets.push(axis==='x'?[spacing*i*sign,0]:[0,spacing*i*sign]);
        }
        return offsets;
    };
    P.photoGridOffsets = function (columns,rows,dx,dy) {
        const valid=n=>Number.isInteger(n)&&n>=1&&n<=48;
        if(!valid(columns)||!valid(rows)||![dx,dy].every(v=>Number.isFinite(v)&&Math.abs(v)>=1&&Math.abs(v)<=5000)) return [];
        const offsets=[];
        for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
            if(i||j)offsets.push([i*dx,j*dy]);
        }
        return offsets;
    };
    P.photoRepeatEditor = function (ui) {
        const {app,body,selected,wrapOf,primary,commit,hint,say,select,row,check,button,stateOf}=ui;
        const bundle=app.photoDrawingBundle(selected);
        if(!bundle||selected.some(m=>m.dataset.lensZoom||app.isShiftPhotoCompareMarkLocked(m))){
            hint(body,'同じ写真で複製したい図形や文字を選択してから開きます。複数の図形もまとめて並べられます。ロック中の図形と拡大窓は除いてください。');
            return;
        }
        const wrap=wrapOf(selected[0]), bar=row(body);
        const mode=select(bar,'配置方向',['横方向','縦方向','円周上','格子状']);
        const count=app.photoNumericField(ui,bar,'元を含む個数',4,2,48);
        const gap=app.photoNumericField(ui,bar,'中心間隔 px',50,1,5000,.5);
        const reverse=check(bar,'逆方向',false);
        const gridFields=row(body);
        const cols=app.photoNumericField(ui,gridFields,'横の個数',3,1,48);
        const rows=app.photoNumericField(ui,gridFields,'縦の個数',3,1,48);
        const dx=app.photoNumericField(ui,gridFields,'横間隔 px',50,1,5000,.5);
        const dy=app.photoNumericField(ui,gridFields,'縦間隔 px',50,1,5000,.5);
        const left=check(gridFields,'左へ',false),up=check(gridFields,'上へ',false);
        const opts=row(body);
        const rField=app.photoNumericField(ui,opts,'半径 px',60,1,5000,.5);
        const orient=select(opts,'円の中心',['元の左','元の右','元の上','元の下','写真を押して指定']);
        const reset=button(opts,'写真の中心',()=>{pivot=null;orient.value='4';view.draw();},'repeat-reset');
        const tip=hint(body,'');
        const view=app.photoStudioCanvas(ui,'連続複製のプレビュー',paint);
        const source=bundle.marks.flatMap(m=>app.isShiftPhotoComparePointPathMode(m.mode)?m.points:[m]);
        const mid=key=>{
            const v=source.map(p=>p[key]);return (Math.min(...v)+Math.max(...v))/2;
        };
        const fraction=[mid('x'),mid('y')];
        let accepted=[],pivot,ghost,sequence=0;
        const apply=primary('複製を追加',()=>{
            if(!accepted.length||!view.ready||selected.some(m=>!m.isConnected||app.isShiftPhotoCompareMarkLocked(m)))return;
            const n=accepted.length;
            commit(()=>{
                const inserted=[];
                for(const [dx,dy]of accepted){
                    const translate=p=>({...p,x:p.x+dx/bundle.width,y:p.y+dy/bundle.height});
                    const marks=bundle.marks.map(m=>{
                        const data=translate(m);
                        if(app.isShiftPhotoComparePointPathMode(m.mode))data.points=m.points.map(translate);
                        return data;
                    });
                    inserted.push(...app.insertPhotoDrawingBundle(wrap,{...bundle,marks}));
                }
                return inserted.map(stateOf);
            },n+'組を複製しました',true);
        });
        const redraw=()=>{if(view.ready)view.draw();};
        function paint({scene,ctx,unit}) {
            const {photo:r}=scene, ax=r.x+fraction[0]*r.width,ay=r.y+fraction[1]*r.height, anchor=[ax,ay];
            const axis=['x','y','radial','grid'][+mode.value], radial=axis==='radial',grid=axis==='grid';
            gridFields.hidden=!grid;
            count.parentElement.hidden=reverse.parentElement.hidden=grid;
            const n=Math.round(value(count));
            const vec=[[-1,0],[1,0],[0,-1],[0,1]][+orient.value];
            if(vec)pivot=[ax+vec[0]*value(rField),ay+vec[1]*value(rField)];
            else {
                pivot ||= [r.x+r.width/2,r.y+r.height/2];
                rField.value=Math.round(dist(pivot,anchor)*10)/10;
            }
            opts.hidden=!radial;rField.disabled=!vec;gap.parentElement.hidden=radial||grid;
            tip.textContent=grid?'元の図形を含めた縦横の個数と、中心から中心までの間隔を指定します。初期方向は右下です。':radial?'写真上を押すとそこが円の中心になります。元の向きを保ったまま等間隔に並べます。':
                '元の図形の中心から次の中心までの間隔を指定します。「逆方向」で左や上へ並べます。';
            const all=grid?app.photoGridOffsets(Math.round(value(cols)),Math.round(value(rows)),(left.checked?-1:1)*value(dx),(up.checked?-1:1)*value(dy)):
                app.photoRepeatOffsets(axis,n,value(gap),anchor,pivot,reverse.checked);
            accepted=all.filter(([dx,dy])=>source.every(p=>p.x*r.width+dx>=-.001&&p.y*r.height+dy>=-.001&&
                p.x*r.width+dx<=r.width+.001&&p.y*r.height+dy<=r.height+.001));
            if(radial&&dist(pivot,anchor)<2)accepted=[];
            const limitExceeded=selected.length*accepted.length>160;
            if(limitExceeded)accepted=[];
            ctx.save();
            ctx.lineWidth=1.5*unit;ctx.strokeStyle='#2dd4bf';ctx.fillStyle='#2dd4bf';ctx.setLineDash([6*unit,4*unit]);
            ctx.beginPath();
            if(radial){
                ctx.arc(...pivot,dist(pivot,anchor),0,Math.PI*2);ctx.stroke();
                ctx.beginPath();ctx.arc(...pivot,5*unit,0,Math.PI*2);ctx.fill();
            }else if(grid&&accepted.length){
                const xs=new Set([0]),ys=new Set([0]);
                for(const [x,y] of accepted){xs.add(x);ys.add(y);}
                for(const x of xs){ctx.moveTo(ax+x,ay+Math.min(...ys));ctx.lineTo(ax+x,ay+Math.max(...ys));}
                for(const y of ys){ctx.moveTo(ax+Math.min(...xs),ay+y);ctx.lineTo(ax+Math.max(...xs),ay+y);}
                ctx.stroke();
            }else if(accepted.length) {
                ctx.moveTo(ax,ay);ctx.lineTo(ax+accepted.at(-1)[0],ay+accepted.at(-1)[1]);ctx.stroke();
            }
            for(const [dx,dy]of accepted){
                if(ghost){ctx.globalAlpha=.84;ctx.drawImage(ghost,dx,dy,scene.bounds.width,scene.bounds.height);}
                ctx.globalAlpha=1;ctx.beginPath();ctx.arc(ax+dx,ay+dy,4*unit,0,Math.PI*2);ctx.fill();
            }
            ctx.restore();
            apply.disabled=!accepted.length||limitExceeded;
            say(limitExceeded?'追加は合計160件までです。個数を減らしてください。':!all.length?'元を含めて2個以上にしてください。':!accepted.length?'間隔を縮めるか、方向や中心を変更してください。':
                '追加 '+accepted.length+'組（'+selected.length*accepted.length+'件）'+(accepted.length<all.length?' ・ 写真外の '+(all.length-accepted.length)+'組は除外':''));
        }
        for(const el of [mode,count,gap,reverse,rField,orient,cols,rows,dx,dy,left,up])el.oninput=el.onchange=redraw;
        view.canvas.onpointerdown=e=>{
            if(e.button||!view.ready||mode.value!=='2')return;
            e.preventDefault();pivot=view.project(e);orient.value='4';redraw();
        };
        apply.disabled=true;gridFields.hidden=opts.hidden=true;
        const size=Math.min(120,Math.max(14,bundle.width/5));
        dx.value=dy.value=gap.value=Math.round(size);rField.value=Math.round(size/2);
        const seq=++sequence;
        view.load(wrap).then(async()=>{
            if(!view.ready)return;
            const s=view.scene, c=document.createElement('canvas');
            const factor=Math.min(3,1540/Math.max(s.bounds.width,s.bounds.height));
            c.width=Math.max(1,Math.ceil(s.bounds.width*factor));c.height=Math.max(1,Math.ceil(s.bounds.height*factor));
            const g=c.getContext('2d');g.scale(factor,factor);
            for(const m of selected) {
                const clone=m.cloneNode(true);app.setShiftPhotoCompareExportTextLines(m,clone);
                await app.drawShiftPhotoCompareLayerMark(g,clone,s.projection,{videoFrameMode:'placeholder'});
            }
            if(seq===sequence){ghost=c;redraw();}
        }).catch(()=>{if(seq===sequence)say('水色の点で複製する中心を確認してください。');});
        return ()=>{sequence++;view.dispose();};
    };
})();
