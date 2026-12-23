import {offsetThreadProfile} from './thread-pull.js';

// Shared radial/axial sections for the real sweep and the drawing-only
// revolved profile. The last edge is embedded in the cylinder.
function adjusted(points,spec,adjustRoot=true){
 if(!spec.threadFaceOffsets)return points;
 const offsets=[...spec.threadFaceOffsets];
 if(adjustRoot)offsets[3]=Math.max(offsets[3]||0,-(spec.threadCylinderOffset||0));
 return offsetThreadProfile(points,offsets);
}

export function metricShaftProfile(radius,spec){
 const {pitch}=spec,h=pitch*.541266,root=radius-h-pitch*.02;
 if(root<=0)throw Error('直径に対してピッチが大きすぎます');
 // The male profile occupies the gap between successive female ridges.
 const slope=.325/.561266,crestHalf=pitch*(.5-.45+.02*slope),rootHalf=pitch*(.375+.04*slope);
 const points=adjusted([[-pitch*.02,-rootHalf],[h+pitch*.02,-crestHalf],[h+pitch*.02,crestHalf],[-pitch*.02,rootHalf]],spec);
 if(points.some(p=>root+p[0]<=0))throw Error('ねじの調整距離が大きすぎます');
 return {root,points};
}

export function threadRidgeProfile(spec,internal){
 const {pitch:p,wire}=spec,sign=internal?-1:1;
 // A v2 shaft uses metricShaftProfile. Retain the older, additive
 // profiles for legacy documents that use the same sweep code.
 const points=spec.profile==='metric60'?
  [[-sign*p*.02,-p*.45],[sign*p*.541266,-p*.125],[sign*p*.541266,p*.125],[-sign*p*.02,p*.45]]:
  [[-sign*wire/2,-wire/2],[sign*wire/2,0],[-sign*wire/2,wire/2]];
 return adjusted(points,spec,internal);
}
