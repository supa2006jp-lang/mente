import * as R from 'replicad';
import {fuseSolids} from './solid-fuse.js';
import {reinforcementRibSettings, ribHeightWindows, latestRibHeights, ribHeightCandidates} from './reinforcement-rib-settings.js';

const Z = [0,0,1], origin = [0,0,0], wall = 1.8, penetration = 0.4, freeNeck = 1.4;
const bounds = shape => {
  const box = shape.boundingBox;
  try { return box.bounds; } finally { box.delete(); }
};
function singleSolid(shape) {
  const solids = shape.solids;
  try { return solids.length === 1; } finally { solids.forEach(s => s.delete()); }
}
function overlapVolume(a,b) {
  const hit = a.intersect(b);
  try { return Math.abs(R.measureVolume(hit)); } finally { hit.delete(); }
}
function web(points, width) {
  const plane = new R.Plane([0,width/2,0],[1,0,0],[0,-1,0]);
  try {
    const outline = R.draw(points[0]);
    for (const point of points.slice(1)) outline.lineTo(point);
    return outline.close().sketchOnPlane(plane).extrude(width);
  } finally { plane.delete(); }
}
function heightPlan(p, height) {
  const manual = p.levels?.length > 0;
  const count = manual ? p.levels.length : Math.max(1, Math.round(height / p.pitch));
  if (count > 60) throw Error('段数が60を超えます。段の間隔を広げてください。');
  const levels = manual ? p.levels : Array.from({length:count}, (_,i) => height*(i+1)/(count+1));
  const stagger = Math.max(1.28, p.tabHeight + 0.48);
  if (levels[0] < 2 || levels.at(-1) + stagger + p.tabHeight + 0.8 >= height)
    throw Error('縦置きにした部品を選ぶか、段の高さを部品の底面と上端の間に指定してください。');
  return {levels, manual, stagger};
}

// Probe the actual outside surface at the width and height of the breakaway neck.
// Its bounding box alone cannot distinguish a rod from a hole or an end flange.
function findContact(body, axis, inner, z, p) {
  const orient = shape => axis === 1 ? shape.rotate(90,origin,Z) : shape;
  const box = (a,b,y0,y1,z0,z1) => orient(R.makeBox([a,y0,z0],[b,y1,z1]));
  const half = p.tabWidth / 2;
  const probe = box(0,inner,-half,half,z,z+p.tabHeight);
  let hit, neck, shoulder;
  try {
    hit = body.intersect(probe);
    if (Math.abs(R.measureVolume(hit)) < 1e-6) return null;
    const surface = bounds(hit)[1][axis];
    const reach = inner + 0.48 - surface - freeNeck;
    if (reach <= 0 || z - reach < 0.86) return null;
    neck = box(surface-penetration, surface+freeNeck+0.65, -half,half,z,z+p.tabHeight);
    const overlap = overlapVolume(body,neck);
    if (overlap < penetration*p.tabWidth*p.tabHeight*0.68) return null;
    const root = surface+freeNeck, back = inner+0.48;
    shoulder = orient(web([[root,z],[root,z+p.tabHeight],[back,z+p.tabHeight],[back,z-reach]],Math.max(1.54,p.tabWidth+0.45)));
    if (overlapVolume(body,shoulder) > 1e-5) return null;
    const contact = {neck,shoulder,overlap};
    neck = shoulder = null;
    return contact;
  } finally { probe.delete(); hit?.delete(); neck?.delete(); shoulder?.delete(); }
}

