import * as R from 'replicad';
import {makeReinforcementRib} from './reinforcement-rib.js';
import {reinforcementRibSettings} from './reinforcement-rib-settings.js';
const variants=[[2,2,'snap'],[2,3,'cut'],[3,3,'snap'],[2,4,'cut'],[3,4,'cut'],[4,3,'snap']];
const segments=['abcedf','bc','abged','abgcd','fgbc','afgcd','afgecd'],rects={a:[-1,7,1,7.5],b:[.5,5.5,1,7],c:[.5,3.5,1,5],d:[-1,3,1,3.5],e:[-1,3.5,-.5,5],f:[-1,5.5,-.5,7],g:[-1,5,1,5.5]};
function numberedPost(number){let post=R.makeBox([-4,-4,0],[4,4,32]);for(const key of segments[number]){const [x0,z0,x1,z1]=rects[key],tool=R.makeBox([x0,-4.1,z0],[x1,-3.55,z1]);try{const old=post;post=post.cut(tool);old.delete();}finally{tool.delete();}}return post;}
export function makeRibCoupons(spec,onProgress){
 const parts=[];
 try{for(const [i,[lines,layers,removal]]of variants.entries()){
  const settings=reinforcementRibSettings({...spec,target:'coupon',sizing:'print',lines,layers,removal,sides:2,direction:0,heightMode:'uniform',levels:[13,24],toolCheck:false,contactOverrides:[],gcodeReview:undefined,supportMode:'linked',sideLevels:{},protectedRegions:[],observations:[],segmented:false,cutOffset:.6,wallMode:'straight',preferredContacts:[],protectedFaces:[],previewRib:false}),source=numberedPost(i+1);
  try{onProgress?.({stage:'番号付き試験片を作成しています',current:i+1,total:6});const r=makeReinforcementRib(source,settings);parts.push({number:i+1,id:spec.id+'-'+(i+1),shape:r.shape,settings,analysis:r.analysis});}finally{source.delete();}
 }
 const boxes=parts.map(p=>{const b=p.shape.boundingBox;try{return b.bounds;}finally{b.delete();}}),width=Math.max(...boxes.map(b=>b[1][0]-b[0][0])),depth=Math.max(...boxes.map(b=>b[1][1]-b[0][1])),bed=parts[0].settings.bed;
 const cols=[3,2,1,6].find(n=>n*(width+5)+5<=bed[0]&&Math.ceil(6/n)*(depth+5)+5<=bed[1]);if(!cols||bed[2]<32)throw Error('試験片6個が造形範囲に収まりません。足の幅・間隔を小さくするか造形範囲を確認してください。');
 const rows=Math.ceil(6/cols),origin=spec.bedOrigin==='corner'?[5,5]:[-cols*(width+5)/2,-rows*(depth+5)/2];
 parts.forEach((p,i)=>{p.shape=p.shape.translate([origin[0]+(i%cols)*(width+5)-boxes[i][0][0],origin[1]+Math.floor(i/cols)*(depth+5)-boxes[i][0][1],0]);});return parts;
 }catch(e){parts.forEach(p=>p.shape.delete());throw e;}
}
