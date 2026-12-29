import {basisFor,worldPoint} from './frames.js';
import {planeCoordinates} from './regions.js';
import {constraintEquations,solverVertices,constraintEdges,constraintRefs,sketchConstraints,sketchConstraintsEnabled} from './sketch-constraints.js';

const key=ref=>JSON.stringify([ref.featureId,ref.index]);
const full=[[1,0],[0,1]];

// Build an orthonormal basis of the active constraint gradients. Redundant
// constraints must not consume a second degree of freedom.
function addGradient(rows,v){
 let from=v.findIndex(x=>Math.abs(x)>1e-12);
 if(from<0)return;
 for(let pass=0;pass<2;pass++)for(const q of rows){
  let sum=0;
  for(let i=Math.max(from,q.from);i<q.to;i++)sum+=v[i]*q.v[i];
  if(Math.abs(sum)<1e-13)continue;
  for(let i=q.from;i<q.to;i++)v[i]-=sum*q.v[i];
  from=Math.min(from,q.from);
 }
 const n=Math.hypot(...v);
 if(n<1e-8)return;
 let to=v.length;while(to>from&&Math.abs(v[to-1])<1e-13)to--;
 for(let i=from;i<to;i++)v[i]/=n;
 rows.push({v,from,to});
}

// The two local coordinates of one point see a 2x2 submatrix of I-Q'Q.
// Its eigenspace gives all possible instantaneous directions at that point.
function freedom(rows,i){
 let a=1,b=0,c=1;
 for(const {v} of rows){a-=v[i]*v[i];b-=v[i]*v[i+1];c-=v[i+1]*v[i+1];}
 const gap=Math.hypot(a-c,2*b);
 if(a+c+gap<1e-8)return [];
 if(a+c-gap>1e-8)return full;
 const angle=Math.atan2(2*b,a-c)/2;
 return [[Math.cos(angle),Math.sin(angle)]];
}

function analyzeGroup(group,records,byId,nodes){
 const rows=[],size=group.length*2;
 if(size>512)throw Error('拘束の対象を256点までに分けてください。');
 group.forEach((p,i)=>p.slot=i*2);
 function pin(node){
  for(let k=0;k<2;k++){const row=new Float64Array(size);row[node.slot+k]=1;addGradient(rows,row);}
 }
 for(const node of group)if(node.locked)pin(node);
 for(const c of records){
  // The solver holds the reference line rigid when moving a slider or a
  // symmetric point. A slider can still translate along the line.
  if(c.type==='slider'||c.type==='symmetric'){
   const ref=c.axis||c.second;
   const [a,b]=constraintEdges(byId.get(ref.featureId))[ref.index].vertices.map(index=>nodes.get(key({...ref,index})));
   pin(a);pin(b);
   if(c.type==='slider'){
    const point=nodes.get(key(c.first)),row=new Float64Array(size),u=b.p.clone().sub(a.p).normalize();
    row[point.slot]=-u.dot(point.basis.v);row[point.slot+1]=u.dot(point.basis.u);
    addGradient(rows,row);continue;
   }
  }
  for(const {terms} of constraintEquations(c,byId,nodes)){
   const row=new Float64Array(size);
   for(const [p,g] of terms){row[p.slot]+=g.dot(p.basis.u);row[p.slot+1]+=g.dot(p.basis.v);}
   addGradient(rows,row);
  }
 }
 for(const node of group)node.dirs=freedom(rows,node.slot);
 return size-rows.length;
}

export function sketchFreedom(features){
 const byId=new Map(features.filter(f=>f.kind==='sketch').map(f=>[f.id,f]));
 const records=sketchConstraintsEnabled(features)?sketchConstraints(features).filter(c=>c.enabled!==false):[];
 const links=new Map(),nodes=new Map(),groups=new Map(),shapes=[];
 const groupOf=id=>{while(links.has(id))id=links.get(id);return id;};
 const involved=new Set();
 for(const c of records){
  const root=groupOf(c.first.featureId);
  for(const r of constraintRefs(c)){
   involved.add(r.featureId);
   const id=groupOf(r.featureId);
   if(root!==id)links.set(id,root);
  }
 }
 let omitted=0,dof=0;
 for(const f of byId.values()){
  if(f.groupHidden&&!involved.has(f.id))continue;
  const draw=!f.groupHidden&&!f.arc&&!f.textOutline&&['line','rect','polyline','circle','point'].includes(f.profile);
  if(!draw&&!f.groupHidden)omitted++;
  if(!draw&&!involved.has(f.id))continue;
  const ps=solverVertices(f);
  if(!ps?.length){omitted++;continue;}
  const basis=basisFor(f),offset=planeCoordinates(f).offset,locked=!!(f.sketchMirrorLink?.enabled||f.solidBoundaryLink?.enabled||f.offsetLink);
  const points=ps.map((uv,index)=>{
   const ref={featureId:f.id,index},p=worldPoint({...f,offset},uv);
   const node={ref,p,basis,locked,dirs:locked?[]:full};nodes.set(key(ref),node);return node;
  });
  if(involved.has(f.id)){
   const root=groupOf(f.id);
   if(!groups.has(root))groups.set(root,[]);
   groups.get(root).push(...points);
  }else if(!locked)dof+=points.length*2;
  if(draw)shapes.push({id:f.id,points,edges:constraintEdges(f).map(e=>e.vertices),radius:f.profile==='circle'?f.diameter/2:0});
 }
 for(const [root,group] of groups)dof+=analyzeGroup(group,records.filter(c=>groupOf(c.first.featureId)===root),byId,nodes);
 const drawn=shapes.flatMap(s=>s.points);
 return {shapes,dof,omitted,free:drawn.filter(p=>p.dirs.length>0).length,total:drawn.length};
}
