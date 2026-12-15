// Small section drawings. Paths are static, values and model names are
// always inserted as text, never interpolated into SVG markup.
const examples={
 wall:['外側から内側まで残す厚み',
  'M19 11H45V55H111V11H137V75H19Z','M19 10V28M45 10V28M20 19H44M26 15L20 19L26 23M38 15L44 19L38 23'],
 floor:['底面から内側までの厚み',
  'M24 10H41V50H104V10H121V73H24Z','M80 50H139M80 73H139M132 51V72M128 57L132 51L136 57M128 66L132 72L136 66'],
 clearance:['向かい合う面の間に残す空間',
  'M12 14H64V68H12ZM92 14H144V68H92Z','M64 13V69M92 13V69M65 41H91M71 37L65 41L71 45M85 37L91 41L85 45'],
 pin:['軸の中心を通って測る直径',
  'M44 42a34 34 0 1 0 68 0a34 34 0 1 0-68 0M54 42a24 24 0 1 0 48 0a24 24 0 1 0-48 0',
  'M60 42a18 18 0 1 0 36 0a18 18 0 1 0-36 0M61 42H95M67 38L61 42L67 46M89 38L95 42L89 46','M78 16V68'],
 diameter:['円の中心を通る端から端までの長さ',
  'M47 42a31 31 0 1 0 62 0a31 31 0 1 0-62 0','M48 42H108M55 38L48 42L55 46M101 38L108 42L101 46','M78 6V78'],
 radius:['中心から円周までの距離',
  'M46 42a32 32 0 1 0 64 0a32 32 0 1 0-64 0','M78 42L100 20M92 21L100 20L99 28M75 42H81M78 39V45','M78 6V78M42 42H114'],
 fillet:['角に付ける丸みの半径',
  'M27 71V13H84A39 39 0 0 1 123 52V71Z','M84 13A39 39 0 0 1 123 52M84 52L111 25M103 26L111 25L110 33','M84 13V52H123V13Z'],
 chamfer:['角を斜めに切り落とす幅',
  'M21 70V28H95L128 61V70Z','M95 28L128 61M95 25V8M128 25V8M96 15H127M102 11L96 15L102 19M121 11L127 15L121 19','M95 28H128V61'],
 angle:['基準の向きから回す角度',
  'M27 68L99 10L106 19L44 68Z','M27 68H138M85 68A58 58 0 0 0 73 32M74 41L73 32L82 34'],
 height:['基準面から測る高さ・深さ',
  'M28 70V51H49V15H92V51H113V70Z','M96 15H134M117 51H134M126 16V50M122 22L126 16L130 22M122 44L126 50L130 44'],
 depth:['入口から奥までの深さ',
  'M25 70V14H49V49H87V14H110V70Z','M79 14H134M87 49H134M125 15V48M121 21L125 15L129 21M121 42L125 48L129 42'],
 ridge:['差し込み面から突き出す山の高さ',
  'M28 11H64V27L93 44L64 61V74H28ZM81 11H126V74H81V69L114 44L81 19Z','M64 27L93 44L64 61M64 18V9M93 41V9M65 13H92M71 9L65 13L71 17M86 9L92 13L86 17','M64 27V61'],
 layer:['一層ずつ積み上げる高さ',
  'M24 13H106Q116 13 116 23Q116 33 106 33H24Q14 33 14 23Q14 13 24 13ZM24 33H106Q116 33 116 43Q116 53 106 53H24Q14 53 14 43Q14 33 24 33ZM24 53H106Q116 53 116 63Q116 73 106 73H24Q14 73 14 63Q14 53 24 53Z',
  'M63 33H142M63 53H142M132 34V52M128 39L132 34L136 39M128 47L132 52L136 47'],
 pitch:['隣り合う中心どうしの距離',
  'M9 66V46H27V29H48V46H68V29H89V46H109V29H130V46H147V66Z','M38 17H78M44 13L38 17L44 21M72 13L78 17L72 21','M38 9V70M78 9V70M119 9V70'],
 count:['同じ形を並べる数',
  'M14 25H44V59H14ZM63 25H93V59H63ZM112 25H142V59H112Z','M14 66V72H142V66M24 38L29 34V49M73 37Q77 30 83 36Q85 39 73 49H84M122 35H132L126 41Q134 41 132 47Q130 51 122 48'],
 offset:['基準位置からの移動量',
  'M85 24H124V65H85Z','M44 44H83M76 39L83 44L76 49','M18 24H57V65H18Z'],
 width:['両端の間で測る長さ',
  'M25 32H131V65H25Z','M25 29V10M131 29V10M26 18H130M32 14L26 18L32 22M124 14L130 18L124 22'],
};
export function dimensionKind(command,key,label=''){
 const name=key+' '+label;
 if(/傾き|傾斜|角度|°|angle|twist|azimuth|hinge-degrees|neckBend|tilt/i.test(name))return 'angle';
 if(/ノズル|ボール径|球径|ballDiameter/i.test(name))return 'diameter';
 if(/軸径|軸の根元径|支軸の直径|pinDiameter|shaftDiameter|neckDiameter/i.test(name))return 'pin';
 if(/すき間|隙間|遊び|clearance|gap|seam$/i.test(name))return 'clearance';
 if(/山の高さ/.test(label)||/^(cover)?ridge$/i.test(key))return 'ridge';
 if(/面取|chamfer/i.test(command+name))return 'chamfer';
 if(/フィレット|丸み|fillet|cornerRadius|山先のR/i.test(command+name))return 'fillet';
 if(/半径|radius/i.test(name))return 'radius';
 if(/直径|外径|内径|径|diameter/i.test(name))return 'diameter';
 if(/底厚|底.*厚|floor|底面の厚/i.test(name))return 'floor';
 if(/個数|歯数|行数|列数|本数|枚数|巻き数|層数|count|teeth|columns|rows|turns|wallLines|Layers/i.test(name))return 'count';
 if(/壁厚|肉厚|wall|外周/i.test(name)||key==='thickness'&&['shell','enclose'].includes(command))return 'wall';
 if(/積層ピッチ|積層高さ|layerHeight/i.test(name))return 'layer';
 if(/ピッチ|間隔|pitch|spacing/i.test(name))return 'pitch';
 if(/深さ|depth/i.test(name))return 'depth';
 if(/高さ|厚|差し込み|thickness|height|insertion|押し出し/i.test(name))return 'height';
 if(/オフセット|移動|位置|中心|offset|座標/i.test(name)||/^[xyzuv]$/i.test(key))return 'offset';
 if(/幅|長さ|寸法|距離|大きさ|太さ|width|length|size|distance|mm/i.test(name))return 'width';
 return '';
}

export function dimensionUnit(kind,label){
 if(/[%％]/.test(label))return '%';
 if(/mm/.test(label))return ' mm';
 if(/°/.test(label)||kind==='angle')return '°';
 return !kind||kind==='count'||/倍率|回数|巻き数|個数|表示|比率|スケール|係数|濃度|補正率|強さ|精度/.test(label)?'':' mm';
}
export function illustration(kind){
 const drawing=examples[kind];
 if(!drawing)return null;
 const [caption,shape,arrows,guide='']=drawing;
 return {caption,svg:'<svg viewBox="0 0 156 84" aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round">'+
  '<path d="'+shape+'" fill="#d2e9ef" stroke="#367289" stroke-width="1.6" fill-rule="evenodd"/>'+
  '<path d="'+guide+'" stroke="#6e93a3" stroke-dasharray="4 3"/>'+
  '<path d="'+arrows+'" stroke="#dc620b" stroke-width="2.4"/></svg>'};
}
