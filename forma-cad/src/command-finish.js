import {b4Settings} from './boss-b4-profile.js';
import {pipeProfile,pipeThreadSizes} from './pipe-thread.js';
import {countersinkDepth} from './countersink.js';
import {ratchetDimensions} from './ratchet-settings.js';

// The preview may supply measurements that depend on the selected solid.
// Other rows follow the input immediately, including when a kernel job fails.
// Never treat an empty field or an unavailable measurement as zero.
const finite=Number.isFinite;
const below=(value,limit)=>value<limit-1e-6;
export function measureFinish(command,v,{analysis,fit,rimRadius,extent}={}){
 const rows=[],a=analysis??{};
 function add(label,value,problem='',unit='mm'){
  if(finite(value))rows.push({label,value,unit,problem:problem||''});
 }
 const wall=(label,n)=>add(label,n,below(n,1.2)&&'1.20 mm 以上必要');
 const count=(label,n)=>add(label,n,'','個');
 const angle=(label,n)=>add(label,n,'','°');
 const positive=(label,n)=>add(label,n,n<=0&&'0 mm より大きくしてください');
 function lid(hinged){
  const body=hinged?v.coverBodyWall:v.bodyWall,lid=hinged?v.coverLidWall:v.lidWall;
  const gap=hinged?v.coverClearance:v.clearance;
  const result=hinged?a.cover:a;
  const d=result?.ridgeFit??fit;
  const engagement=d?.retention??result?.retention;
  add('実際の掛かり量',engagement,engagement<=0&&'山が掛かりません');
  wall('差し込み部の肉厚',result?.neckWall??body-lid-gap);
  wall('溝の外側の肉厚',lid-d?.grooveDepth);
  add('山先のすき間',d?.tipGap,d?.tipGap<=1e-5&&'溝の底に当たります');
  add('山の実高さ',d?.height);
  add('溝の深さ',d?.grooveDepth);
  add('差し込みのすき間',gap,gap>1&&'1.00 mm 以下にしてください');
  wall('本体壁厚',body);wall('蓋壁厚',lid);
  wall('指掛けの残り肉厚',result?.opening?.remainingWall);
 }
 switch(command){
 case 'snap-lid-dialog':lid(false);break;
 case 'slide-lid-dialog':{
  const gap=v['split-gap']?v.sideClearance:v.clearance;
  const engagement=a.engagement??v.railDepth-gap;
  add('蓋の掛かり量',engagement,below(engagement,.6)&&'0.60 mm 以上必要');
  wall('溝の外側の肉厚',a.remainingWall??v.wall-v.railDepth);
  add('左右のすき間合計',2*gap);
  add('収納部の内幅',a.cavityWidth);add('収納部の内長',a.cavityLength);
  break;
 }
 case 'offsetHinge':{
  // The retaining lip and optional detent change the bearing diameter.
  // Only the solid preview knows the actual cross section.
  add('軸受け外径',a.outerDiameter);
  add('左右の遊び合計',2*(a.axialClearance??v.axialClearance));
  add('軸の根元径',a.pinDiameter??v.pinDiameter,below(v.pinDiameter,.56+4*v.clearance)&&'すき間に対して細すぎます');
  add('ヒンジ長さ',a.length??(v.length>0?v.length:undefined));
  add('全長',a.totalLength);add('本体からの出幅',a.projection);
  if(a.hingeCount>1)add('中心間隔',a.hingePitch);
  if(v.cover&&v.bodyMode!=='keep')lid(true);
  if(a.bodyMode!=='keep')add('収納容積（約）',a.capacity/1000,'','cm³');
  break;
 }
 case 'cylinder-hinge-dialog':{
  add('軸受け外径',v.pinDiameter+2*(v.radialGap+v.hingeWall));
  const n=v.hingeWidth/2-2*v.axialGap;
  add('中央の軸受け幅',n,below(n,2.4)&&'2.40 mm 以上必要');
  add('容器の内径',2*a.innerRadius);wall('容器の壁厚',a.wall);
  break;
 }
 case 'ball-joint-dialog':
  add('受けの入口径',a.mouthDiameter);add('受け外径',a.socketDiameter);
  add('球との実すき間',a.effectiveBallClearance);
  add('球の直径',a.ballDiameter??v.ballDiameter);add('首の長さ',a.neckLength??v.neckLength+v.neckExtension);
  add('ナット外径',a.nutDiameter);break;
 case 'boss-joint-dialog':case 'simple-boss-dialog':
  if(command==='boss-joint-dialog'&&(v.pinStyle==='b4'||a.b4)){
   const k=a.b4??b4Settings({keyFit:v.keyFit,keyAdjustment:Number(v.keyAdjustment??0)});
   add('角穴 A の幅',k.sockets[0].width);add('角穴 B の幅',k.sockets[1].width);
   add('穴の深さ A',k.sockets[0].depth);add('穴の深さ B',k.sockets[1].depth);
   add('ピンの全長',k.length);add('ピンの厚さ',k.thickness);add('先端の最大幅',k.head);
   add('割り溝の幅',k.slot);break;
  }
  if(command==='simple-boss-dialog'&&v.role==='male'){
   add('棒の直径',v.diameter);add('突出長さ',v.length);break;
  }
  add('受け穴径',a.holeDiameter??v.diameter+2*v.clearance);
  add('直径差',2*v.clearance);add('棒の直径',a.diameter??v.diameter);
  add('受け外径',a.outerDiameter);add('穴の深さ',a.holeDepth);
  add('爪の掛かり量',a.snap?.engagement);break;
 case 'nut-pocket-dialog':
  add('ポケットの対辺',a.across);add('穴の深さ',a.depth);add('対辺のすき間合計',2*v.clearance);break;
 case 'ratchet':{
  angle('1クリックの角度',360/v.teeth);
  let geometry;
  try{geometry=ratchetDimensions(v);}catch{/* Keep the rows independent of a rejected pitch. */}
  add('外枠の直径',a.outerDiameter??2*geometry?.outer);
  add('軸穴径',2*geometry?.bore);
  add('歯のすき間',v.clearance,v.clearance>=v.toothDepth*.55&&'爪の掛かりが浅すぎます');
  if(v.pawlSide==='inside')add('押し付け量',v.preload);
  break;
 }
 case 'dovetail':
  add('凸部の先端幅',v.width+2*v.depth*Math.tan(v.angle*Math.PI/180));
  add('左右のすき間合計',2*v.clearance);add('差し込み長さ',a.length);
  if(a.lengthMode==='length'||a.lengthMode==='wall'){
   add('溝の長さ',a.grooveLength);add('反対端に残す厚さ',a.endWall);
  }
  break;
 case 'storageTray':
  add('外幅',a.width);add('奥行き',a.height);add('本体の高さ',a.top??v.floor+v.depth);
  add('ポケットの深さ',v.depth);count('ポケット数',a.pockets?.length);break;
 case 'motionSetup':add('可動範囲',v.max-v.min,v.max<=v.min&&'最大値を大きくしてください',v.motion==='rotate'?'°':'mm');break;
 case 'sphere':
  positive('直径',2*v.radius);add('最下点 Z',v.z-v.radius);add('最上点 Z',v.z+v.radius);break;
 case 'pipe':
  if(v.hollow==='中空')positive('内径',v.diameter-2*v.wall);
  positive('外径',v.diameter);if(v.hollow==='中空')add('肉厚',v.wall);break;
 case 'coil':{
  const radius=rimRadius??v.radius;
  if(!rimRadius){add('外径',2*radius+v.wire);add('内径',2*radius-v.wire);}
  add('巻き上がり量',v.pitch*v.turns);
  add('線と線のすき間',v.pitch-v.wire,v.pitch<=1.05*v.wire&&'ピッチを広げてください');break;
 }
 case 'coilJoint':if(!v.autoAdjust){add('巻き上がり量',v.pitch*v.turns);add('線と線のすき間',v.pitch-v.wire);}break;
 case 'thread':
  if(v['thread-type']===pipeProfile){
   const item=pipeThreadSizes.find(s=>s.size===String(v['thread-designation']));
   if(item){add('基準外径',item.diameter);add('谷径・めねじ内径',item.minor);add('1回転の送り',item.pitch);}
  }else add('1回転の送り',Number(v['thread-designation']));
  if(!v['thread-full'])add('ねじの長さ',v['thread-length']);break;
 case 'free-screw-dialog':
  add('軸の長さ',v.length);add('1回転の送り',v.pitch);add('軸の直径',Number(v.diameter)||undefined);
  if(v['nut-enabled'])add('ナットの厚さ',v['nut-height']);break;
 case 'thread-mate-dialog':add('ねじの長さ',v.length);add('片側のすき間',v.clearance);break;
 case 'circular':angle('1区間の角度',v.angle/v.count);count('配置数（原型含む）',v.count);break;
 case 'rectangular':
  if(v.distribution==='spacing'){
   add('X方向の中心間全幅',Math.abs(v.spacing)*(v.count-1));add('Y方向の中心間全幅',Math.abs(v.spacing2)*(v.count2-1));
  }
  count('配置数（原型含む）',v.count*v.count2);break;
 case 'revolve':angle('回転角度',v['revolve-angle']);break;
 case 'enclose':add('片側の厚みとすき間',v.thickness+v.clearance);add('壁厚',v.thickness);break;
 case 'shell':positive('加工後の壁厚',v.thickness);break;
 case 'fillet':positive('丸みの半径',v.radius);break;
 case 'chamfer':positive('面取り幅',v.distance);break;
 case 'pull':case 'sketchOffset':add('移動量',Math.abs(v.distance));break;
 case 'offset':case 'split':case 'section-panel':add('基準面からの距離',Math.abs(v.offset));break;
 case 'move':case 'move-panel':add('平行移動距離',Math.hypot(v.x,v.y,v.z));angle('回転角度',v.angle);break;
 case 'sketch-move-panel':add('平行移動距離',Math.hypot(v.u,v.v));angle('回転角度',v.angle);break;
 case 'assembly-dialog':add('面内の移動距離',Math.hypot(v.u,v.v));add('面の間隔',v.offset);angle('回転角度',v.angle);break;
 case 'hole-panel':{
  const shaft=v.compensate?(v['allow-shaft']??0):0,rim=v.compensate?(v['allow-seat']??0):0;
  const end=v['chamfer-mode'];
  if(end==='entry'||end==='both')positive('入口の面取り C',v['entry-c']);
  if(v.through&&(end==='exit'||end==='both'))positive('出口の面取り C',v['exit-c']);
  if(v.shape==='insert'){
   positive('下穴径',v['insert-outer']-v['insert-fit']+shaft);
   positive('穴の深さ',v['insert-length']+v['insert-extra']);
   break;
  }
  const d=v.diameter+shaft;
  positive(v.shape==='slot'?'長穴の幅':'穴径',d);
  if(v.shape==='slot')positive('長穴の全長',d+v['slot-travel']);
  const direct=!v.through&&!v['by-floor'];
  if(!v.through&&v['by-floor'])positive('残す底厚',v.floor);
  if(direct)positive('穴の深さ',Math.abs(v.depth));
  if(v.countersink){
   const h=countersinkDepth({diameter:d,countersinkDiameter:v['countersink-diameter']+rim,countersinkAngle:v['countersink-angle']});
   positive('皿の深さ',h);
   if(direct)positive('直線部分の深さ',Math.abs(v.depth)-h);
  }
  if(v.counterbore||v['cap-bolt']){
   const prefix=v['cap-bolt']?'cap-bolt-':'counterbore-';
   positive('座ぐりの段幅',(v[prefix+'diameter']+rim-d)/2);
   if(direct)positive('座ぐり下の深さ',Math.abs(v.depth)-v[prefix+'depth']);
   if(v['print-mode']==='bridge'&&v.shape==='round')positive('橋渡し2層分',v.layer*2);
  }break;
 }
 case 'extrude-distance':case 'editor':{
  const prefix=command==='editor'?'':'viewport-';
  if(!v[prefix+'through-all']&&!v[prefix+'until-solid'])add('指定距離',Math.abs(v[prefix+'depth']));
  break;
 }
 case 'model-resize-panel':
  add('倍率',v.percent/100,'','倍');
  if(v['keep-wall'])add('変更後の壁厚',v.wall);
  if(v['keep-gap'])add('維持するすき間',v.gap);break;
 case 'forma-sculpt':add('ブラシの直径',v.radius*2);break;
 case 'print-layout-dialog':
  add('配置幅',a.used?.width);add('配置奥行き',a.used?.height);
  count('このプレートの部品',a.placements?.length);add('プレート数',a.plateCount,'','枚');break;
 case 'reference-image-panel':add('下絵の幅',v.width);angle('回転角度',v.angle);break;
 case 'text-sketch-dialog':
  add('文字全体の幅',a.bounds?.max?.[0]-a.bounds?.min?.[0]);
  add('文字全体の高さ',a.bounds?.max?.[1]-a.bounds?.min?.[1]);count('押し出し領域',a.regions);break;
 case 'qr-code-dialog':
  add('1マスの幅',a.moduleSize);add('模様の幅',a.patternSize);add('外形の一辺',v.size);
  add('推奨最小サイズ',a.minimumSize);break;
 case 'honeycomb-dialog':count('六角穴',a.holeCount);add('穴幅',a.cell??v.cell);add('穴の間の幅',v.rib);break;
 case 'svg-wrap-dialog':add('模様の高さ',v.height);add('凹凸の深さ',v.depth);break;
 }
 // A tessellated preview is approximate. Keep analytical dimensions first.
 if(extent)for(const axis of ['x','y','z'])add('外形 '+axis.toUpperCase()+'（約）',extent[axis]);
 if(command==='thread'&&v['thread-type']===pipeProfile||command==='free-screw-dialog'&&v.type===pipeProfile){
  for(const row of rows){
   if(row.label==='1回転の送り')row.precision=4;
   if(['基準外径','谷径・めねじ内径','軸の直径'].includes(row.label))row.precision=3;
  }
 }
 return rows;
}

