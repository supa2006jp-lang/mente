import {anatomy} from './organic-photo-register.js';
import {photoViews} from './organic-photo-scan.js';
import {photoTools3D} from './organic-photo-compare.js';
import {maskOn} from './organic-mask.js';
import {safe,button,group,note,textField,toggle,range,select,block,xy} from './organic-fields.js';
import {keyOf} from './organic-edit.js';
import {branchLinked,targetsFor} from './organic-rig.js';
import {brushNames} from './organic-brush.js';
import {followed} from './organic-follow.js';
import {organicProfile} from './organic-profile.js';
import {photoImage,photoTools} from './organic-reference.js';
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
 return block('手足のポーズ',toggle('ik','端をドラッグして関節を曲げる',t.ik)+
   (t.ik?select('ikPole','曲がる方向',t.ikPole,[['auto','元の曲がり方を保つ'],...['X','-X','Y','-Y','Z','-Z'].map(a=>[a,a+' 方向'])])+
    note('緑の点線で囲んだ端を動かします。固定した点までの各節の長さを保ちます。線上に3点以上必要です。'):'')+
   (h.kind==='points'&&s.blobs.length&&!s.symmetric?toggle('carryBlobs','近くのふくらみも動かす',t.carryBlobs):''))+
  block('角度を指定して曲げる',group(select('poseAxis','回転軸',t.poseAxis,directions)+textField('poseAngle','角度（°）',t.poseAngle,'min="-180" max="180"'))+
   group(select('poseSide','曲げる側',t.poseSide,[['tip','点 '+(h.i+1)+' から先端へ'],['root','点 '+(h.i+1)+' から根元へ']])+button('pose','この点で曲げる'))+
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
 fur:'毛の流れに沿ってドラッグします。模様の間隔を小さくすると密になります。',
 feather:'羽の根元から先へなぞります。ブラシ半径で羽の幅が変わります。',
 scales:'うろこの並ぶ方向になぞります。間隔を小さくすると数が増えます。',
 scale:'変えたい部分の表面を押します。内側に置いた中心から範囲内を滑らかに拡大・縮小します。',
 rebuild:'伸びたり荒れたりしたところをなぞります。面の大きさをそろえて滑らかにします。',
 region:'色を付ける場所を選びます。作成すると境界で本体を切り分けます。',
 grab:'表面をつまんでドラッグします。広い範囲を動かすときは半径を大きくします。',
 inflate:'膨らませたいところを軽く押すか、なぞります。',
 deflate:'くぼませたいところを押すか、なぞります。',
 smooth:'表面の凹凸や継ぎ目をなぞると、角が丸くなります。',
 pinch:'線の両側を引き寄せて細く盛り上げます。耳のふちなどに使えます。',
 crease:'しわに沿ってなぞります。両側の面を寄せて谷折りにします。',
 plane:'最初に触れた面に沿って出っ張りを削ります。切り始めの向きで平面が決まります。',
 carve:'細く深いV字の溝を彫ります。小さい模様は部分を細かくしてからなぞります。',
 ridge:'なぞった場所が細く盛り上がります。毛並みや羽の軸に使えます。',
 groove:'表面に沿って溝を彫ります。口や羽の境目を描くのに向いています。',
 refine:'細かくしたい所を押すか、なぞります。あとから小さな半径で描き込めます。',
 cut:'表面を1回押すと、その位置を中心に楕円体で削ります。',
 guard:'守りたい所を1回押します。青紫色が保護範囲です。',
 bridge:'1か所目を選んだ後、別の面か同じ面の離れた所を押します。'
};
export function surfaceHint(t){
 if(t.brush==='flowOutline')return '模様を入れる範囲をひと筆で囲みます。';
 if(t.brush==='flowGuide')return '模様の向きを根元から先へなぞります。';
 if(t.brush==='gapPick')return 'すき間の中心を選びます。厚みがあるときは裏面までの中間に印を置きます。';
 if(t.brush==='faceSeed')return '正面から片方の黒目の位置をクリックします。';
 if(t.brush==='jointPick')return '関節の位置をクリックしてください。';
 if(t.brush==='mask')return t.maskErase?'紫の保護をなぞって消します。':'動かしたくない所を塗ります。紫は保護、薄紫は境目です。';
 if(t.brush==='patch')return t.patch?'橙の内側を調整 ・ 囲み直すか「変形を反映」':'変えたい面を正面に向けてから、ひと筆で囲みます。';
 if(t.brush==='repin')return '選んだ部位をつなぎ直す面をクリック ・ Esc で中止';
 if(t.brush==='stamp')return '表面をクリックしてパーツを配置 ・ Esc で中止';
 if(t.brush==='region')return t.regionMode==='lasso'?'色を付ける範囲をひと筆で囲みます。':'色を付ける場所の中心を押します。';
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
  let cuts=s.cuts;
  if(cut)try{const info=organicProfile(s);cuts=cuts.map(v=>followed(info,v));}catch{}
  tools=shapeSize(t)+(cut?block('作ったくぼみ',switchIndex('cutIndex','位置 X / Y / Z',cuts,i)+xy('holeAt',cuts[i].center)+
   group(button('cutResize','上の寸法に変更')+button('cutRemove','このくぼみを消す'))):'');
 }else if(b==='patch'){
  tools=(t.patch?note('移動量（mm）')+xy('patchDelta',t.patchDelta)+
   group(textField('patchTurn','回転（°）',t.patchTurn)+textField('patchScale','倍率（%）',t.patchScale))+
   group(field('patchFade','境目をぼかす幅（mm）',t.patchFade)+(t.patchAll?'':field('patchDepth','深さ（mm）',t.patchDepth)))+
   toggle('patchAll','裏まで一緒に動かす',t.patchAll)+group(button('applyPatch','変形を反映')+button('resetPatch','囲み直す'))+
   note('回転と倍率は囲んだときの画面が基準です。反映時に折り返しを検査し、大きすぎる変形を抑えます。'):note('輪郭は自動で閉じます。Esc で中止できます。'));
 }else if(b==='mask'){
  tools=group(button('maskAdd','塗る',!t.maskErase)+button('maskErase','消しゴム',t.maskErase))+
   range('radius','保護ブラシの半径',t.radius,.5,Math.max(35,Math.ceil(t.radius)),.5,' mm')+
   note('この後のブラシと範囲変形に有効です。解除後も加工済みの形は残ります。');
 }else if(b==='guard'){
  const i=Math.min(t.guardIndex,hasGuard-1),g=s.guards?.[i];
  const auto=s.targets?.length===1;
  if(!auto&&t.guardKind==='auto')t.guardKind='ball';
  tools=select('guardKind','保護の形',t.guardKind,Object.entries(auto?{auto:'自動認識（穴・球・平面）',...guards}:guards))+
   (t.guardKind==='auto'?textField('guardMargin','外側の余白（mm）',t.guardMargin,'min="0.1" max="25"')+
    note('穴の内面、球面、平面を押します。元の部品の加工面を調べて範囲を決めます。'):
   group(field('guardRadius',t.guardKind==='flat'?'面の前後（mm）':'半径（mm）',t.guardRadius)+
    (t.guardKind==='ball'?'':select('guardAxis','方向',t.guardAxis,[['auto','押した面の法線'],...directions])))+
   note(t.guardKind==='bore'?'穴の中心を通る軸を選び、穴の外側まで覆います。追加後に中心の座標を調整できます。':t.guardKind==='flat'?'押した平面の両側を、指定した厚みずつ守ります。':'球体関節などをすっぽり囲みます。中心は追加後に動かせます。'))+
   (g?block('追加した保護',switchIndex('guardIndex',safe(g.label||guards[g.kind])+' ・ '+safe(g.radius)+' mm',s.guards,i)+xy('guardAt',g.center)+
    group(button('guardResize',g.kind==='flat'?'上の厚みに変更':'上の半径に変更')+button('guardRemove','この保護を消す'))):'')+
   note(s.targets?.length===1?'確定時に保護内の加工面を元の部品から戻します。加工部全体と周りの余白を含めてください。':'くぼみと表面操作から保護します。元の加工面を残すには下で既存の部品を1つ選びます。');
 }else if(b&&b!=='bridge'){
  tools=range('radius','ブラシ半径',t.radius,.5,Math.max(35,Math.ceil(t.radius)),.5,' mm')+
   (b==='scale'?range('localScale','倍率',t.localScale,30,170,1,' %')+
    group(textField('scaleDepth','中心の深さ（mm）',t.scaleDepth,'min="0"')+select('scaleAxis','変える方向',t.scaleAxis,[['all','全方向'],...directions]))+
    note('100% で元の大きさです。頭全体を変えるには深さを頭の半径に合わせ、ブラシ半径を広げます。'):
    (b==='refine'||b==='rebuild')?textField('edge','目標の辺の長さ（mm）',t.edge,'min="0.08" max="100"')+(b==='rebuild'?range('power','滑らかさ',t.power,1,100,1,' %'):'')+note('面の増えすぎを防ぐため、設定値に届く前に止まることがあります。'):
    range('power','強さ',t.power,1,100,1,' %')+toggle('autoDetail','なぞった所を自動で細かくする',t.autoDetail))+
    (['fur','feather','scales'].includes(b)?group(textField('spacing','間隔（mm）',t.spacing,'min="0.25" max="100"')+
     textField('reliefDepth','高さ（mm）',t.reliefDepth,'min="0.01" max="50"'))+toggle('invert','模様を彫り込む',t.invert):'')+
    (b==='grab'?select('pullMode','動かす方向',t.pullMode,[['screen','ドラッグした方向'],['normal','表面に垂直（上下にドラッグ）'],...directions]):'');
 }
 if(b&&b!=='guard'&&b!=='bridge')tools+=toggle('brushMirror','左右同時に加工（変形の対称面）',t.brushMirror)+
  (s.targets?.length&&!s.points?.length&&!s.blobs?.length&&!s.outlines?'':toggle('follow','形を変えたときに表面に追従',t.follow));
 return (s.regions?.some(r=>!r.hidden)?toggle('sculptColors','色を保ってスカルプト',t.sculptColors!==false):'')+block(b?brushNames[b]:'表面を直接編集',note(surfaceHint(t))+tools+
   (b?group(button('stopBrush','操作を終了（Esc）')):''))+
   (maskOn(s)?block('塗った保護'+(s.maskInverse?' ・ 反転中':''),group(button('maskInvert','反転',!!s.maskInverse)+button('maskClear','塗った保護を解除'))):'')+
   block('彫刻ブラシ',group(brushButton('pinch',t)+brushButton('crease',t))+
    group(brushButton('plane',t)+brushButton('carve',t)))+
   block('描く・削る・保護する',group(brushButton('ridge',t)+brushButton('groove',t)+brushButton('cut',t))+
    group(brushButton('fur',t)+brushButton('feather',t)+brushButton('scales',t))+
    group(brushButton('scale',t)+brushButton('patch',t)+brushButton('rebuild',t))+
    group(brushButton('refine',t)+brushButton('guard',t)+brushButton('mask',t))+
    (s.surface?.length?group(button('removeStroke','最後の表面操作を消す（'+s.surface.length+'）')):'')+
    note('余白をドラッグすると視点を変えられます。'))+
   (bodies.length?'<div class="og-source">'+block('既存の部品から始める',select('source','使う部品',t.source||bodies[0].id,bodies.map(p=>[p.id,p.name]))+
    group(button('useBody','この部品の表面を編集'))+note('いまの作業を置き換えます。作成前なら「元に戻す」で戻れます。'))+'</div>':'');
}

