import {hingeSizes} from './offset-hinge-section.js';

// Only change dimensions that determine the stated purpose. Never select a
// different workpiece, printing pose, machining operation or attachment side.
const choices=(key,names,values)=>names.map((name,i)=>[name,{[key]:values[i]}]);
const fit=(key='clearance',values=[.35,.25,.15])=>choices(key,['ゆったり','標準','ぴったり'],values);
const wall=key=>choices(key,['薄く軽く','標準','厚く丈夫に'],[1.2,2,3]);
export const purposes={
 'snap-lid-dialog':[
  ['軽く閉まる',{clearance:.3,ridge:.4}],
  ['標準',{clearance:.25,ridge:.4}],
  ['しっかり固定',{clearance:.2,ridge:.45}],
 ],
 'slide-lid-dialog':fit(),
 'cylinder-hinge-dialog':[['軽く回す',{radialGap:.5,axialGap:.5}],['標準',{radialGap:.4,axialGap:.4}],['ガタを減らす',{radialGap:.3,axialGap:.3}]],
 offsetHinge:[['標準',hingeSizes.standard],['強度重視',hingeSizes.large]],
 ratchet:choices('teeth',['大きく刻む','標準','細かく刻む'],[8,16,24]),
 dovetail:fit(),storageTray:[['省スペース',{gap:2,wall:1.6}],['標準',{gap:3,wall:2}],['丈夫に',{gap:4,wall:3}]],
 'ball-joint-dialog':fit('clearance',[.35,.25,.15]),
 'boss-joint-dialog':fit('clearance',[.3,.2,.1]),
 'simple-boss-dialog':fit(),'thread-mate-dialog':fit(),'nut-pocket-dialog':fit(),
 'print-layout-dialog':[['詰めて配置',{margin:2,gap:2}],['標準',{margin:2,gap:3}],['取り外し優先',{margin:5,gap:6}]],
 shell:wall('thickness'),enclose:wall('thickness'),
 pipe:choices('diameter',['細め','標準','太め'],[3,5,10]),
 coil:[['密巻き',{wire:3,pitch:4}],['標準',{wire:3,pitch:8}],['粗巻き',{wire:3,pitch:12}]],
 fillet:choices('radius',['角を軽く取る','標準','丸みを強く'],[.5,2,4]),
 chamfer:choices('distance',['小さく','標準','大きく'],[.5,1,2]),
 circular:choices('angle',['1/4周','半周','全周'],[90,180,360]),
 rectangular:[['横に2個',{count:2,count2:1}],['2列×2行',{count:2,count2:2}],['3列×3行',{count:3,count2:3}]],
 revolve:choices('revolve-angle',['1/4回転','半回転','1回転'],[90,180,360]),
 'text-sketch-dialog':choices('height',['細かな注記','部品名','大きな見出し'],[3,6,12]),
 'qr-code-dialog':choices('size',['小型','標準','大きめ'],[20,32,50]),
 'honeycomb-dialog':choices('rib',['軽量','標準','丈夫に'],[1.2,2,3]),
};

// The native controls remain authoritative. No automatic correction is
// performed while typing. Round up to a legal increment for minimum walls.
const round=n=>Number(n.toFixed(8));
export function legalValue(value,{min='',max='',step='any',defaultValue=''}={},direction='round'){
 if(!Number.isFinite(value))return null;
 const lo=min===''?-Infinity:Number(min),hi=max===''?Infinity:Number(max);
 if(lo>hi)return null;
 const base=Number(min||defaultValue||0),stride=step==='any'?0:Number(step||1);
 let v=Math.min(hi,Math.max(lo,value));
 if(stride>0){
  const n=round((v-base)/stride);
  v=round(base+Math[direction](n)*stride);
  if(v>hi)v=round(v-stride);
  if(v<lo)v=round(v+stride);
 }
 return v>=lo&&v<=hi?v:null;
}

