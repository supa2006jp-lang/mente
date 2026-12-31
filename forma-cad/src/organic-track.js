import {pathSamples} from './organic-profile.js';
import {mirrorRow,onPlane} from './organic-shapes.js';
import {currentRow,rowsOf,structural,partner,keyOf,bindRoots,fixed,changeRow,rounded,resized,limit} from './organic-edit.js';

const xyzDistance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
export function trackStats(s,kind='points'){
 const formula=kind==='points'&&s.equations;
 const pts=rowsOf(s,kind);
 if(kind==='blobs'||!formula&&!(pts?.length>=2))throw Error('中心線か枝の点を選んでください。');
 const path=pathSamples(formula?s:{points:pts,roundness:s.roundness});
 const lengths=[0];
 for(let i=1;i<path.length;i++)lengths.push(lengths.at(-1)+xyzDistance(path[i-1],path[i]));
 const length=lengths.at(-1);
 if(!(length>=.01))throw Error('中心線の長さが不足しています。');
 const stations=formula?[]:pts.map((p,i)=>lengths[Math.round(i*(path.length-1)/(pts.length-1))]/length);
 return {path,pts,stations,length,lengths,paired:!formula&&partner(s,{kind,i:0})>0};
}

function sampleAt({lengths,path,length},t){
 const d=limit(t,0,1)*length;
 let i=1;
 while(i<lengths.length-1&&lengths[i]<d)i++;
 const f=(d-lengths[i-1])/(lengths[i]-lengths[i-1]||1);
 return path[i].map((v,k)=>rounded(v*f+path[i-1][k]*(1-f)));
}

// Map mandatory knots to ordered indices. Work only on one half for a
// mirrored track and explicitly retain any existing lock or branch anchor.
export function redistribute(s,h,count){
 if(!Number.isInteger(count)||count<2||count>32)throw Error('点の数は2〜32個の整数で指定してください。');
 const kind=h?.kind||'points',info=trackStats(s,kind),{pts,paired,stations}=info;
 const formula=kind==='points'&&s.equations;
 const n=pts.length,must=new Set(),onCenter=kind==='points'&&s.symmetric&&!paired&&!formula;
 if(!formula){
  must.add(0);must.add(n-1);
  for(let i=0;i<n;i++)if(fixed(s,{kind,i})||s.pointSections?.[kind+'.'+i]||s.branches?.some(b=>[b.anchor,b.endAnchor].some(a=>a?.kind===kind&&a.i===i))){
   must.add(i);
   if(paired)must.add(n-1-i);
  }
 }
 if(paired&&must.has((n-1)/2)&&count%2===0)throw Error('中央の固定点や枝を残すには奇数の点数を指定してください。');
 if(must.size>count)throw Error('両端、固定点、個別断面と枝の接続点を残すため、点数を増やしてください。');
 const last=count-1;
 const slots=new Map();
 const sorted=[...must].sort((a,b)=>a-b);
 let low=0;
 const left=paired?sorted.filter(i=>i<(n-1)/2):sorted;
 if(paired&&left.length>Math.floor(count/2))throw Error('左右対称の固定点を残すには点の数を増やしてください。');
 left.forEach((i,j)=>{
  const high=(paired?Math.floor(count/2):count)-left.length+j;
  const k=limit(Math.round(stations[i]*last),low,high);
  slots.set(k,i);low=k+1;
  if(paired)slots.set(last-k,n-1-i);
 });
 if(paired&&must.has((n-1)/2))slots.set(last/2,(n-1)/2);
 const keys=[...slots.keys()].sort((a,b)=>a-b);
 const result=[];
 for(let i=0;i<count;i++){
  if(slots.has(i)){result.push(pts[slots.get(i)]);continue;}
  if(paired&&i>last/2){result.push(mirrorRow(s,result[last-i]));continue;}
  let t=i/last;
  if(keys.length){
   const j=keys.findIndex(k=>k>i),a=keys[j-1],b=keys[j];
   const u=stations[slots.get(a)],v=stations[slots.get(b)];
   t=u+(v-u)*(i-a)/(b-a);
  }
  const p=sampleAt(info,t);
  result.push(onCenter||paired&&i===last/2?onPlane(s,p):p);
 }
 pathSamples({points:result,roundness:s.roundness});
 const index=formula?Math.floor(last/2):limit(Math.round((stations[h?.i]??.5)*last),0,last);
 const old=currentRow(s,h);
 structural(s,()=>{pts.splice(0,pts.length,...result);if(formula)delete s.equations;});
 bindRoots(s);
 return {kind,i:old&&result.includes(old)?result.indexOf(old):index};
}

