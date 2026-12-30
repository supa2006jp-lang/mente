import {organicPreset} from './organic-profile.js';
import {changeFace,faceState,makeFace,frontSurface} from './organic-face.js';
import {unpair} from './organic-unpair.js';
import {quickPose} from './organic-quick-pose.js';
import {targetRanges,changeTarget} from './organic-target-controls.js';
import {standUp,contactStatus} from './organic-stance.js';
import {massProperties} from './organic-analysis.js';
import {shellCount} from './organic-preflight.js';

export const groups={start:'基本の操作',free:'自由課題',build:'一から作る',repair:'失敗を直す'};
const item=(id,group,art,title,about,hint,initial)=>({id,group,art,title,about,hint,initial});
export const challenges=[
 item('greet','free','cat','手を振るねこ','笑顔で手を振る、高さ 70 mm のねこを作ります。',
  '表情、ポーズ、高さはどの順でも変えられます。高さは全体の一番下から一番上までです。',{face:'neutral',pose:'stand',height:0}),
 item('listen','free','rabbit','片耳を傾けたうさぎ','座らせて、正面で左の耳だけを 15° 以上外へ傾けます。',
  '両耳の角度をそろえず、向かって左をプラスに、右を 0° にします。',{pose:'stand',left:0,right:0}),
 item('welcome','free','penguin','翼を広げたペンギン','両翼を上げ、おなかをふっくらさせて円形の台座に載せます。',
  'おなかの丸みは 110% 以上に。台座の大きさは自動で決まります。',{pose:'stand',belly:100,shape:'none'}),
 item('bear','build','cub','球からくまの顔へ','まっさらな所に球を置き、丸い耳と顔をつけます。',
  '球を置いたら、左右の耳を少し重ねて一体にします。顔の位置は正面から見て決めます。',{ball:false,ears:false,face:false,earSize:15,spacing:14}),
 item('curve','build','tail','一本の線からしっぽへ','好きな曲線を描き、先に向かって細くします。',
  '大きい S 字がおすすめです。線の描き始めが根元、終わりが先です。',{path:[],root:14,tip:14}),
 item('handle','build','grip','自分の手に合うグリップ','長さ、中央の太さ、両端のふくらみを決めます。',
  'まず軸を作り、中央を指で握る太さにします。最後に両端を少し太くすると手が滑りにくい形になります。',{axis:false,length:100,diameter:20,lip:0,arch:0}),
 item('eye','repair','cub','目が顔から浮いた','右目が離れています。回転してすき間を見つけ、顔に戻します。',
  '右面から見ると、目と顔のすき間が分かります。目の中心を表面まで戻し、根元を顔に重ねます。',{gap:9}),
 item('ear','repair','rabbit','耳が薄すぎる','正面で左の耳がペラペラです。中央の厚みを 5 mm 以上にします。',
  '立体を回して横から確認しましょう。入力した直径と、完成した断面の厚みには少し差があります。',{depth:3}),
 item('feet','repair','cub','片足が浮いている','両足を床に着け、重心が足元に収まるようにします。',
  '「両足をそろえる」を試します。重心から端までの余裕も見て、必要なら足の開きを変えます。',{level:false,spread:100})
];
const domain={face:['neutral','smile','sleep','angry'],pose:['stand','wave','sit','raise','walk'],shape:['none','round','oval']};
export const bounds={height:[20,160],left:[-25,35],right:[-25,35],belly:[85,125],earSize:[12,20],spacing:[11,18],
 root:[10,22],tip:[3,14],length:[75,140],diameter:[16,36],lip:[0,10],arch:[0,12],gap:[0,12],depth:[3,12],spread:[85,130]};
const validPath=p=>Array.isArray(p)&&p.length<=16&&(!p.length||p.length>=3)&&
 p.every(pt=>Array.isArray(pt)&&pt.length===2&&pt.every(v=>Number.isFinite(v)&&Math.abs(v)<=70));
