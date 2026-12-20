import {coverDefaults} from './snap-lid-fields.js';

// Saved hinges may predate explicit pin and wall dimensions. These are
// replay values only, not a selectable size for new hinges.
export const legacyHingeSize={pinDiameter:2.6,wall:1.2};

// Local X is normal to the contact plane, Y points out of the side wall
// and Z runs along the hinge. Dimensions in mm include the surface gap.
export const hingeDefaults={
 profile:'round',sides:6,...legacyHingeSize,clearance:.35,axialClearance:.30,
 length:0,offset:0,position:0,azimuth:0,printPose:true,recess:true,rootFillet:0,embedPercent:0,polygonMount:'auto',
 autoEmbed:false,autoRelief:false,coverAutoFit:true,coverSupportless:true,
 hingeCount:1,hingePitch:0,hingeDetent:false,detentStep:45,detentStrength:'standard',
 bodyMode:'container',bodyWall:2,mount:'side',bedEnd:'nearest',extensionMode:'single',
 cover:false,...coverDefaults,
 retention:'standard',reinforce:false,latch:false,latchMode:'single',latchWidth:0,latchArmThickness:1.8,
 latchGrip:false,latchReinforce:false,roundEdges:false,lidGuide:false,guideClearance:.22
};
export const latchEngagements={shallow:1.46,standard:1.96,deep:2.46};
export const detentDepths={light:.35,standard:.50,firm:.65};
export const detentSteps=[45,60,90];
export const retentionSteps={standard:.32,firm:.48,strong:.64};
// Implicit dimensions stay unchanged for old projects. The workshop
// writes explicit sizes without scaling the fit or container walls.
export const hingeSizes={
 standard:{pinDiameter:3.9,wall:2.5},
 large:{pinDiameter:5.2,wall:3.5}
};

