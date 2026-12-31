// All limits are expressed in model millimetres. Depth is measured along
// the original line of sight, independent of the current camera and zoom.
const smooth=x=>x*x*(3-2*x);
export function checkDepth(s){
 const {depthAxis:n,reachDepth:d}=s;
 if(n==null&&d==null)return;
 if(!(Number.isFinite(d)&&d>=.05&&d<=10000&&Array.isArray(n)&&n.length===3&&n.every(Number.isFinite)&&Math.abs(Math.hypot(...n)-1)<1e-5)||
  !(s.clay&&s.clay.action!=='measure'||s.brush==='trace'||s.fold))
  throw Error('加工の奥行きは 0.05〜10000 mm で指定してください。');
}
export function depthWeight(s,x,y,z){
 const n=s.depthAxis;
 if(!n)return 1;
 const t=Math.abs(x*n[0]+y*n[1]+z*n[2])/s.reachDepth;
 return t>=1?0:t<=.75?1:smooth((1-t)*4);
}
export function depthAt(s,v,i){
 const p=s.path[0];
 return depthWeight(s,v[i]-p[0],v[i+1]-p[1],v[i+2]-p[2]);
}

// Estimate from the actual displacement field (including protection,
// volume compensation, the floor and mirror). No changes to the ink data.
export function movementMap(a,b,out){
 if(!a||!b||a.length!==b.length||out.length*3!==a.length)return 0;
 let peak=0;
 for(let i=0;i<a.length;i+=3){
  const d=(a[i]-b[i])**2+(a[i+1]-b[i+1])**2+(a[i+2]-b[i+2])**2;
  peak=Math.max(peak,d);out[i/3]=d;
 }
 if(peak<1e-16){out.fill(0);return 0;}
 for(let i=0;i<out.length;i++)out[i]=Math.sqrt(out[i]/peak);
 return Math.sqrt(peak);
}
