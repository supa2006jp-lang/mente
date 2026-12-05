// Swept cylindrical head body against previously deposited extrusion segments.
// No machine commands are run. The nozzle-tip extrusion itself is not an obstacle.
import {headSettings} from './reinforcement-rib-report.js';
const pointSegment=(p,a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],n=x*x+y*y,t=n?Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/n)):0;return Math.hypot(p[0]-a[0]-t*x,p[1]-a[1]-t*y);};
function distance(a,b,c,d){const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),p=cross(a,b,c),q=cross(a,b,d),r=cross(c,d,a),s=cross(c,d,b);if(p*q<0&&r*s<0)return 0;return Math.min(pointSegment(a,c,d),pointSegment(b,c,d),pointSegment(c,a,b),pointSegment(d,a,b));}
const overlaps=(a,b)=>!a[0].some((v,i)=>v>b[1][i]||a[1][i]<b[0][i]);
export class RibHeadCheck{
 constructor(settings,regions=[]){this.p=headSettings(settings);this.regions=regions;this.cells=new Map();this.rows=[];this.conflicts=[];this.moves=0;this.conflictCount=0;this.warnings=new Set();this.cellSize=10;this.references=0;}
 keys(box){const lo=box[0].map(n=>Math.floor(n/this.cellSize)),hi=box[1].map(n=>Math.floor(n/this.cellSize)),n=hi.reduce((s,v,i)=>s*(v-lo[i]+1),1);if(n>30000)return null;const keys=[];for(let x=lo[0];x<=hi[0];x++)for(let y=lo[1];y<=hi[1];y++)for(let z=lo[2];z<=hi[2];z++)keys.push(x+','+y+','+z);return keys;}
 move(a,b,line){
  if(!this.p.enabled)return;this.moves++;const {radius,clearance,height,margin}=this.p,r=radius+margin,box=[[Math.min(a[0],b[0])-r,Math.min(a[1],b[1])-r,Math.min(a[2],b[2])+clearance-margin],[Math.max(a[0],b[0])+r,Math.max(a[1],b[1])+r,Math.max(a[2],b[2])+clearance+height+margin]];
  if(this.regions.length&&!this.regions.some(region=>overlaps(box,region)))return;
  const keys=this.keys(box);if(!keys){this.warnings.add('ヘッド移動範囲が大きいため一部の接近を未確認');return;}const indices=new Set(keys.flatMap(k=>this.cells.get(k)||[]));
  for(const i of indices){const row=this.rows[i];if(!overlaps(box,row.box))continue;const zlo=row.box[0][2]-clearance-height-margin,zhi=row.box[1][2]-clearance+margin,dz=b[2]-a[2];let t0=0,t1=1;if(Math.abs(dz)<1e-9){if(a[2]<zlo||a[2]>zhi)continue;}else{let u=(zlo-a[2])/dz,v=(zhi-a[2])/dz;if(u>v)[u,v]=[v,u];t0=Math.max(0,u);t1=Math.min(1,v);if(t0>t1)continue;}const from=a.map((v,j)=>v+(b[j]-v)*t0),to=a.map((v,j)=>v+(b[j]-v)*t1);
   if(distance(from,to,row.a,row.b)>r+row.width/2)continue;this.conflictCount++;if(this.conflicts.length<100)this.conflicts.push({line,printedLine:row.line,nozzle:[a,b],bounds:row.box,point:row.a.map((v,j)=>(v+row.b[j])/2)});break;
  }
 }
 deposit(a,b,width,height,line){
  if(!this.p.enabled)return;if(!Number.isFinite(width)||width<=0||width>10||!Number.isFinite(height)||height<=0||height>10){this.warnings.add('押出幅・層厚が不明な積層部分は接近判定できません');return;}
  const box=[[Math.min(a[0],b[0])-width/2,Math.min(a[1],b[1])-width/2,Math.min(a[2],b[2])-height],[Math.max(a[0],b[0])+width/2,Math.max(a[1],b[1])+width/2,Math.max(a[2],b[2])]];
  if(!this.regions.length||!this.regions.some(r=>overlaps(box,r)))return;
  const keys=this.keys(box);if(!keys||this.rows.length>=400000||this.references+(keys?.length||0)>1500000){this.warnings.add('積層経路の検査上限に達しました。一部の接近は未確認です');return;}
  const index=this.rows.length;this.rows.push({a,b,width,box,line});for(const k of keys){if(!this.cells.has(k))this.cells.set(k,[]);this.cells.get(k).push(index);}this.references+=keys.length;
 }
 finish(confirmed,complete){return {enabled:this.p.enabled,status:!this.p.enabled?'disabled':!confirmed?'unaligned':this.conflicts.length?'near':!complete||this.warnings.size||!this.rows.length?'unknown':'checked',moves:this.moves,deposited:this.rows.length,conflictCount:this.conflictCount,conflicts:this.conflicts,limited:this.conflictCount>100,warnings:[...this.warnings],settings:this.p,method:'swept-head-cylinder-vs-prior-deposition',note:'設定した円筒状のヘッド範囲と、その時点までに積層した対象部品・リブ付近の経路を照合します。ファン形状・配線・反り・たわみ・機械誤差は含みません。'};}
}
