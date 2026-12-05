const strings=(v,valid,limit=15000)=>[...new Set(Array.isArray(v)?v.filter(x=>typeof x==='string'&&valid(x)):[])].slice(0,limit);
const id=x=>x.length>0&&x.length<=160;
export const validPartKey=x=>/^(body|sketch):.{1,160}$/u.test(x);
export function readPartSettings(value={},legacyHidden=[]){
 const assigned=new Set(),folderIds=new Set(),folders=[];
 for(const f of (Array.isArray(value?.folders)?value.folders:[]).slice(0,100)){
  if(!f||typeof f.id!=='string'||!id(f.id)||folderIds.has(f.id)||typeof f.name!=='string'||!f.name.trim()||f.name.length>60)continue;
  folderIds.add(f.id);const entries=strings(f.entries,validPartKey).filter(key=>{if(assigned.has(key))return false;assigned.add(key);return true;});folders.push({id:f.id,name:f.name.trim(),entries});
 }
 return {version:1,excludedExportBodies:strings(value?.excludedExportBodies??legacyHidden,id),locked:strings(value?.locked,validPartKey),folders};
}
export function updatePartSettings(current,keys,action,value){
 const next=readPartSettings(current),chosen=strings(keys,validPartKey);
 if(action==='export'){const ids=new Set(next.excludedExportBodies);for(const key of chosen)if(key.startsWith('body:'))value?ids.delete(key.slice(5)):ids.add(key.slice(5));next.excludedExportBodies=[...ids];}
 else if(action==='lock'){const locked=new Set(next.locked);for(const key of chosen)value?locked.add(key):locked.delete(key);next.locked=[...locked];}
 else if(action==='move'){if(value&&!next.folders.some(f=>f.id===value))throw Error('移動先のフォルダーがありません。');for(const folder of next.folders)folder.entries=folder.entries.filter(key=>!chosen.includes(key));if(value)next.folders.find(f=>f.id===value).entries.push(...chosen);}
 else throw Error('未対応の部品設定です。');
 return next;
}
