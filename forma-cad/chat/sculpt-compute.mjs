import {replaySculptStrokes,storeSculptCheckpoint,sameSculptBase} from '../src/sculpt-replay.js';
import {sculptDisplayMesh} from '../src/sculpt-display.js';
import {sculptDiagnostic} from '../src/sculpt-diagnostics.js';
import {readSculptLayers,sculptLayerWeight} from '../src/sculpt-studio.js';
import {applySculptStroke,SCULPT_MAX_TRIANGLES} from '../src/sculpt-mesh.js';
import {prepareSculptSymmetry,rememberSculptSymmetry} from '../src/sculpt-symmetry.js';
// Worker messages clone arrays, losing WeakMap entries. Keep the established
// vertex/face pairing so subdivision ordering is identical to native replay.
function restorePairing(mesh){
 const p=mesh.symmetryPairing,n=mesh.vertices.length/3;if(!p||!Number.isInteger(p.axis)||p.axis<0||p.axis>2||!Number.isFinite(p.offset)||!Array.isArray(p.pairs)||p.pairs.length!==n)return;
 const epsilon=Math.max(1e-5,...mesh.vertices.map(v=>Math.abs(v)*2e-7));for(let i=0;i<n;i++){const j=p.pairs[i];if(!Number.isInteger(j)||j<0||j>=n||p.pairs[j]!==i)return;for(let k=0;k<3;k++)if(Math.abs(mesh.vertices[i*3+k]-(k===p.axis?2*p.offset-mesh.vertices[j*3+k]:mesh.vertices[j*3+k]))>epsilon)return;}
 const faceKey=ids=>[...ids].sort((a,b)=>a-b).join(','),faces=new Set();for(let i=0;i<mesh.triangles.length;i+=3)faces.add(faceKey(mesh.triangles.slice(i,i+3)));for(let i=0;i<mesh.triangles.length;i+=3)if(!faces.has(faceKey(mesh.triangles.slice(i,i+3).map(id=>p.pairs[id]))))return;
 rememberSculptSymmetry(mesh,p.axis,p.offset,p.pairs);
}
export function computeSculpt({mesh,reference,strokes=[],symmetry='none',offset=0,partial=false,layers,displayMode='auto',prefixStrokes},progress=()=>{}){
 layers=readSculptLayers(layers);restorePairing(mesh);let current=mesh,accepted=[],warning='',diagnostic=null,cached=0;
 if(!partial&&sameSculptBase(mesh,reference)){const replay=replaySculptStrokes(reference,strokes,layers,progress);current=replay.mesh;cached=replay.cached;accepted=strokes;}
 else for(const [i,s]of strokes.entries()){progress({done:i,total:strokes.length});try{current=applySculptStroke(current,s,{reference,layerWeight:sculptLayerWeight(s,layers),allowNoop:!!layers&&!partial});accepted.push(s);if(prefixStrokes&&(prefixStrokes.length+accepted.length)%300===0)storeSculptCheckpoint(reference,[...prefixStrokes,...accepted],layers,current);if(current.refinementLimited)warning='この編集の面数上限で細分化を止めました。';else if(current.safetyScale<1)warning='面の交差を避けるため変形量を抑えました。';if(warning)diagnostic=sculptDiagnostic(warning,current,s);}catch(e){if(!partial)throw e;warning=e.message;diagnostic=sculptDiagnostic(warning,current,s);break;}}
 const axis='XYZ'.indexOf(symmetry),paired=axis>=0?prepareSculptSymmetry(current,axis,offset,current.maxTriangles??8000):null,pairing=paired?.matched&&paired.mesh.vertices===current.vertices?{symmetryPairing:{axis,offset,pairs:[...paired.pairs]}}:{};progress({done:strokes.length,total:strokes.length,cached});return {mesh:{...current,...pairing,displayMesh:sculptDisplayMesh(current,displayMode),symmetryState:{axis:symmetry,offset,matched:!!paired?.matched,reason:paired?.reason}},accepted,warning,diagnostic,cached};
}
