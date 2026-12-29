import {applyContactSize} from './rib-contact-size.js';
import {ribLocalDefaults,ribLocalSettings} from './reinforcement-rib-local-settings.js';
import {ribSafetyDefaults,ribSafetySettings} from './reinforcement-rib-safety-settings.js';
export const reinforcementRibDefaults=Object.freeze({...ribSafetyDefaults,...ribLocalDefaults,followSource:true,supportLayout:'individual',branchDiameter:3,branchRootDiameter:4,direction:0,gap:6.1,pitch:19,tabWidth:.86,tabHeight:.64,disableAutoSupport:true,sizing:'manual',material:'PETG',nozzleDiameter:.6,lineWidth:.66,layerHeight:.24,lines:2,layers:3,removal:'plain',toolClearance:3,wallStyle:'solid',bed:[180,180,180],bedOrigin:'center',protectedFaces:[],supportSizing:'manual',wallThickness:1.8,wallLines:3,footThickness:.84,footLayers:4,footWidth:3.55,braceThickness:2.8,braceLines:4,rootExtra:0,sides:2,heightMode:'uniform',toolCheck:false,toolJawWidth:.8,toolJawThickness:1.2,toolOpening:2,toolReach:20,preferredContacts:[],wallMode:'straight',contourStep:6,cutOffset:.6,stageGapLimit:30});
const round=n=>Math.round(n*1e6)/1e6;
export function ribMaterialPreset(material){return /TPU|TPE/i.test(material)?{lines:2,layers:4,removal:'cut'}:/PETG|PA|NYLON/i.test(material)?{lines:2,layers:3,removal:'cut'}:{lines:2,layers:3,removal:'snap'};}
export const releaseLimits=(line,width)=>({min:round(2*line),max:round(width-1.6*line)});
// The standard setting retains the original cross section of saved models.
export function releaseNeck(p,width){
 const line=p.lineWidth;
 if(p.releaseStrength==='custom')return p.releaseWidth;
 if(p.releaseStrength==='easy')return round(Math.max(2*line,.33*width));
 if(p.releaseStrength==='strong')return round(Math.max(3*line,.66*width));
 return round(Math.max(2.5*line,1.4,.48*width));
}
// A slicer's first layer can differ from its regular layer pitch.
export function firstLayerSize(p){
 const width=p.firstLayerWidth??Math.max(4,3*p.lineWidth),height=p.firstLayerHeight??p.layerHeight;
 if(!Number.isFinite(width)||width<2*p.lineWidth||width>16)throw Error('第1層の帯幅は押出幅2本分（'+Number((2*p.lineWidth).toFixed(3))+' mm）以上、16 mm以下にしてください。');
 if(!Number.isFinite(height)||height<.02||height>Math.min(2,p.nozzleDiameter))throw Error('第1層の厚さは0.02 mm以上、ノズル径以下（最大2 mm）にしてください。');
 const diameter=p.earDiameter??10;
 if(p.mouseEars&&(!Number.isFinite(diameter)||diameter<4||diameter>24))throw Error('第1層のマウスイヤーの直径は4～24 mmで指定してください。');
 const footLength=p.oppositeFootLength??10;
 if(p.oppositeFeet&&(!Number.isFinite(footLength)||footLength<4||footLength>20))throw Error('第1層の反対側の補助足は4～20 mmで指定してください。');
 if(p.releaseNotches&&p.releaseStrength==='custom'){
  const {min,max}=releaseLimits(p.lineWidth,width);
  if(max<min)throw Error('切れ込みのために第1層の帯幅を '+round(3.6*p.lineWidth)+' mm以上にしてください。');
  if(!Number.isFinite(p.releaseWidth)||p.releaseWidth<min||p.releaseWidth>max)throw Error('帯のつなぎ幅は '+min+' ～ '+max+' mm にしてください。');
 }
 return {width,height,diameter,footLength};
}
// Compatibility for saved support settings and the footprint preview
// used by earlier projects. Current sizing defaults stay unchanged.
export const reinforcementBrimWidth = 2.5;
const minThickness = 0.4, maxThickness = 1.6;

