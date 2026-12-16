// Point at the painted part of a photo annotation, independently of the selection.
(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const surface = '.shift-photo-compare-image-wrap, .shift-photo-compare-global-layer';
    const isEditable = context => context && !context._saving && !context._closing && !context._imageComparison;
    const inBox = (r, x, y, pad = 0) => r.width && r.height && x >= r.left - pad && x <= r.right + pad &&
        y >= r.top - pad && y <= r.bottom + pad;
    const target = (key, label) => ({ key, label });
    const outline = inner => inner ? target('innerOutlineColor', '内縁') : target('outerOutlineColor', '外縁');
    const line = () => target('color', '線');
    const blocked = { blocked: true };

    function matchesFilter(part, filter) {
        if (!filter) return true;
        if (part.photo) return filter === 'background';
        if (part.region != null || part.key === 'fillColor') return filter === 'fill';
        if (part.key === 'outerOutlineColor' || part.key === 'innerOutlineColor') return filter === part.key;
        if (part.key === 'textColor' || ['text', 'number'].includes(part.mark.dataset.mode)) return filter === 'text';
        return ['boxedText', 'callout', 'image', 'table'].includes(part.mark.dataset.mode)
            ? filter === 'border' : filter === 'line';
    }

    // A transformed rectangle and its screen bounds have the same centre. This also
    // handles the inverse scaling on text inside stretched boxes and callouts.
    function axes(el) {
        const matrix = new DOMMatrix();
        for (let node = el; node && !node.matches('.shift-photo-compare-overlay'); node = node.parentElement) {
            const transform = getComputedStyle(node).transform;
            if (transform !== 'none') matrix.preMultiplySelf(new DOMMatrix(transform));
        }
        matrix.e = matrix.f = 0;
        return matrix.scaleSelf(el.currentCSSZoom || 1);
    }

    function localPoint(el, x, y) {
        const r = el.getBoundingClientRect();
        const point = new DOMPoint(x - r.left - r.width / 2, y - r.top - r.height / 2).matrixTransform(axes(el).inverse());
        const style = getComputedStyle(el);
        return { x: point.x, y: point.y, w: parseFloat(style.width) / 2, h: parseFloat(style.height) / 2, style };
    }

    // Split at the browser's actual line breaks, including automatic wrapping.
    function eachTextFragment(el, draw, vertical = false) {
        const nodes = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        const range = document.createRange();
        let offset = 0;
        for (let node = nodes.nextNode(); node; node = nodes.nextNode()) {
            const text = node.data;
            for (const part of text.matchAll(/[^\r\n]+/g)) {
                let start = part.index;
                const end = start + part[0].length;
                while (start < end) {
                    range.setStart(node, start);
                    let last = vertical ? start + (text.codePointAt(start) > 65535 ? 2 : 1) : end;
                    range.setEnd(node, last);
                    if (!vertical && range.getClientRects().length > 1) {
                        let high = end;
                        last = start + 1;
                        while (last + 1 < high) {
                            const mid = (last + high) >> 1;
                            range.setEnd(node, mid);
                            if (range.getClientRects().length > 1) high = mid;
                            else last = mid;
                        }
                        range.setEnd(node, last);
                    }
                    draw(text.slice(start, last), range.getBoundingClientRect(), offset + start);
                    start = last;
                }
            }
            offset += text.length;
        }
    }

    // Range cannot see textarea contents. Measure the cell's text in a temporary
    // mirror with the same wrapping, padding, scrollbar space and scroll offset.
    function cellFragments(el, font, matrix, draw) {
        const r = el.getBoundingClientRect();
        const mirror = document.createElement('div');
        const origin = new DOMPoint(-parseFloat(font.width) / 2 - el.scrollLeft,
            -parseFloat(font.height) / 2 - el.scrollTop).matrixTransform(matrix);
        Object.assign(mirror.style, {
            position: 'fixed', visibility: 'hidden', pointerEvents: 'none', boxSizing: 'border-box',
            left: (origin.x + r.left + r.width / 2) + 'px', top: (origin.y + r.top + r.height / 2) + 'px',
            width: el.clientWidth + 'px', height: el.clientHeight + 'px',
            transform: matrix.toString(), transformOrigin: '0 0'
        });
        for (const property of ['font', 'textAlign', 'padding', 'whiteSpace', 'wordBreak', 'overflowWrap',
            'letterSpacing', 'writingMode', 'textOrientation']) mirror.style[property] = font[property];
        mirror.textContent = el.value;
        document.body.append(mirror);
        try { eachTextFragment(mirror, draw, font.writingMode.startsWith('vertical')); }
        finally { mirror.remove(); }
    }

    // Render a single pixel for hit testing, or a small patch for the loupe.
    // Separate channels distinguish the face and both strokes even in one colour.
    function renderTextMask(ctx, mark, x, y, cell, fragment, scale) {
        const d = mark.dataset;
        const boxed = d.mode === 'boxedText' || d.mode === 'callout';
        const el = cell ? cell.querySelector('.shift-photo-table-cell-editor')
            : boxed ? mark.querySelector('.shift-photo-text-color-mirror')
            : d.mode === 'text' ? mark.querySelector('.shift-photo-plain-text-display') : mark;
        if (!el || !(cell ? el.value : el.textContent)) return null;
        const data = cell ? cell.dataset : d;
        const inner = data.innerOutline === '1' ? Number(data.innerOutlineWidth) || 0 : 0;
        const outer = data.outline === '1' ? Number(data.outerOutlineWidth) || 0 : 0;
        const font = getComputedStyle(el);
        const matrix = axes(el);
        ctx.resetTransform();
        const center = ctx.canvas.width / 2;
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        ctx.font = [font.fontStyle, font.fontWeight, font.fontSize, font.fontFamily].join(' ');
        ctx.letterSpacing = font.letterSpacing === 'normal' ? '0px' : font.letterSpacing;
        ctx.textAlign = 'center';
        ctx.lineJoin = 'round';
        const metrics = ctx.measureText('M');
        const baseline = (metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2;
        ctx.textBaseline = Number.isFinite(baseline) ? 'alphabetic' : 'middle';
        let faceIndex = -1;
        const draw = (text, r, offset) => {
            if (fragment) {
                const gap = Math.hypot(Math.max(0, r.left - x, x - r.right), Math.max(0, r.top - y, y - r.bottom));
                if (gap < (fragment.gap ?? Infinity)) Object.assign(fragment, { gap, index: offset });
            }
            if (!inBox(r, x, y, inner + outer + 3 + center / scale)) return;
            ctx.setTransform(matrix.a * scale, matrix.b * scale, matrix.c * scale, matrix.d * scale,
                (r.left + r.width / 2 - x) * scale + center, (r.top + r.height / 2 - y) * scale + center);
            const y0 = baseline || 0;
            if (outer) {
                ctx.strokeStyle = '#0000ff';
                ctx.lineWidth = inner + outer;
                ctx.strokeText(text, 0, y0);
            }
            if (inner) {
                ctx.strokeStyle = '#00ff00';
                ctx.lineWidth = inner;
                ctx.strokeText(text, 0, y0);
            }
            ctx.fillStyle = '#ff0000';
            ctx.fillText(text, 0, y0);
            if (ctx.canvas.width === 1 && data.hasPartialTextColor === '1' && faceIndex < 0 && ctx.getImageData(0, 0, 1, 1).data[0] >= 128) {
                faceIndex = offset;
            }
        };
        if (cell) cellFragments(el, font, matrix, draw);
        else eachTextFragment(el, draw);
        return faceIndex;
    }

    function textHit(ctx, mark, x, y, cell = null, fragment = null) {
        const faceIndex = renderTextMask(ctx, mark, x, y, cell, fragment, window.devicePixelRatio || 1);
        if (faceIndex === null) return null;
        const boxed = mark.dataset.mode === 'boxedText' || mark.dataset.mode === 'callout';
        const [face, inside, outside, alpha] = ctx.getImageData(0, 0, 1, 1).data;
        if (alpha < 64) return null;
        if (face < Math.max(inside, outside)) return outline(inside > outside);
        const hit = target(boxed || cell ? 'textColor' : 'color', '文字の中');
        if (faceIndex >= 0) hit.faceIndex = faceIndex;
        return hit;
    }

    function svgHit(mark, x, y) {
        const shapes = mark.querySelectorAll('svg :is(path, polyline, line, polygon)');
        for (const shape of Array.from(shapes).reverse()) {
            if (shape.matches('.shift-photo-freehand-hit, .shift-photo-polyline-hit') || shape.closest('defs')) continue;
            const style = getComputedStyle(shape);
            if (style.display === 'none' || style.visibility !== 'visible' || style.opacity === '0') continue;
            const matrix = shape.getScreenCTM();
            if (!matrix) continue;
            const p = new DOMPoint(x, y).matrixTransform(matrix.inverse());
            if (shape.matches('.shift-photo-polyline-region')) {
                if (shape.dataset.regionEnabled === '1' && shape.isPointInFill(p)) {
                    return { key: 'color', label: '塗り', region: Number(shape.dataset.regionIndex) };
                }
            } else if (style.stroke !== 'none' && shape.isPointInStroke(p)) {
                return shape.matches('.outer, .inner') ? outline(shape.matches('.inner')) : line();
            }
        }
        return null;
    }

    function arrowHit(mark, x, y) {
        const parts = mark.querySelectorAll('.shift-photo-arrow-line, .shift-photo-arrow-head, .shift-photo-arrow-tip, ' +
            '.shift-photo-dimension-line, .shift-photo-dimension-value, .shift-photo-dimension-extension, .shift-photo-dimension-head');
        for (const part of Array.from(parts).reverse()) {
            if (!inBox(part.getBoundingClientRect(), x, y, 50)) continue;
            const p = localPoint(part, x, y);
            if (part.matches('.shift-photo-arrow-head, .shift-photo-dimension-head')) {
                const head = getComputedStyle(part, '::before');
                const dx = p.w + (part.matches('.start') ? p.x : -p.x);
                const angle = mark.dataset.mode === 'arrow' ? Math.PI / 4 : Math.PI / 6;
                const along = dx * Math.cos(angle) + Math.abs(p.y) * Math.sin(angle);
                const across = Math.abs(dx * Math.sin(angle) - Math.abs(p.y) * Math.cos(angle));
                if (along < 0 || along > parseFloat(head.width) || across > parseFloat(head.height) / 2) continue;
            } else if (Math.abs(p.x) > p.w || Math.abs(p.y) > p.h) continue;
            if (mark.dataset.mode === 'dimension') return target('color', '寸法');
            const layer = part.closest('.shift-photo-arrow-outline-layer');
            return layer ? outline(layer.matches('.inner')) : line();
        }
        return null;
    }

    function boxHit(ctx, mark, x, y) {
        const d = mark.dataset, mode = d.mode;
        const p = localPoint(mark, x, y);
        const dx = Math.abs(p.x) - p.w, dy = Math.abs(p.y) - p.h;
        const round = mode === 'circle' || (mode === 'image' && d.imageShape === 'circle');
        const radius = round ? p.w : Math.min(p.w, p.h, parseFloat(p.style.borderTopLeftRadius) || 0);
        const edge = Math.max(dx, dy) < -radius ? Math.max(dx, dy)
            : Math.hypot(Math.max(0, dx + radius), Math.max(0, dy + radius)) - radius;
        const bx = parseFloat(p.style.borderLeftWidth), by = parseFloat(p.style.borderTopWidth);
        if (mode === 'circle' || mode === 'rect') {
            const gap = Math.max(edge, round ? -edge - bx : -Math.max(dx + bx, dy + by));
            if (gap <= 0) {
                if (mode === 'rect' && d.dashed === '1') {
                    const dots = mark.querySelectorAll('.shift-photo-rect-dashes :is(.corner, b)');
                    const onDot = Array.from(dots).some(dot => {
                        if (!inBox(dot.getBoundingClientRect(), x, y)) return false;
                        const point = localPoint(dot, x, y);
                        return Math.abs(point.x) <= point.w && Math.abs(point.y) <= point.h;
                    });
                    if (!onDot) return null;
                }
                return line();
            }
            const inner = d.innerOutline === '1' ? Number(d.innerOutlineWidth) : 0;
            if (gap <= inner) return outline(true);
            if (d.outline === '1' && gap <= inner + Number(d.outerOutlineWidth)) return outline(false);
            return null;
        }
        if (edge > 0) return null;
        if (mode === 'table') {
            for (const cell of mark.querySelectorAll('.shift-photo-table-cell')) {
                if (!inBox(cell.getBoundingClientRect(), x, y)) continue;
                const pt = localPoint(cell, x, y);
                if (Math.abs(pt.x) > pt.w || Math.abs(pt.y) > pt.h) continue;
                const ink = textHit(ctx, mark, x, y, cell) || target('fillColor', 'セルの塗り');
                return { ...ink, cell: Number(cell.dataset.cellIndex) };
            }
            return target('color', '罫線');
        }
        const border = bx === by ? edge >= -bx : dx >= -bx || dy >= -by;
        if (mode === 'image') {
            if (!round) return blocked;
            if (border) return target('color', '枠線');
            const img = mark.querySelector('img');
            if (!img) return blocked;
            const pt = localPoint(img, x, y);
            return Math.hypot(pt.x, pt.y) > pt.w ? target('fillColor', '塗り') : blocked;
        }
        if (mode === 'callout' || mode === 'boxedText') {
            if (border) return target('color', '枠線');
            return d.wallpaperSrc ? blocked : target('fillColor', '塗り');
        }
        // Opaque media and mosaics must shield annotations behind them.
        return blocked;
    }

    function tailHit(mark, x, y) {
        if (mark.dataset.tailEnabled !== '1') return null;
        const tail = mark.querySelector('.shift-photo-callout-tail');
        // Respect the actual clip-path, including the rounded end and rotation.
        if (!tail || !document.elementsFromPoint(x, y).includes(tail)) return null;
        const p = localPoint(tail, x, y);
        const side = mark.dataset.tailSide;
        const vertical = side === 'top' || side === 'bottom';
        const inner = getComputedStyle(tail, '::after');
        if (inner.display === 'none') return target('fillColor', '塗り');
        const length = parseFloat(vertical ? inner.height : inner.width);
        const width = parseFloat(vertical ? inner.width : inner.height);
        const along = (vertical ? p.h : p.w) + (vertical ? p.y : p.x) * (side === 'left' || side === 'top' ? -1 : 1);
        const across = Math.abs(vertical ? p.x : p.y);
        return along < length && across <= width * (1 - along / length) / 2
            ? target('fillColor', '塗り') : target('color', '枠線');
    }

    function markHit(ctx, mark, x, y, fragment) {
        switch (mark.dataset.mode) {
            case 'text': case 'number': return textHit(ctx, mark, x, y);
            case 'boxedText': case 'callout':
                return tailHit(mark, x, y) || textHit(ctx, mark, x, y, null, fragment) || boxHit(ctx, mark, x, y);
            case 'xmark': case 'triangle': case 'polyline': case 'freehand':
                return svgHit(mark, x, y);
            case 'arrow': case 'dimension': return arrowHit(mark, x, y);
            default: return boxHit(ctx, mark, x, y);
        }
    }

    function backgroundHit(app, wrap, x, y) {
        const photo = app.getShiftPhotoComparePhotoByWrap(wrap);
        if (!photo?.isBlankBase) return null;
        const rect = app.getShiftPhotoCompareDisplayImageRect(wrap);
        if (!rect || !inBox(rect, x, y)) return null;
        const u = (x - rect.left) / rect.width, v = (y - rect.top) / rect.height;
        const gradient = app.normalizeShiftPhotoCompareBlankGradient(photo.blankBaseGradient);
        if (!gradient.enabled) return { photo, wrap, label: '背景' };
        const cx = gradient.centerX / 100, cy = gradient.centerY / 100;
        const t = gradient.type === 'radial'
            ? Math.hypot((u - cx) * 1.6, v - cy) / Math.hypot(Math.max(cx, 1 - cx) * 1.6, Math.max(cy, 1 - cy))
            : { horizontal: u, vertical: v, diagonal: (u + v) / 2, diagonalReverse: (1 - u + v) / 2 }[gradient.direction];
        return { photo, wrap, end: t > 0.5, label: t > 0.5 ? '背景の終了色' : '背景の開始色' };
    }

    function textRange(mark) {
        const range = document.createRange();
        range.selectNodeContents(mark.querySelector('.shift-photo-plain-text-display') || mark);
        return range;
    }

    function textOutlinePadding(d) {
        const widths = (d.outline === '1' ? Number(d.outerOutlineWidth) || 0 : 0)
            + (d.innerOutline === '1' ? Number(d.innerOutlineWidth) || 0 : 0);
        return widths / 2 * Math.max(1, Number(d.stretch) || 1, Number(d.stretchY) || 1);
    }

    // With a transparent pixel, look for an editable annotation close enough to
    // suggest Tab. A pen or polyline spans the whole photo, so use its wide SVG
    // hit path, never the outer element's bounds.
    function nearMark(mark, x, y) {
        const mode = mark.dataset.mode;
        if (mode === 'freehand' || mode === 'polyline') {
            const path = mark.querySelector('.shift-photo-freehand-hit, .shift-photo-polyline-hit');
            const transform = path?.getScreenCTM();
            if (!transform) return false;
            const point = new DOMPoint(x, y).matrixTransform(transform.inverse());
            return path.isPointInStroke(point) || (mode === 'polyline' && mark.dataset.polylineClosed === '1' && path.isPointInFill(point));
        }
        if (mode === 'text' || mode === 'number') {
            const range = textRange(mark);
            const pad = 10 + textOutlinePadding(mark.dataset);
            return !!range.toString().trim() && Array.from(range.getClientRects()).some(r => inBox(r, x, y, pad));
        }
        if (!['circle', 'rect', 'xmark', 'triangle', 'arrow', 'dimension', 'callout', 'boxedText'].includes(mode)) return false;
        const p = localPoint(mark, x, y);
        const edge = (mark.dataset.outline === '1' ? Number(mark.dataset.outerOutlineWidth) || 0 : 0)
            + (mark.dataset.innerOutline === '1' ? Number(mark.dataset.innerOutlineWidth) || 0 : 0);
        const pad = edge + 10 / Math.max(0.05, Math.min(Number(mark.dataset.stretch) || 1, Number(mark.dataset.stretchY) || 1));
        if (mode === 'circle') return Math.hypot(p.x, p.y) <= p.w + pad;
        return Math.abs(p.x) <= p.w + pad && Math.abs(p.y) <= p.h + pad;
    }

    // Offer only parts the mark actually paints. Keep the direct hit itself
    // (including its region, table cell or rich text range) as the first choice.
    function partsFor(mark, hit, fragment, x, y) {
        const d = mark.dataset, mode = d.mode;
        const parts = [];
        const outlines = () => {
            if (d.innerOutline === '1') parts.push(outline(true));
            if (d.outline === '1') parts.push(outline(false));
        };
        if (['text', 'number', 'boxedText', 'callout'].includes(mode)) {
            const boxed = mode === 'boxedText' || mode === 'callout';
            if (!boxed || d.text?.trim()) {
                const face = target(boxed ? 'textColor' : 'color', '文字の中');
                if (fragment?.index != null) face.faceIndex = fragment.index;
                parts.push(face);
                outlines();
            }
            if (boxed) {
                if (!d.wallpaperSrc) parts.push(target('fillColor', '塗り'));
                if (parseFloat(getComputedStyle(mark).borderLeftWidth) > 0) parts.push(target('color', '枠線'));
            }
        } else if (mode === 'image' && d.imageShape === 'circle') {
            parts.push(target('fillColor', '塗り'));
            if (parseFloat(getComputedStyle(mark).borderLeftWidth) > 0) parts.push(target('color', '枠線'));
        } else if (mode === 'table' && hit?.cell != null) {
            const cell = mark.querySelector('[data-cell-index="' + hit.cell + '"]');
            if (cell?.querySelector('.shift-photo-table-cell-editor')?.value.trim()) {
                parts.push({ ...target('textColor', '文字の中'), cell: hit.cell });
            }
            parts.push({ ...target('fillColor', 'セルの塗り'), cell: hit.cell });
            if (Number(d.tableBorderWidth)) parts.push(target('color', '罫線'));
        } else if (mode === 'dimension') {
            parts.push(target('color', '寸法'));
        } else if (['circle', 'rect', 'xmark', 'triangle', 'arrow', 'freehand', 'polyline'].includes(mode)) {
            parts.push(line());
            outlines();
            // A polygon stroke can cover its own fill. Offer that region too.
            if (mode === 'polyline') {
                for (const region of mark.querySelectorAll('.shift-photo-polyline-region[data-region-enabled="1"]')) {
                    if (x != null) {
                        const transform = region.getScreenCTM();
                        if (!transform || !region.isPointInFill(new DOMPoint(x, y).matrixTransform(transform.inverse()))) continue;
                    }
                    parts.push({ ...target('color', '塗り'), region: Number(region.dataset.regionIndex) });
                }
            }
        }
        if (!hit) return parts;
        const current = parts.findIndex(part => part.key === hit.key && part.region === hit.region && part.cell === hit.cell);
        if (current < 0) return [hit, ...parts];
        return [hit, ...parts.slice(current + 1), ...parts.slice(0, current)];
    }

    // Only probe nearby ink when the pointer missed. A hollow centre, a
    // bounding box or the wide, invisible pen hit path is not a painted line.
    function nearbyStroke(mark, x, y, radius) {
        const d = mark.dataset;
        if (d.mode === 'text' || d.mode === 'number') {
            if (d.outline !== '1' && d.innerOutline !== '1') return null;
            // A single small mask samples even rotated hairline glyph outlines.
            const canvas = document.createElement('canvas');
            const scale = 2, r = radius * scale, size = 2 * r + 1;
            canvas.width = canvas.height = size;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            if (renderTextMask(ctx, mark, x, y, null, null, scale) === null) return null;
            const pixels = ctx.getImageData(0, 0, size, size).data;
            let nearest = null, best = r * r;
            for (let i = 0; i < pixels.length; i += 4) {
                if (pixels[i + 3] < 96 || pixels[i] >= Math.max(pixels[i + 1], pixels[i + 2])) continue;
                const dx = i / 4 % size - r, dy = Math.floor(i / 4 / size) - r;
                const distance = dx * dx + dy * dy;
                if (distance > best) continue;
                best = distance;
                nearest = { ...outline(pixels[i + 1] > pixels[i + 2]), snap: { x: x + dx / scale, y: y + dy / scale } };
            }
            return nearest;
        }
        const svg = ['xmark', 'triangle', 'freehand', 'polyline'].includes(d.mode);
        const arrow = d.mode === 'arrow' || d.mode === 'dimension';
        if (!svg && !arrow && !['rect', 'circle', 'boxedText', 'callout'].includes(d.mode)) return null;
        const sample = svg ? svgHit : arrow ? arrowHit : (el, u, v) => boxHit(null, el, u, v);
        // Probe in screen pixels. This honours dashes, rotation, zoom and
        // non-uniform stretches without expanding an entire object's bounds.
        for (let step = 1; step <= radius; step++) {
            for (let n = 0; n < 12; n++) {
                const angle = n * Math.PI / 6;
                const u = x + step * Math.cos(angle), v = y + step * Math.sin(angle);
                const part = sample(mark, u, v);
                if (part && part.key !== 'fillColor' && part.region == null && !part.blocked) {
                    return { ...part, snap: { x: u, y: v } };
                }
            }
        }
        return null;
    }

    function findTarget(app, overlay, ctx, x, y, layers = null, radius = 0) {
        // Pointer coordinates are CSS pixels. Sample the centre of the physical pixel.
        const scale = window.devicePixelRatio || 1;
        x = (Math.floor(x * scale) + 0.5) / scale;
        y = (Math.floor(y * scale) + 0.5) / scale;
        const top = document.elementFromPoint(x, y);
        if (!top?.closest(surface) || !overlay.contains(top)) return null;
        const photo = app.findShiftPhotoCompareImageWrapAtPoint(x, y);
        const global = overlay.querySelector('.shift-photo-compare-global-layer');
        let first = null, nearby = false;
        const front = [];
        const misses = [];
        for (const wrap of [global, photo]) {
            if (!wrap || !inBox(wrap.getBoundingClientRect(), x, y)) continue;
            const marks = Array.from(wrap.querySelectorAll('.shift-photo-compare-mark')).reverse();
            for (const mark of marks) {
                const d = mark.dataset;
                if (d.animationGhost === '1' || d.drawingPreview || mark.hidden) continue;
                const padding = (Number(d.outerOutlineWidth) + Number(d.innerOutlineWidth) || 0) *
                    Math.max(1, Number(d.stretch) || 1, Number(d.stretchY) || 1);
                if (!inBox(mark.getBoundingClientRect(), x, y, padding + 10) &&
                    !(d.mode === 'callout' && d.tailEnabled === '1')) continue;
                const style = getComputedStyle(mark);
                if (style.display === 'none' || style.visibility !== 'visible' || style.opacity === '0') continue;
                const fragment = layers && d.hasPartialTextColor === '1' ? {} : null;
                const hit = markHit(ctx, mark, x, y, fragment);
                if (hit?.blocked) return first;
                const locked = app.isShiftPhotoCompareMarkLocked(mark);
                if (hit && !first) {
                    first = locked ? { locked: true, label: 'ロック中' } : { ...hit, mark, wrap };
                    if (!layers) return first;
                }
                if (!hit && !nearMark(mark, x, y)) continue;
                if (!locked) {
                    nearby = true;
                    if (radius && !first && !hit) misses.push({ mark, wrap });
                    if (layers) layers.push({ mark, wrap, hit, front: front.slice(), parts: partsFor(mark, hit, fragment, x, y) });
                }
                // Never make photos, inserted media or a privacy mask translucent.
                if (layers && d.mode !== 'image') front.push(mark);
            }
        }
        if (first) return first;
        let snapped;
        for (const { mark, wrap } of misses) {
            const ink = nearbyStroke(mark, x, y, radius);
            if (!ink) continue;
            // Never guess between stacked strokes, including identical colours.
            if (snapped) return { empty: true, label: '候補あり' };
            snapped = { ...ink, mark, wrap };
        }
        return snapped || (photo && backgroundHit(app, photo, x, y)) || (nearby ? { empty: true, label: '無色' } : null);
    }

    function choicesAt(app, overlay, ctx, x, y, filter, radius = 0) {
        const layers = [];
        const direct = findTarget(app, overlay, ctx, x, y, layers, filter ? 0 : radius);
        const items = [];
        if (filter) {
            // Aim anywhere on the same object to pick a thin edge. Never
            // substitute a different kind of ink when that edge is disabled.
            if (direct?.photo && matchesFilter(direct, filter)) items.push(direct);
            for (const exact of [true, false]) {
                for (const { mark, wrap, hit, front, parts } of layers) {
                    if (!!hit !== exact) continue;
                    for (const part of parts) {
                        const item = { ...part, mark, wrap, front };
                        if (matchesFilter(item, filter)) items.push(item);
                    }
                }
            }
            return { x, y, items, index: items.length ? 0 : -1 };
        }
        // Visit the ink directly under the cursor front to back first, then
        // other parts of those objects and nearby marks (including hollow ones).
        if (direct?.photo) items.push(direct);
        for (const { mark, wrap, hit, front } of layers) {
            if (hit) items.push({ ...hit, mark, wrap, front });
        }
        for (const { mark, wrap, hit, front, parts } of layers) {
            if (!hit) continue;
            for (const part of parts) {
                if (part !== hit) items.push({ ...part, mark, wrap, front });
            }
        }
        for (const { mark, wrap, hit, front, parts } of layers) {
            if (!hit) for (const part of parts) items.push({ ...part, mark, wrap, front });
        }
        if (direct?.snap) {
            const index = items.findIndex(item => samePart(item, direct));
            if (index >= 0) items.splice(index, 1);
            items.unshift(direct);
            const paper = backgroundHit(app, direct.wrap, x, y);
            if (paper) items.push(paper);
        }
        return { x, y, items, index: direct?.mark || direct?.photo ? 0 : -1 };
    }

    // Use the same resolved colour for the preview swatch and the edit.
    function readInk(app, hit, cache) {
        const { mark, key, photo } = hit;
        if (photo) {
            const gradient = app.normalizeShiftPhotoCompareBlankGradient(photo.blankBaseGradient);
            const base = photo.blankBaseColor || '#ffffff';
            return { current: hit.end ? gradient.color : base, base, gradient };
        }
        const d = mark.dataset;
        let values, item, run;
        if (hit.cell != null) {
            values = cache?.get(mark) || app.normalizeShiftPhotoCompareTableCells(d.tableCells, d.tableRows, d.tableCols);
            item = values[hit.cell];
        } else if (hit.region != null) {
            const points = app.parseShiftPhotoCompareFreehandPoints(d.points);
            values = cache?.get(mark) || app.reconcileShiftPhotoComparePolylineRegionFills(points, d.polylineRegionFills, {
                enabled: d.polylineFill === '1', color: d.polylineFillColor, pattern: d.polylineFillPattern,
                patternScale: d.polylineFillPatternScale, opacity: d.polylineFillOpacity
            });
            item = values[hit.region];
        } else if (hit.faceIndex != null) {
            values = cache?.get(mark) || app.normalizeShiftPhotoCompareTextColorRuns(d.textColorRuns, d.text.length);
            run = values.find(r => r.start <= hit.faceIndex && r.end > hit.faceIndex);
            item = run || d;
        } else item = d;
        if (values) cache?.set(mark, values);
        return { current: run ? run.color : item?.[key], values, item, run };
    }

    // Read only the active page of each visible annotation. One setting is
    // one change, even when the same base text colour spans several gaps.
    function allParts(app, mark, cache) {
        const d = mark.dataset;
        if (d.mode === 'table') {
            const parts = [];
            for (const cell of mark.querySelectorAll('.shift-photo-table-cell[data-cell-index]')) {
                const index = Number(cell.dataset.cellIndex);
                if (cell.querySelector('.shift-photo-table-cell-editor')?.value.trim()) {
                    parts.push({ ...target('textColor', '文字の中'), cell: index });
                }
                parts.push({ ...target('fillColor', 'セルの塗り'), cell: index });
            }
            if (Number(d.tableBorderWidth)) parts.push(target('color', '罫線'));
            return parts;
        }
        const parts = partsFor(mark);
        const face = parts.findIndex(part => part.key === 'textColor');
        if (face >= 0 && d.hasPartialTextColor === '1') {
            const runs = app.normalizeShiftPhotoCompareTextColorRuns(d.textColorRuns, d.text.length);
            cache.set(mark, runs);
            const faces = [];
            let offset = 0, baseIndex = -1;
            for (const run of runs) {
                if (d.text.slice(offset, run.start).trim()) baseIndex = offset;
                if (d.text.slice(run.start, run.end).trim()) faces.push({ ...parts[face], faceIndex: run.start });
                offset = run.end;
            }
            if (d.text.slice(offset).trim()) baseIndex = offset;
            if (baseIndex >= 0) faces.push({ ...parts[face], faceIndex: baseIndex });
            parts.splice(face, 1, ...faces);
        }
        return parts;
    }

    // Perceptual distance in OKLab. At zero use the original hex value,
    // so exact matches stay exact regardless of rounding or destination ink.
    function oklab(hex) {
        const [r, g, b] = hex.slice(1).match(/../g).map(pair => {
            const n = parseInt(pair, 16) / 255;
            return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
        });
        const l = Math.cbrt(0.4122214708*r + 0.5363325363*g + 0.0514459929*b);
        const m = Math.cbrt(0.2119034982*r + 0.6806995451*g + 0.1073969566*b);
        const s = Math.cbrt(0.0883024619*r + 0.2817188376*g + 0.6299787005*b);
        return [0.2104542553*l + 0.793617785*m - 0.0040720468*s,
            1.9779984951*l - 2.428592205*m + 0.4505937099*s,
            0.0259040371*l + 0.7827717662*m - 0.808675766*s];
    }

    // Keep a stable entry per setting while the preview is open. Changing
    // scope, filter, tolerance or trial ink must not lose manual exclusions.
    function batchParts(app, overlay, hit, source) {
        const parts = [];
        const cache = new Map();
        const distances = new Map([[source, 0]]);
        const origin = oklab(source);
        const add = part => {
            const ink = readInk(app, part, cache);
            const original = ink.current?.toLowerCase();
            if (!/^#[0-9a-f]{6}$/.test(original)) return;
            if (!distances.has(original)) {
                const delta = oklab(original).map((n, i) => n - origin[i]);
                distances.set(original, Math.hypot(...delta) * 100);
            }
            parts.push({ ...part, original, distance: distances.get(original), runStart: ink.run?.start });
        };
        for (const wrap of overlay.querySelectorAll(surface)) {
            if (!wrap.getClientRects().length) continue;
            // Paper colours and annotation colours are separate scopes. A
            // white stroke should never turn the underlying sheet blue.
            if (hit.photo) {
                if (!wrap.matches('.shift-photo-compare-image-wrap')) continue;
                const photo = app.getShiftPhotoComparePhotoByWrap(wrap);
                if (!photo?.isBlankBase) continue;
                add({ photo, wrap, label: '背景' });
                if (app.normalizeShiftPhotoCompareBlankGradient(photo.blankBaseGradient).enabled) {
                    add({ photo, wrap, end: true, label: '背景の終了色' });
                }
                continue;
            }
            for (const mark of wrap.querySelectorAll('.shift-photo-compare-mark')) {
                if (!visibleMark(mark)) continue;
                for (const part of allParts(app, mark, cache)) add({ ...part, mark, wrap });
            }
        }
        return parts;
    }

    function batchEntry(app, fixed, hit) {
        if (!hit || (!hit.photo && !hit.mark)) return null;
        const runStart = hit.faceIndex != null ? readInk(app, hit).run?.start : undefined;
        return fixed.byOwner.get(hit.photo || hit.mark)?.find(part =>
            part.key === hit.key && part.cell === hit.cell && part.region === hit.region &&
            !!part.end === !!hit.end && part.runStart === runStart);
    }

    function canSelect(app, mark) {
        return visibleMark(mark) && !app.isShiftPhotoCompareMarkLocked(mark);
    }

    function visibleMark(mark) {
        if (!mark?.isConnected || mark.hidden || mark.dataset.drawingPreview || mark.dataset.animationGhost === '1' ||
            !mark.getClientRects().length) return false;
        const style = getComputedStyle(mark);
        return style.visibility === 'visible' && style.opacity !== '0';
    }

    // A linked frame uses the displayed photograph (without the letterbox)
    // as its coordinate system. Plain frames can still cross several photos.
    const imageWrap = '.shift-photo-compare-image-wrap';
    const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
    function areaBox(app, grid, wrap) {
        return (wrap && app.getShiftPhotoCompareDisplayImageRect(wrap)) || grid.getBoundingClientRect();
    }

    function screenFrame(frame, box) {
        return { left: box.left + frame.left * box.width, top: box.top + frame.top * box.height,
            right: box.left + frame.right * box.width, bottom: box.top + frame.bottom * box.height };
    }

    function relativeFrame(rect, box) {
        const x = n => clamp((n - box.left) / box.width, 0, 1);
        const y = n => clamp((n - box.top) / box.height, 0, 1);
        return { left: x(rect.left), top: y(rect.top), right: x(rect.right), bottom: y(rect.bottom) };
    }

    // Freeze the contents on release. Resizing the window only moves guides.
    function measureFrame(app, overlay, grid, frame) {
        const members = new Set();
        const surfaces = overlay.querySelectorAll(surface);
        for (const photo of frame.photos) {
            const rect = screenFrame(frame, areaBox(app, grid, photo));
            if (rect.right <= rect.left || rect.bottom <= rect.top) continue;
            for (const wrap of surfaces) {
                if (photo && photo !== wrap && wrap.matches(imageWrap)) continue;
                const r = app.getShiftPhotoCompareMarkLayerRect(wrap);
                if (!r?.width || !r.height || r.right < rect.left || r.left > rect.right ||
                    r.bottom < rect.top || r.top > rect.bottom) continue;
                const range = {
                    left: (rect.left - r.left) * 100 / r.width, top: (rect.top - r.top) * 100 / r.height,
                    right: (rect.right - r.left) * 100 / r.width, bottom: (rect.bottom - r.top) * 100 / r.height
                };
                for (const mark of wrap.querySelectorAll('.shift-photo-compare-mark')) {
                    if (mark.dataset.animationGhost !== '1' && !mark.dataset.drawingPreview && !mark.hidden &&
                        app.isShiftPhotoCompareMarkInRange(mark, range)) members.add(mark);
                }
            }
        }
        return { ...frame, members };
    }

    function createFrame(app, overlay, grid, rect, operation, home, linked) {
        const photos = linked && home ? [home, ...Array.from(overlay.querySelectorAll(imageWrap))
            .filter(item => item !== home && app.getShiftPhotoCompareDisplayImageRect(item))] : [null];
        const box = areaBox(app, grid, photos[0]);
        if (!box.width || !box.height) return null;
        const f = relativeFrame(rect, box);
        if ((f.right - f.left) * box.width < 3 || (f.bottom - f.top) * box.height < 3) return null;
        return measureFrame(app, overlay, grid, { ...f, operation, home, photos });
    }

    // Replay additions and subtractions in order when an earlier frame moves.
    // Keep individual taps separate so editing a frame respects explicit choices.
    function selectedArea(app, frames, overrides = new Map()) {
        const inside = new Set(), removed = new Set();
        const set = (mark, on) => {
            if (on) { inside.add(mark); removed.delete(mark); }
            else if (inside.delete(mark)) removed.add(mark);
        };
        for (const frame of frames) {
            for (const mark of frame.members) set(mark, frame.operation !== 'remove');
        }
        for (const [mark, included] of overrides) {
            set(mark, included);
            if (!included) removed.add(mark);
        }
        const marks = new Set([...inside].filter(mark => canSelect(app, mark)));
        return { frames, overrides, inside, removed, marks };
    }

    function captureArea(app, overlay, grid, rect, previous, operation, home, linked) {
        const frame = createFrame(app, overlay, grid, rect, operation, home, linked);
        if (!frame) return previous;
        const base = operation === 'new' ? null : previous;
        if (!base) return operation === 'remove' ? previous : selectedArea(app, [frame]);
        const overrides = new Map(base.overrides);
        for (const mark of frame.members) overrides.delete(mark);
        const next = selectedArea(app, [...base.frames, frame], overrides);
        if (next.inside.size === base.inside.size && [...next.inside].every(mark => base.inside.has(mark))) return previous;
        return next;
    }

    function adjustFrame(frame, box, handle, dx, dy) {
        const w = Math.min(0.5, 5 / box.width), h = Math.min(0.5, 5 / box.height);
        const x = dx / box.width, y = dy / box.height;
        const { left, top, right, bottom } = frame;
        if (handle === 'move') {
            const u = clamp(x, -left, 1 - right), v = clamp(y, -top, 1 - bottom);
            return { ...frame, left: left + u, top: top + v, right: right + u, bottom: bottom + v };
        }
        return { ...frame,
            left: handle.includes('w') ? clamp(left + x, 0, right - w) : left,
            top: handle.includes('n') ? clamp(top + y, 0, bottom - h) : top,
            right: handle.includes('e') ? clamp(right + x, left + w, 1) : right,
            bottom: handle.includes('s') ? clamp(bottom + y, top + h, 1) : bottom };
    }

    const handleNames = { nw: '左上', n: '上', ne: '右上', e: '右', se: '右下', s: '下', sw: '左下', w: '左' };
    function frameGuides(app, fragment, grid, area, editing) {
        area.frames.forEach((f, index) => f.photos.forEach((photo, side) => {
            const frame = document.createElement('div');
            frame.className = 'photo-direct-area';
            frame.dataset.area = f.operation;
            frame.dataset.frame = index;
            frame.dataset.side = side;
            frame.classList.toggle('is-linked', !!photo);
            placeRect(frame, screenFrame(f, areaBox(app, grid, photo)));
            if (editing) {
                frame.classList.add('is-editable');
                const label = '範囲' + (index + 1) + (side ? '（連動）' : '');
                for (const [key, name] of Object.entries({ move: '移動', ...handleNames })) {
                    const button = document.createElement('button');
                    button.type = 'button';
                    button.dataset.handle = key;
                    button.setAttribute('aria-label', label + ' ' + name + (key === 'move' ? '' : 'のサイズ変更'));
                    button.title = button.getAttribute('aria-label') + '（ドラッグ・矢印キー）';
                    if (key === 'move') button.textContent = index + 1;
                    frame.append(button);
                }
            }
            fragment.append(frame);
        }));
    }

    function partRect(app, hit, padding) {
        const { mark, wrap } = hit;
        const bounds = wrap.getBoundingClientRect();
        let rect;
        if (hit.photo) {
            rect = app.getShiftPhotoCompareDisplayImageRect(wrap);
            padding = -3;
        } else {
            const cell = hit.cell != null && mark.querySelector('.shift-photo-table-cell[data-cell-index="' + hit.cell + '"]');
            const region = hit.region != null && mark.querySelector('.shift-photo-polyline-region[data-region-index="' + hit.region + '"]');
            const glyphs = mark.dataset.mode === 'text' && textRange(mark);
            const part = cell || region || glyphs;
            rect = part ? part.getBoundingClientRect() : app.getShiftPhotoCompareMarkVisualRect(mark);
            if (glyphs) padding += textOutlinePadding(mark.dataset);
        }
        if (!rect) return null;
        const left = Math.max(rect.left - padding, bounds.left), top = Math.max(rect.top - padding, bounds.top);
        const right = Math.min(rect.right + padding, bounds.right), bottom = Math.min(rect.bottom + padding, bounds.bottom);
        return right > left && bottom > top ? { left, top, right, bottom } : null;
    }

    function placeRect(node, r) {
        Object.assign(node.style, { left: r.left + 'px', top: r.top + 'px',
            width: Math.max(0, r.right - r.left) + 'px', height: Math.max(0, r.bottom - r.top) + 'px' });
    }

    // A cell or polygon region has its own box. Colours of separate rich-text
    // runs share a box, but excluding one run never means excluding the face.
    const partGroup = hit => hit.cell != null ? 'cell' + hit.cell : hit.region != null ? 'region' + hit.region : 'base';
    function partCaption(parts, included, excluded) {
        if (parts.length < 2 || included.length === parts.length || excluded.length === parts.length) return '';
        const chosen = excluded.length ? excluded : included;
        const names = new Set(chosen.map(hit => hit.label === '文字の中' ? '文字色' : hit.label));
        const action = excluded.length ? '除外' : '変更';
        if (names.has('文字色') && parts.some(p => p.label === '文字の中' && !chosen.includes(p))) {
            return names.size === 1 ? '文字の一部を' + action : chosen.length + 'か所を' + action;
        }
        return names.size > 2 ? chosen.length + 'か所を' + action : [...names].join('・') + 'のみ' + action;
    }

    // Outside the mark layers: neither exports, hit tests nor undo snapshots
    // can include the marquee, dashed outlines or exclusion badges.
    function drawGuides(app, layer, grid, area, fixed, targets, editing) {
        const fragment = document.createDocumentFragment();
        if (area) frameGuides(app, fragment, grid, area, editing);
        if (fixed || targets) {
            const groups = new Map();
            const parts = new Map();
            for (const hit of fixed?.parts || []) {
                if (!hit.mark) continue;
                if (!parts.has(hit.mark)) parts.set(hit.mark, new Map());
                const byPart = parts.get(hit.mark), key = partGroup(hit);
                if (!byPart.has(key)) byPart.set(key, []);
                byPart.get(key).push(hit);
            }
            const add = (hit, excluded) => {
                const rect = partRect(app, hit, 4);
                if (!rect) return;
                // Several edges, even coincident objects, can share one box.
                // An x and a dashed border together mean a partial exclusion.
                const key = [rect.left, rect.top, rect.right, rect.bottom].map(Math.round).join(',');
                if (!groups.has(key)) {
                    const marker = document.createElement('div');
                    marker.className = 'photo-direct-marker';
                    placeRect(marker, rect);
                    fragment.append(marker);
                    groups.set(key, { marker, rect, owners: new Map() });
                }
                const { marker, owners } = groups.get(key);
                marker.classList.add(excluded ? 'is-excluded' : 'is-included');
                const group = parts.get(hit.mark)?.get(partGroup(hit));
                if (!group) return;
                if (!owners.has(group)) owners.set(group, { included: [], excluded: [] });
                owners.get(group)[excluded ? 'excluded' : 'included'].push(hit);
            };
            for (const hit of targets || fixed.hits) add(hit, false);
            if (fixed?.excludedCount) {
                for (const hit of fixed.matches) if (fixed.excluded.has(hit)) add(hit, true);
            }
            for (const { marker, rect, owners } of groups.values()) {
                for (const [group, { included, excluded }] of owners) {
                    const label = partCaption(group, included, excluded);
                    if (!label) continue;
                    const badge = document.createElement('span');
                    badge.className = 'photo-direct-part' + (excluded.length ? ' is-excluded' : '');
                    const index = group[0].mark.dataset.markListIndex;
                    badge.textContent = (owners.size > 1 && index ? index + '. ' : '') + label;
                    marker.classList.toggle('is-below', rect.top < 32 + 22 * marker.childElementCount);
                    marker.classList.toggle('align-end', rect.left > innerWidth - 150);
                    marker.append(badge);
                }
            }
        }
        layer.replaceChildren(fragment);
    }

    function paint(app, hits, color, source) {
        if (!hits.length || !isEditable(app._shiftPhotoCompareContext)) return false;
        const cache = new Map(), changes = new Map(), backgrounds = new Map();
        // Validate every part before making any changes. Never silently expand
        // a previously previewed batch, or write to a stale/locked annotation.
        for (const hit of hits) {
            const { mark, photo, key, wrap } = hit;
            if (!wrap?.isConnected || (!photo && (!mark?.isConnected || app.isShiftPhotoCompareMarkLocked(mark)))) return false;
            const { current, base, gradient, item, values, run } = readInk(app, hit, cache);
            const expected = hit.original || source;
            if (!current || current.toLowerCase() === color || (expected && current.toLowerCase() !== expected)) return false;
            if (photo) {
                if (app.getShiftPhotoComparePhotoByWrap(wrap) !== photo || !photo.isBlankBase) return false;
                if (!backgrounds.has(photo)) backgrounds.set(photo, { targetPhoto: photo, color: base, gradient });
                const bg = backgrounds.get(photo);
                if (hit.end) bg.gradient.color = color;
                else bg.color = color;
                continue;
            }
            if (!item) return false;
            if (!changes.has(mark)) changes.set(mark, { settings: {} });
            const change = changes.get(mark);
            if (hit.cell != null) {
                item[key] = color;
                change.cells = values;
            } else if (hit.region != null) {
                item.color = color;
                change.regions = values;
            } else if (run) {
                run.color = color;
                change.runs = values;
            } else change.settings[key] = color;
        }
        const before = app.getShiftPhotoCompareSnapshot();
        if (backgrounds.size) {
            app.pushShiftPhotoCompareUndo(before);
            for (const bg of backgrounds.values()) app.setShiftPhotoCompareBlankBackground({ ...bg, recordUndo: false });
            app.autoSaveShiftNotebook(true);
            return true;
        }
        for (const [mark, { settings, cells, regions, runs }] of changes) {
            if (runs) mark.dataset.textColorRuns = JSON.stringify(runs);
            if (Object.keys(settings).length) app.applyShiftPhotoCompareSettingsToMark(mark, settings);
            if (cells) {
                mark.dataset.tableCells = JSON.stringify(cells);
                app.refreshShiftPhotoCompareTableLayout(mark);
            }
            if (regions) {
                mark.dataset.polylineRegionFills = JSON.stringify(regions);
                app.refreshShiftPhotoComparePolylineRegions(mark);
            }
            if (runs && !settings.textColor) {
                app.updateShiftPhotoCompareRichTextColorMirror(mark);
                app.persistCurrentShiftPhotoCompareMarkPage(mark);
            }
        }
        app.commitPhotoSelectionEdit({ states: hits }, before);
        return true;
    }

    // Copy only the appearance shared by the two marks. In particular, never
    // carry over their point paths, text, size, pages or group/lock state.
    const lineModes = ['circle', 'rect', 'xmark', 'triangle', 'arrow', 'freehand', 'polyline'];
    function readFormat(app, hit) {
        const mark = hit?.mark;
        if (!mark?.isConnected || app.isShiftPhotoCompareMarkLocked(mark)) return null;
        const d = mark.dataset;
        const box = ['boxedText', 'callout'].includes(d.mode);
        const text = box || ['number', 'text'].includes(d.mode);
        const line = lineModes.includes(d.mode);
        if (!text && !line && d.mode !== 'dimension' && !(d.mode === 'image' && d.imageShape === 'circle')) return null;
        const ink = box && hit.faceIndex != null ? readInk(app, hit) : null;
        const main = ink?.run?.color || (box ? d.textColor : d.color);
        const format = { main, box, text, mark };
        if (!text) format.stroke = Number(d.stroke);
        if (text || line) {
            format.edges = { outline: d.outline === '1', innerOutline: d.innerOutline === '1' };
            for (const side of ['inner', 'outer']) {
                if (!(side === 'inner' ? format.edges.innerOutline : format.edges.outline)) continue;
                format.edges[side + 'OutlineColor'] = d[side + 'OutlineColor'];
                format.edges[side + 'OutlineWidth'] = Number(d[side + 'OutlineWidth']);
            }
            if (text && format.edges.outline) format.edges.outerOutlineBlur = d.outerOutlineBlur === '1';
        }
        if (box) {
            format.border = d.color;
            format.borderWidth = Number(d.mode === 'boxedText' ? d.boxedBorderWidth : d.calloutBorderWidth);
        }
        if ((box && !d.wallpaperSrc) || d.mode === 'image') format.fill = d.fillColor;
        if (hit.region != null) format.fill = readInk(app, hit).current;
        return format;
    }

    // Each edge is independent, including a source with the edge switched off.
    // Border colour and border thickness are two different choices on text boxes.
    function formatItems(source) {
        const items = [['main', source.text ? '文字色' : '線色', source.main]];
        if (source.edges) {
            const e = source.edges;
            items.push(['inner', e.innerOutline ? '内縁' : '内縁なし', e.innerOutlineColor],
                ['outer', e.outline ? '外縁' : '外縁なし', e.outerOutlineColor]);
        }
        if (source.fill) items.push(['fill', '塗り', source.fill]);
        if (source.border) items.push(['border', '枠線色', source.border]);
        if (source.box) items.push(['stroke', '線幅 ' + source.borderWidth + 'px']);
        else if (source.stroke != null) items.push(['stroke', '線幅 ' + Math.round(source.stroke * 100) + '%']);
        return items;
    }

    const favoriteKey = 'shift_photo_compare_format_favorites';
    const validInk = value => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
    // Always build a fresh whitelist, including when reading old or damaged
    // local storage. A preset cannot carry text, pictures or a source node.
    function preset(name, source, fields) {
        if (typeof name !== 'string' || !name.trim() || !validInk(source?.main) || !Array.isArray(fields)) return null;
        const data = { main: source.main, text: source.text === true, box: source.box === true };
        const width = (n, min, max) => Number.isFinite(n) && n >= min && n <= max;
        if (data.box) {
            if (!data.text || !width(source.borderWidth, 0, 80) || !validInk(source.border)) return null;
            data.borderWidth = source.borderWidth;
            data.border = source.border;
        } else if (!data.text) {
            if (!width(source.stroke, 0.1, 8)) return null;
            data.stroke = source.stroke;
        }
        if (validInk(source.fill)) data.fill = source.fill;
        if (source.edges) {
            const e = source.edges;
            data.edges = { outline: e.outline === true, innerOutline: e.innerOutline === true };
            for (const side of ['inner', 'outer']) {
                if (!(side === 'inner' ? data.edges.innerOutline : data.edges.outline)) continue;
                const size = side + 'OutlineWidth', ink = side + 'OutlineColor';
                if (!width(e[size], 1, side === 'inner' ? 30 : 40) || !validInk(e[ink])) return null;
                data.edges[size] = e[size];
                data.edges[ink] = e[ink];
            }
            if (data.text && data.edges.outline) data.edges.outerOutlineBlur = e.outerOutlineBlur === true;
        }
        const enabled = formatItems(data).map(([key]) => key).filter(key => fields.includes(key));
        return enabled.length ? { name: name.trim().slice(0, 24), data, fields: enabled } : null;
    }

    function readPresets() {
        try {
            const raw = JSON.parse(localStorage.getItem(favoriteKey) || '[]');
            return Array.isArray(raw) ? raw.map(item => preset(item?.name, item?.data, item?.fields)).filter(Boolean) : [];
        } catch { return []; }
    }

    function formatDifferences(plan, source) {
        const { dest, settings } = plan;
        const changes = [];
        const change = (name, from, to) => changes.push({ name, from, to });
        const percent = n => Math.round(n * 100) + '%';
        if (settings.stroke != null) change('線幅', percent(dest.stroke), percent(settings.stroke));
        const borderWidth = settings.boxedBorderWidth ?? settings.calloutBorderWidth;
        if (borderWidth != null) change('枠線幅', dest.borderWidth + 'px', borderWidth + 'px');
        if (dest.edges && source.edges) {
            for (const [key, side, name] of [['innerOutline', 'inner', '内縁'], ['outline', 'outer', '外縁']]) {
                const size = side + 'OutlineWidth', ink = side + 'OutlineColor';
                if (key in settings || size in settings) {
                    const value = e => e[key] ? e[size] + 'px' : 'なし';
                    change(name, value(dest.edges), value(source.edges));
                }
                if (ink in settings) change(name + '色', dest.edges[ink] || 'なし', settings[ink]);
            }
            if ('outerOutlineBlur' in settings) {
                change('外縁ぼかし', dest.edges.outerOutlineBlur ? 'あり' : 'なし', settings.outerOutlineBlur ? 'あり' : 'なし');
            }
        }
        if (plan.runs || 'textColor' in settings || (!dest.box && 'color' in settings)) {
            change(dest.text ? '文字色' : '線色', dest.main, source.main);
        }
        if (dest.box && 'color' in settings) change('枠線色', dest.border, settings.color);
        if (plan.regions || 'fillColor' in settings) change('塗り', dest.fill || plan.regionInk, source.fill);
        return changes;
    }

    function uiNode(tag, className, text) {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (text != null) element.textContent = text;
        if (tag === 'button') element.type = 'button';
        return element;
    }

    function valueNode(value) {
        const span = uiNode('span');
        if (validInk(value)) {
            const chip = uiNode('i', 'photo-value-chip');
            chip.style.backgroundColor = value;
            span.append(chip, value.toUpperCase());
        } else span.textContent = value;
        return span;
    }

    function showDifferences(changes, limit = Infinity) {
        const group = uiNode('div', 'photo-direct-diffs');
        for (const { name, from, to } of changes.slice(0, limit)) {
            const row = uiNode('div', 'photo-direct-difference');
            row.append(uiNode('b', '', name), valueNode(from), ' → ', valueNode(to));
            group.append(row);
        }
        if (changes.length > limit) group.append(uiNode('small', '', 'ほか' + (changes.length - limit) + '項目'));
        return group;
    }

    // Resolve the compatible changes once for both the preview and the write.
    function formatPlan(app, source, hit) {
        const dest = readFormat(app, hit);
        if (!dest || !isEditable(app._shiftPhotoCompareContext) || dest.mark === source.mark) return null;
        const fields = source.fields;
        const { mark } = dest, d = mark.dataset;
        const settings = {};
        let regions, range, regionInk;
        if (fields.has('main') && dest.main !== source.main) {
            if (dest.box && hit.faceIndex != null) range = readInk(app, hit);
            if (!range?.run) settings[dest.box ? 'textColor' : 'color'] = source.main;
        }
        if (fields.has('stroke') && dest.stroke != null && source.stroke != null) {
            const [min, max] = app.getShiftPhotoCompareStrokeLimits([d.mode]);
            const stroke = Math.max(min, Math.min(max, source.stroke * 100)) / 100;
            if (dest.stroke !== stroke) settings.stroke = stroke;
        }
        if (source.edges && dest.edges) {
            for (const [key, value] of Object.entries(source.edges)) {
                if (!fields.has(key.startsWith('inner') ? 'inner' : 'outer')) continue;
                if (key === 'outerOutlineBlur' && !dest.text) continue;
                if (value !== dest.edges[key]) settings[key] = value;
            }
        }
        if (source.box && dest.box) {
            if (fields.has('border') && source.border !== dest.border) settings.color = source.border;
            if (fields.has('stroke') && source.borderWidth !== dest.borderWidth) {
                settings[d.mode === 'boxedText' ? 'boxedBorderWidth' : 'calloutBorderWidth'] = source.borderWidth;
            }
        }
        if (fields.has('fill') && source.fill) {
            if (hit.whole && d.mode === 'polyline') {
                // A selected polygon can have several painted regions. Leave
                // unfilled regions and their stored fill preferences alone.
                const { values } = readInk(app, { mark, key: 'color', region: 0 });
                for (const node of mark.querySelectorAll('.shift-photo-polyline-region[data-region-enabled="1"]')) {
                    const item = values[Number(node.dataset.regionIndex)];
                    if (item && item.color !== source.fill) {
                        regionInk = !regionInk || regionInk === item.color ? item.color : '複数色';
                        item.color = source.fill;
                        regions = values;
                    }
                }
            } else if (dest.fill && dest.fill !== source.fill) {
                if (hit.region != null) {
                    const { values, item } = readInk(app, hit);
                    item.color = source.fill;
                    regions = values;
                } else settings.fillColor = source.fill;
            }
        }
        if (!Object.keys(settings).length && !range?.run && !regions) return null;
        const plan = { hit, settings, dest, regionInk };
        if (range?.run) {
            range.run.color = source.main;
            plan.runs = JSON.stringify(range.values);
        }
        if (regions) plan.regions = JSON.stringify(regions);
        return plan;
    }

    function writeFormat(app, mark, { settings, runs, regions }) {
        if (runs) {
            mark.dataset.textColorRuns = runs;
            app.updateShiftPhotoCompareRichTextColorMirror(mark);
            app.persistCurrentShiftPhotoCompareMarkPage(mark);
        }
        if (regions) mark.dataset.polylineRegionFills = regions;
        app.applyShiftPhotoCompareSettingsToMark(mark, settings);
        if (regions) app.refreshShiftPhotoComparePolylineRegions(mark);
    }

    function applyFormats(app, plans) {
        if (!plans.length || !isEditable(app._shiftPhotoCompareContext) ||
            plans.some(({ hit }) => !hit.wrap?.contains(hit.mark) || !canSelect(app, hit.mark))) return false;
        const before = app.getShiftPhotoCompareSnapshot();
        for (const plan of plans) writeFormat(app, plan.hit.mark, plan);
        app.commitPhotoSelectionEdit({ states: plans.map(plan => plan.hit) }, before);
        return true;
    }

    function partName(app, hit) {
        if (!hit.mark) return hit.label;
        const name = app.getShiftPhotoCompareMarkLabel(hit.mark, Number(hit.mark.dataset.markListIndex) || 0)
            .split(' ').slice(0, 2).join(' ');
        return name + ' ・ ' + hit.label;
    }

    // A preview overrides only the rendered paint. No edits to inline styles,
    // mark data, the selection or undo stack, even during a save or export.
    function inkTargets(app, hit, mark) {
        if (hit.cell != null) {
            const cell = mark.querySelector('.shift-photo-table-cell[data-cell-index="' + hit.cell + '"]');
            return [[cell, hit.key === 'fillColor' ? '--table-cell-fill' : '--table-cell-text']];
        }
        if (hit.region != null) {
            const area = mark.querySelector('.shift-photo-polyline-region[data-region-index="' + hit.region + '"]');
            const id = area?.getAttribute('fill')?.match(/^url\(#(.+)\)$/)?.[1];
            const pattern = id && mark.querySelector('#' + CSS.escape(id));
            if (pattern) return Array.from(pattern.querySelectorAll('path, circle'), node =>
                [node, node.hasAttribute('stroke') ? 'stroke' : 'fill']);
            return [[area, 'fill']];
        }
        if (hit.key === 'textColor' && mark.dataset.hasPartialTextColor === '1') {
            const { run, values } = readInk(app, hit);
            let offset = 0;
            const entries = [];
            for (const span of mark.querySelectorAll('.shift-photo-text-color-mirror > span')) {
                const range = values?.find(entry => entry.start <= offset && offset < entry.end);
                if (range === run) entries.push([span, 'color']);
                offset += span.textContent.length;
            }
            if (entries.length) return entries;
        }
        const prop = {
            color: '--mark-color', textColor: '--callout-text-color', fillColor: '--mark-fill',
            innerOutlineColor: '--inner-outline-color', outerOutlineColor: '--outer-outline-color'
        }[hit.key];
        return [[mark, prop]];
    }

    function previewInk(app, hit, mark, color, pulse) {
        const animations = [];
        const colors = [color, color];
        if (pulse && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
            // Two gentle pulses, then leave the exact requested colour in place.
            const [r, g, b] = color.slice(1).match(/../g).map(n => parseInt(n, 16));
            const contrast = (r * 3 + g * 6 + b) > 1470 ? 18 : 255;
            for (let i = 1; i <= 24; i++) {
                const mix = Math.sin(Math.PI * i / 12) ** 2 * 0.6;
                const rgb = [r, g, b].map(n => Math.round(n * (1 - mix) + contrast * mix));
                colors.push('rgb(' + rgb.join(',') + ')');
            }
            colors.push(color);
        }
        for (const [node, prop] of inkTargets(app, hit, mark)) {
            if (!node || !prop) continue;
            const animation = node.animate({ [prop]: colors }, { duration: colors.length > 2 ? 950 : 1, fill: 'forwards' });
            animations.push(animation);
        }
        return () => animations.forEach(animation => animation.cancel());
    }

    function previewBackground(app, hit, color, both = false) {
        const { base, gradient } = readInk(app, hit);
        const img = hit.wrap?.querySelector(':scope > img');
        if (!img) return;
        const src = app.createShiftPhotoCompareBlankBaseSrc(hit.end && !both ? base : color,
            hit.end || both ? { ...gradient, color } : gradient);
        const layer = document.createElement('div');
        const rect = app.getShiftPhotoCompareRenderedImageRect(img, hit.wrap.clientWidth, hit.wrap.clientHeight);
        layer.className = 'shift-palette-background-preview';
        Object.assign(layer.style, { left: rect.x + 'px', top: rect.y + 'px',
            width: rect.width + 'px', height: rect.height + 'px', backgroundImage: 'url("' + src + '")' });
        hit.wrap.append(layer);
        return () => layer.remove();
    }

    function previewParts(app, primary, hits, color, pulse = false) {
        const undo = [];
        const backgrounds = new Map();
        for (const hit of hits) {
            if (hit.photo) {
                backgrounds.set(hit.photo, { hit, both: backgrounds.has(hit.photo) });
            } else {
                undo.push(previewInk(app, hit, hit.mark, color, pulse && hit === primary));
            }
        }
        for (const { hit, both } of backgrounds.values()) undo.push(previewBackground(app, hit, color, both));
        // Use a temporary, cancellable effect. Never change the stored opacity
        // or reveal pixels covered by a mosaic, even while hovering.
        for (const mark of primary.front || []) {
            const opacity = Number(getComputedStyle(mark).opacity) * 0.22;
            const fade = mark.animate({ opacity: [opacity, opacity] }, { duration: 1, fill: 'forwards' });
            undo.push(() => fade.cancel());
        }
        return () => undo.forEach(cancel => cancel?.());
    }

    function samePart(a, b) {
        return a && b && a.mark === b.mark && a.key === b.key && a.cell === b.cell &&
            a.region === b.region && a.faceIndex === b.faceIndex && a.photo === b.photo && a.end === b.end;
    }

    // Tab can choose a part several pixels away from the pointer. Centre the
    // lens on that ink without moving the pointer or changing the hit test.
    function detailPoint(hit, x, y) {
        const { mark, key } = hit;
        if (!mark) return { x, y };
        const d = mark.dataset;
        if (['rect', 'circle'].includes(d.mode) || (key === 'color' && ['boxedText', 'callout'].includes(d.mode))) {
            const p = localPoint(mark, x, y);
            const inner = d.innerOutline === '1' ? Number(d.innerOutlineWidth) || 0 : 0;
            const offset = key === 'innerOutlineColor' ? inner / 2 : inner + (Number(d.outerOutlineWidth) || 0) / 2;
            const w = p.w + (key === 'color' ? -parseFloat(p.style.borderLeftWidth) / 2 : offset);
            const h = p.h + (key === 'color' ? -parseFloat(p.style.borderTopWidth) / 2 : offset);
            let u = p.x, v = p.y;
            if (d.mode === 'circle') {
                const angle = Math.atan2(v, u);
                u = w * Math.cos(angle);
                v = h * Math.sin(angle);
            } else if (w - Math.abs(u) < h - Math.abs(v)) u = u < 0 ? -w : w;
            else v = v < 0 ? -h : h;
            const delta = new DOMPoint(u - p.x, v - p.y).matrixTransform(axes(mark));
            return { x: x + delta.x, y: y + delta.y };
        }
        if (['text', 'number', 'boxedText', 'callout'].includes(d.mode) && key !== 'fillColor') {
            const canvas = document.createElement('canvas');
            const scale = 3, radius = 84, size = radius * 2 + 1;
            canvas.width = canvas.height = size;
            const ctx = canvas.getContext('2d');
            renderTextMask(ctx, mark, x, y, null, null, scale);
            const rgba = ctx.getImageData(0, 0, size, size).data;
            const channel = key === 'innerOutlineColor' ? 1 : key === 'outerOutlineColor' ? 2 : 0;
            let best = Infinity, dx = 0, dy = 0;
            for (let i = 0; i < rgba.length; i += 4) {
                if (rgba[i + 3] < 96 || rgba[i + channel] < 130) continue;
                const u = i / 4 % size - radius, v = Math.floor(i / 4 / size) - radius;
                const distance = u * u + v * v;
                if (distance < best) { best = distance; dx = u; dy = v; }
            }
            // Aim just inside the stroke instead of at its anti-aliased boundary.
            if (best > 0 && Number.isFinite(best)) {
                const length = Math.sqrt(best);
                let depth = 0;
                for (let step = 1; step <= 12 * scale; step++) {
                    const u = Math.round(radius + dx * (1 + step / length));
                    const v = Math.round(radius + dy * (1 + step / length));
                    if (u < 0 || v < 0 || u >= size || v >= size) break;
                    const i = (v * size + u) * 4;
                    if (rgba[i + 3] < 96 || rgba[i + channel] < 130) break;
                    depth = step;
                }
                dx *= 1 + depth / (2 * length);
                dy *= 1 + depth / (2 * length);
            }
            return { x: x + dx / scale, y: y + dy / scale };
        }
        return { x, y };
    }

    // On a narrow screen the pointer, caption and palette can occupy most
    // of the available space. Prefer a free edge, keeping the target visible.
    function placePanel(node, x, y, avoid) {
        const w = node.offsetWidth, h = node.offsetHeight;
        const xs = [x - w / 2], ys = [y - h / 2];
        const protectedAreas = [[{ left: x - 25, top: y - 25, right: x + 25, bottom: y + 32 }, 500]];
        for (const [el, priority] of avoid) {
            if (el.hidden || getComputedStyle(el).visibility === 'hidden') continue;
            protectedAreas.push([el.getBoundingClientRect(), priority]);
        }
        for (const [r] of protectedAreas) {
            xs.push(r.right + 12, r.left - w - 12);
            ys.push(r.top - h - 12, r.bottom + 12);
        }
        let best = Infinity, left, top;
        for (const px of xs) for (const py of ys) {
            const l = Math.max(8, Math.min(innerWidth - w - 8, px));
            const t = Math.max(8, Math.min(innerHeight - h - 8, py));
            let score = Math.hypot(l + w / 2 - x, t + h / 2 - y);
            for (const [r, weight] of protectedAreas) {
                const dx = Math.min(l + w, r.right + 5) - Math.max(l, r.left - 5);
                const dy = Math.min(t + h, r.bottom + 5) - Math.max(t, r.top - 5);
                if (dx > 0 && dy > 0) score += Math.sqrt(dx * dy) * weight;
            }
            if (score < best) { best = score; left = l; top = t; }
        }
        node.style.left = Math.round(left) + 'px';
        node.style.top = Math.round(top) + 'px';
    }

    // Render copies outside the editor's hit tests, mark lists and snapshots.
    function photoShadow(app, host) {
        const shadow = host.attachShadow({ mode: 'open' });
        for (const sheet of document.querySelectorAll('link[rel="stylesheet"]')) {
            if (/\/(style|workspace-improvements)\.css$/.test(new URL(sheet.href).pathname)) {
                const link = sheet.cloneNode(false);
                // A shadow stylesheet can load after the first animation frame.
                // Remeasure the preview's outlines once the editor has its real width.
                link.addEventListener('load', () => {
                    if (!host.isConnected) return;
                    for (const mark of shadow.querySelectorAll('.shift-photo-compare-mark:is(.boxedText, .callout)')) {
                        app.syncShiftPhotoCompareTextOutlineMirror(mark);
                    }
                }, { once: true });
                shadow.append(link);
            }
        }
        return shadow;
    }

    function visualCopy(mark) {
        const clone = mark.cloneNode(true);
        clone.classList.remove('selected', 'locked');
        clone.querySelectorAll('.shift-photo-compare-resize-handle, .shift-photo-compare-rotate-handle, ' +
            '.shift-photo-polyline-vertex, .shift-photo-polyline-endpoint, .shift-photo-plain-text-move-handle, ' +
            '.shift-photo-compare-animation-order-badge, .shift-photo-callout-tail-handle').forEach(node => node.remove());
        return clone;
    }

    function copyScroll(mark, clone) {
        const editors = mark.querySelectorAll('textarea');
        clone.querySelectorAll('textarea').forEach((el, i) => {
            el.scrollTop = editors[i].scrollTop;
            el.scrollLeft = editors[i].scrollLeft;
        });
    }

    // Keep the copy in the original stacking order and coordinate system. A
    // cancellable filter leaves opacity, geometry and hit detection unchanged.
    function previewFormat(app, plan) {
        const { mark } = plan.hit;
        const host = document.createElement('div');
        host.className = 'photo-direct-format-preview';
        host.inert = true;
        host.setAttribute('aria-hidden', 'true');
        const clone = visualCopy(mark);
        photoShadow(app, host).append(clone);
        mark.before(host);
        writeFormat(app, clone, plan);
        copyScroll(mark, clone);
        const hide = mark.animate({ filter: ['opacity(0)', 'opacity(0)'] }, { duration: 1, fill: 'forwards' });
        return () => {
            hide.cancel();
            host.remove();
        };
    }

    function createLoupe(app, overlay, zoomButton) {
        const loupe = document.createElement('div');
        loupe.className = 'photo-direct-loupe';
        loupe.hidden = true;
        loupe.inert = true;
        loupe.setAttribute('aria-hidden', 'true');
        const viewport = document.createElement('div');
        viewport.className = 'photo-direct-glass';
        const shadow = photoShadow(app, viewport);
        const world = document.createElement('div');
        world.style.cssText = 'position:absolute;left:50%;top:50%;transform-origin:0 0;pointer-events:none';
        shadow.append(world);
        loupe.append(viewport);
        overlay.append(loupe);
        let source, anchor, part, cancelInk;
        const hide = () => {
            cancelInk?.();
            cancelInk = part = anchor = source = null;
            world.replaceChildren();
            loupe.hidden = true;
        };
        const at = (rect, z) => {
            const frame = document.createElement('div');
            Object.assign(frame.style, { position: 'absolute', zIndex: z, left: (rect.left - anchor.x) + 'px',
                top: (rect.top - anchor.y) + 'px', width: rect.width + 'px', height: rect.height + 'px' });
            world.append(frame);
            return frame;
        };
        const build = (hit, x, y, plan) => {
            hide();
            anchor = { x, y };
            const photo = app.findShiftPhotoCompareImageWrapAtPoint(x, y);
            const image = photo?.querySelector(':scope > img');
            if (image) {
                const copy = image.cloneNode(false);
                copy.style.cssText = 'width:100%;height:100%;object-fit:contain;display:block';
                at(image.getBoundingClientRect(), 0).append(copy);
            }
            for (const layer of [photo?.querySelector('.shift-photo-compare-mark-layer'),
                overlay.querySelector('.shift-photo-compare-global-layer')]) {
                if (!layer) continue;
                const rect = layer.getBoundingClientRect();
                const frame = at(rect, 1);
                for (const mark of layer.querySelectorAll('.shift-photo-compare-mark')) {
                    if (mark.hidden || mark.dataset.animationGhost === '1' || mark.dataset.drawingPreview ||
                        getComputedStyle(mark).visibility !== 'visible') continue;
                    const active = mark === hit.mark;
                    if (!active && !inBox(app.getShiftPhotoCompareMarkVisualRect(mark), x, y, 64)) continue;
                    // Never play media or reveal masked image pixels through the loupe.
                    if (['video', 'mosaic', 'mosaicRange'].includes(mark.dataset.mode)) {
                        at(mark.getBoundingClientRect(), 3).style.background = '#475569';
                        continue;
                    }
                    const clone = visualCopy(mark);
                    if (active) {
                        source = { mark, clone, plan };
                        at(rect, 2).append(clone);
                        if (plan) writeFormat(app, clone, plan);
                    } else frame.append(clone);
                    copyScroll(mark, clone);
                }
            }
        };
        const show = (hit, x, y, color, avoid, cycle, plan) => {
            if (zoomButton.getAttribute('aria-pressed') !== 'true' || hit.locked || hit.photo) {
                if (!loupe.hidden) hide();
                return;
            }
            if (cycle && cycle.detailHit !== hit) {
                cycle.detailHit = hit;
                cycle.detail = detailPoint(hit, x, y);
            }
            const focus = cycle?.detail || hit.snap || { x, y };
            if (!anchor || source?.mark !== hit.mark || source?.plan !== plan || Math.hypot(focus.x - anchor.x, focus.y - anchor.y) > 28) {
                build(hit, focus.x, focus.y, plan);
            }
            if (source && !plan && (!samePart(part, hit) || part.color !== color || part.cycle !== cycle)) {
                cancelInk?.();
                cancelInk = previewInk(app, hit, source.clone, color, !!cycle);
                part = { ...hit, color, cycle };
            }
            world.style.transform = 'scale(4) translate(' + (anchor.x - focus.x) + 'px,' + (anchor.y - focus.y) + 'px)';
            loupe.hidden = false;
            placePanel(loupe, x, y, avoid);
        };
        return { show, hide, remove: () => { hide(); loupe.remove(); } };
    }

    function createPartList(app, overlay, signal, actions) {
        const panel = document.createElement('section');
        panel.className = 'photo-direct-list';
        panel.hidden = true;
        panel.setAttribute('role', 'dialog');
        panel.setAttribute('aria-label', '変換する部分');
        panel.innerHTML = `
            <header>変換する部分 <span></span><button type="button" data-action="close" aria-label="候補を閉じる">×</button></header>
            <div role="listbox" aria-label="色を変える候補" tabindex="0"></div>
            <footer>
                <button type="button" data-action="cancel">取消</button>
                <button type="button" data-action="pin">固定</button>
                <button type="button" data-action="apply">この色を反映</button>
            </footer>`;
        overlay.append(panel);
        const choices = panel.querySelector('[role="listbox"]');
        const count = panel.querySelector('header span');
        panel.addEventListener('click', e => {
            const button = e.target.closest('button');
            if (!button) return;
            e.stopPropagation();
            if (button.dataset.index != null) actions.select(Number(button.dataset.index));
            else if (button.dataset.action === 'pin') actions.pin();
            else if (button.dataset.action === 'apply') actions.apply();
            else actions.cancel();
        }, { signal });
        const select = index => {
            const row = choices.children[index];
            if (!row) return;
            choices.querySelector('[aria-selected="true"]')?.setAttribute('aria-selected', 'false');
            row.setAttribute('aria-selected', 'true');
            choices.setAttribute('aria-activedescendant', row.id);
            count.textContent = (index + 1) + '/' + choices.childElementCount;
            panel.querySelector('[data-action="apply"]').textContent = actions.label();
            const top = row.offsetTop, bottom = top + row.offsetHeight;
            if (top < choices.scrollTop) choices.scrollTop = top;
            else if (bottom > choices.scrollTop + choices.clientHeight) choices.scrollTop = bottom - choices.clientHeight;
        };
        const show = (cycle, color, avoid, mode) => {
            panel.querySelector('[data-action="pin"]').hidden = !!mode;
            panel.querySelector('[data-action="apply"]').textContent = actions.label();
            choices.replaceChildren(...cycle.items.map((hit, index) => {
                const row = document.createElement('button');
                row.type = 'button';
                row.id = 'photo-direct-option-' + index;
                row.tabIndex = -1;
                row.dataset.index = index;
                row.setAttribute('role', 'option');
                row.setAttribute('aria-selected', 'false');
                row.style.setProperty('--current-ink', readInk(app, hit).current || 'transparent');
                row.textContent = partName(app, hit);
                return row;
            }));
            panel.hidden = false;
            panel.style.setProperty('--direct-ink', color);
            placePanel(panel, cycle.x, cycle.y, avoid);
            choices.focus({ preventScroll: true });
            select(cycle.index);
        };
        const hide = () => {
            if (panel.hidden) return;
            panel.hidden = true;
            choices.replaceChildren();
        };
        return { panel, show, hide, select };
    }

    P.togglePhotoDirectColor = function () {
        const context = this._shiftPhotoCompareContext;
        if (context?.directColor) return context.directColor.stop();
        const overlay = document.getElementById('shift-photo-compare-overlay');
        const palette = document.getElementById('shift-photo-compare-picker-palette');
        if (!overlay || !palette || palette.hidden || !isEditable(context)) return;
        this.clearShiftPhotoComparePalettePreview();
        if (this._shiftPhotoCompareEyedropperTarget) this.cancelShiftPhotoCompareEyedropper();
        if (this._shiftPhotoCompareFallbackEyedropper) this.stopShiftPhotoCompareFallbackEyedropper();
        context.cancelDrawing?.();
        context.photoAppearance?.close();
        this.hideShiftPhotoComparePlacementPreview?.();
        this.closeShiftPhotoCompareImageContextMenu();
        const toggle = palette.querySelector('#shift-photo-compare-force-color');
        const compact = palette.querySelector('.photo-direct-compact');
        const snap = palette.querySelector('.photo-direct-snap');
        const input = palette.querySelector('.photo-direct-color input');
        const output = palette.querySelector('.photo-direct-color output');
        const tip = document.createElement('div');
        tip.className = 'photo-direct-tip';
        tip.setAttribute('role', 'status');
        tip.hidden = true;
        const indicator = document.createElement('div');
        indicator.className = 'photo-direct-choice';
        indicator.hidden = true;
        indicator.setAttribute('aria-hidden', 'true');
        const grid = overlay.querySelector('.shift-photo-compare-grid');
        const guides = document.createElement('div');
        guides.className = 'photo-direct-markers';
        guides.setAttribute('aria-hidden', 'true');
        const marquee = document.createElement('div');
        marquee.className = 'photo-direct-area is-dragging';
        marquee.setAttribute('aria-hidden', 'true');
        marquee.hidden = true;
        palette.before(guides, marquee, indicator);
        overlay.append(tip);
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 1;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        const controller = new AbortController();
        const { signal } = controller;
        const capture = { signal, capture: true };
        const zoom = palette.querySelector('.photo-direct-zoom');
        const loupe = createLoupe(this, overlay, zoom);
        const pin = palette.querySelector('.photo-direct-pin');
        const batch = palette.querySelector('.photo-direct-batch');
        const filter = palette.querySelector('.photo-direct-filter');
        const scope = palette.querySelector('.photo-direct-scope');
        const controls = palette.querySelector('.photo-direct-tools');
        const review = controls.querySelector('.photo-direct-review');
        const info = review.querySelector('[role="status"]');
        const sample = review.querySelector('.photo-direct-sample');
        const actions = review.querySelector('.photo-direct-actions');
        const confirm = actions.querySelector('.photo-direct-apply');
        const mini = controls.querySelector('.photo-direct-mini');
        const format = controls.querySelector('.photo-direct-format');
        const fields = controls.querySelector('.photo-direct-fields');
        const allFields = fields.querySelector('.photo-direct-fields-all');
        const fieldToggle = fields.querySelector('.photo-fields-toggle');
        const smallScreen = matchMedia('(max-height: 480px), (max-width: 420px)');
        let fieldsOpen = null;
        const sourceRow = fields.querySelector('.photo-direct-source');
        const resample = controls.querySelector('.photo-direct-resample');
        const finishFormat = controls.querySelector('.photo-direct-format-end');
        const before = controls.querySelector('.photo-direct-before');
        const tolerance = controls.querySelector('#photo-direct-tolerance');
        const exact = controls.querySelector('.photo-direct-exact');
        const exclude = controls.querySelector('.photo-direct-exclude');
        const includeAll = controls.querySelector('.photo-direct-include-all');
        const guideButton = controls.querySelector('.photo-direct-guides');
        const rangeTools = controls.querySelector('.photo-direct-range');
        const formatActions = controls.querySelector('.photo-direct-format-actions');
        const formatRange = controls.querySelector('.photo-direct-format-range');
        const paste = controls.querySelector('.photo-direct-paste');
        const rangeActions = controls.querySelector('.photo-area-actions');
        const undoArea = controls.querySelector('.photo-area-undo');
        const redoArea = controls.querySelector('.photo-area-redo');
        const editArea = controls.querySelector('.photo-area-edit');
        const linkAreas = controls.querySelector('.photo-area-link');
        const gallery = controls.querySelector('.photo-format-library');
        const inspect = controls.querySelector('.photo-direct-inspect');
        const targetsButton = controls.querySelector('.photo-change-list');
        const trial = controls.querySelector('.photo-format-trial');
        const original = controls.querySelector('.photo-format-before');
        const panel = controls.querySelector('.photo-direct-panel');
        const panelBack = panel.querySelector('.photo-panel-back');
        const panelBody = panel.querySelector('.photo-panel-body');
        const panelStatus = panel.querySelector('.photo-panel-status');
        const past = [], future = [];
        const skipped = new Set();
        let linked = false, editing = false, trying = false;
        const canLink = overlay.querySelectorAll(imageWrap).length > 1;
        let mode = '', fixed = null, copied = null, comparing = null, cancelTrial = null;
        let area = null, operation = 'new', choosing = false, chosenFields = null, plans = [];
        const inBatch = () => !!fixed && mode === 'batch';
        const inRange = () => mode === 'batch' && scope.value === 'range';
        const choosingTargets = () => !!copied && choosing;
        const usingArea = () => inRange() || choosingTargets();
        const markHitFor = mark => ({ mark, wrap: mark.closest(surface), whole: true });
        const selectionPlans = () => {
            if (!copied?.fields.size) return [];
            const marks = choosing ? area?.marks || [] : this.getShiftPhotoCompareSelectedMarks();
            const changes = [];
            for (const mark of marks) {
                if ((!choosing && skipped.has(mark)) || !overlay.contains(mark) || !canSelect(this, mark)) continue;
                const hit = markHitFor(mark);
                const plan = hit.wrap && formatPlan(this, copied, hit);
                if (plan) changes.push(plan);
            }
            return changes;
        };
        const showGuides = () => {
            guides.setAttribute('aria-hidden', String(!editing));
            if ((mode !== 'batch' && !choosingTargets()) || comparing || guideButton.getAttribute('aria-pressed') !== 'true') {
                guides.replaceChildren();
                return;
            }
            const targets = choosingTargets() ? plans.map(plan => plan.hit)
                : !fixed && inRange() && area ? Array.from(area.marks, markHitFor) : null;
            drawGuides(this, guides, grid, usingArea() && area, fixed, targets, editing);
        };
        const trialCopies = new Map();
        const clearTrial = () => {
            cancelTrial?.();
            cancelTrial = null;
            for (const copy of trialCopies.values()) copy.remove();
            trialCopies.clear();
        };
        // A checkbox or frame edit should not reload the other previews and
        // their stylesheets. Replace a copy only if its planned appearance changed.
        const syncTrialCopies = () => {
            const remaining = new Set(trialCopies.keys());
            for (const plan of plans) {
                const { mark } = plan.hit;
                remaining.delete(mark);
                const signature = JSON.stringify([plan.settings, plan.runs, plan.regions]);
                const previous = trialCopies.get(mark);
                if (previous?.signature === signature) continue;
                previous?.remove();
                trialCopies.set(mark, { signature, remove: previewFormat(this, plan) });
            }
            for (const mark of remaining) {
                trialCopies.get(mark).remove();
                trialCopies.delete(mark);
            }
        };
        tolerance.value = '0';
        filter.value = '';
        scope.value = 'local';
        let press = null, frame = 0, timer = 0, cursor = null, cycle = null, shown = null;
        let previewed = null, cancelPreview = null;
        const clearPreview = () => {
            cancelPreview?.();
            cancelPreview = previewed = null;
        };
        const list = createPartList(this, overlay, signal, {
            select: index => {
                cycle.index = index;
                preview(cursor);
            },
            pin: () => fix(selected()),
            label: () => {
                if (choosingTargets()) return area?.marks.has(selected()?.mark) ? '対象から外す' : '対象に追加';
                if (mode === 'format') return copied ? '書式を反映' : '書式を取得';
                if (inBatch()) return fixed.excluded.has(batchEntry(this, fixed, selected())) ? '対象に戻す' : '対象から除外';
                return mode === 'batch' ? '一括プレビュー' : mode === 'pin' ? 'この部分を固定' : 'この色を反映';
            },
            apply: () => {
                apply(cursor);
                if (!fixed) reset();
            },
            cancel: () => reset()
        });
        const clearChoice = () => {
            clearPreview();
            list.hide();
            loupe.hide();
            cycle = null;
            shown = null;
            tip.classList.remove('has-choice');
            tip.classList.remove('is-excluded');
            indicator.classList.remove('is-excluded');
            indicator.hidden = true;
        };
        const release = () => {
            marquee.hidden = true;
            guides.hidden = false;
            if (press?.surface.hasPointerCapture(press.id)) press.surface.releasePointerCapture(press.id);
            const adjusting = press?.control;
            press = null;
            if (adjusting) showGuides();
            cancelAnimationFrame(frame);
            clearTimeout(timer);
        };
        const reset = () => {
            release();
            clearChoice();
            cursor = null;
            tip.hidden = true;
            if (fixed && !comparing && !inBatch()) showCandidate(fixed.hit);
        };
        // Keep buttons in the same place while the user tries colours. Only
        // committed edits enter the application's persistent recent list.
        const renderMini = () => {
            const colors = new Set([...this.getShiftPhotoComparePaletteRecentColors(),
                ...this.getShiftPhotoCompareFavoritePickerColors(), '#dc2626', '#2563eb',
                '#16a34a', '#f59e0b', '#111827', '#ffffff']);
            mini.replaceChildren(...Array.from(colors).slice(0, 6).map(color => {
                const button = document.createElement('button');
                button.type = 'button';
                button.dataset.color = color;
                button.setAttribute('aria-label', button.title = color.toUpperCase());
                button.setAttribute('aria-pressed', String(color === context.directColor.color));
                button.style.setProperty('--mini-ink', color);
                return button;
            }));
        };
        const fold = value => {
            if (value) renderMini();
            palette.classList.toggle('is-compact', value);
            compact.setAttribute('aria-expanded', String(!value));
            compact.textContent = value ? '色一覧' : 'たたむ';
            palette.scrollTop = 0;
            if (!palette.hidden) this.positionShiftPhotoComparePickerPalette();
        };
        const swatches = () => palette.querySelectorAll('.shift-photo-compare-picker-swatch, .photo-direct-mini button');
        const choose = (color, touch = false) => {
            if (!/^#[0-9a-f]{6}$/i.test(color) || comparing) return;
            color = color.toLowerCase();
            context.directColor.color = color;
            input.value = color;
            output.textContent = color.toUpperCase();
            tip.style.setProperty('--direct-ink', color);
            palette.style.setProperty('--direct-ink', color);
            swatches().forEach(node => node.setAttribute('aria-pressed', String(node.dataset.color === color)));
            if (fixed) refreshFixed(false);
            if (touch) fold(true);
        };
        mini.addEventListener('click', event => {
            const chip = event.target.closest('button');
            if (!chip) return;
            choose(chip.dataset.color);
            if (event.detail) chip.blur();
        }, { signal });
        const stop = () => {
            controller.abort();
            discard();
            tip.remove();
            indicator.remove();
            guides.remove();
            marquee.remove();
            list.panel.remove();
            loupe.remove();
            delete context.directColor;
            palette.style.removeProperty('--direct-ink');
            overlay.classList.remove('photo-direct-active');
            toggle.setAttribute('aria-pressed', 'false');
            swatches().forEach(node => node.removeAttribute('aria-pressed'));
            this.updateShiftPhotoComparePaletteEyedropperState();
            this.updateShiftPhotoCompareModeHint();
            fold(false);
        };
        const initial = this.getShiftPhotoCompareCurrentApplyColor();
        const dismissList = () => {
            if (list.panel.hidden) return false;
            reset();
            return true;
        };
        const dismissPending = () => {
            if (dismissList()) return true;
            if (press?.dragging) { reset(); return true; }
            if (!panel.hidden) { closePanel(); return true; }
            if (editing) { setAdjustment(false); return true; }
            if (trying) { trying = false; refreshFixed(); return true; }
            if (!mode) return false;
            discard();
            return true;
        };
        context.directColor = { choose, stop, dismissPending };
        overlay.classList.add('photo-direct-active');
        toggle.setAttribute('aria-pressed', 'true');
        choose(initial);
        this.updateShiftPhotoComparePaletteEyedropperState();
        this.updateShiftPhotoCompareModeHint();
        fold(false);
        compact.addEventListener('click', () => fold(!palette.classList.contains('is-compact')), { signal });
        snap.addEventListener('click', () => {
            snap.setAttribute('aria-pressed', String(snap.getAttribute('aria-pressed') !== 'true'));
            reset();
            snap.blur();
        }, { signal });
        zoom.addEventListener('click', () => {
            const enabled = zoom.getAttribute('aria-pressed') !== 'true';
            zoom.setAttribute('aria-pressed', String(enabled));
            if (!enabled) loupe.hide();
        }, { signal });
        input.addEventListener('input', () => choose(input.value), { signal });

        const onSurface = e => {
            const el = document.elementFromPoint(e.clientX, e.clientY);
            return el?.closest(surface) && overlay.contains(el);
        };
        const selected = () => cycle?.items[cycle.index];
        const showCandidate = hit => {
            const rect = hit.mark && partRect(this, hit, 4);
            indicator.hidden = !rect;
            if (rect) placeRect(indicator, rect);
        };
        const setFormat = source => {
            fieldsOpen = null;
            copied = source;
            sourceRow.replaceChildren();
            if (!source) return;
            source.fields = new Set();
            for (const [name, label, color] of formatItems(source)) {
                if (!chosenFields || chosenFields.has(name)) source.fields.add(name);
                const button = document.createElement('button');
                button.type = 'button';
                button.dataset.field = name;
                if (color) {
                    const chip = document.createElement('i');
                    chip.style.backgroundColor = color;
                    button.title = label + ' ' + color.toUpperCase();
                    button.append(chip);
                }
                button.append(label);
                sourceRow.append(button);
            }
        };
        const closePanel = (refocus = true) => {
            if (panel.hidden) return;
            const opener = panel.dataset.view === 'targets' ? targetsButton : gallery;
            opener.setAttribute('aria-expanded', 'false');
            panel.hidden = true;
            delete panel.dataset.view;
            panelBody.replaceChildren();
            panelStatus.textContent = '';
            indicator.hidden = true;
            palette.scrollTop = 0;
            if (!palette.hidden) this.positionShiftPhotoComparePickerPalette();
            if (refocus) opener.focus({ preventScroll: true });
        };
        const openPanel = (view, title, button) => {
            reset();
            panel.dataset.view = view;
            panel.hidden = false;
            panel.querySelector('strong').textContent = title;
            panelBody.replaceChildren();
            panelBody.scrollTop = palette.scrollTop = 0;
            panelStatus.textContent = '';
            button.setAttribute('aria-expanded', 'true');
            panelBack.focus({ preventScroll: true });
        };
        panelBack.addEventListener('click', () => closePanel(), { signal });
        const persistPresets = (items, message) => {
            try {
                localStorage.setItem(favoriteKey, JSON.stringify(items));
            } catch {
                panelStatus.textContent = '保存できません。ブラウザの空き容量や設定を確認してください。';
                return;
            }
            showLibrary();
            panelStatus.textContent = message;
        };
        const showLibrary = () => {
            openPanel('presets', '書式のお気に入り', gallery);
            const items = readPresets();
            if (copied?.fields.size) {
                const saveRow = uiNode('div', 'photo-format-save-row');
                const name = uiNode('input', 'photo-format-name');
                name.type = 'text';
                name.placeholder = '書式の名前';
                name.autocomplete = 'off';
                name.maxLength = 24;
                name.setAttribute('aria-label', '書式の名前');
                const save = uiNode('button', 'photo-format-save', '保存');
                save.disabled = true;
                const existing = () => items.some(item => item.name === name.value.trim());
                name.oninput = () => {
                    save.disabled = !name.value.trim();
                    save.textContent = existing() ? '上書き保存' : '保存';
                };
                name.onkeydown = e => {
                    if (e.key !== 'Enter' || e.isComposing) return;
                    e.preventDefault();
                    if (!e.repeat && !existing()) save.click();
                };
                save.onclick = () => {
                    const record = preset(name.value, copied, [...copied.fields]);
                    if (!record) {
                        panelStatus.textContent = '名前とコピーする項目を確認してください。';
                        return;
                    }
                    const rest = readPresets().filter(item => item.name !== record.name);
                    persistPresets([record, ...rest], '「' + record.name + '」を保存しました');
                };
                saveRow.append(name, save);
                panelBody.append(uiNode('p', '', '選択中の' + copied.fields.size + '項目をこのブラウザに保存'), saveRow);
            } else panelBody.append(uiNode('p', '', '書式を取得し、項目を選んでから保存できます。'));
            if (!items.length) panelBody.append(uiNode('p', 'photo-panel-empty', '保存した書式はありません'));
            for (const item of items) {
                const row = uiNode('div', 'photo-format-record');
                const use = uiNode('button', 'photo-format-use');
                use.setAttribute('aria-label', item.name + 'を呼び出す');
                use.append(uiNode('strong', '', item.name));
                const labels = uiNode('span', 'photo-preset-fields');
                for (const [key, label, ink] of formatItems(item.data)) {
                    if (!item.fields.includes(key)) continue;
                    const part = uiNode('span');
                    if (ink) {
                        const chip = uiNode('i', 'photo-value-chip');
                        chip.style.backgroundColor = ink;
                        part.append(chip);
                    }
                    part.append(label);
                    labels.append(part);
                }
                use.append(labels);
                use.onclick = () => {
                    chosenFields = new Set(item.fields);
                    setFormat({ ...item.data, name: item.name });
                    closePanel();
                    refreshFixed();
                    this.showShiftPhotoCompareActionMessage('「' + item.name + '」を呼び出しました。');
                };
                const remove = uiNode('button', 'photo-format-delete', '削除');
                remove.setAttribute('aria-label', item.name + 'を削除');
                remove.onclick = () => {
                    if (!remove.dataset.confirm) {
                        remove.dataset.confirm = '1';
                        remove.textContent = '削除する';
                        panelStatus.textContent = 'もう一度押すと「' + item.name + '」を削除します';
                        return;
                    }
                    persistPresets(readPresets().filter(record => record.name !== item.name), '削除しました');
                };
                remove.onblur = () => {
                    delete remove.dataset.confirm;
                    remove.textContent = '削除';
                    panelStatus.textContent = '';
                };
                row.append(use, remove);
                panelBody.append(row);
            }
            this.positionShiftPhotoComparePickerPalette();
        };
        gallery.addEventListener('click', showLibrary, { signal });
        const changeRows = () => {
            if (inBatch()) {
                const color = context.directColor.color;
                return fixed.candidates.map(hit => {
                    const locked = hit.mark && this.isShiftPhotoCompareMarkLocked(hit.mark);
                    const removed = inRange() && area?.removed.has(hit.mark);
                    const reason = locked ? 'ロック中' : removed ? '範囲から除外' : hit.original === color ? 'すでに同じ色' : '';
                    let name = hit.label === '文字の中' ? '文字色' : hit.label;
                    if (hit.runStart != null) name += '（' + (hit.runStart + 1) + '字目〜）';
                    if (hit.cell != null) name += '（セル' + (hit.cell + 1) + '）';
                    if (hit.region != null) name += '（区画' + (hit.region + 1) + '）';
                    return { hit, reason, checked: !reason && !fixed.excluded.has(hit),
                        changes: [{ name, from: hit.original, to: color }] };
                });
            }
            if (!copied) return [];
            // Keep a row in place as its checkbox changes, including after a range subtraction.
            const marks = choosing ? new Set([...(area?.frames.flatMap(frame => [...frame.members]) || []),
                ...(area?.overrides.keys() || [])].filter(mark => area.inside.has(mark) || area.removed.has(mark)))
                : this.getShiftPhotoCompareSelectedMarks();
            const rows = [];
            for (const mark of marks) {
                const hit = markHitFor(mark);
                if (!hit.wrap || !overlay.contains(mark)) continue;
                const plan = formatPlan(this, copied, hit);
                const removed = choosing && area.removed.has(mark) && !area.overrides.has(mark);
                const reason = this.isShiftPhotoCompareMarkLocked(mark) ? 'ロック中'
                    : mark === copied.mark ? 'コピー元' : removed ? '範囲から除外'
                    : !canSelect(this, mark) ? '非表示' : !readFormat(this, hit) ? '対象外の図形'
                    : !copied.fields.size ? '項目未選択' : !plan ? '変更なし・該当項目なし' : '';
                const checked = !reason && (choosing ? area.marks.has(mark) : !skipped.has(mark));
                rows.push({ hit, reason, checked, changes: plan ? formatDifferences(plan, copied) : [] });
            }
            return rows;
        };
        const renderTargets = changedBox => {
            const updateCount = () => {
                const count = inBatch() ? fixed.hits.length : plans.length;
                const excluded = panelBody.querySelectorAll('.photo-target-row').length - count;
                panelStatus.textContent = '変更 ' + count + (inBatch() ? 'か所' : '件') + '　対象外 ' + excluded;
            };
            // Only this checkbox changed. Preserve the focused control, scroll
            // position and the other rows, even for a large selection.
            if (changedBox && panelBody.contains(changedBox)) {
                changedBox.closest('.photo-target-row').querySelector('.photo-target-body > small').hidden = changedBox.checked;
                updateCount();
                return;
            }
            const photos = [...overlay.querySelectorAll(imageWrap)];
            const rows = changeRows();
            const active = panelBody.querySelector(':focus')?.dataset.row;
            const scrollTop = panelBody.scrollTop;
            const fragment = document.createDocumentFragment();
            if (!rows.length) fragment.append(uiNode('p', 'photo-panel-empty', '対象がありません。図形を選択するか、範囲を指定してください。'));
            for (const { hit, reason, checked, changes } of rows) {
                const { mark, wrap } = hit;
                const index = photos.indexOf(wrap);
                const scopeName = index < 0 ? '全体' : '写真' + (index + 1);
                const label = scopeName + '　' + (mark ? this.getShiftPhotoCompareMarkLabel(mark, Number(mark.dataset.markListIndex) || 0) : '背景');
                const row = uiNode('label', 'photo-target-row');
                const box = uiNode('input');
                box.type = 'checkbox';
                box.checked = checked;
                box.disabled = !!reason;
                box.dataset.row = String(fragment.childElementCount);
                box.setAttribute('aria-label', label + ' ' + changes.map(c => c.name).join('・'));
                const body = uiNode('span', 'photo-target-body');
                body.append(uiNode('strong', '', label));
                const explanation = uiNode('small', '', reason || '個別に除外');
                explanation.hidden = checked;
                body.append(explanation);
                if (changes.length && (!reason || inBatch())) body.append(showDifferences(changes));
                row.append(box, body);
                box.onchange = () => {
                    if (reason || comparing) return;
                    if (inBatch()) {
                        if (inRange()) checkpoint();
                        if (box.checked) fixed.excluded.delete(hit);
                        else fixed.excluded.add(hit);
                        refreshFixed(false, box);
                    } else if (choosing) toggleMark(mark, box);
                    else {
                        if (box.checked) skipped.delete(mark);
                        else skipped.add(mark);
                        refreshFixed(true, box);
                    }
                };
                row.onpointerenter = box.onfocus = () => showCandidate(hit);
                row.onpointerleave = box.onblur = () => { indicator.hidden = true; };
                fragment.append(row);
            }
            panelBody.replaceChildren(fragment);
            panelBody.scrollTop = scrollTop;
            if (active != null) panelBody.querySelector('[data-row="' + active + '"]')?.focus({ preventScroll: true });
            updateCount();
        };
        targetsButton.addEventListener('click', () => {
            openPanel('targets', '変更対象の一覧', targetsButton);
            renderTargets();
            this.positionShiftPhotoComparePickerPalette();
        }, { signal });
        const updateReview = changedBox => {
            const many = mode === 'batch', styling = mode === 'format';
            controls.classList.toggle('has-range', usingArea());
            pin.setAttribute('aria-pressed', String(mode === 'pin'));
            batch.setAttribute('aria-pressed', String(many));
            format.setAttribute('aria-pressed', String(styling));
            filter.disabled = filter.hidden = styling;
            gallery.hidden = !styling;
            input.disabled = styling;
            if (mode) controls.dataset.mode = mode;
            else delete controls.dataset.mode;
            scope.hidden = !many;
            scope.querySelector('[value="range"]').disabled = !!fixed?.hit.photo || filter.value === 'background';
            filter.querySelector('[value="background"]').disabled = inRange();
            tolerance.parentElement.hidden = !many;
            const limit = Number(tolerance.value);
            exact.textContent = limit ? '許容差 ' + limit + ' ↺' : '完全一致';
            tolerance.setAttribute('aria-valuetext', exact.textContent);
            resample.hidden = !styling || !copied;
            finishFormat.hidden = !styling;
            exclude.hidden = !inBatch() && !usingArea();
            rangeActions.hidden = rangeTools.hidden = !usingArea();
            if (!usingArea() || !area?.frames.length) editing = false;
            undoArea.disabled = !past.length;
            redoArea.disabled = !future.length;
            linkAreas.hidden = !canLink;
            linkAreas.setAttribute('aria-pressed', String(linked));
            editArea.disabled = !area?.frames.length;
            editArea.setAttribute('aria-pressed', String(editing));
            editArea.textContent = editing ? '調整完了' : '枠調整';
            if (operation === 'remove' && !area?.marks.size) operation = 'new';
            for (const button of rangeTools.children) {
                button.setAttribute('aria-pressed', String(button.dataset.area === operation));
                button.disabled = button.dataset.area === 'remove' && !area?.marks.size;
            }
            review.hidden = !mode;
            actions.hidden = !fixed;
            const global = fixed?.hit.wrap.matches('.shift-photo-compare-global-layer');
            scope.options[0].textContent = global ? '全体レイヤー' : 'この写真';
            if (copied?.main) palette.style.setProperty('--shelf-ink', copied.main);
            else palette.style.removeProperty('--shelf-ink');
            fields.hidden = !copied;
            formatActions.hidden = !copied;
            formatRange.setAttribute('aria-pressed', String(choosing));
            plans = selectionPlans();
            inspect.hidden = !copied && !inBatch();
            trial.hidden = !copied;
            trial.disabled = !plans.length && !trying;
            trial.setAttribute('aria-pressed', String(trying));
            trial.textContent = trying ? '試し表示を終了' : '一括プレビュー';
            original.hidden = !trying;
            original.disabled = !plans.length;
            if (copied) {
                const expanded = fieldsOpen ?? !(choosing && smallScreen.matches);
                sourceRow.hidden = allFields.hidden = !expanded;
                fieldToggle.setAttribute('aria-expanded', String(expanded));
                fieldToggle.title = (copied.name || 'コピーする項目') + (expanded ? 'を折りたたむ' : 'を開く');
                fieldToggle.querySelector('span').textContent = (copied.name || 'コピーする項目') +
                    (expanded ? '' : '（' + copied.fields.size + '）');
                allFields.textContent = copied.fields.size === sourceRow.childElementCount ? '全解除' : '全選択';
                for (const button of sourceRow.children) {
                    button.setAttribute('aria-pressed', String(copied.fields.has(button.dataset.field)));
                }
                paste.disabled = !plans.length;
                paste.textContent = plans.length ? (choosing ? '範囲内' : '選択中') + plans.length + '件に貼り付け' : '一括貼り付け';
                paste.title = '変更のある図形だけに貼り付けます。コピー元とロック中の図形は対象外です';
            }
            if (styling) {
                info.textContent = !copied ? '書式のコピー元を選択'
                    : !copied.fields.size ? '項目を選択' : trying ? plans.length + '件を試し表示中' : !choosing ? '合わせて試し表示'
                    : !area ? 'ドラッグで囲む' : plans.length ? '押して追加・除外' : '変更対象なし';
            } else if (!fixed) {
                info.textContent = inRange() ? (!area ? 'ドラッグで囲む' : area.marks.size ? '範囲内の色を選択' : '図形なし・再指定')
                    : many ? '元の色を画面で選択' : '固定する部分を選択';
            } else {
                const { hit, source, hits } = fixed;
                const { color } = context.directColor;
                const count = many ? fixed.matches.length - fixed.excludedCount : 1;
                const pending = !hits.length && count > 0;
                const name = many ? (hit.photo ? '背景 ' : '') + (pending ? count : hits.length) + 'か所' : partName(this, hit);
                info.textContent = name + (pending ? '　別の色を選択' : hits.length ? '　試し塗り中' : '');
                if (inRange() && !area) info.textContent = 'ドラッグで囲む';
                sample.style.setProperty('--current-ink', source);
                sample.style.setProperty('--direct-ink', color);
                sample.setAttribute('aria-label', source.toUpperCase() + ' → ' + color.toUpperCase());
                confirm.textContent = many ? hits.length + 'か所に反映' : 'この色を反映';
                confirm.disabled = before.disabled = !hits.length;
            }
            if (many || choosingTargets()) {
                includeAll.hidden = !fixed?.excludedCount;
                const hint = exclude.querySelector('span');
                hint.hidden = usingArea() && !fixed?.excludedCount;
                hint.textContent = fixed?.excludedCount ? fixed.excludedCount + 'か所を除外中' : '押すと除外・もう一度で復帰';
            }
            if (editing) info.textContent = '枠内で移動・端で伸縮';
            if (panel.dataset.view === 'targets') renderTargets(changedBox);
            if (!palette.hidden) this.positionShiftPhotoComparePickerPalette();
        };
        const refreshFixed = (recount = true, changedBox = null) => {
            const previewing = copied && trying && !comparing;
            if (!previewing) clearTrial();
            if (fixed) {
                const { hit, source, excluded } = fixed;
                const { color } = context.directColor;
                if (inBatch()) {
                    if (!fixed.parts) fixed.parts = batchParts(this, overlay, hit, source);
                    if (recount) {
                        fixed.byOwner = new Map();
                        fixed.candidates = fixed.parts.filter(item => (inRange()
                            ? area?.inside.has(item.mark) || area?.removed.has(item.mark)
                            : scope.value === 'all' || item.wrap === hit.wrap) &&
                            matchesFilter(item, filter.value) && item.distance <= Number(tolerance.value));
                        fixed.matches = fixed.candidates.filter(item => item.photo ||
                            ((!inRange() || area?.marks.has(item.mark)) && !this.isShiftPhotoCompareMarkLocked(item.mark)));
                        for (const part of fixed.matches) {
                            const owner = part.photo || part.mark;
                            if (!fixed.byOwner.has(owner)) fixed.byOwner.set(owner, []);
                            fixed.byOwner.get(owner).push(part);
                        }
                    }
                    const included = fixed.matches.filter(part => !excluded.has(part));
                    fixed.excludedCount = fixed.matches.length - included.length;
                    fixed.hits = included.filter(part => part.original !== color);
                } else fixed.hits = source === color ? [] : [hit];
                if (!comparing) {
                    cancelTrial = previewParts(this, hit, fixed.hits, color);
                    if (!inBatch()) showCandidate(hit);
                }
            }
            updateReview(changedBox);
            if (previewing) syncTrialCopies();
            showGuides();
        };
        const discard = () => {
            releaseCompare();
            fixed = null;
            linked = editing = trying = false;
            skipped.clear();
            resetHistory();
            closePanel(false);
            chosenFields = null;
            setFormat(null);
            area = null;
            operation = 'new';
            choosing = false;
            if (scope.value === 'range') scope.value = 'local';
            guides.replaceChildren();
            mode = '';
            tolerance.value = '0';
            clearTrial();
            reset();
            updateReview();
        };
        const setMode = next => {
            if (mode === next) return discard();
            if (next === 'format' || mode === 'format') {
                const selection = (inRange() || choosing) && area;
                const paired = linked;
                discard();
                if (selection && (next === 'batch' || next === 'format')) {
                    area = selection;
                    linked = paired;
                    if (next === 'format') choosing = true;
                    else scope.value = 'range';
                }
            }
            reset();
            if (next === 'batch' && scope.value === 'range' && (filter.value === 'background' || fixed?.hit.photo)) {
                scope.value = 'local';
            }
            mode = next;
            indicator.hidden = true;
            refreshFixed();
        };
        const fix = hit => {
            if (!hit || hit.empty || hit.locked || !isEditable(context)) return;
            if (inRange() && !area?.marks.has(hit.mark)) return;
            const source = readInk(this, hit).current?.toLowerCase();
            if (!source) return;
            reset();
            if (!mode) mode = 'pin';
            fixed = { hit, source, excluded: new Set() };
            palette.scrollTop = 0;
            refreshFixed();
        };
        const commit = () => {
            if (!fixed || comparing || confirm.disabled) return;
            const { hits, source } = fixed;
            const { color } = context.directColor;
            discard();
            if (paint(this, hits, color, source)) {
                this.rememberShiftPhotoComparePaletteColor(color);
                choose(color);
                renderMini();
                this.showShiftPhotoCompareActionMessage(hits.length + 'か所の色を変更しました。');
            } else this.showShiftPhotoCompareActionMessage('対象が変わりました。もう一度選択してください。');
        };
        // Selection edits are local to this conversion. The document receives
        // one undo entry only after the final paint or format action.
        const rangeState = () => ({
            area, linked, skipped: [...skipped], excluded: [...(fixed?.excluded || [])]
        });
        const checkpoint = () => {
            past.push(rangeState());
            if (past.length > 60) past.shift();
            future.length = 0;
        };
        const resetHistory = () => { past.length = future.length = 0; };
        const restoreRange = redo => {
            const from = redo ? future : past;
            if (!from.length || comparing) return;
            reset();
            (redo ? past : future).push(rangeState());
            const state = from.pop();
            area = state.area;
            linked = state.linked;
            skipped.clear();
            state.skipped.forEach(mark => skipped.add(mark));
            if (fixed) fixed.excluded = new Set(state.excluded);
            refreshFixed();
        };
        const changeArea = (next, changedBox) => {
            if (next === area) return;
            checkpoint();
            area = next;
            refreshFixed(true, changedBox);
        };
        const toggleMark = (mark, changedBox) => {
            const overrides = new Map(area?.overrides);
            overrides.set(mark, !area?.marks.has(mark));
            changeArea(selectedArea(this, area?.frames || [], overrides), changedBox);
        };
        const setAdjustment = value => {
            reset();
            editing = value;
            if (value) guideButton.setAttribute('aria-pressed', 'true');
            updateReview();
            showGuides();
        };
        undoArea.addEventListener('click', () => restoreRange(false), { signal });
        redoArea.addEventListener('click', () => restoreRange(true), { signal });
        editArea.addEventListener('click', () => setAdjustment(!editing), { signal });
        linkAreas.addEventListener('click', () => {
            reset();
            checkpoint();
            linked = !linked;
            if (area) {
                const frames = area.frames.map(f => {
                    const rect = screenFrame(f, areaBox(this, grid, f.photos[0]));
                    const home = f.home || this.findShiftPhotoCompareImageWrapAtPoint(
                        (rect.left + rect.right) / 2, (rect.top + rect.bottom) / 2);
                    return createFrame(this, overlay, grid, rect, f.operation, home, linked) || f;
                });
                area = selectedArea(this, frames, area.overrides);
            }
            refreshFixed();
        }, { signal });
        const replaceFrame = (index, frame) => {
            const frames = area.frames.slice();
            if (frame) frames[index] = measureFrame(this, overlay, grid, frame);
            else frames.splice(index, 1);
            changeArea(frames.length || area.overrides.size ? selectedArea(this, frames, area.overrides) : null);
        };
        const controlFor = node => {
            const button = node.closest?.('[data-handle]');
            if (!button || !guides.contains(button) || !editing) return null;
            const { frame, side } = button.parentElement.dataset;
            const base = area.frames[Number(frame)];
            return { index: Number(frame), side, handle: button.dataset.handle, base,
                box: areaBox(this, grid, base.photos[Number(side)]) };
        };
        const moveFrame = event => {
            const { index, box, handle, base } = press.control;
            const frame = adjustFrame(base, box, handle, event.clientX - press.x, event.clientY - press.y);
            for (const node of guides.querySelectorAll('[data-frame="' + index + '"]')) {
                const box = areaBox(this, grid, frame.photos[Number(node.dataset.side)]);
                placeRect(node, screenFrame(frame, box));
            }
            return frame;
        };
        pin.addEventListener('click', () => setMode('pin'), { signal });
        batch.addEventListener('click', () => setMode('batch'), { signal });
        format.addEventListener('click', () => setMode('format'), { signal });
        resample.addEventListener('click', () => {
            reset();
            trying = false;
            setFormat(null);
            refreshFixed();
        }, { signal });
        rangeTools.addEventListener('click', event => {
            const button = event.target.closest('button[data-area]');
            if (!button || button.disabled) return;
            reset();
            operation = button.dataset.area;
            setAdjustment(false);
            if (event.detail) button.blur();
        }, { signal });
        formatRange.addEventListener('click', () => {
            reset();
            choosing = !choosing;
            refreshFixed();
        }, { signal });
        paste.addEventListener('click', () => {
            reset();
            clearTrial();
            const current = selectionPlans();
            if (current.length === plans.length && current.every((p, i) => p.hit.mark === plans[i].hit.mark) &&
                applyFormats(this, current)) {
                trying = editing = false;
                resetHistory();
                this.showShiftPhotoCompareActionMessage(current.length + '件に書式を反映しました。');
            } else this.showShiftPhotoCompareActionMessage('対象が変わりました。もう一度確認してください。');
            refreshFixed();
        }, { signal });
        // A fast marquee can suppress the next synthetic click on touch screens.
        // Handle a clean tap once, leaving scrolling and multi-touch to the browser.
        let tap = null;
        review.addEventListener('touchstart', e => {
            const button = e.target.closest('.photo-direct-range button, .photo-direct-format-actions button, ' +
                '.photo-area-actions button, .photo-change-list, .photo-format-trial');
            const touch = e.touches[0];
            tap = button && !button.disabled && e.touches.length === 1
                ? { button, x: touch.clientX, y: touch.clientY } : null;
        }, { signal, passive: true });
        review.addEventListener('touchmove', e => {
            const touch = e.touches[0];
            if (tap && (e.touches.length !== 1 || Math.hypot(touch.clientX - tap.x, touch.clientY - tap.y) > 9)) tap = null;
        }, { signal, passive: true });
        review.addEventListener('touchcancel', () => { tap = null; }, { signal });
        review.addEventListener('touchend', e => {
            const button = tap?.button;
            tap = null;
            if (!button || e.touches.length || !e.cancelable) return;
            const touch = e.changedTouches[0];
            e.preventDefault();
            if (inBox(button.getBoundingClientRect(), touch.clientX, touch.clientY)) button.click();
        }, { signal, passive: false });
        fields.addEventListener('click', event => {
            const button = event.target.closest('button');
            if (!copied || !button || button === fieldToggle) return;
            const chosen = copied.fields;
            const key = button.dataset.field;
            if (button === allFields) {
                if (chosen.size === sourceRow.childElementCount) chosen.clear();
                else for (const part of sourceRow.children) chosen.add(part.dataset.field);
            } else if (key) {
                if (!chosen.delete(key)) chosen.add(key);
            }
            // Taking another sample must not silently turn every field on.
            chosenFields = chosen.size === sourceRow.childElementCount ? null : new Set(chosen);
            reset();
            refreshFixed();
            if (event.detail) button.blur();
        }, { signal });
        finishFormat.addEventListener('click', discard, { signal });
        actions.querySelector('.photo-direct-cancel').addEventListener('click', discard, { signal });
        confirm.addEventListener('click', commit, { signal });
        filter.addEventListener('change', () => {
            reset();
            if (fixed && !inBatch() && !matchesFilter(fixed.hit, filter.value)) fixed = null;
            refreshFixed();
            filter.blur();
        }, { signal });
        scope.addEventListener('change', () => {
            reset();
            if (inRange() && palette.parentElement.clientWidth <= 560) fold(true);
            refreshFixed();
            scope.blur();
        }, { signal });
        guideButton.addEventListener('click', event => {
            guideButton.setAttribute('aria-pressed', String(guideButton.getAttribute('aria-pressed') !== 'true'));
            setAdjustment(false);
            if (event.detail) guideButton.blur();
        }, { signal });
        tolerance.addEventListener('input', () => refreshFixed(), { signal });
        exact.addEventListener('click', () => {
            tolerance.value = '0';
            refreshFixed();
        }, { signal });
        includeAll.addEventListener('click', () => {
            if (inRange() && fixed?.excluded.size) checkpoint();
            fixed?.excluded.clear();
            refreshFixed(false);
        }, { signal });
        fieldToggle.addEventListener('click', () => {
            fieldsOpen = sourceRow.hidden;
            updateReview();
        }, { signal });
        smallScreen.addEventListener('change', () => { if (copied) updateReview(); }, { signal });
        trial.addEventListener('click', () => {
            reset();
            trying = !trying;
            refreshFixed();
        }, { signal });
        // Holding either compare button suspends just the visual overrides.
        const compare = (button, token) => {
            if (button.disabled || comparing) return;
            comparing = { button, token };
            reset();
            clearTrial();
            guides.replaceChildren();
            indicator.hidden = true;
            button.setAttribute('aria-pressed', 'true');
            (button.querySelector('span') || button).textContent = '変更前';
        };
        const releaseCompare = () => {
            if (!comparing) return;
            const { button } = comparing;
            comparing = null;
            button.setAttribute('aria-pressed', 'false');
            (button.querySelector('span') || button).textContent = '長押し比較';
        };
        const resume = () => {
            if (!comparing) return;
            releaseCompare();
            refreshFixed(false);
        };
        for (const button of [before, original]) {
            button.addEventListener('pointerdown', e => {
                if (!e.isPrimary || e.button !== 0 || comparing || button.disabled) return;
                e.preventDefault();
                button.setPointerCapture(e.pointerId);
                compare(button, e.pointerId);
            }, { signal });
            for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
                button.addEventListener(type, e => { if (comparing?.token === e.pointerId) resume(); }, { signal });
            }
            button.addEventListener('contextmenu', e => e.preventDefault(), { signal });
            button.addEventListener('keydown', e => {
                if (![' ', 'Enter'].includes(e.key)) return;
                e.preventDefault();
                if (!e.repeat) compare(button, 'keyboard');
            }, { signal });
            button.addEventListener('keyup', e => {
                if (comparing?.token === 'keyboard' && [' ', 'Enter'].includes(e.key)) resume();
            }, { signal });
            button.addEventListener('blur', () => { if (comparing?.token === 'keyboard') resume(); }, { signal });
        }
        window.addEventListener('blur', resume, { signal });
        document.addEventListener('visibilitychange', () => { if (document.hidden) resume(); }, { signal });
        const radiusAt = event => mode === 'format' || snap.getAttribute('aria-pressed') !== 'true'
            ? 0 : event.pointerType === 'touch' ? 7 : 4;
        const optionsAt = event => {
            const options = choicesAt(this, overlay, ctx, event.clientX, event.clientY,
                mode === 'format' ? '' : filter.value, radiusAt(event));
            if (inBatch() || inRange() || mode === 'format') {
                const direct = options.items[options.index];
                const seen = new Set();
                options.items = options.items.filter(item => {
                    if (inRange() && !area?.marks.has(item.mark)) return false;
                    const key = inBatch() ? batchEntry(this, fixed, item)
                        : mode === 'format' ? readFormat(this, item) && item.mark : item;
                    if (!key || seen.has(key)) return false;
                    seen.add(key);
                    return true;
                });
                options.index = options.items.indexOf(direct);
            }
            return options;
        };
        const pickAt = event => {
            if (selected()) return selected();
            if (inBatch() || inRange() || (filter.value && mode !== 'format')) {
                const options = optionsAt(event);
                return options.items[options.index] || (options.items.length ? { empty: true, label: '候補あり' } : null);
            }
            const direct = findTarget(this, overlay, ctx, event.clientX, event.clientY, null, radiusAt(event));
            if (mode === 'format' && (direct?.empty || direct?.photo)) {
                return optionsAt(event).items[0] || direct;
            }
            return direct;
        };
        const preview = (event, committed = false) => {
            const { clientX: x, clientY: y } = event;
            cursor = event;
            // Tolerate a small movement as the mouse button is pressed.
            if (cycle && list.panel.hidden && (Math.hypot(x - cycle.x, y - cycle.y) > 5 || !onSurface(event))) clearChoice();
            const hit = pickAt(event);
            const styling = mode === 'format';
            if (!hit || (hit.mark && (!hit.mark.isConnected || this.isShiftPhotoCompareMarkLocked(hit.mark))) ||
                (styling && !hit.empty && !hit.locked && !readFormat(this, hit))) {
                clearChoice();
                if (fixed && !inBatch()) showCandidate(fixed.hit);
                tip.hidden = true;
                return null;
            }
            const entry = inBatch() && batchEntry(this, fixed, hit);
            const omitted = !!entry && fixed.excluded.has(entry);
            const color = (styling && hit.mark ? readInk(this, hit).current : omitted ? entry.original : null)
                || context.directColor.color;
            const canPreview = !committed && (hit.mark || (hit.photo && (press || cycle)));
            if (!canPreview) clearPreview();
            else if (!samePart(previewed, hit) || previewed.color !== color || previewed.cycle !== cycle) {
                clearPreview();
                previewed = { ...hit, color, cycle };
                const undo = previewParts(this, hit, entry || styling ? [] : [hit], color, !!cycle);
                const plan = copied && formatPlan(this, copied, hit);
                const cancelFormat = plan && !trying && previewFormat(this, plan);
                previewed.plan = plan;
                cancelPreview = () => { cancelFormat?.(); undo(); };
            }
            if (cycle ? shown !== hit : !samePart(shown, hit) || shown.label !== hit.label || !!shown.snap !== !!hit.snap) {
                shown = hit;
                tip.classList.toggle('has-choice', !!(hit.mark || hit.photo));
                tip.classList.toggle('is-excluded', omitted);
                indicator.classList.toggle('is-excluded', omitted);
                if (hit.locked || hit.empty) {
                    tip.textContent = hit.empty ? hit.label + '　Tabで候補を選択' : hit.label;
                } else {
                    if (entry) {
                        tip.textContent = partName(this, hit) + (omitted ? ' ・ 押して復帰' : ' ・ 押して除外');
                    } else if (styling) {
                        const action = !copied ? '書式を取得' : hit.mark === copied.mark ? 'コピー元'
                            : !copied.fields.size ? '項目を選択' : !previewed?.plan ? '変更なし'
                            : choosing ? area?.marks.has(hit.mark) ? '押して除外' : '押して追加'
                            : '試し表示・押して書式を反映';
                        tip.textContent = partName(this, hit).split(' ・ ')[0] + ' ・ ' + action;
                        if (previewed?.plan) tip.append(showDifferences(formatDifferences(previewed.plan, copied), 3));
                    } else {
                        const original = readInk(this, hit).current;
                        const sample = document.createElement('i');
                        sample.className = 'photo-direct-sample';
                        sample.style.setProperty('--current-ink', original || 'transparent');
                        sample.append(document.createElement('b'));
                        sample.setAttribute('role', 'img');
                        sample.setAttribute('aria-label', (original || '無色') + ' から ' + color + ' へ');
                        tip.replaceChildren(sample, cycle ? partName(this, hit) : hit.label);
                    }
                    if (styling || cycle) showCandidate(hit);
                    if (hit.snap && !cycle) {
                        const badge = document.createElement('span');
                        badge.textContent = '吸着';
                        tip.append(badge);
                    }
                    if (cycle) {
                        if (!list.panel.hidden) list.select(cycle.index);
                        const count = document.createElement('span');
                        count.textContent = (cycle.index + 1) + '/' + cycle.items.length;
                        tip.append(count);
                    }
                    if (!committed && hit.front?.length) tip.append(' ・ 手前を透過中');
                }
            }
            tip.classList.toggle('has-format', !!previewed?.plan);
            tip.classList.toggle('is-locked', !!(hit.locked || hit.empty));
            tip.hidden = !list.panel.hidden;
            const gap = event.pointerType === 'touch' ? 58 : 16;
            const w = tip.offsetWidth, h = tip.offsetHeight;
            const left = Math.max(5, Math.min(innerWidth - w - 5, x - w / 2));
            const target = previewed?.plan && !indicator.hidden && indicator.getBoundingClientRect();
            const around = target && target.height < innerHeight * 0.45;
            const aboveY = around ? Math.min(y - gap, target.top - 9) : y - gap;
            const belowY = around ? Math.max(y + gap, target.bottom + 9) : y + gap;
            const below = aboveY < h + 5 && belowY + h + 5 <= innerHeight;
            tip.classList.toggle('below', below);
            tip.style.setProperty('--tip-x', Math.max(6, Math.min(w - 14, x - left - 5)) + 'px');
            tip.style.left = left + 'px';
            tip.style.top = Math.max(5, below ? belowY : aboveY - h) + 'px';
            loupe.show(hit, x, y, color, [[list.panel, 300], [tip, 120], [indicator, 8], [palette, 6]], cycle, previewed?.plan);
            return hit;
        };
        const apply = event => {
            const hit = preview(event);
            if (!hit || hit.empty || hit.locked) return;
            if (mode === 'format') {
                if (!copied) setFormat(readFormat(this, hit));
                else {
                    clearPreview();
                    const plan = formatPlan(this, copied, hit);
                    if (plan && choosing) {
                        reset();
                        toggleMark(hit.mark);
                        return;
                    } else if (plan && applyFormats(this, [plan])) {
                        resetHistory();
                        this.showShiftPhotoCompareActionMessage('書式を反映しました。続けて別の図形を選べます。');
                    }
                }
                reset();
                refreshFixed();
                return;
            }
            if (inBatch()) {
                const entry = batchEntry(this, fixed, hit);
                if (!entry) return;
                if (inRange()) checkpoint();
                if (fixed.excluded.has(entry)) fixed.excluded.delete(entry);
                else fixed.excluded.add(entry);
                refreshFixed(false);
                if (!list.panel.hidden || event.pointerType === 'touch') reset();
                else {
                    shown = null;
                    preview(event);
                }
                return;
            }
            if (mode) return fix(hit);
            const { color } = context.directColor;
            clearPreview();
            if (paint(this, [hit], color)) {
                this.rememberShiftPhotoComparePaletteColor(color);
                choose(color);
                renderMini();
                if (list.panel.hidden && event.pointerType !== 'touch') {
                    shown = null;
                    loupe.hide();
                    preview(event, true);
                }
            }
        };
        const openList = () => {
            if (!press || !cursor || !isEditable(context) || !onSurface(cursor)) return;
            const options = cycle || optionsAt(cursor);
            if (!options.items.length) return;
            cancelAnimationFrame(frame);
            cycle = options;
            if (cycle.index < 0) cycle.index = 0;
            showCandidate(selected());
            list.show(cycle, context.directColor.color, [[indicator, 12], [palette, 5]], mode);
            preview(cursor);
        };
        const consume = e => { e.preventDefault(); e.stopImmediatePropagation(); };
        window.addEventListener('keydown', e => {
            if (e.isComposing || e.target.closest?.('.photo-direct-panel input[type="text"]')) return;
            if ((e.ctrlKey || e.metaKey) && ['z', 'y'].includes(e.key.toLowerCase())) {
                if (usingArea() && (past.length || future.length || press?.dragging)) {
                    consume(e);
                    if (press?.dragging) reset();
                    else if (!e.repeat) restoreRange(e.shiftKey || e.key.toLowerCase() === 'y');
                    return;
                }
                discard();
                return;
            }
            if (press?.dragging || !panel.hidden) return;
            const control = controlFor(e.target);
            if (control) {
                const { index, side, box, handle, base } = control;
                if (e.key === 'Delete' || e.key === 'Backspace') {
                    consume(e);
                    if (!e.repeat) replaceFrame(index, null);
                } else if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) {
                    consume(e);
                    const step = e.shiftKey ? 10 : 1;
                    const x = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
                    const y = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
                    replaceFrame(index, adjustFrame(base, box, handle, x, y));
                    guides.querySelector('[data-frame="' + index + '"][data-side="' + side + '"] [data-handle="' + handle + '"]')
                        ?.focus({ preventScroll: true });
                }
                return;
            }
            if (e.target.closest?.('.photo-area-actions, .photo-direct-inspect, .photo-format-library, .photo-palette-stow')) return;
            if (fixed && e.target.closest?.('.photo-direct-before, .photo-direct-mini, .photo-direct-include-all, .photo-direct-exact, .photo-direct-guides, .photo-direct-snap, .photo-direct-range')) return;
            if (comparing) return;
            if (fixed && !(inBatch() && cursor && (e.key === 'Tab' || cycle))) {
                if (e.key === 'Enter' && !e.isComposing && !e.defaultPrevented && !e.ctrlKey && !e.altKey && !e.metaKey &&
                    !e.target.closest?.('select, input, .photo-direct-cancel, .shift-photo-compare-picker-swatch')) {
                    consume(e);
                    if (!e.repeat) commit();
                }
                return;
            }
            const inList = !list.panel.hidden;
            if (!cursor || e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey ||
                !isEditable(context) || (!inList && !onSurface(cursor)) ||
                (e.target !== input && e.target.closest?.('textarea, select, input, [contenteditable="true"], dialog'))) return;
            if (e.key.toLowerCase() === 'f' && !press && !fixed && mode !== 'format' && (shown?.mark || shown?.photo)) {
                consume(e);
                if (!e.repeat) fix(shown);
                return;
            }
            if (e.key === 'Enter') {
                if ((!cycle && !mode) || press) return;
                consume(e);
                if (!e.repeat) {
                    apply(cursor);
                    if (inList && !fixed) reset();
                }
                return;
            }
            if (e.key !== 'Tab' && !(inList && ['ArrowDown', 'ArrowUp'].includes(e.key))) return;
            const options = cycle || optionsAt(cursor);
            const n = options.items.length;
            // Native Tab still moves focus when there is nothing else to select.
            if (!n || (!cycle && n === 1 && options.index === 0)) { reset(); return; }
            consume(e);
            cancelAnimationFrame(frame);
            clearTimeout(timer);
            cycle = options;
            const back = e.key === 'ArrowUp' || (e.key === 'Tab' && e.shiftKey);
            cycle.index = cycle.index === -1 ? (back ? n - 1 : 0) : (cycle.index + (back ? -1 : 1) + n) % n;
            preview(cursor);
        }, capture);
        const tools = '.shift-photo-compare-markbar, .image-edit-toolbar-tabs, .photo-selection-strip, ' +
            '.image-edit-common-tools :is(.shift-photo-compare-move, .shift-photo-compare-select-range, .shift-photo-compare-clear)';
        // A keyboard activation can switch tools without a pointerdown.
        overlay.addEventListener('click', e => {
            if (!e.detail && e.target.closest(tools)) stop();
        }, capture);
        // Freeze the operation on pointerdown. Cancelled drags leave the
        // previous set intact, including explicit exclusions of individual inks.
        const dragArea = e => {
            const r = grid.getBoundingClientRect();
            const end = { x: Math.min(r.right, Math.max(r.left, e.clientX)),
                y: Math.min(r.bottom, Math.max(r.top, e.clientY)) };
            if (!press.dragging) {
                clearTimeout(timer);
                cancelAnimationFrame(frame);
                clearChoice();
                cursor = null;
                tip.hidden = true;
                guides.hidden = press.operation === 'new';
                marquee.dataset.area = press.operation;
                press.dragging = true;
            }
            const rect = this.getShiftPhotoCompareRangeRect(press, end);
            placeRect(marquee, rect);
            marquee.hidden = false;
            return rect;
        };
        window.addEventListener('pointerdown', e => {
            if (list.panel.contains(e.target)) return;
            if (comparing) return;
            const control = controlFor(e.target);
            if (control) {
                consume(e);
                if (e.button !== 0 || !e.isPrimary || press) return;
                reset();
                press = { id: e.pointerId, surface: e.target, control, x: e.clientX, y: e.clientY, dragging: true };
                e.target.setPointerCapture(e.pointerId);
                return;
            }
            if (palette.contains(e.target) || (palette.classList.contains('is-stowed') &&
                e.target.closest?.('#shift-photo-compare-palette-toggle'))) {
                if (cursor || cycle) reset();
                return;
            }
            const wrap = e.target.closest?.(surface);
            if (!wrap || !overlay.contains(wrap)) {
                if (fixed) discard();
                else reset();
                if (overlay.contains(e.target) && e.target.closest?.(tools)) stop();
                return;
            }
            consume(e);
            if (editing) { setAdjustment(false); return; }
            if (!panel.hidden && !palette.classList.contains('is-stowed')) { closePanel(); return; }
            if (trying && !choosing) {
                this.showShiftPhotoCompareActionMessage('一括プレビュー中です。貼り付けを確定するか、試し表示を終了してください。');
                return;
            }
            if ((fixed && !inBatch()) || dismissList()) return;
            if (e.button !== 0 || !e.isPrimary || press) return;
            release();
            const op = e.ctrlKey || e.metaKey ? 'remove' : e.shiftKey ? 'add' : operation;
            press = { id: e.pointerId, surface: wrap, x: e.clientX, y: e.clientY,
                home: this.findShiftPhotoCompareImageWrapAtPoint(e.clientX, e.clientY),
                operation: op };
            wrap.setPointerCapture(e.pointerId);
            if (inRange() && !area) return;
            preview(e);
            timer = setTimeout(openList, 460);
        }, capture);
        window.addEventListener('pointermove', e => {
            if (press?.control) {
                if (press.id === e.pointerId) { consume(e); moveFrame(e); }
                return;
            }
            if (editing || (trying && !choosing) || (!panel.hidden && !palette.classList.contains('is-stowed'))) return;
            if (!e.isPrimary || !list.panel.hidden || comparing || (fixed && !inBatch())) return;
            if (!press && !e.target.closest?.(surface)) {
                if (cursor || cycle) reset();
                return;
            }
            e.stopImmediatePropagation();
            cursor = e;
            if (press && (inRange() || copied) && (press.dragging ||
                Math.hypot(e.clientX - press.x, e.clientY - press.y) > (e.pointerType === 'touch' ? 9 : 5))) {
                dragArea(e);
                return;
            }
            if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > (e.pointerType === 'touch' ? 10 : 6)) {
                clearTimeout(timer);
            }
            if (cycle && Math.hypot(e.clientX - cycle.x, e.clientY - cycle.y) > 5) clearChoice();
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => preview(e));
        }, capture);
        window.addEventListener('pointerup', e => {
            if (press?.id !== e.pointerId) return;
            consume(e);
            if (press.control) {
                const { index } = press.control;
                const moved = Math.hypot(press.x - e.clientX, press.y - e.clientY) > 1;
                const adjusted = moveFrame(e);
                release();
                if (moved) replaceFrame(index, adjusted);
                return;
            }
            if ((inRange() || copied) && list.panel.hidden && (press.dragging ||
                Math.hypot(e.clientX - press.x, e.clientY - press.y) > (e.pointerType === 'touch' ? 9 : 5))) {
                const rect = dragArea(e);
                const { operation: op, home } = press;
                reset();
                if (rect.right - rect.left >= 4 && rect.bottom - rect.top >= 4) {
                    const next = captureArea(this, overlay, grid, rect, area, op, home, linked && usingArea());
                    if (copied && next !== area) choosing = true;
                    changeArea(next);
                }
                return;
            }
            release();
            if (!list.panel.hidden) return;
            apply(e);
            if (!fixed && e.pointerType === 'touch') {
                cursor = null;
                clearChoice();
                timer = setTimeout(() => { tip.hidden = true; }, 800);
            }
        }, capture);
        window.addEventListener('pointercancel', e => {
            if (press?.id !== e.pointerId) return;
            if (list.panel.hidden) reset();
            else release();
        }, capture);
        // A touch tap can emit both touch and compatibility mouse leave events.
        // A pinned list must survive either one.
        document.documentElement.addEventListener('pointerleave', e => {
            if (list.panel.hidden && e.pointerType === 'mouse' && cursor?.pointerType === 'mouse') reset();
        }, { signal });
        // Native colour inputs move focus out of the window while open.
        window.addEventListener('lostpointercapture', e => {
            if (e.pointerId === press?.id && press.dragging) reset();
        }, capture);
        window.addEventListener('blur', () => { if (!fixed || press) reset(); }, { signal });
        const reposition = () => {
            if (comparing) return;
            reset();
            if (mode === 'batch' || choosingTargets()) showGuides();
        };
        window.addEventListener('resize', reposition, { signal });
        window.addEventListener('scroll', e => {
            if (!list.panel.contains(e.target) && !palette.contains(e.target)) reposition();
        }, capture);
        for (const type of ['click', 'dblclick', 'contextmenu']) {
            window.addEventListener(type, e => {
                if (!e.target.closest?.(surface) || !overlay.contains(e.target)) return;
                consume(e);
                if (type === 'contextmenu' && list.panel.hidden && e.pointerType !== 'touch' && cursor?.pointerType !== 'touch') stop();
            }, capture);
        }
    };
})();
