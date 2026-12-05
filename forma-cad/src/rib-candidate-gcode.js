import {RibGcodeMetadata} from './reinforcement-rib-gcode-metadata.js';
export function parseCandidateGcode(text){
 if(typeof text!=='string'||text.length>128*1024*1024)throw Error('通常のG-codeを128 MB以内で指定してください。');
 const lines=text.split(/\r?\n/),out={seconds:null,grams:null,millimeters:null,cubicMillimeters:null,source:'スライサー記録値'},warnings=[],metadata=new RibGcodeMetadata();let timePriority=0,printer=null;
 const numbers=s=>{const a=s.trim().split(/[,;]/).map(v=>Number(v.trim()));return a.length&&a.every(v=>Number.isFinite(v)&&v>=0)?a.reduce((x,y)=>x+y,0):null;};
 const duration=s=>{if(/^\s*\d+(?:\.\d+)?\s*$/.test(s))return Number(s);let n=0,matched=false;for(const m of s.matchAll(/(\d+(?:\.\d+)?)\s*(d|h|m|s)\b/gi)){matched=true;n+=Number(m[1])*({d:86400,h:3600,m:60,s:1}[m[2].toLowerCase()]);}return matched?n:null;};
 for(const raw of lines){if(!raw.trimStart().startsWith(';'))continue;const s=raw.trim();metadata.line(s.slice(1).trim());let m;if(m=s.match(/^;\s*printer_model\s*[:=]\s*(.{1,100})$/i))printer=m[1].trim();
  if(m=s.match(/(?:total estimated time|estimated printing time(?:\s*\(normal mode\))?)\s*[:=]\s*([^;]+)/i)){if(!/silent/i.test(s)){const value=duration(m[1]);if(value!==null){out.seconds=value;timePriority=3;}}}
  else if((m=s.match(/^;\s*TIME\s*:\s*(\d+(?:\.\d+)?)/i))&&timePriority<2){out.seconds=Number(m[1]);timePriority=2;}
  else if((m=s.match(/model printing time\s*[:=]\s*([^;]+)/i))&&timePriority<1){out.seconds=duration(m[1]);timePriority=1;}
  if(m=s.match(/(?:total\s+)?filament(?:\s+(?:used|weight))?\s*\[g\]\s*[:=]\s*([\d.,;\s]+)/i)){const n=numbers(m[1]);if(n!==null)out.grams=n;}
  if(m=s.match(/(?:total\s+)?filament(?:\s+(?:used|length))?\s*\[mm\]\s*[:=]\s*([\d.,;\s]+)/i)){const n=numbers(m[1]);if(n!==null)out.millimeters=n;}
  if(m=s.match(/filament used\s*:\s*([\d.]+)\s*(mm|m)\b/i))out.millimeters=Number(m[1])*(m[2].toLowerCase()==='m'?1000:1);
  if(m=s.match(/filament used\s*\[(mm3|cm3)\]\s*[:=]\s*([\d.,;\s]+)/i)){const n=numbers(m[2]);if(n!==null)out.cubicMillimeters=n*(m[1].toLowerCase()==='cm3'?1000:1);}
 }
 for(const k of ['seconds','grams','millimeters','cubicMillimeters'])if(out[k]!==null&&(!Number.isFinite(out[k])||out[k]<0))out[k]=null;
 if(Object.entries(out).filter(([k])=>k!=='source').every(([,v])=>v===null))throw Error('印刷時間・材料量の記録が見つかりません。スライサーが情報を付けた通常のG-codeを指定してください。');
 if(out.seconds===null)warnings.push('印刷時間の記録なし');if(out.grams===null&&out.millimeters===null&&out.cubicMillimeters===null)warnings.push('材料量の記録なし');const meta=metadata.finish();return {...out,warnings,conditions:{printer,material:meta.material,nozzleDiameter:meta.nozzleDiameter,layerHeight:meta.layerHeight,slicer:meta.slicer}};
}
export async function candidateGeometryKey(sourceKey,candidate){
 const {id,previewRib,layoutReviews,optimization,...input}=candidate.input;
 const data=JSON.stringify({schema:'rib-candidate-v4-routes-plates',sourceKey,input,placements:candidate.plan?.placements||candidate.result?.analysis.placements});const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(data));return [...new Uint8Array(hash)].map(v=>v.toString(16).padStart(2,'0')).join('');
}
export async function candidateExportIdentity(sourceKey,candidate){const key=await candidateGeometryKey(sourceKey,candidate);return candidate.exportIdentity?.key===key&&/^[a-f0-9]{24}$/.test(candidate.exportIdentity.token)?candidate.exportIdentity:{key,token:[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key+':'+candidate.id)))].map(v=>v.toString(16).padStart(2,'0')).join('').slice(0,24)};}
export async function candidateGcodeRecord(file,sourceKey,candidate,confirmed){
 if(!confirmed)throw Error('この候補を同じ印刷条件でスライスしたG-codeであることを確認してください。');if(file.size>128*1024*1024)throw Error('G-codeは128 MB以内にしてください。');
 const text=await file.text(),identity=await candidateExportIdentity(sourceKey,candidate),tokens=[...file.name.matchAll(/forma-candidate-([a-f0-9]{24})(?:[-_.]|$)/gi),...text.matchAll(/FORMA_CANDIDATE_ID\s*[:=]\s*([a-f0-9]{24})/gi)].map(m=>m[1].toLowerCase());if(tokens.some(t=>t!==identity.token))throw Error('G-codeの候補IDがこの案と異なります。対応する候補へ登録してください。');const {conditions,...metrics}=parseCandidateGcode(text),hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));return {key:await candidateGeometryKey(sourceKey,candidate),file:{name:file.name,size:file.size,sha256:[...new Uint8Array(hash)].map(v=>v.toString(16).padStart(2,'0')).join('')},metrics,conditions,identityMatched:tokens.length>0,candidateId:tokens.length?identity.token:null,confirmed:true,checkedAt:new Date().toISOString()};
}
export function gcodeSummary(r){if(!r)return 'G-code未登録';const m=r.metrics,parts=[];if(m.seconds!==null)parts.push(Math.floor(m.seconds/3600)+'時間 '+Math.round(m.seconds%3600/60)+'分');if(m.grams!==null)parts.push(m.grams.toFixed(2)+' g');if(m.millimeters!==null)parts.push((m.millimeters/1000).toFixed(2)+' m');if(m.cubicMillimeters!==null)parts.push((m.cubicMillimeters/1000).toFixed(2)+' cm³');return parts.join(' ／ ')+'（スライサー記録値）';}
