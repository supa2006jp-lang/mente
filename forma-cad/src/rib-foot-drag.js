import * as THREE from 'three';
export function footDragLength(raw,max=30){return Math.min(max,Math.max(0,raw<.5?0:Math.max(1,Math.round(raw*10)/10)));}
// Project the extension axis into screen space: this also works in a top view.
export function footScreenAxis(camera,rect,point,direction){
 const a=new THREE.Vector3(...point).project(camera),b=new THREE.Vector3(point[0]+direction[0],point[1]+direction[1],point[2]).project(camera),x=(b.x-a.x)*rect.width/2,y=-(b.y-a.y)*rect.height/2,n=x*x+y*y;return n>.04?{x,y,n}:null;
}
export function footLengthFromPointer(start,axis,dx,dy,max){return footDragLength(start+(dx*axis.x+dy*axis.y)/axis.n,max);}
