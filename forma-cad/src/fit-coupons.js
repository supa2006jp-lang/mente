import * as R from 'replicad';
import ClipperLib from 'clipper-lib';
import {fuseSolids} from './solid-fuse.js';
export function fitCouponSettings(p){const kind=p.fitKind||'pin',clearances=p.clearances||[.15,.2,.25,.3,.35];if(!['pin','dovetail'].includes(kind)||!Array.isArray(clearances)||!clearances.length||clearances.length>7||clearances.some(c=>!Number.isFinite(c)||c<.05||c>1))throw Error('すき間は0.05〜1 mmを1〜7種類で指定してください');const diameter=p.diameter??6,nozzle=p.nozzle??.6,wall=Math.max(2,nozzle*3);if(!Number.isFinite(diameter)||diameter<3||diameter>12||!Number.isFinite(nozzle)||nozzle<.1||nozzle>1.2)throw Error('径・ノズル寸法を確認してください');return {kind,clearances,diameter,nozzle,wall};}
export function makeFitCoupons(p,onProgress){
 const s=fitCouponSettings(p),owned=[],parts=[],hold=v=>(owned.push(v),v),base=Math.max(2,s.nozzle*3),height=7,pitch=25,pad=22,samples=[];
 const polygon=[[-3,-3],[3,-3],[5,3],[-5,3]],prism=(poly,z,length)=>{const d=R.draw(poly[0]);for(const p of poly.slice(1))d.lineTo(p);return hold(d.close().sketchOnPlane('XY',z).extrude(length));};
 try{for(const [i,c]of s.clearances.entries()){
  onProgress?.({stage:'はめ合いテスト片 '+(i+1)+' / '+s.clearances.length});const x=i*pitch;
  const mark=(shape,y)=>{const bars=[];for(let n=0;n<=i;n++)bars.push(hold(R.makeBox([x+1+n*2.7,y+1,base-.05],[x+2.2+n*2.7,y+4,base+.6])));return hold(fuseSolids([shape,...bars]));};
  const malePad=hold(R.makeBox([x,30,0],[x+pad,30+pad,base])),femalePad=hold(R.makeBox([x,0,0],[x+pad,pad,base]));let male,female;
  if(s.kind==='pin'){const r=s.diameter/2,hole=r+c;male=hold(fuseSolids([malePad,hold(R.makeCylinder(r,height+.05,[x+11,43,base-.05]))]));const sleeve=hold(R.makeCylinder(hole+s.wall,height,[x+11,13,base]));female=hold(fuseSolids([femalePad,sleeve]));female=hold(female.cut(hold(R.makeCylinder(hole,height+.1,[x+11,13,base]))));}
  else{const offset=new ClipperLib.ClipperOffset();offset.AddPath(polygon.map(([X,Y])=>({X:X*1e5,Y:Y*1e5})),ClipperLib.JoinType.jtMiter,ClipperLib.EndType.etClosedPolygon);const paths=[];offset.Execute(paths,c*1e5);if(paths.length!==1)throw Error('蟻継ぎのすき間を計算できません');const hole=paths[0].map(q=>[q.X/1e5+x+11,q.Y/1e5+13]);male=hold(fuseSolids([malePad,prism(polygon.map(([a,b])=>[a+x+11,b+43]),base-.05,height+.05)]));female=hold(fuseSolids([femalePad,hold(R.makeBox([x+4,8,base],[x+18,18,base+height]))]));female=hold(female.cut(prism(hole,base,height+.1)));}
  for(const [role,shape,y]of [['pin',male,30],['socket',female,0]])parts.push({role,key:String(i+1),shape:mark(shape,y).clone()});samples.push({number:i+1,clearance:c,diameter:s.diameter,holeDiameter:s.kind==='pin'?s.diameter+2*c:null});
 }return {parts,analysis:{fitCoupons:{...s,samples,base,height,legend:'突起の本数が試料番号。すき間は片側値です。'}}};}catch(e){parts.forEach(p=>p.shape.delete());throw e;}finally{owned.reverse().forEach(s=>s.delete());}
}
