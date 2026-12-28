// Pointer-based navigation and directional window selection.
(function(){
    'use strict';
    const P=MaintenanceApp.prototype;
    const src='photo-selection-motion-v1',modes=['direction','inside','cross','center'];
    const options=c=>{
        if(!c.motionOptions){
            let d;
            try{d=JSON.parse(localStorage.getItem(src));}catch{}
            c.motionOptions={
                range:modes.includes(d?.range)?d.range:'direction',
                fine:d?.fine!==false,preview:d?.preview===true,edge:d?.edge!==false,speed:[0,1,2].includes(d?.speed)?d.speed:1
            };
        }
        return c.motionOptions;
    };
    P.photoMoveSettings=function(){return options(this._shiftPhotoCompareContext||{});};
    P.photoRangeHint=function(){
        const choice=options(this._shiftPhotoCompareContext||{}).range;
        return ({direction:'左からは完全に囲み、右からは触れて選択',inside:'完全に囲んだ印を選択',cross:'触れた印も選択',center:'中心・線の頂点で選択'})[choice]+'　・　Shiftで追加、Ctrlで除外　・　「選択・スクロール」で変更';
    };
    P.photoMoveOptionsEditor=function(ui){
        const {context,body,row,hint,select,check,say,button,close,app}=ui;
        const d=options(context),bar=row(body);
        const mode=select(bar,'範囲選択の判定',['囲む方向で切り替え','完全に囲んだもの','触れたものも含める','中心・線の頂点（従来）'],modes.indexOf(d.range));
        button(bar,'範囲選択を始める',()=>{close();app.setShiftPhotoCompareMarkModeDirect('selectRange');},'start-range');
        const sample=ui.node(body,'div',null,'pp-range-example');
        sample.innerHTML='<div>左 → 右　<b>完全に入る</b></div><div>右 → 左　<b>少し触れる</b></div>';
        hint(body,'「移動」で何もない所から囲むときにも使えます。Shift で追加、Ctrl で選択から除外します。範囲消去と投げ縄の判定は共通設定の対象外です。');
        const controls=row(body),on=check(controls,'ドラッグ中に画面端で自動スクロール',d.edge);
        const speed=select(controls,'端のスクロール速度',['ゆっくり','標準','速い'],d.speed);
        hint(body,'写真が画面に収まらないときは、移動・作図中に表示範囲の端で少し待ちます。端に近いほど速くなり、指やマウスを戻すと止まります。');
        const special=row(body);
        const fine=check(special,'小さい図形を自動で拡大編集',d.fine);
        const preview=check(special,'移動後に連動先を確認',d.preview);
        hint(body,'小さい印を選ぶと、一時的に拡大して操作できます。連動先の確認をオンにすると、ドラッグを終えたところで今回の移動を反映する範囲を選べます。');
        const sync=()=>{speed.disabled=!on.checked;sample.hidden=mode.value!=='0';};
        const save=()=>{
            d.fine=fine.checked;d.preview=preview.checked;context.fineSelection?.(app.getShiftPhotoCompareSelectedMarks());
            d.range=modes[mode.selectedIndex];d.edge=on.checked;d.speed=speed.selectedIndex;sync();app.updateShiftPhotoCompareModeHint();
            try{localStorage.setItem(src,JSON.stringify(d));say('この端末に設定を保存しました。');}
            catch{say('今回の編集に適用しました。');}
        };
        fine.onchange=preview.onchange=mode.onchange=on.onchange=speed.onchange=save;sync();
    };

    // New samples are passed in the original coordinate space only for
    // consumers that cache their bounds at pointerdown. Live tools remeasure.
    P.photoEdgeTracker=function(origin,wrap,move,signal,mode){
        const context=this._shiftPhotoCompareContext;
        if(!context||!mode||!options(context).edge)return;
        const overlay=wrap.closest('.shift-photo-compare-overlay');
        if(!overlay)return;
        const regions=['.shift-photo-compare-grid','.shift-photo-compare-viewport'].map(s=>overlay.querySelector(s))
            .filter(el=>el&&el.clientWidth>0&&el.clientHeight>0&&(el.scrollHeight>el.clientHeight+1||el.scrollWidth>el.clientWidth+1))
            .map(el=>{
                const style=getComputedStyle(el),allow=v=>/scroll|auto/.test(v);
                return {el,x:allow(style.overflowX),y:allow(style.overflowY),left:el.scrollLeft,top:el.scrollTop};
            }).filter(item=>item.x||item.y);
        if(!regions.length)return;
        const target=wrap.matches('.shift-photo-compare-panel')?
            overlay.querySelector('.shift-photo-compare-mark.selected')?.closest('.shift-photo-compare-image-wrap,.shift-photo-compare-global-layer'):wrap;
        let last=null,frame=0,since=0,time=0;
        const adjust=(p,replay=false)=>{
            let x=0,y=0;
            if(mode==='fixed')for(const r of regions){x+=r.el.scrollLeft-r.left;y+=r.el.scrollTop-r.top;}
            if(!replay&&!x&&!y)return p;
            return new Proxy(p,{get(t,key){
                if(key==='clientX'||key==='x')return t.clientX+x;
                if(key==='clientY'||key==='y')return t.clientY+y;
                if(key==='getCoalescedEvents')return ()=>replay?[]:Array.from(t.getCoalescedEvents?.()||[],pt=>adjust(pt));
                const v=Reflect.get(t,key,t);return typeof v==='function'?v.bind(t):v;
            }});
        };
        const distance=(value,lo,hi)=>{
            const span=Math.min(last.pointerType==='touch'?44:32,(hi-lo)/5);
            if(span<=0||value<lo-56||value>hi+56)return 0;
            if(value<lo+span)return -Math.min(1,1-(value-lo)/span);
            if(value>hi-span)return Math.min(1,1-(hi-value)/span);
            return 0;
        };
        const tick=now=>{
            frame=0;
            if(signal.aborted||!wrap.isConnected||context!==this._shiftPhotoCompareContext||context._saving||context._closing||context._imageComparison)return;
            const dt=Math.max(6,Math.min(35,now-time));time=now;
            const k=dt*[.22,.46,.86][options(context).speed];
            const area=target?.getBoundingClientRect();
            let changed=false,pending=false;
            for(const r of regions){
                const el=r.el,b=el.getBoundingClientRect();
                const parent=el.parentElement.getBoundingClientRect();
                const p=parent.width&&parent.height?parent:overlay.getBoundingClientRect();
                const l=Math.max(b.left,p.left,0),t=Math.max(b.top,p.top,0);
                const right=Math.min(b.left+el.clientWidth,p.right,innerWidth),bottom=Math.min(b.top+el.clientHeight,p.bottom,innerHeight);
                if(last.clientX<l-56||last.clientX>right+56||last.clientY<t-56||last.clientY>bottom+56)continue;
                let dx=r.x?distance(last.clientX,l,right)*k:0,dy=r.y?distance(last.clientY,t,bottom)*k:0;
                // Stop at the photo edge even if there are other photos or notes below it.
                if(area){
                    dx=dx<0?Math.max(dx,Math.min(0,area.left-l)):Math.min(dx,Math.max(0,area.right-right));
                    dy=dy<0?Math.max(dy,Math.min(0,area.top-t)):Math.min(dy,Math.max(0,area.bottom-bottom));
                }
                if(Math.abs(dx)<.5&&Math.abs(dy)<.5)continue;
                if(!since)since=now;
                if(now-since<155){pending=true;break;}
                const x=el.scrollLeft,y=el.scrollTop;
                if(dx)el.scrollLeft=x+dx;
                if(dy)el.scrollTop=y+dy;
                if(el.scrollLeft!==x||el.scrollTop!==y){changed=true;break;}
            }
            if(changed)move(adjust(last,true));
            if((changed||pending)&&!signal.aborted)frame=requestAnimationFrame(tick);
            else since=0;
        };
        signal.addEventListener('abort',()=>{cancelAnimationFrame(frame);last=null;},{once:true});
        return {
            sample:p=>{
                last=p;
                if(!frame&&Math.hypot(p.clientX-origin.clientX,p.clientY-origin.clientY)>5)frame=requestAnimationFrame(tick);
                move(adjust(p));
            },
            up:adjust
        };
    };

    // Clip a whole segment, including a crossing with neither endpoint in the box.
    const crosses=([x,y],[u,v],b,pad)=>{
        let lo=0,hi=1;
        for(const [a,delta,min,max] of [[x,u-x,b.left-pad,b.right+pad],[y,v-y,b.top-pad,b.bottom+pad]]){
            if(!delta){if(a<min||a>max)return false;continue;}
            const l=(min-a)/delta,h=(max-a)/delta;
            lo=Math.max(lo,Math.min(l,h));hi=Math.min(hi,Math.max(l,h));
            if(lo>hi)return false;
        }
        return true;
    };
    P.photoRangeHit=function(g,b,inside){
        const {paths,closed,solid,pad}=g;
        if(!paths?.[0]?.length)return false;
        if(inside)return paths.every(r=>r.every(([x,y])=>x-pad>=b.left&&x+pad<=b.right&&y-pad>=b.top&&y+pad<=b.bottom));
        let filled=false;
        for(const path of paths){
            for(let i=closed?0:1,j=closed?path.length-1:0;i<path.length;j=i++){
                const a=path[j],p=path[i];
                if(crosses(a,p,b,pad))return true;
                if(solid&&closed&&(p[1]>b.top)!==(a[1]>b.top)&&b.left<p[0]+(b.top-p[1])*(a[0]-p[0])/(a[1]-p[1]))filled=!filled;
            }
        }
        return filled;
    };
    P.photoRangeShape=function(m,b){
        const d=m.dataset,size=+d.size||56,x=parseFloat(m.style.left)*b.width/100,y=parseFloat(m.style.top)*b.height/100;
        const theta=(+d.angle||0)*Math.PI/180,s=Math.sin(theta),c=Math.cos(theta);
        const project=([u,v])=>[x+c*u-s*v,y+s*u+c*v];
        const pad=size*.04*(+d.stroke||1),w=size*(+d.stretch||1),h=size*(+d.stretchY||1);
        if(['polyline','freehand','arrow','dimension'].includes(d.mode)){
            const line=d.mode==='dimension'?[-1,1].map(dir=>project([dir*Math.max(.7*size,.86*w)/2,0])):this.photoLinePixels(m,b);
            const path=this.isShiftPhotoComparePointPathMode(d.mode);
            return {paths:[line],closed:false,pad:path?this.getShiftPhotoCompareMarkVisualRect(m).padding||pad:pad};
        }
        if(['circle','rect','triangle'].includes(d.mode)){
            const ellipse=()=>Array.from({length:96},(_,i)=>[.5*Math.cos(i*Math.PI/48),.5*Math.sin(i*Math.PI/48)]);
            const rings=d.mode==='circle'?[ellipse()]:this.photoOutlineRings(d)||this.photoOutlineRings(d,true);
            if(rings?.length)return {paths:rings.map(r=>r.map(([u,v])=>project([u*w,v*h]))),closed:true,pad:0,solid:+d.fillWithBorder>0||!!d.fillImage||!!d.lensZoom};
        }
        const r=this.getShiftPhotoCompareMarkVisualRect(m);
        const l=r.left-b.left,t=r.top-b.top,u=l+r.width,v=t+r.height;
        return {paths:[[[l,t],[u,t],[u,v],[l,v]]],closed:true,pad:0,solid:true};
    };
    P.photoSelectWindow=function(wrap,range,marks,cache,box){
        const c=this._shiftPhotoCompareContext||{},d=options(c);
        const kind=d.range==='direction'?(range.reverse?'cross':'inside'):d.range;
        const rect=wrap.getBoundingClientRect(),layer=this.getShiftPhotoCompareMarkLayerRect(wrap);
        const x=rect.left-layer.left,y=rect.top-layer.top;
        const b={left:x+range.left*rect.width/100,top:y+range.top*rect.height/100,
            right:x+range.right*rect.width/100,bottom:y+range.bottom*rect.height/100};
        const result=marks.filter(m=>{
            if(m.dataset.layerHidden||m.dataset.animationGhost||m.dataset.drawingPreview)return false;
            if(kind==='center')return this.isShiftPhotoCompareMarkInRange(m,range);
            const g=cache?.get(m)||this.photoRangeShape(m,layer);
            cache?.set(m,g);
            return this.photoRangeHit(g,b,kind==='inside');
        });
        if(box){
            box.dataset.kind=kind;
            box.dataset.legend=(d.range==='direction'?(range.reverse?'← ':'→ '):'')+({inside:'完全に入る',cross:'触れたもの',center:'中心・頂点'})[kind]+'　'+result.length+'件';
            box.classList.toggle('pp-range-right',range.left>55);
        }
        return result;
    };
})();
