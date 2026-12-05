import {readUsabilityState} from './usability-state.js';
import {readEngineeringState} from './engineering-state.js';
export const sharedLibraryKey='forma.shared-design-library.v1';
export function libraryMetadata(item){const out={};if(item.tags!==undefined){if(!Array.isArray(item.tags)||item.tags.length>16||item.tags.some(t=>typeof t!=='string'||!t.trim()||t.length>40))throw Error('タグは40文字以内で16個までにしてください。');out.tags=[...new Set(item.tags.map(t=>t.trim()))];}if(item.thumbnail!==undefined){if(typeof item.thumbnail!=='string'||item.thumbnail.length>100000||!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(item.thumbnail))throw Error('サムネイルの保存データが不正です。');out.thumbnail=item.thumbnail;}return out;}
export function filterLibrary(library,query='',kind='all'){const words=query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);return Object.fromEntries(['dimensionSets','recipes'].map(key=>[key,kind!=='all'&&kind!==key?[]:library[key].filter(item=>words.every(w=>(item.name+' '+(item.tags||[]).join(' ')).toLocaleLowerCase().includes(w)))]));}
export function readSharedLibrary(value){
 if(value==null)return {format:'forma-design-library',version:1,dimensionSets:[],recipes:[]};
 if(value.format!=='forma-design-library'||value.version!==1)throw Error('Formaの共通ライブラリーファイルではありません。');
 const clean={format:'forma-design-library',version:1,dimensionSets:readUsabilityState({dimensionSets:value.dimensionSets}).dimensionSets,recipes:readEngineeringState({recipes:value.recipes}).recipes};for(const key of ['dimensionSets','recipes']){const originals=new Map((value[key]||[]).map(x=>[x.id,x]));clean[key]=clean[key].map(x=>({...x,...libraryMetadata(originals.get(x.id))}));}return clean;
}
export function mergeSharedLibrary(before,addition){const a=readSharedLibrary(before),b=readSharedLibrary(addition);for(const key of ['dimensionSets','recipes']){const items=new Map(a[key].map(x=>[x.id,x]));for(const item of b[key])items.set(item.id,{...items.get(item.id),...item});a[key]=[...items.values()];}return readSharedLibrary(a);}
export function libraryCopies(library,selected,{id=()=>crypto.randomUUID()}={}){const clean=readSharedLibrary(library),out={};for(const key of ['dimensionSets','recipes'])out[key]=clean[key].filter(x=>selected[key].includes(x.id)).map(x=>({...structuredClone(x),id:id()}));return out;}