// When the menu has scrolled, keep one relevant result with the edited field.
const dependsOn={
 '差し込み部の肉厚':'bodyWall lidWall coverBodyWall coverLidWall',
 '実際の掛かり量':'clearance ridge ridgeRadius targetRetention coverRidge coverClearance hinge-cover-ridgeRadius',
 '溝の外側の肉厚':'wall grooveDepth',
 '蓋の掛かり量':'railDepth clearance sideClearance',
 '軸受け外径':'wall pinDiameter hingeWall radialGap',
 '左右の遊び合計':'axialClearance',
 '中央の軸受け幅':'axialGap hingeWidth',
 '受け穴径':'diameter clearance',
 '皿の深さ':'diameter countersink-diameter countersink-angle',
 '直線部分の深さ':'depth countersink-diameter countersink-angle',
 '座ぐりの段幅':'diameter counterbore-diameter cap-bolt-diameter',
 '座ぐり下の深さ':'depth counterbore-depth cap-bolt-depth',
 '本体の高さ':'depth floor',
 '凸部の先端幅':'angle depth width',
 '1クリックの角度':'teeth',
 '軸穴径':'shaftDiameter clearance',
 '直径':'radius','最下点 Z':'z',
 '線と線のすき間':'pitch wire','巻き上がり量':'turns',
 '内径':'diameter wall','外径':'radius','ブラシの直径':'radius',
 '1区間の角度':'count angle','配置数（原型含む）':'count count2',
 'X方向の中心間全幅':'spacing','Y方向の中心間全幅':'spacing2',
 '平行移動距離':'x y z u v',
};
export function relatedReading(key,rows){
 return rows.find(row=>dependsOn[row.label]?.split(' ').includes(key));
}

export function dimensionText({value,unit,precision}){
 const n=Math.abs(value)<1e-9?0:value;
 const digits=precision??(Math.abs(n)<.01&&n!==0?4:2);
 const text=['個','枚'].includes(unit)?String(n):n.toFixed(digits);
 return text+(unit==='個'||unit==='枚'||unit==='°'?'':' ')+unit;
}
