import {Box3,Matrix4,Vector3,Vector4} from 'three';

// This is a rejection test only. Near the camera plane, at a degenerate
// bound, or with custom geometry, always leave the exact picker in charge.
const boxes=new WeakMap(),grids=new WeakMap();
const identity=new Matrix4();
function sameView(row,camera,matrix,width,height){
 return row.width===width&&row.height===height&&row.world.equals(matrix)&&
  row.projection.equals(camera.projectionMatrix)&&row.view.equals(camera.matrixWorldInverse);
}
function updateView(row,camera,matrix,width,height){
 row.width=width;row.height=height;
 row.world.copy(matrix);row.projection.copy(camera.projectionMatrix);row.view.copy(camera.matrixWorldInverse);
}
const state=()=>({world:new Matrix4(),view:new Matrix4(),projection:new Matrix4()});
export function nearAttribute(attr,matrix,camera,width,height,x,y,pad){
 if(!attr?.count||!matrix||!camera.projectionMatrix||!camera.matrixWorldInverse)return true;
 let row=boxes.get(attr);
 const version=attr.version??attr.data?.version;
 if(!row||row.vertices!==attr.array||row.version!==version||row.count!==attr.count){
  row={...state(),vertices:attr.array,version,count:attr.count,box:new Box3().setFromBufferAttribute(attr)};
  boxes.set(attr,row);
 }
 if(!sameView(row,camera,matrix,width,height)){
  updateView(row,camera,matrix,width,height);
  const {min,max}=row.box,mvp=new Matrix4().multiplyMatrices(row.projection,row.view).multiply(matrix);
  const q=new Vector4();
  row.all=false;row.left=row.top=Infinity;row.right=row.bottom=-Infinity;
  for(let i=0;i<8;i++){
   q.set((i&1?max:min).x,(i&2?max:min).y,(i&4?max:min).z,1).applyMatrix4(mvp);
   if(q.w<=1e-7||!Number.isFinite(q.x+q.y+q.w)){row.all=true;break;}
   const sx=(q.x/q.w+1)*width*.5,sy=(1-q.y/q.w)*height*.5;
   row.left=Math.min(row.left,sx);row.right=Math.max(row.right,sx);
   row.top=Math.min(row.top,sy);row.bottom=Math.max(row.bottom,sy);
  }
 }
 const reach=pad+.001;
 return row.all||x+reach>=row.left&&x-reach<=row.right&&y+reach>=row.top&&y-reach<=row.bottom;
}

// Input point lists are immutable for one display revision. The grid is
// rebuilt for pan, rotation, depth, zoom, object transforms or canvas resize.
export function nearbyPoints(list,camera,width,height,x,y,radius,matrix=identity){
 if(!list?.length)return [];
 if(list.length<48||!Number.isFinite(radius)||radius>192||!width||!height)return list;
 const step=48;
 let row=grids.get(list);
 if(!row){row=state();grids.set(list,row);}
 if(!sameView(row,camera,matrix,width,height)||row.length!==list.length){
  updateView(row,camera,matrix,width,height);
  const bins=row.bins=new Map(),p=new Vector3();
  row.length=list.length;
  for(let i=0;i<list.length;i++){
   p.fromArray(list[i].point??list[i]).applyMatrix4(matrix).project(camera);
   if(p.z< -1||p.z>1||!Number.isFinite(p.x+p.y))continue;
   const col=Math.floor((1+p.x)*width*.5/step),line=Math.floor((1-p.y)*height*.5/step);
   const key=col+','+line;
   if(!bins.has(key))bins.set(key,[]);
   bins.get(key).push(i);
  }
 }
 const possible=[],reach=radius+.001;
 for(let j=Math.floor((y-reach)/step);j<=Math.floor((y+reach)/step);j++)
  for(let i=Math.floor((x-reach)/step);i<=Math.floor((x+reach)/step);i++){
   const cell=row.bins.get(i+','+j);
   if(cell)for(const index of cell)possible.push(index);
  }
 // Preserve original tie-breaking for coincident points in different cells.
 return possible.sort((a,b)=>a-b).map(i=>list[i]);
}
