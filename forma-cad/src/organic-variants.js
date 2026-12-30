import {canDress,canRemodel,setOption} from './organic-wardrobe.js';
import {organicProfile} from './organic-profile.js';
import {changeFace,faceState} from './organic-face.js';
import {stylize} from './organic-mix.js';
import {fitPreview,lockInfo} from './organic-size-lock.js';

export const variations=[
 ['まんまる',42,{cheek:88,brow:32,chin:21,snout:-42},1.06],
 ['あどけない',95,{cheek:60,brow:68,chin:-44,snout:-65},1.17],
 ['すらり',-94,{cheek:-30,brow:-20,chin:21,snout:20},.96],
 ['おっとり',24,{cheek:52,chin:34,brow:-8,snout:38},.91],
 ['きりっと',-35,{cheek:-52,brow:-44,chin:10,snout:67},1.03],
 ['ふっくら',62,{cheek:82,brow:49,chin:55,snout:24},1.1]
];
// Generate independent candidates. The editable starting model, including
// its body reference, finish layers and saved slots, is not a scratch pad.
export const keepChoices={all:'顔と体型を変える',face:'顔を固定して、体型だけ',body:'体型を固定して、顔だけ',eyes:'目の大きさを固定'};
export function variant(s,index,keep='all'){
 if(!Object.hasOwn(keepChoices,keep))throw Error('固定する部位を選び直してください。');
 if(!canDress(s)||!canRemodel(s)||!variations[index])throw Error('分割前の動物を選んでください。');
 const [,style,details,eye]=variations[index],copy=structuredClone(s);
 if(keep!=='body')stylize(copy,style,keep!=='all');
 if(keep==='face')return copy;
 for(const [k,v] of Object.entries(details))setOption(copy,k,v);
 if(keep!=='eyes')for(const a of faceState(copy).eyes){
  const size=a.q.size||a.q.width;
  if(size)changeFace(copy,null,'size',Math.max(.6,Math.min(copy.blobs[1][3]*.19,size*eye)),a.key);
 }
 organicProfile(copy);
 return copy;
}
export async function makeVariants(s,preview,current,receive,keep='all'){
 for(const [index,[name]] of variations.entries()){
  if(!current())break;
  try{
   let copy=variant(s,index,keep),data=await preview(copy);
   if(!current())break;
   if(lockInfo(copy)){
    const fitted=await fitPreview(copy,data,preview,current);
    if(fitted.error>.05)throw Error('指定の高さを調整してください。');
    copy=fitted.s;data=fitted.data;
   }
   if(current())receive({name:keep==='body'?['丸ほお','大きな目','すっきり','長めの鼻','きりっと','ふっくら'][index]:name,index,spec:copy,mesh:data.outputs[0],motion:data.info?.inkMotion});
  }catch(e){
   if(!current()||e.name==='AbortError')break;
   receive({name,index,error:e.message||'形を確認してください。'});
  }
 }
}
