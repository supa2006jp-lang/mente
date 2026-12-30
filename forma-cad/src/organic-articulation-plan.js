import {Box3,DoubleSide,Ray,Vector3} from 'three';
import {sculptTree} from './sculpt-surface.js';
import {mirrorRow} from './organic-shapes.js';

// R16 mannequin dimensions, mm. Ball, seat, throat, reinforced stem,
// socket wall and lip length. Non-stock sizes use the same proportions.
// Retention is at the throat. Never change the male ball to adjust the fit.
export const ballSizes={
 neck:['首',6.7,6.96,6.3929,3.8335,1.9,.55],
 shoulder:['肩',9.1,9.7,9.0217,4.9655,2.03,.55],
 elbow:['肘',9.1,9.7,8.8717,4.2455,2.03,.25],
 wrist:['手首',6.7,7.04,6.4529,3.8335,1.86,.46],
 waist:['腰',13,13.46,12.511,8.9,1.83,1.13],
 hip:['股関節',10.7,11.3,10.3809,5.7735,2.03,1.15],
 knee:['膝',10.7,11.3,10.3909,5.7735,2.03,1.2],
 ankle:['足首',7.9,8.26,7.5773,4.3195,1.85,.87],
};
export const directionLabels=[['z+','上へ ＋Z'],['z-','下へ −Z'],['x+','右へ ＋X'],['x-','左へ −X'],['y+','奥へ ＋Y'],['y-','手前へ −Y']];
export const axisOf=axis=>'xyz'.indexOf(axis[0]);
const snap=x=>Math.round(x*1000)/1000;
const round=p=>p.map(snap);
const plus=(p,n,d)=>p.map((x,i)=>x+n[i]*d);
export function jointName(j){
 if(j.kind==='neck'&&j.tail===true)return 'しっぽ';
 const side=['neck','waist'].includes(j.kind)||!j.center?.[0]?'':j.center[0]>0?' ＋X':' −X';
 return (ballSizes[j.kind]?.[0]||'関節')+side;
}
export function dimensions(j){
 if(!j||!Object.hasOwn(ballSizes,j.kind)||!directionLabels.some(([key])=>key===j.axis))throw Error('関節の種類と球受けの方向を選んでください。');
 const {center,kind,axis,adjust=0,span=[0,0]}=j;
 if(!Array.isArray(center)||center.length!==3||!center.every(x=>Number.isFinite(x)&&Math.abs(x)<10000))
  throw Error('関節の中心位置を確認してください。');
 const [,D,S,M,T,W,L]=ballSizes[kind];
 const {diameter=D,wall=W}=j;
 if(!Number.isFinite(diameter)||diameter<4||diameter>26||!Number.isFinite(wall)||wall<1.2||wall>5)
  throw Error('球径は4〜26 mm、受けの肉厚は1.2〜5 mmです。');
 if(!Number.isFinite(adjust)||Math.abs(adjust)>.35)throw Error('受け口の直径調整は ±0.35 mm までです。');
 const scale=diameter/D,r=diameter/2;
 const seat=diameter+(S-D)*Math.min(1.4,scale)+adjust*.5;
 const mouth=M*scale+adjust;
 if(seat<=diameter+.03||mouth>=diameter-.009||mouth<diameter*.88)
  throw Error('受け口が球を保持できないか、狭すぎます。「標準のきつさ」に戻してください。');
 const stem=j.stem??Math.max(2.6,T*scale);
 if(!Number.isFinite(stem)||stem<2.4||stem>Math.min(mouth-.64,diameter*.8))
  throw Error('根元径は2.4〜'+(Math.floor(Math.min(mouth-.64,diameter*.8)*100)/100)+' mm です。');
 const outer=seat/2+wall,throat=Math.sqrt(seat*seat-mouth*mouth)*.5;
 const minDepth=seat/2+throat+.14,maxDepth=seat/2+throat+Math.max(.9,diameter*.24);
 if(j.depth!=null&&(!Number.isFinite(j.depth)||j.depth<minDepth||j.depth>maxDepth))
  throw Error('受けの深さは '+(Math.ceil(minDepth*100)/100)+'〜'+(Math.floor(maxDepth*100)/100)+' mm です。');
 const lip=j.depth==null?Math.max(.25,L*scale):j.depth-seat/2-throat;
 const edge=throat+lip,depth=seat/2+edge;
 const window=j.window??['shoulder','elbow','hip','knee','ankle'].includes(kind);
 const slits=j.slits??['waist','shoulder','hip'].includes(kind);
 if(typeof window!=='boolean'||typeof slits!=='boolean')throw Error('受けの開口を選び直してください。');
 const minBase=Math.max(r+1.15,edge+Math.max(1.6,stem*.42));
 const swing=window?Math.max(Math.hypot(outer,edge)+1,diameter*(kind==='ankle'?1.06:.965)):minBase;
 const base=j.reach??swing;
 if(!Number.isFinite(base)||base<minBase-.0005||base>minBase+16)
  throw Error('球の中心から根元までは '+(Math.ceil(minBase*100)/100)+'〜'+(Math.floor((minBase+16)*100)/100)+' mm です。');
 const cap=Math.max(window?stem/2+.64:0,r*.38,slits?r*.35+.55:0);
 if(!Array.isArray(span)||span.length!==2||!span.every(x=>Number.isFinite(x)&&x>=0&&x<=10000&&(x===0||x>=outer*2+.1)))
  throw Error('切り出す幅は 0（制限なし）か、受けの外径 '+(outer*2).toFixed(1)+' mm より大きくしてください。');
 const idx=axisOf(axis),a=(idx+1)%3,b=(idx+2)%3;
 const sign=axis[1]==='+'?1:-1,n=[0,0,0];n[idx]=sign;
 let facing=kind==='shoulder'?'z+':kind==='ankle'||kind==='knee'?'y+':'y-';
 if(axisOf(facing)===idx)facing='xyz'[a]+'+';
 if(j.facing!=null)facing=j.facing;
 if(!directionLabels.some(([id])=>id===facing)||axisOf(facing)===idx)throw Error('切り欠きは球受けの軸に直交する向きを選びます。');
 return {center,kind,axis,diameter,seat,mouth,stem,wall,lip,edge,depth,base,cap,window,slits,outer,facing,idx,a,b,n,sign,span};
}
export function inChild(q,p){
 const {idx,sign,center:c,a,b,span}=q;
 return (p[idx]-c[idx])*sign>0&&[a,b].every((k,i)=>!span[i]||Math.abs(p[k]-c[k])<=span[i]/2);
}
export function articulationPlan(s,mesh){
 const rows=s.articulations??[];
 if(!Array.isArray(rows)||rows.length>16)throw Error('可動関節は16か所までです。');
 if(rows.length&&s.joint)throw Error('B4角ピンと可動関節は切り替えて使います。「分割配置」で角ピンを外してください。');
 const plan=[],tree=mesh&&rows.length?sculptTree(mesh):null;
 for(const [i,j] of rows.entries()){
  let q;
  try{q=dimensions(j);}catch(e){throw Error((i+1)+'番　'+e.message);}
  let index=0;
  const {center:c,n,outer,base,seat}=q;
  const name=jointName(j);
  for(const old of plan){
   if(Math.hypot(...old.center.map((x,k)=>x-c[k]))<outer+old.outer+.5)
    throw Error(name+' と '+old.name+' が近すぎます。間隔を広げてください。');
   if(index===old.index&&inChild(old,c))index=old.order;
  }
  if(tree)for(const k of [-1,1]){
   const d=new Vector3(...n).multiplyScalar(k);
   const hit=tree.raycastFirst(new Ray(new Vector3(...c),d),DoubleSide);
   if(!hit||hit.face.normal.dot(d)<0||hit.distance<(k>0?seat/2+.65:base+.65))
    throw Error(name+' の中心か取付先が外側にあります。中心を厚い部分へ移すか、球を小さくしてください。');
  }
  plan.push({...q,index,name,order:i+1,section:String.fromCharCode(i+66)});
 }
 // Later cuts can relocate the male end into a new section.
 for(const q of plan){
  q.parent=q.index;
  for(const p of plan)if(p.order>q.order&&p.index===q.parent&&inChild(p,q.center))q.parent=p.order;
 }
 return plan;
}
export function midSurface(mesh,{point,normal}){
 const tree=sculptTree(mesh),d=new Vector3(...normal).normalize().negate();
 const p=new Vector3(...point).addScaledVector(d,.02);
 const hits=tree.raycast(new Ray(p,d),DoubleSide).sort((a,b)=>a.distance-b.distance);
 const h=hits.find(a=>a.face.normal.dot(d)>0);
 if(hits[0]&&hits[0]!==h&&hits[0].distance>.4)throw Error('この向きには厚みがありません。正面から選んでください。');
 if(!h||h.distance<3)throw Error('厚みを取れません。関節の正面を選んでください。');
 return round(p.addScaledVector(d,(h.distance-.02)*.5).toArray());
}
export function jointSeed(s,mesh,kind,point){
 const box=sculptTree(mesh).getBoundingBox(new Box3()),mid=box.getCenter(new Vector3()).toArray();
 const z=box.getSize(new Vector3()).z;
 const head=s.blobs?.[1],body=s.blobs?.[0];
 const neck=body&&head&&head[2]>body[2]+3;
 const center=point||[...mid.slice(0,2),box.min.z+z*(kind==='neck'?.63:.5)];
 if(!point&&kind==='neck'&&neck)for(let k=0;k<3;k++)center[k]=(head[k]+body[k])/2;
 const axis=kind==='neck'||kind==='waist'?'z+':kind==='shoulder'?'x'+(center[0]>=0?'+':'-'):'z-';
 const item={kind,center:round(center),axis};
 if(['hip','knee','ankle'].includes(kind)&&Math.abs(center[0])>4)item.span=[snap(2*Math.abs(center[0])),0];
 return item;
}
export function mirroredJoint(s,j){
 const pos=mirrorRow(s,j.center);
 if(Math.hypot(...pos.map((x,k)=>x-j.center[k]))<.05)throw Error('対称面上の関節は1個で両側に共通です。');
 const reverse=axis=>{
  const n=[0,0,0];n[axisOf(axis)]=axis[1]==='+'?1:-1;
  const d=mirrorRow(s,plus(j.center,n,1)).map((v,i)=>v-pos[i]);
  const k=d.findIndex(x=>Math.abs(x)>.99999);
  if(k<0||axisOf(axis)!==k)throw Error('軸に平行な対称面を選ぶか、反対側にも関節を追加してください。');
  return 'xyz'[k]+(d[k]>0?'+':'-');
 };
 return {...structuredClone(j),center:round(pos),axis:reverse(j.axis),...(j.facing?{facing:reverse(j.facing)}:{})};
}
