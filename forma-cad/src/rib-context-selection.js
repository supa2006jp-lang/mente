import * as THREE from 'three';
import {sameRibContact,sameRibColumn} from './rib-contact-delete.js';

export function ribContextSelection({scene,canvas,locate,context,box,notify,onSelect}){
 let selected=[],state=null,marks=null,held=null,consume=false;
 function clear(){selected=[];state=null;marks?.removeFromParent();marks?.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});marks=null;delete canvas.dataset.ribSelectedContacts;}
 function paint(){marks?.removeFromParent();marks?.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});marks=new THREE.Group();for(const c of selected){const mesh=box(c,0xf990dc,[0,0,0],0,.8);if(mesh)marks.add(mesh);}scene.add(marks);canvas.dataset.ribSelectedContacts=JSON.stringify(selected.map(c=>[c.target,c.side,c.localHeight,c.tangent]));}
 function toggle(c,next){
  if(state&&!state.current())clear();
  if(selected.length&&(state.dialogId!==next.dialogId||selected[0].ribFeatureId!==c.ribFeatureId)){notify('同じ補強設定の横つなぎを選んでください。');return;}
  state=next;const old=selected.findIndex(r=>sameRibContact(r,c));if(old>=0)selected.splice(old,1);else selected.push(c);if(selected.length>264){selected.pop();notify('一度に選べる横つなぎは264本までです。');}paint();onSelect();
 }
 window.addEventListener('rib-contact-select',e=>{const next=context(),{contact,dialogId}=e.detail||{};if(!contact||!next||next.dialogId!==dialogId)return;const c=next.contacts.find(c=>sameRibContact(c,contact));if(c)toggle(c,next);});
 window.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.shiftKey||!(e.target===canvas||e.target.closest?.('#center-markers,#edge-overlay,#selected-point-marker')))return;const found=locate(e.clientX,e.clientY);if(!found.contact)return;
  e.preventDefault();e.stopImmediatePropagation();held={...found,x:e.clientX,y:e.clientY,id:e.pointerId};consume=true;
 },true);
 window.addEventListener('pointerup',e=>{if(!held||e.pointerId!==held.id)return;const old=held;held=null;e.preventDefault();e.stopImmediatePropagation();if(Math.hypot(old.x-e.clientX,old.y-e.clientY)<5&&old.state.current())toggle(old.contact,old.state);},true);
 window.addEventListener('click',e=>{if(consume){consume=false;e.preventDefault();e.stopImmediatePropagation();}},true);
 window.addEventListener('pointercancel',()=>{held=null;consume=false;});window.addEventListener('blur',()=>{held=null;consume=false;clear();});
 return {clear,replace(rows,next){
  if(!rows.length||rows.length>264||next.current&&!next.current()||rows.some(c=>!next.contacts.includes(c)||c.ribFeatureId!==rows[0].ribFeatureId))return false;
  clear();state=next;selected=[...rows];paint();return true;
 },selectScope(c,next,scope){
  if(!['column','part'].includes(scope)||next.current&&!next.current())throw Error('モデルが変わりました。選び直してください。');
  const rows=next.contacts.filter(r=>r.target===c.target&&r.ribFeatureId===c.ribFeatureId&&(scope==='part'||sameRibColumn(r,c)));
  if(!rows.length||rows.length>264)throw Error('一度に選べる横つなぎは1～264本です。');
  clear();state=next;selected=rows;paint();onSelect();
 },check(){if(state&&!state.current())clear();},forContact(c,next){if(state&&(!state.current()||state.dialogId!==next.dialogId))clear();if(!selected.some(r=>sameRibContact(r,c)&&r.ribFeatureId===c.ribFeatureId)){clear();return [c];}return [...selected];}};
}
