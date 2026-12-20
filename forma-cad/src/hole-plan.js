import {defaults,validateFeature} from './geometry.js';
import {basisFor} from './frames.js';
import {countersinkDepth,countersinkSize} from './countersink.js';
import {capBoltSize} from './cap-bolt.js';
import {mm,entryDiameter,localPoint,containsPoint,wallAnalysis,spacing} from './hole-layout.js';
import {applyAllowances,insertDimensions,boltDimensions,matchedBolt,planPartner,boltFit} from './hole-fastener.js';

export function drillName(f){
 const size=f.holeAllowance?.size||(f.capBolt?capBoltSize(f):countersinkSize(f));
 const seat=f.capBolt?'キャップボルト穴':f.countersink?'皿ねじ穴':f.counterbore?'座ぐり穴':'穴';
 const shape=f.holeInsert?'インサート下穴':f.holeSlot?(f.counterbore?seat+'・長穴':'長穴'):f.holePrint?.type==='tear'?'涙滴形'+seat:f.holePrint?.type==='bridge'?seat+'・橋渡し':seat;
 return shape+(size?' '+size:'')+' Ø'+mm(f.diameter);
}
function span(p,mesh){
 if(p.extent===undefined){
  const pos=mesh.geometry.attributes.position,n=basisFor(p.face).n;
  let min=Infinity;
  for(let i=0;i<pos.count;i++)min=Math.min(min,pos.getX(i)*n.x+pos.getY(i)*n.y+pos.getZ(i)*n.z);
  p.extent=p.face.offset-min;
 }
 return p.extent;
}
function planPoint(placement,opts,meshes){
 const {face,point,bodyId}=placement,mesh=meshes.get(bodyId);
 if(!mesh?.visible)throw Error('表示中のソリッドに穴の中心を指定し直してください');
 if(!containsPoint(face,localPoint(placement)))throw Error('穴の中心を平面の内側に置いてください');
 const insert=opts.insert&&insertDimensions(opts.insert);
 const diameter=insert?insert.diameter:opts.diameter,through=!insert&&(opts.through||opts.partner);
 const depth=insert?insert.depth:opts.depth;
 if(!Number.isFinite(diameter)||diameter<.1||diameter>10000)throw Error('直径は0.1〜10000 mmで指定してください');
 if(!through&&(!Number.isFinite(depth)||depth<.1||depth>10000))throw Error('深さは0.1〜10000 mmで指定してください');
 const seat=insert?{holeInsert:opts.insert}:opts.seat;
 const distance=through?span(placement,mesh)+.01:depth;
 const basic={...defaults,id:crypto.randomUUID(),kind:'extrusion',profile:'circle',plane:'CUSTOM',frame:face.frame,
  x:point.x,y:point.y,z:point.z,diameter,depth:-distance,operation:'cut',target:bodyId,hole:true,...seat,...opts.modifiers};
 if(through&&(basic.countersink||basic.capBolt||basic.holeSlot||basic.holePrint||opts.partner||opts.shaft||opts.rim))basic.throughAll=true;
 const f=applyAllowances(basic,opts.shaft,opts.rim);
 const report=wallAnalysis(placement,f,mesh.geometry);
 const thickness=report.thickness??span(placement,mesh);
 if(f.counterbore&&f.counterboreDepth>=thickness-1e-6)
  throw Error('座ぐりが裏面まで届きます。ボルトサイズか座ぐり深さを小さくしてください');
 if(f.countersink&&countersinkDepth(f)>=thickness-1e-6)
  throw Error('皿が裏面まで届きます。ねじサイズか皿径を小さくしてください');
 if(f.holePrint?.type==='bridge'&&report.seat<=2*f.holePrint.layer+.001)
  throw Error('座ぐりの奥に橋渡し用の2層を残してください');
 if(insert&&report.bottom!==null&&report.bottom<=.001)throw Error('インサート下穴が裏面まで届きます。長さと底の余裕を確認してください');
 if(through)report.bottom=null;
 validateFeature(f);
 f.name=drillName(f);
 const links=opts.links?.(f);
 if(links)f.dimensionLinks=links;
 const plan={...placement,feature:f,report,through};
 if(opts.preview||opts.partner){
  const size=opts.size||matchedBolt(basic);
  if(!size)throw Error('「相手部品・ボルト確認」で呼び径を選んでください');
  const bolt=boltDimensions(f,size);
  const mate=opts.partner?planPartner(placement,f,meshes,bolt,opts.partner):null;
  if(mate&&opts.locked?.(mate.id))throw Error('相手部品の選択ロックを解除してください');
  const limit=through?thickness:depth;
  const length=opts.length??mate?.suggested??Math.max(bolt.height+.1,limit-(bolt.flat?bolt.recess:bolt.base));
  const fit=boltFit(f,bolt,length,report,mate,placement,meshes);
  Object.assign(plan,{bolt,fit,mate,previewBolt:opts.preview});
 }
 return plan;
}

