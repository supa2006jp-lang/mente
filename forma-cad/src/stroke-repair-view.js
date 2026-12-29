import {button,field,card,select,el,row,note,stack} from './design-controls.js';
import {measure,numbers,readings} from './workshop-ui.js';
import {cleanName,rounded} from './trial-core.js';
import {strokeClusters} from './stroke-clusters.js';
import {binaryTriangles} from './stl-binary.js';

export function strokeControls({scope,stage,data,width,worker,move,stamp,valid,filename}){
 const {run,api,status}=scope;
 const groups=strokeClusters(data.rows,Math.max(.08,width*.52));
 if(!groups)return note('候補が多いため、部分補強は部品を少数に分けて照合してください。',true);
 if(!groups.length)return el('div');
 const list=select(groups.map(({first,last,owner,bounds:[x,y,a,b]},i)=>[i,
  (i+1)+'　部品 '+(owner+1)+'　'+first+'〜'+last+' 層　X '+rounded((x+a)/2,2)+'　Y '+rounded((y+b)/2,2)]));
 const first=measure('補強の開始層',1,1,data.rows.length,1),last=measure('補強の終了層',1,1,data.rows.length,1);
 const offset=measure('輪郭から広げる量 mm',Number(Math.min(2,width*.52).toFixed(3)),.03,2);
 const report=stack();
 let version=0;
 const ctx=()=>data.parts.map(p=>({...p,tint:0x6789a6,opacity:.48,outline:true}));
 const selected=()=>groups[+list.value];
 function clear(jump=false){
  version++;report.replaceChildren();status('');
  const g=selected();
  if(jump){first.value=g.first;last.value=g.last;move(g.first);}
  const colors=ctx();colors[g.owner].tint=0x138a99;stage.show(colors,{fit:false});
  const lines=[];
  for(const l of g.lines)if(l.layer>=+first.value&&l.layer<=+last.value){
   const z=(l.low+l.high)/2;lines.push(l.x,l.y,z,l.a,l.b,z);
  }
  stage.highlightSegments(new Float32Array(lines));
 }
 const preview=button('部分補強をプレビュー',()=>run(preview,async()=>{
  clear();const group=selected(),token=version;
  const [a,b,radius]=numbers([first,last,offset]);
  if(a>b||a<group.first||b>group.last)throw Error('選んだ候補の層範囲内で開始と終了を指定してください。');
  const owner=group.owner,lines=group.lines.filter(l=>l.layer>=a&&l.layer<=b);
  const live=()=>valid(stamp)&&scope.alive()&&token===version;
  status('選択範囲を広げて立体に結合しています…');
  let res;
  try{
   res=await worker.request({features:[],spec:{type:'thickenStroke',owner,parts:data.parts,lines,radius}},180000,
    p=>{if(live()&&p.stage)status(p.stage);});
  }finally{if(valid(stamp))worker.reset();}
  if(!live())return;
  status('');stage.highlightSegments(null);
  const show=mode=>{
   const others=ctx();
   if(mode==='only')others[owner]={...res.part,tint:0x087c88,outline:true};
   if(mode==='overlay')others.push({...res.added,tint:0xe48421,outline:true,flatColor:true});
   stage.show(others,{fit:false});
  };
  show('overlay');
  const name=cleanName(filename.replace(/(?:\.gcode)?\.3mf$/i,''))+'-P'+data.plate+'-part'+(owner+1)+'-reinforced.stl';
  const save=button('補強した部品をSTL保存',()=>{
   if(!live()){status('条件が変わりました。もう一度補強を計算してください。');return;}
   api.download(binaryTriangles([res.part]),name,'model/stl');
   status('選択部品のSTLを保存しました。向きと設定を合わせて再スライスしてください。');
  },'primary');
  report.append(readings([['補強する層',a+'〜'+b+' 層'],['増えた体積',rounded(res.delta,3)+' mm³'],['体積の増加',rounded(res.percent,2)+' %']]),
   note('橙が追加部分です。すき間や文字のつぶれがないか確認してください。'),
   row(button('元の形',()=>show('old')),button('追加分を強調',()=>show('overlay')),button('補強後',()=>show('only')),save),
   el('small','選んだ部品の形状だけを保存します。色や印刷設定はSTLには入りません。元の3MFは変更されません。'));
  stage.pane.scrollIntoView({block:'nearest'});
 }),'primary');
 list.onchange=()=>clear(true);
 first.oninput=last.oninput=offset.oninput=()=>clear();
 first.value=selected().first;last.value=selected().last;
 return card(el('h4','消えた細部を部分補強'),note('同じ部品の近い赤線を層ごとにまとめました。補強したい箇所を選ぶと3D上で赤く表示されます。'),
   field('補強する候補と位置（mm）',list),
   row(field('開始層',first),field('終了層',last),field('輪郭から広げる量 mm',offset)),
   row(preview,button('この範囲を表示',()=>clear()),button('補強計算を中止',()=>{worker.reset();clear();})),report);
}
