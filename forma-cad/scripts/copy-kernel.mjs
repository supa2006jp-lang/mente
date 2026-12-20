import {build} from 'esbuild';
// Only jsPDF's unused HTML and rasterized SVG helpers import these optional packages.
// CAD drawings use the vector renderer and jsPDF's built-in PNG support.
const optionalPdfModules=['html2canvas','dompurify','canvg'];
await build({entryPoints:['src/rib-candidate-pack-worker.js','src/coil-motion-worker.js','src/drawing-pdf-engine.js'],bundle:true,format:'esm',minify:true,outdir:'dist',external:['node:module',...optionalPdfModules]});
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {TEXT_FONT_ASSETS} from '../src/text-fonts.js';
await fs.copyFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm','dist/replicad_single.wasm');
await fs.copyFile('node_modules/manifold-3d/manifold.wasm','dist/manifold.wasm');
await fs.copyFile('node_modules/manifold-3d/LICENSE','dist/manifold-LICENSE.txt');
await fs.copyFile('assets/t-slot-m8.dat','dist/t-slot-m8.dat');
await fs.mkdir('dist/fonts',{recursive:true});
for(const file of TEXT_FONT_ASSETS)await fs.copyFile('assets/fonts/'+file,'dist/fonts/'+file);
// Version the UI, styling and worker together so cached releases cannot mix.
const bytes=await Promise.all(['dist/app.js','dist/kernel-worker.js','dist/sketch-analysis-worker.js','dist/model-rebuild-worker.js','dist/style.css','dist/sculpt-worker.js','dist/print-inspection-worker.js','dist/rib-gcode-worker.js','dist/rib-candidate-pack-worker.js','dist/coil-motion-worker.js','dist/drawing-pdf-engine.js'].map(p=>fs.readFile(p)));
const version=createHash('sha256').update(Buffer.concat(bytes)).digest('hex').slice(0,12);
const html=await fs.readFile('dist/index.html','utf8');
const updated=html.replace(/href="style\.css(?:\?[^\"]*)?"/,'href="style.css?v='+version+'"').replace(/src="app\.js(?:\?[^\"]*)?"/,'src="app.js?v='+version+'"');
if(updated===html&&!html.includes('app.js?v='+version))throw Error('Missing application asset references');
await fs.writeFile('dist/index.html',updated);
console.log('Versioned application assets: '+version);

const previous=JSON.parse(await fs.readFile('dist/release.json','utf8').catch(error=>{if(error.code==='ENOENT')return '{}';throw error;}));
await fs.writeFile('dist/release.json',JSON.stringify({...previous,version}));
