import {Quaternion,Vector3} from 'three';
import {side,slide,mirrorRow} from './organic-shapes.js';
import {lineWidths,checkForm} from './organic-clay-forms.js';

const v=a=>new Vector3().fromArray(a);
const xyz=p=>p.slice(0,3);
export const centerOf=f=>f.form==='line'?f.path.reduce((a,p)=>a.map((q,i)=>q+p[i]/f.path.length),[0,0,0]):xyz(f.path[0]);

// Length-weighted fairing. Open strokes keep both endpoints; closed loops
// are periodic. Cap each excursion so that deliberate corners survive.
export function steadyLine(path,amount=48,closed=false){
 if(!amount||path.length<4)return path;
 const w=Math.min(1,Math.max(0,amount/100)),n=path.length;
 const len=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
 let rows=path;
 const gaps=rows.slice(1).map((p,i)=>len(rows[i],p)).sort((a,b)=>a-b);
 const max=Math.max(.001,gaps[Math.floor(gaps.length/2)]*2*w);
 for(let j=0;j<Math.ceil(w*6);j++)rows=rows.map((p,i)=>{
  if(!closed&&(!i||i===n-1))return p;
  const a=rows[(i+n-1)%n],b=rows[(i+1)%n],da=len(p,a),db=len(p,b),u=da/(da+db||1);
  const q=p.map((x,k)=>x+(.25+.55*w)*(a[k]+(b[k]-a[k])*u-x));
  const f=Math.min(1,max/(len(q,path[i])||1));
  return q.map((x,k)=>path[i][k]+f*(x-path[i][k]));
 });
 return rows;
}
export function snapClay(s,p,tolerance,skip=-1){
 let point=xyz(p),anchor,label='';
 if(!(tolerance>0))return {point,label};
 const centers=[...s.blobs||[],...s.points||[],...(s.branches||[]).flatMap(b=>b.points||[])].map(xyz);
 for(const [i,f] of (s.surface||[]).entries()){
  if(i===skip||f.hidden||f.brush!=='form')continue;
  const c=centerOf(f);centers.push(c);
  if(f.mirror)centers.push(mirrorRow(s,c));
 }
 const nearest=centers.map(c=>({c,d:v(c).distanceTo(v(point))})).sort((a,b)=>a.d-b.d)[0];
 if(nearest&&nearest.d<=tolerance)return {point:nearest.c.slice(),label:'部位の中心',anchor:nearest.c};
 const offset=side(s,point);
 if(Math.abs(offset)<=tolerance){
  point=slide(s,point,-offset);label='中心線';
 }
 let gap=tolerance;
 for(const c of centers)if(Math.abs(c[2]-point[2])<=gap){
  gap=Math.abs(c[2]-point[2]);anchor=c;
 }
 if(anchor&&(!label||Math.abs(side(s,[point[0],point[1],anchor[2]]))<1e-5)){
  point[2]=anchor[2];label+=(label?' ＋ ':'')+'同じ高さ';
 }
 return {point,label,anchor};
}

export function transformForm(source,{delta=[0,0,0],axis=[0,0,1],angle=0,scale=1,node=-1,width}={}){
 const f=structuredClone(source),o=v(centerOf(f)),q=new Quaternion().setFromAxisAngle(v(axis).normalize(),angle);
 if(!Number.isFinite(scale)||scale<=0)throw Error('大きさを確認してください。');
 const turn=a=>v(a).applyQuaternion(q).normalize().toArray();
 const d=v(delta);
 f.path=f.path.map((p,i)=>{
  if(node>=0&&node!==i)return p;
  const a=v(p).sub(o).multiplyScalar(scale).applyQuaternion(q).add(o).add(d).toArray();
  return [...a,...turn(p.slice(3))];
 });
 if(f.right)f.right=turn(f.right);
 for(const k of ['radius','radiusY','corner','depth','blend'])if(f[k]!=null)f[k]*=scale;
 if(f.loop)f.loop=f.loop.map(p=>p.map(a=>a*scale));
 if(f.widths)f.widths=f.widths.map(w=>w*scale);
 if(f.form==='line'&&width!=null&&node>=0){
  f.widths=lineWidths(f);f.widths[node]=width;
  f.radius=f.widths[0]/2;f.depth=f.widths.at(-1);
 }
 if(node>=0&&f.form==='line'&&f.path.some((p,i)=>i&&v(p).distanceTo(v(f.path[i-1]))<.02))
  throw Error('隣の点と少し離してください。');
 checkForm(f);
 return f;
}
export function withMidpoint(f,index){
 if(f.form!=='line'||index<0||index+1>=f.path.length||f.path.length>=48)throw Error('線の点は48個までです。');
 const q=structuredClone(f),a=q.path[index],b=q.path[index+1];
 const widths=lineWidths(q);
 q.path.splice(index+1,0,[...a.slice(0,3).map((x,i)=>(x+b[i])/2),...a.slice(3)]);
 widths.splice(index+1,0,(widths[index]+widths[index+1])/2);q.widths=widths;
 return q;
}
export function screenSpace(view){
 const {canvas,camera}=view;
 const scale=()=>canvas.clientWidth*camera.zoom/(camera.right-camera.left);
 const screen=p=>{
  const q=v(p).project(camera);
  return [(1+q.x)*canvas.clientWidth/2,(1-q.y)*canvas.clientHeight/2];
 };
 const vec=(x,y,z)=>new Vector3(x,y,z).applyQuaternion(camera.quaternion);
 return {scale,screen,vec,
  delta:(x,y)=>vec(x/scale(),-y/scale(),0).toArray(),
  event:e=>{const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];}};
}
