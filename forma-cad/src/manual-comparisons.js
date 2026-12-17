// Fixed, illustrative sections. The examples are deliberately independent
// of actual CAD data and the inspection / validation code.
export const comparisons=Object.create(null);
function example(keys,task,yes,no,draw){
 for(const key of keys.split(' '))comparisons[key]={task,yes,no,draw};
}
const path=(d,c='shape')=>'<path class="'+c+'" d="'+d+'"/>';
const line=d=>path(d,'');
const mark=d=>path(d,'mark');
const guide=d=>path(d,'dash');
const rect=(x,y,w,h,c='shape')=>'<rect class="'+c+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="1"/>';
const dot=(x,y,r,c='bore')=>'<circle class="'+c+'" cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
const text=(x,y,str)=>'<text x="'+x+'" y="'+y+'">'+str+'</text>';

// Each half of a comparison has its own 160 × 90 viewBox.
example('start sketch line spline finishSketch gap extrude trace sketchMirror makeTag boundary','輪郭の内側を押し出すには','線の端をつなぐ','わずかに開いている',ok=>
 ok?path('M26 72V20H105L134 47V72Z')+dot(105,20,4,'pick'):
 line('M91 20H26V72H134V47L105 20')+dot(91,20,4,'pick')+dot(105,20,4,'pick')+dot(98,20,15,'mark'));
example('fillet chamfer filletEdit choose','角を1本だけ加工するには','辺を1本だけ選ぶ','面を選ぶと周囲も対象',ok=>
 path('M22 33H108V76H22Z')+path('M108 33 137 14V57L108 76Z','side')+
 path('M22 33 51 14H137L108 33Z',ok?'top':'hot')+mark(ok?'M22 33H108':'M22 33 51 14H137L108 33Z')+dot(71,ok?33:23,4,'pick'));
example('hole simpleBoss nutPocket storageTray','穴やくぼみを内側に収めるには','縁に材料を残す','外まで突き抜ける',ok=>
 rect(23,14,114,62)+dot(ok?80:128,45,22,ok?'bore':'hot')+
 (ok?mark('M102 45H137m-5-4 5 4-5 4m-25 0-5-4 5-4'):mark('M137 24V66')));
example('shell thinCheck health makeTray','内側に空間を残すには','壁厚を控えめにする','左右の壁がぶつかる',ok=>
 ok?path('M26 16H39V61H121V16H134V74H26Z')+mark('M26 16H39M121 16H134'):
 rect(26,16,108,58)+rect(70,16,20,58,'overlap')+guide('M80 8V82'));
example('sketchOffset offsetExtrusion thin','内側へ線をずらすには','細い場所にも線が通る','くびれた所で線が交差',ok=>
 line('M15 12H61V33H99V12H145V78H99V57H61V78H15Z')+
 mark(ok?'M22 19H54V40H106V19H138V71H106V50H54V71H22Z':'M31 28H45V49H115V28H129V62H115V41H45V62H31Z'));
example('split enclose trimSurface section makeHinge makeCover','立体の中で分けるには','平面が中を横切る','平面が立体の外にある',ok=>
 rect(36,28,88,50)+path(ok?'M14 60 34 44H146L126 60Z':'M14 21 34 5H146L126 21Z','plane')+
 (ok?mark('M36 52H124'):guide('M36 23V28M124 23V28')));
example('join','一つにつなぐには','2つの立体が重なる','間にすき間がある',ok=>
 rect(13,12,65,44)+rect(ok?64:90,34,58,42,'violet')+(ok?rect(64,34,14,22,'hot'):mark('M80 45H88')));
example('loft','断面を順番につなぐには','下から順に選ぶ','途中を飛ばして戻る',ok=>
 [0,1,2].map((i)=>path('M14 '+(23+i*28)+'l13-12h70l-13 12Z')+text(133,22+i*28,(ok?3-i:[2,3,1][i]))).join('')+
 mark(ok?'M110 73V15m-5 5 5-5 5 5':'M110 73V15l8 30m-6-3 6 3 4-6'));
