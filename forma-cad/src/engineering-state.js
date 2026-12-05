import {readDimensionRules} from './dimension-rules.js';
import {readMachiningRecipe} from './machining-recipes.js';
export function readEngineeringState(value={}){value??={};if(typeof value!=='object'||Array.isArray(value))throw Error('設計設定の保存データが不正です。');const recipes=value.recipes??[];if(!Array.isArray(recipes)||recipes.length>30)throw Error('加工手順は30件までです。');const result={version:1,dimensionRules:readDimensionRules(value.dimensionRules??{}),recipes:recipes.map(readMachiningRecipe)};if(new Set(result.recipes.map(r=>r.id)).size!==recipes.length)throw Error('加工手順の識別子が重複しています。');return result;}
let data=readEngineeringState(),revision=0,epoch=0;
export const engineeringState=()=>structuredClone(data),engineeringRevision=()=>revision,engineeringEpoch=()=>epoch;
function announce(restoring){globalThis.dispatchEvent?.(new CustomEvent('forma-engineering-settings',{detail:{restoring}}));}
export function restoreEngineeringState(value){data=readEngineeringState(value);revision++;epoch++;announce(true);}
export function changeEngineeringState(fn){const next=readEngineeringState(fn(engineeringState()));if(JSON.stringify(data)===JSON.stringify(next))return;data=next;revision++;announce(false);}
export const dimensionRules=()=>structuredClone(data.dimensionRules);
export const setDimensionRules=rules=>changeEngineeringState(s=>({...s,dimensionRules:rules}));
