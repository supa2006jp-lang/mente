import {symptoms,recallRepair,storeRepair,proposeRepair,describeRepair,setJointField} from './organic-joint-fit.js';
import {recallTrial,rememberTrial,trialPanel} from './organic-ball-trial.js';
import {block,button,expander,group,note,safe,select,textField,toggle,xy} from './organic-fields.js';
import {axisOf,ballSizes,directionLabels,dimensions,jointName,jointSeed,midSurface,mirroredJoint} from './organic-articulation-plan.js';
import {dollGuides} from './organic-doll.js';
import {packControls} from './organic-arrange-ui.js';

const kinds=Object.entries(ballSizes).map(([k,[label]])=>[k,label]);
const fmt=n=>Number(n.toFixed(3));
const num=(n,label,v)=>textField(n,label,fmt(v));
function selected(s,t){
 const rows=s.articulations||[];
 t.ballIndex=Math.min(Math.max(0,t.ballIndex||0),Math.max(0,rows.length-1));
 return rows[t.ballIndex];
}
function manualSettings(t,j,q){
 const label=jointName(j),profile={material:t.trialMaterial||'PETG',nozzle:t.sliceNozzle||.6};
 const previous=recallRepair(j,label,profile),kind=t.repairIssue||'loose';
 let text='',proposal;
 try{proposal=proposeRepair(j,kind);text=describeRepair(j,proposal);}
 catch(e){text=e.message;}
 return expander(t,'individualFit','受けの深さ・根元・印刷後の補正',
  group(num('ballMouth','受け口径 (mm)',q.mouth)+num('ballDepth','受けの深さ (mm)',q.depth))+
  group(num('ballStem','根元径 (mm)',q.stem)+button('ballNominal','深さと根元を標準に'))+
  note('深さは入口から球受けの底まで。根元径は球を支える軸の直径です。')+
  select('ballIssue','印刷した結果',kind,Object.entries(symptoms))+
  note(safe(text))+(proposal?group(button('ballRepair','提案を反映')):'')+
  note('A1 mini ・ '+safe(profile.material)+' ・ '+safe(profile.nozzle)+' mm。「この関節だけ試し刷り」で材料とノズル径を選べます。合う寸法を確認したらこの端末に記憶します。')+
  (previous?note('前回の寸法　'+safe(describeRepair(j,previous))):'')+
  group(button('ballRemember','この寸法を記憶')+(previous?button('ballRecall','前回の寸法を使う'):'')));
}
function options(s,t){
 const rows=s.articulations||[],j=selected(s,t);
 if(!j)return '';
 let q,remark='';
 try{q=dimensions(j);}
 catch(e){remark=note(safe(e.message));}
 const idx=axisOf(j.axis),a=(idx+1)%3,b=(idx+2)%3;
 const compare=group(button('ballTight','きつく −0.05')+button('ballReset','標準のきつさ')+button('ballLoose','緩く ＋0.05'));
 const front=select('ballIndex','調整する関節',t.ballIndex,rows.map((row,i)=>[i,(i+1)+'　'+jointName(row)]));
 const spec=ballSizes[j.kind];
 const span=j.span||[0,0];
 return block('球と受けを調整',front+
  group(select('ballChange','部位',j.kind,kinds)+select('ballAxis','球受けを作る方向',j.axis,directionLabels))+
  group(num('ballDia','球径 (mm)',j.diameter??spec[1])+num('ballWall','受けの肉厚 (mm)',j.wall??spec[5]))+
  compare+remark+(q?note('受け口 Ø'+fmt(q.mouth)+'　内径 Ø'+fmt(q.seat)+'　根元 Ø'+fmt(q.stem)+' mm'):'')+
  note('きつさは受け側で調整します。まず1か所で試し刷りしてください。')+
  (q?manualSettings(t,j,q):'')+
  '<details class="og-ball-limits" '+(t.ballDetails?'open':'')+'><summary>中心・切り出す範囲・曲げる方向</summary>'+
  xy('ballPos',j.center)+
  (q?num('ballReach','球の中心から軸の根元まで (mm)',q.base)+note('曲げると外側が当たる場合は、この距離を長くします。'):'')+
  group(num('ballSpan0','XYZ'[a]+'方向の幅',span[0])+num('ballSpan1','XYZ'[b]+'方向の幅',span[1]))+
  note('単位はmmです。幅0はその方向の全体を切ります。片脚だけを切るときは、脚を含む幅に絞ります。')+
  toggle('ballSlot','曲げる側に大きい切り欠き',!!(q?.window??j.window))+
  (q?.window?select('ballFace','切り欠きの向き',q.facing,directionLabels.filter(([key])=>axisOf(key)!==idx)):'')+
  toggle('ballSlits','受けに4本のスリット',!!(q?.slits??j.slits))+
  num('ballAdjust','受け口の直径調整 (mm)',j.adjust??0)+'</details>'+
  (q?trialPanel(t,j):'')+
  group(button('ballRepick','中心を選び直す',t.brush==='jointPick'&&t.ballMove)+button('ballMirror','反対側にも追加')+button('ballDrop','外す')));
}
export function figurePanel(s,t){
 if(s.joint)return block('角ピンが付いています',note('可動関節を使うには、「分割配置」でB4角ピンを外してください。')+button('ballPins','分割配置へ'));
 const rows=s.articulations||[];
 const guides=dollGuides(s);
 return block('動かせる関節 ・ '+rows.length+' / 16',
  (guides.length?
   '<details class="og-joint-list" '+(!rows.length||t.showGuide?'open':'')+'><summary>人形の関節を選ぶ</summary><div>'+
    kinds.map(([k,label])=>toggle('ballGroup-'+k,label,t.ballGroups.includes(k))).join('')+'</div>'+
    button('ballAuto',rows.length?'選んだ部位で配置し直す':'選んだ関節を配置')+
    (rows.length?note('位置を人形の基準に戻します。微調整した同じ部位のきつさは残します。'):'')+'</details>':
    note('手早く試すには「基本」で「関節人形」を選びます。今の立体にも、下から関節を追加できます。'))+
  group(select('ballKind','追加する部位',t.ballKind,kinds)+button('ballPick','表面をクリック',t.brush==='jointPick'&&!t.ballMove))+
  (t.ballKind==='neck'?button('ballNeck','首の位置を自動で設定'):'')+
  note('オレンジが球、青緑が受けです。中心はクリックした場所の厚みの中央に置きます。'))+
  options(s,t)+
  (rows.length?group(button('trialPlate','関節をまとめて試し刷り'))+packControls(s)+group(button('ballClear','可動関節をすべて外す')):'');
}
export function figureTools(t,ui){
 function change(fn){
  t.ballDetails=!!ui.el('.og-ball-limits')?.open;
  return ui.change(s=>{fn(s,selected(s,t));});
 }
 function add(j,replace=false){
  change((s,old)=>{
   const rows=s.articulations??=[];
   if(replace&&old){old.center=j.center;return;}
   if(rows.length>=16)throw Error('関節は16か所までです。');
   t.ballIndex=rows.length;rows.push(j);
  });
 }
 function pick(hit){
  if(t.brush!=='jointPick')return false;
  try{
   const m=ui.mesh(),p=midSurface(m,hit),j=jointSeed(ui.shape(),m,t.ballKind,p);
   ui.stop();add(j,t.ballMove);t.ballMove=false;
  }catch(e){ui.note(e.message,true);}
  return true;
 }
 function action(k){
  const spec=ui.shape(),j=selected(spec,t);
  if(k==='trialPlate'){
   ui.openSheet(spec.articulations.map(j=>({spec:j,label:jointName(j)})),{material:t.trialMaterial,nozzle:t.sliceNozzle});
   return true;
  }
  if(k==='trialSave'){ui.prove('trial');return true;}
  if(k==='trialUse'||k==='trialRecall'){
   const batch=recallTrial(j,t);
   const value=k==='trialRecall'?batch.best:batch.values[Number(ui.el('[data-opt=trialIndex]').value)];
   if(!Number.isFinite(value))throw Error('試験片の番号を選び直してください。');
   if(change((s,a)=>{a.adjust=value;dimensions(a);})){
    t.trialIndex=null;
    const ok=k==='trialRecall'||rememberTrial(j,t,{best:value,list:batch.values});
    ui.repaint();ui.note(ok?'選んだ関節の受け口だけ調整しました。':'調整しましたが、この端末に記録できませんでした。',!ok);
   }
   return true;
  }
  if(!k.startsWith('ball'))return false;
  if(['ballRepair','ballNominal','ballRemember','ballRecall'].includes(k)){
   const profile={material:t.trialMaterial||'PETG',nozzle:t.sliceNozzle||.6},part=jointName(j);
   if(k==='ballRemember'){
    const ok=storeRepair(j,part,profile);
    ui.repaint();ui.note(ok?'関節の寸法をこの端末に記憶しました。':'記録できませんでした。',!ok);
   }else change((s,a)=>{
    if(k==='ballNominal'){delete a.stem;delete a.depth;}
    else{
     const next=k==='ballRepair'?proposeRepair(a,t.repairIssue||'loose'):recallRepair(a,part,profile);
     if(!next)throw Error('この関節の記録がありません。');
     Object.assign(a,next);
    }
    dimensions(a);
   });
   return true;
  }
  if(k==='ballPins')ui.page('assembly');
  else if(k==='ballPick'||k==='ballRepick'){
   ui.unprove();t.ballMove=k==='ballRepick';ui.start('jointPick');
  }else if(k==='ballNeck')add(jointSeed(spec,ui.mesh(),'neck'));
  else if(k==='ballAuto'){
   const targets=dollGuides(spec).filter(row=>t.ballGroups.includes(row.kind));
   if(!targets.length)throw Error('関節を1つ以上選んでください。');
   change(s=>{
    for(const row of targets){
     const prev=s.articulations?.find(q=>jointName(q)===jointName(row));
     if(prev)for(const key of ['adjust','diameter','depth','stem','wall','window','slits','facing','reach'])if(prev[key]!=null)row[key]=prev[key];
    }
    s.articulations=targets;t.ballIndex=0;t.showGuide=false;if(s.printPack)delete s.printPack.orientations;
   });
  }else if(k==='ballMirror')add(mirroredJoint(spec,j));
  else if(k==='ballDrop'||k==='ballClear')change(s=>{
   if(k==='ballDrop')s.articulations.splice(t.ballIndex,1);
   if(!s.articulations.length||k==='ballClear')delete s.articulations;
   if(s.printPack)delete s.printPack.orientations;
  });
  else if(['ballTight','ballReset','ballLoose'].includes(k)){
   change((s,a)=>{a.adjust=k==='ballReset'?0:fmt((a.adjust||0)+(k==='ballTight'?-.05:.05));dimensions(a);});
  }else return false;
  return true;
 }
 function option(k,v){
  if(k==='ballIssue'){t.repairIssue=v;ui.repaint();return true;}
  if(k==='trialIndex'){t.trialIndex=+v;return true;}
  if(k==='trialMaterial'||k==='trialNozzle'){
   if(k==='trialMaterial')t.trialMaterial=v;else t.sliceNozzle=+v;
   t.trialIndex=null;ui.repaint();return true;
  }
  if(!k.startsWith('ball'))return false;
  if(k==='ballKind'||k==='ballIndex'){t.trialIndex=null;t[k]=k==='ballIndex'?+v:v;ui.repaint();}
  else if(k.startsWith('ballGroup-')){
   const kind=k.slice(10);t.ballGroups=t.ballGroups.filter(a=>a!==kind);
   if(v)t.ballGroups.push(kind);t.showGuide=true;
  }else if(!/^ball(Dia|Mouth|Depth|Stem|Reach|Wall|Pos[012]|Span[01]|Adjust)$/.test(k))change((s,j)=>{
   if(k==='ballAxis'){j.axis=v;delete j.facing;delete j.span;}
   if(k==='ballChange'){j.kind=v;for(const key of ['window','slits','facing','diameter','depth','stem','wall','adjust','reach'])delete j[key];}
   if(k==='ballSlot')j.window=v;
   if(k==='ballSlits')j.slits=v;
   if(k==='ballFace')j.facing=v;
  });
  return true;
 }
 function finish(k,v){
  if(!/^ball(Dia|Mouth|Depth|Stem|Reach|Wall|Pos[012]|Span[01]|Adjust)$/.test(k))return false;
  change((s,j)=>{
   if(!v.trim()||!Number.isFinite(+v))throw Error('関節の数値を入力してください。');
   if(k.startsWith('ballPos'))j.center[+k.at(-1)]=+v;
   if(k.startsWith('ballSpan'))(j.span??=[0,0])[+k.at(-1)]=+v;
   if(k==='ballDia'){j.diameter=+v;delete j.reach;}
   if(['ballMouth','ballDepth','ballStem'].includes(k))Object.assign(j,setJointField(j,k.slice(4).toLowerCase(),+v));
   if(k==='ballReach')j.reach=+v;
   if(k==='ballWall')j.wall=+v;
   if(k==='ballAdjust')j.adjust=+v;
   dimensions(j);
  });return true;
 }
 function show(){
  const s=ui.shape(),j=selected(s,t),rows=s.articulations;
  if(!j)return;
  ui.view.indicate(rows.map(row=>row.center));
  let q;try{q=dimensions(j);}catch{return;}
  const {center,idx,a,b,sign,outer,base,seat}=q;
  const pt=(x,y,z)=>center.map((v,i)=>v+(i===idx?z*sign:i===a?x:y));
  function ring(r,z,mode=0){
   const path=Array.from({length:37},(_,i)=>{
    const x=r*Math.cos(i*Math.PI/18),y=r*Math.sin(i*Math.PI/18);
    return mode===1?pt(x,0,y):mode===2?pt(0,x,y):pt(x,y,z);
   });
   ui.view.boundary(path,mode?0xeb7120:0x128386);
  }
  ring(q.diameter/2,0,1);ring(q.diameter/2,0,2);
  ring(outer,-q.edge);ring(outer,seat/2);
  for(const x of [-outer,outer])ui.view.boundary([pt(x,0,-q.edge),pt(x,0,seat/2)],0x128386);
  ui.view.boundary([pt(0,0,-base),pt(0,0,0)],0xeb7120);
 }
 return {option,action,pick,finish,show};
}
