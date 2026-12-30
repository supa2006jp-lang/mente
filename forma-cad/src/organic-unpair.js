import {mirrorRow,mirrorVector} from './organic-shapes.js';
import {chosen,newBundle} from './organic-parts.js';
import {surfaceCopies,attachLayer} from './organic-follow.js';
import {organicProfile} from './organic-profile.js';
import {colorRegions} from './organic-regions.js';
import {duplicateBranch} from './organic-rig.js';
import {tangent} from './organic-motif.js';

// A reflection reverses handedness. Keep the local vertical on asymmetric
// features (ears, brows, outlines) by negating the reflected right vector.
export function reflectedItem(s,q){
 const copy=structuredClone(q.path?surfaceCopies(s,{...q,mirror:true})[1]:q);
 if(!q.path){
  copy.center=mirrorRow(s,q.center);
  if(q.normal){
   const {n,u}=tangent(q.normal,q.right);
   copy.normal=mirrorVector(s,n).toArray();
   copy.right=mirrorVector(s,u).negate().toArray();
   if(q.loop)copy.loop=q.loop.map(([x,y])=>[-x,y]).reverse();
   if(q.motif)copy.flipX=!q.flipX;
  }
 }
 delete copy.pins;copy.mirror=false;
 return copy;
}
export function unpair(s,t){
 const selected=chosen(s,t),bundles=new Set(selected.map(a=>a.p.bundle).filter(Boolean));
 const entries=chosen(s,{partKeys:[...new Set([...(t.partKeys||[]),...['regions','motifs','surface','cuts','branches'].flatMap(k=>
  (s[k]||[]).flatMap((p,i)=>bundles.has(p.bundle)?[k+'.'+i]:[]))])]})
  .filter(a=>a.p.mirror||a.k==='branches'&&a.p.mirror==null&&s.symmetric);
 if(!entries.length)throw Error('左右が連動している部位を選んでください。');
 if(entries.some(a=>a.q.detached))throw Error('追従を直してから左右を分けてください。');
 for(const [k,limit] of Object.entries({regions:12,motifs:24,cuts:24,surface:96,branches:8}))
  if((s[k]?.length||0)+entries.filter(a=>a.k===k).length>limit)throw Error('左右を分けると項目の上限を超えます。別の部位を減らしてください。');
 const pairs=[],groups=new Map();
 for(const a of entries.sort((a,b)=>Number(a.k!=='branches')-Number(b.k!=='branches'))){
  const {p,q,k}=a,i=s[k].length;
  let twin;
  if(k==='branches'){
   duplicateBranch(s,{kind:'branch'+a.i,i:0},true);
   twin=s[k][i];twin.name=p.name;
  }else{
   twin=reflectedItem(s,q);
   if(k==='regions'){
    twin.id=Math.max(0,s.regionSerial||0,...s.regions.map(o=>o.id))+1;s.regionSerial=twin.id;
    for(const stroke of s.surface||[])if(stroke.dragInks?.includes(p.id)){
     const valid=stroke.dragInks.filter(id=>s.regions.some(o=>o.id===id));
     stroke.dragInks=[...new Set([...valid,twin.id])];
    }
   }
   p.mirror=false;
   attachLayer(organicProfile(s),twin);
   s[k].push(twin);
  }
  const name=String(a.name).slice(0,41);
  p.name=name+'（元側）';twin.name=name+'（反対側）';
  p.solo=twin.solo=true;
  if(p.bundle){
   if(!groups.has(p.bundle))groups.set(p.bundle,newBundle(s));
   twin.bundle=groups.get(p.bundle);
   const label=String(p.bundleName||name).slice(0,32);
   twin.bundleName=label+'（反対側）';p.bundleName=label+'（元側）';
  }
  pairs.push([a.key,k+'.'+i]);
 }
 organicProfile(s);colorRegions(s,true);
 t.partKeys=pairs.map(v=>v[t.flipPick?1:0]);t.picked=t.partKeys[0];t.flipPick=false;
 t.partTitle=chosen(s,t)[0]?.name||'';
 return pairs;
}
