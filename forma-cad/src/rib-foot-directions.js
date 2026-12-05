const key=targets=>JSON.stringify([...targets].sort());
const valid=n=>Number.isFinite(n)&&(n===0||n>=1&&n<=30);
export function footDirectionSettings(rows=[],targets){
 if(!Array.isArray(rows)||rows.length>60)throw Error('足場の方向別設定を確認してください。');const seen=new Set();
 return rows.map(row=>{
  if(!row||!Array.isArray(row.targets)||!row.targets.length||row.targets.length>24||new Set(row.targets).size!==row.targets.length||row.targets.some(id=>typeof id!=='string'||!targets.includes(id))||!row.limits||typeof row.limits!=='object'||Array.isArray(row.limits))throw Error('足場の方向別設定の対象が不正です。');
  const id=key(row.targets);if(seen.has(id))throw Error('足場の方向別設定が重複しています。');seen.add(id);
  const limits={};for(const [index,length]of Object.entries(row.limits)){if(!/^[0-7]$/.test(index)||!valid(length))throw Error('方向別の延長は0（延長なし）、または1～30 mmで指定してください。');limits[index]=length;}
  return {targets:[...row.targets].sort(),limits};
 });
}
export function groupFootDirections(input,targets){return input.footDirectionLimits?.find(r=>key(r.targets)===key(targets))?.limits||{};}
export function changeFootDirection(input,targets,index,length){
 if(!Number.isInteger(index)||index<0||index>7||length!==null&&!valid(length))throw Error('延長は0（延長なし）、または1～30 mmで指定してください。');
 const rows=footDirectionSettings(input.footDirectionLimits,input.targets),limits={...groupFootDirections({...input,footDirectionLimits:rows},targets)};if(length===null)delete limits[index];else limits[index]=length;
 const next=rows.filter(r=>key(r.targets)!==key(targets));if(Object.keys(limits).length)next.push({targets:[...targets],limits});return {...input,footDirectionLimits:footDirectionSettings(next,input.targets)};
}
