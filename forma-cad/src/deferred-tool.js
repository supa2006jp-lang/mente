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
