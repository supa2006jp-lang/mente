import {build} from 'esbuild';
import path from 'node:path';
import {createHash} from 'node:crypto';
import fs from 'node:fs/promises';

// Splitting each editor separately yields many tiny, eagerly loaded shared
// chunks. Link the static dependencies of the page into one real ESM module.
// Keep dynamic imports and their importers outside it, so opening an editor
// stays optional and all tools share the very same classes and stores.
async function linkStartup(page,outdir){
 const config={outdir,bundle:true,format:'esm',minify:true,metafile:true,write:false};
 const meta=new Map(Object.entries(page.metafile.outputs).map(([file,m])=>[path.basename(file),m]));
 const sources=new Map(page.outputFiles.map(f=>[path.basename(f.path),f.text]));
 const common=new Set(),visited=new Set();
 function collect(name){
  if(visited.has(name))return common.has(name);
  visited.add(name);
  let staticOnly=name!=='app.js';
  for(const item of meta.get(name).imports){
   if(item.external)continue;
   if(item.kind!=='import-statement'||!collect(path.basename(item.path)))staticOnly=false;
  }
  if(staticOnly)common.add(name);
  return staticOnly;
 }
 collect('app.js');
 if(common.size<2)return {ui:page};
 // Each input has its own minified export names. Alias those public names
 // rather than rewriting source text or copying mutable objects.
 const exposes=[],aliases=new Map();
 for(const name of common){
  const {exports}=meta.get(name),prefix='e'+exposes.length+'_';
  const expose=exports.map((n,i)=>n+' as '+prefix+i);
  const alias=exports.map((n,i)=>prefix+i+' as '+n);
  exposes.push('export{'+expose.join(',')+'}from "./'+name+'";');
  aliases.set(name,'export{'+alias.join(',')+'}from "forma:shared";');
 }
 function modules(pass,shared){
  const content=new Map();
  return {name:'forma-'+pass,setup(b){
   b.onResolve({filter:/.*/},args=>{
    if(args.path==='forma:shared')return {path:'./'+shared,external:true};
    const name=path.basename(args.path);
    // Resolve only aliases in the middle pass. Editing modules must stay
    // separate so esbuild can give all linked assets fresh content hashes.
    if(!sources.has(name)||pass==='aliases'&&args.kind!=='entry-point'&&!common.has(name))
     return {path:args.path,external:true};
    const original=pass==='page'&&meta.get(name)?.entryPoint;
    const id=original?path.basename(original):name;
    if(content.has(id)&&content.get(id)!==sources.get(name))throw Error('Ambiguous module '+id);
    content.set(id,sources.get(name));
    return {path:id,namespace:'compiled'};
   });
   b.onLoad({filter:/.*/,namespace:'compiled'},args=>({contents:content.get(args.path),loader:'js'}));
  }};
 }
 sources.set('common.js',exposes.join('\n'));
 const core=await build({...config,entryPoints:['common.js'],entryNames:'lazy-common-[hash]',plugins:[modules('core')]});
 const shared=path.basename(core.outputFiles[0].path);
 sources.delete('common.js');
 for(const [name,code] of aliases)sources.set(name,code);
 const rest=[...sources.keys()].filter(name=>!common.has(name));
 const linked=await build({...config,entryPoints:rest,plugins:[modules('aliases',shared)]});
 sources.clear();
 for(const f of linked.outputFiles)sources.set(path.basename(f.path),f.text);
 const ui=await build({...config,entryPoints:['app.js'],splitting:true,chunkNames:'lazy-[name]-[hash]',plugins:[modules('page')]});
 ui.outputFiles.push(...core.outputFiles);
 Object.assign(ui.metafile.outputs,core.metafile.outputs);
 return {ui,shared};
}

// Workers are standalone module entries. Only split the page graph, so a
// lazy command can share the live app's Three.js classes and session state.
const workers=['kernel','sketch-analysis','model-rebuild','sculpt','print-inspection',
 'rib-gcode','rib-candidate-pack','coil-motion','organic-pose','organic-mesh','viewport-analysis','document','export-io'];
