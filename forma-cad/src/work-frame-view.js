import * as T from 'three';
import {el,button,card,field,row,heading,note,select,input} from './design-controls.js';
import {orbitStage} from './trial-view.js';
import {legend} from './trial-session.js';
import {datumEdges,nearestDatum,workDatum} from './work-datum.js';
import {planarFace} from './frames.js';
import {marker,rod} from './workshop-ui.js';

const xyz=p=>p.map(n=>Number(n.toFixed(3))).join(' , ');
export function render(scope){
 const {api,view,status,run,close}=scope,before=api.features();
 view.append(heading('作業原点','① 作図したい面を、原点にする頂点の近くでクリックします。② 同じ面の辺をクリックして X の向きを決めます。'));
 const items=api.meshParts().filter(p=>api.meshes().get(p.id)?.visible).map(p=>({...p,tint:0x89a5b3,outline:true}));
 if(!items.length){view.append(note('表示中のソリッドが必要です。',true));return;}
 const origin=select([]),axis=select([]),flipX=input('checkbox',''),flipZ=input('checkbox','');
 const instruction=el('strong'),info=el('small'),planeName=input('text','作業原点 '+(before.filter(f=>f.workOrigin).length+1),{maxLength:54});
 let face,edges,id,datum;
 const stage=orbitStage(scope,{height:318,onPick:pick,label:'作業平面の頂点と辺を指定'});
 const use=button('この原点でスケッチ',()=>confirm(true),'primary');
 const save=button('平面だけ保存',()=>confirm(false));
 const editor=card(row(field('原点の頂点',origin),field('X 軸に沿う辺',axis)),
  row(field('X を反転',flipX),field('面の裏側から作図',flipZ)),info,
  field('平面名',planeName),row(use,save));
 const correct=button('頂点を選び直す',()=>{reset();stage.show(items,{fit:false});});
 function reset(){
  face=edges=datum=id=null;editor.hidden=correct.hidden=true;
  flipX.checked=flipZ.checked=false;instruction.textContent='① 平面の角を選択';status('');
 }
 function pick(part,p,normal,tri){
  try{
   if(api.features()!==before)throw Error('設計が変わりました。作業原点を開き直してください。');
   if(!edges){
    const candidate=planarFace(api.meshes().get(part).geometry,tri);
    edges=datumEdges(candidate);id=part;face=candidate;
    origin.replaceChildren();axis.replaceChildren(new Option('辺を選んでください',''));
    edges.forEach((e,i)=>{
     origin.add(new Option((i+1)+'　'+xyz(e.start.toArray()),String(i)));
     axis.add(new Option('辺 '+(i+1)+'　'+Number(e.distance().toFixed(3))+' mm',String(i)));
    });
    origin.value=String(nearestDatum(edges,p,true));
    editor.hidden=correct.hidden=false;
   }else{
    if(part!==id||Math.abs(new T.Vector3(...p).dot(new T.Vector3(...face.frame.n))-face.offset)>.005)throw Error('最初に選んだ面の内側から、辺の近くをクリックしてください。');
    axis.value=String(nearestDatum(edges,p));
   }
   show();
  }catch(e){status(e.message);}
 }
 function show(){
  const a=edges[Number(origin.value)].start,edge=axis.value===''?null:edges[Number(axis.value)],scale=Math.max(.1,Math.sqrt(face.area)*.26),r=scale/43;
  const parts=items.map(p=>({...p,opacity:p.id===id?.77:.22,pickable:p.id===id}));
  parts.push(marker(a.toArray(),r*3,'origin',0xf8b216,{flatColor:true}));
  datum=null;
  if(edge){
   datum=workDatum(face,a,edge,flipX.checked,flipZ.checked);
   parts.push(rod(edge.start.toArray(),edge.end.toArray(),r*1.55,'edge',0xf4ab12,{flatColor:true}));
   for(const [key,tint] of [['u',0xd7333c],['v',0x189461],['n',0x2167d2]]){
    const dir=new T.Vector3(...datum.frame[key]),end=a.clone().addScaledVector(dir,scale);
    parts.push(rod(a.toArray(),end.toArray(),r,key,tint,{flatColor:true}),marker(end.toArray(),r*2,key+'-tip',tint,{flatColor:true}));
   }
  }
  info.textContent='原点　'+xyz(a.toArray())+' mm'+(datum?'　X 方向　'+xyz(datum.frame.u):'');
  instruction.textContent=edge?'③ 向きを確認':'② X 軸にしたい辺を選択';
  save.disabled=use.disabled=!datum;status('');
  stage.show(parts,{fit:false});
 }
 for(const control of [flipX,flipZ,origin,axis])control.onchange=show;
 function confirm(draw){
  run(null,()=>{
   if(!datum)return;
   api.addWorkFrame({...datum,name:planeName.value.trim()||'作業原点'},draw,before);
   close();
  });
 }
 view.append(stage.pane,legend([['#db9013','原点・選択辺'],['#d7333c','X'],['#189461','Y'],['#2167d2','Z']]),
  row(instruction,correct),editor,
  note('グリッドと作図中の座標をこの頂点から測ります。部品は動きません。履歴の平面を選ぶと再利用できます。曲面では分割された面の角が候補になります。'));
 reset();stage.show(items);
}
