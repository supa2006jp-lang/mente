(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
    const value=f=>clamp(f.valueAsNumber||0,+f.min,+f.max);
    const deg=a=>((a%360)+360)%360;
    const rad=a=>a*Math.PI/180;
    const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
    const fmt=n=>String(+n.toFixed(2));
    const center=(m,b)=>[
        (P.photoMarkPercent?.(m,'left')??parseFloat(m.style.left))*b.width/100,
        (P.photoMarkPercent?.(m,'top')??parseFloat(m.style.top))*b.height/100
    ];
    const colorOf=app=>app._shiftPhotoCompareMarkColor||'#dc2626';
    const inFrame=(p,r)=>p[0]>=r.x-.01&&p[1]>=r.y-.01&&p[0]<=r.x+r.width+.01&&p[1]<=r.y+r.height+.01;
    const pointPath=d=>['freehand','polyline'].includes(d.mode);
    const stroke=(g,p,c,w)=>{if(p.length>1){g.beginPath();p.forEach(q=>g.lineTo(...q));g.lineWidth=w;g.strokeStyle=c;g.stroke();}};
    const pin=(g,p,u,c='#5eead4')=>{
        g.beginPath();g.arc(...p,5*u,0,2*Math.PI);g.fillStyle=c;g.fill();g.lineWidth=1.5*u;g.strokeStyle='#0f172a';g.stroke();
    };
    function photoField(ui,bar){
        return ui.select(bar,'対象の写真',ui.wraps.map(ui.photoName),Math.max(0,ui.wraps.indexOf(ui.selected[0]&&ui.wrapOf(ui.selected[0]))));
    }
    P.photoEditorColor=function(ui,bar,label,color){
        const el=ui.node(ui.node(bar,'label',label,'pa-field'),'input');
        el.type='color';el.setAttribute('aria-label',label);el.value=color||colorOf(this);return el;
    };
    P.photoCreateMany=function(wrap,data){
        const marks=[];
        try{
            for(const item of data){
                const m=this.newPhotoAnnotation(wrap,item);
                if(!m)throw Error('Unable to add a photo annotation');
                marks.push(m);
                if(pointPath(item))this.updateShiftPhotoCompareFreehandMark(m,item.points);
            }
            return marks.map(mark=>({wrap,mark}));
        }catch(e){marks.forEach(m=>m.remove());console.warn('Photo annotation',e);return [];}
    };
    // Keep references for this open editor only. A deleted or restored object must
    // never turn into the mark now occupying the same array position.
    P.installPhotoReselect=function(overlay,context,signal){
        const tray=document.createElement('div'),restore=document.createElement('button'),close=document.createElement('button');
        tray.className='pa-reselect';tray.hidden=true;
        restore.type=close.type='button';close.textContent='×';close.setAttribute('aria-label','再選択の案内を閉じる');
        restore.title='直前の選択を復元（Alt＋Shift＋R）';tray.append(restore,close);overlay.append(tray);
        let selection=[],busy=false,timer;
        const valid=m=>m?.isConnected&&overlay.contains(m)&&!m.matches('.photo-focus-muted,[data-animation-ghost="1"],[data-drawing-preview]');
        const hide=()=>{tray.hidden=true;clearTimeout(timer);};
        const place=()=>{
            if(tray.hidden)return;
            const host=tray.offsetParent?.getBoundingClientRect(),list=overlay.querySelector('.shift-photo-compare-mark-list')?.getBoundingClientRect();
            const offset=host&&list?.height?host.bottom-list.top+7:0;
            tray.style.bottom=offset>10&&offset<host.height*.45?Math.round(offset)+'px':'';
        };
        window.addEventListener('resize',place,{signal});
        close.onclick=hide;
        context.rememberPhotoSelection=(next,additive)=>{
            if(busy||context._applyingImageSnapshot)return;
            hide();
            if(additive&&next&&!next.classList.contains('selected'))return;
            const active=this.getShiftPhotoCompareSelectedMarks().filter(valid);
            if(!active.length)return;
            if(next&&active.length===1&&next===active[0]&&!additive)return;
            selection=active;
            if((!next||additive&&active.length===1)&&this._shiftPhotoCompareMarkMode==='move'){
                restore.textContent='再選択（'+active.length+'件）';tray.hidden=false;
                place();requestAnimationFrame(place);
                timer=setTimeout(hide,12000);
            }
        };
        context.restorePhotoSelection=restore.onclick=()=>{
            if(busy||context._saving||context._closing||context.cancelDrawing||context._imageComparison||context._applyingImageSnapshot)return;
            hide();
            const items=selection.filter(valid);
            if(!items.length)return this.showShiftPhotoCompareActionMessage('戻せる選択がありません。');
            const previous=this.getShiftPhotoCompareSelectedMarks().filter(valid);
            busy=true;
            try {
                this.setShiftPhotoCompareMarkModeDirect('move');
                this.selectShiftPhotoCompareMark(null);
                for(const m of items.slice(0,-1))m.classList.add('selected');
                this.selectShiftPhotoCompareMark(items.at(-1),true);
                this.updateShiftPhotoCompareSelectionBounds();
                if(previous.length)selection=previous;
                this.showShiftPhotoCompareActionMessage(items.length+'件を再選択しました');
            } finally { busy=false; }
        };
        window.addEventListener('keydown',e=>{
            if(!e.altKey||!e.shiftKey||e.ctrlKey||e.metaKey||e.code!=='KeyR'||e.repeat||e.isComposing||
                e.target.closest?.('input,textarea,select,[contenteditable="true"],dialog')||overlay.querySelector('dialog[open]')||
                this._shiftPhotoCompareContext!==context)return;
            e.preventDefault();e.stopImmediatePropagation();context.restorePhotoSelection();
        },{capture:true,signal});
        signal.addEventListener('abort',()=>{hide();tray.remove();selection=[];delete context.rememberPhotoSelection;delete context.restorePhotoSelection;});
    };

    // A sector is a normal editable polygon. Reverse the inner contour so
    // that holes survive the fill, mask, hit-test, and area calculation.
    P.photoSectorRings=function(start,end,inner){
        if(![start,end,inner].every(Number.isFinite)||inner<0||inner>98)return [];
        const span=deg(end-start)||360,whole=span===360;
        const n=Math.max(3,Math.ceil(span/(inner&&!whole?6.25:3.75)));
        const arc=r=>Array.from({length:n+(whole?0:1)},(_,i)=>{
            const a=rad(start+span*i/n);
            return [Math.cos(a),Math.sin(a)].map(v=>+(v*r/2).toFixed(7));
        });
        const outer=arc(1),hole=inner?arc(inner/100).reverse():[];
        return whole?(inner?[outer,hole]:[outer]):[outer.concat(inner?hole:[[0,0]])];
    };
    P.photoSectorSettings=function(d){
        if(!d?.sector||d.mode!=='rect'||d.polygon!=='1'||d.cornerRound)return null;
        let a=d.sector;
        if(typeof a==='string'&&a.length<=70)try{a=JSON.parse(a);}catch{return null;}
        if(!Array.isArray(a)||a.length!==3||!a.every(Number.isFinite)||Math.abs(a[0])>360||Math.abs(a[1])>360||a[2]<0||a[2]>98)return null;
        const rings=this.photoSectorRings(...a);
        const equal=(v,r)=>typeof v==='string'?v===JSON.stringify(r):JSON.stringify(v)===JSON.stringify(r);
        if(!equal(d.shapeVertices,rings[0])||!equal(d.extraContours||[],rings.slice(1)))return null;
        return a;
    };
    P.photoSectorEditor=function(ui){
        const {app,body,selected,wraps,wrapOf,primary,button,check,hint,commit,row,stateOf,say}=ui;
        if(!wraps.length)return hint(body,'写真を開いてください。');
        const selectedMark=selected.length===1&&selected[0],settings=app.photoSectorSettings(selectedMark?.dataset);
        const edit=settings&&wraps.includes(wrapOf(selectedMark))?selectedMark:null,d=edit?.dataset;
        const a=row(body),pick=photoField(ui,a),color=app.photoEditorColor(ui,a,'輪郭の色',d?.color);
        const fill=check(a,'塗りつぶす',edit?d.fillWithBorder==='1':true);
        const alpha=app.photoNumericField(ui,a,'塗りの濃さ %',d?+(d.fillAlpha??100):55,0,100);
        const b=row(body),radius=app.photoNumericField(ui,b,'外半径 px',edit?+d.size*d.stretch/2:56,6,1750,.5);
        const inner=app.photoNumericField(ui,b,'内径 %',settings?.[2]??0,0,98);
        const start=app.photoNumericField(ui,b,'開始角度',settings?.[0]??270,0,360);
        const end=app.photoNumericField(ui,b,'終了角度',settings?.[1]??45,0,360);
        button(b,'扇形',()=>{inner.value=0;if(!deg(value(end)-value(start)))end.value=deg(value(start)+90);view.draw();},'sector-pie');
        button(b,'ドーナツ',()=>{if(!value(inner))inner.value=55;end.value=start.value;view.draw();},'sector-ring');
        hint(body,'写真を押して中心を決め、外側へドラッグして大きさを調整します。右が0°で時計回りです。同じ角度で一周、内径は外径に対する割合です。');
        let wrap,origin,drag,current;
        const view=app.photoStudioCanvas(ui,'扇形とドーナツの中心・半径を決める',paint);
        pick.disabled=!!edit;
        const apply=primary(edit?'図形を更新':'図形を追加',()=>{
            if(apply.disabled||!view.ready||!current)return;
            commit(()=>{
                if(!edit)return app.photoCreateMany(wrap,[current]);
                if(app.isShiftPhotoCompareMarkLocked(edit))return [];
                // Geometry changes should leave custom outlines and patterns intact.
                app.applyShiftPhotoCompareSettingsToMark(edit,{size:current.size,stretch:current.stretch,
                    stretchY:current.stretchY,color:current.color,fillWithBorder:current.fillWithBorder});
                edit.style.left=current.x+'%';edit.style.top=current.y+'%';
                for(const key of ['sector','shapeVertices','extraContours','fillAlpha']){
                    if(current[key]!=null)d[key]=current[key];else delete d[key];
                }
                d.fillWithBorder=fill.checked?'1':'0';d.color=color.value;d.fitPhoto='1';
                app.renderPhotoAnnotationMarks(view.scene.layer);
                return [stateOf(edit)];
            },edit?'図形を更新しました':'図形を追加しました',true);
        },'sector-apply');
        function paint({ctx:g,scene,unit}){
            alpha.parentElement.hidden=!fill.checked;
            if(!origin)origin=edit?center(edit,scene.bounds):[scene.photo.x+scene.photo.width/2,scene.photo.y+scene.photo.height/2];
            const param=[value(start),value(end),value(inner)],rings=app.photoSectorRings(...param);
            const w=value(radius)*2,h=w*(edit?+d.stretchY/+d.stretch:1);
            const size=clamp(edit?+d.size:w,Math.max(24,w/5,h/5),Math.min(700,2*w,2*h));
            const angle=+(d?.angle||0);
            g.save();g.translate(...origin);g.rotate(rad(angle));g.beginPath();
            for(const ring of rings){for(const [i,[x,y]]of ring.entries())i?g.lineTo(x*w,y*h):g.moveTo(x*w,y*h);g.closePath();}
            if(fill.checked){g.fillStyle=color.value;g.globalAlpha=value(alpha)/100;g.fill('evenodd');g.globalAlpha=1;}
            g.strokeStyle=color.value;g.lineWidth=2*unit;g.stroke();g.restore();pin(g,origin,unit);
            current={mode:'rect',polygon:'1',shapeVertices:JSON.stringify(rings[0]),sector:JSON.stringify(param),
                extraContours:rings[1]?JSON.stringify(rings.slice(1)):undefined,fitPhoto:true,
                color:color.value,fillColor:color.value,fillWithBorder:fill.checked,fillPattern:'solid',fillAlpha:value(alpha),
                outline:false,angle,size,stretch:w/size,stretchY:h/size,stroke:edit?+d.stroke:clamp(32/size,.35,1),
                x:origin[0]*100/scene.bounds.width,y:origin[1]*100/scene.bounds.height};
            const locked=edit&&app.isShiftPhotoCompareMarkLocked(edit);
            const valid=!!app.photoVertices(current)&&Math.min(w,h)>=size*.5&&Math.max(w,h)<=size*5+.001&&size<=700;
            apply.disabled=!!drag||!!locked||!valid;
            say(locked?'ロックを解除してから編集してください。':!valid?'半径または角度を調整してください。':
                '中心角 '+(deg(param[1]-param[0])||360)+'°　外径 '+fmt(w)+' px　内径 '+fmt(w*param[2]/100)+' px');
        }
        const cancel=app.photoStrokeInput(ui,view,{
            start(p){drag={origin,r:radius.value};origin=p;},
            move(pts,p){if(length(origin,p)>4*view.unit)radius.value=clamp(Math.round(length(origin,p)*2)/2,6,1750);},
            end(pts,p){if(length(origin,p)>4*view.unit)radius.value=clamp(Math.round(length(origin,p)*2)/2,6,1750);drag=null;},
            cancel(){origin=drag.origin;radius.value=drag.r;drag=null;}
        });
        function load(){cancel();origin=null;wrap=wraps[+pick.value];apply.disabled=true;view.load(wrap,edit?[edit]:[]);}
        for(const el of [radius,inner,start,end,alpha,fill,color])el.oninput=()=>view.draw();
        pick.onchange=load;load();return ()=>{cancel();view.dispose();};
    };

    // Sample exactly the same quadratic centreline as the main arrow painter.
    P.photoLinePixels=function(mark,b){
        const d=mark.dataset;
        if(pointPath(d))return this.photoPathPixels(d,b);
        if(d.mode!=='arrow')return [];
        const a=rad(+d.angle||0),l=(+d.size||56)*Math.max(.7,.86*(+d.stretch||1)),s=Math.sin(a),c=Math.cos(a);
        const [x,y]=center(mark,b),k=+d.curve||0,n=k?clamp(Math.ceil(Math.sqrt(Math.abs(k)*l*6)),24,150):1;
        return Array.from({length:n+1},(_,i)=>{
            const t=i/n,u=(t-.5)*l,v=4*t*(1-t)*l*k;
            return [x+c*u-s*v,y+s*u+c*v];
        });
    };
    // Offset the incident segments using a capped mitre. Very acute turns use
    // a bevel rather than shooting a spike out of the photo.
    P.photoParallelPath=function(input,offset){
        if(!Array.isArray(input)||!Number.isFinite(offset)||input.length>500||
            !input.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))return [];
        const path=[];
        for(const p of input)if(!path.length||length(p,path.at(-1))>.0001)path.push(p);
        if(path.length<2)return [];
        const closed=path.length>3&&length(path[0],path.at(-1))<.001;
        if(closed)path.pop();
        const n=path.length,normals=path.slice(0,closed?n:n-1).map((p,i)=>{
            const q=path[(i+1)%n],l=length(p,q);
            return [(p[1]-q[1])/l,(q[0]-p[0])/l];
        });
        const out=[];
        const add=(p,n)=>out.push([p[0]+offset*n[0],p[1]+offset*n[1]]);
        path.forEach((p,i)=>{
            const a=normals[i-1]||(closed?normals.at(-1):null),b=normals[i];
            if(!a||!b)return add(p,a||b);
            const dot=1+a[0]*b[0]+a[1]*b[1];
            if(dot<.16){add(p,a);add(p,b);}
            else add(p,[(a[0]+b[0])/dot,(a[1]+b[1])/dot]);
        });
        if(closed)out.push(out[0].slice());
        return out;
    };
    function sourceData(ui,m,record){
        const wrap=ui.wrapOf(m),all=record?[]:Array.from(wrap.querySelectorAll(ui.markSelector));
        const raw=record||ui.app.readShiftPhotoCompareMarksFromWrap(wrap)[all.indexOf(m)];
        const data={...raw,fitPhoto:true,locked:false};
        for(const k of Object.keys(data))if(/^(?:wrap|animation|lens|group|copyGroup|imageX|imageY|imagePoints|imageDisplay|editId|editLink|layerHidden|layerName|shapeId|arrowTarget|leader|wire|penFrame|penParent|autoRoute|routePins|measure|chain|pairId|freehandSource|regionComment|spotlight)/.test(k))delete data[k];
        return data;
    }
    P.photoParallelEditor=function(ui){
        const {body,row,select,app,wraps,photoName,selected,markSelector,wrapOf,hint,button,say,primary,commit}=ui;
        const items=wraps.flatMap(w=>Array.from(w.querySelectorAll(markSelector)).filter(m=>
            (pointPath(m.dataset)||m.dataset.mode==='arrow')&&!m.dataset.highlighter&&!m.dataset.layerHidden));
        if(!items.length)return hint(body,'ペン・直線・折れ線・矢印を描いてから平行コピーを開いてください。');
        const a=row(body),pick=select(a,'元の線',items.map((m,i)=>photoName(wrapOf(m))+' ・ '+(i+1)+' '+ui.names[m.dataset.mode]+' '+m.dataset.color),
            Math.max(0,items.findIndex(m=>selected.includes(m))));
        const side=select(a,'コピーする側',['右側','左側','両側']);
        const gap=app.photoNumericField(ui,a,'間隔 px',14,.5,1500,.5);
        const copies=app.photoNumericField(ui,a,'片側の本数',1,1,16);
        const b=row(body),color=app.photoEditorColor(ui,b,'コピーの色');
        button(b,'元の色',()=>{color.value=source.dataset.color;view.draw();},'parallel-reset');
        const follow=ui.check(b,'元の線に追従',false);
        const units=ui.node(b,'output',null,'pa-measured-length');
        hint(body,'始点から見た左右です。写真を押すと間隔と向きが決まります。追従を選ぶと元の線を動かしたり曲げたりしても間隔を保ちます。');
        let source,wrap,base,pts,plan=[];
        const view=app.photoStudioCanvas(ui,'平行線の位置を指定',paint);
        const apply=primary('平行コピーを追加',()=>{
            if(!view.ready||apply.disabled||!plan.length)return;
            commit(()=>app.photoCreateMany(wrap,plan.map(({p,offset})=>{
                const points=app.photoPathPercent(p,view.scene.bounds),arrow=base.mode==='arrow';
                return {...base,...points[0],mode:arrow?'polyline':base.mode,color:color.value,points,
                    editLink:follow.checked?JSON.stringify({kind:'parallel',from:source.dataset.editId,offset:offset/view.scene.photo.width}):'',
                    polylineEndArrow:arrow?!base.arrowHeadHidden:base.polylineEndArrow,
                    polylineFill:false,polylineRegionFills:[],angle:0,stretch:1,stretchY:1};
            })),plan.length+'本を追加しました',true);
        },'parallel-apply');
        function paint({scene,ctx:g,unit}){
            pts=app.photoLinePixels(source,scene.bounds);
            const scale=app.photoGuideState(wrap)?.scale;
            const real=app.photoEstimateLength(scale,scene.photo.width,scene.photo.height,value(gap));
            units.textContent=real?'間隔の目安 '+fmt(real)+' '+scale.unit:'';
            plan=[];let invalid=false;
            if(pts.length)pin(g,pts[0],unit);
            for(let i=1;i<=Math.floor(value(copies));i++)for(const sign of [[1],[-1],[-1,1]][+side.value]){
                const p=app.photoParallelPath(pts,i*value(gap)*sign);
                if(p.length<2||p.length>500||p.some(q=>!inFrame(q,scene.photo))){invalid=true;continue;}
                plan.push({p,offset:i*value(gap)*sign});
                stroke(g,p,'#0f172a',4*unit);stroke(g,p,color.value,2.5*unit);
            }
            apply.disabled=invalid||!plan.length;
            say(invalid?'写真に収まるように向き・間隔・本数を調整してください。':plan.length+'本を追加　元の線は残ります');
        }
        function load(){
            source=items[+pick.value];wrap=wrapOf(source);base=sourceData(ui,source);
            color.value=source.dataset.color;apply.disabled=true;view.load(wrap);
        }
        view.canvas.onpointerdown=e=>{
            if(e.button||!view.ready)return;
            const p=view.project(e),q=app.photoClosestPoint(pts,p);if(!q)return;
            const i=Math.min(Math.floor(q.at),pts.length-2),a=pts[i],b=pts[i+1];
            if(+side.value!==2)side.value=(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])>0?'0':'1';
            gap.value=clamp(Math.round(q.distance*2)/2,.5,1500);view.draw();
        };
        pick.onchange=load;for(const field of [gap,copies,side,color])field.oninput=()=>view.draw();
        load();return ()=>view.dispose();
    };

    P.photoMirrorMark=function(data,axis,at){
        if(![0,1].includes(axis)||!Number.isFinite(at))return null;
        const reflect=p=>axis?{x:p.x,y:2*at-p.y}:{x:2*at-p.x,y:p.y};
        const d={...data,...reflect(data)},a=+data.angle||0;
        if(pointPath(d)){
            if(!Array.isArray(d.points))return null;
            d.points=data.points.map(reflect);
            if(d.points.some(p=>![p.x,p.y].every(v=>v>=0&&v<=100)))return null;
            Object.assign(d,d.points[0]);
        }else if(d.mode==='arrow'||d.arcSweep){
            d.angle=deg((axis?0:180)-a);
            if(d.curve)d.curve=-d.curve;
            if(d.arcSweep)d.arcSweep=-d.arcSweep;
        }else{
            d.angle=deg((axis?180:0)-a);
            let rings=this.photoOutlineRings(d,true);
            if(d.sector&&this.photoSectorSettings(d)){
                const [start,end,hole]=this.photoSectorSettings(d);
                const params=[deg(180-end),deg(180-start),hole];
                rings=this.photoSectorRings(...params);d.sector=JSON.stringify(params);
            }else if(d.shapeVertices&&rings)rings=rings.map(r=>r.map(([x,y])=>[-x,y]).reverse());
            else rings=null;
            if(rings){
                d.shapeVertices=JSON.stringify(rings[0]);d.extraContours=rings.length>1?JSON.stringify(rings.slice(1)):undefined;
            }
        }
        return [d.x,d.y].every(v=>v>=0&&v<=100)?d:null;
    };
    function preview(app,d,{ctx:g,scene:{bounds:b},unit}){
        const xy=p=>[p.x*b.width/100,p.y*b.height/100];
        g.save();g.fillStyle=g.strokeStyle=d.color;g.lineWidth=Math.max(1.25*unit,d.size*(d.stroke||1)*.08);g.beginPath();
        if(pointPath(d)){
            for(const p of d.points)g.lineTo(...xy(p));
        }else{
            g.translate(...xy(d));g.rotate(rad(+d.angle||0));
            if(d.mode==='arrow'){
                const l=d.size*Math.max(.7,d.stretch*.86),rise=+d.curve*l||0;
                g.moveTo(-l/2,0);g.quadraticCurveTo(0,2*rise,l/2,0);
                if(!d.arrowHeadHidden){
                    g.translate(l/2,0);g.rotate(Math.atan2(-4*rise,l));
                    g.lineTo(-.3*d.size,-.24*d.size);g.moveTo(0,0);g.lineTo(-.3*d.size,.24*d.size);
                }
            }else{
                const w=d.size*d.stretch,h=d.size*d.stretchY;
                if(d.mode==='circle')g.ellipse(0,0,w/2,h/2,0,0,rad(+d.arcSweep||360),+d.arcSweep<0);
                else for(const ring of app.photoOutlineRings(d,true)||[]){
                    ring.forEach(([x,y],i)=>i?g.lineTo(w*x,h*y):g.moveTo(w*x,h*y));g.closePath();
                }
                if(d.fillWithBorder){g.globalAlpha=+(d.fillAlpha??100)/100;g.fill('evenodd');g.globalAlpha=1;}
            }
        }
        g.stroke();g.restore();
    }
    P.photoMirrorEditor=function(ui){
        const {app,wraps,selected,body,row,select,markSelector,button,check,hint,primary,commit,say}=ui;
        if(!wraps.length)return hint(body,'写真を開いてください。');
        const a=row(body),pick=photoField(ui,a),axis=select(a,'対称の向き',['左右対称','上下対称']);
        const pos=app.photoNumericField(ui,a,'基準線 %',50,0,100,.1);
        button(a,'中央',()=>{pos.value=50;view.draw();},'mirror-center');
        const aim=button(a,'基準線を指定',()=>{placing=!placing;view.draw();},'mirror-axis');
        const b=row(body),tool=select(b,'対称描画の操作',['既存の図形を複製','ペン','直線','矢印','丸','四角','三角'],1);
        const item=select(b,'複製する図形',[]);
        const color=app.photoEditorColor(ui,b,'線の色'),width=app.photoNumericField(ui,b,'線幅 px',3,1,12),solid=check(b,'塗りつぶす',false);
        const follow=check(b,'元の図形に追従',false);
        const undo=button(b,'1つ戻す',()=>{strokes.pop();view.draw();},'mirror-undo');
        const tip=hint(body,''),keys=['copy','freehand','polyline','arrow','circle','rect','triangle'];
        let wrap,choices=[],strokes=[],active,placing=false,plan=[];
        const view=app.photoStudioCanvas(ui,'対称描画と基準線を指定',paint);
        const apply=primary('対称に追加',()=>{
            if(!view.ready||apply.disabled||!plan.length)return;
            commit(()=>app.photoCreateMany(wrap,plan),plan.length+'件を追加しました',true);
        },'mirror-apply');
        function create(pts,mode){
            if(pts.length<2||!pts.some(p=>length(p,pts[0])>1))return;
            const {bounds:b,photo:r}=view.scene;
            const coords=pts.map(p=>[(p[0]-r.x)/r.width,(p[1]-r.y)/r.height]);
            const line=mode==='polyline',shape=mode==='triangle';
            const mark=app.photoSyncDraftMark({mode:line?'freehand':shape?'rect':mode,pts:line?[coords[0],coords.at(-1)]:coords,
                width:value(width),color:color.value},b,r);
            if(!mark)return;
            if(line)Object.assign(mark,{mode,polylineStartArrow:false,polylineEndArrow:false});
            if(shape)mark.mode=mode;
            if(['circle','triangle','rect'].includes(mode))mark.fillWithBorder=solid.checked;
            return mark;
        }
        function paint(v){
            const {ctx:g,scene:{photo:r,bounds:b},unit}=v,k=+axis.value,copy=tool.value==='0';
            const at=(k?r.y:r.x)+(k?r.height:r.width)*value(pos)/100;
            const ends=k?[[r.x,at],[r.x+r.width,at]]:[[at,r.y],[at,r.y+r.height]];
            g.save();g.setLineDash([6*unit,5*unit]);stroke(g,ends,'#071426',3*unit);stroke(g,ends,'#fde047',1.6*unit);g.restore();
            const source=copy?(choices[+item.value]?.data||[]):active?.draft?[...strokes,active.draft]:strokes;
            plan=[];let invalid=false;
            for(const [i,data] of source.entries()){
                const from=copy?choices[+item.value].marks[i].dataset.editId:app.newPhotoEditId();
                const flipped=app.photoMirrorMark(data,k,at*100/(k?b.height:b.width));
                if(!copy){preview(app,data,v);plan.push({...data,editId:from});}
                if(!flipped||!(pointPath(flipped)?flipped.points:[flipped]).every(p=>inFrame([p.x*b.width/100,p.y*b.height/100],r))){
                    invalid=true;continue;
                }
                if(follow.checked)flipped.editLink=JSON.stringify({kind:'mirror',from,axis:k,at:value(pos)/100});
                preview(app,flipped,v);plan.push(flipped);
            }
            aim.setAttribute('aria-pressed',String(placing));
            pick.disabled=!!active||!!strokes.length;tool.options[0].disabled=!choices.length||!!strokes.length;
            item.parentElement.hidden=!copy;undo.hidden=copy;undo.disabled=!strokes.length||!!active;
            color.parentElement.hidden=width.parentElement.hidden=copy;solid.parentElement.hidden=+tool.value<4;
            apply.disabled=invalid||!plan.length||!!active;
            tip.textContent=placing?'写真を押すかドラッグして黄色の基準線を移動します。':
                copy?'黄色の線の反対側に複製します。追従を選ぶと元の形・位置・角度に合わせて変わります。':'ドラッグした側が元の図形です。追従を選ぶと反対側も一緒に変わります。';
            say(invalid?'反対側が写真からはみ出します。基準線を調整してください。':plan.length?'追加する図形 '+plan.length+'件':'');
        }
        const cancel=app.photoStrokeInput(ui,view,{
            start(){if(!placing&&(!+tool.value||strokes.length>=60))return false;active={pos:pos.value,axis:placing};},
            move(pts,p){
                if(active.axis){
                    const r=view.scene.photo;pos.value=fmt(100*(+axis.value?(p[1]-r.y)/r.height:(p[0]-r.x)/r.width));return;
                }
                active.draft=create(pts.length>500?pts.filter((_,i)=>i===pts.length-1||i%Math.ceil(pts.length/499)===0):pts,keys[+tool.value]);
            },
            end(pts,p){
                if(active.axis){const r=view.scene.photo;pos.value=fmt(100*(+axis.value?(p[1]-r.y)/r.height:(p[0]-r.x)/r.width));placing=false;}
                else{
                    const data=create(pts.length>500?pts.filter((_,i)=>i===pts.length-1||i%Math.ceil(pts.length/499)===0):pts,keys[+tool.value]);
                    if(data)strokes.push(data);
                }
                active=null;
            },
            cancel(){pos.value=active.pos;active=null;}
        });
        function load(){
            cancel();wrap=wraps[+pick.value];apply.disabled=true;
            const marks=Array.from(wrap.querySelectorAll(markSelector)).filter(m=>['freehand','polyline','circle','rect','triangle','arrow'].includes(m.dataset.mode)&&
                !m.dataset.lensZoom&&!m.dataset.penFrame&&!m.dataset.highlighter&&!m.dataset.layerHidden);
            const data=app.readShiftPhotoCompareMarksFromWrap(wrap),all=Array.from(wrap.querySelectorAll(markSelector));
            const toData=m=>sourceData(ui,m,data[all.indexOf(m)]);
            const chosen=marks.filter(m=>selected.includes(m));
            choices=marks.map((m,i)=>({name:(i+1)+' '+ui.names[m.dataset.mode]+' '+m.dataset.color,data:[toData(m)],marks:[m]}));
            if(chosen.length>1)choices.unshift({name:'選択中の '+chosen.length+' 件',data:chosen.map(toData),marks:chosen});
            item.replaceChildren(...choices.map(({name},i)=>new Option(name,i)));
            item.selectedIndex=chosen.length===1?marks.indexOf(chosen[0]):0;
            tool.value=chosen.length?'0':'1';view.load(wrap);
        }
        for(const field of [axis,pos,item,tool,follow])field.oninput=()=>view.draw();
        pick.onchange=load;load();return ()=>{cancel();view.dispose();};
    };

    P.photoChainValues=function(pts,factor,unit='px'){
        if(!Array.isArray(pts)||pts.length<2||pts.length>100||!(factor>0)||!Number.isFinite(factor)||
            !['mm','cm','m','px'].includes(unit)||!pts.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))return null;
        const pairs=pts.slice(1).map(([x,y],i)=>[Math.abs(x-pts[i][0])*factor,Math.abs(y-pts[i][1])*factor]);
        if(pairs.some(p=>p.some(n=>!Number.isFinite(n)||n>1e15)))return null;
        return {unit,pairs};
    };
    P.photoChainRecord=function(raw){
        if(typeof raw==='string'&&raw.length<7000)try{raw=JSON.parse(raw);}catch{return null;}
        if(!raw||!['mm','cm','m','px'].includes(raw.unit)||!Array.isArray(raw.pairs)||!raw.pairs.length||raw.pairs.length>99||
            !raw.pairs.every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&v>=0&&v<=1e15)))return null;
        return {unit:raw.unit,pairs:raw.pairs};
    };
    const label=n=>String(+n.toFixed(n>=100?1:n>=1?2:4)||(+n.toPrecision(2)));
    P.photoChainTotal=function(record){return record.pairs.reduce((total,[x,y])=>total+Math.hypot(x,y),0);};
    P.photoChainText=function(record){return '合計 約 '+label(this.photoChainTotal(record))+' '+record.unit;};
    P.photoChainAtScale=function(wrap,pts,scale,photo){
        const img=wrap.querySelector(':scope > img');
        const factor=scale?this.photoEstimateLength(scale,photo.width,photo.height,1):img?.naturalWidth/photo.width;
        return this.photoChainValues(pts,factor,scale?.unit||'px');
    };
    P.paintPhotoChain=function(ctx,pts,b,record,axes,u){
        if(!record||record.pairs.length!==pts.length-1)return;
        const f=Math.min(12*u,b.width/12,b.height/5);
        ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold '+f+'px sans-serif';
        const occupied=[];
        const tag=(p,t,extra,highlight)=>{
            const w=Math.min(b.width,Math.max(ctx.measureText(t).width,extra?ctx.measureText(extra).width:0)+f);
            const h=f*(extra?2.85:1.72);
            const x=clamp(p[0],b.x+w/2,b.x+b.width-w/2);
            let y;
            for(const shift of [-1,1,-3,3,-5,5,0]){
                y=clamp(p[1]+shift*(h/2+f*.34),b.y+h/2,b.y+b.height-h/2);
                if(!occupied.some(r=>Math.abs(r.x-x)<(r.w+w)/2&&Math.abs(r.y-y)<(r.h+h)/2))break;
            }
            occupied.push({x,y,w,h});
            ctx.fillStyle=highlight?'#115e59':'#0f172aed';ctx.beginPath();ctx.roundRect(x-w/2,y-h/2,w,h,.33*f);ctx.fill();
            ctx.fillStyle=highlight?'#fff':'#fde68a';ctx.fillText(t,x,y-(extra ? .56*f : 0),Math.max(1,w-.6*f));
            if(extra){ctx.fillStyle='#f8fafc';ctx.fillText(extra,x,y+.58*f,Math.max(1,w-.6*f));}
        };
        pts.forEach(p=>pin(ctx,p,f/17));
        tag(pts.at(-1),this.photoChainText(record),'',true);
        record.pairs.forEach(([x,y],i)=>{
            const a=pts[i],z=pts[i+1];
            tag([(a[0]+z[0])/2,(a[1]+z[1])/2],(i+1)+'　'+label(Math.hypot(x,y))+' '+record.unit,
                axes?'横 '+label(x)+'　縦 '+label(y):'');
        });
        ctx.restore();
    };
    P.photoChainEditor=function(ui){
        const {app,wraps,selected,wrapOf,row,body,button,check,hint,say,commit,node,primary,stateOf}=ui;
        if(!wraps.length)return hint(body,'写真を開いてください。');
        const a=row(body),pick=photoField(ui,a),m=selected.length===1&&selected[0];
        const edit=m&&m.dataset.measureKind==='chain'&&wraps.includes(wrapOf(m))?m:null;
        const axes=check(a,'横・縦も表示',edit?edit.dataset.chainAxes==='1':true);
        const color=app.photoEditorColor(ui,a,'寸法線の色',edit?.dataset.color);
        const scaleBtn=button(a,'基準を設定',()=>{
            if(!pts.length){
                ui.context._measureTarget=wrap;
                try{ui.render('measure');}finally{delete ui.context._measureTarget;}
                return;
            }
            calibration.hidden=!calibration.hidden;
            view.draw();
        },'chain-scale');
        const undo=button(a,'1点戻す',()=>{if(!drag){pts.pop();view.draw();}},'chain-undo');
        const clear=button(a,'最初から',()=>{if(!drag){pts=[];view.draw();}},'chain-clear');
        const desc=hint(body,'');
        const calibration=row(body),units=['mm','cm','m'];
        const segment=ui.select(calibration,'基準の区間',[]),known=app.photoNumericField(ui,calibration,'区間の実寸',100,.0001,1e7,.01);
        const sizeUnit=ui.select(calibration,'実寸の単位',units);
        calibration.hidden=true;
        const list=node(body,'div',null,'pa-chain-list');
        let pts=[],wrap,scale,drag,record,reference;
        const view=app.photoStudioCanvas(ui,'測る地点を順に押す・点をドラッグして調整',paint);
        const apply=primary(edit?'測定を更新':'測定を追加',()=>{
            if(apply.disabled||!view.ready||!record)return;
            const points=app.photoPathPercent(pts,view.scene.bounds);
            const finish=states=>{
                if(states.length&&reference){
                    app.savePhotoGuide(wrap,{scale:reference});
                    app.updatePhotoMeasurements(wrap);
                }
                return states;
            };
            const fields={measureKind:'chain',measureText:app.photoChainText(record),chainDims:JSON.stringify(record),chainAxes:axes.checked?'1':'0'};
            commit(()=>{
                if(edit){
                    if(app.isShiftPhotoCompareMarkLocked(edit))return [];
                    app.updateShiftPhotoCompareFreehandMark(edit,points);
                    app.applyShiftPhotoCompareSettingsToMark(edit,{color:color.value});
                    Object.assign(edit.dataset,fields);
                    return finish([stateOf(edit)]);
                }
                return finish(app.photoCreateMany(wrap,[{...points[0],...fields,points,mode:'polyline',fitPhoto:true,
                    size:32,stroke:1,color:color.value,outline:true,outerOutlineWidth:2,polylineStartArrow:false,polylineEndArrow:false}]));
            },fields.measureText,true);
        },'chain-apply');
        function paint({scene,ctx:g,unit}){
            const r=scene.photo;
            if(!pts.length)calibration.hidden=true;
            const setting=!calibration.hidden;
            scaleBtn.setAttribute('aria-pressed',String(setting));
            scaleBtn.textContent=setting?'基準の変更をやめる':'基準を設定';
            if(segment.options.length!==Math.max(0,pts.length-1)){
                const prev=+segment.value;
                segment.replaceChildren(...pts.slice(1).map((p,i)=>new Option('区間 '+(i+1),String(i))));
                segment.selectedIndex=Math.min(prev,segment.options.length-1);
            }
            const relative=([x,y])=>[clamp((x-r.x)/r.width,0,1),clamp((y-r.y)/r.height,0,1)];
            const i=segment.selectedIndex,knownLength=known.valueAsNumber;
            reference=setting&&i>=0&&length(pts[i],pts[i+1])>=5?app.normalizePhotoGuide({scale:{
                a:relative(pts[i]),b:relative(pts[i+1]),length:knownLength,unit:units[+sizeUnit.value]
            }})?.scale:null;
            record=app.photoChainAtScale(wrap,pts,reference||scale,r);
            pick.disabled=!!edit||!!drag;undo.disabled=clear.disabled=!pts.length||!!drag;
            desc.textContent=setting?'長さが分かる区間を選んで実寸を入力します。測定の反映時に、この写真の基準と自動計算の寸法も更新します。':
                '測る地点を順に押します。点はドラッグで調整できます。'+
                (scale?'寸法は基準と同じ平面での目安です。':'基準がないため写真の px で表示します。実寸にするには「基準を設定」を使います。');
            const locked=edit&&app.isShiftPhotoCompareMarkLocked(edit);
            const zero=record?.pairs.some(p=>!Math.hypot(...p));
            apply.disabled=!!locked||!!drag||!record||!!zero||setting&&!reference;
            stroke(g,pts,'#fff',4.6*unit);stroke(g,pts,color.value,2.5*unit);
            if(pts.length===1)pin(g,pts[0],unit);
            if(setting&&i>=0)stroke(g,[pts[i],pts[i+1]],'#e87909',3*unit);
            list.replaceChildren();
            if(!record)node(list,'span',pts.length?'次の地点を押してください。':'区間ごとの寸法');
            if(record){
                app.paintPhotoChain(g,pts,scene.photo,record,axes.checked,unit);
                record.pairs.forEach(([x,y],i)=>node(list,'span',(i+1)+'　'+label(Math.hypot(x,y))+' '+record.unit+
                    (axes.checked?' （横 '+label(x)+'・縦 '+label(y)+'）':'')));
                list.scrollLeft=list.scrollWidth;
            }
            say(locked?'ロックを解除してから編集してください。':zero?'重なっている点を移動してください。':
                setting&&!reference?'少し離れた2点を選び、正しい実寸を入力してください。':
                record?record.pairs.length+'区間　'+app.photoChainText(record):'2点以上を指定してください。');
        }
        const cancel=app.photoStrokeInput(ui,view,{
            start(p,e){
                const hit=pts.map((q,i)=>({i,d:length(p,q)/view.unit})).sort((a,b)=>a.d-b.d)[0];
                const index=hit?.d<(e.pointerType==='touch'?13:8)?hit.i:pts.length;
                if(index===100){say('100点まで測れます。');return false;}
                drag={index,original:pts.slice(),start:p};
            },
            move(used,p){if(drag.index===drag.original.length||length(p,drag.start)>view.unit)pts[drag.index]=p;},
            end(used,p){if(drag.index===drag.original.length||length(p,drag.start)>view.unit)pts[drag.index]=p;drag=null;},
            cancel(){pts=drag.original;drag=null;}
        });
        function load(){
            cancel();wrap=wraps[+pick.value];scale=app.photoGuideState(wrap)?.scale;
            calibration.hidden=true;segment.replaceChildren();known.value=scale?.length||100;sizeUnit.value=Math.max(0,units.indexOf(scale?.unit));
            pts=edit?app.photoPathPixels(edit.dataset,app.getShiftPhotoCompareMarkLayerRect(wrap)):[];
            apply.disabled=true;view.load(wrap,edit?[edit]:[]);
        }
        segment.onchange=sizeUnit.onchange=known.oninput=axes.oninput=color.oninput=()=>view.draw();pick.onchange=load;load();return ()=>{cancel();view.dispose();};
    };
})();
