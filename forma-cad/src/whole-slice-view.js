import {strokeControls} from './stroke-repair-view.js';
import {heading,card,button,row,field,input,select,stack,el,note} from './design-controls.js';
import {measure,numbers,readings,details} from './workshop-ui.js';
import {KernelClient} from './kernel-client.js';
import {orbitStage} from './trial-view.js';
import {rounded} from './trial-core.js';
import {bambuOuterLineWidth} from './bambu-preview.js';

function plot(canvas,r,data,focus){
 const pen=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 pen.fillStyle='#f8fbfd';pen.fillRect(0,0,w,h);
 const lo=data.low.slice(0,2),hi=data.high.slice(0,2);
 if(focus&&r.red.length){
  lo.fill(Infinity);hi.fill(-Infinity);
  for(let i=0;i<r.red.length;i++){const k=i%2;lo[k]=Math.min(lo[k],r.red[i]-1);hi[k]=Math.max(hi[k],r.red[i]+1);}
 }
 const s=Math.min((w-54)/(hi[0]-lo[0]||1),(h-54)/(hi[1]-lo[1]||1));
 const x=a=>w/2+s*(a-(hi[0]+lo[0])/2),y=b=>h/2-s*(b-(hi[1]+lo[1])/2);
 pen.lineCap='round';
 function draw(values,step,color,size){
  pen.strokeStyle=color;let last=0;
  pen.beginPath();
  for(let i=0;i<values.length;i+=step){
   const width=size||Math.max(.75,values[i+4]*s);
   if(last!==width||i%4000===0){pen.stroke();pen.beginPath();last=pen.lineWidth=width;}
   pen.moveTo(x(values[i]),y(values[i+1]));pen.lineTo(x(values[i+2]),y(values[i+3]));
  }
  pen.stroke();
 }
 draw(r.paths,5,'#90d5c2');draw(r.outline,4,'#175a7e',1.5);draw(r.red,4,'#d82c24',4.5);
}
function highlight(data,layer){
 const rows=layer?[layer]:data.rows;
 const size=rows.reduce((n,r)=>n+r.red.length,0);
 const pts=new Float32Array(size*3/2);let i=0;
 for(const r of rows)for(let j=0;j<r.red.length;j+=2){pts[i++]=r.red[j];pts[i++]=r.red[j+1];pts[i++]=r.mid;}
 return pts;
}
export function render(scope){
 const {view,run,status,api}=scope,client= new KernelClient(),panel=stack();
 view.append(heading('スライス後の形状消失チェック','Bambu Studioのスライス済み3MFを選びます。プロジェクト内のモデルの輪郭と、本体を印刷する経路をプレート単位で照合します。'));
 const file=input('file','',{accept:'.3mf'}),original=input('file','',{accept:'.3mf'});
 const companion=field('同じ配置の元3MF',original);companion.hidden=true;
 const plate=select([[1,'プレート 1']]),tol=measure('許容距離 mm',.1,0,1),width=measure('線幅の補完値 mm',bambuOuterLineWidth(api.profile()),.08,3);
 let ticket=0,stage;
 const clear=()=>{ticket++;client.reset();stage?.dispose();stage=null;panel.replaceChildren();status('');stop.hidden=true;};
 const stop=button('検査を中止',clear);stop.hidden=true;
 const scan=button('全層を照合',()=>run(scan,async()=>{
  clear();const at=ticket,source=file.files[0],pair=companion.hidden?null:original.files[0];
  if(!source)throw Error('スライス済みの3MFを選んでください。');
  if([source,pair].some(f=>f?.size>128*1024*1024))throw Error('128 MB以内に分けてください。');
  const [tolerance,w]=numbers([tol,width]);
  const number=+plate.value;stop.hidden=false;
  try{
   const bytes=new Uint8Array(await source.arrayBuffer()),other=pair?new Uint8Array(await pair.arrayBuffer()):null;
   if(ticket!==at||!scope.alive())return;
   const res=await client.request({features:[],spec:{type:'wholeSlice',plate:number,bytes,companion:other,width:w,tolerance}},240000,p=>{if(ticket===at&&p.stage)status(p.stage);});
   if(ticket!==at||!scope.alive())return;
   plate.replaceChildren(...res.plates.map(n=>new Option('プレート '+n,n)));
   if(res.plates.includes(number))plate.value=number;
   if(res.missingPlate){status('確認するプレートを選んでもう一度検査してください。');return;}
   if(res.needsOriginal){companion.hidden=false;status('印刷経路のみのファイルです。同じ配置の元3MFを追加して「全層を照合」を押してください。');return;}
   status('照合が終わりました。現在編集中の設計は変更していません。');show(res);
  }finally{if(at===ticket){stop.hidden=true;client.reset();}}
 }),'primary');
 function show(data){
  const rows=data.rows,flags=rows.filter(r=>r.red.length),worst=flags.reduce((a,b)=>!a||b.missing>a.missing?b:a,null);
  const single=input('checkbox',''),zoom=input('checkbox','',{checked:true});
  const slider=input('range',1,{min:1,max:rows.length,step:1}),number=measure('表示する層',1,1,rows.length,1);
  slider.setAttribute('aria-label','層を移動');
  const line=el('strong'),canvas=el('canvas');canvas.width=1180;canvas.height=600;canvas.style.cssText='width:100%;max-width:100%;height:auto;border-radius:6px';
  canvas.setAttribute('aria-label','青はモデル輪郭、緑は印刷経路、赤は経路不足');
  stage=orbitStage(scope,{height:245,fitProjection:true});
  stage.show(data.parts.map(p=>({...p,opacity:.32,tint:0x4282ab,outline:true})));
  const jump=step=>{
   const i=Number(slider.value);
   const r=step===1?flags.find(r=>r.number>i)||flags[0]:flags.findLast(r=>r.number<i)||flags.at(-1);
   if(r)draw(r.number);
  };
  function draw(n){
   const r=rows[n-1];if(!r)return;
   slider.value=number.value=n;
   line.textContent='第'+n+'層　Z '+rounded(r.z)+' mm ／ 経路不足の輪郭 '+rounded(r.missing,2)+' mm'+(r.absent?'（最終層より上）':'');
   plot(canvas,r,data,zoom.checked);
   if(single.checked)stage.highlightSegments(highlight(data,r));
  }
  function mark(){stage.highlightSegments(highlight(data,single.checked?rows[+slider.value-1]:null));}
  slider.oninput=()=>draw(+slider.value);number.onchange=()=>draw(number.checkValidity()&&number.value?+number.value:+slider.value);
  single.onchange=mark;zoom.onchange=()=>draw(+slider.value);
  const prev=button('前の候補',()=>jump(-1)),next=button('次の候補',()=>jump(1));
  prev.disabled=next.disabled=!flags.length;
  panel.append(readings([['輪郭を確認した層',data.checked+' 層'],['経路不足の候補',data.missing+' 層'],['対象',data.parts.length+' 形状']]),
   note(data.missing?'赤い部分は、輪郭に印刷線が届かない候補です。細い突起や文字、つなぎ目を確認してください。':'調べた輪郭に経路不足の候補はありません。',!!data.missing),
   ...(data.external?[note('追加で選んだ元3MFとの比較です。同じ部品と配置であることを確認してください。',true)]:[]),
   stage.pane,field('3Dの赤を表示中の層に限定',single),row(prev,field('層',number),next),slider,line,canvas,
   row(el('small','青　モデル輪郭　／　緑　印刷経路　／　赤　経路不足'),field('赤い範囲を拡大',zoom)),
   el('small','各層の中央で輪郭を最大 '+rounded(data.stride)+' mm 間隔で確認します。内部の充填、サポート、層の間だけに存在する形状は対象外です。角の丸まりや寸法補正も候補になります。'));
  draw(worst?.number||1);mark();
  panel.append(row(button('このファイルの印刷費用を確認',()=>scope.open('workshop',{tool:'cost',file:file.files[0]}))));
  if(data.missing)panel.append(strokeControls({scope,stage,data:{...data,plate:+plate.value},width:+width.value,worker:client,move:draw,
   stamp:ticket,valid:k=>k===ticket,filename:file.files[0].name}));
 }
 file.onchange=()=>{clear();companion.hidden=true;original.value='';plate.replaceChildren(new Option('プレート 1',1));};
 for(const e of [plate,original,width,tol])e.onchange=clear;
 scope.onLeave(clear);
 view.append(card(field('スライス済み3MF',file),companion,row(field('対象プレート',plate),scan,stop),
  details('線幅と許容距離',row(field('許容距離 mm',tol),field('線幅の補完値 mm',width)),el('small','線幅はG-codeの値を優先します。線幅の半分に許容距離を加えた範囲を印刷済みとみなします。'))),panel);
}
