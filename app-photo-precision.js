(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const clamp = v => Math.max(0, Math.min(1, v));

    // Keep transparent borders until the common area has been measured. A
    // registration may leave large triangles outside one of the photographs.
    // A reference with a different aspect ratio is fitted into the target's
    // frame. Use exactly that projection for its two control points as well.
    function fitted(aspect, targetAspect) {
        const w = Math.min(1, targetAspect / aspect), h = w * aspect / targetAspect;
        return { x: (1-w) / 2, y: (1-h) / 2, w, h };
    }
    P.photoReferencePoints = function (points, aspect, targetAspect) {
        const frame = fitted(aspect, targetAspect);
        return points.map(p => ({ x: frame.x + p.x*frame.w, y: frame.y + p.y*frame.h }));
    };
    function raster(img, record, width, height, targetAspect) {
        const c = document.createElement('canvas');
        c.width = width; c.height = height;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.imageSmoothingQuality = 'high';
        const ratio = img.naturalHeight / img.naturalWidth, rect = fitted(ratio, targetAspect);
        ctx.translate(rect.x * width, rect.y * height);
        const w = rect.w * width, h = rect.h * height;
        ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
        if (record?.matrix.length === 9) {
            const plane = P.photoPerspectiveImage(img,record.matrix,w,h,true);
            ctx.drawImage(plane,0,0,w,h);
            return c;
        }
        if (record) {
            const [a, b, x, y] = record.matrix;
            ctx.transform(a, b * h / (w * ratio), -b * w * ratio / h, a, x * w, y * h / ratio);
        }
        ctx.drawImage(img, 0, 0, w, h);
        return c;
    }

    // Measure once per pair/transform. Three-pixel averaging suppresses sensor
    // noise. An optional common brightness offset is estimated on shared pixels.
    P.photoDifferenceMap = function (first, second, width, height, correct, area = null) {
        const n = width * height, diff = new Uint8Array(n), valid = new Uint8Array(n);
        let shift = 0;
        if (correct) {
            const counts = new Uint32Array(511);
            let total = 0;
            for (let i = 0; i < n * 4; i += 4) {
                if ((area && !area[i/4]) || first[i + 3] < 254 || second[i + 3] < 254) continue;
                const d = first[i] - second[i] + 2 * (first[i + 1] - second[i + 1]) + first[i + 2] - second[i + 2];
                counts[255 + Math.round(d / 4)]++;
                total++;
            }
            let median = Math.ceil(total / 2);
            for (let k = 0; median > 0 && k < counts.length; k++) {
                median -= counts[k];
                if (median <= 0) shift = Math.max(-80, Math.min(80, k - 255));
            }
        }
        let shared = 0;
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const k = y * width + x;
                if (area && !area[k]) continue;
                let r = 0, g = 0, b = 0, samples = 0, complete = true;
                for (let j = Math.max(0, y - 1); j <= Math.min(height - 1, y + 1); j++) {
                    for (let h = Math.max(0, x - 1); h <= Math.min(width - 1, x + 1); h++) {
                        const i = 4 * (j * width + h);
                        if (area && !area[i/4]) continue;
                        if (first[i + 3] < 254 || second[i + 3] < 254) { complete = false; break; }
                        r += first[i] - second[i]; g += first[i + 1] - second[i + 1]; b += first[i + 2] - second[i + 2];
                        samples++;
                    }
                    if (!complete) break;
                }
                if (!complete || !samples) continue;
                valid[k] = 1; shared++;
                diff[k] = Math.round(Math.min(255, Math.max(Math.abs(r / samples - shift),
                    Math.abs(g / samples - shift), Math.abs(b / samples - shift))));
            }
        }
        return { diff, valid, shared, shift };
    };

    P.photoPrecisionEditor = function (ui) {
        const { app, wraps, global, body, primary, actions, commit, say, selected,
            row, node, hint, button, select, check, photoName, wrapOf, markSelector, keyboard } = ui;
        if (wraps.length < 2) {
            hint(body, '写真を2枚以上開くと、位置合わせ・左右比較・変化の強調が使えます。');
            return;
        }
        const bar = row(body), list = wraps.map(photoName);
        const selectedIndex=wraps.indexOf(selected[0] && wrapOf(selected[0]));
        const initial=ui.context._compareLens&&selectedIndex===0?1:selectedIndex;
        const base = select(bar, '基準', list, initial === 0 ? 1 : 0);
        const target = select(bar, '補正する写真', list, initial >= 0 ? initial : 1);
        const menu = node(bar, 'div', null, 'pa-view-modes'), tabs = {};
        let mode = ['wipe','diff'].includes(ui.context._comparisonView) ? ui.context._comparisonView : 'points';
        let points = [], focus = -1, pair, images, blocked, solved, solvedBase, drag, count = 2;
        const order=['左上','右上','右下','左下'];
        const resume=ui.context._resumeCheck;
        if(resume){
            base.value=wraps.indexOf(resume.pair[0]);target.value=wraps.indexOf(resume.pair[1]);
        }
        let shortcut=ui.context._comparisonShortcut;
        let frame = 0, hideTimer = 0, comparison, difference;
        for (const [key, label] of Object.entries({ points: '目印を指定', blend: '重ねる', wipe: '左右比較', diff: '変化を強調' })) {
            tabs[key] = button(menu, label, () => { if (!drag) { mode = key; draw(); } }, 'view-' + key);
        }
        const methods=row(body);
        const flat=button(methods,'2点で合わせる',()=>changeKind(2),'align-two');
        const perspective=button(methods,'台形補正（四隅）',()=>changeKind(4),'align-four');
        const rectify=select(methods,'補正方法',['両方を正面に整える','基準の四隅に合わせる']);
        const follow=check(methods,'図形も追従',false);
        const status=node(methods,'span','','pa-hint');
        follow.setAttribute('aria-label','図形も追従');
        follow.onchange=draw;
        const plan=(scene,index,record)=>app.photoTransformPlan(scene,images[index].img,record,images[index].registration);
        const projected=(scene,index)=>{
            const record=index?solved:solvedBase;
            return follow.checked&&record?plan(scene,index,record).changes:new Map();
        };
        rectify.onchange=()=>{comparison=difference=null;draw();};
        function changeKind(n) {
            if(n===count||drag||blocked)return;
            if(n===4){
                try{
                    for(const im of images){
                        const test=document.createElement('canvas').getContext('2d');
                        test.drawImage(im.img,0,0,1,1);test.getImageData(0,0,1,1);
                    }
                }catch{return say('台形補正には端末から読み込んだ写真を使ってください。');}
            }
            follow.checked=n===4;
            count=n;points=[];focus=-1;comparison=difference=null;output.clear();draw();
        }
        const guide = hint(body, '');
        guide.classList.add('pa-instruction');
        const stage = node(body, 'div', null, 'pa-compare');
        const panes = [0, 1].map(i => {
            const holder = node(stage, 'div'), title = node(holder, 'strong');
            const canvas = node(holder, 'canvas');
            canvas.dataset.annoImage = i ? 'target' : 'base';
            canvas.tabIndex = 0;
            return { holder, title, canvas };
        });
        const loupe = node(body, 'canvas', null, 'pa-loupe');
        loupe.width = loupe.height = 240; loupe.hidden = true;
        loupe.setAttribute('aria-hidden', 'true');
        const tools = row(body);
        const pins = Array.from({ length: 8 }, (_, i) => button(tools, (i < 2 ? '基準 ' : '補正 ') + (1 + i % 2),
            () => { focus = i; draw(); showPin(); }, 'pin-' + i));
        const back = button(tools, '1点戻す', () => {
            points.pop(); focus = points.length - 1; comparison = difference = null; draw();
        }, 'back');
        const restart = button(tools, '打ち直す', () => { points = []; focus = -1; comparison = difference = null; draw(); }, 'restart');
        const viewer = node(body, 'div', null, 'pa-viewer');
        const canvas = node(viewer, 'canvas');
        canvas.dataset.annoImage = 'comparison';
        const ctx = canvas.getContext('2d');
        const settings = row(body);
        const ranges = {};
        for (const [key, text, value] of [['blend','基準の濃さ',45], ['wipe','境界の位置',50], ['diff','感度',65]]) {
            const field = node(settings, 'label', text, 'pa-field pa-view-range');
            const el = node(field, 'input');
            el.type = 'range'; el.min = 0; el.max = 100; el.value = value;
            el.setAttribute('aria-label', text);
            el.oninput = schedule;
            ranges[key] = { el, field, out: node(field, 'output') };
        }
        const tint = select(settings, '強調色', ['赤','水色','黄']);
        const light = check(settings, '明るさの差を抑える', false);
        if(resume){ranges.diff.el.value=resume.book.sensitivity;light.checked=resume.book.light;}
        tint.onchange = schedule;
        light.onchange = () => { difference = null; schedule(); };
        const stats = node(settings, 'span', '', 'pa-diff-stats');
        const help = hint(body, '');
        const updateRegistration = (record,index=1) => {
            const wrap = pair[index], layer = wrap.querySelector('.shift-photo-compare-mark-layer');
            const changes=follow.checked?plan(app.photoReviewScene(wrap),index,record).changes:null;
            layer.querySelector('.photo-registration')?.remove();
            if (record) layer.insertAdjacentHTML('beforeend', app.photoRegistrationHTML(record));
            app.renderPhotoRegistration(layer);
            if(changes?.size)app.applyPhotoTransformPlan(wrap,changes);
            // A calibration made before a different scale is unsafe to reuse.
            const before=images[index].registration?.matrix||[1,0];
            const after=record?.matrix||[1,0];
            if(app.photoGuideState(wrap)?.scale && (before.length===9||after.length===9||Math.abs(Math.hypot(...before.slice(0,2))-Math.hypot(...after.slice(0,2)))>.00001)) {
                app.savePhotoGuide(wrap,{scale:null});
                for(const m of layer.querySelectorAll('[data-auto-measure]'))delete m.dataset.autoMeasure;
            }
            return {wrap};
        };
        const applyPosition = () => solvedBase ? [updateRegistration(solvedBase,0),updateRegistration(solved)] : [updateRegistration(solved)];
        const save = record => {
            if (blocked || drag || hasMasks()) return;
            commit(() => record?applyPosition():[updateRegistration(null)],record?(solvedBase?'2枚の台形補正を反映しました':photoName(pair[1])+'の位置を合わせました'):photoName(pair[1])+'の位置を元に戻しました');
        };
        const reset = button(actions, '補正を解除', () => save(null), 'reset');
        reset.title='補正する写真だけ元に戻します';
        const both=button(actions,'両方の補正を解除',()=>{
            if(!blocked&&!drag&&!hasMasks())commit(()=>[updateRegistration(null,0),updateRegistration(null)],'2枚の補正を元に戻しました');
        },'reset-pair');
        const apply = primary('この位置で適用', () => { if (solved) save(solved); });
        const hasMasks = () => [...pair, global].some(w => w?.querySelector(markSelector + '[data-mode="mosaic"]'));
        const output = app.installPhotoComparisonOutput(ui,{
            viewer,canvas,settings,schedule,updateRegistration,applyPosition,hasMasks,projected,resume,
            invalidate(){difference=null;},ensureDifference,guide,
            state:()=>({pair,images,solved,solvedBase,mode,blocked,comparison,difference,value:+ranges[mode]?.el.value,
                tint:+tint.value,brightness:light.checked,stats:stats.textContent,sensitivity:+ranges.diff.el.value,
                fit:images&&images[0].img&&images[1].img?fitted(images[0].img.naturalHeight/images[0].img.naturalWidth,
                    images[1].img.naturalHeight/images[1].img.naturalWidth):null}),
            hold(active){
                base.disabled=target.disabled=active;
                for(const [id,tab]of Object.entries(tabs))tab.disabled=blocked||(active&&id!==mode);
                apply.disabled=!solved||active;reset.disabled=both.disabled=blocked||active;
                apply.hidden=active;
            }
        });
        function schedule() {
            if (!frame) frame = requestAnimationFrame(() => { frame = 0; showComparison(); });
        }
        function ensureDifference(){
            const w=canvas.width,h=canvas.height;
            if(!difference){
                const pixels=comparison.map(c=>c.getContext('2d').getImageData(0,0,w,h).data);
                difference=app.photoDifferenceMap(...pixels,w,h,light.checked,output.mask(w,h));
            }
            return app.photoDifferenceLayer(difference,w,h,+ranges.diff.el.value,+tint.value);
        }
        function showComparison() {
            if (mode === 'points' || blocked) return;
            const { img } = images[1], limit = 1152 / Math.max(img.naturalWidth, img.naturalHeight);
            const w = Math.max(1, Math.round(img.naturalWidth * limit)), h = Math.max(1, Math.round(img.naturalHeight * limit));
            if (!comparison) {
                comparison = images.map((s, i) => raster(s.img, (i?solved:solvedBase) || s.registration, w, h, img.naturalHeight / img.naturalWidth));
                canvas.width = w; canvas.height = h;
                canvas.style.setProperty('--pad-ratio', String(w / h));
            }
            const [left, right] = comparison, range = ranges[mode], v = Number(range.el.value);
            range.out.textContent = v + '%';
            stats.textContent = '';
            ctx.fillStyle = '#172033'; ctx.fillRect(0, 0, w, h);
            ctx.drawImage(right, 0, 0);
            if (mode === 'wipe') {
                const x = Math.round(w * v / 100);
                const f = w / (canvas.clientWidth || 400);
                ctx.save();
                ctx.beginPath(); ctx.rect(0, 0, x, h); ctx.clip();
                ctx.fillRect(0, 0, w, h); ctx.drawImage(left, 0, 0);
                ctx.restore();
                output.paint();
                if (v > 0 && v < 100) {
                    for (const [width, color] of [[4, '#102033'], [2, '#fff']]) {
                        ctx.fillStyle = color; ctx.fillRect(x - width * f / 2, 0, width * f, h);
                    }
                    ctx.fillStyle = '#0d293a';
                    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2 * f;
                    ctx.beginPath(); ctx.arc(x, h / 2, 16 * f, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                    for (const s of [-1,1]) {
                        ctx.beginPath(); ctx.moveTo(x + s * 5 * f, h / 2 - 5 * f);
                        ctx.lineTo(x + s * 10 * f, h / 2); ctx.lineTo(x + s * 5 * f, h / 2 + 5 * f); ctx.stroke();
                    }
                }
            } else if (mode === 'blend') {
                ctx.globalAlpha = v / 100; ctx.drawImage(left, 0, 0); ctx.globalAlpha = 1;
            } else {
                try { ensureDifference(); }
                catch {
                    stats.textContent='写真の画素を読み取れません。端末内の画像をお試しください。';
                    return;
                }
                const { layer,changed,shared }=difference;
                ctx.fillStyle = 'rgba(4,13,28,.32)'; ctx.fillRect(0, 0, w, h);
                ctx.drawImage(layer, 0, 0);
                stats.textContent = shared ? (output.hasAreas?'指定範囲の約 ':'共通範囲の約 ') + (changed * 100 / shared).toFixed(1) + '% を強調' : '重なる範囲がありません';
                output.paint();
            }
            output.overlay();
            if(shortcut&&mode==='diff'){
                const dest=shortcut==='batch'?'comparison-batch':'comparison-tools';
                shortcut=null;
                const action=body.querySelector('[data-anno-action="'+dest+'"]');
                action?.click();action?.scrollIntoView({block:'nearest'});
            }
        }
        function paintPins() {
            panes.forEach(({ canvas: c, title, holder }, j) => {
                const { image } = images[j], g = c.getContext('2d');
                g.clearRect(0,0,c.width,c.height);g.drawImage(image, 0, 0, c.width, c.height);
                title.textContent = photoName(pair[j]) + (j ? '　補正前' : '　基準');
                c.setAttribute('aria-label', title.textContent + 'の目印');
                holder.classList.toggle('pa-active', j === Math.floor((points.length < count*2 ? points.length : focus) / count));
                const f = c.width / (c.clientWidth || 360);
                if(count===4&&points.length>j*4+1){
                    const frame=points.slice(j*4,j*4+4);
                    g.save();g.beginPath();
                    frame.forEach((p,i)=>i?g.lineTo(p.x*c.width,p.y*c.height):g.moveTo(p.x*c.width,p.y*c.height));
                    if(frame.length===4){g.closePath();g.fillStyle='rgba(45,212,191,.14)';g.fill();}
                    g.strokeStyle='#0f172a';g.lineWidth=4*f;g.stroke();
                    g.strokeStyle='#99f6e4';g.lineWidth=2*f;g.setLineDash([6*f,3*f]);g.stroke();g.restore();
                }
                for (let i = j * count; i < Math.min((j+1)*count, points.length); i++) {
                    const p = points[i], x = p.x * c.width, y = p.y * c.height;
                    const color = ['#2dd4bf','#fbbf24','#7dd3fc','#fda4af'][i%count];
                    g.beginPath();
                    g.moveTo(x - f * 11, y); g.lineTo(x + f * 11, y);
                    g.moveTo(x, y - f * 11); g.lineTo(x, y + f * 11);
                    if (i === focus) { g.moveTo(x + f * 13, y); g.arc(x, y, f * 13, 0, 2 * Math.PI); }
                    for (const [w, shade] of [[4, '#0f172a'], [2, color]]) { g.strokeStyle = shade; g.lineWidth = f * w; g.stroke(); }
                    const cx = x + (x > c.width / 2 ? -17 : 17) * f, cy = y + (y < c.height / 2 ? 17 : -17) * f;
                    g.beginPath(); g.arc(cx, cy, f * 10, 0, 2 * Math.PI);
                    g.fillStyle = color; g.fill();
                    g.font = 'bold ' + f * 13 + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
                    g.fillStyle = '#0f172a'; g.fillText(String(i % count + 1), cx, cy);
                }
            });
        }
        function draw() {
            loupe.hidden = true;
            const picking = mode === 'points';
            output.modeChanged(mode,blocked);
            for (const [key, tab] of Object.entries(tabs)) {
                tab.disabled = blocked;
                tab.setAttribute('aria-pressed', String(key === mode));
            }
            methods.hidden = stage.hidden = tools.hidden = blocked || !picking;
            rectify.parentElement.hidden=count!==4;
            flat.setAttribute('aria-pressed',String(count===2));
            perspective.setAttribute('aria-pressed',String(count===4));
            both.hidden=blocked||!app.photoRegistration(pair[0])||!app.photoRegistration(pair[1]);
            viewer.hidden = settings.hidden = blocked || picking;
            delete guide.dataset.standard;
            help.hidden = blocked;
            apply.disabled = true;
            reset.hidden = !app.photoRegistration(pair[1]);
            reset.disabled = blocked;
            back.disabled = restart.disabled = !points.length;
            solved = solvedBase = null; say('');
            if (blocked) return;
            const { img, registration } = images[1];
            status.textContent='';
            if(count===4&&points.length===8){
                const ref=images[0].img;
                const match=app.photoPerspectivePair(points,ref.naturalHeight/ref.naturalWidth,img.naturalHeight/img.naturalWidth,
                    images.map(s=>s.registration),rectify.value==='0');
                if(match){solvedBase=match.base;solved=match.target;}
            }else if (count===2 && points.length === 4) {
                const ref = images[0].img, ratio = img.naturalHeight / img.naturalWidth;
                const reference = app.photoReferencePoints(points.slice(0, 2), ref.naturalHeight / ref.naturalWidth, ratio);
                solved = app.solvePhotoRegistration(reference, points.slice(2), ratio, registration);
            }
            apply.disabled = !solved;
            if(count===4&&points.length===8){
                say(solved?'台形補正案 ・ 左右比較で仕上がりを確認できます。':'四隅を左上から時計回りに指定し、点の間隔を広げてください。');
            }else if (solved) {
                const [a, b] = solved.matrix;
                say('補正案　' + Math.round(100 * Math.hypot(a, b)) + '% ・ ' + (Math.atan2(b, a) * 180 / Math.PI).toFixed(1) + '°');
            } else if (count===2&&points.length === 4) say('2点が近すぎるか倍率が範囲外です。目印を調整してください。');
            else if (!picking) say('現在の写真で比較中。位置合わせは「目印を指定」から。');
            if (picking) {
                const j = Math.floor(points.length / 2), step = points.length % 2 + 1;
                guide.textContent = j < 2 ? photoName(pair[j]) + 'で ' + step + '点目' + (j ? '（基準の' + step + 'と同じ場所）' : '') + 'を押してください' :
                    '4点を調整できます。「重ねる」「左右比較」「変化を強調」で補正案を確認できます。';
                help.textContent = '離れた目印を同じ順で2点ずつ指定。目印はドラッグか矢印キーで1画素ずつ移動できます（Shiftで10画素）。';
                if(count===4){
                    const side=Math.floor(points.length/4),k=points.length%4;
                    guide.textContent=side<2?photoName(pair[side])+' の '+(k+1)+'点目（'+order[k]+'）を押してください':
                        '四隅をドラッグで調整し、重ねる・左右比較・変化を強調で確認できます。';
                    help.textContent='同じ平面の左上 → 右上 → 右下 → 左下を2枚とも指定します。補正する写真の寸法基準は解除されます。';
                }
                if(follow.checked){
                    help.textContent+=' 図形は写真に合わせて変形し、文字・画像は中心を移動します。共通レイヤーは固定です。';
                    if(solved&&!drag){
                        const plans=[solvedBase,solved].map((record,i)=>record&&plan(app.photoReviewScene(pair[i]),i,record)).filter(Boolean);
                        const total=plans.reduce((n,p)=>n+p.changes.size,0),skipped=plans.reduce((n,p)=>n+p.skipped,0);
                        status.textContent='追従 '+total+'件'+(skipped?' ・ ロックや範囲外など '+skipped+'件は固定':'');
                    }
                }else help.textContent+=' 図形は元の位置に残ります。';
                pins.forEach((b,i)=>{
                    b.hidden=i>=count*2;b.disabled=!points[i];b.setAttribute('aria-pressed',String(i===focus));
                    b.textContent=(i<count?'基準 ':'補正 ')+(count===4?order[i%4]:1+i%2);
                });
                paintPins();
            } else {
                for (const [key, r] of Object.entries(ranges)) r.field.hidden = key !== mode;
                tint.parentElement.hidden = light.parentElement.hidden = mode !== 'diff';
                viewer.classList.toggle('pa-wipe', mode === 'wipe');
                const l = photoName(pair[0]), r = photoName(pair[1]) + (solved ? '（補正案）' : '');
                guide.textContent = mode === 'wipe' ? '左　' + l + '　｜　右　' + r + '　境界を左右にドラッグ' :
                    mode === 'blend' ? r + ' に ' + l + ' を重ねて確認' : l + ' との色の差を ' + r + ' に表示';
                guide.dataset.standard=guide.textContent;
                canvas.setAttribute('aria-label', guide.textContent);
                help.textContent = mode === 'diff' ? '影や照明、位置のずれも含む目安です。自動囲みの候補は押して除外できます。' :
                    mode==='wipe'?'「比較に描画」で注釈を追加できます。描画中も中央のつまみで境界を移動できます。':
                    '目印を4点指定して「この位置で適用」を押すと補正が保存されます。';
                if(solved&&app.photoGuideState(pair[1])?.scale)help.textContent+=' 倍率を変更すると寸法の基準を解除します。';
                showComparison();
            }
        }
        function load(changed) {
            output.clear();
            if (base.value === target.value) (changed === base ? target : base).selectedIndex = (+changed.value + 1) % wraps.length;
            pair = [wraps[+base.value], wraps[+target.value]];
            points = []; focus = -1; drag = comparison = difference = null;
            const masks = hasMasks();
            images = pair.map(w => ({ img: w.querySelector(':scope > img'), registration: app.photoRegistration(w) }));
            follow.checked=count===4||images.some(s=>s.registration?.matrix?.length===9);
            blocked = masks || images.some(({ img }) => !img?.naturalWidth);
            guide.textContent = masks ? 'モザイクの範囲を保つため、位置合わせ・比較はモザイクを入れる前に行ってください。' : '写真を読み込んでいます。';
            if (!blocked) images.forEach((s, i) => {
                s.image = app.photoAlignedImage(s.img, s.registration, 2200);
                const f = 1350 / Math.max(s.img.naturalWidth, s.img.naturalHeight);
                const c = panes[i].canvas;
                c.width = Math.max(1, Math.round(s.img.naturalWidth * f));
                c.height = Math.max(1, Math.round(s.img.naturalHeight * f));
            });
            else {
                panes.forEach(({ canvas }) => { canvas.width = 1; });
                canvas.width = 1;
            }
            draw();
        }
        function magnify(j, p) {
            clearTimeout(hideTimer);
            const c = panes[j].canvas, rect = c.getBoundingClientRect();
            const { image } = images[j], g = loupe.getContext('2d');
            const w = image.naturalWidth || image.width, h = image.naturalHeight || image.height;
            const scale = Math.max(2, 9 * rect.width / w);
            g.fillStyle = '#0f172a'; g.fillRect(0, 0, 240, 240);
            g.imageSmoothingEnabled = false;
            g.drawImage(image, 120 - p.x * w * scale, 120 - p.y * h * scale, w * scale, h * scale);
            g.beginPath();
            for (const k of [-1,1]) {
                g.moveTo(120 + 5 * k,120); g.lineTo(120 + 45 * k,120);
                g.moveTo(120,120 + 5 * k); g.lineTo(120,120 + 45 * k);
            }
            for (const [size, shade] of [[6,'#031321'],[3,'#5eead4']]) { g.lineWidth = size; g.strokeStyle = shade; g.stroke(); }
            loupe.hidden = false;
            const x = rect.left + p.x * rect.width, y = rect.top + p.y * rect.height;
            const d = loupe.offsetWidth;
            loupe.style.left = Math.max(5, Math.min(innerWidth - d - 5, x > innerWidth / 2 ? x - d - 32 : x + 32)) + 'px';
            loupe.style.top = Math.max(5, Math.min(innerHeight - d - 5, y - d - 18)) + 'px';
        }
        function showPin() {
            if (focus < 0) return;
            magnify(Math.floor(focus/count), points[focus]);
            hideTimer = setTimeout(() => { loupe.hidden = true; }, 1400);
        }
        panes.forEach(({ canvas: c }, j) => {
            c.dataset.touchAim='1';
            const at = e => {
                e=app.photoCursorEvent(e);
                const r = c.getBoundingClientRect();
                return { x: clamp((e.clientX - r.left) / r.width), y: clamp((e.clientY - r.top) / r.height) };
            };
            const nearest = (e, p) => {
                const r = c.getBoundingClientRect();
                let best = e.pointerType === 'touch' ? 23 : 15, index = -1;
                for (let i = j * count; i < Math.min((j+1)*count, points.length); i++) {
                    const d = Math.hypot((points[i].x - p.x) * r.width, (points[i].y - p.y) * r.height);
                    if (d < best) { best = d; index = i; }
                }
                return index;
            };
            c.onpointerdown = e => {
                if (blocked || drag || e.button !== 0) return;
                e.preventDefault();
                const p = at(e), i = nearest(e, p);
                if (i < 0 && j !== Math.floor(points.length / count)) return say(points.length === count*2 ?
                    '目印の十字をドラッグして動かしてください。' : '明るい枠の写真に印を付けてください。');
                c.focus({ preventScroll: true });
                c.setPointerCapture(e.pointerId);
                drag = { id: e.pointerId, before: [...points], focus, start: p, origin: points[i] || p };
                focus = i < 0 ? points.length : i;
                if (i < 0) points.push(p);
                apply.disabled = true;
                paintPins(); magnify(j, points[focus]);
            };
            c.onpointermove = e => {
                if (blocked) return;
                if (!drag) {
                    const p = at(e), picked = nearest(e, p) >= 0;
                    c.style.cursor = picked ? 'grab' : 'crosshair';
                    if (e.pointerType === 'mouse' && (picked || j === Math.floor(points.length / count))) magnify(j,p);
                    else loupe.hidden = true;
                    return;
                }
                if (e.pointerId !== drag.id) return;
                const p = at(e);
                points[focus] = { x: clamp(drag.origin.x + p.x - drag.start.x), y: clamp(drag.origin.y + p.y - drag.start.y) };
                paintPins(); magnify(j, points[focus]);
            };
            c.onpointerup = e => {
                if (e.pointerId !== drag?.id) return;
                c.onpointermove(e);
                drag = comparison = difference = null;
                draw();
            };
            c.onpointerleave = () => { if (!drag) loupe.hidden = true; };
            c.onlostpointercapture = c.onpointercancel = e => { if (e.pointerId === drag?.id) cancel(); };
        });
        function cancel() {
            points = drag.before; focus = drag.focus; drag = null; draw();
        }
        keyboard(e => {
            if (output.key(e)) return true;
            if (drag && e.key === 'Escape') { cancel(); return true; }
            if (drag || blocked || mode !== 'points' || focus < 0 || e.ctrlKey || e.metaKey || e.altKey ||
                !/^Arrow(Left|Right|Up|Down)$/.test(e.key) || !e.target.matches('canvas,[data-anno-action^="pin-"]')) return false;
            const p = points[focus], { img } = images[Math.floor(focus/count)], step = e.shiftKey ? 10 : 1;
            p.x = clamp(p.x + ((e.key === 'ArrowRight') - (e.key === 'ArrowLeft')) * step / img.naturalWidth);
            p.y = clamp(p.y + ((e.key === 'ArrowDown') - (e.key === 'ArrowUp')) * step / img.naturalHeight);
            comparison = difference = null;
            draw(); showPin();
            return true;
        });
        let sliding;
        canvas.onpointerdown = e => {
            if (e.button || sliding != null || blocked || output.down(e) || mode !== 'wipe') return;
            e.preventDefault();
            sliding = e.pointerId; canvas.setPointerCapture(sliding);
            canvas.onpointermove(e);
        };
        canvas.onpointermove = e => {
            if (output.move(e) || e.pointerId !== sliding || mode !== 'wipe') return;
            const rect = canvas.getBoundingClientRect();
            ranges.wipe.el.value = Math.round(100 * clamp((e.clientX - rect.left) / rect.width));
            schedule();
        };
        canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = e => {
            if (output.up(e) || e.pointerId !== sliding) return;
            if (e.type === 'pointerup') canvas.onpointermove(e);
            sliding = null;
        };
        base.onchange = () => load(base);
        target.onchange = () => load(target);
        load();
        const startFour=!!ui.context._startPerspective;
        if(startFour&&!blocked)changeKind(4);
        const refresh = () => { if (blocked) {load();if(startFour&&!blocked)changeKind(4);} };
        const imgs = wraps.map(w => w.querySelector(':scope > img')).filter(Boolean);
        imgs.forEach(img => img.addEventListener('load', refresh));
        return () => {
            output.dispose();clearTimeout(hideTimer); cancelAnimationFrame(frame);
            imgs.forEach(img => img.removeEventListener('load', refresh));
        };
    };
})();
