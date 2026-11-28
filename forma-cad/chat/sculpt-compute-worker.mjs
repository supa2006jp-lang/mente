import {computeSculpt} from './sculpt-compute.mjs';
self.onmessage=event=>{const {id,input}=event.data;try{const result=computeSculpt(input,progress=>self.postMessage({id,progress}));self.postMessage({id,result});}catch(e){self.postMessage({id,error:e.message||String(e)});}};
