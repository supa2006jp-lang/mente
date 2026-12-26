import {clipVector,pathVectors,tau,wrap,polar} from './drawing-vectors.js';

// DXF 2007 uses UTF-8. Coordinates and text heights are millimetres, y up.
// Keep a common paper origin for full sheets. A single orthographic view
// may instead be exported at 1:1 in the model's projected coordinates.
const patterns={CONTINUOUS:[],HIDDEN:[2,-1],CENTER:[5,-1,1,-1]};
const layers={
 '0':[7],OUTLINE:[7],HIDDEN:[8,'HIDDEN'],CENTER:[4,'CENTER'],THREAD:[1],HATCH:[8],
 DIMENSION:[3],LEADER:[4],SECTION:[5],NOTE:[7],BORDER:[7],REVISION:[1]
};
const fmt=n=>{
 if(typeof n==='number'){
  if(!Number.isFinite(n))throw Error('DXF座標を確認してください。');
  return String(+n.toFixed(8));
 }
 return String(n).replace(/[\u0000-\u001f]/g,' ');
};

export function encodeDrawingDXF(entities){
 const out=[];
 const push=(...values)=>{for(const v of values)out.push(fmt(v));};
 let next=48;
 const id=()=> (next++).toString(16).toUpperCase();
 const table=(name,key,count)=>push(0,'TABLE',2,name,5,key,330,0,100,'AcDbSymbolTable',70,count);
 const item=(name,owner,type,handle=id())=>push(0,name,5,handle,330,owner,100,'AcDbSymbolTableRecord',100,'AcDb'+type+'TableRecord');
 push(0,'SECTION',2,'HEADER',9,'$ACADVER',1,'AC1021',9,'$INSUNITS',70,4,9,'$MEASUREMENT',70,1,9,'$HANDSEED',5,'FFFFFFF',0,'ENDSEC');
 push(0,'SECTION',2,'TABLES');
 table('LTYPE','1',5);
 for(const [name,pat] of Object.entries({ByBlock:[],ByLayer:[],...patterns})){
  item('LTYPE','1','Linetype');push(2,name,70,0,3,name,72,65,73,pat.length,40,pat.reduce((n,x)=>n+Math.abs(x),0));
  for(const val of pat)push(49,val,74,0);
 }
 push(0,'ENDTAB');
 table('LAYER','2',Object.keys(layers).length);
 for(const [name,[color,linetype='CONTINUOUS']] of Object.entries(layers)){
  item('LAYER','2','Layer');push(2,name,70,0,62,color,6,linetype);
 }
 push(0,'ENDTAB');
 table('STYLE','3',1);
 item('STYLE','3','TextStyle');push(2,'STANDARD',70,0,40,0,41,1,50,0,71,0,42,3,3,'msgothic.ttc',4,'');
 push(0,'ENDTAB');
 const spaces=[['*Model_Space','5'],['*Paper_Space','6']];
 table('BLOCK_RECORD','4',2);
 for(const [name,key] of spaces){item('BLOCK_RECORD','4','Block',key);push(2,name,70,4,280,1,281,0);}
 push(0,'ENDTAB',0,'ENDSEC',0,'SECTION',2,'BLOCKS');
 for(const [name,key] of spaces){
  push(0,'BLOCK',5,id(),330,key,100,'AcDbEntity',8,'0',100,'AcDbBlockBegin',2,name,70,0,10,0,20,0,30,0,3,name,1,'');
  push(0,'ENDBLK',5,id(),330,key,100,'AcDbEntity',8,'0',100,'AcDbBlockEnd');
 }
 push(0,'ENDSEC',0,'SECTION',2,'ENTITIES');
 const pt=([x,y],n=0)=>push(10+n,x,20+n,y,30+n,0);
 for(const e of entities){
  const type=e.text!=null?'TEXT':e.center?e.a?'ARC':'CIRCLE':'LINE';
  push(0,type,5,id(),330,'5',100,'AcDbEntity',8,e.layer);
  if(type==='TEXT'){
   push(100,'AcDbText');pt(e.at);push(40,e.height,1,e.text,7,'STANDARD',72,e.anchor??0);pt(e.at,1);push(100,'AcDbText',73,0);
  }else if(type==='LINE'){
   push(100,'AcDbLine');pt(e.a);pt(e.b,1);
  }else{
   push(100,'AcDbCircle');pt(e.center);push(40,e.radius);
   if(e.a){
    const angle=p=>wrap(Math.atan2(p[1]-e.center[1],p[0]-e.center[0]))*360/tau;
    // SVG increases y down. Orient every DXF arc counter-clockwise.
    push(100,'AcDbArc',50,angle(e.delta>0?e.b:e.a),51,angle(e.delta>0?e.a:e.b));
   }
  }
 }
 push(0,'ENDSEC',0,'EOF','');
 return out.join('\r\n');
}

