// The positive neighbour receives a pin from the negative neighbour. In a
// multi-axis grid the last piece can't mate along X and Y simultaneously.
// Complete each row first, then join rows and finally complete layers.
function pinSteps(cell,cells,seams,byId){
 const [x,y,z]=cell.index;
 const sameRow=c=>c.index[1]===y&&c.index[2]===z;
 const row=cells.filter(sameRow),layer=cells.filter(c=>c.index[2]===z);
 const left=seams.find(s=>s.kind==='pin'&&s.k===0&&s.b===cell.id);
 const mates=(k,group)=>seams.filter(s=>s.kind==='pin'&&s.k===k&&group.some(c=>c.id===s.b));
 const nextRow=mates(1,row),nextLayer=mates(2,layer);
 const finishRow=!row.some(c=>c.index[0]>x),finishLayer=layer.at(-1)===cell;
 const ja=[],en=[];
 let direction='+Z';
 if(left){
  direction='+X';const other=byId.get(left.a).code;
  ja.push(other+' のピンへ右から差す。');en.push('Fit onto '+other+' from the right.');
 }else if(!finishRow){
  ja.push(nextRow.length?'次の列を別に組む。':'列の左端に置く。');
  en.push(nextRow.length?'Build the next row separately.':'Start this row at the left.');
 }
 if(nextRow.length&&finishRow){
  if(!left)direction='+Y';
  ja.push('列ごと奥から差す。');en.push('Join the row from the back.');
 }
 if(nextLayer.length&&finishLayer){
  if(!left&&!nextRow.length)direction='+Z';
  ja.push('層を上から重ねる。');en.push('Stack the layer from above.');
 }
 if(!ja.length)return null;
 return {direction,msg:[ja.join(''),en.join(' ')]};
}
export function suggestSplitSteps(order,record){
 const {cells,seams,plates}=record||{};
 if(![cells,seams,plates].every(Array.isArray)||!cells.length||cells.length>100)return false;
 const byId=new Map(order.map(p=>[p.id,p]));
 if(cells.some(c=>!byId.has(c?.id)||!Array.isArray(c.index)||c.index.length!==3)||
  seams.some(s=>!byId.has(s?.a)||!byId.has(s?.b))||plates.some(o=>!Array.isArray(o?.placements)))return false;
 const indices=new Set(cells.map(c=>c.id));
 if(indices.size!==cells.length)return false;
 const first=order.findIndex(item=>indices.has(item.id));
 const others=order.filter(item=>!indices.has(item.id)),chunk=[];
 const allPins=seams.length&&seams.every(s=>s.kind==='pin')&&cells.length===new Set(cells.map(c=>c.index.join(','))).size;
 for(const cell of cells){
  const p=byId.get(cell.id),plate=plates.findIndex(o=>o.placements.some(b=>b?.id===cell.id))+1;
  const contacts=seams.filter(j=>j.b===cell.id),j=contacts[0];
  const neighbors=contacts.map(q=>byId.get(q.a).code).join(' / ');
  const axis=Array.isArray(j?.direction)?j.direction.findIndex(n=>Math.abs(n)>.99):-1;
  const row=allPins?pinSteps(cell,cells,seams,byId):null;
  p.direction=row?.direction||(axis>=0&&axis<3?'+'+'XYZ'[axis]:'+Z');
  const pin=j?.kind==='pin',tail=j?.kind==='dovetail';
  const msg=row?.msg||(!j?['向きを確認して置く。','Set down as shown.']:
   contacts.some(c=>c.kind!==j.kind)?['接合面を確認して '+neighbors+' に合わせる。','Check the joints and align with '+neighbors+'.']:
   tail?['蟻溝を '+neighbors+' に合わせ、差し込む。','Slide into the dovetail on '+neighbors+'.']:
   pin?['ピン穴を '+neighbors+' に合わせる。','Align pins with '+neighbors+'.']:
   ['接合面を '+neighbors+' に合わせる。','Match the seam to '+neighbors+'.']);
  p.noteJa=(plate?'プレート '+plate+'　':'')+msg[0];p.noteEn=(plate?'Plate '+plate+'. ':'')+msg[1];
  p.en='Section '+cell.number;chunk.push(p);
 }
 order.splice(0,order.length,...others.slice(0,first),...chunk,...others.slice(first));
 return true;
}
