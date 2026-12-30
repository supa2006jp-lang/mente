import {sleeve,tailoring,tailoredPack,walkingClothes} from './organic-tailoring.js';
// Size the clothes from the current torso, neck and wrist frames rather
// than a nominal pose. Rounded, overlapping solids avoid an internal shell.
export function dressFigure(s,info,{oval,rod,slab}){
 const a=s.outfit;
 if(!a.collar&&!a.shirt&&!a.pack)return;
 if(s.quad)return walkingClothes(s,info,{oval,rod,slab});
 const [body,head,,,,tail]=info.ellipsoids;
 const [x,y,z,w,d,h]=body,u=h/35,g=(a.loft||100)/100;
 const neckZ=z+.193*h;
 const front=d/2+(a.shirt?2.5*u*g:0);
 function band(at,rx,ry,rise,r){
  const depth=Math.min(rise/2-.01,r),rad=Math.min(rx,ry);
  const bounds=[-1,1].map(t=>[x+t*rx,y+t*ry,at+t*rise/2]);
  info.motifs.push({bounds,blend:.58*u,distance:(X,Y,Z)=>{
   const side=(Math.hypot((X-x)/rx,(Y-y)/ry)-1)*rad+depth,top=Math.abs(Z-at)-rise/2+depth;
   return Math.min(0,Math.max(side,top))+Math.hypot(Math.max(0,side),Math.max(0,top))-depth;
  }});
 }
 if(a.shirt){
  const bottom=z-h*.315;
  // A gathered hem with a curved, buttoned front. Cuffs use the posed arms.
  oval([x,y,z-1.55*u],w+5*u*g,d+5*u*g,h*.94,0,1.2*u);
  band(bottom,w*.46+2.4*u*g,d*.47+2.3*u*g,5.2*u,1.15*u);
  for(const track of info.tracks.filter(t=>t.key==='arm2'||t.key==='arm2m'||s.branches[+t.key.slice(3)]?.twinOf===2)){
   const pts=track.path,b=pts[Math.max(1,Math.round((pts.length-1)*.52))];
   const p=pts[Math.floor((pts.length-1)*.15)];
   rod(p,b,p[3]+4*u*g,b[3]+3*u*g,1.2*u);
   if(a.fabric)sleeve(info,pts,g,u);
   oval(b,b[3]+4*u*g,b[3]+4*u*g,b[3]+4*u*g,0,1*u);
  }
  if(a.fabric)tailoring(s,info,{rod,oval,slab},front);
  if(a.shirt==='vest'){
   rod([x,y-front+u,z+4*u],[x,y-front+1.6*u,z-10.2*u],4.6*u,5*u);
   for(const j of [0,1])oval([x,y-front-1.7*u,z-(.8+6*j)*u],5.2*u,4*u,5.2*u,0,.48*u);
   for(const t of [-1,1])rod([x+t*w*.291,y-front*.785,z+6*u],[x,y-front,z-1.4*u],6*u*g,4.7*u);
  }else{
   slab([x,y-front,z-4*u],w*.56,6.1*u*g,h*.28,2*u);
   rod([x-w*.25,y-front-2*u*g,z-1.2*u],[x+w*.25,y-front-2*u*g,z-1.2*u],3.9*u);
  }
 }
 if(a.collar){
  const scarf=a.collar==='scarf';
  const rx=w*.5+(scarf?4:1.6)*u*g,ry=Math.max(front,head[4]*.39-(head[1]-y))+(scarf?4:1.8)*u*g;
  band(neckZ,rx,ry,(scarf?9:5.4)*u*g,(scarf?3.4:1.5)*u);
  if(scarf){
   const knot=[x+w*.28,y-ry*.82,neckZ-u];
   oval(knot,12*u*g,11*u*g,12*u*g,-.33,1.1*u);
   const t=[knot[0]+3*u,y-ry*.80,z-8*u];
   rod(knot,t,7*u*g,9*u*g);
   rod(knot,[x+w*.52,y-ry*.67,z-u],6.9*u*g,7.7*u*g);
  }else{
   rod([x,y-ry+u,neckZ],[x,y-ry-u,neckZ-5.3*u],4.6*u*g);
   oval([x,y-ry-u,neckZ-5.7*u],8.6*u*g,5.4*u*g,8.6*u*g,0,.55*u);
  }
 }
 if(a.pack){
  const back=y+d/2,cz=Math.max(z+3.5*u,tail[2]+.29*h),pw=w*.75,ph=h*.61,pd=12*u*g;
  const outside=back+pd*.72;
  if(a.fabric)tailoredPack(info,{rod,slab},[x,outside,cz],pw,ph,pd);
  slab([x,back+pd*.22,cz],pw,pd,ph,Math.min(pd*.45,4.5*u));
  slab([x,outside,cz-ph*.17],pw*.74,pd*.61,ph*.50,Math.min(pd*.29,3.2*u));
  slab([x,outside-.3*u,cz+ph*.22],pw*1.02,pd*.48,ph*.36,Math.min(pd*.225,2.6*u));
  for(const t of [-1,1]){
   const upper=[x+t*w*.405,y,neckZ+.5*u];
   rod([x+t*pw*.32,back,cz+ph*.22],upper,5.8*u,5.2*u);
   rod(upper,[x+t*w*.36,y-front*.68,z-u],5.4*u,5.5*u);
   rod([x+t*w*.36,y-front*.68,z-u],[x+t*w*.42,y,z-h*.2],5.5*u);
   rod([x+t*pw*.22,outside+pd*.18,cz+ph*.18],[x+t*pw*.22,outside+pd*.26,cz-ph*.11],4*u);
  }
 }
}

export function garmentsPanel(s,{select,slider,wardrobe,button}){
 const a=s.outfit||{};
 const field=(k,label)=>'<label class="od-inline">'+label+select(k,wardrobe[k],a[k]||Object.keys(wardrobe[k])[0])+'</label>';
 return '<h4>体に沿う衣装</h4><p>組み合わせて選べます。体型を変えると大きさも一緒に変わります。</p>'+
  field('collar','首元')+field('shirt','服')+field('pack','背中')+
  (a.shirt||a.pack?field('fabric','仕上げ'):'')+
  (a.shirt||a.collar||a.pack?slider('loft','厚み',a.loft??100,80,135,'%')+
   '<div class="od-choices">'+button('front','正面から見る')+button('back','背面を見る')+button('bare','衣装を外す')+'</div>'+
   '<small>「組み立て」で、服の前面（四足は左右）やリュックを取り外し式にできます。首元は一体です。</small>':'');
}
