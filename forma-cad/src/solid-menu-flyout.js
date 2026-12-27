// Positions are in viewport pixels. Leave a gap to the canvas and keep the
// original, inline disclosure whenever neither side has enough space.
export function otherPlacement(panel,canvas,scale){
 const gap=8;
 const available={left:panel.left-canvas.left-2*gap,right:canvas.right-panel.right-2*gap};
 const side=available.right>=available.left?'right':'left';
 const width=Math.floor(Math.min(358*scale,available[side]));
 const height=Math.floor(Math.min(canvas.bottom-canvas.top-2*gap,540*scale));
 if(width<Math.max(218,268*scale)||height<164)return null;
 const left=side==='right'?panel.right+gap:panel.left-gap-width;
 const top=Math.max(canvas.top+gap,Math.min(panel.top,canvas.bottom-height-gap));
 return {left,top,width,height,side};
}

// Expanding the old edge settings under a bottom-anchored menu would move
// the toggle away from the pointer. Keep the actual inputs and listeners
// with the flyout. Restore them before returning to the normal controls.
function edgeOptions(container,contents){
 const doc=container.ownerDocument,slot=doc.createElement('div'),restore=[];
 slot.className='solid-edge-options';
 const face=contents.closest('[data-selection-scope=face]');
 for(const id of ['interior-edge-selection-status','interior-edge-scope','exterior-edge-axis']){
  if(face&&id==='exterior-edge-axis')continue;
  const el=doc.getElementById(id);
  const group=id==='interior-edge-selection-status'?el:el?.closest('div');
  if(!group||group.hidden||group.parentElement!==container)continue;
  const placeholder=doc.createComment('edge settings');
  group.before(placeholder);slot.append(group);
  restore.push(()=>{
   if(group.parentElement===slot)placeholder.replaceWith(group);
   else placeholder.remove();
  });
 }
 if(restore.length)contents.append(slot);
 return ()=>{for(const reset of restore)reset();slot.remove();};
}

export function attachOtherMenu(container,contents,toggle,close){
 const parent=container.offsetParent;
 if(!parent||!contents.showPopover)return ()=>{};
 const win=container.ownerDocument.defaultView;
 let frame=0,restore=null;
 function inline(){
  if(contents.hasAttribute('popover')){
   restore?.();restore=null;
   if(contents.matches(':popover-open'))contents.hidePopover();
   contents.removeAttribute('popover');
   contents.removeAttribute('style');delete toggle.dataset.side;
  }
 }
 function place(){
  frame=0;
  if(!contents.isConnected||contents.closest('[hidden]')||container.hasAttribute('data-collapsed')){
   inline();return;
  }
  const bounds=parent.getBoundingClientRect();
  const canvas={left:Math.max(bounds.left,0),top:Math.max(bounds.top,0),
   right:Math.min(bounds.right,win.innerWidth),bottom:Math.min(bounds.bottom,win.innerHeight)};
  const scale=Number(container.style.getPropertyValue('--menu-scale'))||.75;
  const pos=otherPlacement(container.getBoundingClientRect(),canvas,scale);
  if(!pos){inline();return;}
  if(!contents.hasAttribute('popover')){
   contents.setAttribute('popover','manual');
   try{contents.showPopover();}catch{inline();return;}
   restore=edgeOptions(container,contents);
  }
  toggle.dataset.side=pos.side;
  // A top-layer element retains the zoom of its ancestors in Chromium.
  const zoom=contents.currentCSSZoom||scale;
  Object.assign(contents.style,{left:pos.left/zoom+'px',top:pos.top/zoom+'px',
   width:pos.width/zoom+'px',maxHeight:pos.height/zoom+'px'});
 }
 function queue(){if(!frame)frame=win.requestAnimationFrame(place);}
 function outside(event){
  if(contents.hasAttribute('popover')&&!container.contains(event.target)&&!event.target.closest?.('#forma-manual,#manual-coach'))close();
 }
 const sizes=new ResizeObserver(queue),changes=new MutationObserver(queue);
 sizes.observe(parent);sizes.observe(container);
 changes.observe(container,{attributes:true,attributeFilter:['style','hidden','data-collapsed','data-solid-dock','data-panel-position']});
 win.addEventListener('resize',queue);
 win.addEventListener('scroll',queue,true);
 container.ownerDocument.addEventListener('pointerdown',outside,true);
 place();
 return ()=>{
  sizes.disconnect();changes.disconnect();inline();
  if(frame)win.cancelAnimationFrame(frame);
  win.removeEventListener('resize',queue);
  win.removeEventListener('scroll',queue,true);
  container.ownerDocument.removeEventListener('pointerdown',outside,true);
 };
}
