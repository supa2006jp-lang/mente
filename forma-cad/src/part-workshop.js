import {refineMotion} from './motion-refinement.js';
import {motionSamples} from './motion-sampling.js';
import * as R from 'replicad';
import * as THREE from 'three';
import ClipperLib from 'clipper-lib';
import {assemblyBasis} from './assembly-placement.js';
import {inspectAssemblyContact} from './assembly-contact.js';
import {fuseSolid,fuseSolids} from './solid-fuse.js';
import {templatePlacement} from './template-placement.js';
import {applySlideLabels} from './slide-lid-labels.js';
import {cutStorageTray,fuseStorageTrayLabels} from './storage-tray-boolean.js';

const SCALE=100000;
const xyz=v=>{try{return v.toTuple();}finally{v.delete();}};
const bounds=s=>{const b=s.boundingBox;try{return b.bounds.map(p=>[...p]);}finally{b.delete();}};
const finite=(v,min,max,label)=>{if(!Number.isFinite(v)||v<min||v>max)throw Error(label+'を確認してください');return v;};
const vec=(v,label)=>{if(!Array.isArray(v)||v.length!==3||v.some(x=>!Number.isFinite(x)||Math.abs(x)>100000))throw Error(label+'を確認してください');return new THREE.Vector3(...v);};
function solid(s,label){const parts=s.solids;let check;try{check=new (R.getOC().BRepCheck_Analyzer)(s.wrapped,true,false);if(parts.length!==1||!check.IsValid()||R.measureVolume(s)<1e-7)throw Error(label+'を一つながりの立体にできません。寸法や接合位置を変更してください');}finally{check?.delete();parts.forEach(p=>p.delete());}}
function paths(mesh,u,v){
 if(mesh.triangles.length>600000)throw Error('輪郭が複雑すぎます。対象を減らしてください');
 const p=mesh.vertices,result=[];for(let i=0;i<mesh.triangles.length;i+=3){const tri=mesh.triangles.slice(i,i+3).map(j=>{const a=new THREE.Vector3(...p.slice(j*3,j*3+3));return {X:Math.round(a.dot(u)*SCALE),Y:Math.round(a.dot(v)*SCALE)};});if(Math.abs(ClipperLib.Clipper.Area(tri))<1)continue;if(!ClipperLib.Clipper.Orientation(tri))tri.reverse();result.push(tri);}return booleanPaths(result,[],ClipperLib.ClipType.ctUnion);
}
function booleanPaths(a,b,kind){const c=new ClipperLib.Clipper(),out=[];c.AddPaths(a,ClipperLib.PolyType.ptSubject,true);if(b.length)c.AddPaths(b,ClipperLib.PolyType.ptClip,true);c.Execute(kind,out,ClipperLib.PolyFillType.pftNonZero,ClipperLib.PolyFillType.pftNonZero);return out;}
function expand(a,delta){const c=new ClipperLib.ClipperOffset(2,.02*SCALE),out=[];c.AddPaths(a,ClipperLib.JoinType.jtRound,ClipperLib.EndType.etClosedPolygon);c.Execute(out,delta*SCALE);return out;}
const ring=p=>p.map(({X,Y})=>[X/SCALE,Y/SCALE]);
const limits=p=>{const a=ring(p);return {min:[Math.min(...a.map(p=>p[0])),Math.min(...a.map(p=>p[1]))],max:[Math.max(...a.map(p=>p[0])),Math.max(...a.map(p=>p[1]))]};};
function prism(points,origin,u,n,depth){const drawing=R.draw(points[0]);for(const p of points.slice(1))drawing.lineTo(p);return drawing.close().sketchOnPlane(new R.Plane(origin,u,n)).extrude(depth);}

