export const ratchetNumbers={
 wheelDiameter:{label:'爪車の外径 (mm)',value:40,min:24,max:120},
 teeth:{label:'歯数',value:16,min:6,max:60,step:1},
 thickness:{label:'爪車の厚み (mm)',value:5,min:2.5,max:20},
 shaftDiameter:{label:'支軸の直径 (mm)',value:5,min:3,max:25},
 toothDepth:{label:'歯の深さ (mm)',value:1.8,min:.8,max:5},
 springThickness:{label:'ばね爪の厚み (mm)',value:1.4,min:.8,max:3},
 clearance:{label:'片側のすき間 (mm)',value:.3,min:.1,max:.8}
};

export function ratchetDimensions(input={}){
 const p={mode:'ratchet',direction:'cw',layout:'assembled',...input};
 if(!['ratchet','detent'].includes(p.mode)||!['cw','ccw'].includes(p.direction)||!['assembled','print'].includes(p.layout))throw Error('機構・回転方向・配置を選び直してください');
 for(const [key,field] of Object.entries(ratchetNumbers)){
  const value=input[key]===undefined?field.value:input[key];
  if(!Number.isFinite(value)||value<field.min||value>field.max||(field.step===1&&!Number.isInteger(value)))throw Error(field.label+' は '+field.min+'〜'+field.max+(field.step===1?' の整数で':' の範囲で')+'指定してください');
  p[key]=value;
 }
 const radius=p.wheelDiameter/2,root=radius-p.toothDepth,pitch=2*Math.PI/p.teeth;
 if(root*pitch<3||p.toothDepth>Math.min(radius*.24,root*pitch*.48))throw Error('歯が詰まりすぎています。外径を大きくするか、歯数・歯の深さを減らしてください');
 if(p.clearance>=p.toothDepth*.55)throw Error('爪の掛かりが浅すぎます。すき間を減らすか、歯を深くしてください');
 const shaft=p.shaftDiameter/2,bore=shaft+p.clearance,bearing=bore+1.2;
 if(bearing+2>=root)throw Error('支軸の周囲に肉厚を確保できません。支軸を細くするか、爪車の外径を大きくしてください');
 const armInner=radius+p.clearance,armOuter=armInner+p.springThickness;
 const ringInner=armOuter+p.toothDepth+Math.max(.8,p.clearance*2);
 const outer=ringInner+Math.max(2,p.springThickness*1.6);
 const base=Math.max(1.6,Math.min(3,p.thickness*.4)),seat=base+p.clearance;
 return {...p,radius,root,pitch,shaft,bore,bearing,armInner,armOuter,ringInner,outer,base,seat,
  frameHeight:seat+p.thickness-.8,printOffset:outer+radius+5};
}
