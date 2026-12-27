(function(){
    'use strict';
    const P=MaintenanceApp.prototype;
    const id=v=>typeof v==='string'&&/^[\w-]{1,80}$/.test(v);
    const parse=(v,n)=>{
        if(typeof v!=='string')return v;
        if(v.length<=n)try{return JSON.parse(v);}catch{return null;}
        return null;
    };
    const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
    const valid=(p,min,max)=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&v>=min&&v<=max);
    const marks='.shift-photo-compare-mark:not([data-animation-ghost="1"],[data-drawing-preview="1"])';
    const local='.shift-photo-compare-image-wrap',shared='.shift-photo-compare-global-layer';
    const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
    const put=(d,k,v)=>{if(!v){if(d[k]!=null)delete d[k];}else if(d[k]!==v)d[k]=v;};
    const pose=(app,m,b)=>app.photoMaskGeometry(m,{rect:{x:0,y:0,width:b.width,height:b.height},sizeScale:1});
    const pens=new WeakMap();
    P.photoPenBinding=function(raw){
        const data=parse(raw,30000);
        if(!data||!Array.isArray(data.xy)||data.xy.length<2||data.xy.length>500||
            !data.xy.every(p=>valid(p,-1e5,1e5))||!(data.k>0&&data.k<500&&Number.isFinite(data.k)))return null;
        return {xy:data.xy,k:data.k};
    };
    P.photoRelativeStroke=function(pts,box,width){
        const c=Math.cos(box.angle),s=Math.sin(box.angle);
        const xy=pts.map(([u,v])=>{
            const dx=u-box.x,dy=v-box.y;
            return [+((dx*c+dy*s)/box.w).toFixed(9),+((dy*c-dx*s)/box.h).toFixed(9)];
        });
        return this.photoPenBinding({xy,k:+(width/Math.sqrt(box.w*box.h)).toFixed(10)});
    };
    P.photoBoundStroke=function(data,box){
        const c=Math.cos(box.angle),s=Math.sin(box.angle);
        return data.xy.map(([x,y])=>[box.x+x*box.w*c-y*box.h*s,box.y+x*box.w*s+y*box.h*c]);
    };
    P.releasePhotoPen=function(m){
        delete m.dataset.penParent;delete m.dataset.penCoords;pens.delete(m);
    };
    P.bindPhotoPen=function(m,parent,b){
        const box=pose(this,parent,b),d=m.dataset,pts=this.photoPathPixels(d,b);
        const bind=this.photoRelativeStroke(pts,box,(+d.size||56)*.08*(+d.stroke||1));
        if(!bind||!d.penFrame)return false;
        parent.dataset.shapeId ||= store.generateId();
        d.penParent=parent.dataset.shapeId;d.penCoords=JSON.stringify(bind);pens.delete(m);return true;
    };
    function penGeometry(app,parent,d,box,binding,projection){
        const points=app.photoBoundStroke(binding,box);
        const rings=app.photoFrameRings(parent,{projection});
        const frame=app.photoPenFrame(points,rings,app.readPhotoPenFrame(d.penFrame)?.outside);
        if(!frame)return null;
        const width=clamp(Math.sqrt(box.w*box.h)*binding.k,.192,448);
        const size=clamp(+d.size||56,Math.max(24,width/.64),Math.min(700,width/.008));
        return {points,frame:JSON.stringify(frame),width,size,stroke:width/(size*.08)};
    }
    P.refreshPhotoPens=function(layer,remove=false){
        if(!layer?.querySelector?.('[data-pen-parent]'))return;
        const b=layer.getBoundingClientRect();if(!b.width||!b.height)return;
        const projection={rect:{x:0,y:0,width:b.width,height:b.height},sizeScale:1};
        const shapes=new Map();
        for(const m of layer.querySelectorAll(marks+'[data-shape-id]'))if(!shapes.has(m.dataset.shapeId))shapes.set(m.dataset.shapeId,m);
        for(const m of layer.querySelectorAll(marks+'[data-pen-parent]')){
            const d=m.dataset,parent=shapes.get(d.penParent);
            if(!parent||!d.penFrame){if(remove)this.releasePhotoPen(m);continue;}
            const prev=pens.get(m);
            if(this.isShiftPhotoCompareMarkLocked(m)){if(prev)prev.frozen=true;continue;}
            const box=pose(this,parent,b),p=parent.dataset;
            if(!(box.w>0&&box.h>0))continue;
            const key=[d.penParent,b.width,b.height,box.x,box.y,box.w,box.h,box.angle,p.shapeVertices,p.extraContours,p.cornerRound,p.mode].join('|');
            const width=(+d.size||56)*.08*(+d.stroke||1),points=d.points;
            if(prev&&!prev.frozen&&prev.key===key&&points===prev.points&&width===prev.width&&d.penCoords===prev.data)continue;
            let binding=this.photoPenBinding(d.penCoords);
            // Editing the pen itself establishes a fresh local pose. If the
            // frame was dragged together with its contents, transform only once.
            if(!binding||prev&&(prev.frozen||prev.key===key&&(prev.points!==points||prev.width!==width))){
                binding=this.photoRelativeStroke(this.photoPathPixels(d,b),box,width);
                if(!binding)continue;
                put(d,'penCoords',JSON.stringify(binding));
            }
            const next=penGeometry(this,parent,d,box,binding,projection);
            if(!next)continue;
            const old=this.photoPathPixels(d,b);
            if(old.length!==next.points.length||old.some((p,i)=>dist(p,next.points[i])>.001))
                this.updateShiftPhotoCompareFreehandMark(m,this.photoPathPercent(next.points,b));
            if(Math.abs(next.width-width)>.001)this.applyShiftPhotoCompareSettingsToMark(m,{size:next.size,stroke:next.stroke});
            put(d,'penFrame',next.frame);
            pens.set(m,{key,points:d.points,width:(+d.size||56)*.08*(+d.stroke||1),data:d.penCoords});
        }
    };

    // Bridges are visual decorations. Keep both original paths untouched.
    // An output snapshot carries the current decoration as well as the link
    // so a detached single-mark renderer can reproduce the same appearance.
    P.photoWireLinks=function(raw){
        const links=parse(raw,9000);
        if(!Array.isArray(links)||links.length>32)return [];
        return links.filter(v=>id(v?.to)&&Number.isFinite(v.at)&&v.at>=0&&v.at<=1&&Number.isFinite(v.radius)&&v.radius>=1&&v.radius<=80)
            .map(({to,at,radius,flip,dot,all})=>({to,at,radius,flip:!!flip,dot:!!dot,...(all===true?{all:true}:{})}));
    };
    P.photoWireDecorations=function(raw){
        const effects=parse(raw,20000);
        if(!Array.isArray(effects)||effects.length>64)return [];
        const out=[];
        for(const e of effects){
            if(e?.type==='dot'){
                if(valid(e.p,-1,2)&&Number.isFinite(e.radius)&&e.radius>0&&e.radius<=80)out.push({type:'dot',p:e.p,radius:e.radius});
                continue;
            }
            if(!e||![e.a,e.b].every(Number.isFinite)||e.a<0||e.a>=e.b||e.b>1)continue;
            if(e.type==='gap')out.push({type:'gap',a:e.a,b:e.b});
            if(e.type==='bridge'&&valid(e.start,-1,2)&&valid(e.end,-1,2))
                out.push({type:'bridge',a:e.a,b:e.b,start:e.start,end:e.end,flip:!!e.flip});
        }
        return out;
    };
    P.photoWirePaint=function(raw,rect){
        const map=p=>[rect.x+p[0]*rect.width,rect.y+p[1]*rect.height];
        return this.photoWireDecorations(raw).map(e=>{
            if(e.type==='gap')return e;
            if(e.type==='dot')return {...e,p:map(e.p)};
            const p=map(e.start),q=map(e.end),dx=(p[0]-q[0])/2,dy=(p[1]-q[1])/2;
            const arc=Array.from({length:25},(_,i)=>{
                const t=i*Math.PI/24*(e.flip?-1:1),c=Math.cos(t),s=Math.sin(t);
                return [p[0]-dx+dx*c-dy*s,p[1]-dy+dx*s+dy*c];
            });
            return {...e,arc};
        });
    };
    P.photoWirePair=function(first,second){
        if(!first||!second||first===second)return null;
        const a=this.photoWireLinks(first.dataset.wireLinks).find(v=>v.to===second.dataset.wireId);
        const b=this.photoWireLinks(second.dataset.wireLinks).find(v=>v.to===first.dataset.wireId);
        return a?{...a,reversed:false}:b?{...b,reversed:true}:null;
    };
    P.setPhotoWirePair=function(first,second,info,defer=false){
        if(!first||!second||first===second)return false;
        const a=first.dataset,b=second.dataset;
        const top=this.photoWireLinks(a.wireLinks).filter(q=>q.to!==b.wireId);
        const bottom=this.photoWireLinks(b.wireLinks).filter(q=>q.to!==a.wireId);
        if(info){
            if(top.length>=32)return false;
            a.wireId ||= store.generateId();b.wireId ||= store.generateId();
            top.push({...info,to:b.wireId});
        }
        put(a,'wireLinks',top.length?JSON.stringify(top):null);
        put(b,'wireLinks',bottom.length?JSON.stringify(bottom):null);
        if(!defer)this.refreshPhotoWires(first.parentElement,true);
        return true;
    };
    P.photoWirePlan=function(A,B,config,rect,gap,picked){
        const l=this.photoPathLength(A),n=this.photoPathLength(B);
        if(!l||!n)return null;
        const site=picked||this.photoWireCrossings(A,B).sort((p,q)=>Math.abs(p.first/l-config.at)-Math.abs(q.first/l-config.at))[0];
        if(!site)return null;
        const norm=p=>[+(p[0]/rect.width).toFixed(9),+(p[1]/rect.height).toFixed(9)];
        if(config.dot)return {dot:{type:'dot',p:norm(site.p),radius:config.radius}};
        const r=Math.min(config.radius,site.first-.4,l-site.first-.4);
        if(r<1)return null;
        const jump=this.photoWireBridge(A,B,site,r,config.flip,gap,true);
        if(!jump||jump.arc.some(p=>p[0]<0||p[0]>rect.width||p[1]<0||p[1]>rect.height))return null;
        return {
            bridge:{type:'bridge',a:(site.first-r)/l,b:(site.first+r)/l,start:norm(jump.arc[0]),end:norm(jump.arc.at(-1)),flip:!!config.flip},
            gap:{type:'gap',a:this.photoPathLength(jump.lower[0])/n,b:1-this.photoPathLength(jump.lower[1])/n}
        };
    };
    // Generate the same arc and gap for a single pick, a pair of polylines
    // and a whole conductor. Use neighbouring sites to keep arches apart.
    const lineWidth=d=>(+d.size||56)*.08*(+d.stroke||1)+(d.outline!=='0'?2*(+d.outerOutlineWidth||6):0);
    P.photoWireBatch=function(A,entries,rect){
        const l=this.photoPathLength(A),picks=[];
        if(!l)return [];
        for(const source of entries){
            const {path:B,entry}=source,n=this.photoPathLength(B);
            if(!n)continue;
            const sites=this.photoWireCrossings(A,B);
            if(!sites.length)continue;
            const chosen=entry.all?sites:[sites.reduce((p,q)=>Math.abs(p.first/l-entry.at)<=Math.abs(q.first/l-entry.at)?p:q)];
            for(const site of chosen)picks.push({source,site});
        }
        picks.sort((a,b)=>a.site.first-b.site.first);
        const out=[];
        for(const [i,{site,source}] of picks.entries()){
            const {other,path:B,entry,gap}=source;
            const before=site.first-(picks[i-1]?.site.first??-Infinity),after=(picks[i+1]?.site.first??Infinity)-site.first;
            const config={...entry,at:site.first/l};
            if(!config.dot&&entry.all)config.radius=Math.min(config.radius,(Math.min(before,after)-.4)/2);
            const plan=this.photoWirePlan(A,B,config,rect,gap,site);
            if(plan)out.push({other,plan,site});
        }
        return out;
    };
    P.photoWireBatchPreview=function(top,others,config,rect){
        const path=this.photoPathPixels(top.dataset,rect),width=lineWidth(top.dataset);
        let count=0;
        const pairs=[];
        for(const other of others){
            if(other===top||other.dataset.layerHidden)continue;
            const b=this.photoPathPixels(other.dataset,rect);
            const sites=this.photoWireCrossings(path,b);
            if(!sites.length)continue;
            count+=sites.length;
            pairs.push({other,path:b,entry:config,gap:(width+lineWidth(other.dataset))/2+2});
            if(count>64||pairs.length>32)break;
        }
        const touched=pairs.map(p=>p.other);
        const old=this.photoWireLinks(top.dataset.wireLinks).filter(v=>!touched.some(m=>m.dataset.wireId===v.to));
        const excess=count>64||pairs.length+old.length>32;
        const plans=excess?[]:this.photoWireBatch(path,pairs,rect);
        const paint=new Map([top,...touched].map(m=>[m,[]]));
        for(const {other,plan} of plans){
            if(plan.dot)paint.get(top).push(plan.dot);
            else{paint.get(top).push(plan.bridge);paint.get(other).push(plan.gap);}
        }
        return {count,excess,plans,paint,touched,config};
    };
    P.setPhotoWireBatch=function(first,others,info){
        const list=[...new Set(others)].filter(m=>m!==first);
        if(!list.length||list.some(m=>!m||m.parentElement!==first.parentElement))return false;
        const prior=this.photoWireLinks(first.dataset.wireLinks).filter(q=>!list.some(m=>m.dataset.wireId===q.to));
        if(info&&prior.length+list.length>32)return false;
        for(const other of list)this.setPhotoWirePair(first,other,info,true);
        this.refreshPhotoWires(first.parentElement,true);
        return true;
    };
    const wireCache=new WeakMap();
    P.refreshPhotoWires=function(layer,remove=false){
        if(!layer?.querySelector?.('[data-wire-id],[data-wire-paint]'))return;
        const rect=layer.getBoundingClientRect();if(!rect.width||!rect.height)return;
        const list=Array.from(layer.querySelectorAll(marks+':is([data-wire-id],[data-wire-paint])'));
        layoutWires.call(this,layer,rect,list,remove);
    };
    function layoutWires(layer,rect,list,remove){
        const keys=new Map(),work=new Map(),uses=new Set();
        for(const m of list){
            const d=m.dataset;
            if(!d.wireId||keys.has(d.wireId)){
                delete d.wireId;delete d.wireLinks;delete d.wirePaint;continue;
            }
            keys.set(d.wireId,m);work.set(m,[]);
        }
        const cache=wireCache.get(layer)||new Map(),next=new Map();
        const record=(m,v)=>{const table=work.get(m);if(table.length<64)table.push(v);};
        for(const [from,m] of keys){
            const d=m.dataset,links=this.photoWireLinks(d.wireLinks);
            if(!links.length)continue;
            const kept=[],pairs=[];
            for(const entry of links){
                const other=keys.get(entry.to);if(!other||other===m)continue;
                kept.push(entry);uses.add(from);uses.add(entry.to);
                if(!d.layerHidden&&!other.dataset.layerHidden)pairs.push({entry,other,gap:(lineWidth(d)+lineWidth(other.dataset))/2+2});
            }
            if(pairs.length){
                const signature=[rect.width,rect.height,d.points,...pairs.flatMap(p=>[p.other.dataset.points,JSON.stringify(p.entry),p.gap])].join('|');
                const prior=cache.get(m);
                const plans=prior?.signature===signature&&pairs.every((p,i)=>prior.others[i]===p.other)?prior.plans:
                    this.photoWireBatch(this.photoPathPixels(d,rect),pairs.map(p=>({...p,path:this.photoPathPixels(p.other.dataset,rect)})),rect);
                next.set(m,{signature,plans,others:pairs.map(p=>p.other)});
                for(const {other,plan} of plans){
                    if(plan.dot)record(list.indexOf(m)>list.indexOf(other)?m:other,plan.dot);
                    else if(work.get(m).length<64&&work.get(other).length<64){record(m,plan.bridge);record(other,plan.gap);}
                }
            }
            if(remove&&kept.length!==links.length)put(d,'wireLinks',kept.length?JSON.stringify(kept):null);
        }
        for(const [key,m] of keys){
            const effects=work.get(m);
            put(m.dataset,'wirePaint',effects.length?JSON.stringify(effects):null);
            if(remove&&!uses.has(key))delete m.dataset.wireId;
        }
        wireCache.set(layer,next);
    }

    // The preview works with local data only. A cancelled zoom edit must
    // never change an attached mark, its selection, or the undo history.
    P.previewPhotoConnections=function(scene,changes,extra){
        const parents=new Map(),bounds=scene.bounds;
        let wires=false;
        const patch=(m,data)=>{
            const entry=changes.get(m)||{};
            changes.set(m,{...entry,data:{...entry.data,...data}});
        };
        for(const [m,v]of changes){
            const d=m.dataset;
            if(d.wireId)wires=true;
            if(!d.shapeId)continue;
            const copy=m.cloneNode(false);
            Object.assign(copy.dataset,v.data);Object.assign(copy.style,v.style);
            parents.set(d.shapeId,copy);
        }
        if(parents.size)for(const m of scene.marks){
            const d=m.dataset,parent=parents.get(d.penParent);
            if(!parent||!d.penFrame||this.isShiftPhotoCompareMarkLocked(m))continue;
            const binding=this.photoPenBinding(d.penCoords);
            if(!binding)continue;
            const next=penGeometry(this,parent,d,pose(this,parent,bounds),binding,scene.projection);
            if(next)patch(m,{points:JSON.stringify(this.photoPathPercent(next.points,bounds)),penFrame:next.frame,
                size:next.size,stroke:next.stroke});
        }
        if(wires){
            const original=scene.marks.filter(m=>m.dataset.wireId);
            const copies=original.map(m=>({dataset:{...m.dataset,...changes.get(m)?.data}}));
            layoutWires.call(this,scene,bounds,copies,false);
            original.forEach((m,i)=>patch(m,{wirePaint:copies[i].dataset.wirePaint||''}));
        }
        for(const [m,entry] of changes){
            if(!m.dataset.autoEdge)continue;
            const copy=m.cloneNode(false);
            Object.assign(copy.dataset,entry.data);Object.assign(copy.style,entry.style);
            entry.data.outerOutlineColor=this.photoChooseLineEdge(scene,copy);
        }
        for(const m of extra){
            delete m.dataset.wirePaint;
            if(m.dataset.autoEdge)m.dataset.outerOutlineColor=this.photoChooseLineEdge(scene,m);
        }
    };

    P.photoRoutePins=function(raw){
        const a=parse(raw,80);
        return Array.isArray(a)?[...new Set(a.filter(i=>Number.isInteger(i)&&i>=0&&i<6))].sort((x,y)=>x-y):[];
    };
    // Each user-pinned corner is an independent, mandatory waypoint.
    P.photoRouteThrough=function(start,tip,pins,frame,boxes,gap,first,rest){
        const result=[],fixed=[];
        if(pins.length>6||pins.some(p=>!valid(p,-1e6,1e6)))return null;
        let source=start;
        for(const [i,end]of [...pins,tip].entries()){
            const run=this.photoLeaderRoute(source,end,frame,boxes,gap,i?rest:first,rest);
            if(!run)return null;
            result.push(...run);
            if(i<pins.length){fixed.push(result.length);result.push(end);}
            if(result.length>6)return null;
            source=end;
        }
        return {via:result,pins:fixed};
    };
    const routes=new WeakMap();
    P.refreshPhotoRoute=function(layer,label,box,m,rect){
        const d=m.dataset,wrap=layer.closest(local)||layer,scene=this.photoReviewScene(wrap);
        if(!scene||!scene.photo?.width)return false;
        const grid=layer.closest('.shift-photo-compare-grid');
        const ctx=document.createElement('canvas').getContext('2d');
        const ui={app:this,selected:[],markSelector:marks,global:grid?.querySelector(shared),wraps:grid?.querySelectorAll(local)};
        const boxes=this.photoLeaderObstacles(ui,wrap,scene,label,ctx);
        const current=this.photoPathPixels(d,rect);
        if(current.length<2)return false;
        const prior=routes.get(m);
        const pinned=this.photoRoutePins(d.routePins);
        if(prior&&prior.values!==d.points&&prior.layerWidth===rect.width&&prior.layerHeight===rect.height&&prior.path.length===current.length){
            // Directly dragging a vertex outside this panel should pin it too.
            const deltas=current.map((p,i)=>[p[0]-prior.path[i][0],p[1]-prior.path[i][1]]);
            if(!deltas.every(p=>dist(p,deltas[0])<.05)){
                deltas.slice(1,-1).forEach((p,i)=>{if(Math.hypot(...p)>.1&&!pinned.includes(i))pinned.push(i);});
                pinned.sort((a,b)=>a-b);
            }
        }
        const fixed=pinned.map(i=>current[i+1]).filter(p=>p&&p!==current.at(-1)),tip=current.at(-1);
        const start=[box.x-rect.left,box.y-rect.top],size=+d.size||24;
        const gap=clamp(+d.autoRoute||6,1,48)+.5*(+d.stroke||1)*size*.08;
        const sig=JSON.stringify([rect.width,rect.height,scene.photo,start,box.width,box.height,box.angle,size,gap,boxes,tip,fixed]);
        if(prior?.sig===sig&&prior.values===d.points)return !prior.failed;
        const plan=this.photoRouteThrough(start,tip,fixed,scene.photo,boxes,gap,.7*size,4);
        let path=current;
        if(plan){
            const head=this.photoLeaderTail({...box,x:start[0],y:start[1]},plan.via[0]||tip,size);
            path=[head,...plan.via,tip];
            if(current.length!==path.length||current.some((p,i)=>dist(p,path[i])>.003))
                this.updateShiftPhotoCompareFreehandMark(m,this.photoPathPercent(path,rect));
            put(d,'routePins',JSON.stringify(plan.pins));
            delete d.routeBlocked;
        }else if(!d.routeBlocked){
            d.routeBlocked='1';
            this.showShiftPhotoCompareActionMessage?.('矢印の通り道がないため直前の経路を残しました。固定点や間隔を調整してください。');
        }
        routes.set(m,{sig,values:d.points,path,layerWidth:rect.width,layerHeight:rect.height,failed:!plan});
        return !!plan;
    };
    P.resetPhotoRoute=function(m){routes.delete(m);delete m.dataset.routeBlocked;};
})();
