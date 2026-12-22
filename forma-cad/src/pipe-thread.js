// JIS B 0202 / ISO 228-1 parallel pipe threads. Nominal inch labels are
// designations; neither the major diameter nor the pitch uses label * 25.4.
// https://www.nbk1560.com/images/ja-JP/product/technical_data/heikounezi_NBK/heikounezi_NBK_1.pdf
export const pipeProfile='G55';
export const pipeThreadSizes=[
 ['1/16',28,7.723],['1/8',28,9.728],['1/4',19,13.157],['3/8',19,16.662],
 ['1/2',14,20.955],['5/8',14,22.911],['3/4',14,26.441],['7/8',14,30.201],
 ['1',11,33.249],['1 1/8',11,37.897],['1 1/4',11,41.910],['1 1/2',11,47.803],
 ['1 3/4',11,53.746],['2',11,59.614],['2 1/4',11,65.710],['2 1/2',11,75.184],
 ['2 3/4',11,81.534],['3',11,87.884],['3 1/2',11,100.330],['4',11,113.030],
 ['4 1/2',11,125.730],['5',11,138.430],['5 1/2',11,151.130],['6',11,163.830]
].map(([size,tpi,diameter])=>{
 const pitch=25.4/tpi,height=Number((pitch*.640327).toFixed(3));
 return {size,designation:'G '+size,tpi,pitch,diameter,height,
  pitchDiameter:Number((diameter-height).toFixed(3)),minor:Number((diameter-2*height).toFixed(3)),round:pitch*.137329};
});

export function pipeThreadSize(size){
 const item=pipeThreadSizes.find(s=>s.size===size);
 if(!item)throw Error('管用平行ねじの呼びを選んでください');
 return item;
}

export function nearestPipeSize(diameter,internal=false){
 const distance=s=>Math.min(Math.abs(s.diameter-diameter),internal?Math.abs(s.minor-diameter):Infinity);
 return diameter>0?pipeThreadSizes.reduce((a,b)=>distance(b)<distance(a)?b:a):pipeThreadSize('1/2');
}

export function pipeThreadFields(size){
 const {diameter,pitch,designation}=pipeThreadSize(size);
 return {profile:pipeProfile,pipeSize:size,diameter,pitch,designation};
}

export function checkedPipeThread(spec){
 const s=pipeThreadSize(spec.pipeSize);
 if(spec.diameter!==s.diameter||!Number.isFinite(spec.pitch)||Math.abs(spec.pitch-s.pitch)>1e-9||
    (spec.designation!==undefined&&spec.designation!==s.designation))
  throw Error(s.designation+' の外径・ピッチは呼びで決まります。規格を選び直してください');
 return s;
}
