const KEY='forma-rib-last-pitch-v1';
export const validRibPitch=value=>Number.isFinite(value)&&value>=8&&value<=50;
export function rememberedRibPitch(storage=globalThis.localStorage){try{const value=JSON.parse(storage?.getItem(KEY)||'null');return validRibPitch(value)?value:19;}catch{return 19;}}
export function rememberRibPitch(value,storage=globalThis.localStorage){if(!validRibPitch(value))return false;try{storage?.setItem(KEY,JSON.stringify(value));return !!storage;}catch{return false;}}
