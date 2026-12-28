(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const minmax = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const markSelector = '.shift-photo-compare-mark:not([data-animation-ghost="1"]):not([data-drawing-preview="1"])';
    const wrapOf = mark => mark.closest('.shift-photo-compare-image-wrap, .shift-photo-compare-global-layer');
    const photoName = w => w.matches('.shift-photo-compare-global-layer') ? '共通レイヤー' : '写真 ' + (Number(w.dataset.photoIndex) + 1);
    const local = w => w.matches('.shift-photo-compare-image-wrap');
    const stateOf = mark => ({ mark, wrap: wrapOf(mark) });
    const active = (app, c) => app._shiftPhotoCompareContext === c && !c._saving && !c._closing &&
        !c._disposed && !c._applyingImageSnapshot && !c._imageComparison && !app._shiftPhotoCompareAnimationState?.playing;
    const names = { circle: '丸', rect: '四角', triangle: '三角', arrow: '矢印', dimension: '寸法', xmark: 'バツ',
        freehand: 'ペン', polyline: '折れ線', text: '文字', boxedText: '枠付き文字', callout: '吹き出し', number: '番号' };
    const tabs = { align: '位置合わせ', ink: '窓に描画', vertices: '頂点編集', layout: '配置調整', shape: '図形追加', contour: '輪郭・角丸', leaders: '引き出し矢印', repeat: '連続複製', measure: '寸法測定', copy: '写真間コピー', sets: '描画セット', style: '線・透明度', notes: '番号一覧', favorites: 'お気に入り',
        unify:'サイズ統一', combine:'合体・型抜き', redraw:'線の修正', crop:'自由切抜き', sync:'同期拡大', metrics:'寸法比較', sheet:'部位比較',
        region:'範囲ペン', cut:'ハサミ', cross:'交差線', pivot:'支点回転', focus:'集中編集', lengths:'曲線・外周', checks:'点検記録',
        section:'区間の色・太さ', edge:'自動縁取り', parallel:'平行コピー', mirror:'対称描画', sector:'扇形・ドーナツ', chain:'連続寸法',
        layers:'レイヤー管理', similar:'同じ図形を選択', groupEdit:'個別編集', objectHistory:'図形の履歴', recovery:'下書き復旧', triplet:'3点円', attachDim:'寸法の追従', lensMarks:'窓に図形を反映', linked:'図形の連動',
        convert:'図形を変換', peel:'めくって編集', protect:'部分ロック', repeatEdit:'操作を繰り返す', pull:'線をつまんで修正', pathCopies:'線に沿って複製', gaps:'間隔ガイド', connector:'接続線', rise:'寸法線の引き出し', replaceText:'文字を一括置換', relations:'連動先を見る', moveOptions:'選択・スクロール', lineType:'線の種類を変換', realDraw:'実寸で作図', renumber:'番号の挿入・振り直し', lensEdit:'窓から編集', margin:'写真の外に説明欄', scaleBar:'縮尺バー', realSize:'図形の実寸変更', replaceImage:'貼り付け画像の差し替え', preflight:'保存前チェック' };
    function node(parent, tag, text, cls) {
        const el = document.createElement(tag);
        if (cls) el.className = cls;
        if (text != null) el.textContent = text;
        parent.append(el);
        return el;
    }
    function button(parent, label, action, key, cls = '') {
        const b = node(parent, 'button', label, cls);
        b.type = 'button';
        if (key) b.dataset.annoAction = key;
        b.onclick = action;
        return b;
    }
    function select(parent, label, list, index = 0) {
        const field = node(parent, 'label', label, 'pa-field'), el = node(field, 'select');
        el.setAttribute('aria-label', label);
        list.forEach((text, i) => el.add(new Option(text, String(i))));
        el.selectedIndex = index;
        return el;
    }
    function check(parent, text, checked) {
        const field = node(parent, 'label', null, 'pa-check');
        const input = node(field, 'input');
        input.type = 'checkbox';
        input.checked = checked;
        node(field, 'span', text);
        return input;
    }
    const row = parent => node(parent, 'div', null, 'pa-row');
    const hint = (parent, text) => node(parent, 'p', text, 'pa-hint');
    const setCurve = (mark, n) => {
        const v = Math.round(minmax(n, -1.5, 1.5) * 1000) / 1000;
        if (Math.abs(v) < .004) delete mark.dataset.curve;
        else mark.dataset.curve = String(v);
    };
    function bendControls(app, overlay, context, signal) {
        const change = (mark, n) => {
            const before = app.getShiftPhotoCompareSnapshot(), prev = mark.dataset.curve;
            setCurve(mark, n);
            if (prev !== mark.dataset.curve) app.commitPhotoSelectionEdit({ states: [stateOf(mark)] }, before);
        };
        window.addEventListener('pointerdown', e => {
            const grip = e.target.closest?.('.photo-bend');
            if (!grip || e.button || !overlay.contains(grip) || !active(app, context)) return;
            e.stopImmediatePropagation();
            e.preventDefault();
            const mark = grip.closest('.shift-photo-compare-mark'), wrap = wrapOf(mark);
            if (app.isShiftPhotoCompareMarkLocked(mark) || context.cancelDrawing) return;
            const { start, end } = app.getShiftPhotoCompareArrowEndpointPixels(mark, wrap);
            const x = end.x - start.x, y = end.y - start.y;
            const before = app.getShiftPhotoCompareSnapshot(), prev = mark.dataset.curve;
            const move = event => {
                const dx = event.clientX - e.clientX, dy = event.clientY - e.clientY;
                if (Math.hypot(dx, dy) < 2) return;
                setCurve(mark, (Number(prev) || 0) + (dy * x - dx * y) / (x * x + y * y || 1));
                app.renderPhotoAnnotationMarks(mark.parentElement);
                app.updateShiftPhotoCompareSelectionBounds();
            };
            app.trackShiftPhotoCompareDrawing(e, wrap, {
                move, cancel: () => setCurve(mark, Number(prev) || 0),
                finish(event) {
                    move(event);
                    if (prev !== mark.dataset.curve) app.commitPhotoSelectionEdit({ states: [stateOf(mark)] }, before);
                    else {
                        const now = performance.now(), last = Number(grip.dataset.lastTap);
                        if (now - last < 400) { change(mark, 0); delete grip.dataset.lastTap; }
                        else grip.dataset.lastTap = now;
                    }
                }
            });
        }, { signal, capture: true });
        window.addEventListener('keydown', e => {
            const grip = e.target.closest?.('.photo-bend');
            if (!grip || !overlay.contains(grip) || !active(app, context)) return;
            const mark = grip.closest('.shift-photo-compare-mark');
            if (!['ArrowUp','ArrowDown','Home','Enter',' '].includes(e.key) || app.isShiftPhotoCompareMarkLocked(mark)) return;
            e.preventDefault();
            e.stopImmediatePropagation();
            if (e.key === 'Enter' || e.key === ' ') context.openAnnotation('style');
            else change(mark, e.key === 'Home' ? 0 : (Number(mark.dataset.curve) || 0) + (e.key === 'ArrowUp' ? -.05 : .05));
        }, { signal, capture: true });
    }

    P.initializePhotoAnnotationEditor = function (overlay, context, signal) {
        const app = this;
        const host = overlay.querySelector('.image-edit-common-tools') || overlay.querySelector('.photo-draw-extras');
        const trigger = button(host, '', () => context.openAnnotation(), 'open', 'photo-annotation-trigger');
        trigger.innerHTML = '<i class="fa-solid fa-layer-group" aria-hidden="true"></i><span>比較・注釈</span><small>注釈</small>';
        trigger.title = '位置合わせ・左右比較・変化を強調・拡大窓に描画・頂点編集・自動囲み・配置調整・多角形・自由塗り・描き足しと削り・角丸・引き出し矢印・円弧矢印・格子状の連続複製・寸法測定・写真間コピー・描画セット・透明度・番号一覧';
        trigger.setAttribute('aria-label','比較・注釈');
        trigger.setAttribute('aria-haspopup','dialog');
        const appearancePanel = overlay.querySelector('#photo-appearance');
        if (appearancePanel) {
            const shortcut = button(appearancePanel, '透明度', () => {
                const apply = appearancePanel.querySelector('[data-edit="apply"]');
                if (!apply.disabled) apply.click();
                else appearancePanel.hidePopover();
                context.openAnnotation('style');
            }, 'appearance', 'pa-appearance-link');
            shortcut.title = '線と塗りの透明度・矢印の曲がり';
            appearancePanel.querySelector('header [data-edit="cancel"]').before(shortcut);
            const changes = new MutationObserver(() => {
                const dirty = !appearancePanel.querySelector('[data-edit="apply"]').disabled;
                shortcut.textContent = dirty ? '適用→透明度' : '透明度';
            });
            changes.observe(appearancePanel.querySelector('[data-edit="apply"]'), { attributes: true, attributeFilter: ['disabled'] });
            signal.addEventListener('abort', () => { changes.disconnect(); shortcut.remove(); });
        }
        const dialog = node(overlay, 'dialog', null, 'photo-annotations');
        dialog.setAttribute('aria-label', '比較・注釈');
        const header = node(dialog, 'header');
        const heading = node(header, 'strong', '比較・注釈');
        const contextText = node(header, 'span');
        const close = () => { if (dialog.open) dialog.close(); };
        const exit = button(header, '×', close, 'close', 'pa-close');
        exit.setAttribute('aria-label', '閉じる');
        const nav = node(dialog, 'nav', null, 'pa-tabs');
        const roomy = button(header,'広く',()=>setRoomy(!nav.hidden),'roomy','pa-roomy-toggle');
        exit.before(roomy);
        function setRoomy(on) {
            nav.hidden = on;
            dialog.classList.toggle('pa-roomy', on);
            heading.textContent = on ? tabs[current] : '比較・注釈';
            roomy.textContent = on ? '一覧' : '広く';
            roomy.title = on ? '機能の一覧を表示' : '機能の一覧を隠して作業場所を広げる';
            roomy.setAttribute('aria-expanded', String(!on));
            if (!on && dialog.open && buttons[current]) buttons[current].scrollIntoView({block:'nearest'});
        }
        const body = node(dialog, 'section', null, 'pa-body');
        const footer = node(dialog, 'footer'), status = node(footer, 'span');
        status.setAttribute('role','status');
        const actions = node(footer, 'div', null, 'pa-actions');
        const say = text => { status.textContent = text; };
        const buttons = {};
        let selected, wraps, global, current, cleanup, handleKey;
        // Chromium can suppress the synthetic click on a quick tap after
        // dragging on a touch-action:none canvas. Accept one stationary tap
        // on the same enabled control, never a scroll or a second finger.
        let press=null;
        dialog.addEventListener('touchstart',e=>{
            const el=e.target.closest('button[data-anno-action],button[data-anno-tab]');
            press=el&&!el.disabled&&current!=='measure'&&e.touches.length===1?
                {el,pt:e.touches[0],time:e.timeStamp}:null;
        },{passive:true});
        const sameTap=(pt,first)=>pt?.identifier===first.identifier&&Math.hypot(pt.clientX-first.clientX,pt.clientY-first.clientY)<=10;
        dialog.addEventListener('touchmove',e=>{
            if(press&&(e.touches.length!==1||!sameTap(e.touches[0],press.pt)))press=null;
        },{passive:true});
        dialog.addEventListener('touchcancel',()=>{press=null;},{passive:true});
        dialog.addEventListener('touchend',e=>{
            const tap=press;press=null;
            if(!tap||!dialog.open||tap.el.disabled||!e.cancelable||e.touches.length||e.changedTouches.length!==1||e.timeStamp-tap.time>650)return;
            const p=e.changedTouches[0];
            if(!sameTap(p,tap.pt)||!tap.el.contains(document.elementFromPoint(p.clientX,p.clientY)))return;
            e.preventDefault();tap.el.focus({preventScroll:true});tap.el.click();
        },{passive:false});
        const done = (before, states, message, select = []) => {
            if (!states?.length || !active(app, context)) return say('変更できる対象がありません。');
            close();
            if (select.length) {
                app.setShiftPhotoCompareMarkModeDirect('move');
                app.selectShiftPhotoCompareMark(null);
                for (const m of select) app.selectShiftPhotoCompareMark(m, true);
            }
            app.commitPhotoSelectionEdit({ states }, before);
            app.updateShiftPhotoCompareSelectionBounds();
            app.showShiftPhotoCompareActionMessage(message);
        };
        const commit = (fn, text, selectNew = false) => {
            if (!active(app, context)) return close();
            const before = app.getShiftPhotoCompareSnapshot();
            const states = fn();
            done(before, states, text, selectNew ? states?.map(s => s.mark).filter(Boolean) : []);
        };
        const render = key => {
            cleanup?.();
            cleanup = handleKey = null;
            current = key;
            setRoomy(false);
            for (const [name, b] of Object.entries(buttons)) b.setAttribute('aria-pressed', String(name === key));
            body.replaceChildren();
            body.scrollTop = 0;
            actions.replaceChildren();
            say('');
            dialog.dataset.panel = key;
            const primary = (label, click, name = 'apply') => button(actions, label, click, name, 'pa-primary');
            const ui = { app, overlay, context, dialog, selected, wraps, global, body, actions, say, primary, close, commit, render,
                node, row, button, select, check, hint, photoName, wrapOf, stateOf, markSelector, minmax, names, setRoomy,
                keyboard(fn) { handleKey = fn; } };
            cleanup = ({ align: app.photoPrecisionEditor, ink: app.photoInkEditor, vertices: app.photoVertexEditor,
                layout: app.photoLayoutEditor, shape: app.photoShapeStudio, contour: app.photoContourEditor, leaders: app.photoLeaderEditor, repeat: app.photoRepeatEditor,
                measure: app.photoMeasureEditor, copy: copyTools, sets: setTools, style: appearance, notes: numbers, favorites: app.photoFavoriteEditor,
                unify:app.photoUnifyEditor, combine:app.photoBooleanEditor, redraw:app.photoRedrawEditor, crop:app.photoClipEditor,
                sync:app.photoSyncEditor, metrics:app.photoMetricEditor, sheet:app.photoSheetEditor,
                region:app.photoRegionPenEditor,cut:app.photoCutEditor,cross:app.photoCrossEditor,pivot:app.photoPivotEditor,focus:app.photoFocusEditor,lengths:app.photoLengthEditor,checks:app.photoCheckEditor,
                section:app.photoSectionEditor,edge:app.photoOutlineEditor,parallel:app.photoParallelEditor,
                mirror:app.photoMirrorEditor,sector:app.photoSectorEditor,chain:app.photoChainEditor,
                layers:app.photoLayersEditor,similar:app.photoSimilarEditor,groupEdit:app.photoGroupEditor,
                objectHistory:app.photoHistoryEditor,recovery:app.photoDraftEditor,triplet:app.photoThreePointEditor,
                attachDim:app.photoDimensionLinkEditor,lensMarks:app.photoLensMarksEditor,linked:app.photoDependencyEditor,
                convert:app.photoConvertEditor,
                peel:app.photoPeelEditor,
                protect:app.photoProtectEditor,
                repeatEdit:app.photoRepeatEditEditor,
                pull:app.photoPullEditor,
                pathCopies:app.photoPathPatternEditor,
                gaps:app.photoGapEditor,
                connector:app.photoConnectorEditor,
                rise:app.photoDimensionRiseEditor,
                replaceText:app.photoReplaceEditor,
                relations:app.photoRelationsEditor,
                moveOptions:app.photoMoveOptionsEditor,
                lineType:app.photoLineTypeEditor,
                realDraw:app.photoRealDrawEditor,
                renumber:app.photoRenumberEditor,
                lensEdit:app.photoLensEditEditor,
                margin:app.photoMarginEditor,
                scaleBar:app.photoScaleBarEditor,
                realSize:app.photoRealSizeEditor,
                replaceImage:app.photoReplaceImageEditor,
                preflight:app.photoOutputCheckEditor })[key](ui);
            context.guidePhotoTool?.(ui,key);
        };
        for (const [key, label] of Object.entries(tabs)) {
            buttons[key] = button(nav, label, () => { if (current !== key) render(key); });
            buttons[key].dataset.annoTab = key;
        }
        const checkLayout = app.watchPhotoLayout(overlay, signal, trigger, buttons.layout, markSelector);
        context.openAnnotation = key => {
            const automatic=!key;
            if (dialog.open || !active(app, context) || context.cancelDrawing) return;
            const grid = overlay.querySelector('.shift-photo-compare-grid');
            wraps = Array.from(grid.querySelectorAll('.shift-photo-compare-image-wrap'));
            global = grid.querySelector('.shift-photo-compare-global-layer');
            selected = app.getShiftPhotoCompareSelectedMarks().filter(m => grid.contains(m) && m.matches(markSelector));
            context.updatePhotoChoices?.(selected);
            context.refreshPhotoChoices?.();
            const first = selected[0]?.dataset;
            contextText.textContent = selected.length ? photoName(wrapOf(selected[0])) + ' ・ ' + selected.length + '件選択中' : wraps.length + '枚';
            if (!key && first?.sector) key='sector';
            if (!key && first?.measureKind==='chain') key='chain';
            if (!key && first?.mode === 'image') key='crop';
            if (!key && app.isPhotoCurve?.(first?.measureKind)) key='lengths';
            if (!key && first?.mode === 'freehand') key='redraw';
            if (!key) key = first?.lensZoom ? 'ink' : first?.arcSweep ? 'shape' : first?.leaderId || first?.leaderFor ? 'leaders' : first?.mode === 'dimension' || first?.measureKind ? 'measure' : first?.extraContours || first?.cornerRound ? 'contour' : first?.polygon ? 'vertices' : first?.mode === 'number' || first?.numberLegend ? 'notes' :
                first && !['text','boxedText','callout'].includes(first.mode) ? 'style' :
                wraps.length > 1 ? (first ? 'copy' : 'align') : 'sets';
            checkLayout();
            dialog.showModal();
            render(key);
            (nav.hidden ? roomy : buttons[key]).focus({ preventScroll: true });
            if (automatic && selected.length && !nav.hidden) nav.scrollTop=0;
            else if (!nav.hidden) buttons[key].scrollIntoView({block:'nearest',inline:'nearest'});
        };
        dialog.addEventListener('close', () => { if (dialog.open) return; cleanup?.(); cleanup = handleKey = null; body.replaceChildren(); actions.replaceChildren(); });
        dialog.addEventListener('click', e => { e.stopPropagation(); if (e.target === dialog && e.clientY < dialog.getBoundingClientRect().top) close(); });
        for (const type of ['pointerdown','pointerup','wheel','input','change','paste']) dialog.addEventListener(type, e => e.stopPropagation());
        // Keep the photograph's global shortcuts out of the modal editor.
        window.addEventListener('keydown', e => {
            if (!dialog.open || e.isComposing || overlay.querySelector('.photo-tool-finder[open]')) return;
            if (handleKey?.(e)) e.preventDefault();
            else if (e.key === 'Escape') { e.preventDefault(); close(); }
            else if (e.key === 'Enter' && current === 'sets' && e.target.tagName === 'INPUT' && e.target.type === 'text') {
                e.preventDefault();
                body.querySelector('[data-anno-action="save-set"]')?.click();
            }
            else if ((e.ctrlKey || e.metaKey) && current === 'ink' && /^(z|y)$/i.test(e.key)) {
                e.preventDefault();
                body.querySelector('[data-anno-action="' + (e.shiftKey || e.key.toLowerCase() === 'y' ? 'redo' : 'undo') + '"]')?.click();
            }
            e.stopImmediatePropagation();
        }, { signal, capture: true });
        signal.addEventListener('abort', () => { cleanup?.(); cleanup = null; close(); dialog.remove(); trigger.remove(); delete context.openAnnotation; });
        bendControls(app, overlay, context, signal);
        app.initializePhotoAssist164(overlay, context, signal);
        app.installPhotoFocus(overlay,context,signal);
        app.installPhotoFinder(overlay,context,signal,header,tabs);
        app.installPhotoGuidance(overlay,context,signal,header,tabs,trigger,nav);
    };

    function hintOnly(parent, text) { hint(parent, text); }

    function copyTools(ui) {
        const { app, wraps, body, selected, actions, primary, commit, say } = ui;
        if (wraps.length < 2) return hintOnly(body, '写真を2枚以上開くと、選択した図形を別の写真の同じ位置にコピーできます。');
        if (!selected.length || !local(wrapOf(selected[0])) || !app.photoDrawingBundle(selected)) {
            return hintOnly(body, '1枚の写真でコピーしたい図形や文字を選択してから開いてください。「複数選択」や Shift＋クリックでまとめて選べます。');
        }
        const source = wrapOf(selected[0]), targets = wraps.filter(w => w !== source);
        const bar = row(body);
        const dest = select(bar, 'コピー先', [...targets.map(photoName), ...(targets.length > 1 ? ['ほかの全写真'] : [])]);
        const link = check(bar, '移動・サイズ・回転を連動', false);
        link.disabled = selected.some(m => app.isShiftPhotoCompareMarkLocked(m) || !app.canLinkPhotoShape(m.dataset));
        hint(body, link.disabled ? 'ロック中の図形はコピーのみ可能です。拡大窓の連動は「図形と写真の効果」から設定できます。' :
            '上の連動をオンにすると、色だけ・位置だけなど、連動する項目を選べます。後からこの画面で変更できます。');
        const parts=app.photoCopyOptions?.(ui,bar,link);
        const list = node(body, 'div', null, 'pa-selection');
        selected.forEach(m => {
            const d = m.dataset;
            const badge = node(list, 'span', names[d.mode] + (d.text ? '　' + d.text.slice(0, 30) : '') + (d.copyGroup ? '　連動中' : ''));
            badge.style.setProperty('--sample', d.color || '#0f766e');
        });
        if (selected.some(m => m.dataset.copyGroup)) {
            button(actions, '連動を解除', () => commit(() => app.unlinkPhotoAnnotations(selected), '連動を解除しました。図形は各写真に残ります。'), 'unlink');
        }
        const apply = primary('同じ位置にコピー', () => {
            const to = targets[+dest.value] ? [targets[+dest.value]] : targets;
            if (!to.length) return say('コピー先を選んでください。');
            commit(() => app.copyPhotoAnnotations(selected, to, link.checked,parts?.()), link.checked ? '図形をコピーして連動しました' : 'ほかの写真にコピーしました');
        });
        link.onchange = () => { apply.textContent = link.checked ? 'コピーして連動' : '同じ位置にコピー'; };
        link.onchange();
    }

    const savedKey = 'photo-drawing-sets-v1';
    const readSets = () => {
        try {
            const data = JSON.parse(localStorage.getItem(savedKey) || '[]');
            return Array.isArray(data) ? data.filter(s => typeof s?.name === 'string' && Array.isArray(s.bundle?.marks) &&
                s.bundle.marks.length && s.bundle.marks.length <= 100 && Number.isFinite(s.bundle.unit) && s.bundle.unit > 0).slice(0, 40) : [];
        } catch { return []; }
    };
    function setTools({ app, body, wraps, selected, commit, say }) {
        const bundle = app.photoDrawingBundle(selected);
        const form = row(body), label = node(form, 'label', 'セット名', 'pa-field');
        const title = node(label, 'input');
        title.placeholder = '例　要確認の丸と矢印';
        title.maxLength = 36;
        const save = button(form, '選択を登録', saveSet, 'save-set', 'pa-primary');
        save.disabled = title.disabled = !bundle;
        hint(body, bundle ? '選択中の' + selected.length + '件をこのブラウザーに保存します。元の写真は保存しません。' :
            'よく使う図形・矢印・文字をまとめて選ぶと、名前を付けてこのブラウザーに登録できます。');
        const bar = row(body);
        const destination = select(bar, '配置先', wraps.map(photoName), Math.max(0, wraps.indexOf(selected[0] && wrapOf(selected[0]))));
        const center = check(bar, '中央に配置', false);
        const list = node(body, 'div', null, 'pa-library');
        function write(sets) {
            try { localStorage.setItem(savedKey, JSON.stringify(sets)); return true; }
            catch { say('保存容量が不足しています。不要なセットを整理してください。'); return false; }
        }
        function saveSet() {
            const name = title.value.trim();
            if (!name) { say('セット名を入れてください。'); title.focus(); return; }
            const sets = readSets();
            if (sets.length >= 40) return say('40件まで登録できます。不要なセットを整理してください。');
            if (sets.some(s => s.name === name)) return say('同じ名前があります。別の名前を入れてください。');
            if (bundle.marks.length > 100 || JSON.stringify(bundle).length > 600000) return say('セットが大きすぎます。選択を分けて登録してください。');
            if (!write([{ name, bundle }, ...sets])) return;
            title.value = '';
            say('「' + name + '」を登録しました。');
            refresh();
        }
        function refresh() {
            list.replaceChildren();
            const sets = readSets();
            if (!sets.length) hint(list, '登録したセットがここに並びます。');
            for (const set of sets) {
                const item = node(list, 'div', null, 'pa-item');
                const name = node(item, 'div');
                node(name, 'strong', set.name);
                node(name, 'small', set.bundle.marks.length + '件　' + set.bundle.marks.slice(0, 6).map(m => names[m?.mode] || '図形').join('・'));
                button(item, '配置', () => {
                    const target = wraps[+destination.value];
                    const contents = structuredClone(set.bundle);
                    if (center.checked) {
                        const points = contents.marks.flatMap(m => app.isShiftPhotoComparePointPathMode(m.mode) ? m.points : [m]);
                        const centerOf = k => {
                            const arr = points.map(p => p[k]);
                            return (Math.min(...arr) + Math.max(...arr)) / 2;
                        };
                        const dx = .5 - centerOf('x'), dy = .5 - centerOf('y');
                        points.forEach(p => { p.x += dx; p.y += dy; });
                    }
                    commit(() => app.insertPhotoDrawingBundle(target, contents, true).map(stateOf), '「' + set.name + '」を配置しました', true);
                }, 'insert-set', 'pa-primary');
                const del = button(item, '削除', () => {
                    if (del.dataset.confirm !== '1') { del.textContent = '削除する'; del.dataset.confirm = '1'; return; }
                    if (write(readSets().filter(s => s.name !== set.name))) { say('「' + set.name + '」を削除しました。'); refresh(); }
                }, 'delete-set');
                del.onblur = () => { del.textContent = '削除'; delete del.dataset.confirm; };
            }
        }
        refresh();
    }

    function appearance({ app, body, selected, primary, actions, say, commit }) {
        const marks = selected.filter(m => ['circle','triangle','rect','arrow','xmark','dimension','freehand','polyline'].includes(m.dataset.mode) &&
            !app.isShiftPhotoCompareMarkLocked(m));
        if (!marks.length) return hintOnly(body, '写真の上で図形や矢印、ペンの線を選んでから開いてください。線と塗りの透明度を別々に変更できます。');
        const filled = marks.filter(m => ['circle','triangle','rect'].includes(m.dataset.mode) && m.dataset.fillWithBorder === '1');
        const arrows = marks.filter(m => m.dataset.mode === 'arrow');
        const preview = filled[0] || arrows[0] || marks[0];
        const panel = node(body, 'div', null, 'pa-look');
        const controls = node(panel, 'div');
        const canvas = node(panel, 'canvas');
        canvas.width = 640; canvas.height = 420;
        canvas.setAttribute('aria-label', '透明度のプレビュー');
        const edits = {}, sliders = {};
        let request = 0;
        function slider(key, label, targets, min, max) {
            const line = node(controls, 'label', null, 'pa-slider');
            node(line, 'span', label);
            const value = node(line, 'output');
            const input = node(line, 'input');
            input.type = 'range'; input.min = min; input.max = max; input.step = 1;
            input.dataset.annoRange = key;
            const get = d => key === 'curve' ? Math.round((Number(d.curve) || 0) * 100) : 100 - Number(d[key] ?? 100);
            input.value = get(targets[0].dataset);
            value.textContent = targets.every(m => get(m.dataset) === +input.value) ? input.value + '%' : '混在';
            input.oninput = () => {
                edits[key] = key === 'curve' ? +input.value / 100 : 100 - Number(input.value);
                value.textContent = input.value + '%';
                draw();
            };
            sliders[key] = input;
        }
        slider('lineAlpha', '線の透明度', marks, 0, 100);
        if (filled.length) slider('fillAlpha', '塗りの透明度', filled, 0, 100);
        if (arrows.length) {
            slider('curve', '矢印の曲がり', arrows, -150, 150);
            button(controls, '直線に戻す', () => { sliders.curve.value = '0'; sliders.curve.oninput(); }, 'straight');
        }
        hint(body, '透明度 0% ではくっきり、100% で透明になります。' + (arrows.length ? '写真上では水色のつまみをドラッグして曲げられます。' :
            filled.length ? '塗りだけを薄くすると、中の写真が見やすくなります。' : '塗りの透明度は、塗りつぶした図形を選ぶと表示されます。'));
        function edit(m, original) {
            for (const [key, v] of Object.entries(edits)) {
                if (key === 'curve') { if (arrows.includes(original)) setCurve(m, v); continue; }
                if (key === 'fillAlpha' && !filled.includes(original)) continue;
                if (v === 100) delete m.dataset[key];
                else m.dataset[key] = String(v);
            }
        }
        async function draw() {
            const id = ++request;
            const clone = preview.cloneNode(true);
            edit(clone, preview);
            const d = clone.dataset;
            clone.style.left = clone.style.top = '50%';
            d.angle = '0';
            const path = app.isShiftPhotoComparePointPathMode(d.mode);
            if (path) d.points = '[{"x":14,"y":63},{"x":32,"y":36},{"x":63,"y":63},{"x":86,"y":38}]';
            const length = Math.max(.7, .86 * Number(d.stretch));
            d.size = String(Math.min(228, 490 / Math.max(1, +d.stretch), 290 / Math.max(1, +d.stretchY),
                155 / (length * Math.abs(Number(d.curve) || 0) || .01)));
            const temp = document.createElement('canvas');
            temp.width = canvas.width; temp.height = canvas.height;
            await app.drawShiftPhotoCompareMark(temp.getContext('2d'), clone, { x: 0, y: 0, width: temp.width, height: temp.height });
            if (id !== request) return;
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(temp, 0, 0);
        }
        draw();
        button(actions, '透明度を0%に戻す', () => {
            for (const [key, input] of Object.entries(sliders)) if (key !== 'curve') { input.value = '0'; input.oninput(); }
        }, 'opaque');
        primary('選択に適用', () => {
            if (!Object.keys(edits).length) return say('スライダーを動かして調整してください。');
            commit(() => {
                marks.forEach(m => edit(m, m));
                return marks.map(stateOf);
            }, '線と塗りを変更しました');
        });
    }

    function numbers({ app, body, selected, wraps, global, primary, actions, commit, say, context, render }) {
        const layers = [...wraps, global].filter(w => w && app.photoNumberRows(w).length);
        if (!layers.length) {
            hintOnly(body,'番号を置くと番号順の説明欄が並びます。');
            button(row(body),'番号を追加',()=>render('renumber'),'notes-add');return;
        }
        const bar = row(body), scope = select(bar, '一覧の対象', layers.map(photoName),
            Math.max(0, layers.indexOf(selected[0] && wrapOf(selected[0]))));
        const embed = check(bar, '一覧を写真にも配置', true);
        hint(body, '番号順に並びます。番号を押すと写真上の場所を確認できます。配置した一覧は動かせます。');
        const list = node(body, 'div', null, 'pa-notes');
        const drafts = new Map();
        button(bar,'挿入・振り直し',()=>{
            if(drafts.size)return say('編集中の説明を保存してから開いてください。');
            context.numberLayer=wrap;render('renumber');
        },'notes-renumber');
        const margin=button(bar,'写真の外に自動配置',()=>{
            if([...drafts.keys()].some(m=>wrapOf(m)!==wrap))
                return say('複数の写真の説明を変更中です。「説明を保存」で先に保存してください。');
            if(drafts.size&&legend&&app.isShiftPhotoCompareMarkLocked(legend))
                return say('写真上の一覧のロックを解除してください。');
            context.marginNotes=wrap;
            context.marginNotesDrafts=new Map(drafts);
            try{render('margin');}finally{delete context.marginNotesDrafts;delete context.marginNotes;}
        },'notes-margin');
        let wrap, rows, legend;
        function show() {
            wrap = layers[+scope.value];
            legend = wrap.querySelector(markSelector + '[data-number-legend="1"]');
            margin.hidden=wrap===global;
            const side=app.photoGuideState(wrap)?.margin?.legend;
            margin.textContent=side?'外側の一覧を設定':'写真の外に自動配置';
            embed.checked = !!legend||!side;
            embed.disabled = !!legend;
            embed.nextElementSibling.textContent = legend ? '配置済みの一覧も更新' : '一覧を写真にも配置';
            list.replaceChildren();
            rows = app.photoNumberRows(wrap);
            for (const entry of rows) {
                const { mark, label, note, pair } = entry;
                const line = node(list, 'div', null, 'pa-note');
                const pin = button(line, label, () => locate(mark, line), 'locate');
                pin.title = '番号 ' + label + ' の位置を確認';
                pin.style.setProperty('--sample', mark.dataset.color || '#dc2626');
                const input = node(line, 'input');
                input.type = 'text'; input.maxLength = 160;
                input.value = drafts.get(mark) ?? note;
                input.setAttribute('aria-label','番号 ' + label + ' の説明');
                input.placeholder = '説明を入力';
                input.disabled = app.isShiftPhotoCompareMarkLocked(mark);
                input.oninput = () => drafts.set(mark, input.value);
                if (pair) input.title = '組になった文字を初期値に使用します';
                entry.input = input;
            }
            say(rows.length + '件');
        }
        async function locate(mark, line) {
            const old = list.querySelector('.pa-map');
            const same = old?.previousElementSibling === line;
            old?.remove();
            if (same) return;
            const map = document.createElement('div');
            map.className = 'pa-map';
            const origin = wrap;
            const b = app.getShiftPhotoCompareMarkLayerRect(origin);
            const frame = local(origin) ? app.getShiftPhotoCompareDisplayImageRect(origin) : b;
            map.style.aspectRatio = frame.width + ' / ' + frame.height;
            const point = node(map, 'span', mark.dataset.text);
            const x = (b.left - frame.left + parseFloat(mark.style.left) * b.width / 100) / frame.width;
            const y = (b.top - frame.top + parseFloat(mark.style.top) * b.height / 100) / frame.height;
            point.style.left = minmax(x * 100, 0, 100) + '%';
            point.style.top = minmax(y * 100, 0, 100) + '%';
            point.style.backgroundColor = mark.dataset.color;
            line.after(map);
            if (local(origin)) {
                try {
                    const canvas = await app.renderShiftPhotoCompareWrapToCanvas(origin, 560);
                    if (map.isConnected && canvas) map.prepend(canvas);
                } catch { /* The position marker also works without a thumbnail. */ }
            }
        }
        scope.onchange = show;
        show();
        const text = () => app.photoNumberListText(rows.map(r => ({ label: r.label, note: r.input.value })));
        button(actions, '一覧をコピー', async () => {
            try { await navigator.clipboard.writeText(text()); say('一覧をコピーしました。'); }
            catch {
                const area = node(list, 'textarea');
                area.value = text(); area.readOnly = true; area.select();
                say('選択中の一覧を Ctrl＋C でコピーしてください。');
            }
        }, 'copy-notes');
        primary('説明を保存', () => {
            if (legend && app.isShiftPhotoCompareMarkLocked(legend)) return say('写真上の一覧のロックを解除してください。');
            if (embed.checked && text().length > 16000) return say('一覧が長いため、説明を短くしてください。');
            commit(() => {
                const touched = new Set([wrap]);
                for (const [mark, note] of drafts) {
                    if (app.isShiftPhotoCompareMarkLocked(mark)) continue;
                    const value = note.trim();
                    if (value) mark.dataset.numberNote = value;
                    else delete mark.dataset.numberNote;
                    touched.add(wrapOf(mark));
                }
                const placed = app.refreshPhotoNumberLegend(wrap, embed.checked);
                return [...touched].map(w => ({ wrap: w, mark: w === wrap ? placed : undefined }));
            }, embed.checked ? '番号と説明の一覧を更新しました' : '番号の説明を保存しました', embed.checked);
        });
    }
})();
