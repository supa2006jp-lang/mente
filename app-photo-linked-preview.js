// Show the projected destination without writing to another photograph.
// A detailed review runs with the original pose restored, before history,
// persistence or transmission to the linked copies.
(function(){
  'use strict';
  const P=MaintenanceApp.prototype;
  const marks='.shift-photo-compare-mark:not([data-drawing-preview]):not([data-animation-ghost="1"])';
  const scopes='.shift-photo-compare-image-wrap,.shift-photo-compare-global-layer';
  const scope=m=>m.closest(scopes);
  const uniq=list=>[...new Set(list)];
  const patch=m=>{
    const data={};
    for(const k of ['size','angle','stretch','stretchY','points','text','lensX','lensY','lensWidth','lensHeight'])
      if(m.dataset[k]!=null)data[k]=m.dataset[k];
    return {style:{left:m.style.left,top:m.style.top},data};
  };
  const center=(app,m)=>{
    const r=app.getShiftPhotoCompareMarkVisualRect(m);
    return {x:r.left+r.width/2,y:r.top+r.height/2,width:r.width,height:r.height};
  };
  const label=wrap=>wrap.matches('.shift-photo-compare-global-layer')?'共通レイヤー':'写真 '+(+wrap.dataset.photoIndex+1);
  const frame=(app,w)=>{
    const b=app.getShiftPhotoCompareMarkLayerRect(w);
    const r=w.matches('.shift-photo-compare-global-layer')?b:app.getShiftPhotoCompareDisplayImageRect(w);
    return b?.width&&r?.width?{bounds:b,photo:{x:r.left-b.left,y:r.top-b.top,width:r.width,height:r.height},
      projection:{rect:{x:0,y:0,width:b.width,height:b.height},sizeScale:1}}:null;
  };
  function copied(app,source,target,group){
    const a=frame(app,scope(source)),b=frame(app,scope(target));
    if(!a||!b)return;
    const item=app.photoSyncItem(source,a,0),peer=app.photoSyncItem(target,b,0);
    if(!item||!peer)return;
    const {u,v}=item.pose;
    const plan=app.photoSyncPatch(peer,{...peer.pose,u,v},b);
    const change={style:plan.style,data:{}};
    if(peer.pts.length){
      if(app.photoCopyParts(source.dataset).includes('s')&&!app.photoPartFixed(target,'s'))
        change.data.points=app.photoSyncPatch(item,item.pose,b).data.points;
      else change.data.points=plan.data.points;
    }
    if(group==='lensGroup')for(const k of ['lensX','lensY','lensWidth','lensHeight','lensZoom']){
      if(source.dataset[k])change.data[k]=source.dataset[k];
    }
    return {change,dx:plan.x-peer.base.x,dy:plan.y-peer.base.y};
  }
  const element=(tag,parent,cls,text)=>{
    const el=document.createElement(tag);if(cls)el.className=cls;
    if(text)el.textContent=text;parent.append(el);return el;
  };
  P.installPhotoLinkedPreview=function(overlay,context,signal){
    signal.addEventListener('abort',()=>{
      context.linkReview?.cancel?.();delete context.linkReview;
    });
  };
  P.photoBeginLinkedMove=function(model){
    const app=this,context=app._shiftPhotoCompareContext;
    const roots=model.states.map(s=>s.mark),overlay=roots[0]?.closest('#shift-photo-compare-overlay');
    if(!overlay||!context||context._imageComparison||context._saving)return;
    const grid=overlay.querySelector('.shift-photo-compare-grid');
    if(!grid?.querySelector('[data-copy-group],[data-lens-group],[data-lens-follow],[data-edit-link],[data-leader-for],[data-arrow-target],[data-connector],[data-pen-parent]'))return;
    const layers=Array.from(grid.querySelectorAll(scopes),w=>Array.from(w.querySelectorAll(marks)).filter(m=>w===scope(m)));
    const peers=app.photoRelatedMarks(layers,roots),targets=[];
    const moving=new Set(roots);
    for(const {mark:m,why} of peers){
      if(app.isShiftPhotoCompareMarkLocked(m)||m.dataset.layerHidden||m.dataset.mode==='mosaic')continue;
      const w=scope(m),d=m.dataset;
      const find=(key,id)=>id&&roots.find(n=>scope(n)===w&&n.dataset[key]===id);
      const group=d.copyGroup?'copyGroup':d.lensGroup?'lensGroup':null;
      const source=group&&roots.find(n=>n.dataset[group]===d[group]&&scope(n)!==w);
      let kind,parent;
      if(source){
        if(group==='copyGroup'&&!app.photoCopyParts(source.dataset).includes('p')||app.photoPartFixed(m,'p'))continue;
        kind='copy';parent=source;
      }else{
        const dep=app.photoReadDependency(d),lens=app.photoReadLensFollow(d),conn=app.photoReadConnector(d);
        if(dep?.from&&find('editId',dep.from)){kind='held';parent=find('editId',dep.from);}
        else if(lens&&find('editId',lens[0])&&!app.photoPartFixed(m,'p'))kind='track';
        else if(dep?.kind==='dimension'&&(find('editId',dep.a[0])||find('editId',dep.b[0]))||
          conn&&(find('editId',conn.a[0])||find('editId',conn.b[0]))||find('leaderId',d.leaderFor)||
          find('shapeId',d.arrowTarget)||find('shapeId',d.penParent))kind='bound';
        else if(dep?.from&&[...moving].some(p=>scope(p)===w&&p.dataset.editId===dep.from))kind='dependent';
      }
      if(!kind)continue;
      moving.add(m);
      targets.push({m,w,group,kind,why,parent,was:center(app,m),prior:patch(m)});
    }
    if(!targets.length)return;
    const optional=targets.filter(o=>['held','copy','track'].includes(o.kind));
    const local=targets.filter(o=>o.kind!=='copy');
    const saved=app.getPhotoSelectionModel(local.map(o=>o.m));
    const initial=roots.map(m=>[m,patch(m)]);
    const remember=local.map(({m})=>[m,m.dataset.lensFollow,m.dataset.heldLink]);
    const refresh=()=>{
      for(const w of uniq(model.states.map(s=>s.wrap))){
        const layer=w.querySelector('.shift-photo-compare-mark-layer')||w;
        app.refreshPhotoArrows(layer);app.refreshPhotoLensTracking(layer);
      }
    };
    function restore(){
      if(saved)app.restorePhotoSelectionModel(saved);
      for(const [m,ref,held] of remember){
        if(ref)m.dataset.lensFollow=ref;else delete m.dataset.lensFollow;
        if(held)m.dataset.heldLink=held;else delete m.dataset.heldLink;
      }
      refresh();
    }
    const curtain=element('div',overlay,'ps-destinations');
    curtain.setAttribute('aria-hidden','true');
    const badge=element('strong',curtain,'ps-move-tip');
    const controller=new AbortController();
    let frameId=0,review=context.reviewNextMove||app.photoMoveSettings().preview,skip=false;
    const update=()=>{
      frameId=0;refresh();
      for(const o of targets){
        if(o.kind==='copy'){
          const next=copied(app,o.parent,o.m,o.group);if(!next)continue;
          o.next=next.change;o.now={...o.was,x:o.was.x+next.dx,y:o.was.y+next.dy};
        }else{o.next=patch(o.m);o.now=center(app,o.m);}
        if(!o.rect)o.rect=element('span',curtain,'ps-move-ghost');
        const {x,y,width,height}=skip&&optional.includes(o)?o.was:o.now;
        const w=Math.max(14,width+8),h=Math.max(14,height+8);
        Object.assign(o.rect.style,{left:x-w/2+'px',top:y-h/2+'px',width:w+'px',height:h+'px'});
        o.rect.dataset.title=label(o.w);
      }
      const r=grid.getBoundingClientRect();
      curtain.style.clipPath='inset('+Math.max(0,r.top)+'px '+Math.max(0,innerWidth-r.right)+'px '+Math.max(0,innerHeight-r.bottom)+'px '+Math.max(0,r.left)+'px)';
      badge.style.top=Math.max(5,r.top+4)+'px';
      badge.textContent='連動 '+targets.length+'件　'+(skip?'今回のみ単独':review?'離すと確認':'Spaceで確認')+(optional.length?'　Lで切替':'');
    };
    window.addEventListener('keydown',e=>{
      if(e.shiftKey||e.altKey||e.ctrlKey||e.metaKey||e.repeat||e.isComposing)return;
      if(e.key===' ')review=!review;
      else if(e.key.toLowerCase()==='l'&&optional.length)skip=!skip;
      else return;
      e.preventDefault();e.stopImmediatePropagation();update();
    },{signal:controller.signal,capture:true});
    const hide=()=>{
      controller.abort();cancelAnimationFrame(frameId);curtain.remove();
    };
    const show=()=>{if(!frameId)frameId=requestAnimationFrame(update);};
    function apply(before,alone){
      if(alone){
        for(const n of roots)app.photoKeepCopyPosition(n);
        model.skipPhotoPeers=true;
        for(const o of optional){
          if(o.kind==='held'){
            const b=frame(app,o.w);
            if(b)o.m.dataset.heldLink=JSON.stringify(app.photoLinkPosition(o.parent,b.bounds,b.photo));
          }
        }
        // Keep the crop where it was, then remember the source's current
        // location so the next movement can follow it normally.
        if(saved)app.restorePhotoSelectionModel(saved);
        for(const [m,ref]of remember)if(ref)m.dataset.lensFollow=ref;
        for(const w of uniq(optional.filter(o=>o.kind==='track').map(o=>o.w)))
          app.refreshPhotoLensTracking(w.querySelector('.shift-photo-compare-mark-layer'),false,true);
        refresh();
      }
      app.commitPhotoSelectionEdit(model,before);
      app.updateShiftPhotoCompareSelectionBounds();
      app.showShiftPhotoCompareActionMessage(alone?'今回は複写・追尾先を動かしませんでした。次の移動では連動します。':'連動する位置を反映しました。');
    }
    function finish(before){
      delete context.reviewNextMove;
      if(!review&&!skip)return false;
      if(!review){apply(before,true);return true;}
      update();
      const after=app.getPhotoSelectionModel(roots);
      const entries=initial.map(([m,prior])=>({m,w:scope(m),prior,next:patch(m)})).concat(targets);
      app.restorePhotoSelectionModel(model);restore();
      app.updateShiftPhotoCompareSelectionBounds();
      const dialog=element('dialog',overlay,'image-edit-dialog ps-move-review');
      dialog.setAttribute('aria-label','連動先の変更を確認');
      element('h3',dialog,'','連動先の変更を確認');
      const canSkip=optional.length>0;
      const info=element('p',dialog,'','左が変更前、右が連動後です。'+(targets.some(o=>o.kind==='bound')?
        '寸法線や接続線などの接続点は常に追従します。':'')+
        (canSkip?'今回だけ連動を止めても、次の移動から再び連動します。':''));
      const body=element('section',dialog);
      const actions=element('footer',dialog);
      const action=(label,key,fn)=>{
        const el=element('button',actions,'',label);el.type='button';el.dataset.reviewMove=key;el.onclick=fn;
        app.photoEnableTap(el);return el;
      };
      let disposed=false;
      const clear=()=>{
        if(disposed)return;
        disposed=true;delete context.linkReview;
        dialog.close();dialog.remove();
      };
      const cancel=()=>{clear();app.updateShiftPhotoCompareSelectionBounds();};
      const commit=alone=>{
        if(disposed||!after||roots.some(m=>!m.isConnected||app.isShiftPhotoCompareMarkLocked(m))||app._shiftPhotoCompareContext!==context)return cancel();
        clear();app.restorePhotoSelectionModel(after);
        apply(before,alone);
      };
      action('取り消す','cancel',cancel);
      const only=action('今回だけ連動しない','single',()=>commit(true));only.hidden=!canSkip;
      const all=action('連動して移動','all',()=>commit(false));
      only.disabled=all.disabled=true;
      dialog.oncancel=e=>{e.preventDefault();cancel();};
      dialog.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();cancel();}};
      dialog.onclose=()=>{if(!disposed)cancel();};
      dialog.showModal();
      context.linkReview={cancel};
      (async()=>{
        for(const w of uniq(entries.map(o=>o.w))){
          if(disposed)return;
          const scene=app.photoReviewScene(w),margin=app.photoGuideState(w)?.margin;
          if(!scene?.photo?.width)throw Error('missing photo');
          const list=entries.filter(o=>o.w===w);
          const r=margin?app.photoMarginFrame(scene.photo,margin):scene.photo;
          const card=element('article',body),title=element('strong',card);
          title.textContent=label(w)+'　'+uniq(list.map(o=>o.why||'移動元')).join('、');
          const pair=element('div',card);
          for(const state of ['prior','next']){
            const changes=new Map(list.filter(o=>o[state]).map(o=>[o.m,o[state]]));
            const pad=await scene.render(r,changes,true,{paper:margin?.color,maxSide:840});
            if(disposed)return;
            const g=pad.getContext('2d');
            g.setTransform(1,0,0,1,0,0);
            const sx=pad.width/r.width,sy=pad.height/r.height;
            for(const o of list){
              const p=state==='next'?o.now:o.was;if(!p)continue;
              g.save();g.setLineDash([9,5]);g.lineWidth=3;g.strokeStyle=state==='next'?'#059669':'#64748b';
              g.strokeRect((p.x-scene.bounds.left-r.x-p.width/2)*sx-5,(p.y-scene.bounds.top-r.y-p.height/2)*sy-5,
                p.width*sx+10,p.height*sy+10);g.restore();
            }
            pad.setAttribute('aria-label',label(w)+(state==='next'?'の変更後':'の変更前'));pair.append(pad);
          }
        }
        if(!disposed){
          only.disabled=all.disabled=false;
          (skip&&canSkip?only:all).focus({preventScroll:true});
        }
      })().catch(()=>{if(!disposed)info.textContent='プレビューを表示できませんでした。移動を取り消してからもう一度お試しください。';});
      return true;
    }
    return {show,hide,restore,finish};
  };
  P.reviewPhotoMove=function(model,before,op){
    return op==='move'&&model.linkReview?.finish(before);
  };
})();
