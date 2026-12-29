import {Zip,ZipPassThrough,ZipDeflate} from 'three/addons/libs/fflate.module.js';
import {KernelClient} from './kernel-client.js';
import {packColor3mfAsync} from './color-3mf.js';
import {groupRibExportParts} from './rib-layout-export.js';
import {savedCode,productionTitle} from './production-records.js';
import {partReport,partReportCsv} from './parts-report.js';
import {drawingSheet} from './drawing-sheet.js';
import {revisionName,revisionLabel,versions,recordRevision} from './design-revisions.js';

const yieldUI=()=>new Promise(resolve=>setTimeout(resolve,0));
export function partStats({id,name,color,colors,vertices:v,triangles:t}){
 const low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<v.length;i+=3)for(let k=0;k<3;k++){
  low[k]=Math.min(low[k],v[i+k]);high[k]=Math.max(high[k],v[i+k]);
 }
 let volume=0;
 for(let i=0;i<t.length;i+=3){
  const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3;
  const x=v[a]-low[0],y=v[a+1]-low[1],z=v[a+2]-low[2];
  const u=v[b]-low[0],w=v[b+1]-low[1],r=v[b+2]-low[2];
  const j=v[c]-low[0],k=v[c+1]-low[1],l=v[c+2]-low[2];
  volume+=x*(w*l-r*k)+y*(r*j-u*l)+z*(u*k-w*j);
 }
 return {id,name,color:colors?.length?[...new Set(colors)].join(' / '):color,size:high.map((n,i)=>n-low[i]),volume:Math.abs(volume/6)};
}

export function automaticSheet(projection,name,revision){
 const values=['top','front','right'].map(k=>projection.views[k]?.viewBox);
 if(values.some(v=>!v||!Number.isFinite(v[2]+v[3])))throw Error('三面図の投影が完了していません。');
 const width=Math.max(values[0][2],values[1][2])+values[2][2],height=values[0][3]+Math.max(values[1][3],values[2][3]);
 const limit=Math.min(236/Math.max(1,width),102/Math.max(1,height));
 const scale=[2,1,.5,.25,.2,.1,.05,.02,.01,.005,.001].find(v=>v<=limit)??limit;
 const result=drawingSheet(projection,scale,true,[],'',{name,revision,frame:true,paper:'A4',orientation:'landscape'});
 if(!result.svg.includes('<svg'))throw Error('図面の作成に失敗しました。');
 return result.svg;
}

export async function packageZip(entries,check=()=>{}){
 const buffers=[];
 let failed=null,closed=false;
 const zip=new Zip((error,chunk,final)=>{if(error)failed=error;else buffers.push(chunk);if(final)closed=true;});
 const verify=()=>{if(failed)throw failed;check();};
 try{
  let sliceTime=performance.now(),total=0;
  for(const [path,content] of entries){
   const data=content instanceof Blob?content:new Blob([content]);
   if(data.size===0)throw Error(path+' が空です。');
   total+=data.size;
   if(total>0xe0000000)throw Error('一式の容量が大きすぎます。ファイルを個別に保存してください。');
   const item=path.endsWith('.3mf')?new ZipPassThrough(path):new ZipDeflate(path,{level:3});
   zip.add(item);
   for(let i=0;i<data.size;i+=262144){
    const end=Math.min(data.size,i+262144);
    verify();item.push(new Uint8Array(await data.slice(i,end).arrayBuffer()),end===data.size);
    if(performance.now()-sliceTime>13){await yieldUI();sliceTime=performance.now();}
   }
  }
  zip.end();verify();
  if(!closed)throw Error('ZIPの作成が完了していません。');
  return new Blob(buffers,{type:'application/zip'});
 }catch(error){zip.terminate();throw error;}
}

export async function createDesignPackage(scope,{comment,includeDrawing,signal}){
 const {api,alive,status}=scope;
 const source=api.features(),targets=api.exportIds(),epoch=api.documentId(),profile=api.profile();
 if(!targets.length)throw Error('出力対象の部品を選択してください。');
 const current=()=>alive()&&!signal.aborted&&source===api.features()&&epoch===api.documentId()&&
  JSON.stringify(api.exportIds())===JSON.stringify(targets)&&JSON.stringify(api.profile())===JSON.stringify(profile);
 const check=()=>{if(!current())throw Error(signal.aborted?'一括出力を中止しました。':'設計または対象が変わりました。再度出力してください。');};
 const worker=new KernelClient();
 const stop=()=>worker.reset();
 signal.addEventListener('abort',stop,{once:true});
 try{
  check();status('1 / 5　STLの形状を検査中…');
  const stl=await api.checkedStl(source,targets,current,worker);
  check();status('2 / 5　色と部品を確認中…');
  const parts=await api.colorParts(source,targets,current);
  check();
  const groups=parts.some(p=>p.ribPlate)?groupRibExportParts(parts):[{parts}];
  const models=[];
  for(const [i,g] of groups.entries()){
   const {data,colorCount}=await packColor3mfAsync(g.parts,{asBlob:true,printProfile:profile,isCurrent:current,background:true});
   check();models.push({data,colorCount,suffix:groups.length>1?'-plate-'+(i+1):''});
  }
  const records=parts.map(p=>({...partStats(p),id:p.group?.id||p.id}));
  const csv=partReportCsv(partReport(records,source));
  let projection;
  if(includeDrawing){
   status('3 / 5　平面・正面・右側面を投影中…');
   projection=await worker.request({features:source,spec:{type:'orthographic',targets,views:['top','front','right'],sections:[],
    threadDisplay:{metric:'slanted',pipe:'slanted',timeout:0,bodies:[]}}},300000);
   check();
  }
  status('4 / 5　設計の版を記録中…');
  const item=await recordRevision(api,comment||'設計一式を出力',current);
  const version=revisionLabel(item.number),base=revisionName(item.name,item.number),doc=await versions.read(item.id);
  check();
  const entries=[[base+'.forma.json',doc],[base+'.stl',stl],...models.map(m=>[base+m.suffix+'.3mf',m.data])];
  const numbered=targets.filter(savedCode);
  const partNumbers=[];
  for(const [i,id] of numbered.entries()){
   const code=savedCode(id),file=base+'-'+code+'.stl';
   status('番号付きSTL　'+(i+1)+' / '+numbered.length);
   const data=targets.length===1?stl:await api.checkedStl(source,[id],current,worker);
   check();entries.push([file,data]);
   partNumbers.push({id,code,name:api.bodyName(id),file});
  }
  if(projection)entries.push([base+'-三面図.svg',automaticSheet(projection,productionTitle(targets,item.name),version)]);
  entries.push([base+'-部品表.csv',csv]);
  const manifest={format:'forma-design-package',version:1,project:item.project,id:item.id,revision:version,comment:item.comment,
   savedAt:new Date(item.time).toISOString(),units:'mm',printProfile:profile,targets,partNumbers,files:entries.map(([file,data])=>({file,bytes:new Blob([data]).size})),
   plates:models.map(({colorCount},i)=>({number:i+1,colors:colorCount,parts:groups[i].parts.length}))};
  entries.push([base+'-manifest.json',JSON.stringify(manifest,null,2)]);
  status('5 / 5　'+version+' をZIPにまとめています…');
  const zip=await packageZip(entries,check);
  check();api.download(zip,base+'.zip','application/zip');
  return {base,id:item.id,targets,count:entries.length,bytes:zip.size};
 }finally{signal.removeEventListener('abort',stop);worker.reset();}
}
