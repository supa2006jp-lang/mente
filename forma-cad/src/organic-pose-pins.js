import {Euler,Matrix4,Quaternion,Vector3} from 'three';
import {dimensions,axisOf} from './organic-articulation-plan.js';
import {bentParts,requestPose} from './organic-kit-kinematics.js';

const deg=180/Math.PI,zero=[0,0,0],origin=p=>new Vector3(...p.joint.spec.center);
function axes(part){
 const d=dimensions(part.joint.spec),n=new Vector3(...d.n),b=new Vector3().setComponent(axisOf(d.facing),d.facing[1]==='+'?1:-1);
 return [n.clone().cross(b),b,n];
}
const reflect=v=>new Vector3(-v.x,v.y,v.z);
const rotation=m=>new Quaternion().setFromRotationMatrix(m).normalize();
function localAngles(part,world,parent){
 // The third local axis is reversed so that the frame is right-handed.
 const [a,b,c]=axes(part),basis=rotation(new Matrix4().makeBasis(a,b,c.negate()));
 const q=basis.clone().invert().multiply(parent.clone().invert()).multiply(world).multiply(basis);
 const e=new Euler().setFromQuaternion(q,'XYZ');
 const v=[e.x*deg,e.y*deg,-e.z*deg].map(x=>Math.abs(x)<1e-8?0:Math.max(-90,Math.min(90,x)));
 if([e.x,e.y,e.z].some(x=>Math.abs(x)*deg>90.000001))return;
 return v;
}

export function mirroredPose(parts,pose,feet){
 const items=parts.filter(p=>p.joint),swap=new Map([['main','main']]);
 const angles={},source=requestPose(pose.angles,parts);
 for(const part of items){
  const c=reflect(origin(part)),n=reflect(axes(part)[2]);
  const matches=items.filter(q=>q.joint.spec.kind===part.joint.spec.kind&&
   origin(q).distanceTo(c)<.001&&n.equals(axes(q)[2]));
  if(matches.length!==1)throw Error('「'+part.name+'」と左右対称の関節がありません。中心位置と軸の向きを確認してください。');
  swap.set(part.key,matches[0].key);
 }
 for(const part of items){
  const other=items.find(q=>q.key===swap.get(part.key));
  if(swap.get(other.key)!==part.key||swap.get(part.joint.parent)!==other.joint.parent)
   throw Error('左右の関節のつながりが異なります。');
  const input=source[part.key]||zero,b=axes(other);
  // Rotations are axial vectors. Under a reflection H their axes map to
  // -H(axis), including the twist and any self-mapped waist/neck.
  const dots=axes(part).map((v,i)=>-reflect(v).dot(b[i]));
  if(dots.every(x=>Math.abs(x)===1)){
   angles[other.key]=input.map((v,i)=>dots[i]*v||0);
  }else{
   const local={...part,joint:{...part.joint,parent:'main'}};
   const h=new Matrix4().makeScale(-1,1,1),m=bentParts([local],source)[0];
   const out=localAngles(other,rotation(h.clone().multiply(m).multiply(h)),new Quaternion());
   if(!out)throw Error('反転後の角度が可動域を超えます。');
   angles[other.key]=out;
  }
 }
 const p={...pose,angles,joint:swap.get(pose.joint)||pose.joint,pinned:pinKeys(parts,pose.pinned).map(k=>swap.get(k))};
 if(pose.lock&&feet){
  const next=feet.solve(angles,pose.lower,pose.limits);
  if(!samePose(parts,p,next,parts.filter(q=>feet.keys.has(q.key)).map(q=>q.key)))throw Error('足裏固定を解除してから反転してください。');
  Object.assign(p,next);
 }
 return p;
}
export function pinKeys(parts,keys=[]){
 if(!Array.isArray(keys)||keys.length>parts.length||keys.some(k=>!parts.some(q=>q.joint&&q.key===k)))throw Error('固定する部位を確認してください。');
 return [...new Set(keys)];
}
const sameFrame=(a,b)=>a.elements.every((v,i)=>Math.abs(v-b.elements[i])<1e-5);
export function samePose(parts,from,to,keys){
 const a=bentParts(parts,from.angles,from.lower),b=bentParts(parts,to.angles,to.lower);
 return keys.every(k=>{const i=parts.findIndex(q=>q.key===k);return i>=0&&sameFrame(a[i],b[i]);});
}
export function pinChain(parts,key){
 const end=parts.find(p=>p.key===key),mid=parts.find(p=>p.key===end?.joint?.parent);
 const top=parts.find(p=>p.key===mid?.joint?.parent);
 const link=[top,mid,end].map(p=>p?.joint?.spec.kind).join('/');
 if(['shoulder/elbow/wrist','shoulder/elbow/ankle','hip/knee/ankle'].includes(link))return [top,mid,end];
 return [end];
}

