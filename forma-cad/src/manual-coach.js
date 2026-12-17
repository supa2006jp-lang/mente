import {manuals} from './manual-catalog.js';
import {activeDialogs,currentHint} from './manual-context.js';
import {showLocation,clearLocation} from './manual-locate.js';

// The panel lives in its own style scope. Command guides inspect the
// buttons and fields of their form, so help controls must not join them.
const template=`<style>
:host{all:initial;position:fixed!important;inset:var(--manual-y,8px) auto auto var(--manual-x,8px)!important;z-index:2147483646!important;margin:0!important;padding:0!important;width:min(321px,calc(100vw - 16px))!important;max-height:calc(100dvh - 16px)!important;box-sizing:border-box!important;overflow:auto!important;border:1px solid #7aa5b5!important;border-radius:13px!important;background:#fff!important;color:#173249!important;box-shadow:0 7px 29px #071d3540!important;font:14px/1.6 "Yu Gothic UI","Meiryo",system-ui,sans-serif!important;overscroll-behavior:contain;color-scheme:light;text-align:left}
:host([hidden]),[hidden]{display:none!important}
*{box-sizing:border-box}
header,nav,.tools,.work{display:flex;align-items:center;gap:6px}
header{background:#113a50;color:#fff;gap:2px;padding:5px 6px 5px 10px}
header .drag{flex:1;display:flex;gap:7px;align-items:center;cursor:move;touch-action:none;user-select:none;min-width:0}
.drag:before{content:"⠿";color:#8fdae9;font-size:17px}
h2{font-size:14px;line-height:1.5;font-weight:650;white-space:nowrap;text-overflow:ellipsis;overflow:hidden;margin:0}
button{line-height:1.35;font-family:inherit;font-size:13px;font-weight:600;color:#12536a;border:1px solid #bed1da;background:white;border-radius:7px;min-height:33px;padding:5px 8px;cursor:pointer;white-space:normal}
button:hover:enabled{background:#e8f6fa}
button:focus-visible,.drag:focus-visible{outline:3px solid #36c6e6;outline-offset:1px}
header button{min-width:31px;min-height:30px;font-size:18px;background:transparent;border-color:transparent;padding:0;color:white}
header button:hover:enabled{background:#ffffff23}
article{padding:12px 13px}
.progress{font-weight:700;font-size:12px;color:#076d83;flex:1}
meter{border:none;width:110px;height:10px;background:#e2edf2;border-radius:5px;overflow:hidden}
meter::-webkit-meter-bar{height:10px;background:#e2edf2;border:none}meter::-webkit-meter-optimum-value{background:#0693ac}
meter::-moz-meter-bar{background:#0693ac}
p{margin:8px 0 10px;font-size:15px;line-height:1.65;overflow-wrap:anywhere}
.tools{gap:9px;flex-wrap:wrap}
.where{background:#eaf7fb;border-color:#80becd;display:inline-flex;gap:6px;align-items:center}
.tools button:last-child:not(.where){min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.tools .more{border-color:transparent;padding-left:4px;padding-right:4px;text-decoration:underline;text-underline-offset:3px}
.tip{background:#f0f6f8;color:#284e62;font-size:13px;padding:8px 10px;border-radius:7px;margin-top:10px;overflow-wrap:anywhere}
.tip b{display:block;color:#116377;font-size:12px;margin-bottom:2px}
.tip[data-location]{background:#fff4db;color:#743c0c}
nav{border-top:1px solid #dae7ec;margin-top:12px;padding-top:10px}
nav button{flex:1}
.next{background:#06788c;color:white;border-color:#06788c}
.next:hover:enabled{background:#08576b}
button:disabled{opacity:.45;cursor:default}
@media(max-height:420px){article{padding:6px 10px}.tip{max-height:65px;overflow:auto}p{font-size:14px}}
</style>
<header>
 <div class="drag" tabindex="0" aria-label="小窓の移動。ドラッグまたは矢印キーで移動" title="ドラッグで移動"><h2></h2></div>
 <button type="button" class="full" title="説明を大きく表示" aria-label="説明を大きく表示">⤢</button>
 <button type="button" class="fold" aria-expanded="true" title="たたむ" aria-label="たたむ">−</button>
 <button type="button" class="close" title="小窓を閉じる" aria-label="小窓を閉じる">×</button>
</header>
<article>
 <div class="work"><span class="progress"></span><meter min="0" aria-label="現在の手順"></meter></div>
 <p aria-live="polite"></p>
 <div class="tools">
  <button type="button" class="where"><svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="M1 10h5m8 0h5M10 1v5m0 8v5"/></svg>場所を表示</button>
  <button type="button" class="more">詳しく読む</button>
 </div>
 <div role="status" class="tip" hidden><b></b><span></span></div>
 <nav aria-label="手順を移動"><button type="button" class="previous">← 前へ</button><button type="button" class="next">次へ →</button></nav>
</article>`;

