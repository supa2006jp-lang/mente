import {installTabRecovery} from './tab-recovery.js';
function button(text,id,title,action){
 const b=document.createElement('button');b.textContent=text;b.type='button';
 if(id)b.id=id;
 b.title=title;b.setAttribute('aria-label',title);b.onclick=action;
 return b;
}

// Only the inactive documents own a checkpoint. Never serialize browser
// handles, history maps, or references into a portable project.
export function installProjectTabs(api){
 const header=document.querySelector('.project-file-info');
 const bar=document.createElement('div'),list=document.createElement('div');
 bar.id='project-tabs';bar.hidden=true;list.setAttribute('aria-label','開いている設計');
 list.setAttribute('role','tablist');
 const add=()=>change(null);
 const plus=button('＋','project-tab-plus','新規タブを作成',add);
 const parts=button('部品コピー','project-tab-parts','ほかのタブから部品をコピー',()=>api.parts('tab'));
 bar.append(list,plus,parts);header.prepend(bar);
 const anchor=document.querySelector('#load-images');
 const newTab=button('新規タブ','project-tab-new','新規タブ',add);
 const link=button('外部部品','project-file-parts','外部部品を連動・更新',()=>api.parts('file'));
 anchor.after(newTab,link);
 const style=document.createElement('style');style.textContent=[
  '#project-tabs:not([hidden]){display:flex;align-items:center;gap:3px;width:100%;min-width:0;max-width:100%;overflow:hidden}',
  '#project-tabs:not([hidden])~.filename{display:none}',
  '#project-tabs [role=tablist]{display:flex;flex:1;gap:3px;overflow-x:auto;scrollbar-width:thin;min-width:0}',
  '#project-tabs [role=presentation]{display:flex;border-radius:5px;background:#263b4f;flex-shrink:1;min-width:82px;max-width:190px;overflow:hidden}',
  '#project-tabs [role=presentation]:has([aria-selected=true]){background:#075f72;box-shadow:inset 0 -2px #72e5f3}',
  '#project-tabs button{font-size:12px;line-height:1.25;min-height:24px;height:24px;min-width:22px;padding:2px 5px;white-space:nowrap;border:0;background:#224459;color:#e9f8fc;margin:0}',
  '#project-tabs button[role=tab]{flex:1;overflow:hidden;text-overflow:ellipsis;text-align:left;padding-left:8px}',
  '#project-tabs [role=presentation] button{background:none}',
  '#project-tabs button:hover,#project-tabs button:focus-visible{background:#0e8195;color:white}',
  '#project-tabs [data-unsaved=true]::before{content:"● ";color:#ffbd54;font-size:10px}',
  '.project-file-info:has(#project-tabs:not([hidden])){container-type:inline-size}',
  '@container(max-width:275px){#project-tab-parts{display:none}}',
 ].join('\n');document.head.append(style);
 let number=1,active={key:'1'},busy=false,last='';
 const pages=[active];
 const title=(info,p)=>!info.title||info.title==='無題のデザイン'||info.title==='design.forma.json'?'無題 '+p.key:info.title;
 const describe=p=>p===active?api.read():p.data;
 const others=()=>pages.filter(p=>p!==active).map(p=>({key:p.key,name:title(p.data,p),features:p.data.features,modified:p.data.modified}));
 let recovery;
 function render(){
  if(!busy)recovery?.schedule();
  const visible=pages.length>1;
  if(bar.hidden===visible)bar.hidden=!visible;
  if(!visible){last='';if(list.firstChild)list.replaceChildren();return;}
  const states=pages.map(p=>{const info=describe(p);return [p.key,title(info,p),info.modified,p===active];});
  const sig=JSON.stringify(states);
  if(sig===last)return;
  last=sig;
  list.replaceChildren();
  pages.forEach((p,i)=>{
   const [,name,dirty,selected]=states[i],wrap=document.createElement('div');
   wrap.setAttribute('role','presentation');
   const label=name.replace(/(?:\.forma)?\.json$|\.forma$/i,'')||name;
   const item=button(label,'',name+(dirty?'（未保存）':''),()=>change(p));
   item.dataset.unsaved=String(!!dirty);item.dataset.tabId=p.key;
   item.setAttribute('role','tab');item.setAttribute('aria-selected',String(selected));
   item.tabIndex=selected?0:-1;
   const close=button('×','',name+' を閉じる',()=>remove(p));
   wrap.append(item,close);list.append(wrap);
  });
  list.querySelector('[aria-selected=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
 }
 function beginOpen(){
  if(busy)throw Error('タブの切り替えが完了してから開いてください。');
  const previous=active,state=api.capture();
  busy=true;
  return {
   commit(){
    previous.data=state;
    active={key:String(++number)};pages.push(active);busy=false;render();
   },
   cancel(){busy=false;render();}
  };
 }
 async function change(target,closing=false,focus=false){
  if(busy||target===active||target&&!pages.includes(target))return;
  if(!api.ready()){api.notify('編集中の操作を確定または終了してからタブを切り替えてください。');return;}
  const previous=active;
  busy=true;bar.setAttribute('aria-busy','true');
  try{
   const before=api.read();
   if(target)await api.prepare(target.data.features);
   if(!api.current(before)||!api.ready())throw Error('設計が変わったため切り替えを中止しました。');
   const state=api.capture();
   try{api.show(target?.data);}catch(error){
    api.show(state);throw error;
   }
   if(closing)pages.splice(pages.indexOf(previous),1);
   else previous.data=state;
   active=target||{key:String(++number)};
   if(!target)pages.push(active);
   delete active.data;
   render();
   if(focus)list.querySelector('[aria-selected=true]')?.focus();
  }catch(e){api.notify('タブを切り替えられません。'+e.message);}
  finally{busy=false;bar.removeAttribute('aria-busy');render();}
 }
 function remove(p){
  if(pages.length<2||busy)return;
  const info=describe(p);
  if(info.modified&&!confirm('「'+title(info,p)+'」には未保存の変更があります。このタブを閉じますか？'))return;
  const i=pages.indexOf(p);
  if(p===active)return change(pages[i+1]||pages[i-1],true);
  pages.splice(i,1);render();
 }
 list.addEventListener('keydown',e=>{
  if(e.target.getAttribute('role')!=='tab')return;
  const n=pages.indexOf(active);
  const i={Home:0,End:pages.length-1,ArrowRight:(n+1)%pages.length,ArrowLeft:(n+pages.length-1)%pages.length}[e.key];
  if(i===undefined)return;
  e.preventDefault();e.stopPropagation();change(pages[i],false,true);
 });
 window.addEventListener('beforeunload',event=>{
  if(pages.some(p=>p!==active&&p.data?.modified)||pages.length>1&&api.read().modified){
   event.preventDefault();event.returnValue='';
  }
 });
 async function restore({head,data}){
  if(busy||!api.ready())throw Error('編集中の操作を終了してください。');
  const before=api.read(),added=[];
  busy=true;bar.setAttribute('aria-busy','true');
  try{
   // Validate the entire group before replacing an empty tab or appending.
   for(const [i,row] of head.rows.entries()){
    const state=await api.unpack(row,data[i]);
    added.push({key:String(number+i+1),data:state});
   }
   const target=added[head.rows.findIndex(r=>r.key===head.active)]||added[0];
   if(!target||!api.current(before)||!api.ready())throw Error('操作中に設計が変わりました。');
   const state=api.capture();
   const empty=pages.length===1&&!state.modified&&!state.loaded&&!state.features.length&&!state.sculptDraft&&!Object.keys(state.dimensions||{}).length;
   try{api.show(target.data);}catch(e){api.show(state);throw e;}
   if(empty)pages.length=0;else active.data=state;
   pages.push(...added);number+=added.length;active=target;delete active.data;
  }finally{busy=false;bar.removeAttribute('aria-busy');render();}
 }
 if(api.unpack)recovery=installTabRecovery({
  anchor:link,notify:api.notify,restore,ready:()=>!busy&&api.ready(),watch:api.watch,
  read:()=>busy||!api.stable()?null:{
   active:active.key,items:pages.map(p=>({key:p.key,state:p===active?api.capture(true):p.data}))
  }
 });
 return {schedule:()=>recovery?.schedule(),beginOpen,others,ownsDraft:id=>pages.some(p=>p!==active&&p.data?.draft?.id===id),render(){if(!busy)render();},get busy(){return busy;}};
}
