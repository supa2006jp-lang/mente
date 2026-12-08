import {Worker} from 'node:worker_threads';
export function coilNodeFactory(){
 const worker=new Worker(new URL('./coil-motion-node-worker.mjs',import.meta.url));
 const bridge={postMessage:data=>worker.postMessage(data),terminate:()=>worker.terminate()};
 worker.on('message',data=>bridge.onmessage?.({data}));worker.on('error',error=>bridge.onerror?.(error));
 return bridge;
}
