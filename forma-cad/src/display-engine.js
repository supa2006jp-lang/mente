// Only a dedicated verification worker can be shared between files. The
// decoder, the receipt inbox and the active shape queue are per request.
export const displayEngineIdleMs=20000;
export function canKeepDisplayEngine(packet,device=globalThis.navigator,hidden=globalThis.document?.hidden){
 return !!packet&&!packet.warnings?.length&&!packet.fallbacks&&!hidden&&
  (device?.deviceMemory??4)>=4&&(device?.hardwareConcurrency??2)>=4&&
  (packet.engineBytes||0)<=(device?.deviceMemory>=16?768:device?.deviceMemory>=8?384:128)*1024*1024;
}
export function cancelDisplayVerification(client){
 // An in-flight native call must be terminated, even during the brief
 // interval before the first progress message. Idle workers keep their timer.
 if(client.active!==null||client.pending.size)client.reset();
}

// File size is only a scheduling hint. The decoded file and its verified
// receipts still determine whether we actually run the geometry checks.
export function prewarmDisplayEngine(client,file,device=globalThis.navigator,hidden=globalThis.document?.hidden){
 if(hidden||!(file?.size>=4*1024*1024)||device?.connection?.saveData||
  (device?.hardwareConcurrency||1)<4||(device?.deviceMemory??4)<4)return false;
 return client.primeDisplayEngine();
}
