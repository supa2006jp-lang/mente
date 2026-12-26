(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const wrapOf=m=>m.closest('.shift-photo-compare-image-wrap,.shift-photo-compare-global-layer');
    const selector='.shift-photo-compare-mark:not([data-animation-ghost="1"]):not([data-drawing-preview="1"])';
    // Focus is a temporary interaction filter. It never changes a stored lock,
    // the opacity of exports, the undo record, or the strength of a mosaic.
    P.installPhotoFocus=function(overlay,context,signal){
        const app=this,grid=overlay.querySelector('.shift-photo-compare-grid');
        if(!grid)return;
        const control=document.createElement('button');
        control.type='button';control.className='pa-focus-stop';control.hidden=true;
        control.dataset.focusStop='1';control.title='集中編集を終了（Esc）';overlay.append(control);
        const elements=()=>Array.from(grid.querySelectorAll(selector));
        let active=null,observer;
        function refreshEffects(){
            for(const layer of grid.querySelectorAll('.shift-photo-compare-mark-layer,.shift-photo-compare-global-layer')){
                if(layer.querySelector(':scope > .photo-drawing-effects'))app.renderPhotoDrawingLayer(layer);
            }
        }
        function update(){
            if(!active)return;
            for(const m of active)if(!grid.contains(m))active.delete(m);
            if(!active.size){finish();return;}
            for(const m of elements()){
                const muted=!active.has(m);
                m.classList.toggle('photo-focus-muted',muted);
                if(muted)m.classList.remove('selected');
            }
            refreshEffects();
            control.textContent='集中編集 '+active.size+'件　終了 ×';
        }
        function finish(){
            if(!active)return;
            observer?.disconnect();active=null;
            grid.querySelectorAll('.photo-focus-muted').forEach(m=>m.classList.remove('photo-focus-muted'));
            overlay.classList.remove('pa-focus-on');control.hidden=true;delete context.photoFocus;
            if(!signal.aborted){
                refreshEffects();app.updateShiftPhotoCompareSelectionBounds();
                app.showShiftPhotoCompareActionMessage('集中編集を終了しました');
            }
        }
        function begin(marks){
            const next=new Set(marks.filter(m=>grid.contains(m)&&m.matches(selector)&&m.dataset.mode!=='mosaic'&&m.dataset.locked!=='1'));
            if(!next.size)return app.showShiftPhotoCompareActionMessage('先に集中編集したい図形を選んでください');
            if(active)finish();
            app.setShiftPhotoCompareMarkModeDirect('move');app.selectShiftPhotoCompareMark(null);
            for(const m of next)app.selectShiftPhotoCompareMark(m,true);
            context.photoFocus=active=next;control.hidden=false;overlay.classList.add('pa-focus-on');update();
            observer=new MutationObserver(entries=>{
                if(entries.some(e=>Array.from(e.addedNodes).concat(Array.from(e.removedNodes)).some(n=>n.nodeType===1&&
                    (n.matches(selector)||n.querySelector(selector)))))update();
            });
            observer.observe(grid,{childList:true,subtree:true});
            app.updateShiftPhotoCompareSelectionBounds();app.showShiftPhotoCompareActionMessage('選んだ図形だけ編集できます。終了は「集中編集」または Esc');
        }
        control.onclick=finish;
        context.togglePhotoFocus=marks=>active?finish():begin(marks||app.getShiftPhotoCompareSelectedMarks());
        context.finishPhotoFocus=finish;
        window.addEventListener('keydown',e=>{
            if(!active||e.key!=='Escape'||e.isComposing||context.cancelDrawing||overlay.dataset.manipulating||
                overlay.querySelector('dialog[open],:popover-open')||e.target.closest?.('input,textarea,[contenteditable="true"]'))return;
            e.preventDefault();e.stopImmediatePropagation();finish();
        },{capture:true,signal});
        signal.addEventListener('abort',()=>{finish();control.remove();delete context.togglePhotoFocus;delete context.finishPhotoFocus;});
    };
    P.photoFocusEditor=function(ui){
        const {app,context,body,node,button,row,check,primary,close,hint,selected,wraps,global,photoName}=ui;
        if(context.photoFocus){
            hint(body,'集中編集は有効です。終了すると全ての図形が元の濃さに戻ります。');
            primary('集中編集を終了',()=>{close();context.finishPhotoFocus();});return;
        }
        hint(body,'選んだ図形だけを編集できます。他の図形は薄くなり、モザイクは濃さを保ちます。通常の画像保存には影響しません。');
        const items=[];
        for(const w of [...wraps,global].filter(Boolean)){
            const marks=Array.from(w.querySelectorAll(selector)).filter(m=>m.dataset.mode!=='mosaic');
            if(!marks.length)continue;
            node(body,'strong',photoName(w));const list=node(body,'div',null,'pa-pick-list');
            marks.forEach((m,i)=>{
                const d=m.dataset,head=(i+1)+' '+(d.lensZoom?'拡大窓':ui.names[d.mode]||({image:'画像',table:'表'}[d.mode]||d.mode));
                const text=(d.text||d.lensCaption||'').slice(0,16);
                const input=check(list,head+(text?' '+text:'')+(d.locked==='1'?' 固定':''),selected.includes(m));
                const dot=node(input.parentElement,'i',null,'pa-color-dot');dot.style.background=d.color;
                if(d.locked==='1'){input.disabled=true;input.checked=false;}
                input.onchange=update;items.push({m,input});
            });
        }
        if(!items.length){hint(body,'先に図形を描いてください。');return;}
        const bar=row(body);
        button(bar,'選択中だけ',()=>{items.forEach(t=>t.input.checked=!t.input.disabled&&selected.includes(t.m));update();},'focus-current');
        button(bar,'全解除',()=>{items.forEach(t=>t.input.checked=false);update();},'focus-none');
        const save=primary('集中編集を開始',()=>{
            const chosen=items.filter(t=>t.input.checked).map(t=>t.m);
            if(chosen.length){close();context.togglePhotoFocus(chosen);}
        });
        function update(){
            const n=items.filter(t=>t.input.checked).length;save.disabled=!n;
            ui.say(n?n+'件を編集　× または Esc で終了':'対象にチェックを入れます。');
        }
        update();
    };
    const rotate=(p,origin,c,s)=>[origin[0]+(p[0]-origin[0])*c-(p[1]-origin[1])*s,
        origin[1]+(p[0]-origin[0])*s+(p[1]-origin[1])*c];
    P.photoPivotPose=function(p,origin,degrees){
        const rad=degrees*Math.PI/180;
        return rotate(p,origin,Math.cos(rad),Math.sin(rad));
    };
    P.photoPivotEditor=function(ui){
        const {app,body,row,select,button,wraps,global,markSelector,selected,primary,photoName,commit,node,hint,say}=ui;
        const ok=m=>!app.isShiftPhotoCompareMarkLocked(m)&&m.dataset.mode!=='mosaic'&&!m.dataset.leaderFor&&
            !m.dataset.arrowTarget&&!m.dataset.regionCommentLinkId&&m.dataset.regionComment!=='1';
        const groups=[];
        for(const w of [...wraps,global].filter(Boolean)){
            const list=Array.from(w.querySelectorAll(markSelector)).filter(ok);
            const group=list.filter(m=>selected.includes(m));
            if(group.length>1)groups.unshift({w,list:group,label:photoName(w)+' 選択 '+group.length+'件'});
            list.forEach((m,i)=>groups.push({w,list:[m],label:photoName(w)+' '+(i+1)+' '+(ui.names[m.dataset.mode]||'画像')}));
        }
        if(!groups.length){hint(body,'先にロックや接続のない図形を置きます。複数を回すときは同じ写真で選択してください。');return;}
        const top=row(body),choice=select(top,'回転する図形',groups.map(x=>x.label),Math.max(0,groups.findIndex(r=>r.list.some(m=>selected.includes(m)))));
        const pin=select(top,'回転の支点',[]);
        const angle=app.photoNumericField(ui,top,'回す角度 °',0,-360,360,.1);
        const bar=row(body),slider=node(bar,'input');Object.assign(slider,{type:'range',min:-180,max:180,step:1,value:0});
        slider.setAttribute('aria-label','支点からの回転角');
        for(const n of [-90,-15,15,90])button(bar,(n>0?'＋':'−')+Math.abs(n)+'°',()=>turn(+angle.value+n),'pivot-turn-'+n);
        button(bar,'角度を戻す',()=>turn(0),'pivot-reset');
        hint(body,'写真を押すか、水色の十字をドラッグして支点を決めます。右回りが＋です。矢印の先端や図形の角を固定するには「回転の支点」を選びます。');
        const pad=node(body,'div',null,'pa-pad pa-studio'),canvas=node(pad,'canvas'),g=canvas.getContext('2d');
        canvas.setAttribute('aria-label','回転の支点を指定');canvas.dataset.touchAim='1';canvas.tabIndex=0;
        let model,wrap,scene,origin,pins=[],seq=0,held,frame;
        const apply=primary('この支点で回転',()=>{
            if(apply.disabled||!model||held!=null||model.states.some(t=>!t.mark.isConnected||!ok(t.mark)))return;
            const degrees=+angle.value;
            commit(()=>{
                app.rotatePhotoSelection({...model,orbit:true,pivot:{cx:origin[0]+scene.bounds.left,cy:origin[1]+scene.bounds.top}},degrees);
                for(const {mark}of model.states)mark.dataset.fitPhoto='1';
                app.refreshPhotoArrows(wrap);return model.states;
            },'指定した点を固定して '+degrees+'° 回しました',true);
        });
        function load(){
            const item=groups[+choice.value];wrap=item.w;scene=app.photoReviewScene(wrap);model=app.getPhotoSelectionModel(item.list);
            if(!scene||!model){apply.disabled=true;return say('写真を開き直してください。');}
            const b=scene.bounds,st=model.states[0],m=st.mark;
            const x=model.bounds.cx-b.left,y=model.bounds.cy-b.top;
            pins=[['中心',[x,y]]];
            if(model.states.length===1&&['arrow','dimension'].includes(st.mode)){
                const ends=app.getShiftPhotoCompareArrowEndpointPixels(m,wrap);
                if(ends)pins.push(['矢印の先端',[ends.end.x-b.left,ends.end.y-b.top]],['始点',[ends.start.x-b.left,ends.start.y-b.top]]);
            }else if(model.states.length===1&&st.points.length){
                const pts=app.photoPathPixels(m.dataset,b);
                pins.push(['始点',pts[0]],['終点',pts.at(-1)]);
            }else if(model.states.length===1&&['rect','triangle','circle'].includes(st.mode)){
                const box=app.photoMaskGeometry(m,scene.projection);
                const corners=st.mode==='circle'?[[0,-.5],[.5,0],[0,.5],[-.5,0]]:app.photoOutlineRings(m.dataset,true)[0];
                corners.slice(0,120).forEach(([u,v],i)=>pins.push([st.mode==='circle'?['上','右','下','左'][i]:m.dataset.polygon?'頂点 '+(i+1):st.mode==='triangle'?['上','右下','左下'][i]:['左上','右上','右下','左下'][i],
                    app.photoPivotPose([box.x+u*box.w,box.y+v*box.h],[box.x,box.y],st.angle)]));
            }else{
                const r=model.bounds;
                pins.push(['左上',[r.left-b.left,r.top-b.top]],['右上',[r.right-b.left,r.top-b.top]],['右下',[r.right-b.left,r.bottom-b.top]],['左下',[r.left-b.left,r.bottom-b.top]]);
            }
            pin.replaceChildren();pins.forEach(([label],i)=>pin.add(new Option(label,String(i))));
            pin.add(new Option('自由指定',String(pins.length)));
            origin=pins[0][1];turn(0);
        }
        function turn(n){angle.value=Math.max(-360,Math.min(360,+n||0));slider.value=+angle.value;refresh();}
        function refresh(){
            apply.disabled=true;
            const stamp=++seq;cancelAnimationFrame(frame);
            frame=requestAnimationFrame(()=>preview(stamp));
        }
        async function preview(stamp){
            const degrees=+angle.value,b=scene.bounds,r=scene.photo,changes=new Map();
            let valid=true;
            for(const st of model.states){
                const to=p=>{
                    const [x,y]=app.photoPivotPose([p.x*b.width/100,p.y*b.height/100],origin,degrees);
                    if(x<-.00001||y<-.00001||x>b.width+.00001||y>b.height+.00001)valid=false;
                    return {x:x*100/b.width,y:y*100/b.height};
                };
                const data={angle:(st.angle+degrees+720)%360};
                if(st.points.length){data.points=JSON.stringify(st.points.map(to));changes.set(st.mark,{data});}
                else{
                    const p=to(st);changes.set(st.mark,{data,style:{left:p.x+'%',top:p.y+'%'}});
                }
            }
            try{
                const img=await scene.render(r,changes);if(stamp!==seq||!canvas.isConnected)return;
                canvas.width=img.width;canvas.height=img.height;
                canvas.style.setProperty('--pad-ratio',String(img.width/img.height));g.drawImage(img,0,0);
                const u=img.width/Math.max(1,canvas.clientWidth),x=(origin[0]-r.x)*img.width/r.width,y=(origin[1]-r.y)*img.height/r.height;
                g.beginPath();g.arc(x,y,8*u,0,Math.PI*2);g.moveTo(x-13*u,y);g.lineTo(x+13*u,y);g.moveTo(x,y-13*u);g.lineTo(x,y+13*u);
                g.strokeStyle='#061732';g.lineWidth=4*u;g.stroke();g.strokeStyle='#5eead4';g.lineWidth=2*u;g.stroke();
                say(!valid?'中心か線が写真の外に出ます。角度または支点を変えてください。':model.states.length+'件 ・ '+degrees+'°　支点の十字は保存されません。');
                apply.disabled=!valid||degrees%360===0||held!=null;
            }catch{if(stamp===seq)say('回転のプレビューを表示できませんでした。');}
        }
        function set(e){
            const p=app.photoCursorEvent?.(e)||e,r=scene.photo,b=canvas.getBoundingClientRect();
            const ratio=(v,w)=>Math.max(0,Math.min(1,v/w));
            origin=[r.x+ratio(p.clientX-b.left,b.width)*r.width,r.y+ratio(p.clientY-b.top,b.height)*r.height];
            pin.value=pins.length;refresh();
        }
        canvas.onpointerdown=e=>{if(!scene||held!=null||e.button)return;e.preventDefault();held=e.pointerId;canvas.setPointerCapture(held);set(e);};
        canvas.onpointermove=e=>{if(e.pointerId===held)set(e);};
        canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(e.pointerId===held){held=null;if(e.type==='pointerup')set(e);else refresh();}};
        slider.oninput=()=>turn(+slider.value);angle.oninput=()=>{slider.value=angle.value;refresh();};angle.onchange=()=>turn(+angle.value);
        pin.onchange=()=>{if(pins[+pin.value])origin=pins[+pin.value][1];refresh();};
        choice.onchange=load;load();return ()=>{seq++;cancelAnimationFrame(frame);canvas.width=canvas.height=1;};
    };
})();
