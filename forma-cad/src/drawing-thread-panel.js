import {aggregateThreads,drawingThreadParts,threadDisplaySettings,threadFamilies,threadModes,threadTableCSV,
 threadTableHead,threadTableRow,threadTimeouts,fastestDrawingSettings} from './drawing-thread-settings.js';
import {drawingPaperPoint} from './drawing-break.js';
import {escapeDrawingText as escape} from './drawing-dimensions.js';

const formats=Object.entries(threadModes).map(([key,name])=>'<option value="'+key+'">'+name+
 ({slanted:'（推奨）',parallel:'（高速）',draft:'（ねじ山省略）',exact:'（高精度）'}[key])+'</option>').join('');

export const threadPanelHTML=`<section id="drawing-threads" aria-label="ねじ表示" hidden>
 ${Object.entries(threadFamilies).map(([family,title])=>'<label class="thread-choice">'+title+
 '<select id="drawing-'+family+'-mode">'+formats+'</select></label>').join('')}
 <div class="thread-tools"><button type="button" id="drawing-thread-side">ねじ注記</button>
 <button type="button" id="drawing-thread-list-open" aria-expanded="false" aria-controls="drawing-thread-list">ねじ一覧</button></div>
 <div id="drawing-thread-list" hidden>
  <div id="drawing-thread-table"></div>
  <div class="thread-tools"><button type="button" id="drawing-thread-csv">CSV保存</button><button type="button" id="drawing-thread-pdf">一覧PDF保存</button></div>
 </div>
 <details id="drawing-thread-detail"><summary>部品ごとの表示・自動切替</summary>
  <label class="thread-choice">自動切替<select id="drawing-thread-timeout">
   ${threadTimeouts.map(s=>'<option value="'+s+'">'+(s?s+'秒後に平行簡略':'しない')+'</option>').join('')}
  </select></label>
  <small>実形状の計算が長引いたときに切り替えます。個別指定した部品はそのままです。</small>
  <div id="drawing-thread-parts"></div>
 </details>
 <button type="button" id="drawing-thread-warning" hidden></button>
 <div id="drawing-thread-message" role="status" hidden></div>
</section>`;

const displayHead=['種類','呼び','ピッチ','長さ','方向','数量'];
export function threadListPages(rows,name,unverified=0){
 const pages=[],count=24;
 const x=[15,42,79,111,143,174,195];
 const text=(x,y,label,size=3.2,anchor='middle')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="'+anchor+'">'+escape(label)+'</text>';
 for(let i=0;i<rows.length;i+=count){
  const content=[threadTableHead,...rows.slice(i,i+count).map(threadTableRow)];
  const bottom=39+content.length*9;
  const title=Array.from(name||'').slice(0,38).join('');
  let table='<rect width="210" height="297" fill="white"/><g fill="#163244" font-family="sans-serif">'+
   text(15,19,'ねじ一覧',6,'start')+text(195,19,(pages.length+1)+' / '+Math.ceil(rows.length/count),3.5,'end')+
   text(15,29,title,3.5,'start')+text(195,29,'合計 '+rows.reduce((n,r)=>n+r.count,0)+' か所',3.5,'end')+
   '<rect x="15" y="39" width="180" height="9" fill="#e4eef2"/>';
  for(const [row,cells] of content.entries()){
   table+='<path d="M 15 '+(39+row*9)+' h 180" stroke="#8aa2ae" stroke-width=".18"/>';
   cells.forEach((s,j)=>{table+=text((x[j]+x[j+1])/2,45+row*9,s);});
  }
  for(const col of x)table+='<path d="M '+col+' 39 V '+bottom+'" stroke="#8aa2ae" stroke-width=".18"/>';
  table+='<path d="M 15 '+bottom+' h 180" stroke="#8aa2ae" stroke-width=".18"/>';
  table+=text(15,276,'長さはねじ加工の範囲です。貫通するねじ穴は両側を合わせて１か所として集計します。',3,'start');
  if(unverified)table+=text(15,283,'要確認　'+unverified+' 部品に未確認の加工があります。確認できたねじだけを集計しています。',3,'start');
  pages.push({width:210,height:297,svg:'<svg xmlns="http://www.w3.org/2000/svg" width="210mm" height="297mm" viewBox="0 0 210 297">'+table+'</g></svg>'});
 }
 return pages;
}

function highlight(svg,layout,views,id){
 if(!svg)return;
 svg.querySelector('[data-thread-highlight]')?.remove();
 if(!id)return;
 const layer=document.createElementNS(svg.namespaceURI,'g');
 layer.setAttribute('pointer-events','none');layer.setAttribute('data-thread-highlight','true');
 for(const [name,frame] of Object.entries(layout)){
  for(const region of views[name]?.threadRegions??[]){
   if(region.bodyId!==id)continue;
   const [x1,y1,x2,y2]=region.box;
   const a=drawingPaperPoint(frame,[x1,y1]),b=drawingPaperPoint(frame,[x2,y2]);
   const item=document.createElementNS(svg.namespaceURI,'rect');
   const attrs={x:a[0]-.8,y:a[1]-.8,width:Math.max(.1,b[0]-a[0])+1.6,height:Math.max(.1,b[1]-a[1])+1.6,
    rx:.8,fill:'#ffb427','fill-opacity':.18,stroke:'#ce6000','stroke-width':.55};
   for(const [key,value] of Object.entries(attrs))item.setAttribute(key,value);
   layer.append(item);
  }
 }
 if(layer.childElementCount)svg.append(layer);
 return !!layer.childElementCount;
}

