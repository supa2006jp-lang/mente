import {motionTools} from './organic-joint-motion.js';
import {figurePanel,figureTools} from './organic-figure-ui.js';
import {ballSizes} from './organic-articulation-plan.js';
import {arrangePanel,arrangeTools} from './organic-arrange-ui.js';
import {sectionViewer,sectionPanel} from './organic-section-ui.js';

export const printTabs={slices:sectionPanel,assembly:arrangePanel,figure:figurePanel};
export function printDefaults(t){
 const sliceNozzle=[.2,.4,.6,.8].includes(t.checkNozzle)?t.checkNozzle:.4;
 const slicePitch=Number.isFinite(t.checkLayer)&&t.checkLayer>=.04&&t.checkLayer<=1?t.checkLayer:.2;
 Object.assign(t,{trialMaterial:'PETG',trialIndex:null,slicePitch,sliceNozzle,slicePlate:0,pinAxis:'auto',pinWall:1.2,ballKind:'neck',ballIndex:0,ballGroups:Object.keys(ballSizes),showGuide:false,bendOpen:false,bendName:'',ballDetails:false,ballMove:false});
}
export function fabrication(t,ui){
 const slices=sectionViewer(t,ui),pack=arrangeTools(t,ui),motion=motionTools(t,ui);
 let proof=null,proofKey='',placed=false;
 const figure=figureTools(t,{...ui,unprove:reset});
 function restore(){
  motion.hide();
  if(placed&&ui.mesh())ui.view.show([ui.mesh()],true);
  placed=false;
 }
 function reset(){
  restore();motion.reset();slices.reset();pack.reset();proof=null;proofKey='';t.slicePlate=0;
 }
 // A saved viewing angle changes no solid. Reuse the proved geometry.
 const key=spec=>JSON.stringify({...spec,bendViews:undefined,jointPoses:undefined,partWeights:undefined});
 function prior(spec){return proof&&proofKey===key(spec)?proof:null;}
 function receive(spec,data,task,stored=false){
  // A previously saved proof may be inspected, never substituted for a
  // fresh kernel result on commit.
  reset();proof=data;proofKey=stored?'':key(spec);
  ui.repaint();ui.note(stored?'保存済みの部品で動きを確認できます。':'加工後の形を表示しました。モデルにはまだ反映していません。');
  if(task==='proofScan')slices.scan();
 }
 function before(){
  if(t.panel!=='slices')slices.hide();
  if(!proof||!['assembly','figure'].includes(t.panel)){restore();return false;}
  pack.show(proof);
  if(!placed)ui.view.show(proof.outputs,true);
  motion.show(proof,!placed);placed=true;
  return true;
 }
 function review(){
  if(t.panel==='slices')slices.show(proof);
  if(t.panel==='figure')figure.show();
  if(t.panel==='assembly'||t.panel==='figure')pack.show(proof);
 }
 function action(k){
  if(k==='proofBack'){reset();ui.repaint();return true;}
  if(k==='proofScan'||k==='proofShape'){
   if(!ui.state().ready)throw Error('立体のプレビューが更新されてから確認してください。');
   ui.prove(k);return true;
  }
  return motion.action(k)||figure.action(k)||pack.action(k)||slices.action(k);
 }
 function option(k,v){return motion.option(k,v)||figure.option(k,v)||pack.option(k,v)||slices.option(k,v);}
 return {action,option,pick:figure.pick,finish:figure.finish,reset,receive,prior,before,review};
}
