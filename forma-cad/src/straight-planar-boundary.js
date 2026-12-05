import {cadSubshapes} from './cad-topology.js';

// Edges of a valid chamfer can share a topological vertex while their curve
// endpoints differ within CAD tolerance. The display mesh uses that shared
// vertex. Follow native identity, not a coordinate-distance guess.
function wireVertexPoints(wire){
 const edges=cadSubshapes(wire,'edge'),vertices=[];
 try{
  if(edges.some(edge=>edge.geomType!=='LINE'))return null;
  for(const edge of edges)vertices.push(cadSubshapes(edge,'vertex'));
  if(vertices.length<3||vertices.some(pair=>pair.length!==2))return null;
  const remaining=vertices.slice(),first=remaining.shift(),points=[first[0].asTuple()];let end=first[1];
  while(remaining.length){
   if(end.isSame(first[0]))return null;
   points.push(end.asTuple());
   const matches=remaining.map((pair,i)=>pair.some(v=>v.isSame(end))?i:-1).filter(i=>i>=0);
   if(matches.length!==1)return null;
   const pair=remaining.splice(matches[0],1)[0];end=pair[0].isSame(end)?pair[1]:pair[0];
  }
  return end.isSame(first[0])?points:null;
 }finally{vertices.flat().forEach(vertex=>vertex.delete());edges.forEach(edge=>edge.delete());}
}

export function straightPlanarRings(face){
 if(face.geomType!=='PLANE')return null;
 const outer=face.clone().outerWire(),holes=face.clone().innerWires();
 try{const rings=[outer,...holes].map(wireVertexPoints);return rings.some(r=>!r)?null:rings;}
 finally{outer.delete();holes.forEach(wire=>wire.delete());}
}

export function straightPlanarBoundaryArea(face){
 const rings=straightPlanarRings(face);if(!rings)return null;
 const area=points=>{
  const o=points[0],sum=[0,0,0];
  for(let i=1;i<points.length-1;i++){
   const a=points[i].map((v,j)=>v-o[j]),b=points[i+1].map((v,j)=>v-o[j]);
   sum[0]+=a[1]*b[2]-a[2]*b[1];sum[1]+=a[2]*b[0]-a[0]*b[2];sum[2]+=a[0]*b[1]-a[1]*b[0];
  }
  return Math.hypot(...sum)/2;
 };
 const expected=area(rings[0])-rings.slice(1).reduce((sum,ring)=>sum+area(ring),0);
 return Number.isFinite(expected)&&expected>0?expected:null;
}
