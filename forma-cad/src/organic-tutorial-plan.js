import {organicPreset,organicProfile} from './organic-profile.js';
import {attachLayers} from './organic-follow.js';
import {changeFace} from './organic-face.js';
import {changeTarget} from './organic-target-controls.js';
import {quickPose} from './organic-quick-pose.js';
import {previewSize,setPreviewSize} from './organic-beginner.js';
import {commitPaint} from './organic-actions.js';

const step=(id,title,task,hint,done)=>({id,title,task,hint,done});
export const courses=[
 {id:'rabbit',name:'うさぎの顔とポーズ',about:'耳の傾き、表情、手の動きを変えます。',time:'約3分',
  recap:'立体を押すと、その部分を調整できます。次は目を選んで、大きさや間隔も変えてみましょう。',
  steps:[
   step('sample','うさぎから始めよう','絵の中から「うさぎ」を選びます。','長い耳が目印です。絵を押すと、練習用のこぐまがうさぎに変わります。','うさぎが出ました。作例の形を出発点にできます。'),
   step('front','顔を正面に向けよう','立体の上にある「正面」を押します。','立体のまわりをドラッグして回すこともできます。向きに迷ったら「正面」に戻しましょう。','左右の耳と目が見やすくなりました。'),
   step('ears','長い耳を選ぼう','立体の耳を片方だけ押します。丸い印が目印です。','押しにくいときは「調整する部分」から「両耳」を選びます。画面を回してしまったら「正面」を押します。','両耳が選べました。左右の耳を一緒に動かせます。'),
   step('angle','耳を外側に傾けよう','「耳の傾き」を右に動かし、15°以上で離します。','数字を見ながらつまみを少し右へ。キーボードでは、つまみに移動して右矢印で1°ずつ増やせます。','耳が開きました。つまみを離すと細かい形が整います。'),
   step('smile','笑顔にしよう','「笑顔」を押し、目と口の形を見てみましょう。','小さな目や口を一つずつ描かずに、表情をまとめて変えられます。','目と口のカーブが変わりました。'),
   step('wave','手を振らせよう','ポーズの「手を振る」を押します。','耳と笑顔はそのままです。ポーズは関節や分割を付ける前に決めておきましょう。','手を振るうさぎの完成です。立体を回して見てみましょう。')
  ]},
 {id:'cub',name:'こぐまのブラシ加工',about:'おなかを丸くして、やり直しも練習します。',time:'約3分',
  recap:'ふくらみを作り、少しずつ滑らかに整えるのがコツです。目や鼻のまわりは保護してあります。',
  steps:[
   step('inflate','ブラシを選ぼう','立体の下の「膨らませる」を押します。','ブラシは立体に直接触れて形を変える道具です。上にふくらむ矢印を探してください。','ブラシを選べました。次は立体に触れます。'),
   step('dab','おなかを丸くしよう','おなかの丸い印から、指かマウスで短くなぞって離します。','おなかの中央を押し、押したまま少しだけ横へ動かします。余白は視点の回転に使えます。','おなかがふっくらしました。「右面」を押すと横から確認できます。'),
   step('undo','一度元に戻そう','立体の上の「ひとつ戻す」を押します。','一つ前の状態に戻せます。キーボードでは Ctrl + Z です。','ブラシをかける前の形に戻りました。'),
   step('redo','さっきの形を取り戻そう','「やり直す」を押して、ふくらみを戻します。','戻しすぎても、「やり直す」で取り消した操作を再現できます。','同じ場所に同じふくらみが戻りました。'),
   step('smooth','仕上げのブラシに替えよう','立体の下の「滑らかにする」を押します。','波のような線があるボタンです。このブラシは小さなでこぼこをならします。','表面を整えるブラシに替わりました。'),
   step('polish','表面をならそう','丸い印のあたりを、もう一度短くなぞります。','一気に広くなぞると形が変わりすぎます。最初は小さな範囲で試してみましょう。','ふくらみのまわりが滑らかになりました。'),
   step('stop','ブラシを置こう','「ブラシを終了」を押して完成です。','選んだブラシのボタンをもう一度押しても終了できます。','ブラシを終了しました。通常の編集ではまた部位を選べます。')
  ]},
 {id:'kakapo',name:'カカポの印刷準備',about:'高さを80 mmにそろえ、単色用に仕上げます。',time:'約3分',
  recap:'診断は印刷前の目安です。実際に印刷するときは、スライサーで向きやサポートも確認しましょう。',
  steps:[
   step('height','高さを80 mmにしよう','高さに「80」と入力して「反映」を押します。','キーボードの Enter でも反映できます。高さに合わせて、幅や奥行きも同じ割合で変わります。','全体の高さが80 mmになりました。'),
   step('lock','高さを保とう','「仕上がりの高さを固定」にチェックを入れます。','あとで頭の大きさを変えても、全体を調整して指定した高さを保ちます。','これで高さは80 mmのままです。'),
   step('mono','1色で表情を残そう','「単色印刷用に表情を凹凸にする」にチェックを入れます。','目やくちばしを色の違いから立体的なふくらみに変えます。仕上がったら少し回してみましょう。','色が1色になり、顔に凹凸がつきました。'),
   step('check','印刷しやすいか確認しよう','「まとめて診断」を押して、厚みと足元を確認します。','△ は注意が必要なところです。結果にある対処方法を確認しましょう。','診断が終わりました。出力前に確認する場所がわかります。'),
   step('create','練習用の立体を作ろう','「作成」を押して、カカポをひとつの立体にします。','実際と同じ計算をします。ここで作るのは練習用で、元のデザインには追加されません。','高さ80 mmの単色モデルができました。')
  ]}
];

