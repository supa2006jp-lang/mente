import {button,row,field,card,heading,select,stack,el,note} from './design-controls.js';
import {trialSession,cancelControl} from './trial-session.js';
import {designId} from './design-revisions.js';
import {orbitStage} from './trial-view.js';
import {applyProduction} from './production-apply.js';
import {targetSelect,measure,numbers,readings,marker,details} from './workshop-ui.js';
import {partBounds,rounded} from './trial-core.js';
import {gasketPlan} from './gasket-plan.js';

export async function render(scope){
 const {view,api,run,status}=scope,s=trialSession(scope);
 view.append(heading('パッキン・Oリング溝','円形または角丸の中心線に沿って、平面に一定幅の溝を彫ります。プレビューの平らな面をクリックしてください。'));
 s.explain();
 const parts=await s.load();s.check();
 const target=targetSelect(parts,api),shape=select([['ring','円形'],['roundBox','角丸長方形']]);
 const origin=select([['auto','部品の中心を面に投影'],['exact','クリック位置を中心にする']]);
 const span=measure('中心径 mm',20,.1),rise=measure('中心線の高さ mm',15,.1),corner=measure('角丸半径 mm',4,.01);
 const cord=measure('線径 mm',2,.1,100),squeeze=measure('つぶし率 %',20,0,60);
 const width=measure('溝幅 mm',2.6,.1),floor=measure('最低底厚 mm',1,.05),turn=measure('面内の角度 °',0,-360,360);
 const dx=measure('U 移動 mm',0),dy=measure('V 移動 mm',0);
 const first=field('中心径 mm',span),extra=row(field('中心線の高さ mm',rise),field('角丸半径 mm',corner));
 const info=stack(),result=stack(),detailsBox=el('small');
 let section,version=0,fit=true;
 const part=()=>parts.find(p=>p.id===target.value);
 const stage=orbitStage(scope,{fitProjection:true,height:260,onPick:(id,p,n)=>{
  if(id!==target.value)return;
  section={point:p,normal:n};refresh();
 }});
 function spec(){
  const [spanValue,cordValue,sq,w,t,deg,x,y]=numbers([span,cord,squeeze,width,floor,turn,dx,dy]);
  const [height,r]=shape.value==='roundBox'?numbers([rise,corner]):[spanValue,0];
  const {point,normal}=section,{min,max}=partBounds(part());
  const mid=min.map((v,i)=>(v+max[i])/2);
  const distance=normal.reduce((a,n,i)=>a+n*(point[i]-mid[i]),0);
  const center=origin.value==='auto'?mid.map((x,k)=>x+distance*normal[k]):point;
  return {type:'gasketGroove',id:designId(),target:part().id,shape:shape.value,normal,center,span:spanValue,rise:height,corner:r,
   cord:cordValue,squeeze:sq,width:w,floor:t,turn:deg,dx:x,dy:y};
 }
 function refresh(){
  version++;info.replaceChildren();result.replaceChildren();status('');
  const rect=shape.value==='roundBox';
  extra.hidden=!rect;first.firstChild.nodeValue=rect?'中心線の幅 mm':'中心径 mm';span.setAttribute('aria-label',first.firstChild.nodeValue);
  stage.show([{...part(),tint:0x7895a5,outline:true}],{fit});fit=false;
  try{
   const cfg=spec(),g=gasketPlan(cfg);
   const {u,v,n,origin:c,r,width:w,h}=g;
   const lines=[];
   for(const d of [-w/2,w/2]){
    let prev=null,start;
    for(let k=0;k<4;k++){
     const cx=(k===0||k===3?1:-1)*(g.span/2-r),cy=(k<2?1:-1)*(h/2-r);
     for(let j=0;j<=26;j++){
      const a=(k+j/26)*Math.PI/2,x=cx+(r+d)*Math.cos(a),y=cy+(r+d)*Math.sin(a);
      const p=c.map((z,i)=>z+x*u[i]+y*v[i]);
      if(prev)lines.push(...prev,...p);else start=p;
      prev=p;
     }
    }
    lines.push(...prev,...start);
   }
   stage.highlightSegments(new Float32Array(lines));
   detailsBox.textContent='中心 ('+c.map(x=>rounded(x)).join(', ')+') mm　面の向き ('+n.map(x=>rounded(x,2)).join(', ')+')';
   info.append(readings([['溝の深さ',rounded(g.depth)+' mm'],['中心線長さ',rounded(g.length)+' mm'],['断面の充填率',rounded(g.fill*100,1)+' %',g.fill>=1?'dd-alert':'']]));
   if(g.fill>=1)info.append(note('線材の断面積が溝以上です。溝幅を広げてください。',true));
  }catch(e){stage.highlightSegments(null);info.append(note(e.message,true));}
 }
 const make=button('底厚を確認して溝をプレビュー',()=>run(make,async()=>{
  refresh();const token=version,operation=spec(),valid=()=>token===version;
  status('溝と底の厚みを確認しています…');
  const data=await s.calculate(operation);
  if(!valid())return;
  status('');stage.highlightSegments(null);stage.show(data.outputs.map(o=>({...o,tint:0x4992a0,outline:true})),{fit:false});
  const apply=button('比較して溝を加工',()=>run(apply,()=>applyProduction(scope,s,'パッキン溝',operation,valid,{operation,data})),'primary');
  result.append(row(apply,button('輪郭を見直す',refresh)),note('溝全体と指定した底厚分が材料の内側にあることを確認しました。'));
 }),'primary');
 function reset(scale=false){
  const {min,max}=partBounds(part()),w=max[0]-min[0],h=max[1]-min[1];
  section={normal:[0,0,1],point:min.map((x,k)=>k===2?max[2]:(x+max[k])/2)};
  if(scale){
   span.value=rounded((shape.value==='ring'?Math.min(w,h):w)*.7);
   rise.value=rounded(h*.7);corner.value=rounded(Math.min(w,h)*.13);
  }
  fit=true;refresh();
 }
 for(const c of [origin,shape,span,rise,corner,width,floor,cord,squeeze,turn,dx,dy])c.oninput=refresh;
 target.onchange=()=>reset(true);
 view.append(card(row(field('部品',target),field('溝の形',shape),field('中心',origin)),stage.pane,detailsBox,
  row(button('上面に戻す',()=>reset()),el('small','赤線は溝の内周と外周です。側面や斜めの平面も選べます。')),
  row(first,extra),details('面上の位置と向き',row(field('U 移動 mm',dx),field('V 移動 mm',dy),field('面内の角度 °',turn)))),
  card(row(field('線径 mm',cord),field('つぶし率 %',squeeze),field('溝幅 mm',width),field('最低底厚 mm',floor)),info,row(make,cancelControl(scope,s)),result),
  note('丸い断面の線材を想定した形状計算です。初期値は入力例です。相手面とのすき間、伸び、材質、水密性や耐圧は評価しません。'));
 reset(true);
}
