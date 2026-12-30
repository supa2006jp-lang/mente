import {button,expander,group,note,range,safe,select} from './organic-fields.js';

// Store relative face controls, never the original solids, coordinates,
// palette or camera. Expressions can survive a change of scale or pose.
const bounds=[[0,1.3],[-.35,.35],[-.6,.6]];
const ok=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b;
export function expressions(s){
 const bank=s.expressions??[];
 if(!Array.isArray(bank)||bank.length>16||bank.some(p=>!p||typeof p.name!=='string'||p.name.length>32||
    !Array.isArray(p.eyes)||!p.eyes.length||p.eyes.length>32||p.eyes.some(a=>!Array.isArray(a)||a.length!==3||a.some((v,i)=>!ok(v,...bounds[i])))||
    p.mouth!==null&&!ok(p.mouth,-1,1)||!ok(p.puff,0,2)))throw Error('保存した表情の内容を確認してください。');
 return bank;
}
export const orderedEyes=state=>state.eyes.slice().sort((a,b)=>a.center[0]-b.center[0]);
export function saveExpression(s,state,title){
 const name=String(title||'').trim().slice(0,32),bank=expressions(s);
 if(!name)throw Error('表情に名前を付けてください。');
 if(bank.length>=16)throw Error('保存できる表情は16件までです。');
 if(bank.some(a=>a.name===name))throw Error('同じ名前の表情があります。別名を付けてください。');
 const eyes=orderedEyes(state).map(({q})=>[q.opening??1,q.bow??0,q.tilt??0]);
 s.expressions=[...bank,{name,eyes,mouth:state.mouth?.q.corner??null,puff:state.cheek?.q.puff??0}];
 expressions(s);
}
export function expressionOf(s,setting,key){
 const preset=setting.find(([id])=>id===key);
 if(!preset)return expressions(s)[Number(key)]||null;
 const [,name,[opening,bow,corner,tilt]]=preset;
 return {name,eyes:[[opening,bow,tilt]],mouth:corner/.34,puff:0};
}
export function blendExpression(a,b,fraction,count){
 if(!a||!b||!ok(fraction,0,1)||!count)throw Error('混ぜる表情と割合を確認してください。');
 if(fraction===0)a=b;
 if(fraction===1)b=a;
 for(const state of [a,b])if(state.eyes.length!==1&&state.eyes.length!==count)
  throw Error('「両目を分けて片方ずつ編集」を押すと片目ずつの表情を使えます。');
 const mix=(u,v)=>u*fraction+v*(1-fraction);
 const eyes=Array.from({length:count},(_,i)=>(a.eyes[i]||a.eyes[0]).map((u,k)=>mix(u,(b.eyes[i]||b.eyes[0])[k])));
 return {eyes,mouth:a.mouth===null&&b.mouth===null?null:mix(a.mouth||0,b.mouth||0),puff:mix(a.puff,b.puff)};
}
export function expressionPanel(s,t,settings){
 const bank=expressions(s),choices=settings.map(([id,name])=>[id,name]).concat(bank.map((p,i)=>[String(i),'保存 ・ '+p.name]));
 const valid=(x,fallback)=>choices.some(([id])=>id===x)?x:fallback;
 t.moodA=valid(t.moodA,'smile');t.moodB=valid(t.moodB,'sleep');
 return expander(t,'expression','表情を保存・混ぜる',
   group(select('moodA','表情 A',t.moodA,choices)+select('moodB','表情 B',t.moodB,choices))+
   range('moodRatio','A の割合（残りが B）',t.moodRatio??70,0,100,1,' %')+
   group(button('moodMix','混ぜて反映'))+
   note('目の開き・丸み・傾き、口角、頬を混ぜます。目の位置と鼻はそのままです。')+
   '<label>今の表情の名前<input data-opt="moodTitle" placeholder="例　照れ笑い" type="text" maxlength="32" value="'+safe(t.moodTitle||'')+'"></label>'+
   group(button('moodSave','今の表情を保存'))+
   bank.map((p,i)=>group(button('moodLoad'+i,safe(p.name))+button('moodDelete'+i,t.moodDelete===i?'削除を確定':'削除'))).join('')+
   note('表情は作成・更新したモデルと一緒に保存されます。'));
}