export function hingeDimensions(input){
 const s={...hingeDefaults,...input};
 // Bevels and relief apply only to covers. Keep an explicit relief-only request.
 if(input?.coverAutoFit===undefined&&(!s.cover||s.autoRelief))s.coverAutoFit=false;
 if(typeof s.autoEmbed!=='boolean'||typeof s.autoRelief!=='boolean')throw Error('埋め込みと干渉の自動設定を確認してください');
 if(typeof s.cover!=='boolean'||s.cover&&s.bodyMode!=='container')throw Error('被せ蓋を作るには「入れ物」を選んでください');
 if(typeof s.coverAutoFit!=='boolean'||s.coverAutoFit&&!s.cover)throw Error('開閉時の自動修正は被せ蓋で使用してください。');
 if(typeof s.coverSupportless!=='boolean')throw Error('横倒しサポートレス加工の設定を確認してください。');
 if(s.cover)s.bodyWall=s.coverBodyWall;
 if(s.openAngle!==undefined&&(!Number.isFinite(s.openAngle)||s.openAngle<0||s.openAngle>180))
  throw Error('ふたの角度は 0～180° で指定してください');
 if(![1,2,3].includes(s.hingeCount))throw Error('ヒンジの個数は 1～3 個です');
 if(!Number.isFinite(s.hingePitch)||s.hingePitch<0||s.hingePitch>10000)throw Error('ヒンジの中心間隔は 0（自動）または正の数で指定してください');
 if(typeof s.hingeDetent!=='boolean')throw Error('クリック式の設定を確認してください');
 if(s.hingeDetent){
  if(s.mount!=='side')throw Error('クリック式は「横へ延長・横倒し」を選んでください。ばねを軸受けの端に作ります。');
  if(!detentSteps.includes(s.detentStep)||!Object.hasOwn(detentDepths,s.detentStrength))throw Error('クリックの間隔と強さを選び直してください');
  if(s.openAngle!==undefined&&s.openAngle%s.detentStep!==0)throw Error('クリック式は '+s.detentStep+'° 刻みで作成してください。');
 }
 if(!Object.hasOwn(retentionSteps,s.retention))throw Error('抜け止めの強さを選び直してください');
 if(typeof s.reinforce!=='boolean'||typeof s.latch!=='boolean')throw Error('根元補強とふたのロックを確認してください');
 if(s.latch&&s.bodyMode!=='container')throw Error('ふたのロックを付けるには「入れ物」を選んでください');
 if(s.latch&&!['single','symmetric'].includes(s.latchMode))throw Error('ロックの配置を選び直してください');
 if(s.latch&&s.latchMode==='symmetric'&&(!Number.isFinite(s.latchWidth)||s.latchWidth!==0&&s.latchWidth<6))
  throw Error('爪の幅は 0（自動）または 6 mm 以上で指定してください');
 if(s.latch&&(!Number.isFinite(s.latchArmThickness)||s.latchArmThickness<1.2||s.latchArmThickness>2.4))
  throw Error('ロックの腕厚は 1.2～2.4 mm で指定してください');
 for(const key of ['latchGrip','latchReinforce','roundEdges','lidGuide'])
  if(typeof s[key]!=='boolean')throw Error('爪・位置決め・丸みの設定を確認してください');
 if(s.latch&&s.latchEngagement!==undefined&&(!Number.isFinite(s.latchEngagement)||s.latchEngagement<.6||s.latchEngagement>3))
  throw Error('爪の掛かりは 0.60～3.00 mm で指定してください');
 if(s.lidGuide&&s.bodyMode!=='container')throw Error('ふたの位置決めには「入れ物」を選んでください');
 if(s.lidGuide&&(!Number.isFinite(s.guideClearance)||s.guideClearance<.2||s.guideClearance>.5))
  throw Error('位置決めの片側すき間は 0.20～0.50 mm で指定してください');
 if(!['auto','edge','corner'].includes(s.polygonMount))throw Error('多角形の取付位置を選び直してください');
 if(!['side','flat'].includes(s.mount)||!['nearest','negative','positive'].includes(s.bedEnd))throw Error('ヒンジの延長方向と接地する端を選び直してください');
 if(!['single','symmetric','center'].includes(s.extensionMode))throw Error('ヒンジの延ばし方を選び直してください');
 if(s.extensionMode==='center'&&(s.mount!=='side'||s.hingeCount!==1||s.position!==0))
  throw Error('「中央のみ」は横倒しで1個、軸方向の移動は 0 mm にしてください。');
 if(!['container','keep'].includes(s.bodyMode))throw Error('本体の加工を選び直してください');
 if(s.bodyMode!=='keep'&&(!Number.isFinite(s.bodyWall)||s.bodyWall<.1||s.bodyWall>1000))throw Error('本体の壁厚は 0.1〜1000 mm で指定してください');
 for(const [key,label,min,max] of [
  ['pinDiameter','軸の根元径',2.2,12],['wall','肉厚',.9,6],['clearance','すき間',.2,.65],
  ['axialClearance','軸方向の片側すき間',.2,.65],
  ['rootFillet','取付板の根元R',0,5],['embedPercent','ヒンジの埋め込み量（％）',0,100],['length','ヒンジの長さ',0,250],['offset','追加オフセット',0,15],
  ['position','軸方向の移動',-10000,10000],['azimuth','取付方向',-360,360]
 ])if(!Number.isFinite(s[key])||s[key]<min||s[key]>max)throw Error(label+'は '+min+'〜'+max+' の範囲で指定してください');
 if(!['round','polygon'].includes(s.profile)||![4,6,8,10,12].includes(s.sides)||typeof s.printPose!=='boolean'||typeof s.recess!=='boolean')throw Error('断面・辺数と印刷向きを確認してください');
 const gap=s.clearance,pin=s.pinDiameter/2,tip=.08;
 const axial=s.legacyHingeFit?gap:s.axialClearance;
 const endGap=s.mount==='flat'?Math.max(gap,axial):gap;
 if(pin-tip-2*gap<.2)throw Error('軸が抜けやすい寸法です。軸の根元径を大きくするか、すき間を小さくしてください');
 // Two opposing 45° stub axles leave no unsupported bridge across the
 // knuckles. Offset the *normal* of the conical bearing by the requested gap.
 const mouth=pin+(Math.SQRT2-1)*gap,flat=mouth+s.wall;
 const endMin=Math.max(1.8,s.wall*1.5),middleMin=2*mouth+s.wall;
 const minLength=Math.max(s.hingeDetent?22:0,Math.ceil((endMin*2+2*endGap+middleMin)*10)/10);
 let arc=true,points=[[flat/Math.SQRT2,-flat/Math.SQRT2],[-flat,0]];
 let radius=flat,halfWidth=flat,halfHeight=flat;
 if(s.profile==='polygon'){
  arc=false;
  radius=flat/Math.cos(Math.PI/s.sides);
  // A flat crown keeps the height equal to the circular version.
  const vertices=Array.from({length:s.sides},(_,i)=>{
   const a=Math.PI/2+(i+.5)*2*Math.PI/s.sides;
   return [radius*Math.cos(a),radius*Math.sin(a)];
  });
  halfWidth=Math.max(...vertices.map(([x])=>x));
  const extent=Math.max(...vertices.map(([x,y])=>x-y));
  const start=vertices.findIndex(([x,y])=>Math.abs(x-y-extent)<1e-7&&x>0);
  points=[];
  for(let j=0;j<s.sides;j++){
   const pt=vertices[(start+j)%s.sides];
   points.push(pt);
   if(Math.abs(pt[0]+halfWidth)<1e-7)break;
  }
 }
 // For a left-hand knuckle x-y is maximised where the ramp meets the
 // outside profile. This is the lowest possible axis with a 1:1 ramp.
 const ramp=points[0][0]-points[0][1];
 return {...s,detentDepth:detentDepths[s.detentStrength],overlap:retentionSteps[s.retention],gap,axial,endGap,pin,tip,mouth,flat,radius,arc,points,halfHeight,halfWidth,ramp,minLength,middleMin,endMin};
}
