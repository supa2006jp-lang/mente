import {pathOffset} from './print-support-removal-path.js';
import * as THREE from 'three';
import {diagonalVectors,removalLabel as directionLabel,removalVector} from './print-support-directions.js';
import {rebuild} from './geometry.js';
import {cadPosition} from './cad-coordinates.js';
export function installSupportRemoval({anchor,host,scene,meshes,kernel,getState,bodyName,onChange}){
 const element=document.createElement('details');element.dataset.id='removal-check';element.innerHTML='<summary>取り外し方向を確認</summary><label>確認するボディ<select data-removal="body"></select></label><label><input type="checkbox" data-removal="diagonals">斜め20方向も自動確認（計26方向）</label><button type="button" data-removal="auto">抜ける方向を自動で探す</button><div data-removal="results"></div><label>抜く方向<select data-removal="direction"><option value="0:-1">X−</option><option value="0:1">X＋</option><option value="1:-1">Y−</option><option value="1:1">Y＋</option><option value="2:-1">Z−</option><option value="2:1">Z＋</option></select></label><button type="button" data-removal="check">この方向を調べる</button><button type="button" data-removal="reset" disabled>元のプレビューに戻す</button><p data-removal="status" role="status">方向を選んで確認してください。</p><div data-removal="motion" hidden><label>移動のプレビュー<input type="range" min="0" max="1" step="any" value="0" data-removal="distance"></label><span data-removal="distance-label"></span><button type="button" data-removal="play">再生</button></div><small>表示メッシュで、サポート全体を変形させず直線に抜く場合を調べます。本体に当たるボディは赤色です。根元を切り離した想定です。たわみや実際の工具形状は考慮しません。モデルや出力形状は動かしません。</small>';anchor.before(element);const q=id=>element.querySelector('[data-removal="'+id+'"]');
 const sectionPanel=document.createElement('div');
 sectionPanel.innerHTML='<button type="button" data-removal="sections">区画に分けた取り外し順を調べる</button><div data-removal="order" role="status"></div><small>リブの間で薄皮や横つなぎなどの接合部を切った状態で、残る区画と本体に当たらない順を調べます。</small>';
 sectionPanel.insertAdjacentHTML('afterbegin','<button type="button" data-removal="suggest">分割位置を自動提案</button><small>設定中の切り幅で候補を試し、各区画を26方向から順に抜ける場合だけ提案します。</small>');
  q('results').after(sectionPanel);
  const pathPanel=document.createElement('details');
  pathPanel.innerHTML='<summary>二段階で取り外す</summary><small>上の「抜く方向」にまず移動し、そこから向きを変えます。</small><label>最初の移動量 (mm)<input data-removal="stroke" min="0.1" max="300" type="number" step="any" value="5"></label><label>次の方向<select data-removal="second"><option value="">自動で探す</option></select></label><button type="button" data-removal="path">二段階の経路を確認</button>';
  q('check').after(pathPanel);
 let serial=0,running=false,report=null,group=null,ghost=null,hidden=[],parent=null,labels=[],playing=false,started=0,startDistance=0,disabled=false;
 const active=()=>running||!!report,checks=new Map();
 const orders=new Map();
 let bodyKey='';
 diagonalVectors.forEach((vector,i)=>q('direction').add(new Option(directionLabel({vector}),'d:'+i)));
 for(const option of q('direction').options)q('second').add(option.cloneNode(true));
  for(const key of ['stroke','second'])q(key).oninput=()=>{clearMotion();onChange();};
  q('diagonals').onchange=()=>{reset();onChange();};
 const entries=()=>getState()?.entries||[];
 function updateBodies(){
  const items=entries(),key=JSON.stringify(items.map(({output})=>output.id));
  if(bodyKey===key)return;
  const previous=q('body').value;bodyKey=key;
  q('body').replaceChildren(...items.map(({output,target})=>new Option(bodyName(target),output.id)));
  if(items.some(({output})=>output.id===previous))q('body').value=previous;
 }
 function mesh(data,color,opacity=1){const geometry=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(data.vertices,3)).setIndex(data.triangles);geometry.computeVertexNormals();return new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color,roughness:.65,transparent:opacity<1,opacity,depthWrite:opacity===1,side:THREE.DoubleSide}));}
 function restore(){playing=false;if(group){group.removeFromParent();group.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});}group=null;ghost=null;if(parent)parent.visible=true;parent=null;for(const [m,visible]of hidden)m.visible=visible;hidden=[];for(const [label,wasHidden]of labels)label.hidden=wasHidden;labels=[];delete host.dataset.supportRemoval;}
 function clearMotion(){
  report=null;restore();q('motion').hidden=true;q('distance').value=0;q('status').textContent='方向を選んで確認してください。';q('status').style.color='';
 }
 function reset(){
  serial++;if(running)kernel.reset();running=false;checks.clear();orders.clear();q('results').replaceChildren();q('order').replaceChildren();clearMotion();sync(disabled);
 }
 function move(){if(!ghost||!report)return;const distance=Number(q('distance').value);ghost.position.fromArray(pathOffset(report,distance));q('distance-label').textContent=distance.toFixed(2)+' mm';host.dataset.supportRemoval=JSON.stringify({...report,previewDistance:distance,playing});}
 function sync(value=disabled){disabled=value;updateBodies();
  q('check').disabled=q('auto').disabled=disabled||running||!q('body').value;
  const selected=entries().find(entry=>entry.output.id===q('body').value);
  q('sections').disabled=disabled||running||!selected?.brep;
  q('suggest').disabled=q('sections').disabled||!getState()?.applyCuts||selected?.cutCount>=16;
  q('path').disabled=q('stroke').disabled=q('second').disabled=q('check').disabled;
  q('body').disabled=disabled||running||q('body').options.length<2;
  q('direction').disabled=q('diagonals').disabled=disabled||running;
  for(const button of element.querySelectorAll('[data-removal="results"] button,[data-removal="order"] button'))button.disabled=disabled||running;q('reset').disabled=!active();q('distance').disabled=disabled||running||!report;q('play').disabled=q('distance').disabled||Number(q('distance').max)<=0;q('play').textContent=playing?'一時停止':'再生';
  if(playing&&report){const limit=Number(q('distance').max),value=Math.min(limit,startDistance+(performance.now()-started)/3500*Math.max(limit,1));q('distance').value=value;if(value>=limit)playing=false;move();}
 }
 q('direction').onchange=()=>{clearMotion();onChange();};q('reset').onclick=()=>{reset();onChange();};q('distance').oninput=()=>{playing=false;move();sync();};q('play').onclick=()=>{if(!report)return;playing=!playing;if(playing){if(Number(q('distance').value)>=Number(q('distance').max))q('distance').value=0;startDistance=Number(q('distance').value);started=performance.now();}move();sync();};
 function showMotion(result,entry,obstacles,state){
  clearMotion();report=result;
  group=new THREE.Group();scene.add(group);parent=state.preview;if(parent)parent.visible=false;
  labels=[...host.querySelectorAll('[data-support-rib-labels],[data-support-roof-labels]')].map(label=>[label,label.hidden]);
  for(const [label] of labels)label.hidden=true;
  const collisions=new Set(report.contacts.map(c=>c.id));
  for(const obstacle of obstacles){
   const live=meshes.get(obstacle.id);
   if(live){hidden.push([live,live.visible]);live.visible=false;}
   group.add(mesh(obstacle,collisions.has(obstacle.id)?0xd93b40:0x6caec0,.3));
  }
  const original=mesh(entry.output,0x8e9298,.12);group.add(original);
  ghost=mesh(entry.output,0xe4a755,.85);group.add(ghost);
  const limit=report.firstContact??report.travel;
  if(report.state==='clear'){
   const box=new THREE.Box3().setFromObject(original),direction=new THREE.Vector3(...removalVector(report));
   const origin=box.getCenter(new THREE.Vector3());
   if(report.first){
    const {vector,distance}=report.first,v=new THREE.Vector3(...vector);
    const initial=new THREE.ArrowHelper(v,origin,distance,0x126bcd);
    initial.line.geometry=initial.line.geometry.clone();initial.cone.geometry=initial.cone.geometry.clone();
    group.add(initial);origin.addScaledVector(v,distance);
   }
   const arrow=new THREE.ArrowHelper(direction,origin,Math.max(1,limit-(report.first?.distance||0)),0x15966c);
   arrow.line.geometry=arrow.line.geometry.clone();arrow.cone.geometry=arrow.cone.geometry.clone();
   group.add(arrow);
  }
  q('distance').max=limit;q('distance').value=limit;q('motion').hidden=false;
  q('status').textContent=(entry.section?'区画 '+entry.section+' ／ ':report.first?directionLabel(report.first)+' '+report.first.distance+' mm → ':report.stage===1?'1段目 ':'')+directionLabel(report)+' ／ '+(report.state==='blocked'
   ?(report.stage?'経路に干渉があります。':'直線では取り外せません。')+report.contacts.map(c=>bodyName(c.id)+' '+c.distance.toFixed(2)+' mm先で接触').join(' ／ ')
   :report.first?'二段階の移動で干渉が見つかりませんでした。':'直線移動で干渉が見つかりませんでした。');
  q('status').style.color=report.state==='blocked'?'#b43b24':'#14704f';move();
 }
 function showDirections(){
  q('results').replaceChildren();
  const checked=checks.get(q('body').value);
  if(!checked)return;
  const summary=document.createElement('p');
  summary.textContent=checked.error?'未確認 '+checked.error:'干渉なし '+checked.directions.filter(item=>item.state==='clear').length+'方向 ／ 緑の矢印を押して確認';
  q('results').append(summary);
  if(checked.error)return;
  for(const result of checked.directions){
   const button=document.createElement('button');
   button.type='button';button.textContent=directionLabel(result)+(result.state==='clear'?' ↗':result.state==='blocked'?' ×':' ？');
   button.title=result.message|| (result.state==='clear'?'直線で抜ける方向を表示':'最初に当たる位置を表示');
   if(result.state==='clear'){button.style.color='#126649';button.style.background='#d8f4e7';}
   button.onclick=()=>{
    if(disabled||running)return;
    if(result.state==='unknown'){clearMotion();q('status').textContent=directionLabel(result)+' ／ '+result.message;}
    else showMotion(result,checked.entry,checked.obstacles,getState());
    onChange();
   };
   q('results').append(button);
  }
 }
 function showOrder(){
  const area=q('order'),data=orders.get(q('body').value);
  area.replaceChildren();
  if(!data)return;
  const {parts,steps,cuts,remaining,obstacles}=data;
  const summary=document.createElement('small');
  summary.textContent=steps.length+' / '+parts.length+' 区画の取り外し順を確認';
  area.append(summary);
  if(cuts.length){
   const note=document.createElement('small');
   const positions=[...new Set(cuts.map(cut=>(cut.angle?cut.angle+'°のローカル ':'')+['X','Y'][cut.axis]+' '+Number(cut.at.toFixed(2))+' mm'))];
   note.textContent='接合部を切り離す位置　'+positions.join(' ／ ');
   area.append(note);
   if(data.proposed&&getState()?.applyCuts){
    const apply=document.createElement('button');
    apply.type='button';apply.dataset.removal='adopt';
    apply.textContent='この分割を反映（幅 '+cuts[0].width+' mm）';
    apply.onclick=()=>{
     const state=getState();
     if(disabled||running||!state?.applyCuts||!state.entries.some(e=>e.output===data.source))return;
     reset();onChange();state.applyCuts(cuts);
    };
    area.append(apply);
   }
  }
  const removed=new Set();
  for(const [index,step] of steps.entries()){
   const part=parts.find(piece=>piece.id===step.id);
   removed.add(step.id);
   const rest=parts.filter(piece=>!removed.has(piece.id)),button=document.createElement('button');
   button.type='button';button.dataset.supportRemovalStep=String(index+1);
   button.textContent=(index+1)+'番目　区画 '+part.number+' ／ '+directionLabel(step.direction);
   button.style.cssText='display:block;margin:5px 0;';
   button.onclick=()=>{
    if(disabled||running||!getState())return;
    showMotion(step.direction,{output:part,section:part.number},[...obstacles,...rest],getState());
    onChange();
   };
   area.append(button);
  }
  if(remaining.length){
   const stuck=document.createElement('small');
   stuck.textContent=remaining.map(row=>'区画 '+parts.find(part=>part.id===row.id).number+' '+(row.unknown?'方向を確認できず':'干渉あり')).join(' ／ ');
   area.append(stuck);
  }
 }
 q('body').onchange=()=>{clearMotion();showDirections();showOrder();onChange();};
 function modelObstacles(history,items){
  const objects=rebuild(history);
  const precise=new Map(items.flatMap(entry=>entry.result.supportPackage?.bodies||[]).map(body=>[body.id,body]));
  try{
   return [...objects].map(([id,item])=>{
    if(precise.has(id))return precise.get(id);
    const position=cadPosition(item.geometry),vertices=[];
    for(let i=0;i<position.count;i++)vertices.push(position.getX(i),position.getY(i),position.getZ(i));
    const index=item.geometry.index;
    return {id,vertices,triangles:index?Array.from(index.array):Array.from({length:position.count},(_,i)=>i)};
   });
  }finally{objects.forEach(item=>item.geometry.dispose());}
 }
 const direction=value=>{
  const [axis,sign]=value.split(':').map(Number);
  return Number.isNaN(axis)?{diagonal:sign}:{axis,sign};
 };
 async function check(allDirections,path=false){
  const state=getState(),items=state?.entries||[],selected=items.find(entry=>entry.output.id===q('body').value);
  if(disabled||running||!selected)return;
  clearMotion();if(allDirections){checks.clear();q('results').replaceChildren();}
  const request=++serial;running=true;onChange();
  const current=()=>request===serial&&getState()?.entries.some(entry=>entry.output===selected.output);
  try{
   const models=modelObstacles(state.history,items);
   for(const entry of allDirections?items:[selected]){
    q('status').textContent='干渉を確認中 '+bodyName(entry.target);
    const obstacles=[...models,...items.filter(item=>item!==entry).map(item=>item.output)];
    const [axis,sign]=q('direction').value.split(':').map(Number);
    try{
     const result=await kernel.run([],path?{type:'printSupportPath',moving:entry.output,obstacles,first:direction(q('direction').value),
      second:q('second').value?direction(q('second').value):null,distance:q('stroke').valueAsNumber}:{type:'printSupportRemoval',moving:entry.output,obstacles,...(Number.isNaN(axis)?{diagonal:sign}:{axis,sign}),allDirections,diagonals:q('diagonals').checked});
     if(!current())return;
     if(allDirections)checks.set(entry.output.id,{entry,obstacles,directions:result.directions});
     else showMotion(result,entry,obstacles,state);
    }catch(error){
     if(!current())return;
     if(!allDirections||error.code==='cancelled')throw error;
     checks.set(entry.output.id,{error:error.message});
    }
   }
   if(allDirections){q('status').textContent='方向を押すと取り外しをプレビューします。';showDirections();}
  }catch(error){
   if(current()){clearMotion();q('status').textContent='未確認 '+error.message;}
  }finally{if(request===serial){running=false;onChange();}}
 }
 q('check').onclick=()=>check(false);
 q('auto').onclick=()=>check(true);
 q('path').onclick=()=>check(false,true);
 q('sections').onclick=()=>sections(false);
 q('suggest').onclick=()=>sections(true);
 async function sections(proposed){
  const state=getState(),items=state?.entries||[],selected=items.find(entry=>entry.output.id===q('body').value);
  if(disabled||running||!selected?.brep)return;
  clearMotion();orders.delete(selected.output.id);showOrder();
  const request=++serial;
  const current=()=>request===serial&&getState()?.entries.some(entry=>entry.output===selected.output);
  running=true;onChange();q('status').textContent='区画を準備しています…';
  try{
   const obstacles=[...modelObstacles(state.history,items),...items.filter(item=>item!==selected).map(item=>item.output)];
   const ribs=(selected.result.supportPreview?.ribs||[]).map(({axis,center,bounds,excluded,angle,worldBounds})=>({axis,center,bounds,excluded,angle,worldBounds}));
   const result=await kernel.run([],{type:proposed?'printSupportCuts':'printSupportRemovalSections',
     width:state.cutWidth,available:16-selected.cutCount,bedZ:selected.bedZ,brep:selected.brep,wallThickness:selected.wallThickness,ribs,obstacles,diagonals:q("diagonals").checked},
    {onProgress:update=>{if(current()&&update.stage)q('status').textContent=update.stage;}});
   if(!current())return;
   orders.set(selected.output.id,{...result,obstacles,proposed,source:selected.output});showOrder();
   q('status').textContent=proposed?(result.alreadyClear?'分割を追加せずに取り外せる順番があります。':
    result.cuts.length?'26方向で取り外し順を確認しました。区画ごとに動きを確認できます。':'試した候補ではすべての区画を取り外せません。手動分割か二段階の経路を試してください。'):result.steps.length?'順番を押すと区画の取り外しをプレビューします。':'この切り分けで抜ける順番は見つかりませんでした。';
  }catch(error){if(current())q('status').textContent='区画を確認できませんでした。'+error.message;}
  finally{if(request===serial){running=false;onChange();}}
 };
 return {element,sync,reset,get active(){return active();}};
}
