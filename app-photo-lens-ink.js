(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const tools = { select: '選択', pen: 'ペン', line: '直線', arrow: '矢印', circle: '丸', rect: '四角' };
    const widths = [.009, .019, .037];
    function bounds(xy) {
        const lo = [1, 1], hi = [0, 0];
        xy.forEach((v, i) => { const k = i % 2; lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); });
        return { lo, hi };
    }
    function corners(stroke) {
        const { xy } = stroke;
        if (['line','arrow'].includes(stroke.tool)) return [xy.slice(0,2), xy.slice(-2)];
        const { lo, hi } = bounds(xy);
        return [lo, [hi[0],lo[1]], hi, [lo[0],hi[1]]];
    }
    P.photoInkTransform = function (stroke, handle, delta) {
        const { xy } = stroke, { lo, hi } = bounds(xy);
        const limit = x => Math.max(0, Math.min(1, x));
        let coords;
        if (handle < 0) {
            const offset = delta.map((v, k) => Math.min(1 - hi[k], Math.max(-lo[k], v)));
            coords = xy.map((v,i) => v + offset[i % 2]);
        } else {
            const grips = corners(stroke);
            if (grips.length === 2) {
                const start = handle === 0 ? 0 : xy.length - 2;
                coords = xy.map((v,i) => i === start || i === start + 1 ? limit(v + delta[i % 2]) : v);
            } else {
                const origin = grips[(handle + 2) % 4], grip = grips[handle];
                const scale = delta.map((v, k) => Math.abs(grip[k] - origin[k]) < .00001 ? 1 :
                    (limit(grip[k] + v) - origin[k]) / (grip[k] - origin[k]));
                coords = xy.map((v,i) => limit(origin[i % 2] + (v - origin[i % 2]) * scale[i % 2]));
            }
        }
        return { ...stroke, xy: coords };
    };

    P.photoInkEditor = function (ui) {
        const { app, wraps, body, selected, primary, say, commit, node, row, button, select, check, hint,
            photoName, wrapOf, stateOf, markSelector, minmax, keyboard } = ui;
        const lenses = wraps.flatMap(w => Array.from(w.querySelectorAll(markSelector + '[data-lens-zoom]')));
        if (!lenses.length) {
            hint(body, '「描画」の「拡大窓」を押し、拡大したい場所をドラッグしてください。作った窓をここで大きく開いて編集できます。');
            return;
        }
        const bar = row(body);
        const chooser = select(bar, '拡大窓', lenses.map((m, i) => photoName(wrapOf(m)) + ' ・ ' + (m.dataset.lensCaption || '窓 ' + (i + 1))),
            Math.max(0, lenses.findIndex(m => selected.includes(m))));
        const objects = select(bar, '線を選択', ['未選択']);
        const both = check(bar, '元写真にも表示', false);
        const controls = row(body), buttons = {};
        const color = node(controls, 'input'); color.type = 'color'; color.setAttribute('aria-label','線の色');
        const size = select(controls, '太さ', ['細', '中', '太'], 1);
        const stage = node(body, 'div', null, 'pa-pad');
        const canvas = node(stage, 'canvas');
        canvas.tabIndex = 0;
        canvas.setAttribute('aria-label','拡大窓の描画面');
        const ctx = canvas.getContext('2d');
        const description = hint(body, '');
        const defaults = { color: '#ef2929', width: .019, both: false };
        let base, box, mark, tool, index, strokes, original, history, future, locked, drag, hover, cycle = [];
        for (const [value, title] of Object.entries(tools)) {
            buttons[value] = button(controls, title, () => {
                if (drag) return;
                tool = value; index = -1; cycle = []; refresh();
                if (tool === 'select') canvas.focus({ preventScroll: true });
            }, 'ink-' + value);
        }
        const snapshot = () => ({ strokes, index });
        function traverse(from, to) {
            if (!from.length || drag) return;
            to.push(snapshot());
            ({ strokes, index } = from.pop());
            if (index >= 0) tool = 'select';
            cycle = []; refresh();
        }
        const undo = button(controls, '戻す', () => traverse(history, future), 'undo');
        const redo = button(controls, 'やり直す', () => traverse(future, history), 'redo');
        const remove = button(controls, '選択を削除', () => {
            if (index >= 0) edit(strokes.filter((_,i) => i !== index), -1);
        }, 'ink-delete');
        const clear = button(controls, '全消去', () => edit([], -1), 'clear');
        const apply = primary('窓に反映', () => {
            if (!mark?.isConnected || locked || drag || app.isShiftPhotoCompareMarkLocked(mark)) return;
            commit(() => {
                if (strokes.length) mark.dataset.lensInk = JSON.stringify(strokes);
                else delete mark.dataset.lensInk;
                return [stateOf(mark)];
            }, '拡大窓の描画を更新しました');
        });
        function edit(next, selection = index) {
            if (locked || drag) return;
            const result = app.photoLensStrokes(next);
            if (result.length !== next.length) { refresh(); return say('この窓の描画上限に達しました。不要な線を削除してください。'); }
            if (JSON.stringify(strokes) !== JSON.stringify(result)) {
                history.push(snapshot());
                if (history.length > 80) history.shift();
                future = []; strokes = result; cycle = [];
            }
            index = selection; refresh();
        }
        function setStyle(change) {
            if (drag || locked) return;
            if (index >= 0) edit(strokes.map((s,i) => i === index ? { ...s, ...change } : s));
            else { Object.assign(defaults, change); refresh(); }
        }
        size.onchange = () => setStyle({ width: widths[+size.value] });
        color.onchange = () => setStyle({ color: color.value });
        both.onchange = () => setStyle({ both: both.checked });
        objects.onchange = () => {
            if (drag) return;
            tool = 'select'; index = +objects.value - 1; cycle = [];
            refresh(); canvas.focus({ preventScroll: true });
        };
        const factor = () => canvas.width / (canvas.clientWidth || 420);
        function paint() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(base, 0, 0);
            let list = strokes;
            if (drag?.stroke) list = drag.drawing ? [...strokes, drag.stroke] :
                strokes.map((s, i) => i === index ? drag.stroke : s);
            app.paintPhotoLensInk(ctx, box, list);
            if (index < 0 || !list[index] || tool !== 'select') return;
            const s = list[index], f = factor(), path = app.photoInkPath(box, s);
            ctx.save();
            ctx.lineJoin = ctx.lineCap = 'round';
            ctx.lineWidth = s.width * Math.min(box.w,box.h) + 4 * f;
            ctx.strokeStyle = '#04263c'; ctx.stroke(path);
            ctx.strokeStyle = '#5eead4'; ctx.setLineDash([5 * f,4 * f]); ctx.stroke(path);
            ctx.setLineDash([]);
            ctx.lineWidth = 2 * f;
            app.paintPhotoLensInk(ctx, box, [s]);
            ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#0d9488';
            for (const [x, y] of corners(s)) {
                ctx.beginPath(); ctx.arc(x * box.w, y * box.h, f * 6, 0, Math.PI * 2);
                ctx.fill(); ctx.stroke();
            }
            ctx.restore();
        }
        function refresh() {
            if (!base) return;
            const active = strokes[index] || defaults, picking = tool === 'select';
            for (const [name, b] of Object.entries(buttons)) {
                b.setAttribute('aria-pressed', String(name === tool)); b.disabled = locked && name !== 'select';
            }
            objects.replaceChildren(new Option('未選択','0'));
            strokes.forEach((s,i) => objects.add(new Option((i + 1) + '　' + tools[s.tool], String(i + 1))));
            objects.selectedIndex = index + 1;
            objects.disabled = !!drag || !strokes.length;
            size.value = active.width < .014 ? 0 : active.width < .028 ? 1 : 2;
            color.value = active.color;
            both.checked = active.both;
            both.disabled = color.disabled = size.disabled = locked || !!drag || (picking && index < 0);
            remove.disabled = locked || !!drag || index < 0;
            undo.disabled = locked || !!drag || !history.length;
            redo.disabled = locked || !!drag || !future.length;
            clear.disabled = locked || !!drag || !strokes.length;
            const dirty = original !== JSON.stringify(strokes);
            chooser.disabled = !!drag || (dirty && lenses.length > 1);
            apply.disabled = locked || !!drag || !dirty;
            canvas.style.cursor = picking ? 'default' : 'crosshair';
            description.textContent = picking ?
                '線をドラッグで移動、白い点で変形。重なった線はTabで切り替え。矢印キーで微調整、Deleteで削除できます。' :
                '描いた線は「選択」で1本ずつ編集できます。' + (both.checked ? 'これから描く線は元写真にも表示します。' : 'これから描く線は拡大窓だけに表示します。');
            say(locked ? 'ロックを解除してから編集してください。' : (index >= 0 ? (index + 1) + '番の' + tools[active.tool] + 'を選択中 ・ ' : '') +
                strokes.length + '本中 ' + strokes.filter(s => s.both).length + '本を元写真にも表示');
            paint();
        }
        function load() {
            mark = lenses[+chooser.value];
            const pad = app.photoLensPad(mark);
            if (!pad) {
                apply.disabled = canvas.hidden = true; base = null;
                for (const el of [objects,both,color,size,undo,redo,remove,clear,...Object.values(buttons)]) el.disabled = true;
                return say('拡大窓を表示できません。写真の読み込みを確認してください。');
            }
            canvas.hidden = false;
            base = pad.pad; box = pad.box;
            locked = app.isShiftPhotoCompareMarkLocked(mark);
            canvas.width = base.width; canvas.height = base.height;
            canvas.classList.toggle('round', box.mode === 'circle');
            canvas.style.setProperty('--pad-ratio', String(base.width / base.height));
            strokes = app.photoLensStrokes(mark.dataset.lensInk);
            original = JSON.stringify(strokes);
            tool = strokes.length ? 'select' : 'pen';
            history = []; future = []; cycle = []; index = -1; drag = hover = null;
            refresh();
        }
        function coords(e) {
            const b = canvas.getBoundingClientRect();
            return [minmax((e.clientX - b.left) / b.width, 0, 1), minmax((e.clientY - b.top) / b.height, 0, 1)];
        }
        function hit(p, touch) {
            const x = p[0] * box.w, y = p[1] * box.h, f = factor(), edges = [], inside = [];
            ctx.save(); ctx.lineJoin = ctx.lineCap = 'round';
            for (let i = strokes.length - 1; i >= 0; i--) {
                const s = strokes[i], path = app.photoInkPath(box, s);
                ctx.lineWidth = s.width * Math.min(box.w, box.h) + f * (touch ? 23 : 14);
                if (ctx.isPointInStroke(path, x, y)) edges.push(i);
                else if (['circle','rect'].includes(s.tool) && ctx.isPointInPath(path,x,y)) inside.push(i);
            }
            ctx.restore();
            return [...edges, ...inside];
        }
        function gripAt(p, touch) {
            if (index < 0) return -1;
            let best = factor() * (touch ? 20 : 11), grip = -1;
            corners(strokes[index]).forEach(([x,y], i) => {
                const d = Math.hypot((x - p[0]) * box.w, (y - p[1]) * box.h);
                if (d < best) { best = d; grip = i; }
            });
            return grip;
        }
        canvas.onpointerdown = e => {
            if (e.button || drag || !base || locked) return;
            e.preventDefault();
            const p = coords(e), touch = e.pointerType === 'touch';
            if (box.mode === 'circle' && Math.hypot(p[0] - .5, p[1] - .5) > .5) return;
            canvas.focus({ preventScroll: true });
            hover = p;
            if (tool === 'select') {
                const grip = gripAt(p,touch);
                cycle = hit(p, touch);
                if (grip < 0 && !cycle.includes(index)) index = cycle[0] ?? -1;
                if (index < 0) return refresh();
                drag = { id: e.pointerId, start: p, grip, stroke: strokes[index] };
            } else drag = { id: e.pointerId, drawing: true, stroke: { ...defaults, tool, xy: [...p, ...p] } };
            canvas.setPointerCapture(e.pointerId);
            refresh();
        };
        canvas.onpointermove = e => {
            if (!base || locked) return;
            const p = coords(e);
            if (!drag) {
                if (tool !== 'select') return;
                hover = p;
                const touch = e.pointerType === 'touch';
                canvas.style.cursor = gripAt(p,touch) >= 0 ? 'crosshair' : hit(p,touch).length ? 'move' : 'default';
                return;
            }
            if (e.pointerId !== drag.id) return;
            if (!drag.drawing) {
                drag.stroke = app.photoInkTransform(strokes[index], drag.grip, p.map((v,k) => v - drag.start[k]));
            } else {
                const xy = drag.stroke.xy;
                if (tool === 'pen') {
                    if (Math.hypot(p[0] - xy.at(-2), p[1] - xy.at(-1)) >= .001 && xy.length < 4000) xy.push(...p);
                } else { xy[2] = p[0]; xy[3] = p[1]; }
            }
            paint();
        };
        canvas.onpointerup = e => {
            if (e.pointerId !== drag?.id) return;
            canvas.onpointermove(e);
            const { stroke, drawing } = drag;
            drag = null;
            if (drawing) {
                const { xy } = stroke;
                if (xy.length === 4 && xy[0] === xy[2] && xy[1] === xy[3]) xy[2] += xy[0] < .5 ? .0001 : -.0001;
                edit([...strokes, stroke], -1);
            } else edit(strokes.map((s,i) => i === index ? stroke : s));
        };
        canvas.onpointerleave = () => { hover = null; };
        canvas.onlostpointercapture = canvas.onpointercancel = e => {
            if (e.pointerId === drag?.id) { drag = null; refresh(); }
        };
        keyboard(e => {
            if (drag && e.key === 'Escape') { drag = null; refresh(); return true; }
            if (!base || drag || locked || tool !== 'select' || e.target !== canvas || e.ctrlKey || e.metaKey || e.altKey) return false;
            if (e.key === 'Tab') {
                const under = hover ? hit(hover, false) : cycle;
                if (under.length < 2) return false;
                const k = under.indexOf(index);
                index = under[k < 0 ? 0 : (k + (e.shiftKey ? -1 : 1) + under.length) % under.length];
                refresh(); return true;
            }
            if (index < 0) return false;
            if (e.key === 'Delete' || e.key === 'Backspace') { remove.click(); return true; }
            if (e.key === 'Escape') { index = -1; cycle = []; hover = null; refresh(); return true; }
            if (!/^Arrow(Up|Down|Left|Right)$/.test(e.key)) return false;
            const step = factor() * (e.shiftKey ? 10 : 1);
            const delta = [step * ((e.key === 'ArrowRight') - (e.key === 'ArrowLeft')) / box.w,
                step * ((e.key === 'ArrowDown') - (e.key === 'ArrowUp')) / box.h];
            edit(strokes.map((s,i) => i === index ? app.photoInkTransform(s,-1,delta) : s));
            return true;
        });
        chooser.onchange = load;
        load();
    };
})();