// Raster glyphs can contain strokes touching only at one corner. Extruding
// that contact produces a non-manifold vertical edge. A 0.02 mm outline
// expansion joins those strokes with positive material before the CAD fuse.
function printableLabel(entry){
 const toPath=(ring,hole)=>{const path=ring.map(([x,y])=>({X:Math.round((entry.center[0]+(x-.5)*entry.width)*SCALE),Y:Math.round((entry.center[1]+(y-.5)*entry.height)*SCALE)}));if(ClipperLib.Clipper.Orientation(path)===hole)path.reverse();return path;},paths=entry.pattern.regions.flatMap(r=>[toPath(r.outer,false),...r.holes.map(h=>toPath(h,true))]),grown=expand(paths,.02),c=new ClipperLib.Clipper(),tree=new ClipperLib.PolyTree(),regions=[];
 c.StrictlySimple=true;c.AddPaths(grown,ClipperLib.PolyType.ptSubject,true);c.Execute(ClipperLib.ClipType.ctUnion,tree,ClipperLib.PolyFillType.pftNonZero,ClipperLib.PolyFillType.pftNonZero);
 const normalized=path=>ClipperLib.Clipper.CleanPolygon(path,.001*SCALE).map(p=>[(p.X/SCALE-entry.center[0])/entry.width+.5,(p.Y/SCALE-entry.center[1])/entry.height+.5]);
 function visit(node){if(node.Contour().length&&!node.IsHole()){const outer=normalized(node.Contour()),holes=node.Childs().filter(n=>n.IsHole()).map(n=>normalized(n.Contour())).filter(h=>h.length>=3);if(outer.length>=3)regions.push({outer,holes});}node.Childs().forEach(visit);}visit(tree);if(!regions.length)throw Error('表示名の文字が小さすぎます');return {...entry,pattern:{...entry.pattern,regions}};
}

export function motionSettings(p,bodies){
 const targets=[...new Set(p.targets||[])];if(!targets.length||targets.length>30||targets.some(id=>!bodies.has(id)))throw Error('動かすボディを選択してください');
 if(!['rotate','slide'].includes(p.motion))throw Error('回転かスライドを選択してください');
 const axis=vec(p.axisVector,'移動軸');if(axis.length()<1e-8)throw Error('軸の向きを指定してください');axis.normalize();vec(p.pivot,'軸の位置');
 finite(p.min,-10000,10000,'開始値');finite(p.max,-10000,10000,'終了値');if(p.max<=p.min)throw Error('終了値を開始値より大きくしてください');
 finite(p.value??0,p.min,p.max,'現在位置');if(p.motion==='rotate'&&(p.min<-360||p.max>360))throw Error('回転範囲は−360〜360°です');
 return {...p,targets,value:p.value??0,axisVector:axis.toArray()};
}
function moved(shape,p,value){return p.motion==='rotate'?shape.clone().rotate(value,p.pivot,p.axisVector):shape.clone().translate(p.axisVector.map(a=>a*value));}
export function checkMotion(bodies,input,onProgress){
 const p=motionSettings(input,bodies),stationary=new Map([...bodies].filter(([id])=>!p.targets.includes(id)));
 if(!stationary.size)throw Error('干渉を確認する固定側のボディがありません');
 const values=p.type==='motionRangeCheck'?motionSamples(p):[p.value],rows=[];let highlights=[];
 let checked=0;
 const evaluate=value=>{onProgress?.({stage:'動作位置を検査しています '+(++checked)+' ／ '+value.toFixed(3)});const moving=new Map();try{for(const id of p.targets)moving.set(id,moved(bodies.get(id),p,value));let lower=Infinity;for(const a of moving.values())for(const b of stationary.values()){const x=bounds(a),y=bounds(b);lower=Math.min(lower,Math.hypot(...[0,1,2].map(i=>Math.max(0,x[0][i]-y[1][i],y[0][i]-x[1][i]))));}const result=inspectAssemblyContact(moving,stationary,{preview:values.length===1,maxMs:4000,onProgress});if(values.length===1)highlights=result.highlights;return {value,...result.report,motionDistanceLower:lower};}finally{moving.forEach(s=>s.delete());}};
 for(const value of values)rows.push(evaluate(value));
 if(p.type==='motionRangeCheck'&&p.refine){let radius=0;for(const id of p.targets){const box=bounds(bodies.get(id));for(const x of [box[0][0],box[1][0]])for(const y of [box[0][1],box[1][1]])for(const z of [box[0][2],box[1][2]])radius=Math.max(radius,Math.hypot(x-p.pivot[0],y-p.pivot[1],z-p.pivot[2]));}const adaptive=refineMotion(rows,evaluate,{tolerance:p.tolerance??.25,maxChecks:p.refineBudget??60,travelBound:delta=>p.motion==='rotate'?radius*Math.abs(delta)*Math.PI/180:Math.abs(delta)});return {rows:adaptive.rows,highlights,adaptive:{...adaptive,rows:undefined}};}
 return {rows,highlights};
}

