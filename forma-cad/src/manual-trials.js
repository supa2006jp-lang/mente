// Worked numbers for the reader only. Never set or look up a real modeling field here.
export const trials=Object.create(null);
function demo(keys,label,unit,min,max,step,start,draw){
 for(const key of keys.split(' '))trials[key]={label,unit,min,max,step,start,draw};
}
const path=(d,c='shape')=>'<path d="'+d+'" class="'+c+'"/>';
const line=d=>path(d,'');
const mark=d=>path(d,'mark');
const guide=d=>path(d,'dash');
const rect=(x,y,w,h,c='shape')=>'<rect class="'+c+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>';
const circle=(x,y,r,c='shape')=>'<circle class="'+c+'" cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
const label=(x,y,str)=>'<text x="'+x+'" y="'+y+'">'+str+'</text>';
const number=value=>String(+value.toFixed(2)).replace('-','−');
const group=(transform,s)=>'<g transform="'+transform+'">'+s+'</g>';
const span=(x0,x1,y)=>mark('M'+x0+' '+y+'H'+x1+'m0-4v8M'+x0+' '+(y-4)+'v8');
const around=(x,y,r,a)=>[x+r*Math.sin(a),y-r*Math.cos(a)].join(',');
const ring=(count,draw)=>Array.from({length:count},(_,i)=>draw(i,i*2*Math.PI/count)).join('');

// ViewBox 360 × 124. Each example returns an SVG and a plain-language caption.
demo('start extrude makeTag','押し出す距離','mm',1,25,1,5,v=>{
 const y=112-v*3;
 return [rect(82,y,135,112-y)+path('M82 '+y+'l53-28H270l-53 28Z','top')+
  path('M217 112V'+y+'l53-28V84Z','side')+mark('M55 112H70M55 '+y+'H70M62 '+y+'V112')+label(32,(112+y)/2+4,v+' mm'),
  '40 × 30 mmの長方形が、厚さ'+v+' mmの板になります。'];
});
demo('rectangle centerRect measure dimensions','長方形の幅','mm',10,80,5,40,v=>{
 const x=180-v*1.8;
 return [rect(x,33,3.6*v,76)+span(x,360-x,20)+label(180,77,v+' mm'),'高さは固定です。幅だけを変えています。'];
});
demo('circle sphere','直径','mm',8,50,2,30,v=>{
 const r=v;
 return [circle(180,62,r)+guide('M'+(180-r)+' 62h'+(r*2))+mark('M180 62h'+r)+circle(180,62,3,'pick')+
  label(287,67,'半径 '+v/2+' mm'),'中心からふちまでの半径は、直径の半分です。'];
});
demo('polygon','辺の数','辺',3,12,1,6,v=>[
 path('M'+ring(v,(_,a)=>around(180,62,53,a)+' ')+'Z')+circle(180,62,53,'dash')+circle(180,62,3,'pick'),
 '頂点を通る円の大きさを保ったまま、正'+v+'角形になります。']);
demo('fillet chamfer filletEdit','角を削る幅','mm',1,10,1,4,v=>{
 const r=v*6;
 return [[0,1].map(i=>group('translate('+(i*170+28)+' 0)',
  path('M0 89V15H'+(130-r)+(i?'l'+r+' '+r:'a'+r+' '+r+' 0 0 1 '+r+' '+r)+'V89Z')+
  guide('M'+(130-r)+' 15H130v'+r)+mark('M'+(130-r)+' 15'+(i?'l'+r+' '+r:'a'+r+' '+r+' 0 0 1 '+r+' '+r))+
  label(65,113,i?'面取り':'フィレット'))).join(''),
  '直角の角を、左は半径'+v+' mmの丸み、右は幅'+v+' mmの斜面にします。'];
});
demo('shell makeTray thinCheck','壁厚','mm',1,9,.5,2,v=>{
 const t=5*v;
 return [path('M80 20H'+(80+t)+'V'+(110-t)+'H'+(280-t)+'V20H280V110H80Z')+
  span(80+t,280-t,41)+label(180,30,40-2*v+' mm'),
  '外幅40 mmの箱の内幅は、左右の壁厚を引いて'+(40-2*v)+' mmです。'];
});
demo('thin sketchOffset offsetExtrusion','内側への幅','mm',.5,6,.5,2,v=>{
 const t=v*5;
 return [rect(76,12,208,100)+rect(76+t,12+t,208-2*t,100-2*t,'bore')+span(76,76+t,60),
  '四辺をそれぞれ'+v+' mm内側へ寄せると、内側の幅は元より'+v*2+' mm小さくなります。'];
});
demo('hole section','穴の深さ','mm',1,10,1,4,v=>{
 const depth=17+9*v;
 return [(v===10?rect(60,17,93,90)+rect(207,17,93,90):path('M60 17H153V'+depth+'H207V17H300V107H60Z'))+
  guide('M180 5V118')+mark('M153 17V'+depth+'M207 17V'+depth)+
  (v<10?mark('M153 '+depth+'H207'):''),
  v===10?'厚さ10 mmの板を貫通します。':'厚さ10 mmの板に、底が'+(10-v)+' mm残ります。'];
});
demo('pipe','壁厚','mm',.5,4,.5,1,v=>[
 circle(180,62,52)+circle(180,62,52-10.4*v,'bore')+span(128+10.4*v,232-10.4*v,62),
 '外径10 mmから両側の壁の分を引くと、内径は'+(10-2*v)+' mmです。']);
