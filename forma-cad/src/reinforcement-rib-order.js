import * as R from 'replicad';
const box=s=>{const b=s.boundingBox;try{return b.bounds;}finally{b.delete();}};
const touching=(a,b)=>!a[0].some((v,i)=>v>=b[1][i]-1e-5||a[1][i]<=b[0][i]+1e-5);
export function checkRibRemovalOrder(source,groups,bodies=new Map(),target){
 const shapes=groups.map(g=>R.deserializeShape(g.brep).asShape3D()),fixed=[{name:'本体',shape:source},...[...bodies].filter(([id])=>id!==target).map(([id,shape])=>({name:id,shape}))],rows=[];let budget=4500;
 try{for(const [index,g]of groups.entries()){const blockers=new Set(),obstacles=new Set(),collisions=[];let status='clear',at=null;
  for(const distance of [.05,.25,.5,1,2,3,4,6,8,10,13,16,20,25]){const moved=shapes[index].clone().translate(g.direction.map(v=>v*distance));try{const b=box(moved);for(const o of [...fixed,...shapes.map((shape,i)=>({shape,index:i})).filter(o=>o.index!==index)]){if(!touching(b,box(o.shape)))continue;if(--budget<0){status='unknown';break;}const hit=moved.intersect(o.shape);let intersects;try{intersects=Math.abs(R.measureVolume(hit))>1e-5;}finally{hit.delete();}if(intersects){at??={distance,bounds:b};if(!collisions.some(c=>c.index===o.index&&c.name===o.name))collisions.push({index:o.index,name:o.name,distance,bounds:b});if(o.index===undefined)obstacles.add(o.name);else blockers.add(o.index);}}}finally{moved.delete();}if(status==='unknown')break;}
  rows.push({index,collisions,blockers:[...blockers],obstacles:[...obstacles],status:status==='unknown'?'unknown':obstacles.size||blockers.size?'blocked':'clear',at});
 }
 const remaining=new Set(rows.map(r=>r.index)),order=[];while(remaining.size){const next=rows.find(r=>remaining.has(r.index)&&r.status!=='unknown'&&!r.obstacles.length&&r.blockers.every(i=>!remaining.has(i)));if(!next)break;order.push(next.index);remaining.delete(next.index);}return {rows,order,unresolved:[...remaining],complete:!remaining.size,method:'ordered-native-sampled-pull',note:'切断後の分割片を25 mmまで14位置で確認します。順序を変えても外せない片は未解決として残します。たわみ・工具の動きは計算しません。'};
 }finally{shapes.forEach(s=>s.delete());}
}
