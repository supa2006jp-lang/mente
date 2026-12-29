import {button,el,input,field,row,stack,note} from './design-controls.js';
import {measure,numbers} from './workshop-ui.js';
import {proposeConstraints,applyProposals} from './auto-constraints.js';
import {bookIcon,openManual} from './manual-launcher.js';

function draw(canvas,old,state,selected,focus){
 const ids=new Set(selected.flatMap(p=>[p.first.featureId,p.second?.featureId]));
 const origin=old.shapes.find(s=>s.id===focus)?.points[0]||old.shapes[0]?.points[0];
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 ctx.clearRect(0,0,w,h);
 if(!origin)return;
 const uv=p=>[p.dot(origin.basis.u),p.dot(origin.basis.v)];
 const set=s=>s.shapes.filter(f=>Math.abs(f.points[0].basis.n.dot(origin.basis.n))>.99999&&Math.abs(f.points[0].p.clone().sub(origin.p).dot(origin.basis.n))<1e-6);
 const shapes=[set(old),set(state)];
 const bounds=[Infinity,Infinity,-Infinity,-Infinity];
 for(const f of shapes.flat())for(const q of f.points){
  const [x,y]=uv(q.p),r=f.radius||0;
  bounds[0]=Math.min(bounds[0],x-r);bounds[1]=Math.min(bounds[1],y-r);
  bounds[2]=Math.max(bounds[2],x+r);bounds[3]=Math.max(bounds[3],y+r);
 }
 const [x,y,X,Y]=bounds,scale=Math.min((w-68)/Math.max(.1,X-x),(h-68)/Math.max(.1,Y-y));
 const project=q=>{const [u,v]=uv(q.p);return [w/2+(u-(x+X)/2)*scale,h/2-(v-(y+Y)/2)*scale];};
 for(const [i,items] of shapes.entries())for(const f of items){
  ctx.strokeStyle=i?(ids.has(f.id)?'#007c87':'#8a9aaa'):'#e28a2e';ctx.lineWidth=i?4:9;
  ctx.setLineDash(i?[]:[12,8]);ctx.beginPath();
  for(const [a,b] of f.edges){ctx.moveTo(...project(f.points[a]));ctx.lineTo(...project(f.points[b]));}
  if(f.radius)ctx.arc(...project(f.points[0]),f.radius*scale,0,2*Math.PI);
  ctx.stroke();
  if(i&&ids.has(f.id))for(const q of f.points){ctx.beginPath();ctx.fillStyle='#006e7b';ctx.arc(...project(q),5,0,2*Math.PI);ctx.fill();}
 }
}

