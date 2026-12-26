(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const clip = (v,l,h) => Math.max(l,Math.min(h,v));
    const move = (box, dx, dy) => ({ ...box, x: box.x + dx, y: box.y + dy });
    const overlap = (a, b, gap) => Math.max(0, Math.min(a.x+a.w,b.x+b.w) - Math.max(a.x,b.x) + gap) *
        Math.max(0, Math.min(a.y+a.h,b.y+b.h) - Math.max(a.y,b.y) + gap);
    const conflict = (a,b,gap) => a.boxes.some(p => b.boxes.some(q => overlap(p,q,gap) > .01));
    const extent = boxes => {
        const x = Math.min(...boxes.map(b => b.x)), y = Math.min(...boxes.map(b => b.y));
        return { x, y, w: Math.max(...boxes.map(b => b.x+b.w)) - x, h: Math.max(...boxes.map(b => b.y+b.h)) - y };
    };

    const labels = ['text','boxedText','callout','number'];
    const relevant = m => labels.includes(m.dataset.mode) || m.dataset.lensZoom;
    function entries({ app, global, selected, markSelector, wraps }, wrap, scene, ctx, only = false, fixed = false, zones) {
        const { bounds, photo, projection } = scene;
        const items = [];
        const add = (mark, shared) => {
            const d = mark.dataset, mode = d.mode;
            if (mark.hidden || mark.classList.contains('shift-photo-compare-animation-hidden')) return;
            if (!relevant(mark) && !['table','dimension','rect','triangle','circle','mosaic'].includes(mode)) return;
            const r = app.getShiftPhotoCompareMarkVisualRect(mark);
            if (!r.width || !r.height || r.left >= bounds.right || r.right <= bounds.left || r.top >= bounds.bottom || r.bottom <= bounds.top) return;
            const rect = { x:r.left-bounds.left, y:r.top-bounds.top, w:r.width, h:r.height };
            const editable = !shared && (!only || selected.includes(mark)) && !app.isShiftPhotoCompareMarkLocked(mark) &&
                !d.groupId && !d.copyGroup && !d.lensGroup && !d.pairId && d.regionComment !== '1';
            if (labels.includes(mode)) {
                items.push({ mark, annotation:!shared, boxes:[rect], priority:mode === 'number' ? 2 : 0,
                    movable:editable && !(fixed && mode === 'number') });
                return;
            }
            if (d.lensZoom || rect.w * rect.h < photo.width * photo.height * .5) items.push({ mark,boxes:[rect] });
            if (!d.lensZoom || shared) return;
            const lens = app.photoLensBox(app.photoMaskGeometry(mark,projection),photo,d);
            const boxes = [{ x:lens.x-lens.edgeX, y:lens.y-lens.edgeY,w:2*lens.edgeX,h:2*lens.edgeY }];
            const caption = app.photoLensLabel(lens,photo,ctx);
            if (caption) boxes.push(caption);
            items.push({ mark, annotation:true, lens, boxes, priority:1, movable:editable });
        };
        scene.marks.forEach(m => add(m,false));
        if (global && global !== wrap) global.querySelectorAll(markSelector).forEach(m => add(m,true));
        const protect = (list,r) => {
            for(const [l,t,right,bottom] of list||[]){
                const x=r.x+l*r.width, y=r.y+t*r.height;
                const box={x,y,w:(right-l)*r.width,h:(bottom-t)*r.height};
                if (x+box.w>0 && y+box.h>0 && x<bounds.width && y<bounds.height)
                    items.push({protected:true,boxes:[box]});
            }
        };
        protect(zones||app.photoGuideState(wrap)?.zones,photo);
        for(const other of wrap===global ? (wraps||[]) : [global]){
            const blocks=other && app.photoGuideState(other)?.zones;
            if (!blocks?.length)continue;
            const rect=other===global?other.getBoundingClientRect():app.getShiftPhotoCompareDisplayImageRect(other);
            if(rect)protect(blocks,{x:rect.left-bounds.left,y:rect.top-bounds.top,width:rect.width,height:rect.height});
        }
        return items;
    }
    P.photoLeaderObstacles=function(ui,wrap,scene,mark,ctx){
        const boxes=entries(ui,wrap,scene,ctx).filter(i=>i.mark!==mark)
            .flatMap(i=>i.boxes.map(r=>({...r,protected:!!i.protected})));
        for(const m of scene.marks){
            if(!['image','video','xmark'].includes(m.dataset.mode))continue;
            const b=ui.app.getShiftPhotoCompareMarkVisualRect(m);
            if(b.width*b.height<scene.photo.width*scene.photo.height*.55)boxes.push({x:b.left-scene.bounds.left,y:b.top-scene.bounds.top,w:b.width,h:b.height});
        }
        return boxes;
    };
    function collisionCount(plan, gap) {
        let n = 0;
        for (let i = 0; i < plan.length; i++) for (let j = i + 1; j < plan.length; j++) {
            if ((plan[i].annotation || plan[j].annotation) && conflict(plan[i],plan[j],gap)) n++;
        }
        return n;
    }
    function summaries(ui, gap) {
        const result = new Map(), ctx = document.createElement('canvas').getContext('2d');
        for (const wrap of [...ui.wraps,ui.global]) {
            if (!wrap || !Array.from(wrap.querySelectorAll(ui.markSelector)).some(relevant)) continue;
            const scene = ui.app.photoReviewScene(wrap);
            result.set(wrap,scene ? collisionCount(entries(ui,wrap,scene,ctx),gap) : 0);
        }
        return result;
    }

    // Recheck after the existing mark list has settled, never on each drag
    // frame. The badge is a suggestion only. Moving still requires Apply.
    P.watchPhotoLayout = function (overlay, signal, trigger, tab, markSelector) {
        const list = overlay.querySelector('#shift-photo-compare-mark-list');
        const original = trigger.title;
        let timer;
        const check = () => {
            clearTimeout(timer);
            if (!trigger.isConnected || signal.aborted) return;
            const grid = overlay.querySelector('.shift-photo-compare-grid');
            if (!grid) return;
            const wraps = Array.from(grid.querySelectorAll('.shift-photo-compare-image-wrap'));
            const global = grid.querySelector('.shift-photo-compare-global-layer');
            const counts = summaries({ app:this, wraps, global, selected:[], markSelector },5);
            const total = Array.from(counts.values()).reduce((sum,n) => sum+n,0);
            const tip = total ? '注釈の重なり ' + total + '組。配置調整で移動案を確認できます。' : '';
            trigger.title = tip ? tip + '　' + original : original;
            tab.title = tip || '注釈の重なりを確認して配置を整える';
            for (const button of [trigger,tab]) {
                button.classList.toggle('pa-has-overlaps',total>0);
                if (tip) button.setAttribute('aria-description',tip);
                else button.removeAttribute('aria-description');
            }
        };
        const schedule = () => { clearTimeout(timer); timer = setTimeout(check,380); };
        const observer = new MutationObserver(schedule);
        if (list) observer.observe(list,{childList:true});
        window.addEventListener('resize',schedule,{signal});
        overlay.addEventListener('load',schedule,{capture:true,signal});
        signal.addEventListener('abort',() => { clearTimeout(timer); observer.disconnect(); },{once:true});
        schedule();
        return check;
    };

    // Keep non-conflicting objects in place. Every accepted move reduces the
    // number of conflicts, without trading an existing collision for a new one.
    P.photoLayoutPlan = function (items, photo, gap) {
        const plan = items.map(item => ({ ...item, dx: 0, dy: 0 }));
        const before = collisionCount(plan,gap);
        const order = plan.filter(p => p.movable).sort((a,b) => a.priority - b.priority);
        for (const item of order) {
            const other = plan.filter(p => p !== item);
            const prior = other.filter(p => conflict(item,p,gap));
            if (!prior.length) continue;
            const box = extent(item.boxes);
            const x0 = photo.x - box.x, x1 = photo.x + photo.width - box.x - box.w;
            const y0 = photo.y - box.y, y1 = photo.y + photo.height - box.y - box.h;
            if (x1 < x0 || y1 < y0) continue;
            let best;
            const seen = new Set();
            function test(dx,dy) {
                dx = clip(dx,x0,x1); dy = clip(dy,y0,y1);
                const distance = dx*dx + dy*dy;
                if (distance < .01 || (best?.left === 0 && distance >= best.distance)) return;
                const key = Math.round(dx * 20) + '/' + Math.round(dy * 20);
                if (seen.has(key)) return;
                seen.add(key);
                const boxes = item.boxes.map(b => move(b,dx,dy));
                let left = 0;
                for (const obstacle of other) {
                    if (!conflict({boxes},obstacle,gap)) continue;
                    if (obstacle.protected || !prior.includes(obstacle) || ++left >= prior.length || left > best?.left) return;
                }
                if (!best || left < best.left || (left === best.left && distance < best.distance)) best = { boxes, dx, dy, distance, left };
            }
            const xs = [0,x0,x1], ys = [0,y0,y1];
            for (const o of other) for (const q of o.boxes) {
                xs.push(q.x - gap - box.w - box.x, q.x + q.w + gap - box.x);
                ys.push(q.y - gap - box.h - box.y, q.y + q.h + gap - box.y);
            }
            const nearest = values => Array.from(new Set(values)).sort((a,b) => Math.abs(a) - Math.abs(b)).slice(0,22);
            const vx = nearest(xs), vy = nearest(ys);
            for (const x of vx) for (const y of vy) test(x,y);
            if (!best || best.left) {
                for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) test(x0+(x1-x0)*i/12,y0+(y1-y0)*j/12);
            }
            if (best) Object.assign(item,best);
        }
        return { before, after: collisionCount(plan,gap), moved: plan.filter(p => p.dx || p.dy) };
    };

    P.photoLayoutEditor = function (ui) {
        const { app, wraps, global, selected, body, commit, primary, say, node, row, button, select, check, hint,
            names, markSelector, wrapOf, photoName, stateOf } = ui;
        const overlap = summaries(ui,5);
        const scopes = [...wraps,...(global && (overlap.has(global)||app.photoGuideState(global)?.zones) ? [global] : [])];
        if (!scopes.length) {
            hint(body, '文字・吹き出し・番号・拡大窓を入れると、重なって読みにくい注釈の移動先を提案します。');
            return;
        }
        const bar = row(body);
        const caption = (wrap,count) => photoName(wrap) + (count ? ' ・ 重なり ' + count + '組' : '');
        const focus = scopes.indexOf(selected[0] && wrapOf(selected[0]));
        const first = focus >= 0 ? focus : Math.max(0, scopes.findIndex(w => overlap.get(w)));
        const chooser = select(bar, '対象', scopes.map(w => caption(w,overlap.get(w))), first);
        const gap = select(bar, '間隔', ['狭め','標準','広め'], 1);
        const fixed = check(bar, '番号を固定', false);
        const only = check(bar, '選択中だけ移動', false);
        only.parentElement.hidden = !selected.some(relevant);
        const options = row(body);
        const current = button(options, '元の配置', () => display(false), 'layout-before');
        const proposed = button(options, '配置案', () => display(true), 'layout-after');
        const summary = node(options,'strong','','pa-instruction');
        const protect = row(body);
        const pen = button(protect,'隠さない範囲を指定',()=>{
            defining=!defining;pen.setAttribute('aria-pressed',String(defining));
            pen.textContent=defining?'指定を終了':'隠さない範囲を指定';
            canvas.classList.toggle('zone-drawing',defining);
            if(defining) say('写真上をドラッグして、文字や拡大窓を置かない範囲を囲みます。');
            else say('橙色の保護範囲は写真には写りません。');
        },'protect');
        pen.setAttribute('aria-pressed','false');
        const pop = button(protect,'1つ戻す',()=>{zones.pop();update();},'zone-back');
        const discard = button(protect,'範囲クリア',()=>{zones=[];update();},'zone-clear');
        const count = node(protect,'span','','pa-hint');
        const stage = node(body, 'div', null, 'pa-pad pa-layout');
        const canvas = node(stage, 'canvas');
        canvas.setAttribute('aria-label','配置のプレビュー');
        const ctx = canvas.getContext('2d');
        const info = hint(body, '');
        hint(body, '水色の枠が移動する注釈です。拡大窓は窓だけを移動します。ロック中・グループ・連動中の注釈はそのままです。');
        let wrap, scene, plan, changes, old, next, seq = 0, showing, zones=[], original='[]', defining=false, drag;
        const dirty=()=>JSON.stringify(zones)!==original;
        const point=e=>{
            const r=canvas.getBoundingClientRect();
            return [clip((e.clientX-r.left)/r.width,0,1),clip((e.clientY-r.top)/r.height,0,1)];
        };
        function zone(p,q){
            return [Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])];
        }
        canvas.onpointerdown=e=>{
            if(!defining||drag||!next||e.button)return;
            if(zones.length>=24)return say('保護範囲は24件までです。');
            e.preventDefault();canvas.setPointerCapture(e.pointerId);
            drag={id:e.pointerId,p:point(e),q:point(e)};
        };
        canvas.onpointermove=e=>{
            if(e.pointerId!==drag?.id)return;
            drag.q=point(e);display(showing);
        };
        canvas.onpointerup=e=>{
            if(e.pointerId!==drag?.id)return;
            const z=zone(drag.p,point(e));drag=null;
            if((z[2]-z[0])*canvas.clientWidth<4||(z[3]-z[1])*canvas.clientHeight<4){display(showing);return;}
            zones.push(z);update();
        };
        canvas.onpointercancel=canvas.onlostpointercapture=e=>{
            if(e.pointerId===drag?.id){drag=null;display(showing);}
        };
        ui.keyboard(e=>{if(e.key==='Escape'&&drag){drag=null;display(showing);return true;}return false;});
        const apply = primary('配置案を適用', () => {
            if (drag || !next || (!dirty() && !(showing && changes?.size))) return;
            if (Array.from(changes.keys()).some(m => !m.isConnected || app.isShiftPhotoCompareMarkLocked(m))) return update();
            commit(() => {
                const states = [];
                if(dirty()){app.savePhotoGuide(wrap,{zones});states.push({wrap});}
                if(showing) for (const [mark, patch] of changes) {
                    Object.assign(mark.style, patch.style || {});
                    Object.assign(mark.dataset, patch.data || {});
                    states.push(stateOf(mark));
                }
                return states;
            }, showing&&changes.size ? changes.size + '件の注釈を移動しました' : '隠さない範囲を更新しました');
        });
        function display(after) {
            showing = after;
            proposed.setAttribute('aria-pressed',String(after));
            current.setAttribute('aria-pressed',String(!after));
            const pad = after ? next : old;
            apply.disabled = !!drag || !next || (!dirty() && !(after && changes?.size));
            apply.textContent = !dirty() ? '配置案を適用' : after && changes?.size ? '範囲と配置を適用' : '範囲だけ保存';
            pop.disabled=discard.disabled=!zones.length||!!drag;chooser.disabled=dirty()||!!drag;
            count.textContent='保護範囲 '+zones.length+'件';
            if (!pad) return;
            canvas.width = pad.width; canvas.height = pad.height;
            canvas.style.setProperty('--pad-ratio', String(pad.width/pad.height));
            ctx.drawImage(pad,0,0);
            const { photo } = scene;
            const scale = pad.width / photo.width, px = pad.width / (canvas.clientWidth || 400);
            ctx.save();
            for(const z of drag?[...zones,zone(drag.p,drag.q)]:zones){
                const x=z[0]*pad.width, y=z[1]*pad.height, w=(z[2]-z[0])*pad.width, h=(z[3]-z[1])*pad.height;
                ctx.fillStyle='rgba(245,158,11,.20)';ctx.fillRect(x,y,w,h);ctx.lineWidth=2*px;ctx.strokeStyle='#f59e0b';ctx.strokeRect(x,y,w,h);
            }
            ctx.restore();
            ctx.setLineDash([6*px,3*px]);
            for (const { boxes, dx, dy } of plan.moved) {
                for (const b of boxes) {
                    const x = (b.x - photo.x - (after ? 0 : dx)) * scale, y = (b.y - photo.y - (after ? 0 : dy)) * scale;
                    for (const [stroke, color] of [[4,'#0b243b'],[2,'#5eead4']]) {
                        ctx.lineWidth = stroke*px; ctx.strokeStyle = color; ctx.strokeRect(x,y,b.w*scale,b.h*scale);
                    }
                }
            }
        }
        async function update() {
            const id = ++seq;
            if (wrap !== scopes[+chooser.value]) {
                wrap=scopes[+chooser.value];
                zones=(app.photoGuideState(wrap)?.zones||[]).slice();original=JSON.stringify(zones);
            }
            scene = app.photoReviewScene(wrap);
            apply.disabled = current.disabled = proposed.disabled = true;
            canvas.hidden = true; old = next = null;
            summary.textContent = ''; info.textContent = '';
            if (!scene) return say('写真が読み込まれてから開いてください。');
            const { photo,bounds } = scene;
            const items = entries(ui,wrap,scene,ctx,only.checked,fixed.checked,zones);
            plan = app.photoLayoutPlan(items,photo,[0,5,12][+gap.value]);
            changes = new Map();
            const descriptions = [];
            for (const { mark,dx,dy,lens } of plan.moved) {
                const d = mark.dataset;
                if (lens) {
                    changes.set(mark,{ data:{ lensX: String(100*(lens.x+dx-photo.x)/photo.width), lensY:String(100*(lens.y+dy-photo.y)/photo.height) } });
                } else {
                    changes.set(mark,{ style:{ left:parseFloat(mark.style.left)+100*dx/bounds.width+'%',
                        top:parseFloat(mark.style.top)+100*dy/bounds.height+'%' } });
                }
                const label = lens ? d.lensCaption || '拡大窓' : (d.text || names[d.mode]).slice(0,16);
                descriptions.push(label + ' ' + (Math.abs(dx) >= 1 ? (dx > 0 ? '→' : '←') + Math.round(Math.abs(dx)) : '') +
                    (Math.abs(dy) >= 1 ? (dy > 0 ? '↓' : '↑') + Math.round(Math.abs(dy)) : ''));
            }
            summary.textContent = '重なり ' + plan.before + '組 → ' + plan.after + '組';
            info.textContent = descriptions.length ? '移動案　' + descriptions.slice(0,6).join('　／　') + (descriptions.length>6?' ほか':'') : '';
            info.hidden = !descriptions.length;
            say('配置を確認しています…');
            try {
                const before = await scene.render(photo);
                if (id !== seq) return;
                const after = changes.size ? await scene.render(photo,changes) : before;
                if (id !== seq) return;
                old = before; next = after;
                canvas.hidden = false;
                current.disabled = proposed.disabled = !changes.size;
                display(!!changes.size);
                say(!plan.before ? zones.length?'保護範囲を避けています。橙色の枠は画像に写りません。':'注釈の重なりはありません。' : !changes.size ? '安全に移動できる空きがありません。間隔や固定を見直してください。' :
                    changes.size + '件を移動' + (plan.after ? ' ・ ' + plan.after + '組は重なりが残ります' : ''));
            } catch { if (id === seq) say('配置を確認できませんでした。写真の読み込みをご確認ください。'); }
        }
        chooser.onchange = fixed.onchange = only.onchange = update;
        gap.onchange = () => {
            const counts = summaries(ui,[0,5,12][+gap.value]);
            scopes.forEach((w,i) => { chooser.options[i].textContent = caption(w,counts.get(w)); });
            update();
        };
        update();
        return () => { seq++; };
    };
})();