const trayOutlines=new Map();let trayOutlinePoints=0;
export const storageTrayOutlineStats={hits:0,misses:0};
function trayOutline(shape,key){
 let entry=trayOutlines.get(key);if(entry){storageTrayOutlineStats.hits++;trayOutlines.delete(key);trayOutlines.set(key,entry);return entry;}
 storageTrayOutlineStats.misses++;const outline=paths(shape.mesh({tolerance:.04,angularTolerance:.15}),new THREE.Vector3(1,0,0),new THREE.Vector3(0,1,0)).filter(path=>ClipperLib.Clipper.Orientation(path));entry={outline,bounds:bounds(shape),points:outline.reduce((n,p)=>n+p.length,0)};trayOutlines.set(key,entry);trayOutlinePoints+=entry.points;
 while(trayOutlines.size>32||trayOutlinePoints>100000){const [old,value]=trayOutlines.entries().next().value;trayOutlines.delete(old);trayOutlinePoints-=value.points;}return entry;
}
export function makeStorageTray(bodies,p,onProgress,{bodyKey=shape=>shape}={}){
 const targets=[...new Set(p.targets||[])];if(!targets.length||targets.length>24||targets.some(id=>!bodies.has(id)))throw Error('収納するボディを1〜24個選択してください');
 const clearance=finite(p.clearance,.1,5,'すき間'),wall=finite(p.wall,1,20,'壁厚'),floor=finite(p.floor,1,20,'底厚'),depth=finite(p.depth,1,150,'ポケット深さ'),gap=finite(p.gap,wall,50,'ポケット間隔'),columns=Math.round(finite(p.columns,1,targets.length,'列数'));
 const items=[];
 for(const [i,id]of targets.entries()){onProgress?.({stage:'収納する輪郭を取得しています '+(i+1)+' / '+targets.length});const shape=bodies.get(id),cached=trayOutline(shape,bodyKey(shape)??shape),outline=expand(cached.outline,clearance+.04).filter(path=>ClipperLib.Clipper.Orientation(path));if(!outline.length)throw Error('収納用の輪郭が空です');const all=outline.flat(),box=limits(all);items.push({id,outline,box,bounds:cached.bounds});}
 const notch=p.fingerAccess===true?finite(p.fingerRadius,2,20,'指掛け半径'):0,labelHeight=p.labels===true?8:0;
 const widths=Array.from({length:columns},(_,col)=>Math.max(...items.filter((_,i)=>i%columns===col).map(a=>a.box.max[0]-a.box.min[0]))+2*notch),rowCount=Math.ceil(items.length/columns),heights=Array.from({length:rowCount},(_,row)=>Math.max(...items.slice(row*columns,(row+1)*columns).map(a=>a.box.max[1]-a.box.min[1]))+2*notch+labelHeight);
 const width=widths.reduce((a,b)=>a+b,0)+gap*(columns-1)+wall*2,height=heights.reduce((a,b)=>a+b,0)+gap*(rowCount-1)+wall*2;
 if(width>1000||height>1000)throw Error('トレーが大きすぎます。対象数や列数を変更してください');
 const top=floor+depth,tools=[],labels=[],pockets=[];let shape;
 try{
  shape=R.makeBox([0,0,0],[width,height,top]);
  for(const [i,item]of items.entries()){
   const col=i%columns,row=Math.floor(i/columns),x=wall+widths.slice(0,col).reduce((a,b)=>a+b+gap,0),y=wall+heights.slice(0,row).reduce((a,b)=>a+b+gap,0),cx=x+widths[col]/2,cy=y+labelHeight+(heights[row]-labelHeight)/2,dx=cx-(item.box.min[0]+item.box.max[0])/2,dy=cy-(item.box.min[1]+item.box.max[1])/2;
   for(const path of item.outline)tools.push(prism(ring(path).map(([x,y])=>[x+dx,y+dy]),[0,0,floor],[1,0,0],[0,0,1],depth+.1));
   if(notch){const left=item.box.min[0]+dx,right=item.box.max[0]+dx;for(const px of [left,right])tools.push(R.drawCircle(notch).sketchOnPlane(new R.Plane([px,cy,floor],[1,0,0],[0,0,1])).extrude(depth+.1));}
   const text=p.labelTexts?.[i]||'',pattern=p.labelPatterns?.[i];
   if(p.labels&&text){if(typeof text!=='string'||[...text].length>12||!pattern||pattern.text!==text||!Number.isFinite(pattern.aspect)||pattern.aspect<=0||!Array.isArray(pattern.regions)||!pattern.regions.length||pattern.regions.length>80||JSON.stringify(pattern).length>300000||pattern.regions.some(r=>!Array.isArray(r.outer)||!Array.isArray(r.holes)||[r.outer,...r.holes].some(ring=>!Array.isArray(ring)||ring.length<3||ring.length>6000||ring.some(point=>!Array.isArray(point)||point.length!==2||point.some(v=>!Number.isFinite(v)||v<0||v>1)))))throw Error('文字の輪郭を確認してください');const h=Math.min(4,(widths[col]-2)/pattern.aspect);if(h<1.5)throw Error('表示名が細かすぎます。名前を短くしてください');labels.push({room:i+1,text,height:h,width:h*pattern.aspect,center:[cx,y+4],pattern});}
   pockets.push({id:item.id,translation:[dx,dy,floor-item.bounds[0][2]],center:[cx,cy],width:item.box.max[0]-item.box.min[0],height:item.box.max[1]-item.box.min[1]});
  }
  onProgress?.({stage:'収納ポケットをまとめて切り抜いています'});const cut=cutStorageTray(shape,tools);shape.delete();shape=cut;tools.forEach(s=>s.delete());tools.length=0;
  if(labels.length){onProgress?.({stage:'部品名の浮き文字をまとめて結合しています'});const next=applySlideLabels(shape,{floor:top,labelDepth:.5,labelOperation:'emboss'},labels.map(printableLabel),{fuse:fuseStorageTrayLabels,overlap:0});shape.delete();shape=next;}
  onProgress?.({stage:'収納トレーの形状を検査しています'});
  solid(shape,'収納トレー');const offset=templatePlacement({min:[0,0,0],max:[width,height,top+.5]},[...bodies.values()].map(s=>{const b=bounds(s);return {min:b[0],max:b[1]};}),10),placed=shape.translate(offset);shape.delete();shape=null;
  return {shape:placed,info:{width,height,top,offset,pockets:pockets.map(a=>({...a,translation:a.translation.map((v,i)=>v+offset[i])})),labels:labels.map(({pattern,...a})=>a)}};
 }finally{shape?.delete();tools.forEach(s=>s.delete());}
}

