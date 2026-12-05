import * as R from 'replicad';
const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function rayHits(mesh,origin,direction){
 const {vertices:v,triangles:t}=mesh,hits=[];
 for(let i=0;i<t.length;i+=3){const a=v.slice(t[i]*3,t[i]*3+3),b=v.slice(t[i+1]*3,t[i+1]*3+3),c=v.slice(t[i+2]*3,t[i+2]*3+3),u=sub(b,a),w=sub(c,a),h=cross(direction,w),det=dot(u,h);if(Math.abs(det)<1e-10)continue;const s=sub(origin,a),x=dot(s,h)/det;if(x< -1e-7||x>1+1e-7)continue;const q=cross(s,u),y=dot(direction,q)/det;if(y< -1e-7||x+y>1+1e-7)continue;const d=dot(w,q)/det;if(d>1e-5)hits.push(d);}
 hits.sort((a,b)=>a-b);return hits.filter((v,i)=>!i||v-hits[i-1]>.002);
}
// Sampling on a private tessellation avoids modifying the original BREP cache.
export function ribRootChecks(source,contacts,p){
 const copy=R.deserializeShape(source.serialize()).asShape3D();let mesh;try{mesh=copy.mesh({tolerance:.06,angularTolerance:.18});}finally{copy.delete();}
 const roots=[],issues=[],limit=30000000;let work=0;
 for(const [index,c]of contacts.entries()){
  const n=[...c.bridge.direction,0],t=[-n[1],n[0],0],h=c.dimensions.height,w=c.dimensions.contactWidth??c.dimensions.width,center=c.bridge.origin.map((v,i)=>v+(i===2?h/2:0)),values=[];
  if(work+mesh.triangles.length*11>limit){roots.push({index,point:center,bounds:c.bounds,status:'unknown',reason:'面数が多いため、この接続の薄さは未確認です。'});continue;}
  for(const [dy,dz]of [[0,0],[-w*.4,0],[w*.4,0],[0,-h*.4],[0,h*.4]]){
   const point=center.map((v,i)=>v+t[i]*dy+(i===2?dz:0)+n[i]*.15),hits=rayHits(mesh,point,n.map(v=>-v));work+=mesh.triangles.length;
   if(hits.length<2||hits[0]>.9)continue;const thickness=hits[1]-hits[0];values.push(thickness);
   if(dy===0&&dz===0){const inside=point.map((v,i)=>v-n[i]*(hits[0]+Math.min(.2,thickness/2)));for(const dir of [t,[0,0,1]]){const a=rayHits(mesh,inside,dir),b=rayHits(mesh,inside,dir.map(v=>-v));work+=mesh.triangles.length*2;if(a.length&&b.length)values.push(a[0]+b[0]);}}
  }
  const thickness=values.length?Math.min(...values):null,status=thickness===null?'unknown':thickness<p.rootMinThickness?'thin':'checked';
  roots.push({index,point:center,bounds:c.bounds,status,thickness,threshold:p.rootMinThickness,samples:values.length,side:c.side,localHeight:c.localHeight});
 }
 for(const r of roots)if(r.status!=='checked')issues.push({code:r.status==='thin'?'source-thin-root':'source-root-unknown',severity:'warning',contact:r.index,bounds:r.bounds,message:r.status==='thin'?`接続 ${r.index+1} の本体側の薄さは約 ${r.thickness.toFixed(2)} mm（目安 ${p.rootMinThickness} mm）。取り外す際に本体を傷める可能性があります。別の高さを比較してください。`:`接続 ${r.index+1} の本体側の薄さは未確認です。形状を拡大して確認してください。`});
 return {roots,issues,method:'sampled-surface-rays',note:'接続幅の中の5点と中央の横・縦方向をメッシュで調べた目安です。曲面・細部には誤差があり、強度や破損荷重の解析ではありません。'};
}
export function ribBedFootprint(shape,threshold,label){
 const faces=shape.faces,patches=[];let area=0;
 try{for(const face of faces){const box=face.boundingBox;let b;try{b=box.bounds;}finally{box.delete();}
   // True planar contact at Z=0. Floating, curved and slightly tilted faces are not counted as area.
   if(Math.abs(b[0][2])>1e-5||Math.abs(b[1][2])>1e-5)continue;
   const value=Math.abs(R.measureArea(face));if(value>1e-6){area+=value;patches.push({area:value,bounds:b});}
 }}finally{faces.forEach(f=>f.delete());}
 const issues=[];if(area<threshold)issues.push({code:'bed-contact-'+label,severity:'warning',message:(label==='source'?'本体':'リブの足')+'の接地面積は '+area.toFixed(1)+' mm²（目安 '+threshold+' mm²）。足幅などの候補を比較してください。',...(patches.length?{bounds:patches[0].bounds}:{})});
 return {area,patches,threshold,issues,method:'native-planar-bed-contact'};
}
