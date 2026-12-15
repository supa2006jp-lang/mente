import {fitKeys} from './snap-lid-entry.js';
import {ridgeOptions,placementOptions,resolveRidge} from './snap-lid-ridge.js';
export const snapLidFields={bodyWall:['本体の壁厚 (mm)',4.2],lidWall:['蓋の壁厚 (mm)',2.4],floor:['底・天井の厚さ (mm)',2.4],insertion:['差し込み高さ (mm)',4],clearance:['差し込みのすき間 (mm)',.25],ridge:['本体の山の高さ (mm)',.4]};
export const coverKey=key=>'cover'+key[0].toUpperCase()+key.slice(1);
export const coverDefaults=Object.fromEntries(Object.entries(snapLidFields).map(([k,[,v]])=>[coverKey(k),v]));
export const coverSettings=s=>resolveRidge(Object.fromEntries([...Object.keys(snapLidFields),...ridgeOptions,...placementOptions,...fitKeys].filter(k=>s[coverKey(k)]!==undefined).map(k=>[k,s[coverKey(k)]])));
