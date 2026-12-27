import {readPartSettings} from './part-settings.js';
let data={version:1,views:[],hiddenBodies:[],parts:readPartSettings(),requirements:{bodyCount:null,minSize:[null,null,null],maxSize:[null,null,null],preserveExisting:false,autoRepair:true,maxRepairs:2}},revision=0,locked=new Set(),excluded=new Set();
const number=(v,lo,hi)=>typeof v==='number'&&Number.isFinite(v)&&v>=lo&&v<=hi;
const vector=(v,size)=>Array.isArray(v)&&v.length===size&&v.every(x=>number(x,-1e9,1e9));
export function readCompletionRequirements(value={}){
 const axis=key=>Array.from({length:3},(_,i)=>value[key]?.[i]==null?null:number(value[key][i],0,1e6)?value[key][i]:(()=>{throw Error('完成条件の寸法は0〜1,000,000 mmで指定してください。');})());
 const bodyCount=value.bodyCount==null?null:value.bodyCount;if(bodyCount!==null&&(!Number.isInteger(bodyCount)||!number(bodyCount,0,1000)))throw Error('完成条件の部品数は0〜1,000個で指定してください。');
 const minSize=axis('minSize'),maxSize=axis('maxSize');for(let i=0;i<3;i++)if(minSize[i]!==null&&maxSize[i]!==null&&minSize[i]>maxSize[i])throw Error('最小寸法は最大寸法以下にしてください。');
 const maxRepairs=value.maxRepairs??2;if(!Number.isInteger(maxRepairs)||maxRepairs<0||maxRepairs>2)throw Error('自動修正の回数は0〜2回で指定してください。');
 const p=value.print||{},measure=(key,min)=>{const v=p[key]??null;if(v!==null&&!number(v,min,1e6))throw Error('印刷条件の寸法が範囲外です。');return v;};
 const plateSize=p.plateSize??null;if(plateSize!==null&&(!vector(plateSize,3)||plateSize.some(v=>v<=0||v>1e6)))throw Error('プレートのX・Y・Z寸法をすべて正の数で入力してください。');
 return {bodyCount,minSize,maxSize,preserveExisting:value.preserveExisting===true,autoRepair:value.autoRepair!==false,maxRepairs,print:{minWall:measure('minWall',.005),clearance:measure('clearance',0),plateSize:plateSize?[...plateSize]:null}};
}
export function readSectionBookmark(s){
 if(!s?.active)return {active:false};if(!['XY','XZ','YZ','CUSTOM'].includes(s.plane)||!number(s.offset,-1e6,1e6))throw Error('断面の保存値が不正です。');
 let frame=null;if(s.plane==='CUSTOM'){if(!s.frame||!['u','v','n'].every(k=>vector(s.frame[k],3)))throw Error('断面の座標が不正です。');frame=Object.fromEntries(['u','v','n'].map(k=>[k,[...s.frame[k]]]));for(const k of ['u','v','n'])if(Math.abs(Math.hypot(...frame[k])-1)>1e-5)throw Error('断面の向きが不正です。');const {u,v,n}=frame,cross=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];if(Math.hypot(...cross.map((x,i)=>x-n[i]))>1e-5)throw Error('断面の軸が直交していません。');}
 return {active:true,plane:s.plane,offset:s.offset,frame,target:String(s.target||'').slice(0,160),preview:!!s.preview,reverse:!!s.reverse,identify:s.identify!==false,keep:['both','positive','negative'].includes(s.keep)?s.keep:'both'};
}
const ids=list=>[...new Set(Array.isArray(list)?list.filter(x=>typeof x==='string'&&x.length<=160):[])].slice(0,1000);
export function readViewBookmark(value){
 const c=value?.camera;if(typeof value?.name!=='string'||!value.name.trim()||value.name.length>80||!c||!vector(c.position,3)||!vector(c.target,3)||!vector(c.up,3)||!vector(c.quaternion,4)||!number(c.zoom,.000001,1e6)||Math.abs(Math.hypot(...c.quaternion)-1)>1e-4||Math.abs(Math.hypot(...c.up)-1)>1e-4)throw Error('保存された視点が不正です。');
 return {id:typeof value.id==='string'?value.id.slice(0,100):crypto.randomUUID(),name:value.name.trim(),camera:{position:[...c.position],target:[...c.target],up:[...c.up],quaternion:[...c.quaternion],zoom:c.zoom},section:readSectionBookmark(value.section),hiddenBodies:ids(value.hiddenBodies),hiddenSketches:ids(value.hiddenSketches)};
}
export const workflowState=()=>structuredClone(data);
export const workflowRevision=()=>revision;
export function restoreWorkflowState(value){
 const views=[];for(const v of (Array.isArray(value?.views)?value.views:[]).slice(0,30))try{const clean=readViewBookmark(v);if(!views.some(x=>x.id===clean.id))views.push(clean);}catch{}
 let requirements;try{requirements=readCompletionRequirements(value?.requirements);}catch{requirements=readCompletionRequirements();}
 data={version:1,views,hiddenBodies:ids(value?.hiddenBodies),parts:readPartSettings(value?.parts,value?.hiddenBodies),requirements};refreshParts();revision++;globalThis.dispatchEvent?.(new CustomEvent('forma-workflow-restored'));
}
function changed(detail){revision++;globalThis.dispatchEvent?.(new CustomEvent('forma-workflow-settings',{detail}));}
export function saveViewBookmark(value){const clean=readViewBookmark(value),existing=data.views.findIndex(v=>v.id===clean.id);if(existing<0&&data.views.length>=30)throw Error('保存できる視点は30件までです。');if(existing<0)data.views.push(clean);else data.views[existing]=clean;changed();return clean;}
export function deleteViewBookmark(id){data.views=data.views.filter(v=>v.id!==id);changed();}
export function setWorkflowHiddenBodies(value,{silent=false,change}={}){const next=ids(value);if(JSON.stringify(next)===JSON.stringify(data.hiddenBodies))return;data.hiddenBodies=next;if(silent)revision++;else changed(change?{visibility:change}:undefined);}
export function setCompletionRequirements(value){data.requirements=readCompletionRequirements(value);changed();}
function refreshParts(){locked=new Set(data.parts.locked);excluded=new Set(data.parts.excludedExportBodies);}
export const getPartSettings=()=>structuredClone(data.parts);
export const selectionLocked=key=>locked.has(key);
export const exportIncluded=id=>!excluded.has(id);
export function setPartSettings(value){const next=readPartSettings(value);if(JSON.stringify(next)===JSON.stringify(data.parts))return false;data.parts=next;refreshParts();changed();return true;}
export const workflowHistoryState=()=>({hiddenBodies:[...data.hiddenBodies],parts:getPartSettings()});
export function restoreWorkflowHistory(value){if(!value)return;data.hiddenBodies=ids(value.hiddenBodies);data.parts=readPartSettings(value.parts);refreshParts();changed();}
