import {safe,button,group,note,textField,toggle,range,select,block,xy} from './organic-fields.js';
import {organicProfile} from './organic-profile.js';
import {attachLayer,followed,rebound} from './organic-follow.js';
import {formLabel} from './organic-clay-forms.js';
import {brushNames} from './organic-brush.js';
import {inks,colorRegions} from './organic-regions.js';

const label=(k,title,value,hint)=>'<label>'+title+'<input type="text" maxlength="50" data-opt="'+k+'" value="'+safe(value)+'" placeholder="'+safe(hint)+'"></label>';
const movable=s=>s.points?.length||s.blobs?.length||s.outlines||s.branches?.length||s.equations;
const links=(s,p,prefix)=>toggle(prefix+'Mirror','左右を連動',p.mirror)+
 (movable(s)&&p.brush!=='form'?toggle(prefix+'Follow','表面に追従',p.follow!==false):'')+
 (p.mirror?group(button('unpair-'+prefix,'両側を残して連動を解除')):'');
const rows=s=>['cuts','surface'].flatMap(k=>(s[k]||[]).map((p,i)=>({key:k+i,k,i,p,title:(i+1)+'　'+(p.brush==='form'?formLabel(p):brushNames[p.brush||'cut'])})));
function active(s,t){
 const all=rows(s);
 return all.find(e=>e.key===t.layer)||all.at(-1);
}
const itemTitle=(p,n)=>p.name?.trim()||n;
export function layerPanel(s,t){
 const current=active(s,t);
 if(!current)return block('加工のレイヤー',note('「表面」でひと筆描くたびに、ここに加工が追加されます。目や口などに名前を付けて個別に表示・調整できます。'));
 const {p,key,title}=current;
 t.layer=key;
 const list=rows(s).reverse().map(a=>
  '<div class="og-layer">'+button('layerShow-'+a.key,a.p.hidden?'非表示':'表示中',!a.p.hidden,'aria-label="'+safe(itemTitle(a.p,a.title))+'の表示を切り替える"')+
  button('layerPick-'+a.key,safe(itemTitle(a.p,a.title)),a.key===key)+'</div>').join('');
 return block('加工のレイヤー',note('左で表示を切り替え、右で編集する加工を選びます。くぼみの上に表面の加工を重ねます。')+
   '<div class="og-layers">'+list+'</div>')+
  block(title+(p.hidden?'　非表示':''),label('layerName','名前',p.name,title)+
   (p.brush==='refine'||p.brush==='rebuild'?textField('layerEdge','目標の辺の長さ（mm）',p.edge,'min="0.08" max="100"'):'')+
   (p.brush==='form'?((p.form==='pillow'?'':textField('layerRadius',p.form==='line'?'根元の半径（mm）':p.form==='box'?'一辺の半分（mm）':'半径（mm）',p.radius,'min="0.1" max="1000"'))+
    (['line','cylinder','pillow'].includes(p.form)&&!p.through?textField('layerDepth',p.form==='line'?'先端の直径（mm）':'厚さ（mm）',p.depth,'min="0.2" max="2000"'):'')+
    textField('layerBlend','丸み（mm）',p.blend,'min="0" max="200"')):
   p.brush==='refine'?'':range('layerPower',p.brush?'強さ':'くぼみの大きさ',Math.round((p.strength??1)*100),1,100,1,' %'))+
   links(s,p,'layer')+group(button('layerRemove','この加工を削除'))+
   note('「左右を連動」のチェックだけを外すと、元の側だけに加工が残ります。削除は「元に戻す」で戻せます。'));
}
function inkSelect(k,title,v){
 return select(k,title,v,[[1,'色 2'],[2,'色 3'],[3,'色 4']]);
}
const dimension=(k,title,x)=>textField(k,title,x,'min="0.1" max="2000"');
function dimensions(r,prefix){
 return (r.kind==='oval'?group(dimension(prefix+'Width','幅（mm）',r.width)+dimension(prefix+'Height','高さ（mm）',r.height)):'')+
  toggle(prefix+'Through','裏まで切り分ける',r.through)+
  (r.through?'':dimension(prefix+'Depth','表面からの深さ（mm）',r.depth));
}
function region(s,t){
 if(!s.regions?.length)return;
 t.regionIndex=Math.min(s.regions.length-1,Math.max(0,t.regionIndex));
 return s.regions[t.regionIndex];
}
export function colorPanel(s,t){
 const r=region(s,t),brush=t.brush==='region',oval=t.regionMode==='oval';
 const chips=inks.map((c,i)=>'<label>'+(i?'色 '+(i+1):'本体')+'<input type="color" data-opt="ink'+i+'" value="'+safe(s.inks?.[i]||c)+'"></label>').join('');
 let center=r?.center;
 if(r?.pins)try{center=followed(organicProfile(s),r).center;}catch{}
 const list=r?block('作った部位',select('regionIndex','部位を選択',t.regionIndex,s.regions.map((a,i)=>[i,(a.hidden?'非表示　':'')+itemTitle(a,'部位 '+a.id)+' ・ 色 '+(a.ink+1)]))+
  group(label('partName','部位の名前',r.name,'部位 '+r.id)+inkSelect('partInk','使う色',r.ink))+
  dimensions(r,'part')+xy('partAt',center)+links(s,r,'part')+group(button('partShow',r.hidden?'もう一度表示':'一時的に外す',!r.hidden)+button('partRemove','部位を削除'))):'';
 return block('本体と部位の4色','<div class="og-inks">'+chips+'</div>'+
  note('作成すると本体から部位を切り出します。重なった場所は後から選んだ部位に入ります。作成後も「4色にまとめる」で変更できます。'))+
  block('色を付ける範囲を追加',group(inkSelect('regionInk','使う色',t.regionInk)+select('regionMode','選び方',t.regionMode,[['oval','楕円で指定'],['lasso','なぞって囲む']]))+
   dimensions({kind:t.regionMode,width:t.regionWidth,height:t.regionHeight,through:t.regionThrough,depth:t.regionDepth},'region')+
   toggle('brushMirror','左右同時に追加',t.brushMirror)+(movable(s)?toggle('follow','表面に追従',t.follow):'')+
   (
   '<button type="button" class="og-pick-region" data-brush="region" aria-pressed="'+brush+'">'+(brush?'選択を終了（Esc）':oval?'表面の中心を選ぶ':'画面で囲む')+'</button>')+
   (brush?note(oval?'部位の中心を押します。':'色を付けたい面を手前に向け、閉じた輪郭を描きます。境界の細かい点は整理されます。'):'')+
   (r?note('作成する部位　'+s.regions.filter(p=>!p.hidden).length+'　／　登録 '+s.regions.length+' / 12'):''))
  +list;
}

