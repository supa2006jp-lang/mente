// Move a visible pointer over the actual practice controls. No synthetic
// clicks or input events are sent to the editor or to the practice dialog.
export async function demonstrate(root,key,scene,signal){
 const q=s=>root.querySelector(s);
 const brush=key==='dab'||key==='polish',part=key==='ears'||brush;
 if(part)scene.frame('front');
 const target=q(part?'.ot-marks i:not([hidden])':
  key==='angle'?'[data-tutor-field=angle]':key==='height'?'[data-tutor-field=height]':
  key==='front'?'[data-tutor=view-front]':key==='undo'||key==='redo'?'[data-tutor='+key+']':
  key==='inflate'||key==='smooth'?'[data-brush='+key+']':'.ot-action .ot-aim');
 if(!target)return;
 target.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const finger=document.createElement('span');
 finger.className='ot-finger';finger.setAttribute('aria-hidden','true');root.append(finger);
 const start=key==='angle'?target.valueAsNumber:0;
 let last=start;
 function draw(t){
  const r=target.getBoundingClientRect(),d=root.getBoundingClientRect();
  const drag=Math.min(1,Math.max(0,(t-.27)/.54));
  let x=r.width/2,y=r.height/2;
  if(brush)x+=(drag-.5)*r.width*.85;
  if(key==='angle'){
   const a=Math.round(start+(20-start)*drag);
   if(a!==last){
    target.value=String(a);q('output').textContent=a+'°';
    scene.setAngle(a);last=a;
   }
   x=9+(r.width-18)*(a-Number(target.min))/(Number(target.max)-Number(target.min));
  }
  if(key==='height'&&t>.32)target.value=t>.56?'80':'8';
  if(t>.55&&['lock','mono'].includes(key))target.querySelector('input').checked=true;
  const approach=Math.max(0,1-t/.25);
  finger.style.left=(r.left-d.left+x+approach*16)+'px';
  finger.style.top=(r.top-d.top+y+approach*22)+'px';
  finger.classList.toggle('ot-down',t>=.25&&t<.83);
 }
 try{
  if(reduce){draw(1);return;}
  const duration=brush||key==='angle'?1400:930;
  await new Promise(resolve=>{
   let frame;
   const stop=()=>{cancelAnimationFrame(frame);signal.removeEventListener('abort',stop);resolve();};
   signal.addEventListener('abort',stop,{once:true});
   const start=performance.now();
   const advance=()=>{
    if(signal.aborted)return stop();
    const f=Math.min(1,(performance.now()-start)/duration);
    draw(f);
    if(f===1)stop();else frame=requestAnimationFrame(advance);
   };
   advance();
  });
 }finally{finger.remove();}
}