demo('split enclose makeCover','底から分ける位置','mm',10,50,1,30,v=>{
 const y=116-v*1.8;
 return [rect(99,8,162,y-8,'gold')+rect(99,y,162,116-y)+mark('M69 '+y+'H291')+
  label(310,(y+8)/2+5,(60-v)+' mm')+label(310,(y+116)/2+5,v+' mm'),
  '高さ60 mmを下'+v+' mmと上'+(60-v)+' mmに分けます。'];
});
demo('offset pull','移動する距離','mm',-20,20,1,10,v=>{
 const y=62-2*v;
 return [guide('M46 62H314')+path('M61 '+(y+10)+'l44-20H299l-44 20Z','plane')+
  mark('M180 62V'+y)+circle(180,62,3,'pick')+label(321,67,'基準'),
  v===0?'元の面と同じ位置です。':'この図では基準から'+(v>0?'上':'下')+'へ'+Math.abs(v)+' mm移動します。'];
});
demo('move sketchMove motionSetup','回転角度','°',-180,180,5,45,v=>[
 circle(180,62,52,'dash')+rect(180,45,49,17,'top')+group('rotate('+(-v)+' 180 62)',rect(180,45,49,17,'gold'))+circle(180,62,4,'pick'),
 '角の印を中心に回します。図ではプラスの角度で反時計回りに動きます。']);
demo('resize','倍率','%',25,150,5,75,v=>[
 rect(180-v,62-v*.32,v*2,v*.64)+rect(80,30,200,64,'dash')+label(180,67,number(.8*v)+' mm'),
 '元の幅80 mmに'+v+'%を掛けた幅が、'+number(.8*v)+' mmです。破線は元の大きさです。']);
demo('mirror sketchMirror','軸からの距離','mm',4,30,1,14,v=>{
 const d=v*4.5;
 return [guide('M180 8V116')+[-1,1].map(i=>group('translate('+(180+i*d)+' 0) scale('+(-i)+' 1)',
  path('M-16 87V39L16 53V87Z',i===1?'violet':'shape')+circle(0,68,3,'pick'))).join('')+span(180-d,180+d,23),
  '基準の線から左右へ'+v+' mmずつ。印の間は'+(v*2)+' mmになります。'];
});
demo('circular','1周の個数','個',2,16,1,6,v=>[
 circle(180,62,48,'dash')+ring(v,(i,a)=>circle(180+48*Math.sin(a),62-48*Math.cos(a),8,i===0?'gold':'shape'))+circle(180,62,3,'pick'),
 '1周を'+v+'等分すると、隣までの角度は'+number(360/v)+'°です。']);
demo('rectangular surfacePattern','横の個数','個',2,8,1,4,v=>[
 ring(v,i=>[32,74].map(y=>rect(166+39*(i-(v-1)/2),y,28,26,i||y!==32?'shape':'gold')).join('')),
 '横'+v+'個を2列並べると計'+(2*v)+'個です。中心間隔15 mmなら横の両端の中心は'+((v-1)*15)+' mm離れます。']);

// Do not conflate the signed pull used for a selected face with the
// positive relief entered in the nut and mating-thread dialogs.
function threadDemo(distance){
 const gap=-67*distance;
 const profile='M54 78L75 57 96 78 117 57 138 78 159 57 180 78 201 57 222 78 243 57 264 78 285 57 306 78';
 return [path(profile+'V112H54Z')+
  path('M54 '+(78-gap)+ring(12,i=>'L'+(75+21*i)+' '+((i%2?78:57)-gap))+'V10H54Z','gold')+
  label(180,31,'メネジ')+label(180,101,'ボルト')+(distance?'':mark(profile)),
  distance?'メネジの山を引っ込めると白いすき間ができます。図は変化を拡大しています。':'自動プルなしの例です。山に余裕がなく、同じ径・ピッチでもはまらないことがあります。'];
}
demo('thread','プル距離','mm',-.3,0,.05,-.1,threadDemo);
demo('threadMate freeScrew makeScrew','逃がし量','mm',0,.3,.05,.15,v=>threadDemo(-v));
demo('offsetHinge cylinderHinge hingeCheck makeHinge','ふたの開き','°',0,180,5,70,v=>[
 path('M180 91H264V113H180Z')+guide('M180 91V8')+
 group('rotate('+(-v)+' 180 91)',rect(180,82,84,9,'gold'))+circle(180,91,6,'pick'),
 v===180?'ふたが反対側まで開きます。実際には途中で本体と当たらないか確認します。':v?'軸を中心に、閉じた状態から'+v+'°開いた様子です。':'0°でふたが閉じた状態です。']);
