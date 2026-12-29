import {Matrix4,Vector3} from 'three';
import {readDrive,driveValue} from './assembly-values.js';
import {el,field,row,select,button,input,stack,card,heading,note} from './design-controls.js';
import {savedProduction,setProduction} from './production-records.js';
import {axisVector,axes,vector,measure,numbers,rod,details} from './workshop-ui.js';
import {boxCenter,rounded,partBounds} from './trial-core.js';
import {trialSession} from './trial-session.js';
import {orbitStage} from './trial-view.js';

const dir=axis=>new Vector3(...axisVector(axis));
function turn(center,axis,angle){
 const p=new Vector3(...center);
 return new Matrix4().makeTranslation(p).multiply(new Matrix4().makeRotationAxis(dir(axis),angle*Math.PI/180))
  .multiply(new Matrix4().makeTranslation(p.negate()));
}
export function driveTransforms(d,value,fromFollower=false){
 const pose=driveValue(d,value,fromFollower);
 const a=turn(d.centerA,d.axisA,pose.angle);
 const b=d.mode==='gear'?turn(d.centerB,d.axisB,pose.output):new Matrix4().makeTranslation(dir(d.axisB).multiplyScalar(pose.output));
 return {...pose,matrices:new Map([[d.driver,a],[d.follower,b]])};
}
export async function render(scope){
 const {view,run,status}=scope,s=trialSession(scope);
 view.append(heading('回転・直線の連動','動かす部品を2点選びます。青が入力、オレンジが出力です。どちらの数値からでも動かせます。'));
 s.explain();
 const parts=await s.load();s.check();
 if(parts.length<2)throw Error('回転と連動する部品が必要です。先にソリッドを2つ作成してください。');
 const sets=s.source.filter(f=>f.spec?.type==='spurGears'&&f.analysis?.gears?.drive);
 const chosen=sets.find(f=>f.id===scope.detail?.pairId);
 const stored=savedProduction().drive,part=id=>parts.find(p=>p.id===id);
 const match=stored?.mode==='gear'?sets.find(({analysis:{gears:{drive}}})=>
  drive.driver===stored.driver&&drive.follower===stored.follower):null;
 const current=chosen||(scope.detail?.useStored?null:match);
 const saved=current?.analysis.gears.drive||stored||sets.at(-1)?.analysis.gears.drive;
 if(sets.length){
  const list=select(sets.map(f=>[f.id,(s.source.indexOf(f)+1)+'　'+f.spec.teethA+' 歯 → '+f.spec.teethB+' 歯']),current?.id||sets.at(-1).id);
  if(match&&current===match&&['teethA','teethB','axisA','axisB','centerA','centerB','reverse'].some(k=>String(stored[k])!==String(saved[k]))){
   view.append(row(note('現在の歯車の軸と歯数を読み込みました。以前の連動条件と異なります。'),
    button('以前の連動条件を使う',()=>scope.open('workshop',{tool:'drive',useStored:true}))));
  }
  view.append(row(field('作成した歯車',list),button('歯車の軸と歯数を読み込む',()=>scope.open('workshop',{tool:'drive',pairId:list.value}))));
 }
 const data=saved&&part(saved.driver)&&part(saved.follower)?saved:null;
 if(saved&&!data)view.append(note('記録した部品がありません。部品を選び直してください。',true));
 const mode=select([['gear','歯車どうし'],['screw','ねじとスライド']],data?.mode);
 const choices=parts.map(p=>[p.id,p.name]),dirs=axes.map(c=>[c,c+' 軸']);
 const a=select(choices,data?.driver||parts[0].id),b=select(choices,data?.follower||parts[1].id);
 const aa=select(dirs,data?.axisA||'Z'),ab=select(dirs,data?.axisB||'Z');
 const ca=vector('入力の中心',data?.centerA||boxCenter(part(a.value))),cb=vector('出力の中心',data?.centerB||boxCenter(part(b.value)));
 const ta=measure('入力の歯数',data?.teethA||20,1,10000,1),tb=measure('出力の歯数',data?.teethB||40,1,10000,1);
 const lead=measure('1回転の送り mm',data?.lead||1.25,.0001,10000);
 const reverse=input('checkbox','',{checked:data?.reverse??true});
 const gear=row(field('入力の歯数',ta),field('出力の歯数',tb)),screw=field('1回転の送り mm',lead);
 const stage=orbitStage(scope,{height:275,fitProjection:true,onPick:(id,p)=>{
  const c=id===a.value?ca:id===b.value&&mode.value==='gear'?cb:null;
  if(!c)return;
  c.write(p);refresh();status('選んだ点を通る軸にしました。');
 }});
 const slider=input('range',0,{min:-720,max:720,step:.1});
 slider.setAttribute('aria-label','入力角を動かす');
 const initial=measure('入力角 °',0,-360000,360000),end=measure('出力角 °',0,-1e11,1e11);
 const endLabel=field('出力角 °',end),info=el('strong'),live=el('small');
 let def,frame=0,last=0;
 const stop=()=>{cancelAnimationFrame(frame);frame=0;play.textContent='再生';};
 const play=button('再生',()=>{
  if(frame){stop();return;}
  if(!def)return;
  const base=performance.now(),start=last>=720?0:last,endAt=Math.max(360,Math.ceil((start+.00001)/360)*360);
  function tick(t){
   const angle=Math.min(endAt,start+(t-base)*.12);
   paint(angle);
   if(angle>=endAt)stop();else frame=requestAnimationFrame(tick);
  }
  play.textContent='一時停止';frame=requestAnimationFrame(tick);
 },'primary');
 scope.onLeave(stop);scope.onSuspend(stop);
 function paint(value,back=false,active=null){
  if(!def)return;
  try{
   const {matrices,angle,output,factor}=driveTransforms(def,value,back);
   stage.poseMany(matrices);last=angle;
   const limit=Math.max(720,Math.ceil(Math.abs(angle)/360)*360);slider.min=-limit;slider.max=limit;slider.value=angle;
   if(active!==initial)initial.value=rounded(angle,6);if(active!==end)end.value=rounded(output,6);
   const unit=def.mode==='gear'?'°':' mm';
   info.textContent='入力 1 回転 → 出力 '+rounded(factor*360,5)+unit;
   live.textContent='入力 '+rounded(angle,3)+'°　／　出力 '+rounded(output,5)+unit;
  }catch(e){live.textContent=e.message;}
 }
 const apply=button('連動条件を保存',()=>run(apply,async()=>{
  if(!def)throw Error('部品と連動条件を確認してください。');
  setProduction({drive:def});status('連動条件を記録しました。設計ファイルも保存してください。');
 }));
 function refresh(){
  stop();def=null;const screwMode=mode.value==='screw';
  gear.hidden=screwMode;screw.hidden=!screwMode;cb.pane.hidden=screwMode;
  const label=screwMode?'出力距離 mm':'出力角 °';
  endLabel.firstChild.nodeValue=label;end.setAttribute('aria-label',label);
  try{
   const [teethA,teethB]=screwMode?[20,40]:numbers([ta,tb]);
   def=readDrive({driver:a.value,follower:b.value,mode:mode.value,axisA:aa.value,axisB:ab.value,centerA:ca.read(),
    centerB:screwMode?boxCenter(part(b.value)):cb.read(),teethA,teethB,lead:screwMode?numbers([lead])[0]:1.25,reverse:reverse.checked});
   const extras=[];
   for(const [id,c,axis,tint] of [[a.value,def.centerA,aa.value,0x08799f],[b.value,def.centerB,ab.value,0xd46d02]]){
    const {min,max}=partBounds(part(id)),r=Math.max(.1,Math.hypot(...max.map((v,k)=>v-min[k]))*.008);
    const v=axisVector(axis),p=c.map((x,k)=>x-v[k]*r*80),q=c.map((x,k)=>x+v[k]*r*80);
    extras.push(rod(p,q,r,'axis-'+id,tint));
    const tangent=c.slice();tangent[(axes.indexOf(axis)+1)%3]+=r*36;
    extras.push(rod(c,tangent,r*1.25,id,tint,{flatColor:true}));
   }
   stage.show([...parts.map(p=>({...p,tint:p.id===a.value?0x2099b7:0xf6993c,opacity:p.id===a.value||p.id===b.value?.72:.13,outline:true})),...extras]);
   paint(last);
  }catch(e){stage.poseMany(new Map());info.textContent=e.message;live.textContent='';}
  play.disabled=apply.disabled=slider.disabled=initial.disabled=end.disabled=!def;
 }
 a.onchange=()=>{ca.write(boxCenter(part(a.value)));refresh();};b.onchange=()=>{cb.write(boxCenter(part(b.value)));refresh();};
 mode.onchange=()=>{reverse.checked=mode.value==='gear';last=0;refresh();};
 for(const el of [aa,ab,ta,tb,lead,reverse,...ca.controls,...cb.controls])el.onchange=refresh;
 slider.oninput=()=>{stop();paint(+slider.value);};
 for(const c of [initial,end])c.oninput=()=>{stop();if(c.value)paint(c.valueAsNumber,c===end,c);};
 view.append(card(row(field('連動方法',mode),field('方向を反転',reverse)),row(field('入力部品',a),field('入力軸',aa)),row(field('出力部品',b),field('出力軸',ab)),gear,screw,
  details('回転中心を調整',ca.pane,cb.pane,el('small','初期値は外形の中心です。プレビュー上の点でも指定できます。'))),
  stage.pane,card(info,live,slider,row(field('入力角 °',initial),endLabel),row(play,button('開始位置',()=>{stop();paint(0);}),apply)),
  note('歯数比または1回転の送りで動きを確認します。多条ねじはピッチ×条数を入力してください。歯の接触や滑りは計算しません。設計の部品位置は変わりません。'));
 refresh();
}
