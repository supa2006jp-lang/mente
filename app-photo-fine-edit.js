// A short-lived, masked view of a small selection. Coordinates remain
// in CSS pixels in the photograph, never in the preview canvas.
(function(){
  'use strict';
  const P=MaintenanceApp.prototype;
  const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
  const middle=r=>[r.left+r.width/2,r.top+r.height/2];
  const bounds=(el)=>el.getBoundingClientRect();
  P.photoFineEditZoom=function(width,height,side){
    const size=Math.max(width,height);
    if(!(size>0&&Number.isFinite(side)&&side>0))return 1;
    return clamp(side*.52/size,1.15,12);
  };
  P.installPhotoFineEdit=function(overlay,context,signal){
    const app=this,grid=overlay.querySelector('.shift-photo-compare-grid');
    const box=document.createElement('aside');
    box.className='ps-fine';box.hidden=true;box.setAttribute('aria-label','小さい図形の拡大編集');
    box.innerHTML='<header><strong>拡大編集</strong><span></span><button type="button" aria-label="拡大編集を閉じる">×</button></header>'+
      '<div><canvas tabindex="0" aria-label="拡大した図形をドラッグして移動" width="400" height="400"></canvas><i aria-hidden="true"></i>'+
      '<button type="button" data-fine="rotate" aria-label="拡大画面で回転" title="ドラッグで回転。クリックで15度回転">↻</button>'+
      '<button type="button" data-fine="size" aria-label="拡大画面でサイズ変更" title="ドラッグで拡大縮小。クリックで10%拡大">↘</button></div>'+
      '<footer><button type="button" data-fine="less" aria-label="拡大画面で縮小">−</button><output></output><button type="button" data-fine="more" aria-label="拡大画面で拡大">＋</button></footer>';
    overlay.append(box);
    const canvas=box.querySelector('canvas'),g=canvas.getContext('2d'),border=box.querySelector('i');
    const grip=box.querySelector('header'),zoomLabel=grip.querySelector('span'),note=box.querySelector('output');
    const buttons=Object.fromEntries(Array.from(box.querySelectorAll('[data-fine]'),el=>[el.dataset.fine,el]));
    const observer=new MutationObserver(()=>schedule());
    const close=grip.querySelector('button');
    let mark,dismissed,drag,scheduled,center,zoom,ticket=0,fixed,watched,rendered='';
    const can=()=>!signal.aborted&&mark?.isConnected&&!context.directColor&&!context._imageComparison&&!context._saving&&
      !context._closing&&app._shiftPhotoCompareMarkMode==='move'&&!app.isShiftPhotoCompareMarkLocked(mark);
    const stop=()=>{
      ticket++;box.hidden=true;rendered='';
      cancelAnimationFrame(scheduled);scheduled=0;
      delete box.dataset.ready;
      if(watched){observer.disconnect();watched=null;}
    };
    close.onclick=()=>{dismissed=mark;stop();overlay.focus({preventScroll:true});};
    const position=(x,y)=>{
      const b=bounds(box);
      box.style.left=clamp(x,6,innerWidth-b.width-6)+'px';
      box.style.top=clamp(y,6,innerHeight-b.height-6)+'px';
    };
    function place(r){
      if(fixed)return position(...fixed);
      const b=bounds(box),frame=bounds(grid),[cx,cy]=middle(r);
      // The photo can be shorter than the inset. Keep the annotation, undo
      // and save controls reachable even when using space outside the grid.
      const lastY=Math.max(6,innerHeight-b.height-8);
      const rowBottom=selector=>overlay.querySelector(selector)?.getBoundingClientRect().bottom||0;
      const firstY=clamp(Math.max(rowBottom('.image-edit-common-tools'),rowBottom('.image-edit-toolbar-tabs'))+5,6,lastY);
      const palette=overlay.querySelector('#shift-photo-compare-palette-toggle')?.getBoundingClientRect();
      const left=Math.max(frame.left+5,8),right=Math.min(innerWidth-8,frame.right-5)-b.width;
      const top=clamp(frame.top+6,firstY,lastY),bottom=clamp(frame.bottom-b.height-5,top,lastY);
      const available=[[left,top],[right,top],[left,bottom],[right,bottom]];
      if(innerWidth<650||frame.height<b.height+60){
        for(const x of [8,innerWidth-b.width-8])available.push([x,lastY],[x,firstY]);
      }
      const score=([x,y])=>{
        const overlaps=p=>p?.width&&x<p.right+4&&x+b.width>p.left-4&&y<p.bottom+4&&y+b.height>p.top-4;
        const dx=Math.max(0,x-cx,cx-x-b.width),dy=Math.max(0,y-cy,cy-y-b.height);
        const dist=Math.hypot(dx,dy);
        return dist+(dist>Math.max(r.width,r.height)/2+48?1000:0)
          -(overlaps(r)?4000:0)-(overlaps(palette)?540:0)-(y<frame.top-8?290:0);
      };
      position(...available.sort((a,b)=>score(b)-score(a))[0]);
    }
    function schedule(){
      if(!scheduled&&!signal.aborted)scheduled=requestAnimationFrame(redraw);
    }
    function update(selected){
      const next=selected.length===1&&app.isPhotoDrawingSelection(selected)?selected[0]:null;
      if(next!==mark&&!drag){stop();dismissed=null;mark=next;}
      if(!mark||dismissed===mark||!app.photoMoveSettings().fine||context.photoMultiSelect||
        mark.dataset.editLink||mark.dataset.connector||mark.dataset.lensZoom||mark.dataset.penParent||
        mark.dataset.leaderFor||mark.dataset.arrowTarget||mark.dataset.layerHidden||mark.dataset.patternItem||
        !can()||!drag&&overlay.dataset.manipulating)return stop();
      schedule();
    }
    async function redraw(){
      scheduled=0;
      if(!can()||dismissed===mark)return stop();
      const r=app.getShiftPhotoCompareMarkVisualRect(mark);
      if(!drag&&(Math.max(r.width,r.height)>52||Math.min(r.width,r.height)<=0))return stop();
      const wrap=mark.closest('.shift-photo-compare-image-wrap,.shift-photo-compare-global-layer');
      const scene=app.photoReviewScene(wrap);
      if(!scene?.photo?.width)return stop();
      if(watched!==mark){
        observer.disconnect();watched=mark;
        observer.observe(mark,{attributes:true,attributeFilter:['style','data-points','data-stroke','data-color','data-size','data-angle','data-fixed-parts']});
      }
      const [cx,cy]=middle(r),b=scene.bounds;
      if(!drag){
        box.hidden=false;place(r);
        const side=canvas.clientWidth;
        zoom=app.photoFineEditZoom(r.width,r.height,side);
        center=[cx-b.left,cy-b.top];
        for(const key of ['size','less','more'])buttons[key].disabled=app.photoPartFixed(mark,'s');
        buttons.rotate.disabled=app.photoPartFixed(mark,'a');
        canvas.style.cursor=app.photoPartFixed(mark,'p')?'default':'move';
      }
      const n=canvas.clientWidth;
      if(!n||!center)return;
      const len=n/zoom,x=center[0]-len/2,y=center[1]-len/2;
      const x0=(r.left-b.left-x)*zoom,y0=(r.top-b.top-y)*zoom,w=r.width*zoom,h=r.height*zoom;
      Object.assign(border.style,{left:x0-2+'px',top:y0-2+'px',width:w+4+'px',height:h+4+'px'});
      const handle=(el,x,y)=>{el.style.left=clamp(x,15,n-15)+'px';el.style.top=clamp(y,15,n-15)+'px';};
      handle(buttons.rotate,x0+w/2,y0-17);
      handle(buttons.size,x0+w+4,y0+h+4);
      zoomLabel.textContent=Number(zoom.toFixed(1))+'倍';
      note.textContent=Number(r.width.toFixed(1))+' × '+Number(r.height.toFixed(1))+' px';
      if(drag?.op==='rotate')note.textContent=Math.round(+mark.dataset.angle)+'°';
      const signature=JSON.stringify([x,y,len,r.left,r.top,r.width,r.height,mark.dataset,scene.masks]);
      if(signature===rendered)return;
      const stamp=++ticket;
      try{
        const pad=await scene.render({x,y,width:len,height:len},new Map(),true,{maxSide:480,paper:app.photoGuideState(wrap)?.margin?.color});
        if(stamp!==ticket||!can()||box.hidden)return;
        g.clearRect(0,0,canvas.width,canvas.height);
        g.drawImage(pad,0,0,canvas.width,canvas.height);pad.width=pad.height=1;rendered=signature;
        box.dataset.ready='1';
      }catch{if(stamp===ticket)stop();}
    }
    function resize(model,factor){
      const item=model.states[0],{cx,cy}=model.bounds;
      if(!drag?.fit||item.points.length)return app.applyPhotoResize(model,{ox:cx,oy:cy,sx:factor,sy:factor});
      const arrow=['arrow','dimension'].includes(item.mode);
      const min=arrow?1.2:1.2/Math.min(item.stretch,item.stretchY);
      const size=clamp(item.size*factor,min,700);
      const data=mark.dataset;
      if(size<24)data.measureFit=String(Math.max(.05,size/24));else delete data.measureFit;
      const basis=arrow?size:Math.max(24,size);
      app.applyShiftPhotoCompareSettingsToMark(mark,{size:basis,stretch:item.stretch*size/basis,stretchY:item.stretchY*size/basis});
      model.workshop={kind:'resize',sx:size/item.size,sy:size/item.size};
      return Math.abs(size-item.size)>.001;
    }
    const begin=(event,op)=>{
      if(event.button||drag||!can()||context.cancelDrawing||app.photoPartFixed(mark,op==='rotate'?'a':op==='move'?'p':'s'))return;
      event.preventDefault();event.stopPropagation();
      const model=app.getPhotoSelectionModel([mark]);
      if(!model)return;
      const before=app.getShiftPhotoCompareSnapshot(),b=bounds(canvas),[a,z]=middle(b);
      const dir=e=>Math.atan2(e.clientY-z,e.clientX-a)*180/Math.PI;
      const radius=e=>Math.max(1,Math.hypot(e.clientX-a,e.clientY-z));
      const start=dir(event),distance=radius(event);
      if(op==='move')model.linkReview=app.photoBeginLinkedMove?.(model);
      drag={op,fit:mark.dataset.measureFit};let changed=false;
      const move=(e,final=false)=>{
        const dx=e.clientX-event.clientX,dy=e.clientY-event.clientY;
        const tap=Math.hypot(dx,dy)<2;
        if(op==='move'){
          const delta=app.translatePhotoSelection(model,dx/zoom,dy/zoom);
          changed=Math.hypot(delta.dx,delta.dy)>.005;
          model.linkReview?.show();
        }else if(op==='rotate'){
          const step=e.shiftKey?15:1;
          const degrees=tap&&final?15:Math.round((dir(e)-start)/step)*step;
          app.rotatePhotoSelection(model,degrees);changed=degrees%360!==0;
        }else{
          const factor=op==='less'?1/1.1:op==='more'||tap&&final?1.1:clamp(radius(e)/distance,.1,6);
          changed=resize(model,factor);
        }
        schedule();
      };
      const end=success=>{
        const d=drag;drag=null;model.linkReview?.hide();
        if(success&&changed){
          if(op==='rotate')app.syncPhotoSelectionSizes(mark);
          const isSize=!['move','rotate'].includes(op);
          if(!app.reviewPhotoMove?.(model,before,op))app.commitPhotoSelectionEdit(model,before,isSize);
        }else{
          if(d.fit)mark.dataset.measureFit=d.fit;
          app.restorePhotoSelectionModel(model);model.linkReview?.restore();
        }
        app.updateShiftPhotoCompareSelectionBounds();schedule();
      };
      app.trackShiftPhotoCompareDrawing(event,box,{move,finish:e=>{move(e,true);end(true);},cancel:()=>end(false)});
    };
    canvas.onpointerdown=e=>begin(e,'move');
    for(const [op,el]of Object.entries(buttons)){
      el.onpointerdown=e=>begin(e,op);
      el.onclick=e=>{
        if(e.detail||!can())return;
        if(op==='rotate')app.editPhotoAppearance({rotation:15});
        else{const k=op==='less'?1/1.1:1.1;app.editPhotoSelectionByStep('size',k,k);}
      };
    }
    grip.onpointerdown=e=>{
      if(e.button||e.target===close)return;
      e.preventDefault();e.stopPropagation();grip.setPointerCapture(e.pointerId);
      const r=bounds(box);
      grip.onpointermove=p=>{
        if(p.pointerId!==e.pointerId)return;
        fixed=[r.left+p.clientX-e.clientX,r.top+p.clientY-e.clientY];position(...fixed);
      };
      grip.onlostpointercapture=()=>{grip.onpointermove=null;};
    };
    box.addEventListener('click',e=>e.stopPropagation());
    context.fineSelection=update;
    overlay.addEventListener('close',()=>{
      if(mark&&can()&&!box.hidden){rendered='';schedule();}
    },{capture:true,signal});
    grid.addEventListener('scroll',()=>{if(!box.hidden)schedule();},{signal,passive:true});
    window.addEventListener('resize',()=>{fixed=null;if(!box.hidden)schedule();},{signal});
    signal.addEventListener('abort',()=>{stop();box.remove();delete context.fineSelection;});
  };
})();
