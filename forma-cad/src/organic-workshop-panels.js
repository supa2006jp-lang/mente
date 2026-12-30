import {groups,challenges,bounds} from './organic-workshop-plan.js';
import {safe} from './organic-fields.js';
import {sampleArt} from './organic-beginner.js';

const button=(key,title,attr='')=>'<button type="button" data-ws="'+key+'" '+attr+'>'+title+'</button>';
const disabled=ok=>ok?'':'disabled';
const option=(key,value,text)=>'<option value="'+value+'" '+(key===value?'selected':'')+'>'+text+'</option>';
const field=(k,title,list,v)=>'<label>'+title+'<select data-ws-field="'+k+'">'+
 list.map(([id,label])=>option(v,id,label)).join('')+'</select></label>';
const slider=(k,label,v,unit='mm')=>'<label class="ow-range"><span>'+label+
 '<output>'+v+' '+unit+'</output></span><input type="range" data-ws-field="'+k+'" aria-label="'+label+'" min="'+bounds[k][0]+'" max="'+bounds[k][1]+
 '" step="1" value="'+v+'" data-unit="'+unit+'"></label>';
const add=(k,title,v,enabled=true)=>button('add-'+k,(v?'✓　':'＋　')+title,disabled(enabled&&!v));
const mm=n=>Math.round(n*10)/10;
export function courseNav(group){
 return '<div class="ow-choices" role="group" aria-label="練習の種類">'+Object.entries(groups).map(([k,label])=>
  button('group-'+k,label,'aria-pressed="'+(k===group)+'"')).join('')+'</div>';
}
const intros={free:'完成の条件を見て、好きな順番で。ヒントは必要なときだけ開けます。',
 build:'線や球を組み合わせて、自分の形を作ります。',repair:'失敗した見本を直して、印刷前に確認するポイントを覚えます。'};
export function workshopList(group,book,stored){
 const list=challenges.filter(c=>c.group===group);
 return '<div class="ot-welcome"><div><h2 id="ot-name" tabindex="-1">'+groups[group]+'</h2>'+
 '<p>'+intros[group]+'</p></div><span class="ot-count">'+list.filter(c=>book[c.id]?.passed).length+' / '+list.length+' 完了</span></div>'+
 courseNav(group)+'<div class="ot-cards">'+list.map((c,i)=>{
  const record=book[c.id],label=record?(record.done?'練習した形を開く':'続きから'):'始める';
  return '<section class="ot-card ot-'+c.art+'"><div class="ot-art">'+sampleArt[c.art]+
    '<small>'+(record?.passed?'✓ 完了':record?'途中':groups[group]+' '+(i+1))+'</small></div>'+
    '<div><span>'+({free:'目標をクリア',build:'形を作る',repair:'修正と確認'}[group])+'</span><h3>'+c.title+'</h3><p>'+c.about+'</p></div>'+
    button('start-'+c.id,label+'　→','class="ot-go" aria-label="'+c.title+'を'+label+'"')+
    (record?.completed&&!record.done?button('replay-'+c.id,'前に完成した形を見る','class="ot-link"'):'')+'</section>';
 }).join('')+'</div><p class="ot-storage">'+(stored?'途中の形もこのブラウザに記録します。':'このブラウザでは進み具合を保存できません。')+
  ' 「この形で編集」を選ぶまで作業中のデザインは変わりません。</p>';
}
function controls(c,v,m){
 const pose=()=>field('pose','ポーズ',[['stand','元の姿勢'],['wave',c.id==='welcome'?'翼を振る':'手を振る'],['raise',c.id==='welcome'?'両翼を上げる':'両手を上げる'],['sit','座る'],['walk','歩く']],v.pose);
 switch(c.id){
  case 'greet':return field('face','表情',[['neutral','ふつう'],['smile','笑顔'],['angry','怒り顔'],['sleep','眠り顔']],v.face)+pose()+
   '<div class="ow-size"><label>高さ (mm)<input type="number" data-ws-height min="20" max="160" step="0.1" value="'+(v.height||mm(m.dims[2]))+'"></label>'+button('size','反映')+'</div>';
  case 'listen':return pose()+slider('left','正面で左の耳',v.left,'°')+slider('right','正面で右の耳',v.right,'°');
  case 'welcome':return pose()+slider('belly','おなかの丸み',v.belly,'%')+field('shape','台座',[['none','なし'],['round','円形'],['oval','楕円形']],v.shape);
  case 'bear':return add('ball','球を置く',v.ball)+add('ears','丸い耳をつける',v.ears,v.ball)+
   (v.ears?slider('earSize','耳の直径',v.earSize):'')+add('face','目と鼻をつける',v.face,v.ball)+(v.face?slider('spacing','目の間隔',v.spacing):'');
  case 'curve':return (v.path.length?button('draw','線を描き直す'):'<p>枠内をドラッグして、しっぽの根元から先へ線を描いてください。</p>')+
   button('example','見本の曲線を使う')+(v.path.length?slider('root','根元の直径',v.root)+slider('tip','先の直径',v.tip):'');
  case 'handle':return add('axis','中心の軸を作る',v.axis)+(v.axis?slider('length','中心線の幅',v.length)+slider('diameter','中央の太さ',v.diameter)+
   slider('lip','両端の直径に足す量',v.lip)+slider('arch','中央の反り',v.arch):'');
  case 'eye':return slider('gap','右目と顔のすき間',v.gap);
  case 'ear':return slider('depth','左耳の奥行き',v.depth);
  case 'feet':return button('level',v.level?'✓　両足をそろえました':'両足をそろえる',disabled(!v.level))+
   (v.level?slider('spread','足の開き',v.spread,'%'):'');
 }
}