// The entry is the full picked segment, never the mouse hit point. The
// direction of an edge may be reversed by either solid's topology.
function dovetailEdge(p){
 const edge=p.entryEdge;
 if(edge==null)return null;
 if(!edge.bodyId||![p.target,p.other].includes(edge.bodyId))throw Error('選んだ辺を含む部品を凸側か凹側に指定してください');
 const a=vec(edge.a,'辺の始点'),b=vec(edge.b,'辺の終点'),direction=b.clone().sub(a),length=direction.length();
 if(length<.001)throw Error('蟻継ぎの入口にする直線の辺を1本選んでください');
 direction.normalize();
 // Use a stable positive axis for lateral offsets, also after swapping sides.
 const major=['x','y','z'].reduce((i,j)=>Math.abs(direction[i])>=Math.abs(direction[j])?i:j);
 if(direction[major]<0)direction.negate();
 return {a,b,mid:a.clone().lerp(b,.5),direction,length};
}

// Clipper's positive outer rings run counter-clockwise in the contact
// basis. Following the matching boundary puts material on the left, even
// for a side edge, a concave outline or a rotated pair of solids.
function entryOnBoundary(edge,polygon,n,u,v){
 const eps=.0002;
 const along=edge.direction.clone().projectOnPlane(n).normalize();
 const into=n.clone().cross(along);
 const points=ring(polygon).map(([x,y])=>{
  const relative=u.clone().multiplyScalar(x).addScaledVector(v,y).sub(edge.mid);
  return {x:relative.dot(along),y:relative.dot(into)};
 });
 for(let i=0;i<points.length;i++){
  const a=points[i],b=points[(i+1)%points.length];
  if(Math.abs(a.y)>eps||Math.abs(b.y)>eps)continue;
  const min=Math.max(-edge.length/2,Math.min(a.x,b.x)),max=Math.min(edge.length/2,Math.max(a.x,b.x));
  if(min>=-eps||max<=eps)continue;
  const sign=b.x>a.x?1:-1;
  return {midpoint:edge.mid.toArray(),along:along.toArray(),sign,min,max};
 }
 return null;
}

