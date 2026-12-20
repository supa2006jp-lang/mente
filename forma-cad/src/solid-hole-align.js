import {basisFor,worldPoint} from './frames.js';
import {alignedUV,alignChange,alignModes} from './solid-hole-tools.js';
import {displayedHole} from './solid-source.js';

export function alignmentTool(ctx,f,rows){
 return {title:'穴を整列',mount({root,doc,make,button,checkbox,placement,preview,change}){
  let mode='horizontal';
  const selected=new Set(rows.map(row=>row.id));
  const choices=make('div',null,'solid-toggle-row'),hint=make('p');
  const buttons=[];
  for(const [value,label] of alignModes){
   if(rows.length<3&&value.startsWith('even'))continue;
   const b=button(label,value,()=>{mode=value;change();});
   choices.append(b);buttons.push([value,b]);
  }
  const tools=make('div',null,'solid-inline-buttons');
  const list=make('div',null,'solid-batch-list');
  root.append(choices,hint,make('p','図の番号か一覧で選択。★ が最初の穴です。'),tools,list);
  const {host,project}=placement;
  const layer=make('div',null,'solid-map-picks'),picks=[];
  const base=displayedHole(ctx.history,f),offset=rows.find(row=>row.id===f.id).point.dot(basisFor(base).n);
  const source={bodyId:f.target,face:{...base,outer:[],offset},hole:base,point:rows.find(row=>row.id===f.id).point};
  const chosen=()=>rows.filter(r=>selected.has(r.id));
  function selectAll(all){
   selected.clear();
   for(const row of rows)if(all||row.id===f.id)selected.add(row.id);
   change();
  }
  tools.append(button('すべて選択','all',()=>selectAll(true)),button('基準だけ','one',()=>selectAll(false)));
  for(const row of rows){
   const fixed=row.id===f.id;
   const label=checkbox((fixed?'★ ':'')+row.label,true,on=>{
    if(!fixed){if(on)selected.add(row.id);else selected.delete(row.id);change();}
   });
   const input=label.querySelector('input');input.value=row.id;input.disabled=fixed;
   const key=make('button',(fixed?'★':'')+(row.index+1));key.type='button';key.dataset.alignId=row.id;
   key.setAttribute('aria-label',row.label+(fixed?' 基準':' の選択切替'));key.title=row.label;
   key.onclick=e=>{e.stopPropagation();if(!fixed)input.click();};
   key.onpointerdown=e=>e.stopPropagation();
   key.onpointerenter=()=>{label.dataset.highlight='';};
   key.onpointerleave=()=>{delete label.dataset.highlight;};
   label.onpointerenter=()=>{key.dataset.highlight='';};
   label.onpointerleave=()=>{delete key.dataset.highlight;};
   picks.push({row,key,input});list.append(label);layer.append(key);
  }
  host.append(layer);
  function update(){
   if(layer.hidden)return;
   for(const {row,key} of picks){
    const p=project(row.point);
    const xy=Math.round(p.x)+','+Math.round(p.y)+','+(Math.abs(p.z)>1);
    if(key.dataset.xy===xy)continue;
    key.dataset.xy=xy;key.hidden=Math.abs(p.z)>1;key.style.left=p.x+'px';key.style.top=p.y+'px';
   }
  }
  update();
  return {update,hide:v=>{layer.hidden=v;},dispose:()=>layer.remove(),render(){
   for(const [k,b] of buttons)b.setAttribute('aria-pressed',String(mode===k));
   for(const {row,key,input} of picks){
    input.checked=selected.has(row.id);key.setAttribute('aria-pressed',String(input.checked));
   }
   const isEven=mode.startsWith('even');
   hint.textContent=isEven?'両端は固定し、選んだ方向の中心間隔だけをそろえます。':'★ の穴に合わせて'+(mode==='horizontal'?'横（U）':'縦（V）')+'に並べます。';
   const targets=chosen(),uv=alignedUV(targets,f.id,mode);
   const entries=targets.map(row=>{
    const point=worldPoint(source.face,uv.get(row.id));
    return {point,feature:row.f};
   });
   preview.pattern(source,entries,mode,{});
   let gap='';
   if(isEven){
    const i=mode==='evenU'?0:1;
    const pos=[...uv.values()].map(p=>p[i]);
    gap='　間隔 '+Number(((Math.max(...pos)-Math.min(...pos))/(pos.length-1)).toFixed(3))+' mm';
   }
   return targets.length+' 個を選択中'+gap;
  },build:()=>alignChange(ctx,f,chosen(),mode)};
 }};
}