export function installThreadPanel(dialog,{change,annotate,download,pdf,stem,name,status}){
 const field=id=>dialog.querySelector('#drawing-'+id);
 const host=field('threads'),choices=Object.keys(threadFamilies).map(key=>[key,field(key+'-mode')]);
 const list=field('thread-list'),toggle=field('thread-list-open'),parts=field('thread-parts');
 const message=field('thread-message'),warn=field('thread-warning'),timeout=field('thread-timeout');
 let settings=threadDisplaySettings(),all=[],active=[],focus=null,rows=[],unverified=0,geometry,paper,progress={};
 let listKey='',partKey='',printing=false;
 function notice(text){message.textContent=text||'';message.hidden=!text;}
 function restore(o){
  settings=threadDisplaySettings(o);
  focus=null;progress={};notice('');
  for(const [key,select] of choices)select.value=settings[key];
  timeout.value=String(settings.timeout);
 }
 function setup(features,ids){
  all=drawingThreadParts(features,ids);
  list.hidden=true;toggle.setAttribute('aria-expanded','false');
  field('thread-detail').open=false;
  partKey=listKey='';
 }
 const current=ids=>all.filter(part=>ids.includes(part.id));
 function options(){
  if(!all.length)return {};
  const result={threadDisplay:structuredClone(settings)};
  if(all.some(p=>p.families.includes('metric')))result.simplifyMetricThreads=settings.metric!=='exact';
  if(all.some(p=>p.families.includes('pipe')))result.simplifyPipeThreads=settings.pipe!=='exact';
  return result;
 }
 function refreshParts(busy){
  const records=geometry?.threadParts??progress.threadParts??[];
  const summary=geometry?.threads??progress.threadSummary??[];
  const byId=new Map(records.map(p=>[p.id,p])),byPart=new Map();
  const details=active.map(p=>byId.get(p.id)??p);
  for(const thread of summary){
   if(!byPart.has(thread.bodyId))byPart.set(thread.bodyId,[]);
   byPart.get(thread.bodyId).push(thread);
  }
  const failures=details.filter(p=>p.reason);
  warn.hidden=!failures.length;
  warn.textContent='要確認 '+failures.length+' 部品　理由と場所を確認';
  unverified=failures.filter(p=>p.incomplete&&(!p.known||(byPart.get(p.id)?.length??0)<p.known)).length;
  const key=JSON.stringify([details,settings.bodies,busy,!!geometry,!!paper,focus,summary.map(t=>[t.bodyId,t.mode,t.length,t.pitch])]);
  if(key===partKey)return;
  partKey=key;
  const repeated=new Set(),names=new Set();
  for(const p of details){if(names.has(p.name))repeated.add(p.name);names.add(p.name);}
  const load=p=>(byPart.get(p.id)??[]).filter(t=>t.mode==='exact').reduce((n,t)=>n+t.length/t.pitch,0);
  const largest=Math.max(0,...details.map(load));
  parts.innerHTML=details.map((p,i)=>{
   const threads=byPart.get(p.id)??[];
   const turns=threads.reduce((s,t)=>s+t.length/t.pitch,0);
   const counts=turns?'約'+Number(turns.toFixed(1))+'巻き':'';
   const heavy=details.length>1&&largest>0&&load(p)===largest;
   const pinned=settings.bodies.find(b=>b.id===p.id);
   const disabled=busy&&(!!geometry||pinned?.mode!=='exact');
   const state=[...new Set(threads.map(t=>threadModes[t.mode]))].join('・');
   const title=(repeated.has(p.name)?(i+1)+'　':'')+p.name;
   return '<div class="thread-part"'+(p.reason?' data-issue="true"':'')+'><div><strong>'+escape(title)+'</strong>'+
    '<button type="button" data-thread-find="'+i+'" aria-pressed="'+(focus===p.id)+'" '+(busy||!paper?'disabled':'')+'>'+(focus===p.id?'解除':'場所')+'</button></div>'+
    (p.families.length?'<select aria-label="'+escape(title)+'のねじ表示" data-thread-choice="'+i+'" '+(disabled?'disabled':'')+'><option value="">全体の設定に従う</option>'+formats+'</select>':'')+
    (state?'<small>'+state+'　'+counts+'</small>':'')+
    (heavy?'<small class="thread-problem">実形状の巻き数が最多です。'+(p.reason?'':'計算が長いときはここを簡略化してください。')+'</small>':'')+
    (p.reason&&p.facets?'<small>元の形状の三角形数 '+p.facets.toLocaleString('ja-JP')+'</small>':'')+
    (p.reason?'<small class="thread-problem">'+escape(p.reason)+'</small>':'')+'</div>';
  }).join('');
  for(const choice of parts.querySelectorAll('[data-thread-choice]')){
   const id=active[Number(choice.dataset.threadChoice)].id;
   choice.value=settings.bodies.find(b=>b.id===id)?.mode??'';
  }
 }
 function refreshList(ready){
  const key=JSON.stringify([rows,unverified,ready]);
  if(key!==listKey){
   listKey=key;
   toggle.textContent=ready?'ねじ一覧（'+rows.reduce((n,r)=>n+r.count,0)+'）':'ねじ一覧';
   const cells=(values,tag)=>'<tr>'+values.map(v=>'<'+tag+'>'+escape(v)+'</'+tag+'>').join('')+'</tr>';
   field('thread-table').innerHTML=(rows.length?'<small>ピッチ・長さの単位は mm</small><div class="thread-rows"><table><thead>'+
    cells(displayHead,'th')+'</thead><tbody>'+rows.map(r=>cells(threadTableRow(r),'td')).join('')+'</tbody></table></div>':
    '<small>'+(ready?'集計できるねじはありません。':'計算中です。')+'</small>')+
    (unverified?'<small class="thread-problem">確認できたねじだけを集計しています。</small>':'');
  }
  field('thread-csv').disabled=field('thread-pdf').disabled=!rows.length||!ready||printing;
 }
 function show(){
  return highlight(field('preview').querySelector('svg'),paper?.layout,geometry?.views,focus);
 }
 function sync(ids,data,sheet,busy,canAnnotate){
  active=current(ids);
  host.hidden=!active.length;
  if(host.hidden)return;
  const ready=!!sheet&&!!data&&!busy;
  if(geometry!==data)rows=aggregateThreads(data?.threads);
  geometry=data;paper=sheet;
  if(!active.some(p=>p.id===focus))focus=null;
  for(const [key,select] of choices){
   select.parentElement.hidden=!active.some(p=>p.families.includes(key));
   select.disabled=busy&&(!!data||select.value!=='exact');
  }
  timeout.disabled=busy;
  field('thread-side').disabled=!canAnnotate;
  refreshParts(busy);refreshList(ready);
  if(ready&&focus)show();
 }

 function edited(){notice('');progress={};change();}
 for(const [key,select] of choices)select.onchange=()=>{settings[key]=select.value;edited();};
 timeout.onchange=()=>{settings.timeout=Number(timeout.value);change(true);};
 parts.onchange=e=>{
  const index=e.target.dataset.threadChoice;if(index==null)return;
  const id=active[Number(index)].id,mode=e.target.value;
  settings.bodies=settings.bodies.filter(b=>b.id!==id);
  if(mode)settings.bodies.push({id,mode});
  edited();
 };
 parts.onclick=e=>{
  const index=e.target.dataset.threadFind;if(index==null)return;
  const part=active[Number(index)];
  focus=focus===part.id?null:part.id;
  const shown=show();
  refreshParts(false);
  status(!focus?'部品の強調を解除しました。':shown?part.name+' の位置をオレンジで表示中です。':'表示中の図にこの部品の位置を示せません。');
 };
 warn.onclick=()=>{
  field('thread-detail').open=true;
  parts.querySelector('[data-issue]')?.scrollIntoView({block:'nearest'});
 };
 field('thread-side').onclick=annotate;
 toggle.onclick=()=>{list.hidden=!list.hidden;toggle.setAttribute('aria-expanded',String(!list.hidden));};
 field('thread-csv').onclick=()=>download(threadTableCSV(rows),stem()+'-ねじ一覧.csv','text/csv;charset=utf-8');
 field('thread-pdf').onclick=async()=>{
  if(!paper||printing||!rows.length)return;
  const file=stem()+'-ねじ一覧.pdf',pages=threadListPages(rows,name()||stem(),unverified);
  try{
   printing=true;refreshList(true);
   download(await pdf(pages),file,'application/pdf');
  }catch(error){status('ねじ一覧のPDFを保存できません。'+error.message);}
  finally{printing=false;refreshList(!!geometry&&!!paper);}
 };
 function switchSlow(ids){
  const next=fastestDrawingSettings(settings,current(ids));
  if(!next)return false;
  settings=next;
  for(const [key,select] of choices){select.value=next[key];select.disabled=true;}
  notice('計算が'+next.timeout+'秒を超えたので、全体の実形状を平行簡略に切り替えました。');
  return true;
 }
 function report({threadParts,threadSummary}){progress={threadParts,threadSummary};refreshParts(true);}
 return {setup,restore,sync,options,current,switchSlow,report,
  canSwitch:ids=>!!fastestDrawingSettings(settings,current(ids)),
  forWorker:()=>structuredClone(settings),start:()=>{progress={};}};
}