export function cleanRecipe(c,input={}){
 const v=structuredClone(c.initial);
 for(const [k,base] of Object.entries(v)){
  const a=input?.[k];
  if(k==='path'){if(validPath(a))v.path=structuredClone(a);continue;}
  if(typeof base==='boolean'){if(typeof a==='boolean')v[k]=a;continue;}
  if(domain[k]){if(domain[k].includes(a))v[k]=a;continue;}
  const [min,max]=bounds[k];if(Number.isFinite(a)&&a>=min&&a<=max)v[k]=a;
 }
 if(c.id==='bear'&&!v.ball)v.ears=v.face=false;
 return v;
}
export const challengeKey='forma.organic.workshop.v1';
export function readRecipes(store){
 const out={};
 try{
  const raw=JSON.parse(store?.getItem(challengeKey)||'{}');
  for(const c of challenges)if(Object.hasOwn(raw,c.id)){
   const row=raw[c.id];
   if(!row||typeof row!=='object')continue;
   const done=row.done===true||row.done==null&&row.passed===true;
   const completed=row.completed?cleanRecipe(c,row.completed):done?cleanRecipe(c,row.v):null;
   out[c.id]={v:cleanRecipe(c,row.v),passed:!!completed,completed,done};
  }
 }catch{/* A bad record must never prevent opening another lesson. */}
 return out;
}
export function saveRecipe(store,book,c,v,pass){
 const next=cleanRecipe(c,v),completed=pass?structuredClone(next):book[c.id]?.completed||null;
 book[c.id]={v:next,passed:!!completed,completed,done:pass};
 try{store.setItem(challengeKey,JSON.stringify(book));return true;}catch{return false;}
}
const rounded=x=>Math.round(x*100)/100;
const mm=n=>rounded(n)+' mm';
const row=(good,title,detail)=>({good:!!good,title,detail});
export function sampleLine(points){
 const seq=[],d=[0];
 for(const p of points){
  if(!p.every(Number.isFinite)||p.some(x=>Math.abs(x)>70))throw Error('枠の中に線を描いてください。');
  if(seq.length){
   const l=Math.hypot(p[0]-seq.at(-1)[0],p[1]-seq.at(-1)[1]);if(l<.4)continue;
   d.push(d.at(-1)+l);
  }
  seq.push(p);
 }
 const length=d.at(-1);
 if(length<24)throw Error('もう少し長く、枠の半分ほどの長さで描きましょう。');
 const n=Math.min(15,Math.max(4,Math.round(length/7)));
 const out=[];
 for(let i=0;i<=n;i++){
  const at=i*length/n,k=Math.max(1,d.findIndex(t=>t>=at-1e-6)),u=(at-d[k-1])/(d[k]-d[k-1]);
  const p=seq[k-1].map((v,j)=>rounded(v+(seq[k][j]-v)*u));
  if(out.some((a,j)=>i-j>2&&Math.hypot(p[0]-a[0],p[1]-a[1])<6))throw Error('線が重ならないように、大きく曲げて描いてみましょう。');
  out.push(p);
 }
 return out;
}
const blank=()=>({type:'organic',mode:'shape',targets:[],points:[],blobs:[],keep:false,blend:2,detail:'normal'});
async function build(c,v,inspect){
 const s=blank();
 if(c.id==='bear'){
  if(v.ball)s.blobs.push([0,0,18,38,38,38]);
  if(v.ears)for(const side of [1,-1])s.blobs.push([side*13.3,0,30.5,v.earSize,12,v.earSize]);
  if(v.face)makeFace(s,(await inspect(s)).mesh,{point:[v.spacing/2,-18,20]});
  s.floorZ=0;s.flatFeet=true;s.inks=organicPreset('cub').inks;
  return {...v.ball?await inspect(s):{},rows:[
   row(v.ball,'球を置く','直径 38 mm'),row(v.ears,'左右の耳をつける',mm(v.earSize)),row(v.face,'目と鼻をつける','目の間隔 '+mm(v.spacing))]};
 }
 if(c.id==='curve'){
  s.points=v.path.map(([x,y],i)=>[x,y,12,rounded(v.root+(v.tip-v.root)*i/(v.path.length-1))]);
  return {...s.points.length?await inspect(s):{},rows:[row(v.path.length,'中心線を描く',v.path.length?v.path.length+' 点の曲線':'未作成'),
   row(v.path.length&&v.tip<v.root*.65,'先を根元の 65% 未満にする',mm(v.root)+' → '+mm(v.tip))]};
 }
 if(v.axis)for(let i=0;i<=12;i++){
  const u=(i-6)/6,x=u*v.length/2;
  s.points.push([rounded(x),0,24+rounded((1-u*u)*v.arch),rounded(v.diameter+v.lip*Math.abs(u)**5)]);
 }
 return {...v.axis?await inspect(s):{},rows:[row(v.axis,'中心の軸を作る','両端の中心間 '+mm(v.length)),
  row(v.axis&&v.lip>=3,'両端を中央より 3 mm 以上太くする',mm(v.diameter)+' → '+mm(v.diameter+v.lip))]};
}

