(function(){
    'use strict';
    const P=MaintenanceApp.prototype;
    const allowed=new Set(['text','boxedText','callout','number','xmark','arrow','circle','triangle','rect','dimension','freehand','polyline']);
    const usable=m=>allowed.has(m.dataset.mode)&&!m.dataset.lensZoom&&!m.dataset.drawingPreview;
    const key=m=>m.dataset.editId;
    const live=new WeakMap(),queued=new WeakSet();
    P.photoReadLensSources=function(raw){
        if(typeof raw==='string'){
            if(raw.length>13500)return [];
            try{raw=JSON.parse(raw);}catch{return [];}
        }
        return Array.isArray(raw)?Array.from(new Set(raw.filter(x=>typeof x==='string'&&/^[\w-]{5,48}$/.test(x)))).slice(0,256):[];
    };
    // A window references the originals rather than storing a rasterized copy.
    // Allocate only the source rectangle visible through this (possibly rotated)
    // lens. This transparent layer is composited before all mosaic masks.
    P.photoLensSourceLayer=function(mark,marks,project,source,lens,density,options={}){
        const ids=new Set(this.photoReadLensSources(options.ids??mark.dataset.lensSources));
        if(!ids.size)return null;
        const list=marks.filter(m=>m!==mark&&usable(m)&&ids.has(key(m))&&!m.dataset.layerHidden);
        if(!list.length)return null;
        const c=Math.abs(Math.cos(lens.angle)),s=Math.abs(Math.sin(lens.angle));
        const w=(c*lens.w+s*lens.h)/lens.zoom,h=(s*lens.w+c*lens.h)/lens.zoom;
        const x=source.x-w/2,y=source.y-h/2;
        if(!Number.isFinite(x+y+w+h)||!(w>0&&h>0))return null;
        const k=Math.min(Math.max(.1,density)*lens.zoom,3072/Math.max(w,h),Math.sqrt((options.budget||6000000)/(w*h)));
        const width=Math.max(1,Math.ceil(w*k)),height=Math.max(1,Math.ceil(h*k));
        const render=async()=>{
            const pad=document.createElement('canvas');pad.width=width;pad.height=height;
            const g=pad.getContext('2d');g.scale(width/w,height/h);g.translate(-x,-y);
            for(const m of list)await this.drawShiftPhotoCompareLayerMark(g,m,project(m),{videoFrameMode:'placeholder'});
            return {pad,x,y,w,h};
        };
        if(!options.live)return render();
        const signature=JSON.stringify([x,y,w,h,width,height,...list.map(m=>[m.style.left,m.style.top,project(m),m.dataset])]);
        const prev=live.get(mark);
        if(prev?.signature===signature)return prev.layer;
        const job={signature,layer:null};
        live.set(mark,job);
        render().then(overlay=>{
            if(live.get(mark)!==job||!mark.isConnected)return;
            job.layer=overlay;
            const parent=mark.parentElement;
            if(!parent||queued.has(parent))return;
            queued.add(parent);
            requestAnimationFrame(()=>{
                queued.delete(parent);
                if(parent.isConnected)this.renderPhotoDrawingLayer(parent);
            });
        }).catch(e=>console.warn('Magnified annotation',e));
        return null;
    };
    P.photoLensPreviewWithSources=async function(mark,ids){
        const info=this.photoLensPad(mark,{prepare:true});
        if(!info)return null;
        const {source,lens,marks,projection,scale}=info;
        const overlay=await this.photoLensSourceLayer(mark,marks,()=>projection,source,lens,scale,{ids});
        return mark.isConnected?this.photoLensPad(mark,{overlay}):null;
    };

    P.photoLensMarksEditor=function(ui){
        const {app,body,wraps,wrapOf,selected,photoName,markSelector,node,row,check,hint,select,button,primary,commit,say,stateOf}=ui;
        const lenses=wraps.flatMap(w=>Array.from(w.querySelectorAll(markSelector)).filter(m=>m.dataset.lensZoom&&!m.dataset.layerHidden));
        if(!lenses.length)return hint(body,'丸・四角・三角の「拡大窓」を作ってから開いてください。');
        const target=ui.context.lensMarksTarget;
        delete ui.context.lensMarksTarget;
        const top=row(body),pick=select(top,'図形を反映する拡大窓',lenses.map((m,i)=>photoName(wrapOf(m))+' ・ '+(m.dataset.layerName||m.dataset.lensCaption||'拡大窓 '+(i+1))),Math.max(0,target?lenses.indexOf(target):lenses.findIndex(m=>selected.includes(m))));
        const all=button(top,'すべて選択',()=>toggle(true),'lens-all');
        const clear=button(top,'すべて解除',()=>toggle(false),'lens-clear');
        const fromSelection=button(top,'選択中だけ',()=>toggle(null),'lens-selection');
        const edit=button(top,'窓から編集',()=>{ui.context.lensEditTarget=mark;ui.render('lensEdit');},'lens-edit-source');
        hint(body,'チェックした図形のうち、拡大範囲に入った部分が窓にも表示されます。元の図形を移動・変更すると窓にも反映します。');
        const panel=node(body,'div',null,'pe-lens-panel'),list=node(panel,'div',null,'pe-lens-items');
        const view=node(panel,'div',null,'pa-pad pe-lens-preview'),canvas=node(view,'canvas');
        canvas.setAttribute('aria-label','拡大窓の仕上がり');
        let mark,items,locked,version=0,original;
        const ids=()=>items.filter(item=>item.toggle.checked).map(item=>key(item.m));
        const apply=primary('拡大窓に反映',()=>{
            if(apply.disabled||locked||!mark.isConnected||app.isShiftPhotoCompareMarkLocked(mark))return;
            const next=ids();
            commit(()=>{
                if(next.length)mark.dataset.lensSources=JSON.stringify(next);
                else delete mark.dataset.lensSources;
                app.renderPhotoDrawingLayer(mark.parentElement);
                return [stateOf(mark)];
            },next.length?next.length+'件の図形を拡大窓に反映しました':'元写真の図形との連動を解除しました',true);
        },'lens-marks-apply');
        function toggle(value){
            for(const entry of items)entry.toggle.checked=value===null?selected.includes(entry.m):value;
            refresh();
        }
        async function refresh(){
            const ticket=++version,next=ids(),dirty=JSON.stringify(next)!==original;
            pick.disabled=dirty&&lenses.length>1;apply.disabled=true;edit.disabled=dirty;
            edit.title=dirty?'先に図形の反映を確定してください':'選んだ図形を拡大したまま編集します';
            if(next.length>256)return say('1つの拡大窓に指定できるのは256件までです。');
            try{
                const pad=await app.photoLensPreviewWithSources(mark,next);
                if(ticket!==version||!canvas.isConnected)return;
                if(!pad)return say('写真の読み込み後に開き直してください。');
                canvas.width=pad.pad.width;canvas.height=pad.pad.height;
                canvas.style.setProperty('--pad-ratio',String(canvas.width/canvas.height));
                canvas.classList.toggle('round',pad.box.mode==='circle');
                const g=canvas.getContext('2d');g.drawImage(pad.pad,0,0);
                app.paintPhotoLensInk(g,pad.box,app.photoLensStrokes(mark.dataset.lensInk));
                apply.disabled=locked||!dirty;
                say(locked?'ロックを解除すると変更できます。':'選択 '+next.length+' / '+items.length+'件'+(pick.disabled?'　反映してからほかの窓に切り替えられます。':''));
            }catch(e){if(ticket===version){console.warn('Lens preview',e);say('拡大窓を表示できませんでした。');}}
        }
        function load(){
            mark=lenses[+pick.value];
            const wrap=wrapOf(mark);
            app.ensurePhotoEditIds(wrap);
            const saved=app.photoReadLensSources(mark.dataset.lensSources);
            locked=app.isShiftPhotoCompareMarkLocked(mark);
            list.replaceChildren();
            items=Array.from(wrap.querySelectorAll(markSelector)).filter(usable).map((m,i)=>{
                const d=m.dataset,text=d.text?Array.from(d.text).slice(0,20).join(''):'';
                const name=(i+1)+' '+(d.layerName||ui.names[d.mode]||d.mode)+(text?'　'+text:'')+(d.layerHidden?'（非表示）':'');
                const input=check(list,name,saved.includes(key(m)));
                input.disabled=locked;input.onchange=refresh;
                input.parentElement.style.setProperty('--pe-ink',d.color||'#dc2626');
                return {m,toggle:input};
            });
            if(!items.length)hint(list,'同じ写真に矢印・文字・図形などを追加してください。');
            all.disabled=clear.disabled=locked||!items.length;
            fromSelection.disabled=locked||!items.some(({m})=>selected.includes(m));
            original=JSON.stringify(ids());refresh();
        }
        pick.onchange=load;load();return ()=>{version++;};
    };
})();
