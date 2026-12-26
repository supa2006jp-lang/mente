export const sizeSteps=[.1,.5,1,2,5,10];
export const snapStrengths={
 weak:{label:'弱',pixels:4,band:.16,release:1.35},
 standard:{label:'標準',pixels:6,band:.25,release:1.45},
 strong:{label:'強',pixels:9,band:.36,release:1.5}
};
export const snapGroups=[
 ['点と境界',{endpoint:'端点・点',midpoint:'中点',center:'中心',intersection:'交点',boundary:'ソリッドの辺',extension:'辺の延長'}],
 ['位置と向き',{grid:'グリッド',align:'水平・垂直合わせ',margin:'外周からの距離',direction:'平行・直角',circle:'円の上下左右・接線',spacing:'等間隔'}],
 ['大きさと対称',{size:'寸法の刻み',equal:'同じ寸法',symmetry:'面全体の点対称',edgeSymmetry:'辺の点対称'}]
];
export function normalizeSnapOptions(input={}){
 const value=input??{},targets={};
 for(const [,group] of snapGroups)for(const key in group)targets[key]=value.targets?.[key]!==false;
 return {
  step:sizeSteps.includes(value.step)?value.step:1,
  strength:Object.hasOwn(snapStrengths,value.strength)?value.strength:'standard',
  margin:Number.isFinite(value.margin)&&value.margin>=.1&&value.margin<=10000?value.margin:5,
  targets
 };
}
export function snapThresholds(strength){
 const {pixels,band,release}=snapStrengths[strength]??snapStrengths.standard;
 return {pixels,band,release,scale:pixels/6};
}
export function polygonFactor(mode,sides){
 return mode==='flats'&&Number.isInteger(sides)&&sides>=4&&sides<=64&&sides%2===0?2*Math.cos(Math.PI/sides):1;
}