function layerFor(node,layer){
 const has=attr=>node.hasAttribute('data-'+attr);
 if(has('dimension')||has('detail-dimension'))return 'DIMENSION';
 if(has('marker')||has('cut-window')&&node.dataset.cutWindow==='half')return 'CENTER';
 if(has('section')||has('detail')||has('break-marks')||has('cut-window'))return 'SECTION';
 if(has('revision-cloud'))return 'REVISION';
 if(has('hidden'))return 'HIDDEN';
 if(has('thread-mode'))return 'THREAD';
 if(has('hatch'))return 'HATCH';
 if(has('leader')||has('hole-labels'))return 'LEADER';
 if(has('titleblock')||has('sheet-header'))return 'BORDER';
 if(has('view'))return 'OUTLINE';
 if(layer==='THREAD'&&node.hasAttribute('stroke-dasharray'))return 'HIDDEN';
 return layer;
}
const val=(n,k)=>parseFloat(n.getAttribute(k))||0;
function masks(node){
 const clip=node.getAttribute('clip-path')?.match(/^url\(#([^)]*)\)/);
 if(!clip)return [];
 const el=node.ownerDocument.getElementById(clip[1])?.firstElementChild;
 if(el?.localName==='circle')return [{center:[val(el,'cx'),val(el,'cy')],radius:val(el,'r')}];
 if(el?.localName!=='rect')throw Error('DXFで切り抜き範囲を読み取れません。');
 return ['x','y'].flatMap((k,axis)=>{
  const at=val(el,k);return [{axis,at,sign:1},{axis,at:at+val(el,axis?'height':'width'),sign:-1}];
 });
}
export function drawingDXF(sheet,viewName=''){
 const frame=viewName&&sheet.layout[viewName];
 if(viewName&&(!frame||viewName==='iso'||frame.break))throw Error('原寸出力には省略のない正投影図または断面図を選んでください。');
 const doc=new DOMParser().parseFromString(sheet.svg,'image/svg+xml');
 if(doc.querySelector('parsererror'))throw Error('図面の輪郭を読み取れません。');
 const root=viewName?[...doc.querySelectorAll('[data-view]')].find(el=>el.dataset.view===viewName)
  ?.querySelector(':scope > g[transform]'):doc.documentElement;
 if(!root)throw Error('対象の図が見つかりません。');
 const entities=[];
 function visit(node,parent,style,regions){
  const tag=node.localName;
  if(['defs','clipPath','title','image','desc'].includes(tag)||node.getAttribute('display')==='none'||node.hasAttribute('data-drawing-silhouette'))return;
  const layer=node.parentElement?.hasAttribute('data-view')&&['path','text'].includes(tag)?'NOTE':layerFor(node,style);
  const transform=node.transform?.baseVal?.consolidate()?.matrix;
  const mat=transform?parent.multiply(transform):parent;
  const scale=Math.hypot(mat.a,mat.b);
  const map=([x,y])=>{
   const u=mat.a*x+mat.c*y+mat.e,v=mat.b*x+mat.d*y+mat.f;
   return frame?[frame.bx+(u-frame.x)/frame.scale,-frame.by-(v-frame.y)/frame.scale]:[u,sheet.height-v];
  };
  const factor=scale/(frame?frame.scale:1);
  const cuts=node.hasAttribute('clip-path')?[...regions,...masks(node)]:regions;
  function emit(vector){
   let parts=[vector];
   for(const mask of cuts)parts=parts.flatMap(v=>clipVector(v,mask));
   for(const p of parts){
    const a=map(p.a),b=map(p.b);
    if(Math.hypot(a[0]-b[0],a[1]-b[1])<1e-7)continue;
    entities.push({layer,a,b,...(p.center?{center:map(p.center),radius:p.radius*factor,delta:p.delta}:{})});
   }
  }
  const x=val(node,'x'),y=val(node,'y');
  if(tag==='path')pathVectors(node.getAttribute('d')||'',emit,.01/factor);
  else if(tag==='line')emit({a:[val(node,'x1'),val(node,'y1')],b:[val(node,'x2'),val(node,'y2')]});
  else if(tag==='circle'){
   const center=[val(node,'cx'),val(node,'cy')],radius=val(node,'r');
   if(radius<=0)return;
   if(!cuts.length)entities.push({layer,center:map(center),radius:radius*factor});
   else for(const start of [0,Math.PI])emit({center,radius,start,delta:Math.PI,a:polar(center,radius,start),b:polar(center,radius,start+Math.PI)});
  }else if(tag==='rect'){
   if(frame||node.getAttribute('stroke')==='none'||node.hasAttribute('data-paper-background')||node.hasAttribute('data-view-background')||
     !node.hasAttribute('stroke')&&node.hasAttribute('fill')&&node.getAttribute('fill')!=='none')return;
   const w=val(node,'width'),h=val(node,'height');
   const p=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
   for(let i=0;i<4;i++)emit({a:p[i],b:p[(i+1)%4]});
  }else if(tag==='text'){
   if(frame)return;
   const text=node.textContent.trim();
   if(text)entities.push({text,layer:layer==='OUTLINE'?'NOTE':layer,at:map([x,y]),
    height:(val(node,'font-size')||3.5)*factor*.82,anchor:({middle:1,end:2})[node.getAttribute('text-anchor')]??0});
  }else for(const child of node.children)visit(child,mat,layer,cuts);
 }
 visit(root,new DOMMatrix(),frame?'OUTLINE':'NOTE',[]);
 if(!entities.length)throw Error('書き出す線がありません。');
 return encodeDrawingDXF(entities);
}