// Only genuine, coplanar opposite faces are candidates; nearby bounding boxes
// alone must never select a joint plane.
export function planarContact(a,b,p={}){
 const edge=dovetailEdge(p),af=a.faces,bf=b.faces,candidates=[];
 try{
  for(const f of af){
   if(f.geomType!=='PLANE')continue;
   const normal=xyz(f.normalAt()),n=new THREE.Vector3(...normal).normalize(),center=new THREE.Vector3(...xyz(f.center));
   const offset=center.dot(n);
   if(edge&&(Math.abs(edge.a.dot(n)-offset)>.0002||Math.abs(edge.b.dot(n)-offset)>.0002))continue;
   if(p.faceNormal&&n.dot(vec(p.faceNormal,'選択面').normalize())<.9999)continue;
   if(p.facePoint&&Math.abs(center.clone().sub(vec(p.facePoint,'選択面')).dot(n))>.0001)continue;
   const {u,v}=assemblyBasis(normal);
   let first;
   for(const g of bf){
    if(g.geomType!=='PLANE')continue;
    const gn=new THREE.Vector3(...xyz(g.normalAt())).normalize();
    if(n.dot(gn)>-.99999)continue;
    const gc=new THREE.Vector3(...xyz(g.center));
    if(Math.abs(gc.clone().sub(center).dot(n))>.0001)continue;
    first??=paths(f.mesh(),u,v);
    const common=booleanPaths(first,paths(g.mesh(),u,v),ClipperLib.ClipType.ctIntersection);
    for(const polygon of common){
     if(!ClipperLib.Clipper.Orientation(polygon))continue;
     const area=Math.abs(ClipperLib.Clipper.Area(polygon))/SCALE**2;
     if(area<=1)continue;
     const entry=edge&&entryOnBoundary(edge,polygon,n,u,v);
     if(edge&&!entry)continue;
     candidates.push({normal:n.toArray(),u:u.toArray(),v:v.toArray(),offset,polygon,area,...(entry?{entry}:{})});
    }
   }
  }
  candidates.sort((a,b)=>b.area-a.area);
  if(!candidates.length)return null;
  const chosen=candidates[0];
  return {...chosen,box:limits(chosen.polygon),outline:ring(chosen.polygon)};
 }finally{af.forEach(f=>f.delete());bf.forEach(f=>f.delete());}
}
export function dovetailInterface(bodies,p){
 const a=bodies.get(p.target),b=bodies.get(p.other);if(!a||!b||p.target===p.other)throw Error('凸側と凹側に別々のボディを選択してください');
 const chosen=planarContact(a,b,p);
 if(!chosen&&p.entryEdge)throw Error('選んだ辺の中央に接合面がありません。2部品の境目にある直線の辺を選び直してください');
 if(!chosen)throw Error('接している平面の境界がありません。面同士を合わせてから実行してください');
 return chosen;
}
// A stopped groove must not break through a short corner on a sloping
// end. Find the first exit across the whole width, not the farthest vertex.
function stoppedSpan(us,vs,cx,start,half){
 const eps=.0002;
 let span=Infinity,mouth=false;
 for(let i=0;i<us.length;i++){
  const j=(i+1)%us.length,x=us[i]-cx,dx=us[j]-us[i],y=vs[i]-start,dy=vs[j]-vs[i];
  let lo=0,hi=1;
  if(Math.abs(dx)<1e-9){
   if(Math.abs(x)>=half-eps)continue;
  }else{
   const a=(-half-x)/dx,b=(half-x)/dx;
   lo=Math.max(0,Math.min(a,b));hi=Math.min(1,Math.max(a,b));
   if(hi<=lo)continue;
  }
  const a=y+dy*lo,b=y+dy*hi;
  if(Math.max(Math.abs(a),Math.abs(b))<=eps){mouth=true;continue;}
  if(Math.max(a,b)<=eps)continue;
  span=Math.min(span,a,b);
 }
 if(!mouth||!Number.isFinite(span)||span<=eps)throw Error('途中で止めるには、溝の幅が収まる直線の辺を入口にしてください');
 return span;
}

