// Extended four-legged rig. Leave the editable two-/four-legged template
// intact. Only the printable rig needs room for two more seats per leg.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const round=n=>Math.round(n*1e5)/1e5;
export function multiLegs(s,info,rig){
 const [b,h,,,,tail]=info.ellipsoids,[x,y,,w,d,H]=b,u=H/30;
 if(u<.9||u>2.5||w<23*u||d<46*u)throw Error('14関節には胴の高さ27〜75 mmと幅のある体型が必要です。四足で立つ元の姿勢から試してください。');
 const floor=info.floor??0,z=floor+49*u,advance=y-d*.5-7*u;
 const dz=z-b[2],dy=advance-h[4]/2+2*u-h[1];
 for(const [i,p] of info.ellipsoids.entries()){
  p[2]+=dz;
  if(i>0&&i<5)p[1]+=dy;
 }
 const back=y+d*.5+5.8*u;
 const tailShift=back+8*u-tail[1];
 tail[1]+=tailShift;tail[3]=Math.max(tail[3],11.5*u);tail[4]=Math.max(tail[4],12*u);
 const list=info.mobility=[];
 function push(key,label,kind,center,axis,facing,D,span=[0,0]){
  const adjust=s.kit.adjust??0;
  const spec={kind,axis,facing,center:center.map(round),span:span.map(round),
   adjust,diameter:round(D*u),wall:round(clamp((D*.15+.68)*u,1.3,4.6)),
   slits:kind==='hip'||kind==='shoulder',window:kind!=='neck'};
  if(key==='tailJoint')spec.tail=true;
  list.push({key,label,spec});
 }
 const frac=clamp((advance-y+d*.30)/(h[1]-y+d*.30),0,1);
 push('neck','首','neck',[x,advance,z+(h[2]-z)*frac],'y-','z+',6.7);
 push('tailJoint','しっぽ','neck',[x,back,tail[2]],'y+','z+',5.4);
 for(const branch of info.tracks){
  if(branch.key==='arm3'||branch.key==='tail-style'){
   for(const p of branch.path){p[1]=Math.max(back+6.2*u,p[1]+tailShift);p[2]+=dz;}
   branch.profile=null;continue;
  }
  if(!/^arm(?:0|1|2m?)$/.test(branch.key))continue;
  const fore=branch.key.startsWith('arm2'),sign=branch.path[0][0]<x?-1:1,side=sign<0?'L':'R';
  const X=clamp(w*.312,8.4*u,14*u),Y=d*(fore?-.268:.264);
  const pt=(Z,off=0,r=0,f=1)=>[x+sign*X*f,y+Y+off*u,floor+Z*u,...(r?[r*u]:[])];
  const label=sign<0?'左':'右',limb=fore?'前足':'後ろ足',dir=fore?'y-':'y+';
  push((fore?'shoulder':'hip')+side,label+limb+'・付け根',fore?'shoulder':'hip',pt(34.4),'z-',dir,5.8,[X*2,fore&&s.kit.stance?d*.71:d*.48]);
  const offset=fore?1.4:-1.4;
  push((fore?'elbow':'knee')+side,label+(fore?'肘':'膝'),fore?'elbow':'knee',pt(21.7,offset),'z-',fore?'y+':'y-',5.35);
  push((fore?'frontAnkle':'rearAnkle')+side,label+limb+'・足首','ankle',pt(9.2),'z-',dir,5.1);
  rig(branch,[pt(49,0,14,.82),pt(39.5,0,13.2),pt(34.4,0,11.7),pt(28,offset*.54,11.3),
    pt(21.7,offset,10.9),pt(16,offset*.53,10.2),pt(9.2,0,10.5),pt(5.6,-1.2,11.3),pt(4.3,-4.2,12.75)]);
 }
 // A short printable bridge is needed also on bob-tailed animals, which
 // have no tail path of their own.
 info.tracks.push({key:'tail-bridge',k:2.1*u,profile:null,path:[[x,y+d*.31,tail[2],12*u],
  [x,back,tail[2],11.55*u],[x,tail[1],tail[2],11.8*u]]});
 if(list.length!==14)throw Error('左右の前足と後ろ足を確認してください。');
}
