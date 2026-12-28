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

    const styleKeys = ['lensColor', 'lensStroke', 'lensRound', 'lensShadow', 'lensLeader', 'lensCaption', 'lensCaptionSide'];
    const lensGeometry = ['lensZoom', 'lensX', 'lensY', 'lensWidth', 'lensHeight'];
    const hex = value => /^#[a-f0-9]{6}$/i.test(value);
    function lensStyle(data) {
        const result = {};
        if (hex(data.lensColor)) result.lensColor = data.lensColor;
        if (num(data.lensStroke) > 0) result.lensStroke = clamp(num(data.lensStroke), .5, 10);
        if (num(data.lensRound) > 0) result.lensRound = clamp(num(data.lensRound), 0, 50);
        if (data.lensShadow === '1' || data.lensShadow === true) result.lensShadow = '1';
        if (['elbow', 'dashed', 'arrow', 'none'].includes(data.lensLeader)) result.lensLeader = data.lensLeader;
        if (typeof data.lensCaption === 'string') {
            const caption = Array.from(data.lensCaption.replace(/\s+/g, ' ').trim()).slice(0, 60).join('');
            if (caption) {
                result.lensCaption = caption;
                if (data.lensCaptionSide === 'top') result.lensCaptionSide = 'top';
            }
        }
        return result;
    }
    function clearLens(d) {
        for (const key of [...lensGeometry, ...styleKeys, 'lensGroup', 'lensPair', 'lensRecord', 'lensInk', 'lensSources', 'lensFollow']) delete d[key];
    }
    const attribute = value => String(value === true ? 1 : value).replace(/&/g, '&amp;').replace(/"/g, '&quot;')
        .replace(/</g, '&lt;').replace(/>/g, '&gt;');

    // The same optional fields round-trip through saved versions, undo, and DOM data attributes.
    P.photoDrawingFields = function (data) {
        const fields = Object.assign(this.photoAnnotationFields(data), this.photoStudioFields?.(data));
        if (isShape(data.mode)) {
            if (validId(data.shapeId)) fields.shapeId = data.shapeId;
            if (num(data.spotlight) > 0) fields.spotlight = clamp(num(data.spotlight), 15, 85);
            if (num(data.lensZoom) > 0) {
                fields.lensZoom = clamp(num(data.lensZoom), 1.5, 5);
                Object.assign(fields, lensStyle(data));
                if (validId(data.lensGroup)) fields.lensGroup = data.lensGroup;
                if (validId(data.lensPair)) fields.lensPair = data.lensPair;
                if (validId(data.lensRecord)) fields.lensRecord = data.lensRecord;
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
            ' data-' + key.replace(/[A-Z]/g, c => '-' + c.toLowerCase()) + '="' + attribute(value) + '"').join('');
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
        const rings = P.photoOutlineRings?.(d);
        return { mode: d.mode, corners: rings?.[0] || P.photoVertices?.(d), rings, x: rect.x + num(mark.style.left) * rect.width / 100,
            y: rect.y + num(mark.style.top) * rect.height / 100,
            w: size * num(d.stretch, 1), h: size * num(d.stretchY, 1),
            angle: num(d.angle) * Math.PI / 180, sizeScale, color: d.color || '#dc2626' };
    }
    P.photoMaskGeometry = geometry;
    const triangle = [[0, -.34], [.38, .32], [-.38, .32]];
    const rectangle = [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]];
    function vertices(box) {
        const c = Math.cos(box.angle), s = Math.sin(box.angle);
        return (box.corners || (box.mode === 'triangle' ? triangle : rectangle)).map(([a, b]) => ({
            x: box.x + c * a * box.w - s * b * box.h, y: box.y + s * a * box.w + c * b * box.h
        }));
    }
    function trace(path, box) {
        if (box.mode === 'circle') {
            path.moveTo(box.x + Math.cos(box.angle) * box.w / 2, box.y + Math.sin(box.angle) * box.w / 2);
            path.ellipse(box.x, box.y, box.w / 2, box.h / 2, box.angle, 0, 2 * Math.PI);
        } else if (box.round > 0 && box.mode === 'rect') {
            const outline = new Path2D();
            const x = box.w / 2, y = box.h / 2, r = box.round;
            // A roundRect path leaves an extra subpath at its top left. A rounded
            // line cap on that subpath would paint a dot outside the lens.
            outline.moveTo(-x + r, -y);
            outline.arcTo(x, -y, x, y, r);
            outline.arcTo(x, y, -x, y, r);
            outline.arcTo(-x, y, -x, -y, r);
            outline.arcTo(-x, -y, x, -y, r);
            outline.closePath();
            path.addPath(outline, new DOMMatrix().translate(box.x, box.y).rotate(box.angle * 180 / Math.PI));
            return path;
        } else {
            for (const corners of box.rings || [box.corners]) {
                vertices({ ...box, corners }).forEach(({ x, y }, i) => i ? path.lineTo(x, y) : path.moveTo(x, y));
                path.closePath();
            }
            return path;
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
        const style = lensStyle(d);
        const lens = { ...source, corners: null, rings: null, mode: source.mode === 'circle' ? 'circle' : 'rect', x, y, zoom, w, h, edgeX, edgeY, margin,
            color: style.lensColor || source.color, stroke: style.lensStroke || 2.5,
            round: Math.min(w, h) * (style.lensRound || 0) / 100, shadow: !!style.lensShadow,
            leader: style.lensLeader || 'straight', caption: style.lensCaption, side: style.lensCaptionSide };
        return d.marginSlot ? P.photoPlaceMarginLens?.(lens,photo,d) || lens : lens;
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
    // Read the layout once per gesture. Project text, other marks and lenses
    // in each paired photograph back into the primary photograph's coordinates.
    function lensObstacles(app, mark, photo, across) {
        const layer = mark.closest(layerSelector);
        const grid = layer.closest('.shift-photo-compare-grid');
        const obstacles = [];
        const shared = grid?.querySelector('.shift-photo-compare-global-layer');
        const ctx = document.createElement('canvas').getContext('2d');
        for (const local of across ? localLayers(grid) : [layer]) {
            const bounds = local.getBoundingClientRect();
            const area = local === layer ? photo : localPhoto(app, local, bounds).photo;
            if (!area) continue;
            const sx = photo.width / area.width, sy = photo.height / area.height;
            const add = (x, y, w, h, weight) => {
                if (x > area.x + area.width || y > area.y + area.height || x + w < area.x || y + h < area.y) return;
                const left = photo.x + (x - area.x) * sx, top = photo.y + (y - area.y) * sy;
                obstacles.push({ left: left - 5, top: top - 5, right: left + w * sx + 5, bottom: top + h * sy + 5, weight });
            };
            for (const scope of [local, shared]) {
                if (!scope) continue;
                for (const other of scope.querySelectorAll(markSelector)) {
                    if (other === mark || other.dataset.drawingPreview === '1' || other.matches('.shift-photo-compare-animation-hidden')) continue;
                    if (mark.dataset.lensGroup && mark.dataset.lensGroup === other.dataset.lensGroup) continue;
                    const type = other.dataset.mode;
                    if (!isShape(type) && !['text', 'boxedText', 'number', 'table', 'callout', 'dimension', 'mosaic'].includes(type)) continue;
                    const r = other.getBoundingClientRect();
                    if (!r.width || !r.height) continue;
                    add(r.left - bounds.left, r.top - bounds.top, r.width, r.height, isShape(type) ? 2 : 5);
                    if (scope !== local || !other.dataset.lensZoom) continue;
                    const prior = lensBox(geometry(other, projected(bounds, bounds)), area, other.dataset);
                    add(prior.x - prior.edgeX, prior.y - prior.edgeY, 2 * prior.edgeX, 2 * prior.edgeY, 6);
                    const caption = labelLayout(prior, area, ctx);
                    if (caption) add(caption.x, caption.y, caption.w, caption.h, 5);
                }
            }
        }
        return obstacles;
    }
    function findLensSpace(existing, source, photo, d, ideal) {
        const lens = lensBox(source, photo, d);
        const { edgeX, edgeY } = lens;
        const ctx = lens.caption && document.createElement('canvas').getContext('2d');
        const c = Math.abs(Math.cos(source.angle)), s = Math.abs(Math.sin(source.angle));
        const rx = (source.w * c + source.h * s) / 2 + 5, ry = (source.h * c + source.w * s) / 2 + 5;
        const obstacles = [...existing, {
            left: source.x - rx, top: source.y - ry, right: source.x + rx, bottom: source.y + ry, weight: 8
        }];
        const x0 = photo.x + edgeX, x1 = photo.x + photo.width - edgeX;
        const y0 = photo.y + edgeY, y1 = photo.y + photo.height - edgeY;
        let best, score = Infinity;
        function tryPoint(cx, cy) {
            const x = clamp(cx, x0, x1), y = clamp(cy, y0, y1);
            let cost = (x - ideal.x) ** 2 + (y - ideal.y) ** 2;
            const label = labelLayout({ ...lens, x, y }, photo, ctx);
            const top = Math.min(y - edgeY, label?.y ?? Infinity), bottom = Math.max(y + edgeY, label ? label.y + label.h : -Infinity);
            const left = Math.min(x - edgeX, label?.x ?? Infinity), right = Math.max(x + edgeX, label ? label.x + label.w : -Infinity);
            for (const r of obstacles) {
                const w = Math.min(right, r.right) - Math.max(left, r.left);
                const h = Math.min(bottom, r.bottom) - Math.max(top, r.top);
                if (w > 0 && h > 0) cost += (w * h + 100) * r.weight * 500;
                if (cost >= score) return;
            }
            best = { x, y };
            score = cost;
        }
        tryPoint(ideal.x, ideal.y);
        if (score) {
            for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++) {
                tryPoint(x0 + (x1 - x0) * i / 10, y0 + (y1 - y0) * j / 10);
            }
            for (const r of obstacles) {
                tryPoint(r.left - edgeX, ideal.y);
                tryPoint(r.right + edgeX, ideal.y);
                tryPoint(ideal.x, r.top - edgeY);
                tryPoint(ideal.x, r.bottom + edgeY);
            }
        }
        return best;
    }
    function positionLens(source, photo, d, avoid) {
        const { edgeX, edgeY } = lensBox(source, photo, d);
        const x = source.x - photo.x, y = source.y - photo.y;
        const right = x < photo.width / 2, below = y < photo.height / 2;
        const farX = right ? photo.width - edgeX : edgeX, farY = below ? photo.height - edgeY : edgeY;
        // Leave room for the leader, with a diagonal offset when the source is near the centre.
        const pad = 36 * source.sizeScale;
        const dx = Math.min(Math.abs(farX - x), source.w / 2 + edgeX + pad);
        const dy = Math.min(Math.abs(farY - y), source.h / 2 + edgeY + pad);
        const ideal = { x: source.x + (right ? dx : -dx), y: source.y + (below ? dy : -dy) };
        const center = avoid ? findLensSpace(avoid, source, photo, d, ideal) : ideal;
        setLensCenter(d, center.x, center.y, photo, { edgeX, edgeY });
    }
    P.photoLensBox = lensBox;
    function paintMagnified(app, ctx, source, lens, image, photo, masked, stamps, overlay) {
        const { x, y, zoom, sizeScale } = lens;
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
        if (overlay) ctx.drawImage(overlay.pad, overlay.x, overlay.y, overlay.w, overlay.h);
        // Never expose original pixels behind a mosaic, even if the mask belongs to a shared layer.
        for (const box of masked) {
            const mask = trace(new Path2D(), box);
            ctx.fillStyle = ctx.strokeStyle = '#334155';
            ctx.lineWidth = Math.max(2, sizeScale * 2);
            ctx.fill(mask);
            ctx.stroke(mask);
        }
    }

    function leaderPath(source, lens) {
        const line = new Path2D();
        if (lens.leader === 'none') return line;
        const bend = lens.leader === 'elbow' &&
            Math.abs(lens.x - source.x) > Math.max(source.w, lens.w) / 2 &&
            Math.abs(lens.y - source.y) > Math.max(source.h, lens.h) / 2
            ? { x: lens.x, y: source.y } : null;
        const start = boundary(source, bend || lens), end = boundary(lens, bend || source);
        if (dot(delta(end, start), delta(lens, source)) <= 0) return line;
        line.moveTo(start.x, start.y);
        if (bend) line.lineTo(bend.x, bend.y);
        line.lineTo(end.x, end.y);
        if (lens.leader === 'arrow') {
            const angle = direction(start, end);
            const length = Math.min(distance(start, end) * .48, (8 + 1.6 * lens.stroke) * lens.sizeScale);
            for (const a of [angle - .48, angle + .48]) {
                line.moveTo(start.x, start.y);
                line.lineTo(start.x + length * Math.cos(a), start.y + length * Math.sin(a));
            }
        }
        return line;
    }
    // Keep the entire caption inside the actual photograph, including during export.
    function labelLayout(lens, photo, ctx) {
        if (!lens.caption) return null;
        if (lens.field) photo=lens.field;
        const scale = lens.sizeScale;
        const font = Math.min(14 * scale, photo.height / 7, photo.width / 6);
        const gap = Math.min(lens.margin, font * .48);
        const available = photo.width - 2 * gap - font;
        ctx.font = 'bold ' + font + 'px sans-serif';
        const lines = [];
        let line = '', width = 0;
        for (const char of lens.caption) {
            if (line && lines.length < 2 && ctx.measureText(line + char).width > available) {
                lines.push(line);
                line = '';
            }
            line += char;
        }
        if (line) lines.push(line);
        for (const part of lines) width = Math.max(width, ctx.measureText(part).width);
        const w = Math.min(available, width) + font, h = font * (lines.length * 1.29 + .45);
        const pad = Math.max(gap, (lens.stroke / 2 + 2) * scale);
        const offset = lens.edgeY - lens.margin + pad;
        const x = clamp(lens.x - w / 2, photo.x + gap, photo.x + photo.width - gap - w);
        const y = clamp(lens.y + (lens.side === 'top' ? -offset - h : offset), photo.y + gap, photo.y + photo.height - gap - h);
        return { x, y, w, h, lines, font };
    }
    P.photoLensLabel = labelLayout;
    function drawCaption(ctx, lens, photo) {
        const label = labelLayout(lens, photo, ctx);
        if (!label) return;
        const { x, y, w, h, lines, font } = label;
        ctx.fillStyle = 'rgba(9,18,35,.91)';
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x, y, w, h, font * .35);
        else ctx.rect(x, y, w, h);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'center';
        lines.forEach((text, index) => ctx.fillText(text, x + w / 2,
            y + h / 2 + (index - (lines.length - 1) / 2) * font * 1.29, w - font));
    }
    function drawLens(app, ctx, source, lens, image, photo, masked, stamps, ink, overlay) {
        if (ink.some(s => s.both)) app.paintPhotoLensInk(ctx, {
            ...lens, x: source.x, y: source.y, w: lens.w / lens.zoom, h: lens.h / lens.zoom
        }, ink, true);
        const { sizeScale, stroke, shadow } = lens;
        const line = leaderPath(source, lens);
        const frame = trace(new Path2D(), lens);
        ctx.save();
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        const border = path => {
            ctx.lineWidth = (stroke + 2.5) * sizeScale;
            ctx.strokeStyle = '#fff';
            ctx.stroke(path);
            ctx.lineWidth = stroke * sizeScale;
            ctx.strokeStyle = lens.color;
            ctx.stroke(path);
        };
        if (lens.leader === 'dashed') ctx.setLineDash([7 * sizeScale, (5 + stroke) * sizeScale]);
        border(line);
        ctx.setLineDash([]);
        ctx.save();
        if (shadow) {
            const unit = sizeScale * Math.hypot(ctx.getTransform().a, ctx.getTransform().b);
            ctx.shadowColor = 'rgba(0,0,0,.7)';
            ctx.shadowBlur = 9 * unit;
            ctx.shadowOffsetY = 4 * unit;
        }
        ctx.fillStyle = '#172033';
        ctx.fill(frame);
        ctx.restore();
        ctx.save();
        ctx.clip(frame);
        ctx.save();
        paintMagnified(app, ctx, source, lens, image, photo, masked, stamps, overlay);
        ctx.restore();
        app.paintPhotoLensInk(ctx, lens, ink);
        ctx.restore();
        border(frame);
        drawCaption(ctx, lens, photo);
        ctx.restore();
    }

    P.photoLensPad = function (mark, options = {}) {
        const layer = layerOf(wrapOf(mark)), bounds = layer?.getBoundingClientRect();
        if (!bounds?.width || !mark.dataset.lensZoom) return null;
        const { image, photo } = localPhoto(this, layer, bounds);
        if (!image) return null;
        const projection = projected(bounds, bounds);
        const source = geometry(mark, projection);
        if(options.center)Object.assign(source,options.center);
        const data = options.ignoreMargin ? { ...mark.dataset, marginSlot: '' } : mark.dataset;
        const lens = lensBox(source, photo, data);
        const masked = sharedMasks(layer, r => projected(r, bounds)), stamps = [];
        const marks = Array.from(layer.querySelectorAll(markSelector)).filter(m => m.dataset.layerHidden !== '1');
        for (const m of marks) if (m.dataset.mode === 'mosaic') masked.push(geometry(m, projection));
        for (const m of marks.slice(0, marks.findIndex(hasEffect))) {
            const img = m.dataset.mode === 'image' && m.querySelector('img');
            if (img?.naturalWidth) stamps.push({ mark: m, img, projection });
        }
        const pad = document.createElement('canvas'), scale = 1440 / Math.max(lens.w, lens.h);
        if (options.prepare) return { source, lens, projection, marks, scale };
        pad.width = Math.max(1, Math.round(lens.w * scale));
        pad.height = Math.max(1, Math.round(lens.h * scale));
        const ctx = pad.getContext('2d');
        ctx.translate(pad.width / 2, pad.height / 2);
        ctx.scale(scale, scale);
        ctx.rotate(-lens.angle);
        ctx.translate(-lens.x, -lens.y);
        ctx.clip(trace(new Path2D(), lens));
        ctx.fillStyle = '#172033';
        ctx.fillRect(lens.x - lens.w - lens.h, lens.y - lens.w - lens.h, (lens.w + lens.h) * 2, (lens.w + lens.h) * 2);
        paintMagnified(this, ctx, source, lens, image, photo, masked, stamps, options.overlay);
        return { pad, box: { mode: lens.mode, x: pad.width / 2, y: pad.height / 2, w: pad.width, h: pad.height } };
    };

    function paintPrecision(app, canvas, wrap, clientX, clientY, side, scale) {
        const layer = layerOf(wrap);
        if (!layer || !localLayer(layer)) return false;
        const bounds = layer.getBoundingClientRect(), source = { x: clientX - bounds.left, y: clientY - bounds.top };
        const { photo, image } = localPhoto(app, layer, bounds);
        if (!photo || source.x < photo.x || source.x > photo.x + photo.width ||
            source.y < photo.y || source.y > photo.y + photo.height) return false;
        const projection = projected(bounds, bounds);
        const masked = sharedMasks(layer, rect => projected(rect, bounds));
        const stamps = [];
        for (const mark of layer.querySelectorAll(markSelector + ':is([data-mode="mosaic"],[data-mode="image"])')) {
            if (mark.dataset.mode === 'mosaic') masked.push(geometry(mark, projection));
            else {
                const img = mark.querySelector('img');
                if (img?.naturalWidth && !mark.matches('.shift-photo-compare-animation-hidden')) stamps.push({ mark, img, projection });
            }
        }
        const density = Math.min(2, Math.max(1, devicePixelRatio));
        const pixels = Math.round(side * density);
        if (canvas.width !== pixels || canvas.height !== pixels) canvas.width = canvas.height = pixels;
        const ctx = canvas.getContext('2d'), half = side / 2;
        ctx.save();
        ctx.setTransform(pixels / side, 0, 0, pixels / side, 0, 0);
        ctx.fillStyle = '#172033';
        ctx.fillRect(0, 0, side, side);
        ctx.save();
        paintMagnified(app, ctx, source, { x: half, y: half, zoom: scale, sizeScale: 1 }, image, photo, masked, stamps);
        ctx.restore();
        ctx.translate(half, half);
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
            ctx.moveTo(3, 0);
            ctx.lineTo(14, 0);
            ctx.rotate(Math.PI / 2);
        }
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#0f172a';
        ctx.stroke();
        ctx.lineWidth = 1.3;
        ctx.strokeStyle = '#5eead4';
        ctx.stroke();
        ctx.restore();
        return true;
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
        ctx.save();
        ctx.globalAlpha *= num(d.lineAlpha, 100) / 100;
        ctx.stroke();
        ctx.restore();
    }
    P.drawPhotoEffects = function (ctx, marks, projection, image, photo, masks = [], stamps = [], preview = null, live = false, prepared = null) {
        const dim = m => live && m.classList?.contains('photo-focus-muted') ? .19 : 1;
        const paintInk = (g, m) => {
            g.save(); g.globalAlpha *= dim(m);
            strokeInk(this, g, m, project(m));
            g.restore();
        };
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
            const edit = preview?.mark === mark ? preview : null;
            if (edit?.focus) {
                source.x = photo.x + edit.focus.x * photo.width;
                source.y = photo.y + edit.focus.y * photo.height;
            }
            if (d.spotlight) spots.push({ source, shade: num(d.spotlight) / 100 * dim(mark), active: dim(mark) === 1 });
            if (d.lensZoom) lenses.push({ mark, source, lens: lensBox(source, photo, edit || d) });
        }
        if (spots.length || lenses.length) {
            ctx.save();
            const frame = new Path2D();
            frame.rect(photo.x, photo.y, photo.width, photo.height);
            if (spots.length) {
                ctx.save();
                ctx.clip(frame);
                for (const { source } of spots) ctx.clip(trace(new Path2D(frame), source), 'evenodd');
                ctx.fillStyle = 'rgba(0,0,0,' + (spots.find(s => s.active) || spots[0]).shade + ')';
                ctx.fill(frame);
                ctx.restore();
            }
            const budget = 14000000 / Math.max(1, lenses.filter(o => o.mark.dataset.lensSources).length);
            for (const { mark, source, lens } of lenses) {
                ctx.save(); ctx.globalAlpha *= dim(mark);
                if(lens.field){
                    const field=lens.field,area=new Path2D(frame);
                    area.rect(field.x,field.y,field.width,field.height);ctx.clip(area);
                } else ctx.clip(frame);
                const overlay = live && mark.dataset.lensSources
                    ? this.photoLensSourceLayer(mark, marks, project, source, lens, Math.hypot(ctx.getTransform().a, ctx.getTransform().b), { live, budget })
                    : prepared?.get(mark);
                drawLens(this, ctx, source, lens, image, photo, masked, stamps, this.photoLensStrokes(mark.dataset.lensInk), overlay);
                ctx.restore();
            }
            ctx.restore();
        }
        if (strokes.length) {
            ctx.save();
            ctx.globalAlpha *= .42;
            if (strokes.length === 1) {
                paintInk(ctx, strokes[0]);
            } else {
                const buffer = document.createElement('canvas');
                buffer.width = ctx.canvas.width;
                buffer.height = ctx.canvas.height;
                const ink = buffer.getContext('2d');
                ink.setTransform(ctx.getTransform());
                for (const mark of strokes) paintInk(ink, mark);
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
        [m.style.left, m.style.top, m.dataset.mode, m.dataset.size, m.dataset.angle, m.dataset.stretch, m.dataset.stretchY, m.dataset.shapeVertices, m.dataset.cornerRound, m.dataset.extraContours])].join('/');
    P.refreshPhotoArrows = function (wrap, removeOrphans = false) {
        const layer = layerOf(wrap);
        this.refreshPhotoDependencies?.(layer,removeOrphans);
        this.refreshPhotoConnectors?.(layer,removeOrphans);
        this.refreshPhotoPens?.(layer,removeOrphans);
        this.refreshPhotoLeaders?.(layer, removeOrphans);
        this.refreshPhotoWires?.(layer,removeOrphans);
        this.refreshPhotoAutoEdges?.(layer);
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
            delete d.lensGroup;
            delete d.copyGroup;
            if (d.leaderId) {
                const id = store.generateId();
                ids.set('leader/' + d.leaderId, id);
                d.leaderId = id;
            }
            if (d.shapeId) {
                const id = store.generateId();
                ids.set(d.shapeId, id);
                d.shapeId = id;
            }
        }
        for (const { dataset: d } of copies) {
            if (ids.has('leader/' + d.leaderFor)) d.leaderFor = ids.get('leader/' + d.leaderFor);
            else delete d.leaderFor;
            if (ids.has(d.arrowTarget)) d.arrowTarget = ids.get(d.arrowTarget);
            else delete d.arrowTarget;
        }
    };

    // A shared canvas sits below the editable marks. Original SVG hit targets and their
    // keyboard handles stay in the mark list; the canvas itself never intercepts a click.
    function localPhoto(app, layer, origin) {
        const image = imageOf(layer);
        const bounds = image?.naturalWidth && app.getShiftPhotoCompareDisplayImageRect(wrapOf(layer));
        return bounds?.width && bounds.height ? { image: app.photoAlignedImage(image, app.photoRegistration(layer)), photo: projected(bounds, origin).rect } : {};
    }
    function sharedMasks(layer, projection) {
        const shared = layer.closest('.shift-photo-compare-grid')?.querySelector('.shift-photo-compare-global-layer');
        if (!shared || shared === layer) return [];
        const masks = shared.querySelectorAll(markSelector + '[data-mode="mosaic"]');
        if (!masks.length) return [];
        const project = projection(shared.getBoundingClientRect());
        return Array.from(masks, m => geometry(m, project));
    }
    // Detached preview for the layout and vertex editors. Keep masks opaque
    // even when the selected element or another annotation is left out.
    P.photoReviewScene = function (wrap) {
        const layer = layerOf(wrap), bounds = layer.getBoundingClientRect(), projection = projected(bounds, bounds);
        if (!bounds.width || !bounds.height) return null;
        const { image, photo } = localLayer(layer) ? localPhoto(this, layer, bounds) : {};
        const marks = Array.from(layer.querySelectorAll(markSelector)).filter(m => !m.dataset.drawingPreview);
        const masks = sharedMasks(layer, r => projected(r, bounds));
        for (const m of marks) if (m.dataset.mode === 'mosaic') masks.push(geometry(m, projection));
        const render = async (region, changes = new Map(), includeShared = true, renderOptions = {}) => {
            const pad = document.createElement('canvas');
            const scale = Math.min(1540, Math.max(200, renderOptions.maxSide||1540)) / Math.max(region.width, region.height);
            pad.width = Math.max(1, Math.round(region.width * scale));
            pad.height = Math.max(1, Math.round(region.height * scale));
            const ctx = pad.getContext('2d');
            ctx.scale(pad.width / region.width, pad.height / region.height);
            ctx.translate(-region.x, -region.y);
            if (!renderOptions.inkOnly) {
                ctx.fillStyle = renderOptions.paper || '#334155';
                ctx.fillRect(region.x, region.y, region.width, region.height);
                if (image) ctx.drawImage(image, photo.x, photo.y, photo.width, photo.height);
            }
            const grid = layer.closest('.shift-photo-compare-grid');
            if (!localLayer(layer)) {
                for (const w of grid?.querySelectorAll('.shift-photo-compare-image-wrap') || []) {
                    const local = this.photoReviewScene(w);
                    if (!local?.image) continue;
                    const frame = local.photo, x = local.bounds.left - bounds.left + frame.x, y = local.bounds.top - bounds.top + frame.y;
                    if (x >= region.x + region.width || y >= region.y + region.height ||
                        x + frame.width <= region.x || y + frame.height <= region.y) continue;
                    const panel = await local.render(frame, new Map(), false);
                    ctx.drawImage(panel, x, y, frame.width, frame.height);
                    panel.width = panel.height = 1;
                }
            }
            const list = marks.map(m => {
                if (!changes.has(m)) return m;
                const patch = changes.get(m);
                if (!patch) return null;
                const clone = m.cloneNode(true);
                this.setShiftPhotoCompareExportTextLines(m, clone);
                Object.assign(clone.dataset, patch.data || {});
                Object.assign(clone.style, patch.style || {});
                return clone;
            }).filter(m => m && m.dataset.mode !== 'mosaic');
            if(renderOptions.extra)list.push(...renderOptions.extra);
            if(image&&!renderOptions.inkOnly&&!renderOptions.hideGuides){
                const guide=this.photoGuideState(layer);
                this.paintPhotoSheetGuides?.(ctx,photo,renderOptions.margin?{...guide,margin:renderOptions.margin}:guide,list);
            }
            const options = { videoFrameMode: 'placeholder' };
            const rest = image ? await this.photoEffectMarks(ctx, list, projection, renderOptions.image || image, photo, masks, options) : list;
            for (const m of rest) await this.drawShiftPhotoCompareLayerMark(ctx, m, projection, options);
            const shared = includeShared && localLayer(layer) && grid?.querySelector('.shift-photo-compare-global-layer');
            if (shared) {
                const view = projected(shared.getBoundingClientRect(), bounds);
                for (const m of shared.querySelectorAll(markSelector)) {
                    if (m.dataset.drawingPreview || m.dataset.mode === 'mosaic') continue;
                    await this.drawShiftPhotoCompareLayerMark(ctx, m, view, options);
                }
            }
            ctx.fillStyle = ctx.strokeStyle = '#334155';
            ctx.lineWidth = 4;
            for (const box of masks) {
                const path = trace(new Path2D(), box);
                ctx.fill(path); ctx.stroke(path);
            }
            return pad;
        };
        return { layer, bounds, projection, photo: photo || projection.rect, image, marks, masks, render };
    };
    const hasEffect = mark => !!(mark.dataset.spotlight || mark.dataset.lensZoom || mark.dataset.highlighter);
    P.photoEffectMarks = async function (ctx, marks, projection, image, photo, masks, options = {}) {
        marks = marks.filter(m => m.dataset.layerHidden !== '1');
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
        const overlays = new Map();
        if (image && photo && magnify) {
            const bound = marks.filter(m => m.dataset.lensZoom && m.dataset.lensSources);
            for (const mark of bound) {
                const source = geometry(mark, project(mark)), lens = lensBox(source, photo, mark.dataset);
                const density = Math.hypot(ctx.getTransform().a, ctx.getTransform().b);
                const overlay = await this.photoLensSourceLayer(mark, marks, project, source, lens, density, { budget: 14000000 / bound.length });
                if (overlay) overlays.set(mark, overlay);
            }
        }
        this.drawPhotoEffects(ctx, marks, projection, image, photo, masks, stamps, null, false, overlays);
        for (const { pad } of overlays.values()) pad.width = pad.height = 1;
        return marks.slice(first).filter(m => !m.dataset.highlighter);
    };
    P.photoWrapOutputMarks = async function (ctx, wrap, image, photo, options = {}, marks = null) {
        const raw = marks || this.getShiftPhotoCompareOutputMarks(wrap, options);
        const list = raw.filter(m => m.dataset.mode !== 'registration' && m.dataset.layerHidden !== '1');
        const saved = raw.find(m => m.dataset.mode === 'registration');
        const data = saved?.dataset || (Array.isArray(options.marks) ? null : this.photoRegistration(wrap));
        image = this.paintPhotoRegistration(ctx, image, photo, data);
        const guide=Array.isArray(options.marks)?this.normalizePhotoGuide(options.marks.find(m=>m.mode==='photoGuide')):this.photoGuideState(wrap);
        this.paintPhotoSheetGuides?.(ctx,photo,guide,list);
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
        this.refreshPhotoLensTracking?.(layer);
        this.renderPhotoRegistration(layer);
        this.renderPhotoAnnotationMarks(layer);
        this.renderPhotoReadings?.(layer);
        this.renderPhotoDimensionRises?.(layer);
        this.renderPhotoSheetGuides?.(layer);
        let canvas = layer.querySelector(':scope > .photo-drawing-effects');
        if (!canvas && !layer.querySelector('[data-lens-zoom],[data-spotlight],[data-highlighter]')) return;
        const marks = Array.from(layer.querySelectorAll(previewSelector)).filter(mark =>
            mark.dataset.layerHidden !== '1' && !mark.matches('.pw-peeled, .shift-photo-compare-animation-hidden, .photo-appearance-source, .photo-cut-source') && mark.style.display !== 'none');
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
            sharedMasks(layer, rect => projected(rect, bounds)), stamps, preview, true);
        if (preview?.updateFrame) preview.updateFrame(lenses.find(item => item.mark === preview.mark)?.lens);
        // Include only the photo, never the letterbox margins. Keep this guide out of exports.
        if (preview?.updateFrame && photo) {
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
        delete d.shapeVertices; delete d.polygon; delete d.arcSweep; delete d.extraContours; delete d.cornerRound; delete d.measureKind; delete d.measureText;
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
    const localLayers = grid => [...grid.querySelectorAll('.shift-photo-compare-image-wrap > .shift-photo-compare-mark-layer')];
    function lensSpace(app, layer) {
        const bounds = layer.getBoundingClientRect();
        const { photo } = localPhoto(app, layer, bounds);
        return photo && bounds.width && bounds.height ? { layer, bounds, photo } : null;
    }
    function addOutline(app, layer, data) {
        const holder = document.createElement('template');
        holder.innerHTML = app.getShiftPhotoCompareMarkHtml(data);
        const mark = holder.content.querySelector('.shift-photo-compare-mark');
        layer.append(mark);
        return mark;
    }
    function moveFocus(mark, focus, { bounds, photo }) {
        mark.style.left = (photo.x + focus.x * photo.width) * 100 / bounds.width + '%';
        mark.style.top = (photo.y + focus.y * photo.height) * 100 / bounds.height + '%';
    }
    function copyLens(app, primary, target, from, to) {
        const { photo, bounds } = from;
        const data = primary.dataset;
        const source = geometry(primary, projected(bounds, bounds));
        const x = clamp((source.x - photo.x) / photo.width, 0, 1);
        const y = clamp((source.y - photo.y) / photo.height, 0, 1);
        moveFocus(target, { x, y }, to);
        const factor = lensUnit(to.photo) / lensUnit(photo);
        const size = clamp(num(data.size, 56) * factor, 24, app.getShiftPhotoCompareMarkSizeMax(data.mode));
        convert(app, target, data.mode);
        app.applyShiftPhotoCompareSettingsToMark(target, {
            size, angle: num(data.angle), stretch: source.w * factor / size, stretchY: source.h * factor / size
        });
        target.dataset.fitPhoto = '1';
        for (const key of [...lensGeometry, 'shapeVertices', 'polygon', 'extraContours', 'cornerRound']) {
            if (data[key]) target.dataset[key] = data[key];
            else delete target.dataset[key];
        }
    }
    function groupMembers(mark) {
        const group = mark.dataset.lensGroup;
        if (!validId(group)) return [];
        const grid = mark.closest('.shift-photo-compare-grid');
        return Array.from(grid?.querySelectorAll(markSelector + '[data-lens-group="' + group + '"][data-lens-zoom]') || []);
    }
    // One history entry for the entire comparison. A photo can have its own label and
    // visual style. Unlinking leaves independent windows at the last confirmed positions.
    function pairLenses(app, mark, states) {
        const layer = mark.closest(layerSelector), from = lensSpace(app, layer);
        if (!from) return;
        const layers = localLayers(layer.closest('.shift-photo-compare-grid')).filter(item => item !== layer);
        const group = store.generateId(), data = mark.dataset;
        let count = 0;
        for (const other of layers) {
            const to = lensSpace(app, other);
            if (!to) continue;
            const peer = addOutline(app, other, {
                mode: data.mode, color: data.color, stroke: data.stroke, outline: data.outline !== '0',
                ...lensStyle(data), lensZoom: data.lensZoom, lensGroup: group, fitPhoto: true
            });
            copyLens(app, mark, peer, from, to);
            states.push({ mark: peer, wrap: wrapOf(peer) });
            count++;
        }
        if (count) data.lensGroup = group;
        return count;
    }
    function separateLenses(mark, states) {
        for (const peer of groupMembers(mark)) {
            delete peer.dataset.lensGroup;
            if (peer !== mark) states.push({ mark: peer, wrap: wrapOf(peer) });
        }
    }
    function linkedChanges(app, states) {
        const changes = [...states], handled = new Set();
        for (const { mark } of states) {
            const group = mark?.dataset?.lensGroup;
            if (!group || !mark.isConnected || !mark.dataset.lensZoom || handled.has(group) || app.isShiftPhotoCompareMarkLocked(mark)) continue;
            handled.add(group);
            const from = lensSpace(app, mark.closest(layerSelector));
            if (!from) continue;
            for (const peer of groupMembers(mark)) {
                if (peer === mark || app.isShiftPhotoCompareMarkLocked(peer)) continue;
                const to = lensSpace(app, peer.closest(layerSelector));
                if (to) {
                    copyLens(app, mark, peer, from, to);
                    if (!states.some(item => item.mark === peer)) changes.push({ mark: peer, wrap: wrapOf(peer) });
                }
            }
        }
        return changes;
    }

    function drawNewLens(app, context, event, wrap, layer, bounds, mode, pair) {
        const { photo } = localPhoto(app, layer, bounds);
        const x = event.clientX - bounds.left, y = event.clientY - bounds.top;
        if (!photo || x < photo.x || y < photo.y || x > photo.x + photo.width || y > photo.y + photo.height) {
            return app.showShiftPhotoCompareActionMessage('写真の中からドラッグしてください。');
        }
        const under = !event.altKey && liveLenses.get(layer)?.findLast(item =>
            !app.isShiftPhotoCompareMarkLocked(item.mark) && inside(event, item.lens, bounds));
        const mark = addOutline(app, layer, {
            mode, x: x * 100 / bounds.width, y: y * 100 / bounds.height, size: 48, lensZoom: 2,
            color: app._shiftPhotoCompareMarkColor || '#dc2626', stroke: (app._shiftPhotoCompareMarkStroke || 100) / 100,
            outline: false, fitPhoto: true
        });
        mark.dataset.drawingPreview = '1';
        const avoid = context.drawingEffects.autoAvoid() && lensObstacles(app, mark, photo, pair);
        const update = p => {
            if (under && Math.hypot(p.clientX - event.clientX, p.clientY - event.clientY) < 5) return;
            mark.style.removeProperty('display');
            const end = { x: clamp(p.clientX - bounds.left, photo.x, photo.x + photo.width),
                y: clamp(p.clientY - bounds.top, photo.y, photo.y + photo.height) };
            const side = clamp(Math.min(photo.width, photo.height) * .15, 18, 56);
            const g = app.getShiftPhotoCompareDragGeometry(mode, { x, y }, end, side, p.shiftKey) ||
                { x, y, size: side, stretch: 1, stretchY: 1 };
            if (mode === 'triangle') {
                g.stretch /= .76;
                g.stretchY /= .66;
            }
            const limit = (value, dim, extent, offset) => offset + clamp(value - offset, Math.min(dim / 2, extent / 2), Math.max(dim / 2, dim - extent / 2));
            mark.style.left = limit(g.x, photo.width, g.size * g.stretch * (mode === 'triangle' ? .76 : 1), photo.x) * 100 / bounds.width + '%';
            mark.style.top = limit(g.y, photo.height, g.size * g.stretchY * (mode === 'triangle' ? .66 : 1), photo.y) * 100 / bounds.height + '%';
            app.applyShiftPhotoCompareSettingsToMark(mark, g);
            positionLens(geometry(mark, projected(bounds, bounds)), photo, mark.dataset, avoid);
        };
        let frame = 0, pointer;
        if (under) mark.style.display = 'none';
        else update(event);
        app.trackShiftPhotoCompareDrawing(event, wrap, {
            edgeScroll: 'fixed',
            move: p => {
                pointer = p;
                if (!frame) frame = requestAnimationFrame(() => { frame = 0; update(pointer); });
            },
            finish: p => {
                cancelAnimationFrame(frame);
                if (under && Math.hypot(p.clientX - event.clientX, p.clientY - event.clientY) < 5) {
                    mark.remove();
                    app.setShiftPhotoCompareMarkModeDirect('move');
                    app.selectShiftPhotoCompareMark(under.mark);
                    context.drawingEffects.editLens(under.mark);
                    return;
                }
                update(p);
                const before = app.getShiftPhotoCompareSnapshot();
                delete mark.dataset.drawingPreview;
                const states = [{ mark, wrap }];
                if (pair) pairLenses(app, mark, states);
                app.commitPhotoSelectionEdit({ states }, before);
                if (app.isShiftPhotoCompareOneShotPlacement()) {
                    app.setShiftPhotoCompareMarkModeDirect('move');
                    app.selectShiftPhotoCompareMark(mark);
                }
                const message = pair ? (states.length > 1 ? states.length + '枚の写真に連動する拡大窓を作りました。' : '連動できる写真がないため、この写真に作りました。')
                    : '拡大窓を作りました。窓を押すと位置・大きさ・中身を調整できます。';
                app.showShiftPhotoCompareActionMessage(message);
            },
            cancel: () => { cancelAnimationFrame(frame); mark.remove(); }
        });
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
                <button type="button" data-op="edit-arc">円弧を編集</button>
                <button type="button" data-op="vertices"><i class="fa-solid fa-draw-polygon"></i>頂点編集</button>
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
                <div class="photo-shape-options photo-lens-more">
                    <button type="button" data-op="style"><i class="fa-solid fa-palette"></i>枠・線・説明</button>
                    <button type="button" data-op="pair" title="比較中の写真に窓を追加し、位置・大きさ・倍率を連動">写真間連動</button>
                    <button type="button" data-op="ink" title="拡大窓の中に描画"><i class="fa-solid fa-pen"></i>窓に描画</button>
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
        const stylePanel = document.createElement('div');
        stylePanel.className = 'photo-shape-panel photo-lens-style';
        stylePanel.setAttribute('popover', 'auto');
        stylePanel.setAttribute('role', 'group');
        stylePanel.setAttribute('aria-label', '拡大窓のデザイン');
        stylePanel.innerHTML = `
            <header><strong>拡大窓のデザイン</strong><button type="button" data-style-cancel aria-label="変更を中止"><i class="fa-solid fa-xmark"></i></button></header>
            <div class="photo-shape-options">
                <label class="photo-option">枠色<input type="color" data-field="lensColor"></label>
                <label class="photo-check"><input type="checkbox" data-inherit>図形と同じ色</label>
            </div>
            <label class="photo-option">太さ<input type="range" min=".5" max="10" step=".5" data-field="lensStroke"><output></output></label>
            <label class="photo-option">角丸<input type="range" min="0" max="50" step="1" data-field="lensRound"><output></output></label>
            <label class="photo-check"><input type="checkbox" data-field="lensShadow">窓に影をつける</label>
            <label class="photo-option">引き出し線<select data-field="lensLeader">
                <option value="straight">直線</option><option value="elbow">折れ線</option>
                <option value="dashed">破線</option><option value="arrow">矢印</option><option value="none">なし</option>
            </select></label>
            <section>
                <label class="photo-option">説明文字<select data-field="lensCaptionSide"><option value="top">窓の上</option><option value="bottom">窓の下</option></select></label>
                <input type="text" maxlength="60" data-field="lensCaption" aria-label="説明文字" placeholder="例　交換後の状態（60文字まで）">
            </section>
            <small>この窓だけに反映します。連動中でも説明は写真ごとに付けられます。</small>
            <div class="photo-shape-options">
                <button type="button" data-style-default>初期値</button><button type="button" data-style-cancel>中止</button>
                <button type="button" data-style-apply>確定</button>
            </div>`;
        overlay.append(stylePanel);
        const inherit = stylePanel.querySelector('[data-inherit]');
        const inputs = Object.fromEntries([...stylePanel.querySelectorAll('[data-field]')].map(el => [el.dataset.field, el]));
        let editing = null;
        const readStyle = () => lensStyle({
            lensColor: inherit.checked ? null : inputs.lensColor.value,
            lensStroke: inputs.lensStroke.value === '2.5' ? null : inputs.lensStroke.value,
            lensRound: inputs.lensRound.value, lensShadow: inputs.lensShadow.checked, lensLeader: inputs.lensLeader.value,
            lensCaption: inputs.lensCaption.value, lensCaptionSide: inputs.lensCaptionSide.value
        });
        const previewStyle = () => {
            if (!editing) return;
            const { mark, layer } = editing;
            if (inherit.checked) inputs.lensColor.value = mark.dataset.color;
            inputs.lensStroke.nextElementSibling.textContent = inputs.lensStroke.value + 'px';
            inputs.lensRound.nextElementSibling.textContent = inputs.lensRound.value + '%';
            const draft = { ...mark.dataset, mark };
            for (const key of styleKeys) delete draft[key];
            pendingLenses.set(layer, Object.assign(draft, readStyle()));
            app.renderPhotoDrawingLayer(layer);
        };
        const loadStyle = d => {
            inherit.checked = !d.lensColor;
            inputs.lensColor.value = d.lensColor || editing.mark.dataset.color;
            inputs.lensStroke.value = d.lensStroke || '2.5';
            inputs.lensRound.value = d.lensRound || '0';
            inputs.lensRound.closest('label').hidden = editing.mark.dataset.mode === 'circle';
            inputs.lensShadow.checked = !!d.lensShadow;
            inputs.lensLeader.value = d.lensLeader || 'straight';
            inputs.lensCaption.value = d.lensCaption || '';
            inputs.lensCaptionSide.value = d.lensCaptionSide || 'bottom';
            previewStyle();
        };
        const finishStyle = apply => {
            if (!editing) return;
            const { mark, layer } = editing;
            editing = null;
            pendingLenses.delete(layer);
            if (stylePanel.matches(':popover-open')) stylePanel.hidePopover();
            if (apply && mark === selection[0] && mark.dataset.lensZoom) {
                const style = readStyle();
                if (styleKeys.some(key => String(style[key] ?? '') !== (mark.dataset[key] || ''))) {
                    commit(() => {
                        for (const key of styleKeys) delete mark.dataset[key];
                        Object.assign(mark.dataset, style);
                    });
                }
            }
            if (layer.isConnected && !signal.aborted) app.renderPhotoDrawingLayer(layer);
        };
        const positionStyle = () => {
            if (!editing || !stylePanel.matches(':popover-open')) return;
            placePanel(stylePanel);
        };
        const startStyle = mark => {
            close();
            editing = { mark, layer: mark.closest(layerSelector) };
            loadStyle(mark.dataset);
            stylePanel.showPopover({ source: trigger });
            positionStyle();
        };
        stylePanel.addEventListener('input', e => {
            if (e.target === inputs.lensColor) inherit.checked = false;
            previewStyle();
        });
        stylePanel.addEventListener('click', e => {
            if (e.target.closest('[data-style-default]')) loadStyle({});
            if (e.target.closest('[data-style-apply]')) finishStyle(true);
            if (e.target.closest('[data-style-cancel]')) finishStyle(false);
        });
        stylePanel.addEventListener('beforetoggle', e => {
            if (e.newState === 'closed' && editing) {
                const previous = editing;
                queueMicrotask(() => { if (previous === editing) finishStyle(false); });
            }
        });
        signal.addEventListener('abort', () => finishStyle(false), { once: true });
        const position = () => { if (open()) placePanel(panel); };
        const placePanel = panel => {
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
            op('edit-arc').hidden = !single || !d.arcSweep;
            op('vertices').hidden = !single || !['rect','triangle'].includes(d.mode);
            panel.querySelector('section').hidden = !local;
            op('lens').setAttribute('aria-pressed', String(!!d.lensZoom));
            op('spotlight').setAttribute('aria-pressed', String(!!d.spotlight));
            for (const row of panel.querySelectorAll('[data-setting]')) {
                const key = row.dataset.setting;
                row.hidden = !d[key];
                row.querySelector('output').textContent = d[key] + (key === 'lensZoom' ? '倍' : '%');
            }
            panel.querySelector('.photo-lens-reset').hidden = !d.lensZoom;
            panel.querySelector('.photo-lens-more').hidden = !d.lensZoom;
            op('pair').setAttribute('aria-pressed', String(!!d.lensGroup));
            op('pair').textContent = d.lensGroup ? '連動解除' : '写真間連動';
            op('pair').title = d.lensGroup ? 'ほかの写真の窓を残して連動を解除' : 'ほかの写真にも拡大窓を作り、位置・大きさ・倍率を連動';
            op('pair').disabled = !d.lensGroup && (!local || localLayers(mark.closest('.shift-photo-compare-grid')).length < 2);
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
                : d.lensZoom ? (d.lensGroup ? '位置・大きさ・倍率を連動中。連動解除後も各写真に窓は残ります。' : '窓を押して位置や大きさを調整。「中身」で拡大する場所を変えられます。')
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
                finishStyle(false);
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
            action(states);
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
            if (op === 'edit-arc') { close(); context.openAnnotation('shape'); return; }
            if (op === 'vertices') { close(); context.openAnnotation('vertices'); return; }
            if (op && !photo) return;
            if (op === 'place' || op === 'size') return beginPosition(mark);
            if (op === 'style') return startStyle(mark);
            if (op === 'ink') { close(); context.openAnnotation('ink'); return; }
            commit(states => {
                if (op === 'pair') {
                    if (d.lensGroup) {
                        separateLenses(mark, states);
                        app.showShiftPhotoCompareActionMessage('連動を解除しました。窓は写真ごとに調整できます。');
                    } else {
                        const count = pairLenses(app, mark, states);
                        app.showShiftPhotoCompareActionMessage(count ? (count + 1) + '枚の拡大窓を連動しました。' : 'ほかの写真の読み込み後にお試しください。');
                    }
                    return;
                }
                if (shape) return selection.forEach(m => convert(app, m, shape));
                if (fill) return selection.forEach(m => {
                    m.dataset.fillWithBorder = fill;
                    if (fill === '1') {
                        m.dataset.fillPattern = 'solid';
                        delete m.dataset.spotlight;
                        separateLenses(m, states);
                        clearLens(m.dataset);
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
                    separateLenses(mark, states);
                    clearLens(d);
                } else if (op === 'lens' || op === 'reposition') {
                    d.lensZoom ||= '2';
                    d.fillWithBorder = '0';
                    const avoid = context.drawingEffects.autoAvoid() && lensObstacles(app, mark, photo, !!d.lensGroup);
                    positionLens(geometry(mark, projected(bounds, bounds)), photo, d, avoid);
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
                delete arrow.dataset.leaderFor;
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
            <button type="button" data-lens-origin title="位置と大きさを確定して窓から元図形を編集" aria-label="位置と大きさを確定して窓から元図形を編集">元図形</button>
            <div class="photo-lens-dimensions" role="group" aria-label="拡大窓の大きさ（px）">
                <label>幅<input type="number" data-axis="w" min="1" step="1" inputmode="numeric" aria-label="拡大窓の幅（px）"></label>
                <button type="button" data-ratio aria-pressed="true" aria-label="拡大窓の縦横比を固定" title="縦横比を固定中。押すと幅と高さを別々に調整できます"><i class="fa-solid fa-link"></i></button>
                <label>高さ<input type="number" data-axis="h" min="1" step="1" inputmode="numeric" aria-label="拡大窓の高さ（px）">px</label>
                <button type="button" data-auto-size title="倍率に合わせた大きさに戻す" aria-label="拡大窓の大きさを自動に戻す">自動</button>
                    <button type="button" data-pan aria-pressed="false" title="窓を固定し、写真をドラッグして拡大範囲を変更" aria-label="窓の中身を移動">中身</button>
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
        const pan = controls.querySelector('[data-pan]');
        const togglePan = enabled => {
            placing.panning = enabled;
            pan.setAttribute('aria-pressed', String(enabled));
            frame.classList.toggle('photo-pan-focus', enabled);
            controls.querySelector('span').textContent = enabled ? '窓の中で写真を動かす' : '青い点で伸縮　・　窓をドラッグで移動';
        };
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
            if (placing.focus || placing.mark.style.translate) {
                const area = placementBounds();
                if (area) {
                    const origin = geometry(placing.mark, projected(area.bounds, area.bounds));
                    placing.mark.style.translate = placing.focus ? (area.source.x - origin.x) + 'px ' + (area.source.y - origin.y) + 'px' : '';
                }
            }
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
            const { mark, layer, lensX, lensY, lensWidth, lensHeight, abort, focus: target } = placing;
            const area = target && lensSpace(app, layer);
            mark.style.removeProperty('translate');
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
            const focusChanged = area && Math.hypot(
                area.photo.x + target.x * area.photo.width - num(mark.style.left) * area.bounds.width / 100,
                area.photo.y + target.y * area.photo.height - num(mark.style.top) * area.bounds.height / 100) > .001;
            const changed = focusChanged || Math.hypot(lensX - d.lensX, lensY - d.lensY,
                num(lensWidth) - num(d.lensWidth), num(lensHeight) - num(d.lensHeight)) > .00001;
            if (apply && changed && mark === selection[0] && d.lensZoom) {
                commit(() => {
                    if (focusChanged) moveFocus(mark, target, area);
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
            if (mark.dataset.marginSlot) {context.marginTarget=mark;context.openAnnotation('margin');return;}
            const layer = mark.closest(layerSelector);
            const { lensX, lensY, lensZoom, lensWidth, lensHeight } = mark.dataset;
            placing = { mark, layer, lensX, lensY, lensZoom, lensWidth, lensHeight, updateFrame, ...lensStyle(mark.dataset) };
            togglePan(false);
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
            if (placing.focus) {
                source.x = photo.x + placing.focus.x * photo.width;
                source.y = photo.y + placing.focus.y * photo.height;
            }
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
        const panFocus = (area, dx, dy) => {
            const { source, photo, lens } = area;
            const at = (center, delta, start, dimension) => clamp((center - delta / lens.zoom - start) / dimension, 0, 1);
            placing.focus = {
                x: at(source.x, dx, photo.x, photo.width),
                y: at(source.y, dy, photo.y, photo.height)
            };
            redraw();
        };
        const nudge = (key, large) => {
            const area = placementBounds();
            if (!area) return;
            const [dx, dy] = directions[key], amount = large ? 10 : Number(step.dataset.step);
            if (placing.panning) panFocus(area, dx * amount, dy * amount);
            else previewPosition(area.lens.x + dx * amount, area.lens.y + dy * amount, area);
        };
        const lensState = ({ lensX, lensY, lensWidth, lensHeight, focus }) => ({ lensX, lensY, lensWidth, lensHeight, focus });
        const dragFrame = (e, key, area, editOnTap = false) => {
            const { lens, photo } = area, [sx, sy] = grips[key] || [0, 0];
            const c = Math.cos(lens.angle), s = Math.sin(lens.angle);
            const draft = placing, origin = lensState(draft);
            const move = p => {
                const dx = p.clientX - e.clientX, dy = p.clientY - e.clientY;
                if (Math.hypot(dx, dy) >= (e.pointerType === 'touch' ? 7 : 3)) editOnTap = false;
                Object.assign(draft, origin);
                if (!key) {
                    // Keep the point under the finger stationary relative to the window.
                    if (Math.hypot(dx, dy) < 2) return redraw();
                    if (draft.panning) return panFocus(area, dx, dy);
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
                finish: p => {
                    move(p);
                    delete draft.abort;
                    if (!editOnTap || placing !== draft) return;
                    finishPosition(false);
                    app.selectShiftPhotoCompareMark(draft.mark);
                    context.openAnnotation('ink');
                },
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
            if (btn.hasAttribute('data-lens-origin')) {
                const mark = placing.mark;
                finishPosition(true, true);
                context.lensEditTarget = mark;
                context.openAnnotation('lensEdit');
            } else if (btn === pan) {
                togglePan(!placing.panning);
                app.showShiftPhotoCompareActionMessage(placing.panning
                    ? '窓の中をドラッグ、または矢印キーで写真を動かしてください。窓の外を押すと拡大する場所を指定できます。'
                    : '窓をドラッグして移動できます。');
            } else if (btn === ratio) {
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
        const placeAtPointer = (e, editOnTap) => {
            e.preventDefault();
            e.stopImmediatePropagation();
            const area = placementBounds();
            if (!area) return finishPosition(false);
            if (frame.contains(e.target) || editOnTap) {
                const grip = placing.panning ? null : e.target.dataset.lensGrip;
                return dragFrame(e, grip, area, editOnTap && !grip);
            }
            const { bounds, photo } = area;
            const x = e.clientX - bounds.left - photo.x, y = e.clientY - bounds.top - photo.y;
            if (x < 0 || y < 0 || x > photo.width || y > photo.height) {
                app.showShiftPhotoCompareActionMessage('青緑の枠で示した写真の中を押してください。');
                return;
            }
            if (placing.panning) {
                placing.focus = { x: x / photo.width, y: y / photo.height };
                return redraw();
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
            const d = mark.dataset, start = { x: d.lensX, y: d.lensY, slot:d.marginSlot };
            const slot = lens.field && app.photoMarginSlot(d);
            let before;
            const move = p => {
                const dx = p.clientX - e.clientX, dy = p.clientY - e.clientY;
                if (!before && Math.hypot(dx, dy) < 3) return;
                before ||= app.getShiftPhotoCompareSnapshot();
                if (slot) {
                    d.marginSlot=JSON.stringify({...slot,u:clamp((lens.x+dx-lens.field.x)/lens.field.width,0,1),
                        v:clamp((lens.y+dy-lens.field.y)/lens.field.height,0,1)});
                    app.renderPhotoDrawingLayer(layer);
                } else setLensCenter(d, lens.x + dx, lens.y + dy, photo, lens);
            };
            app.trackShiftPhotoCompareDrawing(e, wrapOf(mark), {
                move,
                finish: p => {
                    move(p);
                    if (!before) {
                        beginPosition(mark);
                        if (placing?.mark === mark) placing.tap = {x:p.clientX, y:p.clientY, time:performance.now()};
                        return;
                    }
                    if (start.slot!==d.marginSlot || Math.hypot(d.lensX - start.x, d.lensY - start.y) > .00001) {
                        app.commitPhotoSelectionEdit({ states: [{ mark, wrap: wrapOf(mark) }] }, before);
                    }
                },
                cancel: () => { d.lensX = start.x; d.lensY = start.y; if(slot){d.marginSlot=start.slot;app.renderPhotoDrawingLayer(layer);} }
            });
        };
        window.addEventListener('pointerdown', e => {
            if (e.button !== 0 || !editable(app, context) || context.cancelDrawing || context.directColor
                || app._shiftPhotoCompareEyedropperTarget || app._shiftPhotoCompareMarkMode !== 'move') return;
            if (placing) {
                const tap = placing.tap;
                delete placing.tap;
                if (controls.contains(e.target)) return;
                if (e.target.closest('.shift-photo-compare-grid') && overlay.contains(e.target)) {
                    const editOnTap = tap && !placing.panning && performance.now() - tap.time < 410 &&
                        Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < (e.pointerType === 'touch' ? 20 : 9);
                    return placeAtPointer(e, editOnTap);
                }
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
            if (editing && !e.isComposing && (e.key === 'Escape' || (e.key === 'Enter' && e.target === inputs.lensCaption))) {
                e.preventDefault();
                e.stopImmediatePropagation();
                finishStyle(e.key === 'Enter');
                return;
            }
            if (placing) delete placing.tap;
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
            positionStyle();
            if (placing) redraw();
        }, { signal });
        return { sync, editLens: beginPosition, close: () => { finishPosition(false); finishStyle(false); stopLink(); close(); } };
    }

    P.initializePhotoDrawingEffects = function (overlay) {
        const context = this._shiftPhotoCompareContext;
        const listeners = new AbortController();
        this.installPhotoTouchCursor(overlay, context, listeners.signal);
        this.installPhotoFineEdit?.(overlay,context,listeners.signal);
        this.installPhotoLinkedPreview?.(overlay,context,listeners.signal);
        const panel = bindPhotoDrawingPanel(this, overlay, context, listeners.signal);
        const plus = this.initializePhotoDrawingPlus(overlay, context, listeners.signal,
            (...args) => drawNewLens(this, context, ...args), (...args) => paintPrecision(this, ...args));
        this.initializePhotoAnnotationEditor(overlay, context, listeners.signal);
        this.initializePhotoQuickControls(overlay, context, listeners.signal);
        this.installPhotoStackPress(overlay, context, listeners.signal);
        this.installPhotoEditStudio?.(overlay, context, listeners.signal);
        this.installPhotoWorkshop?.(overlay, context, listeners.signal);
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
                    if (![...addedNodes, ...removedNodes].some(n => n.matches?.(previewSelector + ', .photo-registration'))) continue;
                } else if (!target.matches(previewSelector) && !target.matches('.shift-photo-compare-image-wrap > img')) continue;
                const layer = target.closest(layerSelector) || layerOf(wrapOf(target));
                if (!layer) continue;
                if (!localLayer(layer) && (type === 'childList' || target.dataset.mode === 'mosaic')) {
                    grid.querySelectorAll('.shift-photo-compare-mark-layer:has([data-lens-zoom],[data-auto-route])').forEach(queue);
                }
                if (layer.querySelector('[data-edit-link],[data-lens-zoom],[data-spotlight],[data-highlighter],[data-arrow-target],[data-leader-for],[data-corner-round],[data-measure-kind],[data-pen-frame],[data-line-sections],[data-auto-edge],[data-wire-id],.photo-line-paint,.photo-measure-readings,.photo-drawing-effects,.photo-registration,[data-line-alpha],[data-fill-alpha],[data-curve],[data-shape-vertices],[data-arc-sweep],.photo-custom-ink,[data-mode="arrow"],[data-copy-group]') ||
                    layer.parentElement?.querySelector(':scope > .photo-aligned-base')) queue(layer);
            }
        });
        if (grid) {
            changes.observe(grid, { subtree: true, childList: true, attributes: true, attributeFilter: [
                'class', 'style', 'data-points', 'data-lens-zoom', 'data-lens-x', 'data-lens-y', 'data-lens-width', 'data-lens-height', 'data-spotlight',
                'data-lens-color', 'data-lens-stroke', 'data-lens-round', 'data-lens-shadow', 'data-lens-leader',
                'data-layer-hidden','data-edit-link','data-lens-sources','data-lens-follow','data-lens-caption', 'data-lens-caption-side', 'data-highlighter', 'data-arrow-target', 'data-mode', 'data-color', 'data-size', 'data-angle', 'data-stroke',
                'data-stretch', 'data-stretch-y', 'data-shape-vertices', 'data-corner-round', 'data-extra-contours', 'data-leader-for', 'data-leader-id', 'data-measure-kind', 'data-measure-text', 'data-wire-paint', 'data-auto-measure', 'data-outer-outline-color', 'data-inner-outline-color', 'data-fill-color', 'data-text-effect', 'data-font', 'data-text', 'data-arc-sweep', 'data-lens-ink', 'data-line-alpha', 'data-fill-alpha', 'data-curve', 'data-dashed',
                'data-inner-outline', 'data-outline', 'data-fill-pattern', 'data-fill-with-border', 'data-arrow-head-hidden', 'data-copy-group', 'data-auto-edge', 'data-line-sections', 'data-wire-id', 'data-chain-dims', 'data-chain-axes', 'data-pen-parent', 'data-auto-route', 'data-route-pins'
            ] });
            grid.addEventListener('load', e => {
                if (e.target.matches('.shift-photo-compare-image-wrap > img, .shift-photo-compare-mark.image > img')) queue(layerOf(wrapOf(e.target)));
            }, { capture: true, signal: listeners.signal });
            watch();
        }
        context.drawingEffects = {
            ...panel, ...plus,
            linkedChanges: states => linkedChanges(this, states),
            request:()=>grid?.querySelectorAll('.shift-photo-compare-mark-layer,.shift-photo-compare-global-layer').forEach(queue),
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
