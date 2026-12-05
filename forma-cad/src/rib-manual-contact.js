// Source-space face pick to a contact in the existing local support frame.
export function manualContactAt(p,ref,anchor){
 const a=-p.direction*Math.PI/180,c=Math.cos(a),s=Math.sin(a),dx=ref.point[0]-anchor[0],dy=ref.point[1]-anchor[1],x=dx*c-dy*s,y=dx*s+dy*c,nx=ref.normal[0]*c-ref.normal[1]*s,ny=ref.normal[0]*s+ref.normal[1]*c,dots=[nx,ny,-nx,-ny].slice(0,p.sides),side=dots.indexOf(Math.max(...dots));
 if(Math.hypot(nx,ny)<.7||dots[side]<.5)throw Error('壁へ向く側面をクリックしてください。');
 const b=side*Math.PI/2,tangent=-x*Math.sin(b)+y*Math.cos(b),raw=ref.point[2]-anchor[2]-p.tabHeight/2,height=p.sizing==='print'?Math.round((raw+anchor[2])/p.layerHeight)*p.layerHeight-anchor[2]:raw;
 if(height<=2)throw Error('底面から2 mmより上を選んでください。');
 return {side,height:Number(height.toFixed(6)),tangent:Number(tangent.toFixed(6))};
}
