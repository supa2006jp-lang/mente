async function fingerprint(file){
 const bytes=await file.arrayBuffer(),digest=await crypto.subtle.digest('SHA-256',bytes);
 return {name:file.name,size:bytes.byteLength,lastModified:file.lastModified,hash:[...new Uint8Array(digest)].map(v=>v.toString(16).padStart(2,'0')).join('')};
}
const conflict=(message,detail)=>Object.assign(Error(message),{code:'file-conflict',...detail});
// Capture the version read by the user, not a new baseline after editing.
export function createProjectFileTarget({host=globalThis,onConflict=async()=> 'cancel'}={}){
 let handle=null,baseline=null,revision=0,busy=false;
 const read=async target=>{const file=await target.getFile();return {file,stamp:await fingerprint(file)};};
 const observed=(target,file)=>Promise.resolve().then(async()=>{const value=file||await target.getFile();return {file:value,stamp:await fingerprint(value)};}).catch(error=>({error}));
 return {
  attach(next=null,{file=null}={}){handle=next;revision++;baseline=next?observed(next,file):null;},
  get busy(){return busy;},get hasTarget(){return handle!==null;},
  async save(createData,{suggestedName='design.forma.json'}={}){
   if(busy)return null;if(!handle&&typeof host.showSaveFilePicker!=='function')throw Error('このブラウザーでは直接上書きできません。Chrome / Edgeで開くか「名前を付けて保存」を使ってください。');
   busy=true;const current=revision,active=()=>current===revision;let target=handle,expected=baseline,asCopy=false;
   const pick=async name=>host.showSaveFilePicker({suggestedName:name,types:[{description:'FORMA CAD 作業データ',accept:{'application/json':['.forma.json']}}],excludeAcceptAllOption:true});
   try{
    if(!target){target=await pick(suggestedName);expected=observed(target);}
    if(!active())return null;
    if(handle&&target.requestPermission&&await target.requestPermission({mode:'readwrite'})!=='granted')throw Error('ファイルへの書き込みが許可されませんでした。');
    for(;;){
     let writable=null;
     const write=async()=>{
      const base=await expected;if(!active())return null;
      const verify=async()=>{let latest;try{latest=await read(target);}catch(error){throw conflict('保存先の現在の内容を確認できません。',{name:target.name,baseline:base?.stamp,file:null,reason:error.message});}
       if(base?.error||base?.stamp?.hash!==latest.stamp.hash)throw conflict('読み込み後に保存先が更新されています。',{name:target.name,baseline:base?.stamp,file:latest.file,latest:latest.stamp,reason:base?.error?.message});return latest;
      };
      await verify();if(!active())return null;
      const data=await createData();if(!active())return null;
      await verify();if(!active())return null;
      writable=await target.createWritable();
      if(!active()){await writable.abort();writable=null;return null;}
      const content=data.text??data.blob;
      await verify();await writable.write(content);
      if(!active()){await writable.abort();writable=null;return null;}
      await verify();await writable.close();writable=null;
      if(!active())return null;
      const written=await fingerprint(new File([content],target.name)),latest=await read(target);
      if(latest.stamp.hash!==written.hash)throw conflict('保存直後に別の更新がありました。編集中の内容は保持しています。',{name:target.name,file:latest.file,latest:latest.stamp,baseline:written});
      handle=target;baseline=Promise.resolve(latest);return {...data,name:target.name||suggestedName,savedAsCopy:asCopy};
     };
     try{const locks=host.navigator?.locks;return locks?.request?await locks.request('forma-cad-save:'+target.name,{mode:'exclusive'},write):await write();}
     catch(error){
      if(writable)try{await writable.abort();}catch{}writable=null;
      if(!active())return null;if(error.code!=='file-conflict')throw error;
      const choice=await onConflict({...error,isCurrent:active});if(!active()||choice!=='saveAs')return null;
      if(typeof host.showSaveFilePicker!=='function')throw Error('「名前を付けて保存」で編集中の内容を保存してください。');
      const next=await pick((target.name||suggestedName).replace(/(?:\.forma)?\.json$/i,'')+'-競合コピー.forma.json');
      const same=target.isSameEntry?await target.isSameEntry(next):next===target||next.name===target.name;
      if(same)throw Error('元のファイルを保護するため、別の保存先を選んでください。');
      target=next;expected=observed(next);asCopy=true;
     }
    }
   }catch(error){if(error.name==='AbortError')return null;throw error;}finally{busy=false;}
  }
 };
}
