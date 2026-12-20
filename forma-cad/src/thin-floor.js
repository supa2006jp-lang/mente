// A floor belongs to a closed sketch extrusion. It never changes the
// source sketch, the exterior offset or the separate plate extension.
export function canAddThinFloor(f){
 const r=f.region;
 return f.mode==='thin'&&['new','join'].includes(f.operation)&&
  (['rect','circle','ellipse'].includes(f.profile)||f.profile==='region'&&!!r&&
   !r.cadFace&&!r.bodyId&&!r.rimWidth&&!r.overlapSource);
}
export function validateThinFloor(f){
 const thickness=f?.thinFloor;
 if(thickness===undefined)return;
 if(f.kind==='sketch'||!canAddThinFloor(f))throw Error('底を付けるには閉じたスケッチを選び、薄い押し出しで新規または結合を指定してください。');
 if(!Number.isFinite(thickness)||thickness<.1)throw Error('底の厚さは0.1 mm以上で入力してください。');
 const span=Math.abs(f.depth)*(f.symmetric?2:1);
 if(thickness>=span)throw Error('底の厚さは押し出しの全長（'+Number(span.toFixed(6))+' mm）より小さくしてください。');
}
