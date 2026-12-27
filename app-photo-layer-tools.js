// Layer manager, exact selections and object-specific history. Never use an item index to infer identity.
(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const isHidden = m => m.dataset.layerHidden === '1';
    const disabled = m => m.dataset.locked === '1' || m.classList.contains('photo-focus-muted');
    const plain = d => d.highlighter === '1' ? '蛍光ペン' : d.lensZoom ? '拡大窓' : d.sector ? '扇形・ドーナツ' :
        d.measureKind === 'chain' ? '連続寸法' : d.polygon === '1' ? '多角形' : '';
    const displayType = (ui,d) => plain(d) || ({mosaic:'モザイク',image:'画像',table:'表',video:'動画'})[d.mode] ||
        (d.fillWithBorder === '1' ? '塗り' : '') + (ui.names[d.mode] || '図形');
    const describe = (ui,m) => {
        const d=m.dataset, name=d.layerName || d.text || d.lensCaption || d.measureText || d.numberNote;
        return displayType(ui,d) + (name ? '　' + String(name).slice(0,38) : '');
    };
    const allMarks = ui => [...ui.wraps,ui.global].filter(Boolean).flatMap(w=>{
        ui.app.ensurePhotoEditIds(w);
        return [...w.querySelectorAll(ui.markSelector)].reverse();
    });
    const scopeName = (ui,m) => ui.photoName(ui.wrapOf(m));
    const keyFor = (ui,m,i) => scopeName(ui,m)+' · '+(i+1)+' '+describe(ui,m);
    const lead = ui => ui.selected.includes(ui.app._shiftPhotoCompareSelectedMark) ? ui.app._shiftPhotoCompareSelectedMark : ui.selected[0];
    const normal = value => String(value || '').normalize('NFKC').toLowerCase();
    const swatch = (ui,parent,color) => {
        const chip=ui.node(parent,'span',null,'pe-dot');
        if (/^#[0-9a-f]{6}$/i.test(color)) chip.style.backgroundColor=color;
        chip.title=color || '';
    };
    const setLabel = (b,txt) => { b.setAttribute('aria-label',txt); b.title=txt; };
    const inspect = (ui,m,key) => {
        ui.context.studioObject = m;
        ui.render(key);
    };
    const preferred = ui => {
        const m=ui.context.studioObject;
        delete ui.context.studioObject;
        return m?.isConnected ? m : lead(ui);
    };
    const tell = (ui,txt) => ui.app.showShiftPhotoCompareActionMessage(txt);
    function jump(ui,m) {
        ui.close();
        ui.app.photoSelectExact([m], {partial:false});
        m.scrollIntoView?.({block:'nearest',inline:'nearest'});
    }
    P.photoLayersEditor = function (ui) {
        const {node,body,row,button,select,say,primary,commit,app}=ui;
        const all=allMarks(ui), order=new Map(), values=new Map();
        if (!all.length) return void ui.hint(body,'図形を描くと、ここで名前・表示・ロック・前後の順序をまとめて調整できます。');
        all.forEach(m=>{
            const scope=ui.wrapOf(m);
            if (!order.has(scope)) order.set(scope,[]);
            order.get(scope).push(m);
            values.set(m,{name:m.dataset.layerName || '', hidden:isHidden(m), lock:m.dataset.locked==='1'});
        });
        const bar=row(body), query=node(bar,'input',null,'pe-search');
        query.type='search';query.placeholder='名前・文字・色を検索';query.setAttribute('aria-label','レイヤーを検索');
        const scopes=[...order.keys()], types=[...new Set(all.map(m=>displayType(ui,m.dataset)))];
        const scope=select(bar,'場所',['すべて',...scopes.map(ui.photoName)]),kind=select(bar,'種類',['すべて',...types]);
        const filter=select(bar,'状態',['すべて','選択中','表示中','非表示','ロック中','グループ内']);
        const top=row(body);
        const list=node(body,'div',null,'pe-layers');
        const current=new Set(ui.selected);
        function matches(m) {
            const v=values.get(m),d=m.dataset,w=ui.wrapOf(m);
            return (!+scope.value||w===scopes[+scope.value-1])&&(!+kind.value||displayType(ui,d)===types[+kind.value-1])&&
                [true,current.has(m),!v.hidden,v.hidden,v.lock,!!d.groupId][+filter.value]&&
                normal(query.value).trim().split(/\s+/).every(q=>normal([v.name,d.text,d.color,ink(d,1),ink(d,2),ink(d,3),ink(d,4),displayType(ui,d),ui.photoName(w)].join(' ')).includes(q));
        }
        const visibleList=()=>[...order.values()].flat().filter(matches);
        const changed=()=>[...order.values()].flat().filter((m,i)=>{
            const v=values.get(m);
            return m!==all[i] || v.name.trim()!==(m.dataset.layerName||'') || v.hidden!==isHidden(m) || v.lock!==(m.dataset.locked==='1');
        });
        const apply=primary('変更を反映',()=>{
            const mods=changed(); if (!mods.length) return;
            commit(()=>{
                for (const [scope,items] of order) {
                    const old=all.filter(m=>ui.wrapOf(m)===scope);
                    if (items.every((m,i)=>old[i]===m)) continue;
                    // Only replace the mark slots, leaving guides, registration and canvases intact.
                    const slots=old.map(m=>{const ref=document.createComment('layer');m.replaceWith(ref);return ref;});
                    items.forEach((m,i)=>slots[i].replaceWith(m));
                }
                for (const m of mods) {
                    const v=values.get(m),d=m.dataset;
                    if (v.name.trim()) d.layerName=v.name.trim(); else delete d.layerName;
                    if (v.hidden && d.mode!=='mosaic') d.layerHidden='1';else delete d.layerHidden;
                    d.locked=v.lock?'1':'0'; m.classList.toggle('locked',v.lock);
                    if (v.hidden) m.classList.remove('selected');
                }
                app.syncShiftPhotoCompareSelectionState();
                return mods.map(ui.stateOf);
            },'レイヤーの変更を反映しました。');
        },'layers-apply');
        const selectAll=button(top,'検索結果を選択',()=>{
            const items=visibleList().filter(m=>!isHidden(m)&&!disabled(m));
            if (!items.length||changed().length) return;
            ui.close();app.photoSelectExact(items);tell(ui,items.length+'件を選択しました。');
        },'layers-select');
        const reveal=button(top,'すべて表示',()=>{for (const v of values.values()) v.hidden=false;paint();},'layers-show');
        const note=node(top,'span','','pe-count');
        ui.hint(body,'上の図形ほど手前です。非表示にした図形は画像にも出力されません。モザイクは常に表示します。');
        function update(){
            const shown=visibleList(), count=changed().length;
            const hidden=all.filter(m=>values.get(m).hidden).length;
            note.textContent=shown.length+' / '+all.length+'件　非表示 '+hidden+'件';
            apply.disabled=!count;
            reveal.disabled=!hidden;
            selectAll.disabled=!!count||!shown.some(m=>!isHidden(m)&&!disabled(m));
            for (const b of list.querySelectorAll('[data-open]')) b.disabled=!!count||b.dataset.blocked==='1';
            say(count?'未反映 '+count+'件　選択や履歴を開く前に「変更を反映」を押してください。':'');
        }
        function paint(){
            list.replaceChildren();
            for(const [where,items] of order) {
                if (!items.some(matches)) continue;
                node(list,'h4',ui.photoName(where));
                items.forEach((m,i)=>{
                    if(!matches(m))return;
                    const v=values.get(m),line=node(list,'div',null,'pe-layer');
                    line.classList.toggle('pe-selected',current.has(m));
                    line.classList.toggle('pe-muted',v.hidden);
                    line.dataset.editId=m.dataset.editId;
                    const info=node(line,'div',null,'pe-caption');
                    swatch(ui,info,m.dataset.color);
                    node(info,'strong',(i+1)+'. '+displayType(ui,m.dataset));
                    if(m.dataset.groupId)node(info,'small','グループ');
                    if(m.dataset.fixedParts)node(info,'small',[...m.dataset.fixedParts].map(k=>({p:'位置',s:'サイズ',a:'回転'})[k]).join('・')+'固定');
                    const input=node(line,'input');input.type='text';input.maxLength=48;
                    input.placeholder=m.dataset.text?.slice(0,18)||'名前を付ける';input.value=v.name;
                    input.setAttribute('aria-label','図形名 '+scopeName(ui,m)+' '+(i+1));
                    input.oninput=()=>{v.name=input.value;update();};
                    const controls=node(line,'div',null,'pe-buttons');
                    const cmd=(label,fn,act)=>button(controls,label,fn,'layers-'+act);
                    const jumpTo=(label,fn,act,blocked)=>{
                        const b=cmd(label,fn,act);
                        b.dataset.open=act;b.dataset.blocked=blocked?'1':'0';return b;
                    };
                    jumpTo('選択',()=>jump(ui,m),'pick',v.hidden||m.classList.contains('photo-focus-muted'));
                    const hide=cmd(v.hidden?'再表示':'隠す',()=>{ v.hidden=!v.hidden;paint(); },'visibility');
                    hide.disabled=m.dataset.mode==='mosaic';
                    hide.setAttribute('aria-pressed',String(v.hidden));
                    if(hide.disabled)hide.title='モザイクは非表示にできません';
                    const lock=cmd(v.lock?'ロック解除':'ロック',()=>{v.lock=!v.lock;paint();},'lock');
                    lock.setAttribute('aria-pressed',String(v.lock));
                    for(const [delta,arrow,text] of [[-1,'↑','手前'],[1,'↓','奥']]){
                        const b=cmd(arrow,()=>{items.splice(i,1);items.splice(i+delta,0,m);paint();},delta<0?'up':'down');
                        b.disabled=!items[i+delta]; setLabel(b,text+'へ移動');
                    }
                    if(m.dataset.groupId)jumpTo('個別編集',()=>{ui.close();ui.context.studio.startGroup(m);},'inside',v.hidden||disabled(m));
                    jumpTo('同じ図形',()=>inspect(ui,m,'similar'),'similar',v.hidden);
                    jumpTo('履歴',()=>inspect(ui,m,'objectHistory'),'history',v.hidden||disabled(m));
                    const openTool=key=>{ui.context.workshopMark=m;ui.render(key);};
                    if(app.canPartLockPhoto?.(m.dataset))jumpTo('部分ロック',()=>openTool('protect'),'protect',v.hidden||disabled(m));
                    if(app.canConvertPhoto?.(m.dataset))jumpTo('形を変更',()=>openTool('convert'),'convert',v.hidden||disabled(m));
                    if(m.dataset.mode!=='mosaic')jumpTo('めくる',()=>{ui.close();ui.context.peel.start([m]);},'peel',v.hidden);
                });
            }
            if(!list.children.length)ui.hint(list,'該当する図形はありません。条件を変えてください。');
            update();
        }
        query.oninput=paint;scope.onchange=kind.onchange=filter.onchange=paint;
        paint();
    };
    P.photoGroupEditor = function (ui) {
        const items=allMarks(ui).filter(m=>m.dataset.groupId&&!isHidden(m));
        const {body,hint,row,button,app,context,close,node}=ui;
        if(!items.length)return void hint(body,'同じ写真で図形を複数選択し「グループ化」を押すと、ここで中の1つを編集できます。');
        hint(body,'1つ選んでから、通常の移動・拡縮・回転・色変更を使えます。Escか「個別編集を終了」でまとめて動かせる状態に戻ります。');
        if(context.studio.inside)button(row(body),'個別編集を終了',()=>{close();context.studio.finishGroup();},'group-exit');
        const groups=new Map();
        for(const m of items) {
            const key=scopeName(ui,m)+'-'+m.dataset.groupId;
            if(!groups.has(key)) groups.set(key,[]);
            groups.get(key).push(m);
        }
        let n=0;
        for(const list of [...groups.values()].sort((a,b)=>Number(b.some(m=>ui.selected.includes(m)))-Number(a.some(m=>ui.selected.includes(m))))) {
            node(body,'h4',scopeName(ui,list[0])+'　グループ '+(++n)+' ・ '+list.length+'件');
            const buttons=row(body);
            list.forEach((m,i)=>{
                const b=button(buttons,(i+1)+' '+describe(ui,m),()=>{close();context.studio.startGroup(m);},'group-item');
                b.disabled=app.isShiftPhotoCompareMarkLocked(m);
                swatch(ui,b,m.dataset.color);
            });
        }
    };
    function ink(d,role) {
        // Mark HTML also carries inactive defaults for the other tools.
        const box=d.mode==='boxedText'||d.mode==='callout';
        if(role===1){
            if(['circle','rect','triangle'].includes(d.mode))return d.fillWithBorder==='1'?d.color:'';
            if(d.mode==='polyline')return d.polylineFill==='1'?d.polylineFillColor:'';
            return (box&&!d.wallpaperSrc||d.mode==='image'&&d.imageShape==='circle')?d.fillColor:'';
        }
        if(role===2)return box?d.textColor:['text','number'].includes(d.mode)?d.color:'';
        if(role===3) return d.outline==='1' ? d.outerOutlineColor || '#ffffff' : '';
        if(role===4) return d.innerOutline==='1' ? d.innerOutlineColor || '#111827' : '';
        return d.color || '';
    }
    P.photoSimilarMatch = function (source,d,{type,color,width,role=0}={}) {
        if(!type&&!color&&!width)return false;
        if(type && (source.mode!==d.mode || plain(source)!==plain(d) ||
            (source.fillWithBorder==='1')!==(d.fillWithBorder==='1')))return false;
        if(color && (!ink(source,role)||normal(ink(source,role))!==normal(ink(d,role))))return false;
        return !width || Math.abs((Number(source.stroke)||1)-(Number(d.stroke)||1))<.001;
    };
    P.photoSimilarEditor = function (ui) {
        const {body,row,check,select,say,primary,app,hint,node}=ui;
        const all=allMarks(ui).filter(m=>!isHidden(m));
        if(!all.length)return void hint(body,'写真に図形を追加してから開いてください。');
        const bar=row(body),src=select(bar,'見本の図形',all.map((m,i)=>keyFor(ui,m,i)),Math.max(0,all.indexOf(preferred(ui))));
        const where=select(bar,'選択範囲',['見本と同じ写真','すべての写真','現在の選択内']);
        const fields=row(body),type=check(fields,'同じ種類',true),color=check(fields,'同じ色',true),width=check(fields,'同じ線幅',false);
        const role=select(fields,'比較する色',['基本色','塗り','文字','外縁','内縁']);
        const options=row(body),withSource=check(options,'見本も含める',true),add=check(options,'今の選択に追加',false);
        const list=node(body,'div',null,'pe-items');
        hint(body,'条件は組み合わせられます。ロックと非表示を除き、下のチェックを外したものは選びません。');
        let found=[],excluded=new Set();
        const run=primary('まとめて選択',()=>{
            const targets=found.filter(m=>!excluded.has(m));
            const a=[...new Set([...(add.checked?ui.selected.filter(m=>!disabled(m)):[]),...targets])];
            if(!targets.length)return;
            ui.close();app.photoSelectExact(a);
            tell(ui,a.length+'件を選択しました。');
        },'similar-select');
        function status(){
            const n=found.length-excluded.size;
            run.disabled=!n;run.textContent=n+'件を選択';
            say(!type.checked&&!color.checked&&!width.checked?'一致させる条件を選んでください。':
                color.checked&&!ink(all[+src.value].dataset,+role.value)?'見本に指定の色がありません。色の種類を変えてください。':
                found.length?'一致 '+found.length+'件　除外 '+excluded.size+'件':'一致する図形はありません。');
        }
        function draw(){
            excluded.clear();list.replaceChildren();role.disabled=!color.checked;
            const sample=all[+src.value], criteria={type:type.checked,color:color.checked,width:width.checked,role:+role.value};
            found=all.filter(m=>!disabled(m)&&(withSource.checked||m!==sample)&&
                (+where.value===0?ui.wrapOf(m)===ui.wrapOf(sample):+where.value===1||ui.selected.includes(m))&&
                app.photoSimilarMatch(sample.dataset,m.dataset,criteria));
            for (const m of found) {
                const input=check(list,keyFor(ui,m,all.indexOf(m)),true);
                swatch(ui,input.parentElement,ink(m.dataset,criteria.role));
                input.onchange=()=>{if(input.checked)excluded.delete(m);else excluded.add(m);status();};
            }
            status();
        }
        for(const el of [type,color,width,src,where,role,withSource])el.onchange=draw;
        draw();
    };

    const keys = {
        pose:['x','y','size','angle','stretch','stretchY','points','freehandSourcePoints','fitPhoto','measureFit','shapeVertices','extraContours',
            'sector','polygon','arcSweep','curve','cornerRound','penFrame','penCoords','lensX','lensY','lensZoom','lensWidth','lensHeight',
            'imageX','imageY','imageDisplayWidth','imageDisplayHeight','imagePoints','wrapWidth','wrapHeight','anchorPhotoIndex','anchorImageX',
            'anchorImageY','anchorImageWidth','anchorImageHeight','anchorImagePoints','chainDims','measureText','mosaicPhotoIndex','mosaicX','mosaicY'],
        look:['color','stroke','outline','innerOutline','innerOutlineWidth','innerOutlineColor','outerOutlineColor','outerOutlineWidth',
            'outerOutlineBlur','fillAlpha','lineAlpha','font','fillColor','textColor','fillPattern','fillWithBorder','polylineFill',
            'polylineFillColor','polylineFillAlpha','dashed','highlighter','lineSections','autoEdge','textEffect','boxedBorderWidth',
            'calloutBorderWidth','arrowHeadHidden','lensColor','lensStroke','lensRound','lensShadow','lensLeader'],
        content:['text','numberNote','textColorRuns','textSizeRuns','lensCaption','lensInk','layerName','clipBaseSrc','imageSrc','clipEdit']
    };
    const copyKeys=(a,b,names)=>{
        for(const k of names) if(k in b)a[k]=b[k];else delete a[k];
    };
    // Keep links, lock state and sibling layers as they are today.
    P.photoObjectRevision = function (now,was,part='all') {
        if(!now?.editId || now.editId!==was?.editId || now.mode!==was.mode || !['all','pose','look','content'].includes(part))return null;
        const out={...now};
        for(const [section,list] of Object.entries(keys)) if(part==='all'||part===section) copyKeys(out,was,list);
        return out;
    };
    const sig=(d,part)=>JSON.stringify(keys[part].map(k=>d[k]),(k,v)=>typeof v==='number'?Math.round(v*1000)/1000:v);
    const parts=Object.keys(keys);
    const findObject=(snapshot,wrap,m)=>{
        const index=wrap.dataset.photoIndex;
        const list=index==null?snapshot?.globalMarks:snapshot?.wraps?.find(w=>w.photoIndex===+index)?.marks;
        return list?.find(d=>d.editId===m.dataset.editId&&d.mode===m.dataset.mode);
    };
    const names={pose:'位置・形',look:'色・線',content:'内容'};
    function describeVersion(d){
        return [
            d.layerName, d.text?.slice(0,18),
            d.points?.length ? d.points.length+'点' : '位置 '+Math.round(d.x)+'%, '+Math.round(d.y)+'%',
            '大きさ '+Math.round(d.size),Math.round(d.angle)+'°',d.color,'線幅 '+Math.round(d.stroke*100)+'%'
        ].filter(Boolean).join('　');
    }
    P.photoHistoryEditor = function (ui) {
        const {app,body,row,node,select,primary,say,commit,hint,wrapOf,context}=ui;
        const items=allMarks(ui).filter(m=>!disabled(m)&&!isHidden(m));
        if(!items.length)return void hint(body,'ロックされていない図形を1つ選んでから開いてください。');
        const chosen=select(row(body),'履歴を見る図形',items.map((m,i)=>keyFor(ui,m,i)),Math.max(0,items.indexOf(preferred(ui))));
        const details=node(body,'div',null,'pe-history');
        const frame=app.getShiftPhotoCompareSnapshot();
        const revisions=(app._shiftPhotoCompareUndoStack||[]).slice().reverse().map((snapshot,i)=>({snapshot,label:(i+1)+' 操作前'}));
        const saved=app.getImageEditVersions(context).slice().reverse().map(v=>({snapshot:v.snapshot,
            label:'保存版 '+new Date(v.createdAt).toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})}));
        const series=[...revisions,...saved];
        let active;
        const run=primary('この図形だけ戻す',()=>{
            const a=active;
            if(!a || !a.m.isConnected || disabled(a.m) || isHidden(a.m) || !a.next)return;
            const record=app.parseShiftPhotoCompareMarks(JSON.stringify([a.next]))[0];
            const tmpl=document.createElement('template');tmpl.innerHTML=app.getShiftPhotoCompareMarkHtml(record);
            const replacement=tmpl.content.querySelector('.shift-photo-compare-mark');
            if(!replacement)return say('この版は開けません。');
            const before=app.getShiftPhotoCompareSnapshot();
            const wrap=wrapOf(a.m);
            a.m.replaceWith(replacement);
            if(app.isShiftPhotoComparePointPathMode(record.mode))app.updateShiftPhotoCompareFreehandMark(replacement,record.points);
            if(wrap.matches('.shift-photo-compare-image-wrap'))app.applyShiftPhotoCompareResponsiveImageMarks(wrap);
            ui.close();
            app.photoSelectExact([replacement]);
            app.commitPhotoSelectionEdit({states:[ui.stateOf(replacement)]},before);
            app.updateShiftPhotoCompareSelectionBounds?.();
            tell(ui,'図形を1件戻しました。元に戻す操作で取り消せます。');
        },'history-restore');
        function draw(){
            details.replaceChildren();run.disabled=true;active=null;say('');
            const m=items[+chosen.value],w=wrapOf(m),current=findObject(frame,w,m);
            if (!current)return void hint(details,'この図形の履歴はまだありません。');
            const now=node(details,'div',null,'pe-history-card');
            node(now,'strong','現在');swatch(ui,now,current.color);node(now,'span',describeVersion(current));
            const possibilities=[],seen=new Set();
            const nowKeys=parts.map(k=>sig(current,k));
            for(const v of series){
                const old=findObject(v.snapshot,w,m);if(!old)continue;
                const oldKeys=parts.map(k=>sig(old,k));
                const diff=parts.filter((k,i)=>nowKeys[i]!==oldKeys[i]);
                const key=oldKeys.join('|');
                if(!diff.length||seen.has(key))continue;
                seen.add(key);possibilities.push({old,diff,label:v.label+'　'+diff.map(k=>names[k]).join('、')});
            }
            if(!possibilities.length)return void hint(details,'この図形の以前の状態はまだありません。移動や色変更をしてから開いてください。');
            const tools=row(details);
            const history=select(tools,'戻す時点',possibilities.map(x=>x.label));
            const part=select(tools,'戻す項目',['変更点すべて','位置・形だけ','色・線だけ','内容だけ']);
            const next=node(details,'div',null,'pe-history-card');
            hint(details,'直近30操作と保存した版から探します。グループ・重なり順・ロックは維持します。連動中の図形は元の図形に追従します。');
            function update(){
                const {old,diff}=possibilities[+history.value];
                const section=parts[+part.value-1]||'all';
                const data=app.photoObjectRevision(current,old,section);
                run.disabled=!data || section!=='all'&&!diff.includes(section);
                active={m,next:run.disabled?null:data};
                next.replaceChildren();node(next,'strong','復元後');swatch(ui,next,data.color);node(next,'span',describeVersion(data));
                say(run.disabled?'この項目に変更はありません。':'ほかの図形の編集はそのまま残ります。');
            }
            history.onchange=part.onchange=update;update();
        }
        chosen.onchange=draw;draw();
    };
})();
