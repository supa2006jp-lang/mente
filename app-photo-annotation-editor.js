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
    const tabs = { align: '位置合わせ', ink: '窓に描画', copy: '写真間コピー', sets: '描画セット', style: '線・透明度', notes: '番号一覧' };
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
        trigger.title = '位置合わせ・拡大窓に描画・写真間コピー・描画セット・透明度・番号一覧';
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
        node(header, 'strong', '比較・注釈');
        const contextText = node(header, 'span');
        const close = () => { if (dialog.open) dialog.close(); };
        const exit = button(header, '×', close, 'close', 'pa-close');
        exit.setAttribute('aria-label', '閉じる');
        const nav = node(dialog, 'nav', null, 'pa-tabs');
        const body = node(dialog, 'section', null, 'pa-body');
        const footer = node(dialog, 'footer'), status = node(footer, 'span');
        status.setAttribute('role','status');
        const actions = node(footer, 'div', null, 'pa-actions');
        const say = text => { status.textContent = text; };
        const buttons = {};
        let selected, wraps, global, current, cleanup;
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
            cleanup = null;
            current = key;
            for (const [name, b] of Object.entries(buttons)) b.setAttribute('aria-pressed', String(name === key));
            body.replaceChildren();
            body.scrollTop = 0;
            actions.replaceChildren();
            say('');
            dialog.dataset.panel = key;
            const primary = (label, click, name = 'apply') => button(actions, label, click, name, 'pa-primary');
            const ui = { app, overlay, context, dialog, selected, wraps, global, body, actions, say, primary, close, commit, render };
            cleanup = ({ align: alignment, ink: lensPad, copy: copyTools, sets: setTools, style: appearance, notes: numbers })[key](ui);
        };
        for (const [key, label] of Object.entries(tabs)) {
            buttons[key] = button(nav, label, () => { if (current !== key) render(key); });
            buttons[key].dataset.annoTab = key;
        }
        context.openAnnotation = key => {
            if (dialog.open || !active(app, context) || context.cancelDrawing) return;
            const grid = overlay.querySelector('.shift-photo-compare-grid');
            wraps = Array.from(grid.querySelectorAll('.shift-photo-compare-image-wrap'));
            global = grid.querySelector('.shift-photo-compare-global-layer');
            selected = app.getShiftPhotoCompareSelectedMarks().filter(m => grid.contains(m) && m.matches(markSelector));
            const first = selected[0]?.dataset;
            contextText.textContent = selected.length ? photoName(wrapOf(selected[0])) + ' ・ ' + selected.length + '件選択中' : wraps.length + '枚';
            if (!key) key = first?.lensZoom ? 'ink' : first?.mode === 'number' || first?.numberLegend ? 'notes' :
                first && !['text','boxedText','callout'].includes(first.mode) ? 'style' :
                wraps.length > 1 ? (first ? 'copy' : 'align') : 'sets';
            dialog.showModal();
            render(key);
            buttons[key].focus({ preventScroll: true });
        };
        dialog.addEventListener('close', () => { cleanup?.(); cleanup = null; body.replaceChildren(); actions.replaceChildren(); });
        dialog.addEventListener('click', e => { e.stopPropagation(); if (e.target === dialog && e.clientY < dialog.getBoundingClientRect().top) close(); });
        for (const type of ['pointerdown','pointerup','wheel','input','change','paste']) dialog.addEventListener(type, e => e.stopPropagation());
        // Keep the photograph's global shortcuts out of the modal editor.
        window.addEventListener('keydown', e => {
            if (!dialog.open || e.isComposing) return;
            if (e.key === 'Escape') { e.preventDefault(); close(); }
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
    };

    function alignment({ app, wraps, global, body, primary, actions, commit, say, selected }) {
        if (wraps.length < 2) return hintOnly(body, '比較する写真を2枚以上開くと、2点を指定して位置・傾き・大きさを合わせられます。');
        const bar = row(body), list = wraps.map(photoName);
        const initial = wraps.indexOf(selected[0] && wrapOf(selected[0]));
        const base = select(bar, '基準', list, initial === 0 ? 1 : 0);
        const target = select(bar, '補正する写真', list, initial >= 0 ? initial : 1);
        const undo = button(bar, '1点戻す', () => { points.pop(); draw(); }, 'back');
        const start = button(bar, '打ち直す', () => { points = []; draw(); }, 'restart');
        const guide = hint(body, '');
        guide.classList.add('pa-instruction');
        const stage = node(body, 'div', null, 'pa-compare');
        const panes = [0, 1].map(i => {
            const holder = node(stage, 'div');
            const title = node(holder, 'strong');
            const canvas = node(holder, 'canvas');
            canvas.dataset.annoImage = i ? 'target' : 'base';
            return { holder, title, canvas };
        });
        const blendRow = row(body), blendLabel = node(blendRow, 'label', '基準写真を重ねる', 'pa-field');
        const blend = node(blendLabel, 'input');
        blend.type = 'range'; blend.min = 0; blend.max = 100; blend.value = 45;
        const amount = node(blendLabel, 'output');
        const stats = node(blendRow, 'span');
        hint(body, '同じ目印を同じ順に、なるべく離して2点選びます。補正するのは写真だけです。描いた図形は今の位置に残ります。');
        let points = [], solved, images = [], blocked, pair;
        const save = record => commit(() => {
            const wrap = pair[1], layer = wrap.querySelector('.shift-photo-compare-mark-layer');
            layer.querySelector('.photo-registration')?.remove();
            if (record) layer.insertAdjacentHTML('beforeend', app.photoRegistrationHTML(record));
            app.renderPhotoRegistration(layer);
            return [{ wrap }];
        }, record ? photoName(pair[1]) + 'の位置を合わせました' : '写真の位置を元に戻しました');
        const reset = button(actions, '補正を解除', () => save(null), 'reset');
        const apply = primary('この位置で適用', () => { if (solved && !blocked) save(solved); });
        function draw() {
            const i = Math.floor(points.length / 2), step = points.length % 2 + 1;
            solved = null;
            apply.disabled = true;
            start.disabled = undo.disabled = !points.length;
            blendRow.hidden = true;
            if (blocked) return;
            const source = images[1].img;
            if (i === 2) {
                solved = app.solvePhotoRegistration(points.slice(0, 2), points.slice(2), source.naturalHeight / source.naturalWidth, app.photoRegistration(pair[1]));
                blendRow.hidden = !solved;
                if (solved) {
                    const [a, b] = solved.matrix;
                    stats.textContent = Math.round(Math.hypot(a, b) * 100) + '% ・ ' + (Math.atan2(b, a) * 180 / Math.PI).toFixed(1) + '°';
                    amount.textContent = blend.value + '%';
                }
            }
            guide.textContent = i < 2 ? photoName(pair[i]) + 'で ' + step + '点目' + (i ? '（基準の' + step + 'と同じ場所）' : '') + 'を押してください' :
                solved ? '補正後の重なりを確認してください。重ね表示は確認用です。' : '2点が近すぎるか、倍率が範囲外です。離れた目印で打ち直してください。';
            for (let j = 0; j < 2; j++) {
                const { canvas, title, holder } = panes[j];
                const image = j && solved ? app.photoAlignedImage(source, solved, 1800) : images[j].image;
                const width = image.naturalWidth || image.width, height = image.naturalHeight || image.height;
                const scale = 1200 / Math.max(width, height);
                canvas.width = Math.max(1, Math.round(width * scale));
                canvas.height = Math.max(1, Math.round(height * scale));
                const ctx = canvas.getContext('2d');
                ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
                if (j && solved) {
                    ctx.globalAlpha = Number(blend.value) / 100;
                    ctx.drawImage(images[0].image, 0, 0, canvas.width, canvas.height);
                    ctx.globalAlpha = 1;
                }
                title.textContent = photoName(pair[j]) + (j ? solved ? '　補正後' : '　補正前' : '　基準');
                canvas.setAttribute('aria-label', title.textContent);
                holder.classList.toggle('pa-active', j === i);
                const f = Math.max(1, canvas.width / (canvas.clientWidth || 360));
                const pins = points.slice(j && !solved ? 2 : 0, j && !solved ? 4 : 2);
                pins.forEach((p, k) => {
                    const x = p.x * canvas.width, y = p.y * canvas.height;
                    const color = k ? '#fbbf24' : '#2dd4bf';
                    ctx.beginPath();
                    ctx.moveTo(x - f * 10, y); ctx.lineTo(x + f * 10, y);
                    ctx.moveTo(x, y - f * 10); ctx.lineTo(x, y + f * 10);
                    for (const [w, c] of [[4, '#0f172a'], [2, color]]) { ctx.strokeStyle = c; ctx.lineWidth = f * w; ctx.stroke(); }
                    const cx = x + (x > canvas.width / 2 ? -16 : 16) * f, cy = y + (y < canvas.height / 2 ? 16 : -16) * f;
                    ctx.beginPath(); ctx.arc(cx, cy, f * 10, 0, 2 * Math.PI);
                    ctx.fillStyle = color; ctx.fill();
                    ctx.font = 'bold ' + f * 13 + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                    ctx.fillStyle = '#0f172a'; ctx.fillText(String(k + 1), cx, cy);
                });
            }
            apply.disabled = !solved;
        }
        function load(changed) {
            if (base.value === target.value) (changed === base ? target : base).selectedIndex = (+changed.value + 1) % wraps.length;
            pair = [wraps[+base.value], wraps[+target.value]];
            points = [];
            say('');
            images = pair.map(w => {
                const img = w.querySelector(':scope > img');
                return { img, image: app.photoAlignedImage(img, app.photoRegistration(w)) };
            });
            // Never build an unmasked preview or move a photo out from under a redaction.
            const masks = [...pair, global].some(w => w?.querySelector(markSelector + '[data-mode="mosaic"]'));
            blocked = masks || images.some(({ img }) => !img?.naturalWidth);
            stage.hidden = blocked;
            guide.textContent = masks ? 'モザイクの範囲を保つため、位置合わせはモザイクを入れる前に行ってください。' : '写真を読み込んでいます。';
            reset.hidden = !app.photoRegistration(pair[1]);
            reset.disabled = blocked;
            draw();
        }
        panes.forEach(({ canvas }, j) => {
            canvas.onclick = e => {
                if (blocked || points.length === 4) return;
                if (j !== Math.floor(points.length / 2)) return say('明るい枠の写真に印を付けてください。');
                const b = canvas.getBoundingClientRect();
                const p = { x: minmax((e.clientX - b.left) / b.width, 0, 1), y: minmax((e.clientY - b.top) / b.height, 0, 1) };
                if (points.length % 2 && Math.hypot(p.x - points.at(-1).x, p.y - points.at(-1).y) < .02) return say('1点目から離れた場所を選んでください。');
                say('');
                points.push(p);
                draw();
            };
        });
        base.onchange = () => load(base);
        target.onchange = () => load(target);
        blend.oninput = draw;
        load();
        const refresh = () => { if (blocked) load(); };
        const imgs = wraps.map(w => w.querySelector(':scope > img')).filter(Boolean);
        imgs.forEach(img => img.addEventListener('load', refresh));
        return () => imgs.forEach(img => img.removeEventListener('load', refresh));
    }
    function hintOnly(parent, text) { hint(parent, text); }

    function lensPad({ app, wraps, body, selected, primary, say, commit }) {
        const lenses = wraps.flatMap(w => Array.from(w.querySelectorAll(markSelector + '[data-lens-zoom]')));
        if (!lenses.length) return hintOnly(body, '「描画」の「拡大窓」を押し、写真で拡大したい部分をドラッグしてください。作った窓をここで大きく開いて描き込めます。');
        const bar = row(body);
        const chooser = select(bar, '拡大窓', lenses.map((m, i) => photoName(wrapOf(m)) + ' ・ ' + (m.dataset.lensCaption || '窓 ' + (i + 1))),
            Math.max(0, lenses.findIndex(m => selected.includes(m))));
        const both = check(bar, '元写真にも表示', false);
        const description = hint(body, 'チェックを入れた後に描く線は、元写真の対応する場所にも表示します。');
        const controls = row(body), tools = {};
        const color = node(controls, 'input'); color.type = 'color'; color.value = '#ef2929'; color.setAttribute('aria-label','線の色');
        const size = select(controls, '太さ', ['細', '中', '太'], 1);
        const stage = node(body, 'div', null, 'pa-pad');
        const canvas = node(stage, 'canvas');
        canvas.setAttribute('aria-label','拡大窓の描画面');
        const ctx = canvas.getContext('2d');
        let base, box, mark, tool = 'pen', current, pointer, strokes, history, future, locked;
        for (const [value, title] of Object.entries({ pen: 'ペン', line: '直線', arrow: '矢印', circle: '丸', rect: '四角' })) {
            tools[value] = button(controls, title, () => { tool = value; draw(); }, 'ink-' + value);
        }
        const undo = button(controls, '戻す', () => { if (history.length) { future.push(strokes); strokes = history.pop(); draw(); } }, 'undo');
        const redo = button(controls, 'やり直す', () => { if (future.length) { history.push(strokes); strokes = future.pop(); draw(); } }, 'redo');
        const clear = button(controls, '全消去', () => { history.push(strokes); strokes = []; future = []; draw(); }, 'clear');
        const apply = primary('窓に反映', () => {
            if (!mark?.isConnected || locked || current) return;
            commit(() => {
                if (strokes.length) mark.dataset.lensInk = JSON.stringify(strokes);
                else delete mark.dataset.lensInk;
                return [stateOf(mark)];
            }, '拡大窓の描画を更新しました');
        });
        function draw() {
            if (!base) return;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(base, 0, 0);
            app.paintPhotoLensInk(ctx, box, current ? [...strokes, current] : strokes);
            for (const [name, b] of Object.entries(tools)) b.setAttribute('aria-pressed', String(name === tool));
            undo.disabled = locked || !history.length;
            redo.disabled = locked || !future.length;
            clear.disabled = locked || !strokes.length;
            const original = app.photoLensStrokes(mark.dataset.lensInk);
            const changed = JSON.stringify(original) !== JSON.stringify(strokes);
            chooser.disabled = changed && lenses.length > 1;
            apply.disabled = locked || !!current || !changed;
            say(locked ? 'ロックを解除してから描画してください。' : strokes.length + '本 ・ 元写真にも表示 ' + strokes.filter(s => s.both).length + '本');
        }
        function load() {
            mark = lenses[+chooser.value];
            const pad = app.photoLensPad(mark);
            if (!pad) { apply.disabled = true; canvas.hidden = true; base = null; return say('拡大窓を表示できません。写真の読み込みを確認してください。'); }
            canvas.hidden = false;
            base = pad.pad; box = pad.box;
            locked = app.isShiftPhotoCompareMarkLocked(mark);
            canvas.width = base.width; canvas.height = base.height;
            canvas.classList.toggle('round', box.mode === 'circle');
            canvas.style.setProperty('--pad-ratio', String(base.width / base.height));
            strokes = app.photoLensStrokes(mark.dataset.lensInk);
            history = []; future = []; current = null;
            pointer = null;
            draw();
        }
        const coords = e => {
            const b = canvas.getBoundingClientRect();
            return [minmax((e.clientX - b.left) / b.width, 0, 1), minmax((e.clientY - b.top) / b.height, 0, 1)];
        };
        canvas.onpointerdown = e => {
            if (e.button !== 0 || current || !base || locked) return;
            e.preventDefault();
            const p = coords(e);
            if (box.mode === 'circle' && Math.hypot(p[0] - .5, p[1] - .5) > .5) return;
            pointer = e.pointerId;
            canvas.setPointerCapture(pointer);
            current = { tool, xy: [...p, ...p], color: color.value, width: [.009, .019, .037][+size.value], both: both.checked };
            draw();
        };
        function move(e) {
            if (!current || e.pointerId !== pointer) return;
            const [x, y] = coords(e), xy = current.xy;
            if (current.tool === 'pen') {
                if (Math.hypot(x - xy.at(-2), y - xy.at(-1)) >= .001 && xy.length < 4000) xy.push(x, y);
            } else { xy[2] = x; xy[3] = y; }
            draw();
        }
        canvas.onpointermove = move;
        canvas.onpointerup = e => {
            if (!current || e.pointerId !== pointer) return;
            move(e);
            if (current.xy.length === 4 && current.xy[0] === current.xy[2] && current.xy[1] === current.xy[3]) {
                current.xy[2] += current.xy[0] < .5 ? .0001 : -.0001;
            }
            const next = app.photoLensStrokes([...strokes, current]);
            current = pointer = null;
            if (next.length !== strokes.length + 1) { draw(); return say('この窓の描画上限に達しました。不要な線を戻してください。'); }
            history.push(strokes);
            future = [];
            strokes = next;
            draw();
        };
        canvas.onlostpointercapture = canvas.onpointercancel = e => { if (e.pointerId === pointer) { current = pointer = null; draw(); } };
        both.onchange = () => { description.textContent = both.checked ? 'これから描く線は窓と元写真の両方に表示されます。' : 'これから描く線は拡大窓だけに表示されます。'; };
        chooser.onchange = load;
        load();
    }

    function copyTools({ app, wraps, body, selected, actions, primary, commit, say }) {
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
            '連動中はどちらを動かしても反映されます。色・線の太さ・透明度・文字の内容は写真ごとに変更できます。');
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
            commit(() => app.copyPhotoAnnotations(selected, to, link.checked), link.checked ? '図形をコピーして連動しました' : 'ほかの写真にコピーしました');
        });
        link.onchange = () => { apply.textContent = link.checked ? 'コピーして連動' : '同じ位置にコピー'; };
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

    function numbers({ app, body, selected, wraps, global, primary, actions, commit, say }) {
        const layers = [...wraps, global].filter(w => w && app.photoNumberRows(w).length);
        if (!layers.length) return hintOnly(body, '「描画」で番号を置くと、この画面に番号順の説明欄が自動で並びます。');
        const bar = row(body), scope = select(bar, '一覧の対象', layers.map(photoName),
            Math.max(0, layers.indexOf(selected[0] && wrapOf(selected[0]))));
        const embed = check(bar, '一覧を写真にも配置', true);
        hint(body, '番号順に並びます。番号を押すと写真上の場所を確認できます。配置した一覧は動かせます。');
        const list = node(body, 'div', null, 'pa-notes');
        const drafts = new Map();
        let wrap, rows, legend;
        function show() {
            wrap = layers[+scope.value];
            legend = wrap.querySelector(markSelector + '[data-number-legend="1"]');
            embed.checked = true;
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