const clamp=(n,max)=>Math.max(8,Math.min(max-8,n));
const overlaps=(a,b)=>Math.max(0,Math.min(a.right,b.right+10)-Math.max(a.left,b.left-10))*
 Math.max(0,Math.min(a.bottom,b.bottom+10)-Math.max(a.top,b.top-10));

export function createCoach(showReader){
 const host=document.createElement('aside');
 host.id='manual-coach';host.hidden=true;host.setAttribute('aria-label','見ながら作業');
 const topLayer=typeof host.showPopover==='function';
 if(topLayer)host.popover='manual';
 const ui=host.attachShadow({mode:'open'});ui.innerHTML=template;
 const get=q=>ui.querySelector(q);
 let lesson=null,position,drag,observer,interval,raf,toastUntil=0,lastTip='',pause=false,avoid;
 const active=()=>!!lesson&&!pause;
 function place(x,y){
  const r=host.getBoundingClientRect();
  position={x:clamp(x,innerWidth-r.width),y:clamp(y,innerHeight-r.height)};
  host.style.setProperty('--manual-x',position.x+'px','important');
  host.style.setProperty('--manual-y',position.y+'px','important');
 }
 function fit(){
  if(!active()||!host.isConnected||drag)return;
  const r=host.getBoundingClientRect();
  const y0=Math.max(8,(document.getElementById('canvas-host')?.getBoundingClientRect().top||8)+8);
  const {x,y}=position||{x:12,y:y0};
  place(x,y);
  if(!avoid?.isConnected||Date.now()>toastUntil)return;
  const t=avoid.getBoundingClientRect();
  if(!overlaps(host.getBoundingClientRect(),t))return;
  const opts=[[8,8],[innerWidth-r.width-8,8],[8,innerHeight-r.height-8],[innerWidth-r.width-8,innerHeight-r.height-8]];
  const score=([left,top])=>overlaps({left,top,right:left+r.width,bottom:top+r.height},t);
  opts.sort((a,b)=>score(a)-score(b));
  if(score(opts[0])<overlaps(host.getBoundingClientRect(),t))place(...opts[0]);
 }
 function mount(){
  if(!active())return;
  // A modal makes the rest of the document inert. Keep the floating
  // window outside its form but within the current modal's subtree.
  const owner=activeDialogs().filter(d=>d.matches(':modal')).at(-1)||document.body;
  if(host.parentElement!==owner)owner.append(host);
  host.hidden=false;
  if(topLayer&&!host.matches(':popover-open'))host.showPopover();
  fit();
 }
 function refresh(){
  if(!active()||document.hidden)return;
  if(!host.isConnected||topLayer&&!host.matches(':popover-open'))mount();
  if(get('article').hidden||Date.now()<toastUntil)return;
  const {key,index}=lesson;
  const info=currentHint(manuals[key].topics?.[index]||key);
  tip(info?.summary||'',info?.next||'');
 }
 function tip(heading,message,location=false){
  const sig=[heading,message,location].join('|');
  if(lastTip===sig)return;
  lastTip=sig;const box=get('.tip');
  box.hidden=!message;box.toggleAttribute('data-location',location);
  get('.tip b').textContent=heading;get('.tip span').textContent=message;
  fit();
 }
 function where(){
  const {el,message}=showLocation(lesson.key,lesson.index);
  avoid=el;toastUntil=Date.now()+6500;
  tip('',message,true);fit();
 }
 function paint(){
  const {key,index}=lesson,p=manuals[key],count=p.steps.length;
  const heading=p.title;
  get('h2').textContent=heading;get('h2').title=heading;
  get('.progress').textContent='手順 '+(index+1)+' / '+count;
  get('meter').max=count;get('meter').value=index+1;
  get('p').textContent=p.steps[index];
  get('.previous').disabled=index===0;
  get('.next').textContent=index===count-1?'読み終える':'次へ →';
  get('.more').textContent=p.topics?'「'+manuals[p.topics[index]].title+'」を読む':'詳しく読む';
  get('.more').title=get('.more').textContent;
  host.dataset.topic=key;host.dataset.step=String(index);
  host.scrollTop=0;toastUntil=0;avoid=null;clearLocation();refresh();fit();
 }
 function fold(value){
  get('article').hidden=value;
  const b=get('.fold');b.setAttribute('aria-expanded',String(!value));b.textContent=value?'＋':'−';
  b.title=value?'手順を開く':'たたむ';b.setAttribute('aria-label',b.title);fit();
 }
 function hide(){
  clearInterval(interval);cancelAnimationFrame(raf);observer?.disconnect();
  window.removeEventListener('resize',fit);clearLocation();drag=null;
  if(topLayer&&host.matches(':popover-open'))host.hidePopover();
  host.hidden=true;host.remove();
 }
 function restore(){
  if(!lesson)return;
  pause=false;mount();
  observer??=new MutationObserver(records=>{
   if(!host.isConnected||records.some(r=>r.target.tagName==='DIALOG'&&r.attributeName==='open')){
    cancelAnimationFrame(raf);raf=requestAnimationFrame(mount);
   }
  });
  observer.observe(document.body,{subtree:true,attributeFilter:['open']});
  window.addEventListener('resize',fit);
  // Also catch selection changes in the WebGL viewport and rebuilt dialogs.
  interval=setInterval(refresh,450);
  paint();
 }
 function end(){lesson=null;pause=false;hide();}
 get('.previous').onclick=()=>{if(lesson.index>0){lesson.index--;paint();}};
 get('.next').onclick=()=>{
  if(lesson.index+1<manuals[lesson.key].steps.length){lesson.index++;paint();}
  else end();
 };
 get('.close').onclick=end;
 get('.where').onclick=where;
 get('.fold').onclick=()=>fold(!get('article').hidden);
 get('.full').onclick=()=>showReader(lesson.key,lesson.index);
 get('.more').onclick=()=>{
  const topic=manuals[lesson.key].topics?.[lesson.index];
  showReader(topic||lesson.key,topic?0:lesson.index);
 };
 host.addEventListener('click',e=>e.stopPropagation());
 host.addEventListener('wheel',e=>e.stopPropagation(),{passive:true});
 function pointer(e){
  if(!active())return;
  if(e.type==='pointerdown'){
   if(e.target!==host)return;
   if(e.composedPath().includes(get('.drag'))&&e.button===0){
    e.preventDefault();drag={id:e.pointerId,dx:e.clientX-position.x,dy:e.clientY-position.y};
    avoid=null;host.setPointerCapture(e.pointerId);
   }
  }else if(!drag||e.pointerId!==drag.id)return;
  else if(e.type==='pointermove')place(e.clientX-drag.dx,e.clientY-drag.dy);
  else drag=null;
  e.stopImmediatePropagation();
 }
 for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,pointer,true);
 window.addEventListener('focusin',e=>{if(e.target===host)e.stopImmediatePropagation();},true);
 return {host,end,
  get lesson(){return lesson;},
  dragKey(key){
   if(ui.activeElement!==get('.drag')||!key.startsWith('Arrow'))return false;
   avoid=null;place(position.x+(key==='ArrowRight'?16:key==='ArrowLeft'?-16:0),position.y+(key==='ArrowDown'?16:key==='ArrowUp'?-16:0));return true;
  },
  start(key,index=0,locate=false){
   hide();lesson={key,index};pause=false;fold(false);restore();if(locate)where();
   if(!locate)get('.where').focus({preventScroll:true});
  },
  pause(){if(active()){pause=true;hide();}},
  resume(){if(pause)restore();},
 };
}
