// Links stay inside one photograph. Distances use the displayed image width,
// not the editor's letterbox, so a toolbar change cannot stretch the drawing.
(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const selector='.shift-photo-compare-mark:not([data-animation-ghost="1"]):not([data-drawing-preview])';
    const shape=d=>['rect','circle','triangle'].includes(d.mode);
    const path=d=>d.mode==='polyline'||d.mode==='freehand';
    const line=d=>path(d)||d.mode==='arrow';
    const validId=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{5,48}$/.test(v);
    const idOf=m=>m.dataset.editId;
    const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
    const round=v=>+v.toFixed(6);
    const named={center:'中心',left:'左端',right:'右端',top:'上端',bottom:'下端',
        nw:'左上',ne:'右上',sw:'左下',se:'右下',start:'始点',end:'終点'};
    const keys=d=>line(d)?['center','start','end']:d.mode==='circle'?['center','left','right','top','bottom']:
        ['center','left','right','top','bottom','nw','ne','sw','se'];
    const sources=link=>link.kind==='dimension'?[link.a[0],link.b[0]]:[link.from];
    const inRange=(x,lo,hi)=>Number.isFinite(x)&&x>=lo&&x<=hi;
    P.photoReadDependency=function(d){
        const raw=d.editLink;
        if(!raw||typeof raw!=='string'||raw.length>440)return null;
        let v;
        try{v=JSON.parse(raw);}catch{return null;}
        const kind=v?.kind, valid=x=>validId(x)&&x!==d.editId;
        if(kind==='dimension'&&d.mode==='dimension'){
            const end=q=>Array.isArray(q)&&q.length===2&&valid(q[0])&&typeof q[1]==='string'&&Object.hasOwn(named,q[1]);
            if(end(v.a)&&end(v.b)&&(v.a[0]!==v.b[0]||v.a[1]!==v.b[1]))return {kind,a:v.a,b:v.b};
        }
        if(!valid(v?.from))return null;
        const from=v.from;
        if(kind==='mirror'&&(shape(d)||line(d))&&(v.axis===0||v.axis===1)&&inRange(v.at,0,1))
            return {kind,from,axis:v.axis,at:v.at};
        if(kind==='parallel'&&path(d)&&inRange(v.offset,-50,50)&&v.offset!==0)
            return {kind,from,offset:v.offset};
        return null;
    };
    P.photoRemapDependency=function(d,ids,transform){
        const link=this.photoReadDependency(d);
        if(!link||sources(link).some(id=>!ids.has(id)))return '';
        if(link.kind==='dimension'){
            for(const q of [link.a,link.b])q[0]=ids.get(q[0]);
        }else{
            link.from=ids.get(link.from);
            if(transform){
                if(link.kind==='parallel')link.offset*=transform.x;
                if(link.kind==='mirror'){
                    const k=link.axis?'y':'x';
                    link.at=transform.start[k]+link.at*transform[k];
                }
            }
        }
        return JSON.stringify(link);
    };

    // CSS serializes percentage positions to a short decimal. Keep the
    // projected percentages while the corresponding CSS axis is untouched.
    // A move on either axis takes effect immediately, even before a save.
    const projected = new WeakMap();
    P.rememberPhotoMarkProjection = function (mark,x,y) {
        if (!shape(mark.dataset) && mark.dataset.mode!=='arrow') return;
        if (!Number.isFinite(x) || !Number.isFinite(y)) return;
        projected.set(mark,{x,y,left:mark.style.left,top:mark.style.top});
    };
    const percent = (mark,key) => {
        const p=projected.get(mark),css=mark.style[key],value=parseFloat(css);
        if (!p) return value;
        if (p[key]!==css) {
            // An explicit move invalidates just this axis, even after moving back.
            p[key]=null;
            return value;
        }
        // A round trip through pixels can turn an exact 57% into 56.99999999999999%.
        // Keep the original CSS number when only floating-point noise separates them.
        const precise=key==='left'?p.x:p.y;
        return Math.abs(precise-value)<1e-12 ? value : precise;
    };
    P.photoMarkPercent=percent;

    // A shape can keep a 24 px size control by shrinking its two stretches.
    // Arrows have a minimum shaft length of 70% of their size, so shrinking
    // the stretch alone moves the measured tip. Project the whole arrow.
    P.photoMeasureFit=function(d,size=d.size){
        const v=Number(d.measureFit);
        if(!inRange(v,.05,1)||v===1)return 0;
        if(d.mode==='arrow'||(d.mode==='dimension'&&d.realDrawing==='1'))return Math.abs(Number(size)-24*v)<1e-8?v:0;
        return shape(d)&&Number(size)===24?v:0;
    };
    // Only a stored, matching projection may go below the usual input limit.
    P.photoMarkSizeFloor=function(d,size=d.size){
        if(d.marginSlot&&!d.lensZoom&&this.photoMarginSlot?.(d))return 5;
        return (d.mode==='arrow'||d.mode==='dimension')&&this.photoMeasureFit(d,size)?1.2:24;
    };
    P.photoMeasureSize=function(d,scaled,connected){
        const arrow=d.mode==='arrow'||(d.mode==='dimension'&&d.realDrawing==='1');
        if(!arrow&&!shape(d))return scaled;
        const fit=this.photoMeasureFit(d);
        if(!(connected||d.realDrawing==='1'||d.circleReading||fit))return scaled;
        const target=arrow?Math.max(1.2,scaled):scaled*(fit||1);
        if(target<24){
            const value=String(Math.max(.05,target/24));
            if(d.measureFit!==value)d.measureFit=value;
        }else if(d.measureFit)delete d.measureFit;
        return target;
    };

// A stamp normally keeps its size on screen. Once an edge is measured it
// represents a location on the photo, including through a mirrored copy.
// Derive this at layout time so detaching or undoing the line restores
// the usual sizing rule without mutating unrelated stamps.
P.photoMeasuredSymbols=function(wrap){
    if(!wrap?.querySelector?.('.dimension[data-edit-link]'))return null;
    const list=Array.from(wrap.querySelectorAll(selector));
    const byId=new Map(list.filter(idOf).map(m=>[idOf(m),m])),measured=new Set();
    const include=([id,port])=>{
        if(port==='center')return;
        let m=byId.get(id);
        while(m&&!measured.has(m)){
            measured.add(m);
            const source=this.photoReadDependency(m.dataset)?.from;
            m=source&&byId.get(source);
        }
    };
    for(const m of list){
        if(m.dataset.mode!=='dimension')continue;
        const link=this.photoReadDependency(m.dataset);
        if(link&&byId.has(link.a[0])&&byId.has(link.b[0])){
            include(link.a);include(link.b);
        }
    }
    return measured;
};

// Keep named anchors in the object's own axes as it turns. For triangles and
    // edited polygons intersect the real edge rather than an empty bounding box.
    P.photoLinkAnchor=function(m,key,b,existing=false){
        const d=m?.dataset;
        const diagonal=existing&&d?.mode==='circle'&&['nw','ne','sw','se'].includes(key);
        if(!d||(!diagonal&&!keys(d).includes(key)))return null;
        if(line(d)){
            const pts=this.photoLinePixels(m,b);
            if(pts.length<2)return null;
            if(key==='start')return pts[0];
            if(key==='end')return pts.at(-1);
            let mid=this.photoPathLength(pts)/2;
            for(let i=1;i<pts.length;i++){
                const l=len(pts[i-1],pts[i]);
                if(mid<=l&&l)return pts[i].map((v,j)=>pts[i-1][j]+(v-pts[i-1][j])*mid/l);
                mid-=l;
            }
            return pts[0];
        }
        if(!shape(d))return null;
        const x=percent(m,'left')*b.width/100,y=percent(m,'top')*b.height/100;
        if(!Number.isFinite(x+y))return null;
        if(key==='center')return [x,y];
        const vectors={left:[-1,0],right:[1,0],top:[0,-1],bottom:[0,1],nw:[-1,-1],ne:[1,-1],sw:[-1,1],se:[1,1]};
        const [dx,dy]=vectors[key],theta=(+d.angle||0)*Math.PI/180,c=Math.cos(theta),s=Math.sin(theta);
        let u=dx/2,v=dy/2;
        if(diagonal){u*=Math.SQRT1_2;v*=Math.SQRT1_2;}
        const ring=d.mode!=='circle'&&this.photoOutlineRings(d,true)?.[0];
        if(ring?.length){
            if(dx&&dy){
                const goal=[u,v];
                [u,v]=ring.reduce((a,p)=>len(p,goal)<len(a,goal)?p:a);
            }else{
                const k=dx?1:0,dist=[];
                for(let i=0,j=ring.length-1;i<ring.length;j=i++){
                    const a=ring[j],p=ring[i];
                    if(p[k]*a[k]>0||p[k]===a[k])continue;
                    const t=a[k]/(a[k]-p[k]);
                    dist.push((a[1-k]+(p[1-k]-a[1-k])*t)*(dx||dy));
                }
                if(dist.length){const t=Math.max(...dist);u=dx*t;v=dy*t;}
            }
        }
        const w=u*(+d.size||56)*(+d.stretch||1),h=v*(+d.size||56)*(+d.stretchY||1);
        return [x+c*w-s*h,y+s*w+c*h];
    };
    P.photoLinkedLength=function(wrap,r,pixels,scale){
        const real=this.photoEstimateLength(scale,r.width,r.height,pixels);
        const width=!real && wrap.querySelector(':scope > img')?.naturalWidth;
        const value=real || pixels*(width||r.width)/r.width;
        // Remove only floating-point noise at a decimal rounding boundary.
        return this.photoMeasureLabel('length',Number(value.toPrecision(12)),real?scale.unit:'px');
    };
    function pose(app,m,data){
        const settings={};
        for(const k of ['size','angle','stretch','stretchY']){
            if(Number.isFinite(+data[k])&&Math.abs(+data[k]-(+m.dataset[k]||0))>.000001)settings[k]=+data[k];
        }
        if(Object.keys(settings).length)app.applyShiftPhotoCompareSettingsToMark(m,settings);
        for(const [key,val] of [['left',data.x],['top',data.y]]){
            if(Number.isFinite(val)&&!(Math.abs(parseFloat(m.style[key])-val)<.00006))m.style[key]=round(val)+'%';
        }
        app.rememberPhotoMarkProjection(m,data.x,data.y);
    }
    function setPoints(app,m,points){
        if(!points||points.length<2||points.length>500||points.some(p=>!inRange(p.x,-.0001,100.0001)||!inRange(p.y,-.0001,100.0001)))return false;
        const next=points.map(p=>({x:round(p.x),y:round(p.y)}));
        if(m.dataset.points!==JSON.stringify(next))app.updateShiftPhotoCompareFreehandMark(m,next);
        return true;
    }
    function reflect(app,m,source,link,b,r){
        const data=source.dataset,k=link.axis;
        if(m.dataset.mode!==data.mode){
            if(!shape(m.dataset)||!shape(data))return false;
            // Change only the shape-specific content. Keep identity, independent
            // colours, animation badges and any other follower references intact.
            m.querySelector(':scope > .shift-photo-rect-dashes')?.remove();
            m.querySelector('.shift-photo-triangle-main')?.closest('svg')?.remove();
            m.classList.replace(m.dataset.mode,data.mode);
            m.dataset.mode=data.mode;
            if(data.mode==='triangle')m.insertAdjacentHTML('afterbegin',app.getShiftPhotoCompareTriangleHtml());
            if(data.mode==='rect')m.insertAdjacentHTML('afterbegin',app.getShiftPhotoCompareRectDashHtml(+data.size,+data.stroke,+data.stretch,+data.stretchY));
        }
        const at=(k?r.y+link.at*r.height:r.x+link.at*r.width)*100/(k?b.height:b.width);
        const pts=path(data)?app.parseShiftPhotoCompareFreehandPoints(data.points):null;
        const result=app.photoMirrorMark({...data,x:percent(source,'left')||0,y:percent(source,'top')||0,points:pts},k,at);
        if(!result)return false;
        if(pts)return setPoints(app,m,result.points);
        if(data.measureFit&&data.measureFit!==m.dataset.measureFit)m.dataset.measureFit=data.measureFit;
    else if(!data.measureFit&&m.dataset.measureFit)delete m.dataset.measureFit;
    pose(app,m,result);
        for(const k of ['curve','arcSweep','cornerRound','shapeVertices','extraContours','polygon','sector']){
            if(result[k]==null||result[k]===''){
                if(k in m.dataset)delete m.dataset[k];
            }else if(m.dataset[k]!==String(result[k]))m.dataset[k]=result[k];
        }
        return true;
    }
    function measure(app,m,[a,b],link,bounds,r,wrap,scale){
        const p=app.photoLinkAnchor(a,link.a[1],bounds,true),q=app.photoLinkAnchor(b,link.b[1],bounds,true);
        if(!p||!q)return false;
        const length=len(p,q);
        if(!Number.isFinite(length))return false;
        const text=app.photoLinkedLength(wrap,r,length,scale);
        if(m.dataset.text!==text){
            m.dataset.text=text;
            const node=m.querySelector('.shift-photo-dimension-value');
            if(node)node.textContent=text;
        }
        const size=+m.dataset.size||50;
        const direction=Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI;
        const [dx,dy]=app.photoDimensionShift?.(m.dataset,r.width,direction)||[0,0];
        pose(app,m,{x:50*(p[0]+q[0]+2*dx)/bounds.width,y:50*(p[1]+q[1]+2*dy)/bounds.height,
            angle:(Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI+360)%360,stretch:Math.max(.05,length/(size*.86))});
        return true;
    }
    // Resolve prerequisites first. A cycle or a missing mark never silently
    // binds to another object. Removal leaves an ordinary editable shape.
    // A one-move exemption for a mirror/parallel relation is attached to
    // a photo-space position. Saving or reopening does not consume it.
    P.photoReadHeldLink=function(d){
        if(!d.editLink||typeof d.heldLink!=='string'||d.heldLink.length>160)return;
        const link=this.photoReadDependency(d);
        if(!link?.from)return;
        let v;
        try{v=JSON.parse(d.heldLink);}catch{return;}
        if(Array.isArray(v)&&v.length===3&&v[0]===link.from&&v.slice(1).every(n=>inRange(n,-10,10)))return v;
    };
    // A cached image may already be decoded while the toolbar and its
    // selection strip still change the viewport. A mark's % coordinates
    // still belong to its saved frame until responsive layout reprojects it.
    P.photoAwaitingProjection=function(m,b){
        const d=m.dataset;
        return (+d.wrapWidth>0&&Math.abs(+d.wrapWidth-b.width)>.05)||
            (+d.wrapHeight>0&&Math.abs(+d.wrapHeight-b.height)>.05);
    };
    P.photoLinkPosition=function(m,b,r){
        const p=path(m.dataset)?this.parseShiftPhotoCompareFreehandPoints(m.dataset.points)[0]:null;
        const x=p?p.x:percent(m,'left'),y=p?p.y:percent(m,'top');
        return [m.dataset.editId,round((x*b.width/100-r.x)/r.width),round((y*b.height/100-r.y)/r.height)];
    };
    P.refreshPhotoDependencies=function(layer,remove=false){
        if(!layer?.querySelector?.('[data-edit-link]'))return;
        const wrap=layer.closest('.shift-photo-compare-image-wrap');
        if(!wrap)return;
        const b=layer.getBoundingClientRect(),img=this.getShiftPhotoCompareDisplayImageRect(wrap);
        if(!b.width||!b.height||!img?.width||!img.height)return;
        const r={x:img.left-b.left,y:img.top-b.top,width:img.width,height:img.height};
        const marks=Array.from(layer.querySelectorAll(selector)),map=new Map(marks.filter(idOf).map(m=>[idOf(m),m]));
        const active=new Set(),finished=new Map(),scale=this.photoGuideState(wrap)?.scale;
        const resolve=m=>{
            if(!m||active.has(m)||active.size>=96)return false;
            if(finished.has(m))return finished.get(m);
            if(!m.dataset.editLink)return true;
            const link=this.photoReadDependency(m.dataset),list=link&&sources(link).map(id=>map.get(id));
            active.add(m);
            const valid=list?.every(resolve);
            active.delete(m);
            finished.set(m,!!valid);
            if(!valid){
                if(remove)delete m.dataset.editLink;
                return false;
            }
            if(this.isShiftPhotoCompareMarkLocked(m))return true;
            if(m.dataset.heldLink){
                // The photo can still have the fallback dimensions of its wrapper
                // during restoration. That is not a movement of the parent.
                const image=wrap.querySelector(':scope>img');
                if((image&&!image.naturalWidth)||this.photoAwaitingProjection(list[0],b))return true;
                const old=this.photoReadHeldLink(m.dataset),p=old&&this.photoLinkPosition(list[0],b,r);
                if(p&&Math.abs(p[1]-old[1])<.00002&&Math.abs(p[2]-old[2])<.00002)return true;
                if(remove)delete m.dataset.heldLink;
            }
            let ok;
            if(link.kind==='parallel'){
                const pts=this.photoParallelPath(this.photoLinePixels(list[0],b),link.offset*r.width);
                ok=setPoints(this,m,this.photoPathPercent(pts,b));
            }else if(link.kind==='dimension')ok=measure(this,m,list,link,b,r,wrap,scale);
            else ok=reflect(this,m,list[0],link,b,r);
            // Retain a valid binding when a drag temporarily leaves the drawing area.
            if(!ok)m.dataset.linkPaused='1';
            else if(m.dataset.linkPaused)delete m.dataset.linkPaused;
            return true;
        };
        for(const m of marks)if(m.dataset.editLink)resolve(m);
    };
    const title=(ui,m,i)=> (i+1)+' '+(m.dataset.layerName||ui.names[m.dataset.mode]||m.dataset.mode)+' '+(m.dataset.color||'');
    const labels={parallel:'平行コピー',mirror:'対称描画',dimension:'連動寸法線'};
    P.photoDependencyEditor=function(ui){
        const {app,body,wraps,selected,row,select,hint,button,primary,commit,close,stateOf,render}=ui;
        const items=[];
        for(const wrap of wraps){
            const marks=Array.from(wrap.querySelectorAll(selector));
            const map=new Map(marks.filter(idOf).map(m=>[idOf(m),m]));
            for(const [i,m] of marks.entries()){
                const data=app.photoReadDependency(m.dataset);
                if(!data)continue;
                const src=sources(data).map(id=>map.get(id)).filter(Boolean);
                const name=ui.photoName(wrap)+' ・ '+labels[data.kind]+' ・ '+title(ui,m,i);
                items.push({m,wrap,data,src,marks,name});
            }
        }
        if(!items.length){
            hint(body,'平行コピーや対称描画で「追従」を選ぶか、図形に寸法線を接続するとここに表示されます。');
            const bar=row(body);
            for(const [k,label] of [['parallel','平行コピー'],['mirror','対称描画'],['attachDim','寸法線を接続']])
                button(bar,label,()=>render(k),'link-'+k);
            return;
        }
        let index=items.findIndex(v=>selected.includes(v.m));
        if(index<0)index=items.findIndex(v=>v.src.some(m=>selected.includes(m)));
        const pick=select(row(body),'連動する図形',items.map(v=>v.name),Math.max(0,index));
        const info=hint(body,''),panel=ui.node(body,'div'),nav=row(body);
        const jump=button(nav,'元の図形を選択',()=>{
            const {src}=current();
            close();app.photoSelectExact(src);
        },'link-source');
        const remove=button(nav,'連動を解除',()=>{
            const {m}=current();
            if(!app.isShiftPhotoCompareMarkLocked(m))commit(()=>{
                delete m.dataset.editLink;delete m.dataset.linkPaused;
                return [stateOf(m)];
            },'現在の形を残して連動を解除しました',true);
        },'link-remove');
        const current=()=>items[+pick.value];
        const update=()=>{
            const {m,data,src,wrap,marks}=current(),locked=app.isShiftPhotoCompareMarkLocked(m);
            info.textContent='元の図形　'+src.map((s,i)=>title(ui,s,marks.indexOf(s))+(data.kind==='dimension'?' の'+named[(i?data.b:data.a)[1]]:'')).join(' と ')+
                (locked?'　ロックを解除すると変更できます。':m.dataset.linkPaused?'　範囲外のため追従を一時停止しています。':'');
            remove.disabled=locked;jump.disabled=!src.some(m=>!m.dataset.layerHidden);
            panel.replaceChildren();ui.actions.replaceChildren();
            if(data.kind==='dimension'){
                primary('接続先を変更',()=>{ui.context.dimensionTarget=m;render('attachDim');},'link-dimension').disabled=locked;
                return;
            }
            const p=row(panel),r=app.getShiftPhotoCompareDisplayImageRect(wrap);
            const parallel=data.kind==='parallel';
            const dir=select(p,parallel?'コピーする側':'対称の向き',parallel?['右側','左側']:['左右対称','上下対称'],parallel?+(data.offset<0):data.axis);
            const field=parallel?app.photoNumericField(ui,p,'間隔 px',+Math.abs(data.offset*r.width).toFixed(2),.01,24000,.5):
                app.photoNumericField(ui,p,'基準線 %',round(data.at*100),0,100,.1);
            hint(panel,'元の位置・形に追従します。色や線幅は個別に変えられます。複製だけを動かす場合は連動を解除します。');
            const apply=primary('連動を更新',()=>{
                const n=field.valueAsNumber;
                if(!inRange(n,+field.min,+field.max)||locked)return ui.say('入力範囲を確認してください。');
                const next=parallel?{...data,offset:(+dir.value?-n:n)/r.width}:{...data,axis:+dir.value,at:n/100};
                if(!app.photoReadDependency({...m.dataset,editLink:JSON.stringify(next)}))return ui.say('間隔を小さくしてください。');
                commit(()=>{m.dataset.editLink=JSON.stringify(next);return [stateOf(m)];},'連動を更新しました',true);
            },'link-update');
            apply.disabled=locked;
        };
        pick.onchange=update;update();
    };
    P.photoDimensionLinkEditor=function(ui){
        const {app,context,body,wraps,selected,row,wrapOf,select,button,hint,primary,commit,say,stateOf}=ui;
        if(!wraps.length)return hint(body,'写真を開いてください。');
        const target=context.dimensionTarget||selected.find(m=>m.dataset.mode==='dimension');
        delete context.dimensionTarget;
        const initial=target||selected[0],bar=row(body);
        const pick=select(bar,'対象の写真',wraps.map(ui.photoName),Math.max(0,initial?wraps.indexOf(wrapOf(initial)):0));
        const edit=select(bar,'寸法線',[]);
        const color=app.photoEditorColor(ui,bar,'寸法線の色');
        let wrap,items=[],dims=[],active=0,anchors=[],result,scale;
        const ports=['始点','終点'].map((label,i)=>{
            const r=row(body),btn=button(r,i?'② 終点':'① 始点',()=>{active=i;view.draw();},i?'dim-end':'dim-start');
            const obj=select(r,label+'の図形',[]),key=select(r,label+'の位置',[]);
            obj.onchange=()=>{assign(i,+obj.value);active=i;view.draw();};
            key.onchange=()=>{active=i;view.draw();};
            return {btn,obj,key};
        });
        hint(body,'写真上の点を順に押すか、一覧から図形と位置を選びます。端に接続した図形は写真に合わせて拡縮します。基準があるときは実寸の目安、ないときは元画像の px で表示します。');
        const view=app.photoStudioCanvas(ui,'寸法の接続点を指定',paint);
        const apply=primary('寸法線を接続',()=>{
            if(!result||!view.ready||apply.disabled)return;
            const dim=dimension();
            commit(()=>{
                let m=dim;
                if(!m)m=app.newPhotoAnnotation(wrap,{...result,mode:'dimension',color:color.value,
                    fitPhoto:true,outline:true,stroke:.7});
                if(!m)return [];
                app.applyShiftPhotoCompareSettingsToMark(m,{color:color.value});
                m.dataset.editLink=result.editLink;
                m.dataset.fitPhoto='1';delete m.dataset.autoMeasure;
                app.refreshPhotoDependencies(m.parentElement);
                return [stateOf(m)];
            },dim?'寸法線の接続先を更新しました':'図形に追従する寸法線を追加しました',true);
        },'dim-attach');
        const dimension=()=>dims[+edit.value-1];
        const portsFor=d=>d.mode==='circle'?[...keys(d),'nw','ne','sw','se']:keys(d);
        function assign(i,n,key='center'){
            const port=ports[i],d=items[n]?.dataset;
            port.obj.value=n;
            port.key.replaceChildren(...(d?portsFor(d):[]).map(k=>new Option(named[k]+(d.mode==='circle'&&k.length===2?'（円周）':''),k)));
            if(d)port.key.value=portsFor(d).includes(key)?key:'center';
        }
        function choose(){
            const m=dimension(),v=m&&app.photoReadDependency(m.dataset),src=items.filter(m=>selected.includes(m));
            active=0;color.value=m?.dataset.color||app._shiftPhotoCompareMarkColor||'#dc2626';
            const first=Math.max(0,items.indexOf(src[0]));
            for(const i of [0,1]){
                const q=i?v?.b:v?.a,idx=q?items.findIndex(m=>idOf(m)===q[0]):-1;
                const index=i&&items.length>1?src[1]?items.indexOf(src[1]):(first+1)%items.length:first;
                const lineMode=items.length&&line(items[index].dataset);
                const fallback=items.length>1?'center':lineMode?(i?'end':'start'):(i?'right':'left');
                assign(i,idx>=0?idx:index,idx>=0?q[1]:fallback);
            }
            apply.textContent=m?'接続先を更新':'寸法線を接続';
            result=null;apply.disabled=true;view.load(wrap,m?[m]:[]);
        }
        function load(){
            wrap=wraps[+pick.value];app.ensurePhotoEditIds(wrap);
            const all=Array.from(wrap.querySelectorAll(selector)).filter(m=>!m.dataset.layerHidden);
            items=all.filter(m=>(shape(m.dataset)||line(m.dataset))&&!m.dataset.lensZoom&&!m.dataset.highlighter);
            dims=all.filter(m=>m.dataset.mode==='dimension'&&!app.isShiftPhotoCompareMarkLocked(m));
            edit.replaceChildren(new Option('新しく作る','0'),...dims.map((m,i)=>new Option(title(ui,m,all.indexOf(m))+' '+(m.dataset.text||''),String(i+1))));
            edit.value=dims.indexOf(target)+1;
            for(const p of ports)p.obj.replaceChildren(...items.map((m,i)=>new Option(title(ui,m,all.indexOf(m)),i)));
            scale=app.photoGuideState(wrap)?.scale;
            choose();
        }
        function paint({scene:{bounds:b,photo:r},unit,ctx:g}){
            result=null;apply.disabled=true;anchors=[];
            for(const [i,p] of ports.entries())p.btn.setAttribute('aria-pressed',String(i===active));
            if(!items.length)return say('先に丸・四角・三角・矢印・線などを描いてください。');
            for(const [i,m] of items.entries())for(const key of portsFor(m.dataset)){
                const point=app.photoLinkAnchor(m,key,b,true);
                if(!point)continue;
                anchors.push({i,key,point});
                g.beginPath();g.arc(...point,(key==='center'?4.2:3)*unit,0,2*Math.PI);
                g.lineWidth=1.5*unit;g.strokeStyle='#0f172a';g.fillStyle='#fff';g.fill();g.stroke();
            }
            const picks=ports.map(p=>anchors.find(q=>q.i===+p.obj.value&&q.key===p.key.value));
            if(!picks.every(Boolean))return say('始点と終点を指定してください。');
            const [p,q]=picks.map(v=>v.point),distance=len(p,q);
            const [dx,dy]=app.photoDimensionShift?.(dimension()?.dataset||{},r.width,Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI)||[0,0];
            const linePts=dx||dy?[p,[p[0]+dx,p[1]+dy],[q[0]+dx,q[1]+dy],q]:[p,q];
            app.photoPathEditorStroke(g,linePts,'#0f172a',4*unit);
            app.photoPathEditorStroke(g,linePts,color.value,2*unit);
            for(const [i,pt] of [p,q].entries()){
                g.beginPath();g.arc(...pt,(active===i?9:8)*unit,0,2*Math.PI);
                g.fillStyle=i?'#fde047':'#5eead4';g.fill();g.strokeStyle='#0f172a';g.lineWidth=1.5*unit;g.stroke();
                g.fillStyle='#0f172a';g.font='bold '+11*unit+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(i+1,...pt);
            }
            const data=app.getShiftPhotoCompareDragGeometry('dimension',{x:p[0],y:p[1]},{x:q[0],y:q[1]},44);
            if(!data)return say('接続点が重なっています。別の端を選んでください。');
            const [a,c]=picks.map(v=>[idOf(items[v.i]),v.key]);
            const text=app.photoLinkedLength(wrap,r,distance,scale);
            result={...data,x:data.x*100/b.width,y:data.y*100/b.height,text,editLink:JSON.stringify({kind:'dimension',a,b:c})};
            say(text+'　次に押す点は'+(active?'② 終点':'① 始点'));
            apply.disabled=false;
        }
        view.canvas.onpointerdown=e=>{
            if(!view.ready||e.button||!anchors.length)return;
            const pt=view.project(e);
            const best=anchors.reduce((q,p)=>len(pt,p.point)<len(pt,q.point)?p:q);
            if(len(pt,best.point)>30*view.unit)return say('図形の中心か端の白い点を押してください。');
            assign(active,best.i,best.key);active=1-active;view.draw();
        };
        pick.onchange=load;edit.onchange=choose;color.oninput=()=>view.draw();load();
        return ()=>view.dispose();
    };
})();
