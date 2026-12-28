(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const clamp = (x, a, b) => Math.max(a, Math.min(x, b));
    const wrapSelector = '.shift-photo-compare-image-wrap';
    const layerSelector = '.shift-photo-compare-mark-layer';
    const sharedSelector = '.shift-photo-compare-global-layer';
    const itemSelector = '.shift-photo-compare-mark:not([data-animation-ghost="1"],[data-drawing-preview="1"])';
    const toPixel = (p, rect) => ({ x: p.x * rect.width / 100, y: p.y * rect.height / 100 });
    const toPercent = (p, rect) => ({ x: p.x * 100 / rect.width, y: p.y * 100 / rect.height });
    const distance = (a,b) => Math.hypot(a.x - b.x, a.y - b.y);
    const pointAt = (e, rect) => ({
        x: clamp(e.clientX - rect.left, 0, rect.width),
        y: clamp(e.clientY - rect.top, 0, rect.height)
    });

    // Distance-weighted filtering keeps slow strokes and fast strokes comparable.
    // The first and last samples are anchors, and long intentional corners stay sharp.
    P.smoothPhotoPen = function (points, rect, level) {
        const radius = [0, 5, 10, 18][level];
        if (!radius || points.length < 3) return points;
        const pixels = points.map(p => toPixel(p, rect));
        return pixels.map((p, i) => {
            if (i === 0 || i === pixels.length - 1) return points[i];
            let x = p.x, y = p.y, total = 1;
            for (const step of [-1, 1]) {
                let travel = 0;
                for (let j = i + step; pixels[j]; j += step) {
                    travel += distance(pixels[j], pixels[j - step]);
                    if (travel >= radius) break;
                    const weight = 1 - travel / radius;
                    x += pixels[j].x * weight;
                    y += pixels[j].y * weight;
                    total += weight;
                }
            }
            return toPercent({ x: x / total, y: y / total }, rect);
        });
    };

    // Clip a stroke segment against the two round caps and the strip swept by the
    // eraser. A long straight segment can be cut even when neither endpoint is hit.
    function covered(a, b, start, end, radius) {
        const dx = b.x - a.x, dy = b.y - a.y;
        const len2 = dx * dx + dy * dy;
        let left = 1, right = 0;
        const include = (l, r) => {
            if (r <= 0 || l >= 1 || r - l < 1e-8) return;
            left = Math.min(left, Math.max(0, l));
            right = Math.max(right, Math.min(1, r));
        };
        const disc = p => {
            const x = a.x - p.x, y = a.y - p.y;
            const t = -(dx * x + dy * y) / len2;
            const d = (radius * radius - (x + dx*t)**2 - (y + dy*t)**2) / len2;
            if (d > 0) include(t - Math.sqrt(d), t + Math.sqrt(d));
        };
        if (len2 < 1e-12) return null;
        disc(start);
        const span = distance(start, end);
        if (span > .001) {
            disc(end);
            const u = (end.x - start.x) / span, v = (end.y - start.y) / span;
            const x = a.x - start.x, y = a.y - start.y;
            let lo = 0, hi = 1;
            const side = (origin, delta, min, max) => {
                if (Math.abs(delta) < 1e-8) {
                    if (origin < min || origin > max) hi = -1;
                } else {
                    const l = (min - origin) / delta, r = (max - origin) / delta;
                    lo = Math.max(lo, Math.min(l, r));
                    hi = Math.min(hi, Math.max(l, r));
                }
            };
            side(x*u + y*v, dx*u + dy*v, 0, span);
            side(y*u - x*v, dy*u - dx*v, -radius, radius);
            include(lo, hi);
        }
        return right > left ? [left,right] : null;
    }
    P.splitPhotoInk = function (points, start, end, radius) {
        let piece = [points[0]], changed = false;
        const result = [];
        const finish = () => {
            if (piece.length > 1) result.push(piece);
            piece = [];
        };
        for (let i = 1; i < points.length; i++) {
            const a = points[i - 1], b = points[i];
            if (distance(a, b) < .0001) continue;
            const hit = covered(a, b, start, end, radius);
            if (!hit) {
                if (!piece.length) piece.push(a);
                piece.push(b);
                continue;
            }
            changed = true;
            const interpolate = t => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
            if (hit[0] > 0) {
                if (!piece.length) piece.push(a);
                piece.push(interpolate(hit[0]));
            }
            finish();
            if (hit[1] < 1) piece = [interpolate(hit[1]), b];
        }
        finish();
        return changed ? result : null;
    };

    function trimInk(app, e, wrap, layer, rect, radius, cursor) {
        const items = [...layer.querySelectorAll(itemSelector + '[data-mode="freehand"]')]
            .filter(m => !app.isShiftPhotoCompareMarkLocked(m))
            .map(mark => {
                const points = app.parseShiftPhotoCompareFreehandPoints(mark.dataset.points).map(p => toPixel(p, rect));
                const line = mark.querySelector('.shift-photo-freehand-line');
                const width = parseFloat(line && getComputedStyle(line).strokeWidth) || 2;
                return { mark, radius: radius + width / 2, pieces: [points], clones: [] };
            });
        if (!items.length) return app.showShiftPhotoCompareActionMessage('消せるペン・蛍光ペンの線がありません。');
        const before = app.getShiftPhotoCompareSnapshot();
        let last = pointAt(e, rect);
        const paint = item => {
            const { mark, pieces, clones } = item;
            mark.classList.add('photo-cut-source');
            while (clones.length > pieces.length) clones.pop().remove();
            pieces.forEach((piece, i) => {
                if (!clones[i]) {
                    const clone = mark.cloneNode(true);
                    clone.classList.remove('selected', 'photo-cut-source');
                    clone.dataset.drawingPreview = '1';
                    if (i) {
                        delete clone.dataset.animationId;
                        delete clone.dataset.shapeId;
                    }
                    (clones.at(-1) || mark).after(clone);
                    clones.push(clone);
                }
                const path = app.fitShiftPhotoComparePenPoints(piece.map(p => toPercent(p, rect)), rect.width, rect.height);
                app.updateShiftPhotoCompareFreehandMark(clones[i], path);
            });
        };
        const dirty = new Set();
        let frame = 0;
        const flush = () => {
            frame = 0;
            dirty.forEach(paint);
            dirty.clear();
        };
        const move = p => {
            const point = pointAt(p, rect);
            cursor(p);
            for (const item of items) {
                const next = [];
                let changed = false;
                for (const piece of item.pieces) {
                    const parts = app.splitPhotoInk(piece, last, point, item.radius);
                    if (parts) { next.push(...parts); changed = true; }
                    else next.push(piece);
                }
                if (changed) {
                    item.pieces = next;
                    item.changed = true;
                    dirty.add(item);
                }
            }
            last = point;
            if (dirty.size && !frame) frame = requestAnimationFrame(flush);
        };
        const end = commit => {
            cancelAnimationFrame(frame);
            if (commit) flush();
            cursor(null);
            const changed = items.filter(item => item.changed);
            for (const { mark, clones } of changed) {
                mark.classList.remove('photo-cut-source');
                if (commit) {
                    mark.remove();
                    for (const clone of clones) delete clone.dataset.drawingPreview;
                } else clones.forEach(clone => clone.remove());
            }
            if (commit && changed.length) {
                app.commitPhotoSelectionEdit({ states: [{ wrap }] }, before);
                app.showShiftPhotoCompareActionMessage('線の一部を消しました。「元に戻す」で復元できます。');
            }
            app.renderPhotoDrawingLayer(layer);
        };
        move(e);
        app.trackShiftPhotoCompareDrawing(e, wrap, {
            move: p => {
                for (const sample of p.getCoalescedEvents?.() || []) move(sample);
                move(p);
            },
            finish: p => { move(p); end(true); }, cancel: () => end(false)
        });
    }

    // Match the existing range selection policy for symbols (centre point). Test
    // actual segments for ink and polylines, which often have very sparse samples.
    function intersects(a,b,c,d) {
        const u = b.x-a.x, v = b.y-a.y, w = d.x-c.x, h = d.y-c.y;
        const det = u*h-v*w;
        if (Math.abs(det) < 1e-9) return false;
        const s = ((c.x-a.x)*h - (c.y-a.y)*w)/det, t = ((c.x-a.x)*v - (c.y-a.y)*u)/det;
        return s>=0 && s<=1 && t>=0 && t<=1;
    }
    function lasso(app, e, wrap, layer, rect) {
        const canvas = document.createElement('canvas');
        canvas.className = 'photo-lasso-path';
        canvas.width = Math.ceil(rect.width);
        canvas.height = Math.ceil(rect.height);
        layer.append(canvas);
        const ctx = canvas.getContext('2d'), points = [pointAt(e,rect)];
        const items = [...layer.querySelectorAll(itemSelector)].filter(mark => !app.isShiftPhotoCompareMarkLocked(mark)).map(mark => ({
            mark, path: app.isShiftPhotoComparePointPathMode(mark.dataset.mode)
                ? app.parseShiftPhotoCompareFreehandPoints(mark.dataset.points).map(p=>toPixel(p,rect))
                : [toPixel({ x: parseFloat(mark.style.left), y: parseFloat(mark.style.top) }, rect)]
        }));
        let targets = [], frame = 0;
        const hit = (path, polygon) => {
            if (path.some(p => ctx.isPointInPath(polygon,p.x,p.y,'evenodd'))) return true;
            for (let i=1; i<path.length; i++) {
                if (points.some((p,j) => intersects(path[i-1],path[i],p,points[(j+1)%points.length]))) return true;
            }
            return false;
        };
        const render = () => {
            frame = 0;
            ctx.clearRect(0,0,canvas.width,canvas.height);
            const polygon = new Path2D();
            for (const p of points) polygon.lineTo(p.x,p.y);
            polygon.closePath();
            ctx.fillStyle = '#14b8a633';
            ctx.fill(polygon,'evenodd');
            ctx.strokeStyle = '#082f49';
            ctx.lineWidth = 3;
            ctx.stroke(polygon);
            ctx.setLineDash([5,4]);
            ctx.strokeStyle = '#5eead4';
            ctx.lineWidth = 2;
            ctx.stroke(polygon);
            ctx.setLineDash([]);
            targets = [];
            for (const { mark, path } of items) {
                const selected = points.length >= 3 && hit(path, polygon);
                mark.classList.toggle('range-select-target',selected);
                if (selected) targets.push(mark);
            }
        };
        const move = p => {
            const point = pointAt(p,rect);
            if (distance(points.at(-1),point) < 2) return;
            points.push(point);
            if (!frame) frame = requestAnimationFrame(render);
        };
        const end = up => {
            cancelAnimationFrame(frame);
            if (up) render();
            canvas.remove();
            items.forEach(({mark}) => mark.classList.remove('range-select-target'));
            if (!up) return;
            if (!targets.length) return app.showShiftPhotoCompareActionMessage('図形の中心か線を囲んでください。');
            app.setShiftPhotoCompareMarkModeDirect('move');
            app.selectShiftPhotoCompareMark(null);
            for (const m of targets.slice(0,-1)) m.classList.add('selected');
            app.selectShiftPhotoCompareMark(targets.at(-1), true);
            app.syncShiftPhotoCompareSelectionState();
            app.updateShiftPhotoCompareMiniToolbar();
            app.refreshShiftPhotoCompareMarkList();
            app.showShiftPhotoCompareActionMessage(targets.length + '件選択しました。');
        };
        app.trackShiftPhotoCompareDrawing(e,wrap,{
            edgeScroll: 'fixed',
            move: p => {
                for (const sample of p.getCoalescedEvents?.() || []) move(sample);
                move(p);
            },
            finish: p => { move(p); end(p); }, cancel: () => end(null)
        });
    }
    const modes = {
        lensDraw: '拡大する部分をドラッグ。窓を押すと位置や大きさを調整できます。',
        inkCut: '消す部分をなぞってください。ペンと蛍光ペンだけが対象です。',
        lasso: '図形の中心や線を囲むと、まとめて選択できます。'
    };
    const eligible = (app, c) => app._shiftPhotoCompareContext === c && !c._imageComparison && !c._saving
        && !c._applyingImageSnapshot && !c._closing && !c._disposed && !app._shiftPhotoCompareAnimationState
        && !app._shiftPhotoCompareEyedropperTarget && !c.directColor;

    P.initializePhotoDrawingPlus = function (overlay, context, signal, drawLens, magnify) {
        const app = this;
        const tools = overlay.querySelector('.image-draw-tools');
        const controls = document.createElement('div');
        controls.className = 'photo-draw-extras';
        controls.innerHTML = `
            <button type="button" data-mark-mode="lensDraw" title="範囲をドラッグして拡大窓を作成" aria-label="拡大窓" aria-pressed="false">
                <i class="fa-solid fa-magnifying-glass-plus"></i><span>拡大窓</span>
            </button>
            <button type="button" class="photo-assist-trigger" aria-controls="photo-assist" aria-expanded="false" title="投げ縄・部分消し・精密ルーペ・手ブレ補正">
                <i class="fa-solid fa-wand-magic-sparkles"></i><span>補助</span>
            </button>`;
        tools.append(controls);
        const pop = document.createElement('div');
        pop.id = 'photo-assist';
        pop.className = 'photo-shape-panel photo-assist-panel';
        pop.setAttribute('popover','auto');
        pop.setAttribute('role','group');
        pop.setAttribute('aria-label','描画の補助');
        pop.innerHTML = `
            <header><strong>描画の補助</strong><button type="button" data-close aria-label="補助を閉じる"><i class="fa-solid fa-xmark"></i></button></header>
            <div class="photo-shape-options">
                <button type="button" data-mark-mode="lasso" aria-pressed="false"><i class="fa-solid fa-draw-polygon"></i>投げ縄</button>
                <button type="button" data-mark-mode="inkCut" aria-pressed="false"><i class="fa-solid fa-eraser"></i>部分消し</button>
            </div>
            <label class="photo-option">消し幅<input data-cutter type="range" min="6" max="80" step="2" value="20"><output class="tabular-nums">20px</output></label>
            <label class="photo-option">手ブレ補正<select data-smooth>
                <option value="0">なし</option><option value="1">弱</option><option value="2">中</option><option value="3">強</option>
            </select></label>
            <small>部分消しと手ブレ補正はペン・蛍光ペン用です。</small>
            <div class="photo-shape-options">
                <button type="button" data-loupe aria-pressed="false"><i class="fa-solid fa-crosshairs"></i>精密ルーペ</button>
                <select aria-label="精密ルーペの倍率" data-loupe-scale><option>2倍</option><option selected>3倍</option><option>5倍</option></select>
            </div>
            <button type="button" data-peek><i class="fa-solid fa-eye"></i>押す間だけ描画を隠す（空白キー）</button>
            <small>モザイクは残ります。</small>
            <section>
                <header><strong>拡大窓</strong><select data-source-shape aria-label="拡大範囲の形"><option value="circle">丸</option><option value="rect">四角</option><option value="triangle">三角</option></select></header>
                <label class="photo-check"><input type="checkbox" data-avoid checked>図形や文字を避けて配置</label>
                <label class="photo-check"><input type="checkbox" data-pair>ほかの写真にも連動して作成</label>
            </section>`;
        overlay.append(pop);
        const trigger = controls.querySelector('.photo-assist-trigger');
        const cutter = pop.querySelector('[data-cutter]'), smooth = pop.querySelector('[data-smooth]');
        const loupe = pop.querySelector('[data-loupe]'), scale = pop.querySelector('[data-loupe-scale]');
        const peek = pop.querySelector('[data-peek]');
        const pair = pop.querySelector('[data-pair]');
        const avoid = pop.querySelector('[data-avoid]');
        const shape = pop.querySelector('[data-source-shape]');
        const grid = overlay.querySelector('.shift-photo-compare-grid');
        const ring = document.createElement('div'), glass = document.createElement('canvas');
        for (const node of [ring, glass]) {
            node.hidden = true;
            node.className = node === ring ? 'photo-cut-ring' : 'photo-hand-loupe';
            node.setAttribute('aria-hidden','true');
            overlay.append(node);
        }
        const setMode = mode => {
            if (!eligible(app, context)) return;
            pop.hidePopover();
            const next = app._shiftPhotoCompareMarkMode === mode ? 'move' : mode;
            if (next === 'lensDraw' && app._shiftPhotoCompareGlobalTarget) app.toggleShiftPhotoCompareGlobalTarget();
            app.setShiftPhotoCompareMarkModeDirect(next);
            overlay.focus({preventScroll:true});
            if (modes[next]) app.showShiftPhotoCompareActionMessage(modes[next]);
        };
        for (const container of [controls, pop]) {
            for (const button of container.querySelectorAll('[data-mark-mode]')) {
                button.onclick = () => setMode(button.dataset.markMode);
            }
        }
        trigger.popoverTargetElement = pop;
        pop.querySelector('[data-close]').onclick = () => pop.hidePopover();
        const position = () => {
            if (!pop.matches(':popover-open')) return;
            const r = trigger.getBoundingClientRect();
            pop.style.left = clamp(r.right - pop.offsetWidth, 12, innerWidth - pop.offsetWidth - 12) + 'px';
            pop.style.top = clamp(r.bottom + 8, 12, innerHeight - pop.offsetHeight - 12) + 'px';
        };
        pop.addEventListener('beforetoggle', e => {
            trigger.setAttribute('aria-expanded',String(e.newState === 'open'));
            if (e.newState !== 'open') return;
            pair.disabled = grid.querySelectorAll(wrapSelector).length < 2;
            requestAnimationFrame(position);
        });
        pop.addEventListener('toggle', position);
        window.addEventListener('resize', position, {signal});
        const observer=new ResizeObserver(position);
        observer.observe(pop);
        signal.addEventListener('abort',()=>observer.disconnect());
        const prefer = (el, key, options) => {
            try {
                const saved = localStorage.getItem('photo-assist-' + key);
                if (options.includes(saved)) el.value = saved;
            } catch {}
            el.addEventListener('change', () => {
                try { localStorage.setItem('photo-assist-' + key, el.value); } catch {}
            });
        };
        prefer(smooth,'smooth',['0','1','2','3']);
        prefer(scale,'scale',['2倍','3倍','5倍']);
        prefer(shape,'shape',['circle','rect','triangle']);
        context.penSmoothing = Number(smooth.value);
        const update = () => {
            const mode = app._shiftPhotoCompareMarkMode;
            const label = mode === 'inkCut' ? '部分消し' : mode === 'lasso' ? '投げ縄' : '補助';
            trigger.querySelector('span').textContent = label;
            trigger.classList.toggle('active', label !== '補助');
            trigger.classList.toggle('loupe-on', !!context.handLoupe);
            overlay.classList.toggle('photo-assist-drag', Object.hasOwn(modes, mode));
            ring.hidden = glass.hidden = true;
        };
        smooth.onchange = () => {
            context.penSmoothing = Number(smooth.value);
            if (smooth.value !== '0') app.showShiftPhotoCompareActionMessage('次に描く線から手ブレを補正します。');
        };
        cutter.oninput = () => { cutter.nextElementSibling.textContent = cutter.value + 'px'; };
        loupe.onclick = () => {
            context.handLoupe = !context.handLoupe;
            loupe.setAttribute('aria-pressed',String(context.handLoupe));
            update();
            pop.hidePopover();
            overlay.focus({preventScroll:true});
            app.showShiftPhotoCompareActionMessage(context.handLoupe ? '精密ルーペをオンにしました。写真にカーソルを合わせてください。' : '精密ルーペをオフにしました。');
        };
        const cursor = p => {
            ring.hidden = !p;
            if (p) Object.assign(ring.style, { left:p.clientX+'px', top:p.clientY+'px', width:cutter.value+'px', height:cutter.value+'px' });
        };
        const findWrap = p => p.target.closest?.(wrapSelector) || app.findShiftPhotoCompareImageWrapAtPoint(p.clientX, p.clientY);
        const options = {capture:true, signal};
        window.addEventListener('pointerdown',e => {
            e=app.photoCursorEvent?.(e)||e;
            const mode = app._shiftPhotoCompareMarkMode;
            if (!Object.hasOwn(modes, mode) || context.toolbarCategory !== 'draw' || !grid.contains(e.target)
                || e.button !== 0 || !e.isPrimary || !eligible(app,context) || e.target.closest('button,input,textarea,select,[contenteditable=true]')) return;
            e.preventDefault();
            e.stopImmediatePropagation();
            if (context.cancelDrawing) return;
            pop.hidePopover();
            const wrap = app._shiftPhotoCompareGlobalTarget && mode !== 'lensDraw' ? grid.querySelector(sharedSelector) : findWrap(e);
            const layer = wrap?.matches(sharedSelector) ? wrap : wrap?.querySelector(layerSelector);
            const rect = layer?.getBoundingClientRect();
            if (!rect?.width || !rect.height) return app.showShiftPhotoCompareActionMessage('写真の中から操作を始めてください。');
            if (mode === 'lensDraw') return drawLens(e,wrap,layer,rect,shape.value,pair.checked && !pair.disabled);
            if (mode === 'inkCut') return trimInk(app,e,wrap,layer,rect,Number(cutter.value)/2,cursor);
            lasso(app,e,wrap,layer,rect);
        },options);

        let animation = 0, pointer;
        const clear = () => {
            cancelAnimationFrame(animation);
            animation = 0;
            pointer = null;
            ring.hidden = glass.hidden = true;
        };
        const inspect = () => {
            animation = 0;
            if (!pointer || !eligible(app,context) || !context.handLoupe) return clear();
            const {x,y,wrap} = pointer;
            const side = Math.min(150,Math.floor(Math.min(innerWidth,innerHeight)*.34));
            const gap = 24;
            let left = x + gap, top = y - gap - side;
            if (left + side + 8 > innerWidth) left = x - side - gap;
            if (top < 6) top = y + gap;
            const shown = magnify(glass,wrap,x,y,side,parseFloat(scale.value));
            glass.hidden = !shown;
            if (shown) Object.assign(glass.style, {
                width:side+'px', height:side+'px',
                left:clamp(left,6,innerWidth-side-6)+'px', top:clamp(top,6,innerHeight-side-6)+'px'
            });
        };
        window.addEventListener('pointermove', e => {
            e=app.photoCursorEvent?.(e)||e;
            if ((!context.handLoupe && app._shiftPhotoCompareMarkMode !== 'inkCut') || !e.isPrimary || !grid.contains(e.target)
                || context.toolbarCategory !== 'draw' || !eligible(app,context) || overlay.classList.contains('photo-plain-view')) return clear();
            if (app._shiftPhotoCompareMarkMode === 'inkCut') cursor(e);
            if (!context.handLoupe) return;
            const wrap = findWrap(e);
            if (!wrap) return clear();
            pointer = { x:e.clientX,y:e.clientY,wrap };
            if (!animation) animation = requestAnimationFrame(inspect);
        },options);
        grid.addEventListener('pointerleave',clear,{signal});
        for (const name of ['pointerup','pointercancel']) window.addEventListener(name, clear, options);
        let peekPointer = null;
        const stopPeek = e => {
            if (e?.pointerId != null && e.pointerId !== peekPointer) return;
            if (e?.type === 'keyup' && peekPointer != null) return;
            if (peekPointer != null && pop.matches(':popover-open')) pop.hidePopover();
            peekPointer = null;
            overlay.classList.remove('photo-plain-view');
        };
        const startPeek = e => {
            if (!eligible(app,context) || context.cancelDrawing) return;
            e.preventDefault();
            clear();
            if (e.type === 'pointerdown') {
                peekPointer = e.pointerId;
                // Keep the button rendered until release so a synthesized click cannot
                // fall through to the editor backdrop and close the current session.
                peek.setPointerCapture(e.pointerId);
            }
            overlay.classList.add('photo-plain-view');
        };
        peek.addEventListener('lostpointercapture',stopPeek);
        peek.addEventListener('click',e=>e.stopPropagation());
        peek.addEventListener('pointerdown', e => { if (e.button === 0) startPeek(e); });
        window.addEventListener('keydown',e => {
            if (e.key !== ' ' || e.repeat || e.isComposing || e.altKey || e.ctrlKey || e.metaKey || context.toolbarCategory !== 'draw') return;
            if (e.target === peek || (overlay.contains(e.target) && !e.target.closest('button,input,select,textarea,[contenteditable],:popover-open'))) startPeek(e);
        },options);
        window.addEventListener('keyup',e=>{ if (e.key === ' ') stopPeek(); },options);
        for (const type of ['blur','pointerup','pointercancel']) window.addEventListener(type,stopPeek,options);
        window.addEventListener('scroll',clear,options);
        document.addEventListener('visibilitychange',stopPeek,{signal});
        signal.addEventListener('abort',()=>{stopPeek();clear();pop.remove();ring.remove();glass.remove();},{once:true});
        return { modeChanged: update, autoAvoid: () => avoid.checked };
    };
})();
