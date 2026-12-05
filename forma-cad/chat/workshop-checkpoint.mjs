import {workshopSource} from './workshop-reuse.mjs';
export async function workshopRequestKey(document,message,settings){const data=new TextEncoder().encode(JSON.stringify([{features:document.features,namedDimensions:document.namedDimensions||{}},message,settings]));return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),n=>n.toString(16).padStart(2,'0')).join('');}
export function readWorkshopCheckpoint(value){
 if(value==null)return null;
 if(value.version!==1||typeof value.key!=='string'||!/^[a-f0-9]{64}$/.test(value.key)||typeof value.message!=='string'||value.message.length>6000||typeof value.token!=='string'||value.token.length>80||!value.design?.parts?.length||value.design.parts.length>150||!Array.isArray(value.generated)||value.generated.length>150||!Number.isInteger(value.round)||value.round<1||value.round>10||!Array.isArray(value.reports)||!Array.isArray(value.pending))throw Error('AI生成の途中データが不正です。');
 if(value.source&&(!value.source.bodies||typeof value.source.bodies!=='object'||!/^[a-f0-9]{64}$/.test(value.source.dimensions)||Object.values(value.source.bodies).some(v=>typeof v!=='string'||!/^[a-f0-9]{64}$/.test(v))))throw Error('AIの再利用記録が不正です。');
 if(value.userChanges!==undefined&&(!Array.isArray(value.userChanges)||value.userChanges.length>60||value.userChanges.some(c=>!value.design.parts.some(p=>p.key===c.key)||typeof c.change!=='string'||!c.change.trim()||c.change.length>1600)))throw Error('途中の修正指示が不正です。');
 const keys=new Set();for(const [key,part]of value.generated){if(typeof key!=='string'||keys.has(key)||typeof part?.code!=='string'||part.code.length>45000||!Array.isArray(part.bodies)||part.bodies.length>100)throw Error('AI生成の部品データが不正です。');keys.add(key);for(const b of part.bodies){if(!Array.isArray(b.vertices)||b.vertices.length>3000000||b.vertices.length%3||b.vertices.some(v=>!Number.isFinite(v))||!Array.isArray(b.triangles)||b.triangles.length>3000000||b.triangles.length%3||b.triangles.some(v=>!Number.isInteger(v)||v<0||v>=b.vertices.length/3)||!Array.isArray(b.normals)||b.normals.length!==b.vertices.length||b.normals.some(v=>!Number.isFinite(v)))throw Error('AI生成の形状データが不正です。');}}
 return {...value,generated:value.generated};
}

export async function portableWorkshopCheckpoint(workspace,before,after){
 const cp=workspace?.workshopDraft;if(!cp?.requestSettings||before.features===after.features)return workspace;
 if(cp.key!==await workshopRequestKey(before,cp.message,cp.requestSettings))return workspace;
 return {...workspace,workshopDraft:{...cp,key:await workshopRequestKey(after,cp.message,cp.requestSettings),source:await workshopSource(after)}};
}
