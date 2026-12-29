import {bookIcon,openManual} from './manual-launcher.js';
import {manualTitles} from './manual-links.js';
import {heading,el,group,button,card,row} from './design-controls.js';

const groups=[
 ['部品を編集',[
  ['reference','部品コピー・外部連動','ほかのタブや設計から取り込んで更新'],
  ['restore','部品を以前の版に戻す','選んだ部品の形だけ交換'],
  ['guards','加工禁止領域','穴やヒンジの周囲を保護'],
  ['section','2画面表示','断面を見ながら編集'],
  ['frame','作業原点','頂点と辺から作図の向きを設定']]],
 ['組み立てを確認',[
  ['fit','印刷誤差とはめ合い','最小・最大のすき間を比較'],
  ['sequence','連動動作','複数の動きを順番に再生・検査'],
  ['stack','累積公差','重なる部品の許容差を合算'],
  ['drive','回転・直線の連動','歯数比や送りで2点を同時に動かす'],
  ['route','配線・チューブの取り回し','部品を避けて最小曲げ半径を確保'],
  ['balance','重心・転倒チェック','支える範囲と傾きの目安を確認']]],
 ['印刷の準備',[
  ['split','大型モデルの自動分割','プレートに合わせて分割・接合'],
  ['strength','印刷方向と折れやすさ','荷重方向と断面から6方向を比較'],
  ['embed','磁石・ナットの途中封入','空洞を作って停止する層を確認'],
  ['foot','第1層の広がり補正','底の輪郭を斜めに削る'],
  ['coverage','スライス後の形状消失チェック','実際の印刷経路と輪郭を重ねる'],
  ['runner','ランナー生成','小さな部品を番号付きの枠で連結']]]
];
const loaders={
 reference:()=>import('./reference-part-view.js'),
 coverage:()=>import('./whole-slice-view.js'),
 strength:()=>import('./layer-strength-view.js'),
 route:()=>import('./route-view.js'),
 embed:()=>import('./embed-view.js'),
 stack:()=>import('./tolerance-stack-view.js'),drive:()=>import('./transmission-view.js'),
 frame:()=>import('./work-frame-view.js'),
 restore:()=>import('./part-restore.js'),guards:()=>import('./protected-zone-view.js'),
 fit:()=>import('./tolerance-view.js'),sequence:()=>import('./mechanism-view.js'),
 balance:()=>import('./balance-view.js'),split:()=>import('./plate-split-view.js'),
 foot:()=>import('./first-layer-view.js'),runner:()=>import('./sprue-view.js')
};
const instructions={reference:'externalPart',stack:'stackCheck',drive:'drivePair',route:'wireRoute',
 strength:'layerRisk',embed:'insertPocket',coverage:'pathCheck'};
export async function workshop(scope){
 const {detail,api,view,close,open}=scope;
 const key=detail?.tool;
 if(key&&Object.hasOwn(loaders,key)){
  const mod=await loaders[key]();
  if(!scope.alive())return;
  const home=button('すべての設計・印刷ツール',()=>open('workshop'));
  home.classList.add('dd-all-tools');
  const article=instructions[key];
  if(article){
   const help=button('',()=>openManual(article,help));
   help.dataset.manual=article;help.title=manualTitles[article]+'のマニュアルを開く';help.setAttribute('aria-label',help.title);
   help.innerHTML=bookIcon;
   help.style.cssText='display:inline-flex;align-items:center;justify-content:center;min-width:34px;min-height:34px;padding:4px';
   const tools=row(home,help);tools.style.justifyContent='space-between';tools.style.width='100%';view.append(tools);
  }else view.append(home);
  return mod.render(scope);
 }
 view.append(heading('設計・印刷ツール','部品の編集から組み立て、印刷準備まで、目的を選んでください。'));
 for(const [title,entries] of groups){
  const grid=group('dd-tool-grid');
  for(const [name,label,help] of entries){
   const b=button('',()=>{
    if(name==='section'){
     close();api.workView(name);return;
    }
    open('workshop',{tool:name});
   });
   b.dataset.tool=name;b.append(el('strong',label),el('small',help));grid.append(b);
  }
  view.append(card(el('h4',title),grid));
 }
}
