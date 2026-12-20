// Standard socket head cap screws. Clearance hole, counterbore diameter,
// counterbore depth (mm). These are machining references, not thread sizes.
// M3–M30: MISUMI, 六角穴付ボルトに対するざぐりおよびボルト穴の寸法 (d', D', H'').
// https://jp.misumi-ec.com/tech-info/categories/technical_data/td01/a0196.html
// M1.6–M2.5: AmesWeb, normal fit (A, X, H), flush nominal head.
// https://amesweb.info/Screws/Metric-Counterbore-Hole-Dimensions-Chart.aspx
export const capBoltSizes={
 'M1.6':[1.95,3.5,1.6],M2:[2.4,4.4,2],'M2.5':[3,5.4,2.5],
 M3:[3.4,6.5,3.3],M4:[4.5,8,4.4],M5:[5.5,9.5,5.4],M6:[6.6,11,6.5],
 M8:[9,14,8.6],M10:[11,17.5,10.8],M12:[14,20,13],M14:[16,23,15.2],
 M16:[18,26,17.5],M18:[20,29,19.5],M20:[22,32,21.5],M22:[24,35,23.5],
 M24:[26,39,25.5],M27:[30,43,29],M30:[33,48,32]
};

export function capBoltPreset(size){
 if(!Object.hasOwn(capBoltSizes,size))throw Error('キャップボルトのサイズを選んでください');
 const [diameter,counterboreDiameter,counterboreDepth]=capBoltSizes[size];
 return {capBolt:true,counterbore:true,diameter,counterboreDiameter,counterboreDepth};
}

// A hand-edited or linked dimension may no longer match the original preset.
export function capBoltSize(f){
 if(!f.capBolt||!f.counterbore)return '';
 return Object.keys(capBoltSizes).find(key=>{
  const [d,D,h]=capBoltSizes[key];
  return f.diameter===d&&f.counterboreDiameter===D&&f.counterboreDepth===h;
 })||'';
}