const poseText={stand:'元の姿勢',sit:'座る',raise:'両翼を上げる',wave:'手を振る',walk:'歩く'};
async function free(c,v,inspect){
 const s=organicPreset(c.art);
 if(c.id==='greet'&&v.face!=='neutral')changeFace(s,(await inspect(s)).mesh,v.face,0,'both');
 if(c.id==='listen'){
  for(const side of ['left','right'])changeTarget(s,null,'ears','ear-angle',v[side],side);
 }
 if(c.id==='welcome'){
  changeTarget(s,null,'belly','part-belly',v.belly);
  if(v.shape!=='none')s.pedestal={shape:v.shape,mode:'fused'};
 }
 if(v.pose!=='stand')quickPose(s,v.pose);
 if(v.height)s.sizeLock={axis:2,mm:v.height};
 const m=await inspect(s),spec=m.s,pose=spec.quickPose?.name||'stand';
 if(c.id==='greet'){
  const smile=faceState(spec).mouth?.q.corner>.8;
  m.rows=[row(smile,'笑顔にする',smile?'口角が上がっています':'表情を工夫しましょう'),
   row(pose==='wave','手を振る',poseText[pose]),row(Math.abs(m.dims[2]-70)<=.05,'高さを 70 mm にする',mm(m.dims[2]))];
 }else if(c.id==='listen'){
  const angle=k=>targetRanges(spec,'ears',k).find(r=>r[0]==='ear-angle')[2];
  m.rows=[row(angle('left')>=15,'左耳は外に 15° 以上',angle('left')+'°'),row(angle('right')===0,'右耳はまっすぐ',angle('right')+'°'),
   row(pose==='sit','座らせる',poseText[pose])];
 }else{
  const belly=targetRanges(spec,'belly')[0][2];
  m.rows=[row(pose==='raise','両翼を上げる',poseText[pose]),row(belly>=110,'おなかの丸みを 110% 以上にする',belly+'%'),
   row(m.info?.pedestal?.shape==='round','円形の台座を付ける',m.info?.pedestal?'幅 '+mm(m.info.pedestal.rx*2):'台座なし')];
 }
 return m;
}
async function repairEye(v,inspect){
 const s=organicPreset('cub');
 let m,extra=[],marks=[],distance=0;
 if(v.gap>0){
  // The organic kernel rejects disconnected shells. Keep the deliberately
  // detached eye as its own measured body until the pupil reaches the skin.
  unpair(s,{partKeys:['motifs.0']});
  const [eye]=s.motifs.splice(0,1);s.regions.splice(0,1);
  m=await inspect(s);
  const [x,,z]=eye.center,front=frontSurface(m.mesh).cast(x,z)[1];
  const center=[x,front-v.gap-eye.size/2,z],piece=blank();
  piece.blobs.push([...center,eye.size,eye.size,eye.size]);
  const pupil=await inspect(piece);
  extra=[{...pupil.mesh,materialColor:{color:s.inks[1]}}];
  let rear=-Infinity;
  for(let i=1;i<pupil.mesh.vertices.length;i+=3)rear=Math.max(rear,pupil.mesh.vertices[i]);
  distance=Math.max(0,front-rear);
  marks=[center];
 }else m=await inspect(s);
 const ok=extra.length===0&&shellCount(m.mesh)===1&&!!faceState(s).eyes.length;
 return {...m,extra,marks,rows:[row(ok,'右目を顔につなぐ',ok?'本体とつながっています':'約 '+mm(distance)+' 離れています')]};
}
function earSection(mesh){
 const {vertices:v,triangles:t}=mesh;
 let min=Infinity,max=-Infinity;
 for(let i=0;i<t.length;i+=3){
  for(let j=0;j<3;j++){
   const a=3*t[i+j],b=3*t[i+(j+1)%3];
   if(v[a]>0||v[b]>0||(v[a+2]<76)===(v[b+2]<76))continue;
   const y=v[a+1]+(v[b+1]-v[a+1])*(76-v[a+2])/(v[b+2]-v[a+2]);
   min=Math.min(min,y);max=Math.max(max,y);
  }
 }
 return Math.max(0,max-min);
}
async function repair(c,v,inspect){
 if(c.id==='eye')return repairEye(v,inspect);
 if(c.id==='ear'){
  const s=organicPreset('rabbit');s.blobs[4][4]=v.depth;
  const m=await inspect(s),measured=earSection(m.mesh);
  return {...m,marks:measured>=5?[]:[s.blobs[4].slice(0,3)],rows:[
   row(measured>=5,'左耳の中央で厚み 5 mm 以上','実測 約 '+mm(measured))]};
 }
 const base=organicPreset('cub'),start=await inspect(base);
 const t={footTrim:1.1,footSpan:v.spread};
 const s=v.level?standUp(base,t,massProperties(start.mesh).center):base;
 const m=v.level?await inspect(s):start,measure=massProperties(m.mesh);
 const contact=contactStatus(s,t,m.mesh).includes('両足の下');
 return {...m,balance:true,marks:contact?[]:[s.branches[1].points.at(-1).slice(0,3)],rows:[
  row(contact,'両足を床に着ける',contact?'両足とも接地':'片足が浮いています'),
  row(measure.margin>=1,'重心を接地範囲の内側に 1 mm 以上入れる',measure.margin==null?'接地面が小さすぎます':
   (measure.margin<0?'外側へ ':'内側へ ')+mm(Math.abs(measure.margin)))]};
}
export async function challengeModel(c,input,inspect){
 const v=cleanRecipe(c,input);
 const m=await (c.group==='free'?free:c.group==='build'?build:repair)(c,v,inspect);
 return {...m,pass:!!m.mesh&&m.rows.every(r=>r.good)};
}
