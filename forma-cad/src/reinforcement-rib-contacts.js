import {resolveRibProtectedFaces} from './reinforcement-rib-protection.js';
export function preferredRibContacts(source,p,anchor){
 if(!p.preferredContacts.length)return [];
 let faces;try{faces=resolveRibProtectedFaces(source,p.preferredContacts);}catch{throw Error('接続指定の面を特定できません。形状が変わった場合は面の中央付近を選び直してください。');}finally{faces?.forEach(f=>f.delete());}
 return p.preferredContacts.map((ref,index)=>{const angle=-p.direction*Math.PI/180,dx=ref.point[0]-anchor[0],dy=ref.point[1]-anchor[1],x=dx*Math.cos(angle)-dy*Math.sin(angle),y=dx*Math.sin(angle)+dy*Math.cos(angle),nx=ref.normal[0]*Math.cos(angle)-ref.normal[1]*Math.sin(angle),ny=ref.normal[0]*Math.sin(angle)+ref.normal[1]*Math.cos(angle),dots=[nx,ny,-nx,-ny],side=dots.slice(0,p.sides).indexOf(Math.max(...dots.slice(0,p.sides)));
  if(Math.hypot(nx,ny)<.7||dots[side]<.5)throw Error('接続指定 '+(index+1)+'：選んだ側面へ現在の支持方向から届きません。支持側の数・向きを変えるか横向きの面を指定してください。');
  const a=side*Math.PI/2,radial=x*Math.cos(a)+y*Math.sin(a),tangent=-x*Math.sin(a)+y*Math.cos(a),raw=ref.point[2]-anchor[2]-p.tabHeight/2,z=p.sizing==='print'?Math.round((raw+anchor[2])/p.layerHeight)*p.layerHeight-anchor[2]:raw;
  return {index,side,radial,tangent,z,point:ref.point};
 });
}
