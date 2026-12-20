import {basisFor} from './frames.js';
import {localPoint,mm} from './hole-layout.js';
import {openHoleEdit,editableHole} from './hole-edit.js';
import {displayedHole,laterPose} from './solid-source.js';
import {independentHole,holePoint,holeWithPlan} from './solid-hole-tools.js';
import {checkSpacing,savedHoleOptions} from './solid-quick-edit.js';
import {patternModes,patternDefaults,patternPoints,patternPlan,orientSlot} from './solid-hole-pattern.js';
import {fields,names} from './solid-pattern-controls.js';

const same=(a,b)=>Math.abs(a-b)<.00001;
const tidy=n=>Number(n.toFixed(8));
const label=mode=>patternModes.find(([k])=>k===mode)?.[1];
const activeParams=(mode,params)=>Object.fromEntries(fields[mode].map(k=>[k,params[k]]));

// Projects made before layout parameters were saved can still contain a
// complete, ordered batch. Require a real source on the same plane and
// regenerate EVERY point to verify the inference. Never join loose holes.
export function inferLayout([x,y],points){
 if(points.length<2)return;
 const [a,b]=points[0],[c,d]=points[1],total=points.length+1;
 const choices=[];
 const add=(mode,params)=>choices.push({mode,params:Object.fromEntries(Object.entries(params).map(([k,v])=>[k,tidy(v)]))});
 if(total===4&&same(y,b)&&same(x,c))add('corners',{cu:(x+a)/2,cv:(y+d)/2});
 const dx=a-x,dy=b-y,fx=c-x,fy=d-y,det=2*(dx*fy-dy*fx);
 if(Math.abs(det)>.0000001){
  const u=dx*dx+dy*dy,v=fx*fx+fy*fy;
  add('circle',{units:total,cu:x+(u*fy-v*dy)/det,cv:y+(v*dx-u*fx)/det});
 }
 const cols=points.findIndex(([,v])=>!same(v,y))+1;
 if(cols>1&&total%cols===0)add('matrix',{cols,du:dx,rows:total/cols,dv:points[cols-1][1]-y});
 add('line',{count:total,pitch:Math.hypot(dx,dy),angle:Math.atan2(dy,dx)*180/Math.PI});
 return choices.find(({mode,params})=>{
  try{
   const check=patternPoints([x,y],mode,params);
   return check.length===points.length&&check.every(({uv},i)=>uv.every((v,j)=>same(v,points[i][j])));
  }catch{return false;}
 });
}
function coplanar(a,b){
 const normal=f=>basisFor(f).n.multiplyScalar(-Math.sign(f.depth)),n=normal(a);
 return a.target===b.target&&n.dot(normal(b))>.999999&&Math.abs(holePoint(b).sub(holePoint(a)).dot(n))<.001;
}
function canRebuild(history,f){
 return independentHole(history,f)&&!Object.keys(f.dimensionLinks||{}).length;
}
export function holeLayouts(ctx,picked){
 const {history}=ctx;
 if(!editableHole(picked)||!ctx.available.includes(picked.target))return [];
 const groups=new Map(),layouts=[];
 for(const f of history){
  const key=f.holeBatch?.group;
  if(!key||f.holeBatch.role!=='main'||f.target!==picked.target)continue;
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(f);
 }
 for(const [group,all] of groups){
  // The hole command includes the anchor in its batch, while an eyedropper
  // batch stores just the copies. Preserve the original group either way.
  const ownAnchor=!all[0].solidLayout&&all[1]?.solidLayout?.sourceId===all[0].id;
  const members=ownAnchor?all.slice(1):all;
  const first=members[0],index=history.indexOf(first);
  const recorded=first.solidLayout,isMember=members.includes(picked);
  if(recorded&&!isMember&&picked.id!==recorded.sourceId)continue;
  if(!recorded&&members.length<2)continue;
  if(!members.every((g,i)=>history[index+i]===g&&canRebuild(history,g)&&coplanar(first,g)))continue;
  const prefix=history.slice(0,index);
  if(recorded){
   if(!Object.hasOwn(fields,recorded.mode)||!recorded.params||members.some((g,i)=>g.solidLayout?.index!==i||
    g.solidLayout.sourceId!==recorded.sourceId||g.solidLayout.mode!==recorded.mode))continue;
   const source=prefix.find(f=>f.id===recorded.sourceId);
   if(!editableHole(source)||!coplanar(first,displayedHole(prefix,source)))continue;
   const t=recorded.params,count={line:t.count,circle:t.units,matrix:t.cols*t.rows,mirrorU:2,mirrorV:2,corners:4}[recorded.mode];
   if(count!==members.length+1)continue;
   layouts.push({...recorded,source,group,members,index});continue;
  }
  const points=members.map(g=>localPoint({face:first,point:holePoint(g)}));
  const matches=[];
  for(const source of prefix){
   if(!editableHole(source)||source.target!==first.target||!same(source.diameter,first.diameter)||
    !!source.holeSlot!==!!first.holeSlot||!!source.counterbore!==!!first.counterbore||
    !!source.countersink!==!!first.countersink)continue;
   const hole=displayedHole(prefix,source);
   if(!coplanar(first,hole))continue;
   const inferred=inferLayout(localPoint({face:first,point:holePoint(hole)}),points);
   if(inferred)matches.push({...inferred,source,sourceId:source.id,group,members,index,inferred:true});
  }
  if(matches.length===1&&(isMember||matches[0].source===picked))layouts.push(matches[0]);
  if(!matches.length&&isMember&&members.length>=3&&!members.some(f=>f.solidLayout)){
   const inferred=inferLayout(points[0],points.slice(1));
   if(inferred)layouts.push({...inferred,source:first,sourceId:first.id,group,members:members.slice(1),index:index+1,inferred:true});
  }
 }
 return layouts;
}

