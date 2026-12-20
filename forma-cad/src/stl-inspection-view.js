import {featureEnabled} from './feature-switches.js';
import * as THREE from 'three';
import {KernelClient} from './kernel-client.js';
import {draggablePanel} from './draggable-panel.js';
import {LineSegments2} from 'three/addons/lines/LineSegments2.js';
import {LineSegmentsGeometry} from 'three/addons/lines/LineSegmentsGeometry.js';
import {LineMaterial} from 'three/addons/lines/LineMaterial.js';

export const stlIssueLabels={boundary:'閉じていない辺（隙間・欠落面の可能性）',nonmanifold:'3枚以上の面が共有する辺',orientation:'面の向きがつながらない辺',duplicate:'重複した三角形',inverted:'全体の面が内向き', 'zero-volume':'体積を確認できないメッシュ','empty-mesh':'出力できる面がない','invalid-mesh':'不正なメッシュ','invalid-coordinate':'STLで表現できない頂点座標','invalid-index':'不正な面の参照','invalid-cad':'CADソリッドが不正','missing-surface':'CADの面に対応する三角形が不足','inspection-limit':'検査上限を超過（未検査あり）','remesh-failed':'メッシュの再生成に失敗'};
function successfulStlRow(row){
 if(row.autoRepair){const r=row.autoRepair;return '自動修復・再検査済み ／ 三角形 '+row.triangles.toLocaleString()+'（'+[r.unioned?'重なりを結合':null,r.oriented?'面の向きを補正':null,r.duplicates?'重複面を除去':null,r.holes?'微小な欠落面を補完':null].filter(Boolean).join('・')+'）';}
 if(row.overlapRepair){
  const group=row.overlapRepair.bodyCount;
  return (group>1?group+' ボディの接合面をまとめて再検査':'重複面を修復して再検査')+' ／ 出力面 '+row.triangles.toLocaleString()+' 枚';
 }
 return '確認済み ／ 三角形 '+row.triangles.toLocaleString()+(row.repaired?' ／ 出力メッシュを修復':'')+(row.removedDegenerate?'（面積ゼロの面 '+row.removedDegenerate+' 枚を除外）':'');
}
export function createStlInspectionView({scene,host,meshes,getFeatures,getBodyName,onTrace,onCompare,onAiRepair,onPrintRepair}){
 const kernel=new KernelClient(),panel=document.createElement('section');panel.id='stl-inspection-panel';panel.className='workspace-panel';panel.hidden=true;
 panel.innerHTML='<p id="stl-inspection-status" role="status" aria-live="polite"></p><div id="stl-inspection-results"></div><p class="hint">保存する精密メッシュをボディ別に検査します。赤線は問題の辺、赤枠は対象ボディです。CAD形状・寸法・履歴は変更しません。交差する面・壁厚・耐荷重を網羅する検査ではありません。</p><div class="workspace-actions"><button type="button" id="stl-inspection-clear">強調を消す</button><button type="button" id="stl-inspection-cancel">検査を中止</button><button type="button" id="stl-inspection-close">閉じる</button></div>';
 host.parentElement.append(panel);draggablePanel(panel,'STL出力の検査');const q=id=>panel.querySelector('#stl-inspection-'+id);let revision=0,original=null,visible='',busy=false,overlay=null,active=false,owner=null;
 const repairButton=document.createElement('button');repairButton.id='stl-inspection-model-repair';repairButton.type='button';repairButton.textContent='印刷用に修復';repairButton.hidden=true;
 q('clear').before(repairButton);repairButton.onclick=()=>{close();onPrintRepair?.();};
 const visibility=()=>JSON.stringify([...meshes].filter(([,m])=>m.visible).map(([id])=>id));
 function clear(){if(overlay){overlay.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});overlay.removeFromParent();overlay=null;}delete host.dataset.stlInspectionHighlight;}
 function close(){revision++;if(busy)kernel.reset();else kernel.releaseIfIdle();busy=false;active=false;panel.hidden=true;clear();original=null;owner=null;q('results').replaceChildren();delete host.dataset.stlInspection;}
 function current(token){return token===revision&&original===getFeatures()&&visible===visibility()&&active&&(!owner||owner.open);}
 function show(row){clear();overlay=new THREE.Group();if(row.segments?.length){const g=new LineSegmentsGeometry();g.setPositions(row.segments);const material=new LineMaterial({color:0xe44c38,linewidth:3,depthTest:false,depthWrite:false});material.resolution.set(host.clientWidth,host.clientHeight);overlay.add(new LineSegments2(g,material));}else{const mesh=meshes.get(row.id);if(mesh){const b=new THREE.Box3().setFromObject(mesh);const helper=new THREE.Box3Helper(b,0xe44c38);helper.material.depthTest=false;overlay.add(helper);}}overlay.traverse(o=>o.renderOrder=120);scene.add(overlay);host.dataset.stlInspectionHighlight=row.id;}
 function result(token,report,prepared){kernel.releaseIfIdle();if(!current(token))return;busy=false;q('cancel').hidden=true;q('results').replaceChildren();if(!report){q('status').textContent='検査結果を受信できなかったため保存していません。';return;}
  repairButton.hidden=!!report.ok||!onPrintRepair;
  const summary={ok:report.ok,complete:report.complete,checkedBodies:report.checkedBodies,repairedBodies:report.repairedBodies,removedOverlapFaces:report.removedOverlapFaces||0,autoRepairedBodies:report.autoRepairedBodies||0,reusedBodies:report.reusedBodies||0,issues:report.rows.reduce((n,r)=>n+r.issues.length,0)};host.dataset.stlInspection=JSON.stringify(summary);
  if(!report.ok||report.autoRepairedBodies&&!owner)panel.hidden=false;
  q('status').textContent=report.ok?'検査済み：'+report.checkedBodies+' ボディ。'+(report.repairedBodies?'出力用メッシュを '+report.repairedBodies+' ボディ修復しました。':'閉じたメッシュを確認しました。'):'保存を中止しました。'+(report.complete?'未解決の問題があります。':'検査を完了できていない箇所があります。');
  if(report.reusedBodies)q('status').textContent+=' '+report.reusedBodies+' ボディの検査・修復結果を再利用しました。';
  if(prepared?.comparisons?.length&&onCompare&&featureEnabled('repairReview')){const b=document.createElement('button');b.type='button';b.dataset.repairCompare='true';b.textContent='修復前後を比較';b.onclick=()=>{if(current(token))onCompare(prepared,()=>current(token));};q('results').append(b);}
  if(report.autoRepairedBodies)q('status').textContent+=' 元のモデルは変更していません。';
  if(report.ok&&report.removedOverlapFaces)q('status').textContent+=' 重複面・内部面を'+report.removedOverlapFaces.toLocaleString()+'枚取り除きました。';
  for(const row of report.rows){const item=document.createElement('div');item.className='stl-inspection-row';const heading=document.createElement('strong');heading.textContent=meshes.has(row.id)?getBodyName(row.id):'出力部品 '+row.id;item.append(heading);const text=document.createElement('p');text.textContent=row.ok?successfulStlRow(row):row.issues.map(i=>(stlIssueLabels[i.code]||i.code)+(i.count?' '+i.count.toLocaleString()+' 件':'')).join(' ／ ');item.append(text);if(row.autoRepairFailure){const hint=document.createElement('small');hint.textContent=row.autoRepairFailure;item.append(hint);}if(!row.ok){const button=document.createElement('button');button.type='button';button.dataset.stlBody=row.id;button.textContent='問題箇所を強調';button.onclick=()=>show(row);item.append(button);if(onAiRepair&&featureEnabled('repairAi')){const ai=document.createElement('button');ai.type='button';ai.dataset.repairAi=row.id;ai.textContent='この部品だけAIで修正';ai.onclick=()=>{if(current(token)){close();onAiRepair(row);}};item.append(ai);}
   const codes=row.issues.map(issue=>issue.code).filter(code=>!['inspection-limit','remesh-failed'].includes(code));
   if(onTrace&&meshes.has(row.id)&&codes.length){
    const trace=document.createElement('button');trace.type='button';trace.dataset.stlHistory=row.id;trace.textContent='形状異常を履歴で探す';
    trace.onclick=()=>{close();onTrace({target:row.id,mode:'stl',codes});};item.append(trace);
   }
   if(row.segmentsTruncated){const hint=document.createElement('small');hint.textContent='赤線は一部を表示しています。件数は検査した全体です。';item.append(hint);}}q('results').append(item);}
 }
 q('clear').onclick=clear;q('close').onclick=close;q('cancel').onclick=()=>{revision++;kernel.reset();busy=false;clear();q('cancel').hidden=true;q('status').textContent='検査を中止しました。STLは保存していません。';};
 const style=document.createElement('style');style.textContent='#stl-inspection-panel{z-index:210;width:min(390px,calc(100vw - 32px))}.stl-inspection-row{padding:9px 0;border-top:1px solid #cad9e0}.stl-inspection-row p{margin:5px 0}.stl-inspection-row small{display:block;color:#5a7380}';document.head.append(style);
 return {kernel,close,current,begin(features){close();original=features;visible=visibility();busy=true;active=true;owner=[...document.querySelectorAll('dialog[open]')].at(-1)||null;(owner||host.parentElement).append(panel);panel.hidden=!!owner;q('cancel').hidden=false;q('results').replaceChildren();q('status').textContent='STL出力用の面を作成し、検査しています…';return revision;},progress(token,p){if(current(token)&&busy)q('status').textContent=p.stage;},result,error(token,error){kernel.releaseIfIdle();if(!current(token))return;busy=false;q('cancel').hidden=true;if(error.code!=='stl-inspection')q('status').textContent='保存できませんでした：'+error.message;},sync(){if(active&&(original!==getFeatures()||visible!==visibility()||owner&&!owner.open))close();}};
}
