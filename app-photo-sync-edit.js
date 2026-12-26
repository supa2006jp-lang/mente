(function(){
    'use strict';
    const P=MaintenanceApp.prototype;
    const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
    const deg=v=>((v%360)+360)%360;
    const dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
    const fmt=v=>+v.toFixed(2);
    const scalar=r=>Math.hypot(r.width,r.height);
    const pct=(n,d)=>100*n/d;
    const point=(p,r)=>[(p[0]-r.x)/r.width,(p[1]-r.y)/r.height];
    const pixels=(p,r)=>[r.x+p[0]*r.width,r.y+p[1]*r.height];
    const textModes=['text','boxedText','callout','number'];
    const modes=['circle','rect','triangle','freehand','polyline','xmark','arrow','dimension',...textModes];
    const canEdit=(app,m)=>{
        const d=m.dataset;
        return modes.includes(d.mode)&&!app.isShiftPhotoCompareMarkLocked(m)&&!d.animationGhost&&!d.drawingPreview&&
            !d.lensZoom&&!d.spotlight&&!d.leaderFor&&!d.arrowTarget&&!d.highlighter&&!d.numberLegend&&!d.measureKind&&
            d.regionComment!=='1'&&!d.penParent&&!d.groupId&&!d.pairId&&!m.hidden&&!m.classList.contains('shift-photo-compare-animation-hidden');
    };
    const extent=pts=>{
        const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys);
        const w=Math.max(...xs)-x,h=Math.max(...ys)-y;
        return {x:x+w/2,y:y+h/2,w,h};
    };
    // Keep gesture distances in the photo's own display plane. Percentages of
    // the enclosing card are only used when writing the final mark.
    P.photoSyncItem=function(m,scene,i){
        const d=m.dataset,box=this.photoMaskGeometry(m,scene.projection),mode=d.mode;
        let {x,y,w,h}=box,pts=[];
        if(this.isShiftPhotoComparePointPathMode(mode)){
            pts=this.photoPathPixels(d,scene.bounds);if(pts.length<2)return null;
            ({x,y,w,h}=extent(pts));
        }else if(mode==='arrow'||mode==='dimension'){
            w=+d.size*Math.max(.7,.86*d.stretch);h=Math.max(6,+d.size*.46*(+d.stretchY||1));
        }else if(textModes.includes(mode)){
            w=(m.offsetWidth||+d.size)*(+d.stretch||1);h=(m.offsetHeight||+d.size)*(+d.stretchY||1);
        }
        const uv=point([x,y],scene.photo);
        return {m,scene,i,mode,w,h,pts,base:{x,y},pose:{u:uv[0],v:uv[1],size:100,angle:+d.angle||0,
            color:d.color||'#dc2626',stroke:100*(+d.stroke||1)}};
    };
    P.photoSyncPatch=function(item,pose,scene=item.scene){
        const {m,base,pts,mode}=item,d=m.dataset,b=scene.bounds;
        const [x,y]=pixels([pose.u,pose.v],scene.photo);
        const k=pose.size/100*scalar(scene.photo)/scalar(item.scene.photo);
        const tx=(pose.angle-item.pose.angle)*Math.PI/180,c=Math.cos(tx),s=Math.sin(tx);
        const turn=([u,v])=>[x+k*((u-base.x)*c-(v-base.y)*s),y+k*((u-base.x)*s+(v-base.y)*c)];
        const project=([u,v])=>({x:pct(u,b.width),y:pct(v,b.height)});
        const natural=(+d.size||56)*k,size=clamp(natural,24,700);
        const style={left:pct(x,b.width)+'%',top:pct(y,b.height)+'%'};
        const data={size,angle:pose.angle,color:pose.color,stroke:pose.stroke/100,fitPhoto:'1'};
        if(pts.length){
            data.points=JSON.stringify(pts.map(p=>project(turn(p))));
            const src=this.parseShiftPhotoCompareFreehandPoints(d.freehandSourcePoints);
            if(src.length)data.freehandSourcePoints=JSON.stringify(src.map(p=>project(turn([p.x*item.scene.bounds.width/100,p.y*item.scene.bounds.height/100]))));
            delete style.left;delete style.top;
        }else{
            data.stretch=clamp((+d.stretch||1)*natural/size,(mode==='arrow'||mode==='dimension') ? .05 : .5,mode==='arrow'||mode==='dimension'?1000:5);
            data.stretchY=clamp((+d.stretchY||1)*natural/size,.5,5);
        }
        return {style,data,k,x,y,turn};
    };
    function patchMark(app,m,patch){
        const {style,data}=patch;
        app.applyShiftPhotoCompareSettingsToMark(m,data);
        if(data.points){
            m.style.setProperty('--mark-rotate','0deg');
            app.updateShiftPhotoCompareFreehandMark(m,JSON.parse(data.points));
            if(data.freehandSourcePoints)m.dataset.freehandSourcePoints=data.freehandSourcePoints;
        }else Object.assign(m.style,style);
        m.dataset.fitPhoto='1';
    }

    P.photoSyncEditing=function(ui,pair,panes,paint,getView,mode,actions,ink){
        const {app,node,row,body,select,button,primary,commit,say,stateOf,context}=ui;
        const panel=node(body,'div',null,'pa-sync-edit');
        actions.after(panel);panel.hidden=true;
        const a=row(panel),pick=select(a,'編集する図形',[]),scope=select(a,'編集の反映先',['選んだ写真だけ','両方の写真']);
        const peer=select(a,'相手の図形',[]);
        const b=row(panel),color=app.photoEditorColor(ui,b,'図形の色');
        const scale=app.photoNumericField(ui,b,'大きさ %',100,10,500,1);
        const angle=app.photoNumericField(ui,b,'回転 °',0,-360,360,1);
        const stroke=app.photoNumericField(ui,b,'線の太さ %',100,10,800,5);
        const back=button(b,'1つ戻す',()=>undo(),'sync-edit-undo');
        const cancelAll=button(b,'変更を破棄',()=>{jobs.clear();history.length=0;drag=null;refresh(true);},'sync-edit-clear');
        const save=primary('編集を反映',apply,'sync-edit-apply');
        const options=Array.from(pair.bar.querySelectorAll('select,button,input'));
        let items=[],scenes=[],active=null,drag=null,frames=[],jobs=new Map(),history=[],surfaces=[],serial=0,queued=0;
        let disposed=false,matching=[],hadInk=false,ready=false,rendering=false,lastKey;
        const enabled=()=>mode.value==='6';
        const caption=it=>(it.i?'後 ':'前 ')+(items.indexOf(it)+1)+' '+(it.m.dataset.sector?'扇形・ドーナツ':it.m.dataset.polygon?'多角形':ui.names[it.mode]||it.mode)+' '+(it.m.dataset.text?.slice(0,10)||it.m.dataset.color);
        const draft=it=>jobs.get(it)||{...it.pose,peer:null};
        const owner=it=>[...jobs.keys()].find(t=>draft(t).peer===it)||it;
        function entries(){
            const map=new Map();
            for(const [it,p]of jobs){
                map.set(it,{it,patch:app.photoSyncPatch(it,p),i:it.i});
                if(p.peer){
                    const copy=p.peer==='new',dest=copy?it:p.peer;
                    map.set(copy?p:dest,{it:dest,copy,source:it,i:1-it.i,patch:app.photoSyncPatch(dest,p,scenes[1-it.i])});
                }
            }
            return Array.from(map.values());
        }
        function configure(){
            if(!active)return;
            const p=draft(active),isText=textModes.includes(active.mode);
            pick.value=items.indexOf(active);color.value=p.color;scale.value=fmt(p.size);angle.value=fmt(p.angle);
            stroke.min=active.pts.length?10:35;stroke.max=active.pts.length?800:300;
            stroke.value=fmt(p.stroke);stroke.parentElement.hidden=isText;
            scope.value=p.peer?'1':'0';
            matching=items.filter(t=>t.i!==active.i&&t.mode===active.mode&&(!jobs.has(t)||p.peer===t)&&
                (owner(t)===t||owner(t)===active)&&!!t.m.dataset.polygon===!!active.m.dataset.polygon);
            peer.replaceChildren(new Option('同じ位置に新規コピー','new'),...matching.map((it,i)=>new Option(caption(it),i)));
            const link=active.m.dataset.copyGroup;
            const linked=link?matching.find(t=>t.m.dataset.copyGroup===link):null;
            const near=matching.filter(t=>Math.hypot(t.pose.u-p.u,t.pose.v-p.v)<.022);
            const best=p.peer||(linked||(near.length===1&&near[0]));
            peer.value=!best||best==='new'?'new':String(matching.indexOf(best));
            peer.parentElement.hidden=!p.peer;
        }
        function update(reset=false){
            const on=enabled(),busy=!!drag,dirty=!!jobs.size;
            panel.hidden=!on;save.hidden=!on;
            if(!on)return;
            if(reset)configure();
            options.forEach(el=>{el.disabled=busy||dirty||el===ink;});
            mode.disabled=busy||dirty;
            pick.disabled=busy||!items.length;
            for(const el of [color,scale,angle,stroke,scope,peer])el.disabled=!active||busy;
            peer.parentElement.hidden=!active||!draft(active).peer;
            back.disabled=busy||!history.length;cancelAll.disabled=busy||!dirty;
            save.disabled=busy||!dirty||rendering;
            if(!ready)return;
            if(!items.length)return say('この2枚には編集できる図形がありません。ロック・グループ・専用ツールの連動図形は通常画面で編集できます。');
            const to=active&&draft(active).peer;
            say((dirty?'未反映 '+jobs.size+'件　':'')+(to==='new'?'相手の写真に新しくコピーします。':to?'両方の図形に反映します。':
                '図形をドラッグで移動。四隅で拡縮、上の丸で回転。余白は2枚同時に移動できます。'));
        }
        function load(){
            ready=true;scenes=pair.wraps.map(w=>app.photoReviewScene(w));
            items=scenes.flatMap((scene,i)=>(scene?.marks||[]).filter(m=>canEdit(app,m)).map(m=>app.photoSyncItem(m,scene,i)).filter(Boolean));
            pick.replaceChildren(...items.map((it,i)=>new Option(caption(it),i)));
            if(!items.length)pick.add(new Option('対象なし',''));
            active=items.find(it=>ui.selected.includes(it.m))||items[0]||null;
            history=[];jobs.clear();drag=null;frames=[];surfaces=[];lastKey=null;serial++;
            if(enabled())refresh(true);else update();
        }
        function setMode(on){
            if(on){
                if(!panel.hidden)return;
                ui.setRoomy(true);
                hadInk=ink.checked;ink.checked=true;refresh(true);
            }else{
                if(!panel.hidden){ink.checked=hadInk;ui.setRoomy(false);}
                panel.hidden=save.hidden=true;surfaces=[];drag=null;frames=[];serial++;
                mode.disabled=false;ink.disabled=false;
            }
        }
        function queue(){
            if(!ready||!enabled()||disposed)return;
            serial++;
            if(!jobs.size&&hadInk){surfaces=[];rendering=false;return;}
            rendering=true;save.disabled=true;
            if(queued)return;
            queued=requestAnimationFrame(async()=>{
                queued=0;
                const stamp=serial,edits=entries();
                try{
                    const result=await Promise.all(scenes.map((scene,i)=>{
                        const map=new Map(),extra=[];
                        for(const e of edits.filter(e=>e.i===i)){
                            const m=e.it.m;
                            if(e.copy){
                                const clone=m.cloneNode(true);
                                Object.assign(clone.dataset,e.patch.data);Object.assign(clone.style,e.patch.style);
                                extra.push(clone);
                            }else map.set(m,{data:e.patch.data,style:e.patch.style});
                        }
                        if(hadInk&&!map.size&&!extra.length)return null;
                        app.previewPhotoConnections(scene,map,extra);
                        return scene.render(scene.photo,map,true,{extra});
                    }));
                    if(disposed||stamp!==serial||!enabled())return;
                    surfaces=result;rendering=false;
                    save.disabled=!!drag||!jobs.size;paint();
                }catch(e){
                    if(stamp===serial&&!disposed){rendering=false;save.disabled=true;say('プレビューできません。変更を戻して調整してください。');}
                }
            });
        }
        function refresh(reset=false){queue();update(reset);paint();}
        function checkpoint(key){
            const now=performance.now();
            if(!key||!lastKey||key!==lastKey.key||lastKey.it!==active||now-lastKey.time>500){
                history.push({active,jobs:new Map(jobs)});if(history.length>60)history.shift();
            }
            lastKey={key,it:active,time:now};
        }
        function undo(){
            if(drag){cancel();return true;}
            const h=history.pop();if(!h)return false;
            jobs=h.jobs;active=h.active;lastKey=null;refresh(true);return true;
        }
        function choose(it){
            active=owner(it);lastKey=null;update(true);paint();
        }
        pick.onchange=()=>{if(items[+pick.value])choose(items[+pick.value]);};
        function adjust(patch,key){
            if(!active)return;
            checkpoint(key);
            const p={...draft(active),...patch};
            if(!p.peer&&Object.keys(active.pose).every(k=>Math.abs(p[k]-active.pose[k])<1e-7||p[k]===active.pose[k]))jobs.delete(active);
            else jobs.set(active,p);
            refresh();
        }
        scope.onchange=peer.onchange=()=>{
            if(!active)return;
            adjust({peer:+scope.value?(peer.value==='new'?'new':matching[+peer.value]):null});
            configure();
        };
        for(const [field,k]of [[scale,'size'],[angle,'angle'],[color,'color'],[stroke,'stroke']]){
            const set=()=>{
                if(!active||field.value==='')return;
                const raw=k==='color'?field.value:k==='angle'?deg(+field.value):clamp(+field.value,+field.min,+field.max);
                if(draft(active)[k]!==raw)adjust({[k]:raw},k);
            };
            field.oninput=set;field.onchange=()=>{set();configure();};
        }

        function screenBox(it,p,i){
            const scene=scenes[i],r=scene.photo,c=panes[i].canvas;
            const w=Math.max(1,c.clientWidth),h=Math.max(1,c.clientHeight),v=getView();
            const pixel=([x,y])=>[(.5+((x-r.x)/r.width-v.x)*v.zoom)*w,(.5+((y-r.y)/r.height-v.y)*v.zoom)*h];
            const patch=app.photoSyncPatch(it,p,scene),mid=pixel([patch.x,patch.y]);
            const unit=w*v.zoom/r.width;
            const turn=p.angle*Math.PI/180,co=Math.abs(Math.cos(turn)),si=Math.abs(Math.sin(turn));
            let x=mid[0],y=mid[1],width=(co*it.w+si*it.h)*patch.k*unit,height=(co*it.h+si*it.w)*patch.k*unit;
            let path=[];
            if(it.pts.length||it.mode==='arrow'){
                path=(it.pts.length?it.pts:app.photoLinePixels(it.m,it.scene.bounds)).map(q=>pixel(patch.turn(q)));
                const b=extent(path);x=b.x;y=b.y;width=b.w;height=b.h;
            }
            const dx=Math.max(width/2+4,13),dy=Math.max(height/2+4,13);
            const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*dx,y+b*dy]);
            const rotation=[x,y-dy-23>=9?y-dy-23:y+dy+23];
            return {it,i,mid,path,x,y,dx,dy,corners,rotation,width:w,height:h,unit};
        }
        function draw(i,c,g){
            if(!enabled()||!active||!ready)return;
            const p=draft(active),it=i===active.i?active:p.peer==='new'?active:p.peer;
            frames[i]=null;
            if(!it)return;
            const q=screenBox(it,p,i);frames[i]=q;
            const {corners,rotation,x,y,dx,dy}=q;
            const ink=i?'#fbbf24':'#2dd4bf';
            g.save();g.scale(c.width/q.width,c.height/q.height);
            g.beginPath();g.rect(x-dx,y-dy,2*dx,2*dy);
            g.moveTo(x,rotation[1]<y?y-dy:y+dy);g.lineTo(...rotation);
            g.lineWidth=3.3;g.strokeStyle='#06172ed9';g.stroke();
            g.lineWidth=1.65;g.strokeStyle=ink;g.stroke();
            for(const v of corners){
                g.fillStyle='#fff';g.strokeStyle='#075364';g.beginPath();g.roundRect(v[0]-5,v[1]-5,10,10,2);g.fill();g.stroke();
            }
            g.fillStyle=ink;g.strokeStyle='#082f49';g.lineWidth=1.8;
            g.beginPath();g.arc(...rotation,7,0,Math.PI*2);g.fill();g.stroke();
            g.restore();
        }
        function hit(q,pt){
            const [x,y]=pt;
            if(q.path.length)return (app.photoClosestPoint(q.path,pt)?.distance??Infinity)<=
                Math.max(11,4+q.unit*(+q.it.m.dataset.size||40)*.04*(+q.it.m.dataset.stroke||1));
            return Math.abs(q.x-x)<=q.dx+4&&Math.abs(q.y-y)<=q.dy+4;
        }
        function start(pointer,canvas,p){
            if(!ready||!items.length)return false;
            const i=panes.findIndex(v=>v.canvas===canvas),pt=[p[0]*canvas.clientWidth,p[1]*canvas.clientHeight];
            let box=frames[i],kind='move';
            if(box&&dist(box.rotation,pt)<14)kind='rotate';
            else if(box&&box.corners.some(q=>dist(pt,q)<12))kind='resize';
            else{
                const matches=[];
                for(const it of items.slice().reverse()){
                    if(it.i!==i)continue;
                    const q=screenBox(it,draft(owner(it)),i);
                    if(hit(q,pt))matches.push(q);
                }
                if(box&&hit(box,pt)&&!matches.some(q=>q.it===box.it))matches.unshift(box);
                if(!matches.length)return false;
                box=matches[0];choose(box.it);
            }
            drag={pointer,i,canvas,pt,kind,base:draft(active),mid:box.mid,was:jobs,previous:p,changed:false};
            update();return true;
        }
        function move(pointer,p){
            if(!drag||drag.pointer!==pointer)return;
            const {canvas,mid,kind,base,pt}=drag,q=[p[0]*canvas.clientWidth,p[1]*canvas.clientHeight];
            if(dist(pt,q)<1&&!drag.changed)return;
            const job={...base};
            if(kind==='move'){
                const z=getView().zoom;
                job.u=clamp(base.u+(q[0]-pt[0])/canvas.clientWidth/z,0,1);
                job.v=clamp(base.v+(q[1]-pt[1])/canvas.clientHeight/z,0,1);
            }else if(kind==='resize')job.size=clamp(base.size*dist(mid,q)/Math.max(1,dist(mid,pt)),10,500);
            else{
                const bearing=q=>Math.atan2(q[1]-mid[1],q[0]-mid[0]);
                job.angle=deg(base.angle+(bearing(q)-bearing(pt))*180/Math.PI);
            }
            drag.changed=true;jobs=new Map(drag.was);jobs.set(active,job);
            scale.value=fmt(job.size);angle.value=fmt(job.angle);
            queue();paint();
        }
        function end(id,p,ok){
            if(drag?.pointer!==id)return;
            if(!ok)return cancel();
            move(id,p);
            if(drag.changed){
                history.push({jobs:drag.was,active});if(history.length>60)history.shift();
            }
            drag=null;lastKey=null;update(true);paint();
        }
        function cancel(){
            if(!drag)return;
            jobs=drag.was;drag=null;refresh(true);
        }
        function key(e){
            if(!enabled()||!active||drag)return false;
            if(e.key==='Tab'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&items.length>1){
                const cand=items.filter(it=>owner(it)===it);
                const next=cand[cand.indexOf(active)+(e.shiftKey?-1:1)];
                if(!next)return false;
                choose(next);return true;
            }
            if(!e.key.startsWith('Arrow')||e.altKey)return false;
            const pose=draft(active),n=e.shiftKey?10:1,r=active.scene.photo;
            adjust({u:clamp(pose.u+n*((e.key==='ArrowRight')-(e.key==='ArrowLeft'))/r.width,0,1),
                v:clamp(pose.v+n*((e.key==='ArrowDown')-(e.key==='ArrowUp'))/r.height,0,1)},'arrows');
            return true;
        }
        function apply(){
            if(!jobs.size||drag||save.disabled||!ready)return;
            const list=entries();
            if(list.some(e=>!e.it.m.isConnected||!canEdit(app,e.it.m)))return say('ロックや対象の写真を確認してください。');
            const copies=new Map();
            for(const e of list)if(e.copy){
                const bundle=app.photoDrawingBundle([e.source.m]);
                if(!bundle)return say('この図形は写真間コピーに対応していません。');
                copies.set(e,bundle);
            }
            commit(()=>{
                const states=[];
                for(const [e,bundle] of copies){
                    const dest=pair.wraps[e.i];
                    const m=app.insertPhotoDrawingBundle(dest,bundle)[0];
                    if(!m){states.forEach(s=>s.mark.remove());return [];}
                    patchMark(app,m,e.patch);states.push(stateOf(m));
                }
                for(const e of list)if(!e.copy){
                    patchMark(app,e.it.m,e.patch);states.push(stateOf(e.it.m));
                }
                // The explicit scope here overrides normal cross-photo links
                // for this commit. Leave their future linkage intact.
                for(const scene of scenes)app.rememberPhotoRegistrationMarks(scene.layer);
                return states;
            },list.length+'件の図形を更新しました',true);
        }
        return {start,move,end,draw,cancel,undo,key,load,setMode,surface:i=>enabled()&&surfaces[i],
            get enabled(){return enabled();},dispose(){disposed=true;serial++;cancelAnimationFrame(queued);surfaces=[];scenes=[];jobs.clear();history=[];}};
    };
})();
