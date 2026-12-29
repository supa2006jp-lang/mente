import test from 'node:test';
import assert from 'node:assert/strict';
import {organicProfile,organicPreset} from '../src/organic-profile.js';
import {organicSurface} from '../src/organic-field.js';
import {outlineExample} from '../src/organic-outlines.js';
import {paintPair,readGestures} from '../src/organic-brush.js';
import {attachLayers,followed,rebound,projectGesture} from '../src/organic-follow.js';
import {inspectSculptSurface} from '../src/sculpt-safety.js';
import {removeBranch,initialize} from '../src/organic-studio.js';
import {duplicateBranch} from '../src/organic-rig.js';
import {restorePhotos,savePhotos,photoImage} from '../src/organic-reference.js';
import {massProperties} from '../src/organic-analysis.js';
import {reach,reachPoints} from '../src/organic-reach.js';
const near=(a,b,e=.0001)=>assert(Math.abs(a-b)<e,a+' / '+b);
const length=(p,q)=>Math.hypot(...p.slice(0,3).map((v,i)=>q[i]-v));
const sphere=()=>({...organicPreset('body'),blobs:[[0,0,0,30,30,30]],blend:1,detail:'draft'});
const stroke=(options={})=>({brush:'inflate',radius:5,strength:.64,path:[[0,0,15,0,0,1]],...options});
const volume=m=>massProperties(m).volume;
const sameChain=(rows,next)=>rows.slice(1).forEach((p,i)=>near(length(rows[i],p),length(next[i],next[i+1]),1e-6));
test('legacy marks stay in place on open, and follow the skin through resizing, translation and save',()=>{
 const s={...sphere(),surface:[stroke()],cuts:[{center:[15,0,0],diameters:[6,6,6]}]};
 const old=organicSurface(s);
 attachLayers(s,organicProfile(s));
 assert.deepEqual(organicSurface(s).vertices,old.vertices);
 const resized=JSON.parse(JSON.stringify(s));
 resized.blobs=[[12,4,0,32,30,36]];
 const info=organicProfile(resized);
 const a=followed(info,resized.surface[0]);
 assert.deepEqual(a.path,[[12,4,18,0,0,1]]);
 assert.deepEqual(followed(info,resized.cuts[0]).center,[28,4,0]);
 const base=organicSurface({...resized,surface:[]}),newer=organicSurface(resized);
 assert.equal(newer.finish.unchanged,0);assert(volume(newer)>volume(base));
 assert.equal(projectGesture(base,a).path.length,1);
 rebound(info,resized.surface[0]);assert.equal(resized.surface[0].pins,undefined);
 assert.deepEqual(resized.surface[0].path,a.path);
});
test('follow two outlines, a rotating mirrored branch and a deleted branch',()=>{
 const s={...sphere(),blobs:[],outlines:outlineExample(),branches:[{mirror:true,points:[[10,0,45,6],[30,0,45,6]]}],
  surface:[stroke({path:[[0,-13,28,0,-1,0]]}),stroke({path:[[-24,3,45,0,1,0]]})]};
 attachLayers(s,organicProfile(s));
 assert.deepEqual(s.surface.map(x=>x.pins[0].key),['body','arm0m']);
 s.outlines.height*=2;s.outlines.depth*=2;
 s.branches[0].points[1]=[10,20,45,6];
 const info=organicProfile(s);
 assert.deepEqual(followed(info,s.surface[0]).path[0].slice(0,3),[0,-26,56]);
 const moved=followed(info,s.surface[1]).path[0];
 near(moved[0],-7);near(moved[1],14);
 s.branches=[];
 assert(followed(organicProfile(s),s.surface[1]).detached);
});
test('symmetric brushes do not double the seam and reflected pulling reverses direction',()=>{
 const m=organicSurface(sphere()),a=stroke(),s=sphere();
 const left=paintPair(m,a,s),double=paintPair(m,{...a,mirror:true},s);
 left.vertices.forEach((v,i)=>near(v,double.vertices[i],.00001));
 const both=paintPair(m,stroke({brush:'grab',delta:[3,0,0],path:[[8,0,12.6,.5,0,.866]],mirror:true}),s);
 const d=both.vertices.map((x,i)=>i%3?0:x-m.vertices[i]);
 assert(Math.max(...d)>.9&&Math.min(...d)<-.9);
 const cut={center:[7,0,13],diameters:[6,6,6],mirror:true};
 assert(volume(organicSurface({...s,cuts:[cut]}))<volume(organicSurface({...s,cuts:[{...cut,mirror:false}]})));
});
test('visibility and strength affect only the chosen layer without erasing the following stroke',()=>{
 const s=sphere(),a=stroke(),b=stroke({brush:'deflate',path:[[15,0,0,1,0,0]]});
 const full=organicSurface({...s,surface:[a,b]});
 assert.deepEqual(organicSurface({...s,surface:[{...a,hidden:true},b]}),organicSurface({...s,surface:[b]}));
 assert(volume(full)>volume(organicSurface({...s,surface:[{...a,strength:.2},b]})));
 assert.throws(()=>readGestures([{...b,pins:[{}]}]),/追従/);
});
test('directional fur, feathers and scales are different and produce valid closed shells',()=>{
 const s=sphere(),results=[];
 for(const brush of ['fur','feather','scales']){
  const m=organicSurface({...s,surface:[stroke({brush,radius:6,depth:.8,spacing:4,detail:true,
   path:Array.from({length:11},(_,i)=>[i-5,0,Math.sqrt(225-(i-5)**2),(i-5)/15,0,Math.sqrt(1-((i-5)/15)**2)])})]});
  assert(inspectSculptSurface(m).ok&&m.finish.refined>0&&!m.finish.unchanged);
  results.push(volume(m).toFixed(4));
 }
 assert.equal(new Set(results).size,3);
});
test('regional scale moves both sides of the selected area and leaves the far side unchanged',()=>{
 const base=organicSurface(sphere()),s=stroke({brush:'scale',scale:1.3,pivot:[0,0,9],radius:16,strength:1});
 const large=paintPair(base,s,{}),small=paintPair(base,{...s,scale:.8},{});
 assert(volume(large)>volume(base)&&volume(small)<volume(base));
 for(let i=0;i<base.vertices.length;i+=3)if(base.vertices[i+2]<-8)
  assert.deepEqual(base.vertices.slice(i,i+3),large.vertices.slice(i,i+3));
});
test('local remeshing restores density, respecting a remote region and the face cap',()=>{
 const s=sphere(),base=organicSurface(s),m=organicSurface({...s,surface:[stroke({brush:'rebuild',radius:9,edge:1.2})]});
 assert.equal(m.finish.rebuilt,1);assert(inspectSculptSurface(m).ok);
 assert(m.triangles.length>base.triangles.length&&m.triangles.length<=30000);
 const points=new Set();for(let i=0;i<m.vertices.length;i+=3)points.add(m.vertices.slice(i,i+3).join(','));
 for(let i=0;i<base.vertices.length;i+=3)if(base.vertices[i+2]<0)assert(points.has(base.vertices.slice(i,i+3).join(',')));
});
test('two, three and long chains keep lengths, clamp unreachable endpoints and follow a bend hint',()=>{
 for(const n of [3,4,11]){
  const p=Array.from({length:n},(_,i)=>[10*i,0,0,4]);
  const target=[(n-1)*6,5,0];
  for(const sign of [1,-1]){
   const r=reachPoints(p,target,sign>0?'Z':'-Z');sameChain(p,r.positions);near(r.miss,0,.003);
   assert(r.positions[1][2]*sign>0);
  }
  const far=reachPoints(p,[500,0,0]);sameChain(p,far.positions);near(far.positions.at(-1)[0],(n-1)*10);
 }
});
test('a fixed joint stops changes, attached fingers follow and the original stays immutable',()=>{
 const s={...organicPreset('limb'),locks:['points.1'],branches:[{anchor:{kind:'points',i:3},points:[[0,-5,6,5],[4,-5,6,3]]}]};
 const ref=structuredClone(s);
 const {s:m}=reach(s,{kind:'points',i:3},[7,-4,12]);
 assert.deepEqual(s,ref);assert.deepEqual(m.points.slice(0,2),s.points.slice(0,2));
 sameChain(s.points,m.points);sameChain(s.branches[0].points,m.branches[0].points);
 assert.deepEqual(m.points[3].slice(0,3),m.branches[0].points[0].slice(0,3));
 assert.throws(()=>reach({...s,locks:['points.2']},{kind:'points',i:3},[0,0,0]),/固定/);
});