// A menu/CSS update still gets a new release URL, but does not change
// these identities. Hash the actual compiled worker (including every static
// dependency) and the native binaries used by the CAD kernel. Hash before
// stamping so the embedded key never participates in its own calculation.
const marker='__FORMA_COMPUTATION_KEY__'.padEnd(64,'_');
export function computationKeys(entries,binaries){
 const digest=files=>{
  const hash=createHash('sha256');
  for(const file of files)hash.update(String(file.byteLength)+':').update(file);
  return hash.digest('hex');
 };
 const kernel=digest([entries.get('kernel-worker.js'),...binaries]);
 return new Map([
  ['kernel-worker.js',kernel],
  ['document-worker.js',digest([Buffer.from(kernel),entries.get('document-worker.js')])],
  ...['viewport-analysis-worker.js','model-rebuild-worker.js'].map(name=>[name,digest([entries.get(name)])])
 ]);
}
async function stampWorkers(files){
 const inputs=new Map(files.map(f=>[path.basename(f.path),f.contents]));
 const bins=await Promise.all(['replicad-opencascadejs/dist/replicad_single.wasm','manifold-3d/manifold.wasm']
  .map(file=>fs.readFile('node_modules/'+file)));
 const keys=computationKeys(inputs,bins);
 for(const f of files){
  const key=keys.get(path.basename(f.path));
  if(!key)continue;
  const code=f.text;
  if(!code.includes(marker))throw Error('Missing calculation key in '+f.path);
  f.contents=Buffer.from(code.replaceAll(marker,key));
 }
}

export async function bundleApplication(outdir='dist',options={}){
 const config={bundle:true,format:'esm',minify:true,outdir,metafile:true,external:['node:module'],...options};
 const page=await build({...config,write:false,entryPoints:['src/app.js'],splitting:true,chunkNames:'lazy-[name]-[hash]'});
 const {ui,shared}=await linkStartup(page,outdir);
 if(config.write!==false){
  await fs.mkdir(outdir,{recursive:true});
  await Promise.all(ui.outputFiles.map(f=>fs.writeFile(f.path,f.contents)));
 }
 // Only jsPDF's HTML and rasterized SVG helpers import these optional packages.
 const jobs=await build({...config,write:false,define:{...config.define,__FORMA_COMPUTATION__:JSON.stringify(marker)},entryPoints:[...workers.map(w=>'src/'+w+'-worker.js'),'src/drawing-pdf-engine.js'],
  external:[...config.external,'html2canvas','dompurify','canvg']});
 await stampWorkers(jobs.outputFiles);
 if(config.write!==false)await Promise.all(jobs.outputFiles.map(f=>fs.writeFile(f.path,f.contents)));
 const outputs=ui.metafile.outputs;
 const initial=new Set();
 function follow(file){
  if(initial.has(file))return;
  initial.add(file);
  for(const item of outputs[file].imports){
   if(!item.external&&item.kind==='import-statement')follow(item.path);
  }
 }
 follow(Object.keys(outputs).find(f=>path.basename(f)==='app.js'));
 if(shared)initial.add(shared);
 const preload=[...initial].map(f=>path.basename(f)).filter(name=>name!=='app.js').sort();
 const files=[...Object.keys(outputs),...Object.keys(jobs.metafile.outputs)].map(f=>path.basename(f)).sort();
 return {files,preload,ui,jobs};
}

export function versionedPage(html,version,preload){
 const links=preload.map(f=>'<link rel="modulepreload" data-forma-shared href="'+f+'">').join('');
 return html.replace(/<link rel="modulepreload" data-forma-shared href="[^"]+">/g,'').replace('</head>',links+'</head>')
  .replace(/href="style\.css(?:\?[^"]*)?"/,'href="style.css?v='+version+'"')
  .replace(/src="app\.js(?:\?[^"]*)?"/,'src="app.js?v='+version+'"');
}
