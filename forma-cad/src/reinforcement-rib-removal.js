import * as R from 'replicad';
const overlap=(a,b)=>{const hit=a.intersect(b);try{return Math.abs(R.measureVolume(hit))>1e-5;}finally{hit.delete();}};
const boxOf=s=>{const b=s.boundingBox;try{return b.bounds;}finally{b.delete();}};
function collides(a,b){const x=boxOf(a),y=boxOf(b);return !x[0].some((v,i)=>v>y[1][i]||x[1][i]<y[0][i])&&overlap(a,b);}
export function checkRibRemoval(source,aid,groups,contacts,p,bodies){
 const obstacles=[source,aid,...[...bodies].filter(([id])=>id!==p.target).map(([,s])=>s)],tools=[],issues=[];
 const place=(v,c)=>{const a=c.angle*Math.PI/180;return [c.anchor[0]+v[0]*Math.cos(a)-v[1]*Math.sin(a),c.anchor[1]+v[0]*Math.sin(a)+v[1]*Math.cos(a),c.anchor[2]+v[2]];};
 for(const [i,c]of contacts.entries()){
  let chosen=null;const thickness=c.dimensions?.height??p.tabHeight,z=c.localHeight+thickness/2,x=c.surface+(c.dimensions?.cutOffset??p.cutOffset);
  if(p.toolOpening>=thickness+.15)for(const sign of [1,-1]){
   const tangent=c.tangent||0,y0=sign>0?tangent:tangent-p.toolReach,y1=sign>0?tangent+p.toolReach:tangent;let blocked=false;
   for(const upper of [false,true]){const a=upper?z+p.toolOpening/2:z-p.toolOpening/2-p.toolJawThickness;
    const jaw=R.makeBox([x-p.toolJawWidth/2,y0,a],[x+p.toolJawWidth/2,y1,a+p.toolJawThickness]).rotate(c.angle,[0,0,0],[0,0,1]).translate(c.anchor);
    try{if(obstacles.some(s=>collides(jaw,s)))blocked=true;}finally{jaw.delete();}if(blocked)break;
   }
   if(!blocked){chosen={from:place([x,(c.tangent||0)+sign*p.toolReach,z],c),to:place([x,c.tangent||0,z],c)};break;}
  }
  const row={number:i+1,side:c.side,height:c.localHeight,point:place([x,c.tangent||0,z],c),clear:!!chosen,...chosen};tools.push(row);
  if(!chosen)issues.push({code:'tool-access',severity:'warning',message:'指定した工具先端が接続部まで通りません。先端寸法・開き幅・工具用の空間を確認してください。',bounds:c.bounds});
 }
 const pulls=[];
 for(const group of (p.skipPullCheck?[]:groups)){const dir=group.direction,bb=boxOf(group.shape),origin=bb[0].map((v,i)=>(v+bb[1][i])/2);let detached;
  try{detached=group.shape.cut(source);const otherRibs=groups.filter(g=>g!==group).map(g=>g.shape);let blocked=otherRibs.some(s=>R.measureDistanceBetween(group.shape,s)<.01);if(blocked)issues.push({code:'joined-rib-feet',severity:'warning',message:'リブ同士の足や斜め材がつながっています。足幅・根元の追加厚みを小さくすると分けて外しやすくなります。',bounds:bb});
   for(const d of [.5,1,2,5,10,20]){const moved=detached.clone().translate(dir.map(v=>v*d));try{if([source,...otherRibs,...[...bodies].filter(([id])=>id!==p.target).map(([,s])=>s)].some(s=>collides(moved,s)))blocked=true;}finally{moved.delete();}if(blocked)break;}
   pulls.push({side:group.side,origin,direction:dir,clear:!blocked,distance:20});
   if(blocked)issues.push({code:'removal-blocked',severity:'warning',message:'切断後の引き抜き方向に干渉する形状があります。リブの向き・側の数を変更してください。',bounds:bb});
  }finally{detached?.delete();}
 }
 tools.sort((a,b)=>b.point[2]-a.point[2]||a.side-b.side);tools.forEach((t,i)=>t.order=i+1);
 return {tools,pulls,issues,method:'jaw-envelope-and-sampled-pull',note:'工具は先端2枚の通過範囲、引き抜きは20 mmまで6位置の簡易確認です。グリップやリブのたわみは含みません。上から順に切り、最後まで部品とリブを手で支えてください。'};
}
