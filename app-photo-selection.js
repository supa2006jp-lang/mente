// Direct manipulation of marks in the photo comparison editor.
(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const modes = new Set(['circle', 'rect', 'triangle', 'xmark', 'arrow', 'dimension', 'freehand', 'polyline']);
    const isArrow = mode => mode === 'arrow' || mode === 'dimension';
    const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
    const layerOf = mark => mark.closest('.shift-photo-compare-image-wrap, .shift-photo-compare-global-layer');
    const editable = context => context && !context._imageComparison && !context._saving && !context._closing;
    const px = value => Math.round(value * 100) / 100;
    // Normal symbols are saved as a base size in [24, 700] and two stretch factors in [0.5, 5].
    const minSide = 24 * 0.5, maxSide = 700 * 5, maxAspect = 5 / 0.5;
    const pathStroke = (size, stroke) => Math.max(0.5, size * 0.08 * stroke);
    // Stroke outlines have a fixed pixel width. Scale the centerline inside the requested outer edges.
    const pathAxis = (length, padding, nextPadding, scale) => {
        const span = length - padding * 2;
        return span < 0.01 ? scale : Math.max(0, length * scale - nextPadding * 2) / span;
    };
    const union = rects => {
        const left = Math.min(...rects.map(r => r.left)), top = Math.min(...rects.map(r => r.top));
        const right = Math.max(...rects.map(r => r.right)), bottom = Math.max(...rects.map(r => r.bottom));
        return { left, top, right, bottom, width: right - left, height: bottom - top,
            cx: (left + right) / 2, cy: (top + bottom) / 2 };
    };

    P.isPhotoDrawingSelection = function (marks) {
        return !!marks.length && marks.every(mark => modes.has(mark.dataset.mode) &&
            mark.dataset.animationGhost !== '1' && !mark.dataset.drawingPreview);
    };

    // The frame is a screen control. Clip only that frame, never the geometry saved on the photo.
    P.positionPhotoSelectionFrame = function (box, marks, rects, padding, panel) {
        const grid = panel.querySelector('.shift-photo-compare-grid');
        const viewport = panel.querySelector('.shift-photo-compare-viewport');
        const layers = new Set(marks.map(layerOf));
        const grips = marks.filter(m => m.dataset.curve).map(m => m.querySelector('.photo-bend')?.getBoundingClientRect()).filter(Boolean);
        const bounds = union([...rects, ...grips]);
        const area = union([...layers].map(layer => this.getShiftPhotoCompareMarkLayerRect(layer)));
        for (const region of [viewport, grid]) {
            const r = region?.getBoundingClientRect();
            if (!r?.width || !r.height) continue;
            area.left = Math.max(area.left, r.left);
            area.top = Math.max(area.top, r.top);
            area.right = Math.min(area.right, r.right);
            area.bottom = Math.min(area.bottom, r.bottom);
        }
        box.hidden = bounds.right < area.left || bounds.left > area.right || bounds.bottom < area.top ||
            bounds.top > area.bottom || area.right - area.left < 48 || area.bottom - area.top < 48;
        if (box.hidden) return;
        const origin = panel.getBoundingClientRect();
        const left = clamp(bounds.left - padding, area.left + 13, area.right - 37);
        const top = clamp(bounds.top - padding, area.top + 14, area.bottom - 38);
        const right = clamp(bounds.right + padding, left + 24, area.right - 13);
        const bottom = clamp(bounds.bottom + padding, top + 24, area.bottom - 14);
        const above = top - area.top >= 42, below = area.bottom - bottom >= 42;
        const sideBySide = above !== below;
        box.style.left = left - origin.left - panel.clientLeft + 'px';
        box.style.top = top - origin.top - panel.clientTop + 'px';
        box.style.width = right - left + 'px';
        box.style.height = bottom - top + 'px';
        box.classList.toggle('narrow', right - left < 56);
        box.classList.toggle('short', bottom - top < 56);
        box.classList.toggle('grip-below', !above && below);
        box.classList.toggle('grip-above', above && !below);
        box.classList.toggle('grip-inside', !above && !below);
        const x = (left + right) / 2;
        const mx = clamp(x - (sideBySide ? 18 : 0), area.left + 20, area.right - (sideBySide ? 51 : 20));
        box.style.setProperty('--grip-x', mx - left + 'px');
        const labelX = x + 182 < area.right ? x + 24 : Math.max(area.left + 2, x - 176);
        box.style.setProperty('--readout-x', labelX - left + 'px');
    };

    // Use the original pointer offset, even when the enlarged touch target is pressed off-centre.
    P.getPhotoResizeFactors = function (bounds, corner, dx, dy, centered = false) {
        const horizontal = corner.includes('e') ? 1 : corner.includes('w') ? -1 : 0;
        const vertical = corner.includes('s') ? 1 : corner.includes('n') ? -1 : 0;
        const w = Math.max(1, bounds.width), h = Math.max(1, bounds.height);
        const multiplier = centered ? 2 : 1;
        const ox = centered || !horizontal ? bounds.cx : horizontal > 0 ? bounds.left : bounds.right;
        const oy = centered || !vertical ? bounds.cy : vertical > 0 ? bounds.top : bounds.bottom;
        const sx = horizontal * dx * multiplier, sy = vertical * dy * multiplier;
        if (horizontal && vertical) {
            // Project onto the diagonal so a corner always preserves the aspect ratio.
            const scale = 1 + (sx * w + sy * h) / (w * w + h * h);
            return { ox, oy, sx: scale, sy: scale };
        }
        return { ox, oy, sx: 1 + sx / w, sy: 1 + sy / h };
    };

    P.getPhotoSelectionModel = function (marks = this.getShiftPhotoCompareSelectedMarks()) {
        const states = [];
        for (const mark of marks) {
            if (this.isShiftPhotoCompareMarkLocked(mark)) continue;
            const mode = mark.dataset.mode;
            if (mode === 'boxedText' && mark.dataset.regionComment === '1' && mark.dataset.animationGhost !== '1') continue;
            const wrap = layerOf(mark);
            const layer = this.getShiftPhotoCompareMarkLayerRect(wrap);
            if (!layer?.width || !layer.height) continue;
            const points = this.isShiftPhotoComparePointPathMode(mode) ? this.parseShiftPhotoCompareFreehandPoints(mark.dataset.points) : [];
            const x = parseFloat(mark.style.left) || 0, y = parseFloat(mark.style.top) || 0;
            const size = Number(mark.dataset.size) || 56;
            const stretch = Number(mark.dataset.stretch) || 1, stretchY = Number(mark.dataset.stretchY) || 1;
            const angle = Number(mark.dataset.angle) || 0;
            const rect = this.getShiftPhotoCompareMarkVisualRect(mark);
            states.push({ mark, mode, wrap, layer, rect, points, x, y, size, angle, stretch, stretchY,
                stroke: Number(mark.dataset.stroke) || 1, color: (mark.dataset.color || '#dc2626').toLowerCase(),
                arrowTarget: mark.dataset.arrowTarget, source: mark.dataset.freehandSourcePoints, fills: mark.dataset.polylineRegionFills });
        }
        if (!states.length) return null;
        const bounds = union(states.map(item => item.rect));
        const proportional = states.some(item => isArrow(item.mode) || (!item.points.length && item.angle % 90 !== 0));
        return { states, bounds, proportional };
    };

    // Limit the whole translation once. Per-point clamping would flatten a stroke at a photo edge.
    P.limitPhotoSelectionMove = function (states, dx, dy) {
        let minX = -Infinity, minY = -Infinity, maxX = Infinity, maxY = Infinity;
        for (const item of states) {
            const { layer } = item;
            for (const p of item.points.length ? item.points : [item]) {
                minX = Math.max(minX, -p.x * layer.width / 100);
                maxX = Math.min(maxX, (100 - p.x) * layer.width / 100);
                minY = Math.max(minY, -p.y * layer.height / 100);
                maxY = Math.min(maxY, (100 - p.y) * layer.height / 100);
            }
        }
        return { dx: clamp(dx, Math.min(0, minX), Math.max(0, maxX)), dy: clamp(dy, Math.min(0, minY), Math.max(0, maxY)) };
    };

    P.translatePhotoSelection = function (model, dx, dy) {
        if(this.photoEditDenied?.(model.states,'p'))return {dx:0,dy:0};
        const offset = this.limitPhotoSelectionMove(model.states, dx, dy);
        model.workshop={kind:'move',...offset};
        for (const item of model.states) {
            const tx = offset.dx * 100 / item.layer.width, ty = offset.dy * 100 / item.layer.height;
            if (item.points.length) {
                this.updateShiftPhotoCompareFreehandMark(item.mark, item.points.map(p => ({ x: p.x + tx, y: p.y + ty })));
            } else {
                item.mark.style.left = item.x + tx + '%';
                item.mark.style.top = item.y + ty + '%';
            }
            if (item.mark.dataset.animationGhost === '1') this.renderShiftPhotoCompareAnimationEndpointOrderBadge(item.mark);
        }
        return offset;
    };

    // Bound all marks by one scale. The opposite handle and the spacing within a group stay fixed.
    P.limitPhotoResizeFactors = function (model, plan) {
        const { ox, oy, sx, sy } = plan;
        let minX = 0, minY = 0, maxX = Infinity, maxY = Infinity;
        let minRatio = 0, maxRatio = Infinity;
        const uniform = sx === sy || model.proportional;
        const room = (v, origin, extent) => v === origin ? Infinity :
            Math.max(1, (v > origin ? extent - origin : -origin) / (v - origin));
        for (const item of model.states) {
            const { layer, points, size, stretch, stretchY } = item;
            const x0 = (ox - layer.left) * 100 / layer.width, y0 = (oy - layer.top) * 100 / layer.height;
            for (const p of points.length ? points : [item]) {
                maxX = Math.min(maxX, room(p.x, x0, 100));
                maxY = Math.min(maxY, room(p.y, y0, 100));
            }
            if (points.length) {
                const { width, height, padding } = item.rect;
                // A horizontal or vertical segment has no centerline span on one axis.
                if (width > padding * 2 + .01) minX = Math.max(minX, Math.min(1, (padding * 2 + 2) / width));
                if (height > padding * 2 + .01) minY = Math.max(minY, Math.min(1, (padding * 2 + 2) / height));
            } else if (isArrow(item.mode)) {
                minX = Math.max(minX, 24 / size);
                maxX = Math.min(maxX, 700 / size);
            } else {
                const swapped = item.angle % 180 !== 0;
                const w = size * (swapped ? stretchY : stretch), h = size * (swapped ? stretch : stretchY);
                minX = Math.max(minX, minSide / w);
                minY = Math.max(minY, minSide / h);
                maxX = Math.min(maxX, maxSide / w);
                maxY = Math.min(maxY, maxSide / h);
                minRatio = Math.max(minRatio, h / (w * maxAspect));
                maxRatio = Math.min(maxRatio, h * maxAspect / w);
            }
        }
        if (uniform) {
            const scale = clamp(sx === 1 ? sy : sx, Math.max(minX, minY), Math.min(maxX, maxY));
            return { ox, oy, sx: scale, sy: scale };
        }
        let x = clamp(sx, minX, maxX), y = clamp(sy, minY, maxY);
        // Prefer the untouched edge when a side handle reaches the aspect ratio limit.
        if (sx === 1) y = clamp(y, x / maxRatio, x / minRatio);
        else {
            x = clamp(clamp(x, y * minRatio, y * maxRatio), minX, maxX);
            y = clamp(y, x / maxRatio, x / minRatio);
        }
        return { ox, oy, sx: x, sy: y };
    };

    P.applyPhotoResize = function (model, plan) {
        if(this.photoEditDenied?.(model.states,'s'))return false;
        const { ox, oy, sx, sy } = this.limitPhotoResizeFactors(model, plan);
        model.workshop={kind:'resize',sx,sy};
        for (const state of model.states) {
            const { mark, layer, mode, points } = state;
            const x0 = (ox - layer.left) * 100 / layer.width, y0 = (oy - layer.top) * 100 / layer.height;
            const project = p => ({ x: x0 + (p.x - x0) * sx, y: y0 + (p.y - y0) * sy });
            const uniform = sx === sy;
            let size = clamp(state.size * (uniform ? sx : 1), 24, 700);
            let { stretch, stretchY } = state;
            if (points.length) {
                const { width, height, padding } = state.rect;
                const flat = width - 2 * padding < .01 ? sx : height - 2 * padding < .01 ? sy : null;
                if (flat !== null) {
                    const line = pathStroke(state.size, state.stroke);
                    size = clamp((line + (flat - 1) * 2 * padding) / (state.stroke * .08), 24, 700);
                }
            } else if (!isArrow(mode)) {
                const swapped = state.angle % 180 !== 0;
                const w = state.size * stretch * (swapped ? sy : sx);
                const h = state.size * stretchY * (swapped ? sx : sy);
                // Rebalance the stored values at the slider limits without moving the opposite edge.
                size = clamp(size, Math.max(24, w / 5, h / 5), Math.min(700, w / 0.5, h / 0.5));
                stretch = clamp(w / size, 0.5, 5);
                stretchY = clamp(h / size, 0.5, 5);
            }
            mark.dataset.size = String(size);
            mark.dataset.stretch = String(stretch);
            mark.dataset.stretchY = String(stretchY);
            mark.style.setProperty('--mark-size', size + 'px');
            mark.style.setProperty('--mark-scale-x', String(stretch));
            mark.style.setProperty('--mark-scale-y', String(stretchY));
            if (points.length) {
                const { width, height, left, top, padding } = state.rect;
                const next = padding + (pathStroke(size, state.stroke) - pathStroke(state.size, state.stroke)) / 2;
                const cx = (left + width / 2 - layer.left) * 100 / layer.width;
                const cy = (top + height / 2 - layer.top) * 100 / layer.height;
                const center = project({ x: cx, y: cy });
                const fx = pathAxis(width, padding, next, sx), fy = pathAxis(height, padding, next, sy);
                const fit = p => ({ x: center.x + (p.x - cx) * fx, y: center.y + (p.y - cy) * fy });
                this.updateShiftPhotoCompareFreehandMark(mark, points.map(fit));
                if (state.source) mark.dataset.freehandSourcePoints = JSON.stringify(this.parseShiftPhotoCompareFreehandPoints(state.source).map(fit));
            } else {
                const pos = this.photoPartFixed?.(mark,'p')?state:project(state);
                mark.style.left = pos.x + '%';
                mark.style.top = pos.y + '%';
            }
            if (mode === 'rect') this.refreshShiftPhotoCompareRectDashDots(mark);
            if (mode === 'xmark') this.applyShiftPhotoCompareOutlineWidthStyles(mark);
        }
        return Math.abs(sx - 1) > 1e-7 || Math.abs(sy - 1) > 1e-7;
    };

    P.restorePhotoSelectionModel = function (model) {
        for (const state of model.states) {
            const { mark, mode } = state;
            if (state.points.length) {
                this.updateShiftPhotoCompareFreehandMark(mark, state.points);
                if (state.source !== undefined) mark.dataset.freehandSourcePoints = state.source;
                if (state.fills !== undefined) mark.dataset.polylineRegionFills = state.fills;
            } else {
                mark.style.left = state.x + '%';
                mark.style.top = state.y + '%';
            }
            if (state.arrowTarget) mark.dataset.arrowTarget = state.arrowTarget;
            if (modes.has(mode)) {
                for (const key of ['size', 'angle', 'stretch', 'stretchY', 'stroke']) mark.dataset[key] = String(state[key]);
                mark.style.setProperty('--mark-size', state.size + 'px');
                mark.style.setProperty('--mark-rotate', (state.points.length ? 0 : state.angle) + 'deg');
                mark.style.setProperty('--mark-scale-x', String(state.stretch));
                mark.style.setProperty('--mark-scale-y', String(state.stretchY));
                mark.style.setProperty('--mark-stroke', String(state.stroke));
                if (mode === 'rect') this.refreshShiftPhotoCompareRectDashDots(mark);
                if (mode === 'xmark') this.applyShiftPhotoCompareOutlineWidthStyles(mark);
            }
            if (mark.dataset.animationGhost === '1') this.renderShiftPhotoCompareAnimationEndpointOrderBadge(mark);
        }
    };

    P.commitPhotoSelectionEdit = function (model, before, resize = false) {
        if (before) this.pushShiftPhotoCompareUndo(before);
        this.photoRememberEdit?.(model);
        if (resize) {
            for (const { mark, mode } of model.states) {
                if (!this.isShiftPhotoComparePointPathMode(mode)) mark.dataset.fitPhoto = '1';
            }
            this.syncPhotoSelectionSizes(model.states[0].mark);
        }
        const changes = model.skipPhotoPeers ? model.states : this._shiftPhotoCompareContext?.drawingEffects?.linkedChanges?.(model.states) || model.states;
        for (const wrap of new Set(changes.map(item => item.wrap))) {
            if (wrap.classList.contains('shift-photo-compare-global-layer')) this.syncShiftPhotoCompareGlobalMarks(wrap);
            else this.syncShiftPhotoCompareMarks(wrap);
        }
        this.refreshShiftPhotoCompareMarkList();
        this.updateShiftPhotoCompareMiniToolbar();
        this.autoSaveShiftNotebook(true);
    };

    P.syncPhotoSelectionSizes = function (mark) {
        const size = Math.round(Number(mark.dataset.size) || 56);
        this._shiftPhotoCompareMarkSize = size;
        this._shiftPhotoCompareMarkStretch = Math.round((Number(mark.dataset.stretch) || 1) * 100);
        this._shiftPhotoCompareMarkStretchY = Math.round((Number(mark.dataset.stretchY) || 1) * 100);
        this._shiftPhotoCompareMarkAngle = Number(mark.dataset.angle) || 0;
        for (const [name, value] of [['size', size], ['stretch', this._shiftPhotoCompareMarkStretch],
            ['stretch-y', this._shiftPhotoCompareMarkStretchY], ['angle', Math.round(this._shiftPhotoCompareMarkAngle)]]) {
            const label = document.getElementById('shift-photo-compare-' + name + '-value');
            if (!label) continue;
            label.textContent = String(value);
            const input = label.parentElement.querySelector('input');
            if (input) input.value = String(value);
        }
        document.querySelector('.shift-photo-angle-dial')?.style.setProperty('--angle', this._shiftPhotoCompareMarkAngle + 'deg');
        this.updateShiftPhotoCompareSample();
    };

    // A selection gesture is one change, regardless of how many pointer samples it receives.
    P.trackPhotoSelectionEdit = function (event, model, operation, apply, click) {
        const context = this._shiftPhotoCompareContext;
        if (!model || !editable(context) || context.cancelDrawing || event.button !== 0) return;
        event.preventDefault();
        event.stopPropagation();
        const box = document.getElementById('shift-photo-compare-selection-bounds');
        const overlay = document.getElementById('shift-photo-compare-overlay');
        const readout = box?.querySelector('.shift-photo-compare-resize-readout');
        const deny=operation==='move'?'p':operation==='rotate'?'a':operation==='resize'?'s':'';
        if(deny&&this.photoEditDenied?.(model.states,deny))return;
        const threshold = event.pointerType === 'touch' ? 6 : 3;
        let before = null, changed = false;
        const update = e => {
            const dx = e.clientX - event.clientX, dy = e.clientY - event.clientY;
            if (!before && Math.hypot(dx, dy) < threshold) return;
            if (!before) {
                before = this.getShiftPhotoCompareSnapshot();
                overlay.dataset.manipulating = operation;
                if(operation==='move'){
                    model.gaps=this.photoStartGapGuides?.(model);
                    model.linkReview=this.photoBeginLinkedMove?.(model);
                }
            }
            const label = apply(e, dx, dy);
            model.linkReview?.show();
            changed = !!label;
            this.updateShiftPhotoCompareSelectionBounds();
            if (readout) {
                readout.hidden = !changed;
                readout.textContent = label || '';
                readout.dataset.hint = '';
            }
        };
        const stop = () => {
            model.gaps?.dispose();
            model.linkReview?.hide();
            delete overlay.dataset.manipulating;
            if (readout) readout.hidden = true;
            this.clearShiftPhotoCompareSnapGuides();
        };
        const rollback = () => {
            stop();
            if (!before) return;
            this.restorePhotoSelectionModel(model);
            model.linkReview?.restore();
            this.updateShiftPhotoCompareMiniToolbar();
        };
        // The backdrop's click handler closes the editor. Capture inside the panel.
        this.trackShiftPhotoCompareDrawing(event, overlay.querySelector('.shift-photo-compare-panel'), {
            edgeScroll: ['move','resize','endpoint'].includes(operation) ? 'fixed' : null,
            move: update,
            finish: e => {
                update(e);
                if (!before) return click?.(e);
                if (!changed) return rollback();
                stop();
                if(this.reviewPhotoMove?.(model,before,operation))return;
                if (operation === 'rotate') this.syncPhotoSelectionSizes(model.states[0].mark);
                this.commitPhotoSelectionEdit(model, before, operation === 'resize' || operation === 'endpoint');
            },
            cancel: rollback
        });
    };

    P.startPhotoSelectionMove = function (event, marks, primary, click) {
        const model = this.getPhotoSelectionModel(marks);
        if (!model) return;
        const anchor = model.states.find(s => s.mark === primary) || model.states[0];
        const { wrap, layer } = anchor;
        const drawing = this.isPhotoDrawingSelection(marks);
        const signed = n => (n > 0 ? '+' : '') + Math.round(n);
        this.trackPhotoSelectionEdit(event, model, 'move', (e, dx, dy) => {
            const axis = e.shiftKey ? Math.abs(dx) > Math.abs(dy) ? 'x' : 'y' : '';
            if (axis === 'y') dx = 0;
            if (axis === 'x') dy = 0;
            if (!e.altKey && !e.ctrlKey && !e.metaKey && !anchor.points.length && Math.hypot(dx, dy) > 1) {
                const snapped = this.snapShiftPhotoComparePosition({
                    x: anchor.x + dx * 100 / layer.width, y: anchor.y + dy * 100 / layer.height
                }, wrap, marks, drawing ? { dx, dy, width: layer.width, height: layer.height } : null);
                dx = (snapped.x - anchor.x) * layer.width / 100;
                dy = (snapped.y - anchor.y) * layer.height / 100;
            } else this.clearShiftPhotoCompareSnapGuides();
            if(model.gaps)({dx,dy}=model.gaps.snap(dx,dy,e,axis));
            const moved = this.translatePhotoSelection(model, axis === 'y' ? 0 : dx, axis === 'x' ? 0 : dy);
            model.gaps?.paint(moved);
            if (Math.hypot(moved.dx, moved.dy) < 0.01) return '';
            return '横 ' + signed(moved.dx) + '　縦 ' + signed(moved.dy) + ' px';
        }, click);
    };

    P.startPhotoDrawingResize = function (event, marks, corner) {
        const model = this.getPhotoSelectionModel(marks);
        if (!model) return;
        this.trackPhotoSelectionEdit(event, model, 'resize', (e, dx, dy) => {
            const plan = this.getPhotoResizeFactors(model.bounds, corner, dx, dy, e.shiftKey);
            if (!this.applyPhotoResize(model, plan)) return '';
            const bounds = union(model.states.map(s => this.getShiftPhotoCompareMarkVisualRect(s.mark)));
            return Math.round(bounds.width) + ' × ' + Math.round(bounds.height) + ' px';
        });
    };

    // Numeric input, quarter turns and the drag handle all use the same pixel pivot.
    // Points are stored in layer percentages. Rotate them once in screen space, never in CSS as well.
    const rotationGeometry = ({ mark, layer }) => [
        mark, layer.left, layer.top, layer.width, layer.height, mark.style.left, mark.style.top,
        mark.dataset.angle, mark.dataset.points, mark.dataset.size, mark.dataset.stretch, mark.dataset.stretchY
    ];

    P.getPhotoRotationPivot = function (model) {
        if (model.pivot) return model.pivot;
        const { states, bounds } = model;
        if (states.length > 1) {
            // An asymmetric group's enclosing rectangle changes as it turns. Keep the original
            // center only while the same marks and layers still match the previous rotation.
            const prior = this._shiftPhotoCompareContext?.rotationGroup;
            if (prior?.geometry.length === states.length && states.every((state, i) =>
                rotationGeometry(state).every((value, j) => value === prior.geometry[i][j]))) return prior.pivot;
            return bounds;
        }
        const { points, layer, angle } = states[0];
        if (!points.length || angle % 90 === 0) return bounds;
        // A pen path stores its turned vertices, unlike a symbol with a CSS rotation.
        // Find its center in its own axes so returning to 0° also restores its position.
        const radians = angle * Math.PI / 180, cos = Math.cos(radians), sin = Math.sin(radians);
        let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
        for (const p of points) {
            const x = p.x * layer.width / 100, y = p.y * layer.height / 100;
            const u = x * cos + y * sin, v = y * cos - x * sin;
            left = Math.min(left, u); right = Math.max(right, u);
            top = Math.min(top, v); bottom = Math.max(bottom, v);
        }
        const u = (left + right) / 2, v = (top + bottom) / 2;
        return { cx: layer.left + u * cos - v * sin, cy: layer.top + u * sin + v * cos };
    };

    P.rotatePhotoSelection = function (model, degrees) {
        if(this.photoEditDenied?.(model.states,'a',model.preview))return;
        model.workshop={kind:'rotate',degrees:degrees%360};
        model.pivot ||= this.getPhotoRotationPivot(model);
        const { cx, cy } = model.pivot;
        const radians = degrees * Math.PI / 180, cos = Math.cos(radians), sin = Math.sin(radians);
        for (const state of model.states) {
            const { mark, layer, points, source } = state;
            const turn = point => {
                const x = layer.left + point.x * layer.width / 100 - cx;
                const y = layer.top + point.y * layer.height / 100 - cy;
                return {
                    x: (cx + x * cos - y * sin - layer.left) * 100 / layer.width,
                    y: (cy + x * sin + y * cos - layer.top) * 100 / layer.height
                };
            };
            mark.dataset.angle = String(((state.angle + degrees) % 360 + 360) % 360);
            if (points.length) {
                mark.style.setProperty('--mark-rotate', '0deg');
                this.updateShiftPhotoCompareFreehandMark(mark, points.map(turn));
                if (source) mark.dataset.freehandSourcePoints = JSON.stringify(this.parseShiftPhotoCompareFreehandPoints(source).map(turn));
            } else {
                if ((model.orbit || model.states.length > 1)&&!this.photoPartFixed?.(mark,'p')) {
                    const point = turn(state);
                    mark.style.left = point.x + '%';
                    mark.style.top = point.y + '%';
                }
                mark.style.setProperty('--mark-rotate', mark.dataset.angle + 'deg');
            }
        }
        if (this._shiftPhotoCompareContext && model.states.length > 1 && !model.preview) {
            this._shiftPhotoCompareContext.rotationGroup = { pivot: model.pivot, geometry: model.states.map(rotationGeometry) };
        }
    };

    P.startPhotoDrawingRotation = function (event, marks) {
        const model = this.getPhotoSelectionModel(marks);
        if (!model) return;
        const { cx, cy } = this.getPhotoRotationPivot(model);
        const direction = e => Math.atan2(e.clientY - cy, e.clientX - cx) * 180 / Math.PI;
        const start = direction(event), initial = model.states[0].angle;
        this.trackPhotoSelectionEdit(event, model, 'rotate', e => {
            const angle = initial + direction(e) - start;
            const snap = Math.round(angle / 45) * 45;
            const snapped = e.shiftKey || (!e.altKey && Math.abs(snap - angle) <= 5);
            const degrees = snapped ? snap - initial : Math.round(angle - initial);
            this.rotatePhotoSelection(model, degrees);
            return degrees % 360 === 0 ? '' : Math.round(Number(model.states[0].mark.dataset.angle)) % 360 + '°';
        }, () => this._shiftPhotoCompareContext.photoAppearance?.openAngle());
    };

    P.editPhotoSelectionByStep = function (action, x, y, repeat = false) {
        const context = this._shiftPhotoCompareContext;
        if (!editable(context) || context.cancelDrawing || this._shiftPhotoCompareMarkMode !== 'move') return;
        const marks = this.getShiftPhotoCompareSelectedMarks();
        if (!this.isPhotoDrawingSelection(marks)) return;
        const model = this.getPhotoSelectionModel(marks);
        if (!model) return;
        const { cx, cy } = model.bounds;
        const resize = action === 'size';
        const previous = context.selectionKeyStep;
        const group = repeat && previous?.action === action && previous.marks.length === marks.length &&
            marks.every((mark, i) => mark === previous.marks[i]) && previous.entry === this._shiftPhotoCompareUndoStack?.at(-1);
        const before = group ? null : this.getShiftPhotoCompareSnapshot();
        if (resize) {
            if (!this.applyPhotoResize(model, { ox: cx, oy: cy, sx: x, sy: y })) return;
        } else {
            const delta = this.translatePhotoSelection(model, x, y);
            if (Math.abs(delta.dx) + Math.abs(delta.dy) < 0.001) return;
        }
        this.commitPhotoSelectionEdit(model, before, resize);
        context.selectionKeyStep = { marks, action, entry: this._shiftPhotoCompareUndoStack?.at(-1) };
    };

    P.handlePhotoSelectionKey = function (event) {
        const context = this._shiftPhotoCompareContext;
        if (!editable(context) || context.cancelDrawing || this._shiftPhotoCompareMarkMode !== 'move' ||
            event.isComposing || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
            !event.target.closest?.('#shift-photo-compare-overlay') ||
            event.target.closest('input,textarea,select,[contenteditable],[role="tab"],[role="slider"]') ||
            document.querySelector('dialog[open], :popover-open, .shift-photo-compare-image-context-menu')) return false;
        const directions = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,-1], ArrowDown: [0,1] };
        const dir = directions[event.key];
        if ([',','.','<','>','[',']'].includes(event.key) && context.toolbarCategory === 'draw' &&
            this.isPhotoDrawingSelection(this.getShiftPhotoCompareSelectedMarks())) {
            event.preventDefault();
            if (event.key === '[' || event.key === ']') this.editPhotoAppearance({ strokeDelta: event.key === '[' ? -10 : 10 }, event.repeat);
            else this.editPhotoAppearance({ rotation: ([',','<'].includes(event.key) ? -1 : 1) * (event.shiftKey ? 15 : 1) }, event.repeat);
            return true;
        }
        const scale = ['+', '='].includes(event.key) ? 1.1 : event.key === '-' ? 1 / 1.1 : 0;
        if ((!dir && !scale) || !this.isPhotoDrawingSelection(this.getShiftPhotoCompareSelectedMarks())) return false;
        event.preventDefault();
        const step = event.shiftKey ? 10 : 1;
        if (dir) this.editPhotoSelectionByStep('move', dir[0] * step, dir[1] * step, event.repeat);
        else this.editPhotoSelectionByStep('size', scale, scale, event.repeat);
        return true;
    };

    // Drawing modes ignore the DOM hit boxes so another shape can be drawn across them.
    // A tap on ink is still a shortcut to editing, including near thin strokes on touch screens.
    P.findPhotoDrawingAt = function (event, wrap, edgeOnly = true, only = null) {
        const layer = this.getShiftPhotoCompareMarkLayerRect(wrap);
        if (!layer?.width || !layer.height) return null;
        const radius = event.pointerType === 'touch' ? 12 : edgeOnly ? 4 : 7;
        const px = event.clientX, py = event.clientY;
        const distance = (x, y, x1, y1, x2, y2) => {
            const vx = x2 - x1, vy = y2 - y1;
            const t = clamp(((x - x1) * vx + (y - y1) * vy) / (vx * vx + vy * vy || 1), 0, 1);
            return Math.hypot(x - x1 - vx * t, y - y1 - vy * t);
        };
        let best = null, nearest = Infinity;
        for (const mark of only ? [only] : Array.from(wrap.querySelectorAll('.shift-photo-compare-mark')).reverse()) {
            const { mode, drawingPreview, animationGhost } = mark.dataset;
            if (mark.classList.contains('photo-focus-muted') || mark.classList.contains('pw-peeled') || !modes.has(mode) || drawingPreview || animationGhost === '1' || mark.hidden ||
                mark.classList.contains('shift-photo-compare-animation-hidden')) continue;
            const box = mark.getBoundingClientRect();
            const bent = mode === 'arrow' && Number(mark.dataset.curve);
            if (!bent && (!box.width || px < box.left - radius || px > box.right + radius || py < box.top - radius || py > box.bottom + radius)) continue;
            const size = Number(mark.dataset.size) || 56;
            const stroke = Math.max(1, size * (mark.dataset.highlighter ? .16 : .04) * (Number(mark.dataset.stroke) || 1));
            let d = Infinity;
            const corners = this.photoOutlineRings?.(mark.dataset);
            if (mark.dataset.arcSweep) {
                const theta=(Number(mark.dataset.angle)||0)*Math.PI/180;
                const dx=px-box.left-box.width/2,dy=py-box.top-box.height/2;
                d=this.photoArcDistance(mark.dataset,dx*Math.cos(theta)+dy*Math.sin(theta),dy*Math.cos(theta)-dx*Math.sin(theta),
                    size*(Number(mark.dataset.stretch)||1),size*(Number(mark.dataset.stretchY)||1));
            } else if (corners) {
                const theta = (Number(mark.dataset.angle) || 0) * Math.PI / 180;
                const dx = px - box.left - box.width / 2, dy = py - box.top - box.height / 2;
                const hit = this.photoOutlineHit(corners, dx * Math.cos(theta) + dy * Math.sin(theta),
                    dy * Math.cos(theta) - dx * Math.sin(theta), size * (Number(mark.dataset.stretch) || 1), size * (Number(mark.dataset.stretchY) || 1));
                if (hit.inside && mark.dataset.fillWithBorder === '1' && mark.dataset.fillAlpha !== '0') return mark;
                d = hit.distance;
            } else if (this.isShiftPhotoComparePointPathMode(mode)) {
                const pts = this.parseShiftPhotoCompareFreehandPoints(mark.dataset.points);
                const x = px - layer.left, y = py - layer.top;
                for (let i = 1; i < pts.length; i++) {
                    d = Math.min(d, distance(x, y, pts[i-1].x * layer.width / 100, pts[i-1].y * layer.height / 100,
                        pts[i].x * layer.width / 100, pts[i].y * layer.height / 100));
                }
            } else if (isArrow(mode)) {
                const ends = this.getShiftPhotoCompareArrowEndpointPixels(mark, wrap);
                if (ends && bent) d = this.photoCurveDistance(ends, bent, px, py, mark.dataset);
                else if (ends) d = distance(px, py, ends.start.x, ends.start.y, ends.end.x, ends.end.y);
            } else {
                const radians = (Number(mark.dataset.angle) || 0) * Math.PI / 180;
                const dx = px - box.left - box.width / 2, dy = py - box.top - box.height / 2;
                const x = Math.abs(dx * Math.cos(radians) + dy * Math.sin(radians));
                const y = dy * Math.cos(radians) - dx * Math.sin(radians);
                const w = size * (Number(mark.dataset.stretch) || 1) / 2;
                const h = size * (Number(mark.dataset.stretchY) || 1) / 2;
                // A solid centre is ink too. Test in local coordinates so
                // rotated or stretched shapes keep their transparent corners.
                if (mark.dataset.fillWithBorder === '1' && mark.dataset.fillAlpha !== '0' && (!mark.dataset.fillPattern || mark.dataset.fillPattern === 'solid')) {
                    if (mode === 'circle' && Math.hypot(x / w, y / h) <= 1) return mark;
                    if (mode === 'rect' && x <= w && Math.abs(y) <= h) return mark;
                    if (mode === 'triangle') {
                        const path = mark.querySelector('.shift-photo-triangle-main');
                        const transform = path?.getScreenCTM();
                        if (transform && path.isPointInFill(new DOMPoint(px, py).matrixTransform(transform.inverse()))) return mark;
                    }
                }
                if (mode === 'circle') {
                    const angle = Math.atan2(y / h, x / w);
                    d = Math.hypot(w * Math.cos(angle) - x, h * Math.sin(angle) - y);
                } else if (mode === 'rect') d = Math.abs(Math.max(x - w, Math.abs(y) - h));
                else if (mode === 'xmark') d = distance(x, Math.abs(y), 0, 0, w, h);
                else d = Math.min(distance(x, y, 0, -h, w, h), distance(x, y, 0, h, w, h));
            }
            const gap = Math.max(0, d - stroke);
            if (gap <= radius && gap < nearest) { nearest = gap; best = mark; }
            if (!gap) break;
        }
        return best;
    };

    P.editTappedPhotoDrawing = function (event, wrap) {
        if (event.altKey) return false;
        const mark = this.findPhotoDrawingAt(event, wrap);
        if (!mark) return false;
        this.setShiftPhotoCompareMarkModeDirect('move');
        this.selectShiftPhotoCompareMark(mark);
        return true;
    };

    P.initializePhotoSelectionTools = function (overlay) {
        const context = this._shiftPhotoCompareContext;
        const strip = document.createElement('div');
        strip.className = 'photo-selection-strip';
        strip.hidden = true;
        strip.setAttribute('role', 'toolbar');
        strip.setAttribute('aria-label', '選択した図形の操作');
        const control = (action, icon, label, caption, title = label) =>
            '<button type="button" data-selection-action="' + action + '" title="' + title + '" aria-label="' + label + '">' +
            '<i aria-hidden="true" class="fa-solid fa-' + icon + '"></i>' + (caption ? '<span>' + caption + '</span>' : '') + '</button>';
        strip.innerHTML = `
            <strong class="photo-selection-name"></strong>
            <div class="photo-selection-step">
                ${control('smaller','minus','比率を保って縮小','','縮小（−）')}
                <button type="button" class="photo-selection-value" popovertarget="photo-selection-adjust" aria-label="サイズを指定・位置を微調整" title="サイズを指定・位置を微調整">
                    <span></span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i>
                </button>
                ${control('larger','plus','比率を保って拡大','','拡大（＋）')}
            </div>
            <span class="photo-selection-help"></span>
            ${control('multi','layer-group','複数選択','複数選択','オンにして図形を順にタップ。Shift＋クリックでも追加・解除')}
            ${control('copy','copy','選択した図形を複製','複製')}
            ${control('lock','lock-open','ロック','ロック')}
            ${control('delete','trash','選択した図形を削除','削除')}
            ${control('more','ellipsis','その他の操作','その他')}
            ${control('clear','xmark','選択解除','解除','選択解除（Esc）')}
            <div id="photo-selection-adjust" class="photo-selection-adjust" popover="auto" role="group" aria-label="位置とサイズの調整">
                <header><strong>位置とサイズ</strong>${control('close','xmark','調整を閉じる')}</header>
                <div class="photo-selection-nudge">
                    <span>移動</span>
                    ${control('left','arrow-left','左に移動')}${control('up','arrow-up','上に移動')}
                    ${control('down','arrow-down','下に移動')}${control('right','arrow-right','右に移動')}
                    <select aria-label="移動量"><option value="1">1 px</option><option value="10">10 px</option></select>
                </div>
                <div class="photo-selection-fields">
                    <label>幅 <input name="w" type="number" inputmode="decimal" min="0.01" step="any" max="9999" required> px</label>
                    <label>高さ <input name="h" type="number" inputmode="decimal" min="0.01" step="any" max="9999" required> px</label>
                </div>
                <footer><label><input type="checkbox" checked> 縦横比を固定</label>
                    <button type="button" data-selection-action="apply">適用</button>
                </footer>
                <small role="status"></small>
            </div>`;
        overlay.querySelector('.shift-photo-compare-mode-hint').after(strip);
        const find = action => strip.querySelector('[data-selection-action="' + action + '"]');
        const pop = strip.querySelector('.photo-selection-adjust');
        const width = pop.querySelector('[name=w]'), height = pop.querySelector('[name=h]');
        const ratio = pop.querySelector('[type=checkbox]');
        const more = find('more'), multi = find('multi');
        more.setAttribute('aria-controls', 'shift-photo-compare-mini-toolbar');
        more.setAttribute('aria-expanded', 'false');
        multi.setAttribute('aria-pressed', 'false');
        const expand = active => {
            overlay.classList.toggle('photo-selection-expanded', active);
            more.setAttribute('aria-expanded', String(active));
            if (active) this.updateShiftPhotoCompareMiniToolbar();
            else {
                this.setShiftPhotoCompareMiniSymbolAlignOpen(false, { persist: false });
                this.setShiftPhotoCompareMiniLayerListOpen(false, { persist: false });
                this.setShiftPhotoCompareMiniCopyPanelOpen(false);
            }
        };
        const adjust = () => {
            const model = this.getPhotoSelectionModel();
            if (!model) return;
            const b = model.bounds;
            const info = pop.querySelector('small');
            width.value = px(b.width);
            height.value = px(b.height);
            ratio.disabled = model.proportional;
            if (ratio.disabled) ratio.checked = true;
            let last = width;
            const factors = () => {
                const sx = width.valueAsNumber === px(b.width) ? 1 : width.valueAsNumber / b.width;
                const sy = height.valueAsNumber === px(b.height) ? 1 : height.valueAsNumber / b.height;
                const scale = last === width ? sx : sy;
                return ratio.checked ? { sx: scale, sy: scale } : { sx, sy };
            };
            const preview = () => {
                info.classList.remove('limited');
                if (!width.validity.valid || !height.validity.valid) {
                    info.textContent = '幅と高さに正の数を入力してください';
                    return;
                }
                const { sx, sy } = factors();
                const actual = this.limitPhotoResizeFactors(model, { ox: b.cx, oy: b.cy, sx, sy });
                const limited = Math.abs(actual.sx - sx) * b.width > 0.05 || Math.abs(actual.sy - sy) * b.height > 0.05;
                info.classList.toggle('limited', limited);
                info.textContent = limited ? '調整できる範囲で ' + px(actual.sx * b.width) + ' × ' + px(actual.sy * b.height) + ' px に変更'
                    : ratio.disabled ? '矢印・斜めの図形は縦横比を保って調整します' : '矢印キーで1px、Shift＋矢印で10px移動';
            };
            const link = input => {
                last = input;
                if (ratio.checked && input.valueAsNumber > 0) {
                    if (input === width) height.value = Math.max(0.01, px(input.valueAsNumber * b.height / b.width));
                    else width.value = Math.max(0.01, px(input.valueAsNumber * b.width / b.height));
                }
                preview();
            };
            width.oninput = () => link(width);
            height.oninput = () => link(height);
            ratio.onchange = () => link(last);
            preview();
            find('apply').onclick = () => {
                if (![width, height].every(input => input.reportValidity())) return;
                const { sx, sy } = factors();
                pop.hidePopover();
                this.editPhotoSelectionByStep('size', sx, sy);
            };
        };
        pop.addEventListener('beforetoggle', e => { if (e.newState === 'open') adjust(); });
        pop.addEventListener('toggle', e => {
            if (e.newState === 'open') this.positionPhotoSelectionPopup(overlay, pop, dimensions);
        });
        pop.addEventListener('keydown', e => {
            if (e.key !== 'Enter' || ![width, height].includes(e.target)) return;
            e.preventDefault();
            e.stopPropagation();
            find('apply').click();
        });
        for (const [key, dx, dy] of [['left', -1, 0], ['right', 1, 0], ['up', 0, -1], ['down', 0, 1]]) {
            find(key).onclick = () => {
                const step = Number(pop.querySelector('select').value);
                this.editPhotoSelectionByStep('move', dx * step, dy * step);
            };
        }
        find('close').onclick = () => pop.hidePopover();
        find('smaller').onclick = () => this.editPhotoSelectionByStep('size', 1 / 1.1, 1 / 1.1);
        find('larger').onclick = () => this.editPhotoSelectionByStep('size', 1.1, 1.1);
        find('copy').onclick = () => this.copySelectedShiftPhotoCompareMark();
        find('lock').onclick = () => this.toggleSelectedShiftPhotoCompareMarkLock();
        find('delete').onclick = () => this.deleteSelectedShiftPhotoCompareMark();
        find('clear').onclick = () => this.clearShiftPhotoCompareSelection();
        more.onclick = () => expand(more.getAttribute('aria-expanded') !== 'true');
        multi.onclick = () => {
            context.photoMultiSelect = !context.photoMultiSelect;
            multi.setAttribute('aria-pressed', String(context.photoMultiSelect));
            this.updateShiftPhotoCompareSelectionBounds();
        };
        const hideExtras = () => {
            if (context.photoAppearance?.close()) return true;
            if (pop.matches(':popover-open')) { pop.hidePopover(); return true; }
            if (overlay.classList.contains('photo-selection-expanded')) { expand(false); return true; }
            return false;
        };
        context.hideSelectionExtras = hideExtras;
        overlay.addEventListener('pointerdown', e => {
            if (!e.target.closest('.photo-selection-strip, .shift-photo-compare-mini-toolbar, .photo-appearance, .photo-appearance-tools, .photo-shape-panel')) hideExtras();
        }, true);
        const name = strip.querySelector('.photo-selection-name'), hint = strip.querySelector('.photo-selection-help');
        const dimensions = strip.querySelector('.photo-selection-value');
        const value = dimensions.querySelector('span');
        const lock = find('lock');
        let primary = null;
        context.renderPhotoSelection = (selected, bounds) => {
            context.updatePhotoChoices?.(selected);
            context.fineSelection?.(selected);
            const active = !!bounds && this.isPhotoDrawingSelection(selected) && this._shiftPhotoCompareMarkMode === 'move';
            if (context.rotationGroup && (!active || context.rotationGroup.geometry.some(([mark]) => !selected.includes(mark)))) {
                delete context.rotationGroup;
            }
            if (!overlay.dataset.manipulating || ['rotate','endpoint'].includes(overlay.dataset.manipulating)) {
                context.photoAppearance?.sync(active ? selected : []);
                context.drawingEffects?.sync(active ? selected : []);
            }
            if (!active) {
                if (!strip.hidden) {
                    hideExtras();
                    multi.setAttribute('aria-pressed', 'false');
                    context.photoMultiSelect = false;
                    overlay.classList.remove('photo-selection-active');
                    strip.hidden = true;
                    primary = null;
                }
                return;
            }
            const locked = selected.every(mark => this.isShiftPhotoCompareMarkLocked(mark));
            const label = Math.round(bounds.width) + ' × ' + Math.round(bounds.height);
            if (value.textContent !== label) {
                value.textContent = label;
                dimensions.setAttribute('aria-label', label + ' px、サイズと位置を調整');
            }
            if (overlay.dataset.manipulating) return;
            if (primary && !selected.includes(primary)) hideExtras();
            primary = selected[0];
            overlay.classList.add('photo-selection-active');
            strip.hidden = false;
            lock.querySelector('i').className = 'fa-solid fa-' + (locked ? 'lock' : 'lock-open');
            lock.querySelector('span').textContent = locked ? 'ロック解除' : 'ロック';
            lock.setAttribute('aria-pressed', String(locked));
            lock.title = locked ? 'ロックを解除' : '選択した図形をロック';
            lock.setAttribute('aria-label', lock.title);
            strip.classList.toggle('locked', locked);
            for (const button of [dimensions,find('larger'),find('smaller'),find('delete')]) button.disabled = locked;
            name.textContent = selected.length === 1 ? this.getShiftPhotoCompareMarkLabel(primary, 0).replace(/^\d+\.\s*/, '') : selected.length + '件選択';
            multi.dataset.caption = selected.length === 1 ? '複数' : selected.length + '件';
            multi.setAttribute('aria-label', '複数選択、' + selected.length + '件選択中');
            const proportional = selected.some(mark => isArrow(mark.dataset.mode) ||
                (!this.isShiftPhotoComparePointPathMode(mark.dataset.mode) && Number(mark.dataset.angle) % 90));
            hint.textContent = locked ? 'ロックを解除すると編集できます' : context.photoMultiSelect ? 'タップで追加・解除　ドラッグでまとめて移動'
                : selected.length === 1 && isArrow(primary.dataset.mode) ? '両端で長さと向きを調整　Shiftで45°刻み'
                : selected.length === 1 && primary.dataset.mode === 'polyline' ? '青点で形を調整　端点をタップで続きを描く'
                : proportional ? '四隅で縦横比を保って拡大縮小　矢印キーで移動'
                : bounds.width < 44 || bounds.height < 44 ? '四隅で拡大縮小　サイズ表示から幅と高さを指定'
                : '四隅で拡大縮小　辺で幅・高さ　矢印キーで移動';
        };
    };
})();
