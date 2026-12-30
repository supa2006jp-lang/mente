import {massProperties} from './organic-analysis.js';
const directions={rear:0,left:-.93,right:.93};
const names={rear:'後ろ',left:'左後ろ',right:'右後ろ'};
function feet(info){
 const tips=[0,1].map(j=>info.tracks.find(t=>t.key==='arm'+j)?.path.at(-1));
 if(tips.some(t=>!t))throw Error('両足のある動物を選んでください。');
 return tips;
}
export function supportTail(s,info){
 if(s.tailStand==null)return;
 if(s.figureGuide!=='cub'||!Object.hasOwn(directions,s.tailStand)||typeof s.tailStand!=='string'||!info.ellipsoids[5])
  throw Error('しっぽの支え方を選び直してください。');
 if(s.kit?.parts?.includes('tail'))throw Error('支えるしっぽは本体と一体にします。「組み立て」でしっぽの分割を外してください。');
 const [b,,,,,t]=info.ellipsoids,legs=feet(info),scale=b[5]/35;
 // Avoid changing the user's saved floor or their hand-drawn tail. When
 // released, the original floor, foot trimming, curve and style reappear.
 const z=info.floor??Math.max(...legs.map(p=>p[2]-p[3]*.31));
 if(z>=t[2]-scale*4||z<t[2]-scale*70)throw Error('しっぽの根元と床の高さを確認してください。');
 info.floor=z;info.flatFeet=true;
 let track=info.tracks.find(t=>t.key==='tail-style'||t.key==='arm3'&&s.branches?.[3]?.anchor?.i===5);
 if(!track){track={key:'tail-support',k:2.4*scale};info.tracks.push(track);}
 const side=directions[s.tailStand],dx=b[3]*side*.75;
 const end=[b[0]+dx,Math.max(t[1]+scale*10,b[1]+b[4]*(side? .93:1.06)),z+2.25*scale];
 const path=[];
 for(let i=0;i<=9;i++){
  const f=i/9,a=f*Math.PI/2;
  path.push([t[0]+(end[0]-t[0])*f+(1-f)*Math.sin(f*Math.PI)*3*scale,
   t[1]+(end[1]-t[1])*(f+.062*Math.sin(Math.PI*2*f)),
   end[2]+(t[2]-end[2])*(1-3*f*f+2*f*f*f),
   scale*(10.8-1.75*Math.sin(2*a)+.9*f)]);
 }
 track.path=path;track.profile=null;
 info.tripod={floor:z,spots:[...legs,path.at(-1)].map(p=>p.slice(0,4))};
}
export function standReport(mesh,tripod){
 const {center,hull,margin,z}=massProperties(mesh);
 const report={center,hull,margin,z};
 if(!tripod)return report;
 const areas=[0,0,0],v=mesh.vertices,t=mesh.triangles;
 for(let i=0;i<t.length;i+=3){
  const a=3*t[i],b=3*t[i+1],c=3*t[i+2];
  if([a,b,c].some(j=>Math.abs(v[j+2]-tripod.floor)>.025))continue;
  const x=(v[a]+v[b]+v[c])/3,y=(v[a+1]+v[b+1]+v[c+1])/3;
  const dist=tripod.spots.map(p=>Math.hypot(x-p[0],y-p[1])),n=dist.indexOf(Math.min(...dist));
  if(dist[n]<=tripod.spots[n][3])areas[n]+=Math.abs((v[b]-v[a])*(v[c+1]-v[a+1])-(v[c]-v[a])*(v[b+1]-v[a+1]))/2;
 }
 return {...report,areas,ok:margin!=null&&margin>.1&&areas.every(a=>a>1)};
}
function measure(report){
 const m=report.margin;
 return m==null?'接地面を確認してください。':m>=0?'重心から接地範囲の端まで '+m.toFixed(1)+' mm':'重心が '+(-m).toFixed(1)+' mm 外れています。';
}
export function standFields(s,mesh,info,button){
 if(!mesh)return '';
 const r=standReport(mesh,info?.tripod);
 return '<h4>しっぽで支える</h4><p>'+measure(r)+'</p>'+
 (s.tailStand&&r.areas?'<p>'+names[s.tailStand]+' ・ '+(r.ok?'3点が接地':'接地を見直してください')+'<br>両足 '+r.areas.slice(0,2).map(n=>n.toFixed(1)).join(' / ')+'、しっぽ '+r.areas[2].toFixed(1)+' mm²</p>':'')+
 '<div class="od-choices">'+button('stand','3方向を比べる','class="od-apply"')+(s.tailStand?button('unstand','元のしっぽへ'):'')+'</div>'+
 '<div data-tripod role="status"></div><small>台座と金具を除く、本体が均一な密度の場合の目安です。支えるしっぽは一体になります。</small>';
}
export async function compareTail(ui,target,request,current){
 const {s}=ui.read(),rows=[];
 for(const direction of Object.keys(directions)){
  if(!current())return;
  target.textContent='しっぽの接地を計算中　'+(rows.length+1)+' / 3';
  const spec=structuredClone(s);spec.tailStand=direction;
  try{
   const result=await ui.preview(spec,request.signal);
   if(!current())return;
   const body=result.outputs[0],r=standReport(body,result.info?.tripod);
   rows.push({direction,body,r});
  }catch(e){if(!current())return;rows.push({direction,error:e.message});}
 }
 if(!current())return;
 const ranked=rows.filter(v=>v.r?.ok).sort((x,y)=>y.r.margin-x.r.margin);
 target.textContent=ranked.length?'接地範囲に重心が収まる案です。選んで反映します。':'3点で支えられる案がありません。両足と床の高さを確認してください。';
 const group=document.createElement('div');group.className='od-gallery';target.append(group);
 for(const {direction,body,r,error} of rows){
  const b=document.createElement('button');b.type='button';b.dataset.standDir=direction;b.disabled=!r?.ok;
  const best=direction===ranked[0]?.direction;b.dataset.best=String(best);
  const title=document.createElement('b');title.textContent=names[direction];b.append(title);
  if(error)b.append(error);
  else{
   const canvas=document.createElement('canvas');canvas.width=canvas.height=200;
   const g=canvas.getContext('2d'),p=r.hull,lo=[0,1].map(j=>Math.min(r.center[j],...p.map(a=>a[j]))),hi=lo.map((_,j)=>Math.max(r.center[j],...p.map(a=>a[j])));
   const k=160/Math.max(1,hi[0]-lo[0],hi[1]-lo[1]);
   const map=([x,y])=>[100+(x-(lo[0]+hi[0])/2)*k,100-(y-(lo[1]+hi[1])/2)*k];
   g.beginPath();p.forEach(v=>g.lineTo(...map(v)));g.closePath();g.fillStyle='#b8e2d8';g.fill();
   g.strokeStyle='#19706a';g.lineWidth=3;g.stroke();
   const v=body.vertices;g.fillStyle='#166561';
   for(let j=0;j<v.length;j+=3)if(Math.abs(v[j+2]-r.z)<.025){g.beginPath();g.arc(...map([v[j],v[j+1]]),4,0,2*Math.PI);g.fill();}
   g.beginPath();g.arc(...map(r.center),9,0,2*Math.PI);g.fillStyle='#bf411a';g.fill();g.strokeStyle='#fff';g.stroke();
   const tag=document.createElement('span');tag.textContent=best?'おすすめ':r.ok?'この向きへ':'接地に注意';
   b.append(canvas,r.margin==null?'—':r.margin.toFixed(1)+' mm',tag);
  }
  b.onclick=e=>{e.stopPropagation();if(current()&&!ui.unavailable()&&r?.ok)ui.operation(m=>{m.tailStand=direction;},true);};
  group.append(b);
 }
 target.append('上から見た接地範囲。赤い点は重心です。');
}
