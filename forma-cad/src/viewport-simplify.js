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
export async function displayIndex({positions,indices,normals}){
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
  const target=Math.max(256,Math.floor(length/3*.25))*3;
  const [index,relative]=s.simplifyWithAttributes(ix,positions,3,normals,3,[.003,.003,.003],
   null,target,.0015,['LockBorder']);
  if(index.length>0&&index.length<=length*.85&&relative>=0&&relative<=.00151)
   return {index,span,error:relative*span};
 }catch{/* WebAssembly unavailable or an unsupported mesh. Use full detail. */}
}