example('revolve','平らな形を回転させて立体にするには','輪郭は軸の片側に置く','輪郭の中を軸が横切る',ok=>
 rect(ok?91:57,19,48,52)+guide('M80 6V84')+mark('M49 16Q80 3 111 16m-5-7 5 7-8 1'));
example('pipe coil coilJoint','カーブに沿って太さを付けるには','曲がりに余裕がある','内側で重なる',ok=>
 ok?path('M27 78V48A42 42 0 0 1 111 48V78H96V48A27 27 0 0 0 42 48V78Z')+guide('M34 78V48A35 35 0 0 1 104 48V78'):
 path('M27 78V48A42 42 0 0 1 111 48V78Z')+rect(63,47,12,31,'overlap')+guide('M52 78V48A17 17 0 0 1 86 48V78'));
example('sketchMove move mirror circular rectangular surfacePattern honeycomb linkedCopies','別々の形を並べるには','間隔に余裕がある','隣の形と重なる',ok=>
 [0,1,2].map(i=>dot(80+(i-1)*(ok?51:32),45,21,i%2?'violet':'shape')).join('')+
 (ok?mark('M29 15H80m-5-4 5 4-5 4m-41 0-5-4 5-4'):mark('M64 31V59M96 31V59')));
example('thread','メネジのすき間（拡大図）','メネジを自動プルして余裕を作る','すき間がなく、山が当たる',threadSection);
example('makeScrew freeScrew threadMate','ナットとボルトのすき間（拡大図）','逃がし量を付けて自動プル','逃がし量がなく、山が当たる',threadSection);
function threadSection(ok){
 const teeth='M14 59L36 37 58 59 80 37 102 59 124 37 146 59';
 return path(teeth+'V78H14Z')+'<g transform="translate(0 '+(ok?-11:0)+')">'+path(teeth+'V21H14Z','gold')+'</g>'+
  (ok?'':mark(teeth));
}
example('cylinderHinge offsetHinge hingeCheck assembly','軸を穴の中心に合わせるには','軸と穴の中心が同じ','中心がずれて当たる',ok=>
 dot(80,45,37,'shape')+dot(80,45,26)+dot(ok?80:97,45,19,'gold')+guide('M80 4V86M31 45H129')+
 (ok?dot(80,45,3,'pick'):mark('M80 40V50M97 40V50M80 45H97')));
example('snapLid hingeLock','ふたの山を溝に収めるには','山と溝の高さが合う','山が溝を外れて当たる',ok=>
 path('M45 78H69V49L80 40 69 31V13H45Z')+path(ok?'M72 10V28L87 40 72 52V76H99V10Z':'M72 7V12L87 24 72 36V76H99V7Z','violet')+
 (ok?guide('M29 40H121'):path('M72 34 80 40 72 47Z','overlap')));
example('slideLid makeSlide dovetail tSlotFrame','溝に沿って差し込むには','左右に動かす余裕がある','幅が広すぎて入らない',ok=>
 path('M14 21H44V59H116V21H146V79H14Z')+rect(ok?52:35,23,ok?56:90,30,'gold')+
 (ok?guide('M48 15V62M112 15V62'):rect(35,23,9,30,'overlap')+rect(116,23,9,30,'overlap')));
example('bossJoint testPiece audit','穴に軸を差し込むには','穴と軸の間に余裕を残す','軸が太くて入らない',ok=>
 rect(26,10,108,70)+dot(80,45,29)+dot(80,45,ok?21:33,ok?'gold':'hot')+(ok?'':dot(80,45,29,'mark')));
example('ratchet makeDial','爪を歯に掛けるには','爪先が歯の間に入る','爪先が歯まで届かない',ok=>
 path('M13 15H147V29L130 46 113 29 96 46 79 29 62 46 45 29 28 46 13 31Z')+
 path(ok?'M32 73V62L70 48 79 37 87 48 123 62V73Z':'M32 79V74L70 70 79 59 87 70 123 74V79Z','gold')+
 (ok?dot(79,37,3,'pick'):guide('M79 30V58')));
