import {escapeDrawingText as esc,dimensionLabelWidth} from './drawing-dimensions.js';
import {drawingPaperPoint,drawingPointOmitted} from './drawing-break.js';
import {drawingProjections} from './drawing-view-preferences.js';
import {toleranceTypes} from './drawing-workshop-dimensions.js';

const safe=(s,max)=>typeof s==='string'&&!!s.trim()&&s.length<=max&&!/[\u0000-\u001f]/.test(s);
const point=p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isFinite(n)&&Math.abs(n)<=1e6);
export function validRevision(r){
 return !!r&&safe(r.code,12)&&safe(r.text,120)&&typeof r.date==='string'&&/^\d{4}-\d\d-\d\d$/.test(r.date)&&
  (r.review===undefined||typeof r.review==='boolean')&&
  (r.view===undefined?r.a===undefined&&r.b===undefined:
   (Object.hasOwn(drawingProjections,r.view)||typeof r.view==='string'&&/^section-[a-zA-Z0-9-]{1,60}$/.test(r.view))&&
   point(r.a)&&point(r.b)&&r.a.every((n,i)=>Math.abs(r.b[i]-n)>1e-5));
}
function cloudPath(x,y,w,h){
 const corners=[[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]];
 let d='M '+x+' '+y;
 for(let i=0;i<4;i++){
  const [a,b]=corners[i],total=Math.min(200,Math.max(2,Math.round((i%2?h:w)/4.5)));
  const dx=(corners[i+1][0]-a)/total,dy=(corners[i+1][1]-b)/total;
  for(let j=1;j<=total;j++){
   const u=a+dx*j,v=b+dy*j;
   d+=' Q '+[u-.5*dx+.55*dy,v-.5*dy-.55*dx,u,v].map(n=>+n.toFixed(4)).join(' ');
  }
 }
 return d+' Z';
}
export function revisionCloudSVG(history=[],layout={}){
 const ink='#ac3b2d';
 return history.map((r,index)=>{
  const f=layout[r.view];if(!f||r.review||[r.a,r.b].some(p=>drawingPointOmitted(f,p)))return '';
  const a=drawingPaperPoint(f,r.a),b=drawingPaperPoint(f,r.b);
  const x=Math.min(a[0],b[0]),y=Math.min(a[1],b[1]),w=Math.abs(a[0]-b[0]),h=Math.abs(a[1]-b[1]);
  const label='△'+(index+1)+' '+r.code;
  const width=dimensionLabelWidth(label,3)+1;
  return '<g data-revision-cloud="'+index+'" pointer-events="none"><title>'+esc(r.date+' '+r.text)+'</title>'+
   '<path d="'+cloudPath(x,y,w,h)+'" stroke="'+ink+'" stroke-width=".28" fill="none"/>'+
   '<rect x="'+x+'" y="'+(y-3.1)+'" width="'+width+'" height="5" fill="white" stroke="'+ink+'" stroke-width=".18" rx="1"/>'+
   '<text x="'+(x+1)+'" y="'+(y+.6)+'" font-size="3" fill="'+ink+'">'+esc(label)+'</text></g>';
 }).join('');
}

const csvValue=value=>{
 const s=String(value??'');
 // A part name or user note must remain text even in spreadsheet programs.
 const text=/^\s*[=+@-]/.test(s)&&!/^[-+]?\d+(\.\d+)?$/.test(s)?"'"+s:s;
 return '"'+text.replaceAll('"','""')+'"';
};
const csv=rows=>'\ufeff'+rows.map(row=>row.map(csvValue).join(',')).join('\r\n')+'\r\n';
const viewLabel=(id,options)=>drawingProjections[id]?.title??(id==='iso'?'斜め図':
 id?.startsWith('detail-')?'詳細 D'+(options.details?.findIndex(r=>r.id===id)+1):
 id?'断面 '+String.fromCharCode(65+(options.sections??[]).findIndex(r=>r.id===id)):'');
