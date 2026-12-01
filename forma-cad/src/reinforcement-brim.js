import * as THREE from 'three';
import Clipper from 'clipper-lib';
import {cadPosition} from './cad-coordinates.js';
import {reinforcementBrimWidth} from './reinforcement-rib-settings.js';

const scale = 10000, up = new THREE.Vector3(0,0,1);

// Project the oriented part of the closed shell below the section plane.
// Oppositely wound top and bottom faces cancel, preserving holes and overhangs.
function contactSection(geometry, rotation) {
  const positions = cadPosition(geometry), index = geometry.index;
  const vertices = [], faces = [], point = new THREE.Vector3();
  let bottom=Infinity, top=-Infinity;
  for (let i=0; i<positions.count; ++i) {
    point.fromBufferAttribute(positions,i).applyQuaternion(rotation);
    vertices.push([point.x,point.y,point.z]);
    bottom=Math.min(bottom,point.z); top=Math.max(top,point.z);
  }
  const cut = bottom + Math.min(0.02,(top-bottom)/2);
  const xy = (x,y) => ({X:Math.round(x*scale), Y:Math.round(y*scale)});
  for (let i=0, count=index?.count??positions.count; i<count; i+=3) {
    const triangle=[0,1,2].map(j=>vertices[index?index.getX(i+j):i+j]);
    if (triangle.every(v=>v[2]>cut)) continue;
    const path=[];
    for (let j=0; j<3; ++j) {
      const a=triangle[j], b=triangle[(j+1)%3], inside=a[2]<=cut;
      if (inside) path.push(xy(a[0],a[1]));
      if (inside!==(b[2]<=cut)) {
        const t=(cut-a[2])/(b[2]-a[2]);
        path.push(xy(a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])));
      }
    }
    if (path.length>=3 && Clipper.Clipper.Area(path)!==0) faces.push(path);
  }
  const union=new Clipper.Clipper(), section=new Clipper.PolyTree();
  union.AddPaths(faces,Clipper.PolyType.ptSubject,true);
  union.Execute(Clipper.ClipType.ctUnion,section,Clipper.PolyFillType.pftNonZero,Clipper.PolyFillType.pftNonZero);
  return {section,bottom};
}

// Return closed outlines in the body's LOCAL coordinates so they follow a drag or Z rotation.
export function reinforcementBrimContours(geometry, normal=up) {
  const rotation=new THREE.Quaternion().setFromUnitVectors(normal,up);
  const {section,bottom}=contactSection(geometry,rotation);
  const offset=new Clipper.ClipperOffset(2,0.008*scale), expanded=new Clipper.PolyTree();
  offset.AddPaths(Clipper.Clipper.PolyTreeToPaths(section),Clipper.JoinType.jtRound,Clipper.EndType.etClosedPolygon);
  offset.Execute(expanded,reinforcementBrimWidth*scale);
  const inverse=rotation.invert(), contours=[];
  for (let node=expanded.GetFirst(); node; node=node.GetNext()) {
    if (!node.IsHole()) contours.push(node.Contour().map(p=>
      new THREE.Vector3(p.X/scale,p.Y/scale,bottom+0.05).applyQuaternion(inverse)));
  }
  return contours;
}

export function showReinforcementBrim(mesh, visible=true) {
  let outline=mesh.getObjectByName('reinforcement-brim');
  if (!visible) {
    if (outline) outline.visible=false;
    return 0;
  }
  const e=mesh.matrix.elements, normal=new THREE.Vector3(e[2],e[6],e[10]).normalize();
  if (!outline || normal.distanceToSquared(outline.userData.normal)>1e-12) {
    const contours=reinforcementBrimContours(mesh.geometry,normal), segments=[];
    for (const ring of contours) {
      for (let i=0; i<ring.length; ++i) segments.push(ring[i],ring[(i+1)%ring.length]);
    }
    const geometry=new THREE.BufferGeometry().setFromPoints(segments);
    if (outline) {
      outline.geometry.dispose();
      outline.geometry=geometry;
    } else {
      outline=new THREE.LineSegments(geometry,new THREE.LineBasicMaterial({color:0x994bd6,depthTest:false,depthWrite:false}));
      outline.name='reinforcement-brim'; outline.renderOrder=5;
      mesh.add(outline);
    }
    outline.userData.normal=normal;
    outline.userData.contours=contours.length;
  }
  outline.visible=true;
  return outline.userData.contours;
}
