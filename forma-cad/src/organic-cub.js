// A small editable two-legged example. The separate soles start at
// different heights, so the effect of the stance controls is visible.
export function cub(){
 const front={normal:[0,-1,0],right:[1,0,0]};
 const eyes={center:[8.7,-17.25,54],normal:[.33,-.94,.08],right:[.94,.33,0],bundle:1,bundleName:'両目',mirror:true};
 const nose={...front,center:[0,-22.3,49.9],bundle:2,bundleName:'鼻'};
 const arm=(x,sign)=>({name:sign<0?'右脚':'左脚',anchor:{kind:'blobs',i:0,offset:[x,0,-7]},
  points:[[x,0,23,15],[x*1.12,-5.2,sign<0?14:15,12],[x*1.22,sign<0?1.4:2.6,sign<0?8.1:9.4,14.4]]});
 return {figureGuide:'cub',blend:3.1,autoBlend:true,roundness:.46,partSerial:2,
  inks:['#b76a3f','#272438','#ffe4b7','#df826f'],
  blobs:[[0,0,30,34,30,35],[0,-1.8,52,45,34,36],[0,-17.6,48,19,10,12],
   [16,0,65,15,10,16],[-16,0,65,15,10,16],[0,13,24,12,10,12]],
  branches:[arm(-8,-1),arm(8,1),{name:'腕',mirror:true,anchor:{kind:'blobs',i:0,offset:[11,0,6]},
   points:[[11,0,36,12],[17,-2,32,10.8],[20,-6,25,11.5]]}],
  motifs:[{...eyes,name:'瞳',motif:'eye',size:4.9},{...nose,name:'鼻',motif:'nose',size:7.2}],
  regions:[
   {...eyes,kind:'oval',name:'黒目',width:5.3,height:5,depth:2.8,ink:1,id:1},
   {...nose,kind:'oval',name:'鼻先',width:7.5,height:5.1,depth:3,ink:1,id:2},
   {...front,kind:'oval',name:'おなか',center:[0,-15,29.7],width:20,height:21,depth:5.5,ink:2,id:3},
   {...front,kind:'oval',name:'耳の内側',center:[16.5,-5,65.5],width:8.6,height:9.6,depth:3,mirror:true,ink:3,id:4},
   {...front,kind:'oval',name:'ほっぺ',center:[13.3,-15.5,49.7],width:6,height:3.2,depth:5,mirror:true,ink:3,id:5}
  ]};
}
