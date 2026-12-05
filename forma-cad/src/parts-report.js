import {liveLinkedCopies} from './linked-copies.js';
export function partReport(items,features,allItems=items){
 const links=liveLinkedCopies(features),root=id=>{const visited=new Set();while(links.has(id)&&!visited.has(id)){visited.add(id);id=links.get(id).target;}return id;},groups=new Map(),byId=new Map(allItems.map(i=>[i.id,i]));
 for(const item of items){const id=root(item.id),source=byId.get(id)||item,key=JSON.stringify([id,item.color||'']);let row=groups.get(key);if(!row)groups.set(key,row={id,name:source.name,color:item.color||'',count:0,size:[...source.size],volume:0,ids:[]});row.count++;row.volume+=item.volume;row.ids.push(item.id);}return [...groups.values()];
}
const cell=value=>'"'+String(value).replace(/"/g,'""')+'"';
export function partReportCsv(rows){const safe=s=>/^[\s]*[=+\-@\t\r]/.test(s)?"'"+s:s;return '\uFEFF'+[['部品名','個数','色','原型X (mm)','原型Y (mm)','原型Z (mm)','合計参考体積 (mm³)'],...rows.map(r=>[safe(r.name),r.count,safe(r.color),...r.size.map(n=>Number(n.toFixed(3))),Number(r.volume.toFixed(3))])].map(row=>row.map(cell).join(',')).join('\r\n');}
