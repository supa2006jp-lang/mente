import {readNamedDimensions} from './named-dimensions.js';
import {evaluateDimensionExpression,normalizeDimensionExpression} from './dimension-expression.js';
export function readDimensionRules(value={}){
 if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).length>64)throw Error('寸法の式の保存データが不正です。');
 const result=Object.create(null);for(const [name,expression]of Object.entries(value)){readNamedDimensions({[name]:0});if(typeof expression!=='string'||!expression.trim()||expression.length>256)throw Error('寸法「'+name+'」の式を確認してください。');result[name]=normalizeDimensionExpression(expression).trim().replace(/^=/,'').trim();}return result;
}
export function resolveDimensionRules(values,rules={}){
 const base=readNamedDimensions(values),clean=readDimensionRules(rules),resolved=Object.create(null),visiting=[];
 for(const name of Object.keys(clean))if(!Object.hasOwn(base,name))throw Error('式のある寸法「'+name+'」がありません。');
 const visit=name=>{if(Object.hasOwn(resolved,name))return resolved[name];if(visiting.includes(name))throw Error('寸法の式が循環しています：'+[...visiting,name].join(' → '));if(!Object.hasOwn(base,name))throw Error('寸法「'+name+'」が見つかりません。');visiting.push(name);let value=base[name];if(Object.hasOwn(clean,name)){const variables=Object.create(null);for(const key of Object.keys(base))Object.defineProperty(variables,key,{get:()=>visit(key),enumerable:true});try{value=evaluateDimensionExpression(clean[name],variables);}catch(e){throw Error('「'+name+'」：'+e.message);}}visiting.pop();resolved[name]=Number(value.toPrecision(15));return resolved[name];};
 for(const name of Object.keys(base))visit(name);return readNamedDimensions(Object.fromEntries(Object.keys(base).map(name=>[name,resolved[name]])));
}
export function definitionsFromRows(rows){const values=Object.create(null),rules=Object.create(null);for(const [name,input]of rows){if(Object.hasOwn(values,name))throw Error('同じ寸法名が複数あります。');const value=String(input).trim();if(!value)throw Error('寸法値または式を入力してください。');if(value.startsWith('=')){values[name]=0;rules[name]=value.slice(1);}else{values[name]=evaluateDimensionExpression(value);}}return {values:resolveDimensionRules(values,rules),rules:readDimensionRules(rules)};}