// Two grid intervals are a preview heuristic, not a printability limit.
export function fineFeature(s,pitch){
 if(!Number.isFinite(pitch)||pitch<=0)return null;
 let pick=null;
 function check(rows,name,skipRoot=false,blob=false,kind='points'){
  rows?.forEach((row,i)=>{
   if(skipRoot&&i===0||s.floorZ!=null&&row[2]<s.floorZ)return;
   const local=s.pointSections?.[kind+'.'+i];
   const ratio=local?(local.shape==='circle'?1:local.ratio??(local.shape==='ellipse'?.65:1)):(s.section?.ratio??1);
   const width=blob?Math.min(...row.slice(3,6)):row[3]*ratio;
   if(!(width<2*pitch)||pick&&width>=pick.width)return;
   const target=blob?name+(i+1):name+(i===0?'の始点':i===rows.length-1?'の先端':'の点'+(i+1));
   pick={target,width:rounded(width)};
  });
 }
 check(s.equations?pathSamples(s):s.points,s.equations?'数式':'中心線');
 s.branches?.forEach((b,i)=>check(b.points,'枝'+(i+1),!!b.anchor,false,'branch'+i));
 check(s.blobs,'楕円体',false,true);
 for(const f of [...s.pillow?[s.pillow]:[],...s.surface||[]]){
  if(f.hidden||f.brush!=='form')continue;
  const width=f.form==='pillow'?f.depth:Math.min(f.radius*2,
   f.form==='line'||f.form==='cylinder'&&!f.through?f.depth:Infinity);
  if(width<2*pitch&&(!pick||width<pick.width)){
   const target=f.through?'貫通穴':f.subtract?'くり抜き':
    f.form==='line'?'付け足した線':f.form==='pillow'?'輪郭のふくらみ':'足した粘土';
   pick={target,width:rounded(width)};
  }
 }
 return pick;
}

// Diameters interpolate by distance along the curve, not by point number.
export function widthPlan(s,kind,from,to,bulge=0){
 if(![from,to,bulge].every(Number.isFinite)||from<.2||to<.2||from>2000||to>2000||bulge< -80||bulge>100)
  throw Error('直径は0.2〜2000 mm、ふくらみは −80〜100% で入力してください。');
 const {stations,pts,paired}=trackStats(s,kind);
 if(!stations.length)throw Error('数式を先に制御点に変換してください。');
 const middle=stations[Math.floor((pts.length-1)/2)];
 return pts.map((p,i)=>{
  if(fixed(s,{kind,i}))return p[3];
  const t=paired?stations[Math.min(i,pts.length-1-i)]/(middle||1):stations[i];
  const d=rounded(((1-t)*from+t*to)*(1+4*t*(1-t)*bulge/100));
  if(d<.2||d>2000)throw Error('途中の太さが範囲外です。ふくらみを小さくしてください。');
  return d;
 });
}
export function applyWidths(s,kind,diameters){
 const pts=rowsOf(s,kind);
 if(!pts||kind==='blobs'||diameters.length!==pts.length)throw Error('太さを変える線を選び直してください。');
 let changed=0;
 for(let i=0;i<pts.length;i++){
  const h={kind,i},j=partner(s,h);
  if(j>=0&&j<i||fixed(s,h)||pts[i][3]===diameters[i])continue;
  changeRow(s,h,[...pts[i].slice(0,3),diameters[i]]);changed++;
 }
 if(!changed)throw Error('変更できる点がありません。点の数、固定、指定した太さを確認してください。');
}

// Resize each selected row from the start of the drag. Do not compound
// ratios between pointer events or resize a mirrored pair twice.
export function resizeSelection(s,original,h,diameter,group=[]){
 const p=currentRow(original,h);
 if(!p||fixed(original,h))return;
 const ratio=diameter/p[3],seen=new Set();
 for(const c of [h,...group]){
  const row=currentRow(original,c);
  if(!row||fixed(original,c)||seen.has(keyOf(c)))continue;
  seen.add(keyOf(c));
  const mate=partner(original,c);if(mate>=0)seen.add(c.kind+'.'+mate);
  changeRow(s,c,resized(row,row[3]*ratio));
 }
}

export function snapHandle(base,trial,step,diameter=false){
 if(!Number.isFinite(step)||step<=0)return trial;
 const closest=x=>rounded(Math.round(x/step)*step);
 if(diameter)return resized(base,Math.max(step,closest(trial[3])));
 // Leave depth and stationary axes unchanged, including off-grid starts.
 return trial.map((x,i)=>i>=3||Math.abs(x-base[i])<1e-6?x:closest(x));
}
