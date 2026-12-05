import {ribViewFor,setRibView} from './rib-view-state.js';
import * as THREE from 'three';
import {ribFreeRect} from './rib-focus-data.js';
import {fitSelectionBox} from './selection-view.js';
export function ribFocusPanel({dialog,canvas,camera,controls,fit}){
 const mode=dialog.id==='rib-auto-layout-dialog'?'layout':'individual';let previewFramed=false,previewBounds=null;
 const heading=dialog.querySelector('.dialog-heading'),fold=document.createElement('button'),side=document.createElement('button');
 fold.type=side.type='button';fold.dataset.ribPanelFold='';side.dataset.ribPanelSide='';fold.textContent='畳む';side.textContent='左へ';fold.setAttribute('aria-expanded','true');heading.insertBefore(side,heading.lastElementChild);heading.insertBefore(fold,heading.lastElementChild);dialog.dataset.ribDock='right';
 const css=document.createElement('style');css.textContent=`#${dialog.id}[data-rib-dock]{position:fixed!important;left:auto!important;right:12px!important;top:76px!important;bottom:auto!important;margin:0!important;width:min(420px,calc(100vw - 32px));max-height:calc(100dvh - 96px);box-sizing:border-box}#${dialog.id}[data-rib-dock=left]{left:12px!important;right:auto!important}#${dialog.id}[data-rib-folded]{width:210px;padding:10px}#${dialog.id}[data-rib-folded] form>:not(.dialog-heading){display:none!important}#${dialog.id}[data-rib-folded] h2{display:none}#${dialog.id} .dialog-heading{gap:5px;flex-wrap:wrap}#${dialog.id} .dialog-heading h2{flex:1 1 160px}#${dialog.id} .dialog-heading button{flex:none;padding:6px;font-size:12px}`;document.head.append(css);
 function folded(value){dialog.toggleAttribute('data-rib-folded',value);fold.textContent=value?'設定を開く':'畳む';fold.setAttribute('aria-expanded',String(!value));}
 fold.onclick=()=>folded(!dialog.hasAttribute('data-rib-folded'));side.onclick=()=>{dialog.dataset.ribDock=dialog.dataset.ribDock==='left'?'right':'left';side.textContent=dialog.dataset.ribDock==='left'?'右へ':'左へ';setRibView(mode,{side:dialog.dataset.ribDock});};
 function free(){return ribFreeRect(canvas.getBoundingClientRect(),dialog.open?dialog.getBoundingClientRect():null);}
 function fitVisible(box){
  if(!dialog.open||!controls||box.isEmpty()){fit(box);return;}const rect=canvas.getBoundingClientRect(),area=free(),target=fitSelectionBox(camera,box,area.width,area.height);if(!target)return;
  // fitSelectionBox assumes a 200-unit orthographic viewport height.
  camera.zoom*=area.height/rect.height;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  const screen=new THREE.Vector3((area.left+area.right-2*rect.left)/rect.width-1,1-(area.top+area.bottom-2*rect.top)/rect.height,0),center=new THREE.Vector3(0,0,0).unproject(camera),offset=center.sub(screen.unproject(camera));camera.position.add(offset);controls.target.copy(target).add(offset);controls.update();camera.updateMatrixWorld(true);
 }
 dialog.addEventListener('rib-step-change',()=>folded(false));dialog.addEventListener('close',()=>folded(false));
 document.getElementById('fit')?.addEventListener('click',e=>{if(!dialog.open||!previewBounds)return;e.preventDefault();e.stopImmediatePropagation();fitVisible(previewBounds);},true);
 const narrow=()=>{if(dialog.open&&innerWidth<1100)folded(true);};window.addEventListener('resize',narrow);new MutationObserver(narrow).observe(dialog,{attributes:true,attributeFilter:['open']});
 return {restore(){dialog.dataset.ribDock=ribViewFor(mode).side;side.textContent=dialog.dataset.ribDock==='left'?'右へ':'左へ';},fit:fitVisible,preview(box,force=false){if(box.isEmpty())return;previewBounds=box.clone();if(previewFramed&&!force)return;fitVisible(box);previewFramed=true;},resetPreview(){previewFramed=false;previewBounds=null;},free,expand:()=>folded(false)};
}
