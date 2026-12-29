import {safe,button,group,note,textField,toggle,range,select,block,xy} from './organic-fields.js';
import {keyOf} from './organic-edit.js';
import {branchLinked,targetsFor} from './organic-rig.js';
import {brushNames} from './organic-brush.js';
import {outlineExample} from './organic-outlines.js';

const directions=['X','Y','Z'].map(k=>[k,k+' 軸']);
const guards={ball:'球で囲む',bore:'円柱で穴を守る',flat:'平面を守る'};
const icons={
 grab:'M4 20C7 20 9 17 10 11C11 8 13 8 14 11C15 17 17 20 20 20 M12 10V2 M8 6L12 2L16 6',
 inflate:'M2 17C5 17 6 8 12 8S19 17 22 17 M12 12V20 M8 16H16 M5 5L8 2 M19 5L16 2',
 deflate:'M2 9C6 9 6 18 12 18S18 9 22 9 M8 6H16 M12 2V13 M9 10L12 13L15 10',
 smooth:'M2 7L6 4L10 8L14 4L18 7L22 4 M2 17Q7 13 12 16T22 16'
};
const brushButton=(name,t,art='')=>'<button type="button" data-brush="'+name+'" aria-pressed="'+(t?.brush===name)+'">'+art+brushNames[name]+'</button>';
export const quickTools=()=>'<div class="og-quick" role="group" aria-label="表面を直接編集">'+Object.entries(icons).map(([name,path])=>
 brushButton(name,null,'<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24"><path d="'+path+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>')).join('')+'</div>';

export function pointPanel(s,h){
 const v=s.pointSections?.[keyOf(h)],type=v?.shape||'common';
 const individual=select('localShape','この点の断面',type,[['common','全体と同じ'],['circle','円'],['ellipse','楕円'],['round','角丸四角'],['drop','涙滴']])+
   (v&&type!=='circle'?range('localRatio','この点の厚み',Math.round((v.ratio??1)*100),15,100,1,' %')+
    range('localRoll','この点の回転',v.roll||0,-180,180,1,'°'):'');
 return block('点ごとの断面',individual+note('隣の点まで自然につながります。元の形に戻すには「全体と同じ」を選びます。'));
}
export function posePanel(s,h,t){
 return block('関節で曲げる',group(select('poseAxis','回転軸',t.poseAxis,directions)+textField('poseAngle','角度（°）',t.poseAngle,'min="-180" max="180"'))+
   group(select('poseSide','曲げる側',t.poseSide,[['tip','点 '+(h.i+1)+' から先端へ'],['root','点 '+(h.i+1)+' から根元へ']])+button('pose','この点で曲げる'))+
   (h.kind==='points'&&s.blobs.length&&!s.symmetric?toggle('carryBlobs','近くのふくらみも動かす',t.carryBlobs):'')+
   note('選んだ点を中心に、点と点の距離を保って回します。逆に曲げるには角度をマイナスにします。'));
}

export function branchPanel(s,h,t){
 const b=s.branches[+h.kind.slice(6)],linked=branchLinked(s,h.kind);
 const options=[['','自由に動かす'],...targetsFor(s,h.kind).map(p=>[keyOf(p),(p.kind==='points'?'中心線':p.kind==='blobs'?'ふくらみ':'枝 '+(+p.kind.slice(6)+1))+' ・ '+(p.i+1)])];
 const end=(key,label)=>select(key,label,b[key]?.offset?'surface':keyOf(b[key]),b[key]?.offset?[['surface','選んだ表面'],...options]:options);
 return block('枝 '+(+h.kind.slice(6)+1)+' の接続先',group(end('anchor','根元')+end('endAnchor','先端'))+
    note('接続した端は、相手の点を動かしたときに一緒に動きます。'))+
  block('枝を複製・反転',toggle('branchMirror','この枝だけ左右を連動',linked)+
    group(button('detach',linked?'反対側を独立した枝にする':'反転して複製'))+
    group(select('copyAxis','回転軸',t.copyAxis,directions)+textField('copyAngle','角度（°）',t.copyAngle)+button('duplicate','回転して複製'))+
    note('反転の基準は「変形」の対称面です。回転コピーは根元を中心に作ります。'));
}
const hints={
 grab:'表面をつまんでドラッグします。広い範囲を動かすときは半径を大きくします。',
 inflate:'膨らませたいところを軽く押すか、なぞります。',
 deflate:'くぼませたいところを押すか、なぞります。',
 smooth:'表面の凹凸や継ぎ目をなぞると、角が丸くなります。',
 ridge:'なぞった場所が細く盛り上がります。毛並みや羽の軸に使えます。',
 groove:'表面に沿って溝を彫ります。口や羽の境目を描くのに向いています。',
 refine:'細かくしたい所を押すか、なぞります。あとから小さな半径で描き込めます。',
 cut:'表面を1回押すと、その位置を中心に楕円体で削ります。',
 guard:'守りたい所を1回押します。青紫色が保護範囲です。',
 bridge:'1か所目を選んだ後、別の面か同じ面の離れた所を押します。'
};
export function surfaceHint(t){
 return t.brush==='bridge'&&t.firstHit?'2か所目を選んでください。Esc で中止できます。':hints[t.brush]||'画面下の4つのボタンから操作を選んでください。';
}
const field=(k,label,v)=>textField(k,label,v,'min="0.2" max="2000"');
const shapeSize=(t)=>group(['幅 X','奥行き Y','高さ Z'].map((label,i)=>field('cut'+i,label,t.cut[i])).join(''))+
  textField('roundCut','ふちの丸み（mm）',t.roundCut,'min="0" max="100"');
const switchIndex=(key,label,items,i)=>select(key,label,i,items.map((q,num)=>[num,(num+1)+'　'+(q.center||q).map(v=>Number(v.toFixed(2))).join(' / ')]));
export function surfacePanel(s,t,bodies){
 const b=t.brush,hasCut=s.cuts?.length,hasGuard=s.guards?.length;
 let tools='';
 if(b==='cut'){
  const i=Math.min(t.cutIndex,hasCut-1),cut=s.cuts?.[i];
  tools=shapeSize(t)+(cut?block('作ったくぼみ',switchIndex('cutIndex','位置 X / Y / Z',s.cuts,i)+xy('holeAt',cut.center)+
   group(button('cutResize','上の寸法に変更')+button('cutRemove','このくぼみを消す'))):'');
 }else if(b==='guard'){
  const i=Math.min(t.guardIndex,hasGuard-1),g=s.guards?.[i];
  tools=select('guardKind','保護の形',t.guardKind,Object.entries(guards))+
   group(field('guardRadius',t.guardKind==='flat'?'面の前後（mm）':'半径（mm）',t.guardRadius)+
    (t.guardKind==='ball'?'':select('guardAxis','方向',t.guardAxis,[['auto','押した面の法線'],...directions])))+
   note(t.guardKind==='bore'?'穴の中心を通る軸を選び、穴の外側まで覆います。追加後に中心の座標を調整できます。':t.guardKind==='flat'?'押した平面の両側を、指定した厚みずつ守ります。':'球体関節などをすっぽり囲みます。中心は追加後に動かせます。')+
   (g?block('追加した保護',switchIndex('guardIndex',guards[g.kind]+' ・ '+safe(g.radius)+' mm',s.guards,i)+xy('guardAt',g.center)+
    group(button('guardResize',g.kind==='flat'?'上の厚みに変更':'上の半径に変更')+button('guardRemove','この保護を消す'))):'')+
   note(s.targets?.length===1?'確定時に保護内の加工面を元の部品から戻します。加工部全体と周りの余白を含めてください。':'くぼみと表面操作から保護します。元の加工面を残すには下で既存の部品を1つ選びます。');
 }else if(b&&b!=='bridge'){
  tools=range('radius','ブラシ半径',t.radius,.5,Math.max(35,Math.ceil(t.radius)),.5,' mm')+
   (b==='refine'?field('edge','目標の辺の長さ（mm）',t.edge)+note('面の増えすぎを防ぐため、設定値に届く前に止まることがあります。'):
    range('power','強さ',t.power,1,100,1,' %')+toggle('autoDetail','なぞった所を自動で細かくする',t.autoDetail))+
    (b==='grab'?select('pullMode','動かす方向',t.pullMode,[['screen','ドラッグした方向'],['normal','表面に垂直（上下にドラッグ）'],...directions]):'');
 }
 return block(b?brushNames[b]:'表面を直接編集',note(surfaceHint(t))+tools+
   (b?group(button('stopBrush','操作を終了（Esc）')):''))+
   block('描く・削る・保護する',group(brushButton('ridge',t)+brushButton('groove',t)+brushButton('cut',t))+
    group(brushButton('refine',t)+brushButton('guard',t))+
    (s.surface?.length?group(button('removeStroke','最後の表面操作を消す（'+s.surface.length+'）')):'')+
    note('余白をドラッグすると視点を変えられます。'))+
   (bodies.length?block('既存の部品から始める',select('source','使う部品',t.source||bodies[0].id,bodies.map(p=>[p.id,p.name]))+
    group(button('useBody','この部品の表面を編集'))+note('いまの作業を置き換えます。作成前なら「元に戻す」で戻れます。')):'');
}

export function padPoints(pts){
 return pts.map(([x,y])=>Number(x.toFixed(2))+','+Number((232-y).toFixed(2))).join(' ');
}
export function outlinePanel(s,t){
 const o=t.pads??=structuredClone(s.outlines||outlineExample());
 const pad=(k,title)=>'<div><b>'+title+'</b><svg data-outline="'+k+'" role="img" aria-label="'+title+'の輪郭" viewBox="0 0 200 232">'+
  '<path d="M100 0V232M0 116H200" stroke="#93aebd" stroke-width="1.4" stroke-dasharray="4 4"/><polygon points="'+padPoints(o[k])+'"/></svg>'+
  button('clear'+k,title+'を消す')+'</div>';
 return block('正面と右面から形を作る',note('両方の枠に外周をひと筆で描きます。線は自動で閉じて高さをそろえます。')+
  '<div class="og-pads">'+pad('front','正面')+pad('side','右面')+'</div>'+
  group(field('ow','幅 X',o.width)+field('od','奥行き Y',o.depth)+field('oh','高さ Z',o.height))+
  group(textField('oz','底の位置 Z',o.z??0)+button('samplePads','見本に戻す'))+
  group(button('buildPads',s.outlines?'輪郭を更新':'この輪郭で作り直す'))+
  note('同じ高さのいちばん外側の線を使い、楕円の断面でつなぎます。穴や二股の形はあとから加工します。'));
}