// Check the end wall inside the receiver as well as the contact outline.
// A pocket or bevel behind an apparently flat face can otherwise open the end.
function verifyDovetailEnd(receiver,expanded,base,axis,along,run,wall,clearance){
 const {left,right,bottom}=ClipperLib.Clipper.GetBounds([expanded]);
 const box=[{X:left,Y:0},{X:right,Y:0},{X:right,Y:bottom},{X:left,Y:bottom}];
 const section=booleanPaths([expanded],[box],ClipperLib.ClipType.ctIntersection)[0];
 if(!section)throw Error('溝の終端を確認できません');
 const profile=ring(section),frame=along.toArray(),out=axis.clone().negate();
 // The contact may start in the middle of a taller receiver. There must
 // be an open path for the tongue beyond the entrance overcut.
 const [low,high]=bounds(receiver);
 const corner=out.toArray().map((x,i)=>x>0?high[i]:low[i]);
 const ahead=new THREE.Vector3(...corner).sub(base).dot(out)-clearance;
 if(ahead>.0002){
  const approach=prism(profile,base.clone().addScaledVector(out,clearance).toArray(),frame,out.toArray(),ahead);
  let obstruction;
  try{
   obstruction=approach.intersect(receiver);
   if(Math.abs(R.measureVolume(obstruction))>.00001)throw Error('凹側の材料が差し込み口を塞いでいます。入口を反対側の辺に変更してください');
  }finally{obstruction?.delete();approach.delete();}
 }
 const cap=prism(profile,base.clone().addScaledVector(axis,run).toArray(),frame,out.toArray(),-wall);
 let missing;
 try{
  missing=cap.cut(receiver);
  if(Math.abs(R.measureVolume(missing))>Math.max(.00001,R.measureVolume(cap)*1e-6))
   throw Error('溝の奥に材料が足りません。深さや幅を小さくするか、穴や面取りを避けてください');
 }finally{missing?.delete();cap.delete();}
 return profile;
}
export function makeDovetail(bodies,p,onProgress){
 const info=dovetailInterface(bodies,p),width=finite(p.width,1,500,'根元の幅'),depth=finite(p.depth,.5,100,'蟻の深さ'),angle=finite(p.angle,5,45,'開き角度'),clearance=finite(p.clearance,.02,2,'片側のすき間'),offset=finite(p.offset??0,-1000,1000,'横位置'),twist=info.entry?0:finite(p.twist??0,-180,180,'差し込み方向');
 const n=new THREE.Vector3(...info.normal),entry=info.entry;
 const u=entry?new THREE.Vector3(...entry.along).multiplyScalar(entry.sign):new THREE.Vector3(...info.u).applyAxisAngle(n,twist*Math.PI/180);
 const mode=p.lengthMode??'through',stopped=mode!=='through';
 if(!['through','length','wall'].includes(mode))throw Error('蟻継ぎの加工範囲を選び直してください');
 const v=n.clone().cross(u),along=u.clone();
 // Without an explicit edge, start at the top (or front/left for horizontal
 // runs). Changing the entry must not move the lateral offset.
 if(stopped&&!entry){
  const reverse=Math.abs(v.z)>1e-6?v.z>0:Math.abs(v.y)>1e-6?v.y<0:v.x<0;
  if(reverse!==!!p.reverseEntry){v.negate();along.negate();}
 }
 const world=ring(info.polygon).map(([x,y])=>new THREE.Vector3(...info.u).multiplyScalar(x).addScaledVector(new THREE.Vector3(...info.v),y).addScaledVector(n,info.offset));
 const us=world.map(p=>p.dot(u)),vs=world.map(p=>p.dot(v)),mid=entry&&new THREE.Vector3(...entry.midpoint);
 const cx=mid?mid.dot(u)+offset*entry.sign:(Math.min(...us)+Math.max(...us))/2+offset;
 const start=mid?mid.dot(v):Math.min(...vs),flare=depth*Math.tan(angle*Math.PI/180),a=bodies.get(p.target),b=bodies.get(p.other);
 if(entry){
  const half=width/2+flare+clearance+.2;
  if(offset-half<entry.min||offset+half>entry.max)throw Error('選んだ辺の接触範囲に蟻継ぎが収まりません。幅や深さを小さくするか、辺の中央からのずれを減らしてください');
 }else if(width+2*flare+2*clearance>Math.max(...us)-Math.min(...us)-.4)throw Error('接合面に対して蟻の幅が大きすぎます');
 const fullLength=stopped?stoppedSpan(us,vs,cx,start,width/2+flare+clearance):Math.max(...vs)-start;
 if(fullLength<.1)throw Error('選んだ辺から差し込める長さが足りません');
 const endGap=stopped?finite(p.endGap??0,0,2,'奥のすき間'):0;
 const grooveLength=mode==='length'?p.grooveLength:mode==='wall'?fullLength-finite(p.endWall,.1,100000,'反対端に残す厚さ'):fullLength;
 const endWall=fullLength-grooveLength,length=grooveLength-endGap;
 if(stopped&&(!Number.isFinite(grooveLength)||length<.1-1e-7||endWall<.1-1e-7))
  throw Error('接合面の長さは '+Number(fullLength.toFixed(3))+' mm です。凸部と反対端にそれぞれ 0.1 mm 以上残してください');
 const base=n.clone().multiplyScalar(info.offset).addScaledVector(v,start).addScaledVector(u,cx);
 // Keep the specified neck width at the visible seam. The .2 mm used
 // internally to fuse the root continues the taper behind that plane.
 // Non-edge operations keep their original profile on project replay.
 const rootHalf=width/2-(entry ? .2*flare/depth:0);
 const profile=[[-rootHalf,-.2],[rootHalf,-.2],[width/2+flare,depth],[-width/2-flare,depth]];
 const path=profile.map(([X,Y])=>({X:Math.round(X*SCALE),Y:Math.round(Y*SCALE)}));
 if(!ClipperLib.Clipper.Orientation(path))path.reverse();
 let male,groove,clipped,joined,cut,shared;
 try{
  onProgress?.({stage:'蟻継ぎの凸と溝を加工しています'});
  const frame=along.toArray(),axis=v.clone().negate().toArray();
  male=prism(profile,base.toArray(),frame,axis,-length);
  const expanded=expand([path],clearance)[0];
  const endProfile=stopped&&verifyDovetailEnd(b,expanded,base,v,along,grooveLength,endWall,clearance);
  // Only the entrance overcuts on a stopped groove. Its floor is at the
  // specified station; optional axial play shortens just the tongue.
  groove=prism(ring(expanded),base.clone().addScaledVector(v,-clearance).toArray(),frame,axis,-(grooveLength+(stopped?1:2)*clearance));
  // Limit the projection to material in the receiver, but retain a short root
  // inside the male body so the result is one solid.
  const receiver=b.clone(),root=male.intersect(a);try{const tongue=male.intersect(receiver);try{if(R.measureVolume(tongue)<width*depth*.1)throw Error('凹側に十分な厚みがありません');clipped=fuseSolids([tongue,root]);}finally{tongue.delete();}}finally{root.delete();receiver.delete();}
  if(R.measureVolume(clipped)<length*depth*(width+flare)*.98)throw Error('蟻の深さや幅が接合面の材料からはみ出します。寸法・位置を変更してください');
  joined=fuseSolid(a,clipped);cut=b.cut(groove);solid(joined,'凸側');solid(cut,'凹側');
  if(R.measureVolume(cut)>=R.measureVolume(b)-.001)throw Error('凹側に溝を作れません');shared=joined.intersect(cut);if(Math.abs(R.measureVolume(shared))>1e-6)throw Error('接合部以外でボディが重なっています。位置合わせを確認してください');
  const infoOut={...info,width,depth,angle,clearance,twist,insertionAxis:v.toArray(),length,fullLength,grooveLength,endWall,endGap,lengthMode:mode};
  if(entry||stopped)infoOut.entryPoint=base.toArray();
  if(stopped){
   infoOut.endPoint=base.clone().addScaledVector(v,grooveLength).toArray();
   infoOut.across=along.toArray();
   infoOut.endProfile=endProfile;
  }
  const result={items:[{id:p.target,shape:joined},{id:p.other,shape:cut}],info:infoOut};joined=cut=null;return result;
 }finally{[male,groove,clipped,joined,cut,shared].forEach(s=>s?.delete());}
}
