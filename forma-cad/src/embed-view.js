import * as T from 'three';
import {button,field,row,card,el,stack,heading,select,note} from './design-controls.js';
import {trialSession} from './trial-session.js';
import {applyProduction} from './production-apply.js';
import {designId} from './design-revisions.js';
import {transformPart,partBounds,rounded} from './trial-core.js';
import {measure,numbers,readings,targetSelect,meshPart} from './workshop-ui.js';
import {orbitStage} from './trial-view.js';
import {printOrientations,printPlacementMatrix} from './print-layout.js';
import {bambuLayerHeights} from './bambu-preview.js';
import {insertPlan} from './embed-plan.js';

const message=(v)=>'第'+v.pauseAfter+'層が終わった後、第'+v.before+'層を印刷する前に一時停止（空洞上端 Z '+rounded(v.roof,4)+' mm）';
export async function render(scope){
 const {view,api,status,run}=scope,s=trialSession(scope);
 view.append(heading('磁石・ナットの途中封入','部品の内部に空洞を作り、ふさがる直前の層を案内します。中心位置はプレビューをクリックして選べます。'));
 s.explain();
 const parts=await s.load();s.check();
 const profile=api.profile(),layers=bambuLayerHeights(profile),target=targetSelect(parts,api);
 const first=measure('第1層の高さ mm',layers.first,.02,3),pitch=measure('積層ピッチ mm',layers.pitch,.02,3);
 const up=select(printOrientations),kind=select([['magnet','丸い磁石'],['nut','六角ナット']]),size=measure('直径 mm',6,.1,1000),sizeField=field('直径 mm',size);
 const thickness=measure('厚さ mm',2,.1,1000),wall=measure('周囲の最小肉厚 mm',Math.max(profile.minWall,.6),.1,100);
 const gap=measure('片側のすき間 mm',.2,0,10),topGap=measure('上のすき間 mm',.2,0,10),floor=measure('底厚 mm',Math.max(1.2,profile.minWall),.1,1e5);
 const x=measure('中心 X mm',0),y=measure('中心 Y mm',0);
 const report=stack(),result=stack(),tag=stack();
 let oriented,bounds,matrix,ticket=0,fit=true,id;
 const stage=orbitStage(scope,{height:260,fitProjection:true,onPick:(_,p)=>{x.value=rounded(p[0],5);y.value=rounded(p[1],5);refresh();}});
 function read(){
  const [sx,sy,sz,h,c,extra,z,w,start,layer]=numbers([x,y,size,thickness,gap,topGap,floor,wall,first,pitch]);
  return {type:'insertCavity',id,target:target.value,kind:kind.value,up:up.value,x:sx,y:sy,size:sz,thickness:h,gap:c,topGap:extra,floor:z,wall:w,first:start,pitch:layer};
 }
 const applyButton=button('空洞を確認',()=>run(applyButton,async()=>{
  const at=++ticket;result.replaceChildren();
  const operation=read(),data=await s.calculate(operation);
  if(ticket!==at)return;
  const info=data.analysis.insert;
  const body=transformPart(data.outputs[0],matrix);
  stage.show([{...body,tint:0x33859e,opacity:.48,outline:true}],{fit:false});
  const name=(operation.kind==='nut'?'ナット':'磁石')+'封入（第'+info.before+'層の前）';
  const apply=button('比較して空洞を作る',()=>run(apply,()=>applyProduction(scope,s,name,operation,()=>ticket===at,{operation,data})),'primary');
  result.append(note('周囲の肉厚を確認しました。'+message(info)),apply);
  status('一時停止はスライサーで設定してください。印刷方向を変えた場合、層の番号は使えません。');
 }),'primary');
 function refresh(){
  ticket++;id=designId();report.replaceChildren();result.replaceChildren();status('');
  let info,tool;
  try{
   info=insertPlan(read());const count=kind.value==='nut'?6:64;
   const radius=count===6?info.width/Math.sqrt(3):info.width/2;
   const g=new T.CylinderGeometry(radius,radius,info.height,count).rotateX(Math.PI/2);
   if(count===6)g.rotateZ(Math.PI/6);
   tool=meshPart(g,'insert',0xfa9c20,{outline:true});
   for(let i=0;i<tool.vertices.length;i+=3){
    tool.vertices[i]+=+x.value;tool.vertices[i+1]+=+y.value;tool.vertices[i+2]+=bounds.min[2]+info.bottom+info.height/2;
   }
   report.append(readings([['空洞の幅',rounded(info.width)+' mm'],['空洞の高さ',rounded(info.height)+' mm'],['上のすき間',rounded(info.topGap)+' mm']]),note(message(info)));
  }catch(e){report.append(note(e.message,true));}
  stage.show([{...oriented,tint:0x437e94,opacity:.28,outline:true},...(tool?[tool]:[])],{fit});fit=false;
  applyButton.disabled=!info;
 }
 function orient(reset){
  if(reset)up.value=s.plan?.orientations?.[target.value]||'z+';
  matrix=printPlacementMatrix({orientation:up.value,pivot:[0,0,0],translation:[0,0,0],rotation:0});
  oriented=transformPart(parts.find(p=>p.id===target.value),matrix);bounds=partBounds(oriented);
  x.value=rounded((bounds.min[0]+bounds.max[0])/2,5);y.value=rounded((bounds.min[1]+bounds.max[1])/2,5);fit=true;
  tag.replaceChildren();
  for(const f of s.source.filter(f=>f.spec?.type==='insertCavity'&&f.spec.target===target.value)){
   try{tag.append(note('登録済み　'+(f.spec.kind==='nut'?'六角ナット':'磁石')+' ／ '+printOrientations.find(r=>r[0]===f.spec.up)[1]+' ／ '+message(insertPlan(f.spec))+'（第1層 '+f.spec.first+' mm、積層 '+f.spec.pitch+' mm。加工時の目安）'));}catch{}
  }
  refresh();
 }
 kind.onchange=()=>{
  const isNut=kind.value==='nut',label=isNut?'二面幅 mm':'直径 mm';
  sizeField.firstChild.nodeValue=label;size.setAttribute('aria-label',label);
  size.value=isNut?5.5:6;thickness.value=isNut?2.4:2;refresh();
 };
 target.onchange=()=>orient(true);up.onchange=()=>orient(false);
 for(const c of [first,pitch,x,y,size,thickness,gap,topGap,wall,floor])c.onchange=refresh;
 view.append(row(field('対象部品',target),field('印刷方向',up)),tag,stage.pane,
  card(row(field('封入物',kind),sizeField,field('厚さ mm',thickness)),row(field('中心 X mm',x),field('中心 Y mm',y),field('底厚 mm',floor)),
   row(field('片側のすき間 mm',gap),field('上のすき間 mm',topGap),field('周囲の最小肉厚 mm',wall)),
   row(field('第1層の高さ mm',first),field('積層ピッチ mm',pitch)),el('small','XYは選んだ印刷方向から見た座標です。底厚は部品の最下部から測り、層の境界に切り上げます。')),
  report,row(applyButton),result,note('一定の積層ピッチで部品を直置きする想定です。停止指示は出力に追加されません。Bambu Studioで空洞をふさぐ層の直前に一時停止を設定し、サポートや充填が内部に入らず、封入物が突き出ないことを確認してください。'));
 orient(true);
}
