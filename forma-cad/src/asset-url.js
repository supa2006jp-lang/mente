// Shared chunks have a hashed name instead of the entry module's ?v= suffix.
// Workers, PDF and export metadata must still use the entry module's version.
export function releaseSearch(source=import.meta.url,doc=globalThis.document){
 const url=new URL(source);
 if(url.search)return url.search;
 const script=doc?.querySelector?.('script[src^="app.js?"],script[src*="/app.js?"]');
 return script?.src?new URL(script.src,source).search:'';
}
export function assetUrl(name,source=import.meta.url){
 const url=new URL(name,source);
 url.search=releaseSearch(source);
 return url;
}
