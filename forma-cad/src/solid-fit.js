import {quickEditor,buildQuickChange,threadForStock} from './solid-quick-edit.js';
import {mm} from './hole-layout.js';

export const fitSteps=[.05,.1,.2];
export function fitSize(diameter,internal,loosen,step){
 if(!fitSteps.includes(step)||!Number.isFinite(diameter))throw Error('直径の調整量を選んでください。');
 const delta=(loosen===internal?step:-step);
 const after=Number((diameter+delta).toFixed(8));
 if(after<.1)throw Error('仕上がりの直径が 0.1 mm 以上になるようにしてください。');
 return {after,delta,distance:(loosen?-1:1)*step/2};
}

export function fitTarget(ctx,hole){
 if(ctx.ids.length!==1||ctx.size>1)return;
 const [id]=ctx.ids,s=ctx.kind==='surface'?ctx.surface:null;
 const cylinder=s?.bodyId===id&&s.radius>0&&typeof s.internal==='boolean';
 if(hole&&(hole.target!==id||hole.holeSlot||hole.holePrint||hole.holeMate||hole.holeInsert||threadForStock(ctx.history,hole)))return;
 if(!hole&&!cylinder)return;
 const stock=hole||ctx.history.find(f=>f.id===id&&f.operation==='new'&&f.profile==='circle');
 if(stock&&threadForStock(ctx.history,stock))return;
 if(stock&&(hole||!s.internal&&Math.abs(stock.diameter-s.radius*2)<.002)){
  const editor=quickEditor(ctx,{editId:stock.id});
  if(editor?.initial.diameter>0)return {editor,diameter:stock.diameter,internal:!!hole};
  if(hole||stock.dimensionLinks?.diameter!==undefined)return;
 }
 // Imported and composite solids have no single editable stock diameter.
 if(!hole&&cylinder&&s.point&&ctx.normal&&ctx.history.length<150){
  return {diameter:s.radius*2,internal:s.internal,face:{bodyId:id,point:[...s.point],normal:[...ctx.normal]}};
 }
}

export function fitChange(ctx,target,loosen,step){
 const {editor,face,diameter,internal}=target;
 const {after,delta,distance}=fitSize(diameter,internal,loosen,step);
 const message=(internal?'穴径':'外径')+'を Ø'+mm(diameter)+' → Ø'+mm(after)+' mm に変更しました';
 if(editor){
  const values={...editor.initial,diameter:Number((editor.initial.diameter+delta).toFixed(8))};
  if('size' in values)values.size='';
  return {...buildQuickChange(ctx,editor,values),message};
 }
 const id=crypto.randomUUID(),spec={type:'pull',target:face.bodyId,id,faces:[face],distance};
 const added={kind:'cadop',name:'はめ合い調整　Ø'+mm(after)+' mm',id,spec};
 return {features:[...ctx.history,added],before:ctx.history,start:ctx.history.length,targets:[face.bodyId],message};
}

export function fitTool(ctx,target){
 return {title:'はめ合い調整',mount({root,make,button,change}){
  let loosen=true,step=.1;
  const {internal,diameter}=target;
  const direction=make('div',null,'solid-toggle-row'),amount=make('div',null,'solid-toggle-row');
  const label=make('strong',null,'solid-readout');
  const options=[];
  for(const [key,text] of [[true,'少し緩く'],[false,'少しきつく']]){
   const b=button(text,key?'loose':'tight',()=>{loosen=key;change();});
   options.push([b,()=>loosen===key]);direction.append(b);
  }
  for(const value of fitSteps){
   const b=button(value+' mm','step-'+value,()=>{step=value;change();});
   options.push([b,()=>step===value]);amount.append(b);
  }
  root.append(direction,make('p','直径の変化量'),amount,label);
  return {render(){
   for(const [b,test] of options)b.setAttribute('aria-pressed',String(test()));
   label.textContent='';
   const {after,delta}=fitSize(diameter,internal,loosen,step);
   label.textContent=(internal?'穴径':'軸の外径')+'　Ø'+mm(diameter)+' → Ø'+mm(after)+' mm';
   return (delta>0?'直径を大きく':'直径を小さく')+'します。片側 '+mm(step/2)+' mm の変化です。';
  },build:()=>fitChange(ctx,target,loosen,step)};
 }};
}
