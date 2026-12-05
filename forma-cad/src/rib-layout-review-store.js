import {layoutResumeKey} from './rib-layout-resume-store.js';
import {layoutContactRows} from './rib-layout-contact-edits.js';
export const LAYOUT_REVIEW_VERSION=1;
export function layoutGeometrySpec(input){const {layoutReviews,id,previewRib,...spec}=input;return spec;}
export async function layoutReviewKey(history,input,analysis,profile){return layoutResumeKey({version:LAYOUT_REVIEW_VERSION,history,spec:layoutGeometrySpec(input),placements:analysis.placements,contacts:layoutContactRows(analysis),profile});}
const select=(v,keys)=>Object.fromEntries(keys.filter(k=>v?.[k]!==undefined).map(k=>[k,v[k]]));
export function compactLayoutReview(r){
 if(!r||!Number.isInteger(r.plate)||r.plate<0||r.plate>=60||typeof r.key!=='string'||!/^[a-f0-9]{64}$/.test(r.key)||!Array.isArray(r.result?.contacts)||r.result.contacts.length>2400)return null;
 const vec=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);if(r.result.contacts.some(c=>!c||!vec(c.point)||typeof c.target!=='string'||typeof c.contactId!=='string'||c.connection?.bounds&&(!Array.isArray(c.connection.bounds)||c.connection.bounds.length!==2||!c.connection.bounds.every(vec))))return null;if(!Array.isArray(r.result.warnings)||r.result.warnings.some(v=>typeof v!=='string')||r.result.warnings.length>1000)return null;
 const options=select(r.options,['offset','rotation','head','extrusionMode','confirmed']),file=select(r.file,['name','size','lastModified']);
 if(!Array.isArray(options.offset)||options.offset.length!==3||!options.offset.every(Number.isFinite)||!Number.isFinite(options.rotation)||typeof file.name!=='string'||file.name.length>512||!Number.isFinite(file.size)||typeof r.result.confirmed!=='boolean'||typeof r.result.complete!=='boolean')return null;
 const result={...select(r.result,['summary','head','lines','total','bounds','layers','confirmed','complete','warnings']),contacts:r.result.contacts.map(c=>select(c,['target','contactId','point','status','segments','layers','widths','heights','connection']))};
 if(result.head?.conflicts)result.head={...result.head,conflicts:result.head.conflicts.slice(0,200)};
 const out={plate:r.plate,key:r.key,invalidated:!!r.invalidated,options,file,checkedAt:String(r.checkedAt||'').slice(0,80),result};
 // Keep summaries only: never serialize the G-code itself or its preview paths.
 const text=JSON.stringify(out);if(text.length>2*1024*1024)return null;return JSON.parse(text);
}
export function readLayoutReviews(value){if(!value||value.version!==LAYOUT_REVIEW_VERSION||!Array.isArray(value.reviews)||value.reviews.length>60)return [];const out=[],seen=new Set();let bytes=0;for(const row of value.reviews){const r=compactLayoutReview(row);if(!r||seen.has(r.plate))continue;bytes+=JSON.stringify(r).length;if(bytes>8*1024*1024)break;seen.add(r.plate);out.push(r);}return out;}
export function saveLayoutReviews(reviews){return {version:LAYOUT_REVIEW_VERSION,reviews:readLayoutReviews({version:LAYOUT_REVIEW_VERSION,reviews})};}
export function layoutReviewStatus(review,key){
 if(!review)return {label:'未検査',current:false,connected:0,disconnected:0,unknown:0};
 const current=review.key===key&&!review.invalidated,rows=review.result.contacts,confirmed=review.result.confirmed&&review.result.complete;
 const connected=current&&confirmed?rows.filter(c=>c.connection?.status==='connected').length:0,disconnected=current&&confirmed?rows.filter(c=>c.connection?.status==='disconnected').length:0,unknown=rows.length-connected-disconnected;
 return {label:!current?'再検査が必要':!review.result.confirmed?'位置未確認':!review.result.complete?'未対応命令あり':disconnected?'途切れあり':unknown?'未確認あり':'確認範囲で連続',current,connected,disconnected,unknown};
}
export function validateGcodeBatch(rows,plates){const used=new Set();if(!rows.length||rows.length>60)throw Error('G-codeを1～60ファイル選んでください。');for(const r of rows){if(!plates.includes(r.plate))throw Error('各ファイルのプレートを指定してください。');if(used.has(r.plate))throw Error('同じプレートへの割り当てが重複しています。');used.add(r.plate);if(!r.file||r.file.size>256*1024*1024)throw Error('各G-codeは256 MB以内にしてください。');if(!r.options.offset.every(Number.isFinite)||!Number.isFinite(r.options.rotation))throw Error('各ファイルの座標補正を確認してください。');}return rows;}
