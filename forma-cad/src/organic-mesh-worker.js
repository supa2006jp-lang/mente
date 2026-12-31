import {organicFileParts,prepareOrganicPart} from './organic-mesh-codec.js';

let parts;
self.onmessage=async({data})=>{
 try{
  if(data.open){
   parts=organicFileParts(data.open);
   postMessage({choices:parts.map(p=>p.display)});
  }else{
   const mesh=await prepareOrganicPart(parts?.[data.index],data.kind,data.kind!=='mesh',
    progress=>postMessage({index:data.index,progress}));
   postMessage({mesh,index:data.index});
  }
 }catch(e){postMessage({index:data.index,error:e.message||'立体を読み込めません。'});}
};
