import {basisFor} from './frames.js';
import {mm,axisHits} from './hole-layout.js';

// JIS type 1 nut, across flats and thickness. M1.6 is a small-nut
// starting value. Dimensions remain editable for the actual hardware.
// https://jp.misumi-ec.com/vona2/detail/221000544334/
const nuts={
 'M1.6':[3.2,1.3],M2:[4,1.6],'M2.5':[5,2],M3:[5.5,2.4],'M3.5':[6,2.8],
 M4:[7,3.2],M5:[8,4],M6:[10,5],M8:[13,6.5],M10:[17,8],M12:[19,10],
 M14:[22,11],M16:[24,13],M18:[27,15],M20:[30,16],M22:[32,18],M24:[36,19],M27:[41,22],M30:[46,24]
};
export const mateLabels={thread:'めねじ',nut:'六角ナット',insert:'インサートナット',pass:'通し穴'};
export function nutReference(size){
 const [across,height]=nuts[size]||nuts.M3;
 return {across,height,clearance:.2,sink:0,angle:0};
}
export function extraFitting(f,bolt,options,mate,insertDimensions){
 const kind=options.kind,{d,pitch}=bolt;
 const grip=mate.start-(bolt.flat?bolt.recess:bolt.base);
 if(kind==='pass')return {kind,through:true,diameter:f.diameter,length:mate.thickness,radius:f.diameter/2,
  grip,suggested:mm(grip+mate.thickness+pitch)};
 if(kind==='nut'){
  const nut={...nutReference(bolt.size),...options.nut};
  const {across,height,clearance,sink,angle}=nut;
  if(![across,height,clearance,sink,angle].every(Number.isFinite)||across<=f.diameter+.01||height<.1||clearance<0||sink<0||Math.abs(angle)>360)
   throw Error('ナットの二面幅・厚さ・片側のすき間と向きを確認してください');
  const width=mm(across+2*clearance),depth=mm(height+sink);
  if(depth>=mate.thickness-.01)throw Error('ナットの下に壁が残りません。厚い部品を選ぶか、沈みを小さくしてください');
  return {kind,nut,through:true,length:mate.thickness,diameter:f.diameter,radius:width/Math.sqrt(3),
   pocket:{across:width,depth,angle},grip,suggested:mm(grip+mate.thickness-sink+pitch)};
 }
 if(kind!=='insert')throw Error('固定方法を選んでください');
 const insert=options.insert,dimensions=insertDimensions(insert||{});
 const diameter=mm(dimensions.diameter+(options.insertCorrection??0)),length=dimensions.depth;
 if(diameter<=d||insert.outer<=d)throw Error('インサートの下穴径はねじの呼び径より大きくしてください');
 if(length>=mate.thickness-.001)throw Error('インサート下穴が相手の裏面まで届きます。長さと底の余裕を調整してください');
 return {kind,insert,through:false,length,diameter,radius:Math.max(insert.outer,diameter)/2,
  grip,suggested:mm(grip+insert.length-Math.min(pitch,insert.length*.2))};
}

export function checkExtraFitting(placement,mesh,mate,parts){
 const {n,u,v}=basisFor(placement.face),angle=(parts.pocket?.angle||0)*Math.PI/180;
 const count=parts.pocket?6:16;
 for(let i=0;i<count;i++){
  const a=i*2*Math.PI/count+angle;
  const point=placement.point.clone().addScaledVector(u,(parts.radius+.01)*Math.cos(a)).addScaledVector(v,(parts.radius+.01)*Math.sin(a));
  const hits=axisHits(mesh.geometry,point,n),start=hits[0],end=hits[1];
  if(!start||start.facing<.999999||Math.abs(start.depth-mate.start)>.001||!end||end.facing>0||
     (parts.through?Math.abs(end.depth-mate.end)>.001||end.facing>-.999999||hits.length!==2:end.depth<=mate.start+parts.length+.001))
   throw Error('相手部品の端・段差・空洞にかかります。穴の位置または寸法を変更してください');
 }
 if(parts.through&&axisHits(mesh.geometry,placement.point,n).length!==2)
  throw Error('相手部品の奥に別の壁があります。平らな裏面がある位置を指定してください');
}
export function otherBore(f,bolt,mate,id){
 const nut=mate.kind==='nut',dir=nut?1:-1;
 const {n}=basisFor(f);
 const point=nut?mate.point.clone().addScaledVector(n,-mate.thickness):mate.point;
 return {id,kind:'extrusion',hole:true,operation:'cut',target:mate.id,name:'相手 '+mateLabels[mate.kind]+' '+bolt.size,
  mode:'solid',profile:'circle',plane:f.plane,frame:f.frame,x:point.x,y:point.y,z:point.z,taperAngle:0,
  depth:dir*(mate.length+(mate.through ? .01 : 0)),diameter:mate.diameter,
  ...(nut?{holeNut:{...mate.pocket}}:{}),...(mate.insert?{holeInsert:{...mate.insert}}:{})};
}
export function engagement(mate,end){
 const base=mate.pocket?mate.end-mate.pocket.depth:mate.start;
 return Math.max(0,Math.min(end-base,mate.nut?.height??mate.insert?.length??mate.length));
}
export function matingWarning(m,end){
 if(m.kind==='nut'){
  if(end<=m.end-m.pocket.depth)return 'ナットに届きません';
  if(end<m.end-m.nut.sink-.001)return 'ナットの奥まで届きません';
  if(end>m.end+.001)return '裏面から '+mm(end-m.end)+' mm 出ます';
 }else if(m.kind==='pass'){
  if(end<m.end-.001)return '相手の裏まで届きません';
  if(end>m.end+.001)return '裏面から '+mm(end-m.end)+' mm 出ます';
 }else{
  if(end<=m.start)return (m.insert?'インサート':'めねじ')+'に届きません';
  if(end>m.start+m.length+.001)
   return m.through?'相手の裏から '+mm(end-m.end)+' mm 出ます':m.insert?'下穴の底に当たります':'めねじの底に当たります';
 }
 return '';
}
