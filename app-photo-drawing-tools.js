(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const shapeNames = { circle: '丸', rect: '四角', triangle: '三角' };
    const isShape = mode => Object.hasOwn(shapeNames, mode);
    const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
    const num = (value, fallback = 0) => Number.isFinite(parseFloat(value)) ? parseFloat(value) : fallback;
    const validId = value => typeof value === 'string' && /^[\w-]{1,80}$/.test(value);
    const layerSelector = '.shift-photo-compare-mark-layer, .shift-photo-compare-global-layer';
    const wrapOf = mark => mark.closest('.shift-photo-compare-image-wrap, .shift-photo-compare-global-layer');
    const imageOf = layer => layer.closest('.shift-photo-compare-image-wrap')?.querySelector(':scope > img');
    const editable = (app, context) => app._shiftPhotoCompareContext === context && !context._saving &&
        !context._imageComparison && !context._applyingImageSnapshot && !context._disposed;

    // The same optional fields round-trip through saved versions, undo, and DOM data attributes.
    P.photoDrawingFields = function (data) {
        const fields = {};
        if (isShape(data.mode)) {
            if (validId(data.shapeId)) fields.shapeId = data.shapeId;
            if (num(data.spotlight) > 0) fields.spotlight = clamp(num(data.spotlight), 15, 85);
            if (num(data.lensZoom) > 0) {
                fields.lensZoom = clamp(num(data.lensZoom), 1.5, 5);
                fields.lensX = clamp(num(data.lensX, 75), 0, 100);
                fields.lensY = clamp(num(data.lensY, 25), 0, 100);
                // Use percentages of the same diagonal for both axes, even on rotated photos.
                if (num(data.lensWidth) > 0 && num(data.lensHeight) > 0) {
                    fields.lensWidth = clamp(num(data.lensWidth), .001, 100);
                    fields.lensHeight = clamp(num(data.lensHeight), .001, 100);
                }
            }
        } else if (data.mode === 'arrow' && validId(data.arrowTarget)) {
            fields.arrowTarget = data.arrowTarget;
        } else if (data.mode === 'freehand' && (data.highlighter === '1' || data.highlighter === true)) {
            fields.highlighter = true;
        }
        return fields;
    };
    P.photoDrawingHtml = function (data) {
        return Object.entries(this.photoDrawingFields(data)).map(([key, value]) =>
            ' data-' + key.replace(/[A-Z]/g, c => '-' + c.toLowerCase()) + '="' + (value === true ? 1 : value) + '"').join('');
    };

    // Recognise a single closed stroke only after the pen has paused. Simplify both arcs
    // of a closed path, so the starting point can be on a side as well as at a corner.
    const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const dot = (p, axis) => p.x * axis.x + p.y * axis.y;
    const cross = (p, q) => p.x * q.y - p.y * q.x;
    const delta = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
    const direction = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
    function orientedBounds(points, angle = 0) {
        const axis = { x: Math.cos(angle), y: Math.sin(angle) };
        const u = points.map(p => dot(p, axis)), v = points.map(p => cross(axis, p));
        const x0 = Math.min(...u), x1 = Math.max(...u), y0 = Math.min(...v), y1 = Math.max(...v);
        const x = (x0 + x1) / 2, y = (y0 + y1) / 2, w = x1 - x0, h = y1 - y0;
        return { x: x * axis.x - y * axis.y, y: x * axis.y + y * axis.x, w, h, angle, axis };
    }
    function cornersOf(points, tolerance) {
        const far = p => points.reduce((q, r) => distance(p, q) > distance(p, r) ? q : r);
        const first = far(far(points[0])), last = far(first);
        const i = points.indexOf(first), path = [...points.slice(i), ...points.slice(0, i), first];
        const corners = [];
        function arc(a, b) {
            if (corners.length > 5) return;
            const v = delta(path[b], path[a]);
            let best = tolerance * distance(path[b], path[a]), pivot = -1;
            for (let j = a + 1; j < b; j++) {
                const d = Math.abs(cross(v, delta(path[j], path[a])));
                if (d > best) { pivot = j; best = d; }
            }
            if (pivot === -1) corners.push(path[a]);
            else { arc(a, pivot); arc(pivot, b); }
        }
        const middle = path.indexOf(last);
        arc(0, middle);
        arc(middle, path.length - 1);
        return corners;
    }
    P.recognizePhotoPenShape = function (points, rect) {
        if (points.length < 4) return null;
        const path = points.map(({ x, y }) => ({ x: x * rect.width / 100, y: y * rect.height / 100 }));
        let box = orientedBounds(path);
        const short = Math.min(box.w, box.h), long = Math.max(box.w, box.h);
        if (short < 18 || long > short * 6 || distance(path[0], path.at(-1)) > Math.max(8, short * .32)) return null;
        let length = 0, area = 0;
        path.forEach((p, i) => {
            const q = path[(i + 1) % path.length];
            length += distance(p, q);
            area += cross(p, q);
        });
        area = Math.abs(area) / 2;
        if (length > 2.65 * (box.w + box.h) || area < .2 * box.w * box.h) return null;
        const corners = cornersOf(path, Math.max(3, short * .078));
        let mode;
        if (corners.length === 3) {
            mode = 'triangle';
            // Use the most symmetric side as the base. The existing triangle SVG is inset.
            let best = Infinity;
            corners.forEach((p, i) => {
                const a = corners[(i + 1) % 3], b = corners[(i + 2) % 3];
                let angle = direction(a, b);
                if (cross(delta(b, a), delta(p, a)) > 0) angle += Math.PI;
                const diff = Math.abs(distance(p, a) - distance(p, b)) / distance(a, b) - .08 * Math.cos(angle);
                if (diff < best) { best = diff; box = orientedBounds(corners, angle); }
            });
            if (best > .55 || Math.abs(area / (box.w * box.h) - .5) > .14) return null;
            box.w /= .76;
            box.h /= .66;
            box.x -= box.axis.y * box.h * .01;
            box.y += box.axis.x * box.h * .01;
        } else if (corners.length === 4) {
            mode = 'rect';
            const angles = corners.map((a, i) => direction(a, corners[(i + 1) % 4]));
            const theta = Math.atan2(angles.reduce((s, a) => s + Math.sin(4 * a), 0),
                angles.reduce((s, a) => s + Math.cos(4 * a), 0)) / 4;
            if (angles.some(a => Math.abs(Math.sin(2 * (a - theta))) > .53)) return null;
            box = orientedBounds(path, Math.abs(theta) < .06 ? 0 : theta);
            if (area / (box.w * box.h) < .79) return null;
        } else {
            mode = 'circle';
            if (path.length < 8) return null;
            // Try tilted ovals as well. Count distance, not raw pointer event frequency.
            let best = Infinity;
            for (let i = 0; i < 18; i++) {
                const bounds = orientedBounds(path, i * Math.PI / 36);
                if (Math.min(bounds.w, bounds.h) < 16) continue;
                const error = path.reduce((sum, p, j) => {
                    const v = delta(p, bounds);
                    const d = Math.hypot(2 * dot(v, bounds.axis) / bounds.w, 2 * cross(bounds.axis, v) / bounds.h);
                    return sum + (d - 1) ** 2 * distance(p, path[(j + 1) % path.length]);
                }, 0) / length + (i ? .00075 : 0);
                if (error < best) { box = bounds; best = error; }
            }
            if (best > .012 || Math.abs(area / (box.w * box.h) - Math.PI / 4) > .13) return null;
        }
        if (Math.min(box.w, box.h) < 16 || Math.max(box.w, box.h) > 6 * Math.min(box.w, box.h)) return null;
        const geometry = this.getShiftPhotoCompareDragGeometry(mode, { x: 0, y: 0 }, { x: box.w, y: box.h });
        return { ...geometry, mode, x: 100 * box.x / rect.width, y: 100 * box.y / rect.height,
            angle: (box.angle * 180 / Math.PI + 360) % 360, fitPhoto: true };
    };

    P.photoPenHold = function (mark, rect) {
        const context = this._shiftPhotoCompareContext;
        if (!context?.autoShape || mark.dataset.highlighter) return null;
        let timer, anchor, preview;
        const clear = () => {
            clearTimeout(timer);
            preview?.remove();
            preview = null;
            mark.style.removeProperty('visibility');
        };
        const moved = e => !anchor || Math.hypot(e.clientX - anchor.x, e.clientY - anchor.y) > 5;
        return {
            track: (e, points) => {
                if (!moved(e)) return;
                clear();
                anchor = { x: e.clientX, y: e.clientY };
                if (points.length < 4) return;
                timer = setTimeout(() => {
                    if (!mark.isConnected || !editable(this, context) || !context.cancelDrawing) return;
                    const shape = this.recognizePhotoPenShape(points, rect);
                    if (!shape) return;
                    const data = mark.dataset;
                    const template = document.createElement('template');
                    template.innerHTML = this.getShiftPhotoCompareMarkHtml({
                        ...shape, color: data.color, fillWithBorder: context.autoShapeFill, fillPattern: 'solid',
                        stroke: data.stroke, dashed: data.dashed, outline: data.outline, innerOutline: data.innerOutline,
                        outerOutlineColor: data.outerOutlineColor, innerOutlineColor: data.innerOutlineColor,
                        outerOutlineWidth: data.outerOutlineWidth, innerOutlineWidth: data.innerOutlineWidth });
                    preview = template.content.firstElementChild;
                    preview.dataset.drawingPreview = '1';
                    mark.style.visibility = 'hidden';
                    mark.after(preview);
                    this.showShiftPhotoCompareActionMessage((context.autoShapeFill ? '塗りつぶしの' : '') + shapeNames[shape.mode] + 'に整形　離して確定・動かして手描きに戻す');
                }, 580);
            },
            finish: e => {
                clearTimeout(timer);
                if (moved(e)) clear();
                if (preview) mark.remove();
                return preview;
            },
            cancel: clear
        };
    };

    // Geometry is in output pixels for exports and CSS pixels for the editor.
    function geometry(mark, { rect, sizeScale = 1 }) {
        const d = mark.dataset, size = num(d.size, 56) * sizeScale;
        return { mode: d.mode, x: rect.x + num(mark.style.left) * rect.width / 100,
            y: rect.y + num(mark.style.top) * rect.height / 100,
            w: size * num(d.stretch, 1), h: size * num(d.stretchY, 1),
            angle: num(d.angle) * Math.PI / 180, sizeScale, color: d.color || '#dc2626' };
    }
    P.photoMaskGeometry = geometry;
    const triangle = [[0, -.34], [.38, .32], [-.38, .32]];
    const rectangle = [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]];
    function vertices(box) {
        const c = Math.cos(box.angle), s = Math.sin(box.angle);
        return (box.mode === 'triangle' ? triangle : rectangle).map(([a, b]) => ({
            x: box.x + c * a * box.w - s * b * box.h, y: box.y + s * a * box.w + c * b * box.h
        }));
    }
    function trace(path, box) {
        if (box.mode === 'circle') {
            path.moveTo(box.x + Math.cos(box.angle) * box.w / 2, box.y + Math.sin(box.angle) * box.w / 2);
            path.ellipse(box.x, box.y, box.w / 2, box.h / 2, box.angle, 0, 2 * Math.PI);
        } else {
            vertices(box).forEach(({ x, y }, i) => i ? path.lineTo(x, y) : path.moveTo(x, y));
        }
        path.closePath();
        return path;
    }
    function boundary(box, toward) {
        const v = delta(toward, box);
        if (!v.x && !v.y) v.x = -1;
        let t = Infinity;
        if (box.mode === 'circle') {
            const axis = { x: Math.cos(box.angle), y: Math.sin(box.angle) };
            t = .5 / Math.hypot(dot(v, axis) / box.w, cross(axis, v) / box.h);
        } else {
            const points = vertices(box);
            points.forEach((a, i) => {
                const b = points[(i + 1) % points.length];
                const edge = delta(b, a), k = cross(v, edge);
                if (!k) return;
                const u = cross(delta(a, box), v) / k;
                const hit = cross(delta(a, box), edge) / k;
                if (hit > 0 && u >= -1e-6 && u <= 1.000001) t = Math.min(t, hit);
            });
        }
        return Number.isFinite(t) ? { x: box.x + t * v.x, y: box.y + t * v.y } : box;
    }

    const minLensSide = 16;
    const lensUnit = photo => Math.hypot(photo.width, photo.height) / 100;
    function lensBox(source, photo, d) {
        const zoom = clamp(num(d.lensZoom), 1.5, 5);
        const c = Math.abs(Math.cos(source.angle)), s = Math.abs(Math.sin(source.angle));
        const margin = Math.min(6 * source.sizeScale, .05 * Math.min(photo.width, photo.height));
        let w, h;
        if (num(d.lensWidth) > 0 && num(d.lensHeight) > 0) {
            const unit = lensUnit(photo);
            w = num(d.lensWidth) * unit;
            h = num(d.lensHeight) * unit;
            const fit = Math.min(1, (photo.width - 2 * margin) / (w * c + h * s),
                (photo.height - 2 * margin) / (h * c + w * s));
            w *= fit;
            h *= fit;
        } else {
            // Unedited lenses keep their original zoom-dependent framing.
            w = source.w * (source.mode === 'triangle' ? .76 : 1);
            h = source.h * (source.mode === 'triangle' ? .66 : 1);
            const scale = Math.min(zoom, photo.width * .55 / (w * c + h * s), photo.height * .55 / (h * c + w * s));
            w *= scale;
            h *= scale;
        }
        const edgeX = (w * c + h * s) / 2 + margin, edgeY = (h * c + w * s) / 2 + margin;
        const x = photo.x + clamp(num(d.lensX, 75) * photo.width / 100, edgeX, photo.width - edgeX);
        const y = photo.y + clamp(num(d.lensY, 25) * photo.height / 100, edgeY, photo.height - edgeY);
        return { ...source, mode: source.mode === 'circle' ? 'circle' : 'rect', x, y, zoom, w, h, edgeX, edgeY, margin };
    }
    // A grip fixes the opposite edge. Typed dimensions grow around the centre and
    // move it inward only as far as needed to keep the rotated frame in the photo.
    function resizeLens(d, { source, photo, lens }, dw, dh, sx = 0, sy = 0) {
        const c = Math.cos(lens.angle), s = Math.sin(lens.angle);
        const dx = (sx * dw * c - sy * dh * s) / 2, dy = (sx * dw * s + sy * dh * c) / 2;
        const ex = (Math.abs(c) * dw + Math.abs(s) * dh) / 2;
        const ey = (Math.abs(s) * dw + Math.abs(c) * dh) / 2;
        let t = 1;
        const limit = (room, growth) => {
            if (growth > 1e-7) t = Math.min(t, Math.max(0, room) / growth);
        };
        limit(lens.w - Math.min(minLensSide, lens.w), -dw);
        limit(lens.h - Math.min(minLensSide, lens.h), -dh);
        if (sx || sy) {
            limit(lens.x - photo.x - lens.edgeX, ex - dx);
            limit(photo.x + photo.width - lens.x - lens.edgeX, ex + dx);
            limit(lens.y - photo.y - lens.edgeY, ey - dy);
            limit(photo.y + photo.height - lens.y - lens.edgeY, ey + dy);
        } else {
            limit(photo.width / 2 - lens.edgeX, ex);
            limit(photo.height / 2 - lens.edgeY, ey);
        }
        if ((sx || sy) && Math.hypot(dw, dh) * t < .25) return;
        const unit = lensUnit(photo);
        d.lensWidth = (lens.w + dw * t) / unit;
        d.lensHeight = (lens.h + dh * t) / unit;
        setLensCenter(d, lens.x + dx * t, lens.y + dy * t, photo, lensBox(source, photo, d));
    }
    function setLensCenter(d, x, y, photo, lens) {
        d.lensX = String(100 * clamp(x - photo.x, lens.edgeX, photo.width - lens.edgeX) / photo.width);
        d.lensY = String(100 * clamp(y - photo.y, lens.edgeY, photo.height - lens.edgeY) / photo.height);
    }
    function positionLens(source, photo, d) {
        const { edgeX, edgeY } = lensBox(source, photo, d);
        const x = source.x - photo.x, y = source.y - photo.y;
        const right = x < photo.width / 2, below = y < photo.height / 2;
        const farX = right ? photo.width - edgeX : edgeX, farY = below ? photo.height - edgeY : edgeY;
        // Leave room for the leader, with a diagonal offset when the source is near the centre.
        const pad = 36 * source.sizeScale;
        const dx = Math.min(Math.abs(farX - x), source.w / 2 + edgeX + pad);
        const dy = Math.min(Math.abs(farY - y), source.h / 2 + edgeY + pad);
        setLensCenter(d, source.x + (right ? dx : -dx), source.y + (below ? dy : -dy), photo, { edgeX, edgeY });
    }
    function drawLens(app, ctx, source, lens, image, photo, masked, stamps) {
        const { x, y, zoom, sizeScale } = lens;
        const start = boundary(source, lens), end = boundary(lens, source);
        ctx.save();
        const line = new Path2D();
        if (dot(delta(end, start), delta(lens, source)) > 0) {
            line.moveTo(start.x, start.y);
            line.lineTo(end.x, end.y);
        }
        const frame = trace(new Path2D(), lens);
        line.addPath(frame);
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.lineWidth = 5 * sizeScale;
        ctx.strokeStyle = '#fff';
        ctx.stroke(line);
        ctx.save();
        ctx.clip(frame);
        ctx.fillStyle = '#172033';
        ctx.fill(frame);
        ctx.translate(x, y);
        ctx.scale(zoom, zoom);
        ctx.translate(-source.x, -source.y);
        ctx.drawImage(image, photo.x, photo.y, photo.width, photo.height);
        for (const { mark, img, projection } of stamps) {
            const d = mark.dataset;
            app.paintShiftPhotoCompareStamp(ctx, img, mark, {
                ...geometry(mark, projection), size: num(d.size, 56) * projection.sizeScale,
                stretch: num(d.stretch, 1), stretchY: num(d.stretchY, 1), stroke: num(d.stroke, 1),
                outlineEnabled: d.outline !== '0', outerOutlineColor: d.outerOutlineColor || '#ffffff'
            });
        }
        // Never expose original pixels behind a mosaic, even if the mask belongs to a shared layer.
        for (const box of masked) {
            const mask = trace(new Path2D(), box);
            ctx.fillStyle = ctx.strokeStyle = '#334155';
            ctx.lineWidth = Math.max(2, sizeScale * 2);
            ctx.fill(mask);
            ctx.stroke(mask);
        }
        ctx.restore();
        ctx.lineWidth = 2.5 * sizeScale;
        ctx.strokeStyle = lens.color;
        ctx.stroke(line);
        ctx.restore();
    }

    // Paint the whole marker layer once at a fixed opacity. Crossings and retracing do not darken.
    function strokeInk(app, ctx, mark, { rect, sizeScale }) {
        const d = mark.dataset;
        const points = app.parseShiftPhotoCompareFreehandPoints(d.points || '[]');
        if (points.length < 2) return;
        ctx.beginPath();
        for (const p of points) ctx.lineTo(rect.x + p.x * rect.width / 100, rect.y + p.y * rect.height / 100);
        ctx.lineWidth = Math.max(2, num(d.size, 56) * .32 * num(d.stroke, 1)) * sizeScale;
        ctx.strokeStyle = d.color || '#facc15';
        ctx.lineJoin = ctx.lineCap = 'round';
        ctx.stroke();
    }
    P.drawPhotoEffects = function (ctx, marks, projection, image, photo, masks = [], stamps = [], preview = null) {
        const project = mark => typeof projection === 'function' ? projection(mark) : projection;
        const spots = [], lenses = [], strokes = [];
        const masked = [...masks];
        for (const mark of marks) {
            const d = mark.dataset;
            if (d.highlighter === '1') strokes.push(mark);
            if (!image || !photo) continue;
            if (d.mode === 'mosaic') masked.push(geometry(mark, project(mark)));
            if (!d.spotlight && !d.lensZoom) continue;
            const source = geometry(mark, project(mark));
            if (d.spotlight) spots.push({ source, shade: num(d.spotlight) / 100 });
            if (d.lensZoom) lenses.push({ mark, source, lens: lensBox(source, photo, preview?.mark === mark ? preview : d) });
        }
        if (spots.length || lenses.length) {
            ctx.save();
            const frame = new Path2D();
            frame.rect(photo.x, photo.y, photo.width, photo.height);
            ctx.clip(frame);
            if (spots.length) {
                ctx.save();
                for (const { source } of spots) ctx.clip(trace(new Path2D(frame), source), 'evenodd');
                ctx.fillStyle = 'rgba(0,0,0,' + spots[0].shade + ')';
                ctx.fill(frame);
                ctx.restore();
            }
            for (const { source, lens } of lenses) drawLens(this, ctx, source, lens, image, photo, masked, stamps);
            ctx.restore();
        }
        if (strokes.length) {
            ctx.save();
            ctx.globalAlpha *= .42;
            if (strokes.length === 1) {
                strokeInk(this, ctx, strokes[0], project(strokes[0]));
            } else {
                const buffer = document.createElement('canvas');
                buffer.width = ctx.canvas.width;
                buffer.height = ctx.canvas.height;
                const ink = buffer.getContext('2d');
                ink.setTransform(ctx.getTransform());
                for (const mark of strokes) strokeInk(this, ink, mark, project(mark));
                ctx.resetTransform();
                ctx.drawImage(buffer, 0, 0);
                buffer.width = 0;
            }
            ctx.restore();
        }
        return lenses;
    };

    const markSelector = '.shift-photo-compare-mark:not([data-animation-ghost="1"])';
    // Settings previews use disposable clones. Draw the clone in place of the source,
    // but keep snapshots, arrow targets and exports tied to the committed marks.
    const previewSelector = markSelector + ', .photo-appearance-ghost';
    const localLayer = layer => layer.matches('.shift-photo-compare-mark-layer');
    const layerOf = wrap => wrap?.classList?.contains('shift-photo-compare-image-wrap')
        ? wrap.querySelector(':scope > .shift-photo-compare-mark-layer') : wrap;
    const projected = (r, origin = { left: 0, top: 0 }) => ({
        rect: { x: r.left - origin.left, y: r.top - origin.top, width: r.width, height: r.height }, sizeScale: 1
    });
    const linked = new WeakMap();
    const linkKey = (arrow, target, rect) => [rect.width, rect.height, arrow.dataset.arrowTarget, ...[arrow, target].flatMap(m =>
        [m.style.left, m.style.top, m.dataset.mode, m.dataset.size, m.dataset.angle, m.dataset.stretch, m.dataset.stretchY])].join('/');
    P.refreshPhotoArrows = function (wrap, removeOrphans = false) {
        const layer = layerOf(wrap);
        if (!layer?.querySelector?.('[data-arrow-target]')) return;
        const rect = layer.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const shapes = new Map();
        for (const shape of layer.querySelectorAll(markSelector + '[data-shape-id]')) {
            if (!shapes.has(shape.dataset.shapeId)) shapes.set(shape.dataset.shapeId, shape);
        }
        for (const arrow of layer.querySelectorAll(markSelector + '[data-arrow-target]')) {
            const target = shapes.get(arrow.dataset.arrowTarget);
            if (!target) {
                if (removeOrphans) delete arrow.dataset.arrowTarget;
                continue;
            }
            const previous = linked.get(arrow);
            const key = linkKey(arrow, target, rect);
            if (key === previous?.key) continue;
            const endpoints = this.getShiftPhotoCompareArrowEndpointPixels(arrow, layer);
            if (!endpoints) continue;
            // If only the target moved, reuse the original tail. Repeated CSS percentage rounding
            // would otherwise make the tail walk across the photo during a long drag.
            const signature = () => [arrow.style.left, arrow.style.top, arrow.dataset.angle, arrow.dataset.size, arrow.dataset.stretch].join('/');
            const tail = previous?.signature === signature() ? previous.tail :
                { x: (endpoints.start.x - rect.left) / rect.width, y: (endpoints.start.y - rect.top) / rect.height };
            const start = { x: rect.left + tail.x * rect.width, y: rect.top + tail.y * rect.height };
            const box = geometry(target, projected(rect));
            const tip = boundary(box, start);
            // The arrowhead has a minimum width. Slide the tail out temporarily when
            // the target crosses it, keeping the point on the outline and facing in.
            const radius = distance(box, tip);
            const minLength = num(arrow.dataset.size, 56) * .7;
            if (radius && distance(start, box) - radius < minLength) {
                start.x = tip.x + (tip.x - box.x) * minLength / radius;
                start.y = tip.y + (tip.y - box.y) * minLength / radius;
            }
            this.updateShiftPhotoCompareArrowFromEndpoints(arrow, layer, start, tip);
            linked.set(arrow, { tail, signature: signature(), key: linkKey(arrow, target, rect) });
        }
    };
    P.rekeyPhotoDrawingCopies = function (copies) {
        const ids = new Map();
        for (const { dataset: d } of copies) {
            if (d.shapeId) {
                const id = store.generateId();
                ids.set(d.shapeId, id);
                d.shapeId = id;
            }
        }
        for (const { dataset: d } of copies) {
            if (ids.has(d.arrowTarget)) d.arrowTarget = ids.get(d.arrowTarget);
            else delete d.arrowTarget;
        }
    };

    // A shared canvas sits below the editable marks. Original SVG hit targets and their
    // keyboard handles stay in the mark list; the canvas itself never intercepts a click.
    function localPhoto(app, layer, origin) {
        const image = imageOf(layer);
        const bounds = image?.naturalWidth && app.getShiftPhotoCompareDisplayImageRect(wrapOf(layer));
        return bounds?.width && bounds.height ? { image, photo: projected(bounds, origin).rect } : {};
    }
    function sharedMasks(layer, projection) {
        const shared = layer.closest('.shift-photo-compare-grid')?.querySelector('.shift-photo-compare-global-layer');
        if (!shared || shared === layer) return [];
        const masks = shared.querySelectorAll(markSelector + '[data-mode="mosaic"]');
        if (!masks.length) return [];
        const project = projection(shared.getBoundingClientRect());
        return Array.from(masks, m => geometry(m, project));
    }
    const hasEffect = mark => !!(mark.dataset.spotlight || mark.dataset.lensZoom || mark.dataset.highlighter);
    P.photoEffectMarks = async function (ctx, marks, projection, image, photo, masks, options = {}) {
        const first = marks.findIndex(hasEffect);
        if (first < 0) return marks;
        const project = mark => typeof projection === 'function' ? projection(mark) : projection;
        const stamps = [];
        const magnify = marks.some(m => m.dataset.lensZoom);
        // Respect the stack below the first effect. In a blank composition a pasted picture
        // may be the entire subject of the annotation, including a cropped or rotated detail.
        const under = marks.slice(0, first);
        for (const mark of under) {
            await this.drawShiftPhotoCompareLayerMark(ctx, mark, project(mark), options);
            if (magnify && mark.dataset.mode === 'image') {
                const src = mark.dataset.imageSrc || mark.querySelector('img')?.src;
                if (!src) continue;
                try {
                    const img = await this.loadShiftPhotoCompareImage(src);
                    stamps.push({ mark, img, projection: project(mark) });
                } catch { /* Failed stamps are omitted by the normal export as well. */ }
            }
        }
        this.drawPhotoEffects(ctx, marks, projection, image, photo, masks, stamps);
        return marks.slice(first).filter(m => !m.dataset.highlighter);
    };
    P.photoWrapOutputMarks = async function (ctx, wrap, image, photo, options = {}, marks = null) {
        const list = marks || this.getShiftPhotoCompareOutputMarks(wrap, options);
        if (!list.some(hasEffect)) return list;
        const bounds = this.getShiftPhotoCompareDisplayImageRect(wrap);
        const layer = this.getShiftPhotoCompareMarkLayerRect(wrap);
        const project = rect => bounds?.width && bounds.height && rect?.width && rect.height
            ? this.getShiftPhotoCompareExportProjection(rect, bounds, photo) : { rect: photo, sizeScale: 1 };
        const projection = project(layer);
        projection.sizeScale *= num(options.markSizeMultiplier, 1);
        return this.photoEffectMarks(ctx, list, projection, image, photo, sharedMasks(wrap, project), options);
    };
    const liveLenses = new WeakMap();
    const pendingLenses = new WeakMap();
    P.renderPhotoDrawingLayer = function (layer) {
        if (!layer?.isConnected) return;
        this.refreshPhotoArrows(layer);
        let canvas = layer.querySelector(':scope > .photo-drawing-effects');
        if (!canvas && !layer.querySelector('[data-lens-zoom],[data-spotlight],[data-highlighter]')) return;
        const marks = Array.from(layer.querySelectorAll(previewSelector)).filter(mark =>
            !mark.matches('.shift-photo-compare-animation-hidden, .photo-appearance-source') && mark.style.display !== 'none');
        const first = marks.findIndex(hasEffect);
        if (first < 0) {
            canvas?.remove();
            liveLenses.delete(layer);
            return;
        }
        const bounds = layer.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return;
        if (!canvas) {
            canvas = document.createElement('canvas');
            canvas.className = 'photo-drawing-effects';
            canvas.setAttribute('aria-hidden', 'true');
        }
        if (canvas.nextElementSibling !== marks[first]) marks[first].before(canvas);
        const density = Math.min(devicePixelRatio || 1, 3000 / Math.max(bounds.width, bounds.height));
        const width = Math.ceil(bounds.width * density), height = Math.ceil(bounds.height * density);
        if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
        const ctx = canvas.getContext('2d');
        ctx.resetTransform();
        ctx.clearRect(0, 0, width, height);
        ctx.scale(width / bounds.width, height / bounds.height);
        const { image, photo } = localPhoto(this, layer, bounds);
        const projection = projected(bounds, bounds);
        const stamps = marks.slice(0, first).filter(m => m.dataset.mode === 'image').map(mark =>
            ({ mark, img: mark.querySelector('img'), projection })).filter(s => s.img?.naturalWidth);
        const preview = pendingLenses.get(layer);
        const lenses = this.drawPhotoEffects(ctx, marks, projection, image, photo,
            sharedMasks(layer, rect => projected(rect, bounds)), stamps, preview);
        if (preview) preview.updateFrame(lenses.find(item => item.mark === preview.mark)?.lens);
        // Include only the photo, never the letterbox margins. Keep this guide out of exports.
        if (preview && photo) {
            ctx.save();
            ctx.strokeStyle = '#2dd4bf';
            ctx.shadowColor = '#042f2e';
            ctx.shadowBlur = 3;
            ctx.lineWidth = 2;
            ctx.strokeRect(photo.x + 1, photo.y + 1, photo.width - 2, photo.height - 2);
            ctx.restore();
        }
        liveLenses.set(layer, lenses);
    };

    function convert(app, mark, mode) {
        const d = mark.dataset;
        if (d.mode === mode || !isShape(mode)) return;
        if (d.mode === 'triangle') mark.querySelector('.shift-photo-triangle-main')?.closest('svg')?.remove();
        if (d.mode === 'rect') mark.querySelector('.shift-photo-rect-dashes')?.remove();
        mark.classList.replace(d.mode, mode);
        d.mode = mode;
        if (mode === 'triangle') {
            mark.insertAdjacentHTML('beforeend', app.getShiftPhotoCompareTriangleHtml());
            app.applyShiftPhotoCompareTriangleStrokeStyles(mark);
        }
        if (mode === 'rect') {
            mark.insertAdjacentHTML('beforeend', app.getShiftPhotoCompareRectDashHtml(d.size, d.stroke, d.stretch, d.stretchY));
            app.refreshShiftPhotoCompareRectDashDots(mark);
        }
    }
    function inside(event, box, origin) {
        const path = trace(new Path2D(), box);
        const ctx = document.createElement('canvas').getContext('2d');
        ctx.lineWidth = event.pointerType === 'touch' ? 18 : 8;
        const x = event.clientX - origin.left, y = event.clientY - origin.top;
        return ctx.isPointInPath(path, x, y) || ctx.isPointInStroke(path, x, y);
    }
    function bindPhotoDrawingPanel(app, overlay, context, signal) {
        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'photo-shape-tool';
        trigger.hidden = true;
        overlay.querySelector('.photo-appearance-tools').append(trigger);
        const panel = document.createElement('div');
        panel.id = 'photo-shape-panel';
        panel.className = 'photo-shape-panel';
        panel.setAttribute('popover', 'auto');
        panel.setAttribute('role', 'group');
        panel.setAttribute('aria-label', '図形と写真の効果');
        panel.innerHTML = `
            <header><strong>図形と写真の効果</strong><button type="button" aria-label="図形の設定を閉じる" data-op="close"><i class="fa-solid fa-xmark"></i></button></header>
            <div class="photo-shape-options" role="group" aria-label="形を変更">
                <button type="button" data-shape="circle"><svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="8"/></svg>丸</button>
                <button type="button" data-shape="rect"><svg viewBox="0 0 20 20"><rect x="2" y="3" width="16" height="14" rx="1"/></svg>四角</button>
                <button type="button" data-shape="triangle"><svg viewBox="0 0 20 20"><path d="M10 2 19 18H1Z"/></svg>三角</button>
            </div>
            <div class="photo-shape-options" role="group" aria-label="塗りつぶしを変更">
                <button type="button" data-fill="0"><i class="fa-regular fa-square"></i>枠線のみ</button>
                <button type="button" data-fill="1"><i class="fa-solid fa-square"></i>塗りつぶし</button>
            </div>
            <section>
                <button type="button" data-op="lens"><i class="fa-solid fa-magnifying-glass-plus"></i>拡大吹き出し</button>
                <div class="photo-shape-options" data-setting="lensZoom">
                    <span>倍率</span><button type="button" data-op="zoom-out" aria-label="倍率を下げる">−</button>
                    <output></output><button type="button" data-op="zoom-in" aria-label="倍率を上げる">＋</button>
                    <button type="button" data-op="place" title="写真を押して配置・矢印で微調整"><i class="fa-solid fa-arrows-up-down-left-right"></i>位置を指定</button>
                </div>
                <div class="photo-lens-reset">
                    <button type="button" data-op="size" aria-label="拡大窓の大きさを調整"><i class="fa-solid fa-up-right-and-down-left-from-center"></i>窓サイズ <output></output></button>
                    <button type="button" data-op="reposition">位置リセット</button>
                </div>
                <button type="button" data-op="spotlight"><i class="fa-solid fa-circle-half-stroke"></i>スポットライト</button>
                <div class="photo-shape-options" data-setting="spotlight">
                    <span>周囲の暗さ</span><button type="button" data-op="lighter" aria-label="周囲を明るく">−</button>
                    <output></output><button type="button" data-op="darker" aria-label="周囲を暗く">＋</button>
                </div>
            </section>
            <small role="status"></small>`;
        overlay.append(panel);
        let selection = [], linking = null;
        const open = () => panel.matches(':popover-open');
        const close = () => { if (open()) panel.hidePopover(); };
        const op = name => panel.querySelector('[data-op="' + name + '"]');
        const options = { capture: true, signal };
        const position = () => {
            if (!open()) return;
            app.positionPhotoSelectionPopup(overlay, panel, trigger);
            const photo = app.getShiftPhotoCompareDisplayImageRect(wrapOf(selection[0]));
            if (!photo) return;
            const width = panel.offsetWidth, height = panel.offsetHeight;
            const room = Math.max(innerWidth - photo.right, photo.left);
            if (room >= width + 24) {
                const left = photo.left > innerWidth - photo.right ? photo.left - width - 12 : photo.right + 12;
                panel.style.left = left + 'px';
                panel.style.top = clamp(photo.top, 12, innerHeight - height - 12) + 'px';
            } else if (photo.top >= height + 24 || innerHeight - photo.bottom >= height + 24) {
                panel.style.top = (photo.top >= height + 24 ? photo.top - height - 12 : photo.bottom + 12) + 'px';
            }
        };
        const refresh = () => {
            if (!selection.length) return;
            const mark = selection[0], d = mark.dataset;
            const single = selection.length === 1;
            const local = single && localLayer(mark.closest(layerSelector));
            for (const btn of panel.querySelectorAll('[data-shape]')) {
                btn.setAttribute('aria-pressed', String(selection.every(m => m.dataset.mode === btn.dataset.shape)));
            }
            for (const btn of panel.querySelectorAll('[data-fill]')) {
                btn.setAttribute('aria-pressed', String(selection.every(m => (m.dataset.fillWithBorder || '0') === btn.dataset.fill)));
            }
            panel.querySelector('section').hidden = !local;
            op('lens').setAttribute('aria-pressed', String(!!d.lensZoom));
            op('spotlight').setAttribute('aria-pressed', String(!!d.spotlight));
            for (const row of panel.querySelectorAll('[data-setting]')) {
                const key = row.dataset.setting;
                row.hidden = !d[key];
                row.querySelector('output').textContent = d[key] + (key === 'lensZoom' ? '倍' : '%');
            }
            panel.querySelector('.photo-lens-reset').hidden = !d.lensZoom;
            if (local && d.lensZoom) {
                const layer = mark.closest(layerSelector);
                const bounds = layer.getBoundingClientRect();
                const { photo } = localPhoto(app, layer, bounds);
                if (photo) {
                    const lens = lensBox(geometry(mark, projected(bounds, bounds)), photo, d);
                    op('size').querySelector('output').textContent = Math.round(lens.w) + ' × ' + Math.round(lens.h) + ' px';
                }
            }
            op('zoom-out').disabled = num(d.lensZoom) <= 1.5;
            op('zoom-in').disabled = num(d.lensZoom) >= 5;
            op('lighter').disabled = num(d.spotlight) <= 15;
            op('darker').disabled = num(d.spotlight) >= 85;
            panel.querySelector('small').textContent = !single ? '選択中の図形をまとめて変更します。写真の効果は1つずつ設定できます。'
                : !local ? '写真の効果は「写真ごと」で描いた図形で使えます。'
                : d.lensZoom ? '拡大窓を押すと青い点で大きさを調整できます。倍率とは別に幅と高さを指定できます。'
                : d.spotlight ? '複数の範囲を明るく残せます。周囲の暗さは写真ごとに共通です。'
                : '写真の効果を使うと、枠の中に元の写真が見えます。';
            position();
        };
        const sync = marks => {
            const targets = marks.filter(m => m.dataset.animationGhost !== '1' && !app.isShiftPhotoCompareMarkLocked(m));
            const arrow = targets.length === 1 && targets[0].dataset.mode === 'arrow';
            const show = targets.length && (arrow || targets.every(m => isShape(m.dataset.mode)));
            if (selection.length !== targets.length || selection.some((m, i) => m !== targets[i])) {
                finishPosition(false);
                close();
                linking = null;
            }
            selection = targets;
            if (!linking) overlay.classList.remove('photo-link-pending');
            trigger.hidden = !show;
            if (!show) return;
            const linked = arrow && selection[0].dataset.arrowTarget;
            const label = arrow ? linking ? '中止' : linked ? '連結解除' : '連結' : '図形';
            if (trigger.dataset.label !== label) {
                trigger.dataset.label = label;
                trigger.innerHTML = '<i class="fa-solid fa-' + (arrow ? linked ? 'link-slash' : 'link' : 'shapes') + '"></i>' + label;
                trigger.title = arrow ? linking ? '図形の選択を中止（Esc）' : linked ? '矢印と図形の連結を解除' : '矢印の先端を図形に連結'
                    : '図形の変更・塗りつぶし・拡大吹き出し・スポットライト';
                trigger.setAttribute('aria-label', trigger.title);
                if (!arrow) trigger.setAttribute('aria-controls', panel.id);
                else trigger.removeAttribute('aria-controls');
            }
            trigger.setAttribute('aria-expanded', String(open() || !!linking));
            if (open()) refresh();
        };
        panel.addEventListener('toggle', () => {
            trigger.setAttribute('aria-expanded', String(open()));
            if (open()) refresh();
        });
        const commit = action => {
            if (!editable(app, context) || !selection.length || selection.some(m => !m.isConnected || app.isShiftPhotoCompareMarkLocked(m))) return;
            const before = app.getShiftPhotoCompareSnapshot();
            const states = selection.map(mark => ({ mark, wrap: wrapOf(mark) }));
            action();
            app.commitPhotoSelectionEdit({ states }, before);
            app.updateShiftPhotoCompareSelectionBounds();
            if (open()) refresh();
        };
        panel.addEventListener('click', event => {
            const btn = event.target.closest('button');
            if (!btn || btn.disabled || !selection.length) return;
            const { op, shape, fill } = btn.dataset;
            if (op === 'close') return close();
            if (shape && selection.every(m => m.dataset.mode === shape)) return;
            if (fill && selection.every(m => (m.dataset.fillWithBorder || '0') === fill && (fill === '0' || m.dataset.fillPattern === 'solid'))) return;
            const mark = selection[0], d = mark.dataset, layer = mark.closest(layerSelector);
            const bounds = layer.getBoundingClientRect();
            const { photo } = localPhoto(app, layer, bounds);
            if (op && !photo) return;
            if (op === 'place' || op === 'size') return beginPosition(mark);
            commit(() => {
                if (shape) return selection.forEach(m => convert(app, m, shape));
                if (fill) return selection.forEach(m => {
                    m.dataset.fillWithBorder = fill;
                    if (fill === '1') {
                        m.dataset.fillPattern = 'solid';
                        delete m.dataset.spotlight;
                        delete m.dataset.lensZoom;
                        delete m.dataset.lensX;
                        delete m.dataset.lensY;
                        delete m.dataset.lensWidth;
                        delete m.dataset.lensHeight;
                    }
                });
                if (op === 'spotlight') {
                    if (d.spotlight) delete d.spotlight;
                    else {
                        d.spotlight = layer.querySelector('[data-spotlight]')?.dataset.spotlight || '55';
                        d.fillWithBorder = '0';
                    }
                }
                if (op === 'lighter' || op === 'darker') {
                    const shade = clamp(num(d.spotlight) + (op === 'darker' ? 10 : -10), 15, 85);
                    for (const m of layer.querySelectorAll('[data-spotlight]')) m.dataset.spotlight = String(shade);
                }
                if (op === 'lens' && d.lensZoom) {
                    delete d.lensZoom;
                    delete d.lensX;
                    delete d.lensY;
                    delete d.lensWidth;
                    delete d.lensHeight;
                } else if (op === 'lens' || op === 'reposition') {
                    d.lensZoom ||= '2';
                    d.fillWithBorder = '0';
                    positionLens(geometry(mark, projected(bounds, bounds)), photo, d);
                }
                if (op === 'zoom-in' || op === 'zoom-out') {
                    d.lensZoom = String(clamp(num(d.lensZoom) + (op === 'zoom-in' ? .5 : -.5), 1.5, 5));
                    const lens = lensBox(geometry(mark, projected(bounds, bounds)), photo, d);
                    setLensCenter(d, lens.x, lens.y, photo, lens);
                }
            });
        });

        const stopLink = () => {
            if (!linking) return;
            linking = null;
            sync(selection);
            app.updateShiftPhotoCompareModeHint();
        };
        trigger.onclick = () => {
            if (!editable(app, context) || !selection.length) return;
            if (selection[0].dataset.mode !== 'arrow') {
                if (open()) close();
                else { panel.showPopover({ source: trigger }); refresh(); }
                return;
            }
            if (linking) return stopLink();
            const arrow = selection[0];
            if (arrow.dataset.arrowTarget) {
                commit(() => { delete arrow.dataset.arrowTarget; });
                app.showShiftPhotoCompareActionMessage('連結を解除しました。');
                return;
            }
            if (!arrow.closest(layerSelector).querySelector('.shift-photo-compare-mark:is(.circle,.rect,.triangle)')) {
                app.showShiftPhotoCompareActionMessage('同じ写真に丸・四角・三角を置いてから連結してください。');
                return;
            }
            linking = arrow;
            overlay.classList.add('photo-link-pending');
            sync(selection);
            app.showShiftPhotoCompareActionMessage('先端をつなぐ丸・四角・三角を選択　・　Escで中止');
        };
        const pickTarget = e => {
            const layer = linking.closest(layerSelector);
            const rect = layer.getBoundingClientRect();
            const shapes = Array.from(layer.querySelectorAll(markSelector)).reverse().filter(mark =>
                isShape(mark.dataset.mode) && !mark.hidden && !mark.classList.contains('shift-photo-compare-animation-hidden'));
            const target = shapes.find(m => inside(e, geometry(m, projected(rect, rect)), rect));
            if (!target) {
                app.showShiftPhotoCompareActionMessage('同じ写真の丸・四角・三角を選んでください。Escで中止します。');
                return;
            }
            const arrow = linking;
            stopLink();
            commit(() => {
                target.dataset.shapeId ||= store.generateId();
                arrow.dataset.arrowTarget = target.dataset.shapeId;
            });
            app.showShiftPhotoCompareActionMessage('矢印を' + shapeNames[target.dataset.mode] + 'に連結しました。');
        };
        // The preview belongs to the editor only. During placement the mark, its
        // stored dimensions and every export still refer to the last confirmed frame.
        const controls = document.createElement('div');
        controls.className = 'photo-lens-placement';
        controls.setAttribute('role', 'group');
        controls.setAttribute('aria-label', '拡大窓の位置と大きさ');
        controls.hidden = true;
        controls.innerHTML = `
            <strong>拡大窓</strong>
            <div class="photo-lens-dimensions" role="group" aria-label="拡大窓の大きさ（px）">
                <label>幅<input type="number" data-axis="w" min="1" step="1" inputmode="numeric" aria-label="拡大窓の幅（px）"></label>
                <button type="button" data-ratio aria-pressed="true" aria-label="拡大窓の縦横比を固定" title="縦横比を固定中。押すと幅と高さを別々に調整できます"><i class="fa-solid fa-link"></i></button>
                <label>高さ<input type="number" data-axis="h" min="1" step="1" inputmode="numeric" aria-label="拡大窓の高さ（px）">px</label>
                <button type="button" data-auto-size title="倍率に合わせた大きさに戻す" aria-label="拡大窓の大きさを自動に戻す">自動</button>
            </div>
            <span>青い点で伸縮　・　窓をドラッグで移動</span>
            <button type="button" data-step="1" title="移動量を1pxと10pxで切り替え">1px</button>
            <button type="button" data-dir="ArrowLeft" aria-label="拡大窓を左へ">←</button>
            <button type="button" data-dir="ArrowUp" aria-label="拡大窓を上へ">↑</button>
            <button type="button" data-dir="ArrowDown" aria-label="拡大窓を下へ">↓</button>
            <button type="button" data-dir="ArrowRight" aria-label="拡大窓を右へ">→</button>
            <button type="button" data-place="ok" title="位置と大きさを確定（Enter）">確定</button>
            <button type="button" data-place="cancel" title="元の位置と大きさに戻す（Esc）">中止</button>`;
        overlay.querySelector('.photo-selection-strip').append(controls);
        const step = controls.querySelector('[data-step]');
        const directions = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,-1], ArrowDown: [0,1] };
        let placing = null, previewFrame = 0;
        const width = controls.querySelector('[data-axis="w"]'), height = controls.querySelector('[data-axis="h"]');
        const ratio = controls.querySelector('[data-ratio]'), automatic = controls.querySelector('[data-auto-size]');
        const locked = () => ratio.getAttribute('aria-pressed') === 'true';
        const frame = document.createElement('div');
        frame.className = 'photo-lens-grips';
        frame.setAttribute('aria-hidden', 'true');
        const grips = { nw: [-1,-1], n: [0,-1], ne: [1,-1], e: [1,0], se: [1,1], s: [0,1], sw: [-1,1], w: [-1,0] };
        for (const [key, [sx, sy]] of Object.entries(grips)) {
            const handle = document.createElement('i');
            handle.dataset.lensGrip = key;
            handle.style.left = (sx + 1) * 50 + '%';
            handle.style.top = (sy + 1) * 50 + '%';
            frame.append(handle);
        }
        const updateFrame = lens => {
            frame.hidden = !lens;
            if (!lens) return;
            Object.assign(frame.style, {
                left: lens.x + 'px', top: lens.y + 'px', width: lens.w + 'px', height: lens.h + 'px',
                transform: 'translate(-50%,-50%) rotate(' + lens.angle + 'rad)'
            });
            frame.style.setProperty('--grip-hit', clamp(Math.min(lens.w, lens.h) * .75, 12, 30) + 'px');
            for (const handle of frame.children) {
                const [sx, sy] = grips[handle.dataset.lensGrip];
                handle.hidden = (!sx && lens.w < 60) || (!sy && lens.h < 60);
                const angle = Math.atan2(sy, sx) + lens.angle;
                const cursor = ['ew', 'nwse', 'ns', 'nesw'][(Math.round(angle * 4 / Math.PI) + 8) % 4];
                handle.style.setProperty('cursor', cursor + '-resize', 'important');
            }
            if (document.activeElement !== width) width.value = Math.round(lens.w);
            if (document.activeElement !== height) height.value = Math.round(lens.h);
            automatic.disabled = !placing.lensWidth;
        };
        const finishPosition = (apply, focus = false) => {
            if (!placing) return;
            const { mark, layer, lensX, lensY, lensWidth, lensHeight, abort } = placing;
            placing = null;
            abort?.();
            cancelAnimationFrame(previewFrame);
            previewFrame = 0;
            pendingLenses.delete(layer);
            frame.remove();
            controls.hidden = true;
            overlay.classList.remove('photo-lens-placing');
            layer.classList.remove('photo-lens-target');
            const d = mark.dataset;
            const changed = Math.hypot(lensX - d.lensX, lensY - d.lensY,
                num(lensWidth) - num(d.lensWidth), num(lensHeight) - num(d.lensHeight)) > .00001;
            if (apply && changed && mark === selection[0] && d.lensZoom) {
                commit(() => {
                    d.lensX = lensX;
                    d.lensY = lensY;
                    if (lensWidth && lensHeight) {
                        d.lensWidth = lensWidth;
                        d.lensHeight = lensHeight;
                    } else {
                        delete d.lensWidth;
                        delete d.lensHeight;
                    }
                });
            }
            if (layer.isConnected && !signal.aborted) app.renderPhotoDrawingLayer(layer);
            if (focus) overlay.focus({ preventScroll: true });
        };
        const beginPosition = mark => {
            if (!mark.dataset.lensZoom || app.isShiftPhotoCompareMarkLocked(mark) || !editable(app, context)) return;
            close();
            const layer = mark.closest(layerSelector);
            const { lensX, lensY, lensZoom, lensWidth, lensHeight } = mark.dataset;
            placing = { mark, layer, lensX, lensY, lensZoom, lensWidth, lensHeight, updateFrame };
            layer.append(frame);
            pendingLenses.set(layer, placing);
            step.dataset.step = '1';
            step.textContent = '1px';
            controls.hidden = false;
            overlay.classList.add('photo-lens-placing');
            layer.classList.add('photo-lens-target');
            overlay.focus({ preventScroll: true });
            app.renderPhotoDrawingLayer(layer);
            app.showShiftPhotoCompareActionMessage('青い点で伸縮、窓をドラッグで移動して「確定」。窓の外の写真を押すと即配置します。');
        };
        const placementBounds = () => {
            const { layer, mark } = placing;
            const bounds = layer.getBoundingClientRect();
            const { photo } = localPhoto(app, layer, bounds);
            if (!photo) return null;
            const source = geometry(mark, projected(bounds, bounds));
            return { bounds, photo, source, lens: lensBox(source, photo, placing) };
        };
        const redraw = () => {
            if (!previewFrame) previewFrame = requestAnimationFrame(() => {
                previewFrame = 0;
                if (placing) app.renderPhotoDrawingLayer(placing.layer);
            });
        };
        const previewPosition = (x, y, { photo, lens }) => {
            setLensCenter(placing, x, y, photo, lens);
            redraw();
        };
        const nudge = (key, large) => {
            const area = placementBounds();
            if (!area) return;
            const [dx, dy] = directions[key], amount = large ? 10 : Number(step.dataset.step);
            previewPosition(area.lens.x + dx * amount, area.lens.y + dy * amount, area);
        };
        const lensState = ({ lensX, lensY, lensWidth, lensHeight }) => ({ lensX, lensY, lensWidth, lensHeight });
        const dragFrame = (e, key, area) => {
            const { lens, photo } = area, [sx, sy] = grips[key] || [0, 0];
            const c = Math.cos(lens.angle), s = Math.sin(lens.angle);
            const draft = placing, origin = lensState(draft);
            const move = p => {
                const dx = p.clientX - e.clientX, dy = p.clientY - e.clientY;
                Object.assign(draft, origin);
                if (!key) {
                    // Keep the point under the finger stationary relative to the window.
                    if (Math.hypot(dx, dy) < 2) return redraw();
                    return previewPosition(lens.x + dx, lens.y + dy, area);
                }
                let dw = sx * (c * dx + s * dy), dh = sy * (c * dy - s * dx);
                if (locked() !== !!p.shiftKey) {
                    const relative = (dw * lens.w + dh * lens.h) / ((sx * lens.w) ** 2 + (sy * lens.h) ** 2);
                    dw = lens.w * relative;
                    dh = lens.h * relative;
                } else if (sx && sy) {
                    // Slide the corner along the photo edge when only one axis runs out of room.
                    const x = lens.x + (sx * lens.w * c - sy * lens.h * s) / 2;
                    const y = lens.y + (sx * lens.w * s + sy * lens.h * c) / 2;
                    const tx = clamp(x + dx, photo.x + lens.margin, photo.x + photo.width - lens.margin) - x;
                    const ty = clamp(y + dy, photo.y + lens.margin, photo.y + photo.height - lens.margin) - y;
                    dw = Math.max(sx * (c * tx + s * ty), Math.min(0, minLensSide - lens.w));
                    dh = Math.max(sy * (c * ty - s * tx), Math.min(0, minLensSide - lens.h));
                }
                resizeLens(draft, area, dw, dh, sx, sy);
                redraw();
            };
            app.trackShiftPhotoCompareDrawing(e, wrapOf(draft.mark), {
                move,
                finish: p => { move(p); delete draft.abort; },
                cancel: () => {
                    delete draft.abort;
                    if (placing === draft) { Object.assign(draft, origin); redraw(); }
                }
            });
            draft.abort = context.cancelDrawing;
        };
        for (const input of [width, height]) {
            let start = null, initial = null, selectOnClick = false;
            input.addEventListener('pointerdown', () => { selectOnClick = document.activeElement !== input; });
            input.addEventListener('focus', () => {
                if (!placing) return;
                start = placementBounds();
                initial = lensState(placing);
                input.select();
            });
            input.addEventListener('click', () => {
                if (selectOnClick) input.select();
                selectOnClick = false;
            });
            input.addEventListener('input', () => {
                const value = input.valueAsNumber;
                if (!placing) return;
                if (!Number.isFinite(value) || value <= 0) {
                    if (initial) Object.assign(placing, initial);
                    return redraw();
                }
                const area = start || placementBounds();
                if (!area) return;
                const { w, h } = area.lens;
                const target = Math.min(value, Math.hypot(area.photo.width, area.photo.height));
                const factor = target / (input === width ? w : h);
                const dw = input === width || locked() ? w * (factor - 1) : 0;
                const dh = input === height || locked() ? h * (factor - 1) : 0;
                resizeLens(placing, area, dw, dh);
                redraw();
            });
            input.addEventListener('blur', () => {
                start = initial = null;
                if (placing) updateFrame(placementBounds()?.lens);
            });
        }
        const resetLensSize = () => {
            const area = placementBounds();
            if (!area) return;
            delete placing.lensWidth;
            delete placing.lensHeight;
            const lens = lensBox(area.source, area.photo, placing);
            setLensCenter(placing, lens.x, lens.y, area.photo, lens);
            redraw();
        };
        // Mobile browsers can suppress the first click right after a fast grip drag.
        // Accept a tap released on the same button once, leaving inputs to the browser.
        controls.addEventListener('touchend', e => {
            const btn = e.target.closest('button');
            if (!placing || !btn || btn.disabled || !e.cancelable || e.touches.length || e.changedTouches.length !== 1) return;
            const { clientX, clientY } = e.changedTouches[0];
            if (!btn.contains(document.elementFromPoint(clientX, clientY))) return;
            e.preventDefault();
            btn.focus({ preventScroll: true });
            btn.click();
        }, { passive: false });
        controls.addEventListener('click', e => {
            const btn = e.target.closest('button');
            if (!btn || !placing || placing.abort) return;
            if (btn === ratio) {
                ratio.setAttribute('aria-pressed', String(!locked()));
                ratio.querySelector('i').className = 'fa-solid fa-' + (locked() ? 'link' : 'link-slash');
                ratio.title = locked() ? '縦横比を固定中。押すと幅と高さを別々に調整できます' : '縦横比を固定する';
            } else if (btn === automatic) resetLensSize();
            else if (btn === step) {
                step.dataset.step = step.dataset.step === '1' ? '10' : '1';
                step.textContent = step.dataset.step + 'px';
            } else if (btn.dataset.dir) nudge(btn.dataset.dir, e.shiftKey);
            else finishPosition(btn.dataset.place === 'ok', true);
        });
        const placeAtPointer = e => {
            e.preventDefault();
            e.stopImmediatePropagation();
            const area = placementBounds();
            if (!area) return finishPosition(false);
            if (frame.contains(e.target)) return dragFrame(e, e.target.dataset.lensGrip, area);
            const { bounds, photo } = area;
            const x = e.clientX - bounds.left - photo.x, y = e.clientY - bounds.top - photo.y;
            if (x < 0 || y < 0 || x > photo.width || y > photo.height) {
                app.showShiftPhotoCompareActionMessage('青緑の枠で示した写真の中を押してください。');
                return;
            }
            const move = p => previewPosition(p.clientX - bounds.left, p.clientY - bounds.top, area);
            move(e);
            app.trackShiftPhotoCompareDrawing(e, wrapOf(placing.mark), {
                move,
                finish: p => { move(p); finishPosition(true); },
                cancel: () => finishPosition(false)
            });
            placing.abort = context.cancelDrawing;
        };
        overlay.addEventListener('focusin', e => {
            if (placing && e.target !== overlay && !controls.contains(e.target)) finishPosition(false);
        }, { signal });
        signal.addEventListener('abort', () => finishPosition(false), { once: true });
        const dragLens = (e, layer, mark, lens, bounds) => {
            if (app.isShiftPhotoCompareMarkLocked(mark)) return;
            const { photo } = localPhoto(app, layer, bounds);
            if (!photo) return;
            app.selectShiftPhotoCompareMark(mark);
            const d = mark.dataset, start = { x: d.lensX, y: d.lensY };
            let before;
            const move = p => {
                const dx = p.clientX - e.clientX, dy = p.clientY - e.clientY;
                if (!before && Math.hypot(dx, dy) < 3) return;
                before ||= app.getShiftPhotoCompareSnapshot();
                setLensCenter(d, lens.x + dx, lens.y + dy, photo, lens);
            };
            app.trackShiftPhotoCompareDrawing(e, wrapOf(mark), {
                move,
                finish: p => {
                    move(p);
                    if (!before) return beginPosition(mark);
                    if (Math.hypot(d.lensX - start.x, d.lensY - start.y) > .00001) {
                        app.commitPhotoSelectionEdit({ states: [{ mark, wrap: wrapOf(mark) }] }, before);
                    }
                },
                cancel: () => { d.lensX = start.x; d.lensY = start.y; }
            });
        };
        window.addEventListener('pointerdown', e => {
            if (e.button !== 0 || !editable(app, context) || context.cancelDrawing || context.directColor
                || app._shiftPhotoCompareEyedropperTarget || app._shiftPhotoCompareMarkMode !== 'move') return;
            if (placing) {
                if (controls.contains(e.target)) return;
                if (e.target.closest('.shift-photo-compare-grid') && overlay.contains(e.target)) return placeAtPointer(e);
                finishPosition(false);
            }
            if (trigger.contains(e.target) || panel.contains(e.target)) return;
            const grid = e.target.closest('.shift-photo-compare-grid');
            if (!grid || !overlay.contains(grid)) return stopLink();
            if (linking) {
                e.preventDefault();
                e.stopImmediatePropagation();
                pickTarget(e);
                return;
            }
            if (e.target.closest('.shift-photo-compare-selection-bounds, .shift-photo-compare-mini-toolbar, .shift-photo-compare-mark')) return;
            for (const layer of grid.querySelectorAll('.shift-photo-compare-mark-layer')) {
                const lenses = liveLenses.get(layer);
                if (!lenses?.length) continue;
                const bounds = layer.getBoundingClientRect();
                const hit = lenses.findLast(item => inside(e, item.lens, bounds));
                if (hit?.mark.isConnected) {
                    close();
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    dragLens(e, layer, hit.mark, hit.lens, bounds);
                    return;
                }
            }
        }, options);
        window.addEventListener('keydown', e => {
            if (placing && !editable(app, context)) finishPosition(false);
            if (placing && !e.isComposing) {
                const arrow = Object.hasOwn(directions, e.key);
                if (e.target === width || e.target === height) {
                    if (e.key !== 'Escape' && e.key !== 'Enter') return;
                } else if (e.key === 'Enter' && controls.contains(e.target)) return;
                if (e.key === 'Escape' || e.key === 'Enter' || arrow) {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    if (e.key === 'Escape') finishPosition(false, true);
                    else if (!placing.abort && e.key === 'Enter') finishPosition(true, true);
                    else if (!placing.abort) nudge(e.key, e.shiftKey);
                    return;
                }
                if (!['Shift', 'Tab', 'Control', 'Meta', 'Alt', ' '].includes(e.key)) finishPosition(false);
            }
            if (e.key !== 'Escape' || (!linking && !open())) return;
            e.preventDefault();
            e.stopImmediatePropagation();
            stopLink();
            close();
        }, options);
        window.addEventListener('resize', () => {
            if (open()) refresh();
            if (placing) redraw();
        }, { signal });
        return { sync, close: () => { finishPosition(false); stopLink(); close(); } };
    }

    P.initializePhotoDrawingEffects = function (overlay) {
        const context = this._shiftPhotoCompareContext;
        const listeners = new AbortController();
        const panel = bindPhotoDrawingPanel(this, overlay, context, listeners.signal);
        const grid = overlay.querySelector('.shift-photo-compare-grid');
        let frame = 0;
        const pending = new Set();
        const queue = layer => {
            if (!layer) return;
            pending.add(layer);
            if (!frame) frame = requestAnimationFrame(() => {
                frame = 0;
                for (const item of pending) this.renderPhotoDrawingLayer(item);
                pending.clear();
            });
        };
        const observer = new ResizeObserver(entries => entries.forEach(e => queue(e.target)));
        const watch = () => grid.querySelectorAll(layerSelector).forEach(layer => {
            observer.observe(layer);
            queue(layer);
        });
        const changes = new MutationObserver(records => {
            for (const { type, target, addedNodes, removedNodes } of records) {
                if (type === 'childList') {
                    if (!target.matches(layerSelector)) {
                        if (Array.from(addedNodes).some(n => n.matches?.(layerSelector) || n.querySelector?.(layerSelector))) watch();
                        continue;
                    }
                    if (![...addedNodes, ...removedNodes].some(n => n.matches?.(previewSelector))) continue;
                } else if (!target.matches(previewSelector) && !target.matches('.shift-photo-compare-image-wrap > img')) continue;
                const layer = target.closest(layerSelector) || layerOf(wrapOf(target));
                if (!layer) continue;
                if (!localLayer(layer) && (type === 'childList' || target.dataset.mode === 'mosaic')) {
                    grid.querySelectorAll('.shift-photo-compare-mark-layer:has([data-lens-zoom])').forEach(queue);
                }
                if (layer.querySelector('[data-lens-zoom],[data-spotlight],[data-highlighter],[data-arrow-target],.photo-drawing-effects')) queue(layer);
            }
        });
        if (grid) {
            changes.observe(grid, { subtree: true, childList: true, attributes: true, attributeFilter: [
                'class', 'style', 'data-points', 'data-lens-zoom', 'data-lens-x', 'data-lens-y', 'data-lens-width', 'data-lens-height', 'data-spotlight',
                'data-highlighter', 'data-arrow-target', 'data-mode', 'data-color', 'data-size', 'data-angle', 'data-stroke',
                'data-stretch', 'data-stretch-y'
            ] });
            grid.addEventListener('load', e => {
                if (e.target.matches('.shift-photo-compare-image-wrap > img, .shift-photo-compare-mark.image > img')) queue(layerOf(wrapOf(e.target)));
            }, { capture: true, signal: listeners.signal });
            watch();
        }
        context.drawingEffects = {
            ...panel,
            dispose() {
                listeners.abort();
                observer.disconnect();
                changes.disconnect();
                cancelAnimationFrame(frame);
                pending.clear();
            }
        };
    };
})();
