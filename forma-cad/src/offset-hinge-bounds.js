import {ExtendedTriangle} from 'three-mesh-bvh';

// All rotations in the motion scan are around local Z. Both Z and
// distance from the axis are invariant. Keep the bounds conservative:
// the minimum radius is the distance to the projected triangle, not the
// nearest vertex. A projection containing the axis has minimum zero.
function edgeDistanceSq(x,y,u,v){
 const dx=u-x,dy=v-y,d=dx*dx+dy*dy;
 const t=d?Math.max(0,Math.min(1,-(x*dx+y*dy)/d)):0;
 return (x+t*dx)**2+(y+t*dy)**2;
}

function bounds(l,r,b,t,z0,z1,r0,r1,index){
 // The broad phase only rejects separated boxes. Expand each side to
 // cover roundoff in the change of frame, even for large translations.
 const pad=1e-6+64*Number.EPSILON*Math.max(Math.abs(l),Math.abs(r),Math.abs(t),Math.abs(b));
 const w=(r-l)*.5+pad,h=(t-b)*.5+pad;
 return {x:(l+r)*.5,y:(t+b)*.5,w,h,z0,z1,r0:r0-pad,r1:r1+pad,index,size:w+h+z1-z0,children:index<0?[]:null};
}

export function rotationTree(tree,{axisX,height}){
 const {attributes,index}=tree.geometry,v=attributes.position.array,t=index.array;
 const stack=[],nodes=[];
 tree.traverse((depth,leaf,box,offset,count)=>{
  const node=bounds(box[0]-axisX,box[3]-axisX,box[1]-height,box[4]-height,box[2],box[5],Infinity,-Infinity,-1);
  if(depth)stack[depth-1].children.push(node);
  stack[depth]=node;
  nodes.push(node);
  if(!leaf)return;
  for(let k=offset;k<offset+count;k++){
   const i=3*tree.resolveTriangleIndex(k),a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3;
   const ax=v[a]-axisX,ay=v[a+1]-height,bx=v[b]-axisX,by=v[b+1]-height,cx=v[c]-axisX,cy=v[c+1]-height;
   const ab=ax*by-ay*bx,bc=bx*cy-by*cx,ca=cx*ay-cy*ax;
   const min=Math.min(ab,bc,ca)<0&&Math.max(ab,bc,ca)>0?
    Math.min(edgeDistanceSq(ax,ay,bx,by),edgeDistanceSq(bx,by,cx,cy),edgeDistanceSq(cx,cy,ax,ay)):0;
   const max=Math.max(ax*ax+ay*ay,bx*bx+by*by,cx*cx+cy*cy);
   node.children.push(bounds(Math.min(ax,bx,cx),Math.max(ax,bx,cx),Math.min(ay,by,cy),Math.max(ay,by,cy),
    Math.min(v[a+2],v[b+2],v[c+2]),Math.max(v[a+2],v[b+2],v[c+2]),Math.sqrt(min),Math.sqrt(max),i));
  }
 });
 for(let i=nodes.length-1;i>=0;i--){
  const node=nodes[i];
  for(const child of node.children){
   node.r0=Math.min(node.r0,child.r0);
   node.r1=Math.max(node.r1,child.r1);
  }
 }
 return {root:stack[0],v,t};
}

function loadTriangle(triangle,mesh,i){
 const {v,t}=mesh;
 triangle.a.fromArray(v,3*t[i]);
 triangle.b.fromArray(v,3*t[i+1]);
 triangle.c.fromArray(v,3*t[i+2]);
 triangle.needsUpdate=true;
}

export function rotationCast(fixed,moving){
 const left=new ExtendedTriangle(),right=new ExtendedTriangle();
 return (matrix,test)=>{
  const c=matrix.elements[0],s=matrix.elements[1],ac=Math.abs(c),as=Math.abs(s);
  let i=-1,j=-1;
  function visit(a,b){
   if(a.z1<b.z0||b.z1<a.z0||a.r1<b.r0||b.r1<a.r0)return false;
   // Separating axes of the fixed and rotated XY rectangles.
   const dx=b.x*c-b.y*s-a.x,dy=b.x*s+b.y*c-a.y;
   if(Math.abs(dx)>a.w+b.w*ac+b.h*as||Math.abs(dy)>a.h+b.w*as+b.h*ac||
    Math.abs(dx*c+dy*s)>b.w+a.w*ac+a.h*as||Math.abs(dy*c-dx*s)>b.h+a.w*as+a.h*ac)return false;
   if(a.index>=0&&b.index>=0){
    if(i!==a.index)loadTriangle(left,fixed,i=a.index);
    if(j!==b.index){
     loadTriangle(right,moving,j=b.index);
     for(const p of right.points)p.applyMatrix4(matrix);
    }
    return test(left,right);
   }
   if(b.index>=0||a.index<0&&a.size>=b.size){
    for(const child of a.children)if(visit(child,b))return true;
   }else{
    for(const child of b.children)if(visit(a,child))return true;
   }
   return false;
  }
  return visit(fixed.root,moving.root);
 };
}
