// The 12 edge and 8 corner directions of a cube, in addition to its 6 axes.
const signs=[-1,0,1];
export const diagonalVectors=signs.flatMap(x=>signs.flatMap(y=>signs.map(z=>[x,y,z])))
 .filter(v=>v.filter(Boolean).length>=2);
export const unitVector=v=>v.map(n=>n/Math.hypot(...v));
export const removalVector=({vector,axis,sign})=>vector||[0,1,2].map(i=>i===axis?sign:0);
export const removalLabel=direction=>removalVector(direction).map((n,i)=>n?'XYZ'[i]+(n>0?'＋':'−'):'').join('');
