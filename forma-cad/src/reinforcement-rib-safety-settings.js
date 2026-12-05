import {applyContactSize} from './rib-contact-size.js';
export const ribSafetyDefaults={rootMinThickness:1.2,minBedArea:25,contactOverrides:[],manualContacts:null,columnOrigins:[],heightLocks:[]};
export function contactParameters(p,o){
 if(!o)return p;
 const q={...p,contactWidth:o.contactWidth??null,contactHeight:o.contactHeight??null,tabWidth:o.width,tabHeight:o.layers*p.layerHeight,removal:o.removal,cutOffset:o.cutOffset};
 q.freeNeck=q.removal==='cut'?Math.max(1.4,p.toolClearance):1.4;
 q.neckWidth=q.removal==='plain'?q.tabWidth:Math.max(p.lineWidth,q.tabWidth*.5);
 applyContactSize(q);
 if(q.tabHeight>3||q.tabHeight<.1)throw Error('個別接続の層数と積層ピッチは、厚さ0.1～3 mmに収めてください。');
 if(q.removal!=='plain'&&q.neckWidth>=q.tabWidth-.05)throw Error('個別接続のくびれには幅の余裕が必要です。横つなぎの幅を広げてください。');
 if(q.cutOffset+(q.removal==='plain'?0:q.removal==='snap'?.3:.42)>q.freeNeck-.05)throw Error('個別接続の切断位置が工具用の空間に収まりません。');
 return q;
}
export function ribSafetySettings(p){
 p.heightLocks??=[];const pins=new Set();if(!Array.isArray(p.heightLocks)||p.heightLocks.length>264)throw Error('固定する横つなぎは264本までです。');p.heightLocks=p.heightLocks.map(c=>{if(!c||![0,90,180,270].includes(c.direction)||!Number.isInteger(c.side)||c.side<0||c.side>3||!Number.isFinite(c.height)||c.height<=2||!Number.isFinite(c.tangent))throw Error('横つなぎの固定位置を確認してください。');const key=[c.direction,c.side,c.height.toFixed(3),c.tangent.toFixed(3)].join(':');if(pins.has(key))throw Error('横つなぎの固定位置が重複しています。');pins.add(key);return {direction:c.direction,side:c.side,height:c.height,tangent:c.tangent};});
 p.columnOrigins??=[];
 const originKeys=new Set();if(!Array.isArray(p.columnOrigins)||p.columnOrigins.length>264||p.columnOrigins.reduce((n,o)=>n+(o?.contacts?.length||0),0)>2048)throw Error('横つなぎの復元データを確認してください。');
 p.columnOrigins=p.columnOrigins.map(o=>{if(!o||![0,90,180,270].includes(o.direction)||!Number.isInteger(o.side)||o.side<0||o.side>3||!Number.isFinite(o.tangent)||!Array.isArray(o.contacts)||!o.contacts.length)throw Error('横つなぎの復元データを確認してください。');const key=[o.direction,o.side,o.tangent.toFixed(3)].join(':');if(originKeys.has(key))throw Error('列の復元データが重複しています。');originKeys.add(key);const contacts=ribSafetySettings({...p,columnOrigins:[],heightLocks:[],manualContacts:null,contactOverrides:o.contacts}).contactOverrides;if(contacts.some(c=>c.direction!==o.direction||c.side!==o.side||Math.abs(c.tangent-o.tangent)>.025))throw Error('復元する列の位置が一致しません。');return {direction:o.direction,side:o.side,tangent:o.tangent,contacts:contacts.map((c,i)=>({...c,...(Number.isFinite(o.contacts[i].surface)?{surface:o.contacts[i].surface}:{}),...(Number.isFinite(o.contacts[i].span)&&o.contacts[i].span>0?{span:o.contacts[i].span}:{})}))};});
 for(const [key,min,max]of [['rootMinThickness',.2,10],['minBedArea',1,5000]])if(!Number.isFinite(p[key])||p[key]<min||p[key]>max)throw Error('確認基準を見直してください：'+key+'（'+min+'～'+max+'）');
 if(!Array.isArray(p.contactOverrides)||p.contactOverrides.length>264)throw Error('横つなぎの個別設定は264件までです。');
 if(p.manualContacts!=null){if(!Array.isArray(p.manualContacts)||!p.manualContacts.length||p.manualContacts.length>264)throw Error('横つなぎの個別配置は1～264本です。');const seen=new Set();p.manualContacts=p.manualContacts.map(c=>{if(!c||!Number.isInteger(c.side)||c.side<0||c.side>3||!Number.isFinite(c.height)||c.height<=2||!Number.isFinite(c.tangent))throw Error('横つなぎの個別配置を確認してください。');const key=[c.side,c.height.toFixed(3),c.tangent.toFixed(3)].join(':');if(seen.has(key))throw Error('横つなぎの個別配置が重複しています。');seen.add(key);if(c.surface!==undefined&&!Number.isFinite(c.surface))throw Error('接続する面の位置を確認してください。');return {side:c.side,height:c.height,tangent:c.tangent,...(c.surface!==undefined?{surface:c.surface}:{})};});}
 const keys=new Set();p.contactOverrides=p.contactOverrides.map(o=>{
  if(!o||!Number.isInteger(o.side)||o.side<0||o.side>3||![0,90,180,270].includes(o.direction)||!Number.isFinite(o.height)||o.height<=2||!Number.isFinite(o.tangent)||!Number.isFinite(o.width)||o.width<.3||o.width>6||!Number.isInteger(o.layers)||o.layers<1||o.layers>12||!['plain','snap','cut'].includes(o.removal)||!Number.isFinite(o.cutOffset)||o.cutOffset<.5||o.cutOffset>5)throw Error('横つなぎの個別設定の位置・幅・層数・切断位置を確認してください。');
  const key=[o.direction,o.side,o.height.toFixed(3),o.tangent.toFixed(3)].join(':');if(keys.has(key))throw Error('同じ横つなぎの個別設定が重複しています。');keys.add(key);
  const value=Object.fromEntries(['direction','side','height','tangent','width','layers','removal','cutOffset','contactWidth','contactHeight'].filter(k=>o[k]!==undefined).map(k=>[k,o[k]]));contactParameters(p,value);return value;
 });return p;
}
export function contactOverride(p,side,height,tangent){return p.contactOverrides.find(o=>o.direction===p.direction&&o.side===side&&Math.abs(o.height-height)<.025&&Math.abs(o.tangent-tangent)<.025);}
