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

    // Render just the pointer pixel. Channels encode the face and the two strokes
    // separately, so even identical colours and holes in glyphs are unambiguous.
    function textHit(ctx, mark, x, y, cell = null, fragment = null) {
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
        ctx.clearRect(0, 0, 1, 1);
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
            if (!inBox(r, x, y, inner + outer + 3)) return;
            const scale = window.devicePixelRatio || 1;
            ctx.setTransform(matrix.a * scale, matrix.b * scale, matrix.c * scale, matrix.d * scale,
                (r.left + r.width / 2 - x) * scale + 0.5, (r.top + r.height / 2 - y) * scale + 0.5);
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
            if (data.hasPartialTextColor === '1' && faceIndex < 0 && ctx.getImageData(0, 0, 1, 1).data[0] >= 128) {
                faceIndex = offset;
            }
        };
        if (cell) cellFragments(el, font, matrix, draw);
        else eachTextFragment(el, draw);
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
        if (!gradient.enabled) return { photo, label: '背景' };
        const cx = gradient.centerX / 100, cy = gradient.centerY / 100;
        const t = gradient.type === 'radial'
            ? Math.hypot((u - cx) * 1.6, v - cy) / Math.hypot(Math.max(cx, 1 - cx) * 1.6, Math.max(cy, 1 - cy))
            : { horizontal: u, vertical: v, diagonal: (u + v) / 2, diagonalReverse: (1 - u + v) / 2 }[gradient.direction];
        return { photo, end: t > 0.5, label: t > 0.5 ? '背景の終了色' : '背景の開始色' };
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
        const pad = 10 / Math.max(0.05, Math.min(Number(mark.dataset.stretch) || 1, Number(mark.dataset.stretchY) || 1));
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
                    const transform = region.getScreenCTM();
                    if (!transform || !region.isPointInFill(new DOMPoint(x, y).matrixTransform(transform.inverse()))) continue;
                    parts.push({ ...target('color', '塗り'), region: Number(region.dataset.regionIndex) });
                }
            }
        }
        if (!hit) return parts;
        const current = parts.findIndex(part => part.key === hit.key && part.region === hit.region && part.cell === hit.cell);
        if (current < 0) return [hit, ...parts];
        return [hit, ...parts.slice(current + 1), ...parts.slice(0, current)];
    }

    function findTarget(app, overlay, ctx, x, y, layers = null) {
        // Pointer coordinates are CSS pixels. Sample the centre of the physical pixel.
        const scale = window.devicePixelRatio || 1;
        x = (Math.floor(x * scale) + 0.5) / scale;
        y = (Math.floor(y * scale) + 0.5) / scale;
        const top = document.elementFromPoint(x, y);
        if (!top?.closest(surface) || !overlay.contains(top)) return null;
        const photo = app.findShiftPhotoCompareImageWrapAtPoint(x, y);
        const global = overlay.querySelector('.shift-photo-compare-global-layer');
        let first = null, nearby = false;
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
                if (style.visibility !== 'visible' || style.opacity === '0') continue;
                const fragment = layers && d.hasPartialTextColor === '1' ? {} : null;
                const hit = markHit(ctx, mark, x, y, fragment);
                if (hit?.blocked) return first;
                const locked = app.isShiftPhotoCompareMarkLocked(mark);
                if (hit && !first) {
                    first = locked ? { locked: true, label: 'ロック中' } : { ...hit, mark, wrap };
                    if (!layers) return first;
                }
                if (locked || (!hit && !nearMark(mark, x, y))) continue;
                nearby = true;
                if (layers) layers.push({ mark, wrap, hit, parts: partsFor(mark, hit, fragment, x, y) });
            }
        }
        return first || (photo && backgroundHit(app, photo, x, y)) || (nearby ? { empty: true, label: '無色' } : null);
    }

    function choicesAt(app, overlay, ctx, x, y) {
        const layers = [];
        const direct = findTarget(app, overlay, ctx, x, y, layers);
        const items = [];
        // Visit the ink directly under the cursor front to back first, then
        // other parts of those objects and nearby marks (including hollow ones).
        if (direct?.photo) items.push(direct);
        for (const { mark, wrap, hit } of layers) {
            if (hit) items.push({ ...hit, mark, wrap });
        }
        for (const { mark, wrap, hit, parts } of layers) {
            if (!hit) continue;
            for (const part of parts) {
                if (part !== hit) items.push({ ...part, mark, wrap });
            }
        }
        for (const { mark, wrap, hit, parts } of layers) {
            if (!hit) for (const part of parts) items.push({ ...part, mark, wrap });
        }
        return { x, y, items, index: direct?.mark || direct?.photo ? 0 : -1 };
    }

    // Use the same resolved colour for the preview swatch and the edit.
    function readInk(app, hit) {
        const { mark, key, photo } = hit;
        if (photo) {
            const gradient = app.normalizeShiftPhotoCompareBlankGradient(photo.blankBaseGradient);
            const base = photo.blankBaseColor || '#ffffff';
            return { current: hit.end ? gradient.color : base, base, gradient };
        }
        const d = mark.dataset;
        let values, item, run;
        if (hit.cell != null) {
            values = app.normalizeShiftPhotoCompareTableCells(d.tableCells, d.tableRows, d.tableCols);
            item = values[hit.cell];
        } else if (hit.region != null) {
            const points = app.parseShiftPhotoCompareFreehandPoints(d.points);
            values = app.reconcileShiftPhotoComparePolylineRegionFills(points, d.polylineRegionFills, {
                enabled: d.polylineFill === '1', color: d.polylineFillColor, pattern: d.polylineFillPattern,
                patternScale: d.polylineFillPatternScale, opacity: d.polylineFillOpacity
            });
            item = values[hit.region];
        } else if (hit.faceIndex != null) {
            values = app.normalizeShiftPhotoCompareTextColorRuns(d.textColorRuns, d.text.length);
            run = values.find(r => r.start <= hit.faceIndex && r.end > hit.faceIndex);
            item = run || d;
        } else item = d;
        return { current: run ? run.color : item?.[key], values, item, run };
    }

    function paint(app, hit, color) {
        if (!hit || hit.locked || hit.empty || !isEditable(app._shiftPhotoCompareContext)) return false;
        const { mark, key, photo } = hit;
        if (!photo && (!mark?.isConnected || app.isShiftPhotoCompareMarkLocked(mark))) return false;
        const { current, base, gradient, item, values, run } = readInk(app, hit);
        if (current?.toLowerCase() === color) return false;
        if (photo) {
            if (hit.end) gradient.color = color;
            app.setShiftPhotoCompareBlankBackground({ color: hit.end ? base : color, gradient, targetPhoto: photo });
            app.autoSaveShiftNotebook(true);
            return true;
        }
        if (!item) return false;
        const d = mark.dataset;
        const before = app.getShiftPhotoCompareSnapshot();
        if (hit.cell != null) {
            item[key] = color;
            d.tableCells = JSON.stringify(values);
            app.refreshShiftPhotoCompareTableLayout(mark);
        } else if (hit.region != null) {
            item.color = color;
            d.polylineRegionFills = JSON.stringify(values);
            app.refreshShiftPhotoComparePolylineRegions(mark);
        } else if (run) {
            run.color = color;
            d.textColorRuns = JSON.stringify(values);
            app.updateShiftPhotoCompareRichTextColorMirror(mark);
            app.persistCurrentShiftPhotoCompareMarkPage(mark);
        } else {
            app.applyShiftPhotoCompareSettingsToMark(mark, { [key]: color });
        }
        app.commitPhotoSelectionEdit({ states: [hit] }, before);
        return true;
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
        overlay.append(indicator, tip);
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 1;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        const controller = new AbortController();
        const { signal } = controller;
        const capture = { signal, capture: true };
        let press = null, frame = 0, timer = 0, cursor = null, cycle = null, shown = null;
        const clearChoice = () => {
            cycle = null;
            shown = null;
            tip.classList.remove('has-choice');
            indicator.hidden = true;
        };
        const release = () => {
            if (press?.surface.hasPointerCapture(press.id)) press.surface.releasePointerCapture(press.id);
            press = null;
            cancelAnimationFrame(frame);
            clearTimeout(timer);
        };
        const reset = () => {
            release();
            clearChoice();
            cursor = null;
            tip.hidden = true;
        };
        const fold = value => {
            palette.classList.toggle('is-compact', value);
            compact.setAttribute('aria-expanded', String(!value));
            compact.textContent = value ? '色一覧' : 'たたむ';
            palette.scrollTop = 0;
            if (!palette.hidden) this.positionShiftPhotoComparePickerPalette();
        };
        const swatches = () => palette.querySelectorAll('.shift-photo-compare-picker-swatch');
        const choose = (color, touch = false) => {
            if (!/^#[0-9a-f]{6}$/i.test(color)) return;
            color = color.toLowerCase();
            context.directColor.color = color;
            input.value = color;
            output.textContent = color.toUpperCase();
            tip.style.setProperty('--direct-ink', color);
            swatches().forEach(node => node.setAttribute('aria-pressed', String(node.dataset.color === color)));
            if (touch) fold(true);
        };
        const stop = () => {
            controller.abort();
            reset();
            tip.remove();
            indicator.remove();
            delete context.directColor;
            overlay.classList.remove('photo-direct-active');
            toggle.setAttribute('aria-pressed', 'false');
            swatches().forEach(node => node.removeAttribute('aria-pressed'));
            this.updateShiftPhotoComparePaletteEyedropperState();
            this.updateShiftPhotoCompareModeHint();
            fold(false);
        };
        const initial = this.getShiftPhotoCompareCurrentApplyColor();
        context.directColor = { choose, stop };
        overlay.classList.add('photo-direct-active');
        toggle.setAttribute('aria-pressed', 'true');
        choose(initial);
        this.updateShiftPhotoComparePaletteEyedropperState();
        this.updateShiftPhotoCompareModeHint();
        fold(false);
        compact.addEventListener('click', () => fold(!palette.classList.contains('is-compact')), { signal });
        input.addEventListener('input', () => choose(input.value), { signal });

        const onSurface = e => {
            const el = document.elementFromPoint(e.clientX, e.clientY);
            return el?.closest(surface) && overlay.contains(el);
        };
        const selected = () => cycle?.items[cycle.index];
        const showCandidate = hit => {
            const { mark, wrap } = hit;
            if (!mark) { indicator.hidden = true; return; }
            const cell = hit.cell != null && mark.querySelector('.shift-photo-table-cell[data-cell-index="' + hit.cell + '"]');
            const region = hit.region != null && mark.querySelector('.shift-photo-polyline-region[data-region-index="' + hit.region + '"]');
            const glyphs = mark.dataset.mode === 'text' && textRange(mark);
            const part = cell || region || glyphs;
            const rect = part ? part.getBoundingClientRect() : this.getShiftPhotoCompareMarkVisualRect(mark);
            const bounds = wrap.getBoundingClientRect();
            const pad = 4 + (glyphs ? textOutlinePadding(mark.dataset) : 0);
            const left = Math.max(rect.left - pad, bounds.left), top = Math.max(rect.top - pad, bounds.top);
            const right = Math.min(rect.right + pad, bounds.right), bottom = Math.min(rect.bottom + pad, bounds.bottom);
            Object.assign(indicator.style, { left: left + 'px', top: top + 'px',
                width: Math.max(0, right - left) + 'px', height: Math.max(0, bottom - top) + 'px' });
            indicator.hidden = false;
        };
        const preview = event => {
            const { clientX: x, clientY: y } = event;
            cursor = event;
            // Tolerate a small movement as the mouse button is pressed.
            if (cycle && (Math.hypot(x - cycle.x, y - cycle.y) > 5 || !onSurface(event))) clearChoice();
            const hit = selected() || findTarget(this, overlay, ctx, x, y);
            if (!hit || (hit.mark && (!hit.mark.isConnected || this.isShiftPhotoCompareMarkLocked(hit.mark)))) {
                clearChoice();
                tip.hidden = true;
                return null;
            }
            if (cycle && shown !== hit) {
                shown = hit;
                showCandidate(hit);
                const before = readInk(this, hit).current;
                const sample = document.createElement('i');
                sample.className = 'photo-direct-sample';
                sample.style.setProperty('--current-ink', before || 'transparent');
                sample.textContent = '→';
                sample.setAttribute('role', 'img');
                sample.setAttribute('aria-label', (before || '無色') + ' から ' + context.directColor.color + ' へ');
                const name = hit.mark && this.getShiftPhotoCompareMarkLabel(hit.mark, Number(hit.mark.dataset.markListIndex) || 0)
                    .split(' ').slice(0, 2).join(' ');
                const count = document.createElement('span');
                count.textContent = (cycle.index + 1) + '/' + cycle.items.length;
                tip.classList.add('has-choice');
                tip.replaceChildren(sample, (name ? name + ' ・ ' : '') + hit.label, count);
            } else if (!cycle) {
                const label = hit.empty ? '無色　Tabで候補を選択' : hit.label;
                if (tip.textContent !== label) tip.textContent = label;
            }
            tip.classList.toggle('is-locked', !!(hit.locked || hit.empty));
            tip.hidden = false;
            const gap = event.pointerType === 'touch' ? 58 : 16;
            const w = tip.offsetWidth, h = tip.offsetHeight;
            const left = Math.max(5, Math.min(innerWidth - w - 5, x - w / 2));
            const below = y < h + gap + 5;
            tip.classList.toggle('below', below);
            tip.style.setProperty('--tip-x', Math.max(6, Math.min(w - 14, x - left - 5)) + 'px');
            tip.style.left = left + 'px';
            tip.style.top = (below ? y + gap : y - gap - h) + 'px';
            return hit;
        };
        const apply = event => {
            const hit = preview(event);
            const { color } = context.directColor;
            if (paint(this, hit, color)) {
                this.rememberShiftPhotoComparePaletteColor(color);
                choose(color);
                if (cycle) {
                    shown = null;
                    preview(event);
                }
            }
        };
        const consume = e => { e.preventDefault(); e.stopImmediatePropagation(); };
        window.addEventListener('keydown', e => {
            if ((e.ctrlKey || e.metaKey) && ['z', 'y'].includes(e.key.toLowerCase())) reset();
            if (!cursor || e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey ||
                !isEditable(context) || !['Tab', 'Enter'].includes(e.key) || !onSurface(cursor) ||
                (e.target !== input && e.target.closest?.('textarea, select, input, [contenteditable="true"], dialog'))) return;
            if (e.key === 'Enter') {
                if (!cycle || press) return;
                consume(e);
                if (!e.repeat) apply(cursor);
                return;
            }
            const options = cycle || choicesAt(this, overlay, ctx, cursor.clientX, cursor.clientY);
            const n = options.items.length;
            // Native Tab still moves focus when there is nothing else to select.
            if (!n || (!cycle && n === 1 && options.index === 0)) { reset(); return; }
            consume(e);
            cancelAnimationFrame(frame);
            cycle = options;
            cycle.index = cycle.index === -1 ? (e.shiftKey ? n - 1 : 0) : (cycle.index + (e.shiftKey ? -1 : 1) + n) % n;
            preview(cursor);
        }, capture);
        const tools = '.shift-photo-compare-markbar, .image-edit-toolbar-tabs, .photo-selection-strip, ' +
            '.image-edit-common-tools :is(.shift-photo-compare-move, .shift-photo-compare-select-range, .shift-photo-compare-clear)';
        // A keyboard activation can switch tools without a pointerdown.
        overlay.addEventListener('click', e => {
            if (!e.detail && e.target.closest(tools)) stop();
        }, capture);
        window.addEventListener('pointerdown', e => {
            const wrap = e.target.closest?.(surface);
            if (!wrap || !overlay.contains(wrap)) {
                reset();
                if (overlay.contains(e.target) && e.target.closest?.(tools)) stop();
                return;
            }
            consume(e);
            if (e.button !== 0 || !e.isPrimary || press) return;
            release();
            press = { id: e.pointerId, surface: wrap };
            wrap.setPointerCapture(e.pointerId);
            preview(e);
        }, capture);
        window.addEventListener('pointermove', e => {
            if (!e.isPrimary) return;
            if (!press && !e.target.closest?.(surface)) { reset(); return; }
            e.stopImmediatePropagation();
            cursor = e;
            if (cycle && Math.hypot(e.clientX - cycle.x, e.clientY - cycle.y) > 5) clearChoice();
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => preview(e));
        }, capture);
        window.addEventListener('pointerup', e => {
            if (press?.id !== e.pointerId) return;
            consume(e);
            release();
            apply(e);
            if (e.pointerType === 'touch') {
                cursor = null;
                clearChoice();
                timer = setTimeout(() => { tip.hidden = true; }, 800);
            }
        }, capture);
        window.addEventListener('pointercancel', reset, capture);
        document.documentElement.addEventListener('pointerleave', reset, { signal });
        window.addEventListener('blur', reset, { signal });
        window.addEventListener('resize', reset, { signal });
        window.addEventListener('scroll', reset, capture);
        for (const type of ['click', 'dblclick', 'contextmenu']) {
            window.addEventListener(type, e => {
                if (!e.target.closest?.(surface) || !overlay.contains(e.target)) return;
                consume(e);
                if (type === 'contextmenu' && e.pointerType !== 'touch') stop();
            }, capture);
        }
    };
})();
