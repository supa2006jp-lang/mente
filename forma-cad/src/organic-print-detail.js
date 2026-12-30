import {partRows} from './organic-parts.js';
import {hull2d} from './organic-analysis.js';
import {mirrorRow} from './organic-shapes.js';
import {button,group,note,safe,select} from './organic-fields.js';

// Nominal dimensions before clipping against the skin. A warning is a
// modelling aid, not a slicer result. Do not rescale the body, fit or pins.
const fmt=v=>Number(v.toFixed(3)),up=v=>Math.ceil(v*100-1e-8)/100;
const widthOf=loop=>{
 const ring=hull2d(loop);
 return Math.min(...ring.map(([x,y],i)=>{
  const [a,b]=ring[(i+1)%ring.length],dx=a-x,dy=b-y,l=Math.hypot(dx,dy);
  return l?Math.max(...ring.map(([p,q])=>Math.abs(dx*(q-y)-dy*(p-x))/l)):0;
 }));
};
const marks=(a,s)=>a.q.mirror?[a.center,mirrorRow(s,a.center)]:[a.center];
export function detailReport(s,{checkNozzle=.6,checkLayer=.24}={}){
 if(!(checkNozzle>=.1&&checkNozzle<=3&&checkLayer>=.02&&checkLayer<=2))throw Error('ノズル径と積層ピッチを確認してください。');
 const width=up(checkNozzle*1.2),height=up(checkLayer*1.5),issues=[];
 let count=0;
 for(const a of partRows(s)){
  const {q,k,key,name}=a;
  if(q.hidden||q.detached||k==='branches')continue;
  const labels=[],changes={},adjustments=[];
  let safeFix=true;
  function check(label,n,target){
   if(n>=target-1e-7)return false;
   labels.push(label+' '+fmt(n)+' → '+target+' mm');return true;
  }
  function set(k,v,title){
   const n=up(v);
   if(n>q[k]*4||n>2000)safeFix=false;
   if(n<=q[k])return;
   changes[k]=n;adjustments.push(title+' '+n);
  }
  if(k==='motifs'){
   // Width of the smallest visible element and relief above the base.
   const [w,h]={paw:[.236,.11],eye:[.9,.305],nose:[.58,.31],ear:[.16,1.55],beak:[.36,.86],cheek:[.76,.21]}[q.motif];
   check('最細部',q.size*w,width);check('出っ張り',q.size*h,height);
   if(labels.length)set('size',Math.max(width/w,height/h),'パーツ幅');
  }else if(k==='surface'){
   const ratio={fur:.25,feather:.21,scales:.3}[q.brush];
   if(ratio){
    if(check('線幅',q.spacing*ratio,width))set('spacing',width/ratio,'間隔');
    if(check('起伏',q.depth*q.strength,height))set('depth',height/q.strength,'高さ');
    if((changes.depth||q.depth)>50||(changes.spacing||q.spacing)>100)safeFix=false;
   }else if(q.brush==='ridge'||q.brush==='groove'){
    check('線幅',q.radius*.7,width);check('起伏',q.radius*.24*q.strength,height);
    if(labels.length)set('radius',Math.max(width/.7,height/(.24*q.strength)),'半径');
    if(changes.radius>1000)safeFix=false;
   }else continue;
  }else if(k==='cuts'){
   const power=q.strength??1;
   if(check('くぼみの短径',Math.min(...q.diameters)*power,width)){
    const min=up(width/power);changes.diameters=q.diameters.map(x=>Math.max(min,x));
    adjustments.push('短径 '+min);safeFix=min<=Math.min(...q.diameters)*4;
   }
  }else if(k==='regions'){
   if(q.kind==='oval'){
    if(check('色幅',q.width,width))set('width',width,'幅');
    if(check('色の高さ',q.height,width))set('height',width,'高さ');
   }else{
    const w=widthOf(q.loop);
    if(check('色の短辺',w,width)){
     const f=width/w;safeFix=f<=4;
     if(safeFix){changes.loop=q.loop.map(r=>r.map(n=>n*f));adjustments.push('輪郭 '+fmt(f)+'倍');}
    }
   }
   if(!q.through&&check('色の深さ',q.depth,height))set('depth',height,'深さ');
  }else continue;
  count++;
  if(labels.length)issues.push({key,name,k,i:a.i,points:marks(a,s),labels,changes:safeFix?changes:null,adjustments});
 }
 return {width,height,count,issues};
}
export function fixDetails(s,t,all=false){
 const {issues}=detailReport(s,t);
 let n=0;
 for(const a of issues){
  if(!a.changes||!all&&a.key!==(t.checkItem||issues[0]?.key))continue;
  Object.assign(s[a.k][a.i],a.changes);n++;
 }
 if(!n)throw Error('補正できる細部を選んでください。');
 t.checkItem='';return n;
}
const values=(x,opts)=>[...new Set([...opts,x])].sort((a,b)=>a-b).map(v=>[v,v+' mm']);
export function detailsPanel(s,t){
 const nozzle=t.checkNozzle??.6,pitch=t.checkLayer??.24;
 const cond=group(select('checkNozzle','ノズル径',nozzle,values(nozzle,[.2,.4,.6,.8]))+
  select('checkLayer','積層ピッチ',pitch,values(pitch,[.08,.12,.16,.2,.24,.28,.32])));
 try{
  const {width,height,count,issues}=detailReport(s,t);
  const row=issues.find(a=>a.key===t.checkItem)||issues[0],n=issues.filter(a=>a.changes).length;
  return cond+note('この画面だけの目安です。幅 '+width+' mm、起伏・深さ '+height+' mm 未満を検出。')+
   (row?select('checkItem','注意 '+issues.length+'件 ／ 対象 '+count+'件',row.key,issues.map((a,i)=>[a.key,i+1+'　'+a.name]))+
    note('オレンジの点　'+safe(row.name)+'　'+row.labels.join('、'))+
    note(row.changes?'補正案　'+row.adjustments.join('、')+'（寸法は mm）':'4倍を超える補正などは形が変わりすぎるため、部位ごとに調整してください。')+
    group((row.changes?button('fixDetail','選択箇所を補正'):'')+(n>1?button('fixDetails','まとめて補正（'+n+'件）'):'')):
    note(count?count+'件の設定寸法に基準未満の細部はありません。':'毛並み、羽、うろこ、線や溝、くぼみ、目などのパーツと色別の範囲を調べます。'))+
   note('表面への埋まり方で実寸は変わります。補正後は形とスライス結果も確認してください。');
 }catch(e){return cond+note(safe(e.message));}
}
export function detailMarkers(s,t){
 try{
  const {issues}=detailReport(s,t);
  const a=issues.find(r=>r.key===t.checkItem)||issues[0];
  t.checkItem=a?.key||'';
  return a?.points||[];
 }catch{return [];}
}
