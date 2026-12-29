import {Vector3} from 'three';
const good=n=>Number.isFinite(n)&&Math.abs(n)<=1e5;
export function gasketPlan(spec){
 const {shape,normal,center,span,rise,corner,cord,squeeze,width,floor,turn,dx,dy}=spec;
 if(!['ring','roundBox'].includes(shape)||![normal,center].every(p=>Array.isArray(p)&&p.length===3&&p.every(good))||
   ![span,rise,corner,cord,squeeze,width,floor,turn,dx,dy].every(good)||Math.abs(Math.hypot(...normal)-1)>1e-5)
  throw Error('平面と中心位置を指定してください。');
 if(cord<.1||cord>100||squeeze<0||squeeze>60||width<.1||floor<.05||span>1e4||rise>1e4)throw Error('線径、つぶし率、溝幅、底に残す厚みを確認してください。');
 const ring=shape==='ring',r=ring?span/2:corner,h=ring?span:rise;
 if(Math.min(span,h)<=width+.02||r<=width/2+.01||!ring&&r>=Math.min(span,h)/2-.001)
  throw Error('中心線の角丸半径は溝幅の半分より大きく、短辺の半分より小さくしてください。円形は中心径を溝幅より大きくします。');
 const length=2*(span+h-4*r)+2*Math.PI*r,depth=cord*(1-squeeze/100),fill=Math.PI*cord**2/(4*width*depth);
 const n=new Vector3(...normal).normalize(),u=Math.abs(n.x)>.92?new Vector3(0,1,0):new Vector3(1,0,0);
 u.addScaledVector(n,-n.dot(u)).normalize().applyAxisAngle(n,turn*Math.PI/180);
 const v=n.clone().cross(u);
 const origin=new Vector3(...center).addScaledVector(u,dx).addScaledVector(v,dy);
 return {ring,span,h,r,width,depth,length,fill,volume:length*width*depth,origin:origin.toArray(),u:u.toArray(),v:v.toArray(),n:n.toArray()};
}
