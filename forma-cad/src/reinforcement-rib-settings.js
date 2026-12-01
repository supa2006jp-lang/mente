export const reinforcementRibDefaults = Object.freeze({
  direction: 0, gap: 6.1, pitch: 19, tabWidth: 0.86, tabHeight: 0.64, disableAutoSupport: true,
});

export function reinforcementRibSettings(spec) {
  const p = {...reinforcementRibDefaults, ...spec};
  if (typeof p.target !== 'string' || !p.target) throw Error('補強するソリッドを選択してください。');
  if (![0, 90, 180, 270].includes(p.direction)) throw Error('リブを置く方向を選択してください。');
  for (const [key, label, min, max] of [
    ['gap', '部品とリブの間隔', 3, 15], ['pitch', '段の間隔', 8, 50],
    ['tabWidth', '横つなぎの幅', 0.6, 2.4], ['tabHeight', '横つなぎの厚さ', 0.4, 1.6],
  ]) {
    if (!Number.isFinite(p[key]) || p[key] < min || p[key] > max) throw Error(label+'を '+min+' ～ '+max+' mm で指定してください。');
  }
  if (typeof p.disableAutoSupport !== 'boolean') throw Error('自動サポートの設定を確認してください。');
  if (p.levels != null && (!Array.isArray(p.levels) || p.levels.length > 60 ||
      p.levels.some((z,i) => !Number.isFinite(z) || z <= 0 || (i && z - p.levels[i-1] < 3.5)))) {
    throw Error('段の高さは底面からの正の値を、3.5 mm以上離して低い順に指定してください（最大60段）。');
  }
  return p;
}
