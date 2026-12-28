(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const synonyms = {
        guide:'案内 使い方 説明 手順 操作ガイド おすすめ ヘルプ',
        convert:'種類を変更 形を変更 入れ替え 丸 四角 三角 塗りつぶし 枠線 形を変える',
        peel:'一時非表示 手前 奥 重なり 下の図形 隠す 選択 めくる',
        protect:'固定 位置だけ 移動 サイズ 大きさ 回転 角度 ロック解除 保護',
        repeatEdit:'直前 繰り返し 移動量 回転 倍率 同じ操作 F4 繰返し',
        pull:'ペン 手書き つまみ修正 曲げる 変形 なめらか 歪み 引っ張る つまむ',
        pathCopies:'並べ直し 再調整 複製後 個数 組を解除 向き 間隔 パス 曲線 経路に沿って 配列 カーブ 連続コピー 間隔 番号',
        gaps:'移動中 距離 すき間 余白 隙間 吸着 等間隔 スナップ',
        connector:'経由点 固定 配管 コネクタ 両端をつなぐ 自動迂回 追従 矢印 直角 配線 接続',
        rise:'補助線 引出し 寸法値 ずらす オフセット 距離 外側 測定',
        replaceText:'文字検索 テキスト一括置換 置き換え 文言 文字列 吹き出し 修正',
        relations:'つながり ハイライト 関連 連動先を光らせる 参照 追従 移動 つなぐ 確認',
        moveOptions:'小さい図形 拡大編集 連動先を確認 変更プレビュー 太さ 追跡 方向 囲む 左から 右から 範囲選択 移動 自動スクロール 端 速度',
        lineType:'線の変更 直線 矢印 両矢印 両端 寸法線 変換',
        realDraw:'縮尺 基準 直径 実寸 mm cm 寸法指定 直線 四角 三角 丸 矢印',
        renumber:'番号 割り込み 途中 連番 挿入 説明文 振り直し 欠番 整理 丸数字',
        lensEdit:'元図形 直接 拡大窓 移動 回転 大きさ 色 線幅 拡大表示 拡大吹き出し',
        margin:'写真の外 余白 台紙 文字 拡大窓 解説 上下左右 コメント 説明欄 番号一覧 自動連動',
        scaleBar:'目盛り 長さ 物差し 実寸 縮尺 写真の隅 スケール',
        realSize:'描いた後 実寸 修正 直径 幅 高さ 長さ 固定 始点 終点 矢先 mm cm 寸法を変える',
        replaceImage:'画像を交換 クリップボード Ctrl V 貼り付け 差し替え 位置 維持 回転 入れ替え',
        preflight:'見やすさ 読みやすさ はみ出し 見切れ 確認 文字サイズ コントラスト 背景色 書き出し 点検 まとめて 一括修正',
        temporary:'ちょい直し 1回編集 一時的 移動 ツールに戻る Q', groupEdit:'グループの中 個別修正 解除せず 1つだけ',
        similar:'一括選択 同じ色 同じ形 同じ種類 同じ太さ 同じ線幅 同色 まとめて 複数選択',
        layers:'図形一覧 名前 検索 絞り込み 非表示 隠す 再表示 重なり順 レイヤー ロック',
        objectHistory:'図形ごと 編集履歴 元に戻す 復元 記録 位置だけ 色だけ やり直し',
        recovery:'自動保存 復元 再開 作業途中 復旧 下書き 一時保存 バックアップ',
        triplet:'3点指定 三点円 円周 円の中心 直径 半径 3点で円 ボルト',
        attachDim:'寸法線 端 中心 接続 自動追従 長さ 自動更新 寸法連動',
        lensMarks:'自動追尾 追跡 追いかける 拡大する範囲を連動 拡大窓 拡大元 写し込み 反映 引き継ぎ 元の図形 連動 印を表示',
        linked:'平行線 対称 複製 追従 連動を解除 元の図形',

        reselect:'再選択 直前 復元 選び直す 複数選択', syncEdit:'同期拡大 同時編集 両方 ズーム 編集 移動 回転 変更',
        section:'区間編集 部分 色変更 線の一部 途中 太さ 太く 線幅',edge:'縁取り 自動 ふち 枠 白 黒 背景 コントラスト 線 矢印',
        parallel:'平行線 平行コピー オフセット 配管 通路 等間隔',mirror:'左右対称 上下対称 反転 鏡像 複製 ミラー 基準線',
        sector:'扇形 ドーナツ 円環 内径 半径 開始角度 終了角度 塗りつぶし',chain:'連続寸法 測定 区間 合計 縦 横 長さ',
        move:'選択 動かす 移す 重なり つかむ 長押し', freehand:'ぺん なぞる 手書き フリーハンド 線 筆',
        highlight:'マーカー ハイライト', polyline:'折れ線 ライン 直線', arrow:'矢じり 指す やじるし', circle:'まる 円 楕円 だ円',
        rect:'長方形 正方形 四角形 しかく',triangle:'三角形 さんかく',solidCircle:'塗りつぶし 円 まる',solidRect:'塗りつぶし 長方形 しかく',
        solidTriangle:'塗りつぶし 三角形 さんかく', dimension:'寸法 計測 距離 寸法線 長さ', text:'テキスト 一言', boxedText:'枠つき テキスト',
        callout:'吹き出し コメント ふきだし',number:'連番 ピン 数字',clipboard:'ペースト 貼り付け はりつけ クリップボード Ctrl+V',
        direct:'強制変換 ふち 縁 ふちどり 文字の中 外縁 内縁 色変更 色を変える 直接 色塗り',
        palette:'色変更 スポイト 塗り 色を変える カラー パレット',
        lensDraw:'拡大レンズ 拡大吹き出し 拡大窓 ズーム',ink:'拡大窓の中 拡大窓を編集',
        contour:'丸み かどまる 角を丸く くり抜き 穴 消す 削る 削り 描き足す 描き足し',freeFill:'自由塗り 塗りつぶし フリーハンド',
        polygon:'角を追加 多角形',arc:'円弧 曲線',vertices:'頂点 点を追加 形を変える 変形',
        leaders:'引出線 引き出し線 矢印 折れ 曲がり角 折れ曲がる 経由点 説明文 自動迂回 よける 障害物',repeat:'連続コピー 並べる 格子 円周 配列',
        measure:'ものさし 基準 寸法 測定 すんぽう そくてい 面積 角度 直径 長さ 距離 測る 計測',layout:'重なり 避ける 隠さない 保護範囲',
        lasso:'投げなわ 囲む 複数選択',inkCut:'ペン 消しゴム 部分消し',precision:'十字 指 スマホ タッチ ずらす',snap:'スナップ 吸着',
        align:'重ねる 基準 合わせ 補正',wipe:'左右 スライド 比べる 境界 拡大窓で比較',diff:'差分 自動囲み 変更 箇所 検出範囲 違い 除外 確認済み 次の変化',
        copy:'写真間 同じ位置 コピー 連動 項目別に連動 個別設定 色だけ 文字を同期',sets:'セット 定型 登録 テンプレート',style:'線幅 不透明度 透過 濃さ 線の太さ 曲線',
        notes:'番号 説明 凡例',favorites:'お気に入り よく使う 星 ツールバー',
        unify:'大きさ 同じ 揃える そろえる 幅 高さ 角度 統一 まとめて',
        combine:'合成 くり抜き 穴 引き算 図形 まとめる 重なる部分 結合 型抜き 共通部分',
        redraw:'ペン 部分修正 書き直す 描き直す 書き直し 線の一部 部分描き直し', crop:'拡大 ぼかし 境界 吸着 画像 貼り付け 切り抜き 背景 トリミング 透明 消すブラシ 復元ブラシ 輪郭の再編集 消しすぎ 戻す',
        region:'枠と連動 追従 内側 外側 範囲 限定ペン はみ出し 切り取り 塗る 図形内',
        cut:'はさみ 線を切る 手描き線 ペン線 分割 切断 切り分け',joinPen:'つなぐ 繋ぐ 連結 接続 端点 ペン線',
        cross:'自動追従 半円 ジャンプ 飛び越え 橋 交点 黒丸 接続点 配線 複数交点 一括 全交点',
        pivot:'回転軸 回す 角度固定 中心 矢先 固定 角 ピボット',focus:'集中 選択だけ 透かす 薄く 一時ロック',
        lengths:'周長 曲線長 長さ 経路 配管 亀裂 周囲 測定',syncInk:'拡大して描画 両方 2枚 同時 ズームでペン',
        sync:'同期ズーム 同時拡大 連動ズーム パン 移動 2枚',metrics:'面積 直径 長さ 変化量 変化率 寸法差 測定値 前後',
        checks:'確認記録 要対応 未確認 確認済み コメント 再開 進捗 続き',sheet:'点検報告書 OK NG 要観察 寸法差 変化率 コメント 拡大窓 対比表 一覧 比較シート 部位 部分 出力 PNG 保存', rectify:'四隅 4隅 4点 斜め 歪み 台形補正 追従',
        edgePen:'境界 輪郭に沿うペン 自動なぞり 輪郭抽出 縁をなぞる ふち 輪郭吸着 部品',
        review:'拡大窓 一括作成 確認済み 自動囲み 変化箇所 順番 確認 差分 次へ 未確認',batch:'3枚 説明 比較画像 一括出力 まとめる PNG 保存'
    };
    const normalize = text=>String(text).normalize('NFKC').toLowerCase()
        .replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).trim();
    P.filterPhotoTools = function(tools,query) {
        const parts=normalize(query).split(/[\s　・]+/).filter(Boolean);
        return Object.entries(tools).filter(([key])=>key!=='finder').map(([key,name])=>{
            const label=normalize(name),words=label+' '+normalize(synonyms[key]||'');
            if(!parts.every(q=>words.includes(q)))return null;
            const score=parts.reduce((n,q)=>n+(label===q?30:label.startsWith(q)?12:label.includes(q)?8:1),0);
            return {key,name,score};
        }).filter(Boolean).sort((a,b)=>b.score-a.score);
    };
    P.installPhotoFinder=function(overlay,context,signal,header,tabs) {
        const thisApp=this,editor=header.closest('dialog'), assist=overlay.querySelector('#photo-assist');
        const el=(parent,tag,text,cls)=>{
            const element=document.createElement(tag);
            if(tag==='button')element.type='button';
            if(cls)element.className=cls;
            if(text)element.textContent=text;
            parent.append(element);return element;
        };
        const finder=el(overlay,'dialog',null,'photo-tool-finder');
        finder.setAttribute('aria-label','描画の機能検索');
        const bar=el(finder,'div',null,'ptf-head');
        el(bar,'strong','機能を検索');
        const dismiss=el(bar,'button','×');dismiss.setAttribute('aria-label','検索を閉じる');
        dismiss.onclick=()=>finder.close();
        const field=el(finder,'input');
        Object.assign(field,{type:'search',maxLength:64,placeholder:'例　ふち、角丸、距離、切り抜き',autocomplete:'off'});
        field.setAttribute('aria-label','機能名や操作で検索');
        const feedback=el(finder,'small');feedback.setAttribute('role','status');
        const results=el(finder,'div',null,'ptf-list');
        const shortcuts={guide:'操作ガイド',direct:'縁・強制変換',review:'変化箇所を順に確認',rectify:'台形補正と追従',batch:'3枚を一括出力',edgePen:'輪郭ペン'};
        const open=()=>{
            if(finder.open||context._closing||context._saving||context.cancelDrawing||context._imageComparison)return;
            if(assist?.matches(':popover-open'))assist.hidePopover();
            field.value='';find();finder.showModal();field.focus({preventScroll:true});
        };
        function launch(key) {
            finder.close();
            if(key==='guide'){
                if(!editor.open)context.openAnnotation?.();
                const toggle=header.querySelector('.pp-guide');
                if(editor.open&&toggle?.getAttribute('aria-pressed')==='false')toggle.click();
                return;
            }
            if(editor.open&&tabs[key]){
                const tab=editor.querySelector('[data-anno-tab="'+key+'"]');
                tab.click();tab.focus();return;
            }
            if(editor.open)editor.close();
            if(key==='direct'||key==='palette'){
                thisApp.toggleShiftPhotoComparePickerPalette(true);
                if(key==='direct'&&!context.directColor)thisApp.togglePhotoDirectColor();
                return;
            }
            if(key==='rectify'||key==='batch'||key==='review'){
                if(key==='rectify')context._startPerspective=true;
                else {context._comparisonView='diff';context._comparisonShortcut=key;}
                context.openAnnotation('align');
                delete context._comparisonView;delete context._startPerspective;
                delete context._comparisonShortcut;
                return;
            }
            if(key==='edgePen'){context._startEdge=true;context.openAnnotation('redraw');delete context._startEdge;return;}
            if(key==='shape'||key==='favorites'){context.openAnnotation(key);return;}
            context.runPhotoTool?.(key);
        }
        const find=()=>{
            const items=this.filterPhotoTools({...tabs,...shortcuts,...context.availablePhotoTools},field.value);
            results.replaceChildren();results.scrollTop=0;
            for(const {key,name} of items){
                const b=el(results,'button',name);b.dataset.findTool=key;
                const match=typeof synonyms[key]==='string'&&normalize(field.value)&&!normalize(name).includes(normalize(field.value))?
                    synonyms[key].split(' ').find(s=>normalize(s).includes(normalize(field.value))):null;
                if(match)el(b,'small',match);
                b.onclick=()=>launch(key);
            }
            feedback.textContent=items.length ? items.length+'件　↑ ↓ で移動、Enter で開く' : '一致する機能がありません。短い言葉でも探せます。';
        };
        field.oninput=find;
        const links=[el(header,'button','検索','photo-find-trigger')];
        const assistHead=assist?.querySelector('header');
        if(assistHead)links.push(el(assistHead,'button','機能検索','photo-find-trigger'));
        for(const b of links){
            b.title='描画の機能を探す（/）';b.setAttribute('aria-haspopup','dialog');b.onclick=open;
            b.parentElement.querySelector('[data-close],.pa-close')?.before(b);
        }
        context.showPhotoFinder=open;
        for(const type of ['click','pointerdown','pointerup','wheel','input','paste'])finder.addEventListener(type,e=>e.stopPropagation());
        window.addEventListener('keydown',e=>{
            if(finder.open){
                e.stopImmediatePropagation();
                if(e.isComposing)return;
                const buttons=Array.from(results.children);
                if(e.key==='Escape'){e.preventDefault();finder.close();}
                else if(e.key==='Enter'&&e.target===field){e.preventDefault();buttons[0]?.click();}
                else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
                    e.preventDefault();const i=buttons.indexOf(e.target);
                    const j=e.key==='ArrowDown'?i+1:i<0?buttons.length-1:i-1;
                    (buttons[j]||field).focus();
                }
                return;
            }
            if(e.key!=='/'||e.repeat||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||e.isComposing||
               e.target.closest?.('input,select,textarea,[contenteditable="true"]')||
               document.querySelector('dialog[open]:not(.photo-annotations)')||!overlay.getClientRects().length)return;
            e.preventDefault();e.stopImmediatePropagation();open();
        },{signal,capture:true});
        signal.addEventListener('abort',()=>{finder.remove();links.forEach(b=>b.remove());delete context.showPhotoFinder;});
    };
})();
