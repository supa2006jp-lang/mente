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
    P.photoReadLensFollow=function(d){
        const value=d.lensFollow;
        if(!+d.lensZoom||!value||typeof value!=='string'||value.length>180)return;
        let ref;
        try{ref=JSON.parse(value);}catch{return;}
        if(!Array.isArray(ref)||ref.length!==3||ref[0]===d.editId||
            !this.photoReadLensSources(d.lensSources).includes(ref[0])||
            !ref.slice(1).every(v=>Number.isFinite(v)&&v>=-1&&v<=2))return;
        return ref;
    };
    const round=v=>Number(v.toFixed(8));
    const unit=v=>Math.min(1,Math.max(0,v));
    function trackingSpace(app,layer){
        const b=layer?.getBoundingClientRect(),wrap=layer?.closest('.shift-photo-compare-image-wrap');
        const image=wrap?.querySelector(':scope>img');
        if(image&&!image.naturalWidth)return;
        const r=wrap&&app.getShiftPhotoCompareDisplayImageRect(wrap);
        if(!r?.width||!b?.width||!b.height||!r.height)return;
        return {r,b,point:m=>{
            const rect=app.getShiftPhotoCompareMarkVisualRect(m);
            return [round(((rect.left+rect.right)/2-r.left)/r.width),round(((rect.top+rect.bottom)/2-r.top)/r.height)];
        },pixel:(u,v)=>({x:r.left-b.left+unit(u)*r.width,y:r.top-b.top+unit(v)*r.height})};
    }
    // Record the target's last normalized centre. Moving the crop by hand
    // changes the offset; moving the window never changes the tracked point.
    P.photoTrackLens=function(lens,m,space,init=false,skip=false){
        const d=lens.dataset,previous=this.photoReadLensFollow(d);
        if(!space||!m||!usable(m)||m.dataset.layerHidden||m.dataset.marginSlot)return;
        const {r,b}=space;
        if(!init&&(this.photoAwaitingProjection?.(m,b)||this.photoAwaitingProjection?.(lens,b)))return;
        const [x,y]=space.point(m);
        if(![x,y].every(q=>Number.isFinite(q)&&q>=-1&&q<=2))return;
        if(!init&&previous&&Math.abs(x-previous[1])*r.width<.006&&Math.abs(y-previous[2])*r.height<.006)return;
        if(!skip&&!this.isShiftPhotoCompareMarkLocked(lens)&&!this.photoPartFixed(lens,'p')){
            const u=(parseFloat(lens.style.left)*b.width/100+b.left-r.left)/r.width;
            const v=(parseFloat(lens.style.top)*b.height/100+b.top-r.top)/r.height;
            const pos=init||!previous?space.pixel(x,y):space.pixel(u+x-previous[1],v+y-previous[2]);
            lens.style.left=pos.x*100/b.width+'%';lens.style.top=pos.y*100/b.height+'%';
        }
        d.lensFollow=JSON.stringify([key(m),x,y]);
    };
    P.refreshPhotoLensTracking=function(layer,prune=false,skip=false){
        if(!layer?.querySelector?.('[data-lens-follow]'))return;
        const space=trackingSpace(this,layer);
        if(!space)return;
        const marks=[...layer.querySelectorAll('.shift-photo-compare-mark:not([data-animation-ghost="1"]):not([data-drawing-preview])')];
        const map=new Map(marks.map(m=>[key(m),m]));
        for(const lens of marks){
            const d=lens.dataset;
            if(!d.lensFollow||this.isShiftPhotoCompareMarkLocked(lens)||this.photoPartFixed(lens,'p'))continue;
            const ref=this.photoReadLensFollow(d),target=ref&&map.get(ref[0]);
            if(!target||!usable(target)){
                if(prune){
                    delete d.lensFollow;
                    const rest=this.photoReadLensSources(d.lensSources).filter(id=>map.has(id));
                    if(rest.length)d.lensSources=JSON.stringify(rest);else delete d.lensSources;
                }
                continue;
            }
            this.photoTrackLens(lens,target,space,false,skip);
        }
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
    P.photoLensPreviewWithSources=async function(mark,ids,center){
        const info=this.photoLensPad(mark,{prepare:true,center});
        if(!info)return null;
        const {source,lens,marks,projection,scale}=info;
        const overlay=await this.photoLensSourceLayer(mark,marks,()=>projection,source,lens,scale,{ids});
        return mark.isConnected?this.photoLensPad(mark,{overlay,center}):null;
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
        const follow=select(top,'自動追尾する図形',['追尾しない']);
        hint(body,'自動追尾で選んだ図形を中心に拡大します。図形を移動しても拡大窓の表示位置は変わりません。');
        const panel=node(body,'div',null,'pe-lens-panel'),list=node(panel,'div',null,'pe-lens-items');
        const view=node(panel,'div',null,'pa-pad pe-lens-preview'),canvas=node(view,'canvas');
        canvas.setAttribute('aria-label','拡大窓の仕上がり');
        let mark,items,locked,version=0,original,tracked;
        const targetOf=()=>items[follow.selectedIndex-1]?.m;
        const ids=()=>items.filter(item=>item.toggle.checked).map(item=>key(item.m));
        const apply=primary('拡大窓に反映',()=>{
            if(apply.disabled||locked||!mark.isConnected||app.isShiftPhotoCompareMarkLocked(mark))return;
            const next=ids();
            commit(()=>{
                if(next.length)mark.dataset.lensSources=JSON.stringify(next);
                else delete mark.dataset.lensSources;
                const selected=targetOf();
                if(!selected)delete mark.dataset.lensFollow;
                else if(tracked!==key(selected))app.photoTrackLens(mark,selected,trackingSpace(app,mark.parentElement),true);
                app.renderPhotoDrawingLayer(mark.parentElement);
                return [stateOf(mark)];
            },next.length?next.length+'件の図形を拡大窓に反映しました':'元写真の図形との連動を解除しました',true);
        },'lens-marks-apply');
        function toggle(value){
            for(const entry of items)entry.toggle.checked=value===null?selected.includes(entry.m):value;
            refresh();
        }
        async function refresh(){
            if(targetOf()&&!items[follow.selectedIndex-1].toggle.checked)follow.selectedIndex=0;
            const focus=targetOf();
            const ticket=++version,next=ids(),dirty=JSON.stringify(next)!==original||(focus?key(focus):'')!==tracked;
            pick.disabled=dirty&&lenses.length>1;apply.disabled=true;edit.disabled=dirty;
            edit.title=dirty?'先に図形の反映を確定してください':'選んだ図形を拡大したまま編集します';
            if(next.length>256)return say('1つの拡大窓に指定できるのは256件までです。');
            try{
                const space=trackingSpace(app,mark.parentElement);
                const center=focus&&key(focus)!==tracked&&space?space.pixel(...space.point(focus)):null;
                const pad=await app.photoLensPreviewWithSources(mark,next,center);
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
                return {m,toggle:input,name};
            });
            if(!items.length)hint(list,'同じ写真に矢印・文字・図形などを追加してください。');
            all.disabled=clear.disabled=locked||!items.length;
            fromSelection.disabled=locked||!items.some(({m})=>selected.includes(m));
            follow.replaceChildren(new Option('追尾しない','0'));
            for(const [i,{name,m}] of items.entries()){
                const o=new Option(name,String(i+1));o.disabled=!!(m.dataset.layerHidden||m.dataset.marginSlot);follow.add(o);
            }
            tracked=app.photoReadLensFollow(mark.dataset)?.[0]||'';
            follow.selectedIndex=tracked?items.findIndex(o=>key(o.m)===tracked)+1:0;
            follow.disabled=locked||!items.length||app.photoPartFixed(mark,'p');
            original=JSON.stringify(ids());refresh();
        }
        follow.onchange=()=>{
            if(targetOf())items[follow.selectedIndex-1].toggle.checked=true;
            refresh();
        };
        pick.onchange=load;load();return ()=>{version++;};
    };
})();