export function showSuggestions({original,selection,current,apply,cancel}){
 const dialog=el('dialog');dialog.id='sketch-suggestions';
 dialog.setAttribute('aria-label','自動拘束の提案');
 const style=el('style',`
 #sketch-suggestions{color-scheme:light;width:min(860px,94vw);max-height:92dvh;overflow:auto;margin:auto;background:#f7fbfe;color:#16364e;border:1px solid #a1bdcc;border-radius:16px;padding:17px;box-sizing:border-box}
 #sketch-suggestions::backdrop{background:#0b213757}
 #sketch-suggestions button{padding:7px 10px;color:#174462;background:white;border:1px solid #91b1c4;border-radius:7px;height:auto}
 #sketch-suggestions button.primary{color:white;background:#00788b}
 #sketch-suggestions button:disabled{opacity:.48}
 #sketch-suggestions .dd-row{display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin:7px 0}
 #sketch-suggestions :is(input,select){height:auto;color:#173249;background:white;display:inline-block;padding:5px;margin:0 5px;border:1px solid #86a6ba;max-width:95px}
 #sketch-suggestions input[type=checkbox]{width:16px;accent-color:#007587}
 #sketch-suggestions .suggest-grid{display:grid;grid-template-columns:1fr 1fr;gap:15px}
 #sketch-suggestions label,#sketch-suggestions label strong{color:#183d54}
 #sketch-suggestions label{display:flex;align-items:center;gap:6px;cursor:pointer}
 #sketch-suggestions .suggest-list{max-height:37dvh;overflow:auto;background:white;border:1px solid #cfdee6;border-radius:9px}
 #sketch-suggestions .suggest-list label{padding:9px;border-bottom:1px solid #d9e8ed;font-size:13px}
 #sketch-suggestions .suggest-list label:has(:checked){background:#e4f6f7}
 #sketch-suggestions .suggest-list small{display:block;color:#45647a;overflow-wrap:anywhere}
 #sketch-suggestions canvas{width:100%;height:auto;background:white;border:1px solid #d4e1ec;border-radius:8px}
 #sketch-suggestions h3{margin:0 auto 0 0}
 #sketch-suggestions [role=status]{line-height:1.6;font-size:13px;margin:8px 0}
 @media(max-width:650px){#sketch-suggestions .suggest-grid{grid-template-columns:1fr}#sketch-suggestions canvas{max-height:23dvh;object-fit:contain}}
 `);
 const angle=measure('角度のずれ °',1,0,10),gap=measure('距離のずれ mm',.15,0,5);
 const only=input('checkbox','',{checked:selection.size>0}),list=stack(),canvas=el('canvas');
 only.disabled=!selection.size;canvas.width=770;canvas.height=440;canvas.setAttribute('aria-label','拘束前後のスケッチ');
 const summary=el('div'),stage=stack(canvas,el('small','橙の破線が現在、青緑が変更後です。候補を押すとその平面を表示します。'),summary);
 list.className='suggest-list';const grid=el('div',null,'suggest-grid');grid.append(list,stage);
 const status=el('div');status.setAttribute('role','status');
 let plan,boxes=[],out,dead=false,busy=false,focus;
 function refresh(){
  const selected=boxes.filter(x=>x.cb.checked).map(x=>x.record);
  out=applyProposals(original,selected);
  summary.textContent='動きの自由度 '+plan.initial.dof+' → '+out.preview.dof+'　適用 '+out.accepted.length+' 件';
  status.textContent=(plan.omitted?'候補の一部を表示中です。図形を選択して絞り込めます。 ':'')+
   (out.skipped.length?out.skipped.length+' 件を除外　'+out.skipped[0].reason:boxes.length?'動かしたくない関係は外してください。':'許容範囲で新たに提案できる拘束はありません。');
  for(const b of boxes)b.msg.textContent=out.skipped.find(x=>x.item===b.record)?.reason||'';
  draw(canvas,plan.initial,out.preview,out.accepted,focus||selected[0]?.first.featureId);
  accept.disabled=!out.accepted.length;
 }
 function scan(){
  try{
   plan=proposeConstraints(original,{angle:numbers([angle])[0],distance:numbers([gap])[0],focus:only.checked?[...selection.keys()]:[]});
   focus=null;list.replaceChildren();
   boxes=plan.list.map(record=>{
    const cb=input('checkbox','',{checked:record.error<1e-6}),msg=el('small');
    const item=el('label');item.append(cb,stack(el('strong',record.label+'　差 '+Number(record.error.toFixed(4))+record.unit),el('small',record.prefix),msg));
    cb.setAttribute('aria-label',record.label+' '+record.prefix);cb.onchange=()=>{focus=record.first.featureId;refresh();};
    list.append(item);return {record,cb,msg};
   });
   refresh();
  }catch(e){out=null;list.replaceChildren();status.textContent=e.message;accept.disabled=true;}
 }
 function toggle(on){for(const b of boxes)b.cb.checked=on;refresh();}
 const help=button('',()=>openManual('smartConstraint',help));help.title='自動拘束の使い方';help.innerHTML=bookIcon;
 const close=()=>{dead=true;if(busy)cancel();dialog.close();dialog.remove();};
 const accept=button('選んだ拘束を反映',async()=>{
  if(busy||!out?.accepted.length)return;
  if(!current()){status.textContent='スケッチが変わりました。開き直してください。';return;}
  busy=true;grid.inert=true;config.inert=true;accept.disabled=true;status.textContent='後続の工程を更新中…';
  try{await apply(out.next,()=>!dead&&current());busy=false;close();}
  catch(e){status.textContent=e.message;accept.disabled=false;busy=false;grid.inert=false;config.inert=false;}
 },'primary');
 const config=stack(row(field('角度差 °',angle),field('距離差 mm',gap),field('選択した図形に限定',only)),
 row(button('すべて選択',()=>toggle(true)),button('すべて外す',()=>toggle(false)),el('small','最初はずれのない候補を選びます。')));
 angle.oninput=gap.oninput=only.onchange=scan;
 dialog.append(style,row(el('h3','自動拘束の提案'),help),config,grid,status,row(accept,button('キャンセル',close)));
 dialog.oncancel=e=>{e.preventDefault();close();};dialog.onkeydown=e=>e.stopPropagation();
 document.body.append(dialog);dialog.showModal();scan();
}
