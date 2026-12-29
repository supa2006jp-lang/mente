import {button,row,card,stack,field,el,heading,note,select,table} from './design-controls.js';
import {trialSession,legend} from './trial-session.js';
import {orbitStage} from './trial-view.js';
import {partBounds,rounded} from './trial-core.js';
import {readings,measure,vector,rod,marker,details,numbers} from './workshop-ui.js';
import {pickParts} from './trial-poses.js';
import {balanceReport} from './balance.js';

function drawBalance(r,parts,weightPoint,dim){
 const scale=Math.max(dim/160,.02),layers=parts.map(p=>({...p,opacity:.27,tint:0x5a8297,outline:true}));
 const {center,projection,polygon,outward}=r;
 const red=0xe15f21,green=r.stable?0x00866c:0xcb3d29;
 if(polygon.length>=3)layers.push({id:'base',vertices:polygon.flat(),triangles:polygon.slice(2).flatMap((_,i)=>[0,i+1,i+2]),
  tint:green,opacity:.51,pickable:false});
 for(let i=0;i<polygon.length;i++)layers.push(rod(polygon[i],polygon[(i+1)%polygon.length],scale*.33,'edge'+i,green));
 layers.push(marker(center,scale*2.4,'center',red),marker(projection,scale*1.6,'floor',0x234e89),rod(projection,center,scale*.35,'vertical',red));
 if(weightPoint)layers.push(marker(weightPoint,scale*2,'load',0x7540bc));
 if(outward){
  const end=projection.map((x,i)=>x+outward[i]*(Math.max(0,r.margin)+scale*10));
  layers.push(rod(projection,end,scale*.6,'direction',red),marker(end,scale,'end',red));
 }
 return layers;
}
export async function render(scope){
 const {api,view,status}=scope,session=trialSession(scope);
 view.append(heading('重心・転倒チェック','一緒に動く部品を選びます。オレンジの点が重心で、床のオレンジの線は倒れやすい方向です。'));
 session.explain();
 const parts=await session.load({mass:true});session.check();
 const ids=new Set(parts.map(p=>p.id)),weights=new Map();
 const axis=select(['+Z','-Z','+Y','-Y','+X','-X'].map(a=>[a,a+' が上']));
 const density=measure('共通の密度 g/cm³',1.24,.001,100);
 const load=measure('追加の重さ g',0,0,1e7),position=vector('荷重点 mm',[0,0,0]),summary=stack(),readout=el('small');
 const stage=orbitStage(scope,{height:262,fitProjection:true,onPick:(_,p)=>{position.write(p);if(!load.valueAsNumber)load.focus();draw();}});
 const selected=pickParts(parts,ids,()=>draw(true));
 const masses=table(['部品','自動 g','指定 g'],parts.map(p=>{
  const c=measure(p.name+' の実測重量 g','',.001,1e7);c.placeholder='自動';
  const num=el('span');
  weights.set(p.id,{c,num});c.onchange=()=>draw();
  return [p.name,num,c];
 }));
 const calculate=button('再計算',()=>draw(true));
 function draw(fit=false){
  try{
   const source=parts.filter(p=>ids.has(p.id)),values=new Map();
   const [d,w]=numbers([density,load]);
   for(const p of parts){
    const {num,c}=weights.get(p.id);
    num.textContent=rounded(p.volume/1000*d,2);
    if(c.value!==''&&ids.has(p.id))values.set(p.id,numbers([c])[0]);
   }
   const at=w?position.read():null;
   const r=balanceReport(source,{weights:values,density:d,up:axis.value,load:w,at});
   const bounds=source.map(partBounds),dim=Math.max(...[0,1,2].map(k=>Math.max(...bounds.map(b=>b.max[k]))-Math.min(...bounds.map(b=>b.min[k]))));
   stage.show(drawBalance(r,source,at,dim),{fit});
   summary.replaceChildren(readings([['合計重量',rounded(r.total,2)+' g'],['重心の高さ',rounded(r.height,2)+' mm'],
    ['支えの縁まで',r.reason?'—':rounded(r.margin,2)+' mm',r.stable?'dd-ok':'dd-alert'],['傾きの目安',r.reason?'—':rounded(r.angle,1)+'°']]),
    note(r.reason||((r.stable?'重心は支持範囲内です。倒れやすい方向　':'重心は支持範囲の外か縁です。方向　')+r.direction),!r.stable));
   readout.textContent='重心 XYZ　'+r.center.map(v=>rounded(v,2)).join('、')+' mm　／　接地　'+r.contacts.map(id=>session.name(id)).join('、');
   status('');
  }catch(e){summary.replaceChildren(note(e.message,true));stage.show([]);readout.textContent='';}
 }
 axis.onchange=()=>draw(true);
 for(const f of [density,load,...position.controls])f.onchange=()=>draw(true);
 view.append(row(field('置く向き',axis),field('追加の重さ g',load),calculate),stage.pane,
  legend([['#e15f21','重心・転倒方向'],['#234e89','重心の真下'],['#00866c','支える範囲（範囲外は赤）'],['#7540bc','追加の重さ']]),summary,readout,
  card(selected.pane,position.pane,el('small','スマホを載せる場合は重さを入れ、スマホの中心位置を入力します。図の表面をクリックして位置を指定できます。')),
  details('部品の重さを調整',field('共通の密度 g/cm³',density),masses,el('small','空欄は各部品の体積から計算します。実測した重さがあれば優先します。')),
  el('small','各部品を均一な密度の剛体として固定し、最下面のメッシュ頂点で支えた静止時の目安です。内部の充填、関節の緩み、滑りや変形は考慮しません。'));
 draw(true);
}
