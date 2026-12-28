(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
    const num = (v, fallback = 0) => v !== '' && v != null && Number.isFinite(+v) ? +v : fallback;
    const solid = ['circle', 'rect', 'triangle'];
    const lines = [...solid, 'arrow', 'dimension', 'xmark', 'freehand', 'polyline'];
    const id = value => typeof value === 'string' && /^[a-z0-9_-]{1,80}$/i.test(value);
    const color = value => /^#[0-9a-f]{6}$/i.test(value);
    const markSelector = '.shift-photo-compare-mark:not([data-animation-ghost="1"]):not([data-drawing-preview="1"])';
    const wrapOf = m => m.closest('.shift-photo-compare-image-wrap, .shift-photo-compare-global-layer');
    const layerOf = w => w.matches('.shift-photo-compare-global-layer') ? w : w.querySelector('.shift-photo-compare-mark-layer');
    const round = n => Math.round(n * 100000) / 100000;
    const canvasOf = (width, height) => {
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.ceil(width));
        c.height = Math.max(1, Math.ceil(height));
        return c;
    };
    const noteOf = v => typeof v === 'string' ? Array.from(v.replace(/[\r\n\t]+/g, ' ')).slice(0, 160).join('') : '';
    function strokesOf(raw) {
        if (!raw || raw.length > 420000) return [];
        let strokes = raw;
        if (typeof raw === 'string') {
            try { strokes = JSON.parse(raw); } catch { return []; }
        }
        if (!Array.isArray(strokes)) return [];
        const result = [];
        let remaining = 24000;
        for (const s of strokes.slice(0, 160)) {
            if (!s || !['pen', 'line', 'arrow', 'circle', 'rect', 'triangle', 'text', 'number'].includes(s.tool) || !color(s.color) ||
                !Array.isArray(s.xy) || s.xy.length < 4 || s.xy.length % 2 || s.xy.length > remaining ||
                !s.xy.every(Number.isFinite)) continue;
            remaining -= s.xy.length;
            const item = { tool: s.tool, color: s.color, width: clamp(num(s.width, .02), .002, .15),
                both: s.both === true, xy: s.xy.map(v => round(clamp(v, 0, 1))) };
            if (s.fill === true && ['rect','circle','triangle','pen'].includes(s.tool)) item.fill = true;
            if (s.tool === 'text' || s.tool === 'number') {
                item.text = noteOf(s.text).slice(0,60) || (s.tool === 'number' ? '1' : '文字');
            }
            if (Array.isArray(s.cuts)) {
                const cuts=[];
                for(const c of s.cuts.slice(0,48)) {
                    if(!Array.isArray(c?.xy)||c.xy.length<4||c.xy.length%2||c.xy.length>remaining||
                        !c.xy.every(Number.isFinite)||!Number.isFinite(c.width))continue;
                    remaining-=c.xy.length;
                    cuts.push({xy:c.xy.map(v=>round(clamp(v,-2,3))),width:clamp(c.width,.001,.8)});
                }
                if(cuts.length)item.cuts=cuts;
            }
            result.push(item);
        }
        return result;
    }
    P.photoLensStrokes = strokesOf;
    P.photoAnnotationFields = function (d) {
        const out = {};
        if(['freehand','polyline','arrow'].includes(d.mode)&&!d.highlighter){
            if(d.mode!=='arrow'&&id(d.wireId)){
                out.wireId=d.wireId;
                const links=this.photoWireLinks?.(d.wireLinks),effects=this.photoWireDecorations?.(d.wirePaint);
                if(links?.length)out.wireLinks=JSON.stringify(links);
                if(effects?.length)out.wirePaint=JSON.stringify(effects);
            }
            if(d.lineSections){
                const sections=this.photoLineSections?.(d.lineSections);
                if(sections?.length)out.lineSections=JSON.stringify(sections);
            }
            if(['#000000','#ffffff'].includes(d.autoEdge)&&d.outline!==false&&d.outline!=='0')out.autoEdge=d.autoEdge;
        }
        if(d.sector){
            const settings=this.photoSectorSettings?.(d);
            if(settings)out.sector=JSON.stringify(settings);
        }
        if(d.mode==='polyline'&&d.measureKind==='chain'){
            const record=this.photoChainRecord?.(d.chainDims);
            if(record)Object.assign(out,{measureKind:'chain',chainDims:JSON.stringify(record),chainAxes:d.chainAxes==='1'?'1':'0',measureText:this.photoChainText(record)});
        }
        if(d.mode==='freehand'&&d.penFrame){
            const frame=this.readPhotoPenFrame?.(d.penFrame);
            if(frame)out.penFrame=JSON.stringify(frame);
            if(frame&&id(d.penParent)){
                const binding=this.photoPenBinding?.(d.penCoords);
                if(binding){out.penParent=d.penParent;out.penCoords=JSON.stringify(binding);}
            }
        }
        if(d.mode==='image'&&d.clipEdit){
            const clip=this.photoClipState?.(d.clipEdit);
            if(clip){
                out.clipEdit=JSON.stringify(clip);
                if(/^data:image\//i.test(d.clipBaseSrc||''))out.clipBaseSrc=d.clipBaseSrc;
            }
        }
        if (lines.includes(d.mode) && num(d.lineAlpha, 100) < 100) out.lineAlpha = clamp(Math.round(num(d.lineAlpha)), 0, 100);
        if (solid.includes(d.mode)) {
            const vertices = this.photoVertices?.(d);
            if (vertices) {
                out.shapeVertices = JSON.stringify(vertices);
                if (d.polygon === '1') out.polygon = '1';
                const extra = this.photoExtraContours?.(d);
                if (extra?.length) out.extraContours = JSON.stringify(extra);
            }
            if (d.mode !== 'circle' && num(d.cornerRound) >= 1) out.cornerRound = clamp(Math.round(+d.cornerRound),1,100);
            if (d.mode === 'circle' && Math.abs(num(d.arcSweep)) >= 10) out.arcSweep = clamp(num(d.arcSweep), -355, 355);
            if (num(d.fillAlpha, 100) < 100) out.fillAlpha = clamp(Math.round(num(d.fillAlpha)), 0, 100);
            if (num(d.lensZoom) && d.lensInk) {
                const strokes = strokesOf(d.lensInk);
                if (strokes.length) out.lensInk = JSON.stringify(strokes);
            }
        }
        if (['text','boxedText','callout'].includes(d.mode) && id(d.leaderId)) out.leaderId = d.leaderId;
        if (['arrow','polyline'].includes(d.mode) && id(d.leaderFor) && !id(d.arrowTarget)) {
            out.leaderFor=d.leaderFor;
            if(d.mode==='polyline'){
                const pins=this.photoRoutePins?.(d.routePins);
                if(pins?.length)out.routePins=JSON.stringify(pins);
                if(num(d.autoRoute)>0)out.autoRoute=clamp(num(d.autoRoute),1,48);
            }
        }
        if ((d.measureKind==='path'&&['polyline','freehand'].includes(d.mode))||
            (['perimeter','boundary'].includes(d.measureKind)&&solid.includes(d.mode))||
            ['area','angle','diameter'].includes(d.measureKind) &&
            ({ area:'rect', angle:'polyline', diameter:'circle' })[d.measureKind] === d.mode) {
            out.measureKind = d.measureKind;
            if (typeof d.measureText === 'string' && d.measureText.length <= 60) out.measureText = d.measureText;
        }
        if (d.mode === 'dimension' && d.autoMeasure === '1') out.autoMeasure = '1';
        if (d.mode === 'arrow' && num(d.curve)) out.curve = round(clamp(num(d.curve), -1.5, 1.5));
        if (id(d.copyGroup) && this.canLinkPhotoShape(d)) out.copyGroup = d.copyGroup;
        if (d.mode === 'number' && noteOf(d.numberNote)) out.numberNote = noteOf(d.numberNote);
        if (d.mode === 'boxedText' && d.numberLegend === '1') out.numberLegend = '1';
        return out;
    };

    // Similarity and four-corner transforms use image-width units. Both axes have the
    // same scale. The original src stays intact for comparisons and history.
    function registration(value) {
        if (typeof value === 'string' && value.length <= 460) {
            try { value = JSON.parse(value); } catch { return null; }
        }
        if (Array.isArray(value) && value.length === 9) return P.photoProjectiveRecord?.(value) || null;
        if (!Array.isArray(value) || value.length !== 4 || !value.every(Number.isFinite)) return null;
        const [a, b, tx, ty] = value, scale = Math.hypot(a, b);
        if (scale < .05 || scale > 20 || Math.max(Math.abs(tx), Math.abs(ty)) > 100) return null;
        return { mode: 'registration', matrix: [a, b, tx, ty] };
    }
    P.photoRegistration = function (wrap) {
        return registration(wrap?.querySelector('.photo-registration')?.dataset.matrix);
    };
    P.photoRegistrationHTML = function (data) {
        const record = registration(data.matrix);
        return record ? '<i hidden class="photo-registration" data-mode="registration" data-matrix="[' + record.matrix.join(',') + ']"></i>' : '';
    };
    P.withPhotoRegistration = function (marks, data, guides) {
        const guide = guides && this.normalizePhotoGuide?.(guides);
        if (guide) marks.push(guide);
        const record = registration(data?.matrix);
        if (record) marks.push(record);
        return marks;
    };
    P.solvePhotoRegistration = function (basePoints, sourcePoints, aspect, previous) {
        const pair = points => points.map(p => ({ x: p.x, y: p.y * aspect }));
        const [p, q] = pair(basePoints), [u, v] = pair(sourcePoints);
        const x = v.x - u.x, y = v.y - u.y, w = q.x - p.x, h = q.y - p.y;
        const den = x * x + y * y;
        if (Math.min(den, w * w + h * h) < .0004 * Math.min(1, aspect * aspect)) return null;
        const a = (w * x + h * y) / den, b = (h * x - w * y) / den;
        if (previous?.matrix?.length === 9) {
            return this.composePhotoTransform([a, b, p.x-u.x*a+u.y*b, p.y-u.x*b-u.y*a], previous.matrix);
        }
        const [aa, bb, tx, ty] = registration(previous?.matrix)?.matrix || [1, 0, 0, 0];
        return registration([a * aa - b * bb, b * aa + a * bb,
            p.x + (tx - u.x) * a - (ty - u.y) * b, p.y + (tx - u.x) * b + (ty - u.y) * a]);
    };
    const cache = new WeakMap();
    P.photoAlignedImage = function (img, data, max = 4096) {
        const record = registration(data?.matrix);
        if (!record || !img?.naturalWidth) return img;
        const key = record.matrix.join(',') + ':' + max;
        const hit = cache.get(img);
        if (hit?.key === key && hit.src === img.src) return hit.canvas;
        const f = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        if (record.matrix.length === 9) {
            const canvas = this.photoPerspectiveImage(img, record.matrix, img.naturalWidth*f, img.naturalHeight*f);
            cache.set(img, {key, src:img.src, canvas});
            return canvas;
        }
        const canvas = canvasOf(img.naturalWidth * f, img.naturalHeight * f);
        const ctx = canvas.getContext('2d'), [a, b, tx, ty] = record.matrix;
        ctx.imageSmoothingQuality = 'high';
        ctx.fillStyle = '#172033';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.setTransform(a, b, -b, a, tx * canvas.width, ty * canvas.width);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        cache.set(img, { key, src: img.src, canvas });
        return canvas;
    };
    P.paintPhotoRegistration = function (ctx, image, photo, record) {
        if (!record || !image || !photo) return image;
        const canvas = this.photoAlignedImage(image, record, Math.max(4096, photo.width, photo.height));
        if (canvas !== image) ctx.drawImage(canvas, photo.x, photo.y, photo.width, photo.height);
        return canvas;
    };
    P.renderPhotoRegistration = function (layer) {
        const wrap = layer.closest('.shift-photo-compare-image-wrap');
        if (!wrap) return;
        const old = wrap.querySelector(':scope > .photo-aligned-base'), data = this.photoRegistration(layer);
        const img = wrap.querySelector(':scope > img');
        if (!data || !img?.naturalWidth) { old?.remove(); return; }
        const canvas = this.photoAlignedImage(img, data);
        if (canvas !== old) {
            old?.remove();
            canvas.className = 'photo-aligned-base';
            canvas.setAttribute('aria-hidden', 'true');
            img.after(canvas);
        }
        const r = this.getShiftPhotoCompareDisplayImageRect(wrap), b = wrap.getBoundingClientRect();
        if (r?.width && b.width) {
            const sx = b.width / (wrap.offsetWidth || b.width), sy = b.height / (wrap.offsetHeight || b.height);
            Object.assign(canvas.style, { left: ((r.left - b.left) / sx - wrap.clientLeft) + 'px',
                top: ((r.top - b.top) / sy - wrap.clientTop) + 'px', width: r.width / sx + 'px', height: r.height / sy + 'px' });
        }
    };

    // Points are local to the unrotated window. The same clipped ink pass is used
    // by the sketch pad, both copies of an annotation and every output renderer.
    P.photoInkPath = function (box, s) {
        const xy = s.xy, x = xy[0] * box.w, y = xy[1] * box.h;
        const u = xy[xy.length - 2] * box.w, v = xy[xy.length - 1] * box.h;
        const ctx = new Path2D();
        if (s.tool === 'rect' || s.tool === 'text' || s.tool === 'number') ctx.rect(x, y, u - x, v - y);
        else if (s.tool === 'triangle') {
            ctx.moveTo((x+u)/2,Math.min(y,v));ctx.lineTo(u,Math.max(y,v));ctx.lineTo(x,Math.max(y,v));ctx.closePath();
        }
        else if (s.tool === 'circle') ctx.ellipse((x + u) / 2, (y + v) / 2, Math.abs(u - x) / 2, Math.abs(v - y) / 2, 0, 0, 2 * Math.PI);
        else {
            ctx.moveTo(x, y);
            for (let i = 2; i < xy.length; i += 2) ctx.lineTo(xy[i] * box.w, xy[i + 1] * box.h);
            if (s.tool === 'pen' && s.fill) ctx.closePath();
            if (s.tool === 'arrow') {
                const angle = Math.atan2(v - y, u - x);
                const head = Math.min(Math.hypot(v - y, u - x) * .46, s.width * Math.min(box.w, box.h) * 4.5);
                for (const side of [-.55, .55]) {
                    ctx.moveTo(u, v);
                    ctx.lineTo(u - Math.cos(angle + side) * head, v - Math.sin(angle + side) * head);
                }
            }
        }
        return ctx;
    };
    P.paintPhotoLensInk = function (ctx, box, strokes, onSource = false) {
        if (!strokes?.length) return;
        ctx.save();
        ctx.translate(box.x, box.y);
        ctx.rotate(box.angle || 0);
        ctx.translate(-box.w / 2, -box.h / 2);
        ctx.beginPath();
        if (box.mode === 'circle') ctx.ellipse(box.w / 2, box.h / 2, box.w / 2, box.h / 2, 0, 0, Math.PI * 2);
        else ctx.rect(0, 0, box.w, box.h);
        ctx.clip();
        ctx.lineJoin = ctx.lineCap = 'round';
        for (const s of strokes) {
            if (onSource && !s.both) continue;
            this.paintPhotoLensStroke(ctx,box,s);
        }
        ctx.restore();
    };

    // Composite each stroke (including both optional outlines) once. This keeps
    // crossings uniform and prevents a white halo when the line fades to zero.
    P.paintPhotoAlpha = async function (ctx, mark, rect, sizeScale) {
        const d = mark.dataset, line = clamp(num(d.lineAlpha, 100), 0, 100) / 100;
        const fill = clamp(num(d.fillAlpha, 100), 0, 100) / 100;
        if (solid.includes(d.mode) && d.fillWithBorder === '1' && fill) {
            ctx.save();
            try {
                ctx.globalAlpha *= fill;
                await this.drawShiftPhotoCompareMark(ctx, mark, rect, sizeScale, 'fill');
            } finally { ctx.restore(); }
        }
        if (line === 1) return this.drawShiftPhotoCompareMark(ctx, mark, rect, sizeScale, 'line');
        if (!line) return;
        const matrix = ctx.getTransform();
        let left = 0, top = 0, right = ctx.canvas.width, bottom = ctx.canvas.height;
        if (solid.includes(d.mode) || d.mode === 'arrow') {
            const g = this.photoMaskGeometry(mark, { rect, sizeScale });
            const point = matrix.transformPoint(g);
            const extent = Math.max(g.w, g.h, num(d.size, 56) * sizeScale);
            const r = Math.ceil((extent * (1.5 + Math.abs(num(d.curve))) + 96 * sizeScale * Math.max(1, num(d.stretchY), num(d.stretch))) *
                Math.max(Math.hypot(matrix.a, matrix.b), Math.hypot(matrix.c, matrix.d)));
            left = Math.max(0, Math.floor(point.x - r));
            top = Math.max(0, Math.floor(point.y - r));
            right = Math.min(right, Math.ceil(point.x + r));
            bottom = Math.min(bottom, Math.ceil(point.y + r));
        }
        if (right <= left || bottom <= top) return;
        const canvas = canvasOf(right - left, bottom - top);
        const ink = canvas.getContext('2d');
        matrix.e -= left;
        matrix.f -= top;
        ink.setTransform(matrix);
        await this.drawShiftPhotoCompareMark(ink, mark, rect, sizeScale, 'line');
        ctx.save();
        ctx.resetTransform();
        ctx.globalAlpha *= line;
        ctx.drawImage(canvas, left, top);
        ctx.restore();
    };

    P.photoCurveDistance = function ({ start, end }, bend, x, y, d = {}) {
        const dx = end.x - start.x, dy = end.y - start.y;
        const steps = clamp(Math.ceil(Math.sqrt(Math.abs(bend) * Math.hypot(dx, dy) * 2)), 12, 128);
        let distance = Infinity, a = start.x, b = start.y;
        for (let i = 1; i <= steps; i++) {
            const t = i / steps, lift = 4 * t * (1 - t) * bend;
            const u = start.x + dx * t - dy * lift, v = start.y + dy * t + dx * lift;
            const l = clamp(((x - a) * (u - a) + (y - b) * (v - b)) / ((u - a) ** 2 + (v - b) ** 2 || 1), 0, 1);
            distance = Math.min(distance, Math.hypot(x - a - (u - a) * l, y - b - (v - b) * l));
            a = u; b = v;
        }
        if (d.arrowHeadHidden !== '1' && num(d.size)) {
            const angle = Math.atan2(dy, dx) + Math.atan(-4 * bend);
            for (const side of [-1, 1]) {
                const head = num(d.size) * .3, rise = num(d.size) * .24 * num(d.stretchY, 1) * side;
                const u = -head * Math.cos(angle) - rise * Math.sin(angle);
                const v = -head * Math.sin(angle) + rise * Math.cos(angle);
                const t = clamp(((x - end.x) * u + (y - end.y) * v) / (u * u + v * v || 1), 0, 1);
                distance = Math.min(distance, Math.hypot(x - end.x - t * u, y - end.y - t * v));
            }
        }
        return distance;
    };

    const paints = new WeakMap();
    function paintCustom(app, mark) {
        const d = mark.dataset, arrow = d.mode === 'arrow', curve = num(d.curve);
        const alpha = d.lineAlpha != null || d.fillAlpha != null;
        const simple = !arrow && !solid.includes(d.mode);
        let old = mark.querySelector(':scope > .photo-custom-ink');
        if (simple || (!alpha && !curve && !d.lineSections && !d.arcSweep && !d.cornerRound && !app.photoVertices?.(d))) {
            old?.remove();
            paints.delete(mark);
            if (simple && d.lineAlpha != null && !d.highlighter) {
                const val = String(num(d.lineAlpha, 100) / 100);
                if (mark.style.getPropertyValue('--photo-line-alpha') !== val) mark.style.setProperty('--photo-line-alpha', val);
            } else if (mark.style.getPropertyValue('--photo-line-alpha')) mark.style.removeProperty('--photo-line-alpha');
            return;
        }
        const key = ['mode','size','stretch','stretchY','color','stroke','outline','innerOutline','outerOutlineWidth',
            'innerOutlineWidth','outerOutlineColor','innerOutlineColor','fillWithBorder','fillPattern','fillPatternScale',
            'fillPatternLineWidth','fillPatternOpacity','fillPatternBackground','fillSvgSrc','fillSvgZoom','fillSvgOffsetX',
            'fillSvgOffsetY','fillSvgRotation','fillSvgOpacity','fillSvgFlipX','fillSvgFlipY','fillSvgFit','fillSvgMaskMode',
            'fillSvgInverted','dashed','arrowHeadHidden','lineSections','lineAlpha','fillAlpha','curve','shapeVertices','extraContours','cornerRound','arcSweep'].map(k => d[k]).join('|');
        if (old && paints.get(mark) === key) return;
        paints.set(mark, key);
        const size = num(d.size, 56), sx = num(d.stretch, 1), sy = num(d.stretchY, 1);
        const length = size * Math.max(.7, .86 * sx);
        const bleed = Math.max(6, .06 * size * num(d.stroke, 1) * Math.max(1,...(app.photoLineSections?.(d.lineSections)||[]).map(v=>v.k))) + 6 +
            (d.outline !== '0' ? num(d.outerOutlineWidth, 8) : 0) + (d.innerOutline === '1' ? num(d.innerOutlineWidth, 4) : 0);
        const w = arrow ? length + 2 * (bleed + size * .30 * sy) : (size + 2 * bleed) * sx;
        const h = arrow ? 2 * (Math.max(size * .36, size * .24 * sy, Math.abs(length * curve)) + bleed) : (size + 2 * bleed) * sy;
        const density = Math.min(Math.max(1.5, devicePixelRatio), 3000 / Math.max(w, h));
        const ink = canvasOf(w * density, h * density), ctx = ink.getContext('2d');
        ink.className = 'photo-custom-ink';
        ink.setAttribute('aria-hidden', 'true');
        Object.assign(ink.style, { width: w / (arrow ? 1 : sx) + 'px', height: h / sy + 'px' });
        ctx.scale(ink.width / w, ink.height / h);
        const local = mark.cloneNode(false);
        local.dataset.angle = '0';
        delete local.dataset.measureKind;
        local.style.left = local.style.top = '50%';
        app.drawShiftPhotoCompareMark(ctx, local, { x: 0, y: 0, width: w, height: h }, 1).then(() => {
            if (!mark.isConnected || paints.get(mark) !== key) return;
            old = mark.querySelector(':scope > .photo-custom-ink');
            if (old) old.replaceWith(ink);
            else mark.append(ink);
        }).catch(() => { paints.delete(mark); });
    }
    function curveHandle(app, m) {
        let grip = m.querySelector(':scope > .photo-bend');
        if (m.dataset.mode !== 'arrow' || !m.classList.contains('selected') || app.isShiftPhotoCompareMarkLocked(m) ||
            m.dataset.animationGhost || m.dataset.drawingPreview) { grip?.remove(); return; }
        if (!grip) {
            grip = document.createElement('button');
            grip.type = 'button';
            grip.className = 'photo-bend';
            grip.title = 'ドラッグして曲げる・ダブルクリックで直線に戻す';
            grip.setAttribute('aria-label', '矢印の曲がりを調整');
            grip.innerHTML = '<i class="fa-solid fa-bezier-curve" aria-hidden="true"></i>';
            m.append(grip);
        }
        const d = m.dataset, sy = num(d.stretchY, 1), bend = num(d.curve);
        const offset = bend ? bend * num(d.size, 56) * Math.max(.7, .86 * num(d.stretch, 1)) : -23;
        grip.style.top = 'calc(50% + ' + (offset / sy) + 'px)';
        grip.style.transform = 'translate(-50%,-50%) scaleY(' + (1 / sy) + ') rotate(' + (-num(d.angle)) + 'deg)';
    }
    P.renderPhotoAnnotationMarks = function (layer) {
        this.clipPhotoPensInLayer?.(layer);
        this.renderPhotoStyledLines?.(layer);
        for (const m of layer.querySelectorAll('.shift-photo-compare-mark:is([data-line-alpha],[data-fill-alpha],[data-corner-round],[data-shape-vertices],[data-arc-sweep],[data-curve],[data-mode="arrow"],[data-copy-group]),.shift-photo-compare-mark:has(> .photo-custom-ink),.photo-appearance-ghost')) {
            paintCustom(this, m);
            curveHandle(this, m);
            if (m.dataset.copyGroup && !poses.has(m)) remember(m);
        }
    };

    const canCopy = d => [...lines, 'text', 'boxedText', 'number', 'callout'].includes(d.mode) &&
        !d.numberLegend && d.regionComment !== '1';
    P.canLinkPhotoShape = function (d) { return canCopy(d) && !num(d.lensZoom); };
    const poses = new WeakMap();
    const pose = m => [m.style.left, m.style.top, ...['size', 'angle', 'stretch', 'stretchY', 'curve', 'points', 'shapeVertices','extraContours','cornerRound','arcSweep','polygon'].map(k => m.dataset[k])].join('/');
    const remember = m => poses.set(m, P.photoLinkSignatures?.(m)||pose(m));
    P.photoKeepCopyPosition=function(m){if(m?.dataset.copyGroup)remember(m);};
    P.rememberPhotoRegistrationMarks = function (layer) {
        for(const mark of layer.querySelectorAll(markSelector+'[data-copy-group]'))remember(mark);
    };
    function space(app, wrap) {
        const b = app.getShiftPhotoCompareMarkLayerRect(wrap);
        if (!b?.width || !b.height) return null;
        const r = wrap.matches('.shift-photo-compare-global-layer') ? b : app.getShiftPhotoCompareDisplayImageRect(wrap);
        if (!r?.width || !r.height) return null;
        return {
            unit: Math.hypot(r.width, r.height), width: r.width, height: r.height,
            relative: ({ x, y }) => ({ x: (b.left + b.width * x / 100 - r.left) / r.width, y: (b.top + b.height * y / 100 - r.top) / r.height }),
            point: ({ x, y }) => ({ x: (r.left - b.left + r.width * x) * 100 / b.width, y: (r.top - b.top + r.height * y) * 100 / b.height })
        };
    }
    function scaled(app, d, factor) {
        const ideal = num(d.size, 56) * factor, size = clamp(ideal, 24, app.getShiftPhotoCompareMarkSizeMax(d.mode));
        return { size, angle: num(d.angle), stretch: num(d.stretch, 1) * ideal / size, stretchY: num(d.stretchY, 1) * ideal / size };
    }
    P.photoTransferNow=function(source,target,parts){
        const from=space(this,wrapOf(source)),to=space(this,wrapOf(target));
        if(from&&to)setPose(this,source,target,from,to,parts);
    };
    function setPose(app, source, target, from, to, parts) {
        const d = source.dataset;
        if(app.photoTransferParts){
            app.photoTransferParts(source,target,from,to,scaled(app,d,to.unit/from.unit),parts||app.photoCopyParts(d));
            remember(target);return;
        }
        app.applyShiftPhotoCompareSettingsToMark(target, scaled(app, d, to.unit / from.unit));
        if (app.isShiftPhotoComparePointPathMode(d.mode)) {
            const points = app.parseShiftPhotoCompareFreehandPoints(d.points || '[]');
            app.updateShiftPhotoCompareFreehandMark(target, points.map(p => to.point(from.relative(p))));
        } else {
            const p = to.point(from.relative({ x: parseFloat(source.style.left), y: parseFloat(source.style.top) }));
            target.style.left = p.x + '%';
            target.style.top = p.y + '%';
            if (d.mode === target.dataset.mode && solid.includes(d.mode)) {
                for (const key of ['arcSweep','polygon','extraContours','cornerRound']) {
                    if (d[key]) target.dataset[key] = d[key];
                    else delete target.dataset[key];
                }
                if (d.shapeVertices) target.dataset.shapeVertices = d.shapeVertices;
                else delete target.dataset.shapeVertices;
            }
            if (d.mode === 'arrow') {
                if (d.curve) target.dataset.curve = d.curve;
                else delete target.dataset.curve;
            }
        }
        target.dataset.fitPhoto = '1';
        remember(target);
    }
    P.newPhotoAnnotation = function (wrap, data) {
        const template = document.createElement('template');
        template.innerHTML = this.getShiftPhotoCompareMarkHtml(data);
        const mark = template.content.querySelector('.shift-photo-compare-mark');
        if (mark) layerOf(wrap).append(mark);
        return mark;
    };

    // Retain positions in photo space, never toolbar or letterbox coordinates.
    // Saved sets get fresh object, group and arrow-target IDs on each insertion.
    P.photoDrawingBundle = function (selected) {
        const wrap = selected.length ? wrapOf(selected[0]) : null;
        if (!wrap || !selected.every(m => wrapOf(m) === wrap && canCopy(m.dataset))) return null;
        const from = space(this, wrap);
        if (!from) return null;
        const list = Array.from(wrap.querySelectorAll(markSelector));
        const data = this.readShiftPhotoCompareMarksFromWrap(wrap);
        const marks = selected.map(m => {
            const item = { ...data[list.indexOf(m)] };
            const p = from.relative(item);
            if (this.isShiftPhotoComparePointPathMode(item.mode)) item.points = item.points.map(from.relative);
            for (const key of Object.keys(item)) {
                if (/^(?:animation|image|wrap|mosaic)/.test(key) || ['copyGroup','copyParts','fixedParts','lensGroup','lensPair','lensRecord','locked','groupIconHidden',
                    'marginSlot','freehandSourcePoints','speechEnabled','videoId','videoSrc','originalImageSrc','circleLibraryId'].includes(key)) delete item[key];
            }
            return { ...item, ...p, fitPhoto: true };
        });
        return { unit: from.unit, width: from.width, height: from.height, marks };
    };
    function rebasedId(map, key) {
        if (!id(key)) return '';
        if (!map.has(key)) map.set(key, store.generateId());
        return map.get(key);
    }
    P.insertPhotoDrawingBundle = function (wrap, bundle, set = false) {
        const to = space(this, wrap);
        if (!to || !(bundle?.unit > 0) || !Array.isArray(bundle.marks) || !bundle.marks.length) return [];
        const normalized = this.parseShiftPhotoCompareMarks(JSON.stringify(bundle.marks));
        if (normalized.length !== bundle.marks.length || !normalized.every(canCopy)) return [];
        const shape = new Map(), pair = new Map(), group = new Map(), leaders = new Map(), wires = new Map(), edits = new Map(), patterns = new Map();
        const groupId = set && normalized.length > 1 ? store.generateId() : '';
        let factor = to.unit / bundle.unit;
        let cx = .5, cy = .5;
        if (set) {
            // Keep the motif intact even when switching between portrait and landscape.
            const anchors = bundle.marks.flatMap(m => this.isShiftPhotoComparePointPathMode(m.mode) ? m.points : [m]);
            if (!anchors.length || !anchors.every(p => Number.isFinite(p?.x) && Number.isFinite(p?.y))) return [];
            const range = key => anchors.reduce(([lo,hi], p) => [Math.min(lo,p[key]),Math.max(hi,p[key])], [Infinity,-Infinity]);
            const [l, r] = range('x'), [t, b] = range('y');
            cx = (l + r) / 2;
            cy = (t + b) / 2;
            factor = Math.min(factor, to.width / bundle.width, to.height / bundle.height);
        }
        const convert = p => to.point(set ? {
            x: clamp(cx, .05, .95) + (p.x - cx) * (bundle.width / to.width) * factor,
            y: clamp(cy, .05, .95) + (p.y - cy) * (bundle.height / to.height) * factor
        } : p);
        for (const d of normalized) {
            if (d.shapeId) rebasedId(shape, d.shapeId);
            if (d.leaderId) rebasedId(leaders, d.leaderId);
            if (d.wireId) rebasedId(wires,d.wireId);
            if (d.editId) edits.set(d.editId, this.newPhotoEditId());
        }
        return normalized.map((d, i) => {
            const raw = bundle.marks[i];
            const peers=(this.photoWireLinks?.(d.wireLinks)||[]).filter(v=>wires.has(v.to)).map(v=>({...v,to:wires.get(v.to)}));
            const item = { ...d, ...convert(raw), ...scaled(this, d, factor),
                connector:this.photoRemapConnector?.(d,edits)||'',
                patternItem:this.photoRemapPattern?.(d,edits,patterns)||'',
                editId:edits.get(d.editId)||'', editLink:this.photoRemapDependency?.(d,edits,set?{
                    start:{x:clamp(cx,.05,.95)-cx*bundle.width*factor/to.width,y:clamp(cy,.05,.95)-cy*bundle.height*factor/to.height},
                    x:bundle.width*factor/to.width,y:bundle.height*factor/to.height
                }:null)||'', lensSources:'',
                shapeId: shape.get(d.shapeId) || '', arrowTarget: shape.get(d.arrowTarget) || '', penParent:shape.get(d.penParent)||'',
                leaderId: leaders.get(d.leaderId) || '', leaderFor: leaders.get(d.leaderFor) || '',
                wireId:wires.get(d.wireId)||'',wireLinks:peers.length?JSON.stringify(peers):'',wirePaint:'',
                pairId: rebasedId(pair, d.pairId), groupId: groupId || rebasedId(group, d.groupId), fitPhoto: true,
                copyGroup: '', lensGroup: '', lensPair: '', lensRecord: '', locked: false, animationId: '', animationOrder: 0, animationMotion: false };
            if (this.isShiftPhotoComparePointPathMode(d.mode)) {
                item.points = raw.points.map(convert);
                item.freehandSourcePoints = [];
            }
            const mark = this.newPhotoAnnotation(wrap, item);
            if (this.isShiftPhotoComparePointPathMode(d.mode)) this.updateShiftPhotoCompareFreehandMark(mark, item.points);
            if (d.mode === 'boxedText') this.updateShiftPhotoCompareTextOverflowState?.(mark);
            return mark;
        });
    };
    P.copyPhotoAnnotations = function (selected, targets, link, parts) {
        const bundle = this.photoDrawingBundle(selected);
        if (!bundle || !targets?.length || (link && selected.some(m => !this.canLinkPhotoShape(m.dataset)))) return [];
        const states = [], grid = selected[0].closest('.shift-photo-compare-grid');
        for (const target of new Set(targets)) {
            if (!grid.contains(target) || target === wrapOf(selected[0]) || !space(this, target)) continue;
            const existing = Array.from(target.querySelectorAll(markSelector + '[data-copy-group]'));
            const already = selected.map(m => link && existing.find(peer => peer.dataset.copyGroup === m.dataset.copyGroup));
            const items = bundle.marks.filter((_, i) => !already[i]);
            const added = this.insertPhotoDrawingBundle(target, { ...bundle, marks: items });
            for (let i = 0; i < selected.length; i++) {
                const source = selected[i], copy = already[i] || added.shift();
                if (!copy || this.isShiftPhotoCompareMarkLocked(copy)) continue;
                if (link) {
                    const group = source.dataset.copyGroup || store.generateId();
                    source.dataset.copyGroup = copy.dataset.copyGroup = group;
                    if(parts){
                        for(const peer of grid.querySelectorAll(markSelector+'[data-copy-group]')){
                            if(peer.dataset.copyGroup!==group)continue;
                            peer.dataset.copyParts=this.photoCopyParts({copyParts:parts});
                            if(peer!==source&&peer!==copy)states.push({mark:peer,wrap:wrapOf(peer)});
                        }
                    }
                    if (already[i]) setPose(this, source, copy, space(this, wrapOf(source)), space(this, target));
                    remember(source);
                    remember(copy);
                    states.push({ mark: source, wrap: wrapOf(source) });
                }
                states.push({ mark: copy, wrap: target });
            }
        }
        return states;
    };
    P.unlinkPhotoAnnotations = function (selected) {
        const groups = new Set(selected.map(m => m.dataset.copyGroup).filter(Boolean));
        const grid = selected[0]?.closest('.shift-photo-compare-grid');
        if (!grid || !groups.size) return [];
        return Array.from(grid.querySelectorAll(markSelector + '[data-copy-group]')).filter(m => groups.has(m.dataset.copyGroup)).map(mark => {
            delete mark.dataset.copyGroup;
            delete mark.dataset.copyParts;
            poses.delete(mark);
            return { mark, wrap: wrapOf(mark) };
        });
    };
    const syncing = new WeakSet();
    P.syncPhotoAnnotations = function (wrap) {
        if (!wrap || syncing.has(wrap)) return;
        this.refreshPhotoNumberLegend(wrap);
        const grid = wrap.closest('.shift-photo-compare-grid');
        const linked = Array.from(wrap.querySelectorAll(markSelector + '[data-copy-group]'));
        if (!grid || !linked.length) return;
        const from = space(this, wrap);
        if (!from) return;
        const changed = new Set();
        syncing.add(wrap);
        try {
            for (const m of linked) {
                const previous = poses.get(m);
                remember(m);
                const next=poses.get(m);
                if (!previous || previous === next || this.isShiftPhotoCompareMarkLocked(m)) continue;
                const parts=typeof previous==='object'&&typeof next==='object'?
                    [...this.photoCopyParts(m.dataset)].filter(k=>previous[k]!==next[k]).join(''):null;
                if(parts==='')continue;
                for (const peer of grid.querySelectorAll(markSelector + '[data-copy-group]')) {
                    const other = wrapOf(peer);
                    if (other === wrap || m.dataset.copyGroup !== peer.dataset.copyGroup || this.isShiftPhotoCompareMarkLocked(peer)) continue;
                    const to = space(this, other);
                    if (!to) continue;
                    setPose(this, m, peer, from, to, parts);
                    changed.add(other);
                }
            }
            for (const other of changed) {
                if (syncing.has(other)) continue;
                syncing.add(other);
                try { this.syncShiftPhotoCompareMarks(other); }
                finally { syncing.delete(other); }
            }
        } finally { syncing.delete(wrap); }
    };

    P.photoNumberRows = function (wrap) {
        const list = Array.from(wrap.querySelectorAll(markSelector));
        return this.photoRowsForList(list);
    };
    P.photoRowsForList = function (list) {
        const paired = new Map(list.filter(m => m.dataset.pairId && m.dataset.pairRole === 'text').map(m => [m.dataset.pairId, m]));
        const rows = list.filter(m => m.dataset.mode === 'number').map((mark, i) => {
            const label = mark.dataset.text?.trim() || String(i + 1);
            const pair = paired.get(mark.dataset.pairId);
            return { mark, label, note: noteOf(mark.dataset.numberNote || pair?.dataset.text), pair };
        });
        return rows.sort((a, b) => a.label.normalize('NFKC').localeCompare(b.label.normalize('NFKC'), 'ja', { numeric: true }));
    };
    P.photoNumberListText = function (rows, columns = 0) {
        return rows.map(({ label, note }) => {
            const content = note.trim() || '（説明なし）';
            if (!columns) return label + '　' + content;
            const lines = [];
            let line = label + '　', width = 2;
            for (const ch of content) {
                const advance = /[ -~]/.test(ch) ? .6 : 1;
                if (width + advance > columns && !/[、。，．）』」]/.test(ch)) {
                    lines.push(line);
                    line = '　　';
                    width = 2;
                }
                line += ch;
                width += advance;
            }
            return [...lines, line].join('\n');
        }).join('\n');
    };
    P.refreshPhotoNumberLegend = function (wrap, insert = false) {
        let mark = wrap.querySelector(markSelector + '[data-number-legend="1"]');
        if (!mark && !insert) return;
        const rows = this.photoNumberRows(wrap);
        if (!rows.length) {
            if (mark && !this.isShiftPhotoCompareMarkLocked(mark)) mark.remove();
            return;
        }
        const target = space(this, wrap);
        if (!target) return;
        const size = clamp(Math.round(target.width / 17), 26, 52);
        const columns = clamp(Math.floor(target.width * .72 / (size * .42)), 14, 28);
        const text = this.photoNumberListText(rows, columns);
        const existed = !!mark;
        if (mark) {
            if (this.isShiftPhotoCompareMarkLocked(mark) || mark.dataset.text === text) return mark;
            const old = this._shiftPhotoCompareSampleText;
            this.applyShiftPhotoCompareSettingsToMark(mark, { text });
            this._shiftPhotoCompareSampleText = old;
        } else {
            mark = this.newPhotoAnnotation(wrap, {
                ...target.point({ x: .72, y: .8 }), mode: 'boxedText', numberLegend: '1', text,
                color: '#0f766e', textColor: '#0f172a', fillColor: '#f8fafc', outline: false,
                textAlign: 'left', textFit: 'shrink', boxedBorderWidth: 2, size, fitPhoto: true
            });
        }
        const r = mark.getBoundingClientRect();
        const factor = Math.min(1, target.width * .88 / (r.width || 1), target.height * .9 / (r.height || 1));
        if (factor < 1) this.applyShiftPhotoCompareSettingsToMark(mark, {
            stretch: num(mark.dataset.stretch, 1) * factor, stretchY: num(mark.dataset.stretchY, 1) * factor
        });
        const box = mark.getBoundingClientRect();
        const dx = Math.min(.5, .04 + box.width / target.width / 2);
        const dy = Math.min(.5, .05 + box.height / target.height / 2);
        const old = target.relative({ x: parseFloat(mark.style.left), y: parseFloat(mark.style.top) });
        let center = { x: clamp(old.x, dx, 1 - dx), y: clamp(old.y, dy, 1 - dy) };
        if (!existed) {
            // Look for room around the numbered pins before covering one of them.
            const r = this.getShiftPhotoCompareMarkLayerRect(wrap);
            const pins = rows.map(row => row.mark.getBoundingClientRect());
            let best = Infinity;
            for (const scale of [1, .9, .8]) {
                if (scale * num(mark.dataset.stretch, 1) < .5) continue;
                const hw = box.width * scale / 2, hh = box.height * scale / 2;
                const x = Math.min(.5, .04 + hw / target.width), y = Math.min(.5, .05 + hh / target.height);
                for (const cy of [1 - y, y, .5]) for (const cx of [1 - x, x, .5]) {
                    const pos = target.point({ x: cx, y: cy });
                    const u = r.left + pos.x * r.width / 100, v = r.top + pos.y * r.height / 100;
                    const score = pins.filter(pin => pin.left < u + hw + 3 && pin.right > u - hw - 3 &&
                        pin.top < v + hh + 3 && pin.bottom > v - hh - 3).length;
                    if (score < best) { best = score; center = { x: cx, y: cy, scale }; }
                }
                if (!best) break;
            }
            if (center.scale < 1) this.applyShiftPhotoCompareSettingsToMark(mark, {
                stretch: num(mark.dataset.stretch, 1) * center.scale, stretchY: num(mark.dataset.stretchY, 1) * center.scale
            });
        }
        const p = target.point(center);
        mark.style.left = p.x + '%';
        mark.style.top = p.y + '%';
        return mark;
    };
})();
