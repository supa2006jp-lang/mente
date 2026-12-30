import {printReview} from './organic-analysis.js';
import {detailReport} from './organic-print-detail.js';
import {fineFeature} from './organic-track.js';
import {sectionModel,scanSections} from './organic-slices.js';
import {colorFindings,checkColorFixes} from './organic-color-repair.js';
import {contactStatus} from './organic-stance.js';
import {partRows} from './organic-parts.js';
import {safe} from './organic-fields.js';

const round=x=>Number(x.toFixed(2));
export function shellCount({vertices,triangles:t}){
 const parent=new Int32Array(vertices.length/3).fill(-1);
 const root=i=>{
  if(parent[i]===-1)parent[i]=i;
  while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}
  return i;
 };
 for(let j=0;j<t.length;j+=3){
  const a=root(t[j]);parent[root(t[j+1])]=a;parent[root(t[j+2])]=a;
 }
 let count=0;for(let i=0;i<parent.length;i++)if(i===parent[i])count++;
 return count;
}
export async function preflight(s,mesh,info={},tool={},active=()=>true,progress=()=>{}){
 const nozzle=tool.checkNozzle??.6,layerHeight=tool.checkLayer??.24;
 const checks=[],add=(name,warn,text,action=null)=>checks.push({name,warn:!!warn,text,action});
 const report={nozzle,layerHeight,checks,fixes:[]};
 const shape=s.monochrome?{...s,regions:[]}:s;
 const min=Math.max(nozzle*1.5,layerHeight*3);
 progress('肉厚・細部・接地面を確認中…');
 const walls=printReview(mesh,'wall',{wall:min});
 const small=fineFeature(s,info.pitch);
 const detail=detailReport(shape,tool).issues;
 const width=[];
 for(const b of [...s.points||[],...s.blobs||[],...(s.branches||[]).flatMap(b=>b.points)])width.push(...b.slice(3));
 const narrow=width.length&&Math.min(...width)<min;
 const desc=detail.slice(0,3).map(q=>q.name+'の'+q.labels[0]);
 if(narrow)desc.push('最も細い部分 '+round(Math.min(...width))+' mm を '+round(min)+' mm 以上に太くします');
 if(small)desc.push(small.target+'は格子に対して細いので、細かさを上げます');
 if(walls.faces.length)desc.push('薄い面 '+walls.faces.length+' か所。通常編集の「印刷」で肉厚を確認します');
 add('厚み・細部',desc.length,desc.join('。')||'目安の '+round(min)+' mm 未満の薄い面は見つかりません。',
  detail.some(q=>q.changes)&&!s.monochrome?'detail':small&&s.detail!=='fine'?'fine':null);
 const loose=partRows(s).filter(r=>!r.p.hidden&&r.q.detached).map(r=>r.name);
 const count=shellCount(mesh),detached=info.finish?.detached||loose.length;
 const bad=count!==1||detached;
 add('部品のつながり',bad,bad?(count!==1?'離れた形が '+count+' 個あります。根元を重ねてください。':'')+
  (detached?(loose.join('、')||'表面加工')+' の位置を選び直してください。':''):'プレビューの本体はひと続きです。');
 const contact=contactStatus(s,tool,mesh),unstable=walls.margin==null||walls.margin<nozzle||contact.includes('確認できない');
 const stand=s.branches?.length>=2&&['stance','cub'].includes(s.figureGuide)&&!s.articulations?.length;
 if(info.pedestal)add('接地・重心',info.pedestal.safe<nozzle,'台座に取り付けた状態で、本体の重心から縁まで約 '+info.pedestal.safe+' mm 以上（均一な材質と仮定）。');
 else add('接地・重心',unstable,unstable?(walls.margin==null?'底が丸く、接地面が小さすぎます。':walls.margin<0?'重心が接地範囲の外です。':'足元が不安定です。')+
  (stand?'両足をそろえるか、足の開きを広げます。':'平らな面を下に向けます。'):
  '重心から接地範囲の端まで約 '+round(walls.margin)+' mm。',unstable&&stand?'stand':null);
 if(!active())return null;
 if(s.monochrome){
  const depths=info.relief?.depths||[],tiny=depths.filter(d=>d.depth<layerHeight);
  add('単色の凹凸',tiny.length||!depths.length,!depths.length?'凹凸の範囲を確認してください。':tiny.length?
   tiny.length+' か所が積層ピッチ未満です。目や口を大きくするか、積層ピッチを下げます。':
   '最も浅い凹凸は約 '+round(Math.min(...depths.map(d=>d.depth)))+' mm です。');
 }else if(s.regions?.some(p=>!p.hidden)){
  const opts={nozzle,layerHeight,motion:info.inkMotion};
  try{
   const m=sectionModel(s,mesh,opts);
   const result=await scanSections(m,{active,progress:(i,n)=>progress('色の断面を確認中　'+i+' / '+n+' 層')});
   if(!result||!active())return null;
   const options=colorFindings(s,mesh,m,result,info.inkMotion);
   const gaps=result.problems.filter(p=>['loose','start'].includes(p.kind));
   if(options.length){
    progress('補正後にも色が残るか確認中…');
    report.fixes=await checkColorFixes(s,mesh,options,opts,active);
    if(!active())return null;
   }
   const explain=items=>items.slice(0,3).map(p=>p.name+'　'+p.layer+' 層目 '+p.reason).join('。');
   const rest=result.problems.filter(p=>!gaps.includes(p));
   add('色の欠け',rest.length,rest.length?explain(rest)+'。色の幅や深さを増やします。':m.count+' 層を確認しました。');
   add('色の浮き',gaps.length,gaps.length?explain(gaps)+'。食い込みや造形の向きを確認します。':'離れた色や支えのない始まりは見つかりません。');
  }catch(e){add('色の検査',true,'未判定。'+e.message);}
 }
 return active()?report:null;
}
export function diagnosticPanel(result,status){
 const action=(k,n)=>'<button type="button" data-beginner="'+k+'" data-preview-required>'+n+'</button>';
 const names={detail:'細部を補正',stand:'足をそろえる',fine:'細かく再計算'};
 if(status)return '<p role="status">'+safe(status)+'</p>'+action('abort-test','診断を中止');
 if(!result)return action('test','まとめて診断');
 const {checks,nozzle,layerHeight,fixes}=result,count=checks.filter(q=>q.warn).length;
 return '<strong role="status">'+(count?'要確認 '+count+' 項目':'診断範囲に問題は見つかりません')+'</strong>'+
  '<p>ノズル '+nozzle+' mm ／ 積層 '+layerHeight+' mm</p>'+
  checks.map(c=>'<div class="og-finding" data-warn="'+c.warn+'"><b>'+(c.warn?'△ ':'✓ ')+c.name+'</b><p>'+safe(c.text)+'</p>'+
   (c.action?action('fix-'+c.action,names[c.action]):'')+'</div>').join('')+
  (fixes.length?'<p>'+fixes.map(a=>safe(a.name+'　'+a.lines.join('、'))).join('<br>')+'</p>'+action('fix-color','提案した色補正を反映'):'')+
  '<p>確定前の形からの推定です。実際の向きやサポートはスライサーで確認してください。</p>'+action('test','もう一度診断');
}
