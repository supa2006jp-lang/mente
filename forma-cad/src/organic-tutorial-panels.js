import {sampleArt} from './organic-beginner.js';
import {courses} from './organic-tutorial-plan.js';
import {targetNames,targetRanges} from './organic-target-controls.js';
import {safe} from './organic-fields.js';
import {quickTools} from './organic-panels.js';

const btn=(id,title,attrs='')=>'<button type="button" data-tutor="'+id+'" '+attrs+'>'+title+'</button>';
const arrow='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
export function courseList(progress,stored){
 const count=courses.filter(c=>progress[c.id].finished).length;
 return '<div class="ot-welcome"><div>'+
 '<h2 id="ot-name" tabindex="-1">'+(count===courses.length?'3つの練習を終えました':'立体をさわって覚えよう')+'</h2>'+
 '<p>好きな練習を選べます。今のデザインや下書きは変わりません。</p></div>'+
 '<span class="ot-count">'+count+' / '+courses.length+' 完了</span></div>'+
 '<div class="ot-cards">'+courses.map((c,i)=>{
  const p=progress[c.id],resume=p.cursor>0&&p.cursor<c.steps.length;
  const label=resume?'続きから':p.finished?'もう一度練習':'始める';
  return '<section class="ot-card ot-'+c.id+'"><div class="ot-art">'+sampleArt[c.id]+
    '<small>'+(resume?'途中 '+p.cursor+' / '+c.steps.length:p.finished?'✓ 完了':'練習 '+(i+1))+'</small></div>'+
    '<div><span>'+c.time+'　・　'+c.steps.length+' ステップ</span><h3>'+c.name+'</h3><p>'+c.about+'</p></div>'+
    btn('start-'+c.id,label+arrow,'class="ot-go" aria-label="'+c.name+'を'+label+'"')+
    (resume?btn('restart-'+c.id,'最初からやり直す','class="ot-link"'):'')+
    (p.finished?btn('review-'+c.id,'練習した形を見る','class="ot-link"'):'')+'</section>';
 }).join('')+'</div><p class="ot-storage">'+(stored?'進み具合はこのブラウザに保存します。途中で閉じても、次の操作から練習できます。':'このブラウザでは進み具合を保存できません。閉じるまで練習できます。')+'</p>';
}
export const tutorialFrame='<header>'+btn('menu','‹　練習一覧','hidden')+
 '<strong>有機造形<span>　／　チュートリアル</span></strong>'+btn('close','×','aria-label="練習を閉じて編集に戻る" title="練習を閉じる"')+'</header>'+
 '<div class="ot-home"></div><div class="ot-practice" hidden><div class="ot-stage"><div class="ot-tools">'+
 '<div class="ot-views" role="group" aria-label="視点">'+[['iso','立体'],['front','正面'],['top','上面'],['side','右面']].map(([k,t])=>btn('view-'+k,t,'data-frame="'+k+'"')).join('')+'</div>'+
 '<div class="ot-undo" hidden>'+btn('undo','↶ ひとつ戻す')+btn('redo','↷ やり直す')+'</div></div>'+
 '<div class="ot-view"><div class="ot-marks" aria-hidden="true"><i hidden></i><i hidden></i></div>'+
 '<div class="ot-loading" role="status" hidden></div></div>'+
 '<div class="ot-legend"></div>'+quickTools()+'</div>'+
 '<div class="ot-right"><div class="ot-lesson"></div>'+
 '<footer>'+btn('back','前へ')+btn('next','次へ','class="ot-primary" disabled')+'</footer></div></div>'+
 '<div class="ot-confirm" hidden><section><h3></h3><p></p><div>'+btn('cancel','キャンセル')+btn('yes','続ける','class="ot-primary"')+'</div></section></div>';

