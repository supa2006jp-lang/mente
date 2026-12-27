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
