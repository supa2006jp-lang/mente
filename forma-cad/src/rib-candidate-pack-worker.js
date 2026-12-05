import {packColor3mf} from './color-3mf.js';
self.onmessage=({data})=>{try{const result=packColor3mf(data.parts,data.options);self.postMessage({data:result.data},[result.data.buffer]);}catch(e){self.postMessage({error:e.message});}};
