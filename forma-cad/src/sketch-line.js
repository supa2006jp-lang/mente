import * as THREE from 'three';
import {Line2} from 'three/addons/lines/Line2.js';
import {LineSegments2} from 'three/addons/lines/LineSegments2.js';
import {LineGeometry} from 'three/addons/lines/LineGeometry.js';
import {LineSegmentsGeometry} from 'three/addons/lines/LineSegmentsGeometry.js';
import {LineMaterial} from 'three/addons/lines/LineMaterial.js';

// Keep the original line for picking. Screen-width strokes provide a white
// border over colored axes and stay legible at every zoom and pixel ratio.
export function sketchLine(geometry,{color=0x245d99,depthTest=true,order=4,segments=false,planeNormal=null,construction=false}={}){
 const line=segments?new THREE.LineSegments(geometry,new THREE.LineBasicMaterial({color,transparent:true,opacity:0,depthTest,depthWrite:false})):new THREE.Line(geometry,new THREE.LineBasicMaterial({color,transparent:true,opacity:0,depthTest,depthWrite:false}));
 line.renderOrder=order;
 for(const [stroke,width,layer] of [[0xffffff,6,.1],[color,3,.2]]){
  const g=segments?new LineSegmentsGeometry():new LineGeometry();g.setPositions(Array.from(geometry.attributes.position.array));
  const material=new LineMaterial({color:stroke,linewidth:construction?Math.max(1,width-1):width,dashed:construction,dashSize:1.5,gapSize:1,worldUnits:false,transparent:true,depthTest,depthWrite:false,polygonOffset:depthTest,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
  if(depthTest&&planeNormal){
   // Line2 widens in screen space. Restore the sketch plane's depth at each
   // widened vertex, then bias it slightly to avoid fighting the solid face.
   // Both border and core follow the same plane and retain solid occlusion.
   material.onBeforeCompile=shader=>{
    shader.uniforms.sketchPlaneNormal={value:planeNormal.clone()};
    shader.vertexShader='uniform vec3 sketchPlaneNormal;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('gl_Position = clip;', ` 
     #ifndef WORLD_UNITS
      vec3 planeN = normalize(mat3(modelViewMatrix) * sketchPlaneNormal);
      vec3 anchor = (position.y < 0.5) ? start.xyz : end.xyz;
      vec2 ndc = clip.xy / clip.w;
      if (projectionMatrix[2][3] == -1.0) {
       vec3 ray = vec3((ndc + vec2(projectionMatrix[2][0], projectionMatrix[2][1])) / vec2(projectionMatrix[0][0], projectionMatrix[1][1]), -1.0);
       float denominator = dot(planeN, ray);
       if (abs(denominator) > 0.01) {
        vec4 planeClip = projectionMatrix * vec4(ray * (dot(planeN, anchor) / denominator), 1.0);
        clip.z = planeClip.z / planeClip.w * clip.w;
       }
      } else if (abs(planeN.z) > 0.01) {
       vec2 xy = (ndc - vec2(projectionMatrix[3][0], projectionMatrix[3][1])) / vec2(projectionMatrix[0][0], projectionMatrix[1][1]);
       float z = (dot(planeN, anchor) - dot(planeN.xy, xy)) / planeN.z;
       clip.z = (projectionMatrix * vec4(xy, z, 1.0)).z;
      }
     #endif
     gl_Position = clip;
    `);
   };
   material.customProgramCacheKey=()=> 'sketch-plane-stroke-v1';
  }
  const display=segments?new LineSegments2(g,material):new Line2(g,material);if(construction)display.computeLineDistances();display.renderOrder=order+layer;display.raycast=()=>{};display.userData.sketchStroke=true;line.add(display);
 }
 return line;
}
export function updateSketchLine(line,geometry){
 line.geometry.dispose();line.geometry=geometry;
 const positions=Array.from(geometry.attributes.position.array);
 for(const child of line.children)if(child.userData.sketchStroke){
  // The renderer caches the first instanced vertex count. Replacing the stroke
  // geometry lets growing previews draw every segment and frees old GPU buffers.
  const next=child.geometry.isLineGeometry?new LineGeometry():new LineSegmentsGeometry();
  next.setPositions(positions);child.geometry.dispose();child.geometry=next;
 }
}

// The same sketch can be cloned by undo, or edited in place by a constraint.
// Keep a value snapshot of just the inputs to makeSketchGeometry and the stroke.
const sketchDrawingKeys=new WeakMap();
function drawingKey(f){
 return JSON.stringify([f.profile,f.plane,f.frame,f.x,f.y,f.z,f.width,f.height,f.diameter,
  f.angle,f.points,f.closed,f.tangents,f.tangentLengths,!!f.construction]);
}
export function reconcileSketchObjects(group,features,selected,create,dispose){
 const previous=new Map(group.children.map(o=>[o.userData.featureId,o])),ordered=[];
 for(const f of features){
  if(f.kind!=='sketch'||f.groupHidden)continue;
  const key=drawingKey(f),color=f.construction?0x8a65b5:f.id===selected?0x00799f:0x245d99;
  let object=previous.get(f.id);
  const cached=sketchDrawingKeys.get(object);
  if(cached?.key===key){
   previous.delete(f.id);
   // Selection only changes the inner stroke. Preserve the white outline,
   // pick geometry and temporary visibility managed by interactive tools.
   if(!object.isPoints&&cached.color!==color){
    object.material.color.setHex(color);
    object.children[1].material.color.setHex(color);
    cached.color=color;
   }
  }else{
   object=create(f,color);
   object.userData.featureId=f.id;
   sketchDrawingKeys.set(object,{key,color});
   group.add(object);
  }
  ordered.push(object);
 }
 for(const old of previous.values())dispose(old);
 // Reproduce feature order for raycasts, even after inserting/undoing a line.
 for(let i=0;i<ordered.length;i++)if(group.children[i]!==ordered[i])group.children[i]=ordered[i];
}
