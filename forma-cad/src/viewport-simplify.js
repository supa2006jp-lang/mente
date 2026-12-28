// Loaded only in the analysis worker. Reduce the draw index, never the source
// coordinates. Keep open boundaries fixed and use normals to penalize changes
// to sharp edges. The renderer checks the projected error again on each frame.
/*!
 * meshoptimizer, Copyright (C) 2016-2026 Arseny Kapoulkine
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 * The above copyright notice and this permission notice shall be included in
 * all copies or substantial portions of the Software.
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
 * THE SOFTWARE.
 */
// A painted CAD surface normally has independent vertices per triangle.
// Weld only exact position/normal/colour matches. Pin every split at a
// colour seam, and a witness triangle for each colour including tiny marks.
// Unsupported gradients and transparent paint retain their full-resolution pass.
function paintedIndex(s,ix,positions,normals,colors,size){
 const count=positions.length/3;
 if(!(colors instanceof Float32Array)||![3,4].includes(size)||colors.length!==size*count)return;
 const tags=new Uint8Array(count),palette=new Map();
 for(let i=0,k=0;i<count;i++,k+=size){
  if(size===4&&colors[k+3]!==1)return;
  if(i&&colors[k]===colors[k-size]&&colors[k+1]===colors[k+1-size]&&colors[k+2]===colors[k+2-size]){
   tags[i]=tags[i-1];continue;
  }
  if(!Number.isFinite(colors[k]+colors[k+1]+colors[k+2]))return;
  const key=colors[k]+','+colors[k+1]+','+colors[k+2];
  if(!palette.has(key)){
   if(palette.size>=256)return;
   palette.set(key,palette.size);
  }
  tags[i]=palette.get(key);
 }
 const remap=s.generatePositionRemap(positions,3);
 const lock=new Uint8Array(count),mapped=new Uint32Array(ix.length),used=new Set();
 for(let i=0;i<ix.length;i++){
  const a=ix[i],b=remap[a];
  if(tags[a]!==tags[ix[i-i%3]])return;
  if(a!==b&&(tags[a]!==tags[b]||normals[a*3]!==normals[b*3]||
      normals[a*3+1]!==normals[b*3+1]||normals[a*3+2]!==normals[b*3+2])){
   lock[a]=lock[b]=1;
   mapped[i]=a;
  }else mapped[i]=b;
  if(i%3===2&&!used.has(tags[a])){
   used.add(tags[a]);
   lock[mapped[i-2]]=lock[mapped[i-1]]=lock[mapped[i]]=1;
  }
 }
 // Unreferenced seam duplicates also look like open boundaries to the
 // simplifier. Compact this temporary index and map back to the original.
 const [compact,n]=s.compactMesh(mapped);
 if(!(n>0&&n<=count))return;
 const source=new Uint32Array(n),fixed=new Uint8Array(n);
 const points=new Float32Array(n*3),vectors=new Float32Array(n*3);
 for(let i=0;i<compact.length;i++){
  const k=compact[i];
  if(k>=n)continue;
  source[k]=i;fixed[k]=lock[i];
  for(let j=0;j<3;j++){
   points[3*k+j]=positions[3*i+j];vectors[3*k+j]=normals[3*i+j];
  }
 }
 return {mapped,lock:fixed,positions:points,normals:vectors,restore};
 function restore(index){
  for(let i=0;i<index.length;i++){
   if(index[i]>=n)return false;
   index[i]=source[index[i]];
  }
  const retained=new Set();
  for(let i=0;i<index.length;i+=3){
   const tag=tags[index[i]];
   if(tag!==tags[index[i+1]]||tag!==tags[index[i+2]])return false;
   retained.add(tag);
  }
  return retained.size===used.size;
 }
}
export async function displayIndex({positions,indices,normals,colors,colorSize}){
 const length=indices?.length??positions.length/3;
 if(length<2048*3||length>3_000_000||length%3||
    !(positions instanceof Float32Array)||!(normals instanceof Float32Array)||
    normals.length!==positions.length||positions.length>9_000_000)return;
 try{
  const {MeshoptSimplifier:s}=await import('three/addons/libs/meshopt_simplifier.module.js');
  if(!s.supported)return;
  await s.ready;
  const ix=indices??Uint32Array.from({length},(_,i)=>i);
  if(ix.some(i=>i>=positions.length/3))return;
  const span=s.getScale(positions,3);
  if(!(span>0&&Number.isFinite(span)))return;
  const painted=colors!==undefined?paintedIndex(s,ix,positions,normals,colors,colorSize):null;
  if(!painted&&colors!==undefined)return;
  const target=Math.max(256,Math.floor(length/3*.25))*3;
  const [index,relative]=s.simplifyWithAttributes(painted?.mapped??ix,painted?.positions??positions,3,painted?.normals??normals,3,[.003,.003,.003],
   painted?.lock??null,target,.0015,['LockBorder']);
  if(index.length>0&&index.length<=length*.85&&relative>=0&&relative<=.00151&&(!painted||painted.restore(index)))
   return {index,span,error:relative*span,...(painted?{colorSize}:{})};
 }catch{/* WebAssembly unavailable or an unsupported mesh. Use full detail. */}
}