export function makeReinforcementRib(source, spec, bodies = new Map(), onProgress) {
  const p = reinforcementRibSettings(spec);
  if (!source || !singleSolid(source)) throw Error('補強する縦長のソリッドを1つ選択してください。');
  const [lo,hi] = bounds(source);
  const anchor = [(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,lo[2]];
  const height = hi[2]-lo[2], {levels,manual,stagger} = heightPlan(p,height);
  const windows = p.excludedRanges?.length ? ribHeightWindows(p.excludedRanges,height,p.tabHeight,stagger,p.exclusionLayerHeight) : null;
  const latest = windows && !manual ? latestRibHeights(windows,levels.length) : null;
  if (windows && manual) {
    for (const z of levels) {
      if (!windows.some(([low,high])=>low<=z && z<=high)) {
        throw Error('底面から '+z+' mm の段は接合禁止範囲の余裕（積層1層分）または部品の端にかかります。直角の2本とも収まる高さを指定してください。');
      }
    }
  }
  const owned = [], keep = shape => { owned.push(shape); return shape; };
  const local = keep(source.clone().translate(anchor.map(v => -v)).rotate(-p.direction,origin,Z));
  let joined;
  try {
    const upper = bounds(local)[1];
    const inside = [upper[0]+p.gap,upper[1]+p.gap];
    const pieces = [], contacts = [];
    let expectedOverlap = 0;
    for (let i = 0; i < levels.length; ++i) {
      onProgress?.({stage:'横つなぎの接合面を確認しています',current:i+1,total:levels.length});
      let found = false;
      const minimum = i ? contacts.at(-1)[0]+3.5 : 2;
      const candidates = manual ? [levels[i]] : windows ? ribHeightCandidates(windows,levels[i],minimum,latest[i]) :
        [0,-1.6,1.6,-3.2,3.2].map(shift=>levels[i]+shift);
      for (const z of candidates) {
        if (z <= 2 || z+stagger+p.tabHeight+0.8 >= height || z<minimum-1e-8) continue;
        const x = findContact(local,0,inside[0],z,p);
        if (!x) continue;
        keep(x.neck); keep(x.shoulder);
        const y = findContact(local,1,inside[1],z+stagger,p);
        if (!y) continue;
        pieces.push(x.neck,x.shoulder,keep(y.neck),keep(y.shoulder));
        expectedOverlap += x.overlap+y.overlap;
        contacts.push([z,z+stagger]); found = true; break;
      }
      if (!found) throw Error('底面から '+Number(levels[i].toFixed(2))+' mm の段を側面に接合できません。穴・段差を避けた高さ、または別の方向を指定してください。');
    }
    const top = contacts.at(-1)[1]+p.tabHeight+0.8;
    for (const axis of [0,1]) {
      const inner = inside[axis], end = inner+wall, across = inside[1-axis]+wall;
      // The Y flange is reflected across x=y to form the other leg of the L.
      const box = (x0,x1,y0,y1,z0,z1) => keep(axis
        ? R.makeBox([y0,x0,z0],[y1,x1,z1]) : R.makeBox([x0,y0,z0],[x1,y1,z1]));
      pieces.push(box(inner,end,-4.4,across,0,top),box(inner,end+2.55,-4.4,-2.75,0,top));
      const x0=inner-Math.min(3.55,p.gap-0.75), x1=end+3.55, y0=-7.15, y1=across+4.1;
      const length=x1-x0, width=y1-y0, cx=(x0+x1)/2, cy=(y0+y1)/2;
      pieces.push(keep(R.drawRoundedRectangle(axis?width:length,axis?length:width,1.65)
        .translate(axis?cy:cx,axis?cx:cy).sketchOnPlane('XY').extrude(0.84)));
      let heel=web([[end-0.5,0.42],[end+4.45,0.42],[end-0.5,Math.min(16.3,top)]],2.8);
      if (axis) heel=heel.rotate(90,origin,Z);
      pieces.push(keep(heel));
    }
    const aid = keep(fuseSolids(pieces,{onProgress}));
    if (!singleSolid(aid) || Math.abs(overlapVolume(local,aid)-expectedOverlap) > Math.max(0.001,expectedOverlap*0.001))
      throw Error('横つなぎ以外でもリブが部品に触れます。リブの方向または間隔を変更してください。');
    const placed = keep(aid.clone().rotate(p.direction,origin,Z).translate(anchor));
    const a=bounds(placed);
    for (const [id,other] of bodies) {
      if (id === p.target) continue;
      const b=bounds(other);
      if (a[0].some((v,i) => v>b[1][i]+0.01 || a[1][i]<b[0][i]-0.01)) continue;
      if (R.measureDistanceBetween(placed,other) < 0.01 || overlapVolume(placed,other) > 1e-6)
        throw Error('リブが別のボディに接触します。方向を変えるか、部品を離してください。');
    }
    joined=fuseSolids([source,placed],{onProgress});
    if (!singleSolid(joined)) throw Error('横つなぎと部品を一体化できませんでした。段の高さを調整してください。');
    const ribPreview = spec.previewRib === true ? placed.mesh({tolerance:0.06,angularTolerance:0.2}) : undefined;
    const result={shape:joined,ribPreview,analysis:{levels:contacts.map(pair=>pair.map(z=>Number(z.toFixed(3)))),contacts:contacts.length*2,
      tabWidth:p.tabWidth,tabHeight:p.tabHeight,gap:p.gap,direction:p.direction,disableAutoSupport:p.disableAutoSupport,
      ...(p.excludedRanges?.length?{excludedRanges:p.excludedRanges,exclusionLayerHeight:p.exclusionLayerHeight}:{})}};
    joined=null;
    return result;
  } finally { joined?.delete(); owned.reverse().forEach(s=>s.delete()); }
}