export function suggestedRibThickness(layerHeight) {
  if (!Number.isFinite(layerHeight) || layerHeight <= 0) return null;
  const minLayers = Math.max(2, Math.ceil((minThickness - 1e-8) / layerHeight));
  const maxLayers = Math.floor((maxThickness + 1e-8) / layerHeight);
  if (minLayers > maxLayers) return null;
  const layers = Math.min(maxLayers, Math.max(minLayers, Math.round(reinforcementRibDefaults.tabHeight / layerHeight)));
  return {layers, thickness: Number((layers * layerHeight).toFixed(6))};
}

export function parseRibExclusions(text) {
  if (!text.trim()) return [];
  return text.normalize('NFKC').split(/[,、;\n]/u).map(entry => {
    const pair = /^\s*(\d+(?:\.\d+)?|\.\d+)\s*[-−–—~〜]\s*(\d+(?:\.\d+)?|\.\d+)\s*$/u.exec(entry);
    if (!pair) throw Error('接合禁止範囲は「10–18, 42–48」のように、開始と終了を組にして入力してください。');
    return pair.slice(1).map(Number);
  });
}

function normalizedExclusions(ranges) {
  if (!Array.isArray(ranges) || ranges.length > 60 || ranges.some(pair => !Array.isArray(pair) || pair.length !== 2 ||
      !pair.every(Number.isFinite) || pair[0] < 0 || pair[0] >= pair[1])) {
    throw Error('接合禁止範囲は底面からの高さで、0 mm以上の開始値と、それより大きい終了値を指定してください（最大60区間）。');
  }
  const merged = [];
  for (const [start, end] of [...ranges].sort((a,b) => a[0]-b[0])) {
    const last = merged.at(-1);
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else merged.push([start, end]);
  }
  return merged;
}

