import {filletBodyTargets} from './fillet-state.js';

const filletTargets=new WeakMap();
export function hasBodyFillet(history,ids){
 if(!filletTargets.has(history)){
  const targets=new Set();
  for(const f of history)if(f.kind==='cadop'&&f.spec?.type==='fillet'){
   for(const id of filletBodyTargets(f.spec))targets.add(id);
  }
  filletTargets.set(history,targets);
 }
 const targets=filletTargets.get(history);
 for(const id of ids)if(targets.has(id))return true;
 return false;
}

export function createBodySelectionActions({container,canCut=()=>true,canEditFillet=()=>true,onMove,onCopy,onCut,onDimensions,onFillet,onMirror,onRibMinimum}){
 container.style.zIndex='2';
 const group=document.createElement('div');group.id='body-selection-actions';group.hidden=true;
 group.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:7px;pointer-events:auto';
 for(const [id,text,title,action] of [
  ['body-quick-move','移動','選択したボディを移動／回転',onMove],
  ['body-quick-copy','移動（複製）','選択したボディを複製して移動／回転',onCopy],
  ['body-quick-cut','結合（切り取り）','選択したボディを対象に、切り取るためのボディを指定',onCut],
  ...(onMirror?[["body-quick-mirror","ミラー","選択したボディを共通の基準面でミラー",onMirror]]:[]),
  ...(onDimensions?[["body-quick-dimensions","最大寸法","選択したボディのXYZの最大寸法を確認",onDimensions]]:[]),
  ...(onFillet?[["body-quick-fillet","フィレット編集","選択したボディのフィレット工程を一覧から編集",onFillet]]:[]),
  ...(onRibMinimum?[["body-quick-rib-minimum","補強リブサポート（リブ使用量最少）","選択したソリッドを補強します。1個は単品用の壁、複数は共有壁などを比較し、材料量の少ない配置をプレビュー",onRibMinimum]]:[])
 ]){
  const button=document.createElement('button');button.id=id;button.type='button';button.textContent=text;button.title=title;
  button.style.cssText='pointer-events:auto;background:#e5f4fa;color:#17475a;border:1px solid #91b6c8;padding:7px 10px;border-radius:4px';
  if(['body-quick-cut','body-quick-dimensions','body-quick-rib-minimum'].includes(id))button.style.gridColumn=id==='body-quick-dimensions'&&onFillet?'auto':'1 / -1';
  button.onclick=action;group.append(button);
 }
 container.append(group);
 return {update(visible,{mirrorVisible=visible,selectedCount=0}={}){
  const shown=visible||mirrorVisible;
  if(group.hidden===!!shown)group.hidden=!shown;
  const display=shown?'grid':'none';
  if(group.style.display!==display)group.style.display=display;
  for(const button of group.children){
   const mirror=button.id==='body-quick-mirror';
   const hide=mirror?!mirrorVisible:!visible||
    button.id==='body-quick-rib-minimum'&&selectedCount<1||
    button.id==='body-quick-cut'&&!canCut()||
    button.id==='body-quick-fillet'&&!canEditFillet();
   if(button.hidden!==hide)button.hidden=hide;
   if(mirror&&button.style.gridColumn!==(visible?'auto':'1 / -1'))button.style.gridColumn=visible?'auto':'1 / -1';
  }
 }};
}
