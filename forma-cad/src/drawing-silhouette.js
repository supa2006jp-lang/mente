import Clipper from 'clipper-lib';
import {Vector3} from 'three';

// Union projected solid faces so overlapping bodies stay filled and through
// holes show the paper wherever no solid lies behind them.
export function drawingSilhouette(mesh,normal,horizontal){
 const right=new Vector3(...horizontal).normalize();
 const down=right.clone().cross(new Vector3(...normal)).normalize();
 const scale=10000;
 const points=[],ids=new Map(),projected=new Uint32Array(mesh.vertices.length/3);
 for(let i=0;i<mesh.vertices.length;i+=3){
  const x=mesh.vertices[i],y=mesh.vertices[i+1],z=mesh.vertices[i+2];
  const X=Math.round(scale*(x*right.x+y*right.y+z*right.z));
  const Y=Math.round(scale*(x*down.x+y*down.y+z*down.z)),key=X+','+Y;
  if(!ids.has(key)){ids.set(key,points.length);points.push({X,Y});}
  projected[i/3]=ids.get(key);
 }
 const clipper=new Clipper.Clipper();
 // Oriented triangle boundaries with opposite directions contribute zero
 // winding on shared edges. Cancel these before Clipper instead of asking it
 // to intersect every interior triangle of every projected screw turn.
 const outgoing=new Array(points.length);
 function edge(a,b){
  const reverse=outgoing[b],i=reverse?.lastIndexOf(a)??-1;
  if(i<0)(outgoing[a]??=[]).push(b);
  else{reverse[i]=reverse.at(-1);reverse.pop();}
 }
 const {triangles}=mesh;
 for(let i=0;i<triangles.length;i+=3){
  const u=projected[triangles[i]],v=projected[triangles[i+1]],w=projected[triangles[i+2]];
  const a=points[u],b=points[v],c=points[w];
  const area=(b.X-a.X)*(c.Y-a.Y)-(b.Y-a.Y)*(c.X-a.X);
  if(area>0){edge(u,v);edge(v,w);edge(w,u);}
  else if(area<0){edge(w,v);edge(v,u);edge(u,w);}
 }
 // The remaining directed graph is balanced. Walk its closed contours,
 // preserving multiplicity and the winding of holes and overlapping bodies.
 for(let start=0;start<outgoing.length;start++)while(outgoing[start]?.length){
  const ring=[];
  let vertex=start;
  do{ring.push(points[vertex]);vertex=outgoing[vertex].pop();}while(vertex!==start);
  clipper.AddPath(ring,Clipper.PolyType.ptSubject,true);
 }
 const rings=[];
 const fill=Clipper.PolyFillType.pftNonZero;
 clipper.Execute(Clipper.ClipType.ctUnion,rings,fill,fill);
 return rings.map(ring=>'M '+ring.map(({X,Y})=>X/scale+' '+Y/scale).join(' L ')+' Z').join(' ');
}