const key='forma.organic.tutorial.v1';
const validAngle=n=>Number.isInteger(n)&&n>=15&&n<=38;
const validPath=v=>Array.isArray(v)&&v.length>=1&&v.length<=192&&v.every(p=>
 Array.isArray(p)&&p.length===6&&p.every(n=>Number.isFinite(n)&&Math.abs(n)<200)&&
 Math.abs(Math.hypot(...p.slice(3))-1)<.01);

// Only the small practice recipe belongs in local storage, never a feature,
// project identifier, mesh or a copy of the open editor's working model.
function cleanStep(c,p){
  const values={};
  let cursor=Number.isInteger(p.cursor)&&p.cursor>=0&&p.cursor<=c.steps.length?p.cursor:0;
  if(c.id==='rabbit'){
   if(validAngle(p.values?.angle))values.angle=p.values.angle;
   else cursor=Math.min(cursor,3);
  }
  if(c.id==='cub'){
   for(const action of ['dab','polish']){
    if(validPath(p.values?.[action]))values[action]=p.values[action];
    else cursor=Math.min(cursor,c.steps.findIndex(s=>s.id===action));
   }
  }
  return {cursor,values,finished:cursor===c.steps.length};
}
export function readProgress(storage){
 let data;
 try{data=JSON.parse(storage.getItem(key));}catch{}
 const out={};
 for(const c of courses){
  const p=data?.[c.id]||{},row=cleanStep(c,p);
  if(!row.finished&&p.finished===true&&p.completed){
   const last=cleanStep(c,{cursor:c.steps.length,values:p.completed});
   if(last.finished){row.completed=last.values;row.finished=true;}
  }
  out[c.id]=row;
 }
 return out;
}
// Repeating the first step must not discard the last finished shape.
export function checkpoint(c,old,cursor,values){
 const saved={cursor,values:structuredClone(values),finished:old.finished||cursor===c.steps.length};
 if(old.finished&&cursor<c.steps.length)saved.completed=old.completed||old.values;
 return saved;
}
export function writeProgress(storage,progress){
 try{storage.setItem(key,JSON.stringify(progress));return true;}catch{return false;}
}
export function courseBrush(action){
 return action==='dab'?'inflate':action==='polish'?'smooth':'';
}
export function applyStroke(s,id,path){
 if(!validPath(path))throw Error('おなかを短くなぞってください。');
 const stroke={brush:courseBrush(id),radius:8,strength:.65,mirror:false,follow:true,
  detail:id==='dab',protectFace:true,path:path.map(p=>p.slice())};
 commitPaint(s,stroke);
}

// Rebuild deterministic checkpoints. A step never accumulates extra strokes
// or scaling on retries, and can be resumed without the original document.
export async function practiceModel(course,cursor,values,preview){
 const name=course.id;
 const passed=id=>course.steps.slice(0,cursor).some(row=>row.id===id);
 const s=organicPreset(name==='rabbit'&&!passed('sample')?'cub':name);
 attachLayers(s,organicProfile(s));
 if(name==='rabbit'){
  if(passed('angle'))changeTarget(s,null,'ears','ear-angle',values.angle);
  if(passed('smile'))changeFace(s,(await preview(s)).outputs[0],'smile',0,'both');
  if(passed('wave'))quickPose(s,'wave');
 }else if(name==='cub'){
  if(passed('dab')&&(!passed('undo')||passed('redo')))applyStroke(s,'dab',values.dab);
  if(passed('polish'))applyStroke(s,'polish',values.polish);
 }else if(name==='kakapo'){
  if(passed('height'))setPreviewSize(s,previewSize((await preview(s)).outputs),2,80);
  if(passed('lock'))s.sizeLock={axis:2,mm:80};
  if(passed('mono'))s.monochrome=true;
 }
 return s;
}
