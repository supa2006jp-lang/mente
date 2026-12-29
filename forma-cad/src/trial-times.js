// Keep execution data outside feature specs, geometry signatures and undo.
let timings=new Map();
const modes=new Set(['run','replay','preview','reuse']);
const validDuration=n=>Number.isFinite(n)&&n>=0&&n<86400000;
const identifier=id=>typeof id==='string'&&id.length>0&&id.length<=240;
export const costLevel=ms=>ms>=3000?'high':ms>=800?'medium':'low';
export const timeLabel=ms=>ms<1000?Math.round(ms)+' ms':(ms/1000).toFixed(ms>=10000?1:2)+' 秒';
export function speedTip(type){
 if(/coilJoint|thread|freeScrew|coil$/.test(type))return 'ねじの長さと巻き数を確認し、寸法をまとめてから精密確認を行います。コイルのロック検査は必要なときに使います。';
 if(/chamfer|fillet|shell/.test(type))return '対象の辺・面を絞ります。細かい丸みや面取りを後の工程にすると、上流の変更が軽くなります。';
 if(/rectangular|circular|honeycomb|Pattern|perforat/.test(type))return '原型を先に仕上げます。個数を減らした試作で確認してから全体に広げます。';
 if(/join|cut|extrusion|split/.test(type))return '切り取りや結合の相手を指定し、関係のない部品まで計算に含めないようにします。';
 if(/upport|ib|ayout/.test(type))return '対象部品を絞り、蓋や足を一つずつ検査します。寸法を決めてから全体を配置します。';
 return '細部の調整をまとめてから精密確認します。「裏で計算」があれば、ほかの部品を先に編集できます。';
}
export function rememberDuration({id,type,ms,wait=0,mode='run'}){
 if(!identifier(id)||!identifier(type)||!validDuration(ms)||!validDuration(wait)||!modes.has(mode))return;
 const old=timings.get(id);
 const t={id,type,ms:Math.round(ms),wait:Math.round(wait),mode};
 if(mode==='reuse'&&old?.type===type&&old.ms>0)t.ms=old.ms;
 timings.delete(id);timings.set(id,t);
 if(timings.size>2500)timings.delete(timings.keys().next().value);
}
export function noteCompletion(event){
 if(event.state!=='completed')return;
 const s=event.spec;
 if(typeof s?.type!=='string')return;
 if(s.type==='replay'||s.type==='extrusionBatch'){
  const wait=Number.isFinite(event.started-event.created)?Math.max(0,event.started-event.created):0;
  const mode=s.type==='replay'?'replay':event.automaticPreview?'preview':'run';
  for(const [i,entry] of (event.steps||[]).entries()){
   if(mode==='preview'&&timings.has(entry.id))continue;
   rememberDuration({...entry,mode,wait:i===0?wait:0});
  }
  return;
 }
 const operation=s.type==='preview'||s.type==='exactExtrusionPreview'?s.operation||s:s;
 const id=operation.feature?.id||operation.id;
 if(!id||s.type.startsWith('trial')||s.type==='machiningValueTrial')return;
 const ms=event.elapsedMs??Date.now()-event.started;
 const wait=Number.isFinite(event.started-event.created)?Math.max(0,event.started-event.created):0;
 const mode=event.automaticPreview||s.type==='preview'||s.type.endsWith('Preview')?'preview':'run';
 // A cancelled preview can refer to an already applied feature.
 if(mode==='preview'&&timings.has(id)&&timings.get(id).mode!=='preview')return;
 rememberDuration({id,type:operation.feature?'extrusion':operation.type,mode,ms,wait});
}
export function restoreTimes(data){
 timings=new Map();
 if(Array.isArray(data))for(const t of data.slice(-2500))if(t&&typeof t==='object')rememberDuration(t);
}
export function timeFor(f){
 const t=timings.get(f.id)||timings.get(f.spec?.id);
 if(!t||t.type!==(f.spec?.type||f.kind))return;
 return t;
}
export const savedTimes=features=>{
 if(!timings.size)return {};
 const values=features.map(timeFor).filter(Boolean);
 return values.length?{featureTimes:values}:{};
};
export function timingRows(features){
 return features.flatMap((f,i)=>{
  const t=timeFor(f);
  return t?[{...t,id:f.id,index:i+1,name:f.name||f.spec?.type||'押し出し'}]:[];
 }).sort((a,b)=>b.ms-a.ms);
}
