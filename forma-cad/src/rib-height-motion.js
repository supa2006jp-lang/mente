export function linkedRibContacts(contacts,c){return contacts.filter(r=>r.target===c.target&&(r.plate??0)===(c.plate??0)&&r.side===c.side&&Math.abs(r.localHeight-c.localHeight)<.025);}
export function ribHeightMotion(contacts,c,raw){
 const linked=linkedRibContacts(contacts,c),layer=c.layerHeight>0?c.layerHeight:.1,height=Number((Math.round(raw/layer)*layer).toFixed(6));let reason='';
 if(!Number.isFinite(raw))reason='高さを数値で指定してください。';
 else if(linked.some(r=>r.heightLocked)&&Math.abs(height-c.localHeight)>.025)reason='この高さは固定されています。右クリックで固定を解除してください。';
 else if(height<=2)reason='底面から2 mmより上にしてください。';
 else if(Number.isFinite(c.maxHeight)&&height>=c.maxHeight)reason='部品の上端から2 mm以上離してください。';
 else if(contacts.some(r=>r.target===c.target&&(r.plate??0)===(c.plate??0)&&r.side===c.side&&Math.abs(r.localHeight-c.localHeight)>=.025&&Math.abs(r.localHeight-height)<3.5))reason='ほかの段から3.5 mm以上離してください。';
 return {height,delta:height-c.localHeight,linked:linked.length?linked:[c],ok:!reason,reason,layer};
}