export function reinforcementRibSettings(spec){
 const p={...ribSafetyDefaults,...reinforcementRibDefaults,...spec};
 if(typeof p.target!=='string'||!p.target)throw Error('補強するソリッドを選択してください。');
 if(![0,90,180,270].includes(p.direction))throw Error('リブを置く方向を選択してください。');
 for(const [key,values]of [['sizing',['manual','print']],['removal',['plain','snap','cut']],['wallStyle',['solid','windows','branches']],['bedOrigin',['center','corner']],['supportSizing',['manual','print']],['heightMode',['uniform','shape']],['wallMode',['straight','contour']]])if(!values.includes(p[key]))throw Error('設定を確認してください：'+key);
 if(typeof p.material!=='string'||!p.material.trim()||p.material.length>40)throw Error('材料名を確認してください。');
 for(const [key,label,min,max]of [['nozzleDiameter','ノズル径',.1,3],['lineWidth','押出幅',.1,4],['layerHeight','積層ピッチ',.02,2],['lines','押出線数',1,6],['layers','層数',1,12],['gap','部品とリブの間隔',3,15],['pitch','段の間隔',8,50],['toolClearance','工具用の空間',1.4,6]])if(!Number.isFinite(p[key])||p[key]<min||p[key]>max)throw Error(label+'を '+min+' ～ '+max+' で指定してください。');
 if(!Number.isInteger(p.lines)||!Number.isInteger(p.layers))throw Error('押出線数と層数は整数にしてください。');
 if(p.firstLayerLink!==undefined&&typeof p.firstLayerLink!=='boolean')throw Error('第1層の接続設定を確認してください。');
 for(const key of ['mouseEars','diagonalBraces','oppositeFeet','releaseNotches'])if(p[key]!=null&&typeof p[key]!=='boolean')throw Error('第1層の補強の種類を確認してください。');
 if(p.releaseStrength!=null&&!['easy','standard','strong','custom'].includes(p.releaseStrength))throw Error('切れ込みの強度を確認してください。');
 if(p.oppositeFootEdits!=null){
  const rows=p.oppositeFootEdits;
  if(!Array.isArray(rows)||rows.length>60||rows.some(v=>!v||!Number.isInteger(v.lane)||v.lane<0||!Number.isFinite(v.u)||!Number.isFinite(v.length)||v.length<4||v.length>20||!Number.isFinite(v.width)||v.width<2||v.width>24))throw Error('補助足は60本以内、長さ4～20 mm、幅2～24 mmで指定してください。');
 }
 if(p.firstLayerBands!=null){
  const rows=p.firstLayerBands;
  if(!Array.isArray(rows)||!rows.length||rows.length>40||rows.some(v=>!v||![0,1,2,3].includes(v.side)||!Number.isFinite(v.tangent)))throw Error('第1層の帯は有効な位置に1～40本配置してください。');
 }
 if(p.firstLayerLink)firstLayerSize(p);
 if(p.layerHeight>p.nozzleDiameter)throw Error('積層ピッチはノズル径以下にしてください。');
 if(![2,3,4].includes(p.sides)&&!(p.supportLayout==='shared'&&p.sides===1))throw Error('支える側は2・3・4方向から選んでください。');
 for(const [key,min,max]of [['wallLines',2,16],['footLayers',2,20],['braceLines',2,16],['footWidth',2,12],['rootExtra',0,6],['toolJawWidth',.2,10],['toolJawThickness',.2,8],['toolOpening',.5,12],['toolReach',3,80],['contourStep',2,20],['cutOffset',.5,5],['stageGapLimit',5,150]])if(!Number.isFinite(p[key])||p[key]<min||p[key]>max)throw Error('寸法を確認してください：'+key+'（'+min+'～'+max+'）');
 if(['wallLines','footLayers','braceLines'].some(k=>!Number.isInteger(p[k])))throw Error('壁・足・斜め材の線数と層数は整数にしてください。');
 if(typeof p.followSource!=='boolean'||!['individual','shared'].includes(p.supportLayout))throw Error('追従・共有リブの設定を確認してください。');
 for(const k of ['branchDiameter','branchRootDiameter'])if(!Number.isFinite(p[k])||p[k]<.8||p[k]>12)throw Error('枝・幹の直径を0.8～12 mmで指定してください。');
 if(p.wallStyle==='branches'&&(p.branchRootDiameter<p.branchDiameter||p.branchDiameter<p.lineWidth*2||p.wallMode!=='straight'||p.segmented))throw Error('枝は2線以上、幹は枝以上の太さにし、壁の配置をまっすぐ・分割溝をOFFにしてください。');
 if(typeof p.toolCheck!=='boolean')throw Error('工具確認の設定を確認してください。');
 if(p.supportSizing==='print'){p.wallThickness=round(p.lineWidth*p.wallLines);p.footThickness=round(p.layerHeight*p.footLayers);p.braceThickness=round(p.lineWidth*p.braceLines);}
 for(const [key,min,max]of [['wallThickness',.4,12],['footThickness',.2,8],['braceThickness',.4,12]])if(!Number.isFinite(p[key])||p[key]<min||p[key]>max)throw Error('寸法を確認してください：'+key+'（'+min+'～'+max+' mm）');
 if(p.sizing==='print'){p.tabWidth=round(p.lineWidth*p.lines);p.tabHeight=round(p.layerHeight*p.layers);}
 for(const [key,label,min,max]of [['tabWidth','横つなぎの幅',.3,6],['tabHeight','横つなぎの厚さ',.1,3]])if(!Number.isFinite(p[key])||p[key]<min||p[key]>max)throw Error(label+'を '+min+' ～ '+max+' mm で指定してください。');
 if(typeof p.disableAutoSupport!=='boolean')throw Error('自動サポートの設定を確認してください。');
 if(!Array.isArray(p.bed)||p.bed.length!==3||p.bed.some(n=>!Number.isFinite(n)||n<20||n>2000))throw Error('造形範囲を確認してください。');
 if(p.levels!=null&&(!Array.isArray(p.levels)||p.levels.length>60||p.levels.some((z,i)=>!Number.isFinite(z)||z<=0||(i&&z-p.levels[i-1]<3.5))))throw Error('段の高さは底面からの正の値を、3.5 mm以上離して低い順に指定してください（最大60段）。');
 if(!Array.isArray(p.protectedFaces)||p.protectedFaces.length>32)throw Error('接触禁止面は32面までです。');
 p.protectedFaces=p.protectedFaces.map(f=>{if(!f||!Array.isArray(f.point)||!Array.isArray(f.normal)||f.point.length!==3||f.normal.length!==3||[...f.point,...f.normal].some(n=>!Number.isFinite(n))||Math.abs(Math.hypot(...f.normal)-1)>.01)throw Error('接触禁止面を選び直してください。');return {point:[...f.point],normal:[...f.normal]};});
 if(!Array.isArray(p.preferredContacts)||p.preferredContacts.length>24)throw Error('接続指定は24か所までです。');
 p.preferredContacts=p.preferredContacts.map(f=>{if(!f||!Array.isArray(f.point)||!Array.isArray(f.normal)||f.point.length!==3||f.normal.length!==3||[...f.point,...f.normal].some(n=>!Number.isFinite(n))||Math.abs(Math.hypot(...f.normal)-1)>.01)throw Error('接続指定を選び直してください。');return {point:[...f.point],normal:[...f.normal]};});
 p.freeNeck=p.removal==='cut'?Math.max(1.4,p.toolClearance):1.4;
 p.neckWidth=p.removal==='plain'?p.tabWidth:round(p.sizing==='print'?Math.max(p.lineWidth,p.tabWidth*.5):Math.max(.3,p.tabWidth*.55));
 applyContactSize(p);
 if(p.removal!=='plain'&&p.neckWidth>=p.tabWidth-.05)throw Error('くびれ・切断溝には幅の余裕が必要です。押出線数を2本以上にするか横つなぎの幅を増やしてください。');
 if(p.cutOffset+(p.removal==='plain'?0:p.removal==='snap'?.3:.42)>p.freeNeck-.05)throw Error('切断位置が横つなぎの根元に近すぎます。残り代を小さくするか工具用の空間を広げてください。');
 if (p.excludedRanges !== undefined) {
   p.excludedRanges = normalizedExclusions(p.excludedRanges);
   if (p.excludedRanges.length) {
     p.exclusionLayerHeight ??= 0.24;
     if (!Number.isFinite(p.exclusionLayerHeight) || p.exclusionLayerHeight<0.02 || p.exclusionLayerHeight>2) {
       throw Error('接合禁止範囲に使う積層ピッチを確認してください。');
     }
   }
 }
 return ribSafetySettings(ribLocalSettings(p));
}

