import {parentPort} from 'node:worker_threads';
import fs from 'node:fs/promises';
globalThis.self={location:{href:new URL('../../node_modules/replicad-opencascadejs/dist/replicad_single.js',import.meta.url).href},postMessage:data=>parentPort.postMessage(data)};
globalThis.fetch=async url=>new Response(await fs.readFile(url));
await import('../../src/coil-motion-worker.js');
parentPort.on('message',data=>self.onmessage({data}));
