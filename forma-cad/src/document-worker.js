import {encodeProjectDocument,decodeProjectDocument} from './project-codec.js';
import {fingerprint,optionalStore} from './display-store.js';

export async function processDocument({action,text,document,options},version){
 if(action==='encode')return encodeProjectDocument(document,options);
 const decoded=await decodeProjectDocument(text,options);
 if(version&&Array.isArray(decoded.document?.features)&&decoded.document.features.some(f=>
  (f?.cadResult?.outputs||f?.outputs)?.some?.(o=>o?.brep))){
  // This is an identity for the complete file, before any display repair.
  // A changed byte, including a changed BREP or mesh, triggers verification.
  const hash=await optionalStore(()=>fingerprint(text));
  if(hash)decoded.displayKey='verified:'+version+':'+hash;
 }
 return decoded;
}
if(typeof self!=='undefined'&&typeof document==='undefined')self.onmessage=async({data:{id,payload}})=>{
 try{self.postMessage({id,result:await processDocument(payload,self.location.search)});}
 catch(e){self.postMessage({id,error:e.message||String(e),code:e.code});}
};
