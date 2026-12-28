(function () {
    'use strict';
    const P=MaintenanceApp.prototype;
    const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
    const key='photo-drawing-favorites-v1';
    const favorites={
        move:'移動',freehand:'ペン',highlight:'蛍光ペン',polyline:'直線',arrow:'矢印',circle:'丸',rect:'四角',triangle:'三角',
        solidCircle:'塗り丸',solidRect:'塗り四角',solidTriangle:'塗り三角',dimension:'寸法線',xmark:'バツ',
        text:'文字',noteArrow:'矢印付き説明',boxedText:'枠付き文字',callout:'吹き出し',number:'番号',clipboard:'画像を貼る',palette:'パレット',
        lensDraw:'拡大窓',ink:'窓に描画',polygon:'多角形',freeFill:'自由塗り',arc:'円弧矢印',contour:'輪郭・角丸',
        vertices:'頂点編集',leaders:'引き出し矢印',repeat:'連続複製',measure:'寸法測定',layout:'配置調整',
        lasso:'投げ縄',inkCut:'部分消し',loupe:'精密ルーペ',precision:'精密カーソル',snap:'図形に吸着',
        align:'位置合わせ',wipe:'左右比較',diff:'変化を強調',copy:'写真間コピー',sets:'描画セット',style:'線・透明度',notes:'番号一覧',
        unify:'サイズ統一',combine:'合体・型抜き',redraw:'線の修正',crop:'自由切抜き',sync:'同期拡大',metrics:'寸法比較',sheet:'部位比較',edgePen:'輪郭ペン',finder:'機能検索',
        region:'範囲ペン', cut:'ハサミ', cross:'交差線', pivot:'支点回転', focus:'集中編集', lengths:'曲線・外周',checks:'点検記録',syncInk:'同期描画',joinPen:'線の結合',
        reselect:'再選択', syncEdit:'同期編集', section:'区間の色・太さ', edge:'自動縁取り', parallel:'平行コピー',
        mirror:'対称描画', sector:'扇形・ドーナツ', chain:'連続寸法',
        temporary:'一時編集', layers:'レイヤー管理', similar:'同じ図形を選択', groupEdit:'個別編集', objectHistory:'図形の履歴', recovery:'下書き復旧', triplet:'3点円', attachDim:'寸法の追従', lensMarks:'窓に図形を反映', linked:'図形の連動',
        convert:'図形を変換', peel:'めくって編集', protect:'部分ロック', repeatEdit:'操作を繰り返す', pull:'線をつまんで修正', pathCopies:'線に沿って複製', gaps:'間隔ガイド', connector:'接続線', rise:'寸法線の引き出し', replaceText:'文字を一括置換', relations:'連動先を見る', moveOptions:'選択・スクロール', lineType:'線の種類を変換', realDraw:'実寸で作図', renumber:'番号の挿入・振り直し', lensEdit:'窓から編集', margin:'写真の外に説明欄', scaleBar:'縮尺バー', realSize:'図形の実寸変更', replaceImage:'貼り付け画像の差し替え', preflight:'保存前チェック'
    };
    const defaults=['move','arrow','solidCircle','freeFill','lensDraw','measure','palette','precision'];
    const profileKey='photo-tool-profiles-v1';
    const profiles=[
        ['draw','通常描画',defaults],
        ['measure','寸法測定',['move','measure','realDraw','realSize','scaleBar','dimension','chain','attachDim','rise','triplet','metrics','precision']],
        ['pipe','配管・配線',['move','polyline','connector','cross','parallel','cut','section','pull','pathCopies','lineType','snap','palette']],
        ['check','点検記録',['move','number','renumber','notes','margin','checks','noteArrow','lensDraw','lensEdit','clipboard','replaceImage','preflight']]
    ];
    const profileNames=profiles.map(v=>v[1]);
    const profileIndex=id=>Math.max(0,profiles.findIndex(v=>v[0]===id));
    P.photoToolbarProfiles=function(raw,legacy){
        let saved;
        try{saved=JSON.parse(raw);}catch{}
        const index=profileIndex(saved?.id);
        const lists=profiles.map(([id,,recommended],i)=>{
            const list=saved?.items?.[id];
            return this.photoFavoriteIds(Array.isArray(list)?list:i?recommended:legacy);
        });
        return {index,lists};
    };
    function persist(profilesState){
        const {index,lists}=profilesState;
        const data={id:profiles[index][0],items:Object.fromEntries(profiles.map(([id],i)=>[id,lists[i]]))};
        const ok=storeSet(profileKey,JSON.stringify(data));
        if(ok)storeSet(key,JSON.stringify(lists[0]));
        return ok;
    }
    const controls={
        move:'.shift-photo-compare-move',clipboard:'.shift-photo-compare-clipboard',palette:'.shift-photo-compare-palette-toggle',
        solidCircle:'[data-solid-shape="circle"]',solidRect:'[data-solid-shape="rect"]',solidTriangle:'[data-solid-shape="triangle"]',
        highlight:'[data-highlighter="1"][data-mark-mode]',loupe:'[data-loupe]'
    };
    const tabs=['ink','contour','vertices','leaders','repeat','measure','layout','align','copy','sets','style','notes','unify','combine','redraw','crop','sync','metrics','sheet','region','cut','cross','pivot','focus','lengths','checks','section','edge','parallel','mirror','sector','chain','layers','similar','groupEdit','objectHistory','recovery','triplet','attachDim','lensMarks','linked','convert','peel','protect','repeatEdit','pull','pathCopies','gaps','connector','rise','replaceText','relations','moveOptions','lineType','realDraw','renumber','lensEdit','margin','scaleBar','realSize','replaceImage','preflight'];
    const offsetKey='photo-drawing-touch-offset';
    const storeGet=k=>{try{return localStorage.getItem(k);}catch{return null;}};
    const storeSet=(k,s)=>{try{localStorage.setItem(k,s);return true;}catch{return false;}};
    function button(parent,text,action,cls=''){
        const el=document.createElement('button');
        el.type='button';el.className=cls;el.textContent=text;el.onclick=action;parent.append(el);return el;
    }
    P.photoFavoriteIds=function(raw){
        try {
            const items=typeof raw==='string'?JSON.parse(raw):raw;
            return Array.isArray(items)?[...new Set(items.filter(k=>typeof k==='string'&&Object.hasOwn(favorites,k)))].slice(0,16):[];
        }catch{return [];}
    };
    P.photoFavoriteEditor=function(ui){
        const {body,context,button,node,hint,row,primary,say,app}=ui;
        const {index,lists}=context.photoProfiles;
        const drafts=lists.map(v=>v.slice());
        let ids=drafts[index];
        const top=row(body);
        const pick=ui.select(top,'ツールバーの用途',profileNames,index);
        pick.onchange=()=>{ids=drafts[pick.selectedIndex];draw();};
        button(top,'おすすめを入れる',()=>{ids.splice(0,ids.length,...profiles[pick.selectedIndex][2]);draw();},'favorite-defaults');
        button(top,'すべて外す',()=>{ids.length=0;draw();},'favorite-none');
        hint(body,'用途ごとに16個まで。機能を押して登録し、矢印で並べ替えます。保存すると表示中の用途に切り替わります。');
        const order=node(body,'div',null,'pa-fav-list');
        const search=node(row(body),'input');
        search.type='search';search.placeholder='登録できる機能を絞り込み';search.setAttribute('aria-label','お気に入りの機能を絞り込み');
        search.oninput=()=>{
            const text=search.value.normalize('NFKC').trim().toLowerCase();
            for(const el of Object.values(choices))el.hidden=!el.textContent.normalize('NFKC').toLowerCase().includes(text);
        };
        const pool=node(body,'div',null,'pa-fav-pool');
        const choices={};
        for(const [id,name]of Object.entries(favorites)){
            choices[id]=button(pool,name,()=>{
                if(ids.includes(id))ids.splice(ids.indexOf(id),1);
                else if(ids.length<16)ids.push(id);
                else return say('登録は16個までです。不要なボタンを外してください。');
                draw();
            },'favorite-'+id);
        }
        function draw(focus,dir){
            order.replaceChildren();
            if(!ids.length)hint(order,'現在は非表示です。よく使う機能を選んでください。');
            for(const [i,id]of ids.entries()){
                const item=node(order,'div');
                node(item,'span',(i+1)+'　'+favorites[id]);
                for(const [step,symbol,title]of [[-1,'←','前へ'],[1,'→','後ろへ'],[0,'×','外す']]){
                    const btn=button(item,symbol,()=>{
                        ids.splice(i,1);if(step)ids.splice(i+step,0,id);
                        draw(step?id:ids[Math.min(ids.length-1,i)],step);
                    },'favorite-order-'+id+'-'+step);
                    btn.title=favorites[id]+'を'+title;btn.setAttribute('aria-label',btn.title);
                    btn.disabled=step!==0&&!ids[i+step];
                    if(focus===id&&step===dir&&!btn.disabled)btn.focus({preventScroll:true});
                }
            }
            for(const [id,el]of Object.entries(choices))el.setAttribute('aria-pressed',String(ids.includes(id)));
            say(profileNames[pick.selectedIndex]+'　'+ids.length+' / 16 個 ・ この端末に保存');
        }
        primary('お気に入りを保存',()=>{
            context.photoProfiles={index:pick.selectedIndex,lists:drafts};
            const saved=persist(context.photoProfiles);
            context.drawFavorites();
            ui.close();app.showShiftPhotoCompareActionMessage(!saved?'今回の画面に反映しました。端末には保存できませんでした。':
                ids.length?'描画にお気に入りを表示しました':'お気に入りを非表示にしました');
        });
        draw();
    };
    P.initializePhotoQuickControls=function(overlay,context,signal){
        const app=this,assist=overlay.querySelector('#photo-assist'),panel=overlay.querySelector('.image-draw-panel');
        if(!assist||!panel)return;
        const strip=document.createElement('div');
        strip.className='photo-favorite-strip';strip.setAttribute('role','group');strip.setAttribute('aria-label','描画のお気に入り');
        panel.append(strip);
        const options=document.createElement('div');
        options.className='photo-quick-options';
        assist.querySelector('header').after(options);
        const edit=()=>{if(assist.matches(':popover-open'))assist.hidePopover();context.openAnnotation('favorites');};
        button(options,'★ お気に入り設定',edit,'photo-fav-open');
        const cursor=button(options,'精密カーソル',()=>togglePrecision(),'photo-precision-toggle');
        const position=document.createElement('select');position.setAttribute('aria-label','十字カーソルの位置');
        for(const [v,name]of [[-52,'指の上 52px'],[-32,'指の上 32px'],[-76,'指の上 76px'],[52,'指の下 52px']])
            position.add(new Option(name,v));
        const desc=document.createElement('small');desc.textContent='スマホでは指から離れた十字の位置に描けます。「移動」で重なった図形を長押しすると一覧から選べます。';
        options.append(position,desc);
        position.value=String(context.cursorOffset||-52);
        position.onchange=()=>{context.cursorOffset=+position.value;storeSet(offsetKey,position.value);update();};
        const togglePrecision=()=>{
            context.cursorOffset=context.cursorOffset?0:+position.value;
            storeSet(offsetKey,String(context.cursorOffset));update();
            if(!assist.matches(':popover-open'))app.showShiftPhotoCompareActionMessage(context.cursorOffset?'精密カーソルをオンにしました。指を置くと十字の位置に描けます。':'精密カーソルをオフにしました');
        };
        const control=id=>overlay.querySelector(controls[id]||('[data-mark-mode="'+id+'"]:not([data-highlighter]):not([data-solid-shape])'));
        const update=()=>{
            const active=!!context.cursorOffset;
            cursor.setAttribute('aria-pressed',String(active));position.hidden=!active;
            options.classList.toggle('active',active);overlay.classList.toggle('photo-precision-active',active);
            for(const b of strip.querySelectorAll('[data-favorite]')){
                const id=b.dataset.favorite,el=control(id);
                const on=id==='precision'?active:id==='snap'?app._photoGeometrySnap:
                    el&&(el.getAttribute('aria-pressed')==='true'||el.classList.contains('active'));
                b.setAttribute('aria-pressed',String(!!on));
            }
        };
        const run=id=>{
            if(context.cancelDrawing||context._imageComparison||context._saving||context._closing)return;
            if(id==='temporary')return context.studio?.temporary();
            if(id==='reselect')return context.restorePhotoSelection?.();
            if(id==='syncEdit'){context._startSyncEdit=true;context.openAnnotation('sync');delete context._startSyncEdit;return;}
            if(id==='syncInk'){context._startSyncDraw=true;context.openAnnotation('sync');delete context._startSyncDraw;return;}
            if(id==='joinPen'){context._startJoin=true;context.openAnnotation('cut');delete context._startJoin;return;}
            if(id==='edgePen'){context._startEdge=true;context.openAnnotation('redraw');delete context._startEdge;return;}
            if(id==='finder')return context.showPhotoFinder?.();
            if(id==='precision')return togglePrecision();
            if(id==='snap'){app.setPhotoGeometrySnap(!app._photoGeometrySnap);return update();}
            const shape={polygon:'polygon',freeFill:'contour',arc:'arc'}[id];
            if(shape){context._newPhotoShape=shape;context.openAnnotation('shape');delete context._newPhotoShape;return;}
            if(id==='wipe'||id==='diff'){context._comparisonView=id;context.openAnnotation('align');delete context._comparisonView;return;}
            if(tabs.includes(id)){context.openAnnotation(id);return;}
            const el=control(id);
            if(!el||el.disabled)return app.showShiftPhotoCompareActionMessage('この画面では利用できません。');
            el.click();update();
        };
        app.installPhotoReselect?.(overlay,context,signal);
        context.runPhotoTool=run;
        context.availablePhotoTools=favorites;
        signal.addEventListener('abort',()=>{delete context.runPhotoTool;delete context.availablePhotoTools;});
        context.photoProfiles=app.photoToolbarProfiles(storeGet(profileKey),storeGet(key));
        const switcher=(parent,label)=>{
            const el=document.createElement('select');
            el.className='ps-profile';el.setAttribute('aria-label',label);el.title='用途に合わせてツールバーを切り替えます';
            profileNames.forEach((name,i)=>el.add(new Option(name,String(i))));
            el.onchange=()=>{
                if(el.selectedIndex<0)return;
                context.photoProfiles.index=el.selectedIndex;
                const saved=persist(context.photoProfiles);
                context.drawFavorites();
                app.showShiftPhotoCompareActionMessage(profileNames[context.photoProfiles.index]+(saved?'に切り替えました。':'に切り替えました。端末には保存できませんでした。'));
            };
            parent.append(el);return el;
        };
        const quick=switcher(options,'用途別ツールバー');
        context.refreshFavorites=update;
        context.drawFavorites=()=>{
            const {index,lists}=context.photoProfiles;
            context.photoFavorites=lists[index];
            quick.selectedIndex=index;
            strip.replaceChildren();strip.hidden=!context.photoFavorites.length;
            const star=button(strip,'★',edit,'photo-favorite-edit');star.title='お気に入りを編集';star.setAttribute('aria-label',star.title);
            if(!strip.hidden)switcher(strip,'描画の用途を切り替え').selectedIndex=index;
            strip.scrollLeft=0;
            for(const id of context.photoFavorites)button(strip,favorites[id],()=>run(id)).dataset.favorite=id;
            update();
        };
        context.drawFavorites();
        const observer=new MutationObserver(update);
        for(const el of overlay.querySelectorAll('[data-mark-mode],[data-loupe],[data-photo-geometry],.shift-photo-compare-palette-toggle'))
            observer.observe(el,{attributes:true,attributeFilter:['aria-pressed','class']});
        const trigger=overlay.querySelector('.photo-assist-trigger');
        if(trigger)trigger.title='用途別ツールバー・お気に入り設定・精密カーソル・投げ縄・部分消し・精密ルーペ・手ブレ補正';
        signal.addEventListener('abort',()=>{observer.disconnect();strip.remove();options.remove();delete context.drawFavorites;delete context.refreshFavorites;});
    };

    // Offset only drawing coordinates. Native scrolling, selection handles,
    // focus and direct colour picking still use the actual finger location.
    const adjusted=new WeakMap();
    const modes=new Set(['circle','rect','triangle','xmark','freehand','arrow','dimension','polyline','lensDraw','inkCut','lasso']);
    P.photoCursorEvent=function(e){return adjusted.get(e)||e;};
    P.installPhotoTouchCursor=function(overlay,context,signal){
        const app=this,grid=overlay.querySelector('.shift-photo-compare-grid');
        const saved=+storeGet(offsetKey);
        context.cursorOffset=[-32,-52,-76,52].includes(saved)?saved:0;
        const cross=document.createElement('div');
        cross.className='photo-touch-cross';cross.setAttribute('aria-hidden','true');cross.hidden=true;
        const opts={signal,capture:true};
        let active=null;
        const clear=()=>{active=null;cross.hidden=true;cross.remove();};
        const place=e=>{
            if(!active||active.id!==e.pointerId)return;
            const {dy}=active,rect=active.target.getBoundingClientRect();
            const shift=raw=>{
                const x=clamp(raw.clientX,rect.left,rect.right),y=clamp(raw.clientY+dy,rect.top,rect.bottom);
                return new Proxy(raw,{get(t,key){
                    if(key==='clientX'||key==='x')return x;
                    if(key==='clientY'||key==='y')return y;
                    if(key==='getCoalescedEvents')return ()=>Array.from(t.getCoalescedEvents?.()||[],shift);
                    const v=Reflect.get(t,key,t);return typeof v==='function'?v.bind(t):v;
                }});
            };
            const p=shift(e);adjusted.set(e,p);
            cross.style.left=p.clientX+'px';cross.style.top=p.clientY+'px';cross.hidden=false;
        };
        window.addEventListener('pointerdown',e=>{
            if(!context.cursorOffset||e.pointerType!=='touch'||e.button||!e.isPrimary||!overlay.contains(e.target)||
                context.cancelDrawing||context.directColor||context._saving||context._imageComparison||context._closing||
                app._shiftPhotoCompareEyedropperTarget||app._shiftPhotoCompareAnimationState?.playing)return;
            const canvas=e.target.closest('.photo-annotations .pa-studio canvas,.photo-annotations .pa-vertices canvas,.photo-annotations [data-touch-aim]');
            const native=!canvas&&modes.has(app._shiftPhotoCompareMarkMode)&&grid?.contains(e.target)&&
                !e.target.closest('button,input,select,textarea,[contenteditable="true"],.shift-photo-compare-mini-toolbar,[data-corner]');
            if(!canvas&&!native)return;
            const target=canvas||(app._shiftPhotoCompareGlobalTarget?grid:e.target.closest('.shift-photo-compare-image-wrap'));
            if(!target)return;
            const rect=target.getBoundingClientRect();
            if(!rect.width||!rect.height)return;
            active={id:e.pointerId,dy:context.cursorOffset,target};
            (canvas?.closest('dialog')||overlay).append(cross);place(e);
        },opts);
        window.addEventListener('pointermove',place,opts);
        for(const name of ['pointercancel','pointerup','lostpointercapture'])window.addEventListener(name,e=>{
            if(active?.id!==e.pointerId)return;
            if(name==='pointerup')place(e);
            clear();
        },opts);
        // Focus moves from the tool button to the photograph on pointerdown.
        // A capturing blur handler would end the gesture at that point.
        window.addEventListener('blur',clear,{signal});signal.addEventListener('abort',clear);
    };

    const candidates='.shift-photo-compare-mark:not([data-animation-ghost="1"]):not([data-drawing-preview="1"]):not(.shift-photo-compare-animation-hidden,.photo-appearance-source,.photo-cut-source)';
    P.photoStackChoices=function(e,grid) {
        const x=e.clientX,y=e.clientY;
        const inside=b=>x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom;
        const layers=[grid.querySelector('.shift-photo-compare-global-layer'),
            ...Array.from(grid.querySelectorAll('.shift-photo-compare-image-wrap')).filter(w=>inside(w.getBoundingClientRect()))];
        const choices=[];
        for(const layer of layers.filter(Boolean)){
            const list=Array.from(layer.querySelectorAll(candidates)).reverse();
            for (const m of list){
                if(m.hidden||!m.getClientRects().length||getComputedStyle(m).visibility==='hidden')continue;
                const box=m.getBoundingClientRect(),d=m.dataset;
                if(!inside(box)&&!d.curve&&(x<box.left-15||x>box.right+15||y<box.top-15||y>box.bottom+15))continue;
                if(this.findPhotoDrawingAt(e,layer,false,m)){choices.push(m);continue;}
                if(!inside(box)||['freehand','polyline','arrow','dimension','xmark'].includes(d.mode)||d.arcSweep)continue;
                const a=(+d.angle||0)*Math.PI/180,dx=x-box.left-box.width/2,dy=y-box.top-box.height/2;
                const u=dx*Math.cos(a)+dy*Math.sin(a),v=dy*Math.cos(a)-dx*Math.sin(a);
                const w=(+d.size||56)*(+d.stretch||1),h=(+d.size||56)*(+d.stretchY||1);
                if(d.mode==='circle'&&Math.hypot(u/w,v/h)>.5)continue;
                if(['rect','triangle'].includes(d.mode)&&!this.photoOutlineHit(this.photoOutlineRings(d)||this.photoOutlineRings(d,true),u,v,w,h).inside)continue;
                choices.push(m);
            }
        }
        return choices;
    };
    P.photoOverlapPreviews=function(menu,marks){
        menu.setAttribute('role','group');menu.setAttribute('aria-label','重なりから選択');
        const buttons=Array.from(menu.querySelectorAll('[data-overlap-index]'));
        const masked=menu.closest('.shift-photo-compare-panel')?.querySelector('.shift-photo-compare-grid [data-mode="mosaic"]');
        const render=async(b,i)=>{
            const m=marks[i],d=m.dataset;
            if(['mosaic','video','table'].includes(d.mode)||masked&&(d.mode==='image'||d.fillSvgSrc||d.wallpaperSrc))return;
            const layer=m.closest('.shift-photo-compare-mark-layer,.shift-photo-compare-global-layer');
            if(!layer)return;
            const bounds=layer.getBoundingClientRect(),r=m.getBoundingClientRect();
            if(!r.width||!r.height)return;
            const canvas=document.createElement('canvas');canvas.width=104;canvas.height=84;
            const g=canvas.getContext('2d');
            const factor=Math.min(82/r.width,64/r.height);
            g.translate(52,42);g.scale(factor,factor);g.translate(bounds.left-r.left-r.width/2,bounds.top-r.top-r.height/2);
            try {
                await this.drawShiftPhotoCompareLayerMark(g,m,{rect:{x:0,y:0,width:bounds.width,height:bounds.height},sizeScale:1},{videoFrameMode:'placeholder'});
                canvas.className='photo-stack-thumb';canvas.setAttribute('aria-hidden','true');
                b.querySelector('i')?.replaceWith(canvas);
            }catch{ /* Leave the existing layer icon when no thumbnail is available. */ }
        };
        buttons.forEach((b,i)=>{
            b.addEventListener('focus',()=>marks[i].classList.add('overlap-choice-preview'));
            b.addEventListener('blur',()=>marks[i].classList.remove('overlap-choice-preview'));
            b.addEventListener('keydown',e=>{
                const key=e.key;
                if(key==='Escape'){e.preventDefault();e.stopPropagation();this.closeShiftPhotoCompareImageContextMenu();return;}
                if(!['ArrowDown','ArrowUp','Home','End'].includes(key))return;
                e.preventDefault();e.stopPropagation();
                const j=key==='Home'?0:key==='End'?buttons.length-1:(i+(key==='ArrowDown'?1:-1)+buttons.length)%buttons.length;
                buttons[j].focus();
            });
        });
        // A long stack should not trigger full-size renders of all hidden images.
        const lazy=new IntersectionObserver(entries=>{
            if(!menu.isConnected)return lazy.disconnect();
            for(const entry of entries)if(entry.isIntersecting){
                lazy.unobserve(entry.target);render(entry.target,+entry.target.dataset.overlapIndex);
            }
        },{root:menu,rootMargin:'120px'});
        buttons.forEach(b=>lazy.observe(b));
        menu._stopPhotoThumbs=()=>lazy.disconnect();
    };
    P.installPhotoStackPress=function(overlay,context,signal){
        const app=this,grid=overlay.querySelector('.shift-photo-compare-grid'),opts={signal,capture:true};
        let press,held,swallowClick=false;
        const stop=()=>{clearTimeout(press?.timer);press=null;};
        const available=()=>app._shiftPhotoCompareContext===context&&app._shiftPhotoCompareMarkMode==='move'&&
            !context.directColor&&!context._saving&&!context._closing&&!context._imageComparison&&!app._shiftPhotoCompareEyedropperTarget&&
            !app._shiftPhotoCompareAnimationState?.playing&&!overlay.dataset.manipulating;
        window.addEventListener('pointerdown',e=>{
            stop();held=null;swallowClick=false;
            if(!available()||context.cancelDrawing||!grid.contains(e.target)||e.button||!e.isPrimary||e.altKey||e.shiftKey||e.ctrlKey||e.metaKey||
                e.target.closest('input,button,textarea,select,[contenteditable="true"],[data-corner],[data-arrow-end],.shift-photo-compare-mini-toolbar,.photo-bend'))return;
            press={x:e.clientX,y:e.clientY,id:e.pointerId,r:e.pointerType==='touch'?6:3};
            press.timer=setTimeout(()=>{
                stop();
                if(!available())return;
                const choices=app.photoStackChoices(e,grid);
                if(choices.length<2)return;
                context.cancelDrawing?.();
                if(app.openShiftPhotoCompareOverlapChooser(e,choices)){
                    held=e.pointerId;swallowClick=true;
                }
            },480);
        },opts);
        window.addEventListener('pointermove',e=>{
            if(press?.id===e.pointerId&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>=press.r)stop();
        },opts);
        for(const event of ['pointerup','pointercancel'])window.addEventListener(event,e=>{
            if(press?.id===e.pointerId)stop();
            if(held===e.pointerId){held=null;if(e.cancelable)e.preventDefault();}
        },opts);
        // On short screens the new menu can be directly under the finger.
        // Ignore the compatibility click from this press only. A new press
        // clears the guard before a deliberate choice can be made.
        window.addEventListener('click',e=>{
            if(!swallowClick||!e.detail||!overlay.contains(e.target))return;
            swallowClick=false;e.preventDefault();e.stopImmediatePropagation();
        },opts);
        grid.addEventListener('contextmenu',e=>{if(held!=null||press&&e.pointerType==='touch'){e.stopImmediatePropagation();e.preventDefault();}},opts);
        window.addEventListener('blur',stop,{signal});signal.addEventListener('abort',stop);
    };

})();
