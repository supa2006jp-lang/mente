import {Vector3} from 'three';
const vector=p=>new Vector3(...p);
const read=p=>new Vector3(p.X(),p.Y(),p.Z());
const xyz=p=>Array.isArray(p)&&p.length===3&&p.every(x=>Number.isFinite(x)&&Math.abs(x)<100000);
function inside(q,point,margin){
 const box=q.boundingBox;
 try{
  const [lo,hi]=box.bounds;
  return point.every((x,i)=>x>=lo[i]-margin&&x<=hi[i]+margin);
 }finally{box.delete();}
}
// Use the actual solid and the location of the hit. No camera-facing plane,
// neighbouring hole with the same diameter, or mesh index is used as a key.
export function detectMachining(shape,hit,margin=1.2,threads=[]){
 if(!shape||!xyz(hit?.point)||!xyz(hit?.normal)||!Number.isFinite(margin)||margin<.1||margin>25)
  throw Error('加工面と保護する余白（0.1〜25 mm）を確認してください。');
 const p=vector(hit.point),n=vector(hit.normal).normalize(),faces=shape.faces;
 let match,score=Infinity;
 const offer=(cost,kind,center,normal,radius,label)=>{
  if(cost>=score||radius+margin>5000)return;
  match={kind,center:center.toArray(),normal:normal.toArray(),radius:radius+margin,label};
  score=cost;
 };
 const hints=threads.filter(t=>xyz(t.surfacePoint)&&Number.isFinite(t.pitch)&&t.pitch>0);
 try{
  for(const face of faces){
   const refs=[],own=x=>(refs.push(x),x);
   try{
    const type=face.geomType;
    if(type==='PLANE'){
     if(score<1||!inside(face,hit.point,.16))continue;
     const normal=vector(own(face.normalAt()).toTuple()).normalize();
     if(normal.dot(n)<.98)continue;
     const d=p.clone().sub(vector(own(face.center).toTuple())).dot(normal);
     if(Math.abs(d)<.14)offer(1+Math.abs(d),'flat',p.clone().addScaledVector(normal,-d),normal,0,'平面');
    }else if(type==='SPHERE'){
     const a=own(own(face.surface).wrapped.Sphere()),center=read(own(a.Location())),r=a.Radius();
     const radial=p.clone().sub(center),error=Math.abs(radial.length()-r);
     if(error<Math.max(.18,.012*r)&&Math.abs(radial.normalize().dot(n))>.78&&inside(face,hit.point,.25))
      offer(error,'ball',center,n,r,'球面');
    }else if(type==='CYLINDRE'){
     const a=own(own(face.surface).wrapped.Cylinder()),o=read(own(a.Location()));
     const axis=read(own(own(a.Axis()).Direction())).normalize();
     const {vMin,vMax,uMin,uMax}=face.UVBounds,r=a.Radius(),v=p.clone().sub(o).dot(axis);
     const spot=o.clone().addScaledVector(axis,v),radial=p.clone().sub(spot),error=Math.abs(radial.length()-r);
     const sameThread=hints.find(t=>{
      const d=vector(t.surfacePoint).sub(o),h=d.dot(axis);
      return Math.abs(d.addScaledVector(axis,-h).length()-r)<t.pitch+.3&&
        h>=vMin-2*t.pitch&&h<=vMax+2*t.pitch;
     });
     const tolerance=sameThread?.pitch||0;
     if(v<vMin-.24-tolerance||v>vMax+.24+tolerance||error>Math.max(.28,.013*r,tolerance+.1))continue;
     if(!sameThread&&(uMax-uMin<Math.PI*.95||!inside(face,hit.point,.3)))continue;
     const q=own(face.normalAt(spot.clone().addScaledVector(radial.clone().normalize(),r).toArray()));
     const interior=vector(q.toTuple()).dot(radial)<0;
     if(!interior&&!sameThread)continue;
     const edge=Math.abs(n.dot(axis));
     if(!sameThread&&edge<.9&&n.dot(radial.normalize())>-.55)continue;
     offer(error*.3+(sameThread?0:.23),'bore',spot,axis,r+tolerance,sameThread?'ねじ面':'円筒穴');
    }
   }catch{/* A singular trimmed face is not evidence of a machining feature. */}
   finally{for(const q of refs.reverse())q?.delete();}
  }
 }finally{for(const f of faces)f.delete();}
 if(!match)throw Error('この位置では加工部を認識できません。穴の内壁・球面・平面を選び直すか、手動で範囲を指定してください。');
 return match;
}
