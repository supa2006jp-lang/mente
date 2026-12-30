import {cub} from './organic-cub.js';

export const animalNames={rabbit:'うさぎ',cat:'ねこ',dog:'いぬ',kakapo:'カカポ',penguin:'ペンギン'};
export const bird=s=>s.animal==='kakapo'||s.animal==='penguin';
export const hasEars=s=>s.figureGuide==='cub'&&!bird(s)&&s.blobs?.length>=5;
const pair=p=>[p,[-p[0],...p.slice(1)]];
const front={normal:[0,-1,0],right:[1,0,0]};
const oval=(id,name,ink,center,width,height,depth,mirror=false,frame=front)=>({
 ...frame,kind:'oval',id,name,ink,center,width,height,depth,mirror
});
// The ears pivot at their bases. An angle of zero is the unrotated
// ellipsoid. Adjust its local X/Z frame instead of shearing the head.
export function earAxes(s,i){
 const deg=s.ears?.[i===4?'left':'right']?.angle??s.ears?.angle??0;
 if(!Number.isFinite(deg)||Math.abs(deg)>90)throw Error('耳の傾きは ±90° 以内にしてください。');
 const a=deg*(i===3?1:-1)*Math.PI/180,c=Math.cos(a),t=Math.sin(a);
 return [[c,0,-t],[0,1,0],[t,0,c]];
}
export function animal(name){
 if(!Object.hasOwn(animalNames,name))throw Error('動物の種類を選び直してください。');
 const s={...cub(),animal:name,floorZ:0,flatFeet:true};
 for(const b of s.branches.slice(0,2)){b.points[1][2]=14;b.points[2]=[Math.sign(b.points[0][0])*9.4,-3,5.8,15];}
 const [eye,nose,belly,ear,cheek]=s.regions;
 const ears=(p,angle,w,h)=>{
  s.blobs.splice(3,2,...pair(p));s.ears={angle};
  const [right]=earAxes(s,3);
  Object.assign(ear,{center:[p[0],p[1]-p[4]/2,p[2]],width:w,height:h,depth:3.6,right,earPatch:true});
 };
 if(name==='rabbit'){
  s.inks=['#f4e4cb','#3a2a3a','#fffaf4','#e28488'];
  ears([13,0,76,12.5,10,36],11,6.1,21);
  s.blobs[2]=[0,-17.6,48,17,8,10];s.blobs[5]=[0,15.8,23,16,14,14];
  s.motifs[1].size=5.8;
  Object.assign(nose,{width:5.9,height:4.2,ink:3});
  nose.center[1]=s.motifs[1].center[1]=-21.1;
 }else if(name==='cat'){
  s.inks=['#df8842','#27232e','#fff0cc','#ef9892'];
  ears([15,0,65,17,11,24],16,7.2,9);
  s.blobs[5]=[0,13.2,23,10,10,10];
  s.branches.push({name:'しっぽ',anchor:{kind:'blobs',i:5,offset:[0,0,0]},
   points:[[0,13.2,23,10],[8,20,18,9],[23,20,17,8.5],[31,16,28,8],[32,12,40,7],[29,11,44,7]]});
  s.motifs[1].size=5.4;Object.assign(nose,{width:5.4,height:4.1,ink:3});
  Object.assign(eye,{height:6.5,width:4.7});
  Object.assign(cheek,{center:[13,-15.3,49],width:5.4,height:2.7});
 }else if(name==='dog'){
  s.inks=['#cf8e56','#2e2330','#ffe6bf','#74412c'];
  ears([21,-3.6,54,15,13,28],-16,11.5,21);
  s.blobs[2]=[0,-18,48,22,16,14];
  nose.center[1]=s.motifs[1].center[1]=-25.5;
  s.motifs[1].size=8.5;Object.assign(nose,{width:9,height:5.9});
  Object.assign(ear,{name:'垂れ耳',depth:12});
  Object.assign(cheek,{name:'口元',center:[0,-26,47.8],width:21,height:12,depth:7,mirror:false,ink:2});
  s.regions=[belly,ear,cheek,nose,eye];
 }else{
  const owl=name==='kakapo';
  s.inks=owl?['#789731','#262b28','#d5df6e','#e8bb7b']:['#27364e','#121321','#fff3d5','#f4ab32'];
  s.blend=3.8;
  s.blobs=[[0,0,28,owl?43:39,owl?39:35,48],[0,-3,51,44,36,37],
   [0,-17.5,48,14,10,13],...pair([10,-14.8,52,19,13,22]),[0,owl?19:15,18,19,owl?30:15,13]];
  s.branches[2]={name:'翼',mirror:true,anchor:{kind:'blobs',i:0,offset:[15,0,10]},
   points:[[15,0,38,13],[20,-2,32,13],[owl?20:24,0,23,10],[owl?18:26,4,17,7]]};
  for(const b of s.branches.slice(0,2)){
   const x=Math.sign(b.points[0][0])*9;
   b.anchor.offset=[x,0,-11];b.points=[[x,0,17,14],[x,.5,9.5,12],[x,-1,4.25,13],[x,-12,4,11]];
  }
  s.motifs[0].center=eye.center=[9.6,-21,54];
  s.motifs[0].normal=eye.normal=[.1,-.995,0];
  s.motifs[1]={...s.motifs[1],motif:'beak',center:[0,-22.1,49.5],name:'くちばし',size:owl?9.8:10.6};
  s.regions=[oval(3,'胸',2,[0,-19,29],owl?26:31,36,10),
   oval(4,'顔',2,[9,-20.6,52.3],18.5,22.5,7,true),
   oval(5,'足先',3,[9,-19,3.2],14,10,13,true),
   {...nose,name:'くちばし',center:[0,-22.1,49],width:11,height:8.6,depth:3,ink:3},eye];
  if(owl){
   s.regions.splice(1,0,...[-1,1].map((m,j)=>oval(6+j,'胸の羽 '+(j+1),3,
     [5.2,-19,28+m*4.3],5.2,2.9,5,true)));
  }
 }
 return s;
}
