import {readSculptLayers} from '../src/sculpt-studio.js';
export const defaultSculptLayers=()=>[{id:'base',name:'全体の形',visible:true,strength:1}];
export const pressureModes=['off','strength','radius','both'];
export function pressureSculptSettings(settings,event,mode){
 if(event.pointerType!=='pen'||mode==='off')return settings;
 const p=Math.max(.05,Math.min(1,Number.isFinite(event.pressure)?event.pressure:1));
 const result={...settings,strength:settings.strength*(mode==='strength'||mode==='both'?p:1),radius:Math.max(.1,settings.radius*(mode==='radius'||mode==='both'?Math.sqrt(p):1))};if(result.brush==='grab'&&result.delta){const length=Math.hypot(...result.delta),limit=result.radius*.5;if(length>limit)result.delta=result.delta.map(v=>v*limit/length);}return result;
}
export function readSculptPresets(value=[]){
 if(!Array.isArray(value)||value.length>20)throw Error('ブラシ設定は20個までです。');
 return value.map(p=>{const s=p?.settings;if(typeof p?.name!=='string'||!p.name.trim()||p.name.length>80||!s||!['inflate','deflate','smooth','smooth_preserve','restore','grab','flatten','pinch','spread','mask','unmask','crease','ridge','clay'].includes(s.brush)||!['soft','sharp','constant'].includes(s.falloff)||!['all','connected','visible','connected_visible'].includes(s.surface)||!pressureModes.includes(s.pressure)||typeof s.refine!=='boolean'||!Number.isFinite(s.radius)||s.radius<.1||s.radius>1000||!Number.isFinite(s.strength)||s.strength<.05||s.strength>1||!Number.isFinite(s.spacing)||s.spacing<.05||s.spacing>.5||!Number.isFinite(s.stabilize)||s.stabilize<0||s.stabilize>.8)throw Error('保存したブラシ設定が不正です。');return {name:p.name.trim(),settings:{brush:s.brush,radius:s.radius,strength:s.strength,falloff:s.falloff,surface:s.surface,pressure:s.pressure,refine:s.refine,spacing:s.spacing,stabilize:s.stabilize}};});
}
export function readSculptStudio(value){
 if(value===undefined)return undefined;
 const layers=readSculptLayers(value.layers);if(!layers||!layers.some(l=>l.id===value.activeLayer)||!pressureModes.includes(value.pressure)||typeof value.selectedRegion!=='string'||value.selectedRegion.length>80||typeof value.isolatedRegion!=='string'||value.isolatedRegion.length>80)throw Error('スカルプトの作業設定が不正です。');
 return {layers,activeLayer:value.activeLayer,pressure:value.pressure,selectedRegion:value.selectedRegion,isolatedRegion:value.isolatedRegion,presets:readSculptPresets(value.presets)};
}
