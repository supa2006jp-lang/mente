// A print expression is independent of the carrier's size and D-key.
// Only scalar features are stored. They are transferred to the safe area
// of the mask on the head at its current scale, never to the seat itself.
const valid=(x,lo,hi)=>Number.isFinite(x)&&x>=lo&&x<=hi;
function namesOK(rows){
 return rows.every(p=>typeof p?.name==='string'&&p.name.length<=24&&p.name.trim()&&!/[\u0000-\u001f]/.test(p.name)&&
   typeof p.id==='string'&&/^own[1-6]$/.test(p.id)&&Array.isArray(p.sides)&&p.sides.length===2&&p.sides.every(q=>
    valid(q?.lid,0,1.3)&&valid(q.curve,-.35,.35)&&valid(q.slant,-.6,.6)&&valid(q.corner,-1,1)&&
    valid(q.puff,0,2)&&(q.lift==null||valid(q.lift,.9,2.31))&&valid(q.tilt,-.6,.6)));
}
export function maskBank(s){
 const rows=s.facePrints??[];
 if(!Array.isArray(rows)||rows.length>6||!namesOK(rows)||new Set(rows.map(p=>p.id)).size!==rows.length)
  throw Error('交換用の表情を確認してください。自作の顔は6種類までです。');
 return rows;
}
export function storeMask(s,name,sides){
 const rows=maskBank(s),clean=String(name||'').trim();
 if(!clean||clean.length>24)throw Error('表情の名前を24文字以内で入力します。');
 if(rows.some(p=>p.name===clean))throw Error('その名前の顔は保存済みです。別の名前を付けてください。');
 const id=Array.from({length:6},(_,i)=>'own'+(i+1)).find(id=>!rows.some(p=>p.id===id));
 if(!id)throw Error('6種類保存済みです。不要な顔を外してから追加してください。');
 const face={id,name:clean,sides:structuredClone(sides)};
 if(!namesOK([face]))throw Error('顔のつまみを調整し直してください。');
 s.facePrints=[...rows,face];
 return face;
}
export const printFace=(s,key)=>maskBank(s).find(p=>p.id===key);
export const maskChoices=(s,builtin)=>({...builtin,...Object.fromEntries(maskBank(s).map(p=>[p.id,'自作・'+p.name]))});
export function faceOrder(s,builtin){
 const list=s.kit?.faceOrder??Object.keys(builtin);
 const all=maskChoices(s,builtin);
 if(!Array.isArray(list)||!list.length||list.length>9||new Set(list).size!==list.length||
    list.some(k=>typeof k!=='string'||!Object.hasOwn(all,k)))throw Error('まとめて出力する表情を選び直してください。');
 return list;
}
