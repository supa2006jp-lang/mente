import {jointFrame,readingsForJoint} from './organic-analysis.js';

// An extra plane acts only on the solid containing the centre of that pin.
// Keep prior projects (a single plain joint object) valid.
export function joints(s){
 const j=s.joint;
 if(!j)return [];
 if(j.more!=null&&(!Array.isArray(j.more)||j.more.length>4))throw Error('B4の分割位置は5か所までです。');
 return [j,...j.more||[]];
}
export function currentJoint(s,t){
 const list=joints(s);
 t.jointIndex=Math.min(Math.max(0,t.jointIndex||0),Math.max(0,list.length-1));
 return list[t.jointIndex];
}
export function removeJoint(s,t){
 const list=joints(s);
 list.splice(t.jointIndex||0,1);
 if(!list.length)delete s.joint;
 else{
  s.joint=list.shift();
  if(list.length)s.joint.more=list;
  else delete s.joint.more;
 }
 currentJoint(s,t);
}
export function newJoint(s,t,p){
 const list=joints(s),a=currentJoint(s,t);
 if(list.length>=5)throw Error('分割位置は5か所までです。');
 const center=p?.slice(0,3)||a.center.slice();
 const idx='XYZ'.indexOf(a.axis);
 if(Math.abs(a.center[idx]-center[idx])<10)center[idx]=a.center[idx]+22;
 (s.joint.more??=[]).push({axis:a.axis,center});
 t.jointIndex=list.length;
}
export function jointPlan(s,mesh){
 const list=joints(s),cells=[{tests:[],pins:[]}],steps=[];
 for(const [i,j] of list.entries()){
  const {idx,center,u}=jointFrame(j);
  const d=j.center[idx],index=cells.findIndex(c=>c.tests.every(test=>test(j.center)));
  if(index<0)throw Error('分割面の上に別のピンを置けません。');
  const cell=cells[index],half=j.center.map((_,k)=>k===idx?10:Math.abs(u.getComponent(k))>.9?4.45:3.25);
  const range=(p,side)=>p.center.map((v,k)=>v+side*p.half[k]);
  const pin={center:center.toArray(),half};
  let error='';
  if(!cell.tests.every(test=>test(range(pin,-1))&&test(range(pin,1)))||
    cell.pins.some(p=>Math.abs(p.center[idx]-d)<p.half[idx]||
     p.center.every((v,k)=>Math.abs(v-pin.center[k])<p.half[k]+half[k])))error='別の分割面やピンに近すぎます。位置を離してください。';
  else if(mesh&&!readingsForJoint(mesh,j))error='穴の周りに厚みが足りません。中心か軸を変えてください。';
  const halves=[-1,1].map(side=>({
   tests:[...cell.tests,p=>side*(p[idx]-d)>=0],
   pins:[pin,...cell.pins.filter(p=>side*(p.center[idx]-d)>0)]
  }));
  cells[index]=halves[0];cells.push(halves[1]);
  steps.push({j,index,error,order:i+1});
 }
 return steps;
}
