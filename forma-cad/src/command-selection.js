import {hingeCommandName} from './tool-catalog.js';
export function commandAvailability(type,state){
 const bodies=state.bodies||0,selected=state.bodyIds?.length||0;
 if(type==='thread')return {enabled:true,reason:(state.threadSurface??state.cylinder)?'選択した円筒面にねじを作成します。':'単独のねじを新規作成します。円筒面を選択してから押すと既存の面にねじを作れます。'};
 if(type==='snapLid'){
  const enabled=(state.selectableBodies??bodies)>=2;
  return {enabled,reason:enabled?'上下に分割した本体と蓋を選択してください。':'被せ蓋には、表示中で選択できる本体と蓋の2つが必要です。'};
 }
 if(type==='move'&&state.sketchMoveSelection)return {enabled:true,reason:'選択した線につながるスケッチをまとめて移動・回転します。'};
 if(type==='mirror'&&(state.sketchSelection||!bodies&&state.sketches))return {enabled:true,reason:state.sketchSelection?'スケッチの選択を引き継ぎます。ミラーの基準を指定してください。':'スケッチ図形を選択してミラーできます。'};
 if(['reinforcementRibSupport','printSupport','fillet','chamfer','shell','join','split','enclose','coilJoint','move','pull','trimSurface','mirror','circular','rectangular','ballJoint','bossJoint','cylinderHinge','slideLid'].includes(type)&&!bodies)return {enabled:false,reason:'先にソリッドを作成または読み込んでください。'};
 if(type==='offsetHinge')return {enabled:bodies>=2,reason:bodies>=2?'接している2つのボディを選んで、ヒンジの断面と位置を指定します。':hingeCommandName+'には接している2つのボディが必要です。'};
 if(type==='join'&&bodies<2)return {enabled:false,reason:'結合・切り取りには2つ以上のボディが必要です。'};
 if(type==='pull'&&!state.faces&&!state.cylinder)return {enabled:false,reason:'動かす平面または円筒面を選択してください。'};
 return {enabled:true,reason:state.edges?state.edges+' 辺の選択を引き継ぎます。':state.faces?state.faces+' 面の選択を引き継ぎます。':selected?selected+' ボディの選択を引き継ぎます。'+(selected>1&&!['join','move','fillet','chamfer','mirror'].includes(type)?'このコマンドの対象は欄で1つ指定します。':''):'対象を画面またはコマンド内で選択できます。'};
}
export function installCommandSelection({getState,notify}){
 const summaryWidth=document.getElementById('selection-summary');if(summaryWidth)summaryWidth.style.cssText+=';display:inline-block;width:130px;flex:0 0 130px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis';
 const mappings={'reinforcement-rib-tool':'reinforcementRibSupport','print-support-tool':'printSupport','direct-fillet':'fillet','direct-chamfer':'chamfer','shell-tool':'shell','join-tool':'join','split-tool':'split','move-tool':'move','direct-thread':'thread','direct-pull':'pull','ball-joint-tool':'ballJoint','boss-joint-tool':'bossJoint','offsetHinge-tool':'offsetHinge','cylinder-hinge-tool':'cylinderHinge','snap-lid-tool':'snapLid','slide-lid-tool':'slideLid'};
 const context=document.createElement('p');context.id='command-selection-context';context.setAttribute('role','status');context.style.cssText='font-size:13px;line-height:1.5;color:#a9d6df';document.getElementById('cad-help').after(context);
 let signature='';
 function sync(){
  const state=getState(),type=document.getElementById('cad-command').value,key=JSON.stringify([state,type]);if(key===signature)return;signature=key;
  const summary=document.getElementById('selection-summary');if(summary){summary.title=state.bodyIds?.length?'対象：'+state.bodyIds.map(id=>state.names?.[id]||id).join('、'):state.edges?'選択した辺を対象にします':state.faces?'選択した面を対象にします':'画面でボディ・面・辺を選択できます';summary.setAttribute('aria-live','polite');}
  for(const [id,type] of Object.entries(mappings)){const button=document.getElementById(id);if(!button)continue;const result=commandAvailability(type,state);button.dataset.selectionCommand=type;button.setAttribute('aria-disabled',String(!result.enabled));button.title=result.reason;button.style.opacity=result.enabled?'':'.5';}
  const result=commandAvailability(type,state);context.textContent=(state.edges?'辺 '+state.edges:state.faces?'面 '+state.faces:state.sketchSelection?'スケッチ '+state.sketchSelection:state.bodyIds?.length?'ボディ '+state.bodyIds.length:'選択なし')+' ／ '+result.reason;
 }
 document.addEventListener('click',event=>{const button=event.target.closest('[data-selection-command]');if(!button)return;const result=commandAvailability(button.dataset.selectionCommand,getState());if(!result.enabled){event.preventDefault();event.stopImmediatePropagation();notify(result.reason);}},{capture:true});
 document.getElementById('cad-command').addEventListener('change',()=>{signature='';sync();});
 return {sync};
}