export function planHoles(points,opts,meshes){
 if(!points.length)throw Error('中心点を指定してください');
 const plans=[];
 for(const [i,p] of points.entries()){
  try{
   const plan=planPoint(p,opts,meshes);
   for(const other of plans){
    const gap=spacing(plan,other);
    if(gap<=.0001)throw Error('ほかの穴と重なっています。中心位置か直径を変えてください');
    if(Number.isFinite(gap)){
     for(const {report} of [plan,other])report.between=Math.min(gap,report.between??Infinity);
     if(plan.bolt&&other.bolt&&plan.point.distanceTo(other.point)<(plan.bolt.head+other.bolt.head)/2-.001){
      for(const p of [plan,other])if(!p.fit.warnings.includes('ボルトの頭同士が当たります'))p.fit.warnings.push('ボルトの頭同士が当たります');
     }
    }
   }
   plans.push(plan);
  }catch(error){
   if(points.length===1)throw error;
   throw Error((i+1)+'点目 ・ '+error.message);
  }
 }
 return plans;
}
export function wallText(plans,limit){
 const reads=[['wall','端'],['between','穴の間'],['seat','座ぐり下'],['bottom','穴底']];
 const parts=[],warnings=[];
 for(const [key,title] of reads){
  const measured=plans.map((p,i)=>[p.report[key],i]).filter(([x])=>Number.isFinite(x)).sort((a,b)=>a[0]-b[0]);
  if(!measured.length)continue;
  const [n,i]=measured[0];
  const name=key==='seat'&&plans[i].feature.countersink?'皿の下':title;
  parts.push(name+' '+mm(Math.max(n,0)));
  if(n<=.0001||n<limit-1e-6){
   const prefix=plans.length>1?(i+1)+'点目の':'';
   warnings.push(prefix+name+(n<=.0001?(key==='bottom'?'が裏まで抜けます':'に肉厚が残りません'):'が薄めです'));
  }
 }
 const actual=plans[0].feature;
 const caution=warnings.join('。');
 if(actual.holePrint?.type==='bridge')parts.push('橋渡し '+mm(actual.holePrint.layer*2));
 return {text:'残り肉厚'+(plans.length>1?'・最小':'')+' (概算mm)　'+parts.join(' ／ ')+(caution?'\n注意　'+caution:''),warn:!!caution,caution};
}
export function boltText(plan){
 const {bolt:b,mate:m,fit}=plan;
 if(!b)return '';
 const head=b.recess<-.0001?'頭が '+mm(-b.recess)+' mm 出ます':b.recess>.0001?'頭が '+mm(b.recess)+' mm 沈みます':'頭は面と同じ高さ';
 const rows=[b.size+' × '+b.pitch+'　'+head];
 if(m)rows.push('相手の厚み '+mm(m.thickness)+' mm ・ ねじ '+mm(m.length)+' mm','自動プル −'+m.clearance+' mm ・ '+(b.flat?'全長':'首下')+'目安 '+m.suggested+' mm');
 rows.push('仮の長さ '+mm(fit.length)+' mm'+(m?' ・ 掛かり '+mm(Math.max(0,Math.min(fit.end-m.start,m.length)))+' mm':''));
 if(fit.warnings.length)rows.push('注意　'+fit.warnings.join('。'));
 return rows.join('\n');
}
export function correctedText(f){
 return '仕上がり　軸穴 Ø'+mm(f.diameter)+(f.counterbore||f.countersink?' ・ 頭 Ø'+mm(entryDiameter(f)):'')+' mm';
}
