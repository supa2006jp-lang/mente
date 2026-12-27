(function(){
    'use strict';
    const P=MaintenanceApp.prototype;
    const shapes=['circle','rect','triangle'];
    const ready=c=>c&&!c.cancelDrawing&&!c._saving&&!c._closing&&!c._disposed&&!c._imageComparison;
    const wrap=m=>m.closest('.shift-photo-compare-image-wrap,.shift-photo-compare-global-layer');
    const canConvert=d=>shapes.includes(d.mode)&&!d.sector&&!d.arcSweep&&!d.polygon&&!d.shapeVertices&&!d.extraContours&&!d.measureKind&&!d.editLink;
    P.canConvertPhoto=canConvert;
    const peelable=m=>m.dataset.mode!=='mosaic'&&m.dataset.layerHidden!=='1'&&!m.matches('.pw-peeled,.photo-focus-muted,.shift-photo-compare-animation-hidden');
    const originals=ui=>[...ui.wraps,ui.global].filter(Boolean).flatMap(w=>[...w.querySelectorAll(ui.markSelector)]);
    P.photoWorkshopName=function(ui,m,i){
        const d=m.dataset;
        const name=d.layerName||d.text||d.numberNote||d.lensCaption||'';
        return ui.photoName(ui.wrapOf(m))+'　'+(i+1)+' '+(ui.names[d.mode]||({image:'画像',table:'表',video:'動画',mosaic:'モザイク'})[d.mode]||'図形')+
            (name?'　'+[...name].slice(0,24).join(''):'')+(d.color?'　'+d.color:'');
    };
    P.photoConvertRecord=function(record,mode,solid){
        if(!canConvert(record)||!shapes.includes(mode))return null;
        const item={...record,mode,fillWithBorder:!!solid};
        if(mode!==record.mode){
            for(const k of ['cornerRound','rectDashDots','rectDashDotCount','rectDashDotSize','rectDashDotPositions'])delete item[k];
        }
        return item;
    };
    P.photoConvertEditor=function(ui){
        const {app,body,row,selected,node,check,select,primary,hint,commit,say,stateOf}=ui;
        const all=originals(ui).filter(m=>canConvert(m.dataset)&&!app.isShiftPhotoCompareMarkLocked(m));
        if(!all.length)return void hint(body,'丸、四角、三角を描いてから使います。計測用の円・頂点を編集した形・追従中の複製は対象外です。');
        const first=ui.context.workshopMark;delete ui.context.workshopMark;
        const chosen=all.filter(m=>first?m===first:selected.includes(m));
        const target=select(row(body),'変換する図形',[]);
        if(chosen.length>1)target.add(new Option('選択中の '+chosen.length+'件','all'));
        all.forEach((m,i)=>target.add(new Option(app.photoWorkshopName(ui,m,i),i)));
        if(chosen.length===1)target.value=String(all.indexOf(chosen[0]));
        const items=()=>target.value==='all'?chosen:[all[+target.value]];
        const picker=node(body,'div',null,'pw-types'),buttons=[];
        const line=row(body);
        const fill=select(line,'内側',['変更しない','枠線のみ','塗りつぶし']);
        const preview=node(body,'div',null,'pw-convert');
        const sample=node(preview,'span');
        const result=node(preview,'strong');
        let mode='';
        for(const [i,v] of ['',...shapes].entries()){
            const button=ui.button(picker,v?ui.names[v]:'形を維持',()=>{mode=v;paint();},'to-'+(v||'current'));
            if(v){const icon=document.createElement('i');icon.className='pw-glyph '+v;button.prepend(icon);}
            buttons.push(button);
        }
        const solid=m=>+fill.value===0?m.dataset.fillWithBorder==='1':+fill.value===2;
        const changes=()=>items().filter(m=>mode&&m.dataset.mode!==mode||solid(m)!==(m.dataset.fillWithBorder==='1'));
        const apply=primary('図形を変換',()=>{
            if(apply.disabled)return;
            const jobs=changes();
            const replacements=[];
            for(const m of jobs){
                const w=wrap(m),list=[...w.querySelectorAll(ui.markSelector)];
                const data=app.readShiftPhotoCompareMarksFromWrap(w)[list.indexOf(m)];
                const next=app.photoConvertRecord(data,mode||data.mode,solid(m));
                if(!next||!m.isConnected||app.isShiftPhotoCompareMarkLocked(m))return say('図形を選び直してください。');
                const t=document.createElement('template');t.innerHTML=app.getShiftPhotoCompareMarkHtml(next);
                const fresh=t.content.querySelector(ui.markSelector);
                if(!fresh)return say('図形を変更できませんでした。');
                replacements.push({m,fresh,w});
            }
            commit(()=>{
                const states=[];
                for(const {m,fresh,w} of replacements){
                    m.replaceWith(fresh);
                    app.photoRememberProtection?.(fresh);
                    app.rememberPhotoRegistrationMarks(w);
                    states.push(stateOf(fresh));
                }
                return states;
            },jobs.length+'件を変更しました。',true);
        },'convert-apply');
        function paint(){
            const m=items()[0],d=m.dataset,shape=mode||d.mode;
            for(const [i,b] of buttons.entries())b.setAttribute('aria-pressed',String(['',...shapes][i]===mode));
            sample.className='pw-glyph '+shape+(solid(m)?' solid':'');
            sample.style.color=d.color;
            sample.style.transform='rotate('+(+d.angle||0)+'deg)';
            result.textContent=ui.names[d.mode]+' → '+ui.names[shape]+'　'+(solid(m)?'塗りつぶし':'枠線のみ')+(items().length>1?'（先頭の例）':'');
            const n=changes().length;
            apply.disabled=!n;
            say(n?n+'件を変更します。':'形か内側の設定を変更してください。');
        }
        hint(body,'中心・幅・高さ・角度・色・線幅を引き継ぎます。角丸は別の形への変換で解除されます。');
        if(selected.length>chosen.length)hint(body,'変更できない図形は選択から除きました。');
        fill.onchange=paint;target.onchange=paint;paint();
    };

    P.photoPeelEditor=function(ui){
        const {body,node,selected,button,check,primary,say,context,app}=ui;
        const marks=originals(ui).filter(peelable).reverse();
        ui.hint(body,'手前の印を一時的に隠し、奥の図形を直接つかみます。編集を確定すると元の重なりに戻ります。写真や保存内容には影響しません。');
        if(context.peel?.size())button(body,'めくった図形をすべて戻す',()=>{context.peel.restore();ui.close();},'peel-all');
        if(!marks.length)return;
        const list=node(body,'div',null,'pw-list');
        const inputs=marks.map((m,i)=>{
            const input=check(list,app.photoWorkshopName(ui,m,i),selected.includes(m));
            input.onchange=paint;return input;
        });
        const chosen=()=>marks.filter((m,i)=>inputs[i].checked);
        const apply=primary('めくって編集',()=>{const picked=chosen();ui.close();context.peel.start(picked);},'peel-apply');
        function paint(){
            const n=chosen().length;
            say(n?'一時的に非表示　'+n+'件':'手前にある図形を選びます。');
            apply.disabled=n<1;
        }
        paint();
    };
    P.photoAddPeelShortcut=function(menu,marks){
        const context=this._shiftPhotoCompareContext;
        const first=marks.find(peelable);
        if(!first||first===marks.at(-1)||!context?.peel)return;
        const btn=document.createElement('button');btn.type='button';btn.className='pw-peel-top';
        btn.textContent='手前を1枚めくる';
        btn.onclick=e=>{
            e.stopPropagation();
            for(const m of marks)m.classList.remove('overlap-choice-preview');
            this.closeShiftPhotoCompareImageContextMenu();
            context.peel.start([first]);
        };
        menu.append(btn);
    };
    P.installPhotoWorkshop=function(overlay,context,signal){
        if(context.peel)return;
        const app=this,peeled=new Set(),panel=overlay.querySelector('.shift-photo-compare-panel');
        const back=document.createElement('button');back.type='button';back.className='pw-return';back.hidden=true;
        panel.append(back);
        const refresh=()=>{
            back.hidden=!peeled.size;
            back.textContent='めくった '+peeled.size+'件を戻す　×';
            context.drawingEffects?.request?.();
        };
        function restore(){
            for(const m of peeled)m.classList.remove('pw-peeled');
            peeled.clear();refresh();
        }
        back.onclick=restore;
        back.addEventListener('pointerdown',e=>e.stopPropagation());
        context.peel={restore,size:()=>peeled.size,start(list){
            if(!ready(context))return;
            const next=list.filter(m=>m.isConnected&&peelable(m));
            if(!next.length)return;
            app.setShiftPhotoCompareMarkModeDirect('move');
            app.selectShiftPhotoCompareMark(null);
            for(const m of next){m.classList.add('pw-peeled');peeled.add(m);}
            refresh();overlay.focus({preventScroll:true});
            app.showShiftPhotoCompareActionMessage('奥の図形を編集してください。編集後またはEscで戻ります。');
        }};
        window.addEventListener('keydown',e=>{
            if(app._shiftPhotoCompareContext!==context||!ready(context)||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||
                e.target.closest?.('input,textarea,select,[contenteditable="true"]')||overlay.querySelector('dialog[open],:popover-open')||context.directColor)return;
            if(e.key==='Escape'&&peeled.size){
                e.preventDefault();e.stopImmediatePropagation();restore();
            }else if(e.key==='F4'&&app._shiftPhotoCompareMarkMode==='move'&&context.lastWorkshopAction){
                e.preventDefault();e.stopImmediatePropagation();
                if(!e.repeat)app.repeatPhotoAction();
            }
        },{capture:true,signal});
        signal.addEventListener('abort',()=>{restore();back.remove();delete context.peel;},{once:true});
    };

    const round=v=>Math.round(v*100)/100;
    const signed=v=>(v>0?'+':'')+round(v);
    const describe=a=>a.kind==='move'?'横 '+signed(a.dx)+' px　縦 '+signed(a.dy)+' px':
        a.kind==='rotate'?'回転 '+signed(a.degrees)+'°':
        a.kind==='resize'?'幅 '+round(100*a.sx)+'%　高さ '+round(100*a.sy)+'%':
        [a.color&&'色 '+a.color,a.stroke&&'線幅 '+round(a.stroke*100)+'%'].filter(Boolean).join('　');
    P.photoRememberEdit=function(model){
        const c=this._shiftPhotoCompareContext,a=model?.workshop;
        if(!c||!a||model.preview||c._applyingImageSnapshot||c.repeatingWorkshop)return;
        if(a.kind==='resize'&&!(a.sx>0&&a.sy>0))return;
        if(a.kind==='rotate'&&!Number.isFinite(a.degrees))return;
        c.lastWorkshopAction={...a};
    };
    P.repeatPhotoAction=function(close){
        const c=this._shiftPhotoCompareContext;
        if(!ready(c))return;
        const a=c.lastWorkshopAction,model=this.getPhotoSelectionModel();
        const warn=s=>this.showShiftPhotoCompareActionMessage(s);
        if(!a||!model)return warn('操作の後、適用する図形を選んでください。');
        const {states,bounds:{cx,cy}}=model;
        const locked={move:'p',rotate:'a',resize:'s'}[a.kind];
        if(locked&&this.photoEditDenied(states,locked))return;
        if(a.kind!=='move'&&!this.isPhotoDrawingSelection(states.map(s=>s.mark)))return warn('丸・四角・三角・線や矢印などを選択してください。');
        if(a.kind!=='style'&&states.some(s=>s.mark.dataset.editLink||s.mark.dataset.connector))return warn('連動する図形は元の図形を選択してください。');
        const before=this.getShiftPhotoCompareSnapshot();
        c.repeatingWorkshop=true;
        try{
            if(a.kind==='move'){
                const lim=this.limitPhotoSelectionMove(states,a.dx,a.dy);
                if(Math.abs(lim.dx-a.dx)+Math.abs(lim.dy-a.dy)>.05)return warn('端を超えるため同じ距離を移動できません。');
                this.translatePhotoSelection(model,a.dx,a.dy);
            }else if(a.kind==='rotate')this.rotatePhotoSelection(model,a.degrees);
            else if(a.kind==='resize'){
                const plan={ox:cx,oy:cy,sx:a.sx,sy:a.sy},v=this.limitPhotoResizeFactors(model,plan);
                if(Math.abs(v.sx-a.sx)+Math.abs(v.sy-a.sy)>.001||!this.applyPhotoResize(model,plan))
                    return warn('同じ倍率での拡縮ができません。');
            }else{
                if(states.every(s=>(!a.color||s.color===a.color)&&(!a.stroke||s.stroke===a.stroke)))return warn('すでに同じ設定です。');
                for(const s of states)this.applyShiftPhotoCompareSettingsToMark(s.mark,{color:a.color,stroke:a.stroke});
            }
            close?.();
            this.commitPhotoSelectionEdit(model,before,a.kind==='resize');
            this.updateShiftPhotoCompareSelectionBounds();
            warn(describe(a)+' を繰り返しました。');
            return true;
        }finally{delete c.repeatingWorkshop;}
    };
    P.photoRepeatEditEditor=function(ui){
        const {context,app,body,node,hint,primary,selected,close,say}=ui,a=context.lastWorkshopAction;
        hint(body,'移動・拡縮・回転・線の書式を編集した後、別の図形を選び「繰り返す」を押します。キーボードは F4 です。拡縮は選択の中心が基準です。');
        if(!a)return void hint(body,'この写真比較でまだ繰り返せる操作がありません。');
        node(body,'strong',describe(a),'pw-summary');
        const n=selected.filter(m=>!app.isShiftPhotoCompareMarkLocked(m)).length;
        const apply=primary('繰り返す',()=>{if(!app.repeatPhotoAction(close))say('ロック、図形の種類、写真の範囲を確認してください。');},'repeat-edit');
        apply.disabled=!n;say(n?'選択した '+n+'件に適用します。':'図形を選択してください。');
    };
})();
