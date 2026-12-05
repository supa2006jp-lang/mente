export const ratchetNumbers={
 wheelDiameter:{label:'爪車の外径 (mm)',value:40,min:24,max:120},
 teeth:{label:'歯数',value:16,min:6,max:60,step:1},
 thickness:{label:'爪車の厚み (mm)',value:5,min:2.5,max:20},
 shaftDiameter:{label:'支軸の直径 (mm)',value:5,min:3,max:25},
 toothDepth:{label:'歯の深さ (mm)',value:1.8,min:.8,max:5},
 springThickness:{label:'ばね爪の厚み (mm)',value:1.4,min:.8,max:3},
 clearance:{label:'片側のすき間 (mm)',value:.3,min:.1,max:.8}
};

export const ratchetPreload={label:'押し付け量 (mm)',value:.6,min:0,max:1.5};
export const ratchetEndNumbers={
 capThickness:{label:'蓋の厚み (mm)',value:2,min:.8,max:10},
 postDiameter:{label:'円柱の直径 (mm)',value:8,min:2,max:120},
 postLength:{label:'円柱の長さ (mm)',value:10,min:1,max:120}
};

function numberValue(input,key,field){
 const value=input[key]===undefined?field.value:input[key];
 if(!Number.isFinite(value)||value<field.min||value>field.max||(field.step===1&&!Number.isInteger(value)))throw Error(field.label+' は '+field.min+'〜'+field.max+(field.step===1?' の整数で':' の範囲で')+'指定してください');
 return value;
}

function endDimensions(d){
 const capSide=d.capSide===undefined?'none':d.capSide,postSide=d.postSide===undefined?'none':d.postSide;
 if(![capSide,postSide].every(side=>['none','pawl','teeth'].includes(side)))throw Error('円形の蓋と中心円柱の取付側を選び直してください');
 const wheelSide=d.pawlSide==='inside'?'pawl':'teeth';
 const owner=side=>side==='none'?null:side===wheelSide?'wheel':'frame';
 const capOwner=owner(capSide),postOwner=owner(postSide);
 const capThickness=capOwner?numberValue(d,'capThickness',ratchetEndNumbers.capThickness):0;
 const postDiameter=postOwner?numberValue(d,'postDiameter',ratchetEndNumbers.postDiameter):0;
 const postLength=postOwner?numberValue(d,'postLength',ratchetEndNumbers.postLength):0;
 if(postDiameter>2*d.outer)throw Error('円柱の直径は外枠の外径以下にしてください');
 const postRadius=postDiameter/2;
 const wheelEndRadius=Math.max(capOwner==='wheel'?d.outer:0,postOwner==='wheel'?postRadius:0);
 // The central cap clears the tip of the original pin. A frame-mounted spring also needs clearance above its back cover.
 const pinProjection=.6,pinTop=d.seat+d.thickness+pinProjection;
 const wheelGap=pinProjection+d.clearance,frameGap=capOwner==='frame'&&d.pawlSide==='outside'?d.clearance:0;
 const neckRadius=d.pawlSide==='inside'?d.hub-.3:d.bearing+.4;
 return {...d,capSide,postSide,capOwner,postOwner,capThickness,postDiameter,postRadius,postLength,
  pinTop,wheelGap,frameGap,neckRadius,printOffset:Math.max(d.printOffset,d.outer+wheelEndRadius+5)};
}

export function ratchetBodyNames(spec,previous){
 const labels=side=>side==='inside'?['中心ハブ（ばね爪）','内歯リング（支軸付き）']:['爪車','外枠（ばね爪・支軸）'];
 const oldLabels=labels(previous?.spec?.pawlSide),names={...previous?.bodyNames};
 labels(spec.pawlSide).forEach((label,i)=>{
  const id=i?spec.id+'-frame':spec.id;
  if(!names[id]||names[id]===oldLabels[i])names[id]=label;
 });
 return names;
}

export function ratchetDimensions(input={}){
 // Saved features written before pawlSide existed have a toothed central wheel.
 const p={mode:'ratchet',direction:'cw',layout:'assembled',pawlSide:'outside',...input};
 if(!['inside','outside'].includes(p.pawlSide))throw Error('ばね爪の位置を選び直してください');
 if(!['ratchet','detent'].includes(p.mode)||!['cw','ccw'].includes(p.direction)||!['assembled','print'].includes(p.layout))throw Error('機構・回転方向・配置を選び直してください');
 for(const [key,field] of Object.entries(ratchetNumbers))p[key]=numberValue(input,key,field);
 const inside=p.pawlSide==='inside',radius=p.wheelDiameter/2,pitch=2*Math.PI/p.teeth;
 const valleyRadius=radius-Math.max(2.4,p.springThickness*1.6);
 const root=(inside?valleyRadius:radius)-p.toothDepth;
 if(root*pitch<3||p.toothDepth>Math.min(radius*.24,root*pitch*.48))throw Error('歯が詰まりすぎています。外径を大きくするか、歯数・歯の深さを減らしてください');
 if(p.clearance>=p.toothDepth*.55)throw Error('爪の掛かりが浅すぎます。すき間を減らすか、歯を深くしてください');
 const shaft=p.shaftDiameter/2,bore=shaft+p.clearance,bearing=bore+1.2;
 if(bearing+2>=root)throw Error('支軸の周囲に肉厚を確保できません。支軸を細くするか、爪車の外径を大きくしてください');
 const base=Math.max(1.6,Math.min(3,p.thickness*.4)),seat=base+p.clearance;
 const common={...p,radius,root,pitch,shaft,bore,bearing,base,seat,frameHeight:seat+p.thickness-.8};
 if(inside){
  const preload=input.preload===undefined?ratchetPreload.value:input.preload;
  if(!Number.isFinite(preload)||preload<ratchetPreload.min||preload>ratchetPreload.max)throw Error('押し付け量は0〜1.5 mmで指定してください');
  const hub=bore+Math.max(2.2,p.springThickness*1.7),band=root-p.clearance;
  if(band-p.springThickness-p.toothDepth-preload<=hub+.8)throw Error('ばね爪が内側へたわむ空間が足りません。外径を大きくするか、支軸・歯の深さ・ばね爪の厚み・押し付け量を小さくしてください');
  return endDimensions({...common,preload,hub,band,valleyRadius,outer:radius,bridgeReach:valleyRadius+1,
   printOffset:radius+valleyRadius+preload+5});
 }
 const armInner=radius+p.clearance,armOuter=armInner+p.springThickness;
 const ringInner=armOuter+p.toothDepth+Math.max(.8,p.clearance*2);
 const outer=ringInner+Math.max(2,p.springThickness*1.6);
 return endDimensions({...common,armInner,armOuter,ringInner,outer,bridgeReach:ringInner+1,printOffset:outer+radius+5});
}
