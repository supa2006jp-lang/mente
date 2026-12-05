import {printSupportExportMesh} from './print-support-export-mesh.js';
import {verifiedCadMesh} from './verified-cad-mesh.js';
import {indexedPrintSupportMesh} from './print-support-3mf-mesh.js';

// On a cylindrical face with several aligned tabs OCCT can triangulate three
// collinear trim vertices as a face. Split its neighbour at the existing middle
// vertex, preserving the exact surface, normals, face IDs and triangle ranges.
function subdivideAtCollinearNodes(mesh) {
  const t=mesh.triangles.slice(), v=mesh.vertices;
  const pos=i=>v.slice(3*i,3*i+3);
  const difference=(a,b)=>a.map((x,i)=>x-b[i]);
  const lengthSq=(a,b)=>a.reduce((n,x,i)=>n+(x-b[i])**2,0);
  let changed=false;
  for(const group of mesh.faceGroups){
    const start=group.start,end=start+group.count;
    for(let i=start;i<end;i+=3){
      const ids=t.slice(i,i+3), points=ids.map(pos), u=difference(points[1],points[0]), w=difference(points[2],points[0]);
      if(u[1]*w[2]!==u[2]*w[1]||u[2]*w[0]!==u[0]*w[2]||u[0]*w[1]!==u[1]*w[0])continue;
      const lens=points.map((p,k)=>lengthSq(p,points[(k+1)%3]));
      if(Math.min(...lens)===0)continue;
      const k=lens.indexOf(Math.max(...lens)),a=ids[k],b=ids[(k+1)%3],mid=ids[(k+2)%3];
      const peers=[];
      for(let j=start;j<end;j+=3){
        if(j===i)continue;
        for(let n=0;n<3;n++)if(t[j+n]===b&&t[j+(n+1)%3]===a)peers.push([j,t[j+(n+2)%3]]);
      }
      if(peers.length!==1)continue;
      const [slot,opposite]=peers[0];
      if(opposite===mid)continue;
      t.splice(slot,3,b,mid,opposite);t.splice(i,3,mid,a,opposite);changed=true;
    }
  }
  return changed?{...mesh,triangles:t}:mesh;
}

export function reinforcementRibMesh(shape,options) {
  const mesh=printSupportExportMesh(shape,{meshShape:s=>verifiedCadMesh(s,options)});
  try { indexedPrintSupportMesh(mesh); return mesh; } catch {
    const corrected=subdivideAtCollinearNodes(mesh);
    indexedPrintSupportMesh(corrected);
    return corrected;
  }
}

