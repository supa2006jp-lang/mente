import {Vector3} from 'three';
import {row,field,select,stack,card,note,button,el,heading} from './design-controls.js';
import {measure,numbers,readings,details,rod,marker,targetSelect,axes,axisVector} from './workshop-ui.js';
import {rounded} from './trial-core.js';
import {trialSession} from './trial-session.js';
import {orbitStage} from './trial-view.js';
import {flexure} from './flexure.js';

function graph(canvas,data,l,t){
 const c=canvas.getContext('2d'),X=86,Y=107,scale=Math.min(760/l,170/(data.delta+t)),x0=(canvas.width-l*scale)/2;
 c.clearRect(0,0,960,368);
 c.fillStyle='#3b6275';c.font='bold 21px sans-serif';
 c.fillText('固定した根元',30,30);c.fillText('先端',848,30);
 const start=x0,z=Y+t*scale/2,end=x0+l*scale;
 c.strokeStyle='#56768b';c.lineWidth=3;c.setLineDash([8,6]);c.strokeRect(start,z-t*scale/2,end-start,t*scale);c.setLineDash([]);
 c.fillRect(start-14,Y-24,14,48+t*scale);
 const g=c.createLinearGradient(start,0,end,0);g.addColorStop(0,'#cd353b');g.addColorStop(.38,'#e9992a');g.addColorStop(1,'#0c8798');
 c.strokeStyle=g;c.lineWidth=Math.max(3,t*scale);c.beginPath();
 for(const pt of data.steps)c.lineTo(start+pt.x*scale,z+pt.y*scale);
 c.stroke();
 c.fillStyle='#9d3334';c.fillText('根元のひずみ '+rounded(data.strain,3)+' %',31,339);
 c.fillStyle='#08677a';c.fillText('たわみ '+rounded(data.delta)+' mm',660,339);
}

export async function render(scope){
 const {api,view,status}=scope,s=trialSession(scope);
 view.append(heading('ロック爪・板ばねのたわみ','根元から力がかかる点までの長さと、乗り越える段差を入力します。3Dの根元と先端をクリックして長さを測ることもできます。'));
 const mode=select([['claw','ロック爪'],['spring','板ばね']]);
 const length=measure('腕の長さ mm',25,.01,10000),width=measure('幅 mm',8,.01,10000),thickness=measure('曲がる方向の厚さ mm',1.6,.01,10000);
 const hook=measure('乗り越える高さ mm',1.2,0,1000),clear=measure('通過時の余裕 mm',.15,0,1000);
 const modulus=measure('曲げ弾性率 MPa','',0,1e6),limit=measure('許容ひずみ %','',0,100);
 const obstacle=field('乗り越える高さ mm',hook),extra=field('通過時の余裕 mm',clear);
 const canvas=el('canvas');canvas.width=960;canvas.height=368;canvas.style.cssText='width:100%;max-width:615px;height:auto;background:white;border:1px solid #c6dbe4;border-radius:10px';
 canvas.setAttribute('aria-label','たわみ曲線と根元から先端への相対ひずみ');
 const info=stack(),placement=stack();
 let start,end,stage,parts=[],target,click;
 function display(fit=false){
  if(!stage)return;
  const body=parts.find(p=>p.id===target.value),extra=[];
  if(start)extra.push(marker(start,.65,'base',0xd34135));
  if(end){
   const a=new Vector3(...start),b=new Vector3(...end),d=a.distanceTo(b);
   for(let i=0;i<12;i++)extra.push(rod(a.clone().lerp(b,i/12).toArray(),a.clone().lerp(b,(i+1)/12).toArray(),Math.max(.1,d/78),'i'+i,i<4?0xd33b38:i<8?0xd6881e:0x008591));
   extra.push(marker(end,.55,'tip',0x008591));
  }
  stage.show([{...body,tint:0x7d9aba,opacity:.55,outline:true},...extra],{fit});
 }
 function update(){
  try{
   const [l,b,t,h]=numbers([length,width,thickness,hook]),margin=mode.value==='spring'?0:numbers([clear])[0];
   const data=flexure({length:l,width:b,thickness:t,hook:h,clearance:margin,modulus:modulus.value?numbers([modulus])[0]:0,strainLimit:limit.value?numbers([limit])[0]:0});
   canvas.hidden=false;graph(canvas,data,l,t);
   const estimates=[['必要なたわみ',rounded(data.delta)+' mm'],['根元表面のひずみ',rounded(data.strain,3)+' %',data.over?'dd-alert':'']];
   if(data.load!==null)estimates.push(['先端の曲げ力',rounded(data.load)+' N'],['根元の曲げ応力',rounded(data.stress)+' MPa']);
   if(data.minLength!==null)estimates.push(['入力した許容値での必要長さ',rounded(data.minLength,2)+' mm']);
   info.replaceChildren(readings(estimates));
   if(data.outside)info.append(note('厚みに対して短い、または変形が大きいため簡易式の誤差が大きくなります。数値は参考です。',true));
   if(data.over)info.append(note('入力した許容ひずみを超えています。腕を長くするか、掛かりや厚さを見直してください。',true),
    row(button('長さを '+Math.ceil(data.minLength*10)/10+' mm で再試算',()=>{length.value=Math.ceil(data.minLength*10)/10;start=end=null;display();update();})));
  }catch(e){canvas.hidden=true;info.replaceChildren(note(e.message,true));}
 }
 mode.onchange=()=>{
  extra.hidden=mode.value==='spring';
  obstacle.firstChild.nodeValue=extra.hidden?'先端のたわみ mm':'乗り越える高さ mm';
  hook.setAttribute('aria-label',obstacle.firstChild.nodeValue);update();
 };
 for(const n of [length,width,thickness,hook,clear,modulus,limit])n.oninput=()=>{if(n===length){start=end=null;display();}update();};
 view.append(placement,card(row(field('部品の形',mode),field('腕の長さ mm',length),field('幅 mm',width),field('曲がる方向の厚さ mm',thickness)),row(obstacle,extra),
  details('材料の数値が分かる場合',row(field('曲げ弾性率 MPa',modulus),field('許容ひずみ %',limit)),
  el('small','空欄や 0 は未指定です。実際の造形方向と使用条件に対応する材料データを入力します。'))),card(canvas,info,
  el('small','赤は相対的にひずみの大きい箇所です。破損の判定ではありません。破線は変形前です。')),
  note('一定の長方形断面を持つ片持ちばりに先端荷重がかかると仮定した比較です。実物の応力集中や層の接着、繰り返し寿命、摩擦は評価できません。試算でモデルの形は変わりません。'));
 update();
 if(!api.meshes().size)return;
 parts=await s.load();s.check();target=targetSelect(parts,api);
 click=select([['root','根元'],['tip','先端']]);
 stage=orbitStage(scope,{fitProjection:true,height:220,onPick:(id,p)=>{
  if(id!==target.value)return;
  if(click.value==='root'||!start){start=p;end=null;click.value='tip';status('力がかかる先端をクリックしてください。');}
  else{
   const span=Math.hypot(...p.map((v,i)=>v-start[i]));
   if(span<.01){status('根元と異なる点を選んでください。');return;}
   end=p;length.value=rounded(span,5);click.value='root';status('2点間の直線距離を腕の長さに使います。');update();
  }
  display();
 }});
 target.onchange=()=>{start=end=null;click.value='root';display(true);};
 placement.append(card(row(field('測る部品',target),field('次にクリック',click)),stage.pane));display(true);
}
