// Small section and plan views for instructions that are easier to see than to read.
// All geometry and captions are fixed. No model data or search text is used as markup.
const label=(x,y,text)=>'<text x="'+x+'" y="'+y+'">'+text+'</text>';
const line=(d,cls='')=>'<path d="'+d+'" class="'+cls+'"/>';
const disk=(x,y,r=3.6,cls='pick')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" class="'+cls+'"/>';
const arrow=(x,y)=>'<g transform="translate('+x+' '+y+')">'+line('M-12 0H12m-6-6 6 6-6 6','arrow')+'</g>';
const shape=d=>line(d,'shape');
const mark=d=>line(d,'mark');
const guide=d=>line(d,'dash');
const step=(a,b)=>a+arrow(200,46)+b;
const block=(x,y,w=73,h=42)=>'<g transform="translate('+x+' '+y+')">'+
 shape('M0 0h'+w+'v'+h+'H0Z')+line('M0 0l29-18h'+w+'l-29 18Z','top')+
 line('M'+w+' 0l29-18v'+h+'l-29 18Z','side')+'</g>';
const profile='M29 59 76 27H171L124 59Z';
const diagrams={
 constraint:['両端を同じ高さに保つと水平になります。',()=>step(
  line('M31 68L157 22')+disk(31,68)+disk(157,22)+label(94,99,'自由に動く線'),
  guide('M219 46H377')+mark('M237 46H360')+disk(237,46)+disk(360,46)+label(299,99,'水平に拘束'))],
 tolerance:['10 mmに対しプラスマイナス0.1 mmを許す例です。',()=>
  line('M25 54H375')+shape('M94 43H306V65H94Z')+mark('M94 39V69M306 39V69')+
  guide('M200 33V72')+label(200,21,'10 ± 0.1 mm')+label(94,93,'9.9')+label(306,93,'10.1')+label(200,93,'10.0')],
 filament:['リールに巻いた樹脂の線がノズルに入ります。',()=>
  disk(102,47,36,'top')+disk(102,47,29,'gold')+disk(102,47,21,'gold')+disk(102,47,13,'bore')+
  mark('M102 18H270Q302 18 302 41')+shape('M277 41H327V57L306 77H298L277 57Z')+
  label(102,101,'リール')+label(302,101,'ノズル')],
 formats:['STLは三角形、色付き3MFは形と色、STEPは面や曲線を持つ立体を渡す場合の例です。',()=>
  block(23,32,58,40)+line('M23 32 81 72 110 14 23 32')+label(67,101,'STL')+
  block(155,32,58,40)+line('M155 32H213V72H155Z','gold')+label(199,101,'色付き3MF')+
  block(284,32,58,40)+line('M299 54Q313 28 326 54','mark')+label(328,101,'STEP')],
 vector:['点や方向を決めて描いた曲線は、拡大しても滑らかです。',()=>step(
  guide('M45 59 75 6M112 87 149 30')+mark('M45 59C75 6 112 87 149 30')+
  disk(45,59)+disk(149,30)+label(94,101,'端の点と曲線'),
  mark('M220 69C264 0 310 102 377 19')+label(299,101,'拡大した線'))],
 scale:['縮尺1対2なら、図面には半分の長さで描きます。',()=>step(
  shape('M15 22H171V74H15Z')+label(93,54,'100 mm')+label(93,101,'実物'),
  shape('M261 35H339V61H261Z')+label(300,54,'50 mm')+label(300,101,'縮尺 1対2'))],
 revision:['同じ部品に穴を二つ追加した図面の改訂の例です。',()=>step(
  shape('M34 19H154V73H34Z')+label(94,101,'改訂 01'),
  shape('M242 19H362V73H242Z')+disk(268,46,11,'bore')+disk(336,46,11,'bore')+label(302,101,'改訂 02'))],
 profile:['閉じた線の内側で、実際に選んだ部分がプロファイルです。',()=>
  disk(99,45,34,'hot')+disk(99,45,15,'bore')+disk(301,45,34,'top')+disk(301,45,15,'hot')+
  disk(123,46)+disk(301,45)+label(99,101,'輪の部分を選択')+label(301,101,'中央だけ選択')],
 taper:['全周のテーパーの例です。マイナスで先が狭まり、プラスで広がります。',()=>
  [20,0,-20].map((d,i)=>'<g transform="translate('+(67+i*133)+' 0)">'+
   shape('M-37 79L'+(d-37)+' 17H'+(37-d)+'L37 79Z')+guide('M-37 79V12M37 79V12')+
   mark('M'+(d-37)+' 17H'+(37-d))+label(0,101,['マイナス','0°','プラス'][i])+'</g>').join('')],
 diameters:['外径は外側の端から端、内径は穴の端から端を、中心を通って測ります。',()=>
  [36,19].map((r,i)=>'<g transform="translate('+(99+i*202)+' 44)">'+
   disk(0,0,36,'shape')+disk(0,0,19,'bore')+mark('M-'+r+' 0H'+r+'m-6-4 6 4-6 4M-'+(r-6)+'-4l-6 4 6 4')+
   label(0,57,i?'内径':'外径')+'</g>').join('')],
 cylinder:['円柱の丸い端は平面です。ねじを付けるのは横の曲がった面です。',()=>
  [99,301].map((x,i)=>'<g transform="translate('+x+' 0)">'+
   line('M-48 23V66a48 14 0 0 0 96 0V23Z',i?'hot':'shape')+
   line('M-48 23a48 14 0 1 1 96 0a48 14 0 1 1-96 0Z',i?'top':'hot')+
   disk(0,i?58:23)+label(0,101,i?'横の円筒面':'端の平面')+'</g>').join('')],
 threadFit:['上がメネジ、下がボルトの断面です。メネジ側の山を引っ込め、ねじ山の間にすき間を作ります。',()=>step(
  shape('M24 78V60L48 36 72 60 96 36 120 60 144 36 168 60V78Z')+
  line('M24 13V60L48 36 72 60 96 36 120 60 144 36 168 60V13Z','gold')+
  mark('M48 36 72 60 96 36 120 60 144 36')+label(96,101,'山が当たる'),
  shape('M232 78V60L256 36 280 60 304 36 328 60 352 36 376 60V78Z')+
  line('M232 13V48L256 24 280 48 304 24 328 48 352 24 376 48V13Z','gold')+
  label(304,101,'マイナスで余裕を作る'))],
 layers:['押し出した1本の線を横に並べ、その上に次の層を重ねます。',()=>
  [0,1,2,3].map(i=>[0,1,2,3].map(j=>'<rect x="'+(80+j*48)+'" y="'+(15+i*16)+'" width="48" height="16" rx="8" class="'+(i?'shape':'hot')+'"/>').join('')).join('')+
  mark('M286 15h9v16h-9M80 84v6h48v-6')+label(339,28,'層の高さ')+label(177,95,'線の幅')],
 thin:['1本の線に沿って、高さと壁の厚さを付けます。',()=>step(
  mark('M46 58 108 58 145 29')+disk(46,58)+disk(108,58)+disk(145,29)+label(97,99,'元の線'),
  shape('M225 46h76v35h-76Z')+line('M301 46 341 14V49L301 81Z','side')+
  line('M225 46h76l40-32h-14l-29 23h-62Z','top')+
  mark('M238 37 226 46M347 15h9v34h-9')+label(274,24,'厚さ')+label(379,38,'高さ')+label(296,99,'線に沿った壁'))],
 join:['左から2つを付ける結合、重なりを削る切り取り、重なりだけの交差です。',()=>
  shape('M14 15H78V32H113V76H51V58H14Z')+guide('M78 32V58H51V32H78')+
  shape('M150 15H214V32H187V58H150Z')+guide('M187 58V76H249V32H214V58Z')+
  guide('M286 15H350V58H286ZM323 32H385V76H323Z')+line('M323 32H350V58H323Z','hot')+
  label(65,98,'結合')+label(200,98,'切り取り')+label(335,98,'交差')],
 pull:['選んだ面を同じ方向へ動かし、厚みを変えます。',()=>step(
  shape('M42 32h110v43H42Z')+mark('M42 32h110')+label(98,98,'上の面を選ぶ'),
  shape('M242 32h110v43H242Z')+line('M242 12h110v20H242Z','hot')+guide('M242 32h110')+
  mark('M297 49V11m-5 6 5-6 5 6')+label(297,98,'上へ引き出す'))],
 offset:['今の平面から高さを指定して、別の平面を作ります。',()=>
  shape('M76 82 110 58H250L216 82Z')+line('M76 36 110 12H250L216 36Z','violet')+
  guide('M76 36V82M216 36V82M250 12V58')+mark('M161 26v44m-5-6 5 6 5-6m-10-32 5-6 5 6')+
  label(296,24,'新しい作図面')+label(292,78,'元の平面')+label(187,51,'距離')],
 revolve:['軸に接する長方形を軸の周りに1周させると円柱になります。',()=>step(
  shape('M74 15h44v59H74Z')+mark('M74 4V84')+label(49,48,'軸')+label(98,100,'断面を回す'),
  shape('M252 22V67a45 12 0 0 0 90 0V22Z')+
  line('M252 22a45 12 0 1 1 90 0a45 12 0 1 1-90 0Z','top')+guide('M297 4V83')+label(297,100,'1周で円柱になる'))],
 loft:['大きい円と高い位置の小さい円をつないだ例です。',()=>step(
  shape('M43 70a53 12 0 1 1 106 0a53 12 0 1 1-106 0Z')+line('M69 17a27 8 0 1 1 54 0a27 8 0 1 1-54 0Z','hot')+
  guide('M43 70 69 17M149 70 123 17')+label(96,101,'高さの違う2つの円'),
  shape('M244 70 270 17H324L350 70a53 12 0 0 1-106 0Z')+line('M270 17a27 8 0 1 1 54 0a27 8 0 1 1-54 0Z','hot')+
  label(297,101,'断面をつないだ形'))],
 sphere:['半径と同じ高さに中心を置くと球が床に接します。',()=>disk(193,42,36,'shape')+
  line('M81 78h238')+disk(193,42)+mark('M193 42v36')+guide('M193 42h89M193 78h89')+
  label(135,47,'中心')+label(297,65,'半径 ＝ 中心の高さ')+label(191,98,'床（Z ＝ 0）')],
 pipe:['同じ経路でも横から切った形が丸い棒と、中空の管を選べます。',()=>
  line('M22 65h38a35 35 0 0 0 35-35V14')+disk(22,65)+disk(95,14)+arrow(144,44)+
  disk(219,44,32,'shape')+disk(333,44,32,'shape')+disk(333,44,20,'bore')+
  label(62,99,'通り道')+label(219,99,'丸い棒の断面')+label(333,99,'中空の断面')],
 offsetHinge:['同じところで接する2つの部品に、軸と軸受けを付けて開く仕組み。',()=>step(
  line('M28 48H141V82H28Z','gold')+shape('M28 15H141V44H28Z')+disk(150,46,10,'shape')+disk(150,46,5,'gold')+
  label(81,35,'ふた')+label(81,70,'本体')+label(98,102,'ふたと本体'),
  shape('M236 37V6H349V37H337V18H248V37Z')+
  line('M236 48H248V70H337V48H349V82H236Z','gold')+disk(359,43,10,'shape')+disk(359,43,5,'gold')+
  guide('M360 31V6M365 43H391')+label(293,102,'軸と軸受けの断面'))],
 slideLid:['薄いふたが左右の溝にはまる位置の断面です。',()=>
  shape('M111 12h34v12H129V46H145V70H255V46H271V24H255V12H289V85H111Z')+
  line('M134 29H266V41H134Z','hot')+label(200,18,'ふた')+label(79,41,'溝')+label(322,41,'溝')+
  guide('M94 36H129M271 36H306')+label(200,103,'両側の溝でふたを支える')],
 printSupport:['下向きの張り出しを床からの支えで受けます。',()=>step(
  line('M23 80H173M225 80H379')+shape('M48 80V12H151V29H68V80Z')+
  mark('M70 29H151')+guide('M91 36V69M127 36V69')+label(99,102,'下に空間がある面'),
  shape('M249 80V12H352V29H269V80Z')+line('M286 80V33H293V80ZM333 80V33H340V80ZM278 78H348V82H278Z','hot')+
  label(301,102,'下面まで支える'))],
 reinforcementRibSupport:['細い辺で立つ部品を横から支え、床では薄い帯でつなぎます。',()=>step(
  line('M21 82H174M225 82H381')+shape('M65 60V26L98 5 131 26V60L98 82Z')+disk(98,82,4.8)+label(98,102,'底が辺だけ'),
  shape('M294 60V26L327 5 360 26V60L327 82Z')+
  line('M244 80V19H251V80ZM251 32H294V35H251ZM251 56H294V59H251ZM233 78H331V82H233Z','hot')+label(300,102,'横つなぎと第1層の帯'))],
 dovetail:['先が広くなった突起と、同じ形の溝の組み合わせ。',()=>
  line('M80 8H320V34H238L253 60H147L162 34H80Z','hot')+
  shape('M80 42H149L133 67H267L251 42H320V86H80Z')+label(200,29,'凸側')+label(200,82,'凹側')+label(200,104,'端から溝に沿って差し込む')],
 ballJoint:['棒の先の球を受けで包み、球の中心を支点にします。',()=>
  line('M174 45V7H192V45Z','hot')+disk(183,48,26,'hot')+line('M156 33A31 31 0 1 0 210 33L219 27A42 42 0 1 1 147 27Z','shape')+
  guide('M155 48H90M166 82H90M192 12H264')+label(72,53,'球')+label(68,86,'受け')+label(281,17,'棒')+label(295,68,'球を包む形')],
 audit:['2部品が重なる状態、ぴったり触れる状態、隙間がある状態を比べます。',()=>
  shape('M14 20h58v49H14Z')+line('M55 20h58v49H55Z','hot')+line('M55 20h17v49H55Z','overlap')+
  shape('M150 20h50v49H150Z')+line('M200 20h50v49H200Z','hot')+
  shape('M286 20h41v49H286Z')+line('M344 20h41v49H344Z','hot')+
  label(63,94,'干渉')+label(200,94,'接触')+label(335,94,'隙間')],
 printLayout:['枠の端には余白を、部品と部品の間には間隔を取ります。',()=>
  line('M85 8H315V82H85Z')+shape('M114 25h73v43H114Z')+shape('M213 25h72v43H213Z')+
  mark('M86 46H113M187 46H213M286 46H314')+guide('M68 46H85M200 46V87M315 46H333')+
  label(48,51,'余白')+label(352,51,'余白')+label(200,102,'部品の間隔')],
 start:['平面の長方形を上へ伸ばすと厚みのある板になります。',()=>step(
  shape(profile)+label(100,97,'長方形を描く'),
  shape('M229 46H324V66H229Z')+line('M324 46 371 14V34L324 66Z','side')+
  line('M229 46 276 14H371L324 46Z','top')+mark('M278 65V46m-5 6 5-6 5 6')+label(300,97,'押し出して厚みをつける'))],
 choose:['広い所が面、面と面の境が辺、線の端が点です。',()=>block(134,33,94,49)+line('M134 33h94v49h-94Z','hot')+
  mark('M134 33H228M198 33 160 12H90M147 65H88M257 15H310')+disk(257,15,5)+label(70,17,'辺')+label(68,71,'面')+label(329,20,'点')],
 selectionAssist:['オレンジの線が、まとめて選ぶ辺です。',()=>
  [0,1,2].map(i=>{
   const x=72+128*i;
   return line('M'+(x-50)+' 16h100v52h-100Z',i===1?'':'mark')+
    disk(x-22,42,12,i===0?'':'mark')+disk(x+22,42,12,i===0?'':'mark')+
    label(x,93,['外周だけ','内周だけ','外周と内周'][i]);
  }).join('')],
 selectionScope:['選ぶ間隔を 2 にすると、左端から1つおきに3本の縁を選べます。',()=>
  [0,1].map(i=>{
   const x=98+204*i;
   return shape('M'+(x-81)+' 18h162v51h-162Z')+
    [0,1,2,3,4].map(j=>disk(x-60+j*30,43,9,j===0||i&&j%2===0?'mark':'')).join('')+
    label(x,94,i?'② 間隔 2 で選択':'① 左端の縁を選ぶ');
  }).join('')+line('M184 43H215m-6 -6 6 6-6 6')],
 selectionTools:['X 方向で部品の中央を基準にすると、右の辺と対になる左の辺を追加できます。',()=>
  [0,1].map(i=>{
   const x=98+i*202;
   return shape('M'+(x-58)+' 17h116v52h-116Z')+guide('M'+x+' 7v72')+
    mark('M'+(x+58)+' 17v52'+(i?'m-116 -52v52':''))+
    label(x,95,i?'② 対称側を追加':'① 右の辺を選ぶ');
  }).join('')+line('M182 43H215m-6 -6 6 6-6 6')],
 rectangle:['長方形の対角にある2つの角を順番に選びます。',()=>shape('M134 18h132v60H134Z')+guide('M134 18 266 78')+
  disk(134,18)+disk(266,78)+label(91,22,'① 角')+label(318,83,'② 反対の角')],
 centerRect:['中心を選び、そこから角まで広げます。',()=>shape('M120 13h148v70H120Z')+guide('M120 13 268 83M120 83 268 13')+
  mark('M194 48 268 83')+disk(194,48)+disk(268,83)+guide('M98 48H187')+label(68,53,'① 中心')+label(308,88,'② 角')],
 circle:['円の直径は中心を通る端から端、半径は中心から端です。',()=>disk(100,43,35,'shape')+disk(295,43,35,'shape')+
  mark('M65 43H135M295 43H330')+disk(100,43)+disk(295,43)+label(100,98,'直径 40 mm')+label(295,98,'半径 20 mm')],
 polygon:['多角形の半径は中心から頂点までです。',()=>shape('M151 44 175 6H224L248 44 224 82H175Z')+
  mark('M199 44H248l34-16h16')+disk(199,44)+disk(248,44)+label(320,33,'頂点')+label(119,49,'中心')+label(201,100,'中心から頂点までが半径')],
 gap:['2本の線の端が離れている場合と、端がつながった場合。',()=>step(
  line('M48 12v58h74M141 52V12H48')+disk(122,70)+disk(141,52)+guide('M122 70h19V52')+label(95,98,'端が離れている'),
  shape('M251 12v58h93V12Z')+disk(344,70)+label(298,98,'端をつなぐ'))],
 sketchOffset:['元の線と一定の距離を保つ内側の線を作ります。',()=>shape('M73 11h184v77H73Z')+
  line('M91 29h148v41H91Z','hot')+mark('M239 53H257m-14-4-4 4 4 4m10 0 4-4-4-4')+label(161,54,'新しい線')+label(311,23,'元の線')+label(311,59,'一定の距離')],
 fillet:['角を弧で丸めるフィレットと、直線で斜めに削る面取りの違い。',()=>shape('M50 73V12H104Q141 12 141 49V73Z')+
  guide('M104 12h37v37M307 12h37v37')+mark('M104 12Q141 12 141 49')+
  shape('M253 73V12H307L344 49V73Z')+mark('M307 12 344 49')+label(96,98,'フィレット（丸く）')+label(300,98,'面取り（斜めに）')],
 shell:['上の面を開口にして、側面と底だけを残した箱の断面。',()=>step(
  shape('M43 15h105v58H43Z')+mark('M43 15h105')+label(96,98,'開けたい面を選ぶ'),
  shape('M244 15h11v47h84V15h11v58H244Z')+mark('M244 15h11M339 15h11')+label(297,98,'壁と底が残る'))],
 enclose:['中の部品にすき間を加えて、外側に本体とふたを作ります。',()=>step(
  shape('M57 23h79v42H57Z')+label(97,98,'囲む部品'),
  shape('M260 23h79v42H260Z')+line('M240 41V6h119v35h-9V15H249v26Z','hot')+
  line('M240 45h9V73h101V45h9V82H240Z','side')+label(300,98,'すき間を残したケース'))],
 split:['平面を境にして、上の部品と下の部品に分けます。',()=>step(
  block(49,26,70,51)+line('M32 56 69 33H164L127 56Z','plane')+label(96,99,'分割平面'),
  block(249,66,70,19)+block(249,24,70,19)+label(298,103,'別の部品に分かれる'))],
 hole:['穴の断面。皿ねじ穴は入口に傾斜があり、キャップボルト穴は段の底が平らです。',()=>
  shape('M12 13H53V71H12ZM75 13H116V71H75Z')+mark('M53 13V71M75 13V71')+
  shape('M148 13H171L189 31V71H148ZM211 71V31L229 13H252V71Z')+mark('M171 13L189 31V71M211 71V31L229 13')+
  shape('M284 13H307V31H325V55H347V31H365V13H388V71H284Z')+mark('M307 13V31H325V55H347V31H365V13')+
  label(64,98,'貫通穴')+label(200,98,'皿ねじ穴')+label(336,98,'キャップボルト穴')],
 circular:['円の周りに並べた6個と、縦横に並べた8個。',()=>disk(96,42,33,'dash')+disk(96,42,3)+
  Array.from({length:6},(_,i)=>disk(96+33*Math.cos(i*Math.PI/3),42+33*Math.sin(i*Math.PI/3),9,i?'shape':'hot')).join('')+
  Array.from({length:8},(_,i)=>disk(247+33*(i%4),27+31*Math.floor(i/4),9,i?'shape':'hot')).join('')+
  label(96,99,'円形状（6個）')+label(297,99,'矩形状（4 × 2個）')],
 mirror:['左右の部品が中心の鏡から同じ距離に並びます。',()=>shape('M102 10h32v38h42v24H102Z')+
  line('M298 10h-32v38h-42v24h74Z','hot')+guide('M200 5v77')+label(139,96,'元の形')+label(200,96,'鏡')+label(264,96,'コピー')],
 thread:['ねじの隣り合う2つの山の間隔がピッチです。',()=>shape('M53 69 74 42 95 69 116 42 137 69 158 42 179 69 200 42 221 69 242 42 263 69 284 42 305 69 326 42 347 69V89H53Z')+
  guide('M158 41V23M200 41V23')+mark('M158 27h42m-5-4 5 4-5 4m-32 0-5-4 5-4')+label(180,17,'ピッチ')+label(281,22,'ねじ山')+disk(284,42)],
 testPiece:['棒の左右に同じすき間を設けます。直径の差は片側のすき間の2倍です。',()=>shape('M95 18h46v54h118V18h46v68H95Z')+
  line('M160 5h80v55h-80Z','hot')+mark('M141 42h19M240 42h19')+label(200,35,'棒')+label(60,47,'片側')+label(340,47,'片側')+
  line('M82 42H141M259 42H318','dash')+label(199,103,'両側にすき間')],
 snapLid:['ふたの内側の溝に本体側の山がはまり、ふたを留めます。',()=>shape('M210 20h25V96h-25V67l-12-12 12-12Z')+
  line('M170 0h154v13H191v28l-12 14 12 14v14h-21Z','hot')+
  line('M71 52h106M202 55l62 0M227 80h47','dash')+label(119,21,'ふた')+label(48,57,'溝')+label(301,59,'山')+label(303,84,'本体')],
 section:['平面を通した位置の断面では、内部の空洞も見えます。',()=>step(
  block(51,26,68,49)+line('M26 55 72 28h94l-46 27Z','plane')+label(96,98,'見る位置を決める'),
  line('M245 10h108v65H245ZM258 22v41h82V22Z','shape')+label(300,49,'空洞')+label(300,98,'断面を確認'))],
 ratchet:['12個の歯がある場合、1クリックで30度進みます。',()=>disk(145,51,37,'shape')+
  Array.from({length:12},(_,i)=>disk(145+37*Math.sin(i*Math.PI/6),51-37*Math.cos(i*Math.PI/6),3,i<2?'pick':'side')).join('')+
  mark('M145 14v37l18.5-32M145 25A26 26 0 0 1 158 28.5')+label(199,22,'30°')+label(270,65,'12段で1周')],
};
const shared={extrude:'start',offsetExtrusion:'sketchOffset',ribFoot:'reinforcementRibSupport',support3mf:'printSupport',chamfer:'fillet',rectangular:'circular',sketchMirror:'mirror',threadMate:'thread',freeScrew:'thread',bossJoint:'testPiece',hingeLock:'snapLid'};
export function manualFigure(key){
 const fig=diagrams[shared[key]||key];
 if(!fig)return null;
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 400 109');
 svg.setAttribute('role','img');
 svg.setAttribute('aria-label',fig[0]);
 svg.setAttribute('class','manual-figure');
 svg.innerHTML=fig[1]();
 return svg;
}
