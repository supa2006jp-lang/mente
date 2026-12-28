// Edit originals through the very same projection and masking as the saved lens.
(function(){
    'use strict';
    const P=MaintenanceApp.prototype;
    const clamp=(n,l,h)=>Math.min(h,Math.max(l,n));
    const deg=n=>(n%360+360)%360;
    const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
    const rad=(p,c)=>Math.atan2(p[1]-c[1],p[0]-c[0]);
    const rot=([x,y],a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
    const allowed=(app,m)=>{
        const d=m.dataset;
        return !app.isShiftPhotoCompareMarkLocked(m)&&!d.editLink&&!d.leaderFor&&!d.connector&&!d.numberLegend&&
            !d.measureKind&&!d.penParent&&!d.arrowTarget&&!d.groupId&&!d.pairId&&!d.spotlight&&!d.marginSlot&&d.regionComment!=='1';
    };
    const line=(g,points,color,w)=>{
        g.beginPath();for(const p of points)g.lineTo(...p);g.strokeStyle=color;g.lineWidth=w;g.stroke();
    };
    const point=(g,p,color)=>{
        g.beginPath();g.arc(...p,7,0,Math.PI*2);
        g.fillStyle=color;g.fill();g.strokeStyle='#ffffff';g.lineWidth=2;g.stroke();
    };
    P.photoLensMapping=function({lens,source},width,height){
        const k=lens.zoom*width/lens.w;
        const project=([x,y])=>{
            const [u,v]=rot([x-source.x,y-source.y],-lens.angle);
            return [width/2+u*k,height/2+v*k];
        };
        const delta=([u,v])=>rot([u/k,v/k],lens.angle);
        return {project,delta,k};
    };
    P.photoLensEditEditor=function(ui){
        const {app,body,row,node,select,stateOf,check,button,wraps,wrapOf,selected,markSelector,photoName,say,hint,primary,commit}=ui;
        const lenses=wraps.flatMap(w=>Array.from(w.querySelectorAll(markSelector)).filter(m=>m.dataset.lensZoom&&!m.dataset.layerHidden));
        if(!lenses.length)return void hint(body,'「拡大窓」で拡大する範囲をドラッグして作成してから開きます。');
        const first=ui.context.lensEditTarget;delete ui.context.lensEditTarget;
        const bar=row(body);
        const picker=select(bar,'編集する拡大窓',lenses.map((m,i)=>photoName(wrapOf(m))+'　'+(m.dataset.layerName||m.dataset.lensCaption||'拡大窓 '+(i+1))),
            Math.max(0,first?lenses.indexOf(first):lenses.findIndex(m=>selected.includes(m))));
        const which=select(bar,'窓の中の元図形',[]);
        const source=button(bar,'反映する図形・自動追尾',()=>{ui.context.lensMarksTarget=mark;ui.render('lensMarks');},'lens-edit-sources');
        const controls=row(body);
        const size=app.photoNumericField(ui,controls,'元図形の大きさ %',100,5,800,.1);
        const turn=app.photoNumericField(ui,controls,'元図形の角度 °',0,-360,360,.1);
        const color=app.photoEditorColor(ui,controls,'元図形の色');
        const stroke=app.photoNumericField(ui,controls,'元図形の線幅 %',100,35,300,1);
        const restore=button(controls,'この印を戻す',()=>{if(active){jobs.delete(active);update();draw();}},'lens-edit-reset');
        const add=check(row(body),'変更した未反映の図形を窓にも表示',true);
        const caption=hint(body,'');
        const stage=node(body,'div',null,'pa-pad pp-lens-edit'),canvas=node(stage,'canvas'),g=canvas.getContext('2d');
        canvas.tabIndex=0;canvas.setAttribute('aria-label','拡大窓で元の図形を選択して調整');
        let mark,info,scene,ids,items=[],active,frame,drag,version=0,scheduled=0,ready=false;
        const jobs=new Map();
        const pose=it=>jobs.get(it)||it.pose;
        const patch=it=>{
            const p=pose(it),change=app.photoSyncPatch(it,p);
            // A color-only edit should not change size, points or registration.
            if(p.size===100){
                const d=it.m.dataset;
                for(const k of ['size','stretch','stretchY'])if(k in change.data)change.data[k]=+d[k]||1;
            }
            if(['boxedText','callout'].includes(it.mode)){delete change.data.color;change.data.textColor=p.color;}
            return change;
        };
        const blocked=(it,k)=>!it||!allowed(app,it.m)||app.photoPartFixed(it.m,k);
        const reflect=()=>[...new Set([...ids,...(add.checked?[...jobs.keys()].map(it=>it.m.dataset.editId):[])])];
        const save=primary('元の図形に反映',()=>{
            if(!ready||drag||!jobs.size||save.disabled||!mark.isConnected)return;
            const updates=Array.from(jobs.keys());
            if(updates.some(it=>!it.m.isConnected||!allowed(app,it.m)))return say('選択した印のロックや連動を確認してください。');
            const newIds=reflect();
            commit(()=>{
                const states=[];
                for(const it of updates){
                    const m=it.m,p=pose(it),change=patch(it);
                    const {data,style}=change;
                    if(p.angle!==it.pose.angle||p.u!==it.pose.u||p.v!==it.pose.v||p.size!==100){
                        if(data.points){
                            app.updateShiftPhotoCompareFreehandMark(m,JSON.parse(data.points));
                            if(data.freehandSourcePoints)m.dataset.freehandSourcePoints=data.freehandSourcePoints;
                            m.style.setProperty('--mark-rotate','0deg');
                        }else Object.assign(m.style,style);
                    }
                    if(p.size===100)for(const k of ['size','stretch','stretchY'])delete data[k];
                    if(p.angle===it.pose.angle)delete data.angle;
                    if(p.stroke===it.pose.stroke)delete data.stroke;
                    if(p.color===it.pose.color){delete data.color;delete data.textColor;}
                    app.applyShiftPhotoCompareSettingsToMark(m,data);
                    states.push(stateOf(m));
                }
                if(newIds.length!==ids.length){mark.dataset.lensSources=JSON.stringify(newIds);states.push(stateOf(mark));}
                app.renderPhotoDrawingLayer(mark.parentElement);
                return states;
            },updates.length+'件の元図形を更新しました');
        },'lens-edit-apply');
        function mapping(){return app.photoLensMapping(info,canvas.clientWidth,canvas.clientHeight);}
        function area(it,map){
            const change=patch(it),p=pose(it);
            const mid=map.project([change.x,change.y]);
            const [x,y]=mid;
            const theta=p.angle*Math.PI/180-info.lens.angle;
            let rx,ry,path;
            if(it.pts.length||it.mode==='arrow'){
                path=(it.pts.length?it.pts:app.photoLinePixels(it.m,it.scene.bounds)).map(q=>map.project(change.turn(q)));
                rx=Math.max(...path.map(q=>Math.abs(q[0]-x)));ry=Math.max(...path.map(q=>Math.abs(q[1]-y)));
            }else{
                const c=Math.abs(Math.cos(theta)),s=Math.abs(Math.sin(theta)),k=map.k*change.k/2;
                rx=(c*it.w+s*it.h)*k;ry=(s*it.w+c*it.h)*k;
            }
            rx=Math.max(14,rx+4);ry=Math.max(14,ry+4);
            const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*rx,y+v*ry]);
            const rotate=[x,y-ry-24>=10?y-ry-24:y+ry+24];
            return {mid,rx,ry,corners,rotate,path};
        }
        function overlay(){
            if(!active||!canvas.clientWidth){frame=null;return;}
            const map=mapping(),unit=canvas.width/canvas.clientWidth;
            frame=area(active,map);
            g.save();g.scale(unit,unit);
            const {corners,mid,ry,rotate}=frame;
            const points=[...corners,corners[0]];
            g.setLineDash([6,4]);line(g,points,'#fff',3);line(g,points,'#075985',1.6);g.setLineDash([]);
            if(!turn.disabled){
                line(g,[[mid[0],mid[1]+(rotate[1]>mid[1]?ry:-ry)],rotate],'#e11d48',2);point(g,rotate,'#e11d48');
            }
            if(!size.disabled)for(const p of corners)point(g,p,'#2563eb');
            g.restore();
        }
        function update(reset=true){
            const it=active,p=it&&pose(it);
            size.disabled=blocked(it,'s');turn.disabled=blocked(it,'a');
            color.disabled=!it||!allowed(app,it.m);stroke.disabled=color.disabled||['number','text','boxedText','callout'].includes(it.mode);
            restore.disabled=!jobs.has(it);
            if(it&&reset){
                size.value=+p.size.toFixed(1);turn.value=+p.angle.toFixed(1);
                color.value=p.color;stroke.value=Math.round(p.stroke);
            }
            picker.disabled=jobs.size>0;source.disabled=jobs.size>0;which.disabled=!items.length;
            add.parentElement.hidden=!items.some(o=>!ids.includes(o.m.dataset.editId));
            add.disabled=app.isShiftPhotoCompareMarkLocked(mark);
            if(add.disabled)add.checked=false;
            caption.textContent=!it?'窓の範囲に図形がありません。「反映する図形・自動追尾」で元の印を確認できます。':
                !allowed(app,it.m)?'固定・グループ・他の図形への追従がある印は元写真で編集してください。':
                'ドラッグで移動、青い点で拡縮、赤い点で回転。重なった印は窓を押して Tab で切り替えられます。';
        }
        function draw(){
            const ticket=++version;
            ready=false;save.disabled=true;
            cancelAnimationFrame(scheduled);
            scheduled=requestAnimationFrame(async()=>{
                if(!info||!canvas.isConnected)return;
                const {source,lens,projection,scale}=info;
                const next=reflect();
                const preview=[...new Set([...next,...(active?[active.m.dataset.editId]:[])])];
                const byMark=new Map([...jobs.keys()].map(o=>[o.m,o]));
                const list=info.marks.map(m=>{
                    const entry=byMark.get(m);if(!entry)return m;
                    const clone=m.cloneNode(true),change=patch(entry);
                    app.setShiftPhotoCompareExportTextLines(m,clone);
                    Object.assign(clone.dataset,change.data);Object.assign(clone.style,change.style);
                    return clone;
                });
                try{
                    const layer=await app.photoLensSourceLayer(mark,list,()=>projection,source,lens,scale,{ids:preview});
                    if(ticket!==version||!canvas.isConnected)return;
                    const result=app.photoLensPad(mark,{overlay:layer});
                    if(!result)return say('写真を表示してから開き直してください。');
                    const {pad,box}=result;
                    if(canvas.width!==pad.width||canvas.height!==pad.height){
                        canvas.width=pad.width;canvas.height=pad.height;
                        canvas.style.setProperty('--pad-ratio',String(pad.width/pad.height));
                    }
                    canvas.classList.toggle('round',box.mode==='circle');
                    g.clearRect(0,0,canvas.width,canvas.height);
                    g.drawImage(pad,0,0);app.paintPhotoLensInk(g,box,app.photoLensStrokes(mark.dataset.lensInk));
                    overlay();
                    const outside=[...jobs.keys()].some(it=>{
                        const {u,v}=pose(it);
                        return u<0||u>1||v<0||v>1||it.pts.length&&JSON.parse(patch(it).data.points).some(p=>p.x<0||p.x>100||p.y<0||p.y>100);
                    });
                    ready=true;save.disabled=!!drag||!jobs.size||outside||next.length>256;
                    say(outside?'写真の外に出ています。位置や大きさを調整してください。':next.length>256?'反映できるのは256件までです。':
                        '変更 '+jobs.size+'件'+(active&&!next.includes(active.m.dataset.editId)?'　選択中の印は窓に未反映':'')+(blocked(active,'p')&&active?'　移動は固定中':''));
                }catch(e){
                    if(ticket===version){console.warn('Lens editing',e);say('窓を描画できません。写真と図形を確認してください。');}
                }
            });
        }
        function choose(it){
            active=it;which.selectedIndex=items.indexOf(it);frame=null;update();draw();
        }
        function load(){
            mark=lenses[picker.selectedIndex];const wrap=wrapOf(mark);
            app.ensurePhotoEditIds(wrap);info=app.photoLensPad(mark,{prepare:true});scene=app.photoReviewScene(wrap);
            drag=null;jobs.clear();which.replaceChildren();add.checked=true;frame=null;active=null;
            if(!info||!scene?.photo?.width){save.disabled=true;return say('写真を開いてからやり直してください。');}
            ids=app.photoReadLensSources(mark.dataset.lensSources);
            const modes=['text','number','boxedText','callout','circle','triangle','rect','arrow','dimension','polyline','xmark','freehand'];
            const map=app.photoLensMapping(info,info.lens.w,info.lens.h);
            items=info.marks.filter(m=>modes.includes(m.dataset.mode)&&!m.dataset.lensZoom&&!m.dataset.layerHidden&&!m.dataset.drawingPreview&&!m.dataset.animationGhost)
                .map((m,i)=>app.photoSyncItem(m,scene,i)).filter(Boolean).filter(it=>{
                    if(['boxedText','callout'].includes(it.mode))it.pose.color=it.m.dataset.textColor||'#111111';
                    if(ids.includes(it.m.dataset.editId))return true;
                    const {mid,rx,ry}=area(it,map);
                    return mid[0]+rx>=0&&mid[1]+ry>=0&&mid[0]-rx<=info.lens.w&&mid[1]-ry<=info.lens.h;
                });
            items.sort((a,b)=>Number(ids.includes(b.m.dataset.editId))-Number(ids.includes(a.m.dataset.editId)));
            items.forEach((it,i)=>{
                const d=it.m.dataset;
                const text=ui.names[d.mode]+(d.text?'　'+d.text.slice(0,20):'');
                which.add(new Option((i+1)+'　'+(d.layerName||text)+(ids.includes(d.editId)?'':'（未反映）')+(allowed(app,it.m)?'':'（固定・連動）'),i));
            });
            choose(items.find(it=>selected.includes(it.m))||items.find(it=>allowed(app,it.m))||items[0]);
        }
        function adjust(it,p,reset=true){
            if(!it||!allowed(app,it.m))return;
            const next={...pose(it),...p};
            if(Object.keys(it.pose).every(k=>it.pose[k]===next[k]||Math.abs(it.pose[k]-next[k])<1e-8))jobs.delete(it);
            else jobs.set(it,next);
            update(reset);draw();
        }
        for(const [field,key] of [[color,'color'],[size,'size'],[turn,'angle'],[stroke,'stroke']]){
            field.oninput=field.onchange=e=>{
                if(!active||field.disabled||!field.value)return;
                const value=field===color?field.value:field===turn?deg(+field.value):clamp(+field.value,+field.min,+field.max);
                adjust(active,{[key]:value},e.type==='change');
            };
        }
        const cursor=e=>{const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
        const grip=(pt,r)=>!frame?null:!turn.disabled&&dist(pt,frame.rotate)<r?'turn':
            !size.disabled&&frame.corners.some(p=>dist(pt,p)<r)?'size':null;
        function under(pt,map){
            const hits=[];
            for(const it of items){
                if(!ids.includes(it.m.dataset.editId)&&it!==active&&!jobs.has(it))continue;
                const q=area(it,map);
                if(Math.abs(pt[0]-q.mid[0])<=q.rx+5&&Math.abs(pt[1]-q.mid[1])<=q.ry+5)hits.push(it);
            }
            return hits;
        }
        canvas.onpointerdown=e=>{
            if(e.button||drag||!ready)return;
            const pt=cursor(e),mode=grip(pt,e.pointerType==='touch'?19:12)||'move',map=mapping();
            if(mode==='move'){
                const options=under(pt,map);
                if(!options.length)return;
                const it=options.includes(active)?active:options.at(-1);
                if(it!==active)choose(it);
            }
            if(!active||mode==='move'&&blocked(active,'p'))return;
            e.preventDefault();canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
            drag={id:e.pointerId,mode,pt,map,old:pose(active),mid:area(active,map).mid};
            save.disabled=true;
        };
        const move=e=>{
            const pt=cursor(e);
            if(!drag){canvas.style.cursor=grip(pt,12)==='size'?'nwse-resize':grip(pt,12)?'crosshair':'move';return;}
            if(e.pointerId!==drag.id)return;
            const {pt:start,mode,old,map,mid}=drag;
            if(mode==='move'){
                const [x,y]=map.delta([pt[0]-start[0],pt[1]-start[1]]);
                adjust(active,{u:old.u+x/scene.photo.width,v:old.v+y/scene.photo.height});
            }else if(mode==='size')adjust(active,{size:clamp(old.size*dist(pt,mid)/Math.max(1,dist(start,mid)),5,800)});
            else{
                const v=old.angle+(rad(pt,mid)-rad(start,mid))*180/Math.PI;
                adjust(active,{angle:deg(e.shiftKey?Math.round(v/15)*15:v)});
            }
        };
        canvas.onpointermove=move;
        canvas.onpointerup=e=>{if(e.pointerId===drag?.id){move(e);drag=null;draw();}};
        canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===drag?.id){const p=drag.old;drag=null;adjust(active,p);}};
        ui.keyboard(e=>{
            if(e.target!==canvas||drag||!active)return false;
            if(e.key==='Tab'&&!e.ctrlKey&&items.length>1){
                const hits=under(area(active,mapping()).mid,mapping());
                if(hits.length<2)return false;
                choose(hits[(hits.indexOf(active)+(e.shiftKey?-1:1)+hits.length)%hits.length]);return true;
            }
            const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
            if(!dir||blocked(active,'p'))return false;
            const [x,y]=mapping().delta(dir.map(t=>t*(e.shiftKey?10:1))),p=pose(active);
            adjust(active,{u:p.u+x/scene.photo.width,v:p.v+y/scene.photo.height});return true;
        });
        picker.onchange=load;which.onchange=()=>choose(items[which.selectedIndex]);add.onchange=draw;
        const resize=new ResizeObserver(()=>{if(info&&!drag)draw();});resize.observe(canvas);
        load();return ()=>{version++;cancelAnimationFrame(scheduled);resize.disconnect();};
    };
})();
