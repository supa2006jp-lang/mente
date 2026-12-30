import {maskChoices} from './organic-mask-bank.js';
import {organicView} from './organic-view.js';
import {kitRecord,differences} from './organic-kit-record.js';
import {assemblyParts,inspectMotion} from './organic-kit-motion.js';
import {download} from './organic-proof.js';
import {masks} from './organic-mounts.js';
import {wardrobe} from './organic-wardrobe.js';

const styles={face:masks,hat:wardrobe.hat,prop:wardrobe.prop,shirt:wardrobe.shirt,fabric:wardrobe.fabric};
const titles={face:'表情',hat:'帽子',prop:'持ち物',shirt:'服',fabric:'布の仕上げ'};
const coloursOf=p=>p.key!=='main'&&p.key!=='base'&&!p.ball;
const sameFit=(a,b)=>['pin','depth','gap'].every(k=>a?.[k]===b?.[k]);
export function checkFrozen(base,next){
 const d=differences(base,next),lookup=new Map(base.parts.map(v=>[v.key,v]));
 if(!d.bodySame||!sameFit(base.common,next.common)||base.moving!==next.moving||base.adjust!==next.adjust||d.removed.length||d.mounts.length||
    next.parts.some(p=>{
     const old=lookup.get(p.key);
     return !old||old.owner!==p.owner||p.seat!==old.seat||!sameFit(p.fit,old.fit)||
       JSON.stringify(old.ball)!==JSON.stringify(p.ball)||(!coloursOf(old)&&(old.geometry!==p.geometry||p.color!==old.color));
    }))throw Error('本体・関節・取付位置・寸法のいずれかが異なります。印刷時のモデルを開いてください。');
 return d;
}
export function swapSpec(s,changes){
 const copy=structuredClone(s),k=copy.kit;
 for(const [key,value] of Object.entries(changes)){
  if(!Object.hasOwn(styles,key)||!Object.hasOwn(key==='face'?maskChoices(s,masks):styles[key],value)||value==='none'||
   (key==='fabric'?!k.parts.some(p=>['pack','shirt'].includes(p)):!k.parts.includes(key))||s.own?.[key])
   throw Error('交換できる部品を選んでください。');
  if(key==='face')k.mood=value;else copy.outfit[key]=value;
 }
 return copy;
}
// The only input to the editor is the immutable assembled result. It
// never replaces the document, the undo stack, or any of the host B-reps.
export function lockedEditor({s,data,ui,record,reference,current,signal}){
 const base=record(),printed=reference||base;
 if(reference)checkFrozen(printed,base);
 const parts=base.parts.filter(coloursOf);
 if(!parts.length)throw Error('先に交換する部品を分割してください。');
 const d=document.createElement('dialog');d.className='od-freeze';d.setAttribute('aria-label','印刷済み本体を固定');
 d.innerHTML='<header><strong>本体固定 ・ 交換パーツ専用</strong><button type="button" data-leave>閉じる</button></header>'+
  '<section></section><div class="od-side-controls"><small data-source></small><p>本体・関節・穴位置・軸寸法は固定です。交換する部品だけを変更します。元の作品には書き込みません。</p>'+
  '<div data-edits></div><details class="od-fits"><summary>交換部品ごとの色</summary><div data-tones></div></details>'+
  '<p data-swap-note role="status"></p><div class="od-choices"><button type="button" data-swap-try>立体を更新して照合</button>'+
  '<button type="button" data-swap-zip disabled>交換分だけ保存（ZIP）</button></div></div>';
 const el=sel=>d.querySelector(sel),note=el('[data-swap-note]'),preview=el('[data-swap-try]'),out=el('[data-swap-zip]');
 const controller=new AbortController(),stop=controller.signal;
 let viewer,checked,pending=false;
 function close(){
  if(stop.aborted)return;
  controller.abort();signal.removeEventListener('abort',close);
  viewer?.dispose();if(d.open)d.close();d.remove();
 }
 const active=()=>current()&&d.open&&!stop.aborted;
 el('[data-source]').textContent='照合元　'+(reference?.label||base.label)+'　／　本体 '+base.parts.find(p=>p.key==='main').geometry.slice(0,12);
 function add(target,name,node){
  const l=document.createElement('label');l.className='od-inline';l.append(name,node);el(target).append(l);
 }
 for(const [key,options] of Object.entries({...styles,face:maskChoices(s,masks)})){
  if(key==='fabric'?!s.kit.parts.some(p=>p==='shirt'||p==='pack'):!s.kit.parts.includes(key)||s.own?.[key])continue;
  const select=document.createElement('select');select.dataset.swapStyle=key;
  for(const [k,label] of Object.entries(options))if(k!=='none')select.add(new Option(label,k));
  select.value=key==='face'?s.kit.mood||'smile':s.outfit?.[key]||'plain';
  select.dataset.original=select.value;
  add('[data-edits]',titles[key],select);
 }
 for(const p of parts){
  const input=document.createElement('input');input.type='color';input.dataset.swapTone=p.key;input.value=p.color;
  add('[data-tones]',p.name,input);
 }
 el('[data-leave]').onclick=close;
 d.oncancel=e=>{e.preventDefault();close();};
 d.onkeydown=e=>e.stopPropagation();
 d.oninput=d.onchange=e=>{e.stopPropagation();checked=null;out.disabled=true;note.textContent='変更後の立体を更新してください。';};
 d.onclick=e=>e.stopPropagation();
 const tell=t=>{if(active())note.textContent=t;};
 function run(btn,fn){
  btn.onclick=async()=>{
   if(!active()||pending||ui.unavailable())return;
   pending=true;el('.od-side-controls').inert=true;btn.setAttribute('aria-busy','true');
   try{await fn();}catch(e){tell(e.message||'交換パーツの照合を中止しました。');}
   finally{pending=false;btn.removeAttribute('aria-busy');el('.od-side-controls').inert=false;}
  };
 }
 run(preview,async()=>{
  checked=null;out.disabled=true;
  const changes={},tones={};
  for(const t of d.querySelectorAll('[data-swap-style]'))if(t.dataset.original!==t.value)changes[t.dataset.swapStyle]=t.value;
  for(const t of d.querySelectorAll('[data-swap-tone]'))tones[t.dataset.swapTone]=t.value;
  const spec=swapSpec(s,changes);tell('取付寸法を保ったまま組み立てを確認しています…');
  const candidate=Object.keys(changes).length?await ui.assemble(spec,stop,p=>{if(p.stage)tell(p.stage);},{transient:true}):data;
  if(!active())return;
  const rows=assemblyParts(candidate);
  const next={...candidate,outputs:candidate.outputs.map((v,i)=>{
   const color=tones[rows[i].key];return !color?v:{...v,materialColor:{...v.materialColor,color}};
  })};
  const fresh=await kitRecord(spec,next,'交換用 '+base.label,active);
  if(reference)checkFrozen(base,fresh);
  const diff=checkFrozen(printed,fresh);
  if(!active())return;
  const model=assemblyParts(next);
  viewer.show(model,true,s.quad?'quadruped':'iso');
  if(!diff.changed.length){tell('交換する形や色を選んでください。');return;}
  const scene=await inspectMotion(model,{current:active});
  if(!active())return;
  if(scene.alerts.some(h=>diff.changed.some(c=>[h.part.key,h.other.key].includes(c.key))))throw Error('差し込み時に干渉の候補があります。形を変えてください。');
  checked={scene,next,fresh};out.disabled=false;
  tell('本体・関節・取付部の一致を確認。交換 '+diff.changed.length+'部品　'+diff.changed.map(p=>p.name).join('、'));
 });
 run(out,async()=>{
  if(!checked)return;
  const {scene,next,fresh}=checked;
  const {deltaKit}=await import('./organic-kit-reprint.js');
  checkFrozen(printed,fresh);
  const result=await deltaKit({ui,data:next,reference:printed,record:fresh,current:active,signal:stop,progress:tell,scene});
  if(!active())return;
  download(result.zip,'FORMA-本体固定-交換'+result.parts+'部品.zip','application/zip');
  tell('交換する'+result.parts+'部品だけを保存しました。軸のはめ合いは試し刷りで確認してください。');
 });
 ui.host.append(d);
 try{
  d.showModal();signal.addEventListener('abort',close,{once:true});
  viewer=organicView(el('section'),{inspect:true});
  viewer.show(assemblyParts(data),true,s.quad?'quadruped':'iso');
 }catch(e){close();throw e;}
}
