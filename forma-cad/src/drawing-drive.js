import {basisFor} from './frames.js';
import {machiningSuppressed} from './machining-suppression.js';
import {extrusionHasFixedDepth} from './named-dimensions.js';
import {drawingProjections,drawingProjectedFrame} from './drawing-view-preferences.js';
import {dimensionAxisKind,dimensionValue} from './drawing-dimensions.js';
import {circles} from './drawing-annotations.js';

const near=(a,b)=>Math.abs(a-b)<.001;
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const axis=v=>v.findIndex(x=>Math.abs(x)>1-1e-9);
const xyz=f=>[f.x,f.y,f.z];
const label={diameter:'直径',width:'幅',height:'高さ',depth:'押し出し距離'};
const unsupported='この寸法を決める工程を一つに絞れません。部品を一つ選んで三面図を開き、外形寸法か単独の円を指定してください。';
const stop=reason=>({reason});

function linearAxis(d,data){
 if(d.view==='iso')return ['iso-x','iso-y','iso-z'].indexOf(d.overall);
 const kind=dimensionAxisKind(d);
 if(!drawingProjections[d.view]||!['horizontal','vertical'].includes(kind))return -1;
 const i=kind==='horizontal'?0:1,frame=drawingProjectedFrame(d.view,data.bounds);
 const start=i?frame.by:frame.bx,end=start+(i?frame.height:frame.width);
 if(!near(Math.min(d.a[i],d.b[i]),start)||!near(Math.max(d.a[i],d.b[i]),end))return -1;
 return axis(drawingProjections[d.view][kind]);
}

function profileSources(f,features){
 if(!f.region)return [f];
 if(f.region.gapFill||f.region.overlapSource)return [];
 const ids=new Set(f.region.sourceIds);
 return features.filter(s=>ids.has(s.id)&&s.kind==='sketch'&&!s.textOutline&&!s.arc);
}

function candidate(f,key,scale,info){
 const reason=f.dimensionLinks?.[key]?'この寸法は式で管理されています。「名前付き寸法」で変更してください。':
  f.solidBoundaryLink?.enabled||f.sketchMirrorLink?.enabled||f.offsetLink||f.mirrorLink?'このスケッチは他の形状に連動しています。参照元で変更してください。':'';
 if(reason)return stop(reason);
 return {...info,id:f.id,key,scale,value:f[key]*scale,name:f.name||'工程',field:label[key],old:f[key]};
}

// Resolve by target, source IDs, direction, center and both measured limits.
// Coincidence of two numeric lengths alone must never create a driving link.
export function drawingDriver({features,targets,frontFrame,data,d}){
 if(!d||d.review||d.unplaced||d.threadRef||d.centers?.length>1||d.holeRefs?.length>1||!data?.bounds)return stop(unsupported);
 if(frontFrame)return stop('正面を標準方向に戻すと、元の軸に沿った外形寸法を変更できます。');
 if(d.displayValue!==undefined)return stop('「実測値に戻す」で図面の表示値を解除してから、もう一度選んでください。');
 if(targets.length!==1)return stop(unsupported);
 const body=targets[0],base=features.find(f=>f.id===body&&f.kind==='extrusion'&&f.operation==='new'&&!machiningSuppressed(f));
 const hits=[],measured=dimensionValue(d);
 const circle=['diameter','radius'].includes(d.kind);
 if(circle){
  const view=drawingProjections[d.view];
  if(!view||!d.center)return stop(unsupported);
  for(const f of features){
   if(f.kind!=='extrusion'||machiningSuppressed(f)||f!==base&&!(f.operation==='cut'&&f.target===body))continue;
   if(f.holeSlot||f.holeInsert||f.holePrint||f.capBolt||f.countersink||f.counterbore||f.holeFit||f.taperAngle||f.profileOffset||f.mode==='thin')continue;
   for(const s of profileSources(f,features)){
    if(s.profile!=='circle'||Math.abs(dot(basisFor(s).n.toArray(),view.normal))<1-1e-9)continue;
    const center=[view.horizontal,view.vertical].map(a=>dot(a,xyz(s)));
    if(!near(d.radius,s.diameter/2)||!center.every((x,i)=>near(x,d.center[i])))continue;
    hits.push(candidate(s,'diameter',d.kind==='diameter'?1:.5,{center,view:d.view}));
   }
  }
 }else if(base){
  const i=linearAxis(d,data);
  if(i<0)return stop(unsupported);
  const [lo,hi]=data.bounds.map(b=>b[i]),basis=basisFor(base.region||base);
  if(!near(hi-lo,measured))return stop(unsupported);
  if(axis(basis.n.toArray())===i){
   const n=basis.n.getComponent(i);
   const start=base.region?n*base.region.offset:xyz(base)[i];
   const a=start-(base.symmetric?n*base.depth:0),b=start+n*base.depth;
   if(extrusionHasFixedDepth(base)&&near(Math.min(a,b),lo)&&near(Math.max(a,b),hi))
    hits.push(candidate(base,'depth',(base.symmetric?2:1)*Math.sign(base.depth),{axis:i}));
  }else if(!base.taperAngle&&!base.profileOffset&&base.mode!=='thin'){
   for(const s of profileSources(base,features)){
    if(!near(xyz(s)[i],(lo+hi)/2))continue;
    const {u,v,n}=basisFor(s);
    if(Math.abs(n.getComponent(i))>1e-8)continue;
    const angle=(s.angle||0)*Math.PI/180;
    const key=s.profile==='circle'?'diameter':s.profile==='rect'?
      axis(u.applyAxisAngle(n,angle).toArray())===i?'width':axis(v.applyAxisAngle(n,angle).toArray())===i?'height':null:null;
    if(key&&near(s[key],hi-lo))hits.push(candidate(s,key,1,{axis:i}));
   }
  }
 }
 return hits.length===1?hits[0]:stop(unsupported);
}

export function planDrawingEdit(features,driver,mm){
 if(!driver||driver.reason)throw Error(driver?.reason||unsupported);
 const index=features.findIndex(f=>f.id===driver.id);
 if(index<0||features[index][driver.key]!==driver.old)throw Error('元の工程が変わりました。三面図を開き直してください。');
 const value=mm/driver.scale;
 if(!Number.isFinite(mm)||mm<=0||Math.abs(value)<.1||Math.abs(value)>10000)throw Error('元の寸法が 0.1〜10000 mm になる値を入力してください。');
 if(Math.abs(mm-driver.value)<1e-7)throw Error('現在の実測値と異なる寸法を入力してください。');
 const next=features.slice();
 next[index]={...features[index],[driver.key]:value};
 return {next,index};
}

export function verifyDrawingEdit(driver,mm,projected){
 const valid=driver.center?circles(projected.views[driver.view]).some(c=>near(c.radius*2*driver.scale,mm)&&c.center.every((x,i)=>near(x,driver.center[i]))):
  near(projected.bounds[1][driver.axis]-projected.bounds[0][driver.axis],mm);
 if(!valid)throw Error('再計算した図面が指定寸法と一致しません。関連する拘束や後続の加工を確認してください。元のモデルを保持しました。');
}
