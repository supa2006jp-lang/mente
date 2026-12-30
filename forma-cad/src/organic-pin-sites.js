import {Box3,DoubleSide,Ray,Vector3} from 'three';
import {sculptTree} from './sculpt-surface.js';
import {jointFrame} from './organic-analysis.js';
import {joints,jointPlan} from './organic-joints.js';

const rounded=x=>Math.round(x*100)/100;
const unit=i=>new Vector3().setComponent(i,1);
function enlarged(j,wall){
 const {u,center,idx}=jointFrame(j);
 // Full insertion depth, the catches on the sides and the entry chamfer.
 const half=j.center.map((_,i)=>Math.max(i===idx?10:Math.abs(u.getComponent(i))>.9?4.45:3.25,
   wall+(i===idx?9:Math.abs(u.getComponent(i))>.9?3.8:2.72)));
 const r=new Vector3(...half);
 return new Box3(center.clone().sub(r),center.clone().add(r));
}
function crosses(tree,box){
 return tree.shapecast({intersectsBounds:b=>box.intersectsBox(b),intersectsTriangle:t=>box.intersectsTriangle(t)});
}
function clearEnvelope(tree,j,wall){
 const box=enlarged(j,wall),n=unit('XYZ'.indexOf(j.axis));
 const hit=tree.raycastFirst(new Ray(new Vector3(...j.center),n),DoubleSide);
 if(!hit||hit.face.normal.dot(n)<0)return false;
 return !crosses(tree,box);
}
function append(s,candidate){
 const list=joints(s);
 return list.length?{...s.joint,more:[...list.slice(1),candidate]}:candidate;
}
function ringCount(mesh,axis,x){
 // Prefer cut planes that cross a single loop. A cut across two disconnected
 // feet would leave one of the feet without a pin.
 const v=mesh.vertices,t=mesh.triangles,links=new Map();
 function id(i,j){
  const a=3*i,b=3*j,d=(x-v[a+axis])/(v[b+axis]-v[a+axis]);
  const x1=(axis+1)%3,x2=(axis+2)%3;
  return [x1,x2].map(k=>Math.round((v[a+k]+(v[b+k]-v[a+k])*d)*1000)).join('/');
 }
 for(let i=0;i<t.length;i+=3){
  let p;
  for(let k=0;k<3;k++){
   const a=t[i+k],b=t[i+(k+1)%3];
   if((v[a*3+axis]<x)===(v[b*3+axis]<x))continue;
   const q=id(a,b);
   if(p!==undefined){
    if(q!==p){if(!links.has(p))links.set(p,[]);if(!links.has(q))links.set(q,[]);links.get(p).push(q);links.get(q).push(p);}
    break;
   }
   p=q;
  }
 }
 let n=0;
 while(links.size){
  n++;const todo=[links.keys().next().value];
  while(todo.length){const a=todo.pop(),row=links.get(a);if(row){links.delete(a);for(const b of row)todo.push(b);}}
 }
 return n;
}
export function suggestPins(s,mesh,{axis='auto',wall=1.2,point}={}){
 if(!mesh?.triangles?.length)throw Error('プレビューの計算を待ってください。');
 if(joints(s).length>=5)throw Error('B4は5か所までです。');
 if(!(wall>=.6&&wall<=5))throw Error('穴の周囲に残す厚みは0.6〜5 mmです。');
 const tree=sculptTree(mesh),bounds=tree.getBoundingBox(new Box3());
 const mid=bounds.getCenter(new Vector3()).toArray(),size=bounds.getSize(new Vector3()).toArray();
 const axes=axis==='auto'?[2,0,1]:['XYZ'.indexOf(axis)].filter(i=>i>=0);
 const old=joints(s).map(j=>enlarged(j,wall)),rows=[];
 const focus=point||mid,candidates=new Set();
 for(const idx of axes){
  const a=(idx+1)%3,b=(idx+2)%3;
  if(size[idx]<20)continue;
  const columns=[mid,focus,...(s.blobs||[]).slice(0,20).map(p=>p.slice(0,3))];
  for(const p of [-.21,0,.21])for(const q of [-.21,0,.21]){
   const c=mid.slice();c[a]+=p*size[a];c[b]+=q*size[b];columns.push(c);
  }
  const positions=[focus[idx],...Array.from({length:15},(_,i)=>mid[idx]+(i-7)*size[idx]/20)];
  if(idx===2&&s.blobs?.length>=2){
   const [body,head]=s.blobs;
   positions.push((body[2]+head[2])/2);
  }
  for(const x of positions)for(const c of columns){
   const center=c.slice();center[idx]=x;
   const pos=center.map(rounded),key=[idx,...pos].join('/');
   if(candidates.has(key))continue;candidates.add(key);
   if(!bounds.containsPoint(new Vector3(...pos)))continue;
   for(const flip of [false,true]){
    const j={axis:'XYZ'[idx],center:pos,flip};
    const box=enlarged(j,wall);
    if(!bounds.containsBox(box)||old.some(item=>item.intersectsBox(box))||!clearEnvelope(tree,j,wall))continue;
    const plan=jointPlan({joint:append(s,j)});
    if(plan.some(p=>p.error))continue;
    let lo=wall,hi=wall+5;
    for(let i=0;i<5;i++){
     const d=(lo+hi)/2;if(crosses(tree,enlarged(j,d)))hi=d;else lo=d;
    }
    const radius=k=>[-1,1].reduce((u,sign)=>u+(tree.raycastFirst(new Ray(new Vector3(...pos),unit(k).multiplyScalar(sign)),DoubleSide)?.distance||0),0);
    const seam=radius(a)*radius(b)/(size[a]*size[b]);
    const offset=pos.reduce((u,v,k)=>u+Math.abs(focus[k]-v)/size[k]*(k===idx?(point?10:1.65):(point?5:1.9)),0);
    const score=offset+seam*.84+(idx===2?0:.55)-Math.min(3,lo)*.085;
    rows.push({j,score,wall:Math.floor(lo*10)/10,idx});
    break;
   }
  }
 }
 const chosen=[],checked=new Map();
 for(const r of rows.sort((a,b)=>a.score-b.score)){
  const x=r.j.center[r.idx],key=r.idx+'-'+x;
  if(chosen.some(q=>q.idx===r.idx&&Math.abs(q.j.center[r.idx]-x)<size[r.idx]*.085))continue;
  if(!checked.has(key))checked.set(key,ringCount(mesh,r.idx,x));
  if(checked.get(key)!==1&&old.length===0)continue;
  chosen.push(r);if(chosen.length===3)break;
 }
 if(!chosen.length)throw Error('この厚みでB4を入れられる分割位置がありません。軸を「自動」にするか、形を太くしてください。');
 return chosen;
}
export function useSuggestion(s,t,j){
 if(s.articulations?.length)throw Error('可動関節を残す場合は角ピンを使わず、そのまま配置できます。');
 s.joint=append(s,j);t.jointIndex=joints(s).length-1;
}
