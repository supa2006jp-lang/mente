// Make recommendations on the original buttons so labels, hotkeys, favorites,
// enabled states and handlers always come from the actual command.
const group={
 sketch:['new-rect','new-circle','new-line','dimension-measure-open','new-center-rect','sketch-projection-tool','sketch-offset-tool','new-polygon','new-point','sketch-mirror-tool','new-spline','new-text'],
 face:['solid-tool','cut-tool','direct-pull','direct-thread','direct-mirror','shell-tool','direct-fillet','direct-chamfer','direct-enclose','honeycomb-tool','surface-pattern-tool'],
 edge:['direct-fillet','direct-chamfer','dovetail-tool','direct-pipe','direct-mirror','direct-pull'],
 assembly:['join-tool','assembly-tool','offsetHinge-tool','ball-joint-tool','dovetail-tool','boss-joint-tool','snap-lid-tool','slide-lid-tool','direct-coil-joint','move-tool','motionSetup-tool'],
 body:['move-tool','split-tool','shell-tool','direct-mirror','direct-enclose','print-layout-tool','model-resize-tool','print-support-tool','drawing-tool'],
 idle:[]
};
const key='forma.design-commands.v1';
export function commandContext({sketch,stage,count,face,edge}){
 return sketch||stage==='sketch'?'sketch':count>1?'assembly':edge?'edge':face?'face':count?'body':'idle';
}
export function recommendedCommands(context,usage={}){
 const candidates=group[context]||[];
 const score=id=>Math.min(999,Math.max(0,Number(usage[id])||0));
 const used=Object.keys(usage).filter(id=>score(id)>=2&&/^[a-z][\w-]{1,60}$/i.test(id));
 // Preserve the first two contextual choices, then at most three frequent tools.
 const frequent=used.filter(id=>context==='sketch'?group.sketch.includes(id):!group.sketch.includes(id))
  .sort((a,b)=>score(b)-score(a)).slice(0,3);
 return [...new Set(['advanced-tools',...candidates.slice(0,2),...frequent,...candidates])];
}

export function installDesignToolbar(api){
 const bar=document.querySelector('.command-toolbar'),sketch=document.getElementById('top-menu-sketch-commands');
 if(!bar)return {};
 let options={};
 try{options=JSON.parse(localStorage.getItem(key)||'{}')||{};}catch{}
 let enabled=options.enabled!==false;
 let usage=options.usage&&typeof options.usage==='object'?options.usage:null;
 if(!usage)try{usage=JSON.parse(localStorage.getItem('forma-command-usage-v1')||'{}');}catch{}
 if(!usage||typeof usage!=='object'||Array.isArray(usage))usage={};
 function save(){try{localStorage.setItem(key,JSON.stringify({enabled,usage}));}catch{}}
 let last='',scheduled=false;
 function invalidate(){last='';sync();}
 window.addEventListener('forma-preferences-restored',({detail})=>{
  if(!Object.hasOwn(detail,key))return;
  enabled=detail[key].enabled!==false;usage={...detail[key].usage};invalidate();
 });
 function draw(){
  scheduled=false;
  const mode=enabled?commandContext(api.state()):'manual';
  if(last===mode)return;
  last=mode;
  const order=enabled?recommendedCommands(mode,usage):[];
  bar.dispatchEvent(new CustomEvent('forma-command-order',{detail:order}));
  bar.scrollLeft=0;
  document.body.classList.toggle('design-sketch',mode==='sketch');
  if(sketch){
   const items=sketch.querySelectorAll('button[id]');
   for(const item of items){
    const i=order.indexOf(item.id);
    if(mode==='sketch'&&i>=0)item.style.order=String(i-100);
    else item.style.removeProperty('order');
   }
   for(const set of sketch.children){
    if(mode==='sketch'&&set.classList.contains('sketch-tools'))set.style.order='-1';
    else set.style.removeProperty('order');
   }
   if(mode==='sketch')sketch.scrollLeft=0;
  }
  bar.dataset.recommend=mode;
 }
 function sync(){if(!scheduled){scheduled=true;requestAnimationFrame(draw);}}
 document.addEventListener('click',e=>{
  const b=e.target.closest?.('button[id]');
  if(enabled&&b&&!b.disabled&&b.getAttribute('aria-disabled')!=='true'&&(bar.contains(b)||sketch?.contains(b))&&b.id!=='advanced-tools'){
   usage[b.id]=Math.min(999,(Number(usage[b.id])||0)+1);save();
  }
  sync();
 },true);
 window.addEventListener('forma-context-change',sync);
 document.addEventListener('keyup',sync);
 window.addEventListener('forma-workflow-restored',invalidate);
 sync();
 return {get enabled(){return enabled;},set(value){enabled=value;save();invalidate();},reset(){usage={};save();invalidate();}};
}