// Intervals are for the LOWER tie's start. The second tie starts at z + stagger.
// A full print layer accommodates slicer rounding at either end of a protected band.
export function ribHeightWindows(ranges, height, thickness, stagger, layerHeight, sides=2) {
  const tolerance = 0.02, gap = layerHeight + tolerance;
  if (ranges.some(([,end]) => end > height + 0.00001)) throw Error('接合禁止範囲の上端が部品の高さ（'+Number(height.toFixed(2))+' mm）を超えています。');
  let windows = [[2+tolerance, height-stagger*(sides-1)-thickness-0.8-tolerance]];
  for (const [start,end] of ranges) {
    for (let side=0; side<sides; side++) {
      const offset=side*stagger;
      const low = start-offset-thickness-gap, high = end-offset+gap;
      windows = windows.flatMap(([a,b]) => [[a,Math.min(b,low)],[Math.max(a,high),b]].filter(([x,y]) => x<=y));
    }
  }
  return windows.filter(([a,b])=>a<=b);
}

// Reserve room for later tiers before choosing a height near each nominal pitch.
export function latestRibHeights(windows, count) {
  const latest = Array(count);
  let limit = Infinity;
  for (let i=count-1; i>=0; --i) {
    const window = windows.findLast(([low]) => low<=limit);
    if (!window) throw Error('接合禁止範囲の外に必要な段数を配置できません。段の間隔を広げるか、禁止範囲を調整してください。');
    latest[i] = Math.min(limit,window[1]);
    limit = latest[i]-3.5;
  }
  return latest;
}

export function ribHeightCandidates(windows, nominal, minimum, maximum) {
  const candidates = new Set();
  for (const [a,b] of windows) {
    const low=Math.max(a,minimum), high=Math.min(b,maximum);
    if (low>high) continue;
    const near=Math.max(low,Math.min(high,nominal));
    for (const z of [near, near-1.6, near+1.6, near-3.2, near+3.2, low, high]) {
      if (z>=low && z<=high) candidates.add(z);
    }
  }
  return [...candidates].sort((a,b)=>Math.abs(a-nominal)-Math.abs(b-nominal));
}
