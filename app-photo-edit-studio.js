// Editing sessions, independent mark identity and single-object undo.
(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const marks = '.shift-photo-compare-mark:not([data-animation-ghost="1"]):not([data-drawing-preview])';
    const wraps = '.shift-photo-compare-image-wrap,.shift-photo-compare-global-layer';
    const scope = m => m?.closest(wraps);
    const usable = m => m?.isConnected && m.matches(marks) && !m.matches('.photo-focus-muted,[data-layer-hidden="1"]');
    const fields = ['MarkSize','MarkAngle','MarkStretch','MarkStretchY','MarkStroke','MarkDashed','MarkColor','CalloutFill',
        'CalloutTextColor','MarkFont','TextOutline','InnerOutline','OuterOutlineWidth','InnerOutlineWidth','OuterOutlineColor',
        'InnerOutlineColor','OuterOutlineBlur','TextEffect','ActivePlacementToolKey','OneShot','GlobalTarget','SampleText',
        'ImageStampSrc','ImageStampWidth','ImageStampHeight'].map(k => '_shiftPhotoCompare' + k);
    const id = x => typeof x === 'string' && /^[a-zA-Z0-9_-]{5,48}$/.test(x);
    const name = s => typeof s === 'string' ? Array.from(s.replace(/[\x00-\x1f\x7f]/g, ' ').trim()).slice(0,48).join('') : '';
    P.newPhotoEditId = function () {
        return 'obj-' + (globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + '-' + Math.random().toString(36).slice(2));
    };
    P.photoStudioFields = function (d) {
        const out = {};
        if (id(d.editId)) out.editId = d.editId;
        const fixed=this.photoFixedParts?.(d);
        if(fixed)out.fixedParts=fixed;
        if(d.copyGroup&&d.copyParts&&this.photoCopyParts)out.copyParts=this.photoCopyParts(d);
        Object.assign(out,this.photoConnectionFields?.(d));
        const marginSlot=this.photoMarginSlot?.(d);
        if(marginSlot)out.marginSlot=JSON.stringify(marginSlot);
        const pattern=this.photoPatternInfo?.(d);
        if(pattern)out.patternItem=JSON.stringify(pattern);
        const fit = this.photoMeasureFit?.(d);
    if (fit) out.measureFit = fit;
        if(d.realDrawing==='1'&&['rect','triangle','circle','polyline','arrow','dimension'].includes(d.mode))out.realDrawing='1';
    if (name(d.layerName)) out.layerName = name(d.layerName);
        if (d.layerHidden === '1' && d.mode !== 'mosaic') out.layerHidden = '1';
        if (d.mode === 'circle' && d.measureKind === 'diameter' && ['both','radius','diameter','center'].includes(d.circleReading))
            out.circleReading = d.circleReading;
        const link = this.photoReadDependency?.(d);
        if (link) out.editLink = JSON.stringify(link);
        const held=link&&this.photoReadHeldLink?.(d);
        if(held)out.heldLink=JSON.stringify(held);
        if (+d.lensZoom && d.lensSources) {
            const list = this.photoReadLensSources?.(d.lensSources);
            if (list?.length) out.lensSources = JSON.stringify(list);
            const track=this.photoReadLensFollow?.(d);
            if(track)out.lensFollow=JSON.stringify(track);
        }
        return out;
    };
    // IDs belong to the mark, not to a layer offset, animation order or displayed name.
    // Old data is upgraded in memory at the first snapshot. Never identify a clone as its source.
    P.ensurePhotoEditIds = function (wrap) {
        if (!wrap?.querySelectorAll || !wrap.closest?.('.shift-photo-compare-grid')) return;
        const seen = new Set();
        for (const m of wrap.querySelectorAll(marks)) {
            let key = m.dataset.editId;
            if (!id(key) || seen.has(key)) key = m.dataset.editId = this.newPhotoEditId();
            seen.add(key);
        }
    };
    P.photoSelectExact = function (list, { partial = true, focused = null } = {}) {
        const items = [...new Set(list.filter(usable))];
        if (!items.length) return false;
        const ctx = this._shiftPhotoCompareContext;
        if (this._shiftPhotoCompareMarkMode !== 'move') this.setShiftPhotoCompareMarkModeDirect('move');
        this.selectShiftPhotoCompareMark(null);
        if (ctx?.studio) ctx.studio.partial = partial ? new Set(items) : null;
        const last = items.includes(focused) ? focused : items.at(-1);
        for (const mark of items) if (mark !== last) mark.classList.add('selected');
        this.selectShiftPhotoCompareMark(last,true);
        this.updateShiftPhotoCompareSelectionBounds?.();
        return true;
    };
    const drawings = new Set(['circle','rect','triangle','arrow','freehand','polyline','dimension','text','boxedText',
        'number','callout','xmark','image','table']);
    P.installPhotoEditStudio = function (overlay, context, signal) {
        const app = this, grid = overlay.querySelector('.shift-photo-compare-grid');
        const common = overlay.querySelector('.image-edit-common-tools');
        if (!grid || !common || context.studio) return;
        const valid = () => app._shiftPhotoCompareContext === context && !context._closing && !context._saving &&
            !context._imageComparison && !app._shiftPhotoCompareAnimationState?.playing;
        const announce = msg => app.showShiftPhotoCompareActionMessage(msg);
        const control = (label, text, action, icon) => {
            const b = document.createElement('button');
            b.type = 'button'; b.className = 'pe-tool pe-' + action;
            b.title = text; b.setAttribute('aria-label',label);
            const glyph = document.createElement('i');
            glyph.className = 'fa-solid fa-' + icon; glyph.setAttribute('aria-hidden','true');
            const caption = document.createElement('span'); caption.textContent = label;
            b.append(glyph,caption); common.append(b);
            return b;
        };
        const once = control('一時編集','1回だけ移動・拡縮・回転して元の道具に戻る。Qを押している間も編集できます','once','hand-pointer');
        once.setAttribute('aria-keyshortcuts','Q');
        const group = control('個別編集','グループを保ったまま1つだけ編集','inside','object-ungroup');
        const layers = control('レイヤー管理','図形を検索・選択・並べ替え・非表示。図形の履歴もここから','layers','layer-group');
        layers.onclick = () => context.openAnnotation('layers');
        layers.setAttribute('aria-haspopup','dialog');
        const peTools = [layers,once,group];
        const state = context.studio = { partial:null, inside:null, tool:null, refresh, temporary, changed, finishGroup, startGroup, escape };
        let updating = false, frame = 0, pointer = null;
        const inGroup = m => state.inside && state.inside.wrap === scope(m) && state.inside.id === m?.dataset.groupId;
        state.inGroup = inGroup;
        const members = () => state.inside ? Array.from(state.inside.wrap.querySelectorAll(marks)).filter(inGroup) : [];
        function refresh() {
            if (signal.aborted) return;
            const active = !!state.tool;
            const mark = app._shiftPhotoCompareSelectedMark;
            const direct = drawings.has(app._shiftPhotoCompareMarkMode);
            const editing = !!state.inside;
            once.hidden = !active && !direct;
            once.querySelector('span').textContent = active ? '描画に戻る' : '一時編集';
            once.setAttribute('aria-label',active ? '描画に戻る' : '一時編集');
            once.setAttribute('aria-pressed',String(active));
            group.hidden = !editing && !app.getShiftPhotoCompareGroupId(mark);
            group.querySelector('span').textContent = editing ? '個別編集を終了' : '個別編集';
            group.setAttribute('aria-label',group.querySelector('span').textContent);
            group.setAttribute('aria-pressed',String(editing));
            // One contextual shortcut takes a single place in the main toolbar at every width.
            const available = !group.hidden ? group : !once.hidden ? once : layers;
            for(const control of peTools) if(control !== available && control.parentElement) control.remove();
            if(!available.parentElement)common.append(available);
            overlay.classList.toggle('pe-temporary',active);
            overlay.classList.toggle('pe-in-group',editing);
            if (editing) {
                const a = members();
                if (!a.length) { state.inside = null; refresh(); return; }
                for (const m of a) m.classList.add('pe-member');
            }
            if (active && !updating && app._shiftPhotoCompareMarkMode !== 'move') {
                state.tool = null;
                refresh();
            }
        }
        function startGroup(mark) {
            if (!valid() || !usable(mark) || !app.getShiftPhotoCompareGroupId(mark)) return false;
            if (app.isShiftPhotoCompareMarkLocked(mark)) return announce('ロックを解除してから個別編集してください。');
            finishGroup(false);
            state.inside = { wrap:scope(mark), id:mark.dataset.groupId, last:mark };
            app.photoSelectExact([mark],{partial:false});
            refresh();
            announce('個別編集中です。グループ内の図形を選んで調整できます。Escで終了します。');
            return true;
        }
        function finishGroup(select = true) {
            if (!state.inside) return;
            const m = members().find(x => x.classList.contains('selected')) || members().find(usable);
            state.inside = state.partial = null;
            for (const item of grid.querySelectorAll('.pe-member')) item.classList.remove('pe-member');
            if (select && usable(m)) app.selectShiftPhotoCompareMark(m);
            refresh();
        }
        group.onclick = () => state.inside ? finishGroup() : startGroup(app._shiftPhotoCompareSelectedMark);
        function finishTool() {
            const tool = state.tool;
            if (!tool || !valid()) return;
            state.tool = null;
            updating = true;
            try {
                if (state.inside) finishGroup(false);
                app.selectShiftPhotoCompareMark(null);
                app.setShiftPhotoCompareMarkModeDirect(tool.mode);
                context.solidShape = tool.solid;
                context.highlighter = tool.highlight;
                context.autoShape = tool.autoShape;
                context.autoShapeFill = tool.autoShapeFill;
                app.applyShiftPhotoCompareSymbolSettingSnapshot(tool.style,{preview:true, silent:true});
                Object.assign(app,tool.options);
                app.applyShiftPhotoCompareMarkModeState();
                app.updateImageDrawingTools?.();
                app.updateShiftPhotoCompareSample();
                if (tool.line?.isConnected && tool.mode === 'polyline') {
                    app._shiftPhotoComparePendingPolylineMark = tool.line;
                    app.setShiftPhotoCompareActivePolyline(tool.line);
                }
                announce('元の描画ツールに戻りました。');
            } finally { updating = false; refresh(); }
        }
        function temporary(held = false) {
            if (!valid() || context.directColor || context.cancelDrawing) return;
            if (state.tool) return finishTool();
            const mode = app._shiftPhotoCompareMarkMode;
            if (!drawings.has(mode)) return announce('ペンや図形など描画する道具を選んでから使えます。');
            if (app._shiftPhotoComparePendingPolylineMark?.dataset.drawingPreview)
                return announce('編集中の直線を確定してからお試しください。');
            const options = Object.fromEntries(fields.map(key => [key,app[key]]));
            state.tool = { mode, held, options, style:app.getShiftPhotoCompareCurrentSymbolSettingSnapshot(),
                solid:context.solidShape, highlight:context.highlighter, autoShape:context.autoShape, autoShapeFill:context.autoShapeFill,
                line:app._shiftPhotoComparePendingPolylineMark };
            app.setShiftPhotoCompareMarkModeDirect('move');
            refresh();
            announce(held ? 'Qを離すと元の描画に戻ります。' : '図形を1回編集すると元の描画に戻ります。選び直しもできます。');
        }
        function complete() {
            if (signal.aborted || !state.tool || state.tool.held || pointer != null || !valid()) return;
            if (context.cancelDrawing || overlay.dataset.manipulating || context.directColor || overlay.querySelector('dialog[open],:popover-open')) return;
            if (state.tool.changed || state.tool.released) finishTool();
        }
        function later() {
            if (!state.tool) return;
            cancelAnimationFrame(frame); frame = requestAnimationFrame(complete);
        }
        function changed() {
            if (updating || context._applyingImageSnapshot || !state.tool || !valid()) return;
            state.tool.changed = true; later();
        }
        function escape() {
            if (!valid() || context.cancelDrawing || context.directColor || overlay.querySelector('dialog[open],:popover-open')) return false;
            if (state.inside) { finishGroup();return true; }
            if (state.tool) { finishTool();return true; }
            return false;
        }
        once.onclick = () => temporary(false);
        const opts = {signal,capture:true};
        window.addEventListener('keydown',e => {
            if (e.key?.toLowerCase() !== 'q' || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || e.isComposing ||
                !valid() || context.directColor || e.target.closest?.('input,textarea,select,[contenteditable="true"]') ||
                overlay.querySelector('dialog[open],:popover-open') || (!state.tool && !drawings.has(app._shiftPhotoCompareMarkMode))) return;
            e.preventDefault();e.stopImmediatePropagation();
            if (!e.repeat && !state.tool) temporary(true);
        },opts);
        const release = () => {
            if (state.tool?.held) { state.tool.held = false;state.tool.released = true;later(); }
        };
        window.addEventListener('keyup',e => { if (e.key?.toLowerCase() === 'q') release(); },opts);
        window.addEventListener('blur',()=>{pointer=null;release();}, {signal});
        window.addEventListener('pointerdown',e=>{
            if (state.tool && e.isPrimary) pointer=e.pointerId;
        },opts);
        for (const ev of ['pointerup','pointercancel','close','toggle']) window.addEventListener(ev,e=>{
            if (e.pointerId === pointer) pointer = null;
            later();
        },opts);
        signal.addEventListener('abort',()=>{
            cancelAnimationFrame(frame);
            for(const el of [once,group,layers]) el.remove();
            delete context.studio;
        });
        refresh();
    };
})();
