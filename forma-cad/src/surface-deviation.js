import * as THREE from 'three';
import {MeshBVH,CENTER} from 'three-mesh-bvh';
const pause=()=>new Promise(r=>setTimeout(r,0));
// Distances to the opposite surface, never vertex-index correspondence.
export async function surfaceDeviation(source,target,{maxFaces=20000,isCurrent=()=>true}={}){
 let treeGeometry;const geometry=source.index?source.toNonIndexed():source.clone();
 try{
  treeGeometry=target.clone();const tree=new MeshBVH(treeGeometry,{indirect:true,strategy:CENTER,targetLeafSize:10}),position=geometry.attributes.position,faces=position.count/3,distances=new Float32Array(faces).fill(NaN),step=Math.max(1,Math.ceil(faces/maxFaces));
  const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),p=new THREE.Vector3(),closest={},pointDistances=new Float32Array(faces*4).fill(NaN);let sampled=0,max=0,sum=0;
  for(let i=0;i<faces;i+=step){
   if(sampled%256===0){await pause();if(!isCurrent())throw Object.assign(Error('表面比較を中止しました。'),{code:'cancelled'});}
   a.fromBufferAttribute(position,i*3);b.fromBufferAttribute(position,i*3+1);c.fromBufferAttribute(position,i*3+2);p.copy(a).add(b).add(c).multiplyScalar(1/3);let d=0;
   let j=0;for(const point of [a,b,c,p]){const hit=tree.closestPointToPoint(point,closest);if(!hit||!Number.isFinite(hit.distance))throw Error('表面の距離を検査できませんでした。');pointDistances[i*4+j++]=hit.distance;d=Math.max(d,hit.distance);}
   distances[i]=d;max=Math.max(max,d);sum+=d;sampled++;
  }
  // Split inspected triangles at their center so unchanged interiors do not
  // inherit the maximum distance of a far-away corner of a large CAD face.
  const positions=new Float32Array((faces+2*sampled)*9),vertexDistances=new Float32Array(positions.length/3).fill(NaN);let cursor=0;
  for(let i=0;i<faces;i++){
   a.fromBufferAttribute(position,i*3);b.fromBufferAttribute(position,i*3+1);c.fromBufferAttribute(position,i*3+2);p.copy(a).add(b).add(c).multiplyScalar(1/3);const points=[a,b,c,p],order=Number.isFinite(distances[i])?[0,1,3,1,2,3,2,0,3]:[0,1,2];
   for(const j of order){points[j].toArray(positions,cursor*3);vertexDistances[cursor++]=pointDistances[i*4+j];}
  }
  geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));geometry.deleteAttribute('normal');geometry.computeVertexNormals();
  return {geometry,distances,vertexDistances,max,mean:sampled?sum/sampled:0,sampled,total:faces};
 }catch(e){geometry.dispose();throw e;}finally{treeGeometry?.dispose();}
}
export function paintDeviation(result,scale,tolerance=.01){
 const colors=new Float32Array(result.vertexDistances.length*3),neutral=new THREE.Color('#aab9c2'),cold=new THREE.Color('#35b8b8'),hot=new THREE.Color('#ef4538'),color=new THREE.Color();
 for(let i=0;i<result.vertexDistances.length;i++){const d=result.vertexDistances[i];if(!Number.isFinite(d))color.set('#6c7184');else if(d<=tolerance)color.copy(neutral);else color.copy(cold).lerp(hot,Math.min(1,d/Math.max(scale,tolerance)));color.toArray(colors,i*3);}
 result.geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
}

export function installSurfaceComparison(dialog,{left,right,items,isCurrent=()=>true}){
 const panel=document.createElement('div');panel.className='surface-comparison';panel.innerHTML='<label><input type="checkbox" data-surface-diff>表面の差を色で表示</label><p data-surface-status role="status"></p><p style="font-size:11px">灰：ほぼ同じ／青緑→赤：差が大きい／紫灰：未検査。各面の頂点と中心から相手側の表面までの距離の目安です。片側だけの部品は追加・削除として表示します。</p>';
 dialog.querySelector('.preview-canvas').after(panel);const toggle=panel.querySelector('input'),status=panel.querySelector('[data-surface-status]');let disposed=false,working=false,results=null;
 const current=()=>!disposed&&dialog.isConnected&&isCurrent();
 function display(){const enabled=toggle.checked&&results;for(const item of items){const r=results?.get(item.side+':'+item.id);item.mesh.geometry=enabled&&r?r.geometry:item.original;item.material.vertexColors=!!(enabled&&r);item.material.color.set(enabled&&r?'#ffffff':dialog.querySelector('[data-highlight]').checked&&item.changed?item.side?'#17a995':'#dd8c45':item.base);item.material.needsUpdate=true;}}
 toggle.onchange=async()=>{
  if(!toggle.checked){display();return;}if(working)return;
  if(!results){working=true;toggle.disabled=true;status.textContent='表面の距離を計算中…';const next=new Map();
   try{for(const item of items){if(!item.changed)continue;const other=(item.side?left:right).get(item.id);if(!other)continue;const result=await surfaceDeviation(item.original,other.geometry,{isCurrent:current});if(!current()){result.geometry.dispose();throw Error('比較を中止しました。');}next.set(item.side+':'+item.id,result);}
    results=next;const values=[...results.values()],max=Math.max(0,...values.map(r=>r.max));for(const r of values)paintDeviation(r,Math.max(.1,max));status.textContent='サンプル最大距離 '+max.toFixed(3)+' mm ／ 検査 '+values.reduce((n,r)=>n+r.sampled,0).toLocaleString()+' / '+values.reduce((n,r)=>n+r.total,0).toLocaleString()+' 面（両方向）。赤の目盛り '+Math.max(.1,max).toFixed(3)+' mm';
   }catch(e){for(const r of next.values())r.geometry.dispose();toggle.checked=false;status.textContent=e.message;}
   finally{working=false;toggle.disabled=false;}
  }if(current())display();
 };
 const refresh=()=>display();dialog.querySelector('[data-highlight]').addEventListener('change',refresh);
 return ()=>{disposed=true;for(const r of results?.values()||[])r.geometry.dispose();};
}