const choices=(items,goal)=>'<div class="ot-grid">'+items.map(([id,label])=>btn(id,label,id===goal?'class="ot-aim"':'')).join('')+'</div>';
export function practiceAction(id,s,dims){
 switch(id){
  case 'sample':return '<div class="ot-samples">'+[['cub','こぐま'],['rabbit','うさぎ'],['cat','ねこ']].map(([k,label])=>
   btn('pick-'+k,sampleArt[k]+label,k==='rabbit'?'class="ot-aim"':'')).join('')+'</div>';
  case 'ears':return '<label>調整する部分<select class="ot-aim" data-tutor-field="part"><option value="">全体</option>'+
   Object.entries(targetNames(s)).map(([k,name])=>'<option value="'+k+'">'+name+'</option>').join('')+'</select></label>';
  case 'angle':{
   const [,title,v,min,max,step]=targetRanges(s,'ears').find(row=>row[0]==='ear-angle');
   return '<label class="ot-range"><span>'+title+'<output>'+v+'°</output></span><input aria-label="'+title+'" type="range" data-tutor-field="angle" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'"></label>';
  }
  case 'smile':return choices([['smile','笑顔'],['sleep','眠り顔'],['angry','怒り顔'],['neutral','ふつう']],'smile');
  case 'wave':return choices([['sit','座る'],['walk','歩く'],['wave','手を振る'],['raise','両手を上げる']],'wave');
  case 'stop':return btn('stop','ブラシを終了','class="ot-aim"');
  case 'height':return '<div class="ot-line"><label>高さを指定<input data-tutor-field="height" type="number" min=".01" step="any" inputmode="decimal" value="'+Number(dims[2].toFixed(1))+'">mm</label>'+btn('height','反映','class="ot-aim"')+'</div>';
  case 'lock':case 'mono':return '<label class="ot-check ot-aim"><input data-tutor-field="'+id+'" type="checkbox">'+(id==='lock'?'仕上がりの高さを固定':'単色印刷用に表情を凹凸にする')+'</label>';
  case 'check':return btn('check','まとめて診断','class="ot-aim"');
  case 'create':return btn('create','作成','class="ot-aim"');
  default:return '';
 }
}

export function lessonPanel(course,index,s,dims){
 const z=course.steps[index];
 return '<div class="ot-heading"><b>'+course.name+'</b><span>'+(index+1)+' / '+course.steps.length+'</span></div>'+
  '<div class="ot-meter" aria-hidden="true">'+course.steps.map((_,i)=>'<i class="'+(i<index?'ot-done':i===index?'ot-now':'')+'"></i>').join('')+'</div>'+
  '<h2 id="ot-name" tabindex="-1">'+z.title+'</h2><p class="ot-task">'+z.task+'</p>'+
  '<div class="ot-action">'+practiceAction(z.id,s,dims)+'</div>'+
  '<div class="ot-result" role="status" aria-live="polite" hidden></div>'+
  '<div class="ot-help">'+btn('hint','ヒント','aria-expanded="false"')+
   (!['check','create'].includes(z.id)?btn('demo','▷ お手本を見る'):'')+'</div><p class="ot-tip" hidden>'+z.hint+'</p>';
}

export function summaryPanel(course,dims,canUse){
 const next=courses[courses.indexOf(course)+1];
 return '<div class="ot-tag">✓　練習完了</div><h2 id="ot-name" tabindex="-1">'+course.name+'</h2>'+
  '<p class="ot-size">幅 × 奥行き × 高さ<br><strong>'+dims.map(n=>n.toFixed(1)).join(' × ')+' mm</strong></p>'+
  '<p>'+course.recap+'</p>'+
  (canUse?btn('use','この形で編集する','class="ot-primary"'):'<p class="ot-tip">この形を編集するには、新しく「有機造形」を開いて練習します。</p>')+
  (next?btn('start-'+next.id,'次の練習へ　'+next.name):btn('return','練習を閉じて戻る'))+
  btn('restart-'+course.id,'もう一度練習する','class="ot-link"')+
  '<p class="ot-storage">練習だけで終えるには、右上の × で元の編集画面に戻ります。</p>';
}

export function diagnosticRows(report){
 return '<div class="ot-scan">'+report.checks.map(c=>'<section'+(c.warn?' class="ot-warn"':'')+'><b>'+
  (c.warn?'△ ':'✓ ')+safe(c.name)+'</b><p>'+safe(c.text)+'</p></section>').join('')+
  '<p>ノズル '+report.nozzle+' mm ／ 積層 '+report.layerHeight+' mm の目安です。</p></div>';
}
