// User controls are optional so old feature histories retain their geometry.
export const finishingDefaults=Object.freeze({
 nipperAccess:false,nipperDepth:4,nipperHeight:4,
 snapEnd:'off',snapWidth:.45,snapLayers:2,
 protectHinge:false,hingeMargin:.6,brimEars:false,earDiameter:9,earLayers:1,
});
export const finishingKeys=[...Object.keys(finishingDefaults),'ribAngle'];
export function checkFinishing(p){
 for(const key of ['nipperAccess','protectHinge','brimEars'])
  if(p[key]!==undefined&&typeof p[key]!=='boolean')throw Error('取り外し・補強の設定を確認してください');
 if(p.snapEnd!==undefined&&!['off','top','bottom','both'].includes(p.snapEnd))throw Error('くびれを入れる位置を選んでください');
 for(const [key,name,min,max]of [
  ['nipperDepth','ニッパーの奥行き',1,15],['nipperHeight','ニッパーの高さ',1,12],
  ['snapWidth','くびれの残り厚み',.2,4],['snapLayers','くびれの層数',1,5],
  ['earDiameter','耳の直径',4,30],['earLayers','耳の層数',1,4],
  ['hingeMargin','可動部の保護余白',0,5],['ribAngle','リブ角度',-180,180],
 ])if(p[key]!==undefined&&(!Number.isFinite(p[key])||p[key]<min||p[key]>max||key.endsWith('Layers')&&!Number.isInteger(p[key])))
  throw Error(name+'は'+min+'〜'+max+'で指定してください');
 if(p.snapEnd&&p.snapEnd!=='off'){
  const width=p.snapWidth??finishingDefaults.snapWidth;
  if(width<p.lineWidth-1e-6||width>=p.wallThickness-.001)throw Error('くびれの残り厚みは線幅以上、リブ厚み未満にしてください');
 }
}
