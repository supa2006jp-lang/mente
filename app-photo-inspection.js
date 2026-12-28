(function () {
    'use strict';
    const P=MaintenanceApp.prototype;
    const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
    const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
    const captions=['text','boxedText','callout'];
    const color=v=>/^#[a-f0-9]{6}$/i.test(v||'')?v:'#dc2626';
    // Use the normal editable arrow objects. Only their tails follow the
    // description. A photographed point stays fixed while its caption moves.
    const links=new WeakMap();
    P.photoLeaderTail = function (box,tip,size=24) {
        const c=Math.cos(box.angle),s=Math.sin(box.angle),dx=tip[0]-box.x,dy=tip[1]-box.y;
        const len=Math.hypot(dx,dy);
        if(!len)return [box.x,box.y+size*.7];
        const rx=Math.abs(dx*c+dy*s),ry=Math.abs(dy*c-dx*s);
        const k=Math.min(1-size*.7/len,((box.width||1)/2+3)/(rx||1e-12),((box.height||1)/2+3)/(ry||1e-12));
        return [box.x+k*dx,box.y+k*dy];
    };
    function labelBox(mark,rect) {
        const d=mark.dataset;
        return {x:rect.left+(parseFloat(mark.style.left)||0)*rect.width/100,
            y:rect.top+(parseFloat(mark.style.top)||0)*rect.height/100,
            width:(mark.offsetWidth||+d.size||36)*(+d.stretch||1),height:(mark.offsetHeight||+d.size||36)*(+d.stretchY||1),
            angle:(+d.angle||0)*Math.PI/180};
    }
    P.refreshPhotoLeaders = function (layer,removeOrphans=false) {
        if(!layer?.querySelector?.('[data-leader-for]'))return;
        const rect=layer.getBoundingClientRect();
        if(!rect.width||!rect.height)return;
        const all=layer.querySelectorAll('.shift-photo-compare-mark:not([data-animation-ghost="1"]):not([data-drawing-preview="1"])');
        const labels=new Map();
        for(const m of all)if(m.dataset.leaderId)labels.set(m.dataset.leaderId,m);
        for(const m of all){
            const d=m.dataset;
            if(!d.leaderFor||!['arrow','polyline'].includes(d.mode))continue;
            const label=labels.get(d.leaderFor);
            if(!label||d.arrowTarget){
                if(removeOrphans){delete d.leaderFor;delete d.autoRoute;delete d.routePins;}
                continue;
            }
            const box=labelBox(label,rect);
            if(d.mode==='polyline'&&d.autoRoute&&!this.isShiftPhotoCompareMarkLocked(m)&&
                this.refreshPhotoRoute?.(layer,label,box,m,rect))continue;
            const signature=()=>[m.style.left,m.style.top,d.size,d.stretch,d.angle,d.points].join('|');
            const key=[rect.width,rect.height,box.x-rect.left,box.y-rect.top,box.width,box.height,box.angle,d.leaderFor].join('|');
            const prev=links.get(m);
            if(prev?.key===key&&prev.signature===signature())continue;
            if(this.isShiftPhotoCompareMarkLocked(m))continue;
            if(d.mode==='polyline'){
                const pts=this.parseShiftPhotoCompareFreehandPoints(d.points);
                if(pts.length<2)continue;
                const tip=[rect.left+pts[1].x*rect.width/100,rect.top+pts[1].y*rect.height/100];
                const [x,y]=this.photoLeaderTail(box,tip,+d.size||24);
                const first={x:clamp((x-rect.left)*100/rect.width,0,100),y:clamp((y-rect.top)*100/rect.height,0,100)};
                if(Math.hypot(pts[0].x-first.x,pts[0].y-first.y)>.001)
                    this.updateShiftPhotoCompareFreehandMark(m,[first,...pts.slice(1)]);
                links.set(m,{key,signature:signature()});
                continue;
            }
            const end=this.getShiftPhotoCompareArrowEndpointPixels(m,layer)?.end;
            if(!end)continue;
            const fixed=prev?.signature===signature()?prev.fixed:[(end.x-rect.left)/rect.width,(end.y-rect.top)/rect.height];
            const tip=[rect.left+fixed[0]*rect.width,rect.top+fixed[1]*rect.height];
            const [x,y]=this.photoLeaderTail(box,tip,+d.size||24);
            this.updateShiftPhotoCompareArrowFromEndpoints(m,layer,{x,y},{x:tip[0],y:tip[1]});
            links.set(m,{fixed,key,signature:signature()});
        }
    };
    // Press on the point of interest, release at the caption. Draft marks
    // are excluded from save/history and become normal editable objects together.
    P.startPhotoNoteArrow=function(e,wrap){
        const app=this,context=app._shiftPhotoCompareContext,overlay=wrap.closest('#shift-photo-compare-overlay');
        if(!overlay||context?.cancelDrawing||context?.directColor||context?._closing)return;
        const global=wrap.classList.contains('shift-photo-compare-global-layer');
        const area=()=>global?wrap.getBoundingClientRect():app.getShiftPhotoCompareDisplayImageRect(wrap);
        const layer=global?wrap:wrap.querySelector('.shift-photo-compare-mark-layer');
        const frame=area();
        if(!frame?.width||!frame.height)return;
        const clampPoint=p=>{
            const r=area();
            return [clamp((p.clientX-r.left)/r.width,0,1),clamp((p.clientY-r.top)/r.height,0,1)];
        };
        const px=([x,y])=>{const r=area();return {x:r.left+x*r.width,y:r.top+y*r.height};};
        if(!global&&(e.clientX<frame.left||e.clientY<frame.top||e.clientX>frame.right||e.clientY>frame.bottom))
            return app.showShiftPhotoCompareActionMessage('矢先を置く位置を写真の中で押してください。');
        const origin=clampPoint(e),ink=color(app._shiftPhotoCompareMarkColor);
        const template=document.createElement('template');
        function draft(data){
            template.innerHTML=app.getShiftPhotoCompareMarkHtml({...data,x:50,y:50,fitPhoto:true});
            const mark=template.content.firstElementChild;
            mark.dataset.drawingPreview='1';mark.classList.add('ps-caption-draft');
            layer.append(mark);return mark;
        }
        const arrow=draft({mode:'arrow',size:26,stroke:clamp((+app._shiftPhotoCompareMarkStroke||100)/100,.35,3),
            color:ink,outline:true,outerOutlineWidth:2,outerOutlineColor:'#ffffff'});
        arrow.hidden=true;
        function move(event){
            const start=px(clampPoint(event)),end=px(origin);
            arrow.hidden=Math.hypot(start.x-end.x,start.y-end.y)<7;
            app.updateShiftPhotoCompareArrowFromEndpoints(arrow,wrap,start,end);
        }
        const cancel=()=>arrow.remove();
        const finish=event=>{
            const pos=clampPoint(event),a=px(origin),z=px(pos);
            if(Math.hypot(a.x-z.x,a.y-z.y)<15){
                cancel();app.showShiftPhotoCompareActionMessage('矢先から説明文を置く場所までドラッグしてください。');return;
            }
            arrow.hidden=false;
            const dialog=document.createElement('dialog');
            dialog.className='ps-caption-editor';dialog.setAttribute('aria-label','矢印付き説明文');
            dialog.innerHTML='<label>矢印付き説明文<textarea aria-label="矢印の説明文" rows="2" maxlength="240" placeholder="説明を入力" autofocus></textarea></label>'+
                '<div><label><input type="checkbox" checked>枠付き</label><label>色 <input type="color" aria-label="矢印と枠の色"></label></div>'+
                '<small>Enterで追加　Shift＋Enterで改行</small><div><button type="button">取消</button><button type="button" class="ps-caption-add" disabled>追加</button></div>';
            const text=dialog.querySelector('textarea'),colorInput=dialog.querySelector('[type=color]'),boxed=dialog.querySelector('[type=checkbox]');
            const [back,ok]=dialog.querySelectorAll('button'),desc=dialog.querySelector('small');
            colorInput.value=ink;
            let label,accepted=false;
            const cleanup=()=>{
                window.removeEventListener('resize',paint);
                if(!accepted){label?.remove();arrow.remove();}
                if(context.cancelDrawing===abort)delete context.cancelDrawing;
                dialog.remove();
            };
            const abort=()=>{dialog.close();cleanup();};
            const place=()=>{
                const w=dialog.offsetWidth,h=dialog.offsetHeight,c=px(pos);
                const left=clamp(c.x-w/2,6,innerWidth-w-6);
                const below=c.y+h+45<innerHeight;
                const top=clamp(below?c.y+38:c.y-h-38,6,innerHeight-h-6);
                dialog.style.left=left+'px';dialog.style.top=top+'px';
            };
            function paint(){
                if(!dialog.open||!wrap.isConnected)return;
                label?.remove();
                const value=text.value.trim(),r=area(),b=layer.getBoundingClientRect(),center=px(pos),end=px(origin);
                const pen=colorInput.value;
                app.applyShiftPhotoCompareSettingsToMark(arrow,{color:pen});
                const size=clamp(r.width*.063,30,52);
                label=draft({mode:boxed.checked?'boxedText':'text',text:value||'説明',size,anchor:'center',textAlign:'center',
                    outline:!boxed.checked,outerOutlineWidth:3,outerOutlineColor:'#ffffff',color:pen,fillColor:'#ffffff',
                    textColor:'#111827',boxedBorderWidth:2,textFit:'shrink',stretch:1,stretchY:1});
                const natural=label.getBoundingClientRect();
                const k=Math.min(1,(r.width-6)/Math.max(1,natural.width),(r.height-6)/Math.max(1,natural.height));
                if(k<1)app.applyShiftPhotoCompareSettingsToMark(label,{stretch:Math.max(.5,k),stretchY:Math.max(.5,k)});
                const box=label.getBoundingClientRect(),padX=Math.min(r.width/2,box.width/2+2),padY=Math.min(r.height/2,box.height/2+2);
                const x=clamp(center.x,r.left+padX,r.right-padX),y=clamp(center.y,r.top+padY,r.bottom-padY);
                label.style.left=(x-b.left)*100/b.width+'%';label.style.top=(y-b.top)*100/b.height+'%';
                const [u,v]=app.photoLeaderTail(labelBox(label,b),[end.x,end.y],+arrow.dataset.size);
                app.updateShiftPhotoCompareArrowFromEndpoints(arrow,wrap,{x:u,y:v},end);
                const small=box.width>r.width||box.height>r.height;
                ok.disabled=!value||small;
                desc.textContent=small?'説明を短くするか、改行してください。':'Enterで追加　Shift＋Enterで改行';
                place();
            }
            function apply(){
                if(ok.disabled||!dialog.open||!wrap.isConnected||!label?.isConnected||context!==app._shiftPhotoCompareContext||context._saving)return;
                const before=app.getShiftPhotoCompareSnapshot(),id=store.generateId();
                accepted=true;dialog.close();cleanup();
                for(const m of [arrow,label]){
                    delete m.dataset.drawingPreview;m.classList.remove('ps-caption-draft');
                }
                arrow.dataset.leaderFor=id;label.dataset.leaderId=id;
                app.ensurePhotoEditIds(wrap);
                app.refreshPhotoLeaders(layer);
                app.setShiftPhotoCompareMarkModeDirect('move');
                app.selectShiftPhotoCompareMark(label,false,{followToolbar:false});
                app.commitPhotoSelectionEdit({states:[{mark:arrow,wrap},{mark:label,wrap}]},before);
                app.updateShiftPhotoCompareSelectionBounds();
                app.showShiftPhotoCompareActionMessage('説明文を動かすと矢印が追従します。');
            }
            text.oninput=boxed.onchange=colorInput.oninput=paint;back.onclick=abort;ok.onclick=apply;
            dialog.addEventListener('cancel',event=>{event.preventDefault();abort();});
            dialog.addEventListener('close',cleanup,{once:true});
            dialog.onkeydown=event=>{
                event.stopPropagation();
                if(event.isComposing||event.keyCode===229)return;
                if(event.key==='Escape'){event.preventDefault();abort();}
                if(event.target===text&&event.key==='Enter'&&!event.shiftKey){event.preventDefault();apply();}
            };
            context.cancelDrawing=abort;
            overlay.append(dialog);dialog.showModal();window.addEventListener('resize',paint);
            paint();text.focus({preventScroll:true});
        };
        app.trackShiftPhotoCompareDrawing(e,wrap,{move,finish,cancel,edgeScroll:true});
    };
    P.photoLeaderEditor = function (ui) {
        const {app,selected,wraps,global,body,row,node,button,select,primary,say,hint,commit,stateOf,wrapOf,markSelector,keyboard}=ui;
        const list=[...wraps,global].filter(Boolean).flatMap(w=>Array.from(w.querySelectorAll(markSelector)))
            .filter(m=>captions.includes(m.dataset.mode)&&m.dataset.numberLegend!=='1'&&m.dataset.regionComment!=='1');
        button(row(body),'矢印と説明文を一筆で作成',()=>{
            ui.close();app.setShiftPhotoCompareMarkModeDirect('noteArrow');
        },'leader-draw');
        if(!list.length){
            hint(body,'先に「文字」から説明文を写真に置いてください。文字・枠付き文字・吹き出しに複数の矢印を付けられます。');
            return;
        }
        const bar=row(body);
        const source=select(bar,'説明文',list.map((m,i)=>ui.photoName(wrapOf(m))+' ・ '+(m.dataset.text||ui.names[m.dataset.mode]).slice(0,24)+' '+(i+1)),
            Math.max(0,list.findIndex(m=>selected.includes(m)||m.dataset.leaderId&&selected.some(a=>a.dataset.leaderFor===m.dataset.leaderId))));
        const pick=select(bar,'矢先',[]);
        let corner=-1;
        const bend=button(bar,'折れ点を追加',()=>{
            const entry=points[active],r=view.scene.photo,tip=entry.point,via=(entry.via||[]).slice();
            const [a,b]=via.at(-1)||[box.x,box.y],dx=tip[0]-a,dy=tip[1]-b;
            let next=[tip[0],b];
            if(Math.min(Math.abs(dx),Math.abs(dy))<24*view.unit||distance(next,[box.x,box.y])<(box.width||32)*.65){
                next=[a+.5*dx-.3*dy,b+.5*dy+.3*dx];
                if(next[0]<r.x||next[0]>r.x+r.width||next[1]<r.y||next[1]>r.y+r.height)
                    next=[a+.5*dx+.3*dy,b+.5*dy-.3*dx];
            }
            corner=via.length;
            via.push([clamp(next[0],r.x,r.x+r.width),clamp(next[1],r.y,r.y+r.height)]);
            points[active]={...entry,via,pins:[...(entry.pins||[]),corner]};view.draw();c.focus({preventScroll:true});
        },'leader-bend');
        const auto=button(bar,'自動迂回',()=>reroute(false),'leader-auto');
        function reroute(always){
            if(!view.ready||active<0||drag||locked)return;
            const list=app.photoLeaderObstacles(ui,wrap,view.scene,mark,view.ctx);
            const target=points[active],start=[box.x,box.y],end=target.point;
            const size=+target.mark?.dataset.size||24;
            const gap=Math.min(48,Math.max(1,+clearance.value||6))+.5*weight()*size*.08;
            const pins=(target.pins||[]).map(i=>target.via?.[i]).filter(Boolean);
            const route=app.photoRouteThrough(start,end,pins,view.scene.photo,list,gap,size*.7,6*view.unit);
            if(!route){live.checked=!!target.auto;say('通り道がありません。固定点・保護範囲・矢先・間隔を調整してください。');return;}
            const {via}=route;
            points[active]={...target,...route,auto:always||live.checked,gap:+clearance.value||6};corner=-1;view.draw();
            say(via.length?'折れ点 '+via.length+'個で迂回。四角い点をドラッグして調整できます。':'間に障害物がないため直線にしました。');
        }
        const straight=button(bar,'直線に戻す',()=>{
            points[active]={...points[active],via:[],pins:[],auto:false};corner=-1;view.draw();
        },'leader-straight');
        const remove=button(bar,'選んだ矢印を削除',()=>{if(active>=0){points.splice(active,1);corner=-1;active=Math.min(active,points.length-1);view.draw();}},'leader-remove');
        const reset=button(bar,'最初に戻す',()=>{points=initial.slice();corner=-1;active=points.length-1;view.draw();},'leader-reset');
        const options=row(body);
        const ink=node(node(options,'label','色','pa-field'),'input');
        ink.type='color';ink.setAttribute('aria-label','矢印の色');
        const width=app.photoNumericField(ui,options,'線の太さ',1,.35,3,.05);
        const clearance=app.photoNumericField(ui,options,'迂回の間隔 px',6,1,48);
        const style=ui.check(options,'既存の矢印にも色と太さを適用',false);
        const live=ui.check(options,'常時自動迂回',false);
        const fix=button(options,'折れ点を固定',()=>{
            const target=points[active];if(!target||corner<0)return;
            const pins=target.pins||[];
            points[active]={...target,pins:pins.includes(corner)?pins.filter(i=>i!==corner):[...pins,corner].sort((a,b)=>a-b)};
            view.draw();
        },'leader-pin');
        const free=button(options,'固定を全解除',()=>{
            if(active<0)return;
            points[active]={...points[active],pins:[]};corner=-1;
            if(live.checked)reroute(true);view.draw();
        },'leader-unpin');
        live.onchange=()=>{
            if(active<0)return;
            if(live.checked)reroute(true);
            else {points[active]={...points[active],auto:false};view.draw();}
        };
        clearance.onchange=()=>{if(active>=0&&live.checked)reroute(true);};
        hint(body,'指したい場所を押して矢印を追加します。「常時自動迂回」で文字・図形・保護範囲を避けます。追加・移動した折れ点は橙色で固定します。');
        let mark,wrap,box,linked,points,initial,active,drag,locked;
        const view=app.photoStudioCanvas(ui,'説明から矢印を伸ばす先を指定',paint);
        const c=view.canvas;
        const apply=primary('矢印を反映',()=>{
            if(locked||!mark?.isConnected||!view.ready||drag||apply.disabled||[mark,...linked].some(m=>app.isShiftPhotoCompareMarkLocked(m)))return;
            const bounds=view.scene.bounds;
            commit(()=>{
                const states=[stateOf(mark)];
                const all=Array.from(wrap.querySelectorAll(markSelector));
                const data=app.readShiftPhotoCompareMarksFromWrap(wrap);
                if(points.length)mark.dataset.leaderId ||= store.generateId();
                else delete mark.dataset.leaderId;
                for(const m of linked)if(!points.some(p=>p.mark===m))m.remove();
                for(const p of points){
                    const [x,y]=p.point;
                    const via=p.via||[],mode=via.length||p.auto?'polyline':'arrow';
                    const start=app.photoLeaderTail(box,via[0]||p.point,+p.mark?.dataset.size||24);
                    const path=[start,...via,p.point].map(([u,v])=>({x:clamp(u*100/bounds.width,0,100),y:clamp(v*100/bounds.height,0,100)}));
                    let m=p.mark;
                    if(!m||m.dataset.mode!==mode){
                        const prior=m?data[all.indexOf(m)]:{size:24,stroke:weight(),outline:true,outerOutlineWidth:2,color:ink.value};
                        m=app.newPhotoAnnotation(wrap,{...prior,mode,x:50,y:50,fitPhoto:true,angle:0,stretch:1,stretchY:1,
                            points:mode==='polyline'?path:[],polylineEndArrow:mode==='polyline',curve:0,wrapWidth:bounds.width,wrapHeight:bounds.height});
                        if(m&&p.mark)p.mark.replaceWith(m);
                    }
                    if(!m)continue;
                    if(style.checked&&p.mark){
                        app.applyShiftPhotoCompareSettingsToMark(m,{stroke:weight(),color:ink.value});
                        m.dataset.color=ink.value;
                    }
                    m.dataset.leaderFor=mark.dataset.leaderId;
                    m.dataset.fitPhoto='1';
                    app.resetPhotoRoute(m);
                    if(p.auto)m.dataset.autoRoute=String(clamp(p.gap||6,1,48));else delete m.dataset.autoRoute;
                    if(p.pins?.length)m.dataset.routePins=JSON.stringify(p.pins);else delete m.dataset.routePins;
                    if(mode==='polyline'){
                        m.dataset.polylineEndArrow='1';app.updateShiftPhotoCompareFreehandMark(m,path);
                    }else app.updateShiftPhotoCompareArrowFromEndpoints(m,wrap,{x:start[0]+bounds.left,y:start[1]+bounds.top},
                        {x:x+bounds.left,y:y+bounds.top});
                    links.delete(m);states.push(stateOf(m));
                }
                app.refreshPhotoLeaders(view.scene.layer);
                return states;
            },points.length?'引き出し矢印を '+points.length+' 本に更新しました':'引き出し矢印を外しました');
        });
        const weight=()=>clamp(width.valueAsNumber||1,.35,3);
        function paint({ctx,unit}){
            const dirty=!!(style.checked&&linked.length)||points.length!==initial.length||points.some((p,i)=>p!==initial[i]);
            const ok=points.every(p=>[...(p.via||[]),p.point].every((v,i)=>
                distance(v,i?p.via[i-1]:[box.x,box.y])>=(i?6*unit:(+p.mark?.dataset.size||24)*.7)));
            auto.disabled=live.disabled=locked||!!drag||active<0;
            live.checked=!!points[active]?.auto;
            fix.disabled=live.disabled||corner<0;
            const pins=points[active]?.pins||[];
            fix.textContent=pins.includes(corner)?'この固定を解除':'折れ点を固定';
            free.disabled=live.disabled||!pins.length;
            bend.disabled=locked||!!drag||active<0||(points[active]?.via?.length||0)>=6;
            straight.disabled=locked||!!drag||(!points[active]?.via?.length&&!live.checked);
            apply.disabled=locked||!!drag||!dirty||!ok;
            reset.disabled=locked||!!drag||!dirty;remove.disabled=locked||!!drag||active<0;
            source.disabled=!!drag||dirty;pick.disabled=!!drag||!points.length;
            style.parentElement.hidden=!linked.length;
            if(pick.options.length!==points.length)pick.replaceChildren(...points.map((_,i)=>new Option('矢印 '+(i+1),i)));
            pick.value=String(active);
            points.forEach((p,i)=>{
                const size=+p.mark?.dataset.size||24,tip=p.point,via=p.via||[];
                const tail=app.photoLeaderTail(box,via[0]||tip,size),[x,y]=via.at(-1)||tail;
                const a=Math.atan2(tip[1]-y,tip[0]-x),current=p.mark&&!style.checked;
                ctx.save();ctx.strokeStyle=current?p.mark.dataset.color:ink.value;
                ctx.lineWidth=Math.max(1.6*unit,(current?+p.mark.dataset.stroke:weight())*size*.08);
                ctx.beginPath();ctx.moveTo(...tail);via.forEach(v=>ctx.lineTo(...v));ctx.lineTo(...tip);
                for(const s of [-1,1]){
                    ctx.moveTo(...tip);ctx.lineTo(tip[0]-10*unit*Math.cos(a+.56*s),tip[1]-10*unit*Math.sin(a+.56*s));
                }
                ctx.stroke();
                via.forEach(([u,v],j)=>{
                    ctx.save();ctx.fillStyle=i===active&&j===corner?'#fde047':p.pins?.includes(j)?'#fb923c':'#5eead4';ctx.strokeStyle='#0f172a';ctx.lineWidth=1.5*unit;
                    ctx.fillRect(u-6*unit,v-6*unit,12*unit,12*unit);ctx.strokeRect(u-6*unit,v-6*unit,12*unit,12*unit);ctx.restore();
                });
                ctx.beginPath();ctx.arc(...tip,9*unit,0,Math.PI*2);ctx.fillStyle=i===active?'#5eead4':'#fff';ctx.fill();
                ctx.strokeStyle='#082f49';ctx.lineWidth=unit*1.6;ctx.stroke();ctx.fillStyle='#082f49';ctx.font='bold '+unit*11+'px sans-serif';
                ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(i+1),...tip);ctx.restore();
            });
            say(locked?'説明文と矢印のロックを解除してから編集してください。':!ok?'矢先と折れ点を説明文や隣の点からもう少し離してください。':
                '矢印 '+points.length+' / 24 本'+(active>=0?' ・ '+(active+1)+' 本目を選択中':''));
        }
        function load(){
            mark=list[+source.value];wrap=wrapOf(mark);
            linked=Array.from(wrap.querySelectorAll(markSelector+'[data-leader-for]')).filter(m=>m.dataset.leaderFor===mark.dataset.leaderId);
            locked=[mark,...linked].some(m=>app.isShiftPhotoCompareMarkLocked(m));
            ink.value=color(linked[0]?.dataset.color||app._shiftPhotoCompareMarkColor);
            width.value=linked[0]?.dataset.stroke||1;style.checked=false;
            apply.disabled=remove.disabled=reset.disabled=true;
            view.load(wrap,linked);
            if(!view.scene)return;
            const bounds=view.scene.bounds;
            box=labelBox(mark,{left:0,top:0,width:bounds.width,height:bounds.height});
            initial=linked.map(m=>{
                if(m.dataset.mode==='polyline'){
                    const path=app.parseShiftPhotoCompareFreehandPoints(m.dataset.points).map(p=>[p.x*bounds.width/100,p.y*bounds.height/100]);
                    if(path.length>=2)return {mark:m,point:path.at(-1),via:path.slice(1,-1),auto:!!m.dataset.autoRoute,gap:+m.dataset.autoRoute||6,pins:app.photoRoutePins(m.dataset.routePins)};
                }
                const {end}=app.getShiftPhotoCompareArrowEndpointPixels(m,wrap);
                return {mark:m,point:[end.x-bounds.left,end.y-bounds.top]};
            });
            points=initial.slice();corner=-1;active=points.findIndex(p=>selected.includes(p.mark));
            if(active<0)active=points.length-1;
            clearance.value=points[active]?.gap||6;
        }
        const update=p=>{
            if(corner>=0){
                const via=points[active].via.slice();via[corner]=p;
                const pins=[...new Set([...(points[active].pins||[]),corner])].sort((a,b)=>a-b);
                points[active]={...points[active],via,pins};
            }else points[active]={...points[active],point:p};
            view.draw();
        };
        c.onpointerdown=e=>{
            if(!view.ready||locked||e.button||drag)return;
            const p=view.project(e);
            const hit=points.flatMap((q,i)=>[q.point,...(q.via||[])].map((v,j)=>({i,j:j-1,d:distance(v,p)/view.unit})))
                .sort((a,b)=>a.d-b.d)[0];
            const near=hit&&hit.d<(e.pointerType==='touch'?18:11);
            if(!near&&points.length>=24)return say('矢印は24本までです。');
            e.preventDefault();c.setPointerCapture(e.pointerId);c.focus({preventScroll:true});
            drag={id:e.pointerId,before:points.slice(),active,corner,origin:p};active=near?hit.i:points.length;corner=near?hit.j:-1;
            if(near)view.draw();else update(p);
        };
        c.onpointermove=e=>{if(drag?.id===e.pointerId)update(view.project(e));};
        c.onpointerup=e=>{
            if(drag?.id!==e.pointerId)return;
            const p=view.project(e),shift=distance(drag.origin,p)>view.unit;
            drag=null;
            if(shift)update(p);else view.draw();
        };
        c.onpointercancel=c.onlostpointercapture=e=>{if(drag?.id===e.pointerId){points=drag.before;active=drag.active;corner=drag.corner;drag=null;view.draw();}};
        keyboard(e=>{
            if(drag||e.target!==c||active<0||locked)return false;
            if(e.key==='Delete'){
                if(corner<0)remove.click();
                else{
                    const via=points[active].via.slice();via.splice(corner,1);
                    points[active]={...points[active],via,pins:(points[active].pins||[]).filter(i=>i!==corner).map(i=>i>corner?i-1:i)};corner=-1;view.draw();
                }
                return true;
            }
            if(!/^Arrow(Up|Down|Left|Right)$/.test(e.key))return false;
            const [x,y]=points[active].via?.[corner]||points[active].point,r=view.scene.photo,d=(e.shiftKey?10:1)*view.unit;
            update([clamp(x+((e.key==='ArrowRight')-(e.key==='ArrowLeft'))*d,r.x,r.x+r.width),
                clamp(y+((e.key==='ArrowDown')-(e.key==='ArrowUp'))*d,r.y,r.y+r.height)]);return true;
        });
        pick.onchange=()=>{active=+pick.value;corner=-1;clearance.value=points[active]?.gap||6;view.draw();};
        ink.oninput=width.oninput=style.onchange=()=>view.draw();
        source.onchange=load;load();return view.dispose;
    };

    // Coordinates are in the same display plane as the calibration segment.
    // An angular measurement is dimensionless and needs no calibration.
    P.photoMeasureValue = function (kind,pts,scale,width,height) {
        if(!Array.isArray(pts)||!pts.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))return null;
        if(kind==='angle'){
            if(pts.length!==3)return null;
            const [a,b,c]=pts,u=[a[0]-b[0],a[1]-b[1]],v=[c[0]-b[0],c[1]-b[1]];
            const denom=Math.hypot(...u)*Math.hypot(...v);
            if(denom<1e-8)return null;
            return Math.acos(clamp((u[0]*v[0]+u[1]*v[1])/denom,-1,1))*180/Math.PI;
        }
        const factor=this.photoEstimateLength(scale,width,height,1);
        if(!factor)return null;
        if(kind==='diameter'||kind==='test'){
            if(pts.length!==2)return null;
            const v=distance(...pts)*factor;
            return v>0&&Number.isFinite(v)?v:null;
        }
        if(kind!=='area'||pts.length<3)return null;
        let twice=0;
        for(let i=0,j=pts.length-1;i<pts.length;j=i++)twice+=pts[j][0]*pts[i][1]-pts[j][1]*pts[i][0];
        const area=Math.abs(twice)*factor*factor/2;
        return area>0&&Number.isFinite(area)?area:null;
    };
    P.photoMeasureLabel=function (kind,v,unit=''){
        if(v==null||!Number.isFinite(v))return '';
        if(kind==='angle')return '角度 約 '+(+v.toFixed(2))+'°';
        const n=+v.toFixed(v>=100?1:v>=1?2:4)||v.toPrecision(2);
        return (kind==='path'?'曲線長 ':kind==='perimeter'?'外周 ':kind==='boundary'?'周囲計 ':kind==='diameter'?'直径 ':kind==='width'?'幅 ':kind==='area'?'面積 ':'')+'約 '+n+' '+unit+(kind==='area'?'²':'');
    };
    P.photoMeasureGeometry=function (m,projection){
        const d=m.dataset,k=d.measureKind,b=projection.rect;
        if(this.isPhotoCurve?.(k))return this.photoTraceGeometry(m,projection);
        if(k==='angle'){
            const pts=this.parseShiftPhotoCompareFreehandPoints(d.points).map(p=>[b.x+p.x*b.width/100,b.y+p.y*b.height/100]);
            return pts.length===3?{pts,anchor:pts[1]}:null;
        }
        const box=this.photoMaskGeometry(m,projection),anchor=[box.x,box.y];
        const c=Math.cos(box.angle),s=Math.sin(box.angle);
        const point=([x,y])=>[box.x+c*x*box.w-s*y*box.h,box.y+s*x*box.w+c*y*box.h];
        if(k==='diameter'&&!d.arcSweep)return {pts:[point([-.5,0]),point([.5,0])],anchor,ellipse:Math.abs(box.w-box.h)>.01*box.w};
        if(k==='area'){
            const rings=(box.rings||this.photoOutlineRings(d,true))?.map(r=>r.map(point));
            if(rings?.length)return {pts:rings[0],rings,anchor};
        }
        return null;
    };
    P.updatePhotoReadings=function (wrap,scale){
        const b=this.getShiftPhotoCompareMarkLayerRect(wrap),r=this.getShiftPhotoCompareDisplayImageRect(wrap);
        if(!b?.width||!r?.width)return;
        const projection={rect:{x:0,y:0,width:b.width,height:b.height},sizeScale:1};
        for(const m of wrap.querySelectorAll('.shift-photo-compare-mark[data-measure-kind]')){
            const d=m.dataset,k=d.measureKind;
            if(this.isShiftPhotoCompareMarkLocked(m))continue;
            if(k==='chain'){
                const record=this.photoChainAtScale(wrap,this.photoPathPixels(d,b),scale,r);
                if(record){
                    const next=JSON.stringify(record);
                    if(d.chainDims!==next){d.chainDims=next;d.measureText=this.photoChainText(record);}
                }
                continue;
            }
            if(!scale&&k!=='angle'&&!d.circleReading)continue;
            const geo=this.photoMeasureGeometry(m,projection);
            if(!geo){delete d.measureKind;delete d.measureText;continue;}
            if(k==='diameter'&&d.circleReading){
                const text=this.photoCircleReading(wrap,r,distance(...geo.pts),scale,geo.ellipse&&d.circleReading!=='center'?'width':d.circleReading);
                if(text!==d.measureText)d.measureText=text;
                continue;
            }
            let value=this.isPhotoCurve?.(k)?this.photoEstimateLength(scale,r.width,r.height,geo.pixels):this.photoMeasureValue(k,geo.pts,scale,r.width,r.height);
            if(k==='area'&&geo.rings.length>1){
                const ratio=this.photoEstimateLength(scale,r.width,r.height,1);
                let sum=0;
                for(const ring of geo.rings)for(let i=0,j=ring.length-1;i<ring.length;j=i++)
                    sum+=ring[j][0]*ring[i][1]-ring[j][1]*ring[i][0];
                value=Math.abs(sum)*ratio*ratio/2;
            }
            const text=this.photoMeasureLabel(geo.ellipse?'width':k,value,scale?.unit);
            if(d.measureText!==text)d.measureText=text;
        }
    };
    P.paintPhotoReading=function (ctx,mark,rect,sizeScale=1) {
        const d=mark.dataset,k=d.measureKind;
        if(k==='chain'){
            const pts=this.photoPathPixels(d,rect).map(([x,y])=>[rect.x+x,rect.y+y]);
            return this.paintPhotoChain(ctx,pts,rect,this.photoChainRecord(d.chainDims),d.chainAxes==='1',sizeScale);
        }
        const g=this.photoMeasureGeometry(mark,{rect,sizeScale});
        if(!g||!d.measureText)return;
        const u=sizeScale||1;
        ctx.save();ctx.lineCap='round';
        if(d.circleReading)this.paintPhotoCenterPoint(ctx,g.anchor,u,color(d.color));
        if(d.circleReading==='center'){ctx.restore();return;}
        if(k==='diameter'||k==='angle'){
            ctx.beginPath();
            if(k==='diameter'){ctx.moveTo(...(d.circleReading==='radius'?g.anchor:g.pts[0]));ctx.lineTo(...g.pts[1]);}
            else{
                const [a,b,c]=g.pts,start=Math.atan2(a[1]-b[1],a[0]-b[0]),end=Math.atan2(c[1]-b[1],c[0]-b[0]);
                const r=Math.min(25*u,distance(a,b)*.44,distance(c,b)*.44);
                ctx.arc(...b,r,start,end,Math.sin(end-start)<0);
            }
            ctx.strokeStyle='#fff';ctx.lineWidth=4*u;ctx.stroke();ctx.strokeStyle=color(d.color);ctx.lineWidth=2*u;ctx.stroke();
        }
        const f=Math.min(14*u,rect.width/10,rect.height/4);
        ctx.font='bold '+f+'px sans-serif';ctx.textBaseline='middle';ctx.textAlign='center';
        const w=Math.min(rect.width,ctx.measureText(d.measureText).width+1.1*f),h=f*1.75;
        const x=clamp(g.anchor[0],rect.x+w/2,rect.x+rect.width-w/2);
        const y=clamp(g.anchor[1]+(k==='angle'?2.8*f:k==='diameter'?-1.4*f:0),rect.y+h/2,rect.y+rect.height-h/2);
        ctx.fillStyle='#0f172a';ctx.beginPath();ctx.roundRect(x-w/2,y-h/2,w,h,.32*f);ctx.fill();
        ctx.fillStyle='#fef3c7';ctx.fillText(d.measureText,x,y,Math.max(1,w-.7*f));
        ctx.restore();
    };
    P.renderPhotoReadings=function (layer) {
        const list=layer.querySelectorAll('.shift-photo-compare-mark[data-measure-kind]:not([data-layer-hidden],.shift-photo-compare-animation-hidden,.photo-appearance-source,.photo-cut-source,[data-animation-ghost="1"])');
        let c=layer.querySelector(':scope > .photo-measure-readings');
        if(!list.length){c?.remove();return;}
        const {width,height}=layer.getBoundingClientRect();
        if(!width||!height)return;
        if(!c){
            c=document.createElement('canvas');c.className='photo-measure-readings';c.setAttribute('aria-hidden','true');layer.append(c);
        }
        const density=Math.min(2,3000/Math.max(width,height));
        c.width=Math.max(1,Math.ceil(width*density));c.height=Math.max(1,Math.ceil(height*density));
        const ctx=c.getContext('2d');ctx.scale(c.width/width,c.height/height);
        for(const m of list)if(!m.hidden&&m.style.display!=='none')this.paintPhotoReading(ctx,m,{x:0,y:0,width,height});
    };
    P.photoMeasureMark=function (kind,pts,scene,text) {
        const b=scene.bounds;
        const common={measureKind:kind,measureText:text,fitPhoto:true,color:this._shiftPhotoCompareMarkColor||'#dc2626',
            outline:true,outerOutlineWidth:2,size:32,stroke:.85};
        if(kind==='angle'&&pts.length===3){
            return {...common,mode:'polyline',x:100*pts[1][0]/b.width,y:100*pts[1][1]/b.height,
                points:pts.map(([x,y])=>({x:x*100/b.width,y:y*100/b.height})),polylineStartArrow:false,polylineEndArrow:false};
        }
        if(kind==='diameter'&&pts.length===2){
            const [a,p]=pts,len=distance(a,p),size=clamp(len/3,24,700);
            if(len<12||len>3500)return null;
            return {...common,mode:'circle',x:(a[0]+p[0])*50/b.width,y:(a[1]+p[1])*50/b.height,
                angle:(Math.atan2(p[1]-a[1],p[0]-a[0])*180/Math.PI+360)%360,
                size,stroke:clamp(30/size,.35,1),stretch:len/size,stretchY:len/size};
        }
        const pose=kind==='area'&&this.photoStudioPolygon(pts,scene);
        return pose?{...common,...pose,fillWithBorder:true,fillAlpha:20,outline:false,stroke:clamp(30/pose.size,.35,1)}:null;
    };

})();