test('named regions rotate with their surface and keep the same branch through detachment and reindexing',()=>{
 const s={...sphere(),blobs:[[0,0,0,8,8,8]],branches:[
  {points:[[0,0,0,6],[0,0,-10,4]]},
  {points:[[0,0,0,6],[20,0,0,6]],mirror:true}
 ],regions:[{center:[-15,3,0],normal:[0,1,0],right:[-1,0,0]}],
  surface:[stroke({path:[[-15,3,0,0,1,0]]})]};
 attachLayers(s,organicProfile(s));const region=s.regions[0];
 assert.equal(region.pins[0].key,'arm1m');
 duplicateBranch(s,{kind:'branch1',i:1},true);
 assert.equal(region.pins[0].key,'arm2');
 removeBranch(s,'branch0');
 assert.equal(s.surface[0].pins[0].key,'arm1');
 assert.equal(region.pins[0].key,'arm1');
 s.branches[1].points[1]=[0,20,0,6];
 const moved=followed(organicProfile(s),region);
 near(moved.normal[0],1);near(moved.right[1],1);
 near(moved.center[0],3);near(moved.center[1],15);
 rebound(organicProfile(s),region);near(region.normal[0],1);near(region.right[1],1);
 removeBranch(s,'branch1');
 assert.equal(s.surface[0].hidden,true);assert.equal(s.surface[0].pins,undefined);
});
test('only explicitly included local raster underlays are stored or rendered',()=>{
 const t=initialize(),s=sphere(),picture={src:'data:image/jpeg;base64,/9j/2Q==',opacity:40,zoom:120,x:2,y:-1};
 restorePhotos(t,{referencePictures:{front:picture,side:{...picture,src:'https://example.org/x.png'}}});
 assert.deepEqual(Object.keys(t.pictures),['front']);assert(t.keepPhotos);
 assert.match(photoImage(t,'front'),/opacity="0.4"/);assert.equal(photoImage(t,'side'),'');
 savePhotos(t,s);assert.deepEqual(s.referencePictures,{front:picture});
 t.pictures.front.x=41;assert.equal(s.referencePictures.front.x,2);
 t.keepPhotos=false;savePhotos(t,s);assert(!s.referencePictures);
 for(const src of ['data:image/svg+xml;base64,PHN2Zz4=','data:image/jpeg;base64,AAA" onload="x','file:///image.jpg'])
  assert.equal(photoImage({pictures:{front:{...picture,src}}},'front'),'');
});

