export const reinforcementRibDefaults = Object.freeze({
  direction: 0, gap: 6.1, pitch: 19, tabWidth: 0.86, tabHeight: 0.64, disableAutoSupport: true,
});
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

export function reinforcementRibSettings(spec) {
  const p = {...reinforcementRibDefaults, ...spec};
  if (typeof p.target !== 'string' || !p.target) throw Error('補強するソリッドを選択してください。');
  if (![0, 90, 180, 270].includes(p.direction)) throw Error('リブを置く方向を選択してください。');
  for (const [key, label, min, max] of [
    ['gap', '部品とリブの間隔', 3, 15], ['pitch', '段の間隔', 8, 50],
    ['tabWidth', '横つなぎの幅', 0.6, 2.4], ['tabHeight', '横つなぎの厚さ', minThickness, maxThickness],
  ]) {
    if (!Number.isFinite(p[key]) || p[key] < min || p[key] > max) throw Error(label+'を '+min+' ～ '+max+' mm で指定してください。');
  }
  if (typeof p.disableAutoSupport !== 'boolean') throw Error('自動サポートの設定を確認してください。');
  if (p.levels != null && (!Array.isArray(p.levels) || p.levels.length > 60 ||
      p.levels.some((z,i) => !Number.isFinite(z) || z <= 0 || (i && z - p.levels[i-1] < 3.5)))) {
    throw Error('段の高さは底面からの正の値を、3.5 mm以上離して低い順に指定してください（最大60段）。');
  }
  if (p.excludedRanges !== undefined) {
    p.excludedRanges = normalizedExclusions(p.excludedRanges);
    if (p.excludedRanges.length) {
      p.exclusionLayerHeight ??= 0.24;
      if (!Number.isFinite(p.exclusionLayerHeight) || p.exclusionLayerHeight<0.02 || p.exclusionLayerHeight>2) {
        throw Error('接合禁止範囲に使う積層ピッチを確認してください。');
      }
    }
  }
  return p;
}

// Intervals are for the LOWER tie's start. The second tie starts at z + stagger.
// A full print layer accommodates slicer rounding at either end of a protected band.
export function ribHeightWindows(ranges, height, thickness, stagger, layerHeight) {
  const tolerance = 0.02, gap = layerHeight + tolerance;
  if (ranges.some(([,end]) => end > height + 0.00001)) throw Error('接合禁止範囲の上端が部品の高さ（'+Number(height.toFixed(2))+' mm）を超えています。');
  let windows = [[2+tolerance, height-stagger-thickness-0.8-tolerance]];
  for (const [start,end] of ranges) {
    for (const offset of [0,stagger]) {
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
