const KEY='forma-rib-foot-extension-v1';
const valid=p=>p&&typeof p.extendFeet==='boolean'&&Number.isFinite(p.footExtensionLength)&&p.footExtensionLength>=1&&p.footExtensionLength<=30;
export function rememberedRibFoot(storage=globalThis.localStorage){try{const p=JSON.parse(storage?.getItem(KEY)||'null');if(valid(p))return {extendFeet:p.extendFeet,footEconomy:p.footEconomy===true,footExtensionLength:p.footExtensionLength};}catch{}return {extendFeet:false,footEconomy:false,footExtensionLength:10};}
export function rememberRibFoot(p,storage=globalThis.localStorage){if(!valid(p))return false;try{storage?.setItem(KEY,JSON.stringify({extendFeet:p.extendFeet,footEconomy:p.footEconomy===true,footExtensionLength:p.footExtensionLength}));return !!storage;}catch{return false;}}
