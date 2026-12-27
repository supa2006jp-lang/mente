import {createSketchAnalysisEngine} from './sketch-region-analysis.js';
const analyze=createSketchAnalysisEngine();
self.onmessage=({data})=>{
 try{self.postMessage({id:data.id,result:analyze(data.spec)});}
 catch(e){self.postMessage({id:data.id,error:e.message||String(e)});}
};
