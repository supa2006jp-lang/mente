import {makeVariants} from './organic-variants.js';

export async function variantGallery(host,ui,request,current,keep){
 const data=ui.read(),s=data.s;
 const list=document.createElement('div'),status=document.createElement('small');
 list.className='od-variants';host.replaceChildren(status,list);
 status.textContent='今の作品から6案を作っています…';
 let n=0;
 await makeVariants(s,shape=>ui.preview(shape,request.signal),current,row=>{
  n++;
  const card=document.createElement('button');
  card.setAttribute('type','button');card.dataset.proposal=String(row.index);
  if(row.error){
   card.disabled=true;card.textContent=row.name+'　'+row.error;
  }else{
   const canvas=document.createElement('canvas');canvas.width=canvas.height=248;
   ui.picture(canvas,row.mesh,row.spec,'front',row.motion);
   card.append(canvas,row.name);
   card.onclick=e=>{
    e.stopPropagation();
    if(!current()||ui.unavailable())return;
    ui.operation(next=>{
     for(const key of Object.keys(next))delete next[key];
     Object.assign(next,structuredClone(row.spec));
    },true);
   };
  }
  list.append(card);
  status.textContent=n<6?'比較中　'+n+' / 6':'絵を押して採用します。「ひとつ戻す」で元に戻せます。';
 },keep);
}
