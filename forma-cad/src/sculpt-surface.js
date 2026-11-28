import {BufferGeometry,Float32BufferAttribute,Vector3,Ray,DoubleSide,Matrix4} from 'three';
import {MeshBVH} from 'three-mesh-bvh';
const trees=new WeakMap();
export function sculptTree(mesh){let value=trees.get(mesh.vertices);if(!value){const geometry=new BufferGeometry();geometry.setAttribute('position',new Float32BufferAttribute(mesh.vertices,3));geometry.setIndex(mesh.triangles);value={geometry,tree:new MeshBVH(geometry)};trees.set(mesh.vertices,value);}return value.tree;}
export function visibleSculptPoint(mesh,point,view){
 if(!view)return true;const p=new Vector3(...point),origin=new Vector3(...view.position),direction=view.projection==='orthographic'?new Vector3(...view.direction).normalize():p.clone().sub(origin).normalize();
 if(view.projection==='orthographic')origin.copy(p).addScaledVector(direction,-Math.max(1,p.distanceTo(new Vector3(...view.position)))*2);
 const length=p.distanceTo(origin),hit=sculptTree(mesh).raycastFirst(new Ray(origin,direction),DoubleSide,0,length+1e-3);return !!hit&&hit.distance>=length-Math.max(1e-4,length*1e-6);
}
export function reflectedView(view,axis,offset){if(!view||axis<0)return view;const result=structuredClone(view);result.position[axis]=2*offset-result.position[axis];result.direction[axis]*=-1;return result;}
// Shortest paths along edges exclude nearby sheets connected outside the brush.
export function sculptSurfaceDistances(mesh,neighbors,center,radius){
 const v=mesh.vertices,dist=new Float64Array(v.length/3).fill(Infinity),heap=[];let nearest=Infinity,seed=0;
 const push=(id,d)=>{let i=heap.length;heap.push([id,d]);while(i){const p=(i-1)>>1;if(heap[p][1]<=d)break;heap[i]=heap[p];i=p;}heap[i]=[id,d];};
 const pop=()=>{const first=heap[0],last=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let c=i*2+1;if(c+1<heap.length&&heap[c+1][1]<heap[c][1])c++;if(heap[c][1]>=last[1])break;heap[i]=heap[c];i=c;}heap[i]=last;}return first;};
 for(let i=0;i<dist.length;i++){const d=Math.hypot(...center.map((n,k)=>n-v[i*3+k]));if(d<nearest){nearest=d;seed=i;}}dist[seed]=nearest;push(seed,nearest);
 while(heap.length){const [id,d]=pop();if(d!==dist[id]||d>=radius)continue;for(const j of neighbors[id]){const next=d+Math.hypot(...[0,1,2].map(k=>v[id*3+k]-v[j*3+k]));if(next<radius&&next<dist[j]){dist[j]=next;push(j,next);}}}return dist;
}
export function sculptRegionContains(point,region){const p=new Vector3(...point).applyMatrix4(new Matrix4().fromArray(region.matrix));if(p.z<-1||p.z>1)return false;let inside=false;for(let i=0,j=region.points.length-1;i<region.points.length;j=i++){const a=region.points[i],b=region.points[j];if((a[1]>p.y)!==(b[1]>p.y)&&p.x<(b[0]-a[0])*(p.y-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside;}
export function originalSculptPoints(mesh,reference){if(!reference)throw Error('部分復元には編集開始時の形が必要です。');const tree=sculptTree(reference),p=new Vector3(),result=[],target={};for(let i=0;i<mesh.vertices.length;i+=3){p.fromArray(mesh.vertices,i);const found=tree.closestPointToPoint(p,target);if(!found)throw Error('元の面を見つけられません。');result.push(found.point.x,found.point.y,found.point.z);}return result;}
