import {el,field,row,button,card,heading,select,stack,note} from './design-controls.js';
import {measure,numbers,vector,details,marker,readings} from './workshop-ui.js';
import {trialSession} from './trial-session.js';
import {orbitStage} from './trial-view.js';
import {partBounds,rounded} from './trial-core.js';
import {designId} from './design-revisions.js';
import {pickParts} from './trial-poses.js';
import {applyProduction} from './production-apply.js';
export async function render(scope){
 const {api,view,run,status}=scope,s=trialSession(scope);
 view.append(heading('配線・チューブの取り回し','始点と終点を指定し、選んだ部品を避けて通る経路を立体にします。'));
 if(api.meshes().size>=2)view.append(row(button('作成済みの配線を挟み込み検査',()=>scope.open('workshop',{tool:'pinch'}))));
 s.explain();
 const parts=api.meshes().size?await s.load():[];s.check();
 const boxes=parts.map(partBounds),avoid=new Set(parts.map(p=>p.id)),picker=pickParts(parts,avoid,reset);
 const lo=[0,1,2].map(k=>parts.length?Math.min(...boxes.map(b=>b.min[k])):-10);
 const hi=[0,1,2].map(k=>parts.length?Math.max(...boxes.map(b=>b.max[k])):10);
 const center=lo.map((v,k)=>(v+hi[k])/2);
 const start=vector('始点 mm',[lo[0]-15,center[1],center[2]]),end=vector('終点 mm',[hi[0]+15,center[1],center[2]]);
 const kind=select([['wire','配線（中実）'],['tube','チューブ（中空）']]);
 const outer=measure('外径 mm',4,.1,500),thick=measure('チューブ肉厚 mm',.8,.01,250);
 const radius=measure('最小曲げ半径 mm',8,.1,1000),gap=measure('部品からのすき間 mm',1,0,500);
 const pick=select([['a','始点'],['b','終点']]),results=stack();
 const stage=orbitStage(scope,{height:270,fitProjection:true,onPick:(id,p,normal)=>{
  const c=pick.value==='a'?start:end,k=normal.map(Math.abs).indexOf(Math.max(...normal.map(Math.abs)));
  const bounds=boxes.find(b=>b.id===id);
  if(!bounds)return;
  p[k]=(normal[k]<0?bounds.min:bounds.max)[k]+Math.sign(normal[k])*(+outer.value/2+ +gap.value+ +radius.value+.1);
  c.write(p);pick.value=pick.value==='a'?'b':'a';reset();
  status('選んだ面の外側に中心点を置きました。XYZで調整できます。');
 }});
 let version=0;
 function show(extra=[]){
  const objects=parts.map(p=>({...p,tint:avoid.has(p.id)?0x829bac:0xaaaeb8,opacity:avoid.has(p.id)?.55:.15,outline:true}));
  stage.show([...objects,...extra,marker(start.read(),Math.max(1,+outer.value*.55),'start',0x1a9291),marker(end.read(),Math.max(1,+outer.value*.55),'end',0xdf6946)]);
 }
 function reset(){
  version++;results.replaceChildren();status('');thick.disabled=kind.value!=='tube';
  try{show();}catch(e){status(e.message);}
 }
 const make=button('経路を計算',()=>run(make,async()=>{
  const stamp=++version;
  const [diameter,rad,clearance]=numbers([outer,radius,gap]);
  const wall=kind.value==='tube'?numbers([thick])[0]:0;
  const operation={type:'cablePath',id:designId(),avoid:[...avoid],start:start.read(),end:end.read(),radius:rad,diameter,wall,clearance};
  results.replaceChildren();status('経路を確認しています…');
  const data=await s.calculate(operation);if(stamp!==version)return;
  const {length,bends}=data.analysis.cable;
  const apply=button('比較して立体を追加',()=>run(apply,()=>applyProduction(scope,s,wall?'チューブ':'配線',operation,()=>stamp===version,{operation,data})),'primary');
  show(data.outputs.map(p=>({...p,tint:0x007478,outline:true,pickable:false})));
  results.append(readings([['中心線の長さ',rounded(length)+' mm'],['曲げ',bends+' か所'],['内径',rounded(wall?diameter-2*wall:0)+' mm']]),apply);
  status('経路ができました。選択を外した部品との重なりも確認してください。');
 }),'primary');
 for(const c of [outer,radius,gap,thick,kind,...start.controls,...end.controls])c.onchange=reset;
 view.append(row(field('種類',kind),field('外径 mm',outer),field('チューブ肉厚 mm',thick)),
  row(field('最小曲げ半径 mm',radius),field('部品からのすき間 mm',gap)),stage.pane,
  card(row(field('面をクリックして配置',pick),button('始点と終点を交換',()=>{try{const p=start.read();start.write(end.read());end.write(p);reset();}catch(e){status(e.message);}})),
   start.pane,end.pane,details('避ける部品を変更',picker.pane),make,results),
  note('中心線の曲げ半径を指定します。各部品の外形を直方体で囲み、外径とすき間を加えて避けます。穴の内側を通る経路や最短経路は保証しません。'));
 reset();
}
