import {cadPosition} from './cad-coordinates.js';
const attributes=geometry=>[...Object.entries(geometry.attributes).sort(([a],[b])=>a.localeCompare(b)),['$index',geometry.index],['$cad',cadPosition(geometry)!==geometry.attributes.position?cadPosition(geometry):null]].filter(([,a])=>a);
const bytes=a=>new Uint8Array((a.isInterleavedBufferAttribute?a.data.array:a.array).buffer,(a.isInterleavedBufferAttribute?a.data.array:a.array).byteOffset,(a.isInterleavedBufferAttribute?a.data.array:a.array).byteLength);
const metadata=(geometry,context)=>JSON.stringify({context,groups:geometry.groups,drawRange:geometry.drawRange,precision:geometry.userData.cadCoordinatePrecision,faceGroups:geometry.userData.faceGroups,planarFaces:geometry.userData.planarFaces});
export function captureBodyRenderSource(geometry,context){return {metadata:metadata(geometry,context),attributes:attributes(geometry).map(([name,a])=>({name,itemSize:a.itemSize,normalized:a.normalized,offset:a.offset,stride:a.data?.stride,type:a.array?.constructor.name,data:bytes(a).slice()}))};}
// Compare aligned attributes four bytes at a time, including signed zeros
// and NaN payloads. An unaligned view or tail still needs an exact byte test.
function sameBytes(data,saved){
 const n=data.length;
 if(n!==saved.length)return false;
 let offset=0;
 if(n>=256&&!(data.byteOffset%4)&&!(saved.byteOffset%4)){
  const words=Math.floor(n/4);
  const a=new Uint32Array(data.buffer,data.byteOffset,words);
  const b=new Uint32Array(saved.buffer,saved.byteOffset,words);
  for(let j=0;j<words;j++)if(a[j]!==b[j])return false;
  offset=words*4;
 }
 for(let j=offset;j<n;j++)if(data[j]!==saved[j])return false;
 return true;
}
export function canReuseBodyRender(snapshot,geometry,context){
 if(!snapshot||snapshot.metadata!==metadata(geometry,context))return false;
 const current=attributes(geometry);if(current.length!==snapshot.attributes.length)return false;
 for(let i=0;i<current.length;i++){const [name,a]=current[i],old=snapshot.attributes[i],data=bytes(a);if(name!==old.name||a.itemSize!==old.itemSize||a.normalized!==old.normalized||a.offset!==old.offset||a.data?.stride!==old.stride||a.array?.constructor.name!==old.type||!sameBytes(data,old.data))return false;}
 return true;
}
