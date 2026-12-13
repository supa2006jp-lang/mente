import {Vector3} from 'three';

const vector=p=>new Vector3(...p);
const invalid='角・辺を選ぶには、直線で囲まれた多角形の接触面が必要です。円柱には「自動」を選んでください。';

// Planar contact comes from a clipped mesh. Match its vertices back to
// real straight edges before choosing a direction. In particular a meshed
// cylinder must not acquire a ring of fictitious corners.
function polygonPoints(parts,plane,n){
 const vertices=[];
 for(const part of parts){
  const lines=part.edges;
  try{
   for(const e of lines){
    if(e.geomType!=='LINE')continue;
    const p=e.startPoint,q=e.endPoint;
    try{
     for(const v of [p,q]){
      const point=vector(v.toTuple());
      if(Math.abs(point.dot(n)-plane.offset)<1e-5)vertices.push(point);
     }
    }finally{p.delete();q.delete();}
   }
  }finally{lines.forEach(e=>e.delete());}
 }
 const base=n.clone().multiplyScalar(plane.offset),u=vector(plane.u),v=vector(plane.v);
 const points=plane.outline.map(([a,b])=>{
  const point=base.clone().addScaledVector(u,a).addScaledVector(v,b);
  const match=vertices.find(p=>p.distanceToSquared(point)<1e-8);
  if(!match)throw Error(invalid);
  return match;
 });
 if(points.length<3)throw Error(invalid);
 return points;
}

// Find the area centroid in the contact plane, independent of vertex
// ordering, translation and unequal side lengths.
function centroid(points,n){
 const first=points[0],sum=new Vector3();
 let area=0;
 for(let i=1;i<points.length-1;i++){
  const a=points[i].clone().sub(first),b=points[i+1].clone().sub(first);
  const weight=new Vector3().crossVectors(a,b).dot(n);
  sum.addScaledVector(a.add(b),weight);
  area+=weight;
 }
 if(Math.abs(area)<1e-8)throw Error(invalid);
 return sum.multiplyScalar(1/(3*area)).add(first);
}

export function polygonMount(parts,plane,n,reference,s){
 if(!plane)throw Error(invalid);
 const points=polygonPoints(parts,plane,n),centre=centroid(points,n);
 const right=new Vector3().crossVectors(reference,n);
 const xy=p=>[p.dot(right),p.dot(reference)];
 const relative=p=>p.clone().sub(centre);
 const corners=s.polygonMount==='corner',choices=[];
 for(const [i,a] of points.entries()){
  const b=points[(i+1)%points.length];
  const anchor=corners?a:a.clone().lerp(b,.5);
  const outward=relative(anchor);
  // The axis is tangent to the centre-to-corner radius, or follows the
  // selected edge exactly. Only offer exposed support lines.
  const d=corners?outward:new Vector3().crossVectors(b.clone().sub(a),n);
  if(d.length()<1e-6)continue;
  d.normalize();
  if(d.dot(outward)<0)d.negate();
  if(points.some(p=>p.dot(d)>anchor.dot(d)+1e-5))continue;
  const [x,y]=xy(d),degrees=Math.atan2(-x,y)*180/Math.PI;
  const angle=Math.round((degrees+360)*1e6)%360000000/1e6;
  choices.push({i,anchor,d,angle});
 }
 if(!choices.length)throw Error(invalid);
 choices.sort((a,b)=>a.angle-b.angle);
 const distance=c=>Math.abs((c.angle-s.azimuth+540)%360-180);
 const chosen=choices.reduce((a,b)=>distance(b)<distance(a)-1e-5?b:a);
 const {anchor,d}=chosen;
 return {d,anchor,points,info:{mode:s.polygonMount,angles:choices.map(c=>c.angle),
  selected:choices.indexOf(chosen),indices:choices.map(c=>c.i),outline:points.map(p=>xy(relative(p)))}};
}