export function addRegion(s,t,hit){
 const id=Math.max(0,...(s.regions||[]).map(r=>r.id),Number.isSafeInteger(s.regionSerial)?s.regionSerial:0)+1;
 const r={id,kind:hit.loop?'lasso':'oval',ink:t.regionInk,center:[...hit.point],normal:[...hit.normal],
  depth:t.regionDepth,through:t.regionThrough,mirror:t.brushMirror,follow:t.follow};
 if(hit.loop){r.loop=hit.loop;r.right=hit.right;}
 else{r.width=t.regionWidth;r.height=t.regionHeight;}
 attachLayer(organicProfile(s),r);
 (s.regions??=[]).push(r);
 colorRegions(s);s.regionSerial=id;t.regionIndex=s.regions.length-1;
}
export function editLayer(t,ui,k,v){
 const s=ui.shape();
 if(k==='regionIndex'){t.regionIndex=+v;ui.panel();return true;}
 if(k==='regionInk'){t.regionInk=+v;return true;}
 if(k==='regionMode'||k==='regionThrough'){t[k]=v;ui.panel();return true;}
 if(/^ink[0123]$/.test(k)){
  ui.appearance(k,o=>{(o.inks??=inks.slice())[+k.at(-1)]=v;});return true;
 }
 const part=k.startsWith('part');
 if(!part&&!k.startsWith('layer'))return false;
 const get=o=>part?region(o,t):active(o,t)?.p;
 if(!get(s))return true;
 const property=k.slice(part?4:5);
 const key=k+'.'+(part?t.regionIndex:t.layer);
 if(property==='Name'){
  ui.appearance(key,o=>{get(o).name=v.slice(0,50);});
  return true;
 }
 if(['Mirror','Follow','Through','Ink'].includes(property)){
  ui.change(o=>{
   const p=get(o);
   if(property==='Follow'){
    const info=organicProfile(o);rebound(info,p);p.follow=v;if(v)attachLayer(info,p);
   }else if(property==='Mirror')p.mirror=v;
   else if(property==='Through')p.through=v;
   else p.ink=+v;
  });
 }else if(v!==''&&Number.isFinite(+v)){
  ui.adjust(key,o=>{
   const p=get(o);
   if(property==='Power')p.strength=+v/100;
   else if(property.startsWith('At')){
    const info=organicProfile(o);rebound(info,p);p.center[+k.at(-1)]=+v;attachLayer(info,p);
   }else if(['Depth','Height','Width','Edge','Blend','Radius'].includes(property))p[property.toLowerCase()]=+v;
  });
 }
 return true;
}
export function layerAction(t,ui,k){
 if(k.startsWith('layerPick-')){
  t.layer=k.slice(10);ui.panel();return true;
 }
 if(k.startsWith('layerShow-')||k==='layerRemove'){
  ui.change(s=>{
   const a=k==='layerRemove'?active(s,t):rows(s).find(q=>q.key===k.slice(10));
   if(!a)return;
   if(k==='layerRemove'){s[a.k].splice(a.i,1);t.layer='';}
   else a.p.hidden=!a.p.hidden;
  });return true;
 }
 if(k==='partShow'||k==='partRemove'){
  ui.change(s=>{
   const p=region(s,t);if(!p)return;
   if(k==='partRemove')s.regions.splice(t.regionIndex,1);else p.hidden=!p.hidden;
  });return true;
 }
 return false;
}