test('replaying a mirrored ear impression after raising a control point recovers a closed shell on the floor',()=>{
 const s={...organicPreset('body'),detail:'fine',blend:2.6,floorZ:0,autoBlend:false,
  blobs:[[10.1,-9,3.9,14,21,10],[-10.1,-9,3.9,14,21,10],[13,2.5,9.25,10.6,20,18],[-13,2.5,9.25,10.6,20,18],[0,16,9.2,13,13,13],[3.2,-14.45,31.2,8.3,6.8,7.5],[-3.2,-14.45,31.2,8.3,6.8,7.5],[0,-18,33.45,6.3,5.75,4.6]],
  outlines:{width:40,depth:33,height:51.4,z:0,
   front:[[60,13],[48,17],[38.4,29],[35.2,49],[36.4,65],[44,81],[52.8,101],[55.2,109],[48.8,113],[40,119],[28.8,129],[22.4,141],[20,153],[22,165],[26.4,177],[33.8,189],[44,200.2],[59.2,209],[76,215.8],[92,218.6],[108,218.6],[124,215.8],[140.8,209],[156,200.2],[166.2,189],[173.6,177],[178,165],[180,153],[177.6,141],[171.2,129],[160,119],[151.2,113],[144.8,109],[147.2,101],[156,81],[163.6,65],[164.8,49],[161.6,29],[152,17],[140,13]],
   side:[[68,13],[48,21],[44.8,41],[54,65],[57.8,89],[63,109],[53.2,117],[39.2,129],[34.16,141],[32.8,153],[35.2,165],[39.8,181],[48,193],[60,205],[73.6,213],[92,218.6],[108,218.6],[126.4,213],[140,205],[149.6,193],[156.2,181],[160,165],[160,153],[157.04,141],[152,129],[146.8,117],[145,109],[150.2,89],[162,65],[163.2,41],[160,21],[148,13]]},
  branches:[{"mirror":true,"points":[[7,0,45,9],[9.1,0.5,52,10.5],[12,1.2,61.5,11.25],[13.6,1.8,69.3,9.1],[13.5,1.5,73,5.3]]},{"mirror":true,"points":[[9.2,-4.2,21.7,9.4],[11,-8.3,18.95,8.2],[9.4,-11.7,15.6,8.65],[6.7,-13,12.3,8.4]]}],
  cuts:[{center:[11.95,-2.93,62.1],diameters:[6.65,6.55,17.8],blend:.9,mirror:true}],pointSections:{}};
 [.78,.64,.59,.65,.77].forEach((ratio,i)=>{s.pointSections['branch0.'+i]={shape:'ellipse',ratio,roll:0};});
 attachLayers(s,organicProfile(s));
 s.branches[0].points[2][2]=63;
 const m=organicSurface(s),check=inspectSculptSurface(m);
 assert(check.ok);assert.equal(check.checked.shells.length,1);
 near(Math.min(...m.vertices.filter((_,i)=>i%3===2)),0);
 assert(Math.abs(followed(organicProfile(s),s.cuts[0]).center[2]-63.6)<.05);
 assert(m.triangles.length<=30000);
});