// Identify a matrix cell by row and column, so inserting a column does not
// transfer an old hole's ID or its separately edited seat into the next row.
function slot(mode,params,i){
 return mode==='matrix'?[Math.floor((i+1)/params.cols),(i+1)%params.cols].join('/'):String(i);
}
export function prepareLayout(ctx,layout,step=10){
 const {history}=ctx,{index,members,group,sourceId}=layout;
 const edit=openHoleEdit(history,members[0].id,false);
 try{
  if(edit.start!==index||members.some((f,i)=>history[index+i]!==f))throw Error('穴のグループが変更されました。');
  const prefix=history.slice(0,index),hole=displayedHole(prefix,layout.source);
  const face=edit.points[0].face,point=holePoint(hole);
  const source={hole,face,point,bodyId:hole.target,uv:localPoint({face,point})};
  const params={...patternDefaults(source,step||10),...activeParams(layout.mode,layout.params)};
  const pose=laterPose(history,index,hole.target);
  let original=[];
  try{original=patternPoints(source.uv,layout.mode,params);}catch{ /* The anchor may now be on the old axis. */ }
  const drift=original.length!==members.length||
   original.some(({uv},i)=>uv.some((v,j)=>!same(v,localPoint({face,point:holePoint(members[i])})[j])));
  const cells=new Map(members.map((f,i)=>[slot(layout.mode,params,i),f]));
  function plan(mode,values){
   const previous=i=>layout.mode===mode?cells.get(slot(mode,values,i)):members[i];
   const options=(i,transform)=>{
    const existing=previous(i),copy=savedHoleOptions(existing||members[0]);
    // Undo a previous slot rotation or reflection, then apply the new one.
    const slot=copy.modifiers?.holeSlot;
    if(!slot)return copy;
    const old=original[members.indexOf(existing||members[0])]||{};
    let angle=(slot.angle||0)-(old.rotation||0)*180/Math.PI;
    if(!!old.flipU!==!!old.flipV)angle=-angle;
    slot.angle=angle;
    return orientSlot(copy,face,face,transform);
   };
   const result=patternPlan(source,options,mode,values,edit.meshes,history.length-members.length);
   function build(){
    if(result.error)throw Error(result.error);
    const cuts=result.plans.map((plan,i)=>{
     const next=holeWithPlan(previous(i),plan);
     next.holeBatch={owner:next.id,group,role:'main'};
     next.solidLayout={mode,sourceId,params:activeParams(mode,values),index:i};
     return next;
    });
    const ids=new Set(cuts.map(f=>f.id));
    const removed=members.filter(f=>!ids.has(f.id));
    const later=history.slice(index+members.length);
    if(removed.some(f=>later.some(g=>g.solidLayout?.sourceId===f.id)))
     throw Error('別の配置の基準穴を削除できません。個数や列数を確認してください。');
    const features=[...prefix,...cuts,...later];
    checkSpacing(features,ids);
    const warnings=[];
    if(removed.length)warnings.push('配置から外れる '+removed.length+' 個の穴を削除します。');
    if(drift)warnings.push('個別に移動した穴も新しい配置にそろえます。');
    return {before:history,features,start:index,targets:[hole.target],changed:[...ids],
     confirm:warnings.length?warnings.join('')+'続けますか？':'',message:'穴の配置を変更しました（元穴を含む '+(cuts.length+1)+' 個）'};
   }
   return {...result,build};
  }
  return {source,params,pose,plan,drift,dispose:edit.dispose};
 }catch(error){edit.dispose();throw error;}
}

