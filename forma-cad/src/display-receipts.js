// The kernel and its client exchange messages in FIFO order. A receipt is
// valid only for one request on one worker. References never enter IndexedDB.
export function displayReceipts(){
 const posted=new WeakMap();
 let serial=0;
 return {
  send(entry,mesh,progress,resident){
   const {featureIndex,outputIndex}=entry,receipt=++serial;
   progress({displayPart:{featureIndex,outputIndex,...(resident?{resident}:{mesh}),receipt}});
   // If postMessage failed, or the batch was retried with a different mesh,
   // the final reply must still contain the complete data.
   posted.set(entry.mesh,[receipt,featureIndex,outputIndex]);
  },
  finish(result,records){
   const packed=result.packed;
   if(!packed||packed.slots.length!==records.length)return result;
   const early=[],meshes=[],indices=new Map();
   for(const [i,[f,o,j]] of packed.slots.entries()){
    const entry=records[i],ref=posted.get(entry.mesh);
    if(entry.featureIndex!==f||entry.outputIndex!==o)return result;
    if(ref&&ref[1]===f&&ref[2]===o)indices.set(j,ref);
   }
   if(!indices.size)return result;
   for(const [j,m] of packed.meshes.entries()){
    const ref=indices.get(j);
    if(ref)early.push([j,...ref]);
    else meshes.push(m);
   }
   return {...result,packed:{...packed,early,meshes},reusedPackets:early.length};
  }
 };
}

export function displayInbox(){
 const seen=new Map();
 return {
  accept({receipt,featureIndex,outputIndex,mesh}){
   if(Number.isSafeInteger(receipt)&&mesh&&!seen.has(receipt))
    seen.set(receipt,{featureIndex,outputIndex,mesh});
  },
  restore({packed}){
   if(!packed?.early)return true;
   const {early,meshes,slots}=packed,length=early.length+meshes.length;
   if(length>slots.length)return false;
   const result=new Array(length),keys=new Set(slots.map(([f,o,i])=>f+':'+o+':'+i));
   for(const [index,receipt,f,o] of early){
    const entry=seen.get(receipt);
    if(!Number.isInteger(index)||index<0||index>=length||result[index]||
      !keys.has(f+':'+o+':'+index)||!entry||entry.featureIndex!==f||entry.outputIndex!==o)return false;
    result[index]=entry.mesh;
   }
   for(let i=0,k=0;i<length;i++)if(!result[i])result[i]=meshes[k++];
   packed.meshes=result;
   delete packed.early;
   seen.clear();
   return true;
  }
 };
}