// These are geometric constraints, not recommendations for a particular
// material. Keep them aligned with the respective kernel validators.
export function geometryIssue(command,v,fit){
 const fix=(key,value,why,dir='ceil')=>({key,value:round(value),why,dir});
 const below=(key,n)=>v[key]<n-1e-6;
 if(command==='snap-lid-dialog'||(command==='offsetHinge'&&v.cover)){
  const key=name=>command==='offsetHinge'?'cover'+name[0].toUpperCase()+name.slice(1):name;
  const read=k=>v[key(k)];
  for(const k of ['floor','lidWall','bodyWall','insertion']){
   const min=k==='insertion'?2:1.2;
   if(below(key(k),min))return fix(key(k),min,k==='insertion'?'差し込み高さが不足しています':'壁または底の厚みが不足しています');
  }
  const gap=read('clearance'),ridge=read('ridge');
  if(gap>1)return fix(key('clearance'),1,'差し込みのすき間は1 mmまでです');
  if(!read('lockRetention')&&ridge<=gap)return fix(key('ridge'),gap+.15,'山がすき間以下で、蓋に掛かりません');
  const outer=(fit?.grooveDepth??(read('lockGroove')?read('grooveDepth'):ridge))+1.2;
  if(below(key('lidWall'),outer))return fix(key('lidWall'),outer,'溝の外側に1.2 mmの肉厚が必要です');
  const required=read('lidWall')+gap+1.2;
  if(below(key('bodyWall'),required))return fix(key('bodyWall'),required,'差し込み部に1.2 mmの肉厚が必要です');
 }
 if(command==='slide-lid-dialog'){
  const gap=v['split-gap']?v.sideClearance:v.clearance;
  if(below('railDepth',gap+.6))return fix('railDepth',gap+.6,'蓋の掛かりに0.6 mm必要です');
  if(below('wall',v.railDepth+1.2))return fix('wall',v.railDepth+1.2,'溝の外側に1.2 mmの肉厚が必要です');
 }
 if(command==='offsetHinge'&&below('pinDiameter',.56+4*v.clearance))
  return fix('pinDiameter',.56+4*v.clearance,'回転すき間に対して軸が細く、抜けやすい寸法です');
 if(command==='cylinder-hinge-dialog'&&below('hingeWidth',4.8+4*v.axialGap))
  return fix('hingeWidth',4.8+4*v.axialGap,'中央の軸受けの幅が不足しています');
 if(command==='ratchet'&&v.clearance>=v.toothDepth*.55)
  return fix('clearance',Math.min(.3,v.toothDepth*.4),'爪が歯に十分掛かりません','floor');
 if(command==='hole-panel'&&v.shape!=='insert'&&(v.counterbore||v['cap-bolt'])){
  const prefix=v['cap-bolt']?'cap-bolt-':'counterbore-';
  const min=v.diameter+(v.compensate?(v['allow-shaft']??0)-(v['allow-seat']??0):0);
  if(v[prefix+'diameter']<=min)return fix(prefix+'diameter',min+2,'座ぐり径を穴径より大きくします');
  if(!v.through&&!v['by-floor']&&Math.abs(v.depth)>.2&&v[prefix+'depth']>=Math.abs(v.depth)-1e-6)
   return fix(prefix+'depth',Math.abs(v.depth)/2,'座ぐりを穴の深さより浅くします','floor');
 }
 if(command==='coil'&&v.wire>0&&v.pitch<=v.wire*1.05)
  return fix('pitch',Math.ceil((v.wire*1.05+.05)*10)/10,'隣り合う線が重ならないようピッチを広げます');
 if(command==='pipe'&&v.hollow==='中空'&&v.diameter>0&&v.wall>=v.diameter/2)
  return fix('wall',v.diameter/4,'肉厚は外径の半分未満にします','floor');
 const positive={sphere:'radius',fillet:'radius',shell:'thickness',chamfer:'distance',pipe:'diameter',coil:'radius'}[command];
 if(positive&&v[positive]<=0)return fix(positive,1,'寸法は0より大きくしてください');
 return null;
}

export const categories=['基本寸法','強度','仕上げ','印刷'];
export function categoryFor(name){
 if(/^(?:.*\s)?(?:bodyWall|lidWall|floor|insertion|width|length|height|depth|diameter)\b/.test(name))return 0;
 if(/印刷|ノズル|フィラメント|積層|試し刷り|造形|プレート|サポート|print|nozzle|filament|sampleStep|trial|layerHeight|brim/i.test(name))return 3;
 if(/仕上|丸み|面取|フィレット|角を丸|色|フォント|表面|滑り|fillet|chamfer|round|labelSize|font|color|grip|leadIn/i.test(name))return 2;
 if(/強度|径・肉厚|補強|すき間|はめ合|掛かり|噛み|肉厚|抜け止め|爪|ばね|山の|wall|clearance|gap|ridge|jointLatch|latch|retention|pinDiameter|thickness|reinforce|snapEngagement|detent|clickFit|spring|groove/i.test(name))return 1;
 return 0;
}
