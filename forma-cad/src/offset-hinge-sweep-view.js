import * as THREE from 'three';
import {hingeProbe,hingeRotation} from './offset-hinge-sweep.js';

const ranges=rows=>rows.map(r=>r.from===r.to?r.from+'°':r.from+'～'+r.to+'°').join('、');

export function showSwingReport(info,role,review){
 const report=info.swing,panel=role('swing-check');
 panel.hidden=!report;
 if(!report)return;
 const {rigid,flex,relief}=report;
 const status=role('swing-summary'),list=role('swing-positions');
 list.replaceChildren();
 status.style.color=rigid.length?'#b22435':'#126452';
 status.textContent=rigid.length?'干渉あり　'+ranges(rigid):'検査した角度で干渉なし';
 if(relief)status.textContent+='　'+(relief.surface??'ふたの内側')+'を '+Number(relief.removed.toFixed(2))+' mm³ 切削済み';
 const note=role('swing-note');
 note.textContent=relief?'切削前の干渉　'+ranges(relief.before):'';
 if(info.coverAutoFit&&relief?.bevel){
  for(const [k,amount] of Object.entries(relief.bevel))if(amount)note.textContent+='　'+(k==='body'?'本体先端':'蓋入口')+' C'+amount.toFixed(2);
 }else if(info.coverAutoFit&&relief)note.textContent+='　逃げの深さ '+relief.depth.toFixed(2)+' mm';
 if(info.coverAutoFit&&!relief&&rigid.length)note.textContent='固定山や肉厚を保ったまま解消できないため、元の形状を維持しました。';
 if(!relief&&rigid.length&&info.autoRelief)note.textContent='壁厚や接合部を保ったまま解消できないため、切削を見送りました。';
 note.hidden=!note.textContent;
 for(const [rows,label,color] of [[rigid,'干渉','#b22435'],[flex,'掛かり','#a64a06']]){
  for(const {from,to,focus} of rows){
   const button=document.createElement('button');
   button.type='button';button.style.color=color;
   button.dataset.inspectAngle=focus;
   button.textContent=label+' '+ranges([{from,to}])+' を見る';
   button.onclick=()=>review(focus);
   list.append(button);
  }
 }
 role('swing-legend').textContent='赤は干渉'+(flex.length?'、橙はロック・固定山・クリックの接触（切削対象外）':'')+'。1°刻みで開き始めは細かく検査。材料のたわみは含みません。';
}

// Show actual intersection lines at the displayed angle, including
// fractional slider positions between the samples of the worker scan.
// These objects never enter the CAD outputs or the saved feature.
export function swingOverlay(group,info){
 const {limits,frame}=info.swing,world=new THREE.Matrix4().fromArray(frame);
 const local=world.clone().invert(),parts=[];
 let layer,probe;
 function clear(){
  if(!layer)return;
  layer.removeFromParent();
  for(const mark of layer.children){mark.geometry.dispose();mark.material.dispose();}
  layer=null;
 }
 function update(angle){
  clear();
  if((angle===0||angle===180)&&!info.swing.rigid.some(r=>angle>=r.from&&angle<=r.to))return;
  if(!probe){
   for(const [i,part] of group.children.slice(0,2).entries()){
    const geom=part.geometry.clone().applyMatrix4(local);
    if(i&&info.printAngle)geom.applyMatrix4(hingeRotation(limits,-info.printAngle));
    parts.push(geom);
   }
   probe=hingeProbe(parts,limits);
  }
  const hits=[[],[]];
  probe(angle,(line,flex)=>{
   for(const p of [line.start,line.end])hits[+flex].push(p.x,p.y,p.z);
  });
  if(!hits[0].length&&!hits[1].length)return;
  layer=new THREE.Group();layer.matrixAutoUpdate=false;layer.matrix.copy(world);
  group.add(layer);
  for(const i of [1,0]){
   if(!hits[i].length)continue;
   const style={color:i?0xff8900:0xf20b31,transparent:true,depthTest:false,depthWrite:false};
   const create=vertices=>new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
   const segments=new THREE.LineSegments(create(hits[i]),new THREE.LineBasicMaterial(style));
   const dots=new THREE.Points(create(hits[i]),new THREE.PointsMaterial({...style,size:7,sizeAttenuation:false}));
   segments.renderOrder=dots.renderOrder=100-i;layer.add(segments,dots);
  }
 }
 return {update,dispose(){clear();parts.forEach(g=>g.dispose());}};
}
