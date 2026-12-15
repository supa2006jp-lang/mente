// The profile already leaves the configured margin to the model perimeter. Align the outer
// sides of the first/last fin to that profile instead of leaving half a pitch.
// Integrate the requested rib density across the width. Each bin samples
// the vertical section of the actual prism, not just its bounding box.
function variableCenters(low,high,p){
 const bins=48,step=(high-low)/bins,axis=p.ribAxis,{vertices,triangles}=p.loadProfile;
 const min=Array(bins).fill(Infinity),max=Array(bins).fill(-Infinity);
 for(let i=0;i<triangles.length;i+=3)for(let k=0;k<3;k++){
  const a=triangles[i+k]*3,b=triangles[i+(k+1)%3]*3,x=vertices[a+axis],y=vertices[b+axis];
  if(x===y)continue;
  const start=Math.max(0,Math.ceil((Math.min(x,y)-low)/step-.5));
  for(let j=start;j<bins;j++){
   const at=low+(j+.5)*step;
   if(at>Math.max(x,y))break;
   const z=vertices[a+2]+(vertices[b+2]-vertices[a+2])*(at-x)/(y-x);
   min[j]=Math.min(min[j],z);max[j]=Math.max(max[j],z);
  }
 }
 const weights=min.map((z,i)=>{
  const height=Math.max(0,max[i]-z),edge=Math.min(i,bins-i-1)<6;
  const delta=i?Math.abs(max[i]-max[i-1])/step:0;
  const factor=1.35-.6*Math.min(1,height/(60*p.wallThickness))-(edge ? .2 : 0)-
   (Number.isFinite(delta) ? .18*Math.min(1,delta) : 0);
  return step/Math.max(2,p.wallThickness+.2,Math.min(15,p.wallPitch*factor));
 });
 const mass=weights.reduce((a,b)=>a+b,0),span=high-low-p.wallThickness;
 const left=p.edgeRibs||p.anchorLow?0:.5,right=p.edgeRibs||p.anchorHigh?0:.5;
 const count=Math.max(1,Math.min(Math.floor((high-low)/(p.wallThickness+.001)),Math.ceil(mass+1-left-right-1e-6)));
 const centers=[];
 for(let i=0;i<count;i++){
  const anchor=i===0&&!left||i===count-1&&!right;
  let target=mass*(i+left+(anchor?0:p.wallOffset||0))/Math.max(1,count-1+left+right),k=0;
  while(k<bins-1&&target>weights[k])target-=weights[k++];
  const at=low+p.wallThickness/2+span*(k+target/weights[k])/bins;
  centers.push(Math.max(i?centers[i-1]+p.wallThickness+.001:low+p.wallThickness/2,
   Math.min(high-p.wallThickness/2-(count-i-1)*(p.wallThickness+.001),at)));
 }
 return centers;
}

export function supportRibPlacement(low,high,p){
 const span=high-low,usable=Math.max(0,span-p.wallThickness);
 if(p.keepThickness&&span<p.wallThickness-1e-6)return {count:0,centers:[],cells:[]};
 const nominalSpan=p.nominalSpan??span,nominalUsable=Math.max(0,nominalSpan-p.wallThickness);
 const align=p.anchorLow||p.anchorHigh;
 const leading=p.anchorLow||p.edgeRibs?0:.5,trailing=p.anchorHigh||p.edgeRibs?0:.5;
 const required=align?Math.ceil(usable/p.wallPitch+1-leading-trailing-1e-6):1;
 const preferred=p.edgeRibs?(nominalUsable<1e-6?1:Math.ceil(nominalUsable/p.wallPitch)+1):Math.max(1,Math.ceil(nominalSpan/p.wallPitch));
 const requested=Math.max(preferred,required);
 const count=p.keepThickness?Math.min(requested,Math.max(1,Math.floor((span-1e-6)/p.wallThickness))):requested;
 const half=p.wallThickness/2,shift=(p.wallOffset||0)*span/count;
 const variable=p.adaptivePitch&&p.loadProfile&&usable>p.wallThickness;
 const centers=variable?variableCenters(low,high,p):Array.from({length:count},(_,i)=>{
  if(align){
   if(count===1)return p.anchorLow&&!p.anchorHigh?low+half:p.anchorHigh&&!p.anchorLow?high-half:(low+high)/2;
   return low+half+usable*(i+leading)/(count-1+leading+trailing);
  }
  const center=p.edgeRibs?(count===1?(low+high)/2:low+half+usable*i/(count-1)):low+span*(i+.5)/count;
  if(!shift||p.edgeRibs&&(i===0||i===count-1))return center;
  if(p.edgeRibs){
   const clearance=Math.max(0,usable/(count-1)-p.wallThickness-.001);
   return center+Math.sign(shift)*Math.min(Math.abs(shift),clearance);
  }
  return Math.min(high-half,Math.max(low+half,center+shift));
 });
 if(p.edgeAssist)for(const [minX,minY,maxX,maxY] of p.noSupport||[]){
  const [min,max]=p.ribAxis===0?[minX,maxX]:[minY,maxY];
  if(min>=high||max<=low)continue;
  for(const center of [min-p.wallThickness/2-.001,max+p.wallThickness/2+.001]){
   if(center<low+p.wallThickness/2||center>high-p.wallThickness/2||centers.some(value=>Math.abs(value-center)<p.wallThickness+.001))continue;
   centers.push(center);
  }
 }
 centers.sort((a,b)=>a-b);
 const cells=centers.map((center,i)=>variable||p.edgeRibs||shift||align?[i?(centers[i-1]+center)/2:low,i+1<centers.length?(center+centers[i+1])/2:high]:[center-span/count/2,center+span/count/2]);
 return {count:centers.length,centers,cells};
}
