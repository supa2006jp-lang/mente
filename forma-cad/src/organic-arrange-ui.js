import {select,group,block,button,note,safe,toggle} from './organic-fields.js';
import {joints,removeJoint} from './organic-joints.js';
import {printOrientations} from './print-layout.js';
import {suggestPins,useSuggestion} from './organic-pin-sites.js';

export function packControls(s){
 const p=s.printPack;
 const lengths=n=>[...new Set([n,2,3,4,5,6,8,10])].sort((a,b)=>a-b).map(v=>[v,v+' mm']);
 return block('A1 mini ・ 180 mm角',
  toggle('packOn','作成時に部品を並べる',!!p)+
  (p?group(select('packMargin','端の余白',p.margin,lengths(p.margin))+select('packGap','部品の間隔',p.gap,lengths(p.gap)))+
  note('同じ部品の色は一緒に動きます。複数枚なら、プレートの中心をX方向に200 mmずつずらして配置します。'):
  note('オフの場合は組んだ位置で作成します。'))+
  '<div data-pack-view>'+button('proofShape',p?'分割・配置を確認':'加工後の形を確認')+'</div>');
}
export function arrangePanel(s,t){
 const js=joints(s);
 const labels=js.map((a,i)=>group(button('editPin-'+i,'B4 '+(i+1)+'　'+a.axis+' = '+a.center['XYZ'.indexOf(a.axis)]+' mm')+
 button('dropPin-'+i,'外す'))).join('');
 return block('角ピンで分割',
  s.articulations?.length?note('可動関節を使っています。角ピンと切り替えるには「可動化」で関節を外してください。'):
  labels+(js.length>=5?note('5か所まで追加できます。'):
   group(select('pinAxis','ピンの軸',t.pinAxis,[['auto','自動'],['Z','Z ・ 上下'],['X','X ・ 左右'],['Y','Y ・ 前後']])+
    select('pinWall','穴の周囲に残す厚み',t.pinWall,[.8,1.2,1.6,2,3,4].map(v=>[v,v+' mm以上'])))+
   group(button('pinSuggest',js.length?'次の分割位置を探す':'分割位置を探す'))+
   '<div data-pin-list></div>')+
   note('外壁の厚みを調べてB4角ピンの位置を提案します。選んだ位置は「仕上げ」で微調整できます。'))+
  packControls(s);
}
function layoutDiagram(plate,index){
 const h=plate.placements.map(p=>{
  const [x,y]=p.min,w=p.max[0]-x,d=p.max[1]-y,cx=x+90+w/2,cy=90-y-d/2;
  return '<g><rect x="'+(x+90)+'" y="'+(90-p.max[1])+'" rx="1" width="'+w+'" height="'+d+'" fill="'+(p.id.startsWith('pin')?'#eda74f':'#77ccbc')+'" stroke="#15414b" stroke-width=".65"/>'+
   '<text x="'+cx+'" y="'+(cy+2)+'" text-anchor="middle" font-weight="bold" font-size="6" fill="#143545">'+safe(p.id.replace('pin','P'))+'</text></g>';
 }).join('');
 return '<div class="og-bed-map"><svg viewBox="0 0 180 180" role="img" aria-label="プレート '+(index+1)+' の占有範囲"><path d="M90 0V180 M0 90H180" stroke="#d1e1ec"/>'+h+'</svg><div>'+
 '<b>'+(index+1)+' 枚目 ・ '+plate.placements.length+' 点</b><br>'+
 plate.placements.map(p=>safe(p.name)+(p.members.length>1?'　'+p.members.length+' ボディ':'')).join('<br>')+'</div></div>';
}
export function arrangeTools(t,ui){
 let sites=[];
 function show(proof){
  const host=ui.el('[data-pack-view]');if(!host)return;
  if(proof){
   const info=proof.analysis.organic;
   const plates=info.packing?.plates||[];
   const map=plates.length?note('配置済み　'+plates.length+' 枚 ・ 図は部品の占有範囲です。')+plates.map(layoutDiagram).join('')+
    '<details><summary>部品の向きを変更</summary>'+plates.flatMap(p=>p.placements).map(p=>select('packTurn-'+p.id,safe(p.name),ui.shape().printPack?.orientations?.[p.id]||'auto',[['auto','推奨の向き'],...printOrientations])).join('')+'</details>':
    note('組んだ位置で表示中 ・ '+proof.outputs.length+' ボディ');
   host.innerHTML='<div data-motion></div>'+group(button('proofBack','編集に戻る')+button('openSlices','色断面を見る'))+map+
    note('「作成」または「更新」で確定します。');
  }
  const list=ui.el('[data-pin-list]');
  if(list){
   list.innerHTML=sites.map(({j,wall},i)=>button('pinUse-'+i,(i+1)+'　'+j.axis+' = '+j.center['XYZ'.indexOf(j.axis)]+' mm　肉厚の目安 '+wall+' mm以上')).join('');
   if(!proof&&sites.length&&!ui.shape().joint){
    const a=sites[0].j,idx='XYZ'.indexOf(a.axis);
    const segment=[-8.43,8.43].map(v=>a.center.map((n,i)=>n+(idx===i?v:0)));
    ui.view.boundary(segment,0xab49dd);ui.view.indicate(sites.map(a=>a.j.center));
   }
  }
 }
 function option(k,v){
  if(k==='pinAxis'||k==='pinWall'){t[k]=k==='pinWall'?+v:v;sites=[];ui.repaint();}
  else if(k==='packOn')ui.change(s=>{if(v)s.printPack={gap:4,margin:4};else delete s.printPack;});
  else if(k==='packGap'||k==='packMargin')ui.change(s=>{s.printPack[k==='packGap'?'gap':'margin']=+v;});
  else if(k.startsWith('packTurn-'))ui.change(s=>{
   const id=k.slice(9);if(!/^(?:[A-Z]|pin[1-5])$/.test(id))return;
   const dirs=s.printPack.orientations??={};
   if(v==='auto')delete dirs[id];else dirs[id]=v;
  });
  else return false;
  return true;
 }
 function action(k){
  if(k==='pinSuggest'){
   sites=suggestPins(ui.shape(),ui.mesh(),{axis:t.pinAxis,wall:t.pinWall});
   ui.repaint();ui.note('候補を選ぶと角ピンと角穴が追加されます。');
  }else if(k.startsWith('pinUse-')){
   const pos=sites[+k.split('-')[1]];
   if(!pos)throw Error('分割位置を探し直してください。');
   ui.change(s=>useSuggestion(s,t,pos.j));
  }else if(k.startsWith('editPin-')){t.jointIndex=+k.split('-')[1];ui.page('print');}
  else if(k.startsWith('dropPin-')){
   t.jointIndex=+k.split('-')[1];ui.change(s=>{removeJoint(s,t);if(s.printPack)delete s.printPack.orientations;});
  }else if(k==='openSlices')ui.page('slices');
  else return false;
  return true;
 }
 return {action,option,show,reset(){sites=[];}};
}