example('ballJoint','球を受けの中で動かすには（断面）','球と受けの間に余裕がある','球が大きくて受けに食い込む',ok=>
 path('M56 19A38 38 0 1 0 104 19L98 27A27 27 0 1 1 62 27Z')+
 rect(73,3,14,31,'gold')+dot(80,48,ok?22:32,'gold')+(ok?'':path('M98 27A27 27 0 1 1 62 27','mark')));
example('motionSetup','開いていく途中も確認するには','動く範囲の外に置く','途中で他の部品と当たる',ok=>
 rect(12,64,128,16)+rect(34,10,11,57,'gold')+dot(39,65,5,'bore')+guide('M39 10A55 55 0 0 1 94 65H39')+
 rect(ok?108:67,36,26,28,ok?'violet':'overlap'));
example('reinforcementRibSupport ribFoot ribCompare','第1層からつないで剥がれにくくするには','底の辺と補強がつながる','底の辺だけで立っている',ok=>
 line('M9 77H151')+path('M76 77 40 54V26L76 5 112 26V54Z')+
 rect(16,24,9,53,'gold')+(ok?rect(12,72,98,5,'gold'):rect(12,72,29,5,'gold'))+
 mark(ok?'M21 44H40M76 72V77':'M64 77H88'));
example('support3mf printSupport','長く張り出した部分を支えるには','張り出しの下まで届く','長い部分が宙に浮く',ok=>
 line('M8 79H152')+path('M17 79V14H142V35H44V79Z')+
 (ok?rect(70,37,6,42,'gold')+rect(119,37,6,42,'gold'):mark('M45 35H142')+guide('M119 38V77')));
example('plate maxDimensions preflight printLayout printSet ribAuto ribMove ribAdjust frame3mf bambu3mf makePrint','プレートに並べるには（上から見た図）','端と部品の間を空ける','枠からはみ出す',ok=>
 rect(24,7,106,76,'top')+rect(34,17,39,56)+rect(ok?83:106,17,37,30,'violet')+dot(98,63,11,'gold')+
 (ok?guide('M78 11V77'):rect(130,17,13,30,'overlap')));
example('color3mf fourColors makeColors paint color autoColor','目の色を別に残すには','目と顔に違う色を割り当てる','同じ色にまとめて見分けにくい',ok=>
 dot(80,45,37,'top')+dot(64,39,6,ok?'ink':'top')+dot(96,39,6,ok?'ink':'top')+
 path('M72 54H88L80 64Z','gold'));
example('drawing pdf makeDrawing drawingSize','図面を1ページに収めるには','寸法も用紙の内側に入れる','寸法が端で切れる',ok=>
 rect(12,9,136,72,'bore')+guide('M18 15H142V75H18Z')+rect(35,ok?40:22,90,28)+
 '<g transform="translate(0 '+(ok?0:-14)+')">'+line('M35 36V23M125 36V23M35 28H60M100 28H125')+text(80,32,'40')+'</g>'+
 (ok?'':mark('M13 9H147')));
example('constraints diagnostics','水平な線の長さを決めるには','長さを1つ決める','違う長さを2つ指定する',ok=>
 line('M28 43H132')+dot(28,43,4,'pick')+dot(132,43,4,'pick')+guide('M28 12V38M132 12V38')+
 line('M28 19H60M100 19H132')+text(80,24,'30')+(ok?'':mark('M28 53V72M132 53V72M28 66H60M100 66H132')+text(80,71,'40')));
example('text qr imageRelief','小さな凹凸を印刷用に作るには','線の間に余裕を残す','狭くて隣の線とつながる',ok=>
 rect(13,14,134,62,'top')+[0,1,2,3,4].map(i=>rect(24+(ok?24:17)*i,23,16,44,'side')).join('')+
 (ok?mark('M40 44H48'):rect(24,38,83,15,'overlap')));
