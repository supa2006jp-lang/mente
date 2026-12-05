const labels={printer:'プリンター',material:'材料',nozzleDiameter:'ノズル径',layerHeight:'層厚',slicer:'スライサー'};
const text=v=>String(v??'').trim().toLowerCase().replace(/\s+/g,' ');
const equal=(key,a,b)=>['nozzleDiameter','layerHeight'].includes(key)?Math.abs(Number(a)-Number(b))<.0001:text(a)===text(b);
export function candidateConditions(record,candidate,fallback={}){
 const expected={...(candidate.printProfile||fallback),...candidate.input.rib},actual=record?.conditions||{},rows=Object.keys(labels).map(key=>{const a=actual[key]??null,b=expected[key]??null;return {key,label:labels[key],actual:a,expected:b,status:a===null||b===null?'unknown':equal(key,a,b)?'match':'mismatch'};});
 const relevant=rows.filter(r=>r.key!=='slicer');return {rows,status:relevant.some(r=>r.status==='mismatch')?'mismatch':relevant.some(r=>r.status==='unknown')?'unknown':'match'};
}
export function conditionSummary(check){return check.rows.filter(r=>r.key!=='slicer'||r.actual).map(r=>r.label+'：'+(r.actual??'未確認')+(r.status==='mismatch'?'（設定 '+r.expected+' と異なる）':r.status==='unknown'&&r.actual?'（照合先が不明）':'')).join(' ／ ');}
export function compareCandidateConditions(candidates){
 if(candidates.length<2)return 'G-codeの条件は各候補の登録欄で確認できます。';const records=candidates.map(c=>c.gcode);if(records.some(r=>!r))return 'G-code未登録の候補があります。時間・材料量は同じ印刷条件で比較してください。';
 const different=[],unknown=[];for(const key of Object.keys(labels)){const values=records.map(r=>r.conditions?.[key]);if(values.some(v=>v==null))unknown.push(labels[key]);else if(!values.every(v=>equal(key,v,values[0])))different.push(labels[key]);}
 return (different.length?'条件が異なります：'+different.join('・')+'。時間・材料量の単純比較はできません。':unknown.length?'記録のある条件は一致しています。':'印刷条件の記録が一致しています。')+(unknown.length?' 未確認：'+unknown.join('・'):'');
}
