(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const shapes = {
        triangle: [[0, -.34],[.38, .32],[-.38, .32]],
        rect: [[-.5, -.5],[.5, -.5],[.5, .5],[-.5, .5]]
    };
    const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    // A straight section may contain an added handle. Backtracking, zero
    // length edges, non-adjacent touches and self-intersections are invalid.
    function simple(v) {
        const n = v.length;
        if (n < 3 || n > 120) return false;
        const between = (a,b,p) => p.every((x,i) => Math.min(a[i],b[i]) <= x && x <= Math.max(a[i],b[i]));
        let area = 0;
        for (let i = 0; i < n; i++) {
            const a = v[i], b = v[(i+1)%n], next = v[(i+2)%n];
            if (Math.hypot(a[0]-b[0],a[1]-b[1]) < .00001) return false;
            if (!cross(a,b,next) && !between(a,next,b)) return false;
            area += a[0]*b[1]-a[1]*b[0];
            for (let j = i+2; j < n; j++) {
                if (!i && j === n-1) continue;
                const c = v[j], d = v[(j+1)%n];
                if (Math.max(a[0],b[0]) < Math.min(c[0],d[0]) || Math.max(c[0],d[0]) < Math.min(a[0],b[0]) ||
                    Math.max(a[1],b[1]) < Math.min(c[1],d[1]) || Math.max(c[1],d[1]) < Math.min(a[1],b[1])) continue;
                if (cross(a,b,c)*cross(a,b,d) <= 0 && cross(c,d,a)*cross(c,d,b) <= 0) return false;
            }
        }
        return Math.abs(area) > .00001;
    }
    // Persist coordinates in the mark's unrotated, unit-size coordinate system.
    // Scaling and rotating the mark therefore never rewrite its vertices.
    P.photoVertices = function (d) {
        if (!d || !['triangle','rect'].includes(d.mode) || !d.shapeVertices) return null;
        let v = d.shapeVertices;
        if (typeof v === 'string' && v.length <= 5800) {
            try { v = JSON.parse(v); } catch { return null; }
        }
        return Array.isArray(v) && (d.polygon === '1' ? v.length <= 120 : v.length === shapes[d.mode].length) && v.every(a =>
            Array.isArray(a) && a.length === 2 && a.every(x => Number.isFinite(x) && Math.abs(x) <= .5)) && simple(v) ? v : null;
    };
    P.photoPolygonHit = function (vertices, x, y, width, height) {
        let inside = false, distance = Infinity;
        for (let i = 0; i < vertices.length; i++) {
            const p = vertices[i], q = vertices[(i + 1) % vertices.length];
            const a = p[0] * width, b = p[1] * height, c = q[0] * width, d = q[1] * height;
            const u = c - a, v = d - b;
            const t = Math.max(0, Math.min(1, ((x - a) * u + (y - b) * v) / (u * u + v * v || 1)));
            distance = Math.min(distance, Math.hypot(x - a - u * t, y - b - v * t));
            if ((b > y) !== (d > y) && x < a + u * (y - b) / v) inside = !inside;
        }
        return { inside, distance };
    };
    const round = v => Math.round(v * 1000000) / 1000000;
    function world([x, y], box) {
        const c = Math.cos(box.angle), s = Math.sin(box.angle);
        return [box.x + x * c - y * s, box.y + y * c + x * s];
    }
    // Re-centre the bounding box without moving any of the other corners. The
    // minimum stretch is the same as the main editor's, including on restore.
    P.photoVertexPose = function (vertices, box, size) {
        const xs = vertices.map(p => p[0]), ys = vertices.map(p => p[1]);
        const cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
        const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
        if (w < 2 || h < 2 || !Number.isFinite(w + h)) return null;
        const nextSize = Math.max(size, w / 5, h / 5);
        if (nextSize > 700) return null;
        const width = Math.max(w, nextSize * .5), height = Math.max(h, nextSize * .5);
        const coords = vertices.map(([x,y]) => [round((x - cx) / width), round((y - cy) / height)]);
        if (!simple(coords)) return null;
        const [x, y] = world([cx,cy], box);
        return { x, y, size: nextSize, stretch: width / nextSize, stretchY: height / nextSize, shapeVertices: JSON.stringify(coords) };
    };
    P.photoVertexEditor = function (ui) {
        const { app, wraps, global, body, selected, primary, say, commit, node, row, button, select, hint,
            photoName, wrapOf, stateOf, markSelector, names, keyboard, minmax } = ui;
        const marks = [...wraps, global].filter(Boolean).flatMap(w => Array.from(w.querySelectorAll(markSelector)))
            .filter(m => ['rect','triangle'].includes(m.dataset.mode));
        if (!marks.length) {
            hint(body, '四角か三角を描いてから、図形のメニューで「頂点編集」を押してください。塗りつぶした図形も編集できます。');
            return;
        }
        const bar = row(body);
        const adjust = button(bar,'描き足し・削り・角丸',()=>{ui.selected=[mark];ui.render('contour');},'edit-contour');
        const chooser = select(bar, '図形', marks.map((m,i) => photoName(wrapOf(m)) + ' ・ ' + (m.dataset.polygon ? '多角形' : names[m.dataset.mode]) +
            ' ' + (i + 1) + (app.isShiftPhotoCompareMarkLocked(m) ? '（ロック中）' : '')), Math.max(0, marks.findIndex(m => selected.includes(m))));
        const fit = button(bar, '全体を見る', () => { full = !full; background(); }, 'vertex-fit');
        const undo = button(bar, '戻す', () => { if (history.length) { future.push(snapshot()); restore(history.pop()); } }, 'undo');
        const redo = button(bar, 'やり直す', () => { if (future.length) { history.push(snapshot()); restore(future.pop()); } }, 'redo');
        const reset = button(bar, '標準形に戻す', () => {
            if (locked || drag) return;
            remember(); vertices = initial(null); standard = true; paint();
        }, 'vertex-reset');
        hint(body, '白い点をドラッグ、矢印キーで微調整。辺を押すと頂点を追加できます。');
        const stage = node(body, 'div', null, 'pa-pad pa-vertices');
        const canvas = node(stage, 'canvas');
        canvas.tabIndex = 0; canvas.setAttribute('aria-label', '図形の頂点を編集');
        const ctx = canvas.getContext('2d');
        const toolbar = row(body);
        const grips = Array.from({length:4}, (_,i) => button(toolbar, '頂点 ' + (i + 1), () => { active = i; paint(); }, 'vertex-' + i));
        const list = select(toolbar,'頂点を選択',[]);
        list.onchange = () => { active = +list.value; paint(); };
        const extra = button(toolbar,'頂点追加', () => insert(active,.5),'vertex-add');
        const remove = button(toolbar,'頂点削除', () => {
            if (locked || drag || vertices.length <= 3) return;
            const next = vertices.filter((_,i) => i !== active);
            if (!app.photoVertexPose(next,box,+mark.dataset.size)) return say('削除すると辺が交差します。');
            remember(); vertices = next; standard = false; active %= vertices.length; paint();
        },'vertex-delete');
        function insert(i,t) {
            if (locked || drag || vertices.length >= 120) return;
            const a = vertices[i], b = vertices[(i+1)%vertices.length];
            const next = vertices.slice();
            next.splice(i+1,0,a.map((x,k)=>x + t*(b[k]-x)));
            if (!app.photoVertexPose(next,box,+mark.dataset.size)) return say('この辺には追加できません。');
            remember(); vertices = next; active = i+1; standard = false; paint();
        }
        const position = node(toolbar, 'span', '', 'pa-hint');
        let mark, scene, box, vertices, original, standard, active, full, area, base, seq = 0, locked, drag, history, future;
        const initial = points => (points || shapes[mark.dataset.mode]).map(([x,y]) => [x * box.w, y * box.h]);
        const snapshot = () => ({ vertices, standard, active });
        function restore(s) { ({ vertices, standard, active } = s); paint(); }
        function remember() { history.push(snapshot()); if (history.length > 100) history.shift(); future = []; }
        const pose = () => app.photoVertexPose(vertices, box, +mark.dataset.size || 56);
        const changed = () => standard ? !!mark.dataset.shapeVertices : JSON.stringify(vertices) !== original;
        const apply = primary('形を反映', () => {
            if (!mark?.isConnected || !changed() || drag || locked || app.isShiftPhotoCompareMarkLocked(mark)) return;
            const p = pose();
            if (!p) return;
            commit(() => {
                if (standard) { delete mark.dataset.shapeVertices; delete mark.dataset.polygon; }
                else {
                    app.applyShiftPhotoCompareSettingsToMark(mark, { size: p.size, stretch: p.stretch, stretchY: p.stretchY });
                    mark.dataset.shapeVertices = p.shapeVertices;
                    if (vertices.length !== shapes[mark.dataset.mode].length) mark.dataset.polygon = '1';
                    mark.style.left = p.x * 100 / scene.bounds.width + '%';
                    mark.style.top = p.y * 100 / scene.bounds.height + '%';
                    mark.dataset.fitPhoto = '1';
                }
                app.renderPhotoAnnotationMarks(scene.layer);
                return [stateOf(mark)];
            }, '図形の頂点を更新しました');
        });
        function localPoint([x,y]) {
            const c = Math.cos(box.angle), s = Math.sin(box.angle);
            return [(x - box.x) * c + (y - box.y) * s, (y - box.y) * c - (x - box.x) * s];
        }
        function display(v) {
            const [x,y] = world(v, box);
            return [(x - area.x) * canvas.width / area.width, (y - area.y) * canvas.height / area.height];
        }
        function paint() {
            if (!scene || !area) return;
            const dirty = changed(), valid = pose();
            const coords = vertices.map(display), f = canvas.width / (canvas.clientWidth || 400);
            const [cx,cy] = world(vertices[active], box);
            ctx.fillStyle = '#334155'; ctx.fillRect(0,0,canvas.width,canvas.height);
            if (base) ctx.drawImage(base,0,0);
            const path = new Path2D();
            app.photoRoundCorners(coords,+mark.dataset.cornerRound).forEach(([x,y],i) => i ? path.lineTo(x,y) : path.moveTo(x,y)); path.closePath();
            for (const r of app.photoExtraContours(mark.dataset)) {
                app.photoRoundCorners(initial(r).map(display),+mark.dataset.cornerRound).forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));path.closePath();
            }
            ctx.lineJoin = 'round'; ctx.strokeStyle = valid ? mark.dataset.color : '#f43f5e';
            if (mark.dataset.fillWithBorder === '1') {
                ctx.save(); ctx.globalAlpha = .32; ctx.fillStyle = ctx.strokeStyle; ctx.fill(path); ctx.restore();
            }
            ctx.lineWidth = f * 5; ctx.stroke(path);
            ctx.save(); ctx.lineWidth = f * 1.6; ctx.setLineDash([5 * f,4 * f]); ctx.strokeStyle = '#f8fafc'; ctx.stroke(path); ctx.restore();
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = 'bold ' + f * 12 + 'px sans-serif';
            coords.forEach(([x,y],i) => {
                if (vertices.length > 14 && active !== i) {
                    ctx.beginPath(); ctx.arc(x,y,4*f,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();
                    ctx.strokeStyle='#073145';ctx.lineWidth=f;ctx.stroke();return;
                }
                ctx.beginPath(); ctx.arc(x,y,(active === i ? 12 : 10) * f,0,Math.PI * 2);
                ctx.fillStyle = active === i ? '#5eead4' : '#fff'; ctx.fill();
                ctx.strokeStyle = '#073145'; ctx.lineWidth = 2 * f; ctx.stroke();
                ctx.fillStyle = '#0a2033'; ctx.fillText(String(i+1),x,y);
            });
            extra.disabled = locked || !!drag || vertices.length >= 120;
            remove.disabled = locked || !!drag || vertices.length <= 3;
            if (list.options.length !== vertices.length) {
                list.replaceChildren(...vertices.map((_,i) => new Option('頂点 '+(i+1),String(i))));
            }
            list.value = String(active); list.disabled = !!drag;
            list.parentElement.hidden = vertices.length <= 4;
            grips.forEach((b,i) => { b.hidden = vertices.length > 4 || i >= vertices.length; b.disabled = !!drag; b.setAttribute('aria-pressed', String(active === i)); });
            position.textContent = 'X ' + Math.round(cx - scene.photo.x) + '　Y ' + Math.round(cy - scene.photo.y);
            apply.disabled = locked || !!drag || !dirty || !valid;
            adjust.disabled = chooser.disabled = !!drag || dirty;
            undo.disabled = !!drag || !history.length; redo.disabled = !!drag || !future.length;
            fit.disabled = !!drag; reset.disabled = locked || !!drag || (!dirty && !mark.dataset.shapeVertices) || standard;
            say(mark.dataset.extraContours ? '複数の輪郭があるため「描き足し・削り・角丸」から編集してください。' : locked ? 'ロックを解除してから編集してください。' : !valid ? '辺を交差させず、頂点を離してください。' :
                (drag?.snap ? drag.snap + 'に吸着 ・ ' : '') + '頂点 ' + (active + 1) + ' を選択中' + (mark.dataset.copyGroup || mark.dataset.lensGroup ? ' ・ 連動先にも反映' : ''));
        }
        async function background() {
            const id = ++seq;
            const dots = vertices.map(v => world(v, box)), xs = dots.map(p => p[0]), ys = dots.map(p => p[1]);
            let l = Math.min(...xs), r = Math.max(...xs), t = Math.min(...ys), b = Math.max(...ys);
            const pad = Math.max(25, .43 * Math.max(r-l, b-t));
            if (full) {
                const photo = scene.photo;
                l = Math.min(l, photo.x); t = Math.min(t, photo.y);
                r = Math.max(r, photo.x + photo.width); b = Math.max(b, photo.y + photo.height);
            }
            const margin = full ? .06 * Math.max(r-l,b-t) : pad;
            area = { x:l-margin, y:t-margin, width:r-l+2*margin, height:b-t+2*margin };
            const scale = 1540 / Math.max(area.width,area.height);
            canvas.width = Math.max(1, Math.round(area.width*scale)); canvas.height = Math.max(1, Math.round(area.height*scale));
            canvas.style.setProperty('--pad-ratio', String(canvas.width/canvas.height));
            fit.textContent = full ? '図形を拡大' : '全体を見る';
            base = null; paint();
            try {
                const image = await scene.render(area, new Map([[mark,null]]));
                if (seq !== id) return;
                base = image; paint();
            } catch { if (seq === id) say('背景を表示できません。図形の編集は続けられます。'); }
        }
        function load() {
            mark = marks[+chooser.value]; scene = app.photoReviewScene(wrapOf(mark));
            if (!scene) { apply.disabled = true; return say('写真を読み込んでからもう一度開いてください。'); }
            locked = app.isShiftPhotoCompareMarkLocked(mark) || !!mark.dataset.extraContours;
            box = app.photoMaskGeometry(mark, scene.projection);
            vertices = initial(app.photoVertices(mark.dataset));
            original = JSON.stringify(vertices);
            standard = full = false; active = 0; history = []; future = []; drag = null;
            background();
        }
        function point(e) {
            e=app.photoCursorEvent?.(e)||e;
            const r = canvas.getBoundingClientRect();
            return [area.x + area.width * minmax((e.clientX - r.left) / r.width, 0, 1),
                area.y + area.height * minmax((e.clientY - r.top) / r.height, 0, 1)];
        }
        const moved = p => vertices.map((v,i) => i === active ? localPoint(p) : v);
        function near(e) {
            const p = point(e), scale = canvas.clientWidth / area.width;
            let best = e.pointerType === 'touch' ? 27 : 18, index = -1;
            vertices.forEach((v,i) => {
                const [x,y] = world(v, box), d = Math.hypot(x-p[0],y-p[1]) * scale;
                if (d < best) { index = i; best = d; }
            });
            return index;
        }
        canvas.onpointerdown = e => {
            if (!scene || locked || drag || e.button) return;
            const i = near(e);
            if (i < 0) {
                const p = point(e); let nearest = 10 * area.width / canvas.clientWidth, hit;
                for (let j=0;j<vertices.length;j++) {
                    const a = world(vertices[j],box), b = world(vertices[(j+1)%vertices.length],box);
                    const dx=b[0]-a[0],dy=b[1]-a[1],t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1);
                    const d = Math.hypot(a[0]+t*dx-p[0],a[1]+t*dy-p[1]);
                    if (t > 0 && t < 1 && d < nearest) { hit=[j,t]; nearest=d; }
                }
                if (hit) insert(...hit);
                return;
            }
            e.preventDefault(); canvas.setPointerCapture(e.pointerId); canvas.focus({ preventScroll: true });
            active = i;
            drag = { id: e.pointerId, before: snapshot(), p: point(e), origin: world(vertices[i], box) };
            paint();
        };
        canvas.onpointermove = e => {
            if (!scene) return;
            if (!drag) { canvas.style.cursor = !locked && near(e) >= 0 ? 'grab' : 'default'; return; }
            if (drag.id !== e.pointerId) return;
            const p = point(e);
            if (Math.hypot(p[0]-drag.p[0], p[1]-drag.p[1]) < .001) {
                vertices = drag.before.vertices; standard = drag.before.standard;
            } else {
                const pt = p.map((v,k) => drag.origin[k] + v - drag.p[k]);
                const snapped = !e.altKey && app.snapPhotoScenePoint?.(scene,pt,[mark],9*area.width/canvas.clientWidth);
                vertices = moved(snapped || pt);
                drag.snap = snapped?.label;
                standard = false;
            }
            paint();
        };
        canvas.onpointerup = e => {
            if (e.pointerId !== drag?.id) return;
            canvas.onpointermove(e);
            const { before } = drag;
            drag = null;
            if (!pose()) { restore(before); return say('辺が交差するか、図形の大きさが範囲外です。'); }
            if (vertices !== before.vertices) { history.push(before); future = []; }
            paint();
        };
        const cancel = () => { const { before } = drag; drag = null; restore(before); };
        canvas.onlostpointercapture = canvas.onpointercancel = e => { if (drag?.id === e.pointerId) cancel(); };
        keyboard(e => {
            if (drag && e.key === 'Escape') { cancel(); return true; }
            if (!scene || locked || drag) return false;
            if ((e.ctrlKey || e.metaKey) && /^(z|y)$/i.test(e.key)) {
                (e.shiftKey || e.key.toLowerCase() === 'y' ? redo : undo).click(); return true;
            }
            if (e.key === 'Delete' && e.target.tagName !== 'SELECT') { remove.click(); return true; }
            if (!e.target.matches('canvas,[data-anno-action^="vertex-"]') || !/^Arrow(Up|Down|Left|Right)$/.test(e.key)) return false;
            const [x,y] = world(vertices[active], box), step = e.shiftKey ? 10 : 1;
            const next = moved([x + step * ((e.key === 'ArrowRight') - (e.key === 'ArrowLeft')),
                y + step * ((e.key === 'ArrowDown') - (e.key === 'ArrowUp'))]);
            if (app.photoVertexPose(next, box, +mark.dataset.size || 56)) {
                remember(); standard = false; vertices = next;
                if (x < area.x || x > area.x + area.width || y < area.y || y > area.y + area.height) background();
                else paint();
            }
            return true;
        });
        chooser.onchange = load;
        load();
        return () => { seq++; };
    };
})();