export function layoutTool(ctx,layouts){
 return {title:'穴の配置を変更',mount({root,make,inputRow,change,preview,placement}){
  const group=layouts.length>1?inputRow({key:'layoutGroup',label:'対象の配置',type:'select',value:0,
   options:layouts.map((l,i)=>[i,(l.index+1)+'．'+label(l.mode)+' ・ '+(l.members.length+1)+' 個'])}):null;
  const mode=inputRow({key:'layoutMode',label:'配置方法',type:'select',options:patternModes.slice(1),value:layouts[0].mode});
  const note=make('p'),controls=make('div',null,'solid-layout-edit');
  root.append(note,controls);
  let session,layout,params,plan;
  function form(){
   controls.replaceChildren();
   const {uv}=session.source;
   note.textContent=(layout.inferred?'旧データから推定。':'')+'元穴（U '+mm(uv[0])+' / V '+mm(uv[1])+' mm）は固定。個数には元穴を含みます。'+
    (mode.value==='line'?' 0° は＋U、90° は＋V。':mode.value==='matrix'?' 負の間隔で向きを反転。':'');
   for(const k of fields[mode.value]){
    const count=['cols','rows','count','units'].includes(k),angle=k==='angle';
    const row=make('label',null,'solid-field'),input=make('input');
    input.type='number';input.dataset.key=k;input.required=true;input.step=count?1:'any';
    input.min=count?(k==='cols'||k==='rows'?1:2):angle?-360:k==='pitch'?.001:-1e6;
    input.max=count?150:angle?360:1e6;input.setAttribute('aria-label',names[k]);
    input.value=params[k];input.oninput=change;
    row.append(make('span',names[k]),input,make('small',k==='cols'?'列':k==='rows'?'行':count?'個':angle?'°':'mm'));controls.append(row);
   }
  }
  function load(){
   const next=layouts[group?.value||0];
   const opened=prepareLayout(ctx,next,placement.getStep());
   session?.dispose();session=opened;layout=next;
   params={...session.params};mode.value=layout.mode;form();
  }
  load();
  if(group)group.onchange=()=>{
   try{load();change();}catch(e){group.value=layouts.indexOf(layout);note.textContent=e.message;}
  };
  mode.onchange=()=>{form();change();};
  return {dispose:()=>session.dispose(),render(){
   plan=null;
   for(const input of controls.querySelectorAll('input')){
    if(!input.checkValidity())throw Error(names[input.dataset.key]+'を範囲内で指定してください。');
    params[input.dataset.key]=input.valueAsNumber;
   }
   const result=session.plan(mode.value,params);
   preview.pattern(session.source,result.entries,mode.value,params,session.pose);
   if(result.error)throw Error(result.error);
   plan=result;
   const before=layout.members.length+1,after=plan.plans.length+1;
   const circle=mode.value==='circle'?'　'+mm(360/after)+'° 刻み':'';
   return before+' 個 → '+after+' 個'+circle+(session.drift?'　個別に移動した穴もそろえます。':'');
  },build:()=>plan.build()};
 }};
}
