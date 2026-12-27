// Appearance of the drawings currently selected in the photo editor.
(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    const normalize = n => ((n % 360) + 360) % 360;
    const angleText = n => String(normalize(Math.round(n * 10) / 10).toFixed(1)).replace(/\.0$/, '');
    const validColor = value => /^#[a-f\d]{6}$/i.test(value || '');
    const editable = c => c && !c._saving && !c._imageComparison && !c._closing && !c.cancelDrawing;
    const pct = state => Math.round(state.stroke * 100);

    // Keep per-mark values unless a field is explicitly changed. This matters for mixed selections.
    P.photoAppearanceChanges = function (model, edits) {
        const rotation = Number.isFinite(edits.rotation) ? edits.rotation % 360 : 0;
        const styles = model.states.map(state => {
            const style = {};
            if (validColor(edits.color) && state.color !== edits.color.toLowerCase()) style.color = edits.color.toLowerCase();
            const requested = edits.strokeDelta ? pct(state) + edits.strokeDelta : edits.stroke;
            if (Number.isFinite(requested)) {
                const stroke = clamp(Math.round(requested), ...this.getShiftPhotoCompareStrokeLimits([state.mode])) / 100;
                if (stroke !== state.stroke) style.stroke = stroke;
            }
            return style;
        });
        return { rotation, styles, changed: Math.abs(rotation) > 1e-6 || styles.some(s => Object.keys(s).length > 0) };
    };

    P.applyPhotoAppearance = function (model, changes) {
        if (changes.rotation) this.rotatePhotoSelection(model, changes.rotation);
        for (const [i, state] of model.states.entries()) {
            const fields = changes.styles[i];
            if (Object.keys(fields).length) this.applyShiftPhotoCompareSettingsToMark(state.mark, fields);
        }
    };

    P.editPhotoAppearance = function (edits, repeat = false) {
        const context = this._shiftPhotoCompareContext;
        if (!editable(context) || this._shiftPhotoCompareMarkMode !== 'move') return false;
        const marks = this.getShiftPhotoCompareSelectedMarks();
        if (!this.isPhotoDrawingSelection(marks)) return false;
        const model = this.getPhotoSelectionModel(marks);
        if (!model) return false;
        const changes = this.photoAppearanceChanges(model, edits);
        if (!changes.changed) return false;
        if(changes.rotation&&this.photoEditDenied?.(model.states,'a')){
            if(!changes.styles.some(s=>Object.keys(s).length))return false;
            changes.rotation=0;
        }
        const action = Object.keys(edits).join(',');
        const previous = context.appearanceKeyStep;
        const grouped = repeat && previous?.action === action && marks.length === previous.marks.length &&
            marks.every((mark, i) => mark === previous.marks[i]) && previous.entry === this._shiftPhotoCompareUndoStack?.at(-1);
        const before = grouped ? null : this.getShiftPhotoCompareSnapshot();
        this.applyPhotoAppearance(model, changes);
        if(!changes.rotation){
            const color=changes.styles.find(s=>s.color)?.color,stroke=changes.styles.find(s=>s.stroke)?.stroke;
            if(color||stroke)model.workshop={kind:'style',color,stroke};
        }
        if (changes.styles.some(change => change.color)) this.rememberShiftPhotoComparePaletteColor(edits.color);
        this.syncPhotoSelectionSizes(model.states[0].mark);
        this.commitPhotoSelectionEdit(model, before);
        context.appearanceKeyStep = { action, marks, entry: this._shiftPhotoCompareUndoStack?.at(-1) };
        return true;
    };

    // Use the same positioning rule as the size popover. Keep the photo in view on portrait phones.
    P.positionPhotoSelectionPopup = function (overlay, pop, trigger) {
        const box = overlay.querySelector('.shift-photo-compare-selection-bounds')?.getBoundingClientRect();
        if (!box || !pop.matches(':popover-open')) return;
        const button = trigger.getBoundingClientRect();
        const height = pop.offsetHeight, width = pop.offsetWidth;
        const maxX = innerWidth - width - 12, maxY = innerHeight - height - 12;
        let left = clamp(button.left - 32, 12, maxX), top = clamp(button.bottom + 9, 12, maxY);
        const viewport = overlay.querySelector('.shift-photo-compare-viewport').getBoundingClientRect();
        if (viewport.left > width) {
            left = Math.max(12, (viewport.left - width) / 2);
            top = (innerHeight - height) / 2;
        } else if (box.left < left + width + 10 && box.right > left - 10 && box.top < top + height + 10 && box.bottom > top - 10) {
            if (box.right + 12 < maxX) left = box.right + 12;
            else if (box.left - width > 24) left = box.left - width - 12;
            else top = box.bottom + 16 <= maxY || innerHeight - box.bottom > box.top
                ? Math.min(maxY, box.bottom + 36) : Math.max(12, box.top - height - 48);
        }
        pop.style.left = left + 'px';
        pop.style.top = top + 'px';
    };

    P.initializePhotoAppearance = function (overlay) {
        const context = this._shiftPhotoCompareContext;
        const strip = overlay.querySelector('.photo-selection-strip');
        const actions = overlay.querySelector('.image-draw-actions');
        const details = overlay.querySelector('.image-draw-details');
        const ink = overlay.querySelector('.image-draw-ink');
        const quick = document.createElement('div');
        quick.className = 'photo-appearance-tools';
        quick.setAttribute('role', 'group');
        quick.setAttribute('aria-label', '選択した図形の回転と線');
        quick.hidden = true;
        const turnButton = (dir, label, icon) =>
            '<button type="button" data-turn="' + dir + '" aria-label="' + label + 'に90度回転" title="' + label +
            'に90°回転（Shiftで15°）"><i class="fa-solid fa-' + icon + '" aria-hidden="true"></i><small>90°</small></button>';
        quick.innerHTML = `
            <div class="photo-turn-buttons">
                ${turnButton(-1, '左', 'rotate-left')}
                <button type="button" data-adjust="angle" title="角度を指定（, と . で1°、Shiftで15°）" popovertarget="photo-appearance">
                    <span>0°</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i>
                </button>
                ${turnButton(1, '右', 'rotate-right')}
            </div>
            <button type="button" data-adjust="line" title="線の色と太さを調整（[ と ] で線幅を変更）" popovertarget="photo-appearance">
                <i class="photo-appearance-sample" aria-hidden="true"></i><span>線色・太さ</span><b></b>
                <i class="fa-solid fa-chevron-down" aria-hidden="true"></i>
            </button>`;
        const angleButton = quick.querySelector('[data-adjust="angle"]');
        const styleButton = quick.querySelector('[data-adjust="line"]');
        for (const button of quick.querySelectorAll('[data-turn]')) {
            button.onclick = e => this.editPhotoAppearance({ rotation: Number(button.dataset.turn) * (e.shiftKey ? 15 : 90) });
        }

        const pop = document.createElement('div');
        pop.id = 'photo-appearance';
        pop.className = 'photo-appearance';
        pop.setAttribute('popover', 'auto');
        pop.setAttribute('role', 'dialog');
        pop.setAttribute('aria-labelledby', 'photo-appearance-title');
        pop.innerHTML = `
            <header><strong id="photo-appearance-title">回転と線の設定</strong>
                <span class="photo-appearance-scope"></span>
                <button type="button" data-edit="cancel" aria-label="適用せず閉じる"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
            </header>
            <div class="photo-appearance-row">
                <label for="photo-angle-input">角度</label>
                <button type="button" data-shift="-15" aria-label="左に15度回転">−15°</button>
                <div class="photo-appearance-number"><input id="photo-angle-input" type="number" step="any" inputmode="decimal" required>°</div>
                <button type="button" data-shift="15" aria-label="右に15度回転">＋15°</button>
                <button type="button" data-edit="level" title="角度を0°に戻す">0°</button>
            </div>
            <input type="range" data-scale="angle" step="1" aria-label="角度を調整">
            <div class="photo-appearance-row">
                <label for="photo-line-hex">線の色</label>
                <input type="color" aria-label="カスタムの線色">
                <input id="photo-line-hex" type="text" autocomplete="off" spellcheck="false" maxlength="7" placeholder="複数色" aria-label="線の色コード">
                <span class="photo-appearance-demo"><i class="photo-appearance-sample" aria-hidden="true"></i></span>
            </div>
            <div class="photo-appearance-swatches" role="group" aria-label="線の色候補"></div>
            <div class="photo-appearance-row">
                <label for="photo-stroke-input">線幅</label>
                <button type="button" data-weight="50">細</button>
                <button type="button" data-weight="100">中</button>
                <button type="button" data-weight="180">太</button>
                <div class="photo-appearance-number"><input id="photo-stroke-input" type="number" inputmode="numeric" step="1" placeholder="混在">%</div>
            </div>
            <input type="range" data-scale="stroke" step="1" aria-label="線幅を調整">
            <div class="photo-appearance-error" role="status"></div>
            <footer>
                <button type="button" data-edit="reset" title="パネルを開いたときに戻す">変更を戻す</button>
                <button type="button" data-edit="cancel">キャンセル</button>
                <button type="button" data-edit="apply">適用</button>
            </footer>`;
        overlay.querySelector('.shift-photo-compare-panel').append(pop);
        const angle = pop.querySelector('#photo-angle-input'), turn = pop.querySelector('[data-scale="angle"]');
        const color = pop.querySelector('input[type="color"]'), hex = pop.querySelector('#photo-line-hex');
        const weight = pop.querySelector('#photo-stroke-input'), width = pop.querySelector('[data-scale="stroke"]');
        const colors = pop.querySelector('.photo-appearance-swatches');
        const apply = pop.querySelector('[data-edit="apply"]');
        const reset = pop.querySelector('[data-edit="reset"]');
        const scope = pop.querySelector('.photo-appearance-scope');
        const error = pop.querySelector('.photo-appearance-error');
        const sample = (parent, value, stroke) => {
            parent.classList.toggle('mixed-color', !value);
            parent.style.setProperty('--sample-color', value || '#94a3b8');
            parent.style.setProperty('--sample-width', clamp((stroke || 100) / 25, 1, 12) + 'px');
        };
        let session = null;
        const sameSelection = list => session && session.marks.length === list.length && list.every((mark, i) => mark === session.marks[i]);
        const close = () => {
            if (!pop.matches(':popover-open')) return false;
            pop.hidePopover();
            return true;
        };

        // Preview on disposable copies. Snapshots, exports and the undo stack still see the originals.
        const removePreview = () => {
            if (!session) return;
            cancelAnimationFrame(session.frame);
            session.frame = 0;
            session.preview?.states.forEach(state => state.mark.remove());
            session.model.states.forEach(({ mark }) => mark.classList.remove('photo-appearance-source'));
            overlay.classList.remove('photo-appearance-previewing');
            session.preview = null;
        };
        const preview = edits => {
            const { model } = session;
            const changes = this.photoAppearanceChanges(model, edits);
            if (!changes.changed) return removePreview();
            if (!session.preview) {
                const states = model.states.map(state => {
                    const copy = state.mark.cloneNode(true);
                    copy.classList.remove('selected');
                    copy.classList.add('photo-appearance-ghost');
                    copy.dataset.animationGhost = '1';
                    copy.dataset.drawingPreview = '1';
                    copy.inert = true;
                    copy.setAttribute('aria-hidden', 'true');
                    copy.removeAttribute('id');
                    copy.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
                    copy.removeAttribute('data-mark-list-index');
                    state.mark.after(copy);
                    state.mark.classList.add('photo-appearance-source');
                    return { ...state, mark: copy };
                });
                session.preview = { ...model, states, preview: true, pivot: this.getPhotoRotationPivot(model) };
                overlay.classList.add('photo-appearance-previewing');
            }
            const temp = session.preview;
            if (changes.rotation !== (temp.rotation || 0)) {
                this.rotatePhotoSelection(temp, changes.rotation);
                temp.rotation = changes.rotation;
            }
            for (const [i, state] of temp.states.entries()) {
                const color = changes.styles[i].color || state.color, stroke = changes.styles[i].stroke ?? state.stroke;
                const edits = {};
                if (color !== state.mark.dataset.color) edits.color = color;
                if (stroke !== Number(state.mark.dataset.stroke)) edits.stroke = stroke;
                if (Object.keys(edits).length) this.applyShiftPhotoCompareSettingsToMark(state.mark, edits);
            }
        };
        const refresh = hover => {
            if (!session) return;
            const { model, draft, initialColor, initialStroke } = session;
            const shown = hover || draft.color || initialColor, thickness = draft.stroke ?? initialStroke;
            sample(pop, shown, thickness);
            for (const b of colors.children) b.setAttribute('aria-pressed', String(b.dataset.ink === (draft.color || initialColor)));
            for (const b of pop.querySelectorAll('[data-weight]')) b.setAttribute('aria-pressed', String(Number(b.dataset.weight) === thickness));
            const dirty = this.photoAppearanceChanges(model, draft).changed;
            const message = !angle.validity.valid ? '角度は−360°から360°の間で入力してください'
                : !hex.validity.valid ? '線の色は #2563EB のように6桁で入力してください'
                : !weight.validity.valid ? `線幅は${weight.min}〜${weight.max}%の整数で入力してください` : '';
            if (error.textContent !== message) error.textContent = message;
            const valid = !message;
            reset.disabled = !dirty && valid;
            apply.disabled = !dirty || !valid;
            cancelAnimationFrame(session.frame);
            session.frame = requestAnimationFrame(() => {
                if (session) preview(hover ? { ...draft, color: hover } : draft);
            });
        };
        const initializeFields = () => {
            const { model, initialColor, initialStroke, group } = session;
            const first = model.states[0];
            session.draft = {};
            angle.value = group ? '0' : angleText(first.angle);
            angle.min = '-360'; angle.max = '360';
            turn.min = group ? '-180' : '0'; turn.max = group ? '180' : '360';
            turn.value = angle.value;
            pop.querySelector('label[for="photo-angle-input"]').textContent = group ? '回転量' : '角度';
            hex.setCustomValidity('');
            hex.value = initialColor ? initialColor.toUpperCase() : '';
            color.value = initialColor || first.color;
            const [min, max] = this.getShiftPhotoCompareStrokeLimits(model.states.map(state => state.mode));
            weight.min = width.min = min;
            weight.max = width.max = max;
            weight.title = width.title = `線幅 ${min}〜${max}%`;
            weight.required = initialStroke != null;
            weight.value = initialStroke ?? '';
            width.value = initialStroke ?? pct(first);
            removePreview();
            refresh();
        };
        const setAngle = (value, typing = false) => {
            if (!session) return;
            if (!typing) angle.value = String(value);
            if (angle.validity.valid) {
                const target = angle.valueAsNumber;
                session.draft.rotation = target - (session.group ? 0 : session.model.states[0].angle);
                turn.value = session.group ? (target === 180 ? 180 : normalize(target + 180) - 180)
                    : target === 360 ? 360 : normalize(target);
            }
            refresh();
        };
        turn.oninput = () => setAngle(turn.valueAsNumber);
        angle.oninput = () => setAngle(angle.valueAsNumber, true);
        pop.querySelector('[data-edit="level"]').onclick = () => setAngle(0);
        for (const b of pop.querySelectorAll('[data-shift]')) {
            b.onclick = () => {
                const v = (angle.valueAsNumber || 0) + Number(b.dataset.shift);
                setAngle(session.group ? normalize(v + 180) - 180 : angleText(v));
            };
        }
        const setWidth = (value, typing = false) => {
            if (!session) return;
            weight.required = true;
            if (!typing) weight.value = String(value);
            if (weight.validity.valid) {
                session.draft.stroke = value;
                width.value = value;
            }
            refresh();
        };
        weight.oninput = () => setWidth(weight.valueAsNumber, true);
        width.oninput = () => setWidth(width.valueAsNumber);
        for (const b of pop.querySelectorAll('[data-weight]')) b.onclick = () => setWidth(Number(b.dataset.weight));
        const setColor = (value, typing = false) => {
            if (!session) return;
            const next = value.startsWith('#') ? value : '#' + value;
            hex.setCustomValidity(validColor(next) ? '' : '6桁の色コードを入力してください');
            if (validColor(next)) {
                color.value = session.draft.color = next.toLowerCase();
                if (!typing) hex.value = next.toUpperCase();
            }
            refresh();
        };
        color.oninput = () => setColor(color.value);
        hex.oninput = () => setColor(hex.value.trim(), true);
        hex.onfocus = () => hex.select();
        const renderColors = () => {
            const palette = new Set([...this.getShiftPhotoCompareMarkColorPresetColors(),
                ...this.getShiftPhotoComparePaletteRecentColors(), '#ea580c','#9333ea','#0891b2','#db2777','#dc2626','#2563eb','#111827','#ffffff']);
            colors.replaceChildren();
            for (const value of [...palette].filter(validColor).slice(0, 8)) {
                const b = document.createElement('button');
                b.type = 'button'; b.title = value.toUpperCase();
                b.setAttribute('aria-label', '線の色 ' + b.title);
                b.dataset.ink = value.toLowerCase();
                b.style.setProperty('--ink', value);
                b.onclick = () => setColor(value);
                b.onpointerenter = e => { if (e.pointerType === 'mouse') refresh(b.dataset.ink); };
                b.onpointerleave = () => refresh();
                colors.append(b);
            }
        };

        pop.addEventListener('beforetoggle', e => {
            const open = e.newState === 'open';
            if (open) {
                const marks = this.getShiftPhotoCompareSelectedMarks();
                if (!editable(context) || this._shiftPhotoCompareMarkMode !== 'move' || !this.isPhotoDrawingSelection(marks)) {
                    e.preventDefault(); return;
                }
                const model = this.getPhotoSelectionModel(marks);
                if (!model) { e.preventDefault(); return; }
                this.clearShiftPhotoComparePalettePreview();
                context.hideSelectionExtras?.();
                const { states } = model, first = states[0];
                session = {
                    model, marks, group: states.length > 1, trigger: e.source || styleButton,
                    initialColor: states.every(s => s.color === first.color) ? first.color : null,
                    initialStroke: states.every(s => pct(s) === pct(first)) ? pct(first) : null
                };
                const locked = marks.length - states.length;
                scope.textContent = states.length + '件' + (locked ? '・ロック' + locked + '件を除く' : '');
                renderColors();
                initializeFields();
            } else {
                removePreview();
                session = null;
            }
            for (const b of [angleButton, styleButton]) b.setAttribute('aria-expanded', String(open));
        });
        pop.addEventListener('toggle', e => {
            if (e.newState !== 'open' || !session) return;
            this.positionPhotoSelectionPopup(overlay, pop, session.trigger);
            const input = session.trigger === angleButton ? (matchMedia('(pointer: coarse)').matches ? turn : angle) : width;
            input.focus({ preventScroll: true });
            if (input === angle) angle.select();
        });
        pop.addEventListener('keydown', e => {
            if (e.isComposing) return;
            e.stopPropagation();
            if (e.key === 'Enter' && e.target.matches('input:not([type=color])')) {
                e.preventDefault();
                apply.click();
            }
        });
        pop.querySelectorAll('[data-edit="cancel"]').forEach(b => b.onclick = close);
        reset.onclick = initializeFields;
        apply.onclick = () => {
            if (!session || !sameSelection(this.getShiftPhotoCompareSelectedMarks())) return close();
            const { draft } = session;
            close();
            this.editPhotoAppearance(draft);
            overlay.focus({ preventScroll: true });
        };

        // Reuse existing rows. On phones, placement settings remain available under 詳細.
        const desktop = matchMedia('(min-width: 1101px)');
        const landscape = ', (max-width: 1100px) and (max-height: 540px)';
        const narrow = matchMedia('(max-width: 610px)' + landscape);
        const tiny = matchMedia('(max-width: 420px)' + landscape);
        const compact = matchMedia('(max-width: 495px)' + landscape);
        const extra = actions.querySelector('.image-draw-extra');
        const placement = document.createElement('div');
        placement.className = 'photo-appearance-placement';
        details.querySelector('.image-draw-edit').before(placement);
        const controls = ['one-shot-toggle','global-target','snap-toggle'].map(key => overlay.querySelector('.shift-photo-compare-' + key));
        const layout = () => {
            const active = !quick.hidden && context.toolbarCategory === 'draw';
            if (!active && session) close();
            if (desktop.matches && quick.parentElement !== strip) strip.querySelector('.photo-selection-step').after(quick);
            if (!desktop.matches && quick.parentElement !== actions) actions.prepend(quick);
            if (context.toolbarCategory !== 'draw') return;
            const extraParent = active && compact.matches ? placement : actions;
            if (extra.parentElement !== extraParent) extraParent.append(extra);
            controls.forEach((control, i) => {
                const parent = active && (i === 2 ? tiny.matches : narrow.matches) ? placement : actions;
                if (control.parentElement !== parent) parent.append(control);
            });
        };
        const resize = () => {
            layout();
            if (!session) return;
            // Point paths and groups use the current layer dimensions for their preview.
            removePreview();
            const model = this.getPhotoSelectionModel(session.marks);
            if (!model || model.states.length !== session.model.states.length) return close();
            session.model = model;
            this.positionPhotoSelectionPopup(overlay, pop, session.trigger);
            refresh();
        };
        const strokeControl = overlay.querySelector('input[oninput*="MarkStroke"]').closest('label');
        const sync = marks => {
            if (session && !sameSelection(marks)) close();
            const hidden = !marks.length;
            if (quick.hidden !== hidden) {
                quick.hidden = hidden;
                layout();
            }
            const unlocked = this.getShiftPhotoCompareUnlockedMarks(marks);
            const locked = !!marks.length && !unlocked.length;
            for (const group of [ink.querySelector('.image-draw-colors'), ink.querySelector('.image-draw-widths'), strokeControl]) {
                group.inert = locked;
            }
            if (hidden) {
                if (ink.matches('.mixed-ink,.mixed-stroke')) {
                    ink.classList.remove('mixed-ink','mixed-stroke');
                    this.updateShiftPhotoCompareStrokeControl();
                }
                return;
            }
            const targets = locked ? marks : unlocked, first = targets[0].dataset;
            const hue = (first.color || '#dc2626').toLowerCase(), stroke = Math.round((Number(first.stroke) || 1) * 100);
            const sameColor = targets.every(m => m.dataset.color?.toLowerCase() === hue);
            const sameStroke = targets.every(m => Math.round((Number(m.dataset.stroke) || 1) * 100) === stroke);
            const angle = angleText(Number(first.angle) || 0);
            const group = targets.length > 1;
            angleButton.querySelector('span').textContent = group ? '回転' : angle + '°';
            angleButton.setAttribute('aria-label', group ? '選択範囲をまとめて回転' : '角度 ' + angle + '度を調整');
            styleButton.querySelector('b').textContent = sameStroke ? stroke + '%' : '混在';
            styleButton.setAttribute('aria-label', '線の色 ' + (sameColor ? hue : '混在') + '、太さ ' + (sameStroke ? stroke + '%' : '混在') + 'を調整');
            sample(quick, sameColor ? hue : null, sameStroke ? stroke : null);
            quick.querySelectorAll('button').forEach(b => b.disabled = locked);
            ink.classList.toggle('mixed-ink', !sameColor);
            ink.classList.toggle('mixed-stroke', !sameStroke);
            if (overlay.dataset.manipulating) return;
            const currentColor = ink.querySelector('.image-draw-colors input[type=color]');
            if (currentColor && this.getShiftPhotoCompareCurrentColorTarget() === 'border') {
                this._shiftPhotoCompareMarkColor = currentColor.value = hue;
            }
            this._shiftPhotoCompareMarkStroke = stroke;
            this.updateShiftPhotoCompareStrokeControl();
        };
        const dispose = context.disposeDrawingTools;
        context.disposeDrawingTools = () => {
            close();
            window.removeEventListener('resize', resize);
            dispose?.();
        };
        window.addEventListener('resize', resize);
        // Let the original pointer-up finish light dismissal before opening from the handle.
        const openAngle = () => requestAnimationFrame(() => {
            if (angleButton.isConnected && !quick.hidden && !session) angleButton.click();
        });
        context.photoAppearance = { sync, close, layout, openAngle };
        layout();
    };
})();
