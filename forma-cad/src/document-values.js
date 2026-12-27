// Conservative equality for the plain records in a FORMA project. Numeric
// precision, optional fields and typed array constructors are significant.
export function sameValue(a,b,ignoreKey){
 if(Object.is(a,b))return true;
 if(!a||!b||typeof a!=='object'||typeof b!=='object')return false;
 if(Array.isArray(a)||Array.isArray(b)){
  if(!Array.isArray(a)||!Array.isArray(b)||a.length!==b.length)return false;
  for(let i=0;i<a.length;i++){
   if(a[i]===undefined&&(i in a)!==(i in b))return false;
   if(!Object.is(a[i],b[i])&&(typeof a[i]!=='object'||!sameValue(a[i],b[i],ignoreKey)))return false;
  }
  return true;
 }
 if(ArrayBuffer.isView(a)||ArrayBuffer.isView(b)){
  if(!ArrayBuffer.isView(a)||!ArrayBuffer.isView(b)||a.constructor!==b.constructor||a.length==null||a.length!==b.length)return false;
  for(let i=0;i<a.length;i++)if(!Object.is(a[i],b[i]))return false;
  return true;
 }
 const proto=Object.getPrototypeOf(a);
 if(proto!==Object.getPrototypeOf(b)||proto!==Object.prototype&&proto!==null)return false;
 const keys=Object.keys(a);
 const ignored=value=>ignoreKey!==undefined&&Object.hasOwn(value,ignoreKey)?1:0;
 if(keys.length-ignored(a)!==Object.keys(b).length-ignored(b))return false;
 for(const key of keys)if(key!==ignoreKey&&(!Object.hasOwn(b,key)||!sameValue(a[key],b[key],ignoreKey)))return false;
 return true;
}
