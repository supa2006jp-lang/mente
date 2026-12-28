// Selection shortcuts, neighbours and opt-in instructions for the comparison editor.
(function(){
    'use strict';
    const P=MaintenanceApp.prototype;
    const shape=d=>['circle','rect','triangle'].includes(d.mode);
    const path=d=>['arrow','polyline','freehand'].includes(d.mode);
    const simpleLine=d=>d.mode==='arrow'||d.mode==='dimension'||d.mode==='polyline';
    const marks='.shift-photo-compare-mark:not([data-drawing-preview]):not([data-animation-ghost="1"])';
    const scope=m=>m.closest('.shift-photo-compare-image-wrap,.shift-photo-compare-global-layer');
    const uniq=a=>[...new Set(a)];
    P.photoSuggestedTools=function(list,options={}){
        const n=list.length,d=list[0]||{},out=[];
        const add=(...keys)=>out.push(...keys);
        if(!n)return [];
        if(options.locked)add('layers','objectHistory');
        else if(options.pattern)add('pathCopies');
        if(!options.locked){
            if(n>1&&options.samePhoto===false){
                if(options.multiplePhotos)add('align','sync');
                add('style','layers');
            }else if(n>1){
                if(list.every(m=>m.mode==='number'))add('renumber');
                if(n===2&&list.every(m=>shape(m)||['text','boxedText','number','callout','xmark','image','table'].includes(m.mode)))add('connector');
                if(n===2&&list.every(m=>(shape(m)||path(m))&&!m.lensZoom&&!m.highlighter))add('attachDim');
                if(list.every(path)){
                    if(list.every(m=>m.mode!=='arrow'&&!m.leaderFor&&!m.measureKind&&!m.penFrame&&!m.copyGroup&&m.polylineFill!=='1')&&options.cross!==false)add('cross');
                    add('style','layers');
                }
                if(list.every(shape)){
                    add('gaps');
                    if(list.every(m=>!m.arcSweep))add('unify');
                    if(list.every(m=>!m.arcSweep&&!m.lensZoom&&!m.copyGroup&&!m.lensGroup&&!m.spotlight))add('combine');
                }
                if(list.some(m=>['text','callout','boxedText'].includes(m.mode)))add('replaceText','layout');
            }else if(d.lensZoom)add('lensEdit','lensMarks','ink');
            else if(d.connector)add('connector','linked');
            else if(d.mode==='number'||d.numberLegend)add('renumber','notes');
            else if(d.mode==='dimension'){add('rise');if(d.editLink)add('linked');else if(!d.dimRise&&options.line!==false)add('lineType');}
            else if(d.mode==='freehand')add('pull','pathCopies','redraw');
            else if(simpleLine(d)){
                if(!d.editLink&&!d.leaderFor&&!d.arrowTarget&&!d.curve&&!d.measureKind&&options.line!==false&&options.segment!==false)add('lineType');
                add('pathCopies','section');
            }else if(shape(d)){
                if(!d.measureKind&&!d.shapeVertices&&!d.extraContours&&!d.sector)add('convert');
                if(d.shapeVertices)add('vertices');
                add('protect','similar');
            }else if(['text','callout','boxedText'].includes(d.mode))add('replaceText','leaders','margin');
            else if(d.mode==='image')add('replaceImage','crop','layout');
        }
        if(options.realSize&&!options.locked)out.unshift('realSize');
        if(options.linked)out.splice(Math.min(1,out.length),0,'relations');
        if(options.multiplePhotos)add('copy');
        add('layers','objectHistory','preflight');
        return uniq(out).slice(0,3);
    };

    // Local object identifiers can be reused on another photograph. Only the
    // two explicit cross-photo group fields link items in different layers.
    P.photoRelationMap=function(layers){
        const groups=new Map(),graph=new Map();
        const pair=(a,b,why)=>{
            if(!a||!b||a===b)return;
            for(const [m,n] of [[a,b],[b,a]]){
                if(!graph.has(m))graph.set(m,new Map());
                graph.get(m).set(n,why);
            }
        };
        for(const list of layers){
            const table=new Map();
            for(const m of list){
                const d=m.dataset;
                for(const k of ['editId','wireId','leaderId','shapeId'])if(d[k])table.set(k+'_'+d[k],m);
                for(const [key,label] of [['copyGroup','写真間コピー'],['lensGroup','拡大窓の連動']]){
                    if(!d[key])continue;
                    const id=key+'_'+d[key];
                    if(!groups.has(id))groups.set(id,m);
                    else pair(groups.get(id),m,label);
                }
                if(d.pairId){
                    const id='pair_'+d.pairId;
                    pair(table.get(id),m,'番号と説明');table.set(id,m);
                }
            }
            for(const m of list){
                const d=m.dataset,ref=(key,id,label)=>{if(id)pair(m,table.get(key+'_'+id),label);};
                const edit=(id,label)=>ref('editId',id,label);
                const link=d.editLink&&this.photoReadDependency(d);
                if(link?.kind==='dimension'){edit(link.a[0],'寸法の追従');edit(link.b[0],'寸法の追従');}
                else if(link)edit(link.from,link.kind==='mirror'?'対称描画':'平行コピー');
                const conn=d.connector&&this.photoReadConnector(d);
                if(conn){edit(conn.a[0],'接続線');edit(conn.b[0],'接続線');}
                if(d.lensSources)for(const id of this.photoReadLensSources(d.lensSources))edit(id,this.photoReadLensFollow?.(d)?.[0]===id?'拡大窓の自動追尾':'拡大窓の元図形');
                if(d.wireLinks)for(const wire of this.photoWireLinks(d.wireLinks))ref('wireId',wire.to,'交差線');
                ref('leaderId',d.leaderFor,'引き出し矢印');
                ref('shapeId',d.arrowTarget,'矢印の先端');
                ref('shapeId',d.penParent,'範囲ペン');
                const array=this.photoPatternInfo?.(d);
                if(array)edit(array.from,'線に沿って複製');
            }
        }
        return graph;
    };
    P.photoRelatedMarks=function(layers,selection){
        const graph=this.photoRelationMap(layers),seen=new Set(selection),out=[];
        for(const m of seen){
            const peers=graph.get(m);
            if(!peers)continue;
            for(const [other,why] of peers){
                if(seen.has(other))continue;
                seen.add(other);out.push({mark:other,why,indirect:!selection.includes(m)});
            }
        }
        return out;
    };
    const collect=overlay=>Array.from(overlay.querySelectorAll('.shift-photo-compare-grid .shift-photo-compare-image-wrap,.shift-photo-compare-grid .shift-photo-compare-global-layer'),
        wrap=>Array.from(wrap.querySelectorAll(marks)).filter(m=>scope(m)===wrap));
    P.photoRelationsEditor=function(ui){
        const {app,overlay,selected,body,hint,button,node,photoName,row,wrapOf,close,context}=ui;
        const layers=collect(overlay),peers=app.photoRelatedMarks(layers,selected);
        const panel=row(body),show=ui.check(panel,'選択時に連動する図形を光らせる',context.showRelated!==false);
        if(selected.length&&peers.length){
            button(panel,'次の移動で変更を確認',()=>{
                context.reviewNextMove=true;close();app.setShiftPhotoCompareMarkModeDirect('move');
                app.showShiftPhotoCompareActionMessage('図形をドラッグしてください。移動後に連動先を確認できます。');
            },'review-next-move');
            button(panel,'毎回確認する設定',()=>ui.render('moveOptions'),'review-move-options');
        }
        show.onchange=()=>{
            context.showRelated=show.checked;
            try{localStorage.setItem('photo-related-visible',String(show.checked));}catch{}
            context.refreshPhotoChoices?.();
        };
        hint(body,!selected.length?'元になる図形を選択してから開きます。':!peers.length?'ほかに連動する図形はありません。':
            '水色の印は連動先です。つながりをたどった先も含みます。表示したい図形を選ぶと写真に戻ります。');
        for(const {mark:m,why,indirect} of peers){
            const d=m.dataset,w=wrapOf(m);
            const b=button(body,'',()=>{
                if(!m.isConnected||m.dataset.layerHidden)return;
                close();app.setShiftPhotoCompareMarkModeDirect('move');
                app.selectShiftPhotoCompareMark(m);
                m.scrollIntoView({block:'nearest',inline:'nearest'});
                requestAnimationFrame(()=>app.updateShiftPhotoCompareSelectionBounds());
            },'related-jump','pp-relation-row');
            const index=layers.find(layer=>layer.includes(m)).indexOf(m);
            node(b,'small',photoName(w)+'　'+why+(indirect?' 経由':''));
            node(b,'strong',d.layerName||app.getShiftPhotoCompareMarkLabel(m,index));
            b.disabled=!!d.layerHidden;
            node(b,'span',b.disabled?'非表示':app.isShiftPhotoCompareMarkLocked(m)?'固定中 ›':'選択 ›');
        }
        button(panel,'レイヤー管理',()=>ui.render('layers'),'see-layers');
    };
    function installChoices(app,overlay,context,signal,tabs,trigger,nav){
        const strip=overlay.querySelector('.photo-selection-strip'),mini=overlay.querySelector('.shift-photo-compare-mini-toolbar');
        const hint=strip?.querySelector('.photo-selection-help');
        const make=()=>{
            const bar=document.createElement('div');bar.className='pp-choices';
            bar.setAttribute('role','group');bar.setAttribute('aria-label','選択に合わせたおすすめ');
            bar.addEventListener('pointerdown',e=>e.stopPropagation());bar.hidden=true;
            return bar;
        };
        const quick=make(),extra=make();
        hint?.after(quick);mini?.prepend(extra);
        let selected=[],pending=0,highlight=[],prior='';
        const title=trigger.title;
        const short={style:'線・透明度',align:'位置合わせ',sync:'同期拡大',attachDim:'寸法線',gaps:'間隔',objectHistory:'履歴',layers:'レイヤー',pathCopies:'線上複製',redraw:'線の修正',groupEdit:'個別編集',protect:'固定',preflight:'保存前',similar:'類似選択',lineType:'線の変換',realSize:'実寸変更',replaceImage:'差し替え',renumber:'連番',convert:'変換',replaceText:'文字置換',leaders:'引出線',rise:'引出寸法',section:'区間色',lensMarks:'窓に反映',lensEdit:'窓で編集',margin:'説明欄',copy:'写真複写',linked:'連動'};
        try{context.showRelated=localStorage.getItem('photo-related-visible')!=='false';}catch{}
        const clear=()=>{for(const m of highlight)m.classList.remove('pp-linked');highlight=[];};
        function sync(){
            pending=0;
            if(signal.aborted)return;
            const valid=selected.filter(m=>m.isConnected&&m.matches(marks));
            const d=valid[0]?.dataset,layers=valid.length?collect(overlay):[];
            const related=valid.length?app.photoRelatedMarks(layers,valid):[];
            const next=context.showRelated===false?[]:related.map(p=>p.mark).filter(m=>!m.dataset.layerHidden&&m.dataset.mode!=='mosaic');
            const after=new Set(next);
            for(const m of highlight)if(!after.has(m))m.classList.remove('pp-linked');
            for(const m of next)if(!m.classList.contains('pp-linked'))m.classList.add('pp-linked');
            highlight=next;
            const keys=app.photoSuggestedTools(valid.map(m=>m.dataset),{
                locked:valid.length>0&&valid.every(m=>app.isShiftPhotoCompareMarkLocked(m)),
                samePhoto:valid.length>0&&scope(valid[0])?.matches('.shift-photo-compare-image-wrap')&&valid.every(m=>scope(m)===scope(valid[0])),
                pattern:valid.some(m=>m.dataset.patternItem)||related.some(p=>p.why==='線に沿って複製'&&!p.indirect),
                cross:valid.length>1&&valid.every(m=>path(m.dataset)&&!app.isShiftPhotoCompareMarkLocked(m)&&
                    !app.normalizeShiftPhotoComparePolylineRegionFills(m.dataset.polylineRegionFills).length&&
                    !app.normalizeShiftPhotoComparePolylineArrowPoints(m.dataset.polylineArrowPoints).length),
                realSize:valid.length===1&&app.photoCanRedimension?.(valid[0])&&!!app.photoGuideState(scope(valid[0]))?.scale,
                line:!!app.photoStraightType?.(d),
                segment:d?.mode!=='polyline'||app.parseShiftPhotoCompareFreehandPoints(d.points).length===2,
                linked:related.length>0,multiplePhotos:overlay.querySelectorAll('.shift-photo-compare-image-wrap').length>1
            }).filter(k=>tabs[k]);
            const signature=keys.join('|')+'#'+related.length;
            if(signature===prior)return;
            prior=signature;
            for(const el of nav.querySelectorAll('[data-anno-tab]')){
                const k=el.dataset.annoTab,at=keys.indexOf(k);
                if(at===-1){el.removeAttribute('data-pp-suggested');el.style.removeProperty('order');}
                else{el.dataset.ppSuggested='1';el.style.order=at-4;}
            }
            trigger.classList.toggle('pp-active',!!keys.length);
            trigger.title=keys.length?'おすすめ　'+keys.map(k=>tabs[k]).join('・'):title;
            for(const holder of [quick,extra]){
                holder.replaceChildren();holder.hidden=!keys.length;
                for(const k of keys){
                    const b=document.createElement('button');b.type='button';b.dataset.suggest=k;
                    b.title=tabs[k];b.setAttribute('aria-label',k==='relations'?tabs[k]+' '+related.length+'件':tabs[k]);
                    b.textContent=k==='relations'?'連動 '+related.length:short[k]||tabs[k];
                    b.onclick=e=>{e.stopPropagation();context.hideSelectionExtras?.();context.openAnnotation(k);};
                    holder.append(b);
                }
            }
        }
        context.refreshPhotoChoices=()=>{if(pending)cancelAnimationFrame(pending);sync();};
        context.updatePhotoChoices=items=>{
            selected=items;
            if(!pending&&!overlay.dataset.manipulating)pending=requestAnimationFrame(sync);
        };
        signal.addEventListener('abort',()=>{
            cancelAnimationFrame(pending);clear();quick.remove();extra.remove();
            delete context.updatePhotoChoices;delete context.refreshPhotoChoices;
        });
    }
    // Use live controls so the guide remains attached after changing photos,
    // scrolling or rebuilding a panel. Navigation never commits an edit.
    const steps={
        connector:[['始点の図形','最初の図形を選びます。'],['終点の図形','つなぎたい相手を選びます。'],['経路','線の曲がり方を選びます。'],['@pin-add','通す場所を固定する場合はここを押してから写真を押します。'],['#','写真上の白い点で接続先を直せます。']],
        attachDim:[['始点の図形','測り始める図形を選びます。'],['始点の位置','中心または測りたい端を選びます。'],['終点の図形','もう一方の図形を選びます。'],['終点の位置','測り終わる場所を選びます。']],
        pathCopies:[['並べる基準線','図形を並べる線を選びます。'],['並べ直す組','以前の並びを選ぶか、新しい組を作ります。'],['並べる図形','矢印や連番など配置する印を選びます。'],['並べ方','個数または間隔を指定します。'],['個数','個数を入力します。'],['間隔 px','配置の間隔を入力します。'],['#','向きや間隔を見本で確認します。']],
        pull:[['直すペン線','直したい線を選びます。'],['影響範囲 px','一緒に動かす範囲を決めます。'],['#','直す場所を押したまま引きます。']],
        rise:[['引き出す寸法線','外に出したい寸法線を選びます。'],['#','文字を置きたい位置へドラッグします。'],['引き出し量 px','測点からの距離を微調整します。']],
        convert:[['変換する図形','形を変える図形を選びます。'],['@to-rect','上のボタンから新しい形を選びます。'],['内側','枠線または塗りつぶしを選びます。']],
        replaceText:[['検索する文字','変更したい文字を入れます。'],['置き換える文字','新しい文字を入れます。空欄なら削除します。'],['?','置換する項目だけを残します。']],
        lensEdit:[['編集する拡大窓','編集する範囲を選びます。'],['窓の中の元図形','元写真で変更したい印を選びます。'],['#','印をドラッグします。青い点で拡縮、赤い点で回転できます。']],
        lensMarks:[['図形を反映する拡大窓','拡大窓を選びます。'],['自動追尾する図形','拡大範囲の中心にしたい図形を指定します。窓はそのままの位置に残ります。'],['?','ほかに窓にも映したい元の印を選びます。'],['#','窓の中の位置を確認します。']],
        ink:[['#','窓だけに書く線は、ここをドラッグします。元の印の変更は「窓から編集」を使います。']],
        scaleBar:[['縮尺バーの写真','バーを載せる写真を選びます。'],['@bar-calibrate','基準がなければ、長さが分かる2点と実寸を設定します。'],['縮尺バーの位置','配置する隅を選びます。写真の四隅を押しても変更できます。'],['目盛りの分割数','目盛りの間隔を指定します。'],['?','指定の長さにしたいときは自動を外して数値と単位を設定します。']],
        realSize:[['寸法を変える図形','寸法を変更する図形を選びます。'],['変更する単位','mm、cm、mから選びます。'],['@resize-calibrate','基準がなければ写真の寸法基準を設定します。'],['長さ','線の長さを入力します。'],['直径','丸の直径を入力します。'],['幅','幅と高さを入力します。'],['固定する位置','動かさない位置を選びます。見本の黄色い点です。']],
        replaceImage:[['差し替える画像','交換したい画像を選びます。'],['枠への合わせ方','縦横比を維持するか、枠に合わせて伸ばすかを選びます。'],['差し替え画像の貼り付け先','ここに画像を貼り付けるか、ファイルを選びます。'],['#','位置や回転を確認します。変更前と見比べることもできます。']],
        realDraw:[['作図する形','描く形を選びます。'],['!size','寸法基準の単位で大きさを入力します。'],['#','写真を押して中心を指定します。']],
        renumber:[['番号の操作','途中に挿入するか、欠番を整理するか選びます。'],['挿入する位置','新しい番号を入れる場所を選びます。'],['#','新しい番号を置く位置を押します。']],
        lineType:[['変換する線','向きを保ったまま変える線を選びます。'],['変換後の種類','直線・矢印・両矢印・寸法線を選びます。'],['#','始点と終点を確かめます。']],
        margin:[['余白の位置','説明を置く辺を選びます。'],['余白の幅 %','写真に対する余白の割合を決めます。'],['?','番号一覧はこの辺を専用に使います。説明文や拡大窓は別の辺に置けます。'],['#','余白内の項目はドラッグして移動します。']],
        moveOptions:[['範囲選択の判定','囲む方向に合わせるか決めます。'],['?','端での自動スクロールを切り替えます。'],['=小さい図形を自動で拡大編集','小さい印を選んだときの拡大編集を切り替えます。'],['=移動後に連動先を確認','ドラッグ後に毎回、他の写真や追尾先の位置を確認します。']],
        relations:[['?','連動先の強調表示を切り替えます。'],['@review-next-move','次にドラッグして離すと、変更前と変更後を比較できます。'],['@related-jump','押すとこの図形に移動します。']],
        copy:[['コピー先','コピー先の写真を選びます。'],['?','継続して連動する場合はチェックし、項目を選びます。']],
        measure:[['#','2点を押して測ります。実寸には長さの分かる区間を基準にします。']]
    };
    const target=(body,key)=>{
        if(key[0]==='@')return body.querySelector('[data-anno-action="'+key.slice(1)+'"]');
        if(key[0]==='!')return body.querySelector('[data-guide="'+key.slice(1)+'"]');
        if(key==='#')return [...body.querySelectorAll('canvas')].find(visible);
        if(key[0]==='=')return [...body.querySelectorAll('label.pa-check')].find(el=>el.textContent.trim()===key.slice(1));
        if(key==='?')return [...body.querySelectorAll('label.pa-check')].find(el=>visible(el)&&!el.querySelector(':disabled'));
        return body.querySelector('[aria-label="'+key+'"]');
    };
    const visible=e=>e&&e.isConnected&&!e.closest('[hidden]')&&e.getClientRects().length>0;
    function guideSteps(ui,key){
        const list=[],{body,actions}=ui;
        const add=(el,text)=>{
            if(!visible(el)||el.disabled&&el.tagName!=='BUTTON'||list.some(s=>s.el===el))return;
            list.push({el,text});
        };
        for(const [selector,text] of steps[key]||[])add(target(body,selector),text);
        if(!list.length){
            const inputs=[...body.querySelectorAll('select,input:not([type=hidden]),textarea')].filter(visible);
            for(const el of inputs.slice(0,3)){
                const name=el.getAttribute('aria-label')||el.closest('label')?.firstChild?.textContent||'設定';
                const action=el.matches('select')?'選びます。':el.type==='checkbox'?'切り替えます。':'調整します。';
                add(el.type==='checkbox'?el.closest('label')||el:el,'「'+name.slice(0,20)+'」を'+action);
            }
            add(target(body,'#'),'写真の上で位置や仕上がりを確認します。');
        }
        const apply=actions.querySelector('.pa-primary');
        if(!list.length&&!apply){
            const open=[...body.querySelectorAll('button:not(:disabled)')].find(visible);
            if(open)add(open,'「'+open.textContent.trim().slice(0,23)+'」から始めます。');
            else add(body.querySelector('.pa-hint')||body,'先に必要な写真や図形を用意します。');
        }
        if(apply)add(apply,'内容を確認して「'+apply.textContent.trim().slice(0,25)+'」を押します。');
        if(!list.length)add(body,'操作したい項目を選びます。');
        return list;
    }
    P.installPhotoGuidance=function(overlay,context,signal,header,tabs,trigger,nav){
        installChoices(this,overlay,context,signal,tabs,trigger,nav);
        const toggle=document.createElement('button'),coach=document.createElement('div');
        toggle.type='button';toggle.className='pp-guide';toggle.textContent='案内';toggle.title='次に押す場所を光らせる';
        toggle.setAttribute('aria-label','操作ガイド');toggle.setAttribute('aria-pressed','false');
        header.querySelector('.pa-roomy-toggle').before(toggle);
        coach.className='pp-instruction';coach.hidden=true;
        coach.innerHTML='<b></b><span role="status"></span><button type="button" aria-label="前の手順">‹</button><button type="button" aria-label="次の手順">次へ</button>';
        header.append(coach);
        const [prev,next]=coach.querySelectorAll('button'),counter=coach.querySelector('b'),caption=coach.querySelector('span');
        const dialog=header.closest('dialog');
        let active=false,index=0,scene=null,focus=null,frame=0,room=false;
        const clear=()=>{focus?.classList.remove('pp-current');focus=null;};
        const draw=(delta=0)=>{
            cancelAnimationFrame(frame);
            frame=requestAnimationFrame(()=>{
                if(!scene||!dialog.open||!active)return;
                const {ui,key}=scene,seq=guideSteps(ui,key);
                if(!seq.length)return;
                index=Math.min(seq.length-1,Math.max(0,index+delta));
                clear();focus=seq[index].el;focus.classList.add('pp-current');
                counter.textContent=(index+1)+' / '+seq.length;
                caption.textContent=seq[index].text;
                prev.disabled=index===0;next.textContent=index===seq.length-1?'終了':'次へ';
                if(ui.body.contains(focus))focus.scrollIntoView({block:'nearest',inline:'nearest'});
            });
        };
        const set=on=>{
            clear();active=on;index=0;coach.hidden=!on;toggle.setAttribute('aria-pressed',String(on));
            if(on){
                room=!nav.hidden&&(innerHeight<580||innerWidth<460);
                if(room)scene?.ui.setRoomy(true);
                draw();
            }else if(room&&dialog.open&&nav.hidden)scene?.ui.setRoomy(false);
            if(!on)room=false;
        };
        toggle.onclick=()=>set(!active);prev.onclick=()=>draw(-1);
        next.onclick=()=>{if(next.textContent==='終了')set(false);else draw(1);};
        context.guidePhotoTool=(ui,key)=>{
            clear();scene={ui,key};index=0;
            if(active)set(true);
        };
        dialog.addEventListener('change',e=>{
            if(!active||!scene?.ui.body.contains(e.target))return;
            if(focus===e.target||focus?.contains(e.target))draw(1);
            else draw();
        },{signal});
        dialog.addEventListener('close',()=>{if(dialog.open)return;set(false);scene=null;},{signal});
        signal.addEventListener('abort',()=>{cancelAnimationFrame(frame);clear();delete context.guidePhotoTool;});
    };
})();
