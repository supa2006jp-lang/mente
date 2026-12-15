import * as THREE from 'three';
import {supportGapMap} from './print-support-gap-map.js';

export function installSurfaceTools({$,anchor,canvas,camera,schedule}){
 const advanced=document.createElement('details');
 advanced.dataset.id='surface-options';
 advanced.innerHTML=`<summary style="cursor:pointer;font-weight:600">支える角度・すき間・リブ間隔</summary>
 <div data-id="slope-options">
 <label><input type="checkbox" data-id="limitSlope">支える角度を絞る（自動配置）</label>
 <label>水平からの上限角度（°）<input data-id="supportAngle" type="number" min="1" max="89" step="any" value="45"></label>
 <small>水平な下面を0°とし、指定角度以下を支えます。手動で選んだ面は角度に関係なく支えます。</small>
 <label><input type="checkbox" data-id="normalGap">面に垂直なすき間に補正</label>
 <small>斜面・曲面の上側と土台側で、指定した距離を面に対して垂直に確保します。</small>
 </div>
 <label><input type="checkbox" data-id="adaptivePitch">リブの間隔を自動調整</label>
 <small>指定した間隔を目安に、端や高さのある部分は密に、低く平らな部分は広く配置します。</small>
 <small data-id="surface-info" role="status"></small>`;
 advanced.style.cssText='padding:9px 0;line-height:1.5';
 anchor.append(advanced);
 const tabs=document.createElement('div');
 tabs.innerHTML=`<label><input data-id="surfaceTabs" type="checkbox">斜面・曲面の上面に取り外し用つまみ</label>
 <label>つまみの張り出し (mm)<input type="number" min="3" max="8" step="any" value="6" data-id="roofTabLength"></label>
 <small>区画の端のリブに付けます。高さや周囲の空間が足りない場合は省きます。</small>`;
 $('roof-removal').append(tabs);
 const panel=document.createElement('details');
 panel.dataset.id='support-breaks';
 panel.innerHTML=`<summary style="cursor:pointer;font-weight:600">接触の色分け・サポートの部分切断</summary>
 <label><input type="checkbox" data-id="gap-map">接触箇所のすき間を色分け</label>
 <small><b style="color:#ba2228">● 近すぎ</b>　<b style="color:#986705">● 離れすぎ</b>　<b style="color:#057456">● 目安内</b></small>
 <small>形状の最短距離をサンプル点で確認します。許容差は指定値の20%か0.05 mmの大きい方です。実際の積層にはスライサーの設定も影響します。</small>
 <small data-id="gap-status" role="status"></small>
 <hr><strong>切り離す位置</strong>
 <div class="support-fields">
  <label>切断面<select data-id="cut-axis"><option value="0">X位置で縦割り</option><option value="1">Y位置で縦割り</option></select></label>
  <label>切り幅 (mm)<input type="number" data-id="cut-width" min=".4" max="3" step="any" value=".6"></label>
  <label>位置 (mm)<input type="number" data-id="cut-at" step="any" placeholder="クリックで取得"></label>
  <label>切る範囲<select data-id="cut-kind"><option value="full">全幅</option><option value="part">一部分</option></select></label>
  <label hidden>開始 (mm)<input type="number" data-id="cut-start" step="any"></label>
  <label hidden>終了 (mm)<input type="number" data-id="cut-end" step="any"></label>
 </div>
 <small>オレンジのサポートをクリックすると位置を取得します。範囲はもう一方の軸の座標です。全幅で分離し、一部分なら両端を残せます。本体には切り込みません。</small>
 <div class="editor-actions"><button type="button" data-id="cut-pick">画面で位置を指定</button><button type="button" data-id="cut-add">切断を追加</button></div>
 <small data-id="cut-status" role="status"></small><div data-id="cut-list"></div>`;
 anchor.append(panel);
 const links=document.createElement('div');
 links.style.cssText='display:flex;flex-wrap:wrap;gap:5px;margin:6px 0';
 function shortcut(text,key){
  const button=document.createElement('button');
  button.type='button';button.textContent=text;
  button.style.cssText='padding:4px 7px;font-size:12px';
  button.onclick=()=>{
   const targetPanel=$(key);
   targetPanel.open=true;targetPanel.scrollIntoView({block:'center'});
  };
  links.append(button);
  return button;
 }
 shortcut('面ごとの設定','support-coverage');
 const seamLink=shortcut('分割線・つまみ','roof-removal');
 const removalLink=shortcut('取り外し方向','removal-check');
 anchor.append(links);
 const cuts=new Map(),target=()=>$('target').value,current=()=>cuts.get(target())||[];
 let picking=false,group=null,result=null,heat=null,plane=null;
 const ray=new THREE.Raycaster();
 function resetPlane(){
  if(plane){plane.removeFromParent();plane.geometry.dispose();plane.material.dispose();plane=null;}
 }
 function end(){
  picking=false;$('cut-pick').textContent='画面で位置を指定';
  $('cut-pick').classList.remove('accent');
 }
 function clear(){
  end();resetPlane();heat=null;group=result=null;$('gap-status').textContent='';
 }
 function display(){
  if(heat)heat.dots.visible=$('gap-map').checked;
  if(!result||!$('gap-map').checked){$('gap-status').textContent='';return;}
  try{
   if(!heat){
    heat=supportGapMap(result);
    if(heat)group.add(heat.dots);
   }
   const s=heat?.stats;
   $('gap-status').textContent=s?'近すぎ '+s.near+'点 ／ 離れすぎ '+s.far+'点 ／ 目安内 '+s.ok+'点　'+s.min.toFixed(2)+'〜'+s.max.toFixed(2)+' mm'+(s.limited?'（抜粋）':''):'測定できる接触箇所がありません。';
  }catch(error){$('gap-status').textContent='すき間を表示できません。'+error.message;}
 }
 $('gap-map').onchange=display;
 const value=key=>$('cut-'+key).valueAsNumber;
 const partial=()=>$('cut-kind').value==='part';
 function candidate(){
  const axis=Number($('cut-axis').value),at=value('at'),width=value('width');
  if(!Number.isFinite(at)||Math.abs(at)>100000||!(width>=.4&&width<=3))return;
  if(!partial())return {axis,at,width};
  const start=value('start'),end=value('end');
  if(end-start>=.4&&Math.max(Math.abs(start),Math.abs(end))<=100000)return {axis,at,width,start,end};
 }
 const output=()=>group?.children.find(m=>m.userData.supportOutputId);
 function showPlane(){
  resetPlane();
  const c=candidate(),mesh=output();
  if(!c||!mesh||!panel.open)return;
  const box=new THREE.Box3().setFromObject(mesh);
  const lo=box.min.toArray(),hi=box.max.toArray();
  lo[c.axis]=c.at-c.width/2;hi[c.axis]=c.at+c.width/2;
  if(c.start!=null){lo[1-c.axis]=c.start;hi[1-c.axis]=c.end;}
  plane=new THREE.Mesh(new THREE.BoxGeometry(...hi.map((v,k)=>v-lo[k])),
    new THREE.MeshBasicMaterial({color:0xe93073,transparent:true,opacity:.47,depthTest:false,depthWrite:false}));
  plane.position.fromArray(lo.map((v,k)=>(v+hi[k])/2));plane.renderOrder=45;group.add(plane);
 }
 panel.ontoggle=()=>{if(!panel.open)end();showPlane();};
 for(const key of ['axis','width','at','kind','start','end'])$('cut-'+key).oninput=()=>{
  for(const f of ['start','end'])$('cut-'+f).closest('label').hidden=!partial();
  showPlane();
 };
 $('cut-pick').onclick=()=>{
  if(picking){end();return;}
  picking=true;$('cut-pick').textContent='位置指定を終了';$('cut-pick').classList.add('accent');
  $('cut-status').textContent='プレビュー上のリブか薄皮をクリックしてください。';
 };
 const mm=n=>Number(n.toFixed(3));
 function pick(event){
  if(!picking||!output())return false;
  const r=canvas.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2((event.clientX-r.left)/r.width*2-1,1-(event.clientY-r.top)/r.height*2),camera);
  const hit=ray.intersectObject(output(),false)[0];
  if(!hit){$('cut-status').textContent='オレンジのサポート上を選んでください。';return true;}
  const p=hit.point.toArray(),axis=Number($('cut-axis').value);
  $('cut-at').value=mm(p[axis]);
  if(partial()){$('cut-start').value=mm(p[1-axis]-5);$('cut-end').value=mm(p[1-axis]+5);}
  end();showPlane();$('cut-status').textContent='ピンクの位置を確認して「切断を追加」を押してください。';
  return true;
 }
 function update(rows){
  cuts.set(target(),rows);end();resetPlane();$('cut-at').value='';$('cut-status').textContent='';
  schedule();
 }
 $('cut-add').onclick=()=>{
  const c=candidate();
  if(!c){$('cut-status').textContent='位置と幅を入力し、部分切断の終了位置は開始位置より0.4 mm以上大きくしてください。';return;}
  if(current().length>=16){$('cut-status').textContent='切断は16箇所までです。';return;}
  update([...current(),c]);
 };
 function sync({walls,following,roof,batch,blocked}){
  $('slope-options').hidden=!following;
  $('limitSlope').disabled=blocked||$('mode').value!=='auto';
  $('supportAngle').closest('label').hidden=!$('limitSlope').checked||$('mode').value!=='auto';
  tabs.hidden=!following||!roof;
  seamLink.hidden=!roof;removalLink.hidden=$('removal-check').hidden;
  $('roofTabLength').closest('label').hidden=!$('surfaceTabs').checked;
  const a=result?.analysis.printSupport;
  const info=[];
  if(a?.supportCuts?.length)info.push('切断 '+a.supportCuts.length+'箇所 ／ サポート '+a.components+'個');
  if(a?.angleFilter)info.push('角度で除外 '+a.angleFilter.omitted+'面');
  if(a?.contactInterface?.skippedDisconnected)info.push('分断を防ぐため '+a.contactInterface.skippedDisconnected+'面の接触溝を省略');
  if(a?.adaptivePitch)info.push('間隔調整後 '+a.count+'枚');
  if(a?.roof?.tabs)info.push('つまみ '+a.roof.tabs.count+'個（省略 '+a.roof.tabs.skipped+'箇所）');
  $('surface-info').textContent=info.join(' ／ ');
  panel.hidden=!walls||batch;
  $('gap-map').disabled=blocked||!result;
  $('cut-pick').disabled=blocked||!output();
  $('cut-add').disabled=blocked||!output();
  if(blocked||panel.hidden)end();
  if(heat)heat.dots.visible=!blocked&&$('gap-map').checked;
  const list=$('cut-list');list.replaceChildren();
  for(const [i,c]of current().entries()){
   const button=document.createElement('button');
   button.type='button';button.disabled=blocked;
   button.textContent='削除　'+'XY'[c.axis]+' '+c.at+' mm ／ 幅 '+c.width+' mm'+(c.start==null?' 全幅':'（'+c.start+'〜'+c.end+'）');
   button.onclick=()=>update(current().filter((_,j)=>j!==i));list.append(button);
  }
 }
 return {sync,clear,pick,end,addCuts:rows=>update([...current(),...rows]),get picking(){return picking;},
  show(data,preview){group=preview;result=data;display();},
  load(values){cuts.clear();if(values.supportCuts?.length)cuts.set(target(),structuredClone(values.supportCuts));
   $('gap-map').checked=false;$('cut-at').value='';$('cut-status').textContent='';},
  spec(batch){
   if($('style').value!=='walls')return {};
   const settings={};
   for(const k of ['adaptivePitch','limitSlope','normalGap','surfaceTabs'])
    if($(k).checked&&(k==='adaptivePitch'||$('followSurfaces').checked))settings[k]=true;
   if(settings.limitSlope)settings.supportAngle=$('supportAngle').valueAsNumber;
   if(settings.surfaceTabs)settings.roofTabLength=$('roofTabLength').valueAsNumber;
   if(!batch&&current().length)settings.supportCuts=structuredClone(current());
   return settings;
  }
 };
}
