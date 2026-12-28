(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const clone = value => JSON.parse(JSON.stringify(value));
    const node = (tag, text, parent) => { const e = document.createElement(tag); if (text != null) e.textContent = text; parent?.append(e); return e; };
    const button = (parent, text, action) => { const e = node('button', text, parent); e.type = 'button'; e.onclick = action; return e; };
    const toolbarCategories = [
        ['draw', '描画', 'fa-pen', '記号・線・図形'], ['text', '文字', 'fa-font', '文字・吹き出し・連番'],
        ['image', '画像', 'fa-image', '画像・動画・モザイク'], ['background', '背景', 'fa-fill-drip', '背景色・キラ・壁紙'],
        ['output', '出力', 'fa-file-export', '画像出力・アニメ・読み上げ・保存した版']
    ];

    const drawingTools = [
        ['freehand', 'ペン', 'P', 'ドラッグして手描き'],
        ['polyline', '直線', 'L', '点をつないで直線や折れ線を描く。確定はEnter'],
        ['arrow', '矢印', 'A', 'ドラッグで向きと長さを指定。Shiftで45度刻み'],
        ['circle', '丸', 'C', 'ドラッグで楕円、Shiftで正円'],
        ['rect', '四角', 'R', 'ドラッグで長方形、Shiftで正方形'],
        ['triangle', '三角', '', '三角を置く'],
        ['xmark', 'バツ', 'X', 'バツ印を置く'],
        ['dimension', '寸法', 'D', '測りたい区間をドラッグして寸法線を引く']
    ];
    const drawingShortcuts = new Map([
        ...drawingTools.filter(([, , key]) => key).map(([mode, , key]) => [key, mode]),
        ['V', 'move'], ['E', 'erase']
    ]);

    P.initializeImageDrawingTools = function (overlay, bar) {
        const panel = node('div', null, bar);
        panel.className = 'image-draw-panel';
        panel.addEventListener('click', e => {
            if (e.target.closest('button')) this._shiftPhotoCompareStyleEditingActive = null;
        }, true);
        panel.addEventListener('change', () => { this._shiftPhotoCompareStyleEditingActive = null; });
        panel.dataset.editorCategories = 'draw';
        bar.prepend(panel);
        const group = (parent, className, label) => {
            const row = node('div', null, parent);
            row.className = 'image-draw-' + className;
            row.setAttribute('role', 'group');
            row.setAttribute('aria-label', label);
            return row;
        };
        const tools = group(panel, 'tools', '線と図形');
        for (const [mode, label, key, hint] of drawingTools) {
            const control = bar.querySelector('[data-mark-mode="' + mode + '"]');
            control.title = key ? hint + '（' + key + '）' : hint;
            if (key) control.setAttribute('aria-keyshortcuts', key);
            control.querySelector('i')?.setAttribute('aria-hidden', 'true');
            node('span', label, control);
            tools.append(control);
        }
        const pen = tools.querySelector('[data-mark-mode="freehand"]');
        const highlighter = button(tools, null, () => this.setShiftPhotoCompareMarkMode('freehand', { highlighter: true }));
        highlighter.dataset.markMode = 'freehand';
        highlighter.dataset.highlighter = '1';
        highlighter.setAttribute('aria-label', '蛍光ペン');
        highlighter.setAttribute('aria-pressed', 'false');
        highlighter.title = '蛍光ペン　同じ場所に重ねても濃くならない半透明のペン';
        highlighter.innerHTML = '<i class="fa-solid fa-highlighter" aria-hidden="true"></i><span>蛍光</span>';
        pen.after(highlighter);
        const solids = group(tools, 'solid', '塗りつぶしの図形');
        node('span', '塗りつぶし', solids).className = 'image-draw-solid-title';
        const shapes = [
            ['circle', '丸', '<circle cx="10" cy="10" r="8" />'],
            ['rect', '四角', '<rect x="2" y="2" width="16" height="16" rx="1.5" />'],
            ['triangle', '三角', '<path d="M10 2 19 18H1Z" />']
        ];
        for (const [mode, name, path] of shapes) {
            const icon = '<svg viewBox="0 0 20 20" class="image-draw-shape-icon" aria-hidden="true">' + path + '</svg>';
            const outline = tools.querySelector('[data-mark-mode="' + mode + '"]');
            outline.querySelector('i').outerHTML = icon;
            outline.setAttribute('aria-label', name + '（枠線のみ）');
            const control = button(solids, null, () => this.setShiftPhotoCompareMarkMode(mode, { solid: true }));
            control.dataset.markMode = mode;
            control.dataset.solidShape = mode;
            control.title = '塗りつぶしの' + name + '（クリックで配置、ドラッグで大きさを指定）';
            control.setAttribute('aria-label', '塗りつぶしの' + name);
            control.setAttribute('aria-pressed', 'false');
            control.innerHTML = icon;
            node('span', name, control);
        }
        const actions = group(panel, 'actions', '描画の操作');
        const ink = group(panel, 'ink', '線の色と太さ');
        const details = group(panel, 'details', '描画の詳細設定');
        details.id = 'image-draw-details';
        details.setAttribute('popover', 'auto');
        const title = node('div', null, details);
        title.className = 'image-draw-details-title';
        node('strong', '描画の詳細設定', title);
        button(title, '閉じる', () => details.hidePopover());
        const penOptions = group(details, 'pen-options', 'ペンの自動整形');
        const penOption = (name, label, defaultOn) => {
            const row = node('label', null, penOptions);
            row.className = 'image-draw-' + name;
            const check = node('input', null, row);
            check.type = 'checkbox';
            node('span', label, row);
            const key = 'photo-pen-' + name;
            check.checked = defaultOn;
            try {
                const saved = localStorage.getItem(key);
                if (saved !== null) check.checked = saved === 'on';
            } catch {}
            check.onchange = () => {
                try { localStorage.setItem(key, check.checked ? 'on' : 'off'); } catch {}
                setAuto();
                this.updateShiftPhotoCompareModeHint();
            };
            return check;
        };
        const auto = penOption('auto-shape', 'ペンで丸・四角・三角を描いて長押しすると整形', true);
        const fill = penOption('auto-fill', '整形した図形をペンの色で塗りつぶす', false);
        const setAuto = () => {
            const context = this._shiftPhotoCompareContext;
            context.autoShape = auto.checked;
            fill.disabled = !auto.checked;
            context.autoShapeFill = auto.checked && fill.checked;
            pen.title = auto.checked
                ? '手描き。丸・四角・三角を閉じて長押しで整形' + (context.autoShapeFill ? '・塗りつぶし' : '') + '（P）'
                : 'ドラッグして手描き（P）';
        };
        setAuto();
        const sizes = group(details, 'sizes', '太さと大きさ');
        const styles = group(details, 'styles', '線と色');
        const transform = group(details, 'transform', '角度と倍率');
        const presets = group(details, 'presets', '記号の設定');
        const edit = group(details, 'edit', '編集と削除');
        edit.addEventListener('click', e => { if (e.target.closest('button')) details.hidePopover(); });
        styles.addEventListener('click', e => {
            if (e.target.closest('.shift-photo-compare-eyedropper')) details.hidePopover();
        });

        // Share the original controls, including user presets and their handlers, with the other tabs.
        const shared = [];
        const use = (parent, selector) => {
            const control = bar.querySelector(selector);
            if (!control) return;
            const placeholder = document.createComment('shared control');
            control.before(placeholder);
            shared.push({ parent, control, placeholder });
        };
        use(actions, '.shift-photo-compare-one-shot-toggle');
        use(actions, '.shift-photo-compare-global-target');
        use(actions, '.shift-photo-compare-snap-toggle');
        actions.append(bar.querySelector('.shift-photo-compare-polyline-snap-toggle'));
        const finish = button(actions, '確定', () => this.finishShiftPhotoComparePolyline());
        finish.className = 'image-draw-finish';
        finish.title = '直線を確定して次の線を描く（Enter）';
        finish.setAttribute('aria-keyshortcuts', 'Enter');
        finish.disabled = true;
        const more = button(actions, null, null);
        more.className = 'image-draw-more';
        more.innerHTML = '<i class="fa-solid fa-sliders" aria-hidden="true"></i>詳細';
        more.title = '描画の詳細設定・プリセット・範囲削除';
        more.popoverTargetElement = details;
        more.setAttribute('aria-controls', details.id);
        more.setAttribute('aria-expanded', 'false');
        details.addEventListener('beforetoggle', e => more.setAttribute('aria-expanded', String(e.newState === 'open')));
        const colors = group(ink, 'colors', '線の色');
        use(styles, '.shift-photo-compare-color .shift-photo-compare-eyedropper');
        use(styles, '.shift-photo-compare-mark-color-action:first-of-type');
        use(styles, '.shift-photo-compare-mark-color-action:last-of-type');
        use(colors, '.shift-photo-compare-color:not(.shift-photo-compare-fill-color, .shift-photo-compare-callout-text-color)');
        use(colors, '.shift-photo-compare-mark-color-presets');
        use(colors, '.shift-photo-compare-palette-toggle');
        const widths = group(ink, 'widths', '線の太さ');
        for (const [value, label, height] of [[50, '細', 2], [100, '中', 4], [180, '太', 7]]) {
            const width = button(widths, null, () => this.setShiftPhotoCompareMarkStroke(value));
            width.dataset.drawStroke = String(value);
            width.title = '線の太さ ' + value + '%';
            width.setAttribute('aria-label', label + '（' + value + '%）');
            width.style.setProperty('--draw-stroke', height + 'px');
            node('span', label, width);
        }
        const extra = group(actions, 'extra', '線の設定');
        use(extra, '.shift-photo-compare-outline');
        const dashed = bar.querySelector('.shift-photo-compare-dashed');
        node('span', '点線', dashed);
        extra.append(dashed);
        const dimension = group(ink, 'dimension', '寸法の値');
        use(dimension, '.shift-photo-compare-text');
        use(styles, '.shift-photo-compare-font');
        use(sizes, '.shift-photo-compare-size:has(input[oninput*="MarkStroke"])');
        use(sizes, '.shift-photo-compare-size:has(input[oninput*="MarkSize"])');
        use(styles, '.shift-photo-compare-color-target');
        use(styles, '.shift-photo-compare-inner-outline');
        use(transform, '.shift-photo-compare-angle-dial');
        use(transform, '.shift-photo-compare-size:has(input[oninput*="MarkStretch"])');
        use(transform, '.shift-photo-compare-size:has(input[oninput*="MarkStretchY"])');
        use(transform, '.shift-photo-compare-stretch-reset');
        use(presets, '.shift-photo-compare-symbol-preset');
        use(presets, '.shift-photo-compare-symbol-reset');
        use(presets, '.shift-photo-compare-default-reset');
        use(presets, '.shift-photo-compare-sample-inline');
        for (const [name, label] of [['cancel-placement', '解除'], ['copy', '複製'], ['range-delete', '範囲削除'], ['clear-all', '全消去']]) {
            const control = bar.querySelector('.shift-photo-compare-' + name);
            if (name === 'clear-all') control.textContent = '';
            node('span', label, control).className = 'image-draw-edit-label';
            use(edit, '.shift-photo-compare-' + name);
        }
        const shortcuts = node('p', 'P ペン　L 直線　A 矢印　C 丸　R 四角　X バツ　D 寸法　V 移動　E 消しゴム', details);
        shortcuts.className = 'image-draw-shortcuts';
        node('p', '丸・四角・三角は枠線と塗りつぶしを選べます。クリックで配置、Alt＋ドラッグで大きさを変えずに移動。Escで描画を取り消します。', details);

        const chip = bar.querySelector('.shift-photo-compare-mode-chip');
        overlay.querySelector('.image-edit-common-tools').append(chip);
        const global = bar.querySelector('.shift-photo-compare-global-target');
        global.textContent = '写真ごと';
        global.setAttribute('aria-pressed', 'false');
        global.title = '写真ごとに描く／写真をまたいで全体に描く';
        const slider = bar.querySelector('input[oninput*="MarkStroke"]');
        bar.querySelector('.shift-photo-compare-color input').setAttribute('aria-label', '記号の色');
        slider.setAttribute('aria-label', '線の太さ');
        slider.closest('label').querySelector('span').textContent = '線幅';
        const context = this._shiftPhotoCompareContext;
        const wide = window.matchMedia('(min-width: 1101px)');
        const placeSizes = () => {
            if (wide.matches) ink.append(sizes);
            else title.after(sizes);
        };
        placeSizes();
        wide.addEventListener('change', placeSizes);
        const placePalette = () => this.positionShiftPhotoComparePickerPalette();
        window.addEventListener('resize', placePalette);
        context.disposeDrawingTools = () => {
            window.removeEventListener('resize', placePalette);
            wide.removeEventListener('change', placeSizes);
        };
        const symbolReset = bar.querySelector('.shift-photo-compare-symbol-reset');
        const defaultReset = bar.querySelector('.shift-photo-compare-default-reset');
        const symbolLabel = symbolReset.textContent, defaultLabel = defaultReset.textContent;
        let arranged = false;
        context.arrangeDrawingTools = (active, mode) => {
            if (active !== arranged) {
                if (!active) details.hidePopover();
                symbolReset.textContent = active ? 'この記号をリセット' : symbolLabel;
                defaultReset.textContent = active ? '設定を標準に戻す' : defaultLabel;
                for (const { parent, control, placeholder } of shared) {
                    if (active) {
                        control.classList.remove('image-edit-category-hidden');
                        parent.append(control);
                    } else placeholder.after(control);
                }
                arranged = active;
                bar.scrollTop = 0;
            }
            dimension.hidden = mode !== 'dimension';
            details.querySelector('.shift-photo-compare-font')?.classList.toggle('image-edit-category-hidden', dimension.hidden);
            panel.classList.toggle('is-dimension', !dimension.hidden);
        };
        this.updateImageDrawingTools();
    };

    P.updateImageDrawingTools = function () {
        const panel = document.querySelector('.image-draw-panel');
        if (!panel) return;
        const color = panel.querySelector('.image-draw-colors input[type="color"]');
        if (color) this.updateShiftPhotoCompareMarkColorPresetSelection(color.value);
        const stroke = panel.querySelector('.mixed-stroke') ? null : Number(this._shiftPhotoCompareMarkStroke) || 100;
        panel.querySelectorAll('[data-draw-stroke]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.drawStroke) === stroke)));
        const mark = this._shiftPhotoComparePendingPolylineMark;
        panel.querySelector('.image-draw-finish').disabled = !mark?.isConnected || mark.dataset.hasPath !== '1';
        for (const control of panel.querySelectorAll('.shift-photo-compare-outline, .shift-photo-compare-inner-outline, .shift-photo-compare-dashed')) {
            control.setAttribute('aria-pressed', String(control.classList.contains('active')));
        }
    };

    P.handleImageDrawingShortcut = function (event) {
        const context = this._shiftPhotoCompareContext;
        if (!context || context.toolbarCategory !== 'draw' || context.cancelDrawing || context._saving || context._imageComparison
            || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey || event.repeat || event.defaultPrevented
            || this._shiftPhotoCompareEyedropperTarget || document.querySelector('dialog[open], :popover-open, .shift-photo-compare-image-context-menu')) return false;
        const mode = drawingShortcuts.get(event.key?.toUpperCase());
        if (!mode || !event.target.closest?.('#shift-photo-compare-overlay') || event.target.closest('input, select, textarea, [contenteditable]')) return false;
        event.preventDefault();
        if (this._shiftPhotoCompareMarkMode !== mode || this.isShiftPhotoCompareSolidTool(mode) || context.highlighter) this.setShiftPhotoCompareMarkMode(mode);
        return true;
    };

    P.getImageEditToolbarCategoryForMode = function (mode) {
        if (['text', 'boxedText', 'callout', 'number', 'table','noteArrow'].includes(mode)) return 'text';
        if (['image', 'video', 'mosaic', 'mosaicRange'].includes(mode)) return 'image';
        if (['circle', 'triangle', 'arrow', 'dimension', 'rect', 'xmark', 'freehand', 'polyline'].includes(mode)) return 'draw';
        return '';
    };

    // Store the last photo, not clipboard contents. Mouse paste can use the
    // pointer directly, while the toolbar has to work after leaving the canvas.
    const photoWrap = '.shift-photo-compare-image-wrap';
    const globalLayer = '.shift-photo-compare-global-layer';
    function trackPastePhoto(app, overlay) {
        const context = app._shiftPhotoCompareContext;
        const grid = overlay.querySelector('.shift-photo-compare-grid');
        const track = event => {
            if (!event.isPrimary || context._imageComparison) return;
            const { clientX, clientY } = event;
            const photo = event.target.closest(photoWrap) || app.findShiftPhotoCompareImageWrapAtPoint(clientX, clientY);
            if (photo) context.lastPastePhoto = photo;
            if (event.type === 'pointerdown') context.touchedPhoto = photo;
            context.pastePointer = { clientX, clientY, photo };
        };
        grid.addEventListener('pointermove', track, true);
        grid.addEventListener('pointerdown', track, true);
        grid.addEventListener('pointerleave', () => { context.pastePointer = null; });
    }

    P.canPastePhotoImage = function (context = this._shiftPhotoCompareContext) {
        return !!(context && context === this._shiftPhotoCompareContext &&
            context.departmentId === store.data.currentDepartmentId &&
            !context._disposed && !context._closing && !context._saving && !context._imageComparison &&
            !context._applyingImageSnapshot && !context.cancelDrawing && !this._shiftPhotoCompareAnimationState &&
            document.getElementById('shift-photo-compare-overlay') && !document.querySelector('dialog[open]'));
    };

    const imageBlob = file => file?.size > 0 && /^image\//i.test(file.type);
    P.photoImageFromPaste = function (data) {
        for (const item of data?.items || []) {
            if (!/^image\//i.test(item.type)) continue;
            const file = item.getAsFile?.();
            if (imageBlob(file)) return file;
        }
        return Array.from(data?.files || []).find(imageBlob);
    };

    // Only a deliberate press on a paste command uses the permission-based API.
    // Native Ctrl/Command+V uses the image already supplied by the paste event.
    async function readClipboardImage() {
        const items = await navigator.clipboard.read();
        for (const item of items) {
            const types = item.types.filter(type => /^image\//i.test(type));
            types.sort((a, b) => Number(b === 'image/png') - Number(a === 'image/png'));
            for (const type of types) {
                try {
                    const file = await item.getType(type);
                    if (imageBlob(file)) return file;
                } catch (error) {
                    // A clipboard can advertise several formats but only supply one.
                    if (error.name === 'NotAllowedError') throw error;
                }
            }
        }
        return null;
    }

    function pasteBounds(app, wrap) {
        const layer = app.getShiftPhotoCompareMarkLayerRect(wrap);
        if (!layer?.width || !layer.height) return null;
        const image = wrap.matches(photoWrap) && app.getShiftPhotoCompareDisplayImageRect(wrap);
        const viewport = wrap.closest('.shift-photo-compare-viewport')?.getBoundingClientRect();
        const visible = viewport?.width && viewport.height ? viewport : layer;
        const rect = image || layer;
        const left = Math.max(0, layer.left, rect.left, visible.left);
        const top = Math.max(0, layer.top, rect.top, visible.top);
        const right = Math.min(innerWidth, layer.right, rect.right, visible.right);
        const bottom = Math.min(innerHeight, layer.bottom, rect.bottom, visible.bottom);
        if (right <= left || bottom <= top) return null;
        return { layer, left, top, width: right - left, height: bottom - top };
    }

    function pasteTarget(app, overlay, options) {
        const context = app._shiftPhotoCompareContext;
        const pointer = options.atPointer && context.pastePointer;
        const selected = app._shiftPhotoCompareSelectedMark?.closest(photoWrap);
        const shared = app._shiftPhotoCompareGlobalTarget && overlay.querySelector(globalLayer);
        const candidates = options.wrap ? [options.wrap] : shared ? [shared] : [
            pointer?.photo, selected, context.touchedPhoto, context.lastPastePhoto, ...overlay.querySelectorAll(photoWrap)
        ];
        for (const wrap of new Set(candidates)) {
            if (!wrap || !overlay.contains(wrap)) continue;
            const point = options.point || (shared || wrap === pointer?.photo ? pointer : null);
            const box = pasteBounds(app, wrap);
            if (!box) continue;
            const { layer } = box;
            return { wrap, manual: !!options.manual,
                u: point ? (point.clientX - layer.left) / layer.width : null,
                v: point ? (point.clientY - layer.top) / layer.height : null };
        }
        return null;
    }

    // Keep the original pixel ratio, including transparent margins. Fit large
    // screenshots inside the visible photo so the handles are usable immediately.
    function placeClipboardImage(app, context, overlay, target, image) {
        const { wrap, u, v } = target;
        const layer = wrap.matches(globalLayer) ? wrap : wrap.querySelector(':scope > .shift-photo-compare-mark-layer');
        if (!layer || !overlay.contains(layer)) return null;
        const box = pasteBounds(app, wrap);
        if (!box) return null;
        const longSide = Math.max(image.width, image.height);
        const factor = Math.min(Math.max(1, 32 / longSide), 480 / longSide,
            box.width * .55 / image.width, box.height * .55 / image.height);
        const width = image.width * factor, height = image.height * factor;
        const longer = Math.max(width, height), shorter = Math.min(width, height);
        // Saved stamps support scale factors between 0.5 and 5. For extreme
        // aspect ratios use the existing 'contain' rendering instead of stretching.
        const size = Math.max(24, Math.ceil(longer / 5), Math.floor(Math.min(longer, shorter * 2)));
        const fits = shorter >= size / 2;
        const w = fits ? width : Math.max(24, longer);
        const h = fits ? height : Math.max(24, longer);
        const previous = context.lastImagePaste;
        const repeat = previous?.wrap === wrap && previous.mark.isConnected && previous.u === u && previous.v === v;
        const step = repeat ? (previous.step + 1) % 6 : 0;
        const center = (fraction, origin, extent, offset, length, span) => {
            const middle = offset + length / 2;
            const proposed = fraction == null ? middle : origin + extent * fraction;
            const edge = Math.min(length / 2, span / 2 + 8);
            const min = offset + edge, max = offset + length - edge;
            const initial = Math.min(max, Math.max(min, proposed));
            const shift = Math.min(16, (max - min) / 10) * step;
            const px = initial + (initial > middle ? -shift : shift);
            return (px - origin) * 100 / extent;
        };
        const { layer: bounds } = box;
        const spec = {
            mode: 'image', imageSrc: image.src, imageFit: fits ? 'fill' : '', fitPhoto: true, outline: false,
            size: fits ? size : w, stretch: fits ? w / size : 1, stretchY: fits ? h / size : 1,
            x: center(u, bounds.left, bounds.width, box.left, box.width, w),
            y: center(v, bounds.top, bounds.height, box.top, box.height, h)
        };
        const template = document.createElement('template');
        template.innerHTML = app.getShiftPhotoCompareMarkHtml(spec);
        const mark = template.content.firstElementChild;
        if (!mark) return null;
        const before = app.getShiftPhotoCompareSnapshot();
        layer.append(mark);
        // Keep the current tab and its height, so the pasted image stays
        // under the pointer when the image tools would otherwise appear.
        app.selectShiftPhotoCompareMark(mark, false, { followToolbar: false });
        app.commitPhotoSelectionEdit({ states: [{ mark, wrap }] }, before);
        context.lastImagePaste = { wrap, mark, step, u, v };
        app.rememberShiftPhotoCompareImageStamp(image.src, 'クリップボード');
        app.updateShiftPhotoCompareSelectionBounds();
        overlay.focus({ preventScroll: true });
        return mark;
    }

    function showPasteFallback(app, overlay, target) {
        const dialog = node('dialog', null, overlay);
        dialog.className = 'image-edit-dialog photo-paste-dialog';
        dialog.setAttribute('aria-label', '画像を貼り付ける');
        node('h3', '画像を貼り付ける', dialog);
        node('p', 'Ctrl＋V（Macは⌘V）で貼り付けてください。スマホでは下の枠を長押しして「貼り付け」を選びます。', dialog);
        const area = node('div', null, dialog);
        area.className = 'photo-paste-area';
        area.contentEditable = 'true';
        area.setAttribute('role', 'textbox');
        area.setAttribute('aria-label', '画像の貼り付け先');
        area.setAttribute('inputmode', 'none');
        area.spellcheck = false;
        area.onbeforeinput = event => event.preventDefault();
        area.ondrop = event => event.preventDefault();
        const warning = node('p', '', dialog);
        warning.setAttribute('role', 'alert');
        const file = node('input', null, dialog);
        file.type = 'file';
        file.accept = 'image/*';
        file.hidden = true;
        const accept = blob => {
            if (!imageBlob(blob)) {
                warning.textContent = '画像をコピーしてから、もう一度貼り付けてください。';
                area.focus();
                return;
            }
            dialog.close();
            app.pastePhotoImage({ target, blob });
        };
        dialog.onkeydown = event => {
            if (event.key !== 'Escape' || event.isComposing) return;
            event.preventDefault();
            event.stopPropagation();
            dialog.close();
        };
        dialog.onpaste = event => {
            event.preventDefault();
            event.stopPropagation();
            accept(app.photoImageFromPaste(event.clipboardData));
        };
        file.onchange = () => accept(file.files[0]);
        const footer = node('div', null, dialog);
        footer.className = 'image-edit-dialog-actions';
        button(footer, 'キャンセル', () => dialog.close());
        button(footer, '画像ファイルを選ぶ', () => file.click());
        dialog.onclose = () => dialog.remove();
        dialog.showModal();
        area.focus({ preventScroll: true });
    }

    P.photoReplaceImageEditor=function(ui){
        const {app,dialog,context,body,row,selected,wraps,global,wrapOf,commit,primary,say,select,hint,button,node}=ui;
        const images=[...wraps,global].filter(Boolean).flatMap(w=>Array.from(w.querySelectorAll(ui.markSelector+'[data-mode="image"]')))
            .filter(m=>!m.dataset.layerHidden&&!app.isShiftPhotoCompareMarkLocked(m));
        if(!images.length)return void hint(body,'写真に画像を貼り付けてください。ロック中や非表示の画像は差し替えできません。');
        const top=row(body),which=select(top,'差し替える画像',images.map((m,i)=>app.photoWorkshopName(ui,m,i)),
            Math.max(0,images.findIndex(m=>selected.includes(m))));
        const fit=select(top,'枠への合わせ方',['縦横比を保って収める','枠いっぱいに伸縮']);
        const controls=row(body);
        const choose=button(controls,'クリップボードから読む',()=>read(readClipboardImage),'replace-clipboard');
        const file=node(controls,'input');file.type='file';file.accept='image/*';file.hidden=true;
        button(controls,'ファイルを選ぶ',()=>{file.value='';file.click();},'replace-file');
        const area=node(controls,'div','ここで Ctrl＋V または長押しで貼り付け','ps-replace-zone');
        area.contentEditable='true';area.inputMode='none';area.setAttribute('role','textbox');area.setAttribute('aria-label','差し替え画像の貼り付け先');
        area.onbeforeinput=area.ondrop=e=>e.preventDefault();
        const before=ui.check(controls,'変更前を表示',false);
        const help=hint(body,'');
        const canvas=node(node(body,'div',null,'pa-pad pa-studio'),'canvas');
        canvas.setAttribute('aria-label','画像差し替えプレビュー');
        let mark,wrap,scene,oldPage,oldSrc,pending,image,disposed=false,request=0,frame=0;
        const apply=primary('画像を差し替える',()=>{
            if(!image||pending||apply.disabled||!valid())return say('画像を選び直してください。');
            commit(()=>{
                const d=mark.dataset;
                d.imageFit=fit.selectedIndex?'fill':'';
                d.imageZoom='1';d.imageOffsetX=d.imageOffsetY='0';
                app.applyShiftPhotoCircleImageView(mark);
                delete d.clipEdit;delete d.clipBaseSrc;
                d.originalImageSrc='';
                app.setShiftPhotoImageMarkSource(mark,image.src,false);
                app.renderPhotoDrawingLayer(scene.layer);
                return [ui.stateOf(mark)];
            },'配置と回転を保って画像を差し替えました。',true);
        },'replace-apply');
        const valid=()=>!disposed&&dialog.open&&app._shiftPhotoCompareContext===context&&wrap.contains(mark)&&
            mark.dataset.currentPage===oldPage&&mark.dataset.imageSrc===oldSrc&&!app.isShiftPhotoCompareMarkLocked(mark);
        function start(){
            mark=images[which.selectedIndex];wrap=wrapOf(mark);scene=app.photoReviewScene(wrap);
            oldPage=mark.dataset.currentPage;oldSrc=mark.dataset.imageSrc;
            const pages=app.getShiftPhotoCompareMarkPagesFromDataset(mark);
            help.textContent='位置・枠の大きさ・回転・反転・透明度はそのままです。画像内の切り抜きや拡大はリセットします。'+
                (pages.length>1?'表示中の'+(Number(oldPage||0)+1)+'ページ目だけを差し替えます。':'');
            paint();
        }
        async function paint(){
            const n=++frame;
            apply.disabled=true;before.disabled=!image;choose.disabled=!!pending;
            if(!scene?.photo?.width)return say('写真を表示してください。');
            const r=scene.photo,margin=app.photoGuideState(wrap)?.margin;
            const patch=new Map();
            if(image&&!before.checked)patch.set(mark,{data:{imageSrc:image.src,originalImageSrc:'',imageZoom:'1',imageOffsetX:'0',imageOffsetY:'0',imageFit:fit.selectedIndex?'fill':''}});
            try{
                const result=await scene.render(margin?app.photoMarginFrame(r,margin):r,patch,true,{paper:margin?.color});
                if(disposed||n!==frame)return;
                canvas.width=result.width;canvas.height=result.height;canvas.style.setProperty('--pad-ratio',String(result.width/result.height));
                canvas.getContext('2d').drawImage(result,0,0);
                if(pending)return;
                apply.disabled=!image||!valid()||before.checked;
                say(!image?'新しい画像を貼り付けてください。':before.checked?'変更前を表示中です。チェックを外すと差し替え後に戻ります。':
                    image.width+' × '+image.height+' px　見本を確認してから確定します。');
            }catch{if(n===frame&&!disposed)say('見本を表示できませんでした。もう一度画像を選んでください。');}
        }
        async function read(getBlob){
            const n=++request;
            frame++;apply.disabled=choose.disabled=pending=true;before.checked=false;image=null;
            say('画像を読み込んでいます…');
            let error;
            try{
                const blob=await getBlob();
                if(!imageBlob(blob))error='画像をコピーしてから貼り付けてください。';
                else{
                    const next=await app.optimizeShiftPhotoCompareImageBlob(blob);
                    if(next?.src&&next.width&&next.height){if(n===request)image=next;}
                    else error='画像を読み取れませんでした。';
                }
            }catch{error='直接読み取れません。枠を押して Ctrl＋V、長押し、またはファイル選択をお使いください。';}
            if(n!==request||disposed)return;
            pending=false;await paint();
            if(n===request&&error&&!disposed){say(error);area.focus({preventScroll:true});}
        }
        const receive=e=>{
            e.preventDefault();e.stopPropagation();
            const blob=app.photoImageFromPaste(e.clipboardData);
            read(()=>blob);
        };
        dialog.addEventListener('paste',receive,true);
        file.onchange=()=>{if(file.files[0])read(()=>file.files[0]);};
        which.onchange=start;before.onchange=fit.onchange=paint;start();
        return ()=>{disposed=true;request++;frame++;dialog.removeEventListener('paste',receive,true);};
    };

    P.pastePhotoImage = async function (options = {}) {
        const context = this._shiftPhotoCompareContext;
        if (!this.canPastePhotoImage(context) || context.pastingImage) return;
        const overlay = document.getElementById('shift-photo-compare-overlay');
        const target = options.target || pasteTarget(this, overlay, options);
        if (!target) return this.showShiftPhotoCompareActionMessage('貼り付け先の写真を表示してください。');
        const control = overlay.querySelector('.shift-photo-compare-clipboard');
        const current = () => this.canPastePhotoImage(context) && overlay.contains(target.wrap);
        context.pastingImage = true;
        control.setAttribute('aria-busy', 'true');
        try {
            let blob = options.blob;
            if (!blob) {
                try {
                    blob = await readClipboardImage();
                } catch {
                    if (current()) showPasteFallback(this, overlay, target);
                    return;
                }
            }
            if (!current()) return;
            if (!imageBlob(blob)) return this.showShiftPhotoCompareActionMessage('クリップボードに画像がありません。画像をコピーしてください。');
            const image = await this.optimizeShiftPhotoCompareImageBlob(blob);
            if (!current()) return;
            if (!image.src || !image.width || !image.height) throw Error('Invalid clipboard image');
            context.directColor?.stop();
            context.photoAppearance?.close();
            this.hideShiftPhotoComparePlacementPreview();
            this.clearShiftPhotoCompareSnapGuides();
            this.clearShiftPhotoCompareResizeWidthMatchGuide();
            if (target.manual) {
                this.applyLoadedShiftPhotoCompareImageStamp(image, 'クリップボード', '貼り付けたい位置をクリックしてください。');
                return;
            }
            this.clearShiftPhotoCompareImageBrushMode({ silent: true });
            this.setShiftPhotoCompareMarkModeDirect('move');
            const mark = placeClipboardImage(this, context, overlay, target, image);
            if (!mark) return this.showShiftPhotoCompareActionMessage('貼り付け先の写真を表示してください。');
            this.showShiftPhotoCompareActionMessage('画像を貼り付けました。ドラッグで移動、四隅でサイズ変更できます。');
            return mark;
        } catch (error) {
            if (current()) this.showShiftPhotoCompareActionMessage('画像を貼り付けられませんでした。画像をコピーし直してください。');
        } finally {
            context.pastingImage = false;
            control.removeAttribute('aria-busy');
        }
    };

    P.initializeImageEditToolbar = function () {
        const overlay = document.getElementById('shift-photo-compare-overlay');
        const actions = overlay?.querySelector('.shift-photo-compare-header-actions');
        const bar = actions?.querySelector('.shift-photo-compare-markbar');
        if (!bar || actions.querySelector('.image-edit-toolbar-tabs')) return;
        overlay.classList.add('image-edit-categorized');
        const common = node('div', null, actions); common.className = 'image-edit-common-tools'; common.setAttribute('aria-label', '共通操作');
        for (const [name, label, key] of [['move', '移動', 'V'], ['select-range', '範囲選択'], ['clear', '消しゴム', 'E'], ['clipboard', '画像を貼る', 'Control+V Meta+V'], ['undo', '元に戻す', 'Control+Z'], ['redo', 'やり直す', 'Control+Y']]) {
            const control = bar.querySelector('.shift-photo-compare-' + name);
            if (!control) continue;
            control.setAttribute('aria-label', label);
            if (key) control.setAttribute('aria-keyshortcuts', key);
            if (key?.length === 1) control.title += '（' + key + '）';
            node('span', label, control);
            common.append(control);
        }
        trackPastePhoto(this, overlay);
        const tabs = node('div', null, actions); tabs.className = 'image-edit-toolbar-tabs'; tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', '画像編集のカテゴリ');
        for (const [key, label, icon, title] of toolbarCategories) {
            const tab = button(tabs, null, () => this.setImageEditToolbarCategory(key));
            tab.innerHTML = `<i class="fa-solid ${icon}" aria-hidden="true"></i><span>${label}</span>`;
            tab.id = `image-edit-tab-${key}`; tab.dataset.editorCategory = key; tab.title = title;
            tab.setAttribute('role', 'tab'); tab.setAttribute('aria-controls', 'image-edit-tool-panel');
        }
        tabs.addEventListener('keydown', event => {
            const current = event.target.closest('[role="tab"]');
            if (!current || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
            event.preventDefault();
            const buttons = [...tabs.children], index = buttons.indexOf(current);
            const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
            buttons[next].click(); buttons[next].focus({ preventScroll: true });
        });
        bar.id = 'image-edit-tool-panel'; bar.setAttribute('role', 'tabpanel');
        // Keep the existing controls and handlers intact; only their visibility changes.
        const rules = [
            ['.shift-photo-compare-blank-background-controls', 'background'],
            ['.shift-photo-compare-wallpaper-btn, .shift-photo-compare-wallpaper-clear, .shift-photo-compare-fill-color, .shift-photo-compare-fill-presets', 'text background'],
            ['.shift-photo-compare-callout-text-color, .shift-photo-compare-callout-text-presets, .shift-photo-compare-font, .shift-photo-compare-text, .shift-photo-compare-number-reset', 'text'],
            ['.shift-photo-compare-image-ocr-btn, .shift-photo-compare-animation-auto-order-btn, .shift-photo-compare-animation-play-btn, .shift-photo-compare-export, .shift-photo-compare-copy-all, .shift-photo-compare-export-one', 'output'],
            ['.shift-photo-compare-video-insert-btn, .shift-photo-compare-brush-size, .shift-photo-compare-image-cutout, .shift-photo-compare-image-ratio-reset, .shift-photo-compare-aspect-lock', 'image'],
            ['.shift-photo-compare-polyline-snap-toggle, .shift-photo-compare-dashed', 'draw'],
            ['.shift-photo-compare-outline, .shift-photo-compare-inner-outline, .shift-photo-compare-symbol-preset, .shift-photo-compare-mark-color-presets', 'draw text']
        ];
        for (const control of bar.children) {
            const mode = control.dataset.markMode;
            control.dataset.editorCategories = (mode && this.getImageEditToolbarCategoryForMode(mode))
                || rules.find(([selector]) => control.matches(selector))?.[1] || 'draw text image';
        }
        const sample = overlay.querySelector('.shift-photo-compare-sample-inline');
        if (sample) { sample.dataset.editorCategories = 'draw text'; bar.append(sample); }
        this.initializeImageDrawingTools(overlay, bar);
        this.initializePhotoSelectionTools(overlay);
        this.initializePhotoAppearance(overlay);
        this.initializePhotoDrawingEffects(overlay);
        this.setImageEditToolbarCategory('draw', { follow: true });
    };

    P.setImageEditToolbarCategory = function (category, { follow = false } = {}) {
        const context = this._shiftPhotoCompareContext, overlay = document.getElementById('shift-photo-compare-overlay');
        if (!context || context._saving || context._imageComparison || !overlay?.classList.contains('image-edit-categorized') || !toolbarCategories.some(([key]) => key === category)) return;
        if (!follow && this._shiftPhotoCompareMarkMode !== 'move') this.setShiftPhotoCompareMarkModeDirect('move');
        if (!follow) {
            this.cancelShiftPhotoCompareEyedropper?.();
            this.hideShiftPhotoComparePlacementPreview?.();
            this.clearShiftPhotoCompareImageBrushMode?.({ silent: true });
        }
        const backgroundPanel = document.getElementById('shift-photo-compare-blank-bg-panel');
        if (category !== 'background' && backgroundPanel?.matches(':popover-open')) backgroundPanel.hidePopover();
        context.toolbarCategory = category;
        overlay.dataset.editorCategory = category;
        const bar = overlay.querySelector('.shift-photo-compare-markbar');
        const mode = this._shiftPhotoCompareSelectedMark?.dataset.mode || this._shiftPhotoCompareMarkMode;
        context.arrangeDrawingTools?.(category === 'draw', mode);
        context.photoAppearance?.layout();
        for (const control of bar.children) {
            control.classList.toggle('image-edit-category-hidden', !String(control.dataset.editorCategories || '').split(' ').includes(category));
        }
        this.updateImageDrawingTools();
        bar.setAttribute('aria-labelledby', `image-edit-tab-${category}`);
        overlay.querySelectorAll('[data-editor-category]').forEach(tab => {
            if (tab === overlay) return;
            const active = tab.dataset.editorCategory === category;
            tab.setAttribute('aria-selected', String(active)); tab.tabIndex = active ? 0 : -1;
        });
        overlay.querySelector('.shift-photo-compare-recent-images')?.classList.toggle('image-edit-category-hidden', category !== 'image');
    };

    P.followImageEditToolbarMode = function (mode) {
        const category = this.getImageEditToolbarCategoryForMode(mode);
        if (category) this.setImageEditToolbarCategory(category, { follow: true });
    };

    P.getImageEditDocumentKey = function (context = this._shiftPhotoCompareContext) {
        if (!context) return '';
        if (context.photoManagerBlankEditItemId) return `blank:${context.photoManagerBlankEditItemId}`;
        if (context.imageEditKey) return context.imageEditKey;
        if (context.source === 'guide') return `guide:${document.getElementById('g-h-id')?.value || context.animationTimelineStorageKey}`;
        const notebook = this._editingShiftNotebook;
        if (context.row && notebook) return `notebook:${notebook.dateStr}:${notebook.shift}:${context.row.dataset.shiftRowId || context.animationTimelineStorageKey}`;
        return `${context.source}:${context.animationTimelineStorageKey}`;
    };

    P.captureImageEditSnapshot = function (initial = false) {
        this.clearShiftPhotoComparePalettePreview?.();
        const context = this._shiftPhotoCompareContext;
        if (!context) return null;
        if (context._imageComparison) return clone(context._imageComparison);
        const overlay = document.getElementById('shift-photo-compare-overlay');
        // At open the images may still be decoding. Preserve the coordinate system that the saved marks used.
        const initialMarks = (measured, stored) => measured.map((mark, i) => {
            const saved = stored?.[i];
            return saved?.wrapWidth > 0 && saved.wrapHeight > 0 ? { ...mark, ...saved } : mark;
        });
        const wraps = Array.from(overlay.querySelectorAll('.shift-photo-compare-image-wrap')).map(wrap => {
            const photoIndex = Number(wrap.dataset.photoIndex), photo = context.photos[photoIndex] || {};
            const attachmentKey = photo.attachmentKey ?? photo.previewItem?.dataset.shiftPhotoKey;
            const marks = this.addShiftPhotoCompareImageCoordinates(this.readShiftPhotoCompareMarksFromWrap(wrap), wrap);
            return { photoIndex, sourceIndex: photo.index ?? photoIndex,
                ...(attachmentKey == null ? {} : { attachmentKey: String(attachmentKey) }),
                src: wrap.querySelector(':scope > img')?.src || photo.src || '', caption: photo.caption || '',
                isBlankBase: !!photo.isBlankBase, blankBaseColor: photo.blankBaseColor || '',
                blankBaseGradient: photo.blankBaseGradient || null,
                marks: initial ? initialMarks(marks, photo.marks) : marks };
        });
        const layer = overlay.querySelector('.shift-photo-compare-global-layer');
        const globalMarks = layer ? this.readShiftPhotoCompareMarksFromWrap(layer) : [];
        return clone({ version: 1, wraps, globalMarks: initial
            ? initialMarks(globalMarks, this.getShiftPhotoCompareInitialGlobalMarks(context.row, context)) : globalMarks });
    };

    P.getImageEditVersions = function (context = this._shiftPhotoCompareContext) {
        const key = this.getImageEditDocumentKey(context);
        return (Array.isArray(store.activeData.imageEditVersions) ? store.activeData.imageEditVersions : []).filter(v => v.documentKey === key && v.snapshot?.version === 1);
    };

    P.addImageEditVersion = function (snapshot, kind, context = this._shiftPhotoCompareContext) {
        if (!snapshot || !context || context.departmentId !== store.data.currentDepartmentId) return null;
        const key = this.getImageEditDocumentKey(context), signature = JSON.stringify(snapshot);
        const versions = Array.isArray(store.activeData.imageEditVersions) ? store.activeData.imageEditVersions : [];
        const previous = versions.filter(v => v.documentKey === key).at(-1);
        if (previous && JSON.stringify(previous.snapshot) === signature) return previous;
        const version = { id: store.generateId(), documentKey: key, kind, createdAt: new Date().toISOString(), snapshot: clone(snapshot) };
        const same = versions.filter(v => v.documentKey === key).slice(-9);
        store.activeData.imageEditVersions = [...versions.filter(v => v.documentKey !== key), ...same, version].slice(-100);
        return version;
    };

    P.rememberImageEditStart = function (context = this._shiftPhotoCompareContext) {
        if (!context?._imageStart || context._imageStartRemembered || context._applyingImageSnapshot || context._imageComparison) return;
        if (JSON.stringify(this.captureImageEditSnapshot()) === JSON.stringify(context._imageStart)) return;
        this.addImageEditVersion(context._imageStart, 'start', context); context._imageStartRemembered = true;
    };

    P.setImageEditSaveStatus = function (state, context = this._shiftPhotoCompareContext) {
        if (!context || context !== this._shiftPhotoCompareContext) return;
        context.imageSaveState = state;
        const status = document.getElementById('image-edit-save-status');
        if (status) { status.dataset.state = state; status.textContent = ({ ready: '編集開始時の状態', saving: '保存中…', saved: '保存済み', failed: '保存失敗・再保存できます', changed: '未保存の変更あり' })[state] || state; }
    };

    P.trackImageEditSave = function (result, context = this._shiftPhotoCompareContext) {
        if (!result || typeof result.then !== 'function' || !context) return result;
        context.imagePendingSaves ||= new Set();
        const pending = Promise.resolve(result); context.imagePendingSaves.add(pending);
        this.setImageEditSaveStatus('saving', context);
        // Attach a rejection handler even when a pointer event initiates the autosave.
        pending.then(() => {
            context.imagePendingSaves.delete(pending);
            if (!context.imagePendingSaves.size) this.setImageEditSaveStatus('saved', context);
        }, () => { context.imagePendingSaves.delete(pending); this.setImageEditSaveStatus('failed', context); });
        return pending;
    };

    P.initializeImageEditWorkspace = function (options = {}) {
        const context = this._shiftPhotoCompareContext, overlay = document.getElementById('shift-photo-compare-overlay');
        if (!context || !overlay) return;
        context.departmentId = store.data.currentDepartmentId;
        context.imageEditKey = options.imageEditKey || (String(context.source).startsWith('photoManagerBlank') && !context.photoManagerBlankEditItemId ? `blank-session:${store.generateId()}` : '');
        context._imageStart = this.captureImageEditSnapshot(true);
        context.imagePendingSaves ||= new Set();
        this._shiftPhotoCompareRedoStack = [];
        const originalSync = context.onSync;
        context.onSync = current => {
            if (current._applyingImageSnapshot || current._imageComparison || current._disposed) return;
            if (current.departmentId !== store.data.currentDepartmentId) throw Error('部署が変わったため画像を保存できません。元の部署に戻してください。');
            this.rememberImageEditStart(current);
            this.setImageEditSaveStatus('changed', current);
            current.studio?.changed();
            if(current.peel?.size())current.peel.restore();
            current.drawingDraft?.schedule();
            return this.trackImageEditSave(originalSync?.(current), current);
        };
        const undo = overlay.querySelector('.shift-photo-compare-undo');
        const redo = document.createElement('button'); redo.type = 'button'; redo.className = 'shift-photo-compare-redo';
        redo.innerHTML = '<i class="fa-solid fa-rotate-right"></i>'; redo.title = 'やり直す（Ctrl+Y / Ctrl+Shift+Z）'; redo.setAttribute('aria-label', 'やり直す'); redo.onclick = () => this.redoShiftPhotoCompareMarkChange();
        undo?.after(redo);
        const group = node('div', null, overlay.querySelector('.shift-photo-compare-header-actions')); group.className = 'image-edit-workspace-tools';
        const compare = button(group, '編集前と比較', () => this.toggleImageEditComparison()); compare.id = 'image-edit-compare'; compare.setAttribute('aria-pressed', 'false');
        const versions = button(group, '保存した版', () => this.openImageEditVersions()); versions.id = 'image-edit-versions';
        const checkOutput = button(group, '保存前チェック', () => context.openAnnotation?.('preflight'));
        checkOutput.className='pw-output-check';
        checkOutput.title='保存前チェック　文字・はみ出し・背景との見分けやすさ';
        checkOutput.setAttribute('aria-label','保存前チェック');
        const status = node('span', null, group); status.id = 'image-edit-save-status'; status.setAttribute('role', 'status');
        this.setImageEditSaveStatus('ready', context); this.updateShiftPhotoCompareUndoButton();
        this.initializeImageEditToolbar();
        this.installPhotoDrafts?.(context,overlay);
    };

    P.applyImageEditSnapshot = function (snapshot, preview = false, recordUndo = false) {
        const context = this._shiftPhotoCompareContext, overlay = document.getElementById('shift-photo-compare-overlay');
        if (!context || !overlay || snapshot?.version !== 1 || !Array.isArray(snapshot.wraps)) throw Error('復元できる編集データがありません。');
        if (context.departmentId !== store.data.currentDepartmentId) throw Error('部署が変わったため復元できません。');
        const views = [...overlay.querySelectorAll('.shift-photo-compare-image-wrap')].map(wrap => {
            const index = Number(wrap.dataset.photoIndex), photo = context.photos[index];
            return { wrap, index, photo, img: wrap.querySelector(':scope > img'),
                key: photo.attachmentKey ?? photo.previewItem?.dataset.shiftPhotoKey };
        });
        const changed = '写真の構成が変わったか、元の写真を特定できないため、この版は復元できません。';
        if (views.length !== snapshot.wraps.length) throw Error(changed);
        const used = new Set();
        const bindings = snapshot.wraps.map(saved => {
            const matches = views.filter(v => (saved.attachmentKey == null || v.key != null && saved.attachmentKey === String(v.key))
                && (saved.isBlankBase && v.photo.isBlankBase || saved.src === v.img.src));
            // Old saved versions have no attachment keys. Identical sources are ambiguous across sessions.
            const view = matches.length === 1 ? matches[0] : !recordUndo && matches.find(v => v.index === saved.photoIndex);
            if (!view || used.has(view)) throw Error(changed);
            used.add(view);
            return { saved, ...view };
        });
        let global = this.parseShiftPhotoCompareMarks(JSON.stringify(snapshot.globalMarks || []));
        if (global.length && bindings.some(({ saved, photo, index }) => saved.sourceIndex == null
            ? saved.photoIndex !== index : saved.sourceIndex !== (photo.index ?? index))) {
            if (bindings.some(({ saved }) => !Number.isInteger(saved.sourceIndex))) throw Error(changed);
            if (global.some(mark => mark.anchorPhotoIndex == null && mark.mosaicPhotoIndex == null)) {
                throw Error('写真の順序が変わったため、写真をまたぐ注記を元の位置に復元できません。');
            }
            const oldKeys = Object.fromEntries(bindings.map(({ saved }) => [saved.sourceIndex, saved.sourceIndex]));
            const newKeys = Array.from({ length: Math.max(...bindings.map(b => b.photo.index ?? b.index)) + 1 }, () => null);
            for (const { saved, photo, index } of bindings) newKeys[photo.index ?? index] = saved.sourceIndex;
            global = this.remapNotebookPhotoMarks(global, oldKeys, newKeys);
        }
        if (recordUndo) this.pushShiftPhotoCompareUndo();
        context.captionUndoInput = null;
        context._applyingImageSnapshot = true;
        try {
            const display = [...context.photos];
            for (const { saved, photo, index, wrap, img } of bindings) {
                const marks = this.parseShiftPhotoCompareMarks(JSON.stringify(saved.marks || []));
                if (saved.isBlankBase && img.src !== saved.src) img.src = saved.src;
                wrap.querySelector('.shift-photo-compare-mark-layer').innerHTML = marks.map(mark => this.getShiftPhotoCompareMarkHtml(mark)).join('');
                const metadata = preview ? { ...photo } : photo;
                // A drawing-only undo must keep the current labels and photo viewport.
                if ((metadata.caption || '') !== (saved.caption || '')) {
                    metadata.caption = saved.caption || '';
                    this.updateShiftPhotoComparePhotoPairMeta(metadata);
                }
                display[index] = metadata;
                if (!preview) {
                    photo.marks = marks;
                    if (saved.isBlankBase) Object.assign(photo, { src: saved.src, blankBaseColor: saved.blankBaseColor || '', blankBaseGradient: saved.blankBaseGradient || null });
                    if (photo.previewItem) {
                        const caption = photo.previewItem.querySelector('.shift-photo-caption');
                        if (caption) caption.value = photo.caption;
                        photo.previewItem.dataset.shiftPhotoMarks = JSON.stringify(this.compactShiftPhotoCompareMarkImages(marks));
                    }
                }
            }
            const layer = overlay.querySelector('.shift-photo-compare-global-layer');
            if (layer) layer.innerHTML = global.map(mark => this.getShiftPhotoCompareMarkHtml(mark)).join('');
            this.arrangeShiftPhotoCompareFigures(display);
            for (const { wrap, img } of bindings) {
                const project = () => this.applyShiftPhotoCompareResponsiveImageMarks(wrap);
                if (img.complete && img.naturalWidth) project();
                else img.addEventListener('load', project, { once: true });
            }
            if (!preview) {
                context.globalMarks = global;
                const blank = snapshot.wraps.find(p => p.isBlankBase);
                if (blank) for (const input of overlay.querySelectorAll('.shift-photo-compare-blank-bg-color input')) input.value = blank.blankBaseColor || '#ffffff';
                this.refreshShiftPhotoCompareBlankBackgroundControls?.();
                if (context.row) context.row.dataset.shiftPhotoGlobalMarks = JSON.stringify(this.compactShiftPhotoCompareMarkImages(global));
            }
            this.selectShiftPhotoCompareMark(null); this.refreshShiftPhotoCompareMarkList(); this.updateShiftPhotoCompareMiniToolbar();
            this.restoreShiftPhotoCompareAnimationEndGhosts?.(overlay);
        } finally { context._applyingImageSnapshot = false; }
        if (!preview) {
            context.onSync?.(context);
            if (context.row) this.trackImageEditSave(this.autoSaveShiftNotebook(true), context);
            if (context.source === 'guide') this.trackImageEditSave(this.autoSaveGuideDraftFromModal?.(), context);
            this.updateShiftPhotoCompareUndoButton();
        }
    };

    P.setImageEditReadOnly = function (active) {
        const overlay = document.getElementById('shift-photo-compare-overlay'); if (!overlay) return;
        if (active) {
            this._shiftPhotoCompareContext?.photoAppearance?.close();
            this.toggleShiftPhotoComparePickerPalette(false);
            document.getElementById('shift-photo-compare-blank-bg-panel')?.hidePopover();
            document.getElementById('image-draw-details')?.hidePopover();
        }
        for (const element of overlay.querySelectorAll('.shift-photo-compare-markbar, .image-edit-common-tools, .image-edit-toolbar-tabs, .shift-photo-compare-grid, .shift-photo-compare-mini-toolbar, .photo-selection-strip, .shift-photo-compare-mark-list')) element.inert = active;
        overlay.classList.toggle('image-edit-readonly', active);
    };

    P.toggleImageEditComparison = function () {
        const context = this._shiftPhotoCompareContext; if (!context || context._saving) return;
        context.cancelDrawing?.();
        const compare = document.getElementById('image-edit-compare');
        if (context._imageComparison) {
            const current = context._imageComparison; context._imageComparison = null;
            this.applyImageEditSnapshot(current, true); this.setImageEditReadOnly(false);
            if (compare) { compare.textContent = '編集前と比較'; compare.setAttribute('aria-pressed', 'false'); }
        } else {
            context._imageComparison = this.captureImageEditSnapshot();
            this.applyImageEditSnapshot(context._imageStart, true); this.setImageEditReadOnly(true);
            if (compare) { compare.textContent = '編集中の画像に戻る'; compare.setAttribute('aria-pressed', 'true'); }
        }
    };

    P.redoShiftPhotoCompareMarkChange = function () {
        const context = this._shiftPhotoCompareContext;
        if (!context || context._saving || context._imageComparison) return;
        if (context.cancelDrawing) return context.cancelDrawing();
        const snapshot = this._shiftPhotoCompareRedoStack?.pop(); if (!snapshot) return;
        this._shiftPhotoCompareUndoStack.push(this.getShiftPhotoCompareSnapshot());
        this.restoreShiftPhotoCompareSnapshot(snapshot); this.showShiftPhotoCompareActionMessage('やり直しました。');
    };

    P.openImageEditVersions = function () {
        const context = this._shiftPhotoCompareContext; if (!context || context._saving) return;
        if (context._imageComparison) this.toggleImageEditComparison();
        const dialog = node('dialog', null, document.body); dialog.className = 'image-edit-dialog';
        node('h3', '保存した版から復元', dialog);
        node('p', '画像ごとに直近10版、部署全体で100版まで保持します。復元も「元に戻す」で取り消せます。', dialog);
        const list = node('div', null, dialog); list.className = 'image-edit-version-list';
        const error = node('p', null, dialog); error.setAttribute('role', 'alert');
        const restore = snapshot => {
            if (this._shiftPhotoCompareContext !== context || context._saving) return;
            try { this.applyImageEditSnapshot(snapshot, false, true); dialog.close(); this.showShiftPhotoCompareActionMessage('選んだ版に復元しました。保存ボタンで保存状態を確認できます。'); }
            catch (e) { error.textContent = e.message; }
        };
        button(list, '今回の編集開始時に戻す', () => restore(context._imageStart));
        for (const entry of [...this.getImageEditVersions(context)].reverse()) {
            const row = node('div', null, list); row.className = 'image-edit-version';
            node('span', `${new Date(entry.createdAt).toLocaleString('ja-JP')} · ${entry.kind === 'start' ? '編集開始時' : '保存した版'}`, row);
            button(row, 'この版に戻す', () => restore(entry.snapshot));
        }
        if (!this.getImageEditVersions(context).length) node('p', '保存した版はまだありません。編集・保存するとここに表示します。', list);
        button(dialog, '閉じる', () => dialog.close()); dialog.addEventListener('close', () => dialog.remove(), { once: true }); dialog.showModal();
    };

    P.persistImageEditor = async function (context) {
        if (context.departmentId !== store.data.currentDepartmentId) throw Error('部署が変わったため画像を保存できません。');
        const pending = [...(context.imagePendingSaves || [])];
        if (context.row) pending.push(this.autoSaveShiftNotebook(true));
        const sync = context.onSync?.(context); if (sync?.then) pending.push(sync);
        if (context.source === 'guide') pending.push(this.autoSaveGuideDraftFromModal?.());
        await Promise.all(pending);
        if (String(context.source).startsWith('photoManagerBlank')) {
            const oldKey = this.getImageEditDocumentKey(context);
            await this.syncPhotoManagerBlankEditFromCompare(context, { throwOnError: true });
            const newKey = this.getImageEditDocumentKey(context);
            if (oldKey !== newKey) for (const v of store.activeData.imageEditVersions || []) if (v.documentKey === oldKey) v.documentKey = newKey;
        }
        const snapshot = this.captureImageEditSnapshot();
        const previousVersions = store.activeData.imageEditVersions;
        this.rememberImageEditStart(context);
        this.addImageEditVersion(snapshot, 'saved', context);
        const stagedVersions = store.activeData.imageEditVersions;
        try { await store.save({ discardQueuedOnFailure: true }); }
        catch (error) {
            if (store.activeData.imageEditVersions === stagedVersions) store.activeData.imageEditVersions = previousVersions || [];
            throw error;
        }
    };

    P.createImageExportBlob = async function (source, settings) {
        const maxSide = [1280, 1920, 2560, 3200].includes(Number(settings.maxSide)) ? Number(settings.maxSide) : 1920;
        const scale = Math.min(1, maxSide / Math.max(source.width, source.height));
        const canvas = document.createElement('canvas'); canvas.width = Math.max(1, Math.round(source.width * scale)); canvas.height = Math.max(1, Math.round(source.height * scale));
        const context = canvas.getContext('2d'), jpeg = settings.format === 'jpeg';
        if (jpeg) { context.fillStyle = '#ffffff'; context.fillRect(0, 0, canvas.width, canvas.height); }
        context.imageSmoothingEnabled = true; context.imageSmoothingQuality = 'high'; context.drawImage(source, 0, 0, canvas.width, canvas.height);
        const quality = Math.min(1, Math.max(.4, Number(settings.quality) || .9));
        const blob = await new Promise((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(Error('画像を出力できませんでした。')), jpeg ? 'image/jpeg' : 'image/png', quality));
        return { blob, width: canvas.width, height: canvas.height, extension: jpeg ? 'jpg' : 'png' };
    };

    P.openImageExportDialog = function (sources, title = '画像', { compareCaptions = false } = {}) {
        if (!sources.length) return;
        const dialog = node('dialog', null, document.body); dialog.className = 'image-edit-dialog image-export-dialog';
        node('h3', '画像を書き出す', dialog); node('p', `${title} · ${sources.length}枚${sources.length > 1 ? '（ZIPでまとめて保存）' : ''}`, dialog);
        const fields = node('div', null, dialog); fields.className = 'image-export-fields';
        const select = (label, options) => { const l = node('label', label, fields), input = node('select', null, l); input.setAttribute('aria-label', label); for (const [value, text] of options) input.add(new Option(text, value)); return input; };
        let saved = {}; try { saved = JSON.parse(localStorage.getItem('maintenance-image-export-settings') || '{}'); } catch {}
        const format = select('形式', [['png','PNG（透過を保持）'],['jpeg','JPEG（白背景）']]); format.value = saved.format === 'jpeg' ? 'jpeg' : 'png';
        const size = select('長辺の上限', [1280,1920,2560,3200].map(n => [String(n),`${n} px`])); size.value = String([1280,1920,2560,3200].includes(saved.maxSide) ? saved.maxSide : 1920);
        const qualityLabel = node('label', 'JPEG画質 ', fields), quality = node('input', null, qualityLabel); quality.type = 'range'; quality.min = '40'; quality.max = '100'; quality.step = '5'; quality.value = String(Math.max(40, Math.min(100, Number(saved.quality) * 100 || 90))); quality.setAttribute('aria-label', 'JPEG画質');
        const qualityValue = node('output', null, qualityLabel);
        const page = select('プレビューする画像', sources.map((s, i) => [String(i),s.name || `画像${i + 1}`])); page.parentElement.hidden = sources.length < 2;
        let captions;
        if (compareCaptions) {
            const label = node('label', null, fields);
            captions = node('input', null, label);
            captions.type = 'checkbox'; captions.checked = saved.includeCompareCaptions === true;
            label.append('Before／After・写真メモを含める');
        }
        node('p', '元画像より拡大しません。PNGは透過を保持し、JPEGは透明部分を白くします。', dialog);
        const preview = node('div', null, dialog); preview.className = 'image-export-preview'; const image = node('img', null, preview); image.alt = '書き出す画像のプレビュー';
        const status = node('p', 'プレビューを準備しています…', dialog); status.setAttribute('role', 'status');
        const error = node('p', null, dialog); error.setAttribute('role', 'alert');
        const footer = node('div', null, dialog); footer.className = 'image-edit-dialog-actions';
        let generation = 0, url = '', rendered = null, busy = false, closed = false, cached = null;
        const settings = () => ({
            format: format.value, maxSide: Number(size.value), quality: Number(quality.value) / 100,
            ...(captions && { includeCompareCaptions: captions.checked })
        });
        const getCanvas = async (index, chosen) => {
            if (cached?.index === index && cached.captions === chosen.includeCompareCaptions) return cached.promise;
            const entry = { index, captions: chosen.includeCompareCaptions };
            cached = entry;
            entry.promise = Promise.resolve().then(() => sources[index].render(chosen)).then(canvas => {
                if (!canvas) throw Error('画像を読み込めませんでした。');
                return canvas;
            });
            try { return await entry.promise; }
            catch (error) { if (cached === entry) cached = null; throw error; }
        };
        const close = button(footer, '閉じる', () => { if (!busy) dialog.close(); });
        const download = button(footer, sources.length > 1 ? `${sources.length}枚をZIP保存` : '画像を保存', async () => {
            if (busy || !rendered) return;
            busy = true; error.textContent = ''; const controls = [...dialog.querySelectorAll('button,input,select')]; controls.forEach(c => c.disabled = true);
            try {
                const files = [], used = new Set(), chosen = settings();
                for (let i = 0; i < sources.length; i++) {
                    status.textContent = `${i + 1}/${sources.length}枚を準備しています…`;
                    const output = i === Number(page.value) ? rendered : await this.createImageExportBlob(await getCanvas(i, chosen), chosen);
                    const base = String(sources[i].name || `画像${i + 1}`).replace(/\.[a-z0-9]{2,5}$/i, '').replace(/[\\/:*?"<>|]/g, '_');
                    const name = this.getPhotoManagerUniqueExportFileName(`${base}.${output.extension}`, used);
                    if (sources.length === 1) this.downloadPhotoManagerBlob(output.blob, name);
                    else files.push({ name, bytes: new Uint8Array(await output.blob.arrayBuffer()) });
                }
                if (files.length) this.downloadPhotoManagerBlob(this.createPhotoManagerZipBlob(files), `画像_${this.getLocalDateString()}.zip`);
                try { localStorage.setItem('maintenance-image-export-settings', JSON.stringify({ ...saved, ...chosen })); } catch {}
                status.textContent = 'ダウンロードを開始しました。';
            } catch (e) { error.textContent = e.message || String(e); }
            finally { busy = false; controls.forEach(c => c.disabled = false); quality.disabled = format.value !== 'jpeg'; }
        });
        const update = async () => {
            const ticket = ++generation; rendered = null; download.disabled = true; error.textContent = ''; status.textContent = 'プレビューを更新しています…';
            quality.disabled = format.value !== 'jpeg'; qualityValue.textContent = `${quality.value}%`; const chosen = settings(), index = Number(page.value);
            try {
                const output = await this.createImageExportBlob(await getCanvas(index, chosen), chosen);
                if (closed || ticket !== generation) return;
                if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(output.blob); image.src = url; rendered = output;
                status.textContent = `${output.width} × ${output.height} px · ${this.formatPhotoManagerBytes(output.blob.size)}${sources.length > 1 ? '（選択中の1枚）' : ''}`; download.disabled = false;
            } catch (e) { if (!closed && ticket === generation) { status.textContent = ''; error.textContent = e.message || String(e); } }
        };
        for (const input of [format,size,quality,page,captions].filter(Boolean)) input.oninput = update;
        dialog.addEventListener('cancel', e => { if (busy) e.preventDefault(); });
        dialog.addEventListener('close', () => { closed = true; generation++; if (url) URL.revokeObjectURL(url); cached = null; dialog.remove(); }, { once: true });
        dialog.showModal(); update(); return dialog;
    };

    P.openPhotoManagerExportSettings = function (items) {
        return this.openImageExportDialog(items.map((item, index) => ({ name: this.getPhotoManagerName(item) || item.defaultName || `画像${index + 1}`, render: async () => {
            if (this.getPhotoManagerExportMode() === 'withMarks' && item.annotated) {
                const src = await this.renderPhotoManagerImageWithMarks(item, 3200); const img = await this.loadPhotoManagerImage(src);
                const canvas = document.createElement('canvas'); canvas.width = img.naturalWidth; canvas.height = img.naturalHeight; canvas.getContext('2d').drawImage(img, 0, 0); return canvas;
            }
            const img = await this.loadPhotoManagerImage(item.src), ratio = Math.min(1,3200/Math.max(img.naturalWidth,img.naturalHeight));
            const canvas = document.createElement('canvas'); canvas.width = Math.max(1,Math.round(img.naturalWidth*ratio)); canvas.height = Math.max(1,Math.round(img.naturalHeight*ratio)); canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height); return canvas;
        }})), '写真管理');
    };
})();