export function exerciseHTML(c,v,m,hint,canReturn){
 const n=m.rows.filter(a=>a.good).length;
 const confirm=m.pass?c.group==='repair'?'修正できました':'できました！':c.group==='repair'?'直してみましょう':c.group==='build'?'作る手順':'完成の条件';
 return '<div class="ow-kicker"><b>'+groups[c.group]+'</b>'+button('reset','最初から')+'</div><h2 id="ot-name" tabindex="-1">'+c.title+'</h2>'+
 '<div class="ow-report" role="status" data-cleared="'+m.pass+'"><b>'+confirm+'　'+n+' / '+m.rows.length+'</b>'+
 m.rows.map(r=>'<div data-good="'+r.good+'"><i>'+(r.good?'✓':'○')+'</i><div>'+safe(r.title)+'<small>'+safe(r.detail)+'</small></div></div>').join('')+'</div>'+
 '<div class="ow-fields">'+controls(c,v,m)+'</div><div class="ow-help">'+button('hint',hint?'ヒントを閉じる':'ヒントを見る','aria-expanded="'+hint+'"')+
 (m.mesh?button('check','もう一度確認'):'')+'</div>'+
 '<p class="ow-hint" '+(hint?'':'hidden')+'>'+c.hint+'</p>'+
 '<p class="ow-error" role="alert" hidden></p>'+
 (m.pass?'<div class="ow-done">'+(canReturn?button('use','この形で編集','class="ot-primary"'):'')+button('next','次の練習へ →')+'</div>':'')+
 '<p class="ot-storage"></p>';
}
export const drawPad='<div class="ow-pad" hidden><svg viewBox="0 0 600 360" aria-label="しっぽの中心線を描く枠" role="img">'+
 '<rect x="10" y="10" width="580" height="340" rx="14"/><path d="M60 240 C160 90 250 240 390 225 S545 104 495 62" />'+
 '<text x="300" y="320" text-anchor="middle">なぞっても、自由に描いても OK</text><polyline fill="none" points=""/></svg></div>';
export const emptyTip='<div class="ow-empty" hidden><span></span></div>';