export function padPoints(pts){
 return pts.map(([x,y])=>Number(x.toFixed(2))+','+Number((232-y).toFixed(2))).join(' ');
}
export function outlinePanel(s,t){
 const o=t.pads??=structuredClone(s.outlines||outlineExample());
 const pad=(k,title)=>'<div><b>'+title+'</b><svg data-outline="'+k+'" role="img" aria-label="'+title+'の輪郭" viewBox="0 0 200 232">'+
  photoImage(t,k)+'<path d="M100 0V232M0 116H200" stroke="#93aebd" stroke-width="1.4" stroke-dasharray="4 4"/><polygon points="'+padPoints(o[k])+'"/></svg>'+
  button('clear'+k,title+'を消す')+photoTools(t,k,title)+'</div>';
 const depth=(o.parts||[]).map((p,i)=>p.kind==='gap'?'':'<details class="og-expander" data-og-open="photoPart'+i+'"'+(t.openBlocks?.['photoPart'+i]?' open':'')+'><summary>'+
  safe(photoViews[p.view])+' ・ '+safe(anatomy[p.kind])+' '+o.parts.slice(0,i+1).filter(q=>q.view===p.view).length+'</summary>'+
  range('photoThick'+i,'奥行きの厚み',p.thickness??100,45,175,5,'%')+
  range('photoMove'+i,'前後（＋で正面へ）',p.advance??0,-12,12,.25,'%')+'</details>').join('');
 return photoTools3D(t,s)+block('正面と右面から形を作る',note('両方の枠に外周をひと筆で描きます。線は自動で閉じて高さをそろえます。')+
  (o.back?note('背面写真の輪郭も正面に反映中です。正面を描き直すと、新しい正面の線を使います。'):'')+
  '<div class="og-pads" data-wide="'+safe(t.widePad)+'">'+pad('front','正面')+pad('side','右面')+'</div>'+
  (t.pictures?.front||t.pictures?.side?toggle('keepPhotos','下絵もモデル内に保存する',t.keepPhotos)+note('下絵は端末内で読み込みます。保存の変更は輪郭を反映したときに適用されます。'):'')+
  group(field('ow','幅 X',o.width)+field('od','奥行き Y',o.depth)+field('oh','高さ Z',o.height))+
  group(textField('oz','底の位置 Z',o.z??0)+button('samplePads','見本に戻す'))+
  (depth?'<b>写真の部位ごとの奥行き</b>'+depth+note('前後は全高に対する割合です。「輪郭を更新」で立体に反映します。'):'')+
  group(button('buildPads',s.outlines?'輪郭を更新':'この輪郭で作り直す'))+
  note('同じ高さのいちばん外側の線を使い、楕円の断面でつなぎます。穴や二股の形はあとから加工します。'));
}
