import {beginWork} from './work-timings.js';

// A cold click can be overtaken by Escape, another tool, or a new document.
// Share the import, but only the latest *still valid* request may start a tool.
export function deferredTool(label,load,install,{notify=()=>{},context=()=>null}={}){
 let value,loading,token=0,pending=false;
 function cancel(){token++;pending=false;}
 function run(method,...args){
  if(value)return value[method](...args);
  const request=++token,owner=context();
  pending=true;
  const valid=()=>request===token&&context()===owner;
  const timer=setTimeout(()=>{if(valid())notify(label+'を読み込んでいます…');},200);
  if(!loading){
   const end=beginWork(label+'の初回読込');
   loading=Promise.resolve().then(load).then(m=>{end();return m;},error=>{end('error');loading=null;throw error;});
  }
  return loading.then(module=>{
   if(!valid())return;
   value??=install(module);
   return value[method](...args);
  }).catch(error=>{
   if(valid())notify(label+'を開けませんでした。'+(error?.message||'接続を確認して再度お試しください。'));
  }).finally(()=>{clearTimeout(timer);if(request===token)pending=false;});
 }
 return {run,cancel,get pending(){return pending;},get current(){return value;}};
}

// Commands register their buttons at startup. Only the interactive editor,
// its preview geometry and pointer handlers wait for the first open.
let opening;
export function isEditorOpening(){return !!opening?.pending;}
export function cancelEditorOpen(){
 const current=opening;
 if(!current)return false;
 opening=null;current.cancel();return true;
}
export function lazyEditor(label,load,install,options){
 const tool=deferredTool(label,load,install,options);
 function cancel(){
  if(opening===tool)opening=null;
  tool.cancel();
 }
 function open(...args){
  cancelEditorOpen();
  if(tool.current)return tool.run('open',...args);
  opening=tool;
  const pending=tool.run('open',...args);
  return pending.finally(()=>{if(opening===tool&&!tool.pending)opening=null;});
 }
 return {open,close(){cancel();return tool.current?.close?.();},
  cancel(){cancel();return tool.current?.cancel?.();},
  escape(){if(tool.pending){cancel();return true;}return tool.current?.escape?.()??false;},
  get current(){return tool.current;},get active(){return tool.current?.active??false;},
  get preview(){return tool.current?.preview;},get pending(){return tool.pending;},
  sync(){tool.current?.sync?.();},update(){tool.current?.update?.();},
  refresh(){tool.current?.refresh?.();},pick(event){return tool.current?.pick?.(event);},
  cancelDrag(){return tool.current?.cancelDrag?.()??false;}
 };
}
