const near=(a,b)=>Math.abs(a-b)<.025;
export function individualHeightLocks(spec,target){return spec.overrides?.[target]?.heightLocks??(!spec.targets?.length||spec.target===target?spec.heightLocks||[]:[]);}
export function ribHeightLocked(p,c){return (p.heightLocks||[]).some(r=>r.direction===(c.sourceDirection??p.direction)&&r.side===c.side&&near(r.height,c.localHeight)&&near(r.tangent,c.tangent));}
export function heightLock(c,direction){return {direction:c.sourceDirection??direction,side:c.side,height:c.localHeight,tangent:c.tangent};}
export function requireMovableRibHeight(p,rows,c){if(rows.some(r=>r.side===c.side&&near(r.localHeight,c.localHeight)&&ribHeightLocked(p,r)))throw Error('この高さは固定されています。右クリックで固定を解除してください。');}

// Pinned endpoints remain exact. Only the free points between those endpoints
// are quantised to printing layers; counts are allocated to the widest gap.
export function pinnedRibColumn(column,n,lo,hi,p){
 const pins=column.filter(c=>ribHeightLocked(p,c)),layer=p.layerHeight||.1;
 if(!pins.length)return null;
 if(n<pins.length)throw Error('固定した横つなぎより少ない本数にはできません。');
 const anchors=pins.map(c=>c.localHeight);
 for(const v of [lo,hi].sort((a,b)=>Math.min(...anchors.map(z=>Math.abs(z-b)))-Math.min(...anchors.map(z=>Math.abs(z-a))))){if(anchors.length<n&&!anchors.some(z=>near(z,v)))anchors.push(v);}
 anchors.sort((a,b)=>a-b);
 const gaps=anchors.slice(1).map((v,i)=>({lo:anchors[i],hi:v,count:0}));
 let left=n-anchors.length;
 while(left--){const choices=gaps.filter(g=>(g.hi-g.lo)/(g.count+2)>=3.5+layer-1e-6).sort((a,b)=>(b.hi-b.lo)/(b.count+1)-(a.hi-a.lo)/(a.count+1));if(!choices.length)throw Error('固定位置を保ったまま3.5 mm以上の間隔を確保できません。');choices[0].count++;}
 const heights=[...anchors];for(const g of gaps)for(let i=1;i<=g.count;i++)heights.push(Number((Math.round((g.lo+(g.hi-g.lo)*i/(g.count+1))/layer)*layer).toFixed(6)));
 heights.sort((a,b)=>a-b);
 if(heights.some((v,i)=>i&&v-heights[i-1]<3.5-1e-6))throw Error('固定位置の間隔が狭すぎます。固定を解除してから変更してください。');
 return heights.map(z=>{const pin=pins.find(c=>near(c.localHeight,z)),source=pin||column.reduce((a,b)=>Math.abs(a.localHeight-z)<=Math.abs(b.localHeight-z)?a:b);return {...source,localHeight:z,previousHeight:source.localHeight,heightLocked:!!pin};});
}
