import {utf8ByteLength,PROJECT_MAX_BYTES} from './project-limits.js';
const bytes=value=>utf8ByteLength(JSON.stringify(value??null));
export async function measureProjectSize(document,{current=()=>true,progress=()=>{}}={}){
 const features=document.features||[],rows=[];let featureBytes=0;
 for(let i=0;i<features.length;i++){
  if(!current())throw new DOMException('集計を中止しました','AbortError');
  const f=features[i],size=bytes(f);featureBytes+=size;rows.push({id:f.id,name:f.name||'工程 '+(i+1),bytes:size,outputs:(f.cadResult?.outputs||f.outputs||[]).length});progress(i+1,features.length);
  if(i%8===0)await new Promise(r=>setTimeout(r,0));
 }
 const total=bytes({...document,features:[]})+featureBytes+Math.max(0,features.length-1);
 return {bytes:total,limit:PROJECT_MAX_BYTES,ratio:total/PROJECT_MAX_BYTES,featureBytes,historyBytes:bytes(document.chatWorkspace?.versions||[]),imageBytes:bytes([document.preview,document.chatWorkspace?.design?.references,document.sculptDraft?.reference]),rows:rows.sort((a,b)=>b.bytes-a.bytes)};
}
