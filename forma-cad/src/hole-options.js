import {nutReference,mateLabels} from './hole-fittings.js';
import {mm} from './hole-layout.js';
import {matchedBolt} from './hole-fastener.js';
import {connectCompensation} from './hole-compensation.js';

const nutFields=['across','height','clearance','sink','angle'];
const insertFields=['outer','length','fit','extra'];

export function holeOptions({el,seats,getProfile,refresh,setText}){
 const val=k=>el(k).value,num=k=>el(k).valueAsNumber,check=k=>el(k).checked;
 const optional=k=>val(k)===''?undefined:num(k);
 const load=(k,v)=>{el(k).value=v??'';};
 const tick=(k,v)=>{el(k).checked=!!v;};
 const fields=(prefix,names)=>Object.fromEntries(names.map(key=>[key,num(prefix+key)]));
 const fill=(prefix,obj)=>{for(const [k,v] of Object.entries(obj))if(el(prefix+k))load(prefix+k,v);};
 const comp=connectCompensation(el,getProfile);
 const adjustment=()=>({enabled:check('compensate'),shaft:num('allow-shaft'),rim:num('allow-seat')});
 const readSize=()=>val('bolt-size')||matchedBolt({...seats.value(),diameter:num('diameter')});
 let nutSize='';
 function setNut(){
  nutSize=readSize();fill('nut-',nutReference(nutSize));
 }
 el('nut-default').onclick=()=>{setNut();refresh();};
 el('tool-diameter').placeholder='自動';
 el('length-choices').onclick=e=>{
  const b=e.target.closest('button[data-length]');
  if(b){load('bolt-length',b.dataset.length);refresh();}
 };
 function changed(target){
  if(target===el('print-up'))load('build-up',val('print-up'));
  if(target===el('build-up'))load('print-up',val('build-up'));
  if(target===el('print-mode')&&val('print-mode')!=='off')load('build-up',val('print-up'));
  if(target===el('partner')&&check('partner'))tick('choose-length',true);
  if(['hole-compensate','hole-allow-shaft','hole-allow-seat'].includes(target.id))comp.changed(adjustment());
 }
 function sync(placement,paired,isInsert,busy){
  const kind=val('mate-kind'),through=check('through'),floor=!isInsert&&!through&&check('by-floor');
  const mode=val('chamfer-mode'),shape=val('shape');
  el('floor-box').hidden=through||isInsert;
  el('floor-row').hidden=!floor;
  el('depth').closest('label').hidden=through||floor||isInsert;
  el('depth').disabled=through||floor||isInsert||busy;
  el('chamfer-dims').hidden=mode==='off';
  el('entry-c').closest('label').hidden=mode==='exit';
  el('exit-c').closest('label').hidden=mode==='entry';
  setText('chamfer-summary',mode==='off'?'':({both:'両側',entry:'入口',exit:'出口'})[mode]);
  const usingPrint=shape==='round'&&val('print-mode')!=='off';
  if(usingPrint)load('build-up',val('print-up'));
  el('build-up').closest('label').hidden=usingPrint;
  comp.follow(placement,val('build-up'));
  for(const k of ['thread','nut','insert','pass'])el('mate-'+k).hidden=kind!==k;
  if(paired){
   setText('fastener-summary',mateLabels[kind]+' ON');
   if(kind==='nut'&&nutSize!==readSize())setNut();
  }
  el('tool-options').hidden=!check('check-tool');
  el('stock-box').hidden=!check('choose-length');
  el('drag-hint').hidden=!placement;
 }
 function read(partner,isInsert){
  if(partner){
   partner.kind=val('mate-kind');
   if(partner.kind==='nut')partner.nut=fields('nut-',nutFields);
   if(partner.kind==='insert')partner.insert=fields('mate-',insertFields);
  }
  const mode=val('chamfer-mode'),fasten=!isInsert&&(partner||check('bolt-preview'));
  const adjustmentValue=adjustment();
  if(el('allow-seat').closest('label').hidden)adjustmentValue.rim=0;
  return {
   correction:p=>comp.forPoint(p,val('build-up'),adjustmentValue),
   up:val('build-up'),
   floor:!isInsert&&!check('through')&&check('by-floor')?num('floor'):undefined,
   chamfer:mode==='off'?null:{entry:mode==='exit'?0:num('entry-c'),exit:mode==='entry'?0:num('exit-c')},
   tool:fasten&&check('check-tool')?{type:val('tool-type'),diameter:optional('tool-diameter'),length:num('tool-length')}:null,
   chooseLength:!!fasten&&check('choose-length'),stock:fasten&&check('choose-length')?val('stock'):''
  };
 }
 function clear(){
  for(const key of ['tool-result','floor-result'])setText(key,'');
  el('length-choices').replaceChildren();
 }
 function show(plan,plans){
  const f=plan.feature;
  if(f.holeFloor!==undefined)setText('floor-result','加工深さ '+mm(Math.abs(f.depth))+' mm ・ 底厚 '+f.holeFloor+' mm');
  if(plan.tool){
   const t=plan.tool;
   setText('tool-result','外径 '+t.diameter+' mm ・ '+(t.blocked?'頭から '+t.at+' mmで干渉':'差し込み方向に障害物なし'));
   el('tool-result').dataset.warn=String(!!t.blocked);
  }
  const list=el('length-choices');
  if(plan.choices&&check('choose-length')){
   const {candidates}=plan.choices;
   if(!candidates.length)setText('length-choices','範囲に合う候補がありません。長さを直接指定してください。');
   else{
    for(const n of candidates){
     const b=document.createElement('button');
     b.type='button';b.textContent=n+' mm';b.dataset.length=n;
     b.setAttribute('aria-pressed',String(plan.fit.length===n));list.append(b);
    }
    if(val('bolt-length')){
     const reset=document.createElement('button');
     reset.type='button';reset.textContent='自動に戻す';reset.dataset.length='';list.append(reset);
    }
   }
  }
  if(plans.length>1&&new Set(plans.map(p=>p.feature.diameter)).size>1)
   setText('allow-result','穴の向き別に補正しました。各点の直径を一覧で確認してください。');
 }
 function restore(f,legacyThrough=false){
  const a=f.holeAllowance,setup=f.holeSetup||{},m=f.holeMate;
  const uncorrect=(n,shift)=>Number((n-(shift||0)).toFixed(9));
  const nominal={...f,diameter:uncorrect(f.diameter,a?.shaft)};
  if(f.counterbore)nominal.counterboreDiameter=uncorrect(f.counterboreDiameter,a?.seat);
  if(f.countersink)nominal.countersinkDiameter=uncorrect(f.countersinkDiameter,a?.seat);
  load('diameter',nominal.diameter);load('depth',Math.abs(f.depth));
  tick('through',f.throughAll||f.holeThrough||legacyThrough);
  if(f.counterbore){
   load('counterbore-diameter',nominal.counterboreDiameter);load('counterbore-depth',f.counterboreDepth);
  }
  seats.load(nominal);
  tick('by-floor',f.holeFloor!==undefined);load('floor',f.holeFloor??2);
  const cut=f.holeChamfer;
  load('chamfer-mode',cut?(cut.entry&&cut.exit?'both':cut.entry?'entry':'exit'):'off');
  load('entry-c',cut?.entry||.3);load('exit-c',cut?.exit||.3);
  load('shape',f.holeSlot?'slot':f.holeInsert?'insert':'round');
  if(f.holeSlot)fill('slot-',f.holeSlot);
  if(f.holeInsert)fill('insert-',f.holeInsert);
  load('print-mode',f.holePrint?.type||'off');load('layer',f.holePrint?.layer??.2);
  const up=f.holePrint?.up||setup.up||'Z';
  load('build-up',up);load('print-up',up);
  comp.useSaved(up);
  tick('partner',m);tick('bolt-preview',setup.preview??!!m);
  load('mate-kind',m?.kind||'thread');
  load('bolt-size',setup.size??m?.size??'');load('bolt-length',setup.length);
  load('thread-depth',m?.depth);load('thread-clearance',m?.clearance);
  if(m?.nut){nutSize=readSize();fill('nut-',m.nut);}
  if(m?.insert)fill('mate-',m.insert);
  tick('check-tool',setup.tool);load('tool-type',setup.tool?.type||'auto');
  load('tool-diameter',setup.tool?.diameter);load('tool-length',setup.tool?.length??40);
  tick('choose-length',setup.chooseLength);load('stock',setup.stock);
  el('shape-tools').open=!!(f.holeSlot||f.holeInsert);
  el('chamfer-tools').open=!!cut;
  el('fastener-tools').open=!!(m||setup.preview);
 }
 function reset(){
  comp.reset();clear();nutSize='';
  tick('check-tool',false);tick('choose-length',false);tick('by-floor',false);
  load('chamfer-mode','off');load('mate-kind','thread');load('build-up','Z');
  setText('profile-note','');
 }
 return {read,show,clear,sync,changed,restore,reset};
}
