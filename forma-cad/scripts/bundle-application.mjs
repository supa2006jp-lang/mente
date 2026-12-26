import {build} from 'esbuild';
import path from 'node:path';

// Workers are standalone module entries. Only split the page graph, so a
// lazy command can share the live app's Three.js classes and session state.
const workers=['kernel','sketch-analysis','model-rebuild','sculpt','print-inspection',
 'rib-gcode','rib-candidate-pack','coil-motion','viewport-analysis','document','export-io'];
export async function bundleApplication(outdir='dist',options={}){
 const config={bundle:true,format:'esm',minify:true,outdir,metafile:true,external:['node:module'],...options};
 const ui=await build({...config,entryPoints:['src/app.js'],splitting:true,chunkNames:'lazy-[name]-[hash]'});
 // Only jsPDF's HTML and rasterized SVG helpers import these optional packages.
 const jobs=await build({...config,entryPoints:[...workers.map(w=>'src/'+w+'-worker.js'),'src/drawing-pdf-engine.js'],
  external:[...config.external,'html2canvas','dompurify','canvg']});
 const outputs=ui.metafile.outputs;
 const initial=new Set();
 function follow(file){
  if(initial.has(file))return;
  initial.add(file);
  for(const item of outputs[file].imports){
   if(!item.external&&item.kind==='import-statement')follow(item.path);
  }
 }
 follow(Object.keys(outputs).find(f=>outputs[f].entryPoint==='src/app.js'));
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
