export function fitCommandToolbar(bar,{singleRowWhenFits=false}={}){
 if(!bar)return;
 const rows=Array.from({length:2},()=>{const row=document.createElement('div');row.className='command-row';return row;});
 let pending=false,recommended=[],serial=0;
 const initial=new WeakMap();
 bar.addEventListener('forma-command-order',event=>{recommended=event.detail;schedule();});
 const mutations=new MutationObserver(schedule);
 function observe(){mutations.observe(bar,{childList:true,subtree:true,characterData:true});}
 function fit(){
  pending=false;mutations.disconnect();
  // Re-read commands so tools installed after startup also participate.
  const items=[...bar.children].flatMap(el=>rows.includes(el)?[...el.children]:[el]);
  for(const item of items)if(!initial.has(item))initial.set(item,serial++);
  const rank=new Map(recommended.map((id,i)=>[id,i]));
  // The extrusion tools and hole command share a flex group. Keep the
  // wrapper intact, rank it by its first recommendation and move the
  // suggested buttons to the start of that group.
  const priority=new Map();
  for(const item of items){
   let index=rank.get(item.id)??Infinity;
   if(item.classList.contains('toolset'))for(const child of item.children){
    const place=rank.get(child.id);
    if(place===undefined)child.style.removeProperty('order');
    else{index=Math.min(index,place);child.style.order=String(place-rank.size-1);}
   }
   priority.set(item,index);
  }
  items.sort((a,b)=>priority.get(a)-priority.get(b)||initial.get(a)-initial.get(b));
  for(const item of items)if(item.hasAttribute('data-overflow-priority')){
   const hidden=item.hasAttribute('data-user-hidden');
   if(item.hidden!==hidden)item.hidden=hidden;
  }
  // Measure existing rows in place; rebuilding them on every resize can cause
  // toolbar observers to trigger each other and continuously resize the view.
  for(const row of rows)if(row.parentElement!==bar)bar.append(row);
  for(const item of items)if(!rows.includes(item.parentElement))rows[0].append(item);
  const gap=parseFloat(getComputedStyle(rows[0]).columnGap)||0;
  const barStyle=getComputedStyle(bar),available=bar.clientWidth-(parseFloat(barStyle.paddingLeft)||0)-(parseFloat(barStyle.paddingRight)||0);
  const widths=new Map(items.map(el=>{const style=getComputedStyle(el);return [el,el.getBoundingClientRect().width+(parseFloat(style.marginLeft)||0)+(parseFloat(style.marginRight)||0)];}));
  const rowsPreference=document.body.dataset.toolbarRows;
  function layout(){
   const visible=items.filter(el=>!el.hidden),total=visible.reduce((sum,el)=>sum+widths.get(el),0);
   if(rowsPreference==='1'||(singleRowWhenFits||rowsPreference==='2')&&total+gap*Math.max(0,visible.length-1)<=available)return {index:visible.length,width:total,visible};
   let left=0,best={index:1,width:visible.length<=1?total:Infinity};
   for(let i=1;i<visible.length;i++){
    left+=widths.get(visible[i-1]);
    const width=Math.max(left+gap*(i-1),total-left+gap*(visible.length-i-1));
    if(width<best.width)best={index:i,width};
   }
   return {...best,visible};
  }
  const optional=items.filter(el=>el.hasAttribute('data-overflow-priority')).sort((a,b)=>Number(b.dataset.overflowPriority)-Number(a.dataset.overflowPriority));
  let plan=layout();
  // With a scrollable ribbon every command remains reachable at either height.
  if(!rowsPreference)for(const button of optional){
   if(plan.width<=available)break;
   button.hidden=true;plan=layout();
  }
  const second=new Set(plan.visible.slice(plan.index));
  // Keep hidden commands in their original order for the next resize.
  let row=0;const planned=[[],[]];
  for(const item of items){if(second.has(item))row=1;planned[row].push(item);}
  for(let i=0;i<rows.length;i++)for(let j=0;j<planned[i].length;j++){
   if(rows[i].children[j]!==planned[i][j])rows[i].insertBefore(planned[i][j],rows[i].children[j]||null);
  }
  const hideSecond=!planned[1].some(item=>!item.hidden);
  if(rows[1].hidden!==hideSecond)rows[1].hidden=hideSecond;
  const count=optional.filter(button=>button.hidden).length;
  const advanced=bar.querySelector('#advanced-tools');
  const title=count?'全コマンド（入りきらない '+count+' コマンドを含む）':'全コマンド';
  if(advanced&&advanced.title!==title)advanced.title=title;
  if(bar.dataset.overflowCount!==String(count))bar.dataset.overflowCount=String(count);
  observe();
 }
 function schedule(){if(!pending){pending=true;requestAnimationFrame(fit);}}
 new ResizeObserver(schedule).observe(bar);observe();
 window.addEventListener('resize',schedule);window.addEventListener('forma-toolbar-rows',schedule);document.fonts?.ready.then(schedule);schedule();
}