// A wrist or sole is a rigid anchor in world coordinates. Intersect the
// two spheres swept by the upper and lower limb and choose the point on
// the elbow/knee circle closest to the previous bend. Roll is transported
// by a shortest rotation. The end joint cancels both rotations exactly.
function anchoredLimb(chain,index,before,after,prior,sign){
 const [a,b,c]=chain.map(origin),[top,mid,end]=chain;
 const [A,B,C]=chain.map(p=>before[index.get(p.key)]);
 const parent=after[index.get(top.joint.parent)];
 if(!parent)return;
 const s=a.clone().applyMatrix4(parent),t=c.clone().applyMatrix4(C);
 const dir=t.clone().sub(s),d=dir.length(),l=a.distanceTo(b),r=b.distanceTo(c);
 if(Math.min(d,l,r)<.00001||d>l+r+1e-7||d<Math.abs(l-r)-1e-7)return;
 dir.normalize();
 const x=(d*d+l*l-r*r)/(2*d),h=Math.sqrt(Math.max(0,l*l-x*x));
 const center=s.clone().addScaledVector(dir,x);
 const pole=b.clone().applyMatrix4(A).sub(center).projectOnPlane(dir);
 if(pole.lengthSq()<1e-9)pole.copy(axes(mid)[0]).transformDirection(A).cross(dir).negate();
 if(pole.lengthSq()<1e-9)pole.copy(axes(mid)[1]).transformDirection(A).cross(dir);
 if(pole.lengthSq()<1e-9)return;
 pole.normalize();
 const rotate=(m,u,v,from,to)=>{
  const old=v.clone().sub(u).transformDirection(m),next=to.clone().sub(from).normalize();
  return new Quaternion().setFromUnitVectors(old,next).multiply(rotation(m));
 };
 let best;
 for(const flip of [1,-1]){
  const bend=center.clone().addScaledVector(pole,h*flip);
  const u=rotate(A,a,b,s,bend),v=rotate(B,b,c,bend,t);
  const result=[localAngles(top,u,rotation(parent)),localAngles(mid,v,u),localAngles(end,rotation(C),v)];
  if(result.some(q=>!q)||sign&&result[1][0]*sign<-.00001)continue;
  const score=result.reduce((sum,row,i)=>sum+row.reduce((s,y,j)=>s+(y-(prior[chain[i].key]||zero)[j])**2,0),0);
  if(!best||score<best.score)best={result,score};
 }
 return best?.result;
}

// Place the entire terminal piece on a reference plane, using the same
// two-link geometry, axis order and pole rules as a fixed wrist or sole.
export function targetLimb(parts,chain,pose,matrices,goal){
 const idx=new Map(parts.map((p,i)=>[p.key,i])),before=matrices.slice();
 before[idx.get(chain[2].key)]=goal;
 const result=anchoredLimb(chain,idx,before,matrices,pose.angles,pose.limits?.[chain[1].key]);
 if(!result)return;
 const angles={...pose.angles};
 chain.forEach((p,i)=>{angles[p.key]=result[i];});
 return {...pose,angles};
}

export function pinPose(parts,from,to,keys=from.pinned){
 const pinned=pinKeys(parts,keys);
 if(!pinned.length)return to;
 const angles={...to.angles},index=new Map(parts.map((q,i)=>[q.key,i]));
 const before=bentParts(parts,from.angles,from.lower);
 let after=bentParts(parts,angles,to.lower);
 const fail=k=>{throw Error('「'+parts[index.get(k)].name+'」を固定できる範囲を超えます。動きを小さくするか、固定を解除してください。');};
 for(const key of pinned){
  const i=index.get(key);if(sameFrame(before[i],after[i]))continue;
  const chain=pinChain(parts,key);
  if(chain.length!==3)continue;
  const result=anchoredLimb(chain,index,before,after,from.angles,from.limits?.[chain[1].key]);
  if(!result)fail(key);
  chain.forEach((p,i)=>{angles[p.key]=result[i];});
  after=bentParts(parts,angles,to.lower);
 }
 for(const key of pinned){
  const i=index.get(key);if(!sameFrame(before[i],after[i]))fail(key);
 }
 return {...to,angles,pinned};
}

export function pinPanel(node,parts,read,set){
 const rows=parts.filter(p=>p.joint);
 node.innerHTML='<strong>部位を固定</strong><p>今の位置と向きを保ちます。手首や足首を固定したら、腰の位置やほかの関節を動かしてください。</p>'+
  '<div class="om-options"><button type="button" data-pin-set="wrist">両手</button><button type="button" data-pin-set="ankle">足先すべて</button>'+
  '<button type="button" data-pin-set="clear">固定解除</button></div><small data-pin-count></small><div data-pins></div>'+
  '<small>手足は肘・膝の曲げを自動調整します。腕を伸ばしきると届かない場合があります。その他の部位は位置を保てる姿勢だけに動かせます。印刷用の固定は「部分可動・色付き3MF」で選びます。</small>';
 const box=node.querySelector('[data-pins]'),checks=[];
 const value=()=>{
  const p=read();return new Set([...(p.pinned||[]),...rows.filter(q=>p.lock&&q.joint.spec.kind==='ankle').map(q=>q.key)]);
 };
 for(const p of rows){
  const label=document.createElement('label'),c=document.createElement('input');
  label.className='om-option';c.type='checkbox';c.dataset.pin=p.key;
  c.onchange=()=>{const a=value();if(c.checked)a.add(p.key);else a.delete(p.key);set([...a]);};
  label.append(c,p.name);box.append(label);checks.push(c);
 }
 for(const b of node.querySelectorAll('[data-pin-set]')){
  const kind=b.dataset.pinSet,subset=rows.filter(p=>p.joint.spec.kind===kind);
  if(kind!=='clear'&&!subset.length)b.hidden=true;
  if(kind==='wrist'&&subset.length!==2)b.textContent='手先すべて';
  b.onclick=()=>set(kind==='clear'?[]:[...new Set([...value(),...subset.map(p=>p.key)])]);
 }
 const update=()=>{
  if(node.hidden)return;
  const a=value();
  for(const c of checks)c.checked=a.has(c.dataset.pin);
  node.querySelector('[data-pin-count]').textContent=a.size?'固定中　'+a.size+'か所':'固定する部位を選んでください。';
 };
 return {open:update,update};
}
