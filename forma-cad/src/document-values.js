// Conservative equality for the plain records in a FORMA project. Numeric
// precision, optional fields and typed array constructors are significant.
export function sameValue(a,b){
 if(Object.is(a,b))return true;
 if(!a||!b||typeof a!=='object'||typeof b!=='object')return false;
 if(Array.isArray(a)||Array.isArray(b)){
  if(!Array.isArray(a)||!Array.isArray(b)||a.length!==b.length)return false;
  for(let i=0;i<a.length;i++){
   if(a[i]===undefined&&(i in a)!==(i in b))return false;
   if(!Object.is(a[i],b[i])&&(typeof a[i]!=='object'||!sameValue(a[i],b[i])))return false;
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
 if(keys.length!==Object.keys(b).length)return false;
 for(const key of keys)if(!Object.hasOwn(b,key)||!sameValue(a[key],b[key]))return false;
 return true;
}
