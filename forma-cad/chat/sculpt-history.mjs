import {readSculptLayers} from '../src/sculpt-studio.js';
export function readLayerState(value){const layers=readSculptLayers(value?.layers);if(!layers?.some(l=>l.id===value.activeLayer))throw Error('履歴のレイヤーが不正です。');return {layers,activeLayer:value.activeLayer};}
export function readSculptTimeline(value,groups){
 if(value===undefined)return groups.map(count=>({kind:'stroke',count}));
 if(!Array.isArray(value)||value.length>20000)throw Error('スカルプト履歴が不正です。');
 const result=value.map(e=>{if(e?.kind==='stroke'&&Number.isInteger(e.count)&&e.count>0)return {kind:'stroke',count:e.count};if(e?.kind==='layers')return {kind:'layers',before:readLayerState(e.before),after:readLayerState(e.after)};throw Error('スカルプト履歴が不正です。');});
 const counts=result.filter(e=>e.kind==='stroke').map(e=>e.count);if(JSON.stringify(counts)!==JSON.stringify(groups))throw Error('操作履歴とブラシの区切りが一致しません。');return result;
}
