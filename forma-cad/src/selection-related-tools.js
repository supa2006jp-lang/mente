import {cornersOf,adjacentSelection} from './selection-neighbors.js';
import {rimChoices} from './selection-rims.js';
import {sameFaces} from './selection-similar.js';
import {detectRuns,spacedHits} from './selection-spacing.js';
import {itemKey} from './selection-derived.js';

const rimLabels={entry:'穴の入口',exit:'貫通穴の出口',both:'入口と出口',seat:'座ぐりの段',bottom:'止まり穴の底'};
const count=(kind,n)=>n+(kind==='edge'?'本':'面');
const signature=hits=>hits.map(h=>itemKey('face',h)).sort().join('|');

// Build the optional operations only when requested. In particular, do not
// compute outlines or adjacency on a mouse move, or on every selection.
export function relatedTools(api,section,{button,hover,apply,fail}){
 const box=section.querySelector('div');
 let previous;
 function populate({kind,hits}){
  const single=hits.length===1,face=kind==='face',one=single&&['body','edge','face'].includes(kind);
  section.hidden=!one&&!face;
  box.replaceChildren();
  if(section.hidden||!section.open)return;
  try{
   let current;
   function group(title){
    const p=document.createElement('p');p.textContent=title;
    current=document.createElement('div');current.className='pick-more';
    box.append(p,current);
   }
   function pick(key,label,target,result,stay=false,before){
    const b=button(label+'（'+count(target,result.length)+'）',()=>{before?.();void apply(target,result,stay);});
    b.dataset.scopePick=key;hover(b,target,()=>result);current.append(b);
   }
   if(face){
    const larger=adjacentSelection(hits,true);
    const back=previous&&previous.revision===api.getFeatures()&&previous.key===signature(hits);
    const smaller=back?previous.hits:adjacentSelection(hits,false);
    if(larger.length>hits.length||smaller.length&&smaller.length<hits.length){
     group('隣の面まで、ひと回りずつ変更');
     if(larger.length>hits.length)pick('grow','広げる','face',larger,true,()=>{
      previous={hits,key:signature(larger),revision:api.getFeatures(),prev:back?previous:null};
     });
     if(smaller.length&&smaller.length<hits.length)pick('shrink','縮める','face',smaller,true,()=>{previous=back?previous.prev:null;});
    }
   }
   if(one){
    const h=hits[0],mesh=kind==='body'?api.meshes.get(h):h.mesh||h.object;
    if(!mesh?.visible||!api.allowed(mesh.userData.bodyId))return;
    const rims=rimChoices(mesh,api.getFeatures(),kind,h);
    if(Object.keys(rims).length){
     group('穴の縁を選ぶ');
     for(const [id,list] of Object.entries(rims))pick(id,rimLabels[id],'edge',list);
    }
    const {convex,concave}=cornersOf(mesh,face?h:null);
    if(convex.length||concave.length){
     group(face?'この面の角を選ぶ':'この部品の角を選ぶ');
     if(convex.length)pick('convex','出っ張った角','edge',convex);
     if(concave.length)pick('concave','へこんだ角','edge',concave);
    }
    const similar=face?sameFaces(h):null;
    if(similar?.length>1){
     group('向きが違っても輪郭・穴の位置が同じ面');
     pick('same','同じ形の面','face',similar);
    }
    if(kind!=='body'){
     const runs=detectRuns(kind,h,similar);
     if(runs.length)pattern(kind,runs);
    }
   }
   if(!box.childElementCount)box.textContent='この選択からまとめられる箇所はありません。';
  }catch(e){fail(e);}
 }
 function pattern(kind,runs){
  const form=document.createElement('div');
  form.innerHTML=`<p>等間隔に並んだ部分を選ぶ</p>
  <label>並び<select id="selection-run"></select></label>
  <label>選ぶ間隔<input type="number" min="1" step="1" value="1" id="selection-step"></label>
  <p>最初に選んだ位置から、1 ですべて、2 で 1 つおき、3 で 2 つおきです。</p>`;
  const list=form.querySelector('select'),step=form.querySelector('input');
  for(const [i,run] of runs.entries())list.add(new Option(run.title,''+i));
  let next;
  const b=button('',()=>{if(next.length>1)void apply(kind,next);});
  b.dataset.scopePick='pattern';hover(b,kind,()=>next);
  function update(){
   const run=runs[list.selectedIndex];
   step.max=String(run.hits.length-1);next=spacedHits(run,step.valueAsNumber);
   b.textContent=next.length>1?'等間隔で選択（'+count(kind,next.length)+'）':'ほかの箇所も含む間隔を指定';
   b.disabled=next.length<2;
  }
  list.onchange=step.oninput=update;update();form.append(b);box.append(form);
 }
 return {populate,clear(){previous=null;}};
}
