// Optional millimetre values refer to the rectangle touching the part, not the wider shoulder.
export function applyContactSize(p){
 for(const [key,min,max]of [['contactWidth',.3,3],['contactHeight',.1,3]]){
  if(p[key]==null)continue;
  if(!Number.isFinite(p[key])||p[key]<min||p[key]>max)throw Error('接触部の'+(key==='contactWidth'?'幅':'厚さ')+'を '+min+'～'+max+' mmで指定してください。');
 }
 if(p.contactHeight!=null)p.tabHeight=p.contactHeight;
 if(p.contactWidth!=null){p.neckWidth=p.contactWidth;p.tabWidth=p.removal==='plain'?p.contactWidth:Math.max(p.tabWidth,p.contactWidth+Math.max(.1,p.lineWidth/2));}
 return p;
}