const scope=(r,options)=>viewLabel(r.view,options)+(r.review?'（位置要確認）':'');
export function inspectionCSV(rows,o){
 return csv([['部品名','改訂','番号','図','種類','図面表記','個数','基準値','単位','下限','上限','実測値','判定','備考'],
  ...rows.map(r=>[o.name,o.revision,r.no,viewLabel(r.view,o),toleranceTypes[r.kind],r.label,r.quantity,r.nominal,r.unit,r.min,r.max,'','',
   r.manual?'指定した表示値':r.repeat?'繰返しピッチ':''])]);
}
export function revisionsCSV(o){
 return csv([['部品名','変更番号','改訂','日付','対象の図','変更内容'],
  ...o.revisions.map((r,i)=>[o.name,i+1,r.code,r.date,scope(r,o),r.text])]);
}
function split(text,width,font){
 const parts=[];let line='';
 for(const ch of String(text??'')){
  if(line&&dimensionLabelWidth(line+ch,font)>width-1.5){parts.push(line);line='';}
  line+=ch;
 }
 parts.push(line);return parts;
}
function reportPages(title,o,columns,rows,note){
 const width=297,height=210,left=12,top=34,limit=190,rowFont=3.25;
 function text(x,y,value,size=3.25,fill='#203448',bold=false,anchor='start'){
  return '<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+fill+'" text-anchor="'+anchor+'"'+(bold?' font-weight="bold"':'')+'>'+esc(value)+'</text>';
 }
 const rect=(x,y,w,h,fill)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="#8fa3b2" stroke-width=".16"/>';
 const pages=[];let y,body;
 const start=()=>{y=top;body='';let x=left;
  for(const [label,w] of columns){
   body+=rect(x,y-9,w,9,'#e2edf1')+text(x+2,y-3,label,3.2,'#1e4456',true);x+=w;
  }
 };
 start();
 for(const [index,row] of rows.entries()){
  const cells=row.map((s,i)=>split(s,columns[i][1]-2,rowFont));
  const height=Math.max(10,4.7*Math.max(...cells.map(c=>c.length))+4);
  if(y+height>limit&&y>top){pages.push(body);start();}
  let x=left;
  cells.forEach((lines,i)=>{
   const w=columns[i][1];body+=rect(x,y,w,height,index%2?'#f6f9fb':'white');
   const mid=y+height/2+1.15-(lines.length-1)*2.35;
   lines.forEach((line,j)=>{if(line!=='')body+=text(x+2,mid+j*4.7,line,rowFont);});x+=w;
  });
  y+=height;
 }
 if(y>top)pages.push(body);
 const name=[o.name,o.revision].filter(Boolean).join('  /  ')||'無題';
 const nameSize=Math.min(4,4*185/dimensionLabelWidth(name,4));
 return pages.map((body,i)=>({report:title,width,height,layout:{},dimensions:[],notes:[],leaderLabels:[],viewTitles:{},
  svg:'<svg xmlns="http://www.w3.org/2000/svg" width="297mm" height="210mm" viewBox="0 0 297 210" font-family="sans-serif">'+
   '<rect width="297" height="210" fill="white"/>'+text(12,15,title,6.6,'#12475b',true)+text(58,15,name,nameSize)+
   text(285,15,(i+1)+' / '+pages.length,3.4,'#36596a',false,'end')+body+
   text(12,199,note,3.1)+text(285,199,'FORMA CAD',3.2,'#36596a',true,'end')+'</svg>'}));
}
export function inspectionPages(rows,o){
 return reportPages('寸法検査表',o,[['番号',15],['図',25],['種類',28],['寸法・公差',69],['個数',16],['下限',27],['上限',27],['実測値',40],['判定',26]],
  rows.map(r=>[r.no,viewLabel(r.view,o),toleranceTypes[r.kind],r.label+(r.manual?' ※':''),r.quantity,r.min,r.max,'','']),
  '単位 mm ・ 角度は ° ／ 公差未指定・管用の呼びは上下限を空欄にしています。繰返しはピッチで検査。※ は指定した表示値。');
}
export function revisionPages(o){
 return reportPages('改訂履歴',o,[['変更',18],['改訂',35],['日付',35],['対象の図',41],['変更内容',144]],
  (o.revisions??[]).map((r,i)=>['△'+(i+1),r.code,r.date,scope(r,o),r.text]),
  '△ の番号が図面の変更雲に対応します。図を指定していない変更は履歴のみです。');
}
