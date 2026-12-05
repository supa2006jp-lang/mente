import {cadPosition} from './cad-coordinates.js';
const attributes=geometry=>[...Object.entries(geometry.attributes).sort(([a],[b])=>a.localeCompare(b)),['$index',geometry.index],['$cad',cadPosition(geometry)!==geometry.attributes.position?cadPosition(geometry):null]].filter(([,a])=>a);
const bytes=a=>new Uint8Array((a.isInterleavedBufferAttribute?a.data.array:a.array).buffer,(a.isInterleavedBufferAttribute?a.data.array:a.array).byteOffset,(a.isInterleavedBufferAttribute?a.data.array:a.array).byteLength);
const metadata=(geometry,context)=>JSON.stringify({context,groups:geometry.groups,drawRange:geometry.drawRange,precision:geometry.userData.cadCoordinatePrecision,faceGroups:geometry.userData.faceGroups,planarFaces:geometry.userData.planarFaces});
export function captureBodyRenderSource(geometry,context){return {metadata:metadata(geometry,context),attributes:attributes(geometry).map(([name,a])=>({name,itemSize:a.itemSize,normalized:a.normalized,offset:a.offset,stride:a.data?.stride,type:a.array?.constructor.name,data:bytes(a).slice()}))};}
export function canReuseBodyRender(snapshot,geometry,context){
 if(!snapshot||snapshot.metadata!==metadata(geometry,context))return false;
 const current=attributes(geometry);if(current.length!==snapshot.attributes.length)return false;
 for(let i=0;i<current.length;i++){const [name,a]=current[i],old=snapshot.attributes[i],data=bytes(a);if(name!==old.name||a.itemSize!==old.itemSize||a.normalized!==old.normalized||a.offset!==old.offset||a.data?.stride!==old.stride||a.array?.constructor.name!==old.type||data.length!==old.data.length)return false;for(let j=0;j<data.length;j++)if(data[j]!==old.data[j])return false;}
 return true;
}