demo('snapLid hingeLock','山の出っ張り','mm',.1,1.2,.1,.5,v=>{
 const x=155+27*v;
 return [path('M77 14H155V43L'+x+' 62 155 81V110H77Z')+
  path('M163 14V39L205 62 163 85V110H245V14Z','violet')+
  mark('M155 43L'+x+' 62 155 81')+guide('M155 35V89')+label(116,66,'本体')+label(220,39,'ふた'),
  '山の先が本体から'+v+' mm出ています。溝への掛かりと外しやすさを試し刷りで確かめます。'];
});
demo('slideLid makeSlide','ふたの引き出し量','mm',0,80,5,25,v=>[
 rect(27,18,161,88)+rect(33,24,149,76,'bore')+rect(28+2*v,26,159,72,'gold')+line('M28 26H188M28 98H188'),
 '上から見た例です。ふたを右に引き出すには、ケースの外にも動かすための空間が必要です。']);
demo('ratchet makeDial','歯数','枚',6,24,2,12,v=>{
 const a=2*Math.PI/v;
 return [path('M'+ring(v,(_,theta)=>around(180,62,44,theta)+' '+around(180,62,54,theta+a/2)+' ')+'Z')+
  circle(180,62,23,'bore')+path('M180 62V18A44 44 0 0 1 '+around(180,62,44,a)+'Z','plane')+
  label(285,67,number(360/v)+'°'),'1周360°を'+v+'個の歯で区切ると、1段は'+number(360/v)+'°です。'];
});
demo('coil coilJoint','ピッチ','mm',3,10,.5,8,v=>{
 const pts=ring(121,i=>[180+61*Math.cos(i*Math.PI/20),108-v*.08*i+6*Math.sin(i*Math.PI/20)].join(',')+' ');
 return [path('M'+pts,'helix')+guide('M180 6V118')+mark('M260 108V'+(108-9.6*v)),
  '線の中心は1周で'+v+' mm、3周で'+number(v*3)+' mm上がります。'];
});
demo('testPiece bossJoint audit','片側のすき間','mm',0,.6,.05,.2,v=>[
 rect(98,6,164,112)+circle(180,62,36+29*v,'bore')+circle(180,62,36,'gold')+label(180,67,'軸'),
 '直径10 mmの軸なら穴の内径は'+number(10+2*v)+' mmです。すき間を拡大して示しています。']);
demo('ribFoot reinforcementRibSupport ribCompare','第1層の帯の幅','mm',1,16,1,6,v=>[
 rect(52,62-3*v,256,6*v,'gold')+rect(52,60,256,4)+circle(52,62,3*v,'gold')+circle(308,62,3*v,'gold')+line('M52 62H308'),
 '底を上から見た図です。帯を太くすると、細い辺の周りでプレートに触れる面積が増えます。']);
demo('printLayout plate makePrint ribMove ribAdjust preflight','部品の間隔','mm',0,40,2,10,v=>{
 const d=v*.6;
 return [rect(126,8,108,108,'top')+rect(140-d/2,35,40,54)+rect(180+d/2,35,40,54,'gold')+
  (v?span(180-d/2,180+d/2,27):mark('M180 35V89')),
  v?'上から見た例です。間隔を広げると、両端の余白が小さくなります。':'部品が接しています。別々に印刷するなら間隔を空けます。'];
});
demo('printProfile','積層ピッチ','mm',.1,.3,.05,.2,v=>{
 const n=Math.ceil(3/v);
 return [ring(n,i=>rect(92,111-(i+1)*v*32,176,32*v,i%2?'shape':'top')),
  '同じ高さで積む例です。'+v+' mmずつ'+n+'層で'+number(n*v)+' mmになります。'];
});
demo('drawing makeDrawing pdf','縮尺の分母','',1,5,1,2,v=>[
 rect(50,6,260,112,'bore')+rect(180-103/v,62-41/v,206/v,82/v)+label(180,67,'1対'+v),
 '縮尺1対'+v+'では、実物100 mmを紙に'+number(100/v)+' mmで描きます。寸法には100 mmと書きます。']);
