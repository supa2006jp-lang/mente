(function(){
  'use strict';
  const P=MaintenanceApp.prototype;
  // Search literal text only. Indexes must stay in UTF-16, just like the
  // textarea selection and the stored per-character colour ranges.
  P.photoReplacement=function(text,find,to,runs=[],limit=120,ignoreCase=false){
    if(typeof text!=='string'||typeof find!=='string'||!find||typeof to!=='string')return;
    const re=new RegExp(find.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),ignoreCase?'giu':'gu');
    const hits=[...text.matchAll(re)];
    if(!hits.length)return;
    const n=hits.length,length=hits.reduce((k,h)=>k+to.length-h[0].length,text.length);
    if(length>limit)return {n,overflow:true,length};
    const colors=Array(text.length).fill('');
    for(const run of this.normalizeShiftPhotoCompareTextColorRuns(runs,text.length))
      colors.fill(run.color,run.start,run.end);
    let index=0,after='';
    const out=[];
    for(const {0:match,index:start} of hits){
      after+=text.slice(index,start)+to;
      for(let k=index;k<start;k++)out.push(colors[k]);
      for(let k=0;k<to.length;k++)out.push(colors[start+Math.min(k,match.length-1)]);
      index=start+match.length;
    }
    after+=text.slice(index);
    for(let k=index;k<text.length;k++)out.push(colors[k]);
    const next=[];
    for(let i=0;i<out.length;){
      let end=i+1;while(end<out.length&&out[end]===out[i])end++;
      if(out[i])next.push({start:i,end,color:out[i]});
      i=end;
    }
    return {after,n,runs:next,length};
  };
  const target=m=>['text','boxedText','callout'].includes(m.dataset.mode)&&m.dataset.numberLegend!=='1';
  function pagesFor(app,m){
    if(!app.supportsShiftPhotoComparePages(m))return {pages:[{text:m.dataset.text||'',textColorRuns:m.dataset.textColorRuns}],current:0};
    const pages=app.getShiftPhotoCompareMarkPagesFromDataset(m);
    const current=Math.max(0,Math.min(pages.length-1,Math.round(+m.dataset.currentPage||0)));
    pages[current]=app.getShiftPhotoCompareMarkPageContentFromDom(m);
    return {pages,current};
  }
  P.photoReplaceEditor=function(ui){
    const {app,node,body,row,wraps,global,selected,wrapOf,hint,primary,commit,stateOf,check,select,say,button}=ui;
    const areas=[...wraps,global].filter(Boolean);
    const all=areas.flatMap(w=>[...w.querySelectorAll(ui.markSelector)].filter(target));
    if(!all.length)return void hint(body,'写真に文字、枠付き文字または吹き出しを入れてから使います。');
    const fields=row(body);
    const textBox=(label,ph)=>{
      const f=node(node(fields,'label',label,'pa-field pw-query'),'input');
      Object.assign(f,{type:'text',placeholder:ph,maxLength:1000,autocomplete:'off',spellcheck:false});
      f.setAttribute('aria-label',label);f.oninput=search;return f;
    };
    const find=textBox('検索する文字','例　交換前'),to=textBox('置き換える文字','空欄なら削除');
    const filters=row(body);
    const scope=select(filters,'範囲',['すべての写真と共通レイヤー','選択中だけ',...areas.map(ui.photoName)]);
    scope.options[1].disabled=!selected.some(target);
    const type=select(filters,'文字の種類',['すべて','文字','枠付き文字','吹き出し']);
    const pages=check(filters,'全ページを含む',true),ignore=check(filters,'英字の大小を区別しない',false);
    const tools=row(body);
    button(tools,'すべて選択',()=>{excluded.clear();paint();},'replace-all');
    button(tools,'すべて外す',()=>{for(const j of jobs)excluded.add(j.key);paint();},'replace-none');
    const count=node(tools,'output',null,'pw-summary');
    const info=hint(body,'');
    const list=node(body,'div',null,'pw-list pw-matches');
    let jobs=[],excluded=new Set();
    const chosen=()=>jobs.filter(j=>!j.problem&&!excluded.has(j.key)&&j.before!==j.res.after);
    const apply=primary('選んだ文字を置換',()=>{
      if(apply.disabled)return;
      const changes=chosen(),map=new Map();
      for(const j of changes){
        const {m,index,res,before}=j;
        if(!m.isConnected||app.isShiftPhotoCompareMarkLocked(m))return search();
        if(!map.has(m))map.set(m,pagesFor(app,m));
        const state=map.get(m);
        if(state.pages[index]?.text!==before){search();return say('文字が変わりました。内容をもう一度確認してください。');}
        state.pages[index]={...state.pages[index],text:res.after,textColorRuns:res.runs};
        if(index===state.current)state.change=res;
      }
      const total=changes.reduce((n,j)=>n+j.res.n,0);
      commit(()=>{
        for(const [m,{pages,change}] of map){
          if(change){
            const oldFit=m.dataset.textFit;
            app.applyShiftPhotoCompareSettingsToMark(m,{text:change.after});
            if(oldFit)m.dataset.textFit=oldFit;
            m.dataset.textColorRuns=JSON.stringify(change.runs);
            m.dataset.hasPartialTextColor=change.runs.length?'1':'0';
            app.updateShiftPhotoCompareRichTextColorMirror(m);
          }
          if(app.supportsShiftPhotoComparePages(m))m.dataset.pages=JSON.stringify(pages);
        }
        // This command acts on the reviewed checklist, even when some of the
        // labels participate in ordinary cross-photo typing synchronization.
        for(const w of new Set([...map.keys()].map(wrapOf)))app.rememberPhotoRegistrationMarks(w);
        return [...map.keys()].map(stateOf);
      },map.size+'件の文字・吹き出しで '+total+'か所を置き換えました');
    },'replace-apply');
    function update(){
      const list=chosen(),total=list.reduce((n,j)=>n+j.res.n,0);
      apply.disabled=!list.length;
      count.textContent=jobs.length+'件中 '+list.length+'件を選択';
      say(!find.value?'検索する文字を入力してください。':!jobs.length?'一致する文字がありません。':
        list.length?total+'か所を'+(to.value?'置き換えます。':'削除します。')+'　一度に元に戻せます。':'変更する項目を選択してください。');
    }
    function paint(){
      list.replaceChildren();
      for(const j of jobs){
        const el=node(list,'label',null,'pw-match');
        const input=node(el,'input');input.type='checkbox';input.checked=!j.problem&&!excluded.has(j.key);
        input.disabled=!!j.problem;
        input.onchange=()=>{if(input.checked)excluded.delete(j.key);else excluded.add(j.key);update();};
        const box=node(el,'div');
        node(box,'strong',j.title+'　'+j.res.n+'か所');
        node(box,'span',j.before,'pw-before');
        if(j.problem)node(box,'small',j.problem);
        else node(box,'span','→ '+(j.res.after||'（空欄）'),'pw-after');
      }
      info.textContent='チェックした項目だけに反映します。'+
        (jobs.some(j=>j.m.dataset.copyGroup&&app.photoCopyParts(j.m.dataset).includes('t'))?'文字の連動先も、変更するときは一覧で選択してください。':'')+
        'ロック中・非表示・文字数上限を超える項目は変更しません。';
      update();
    }
    function search(){
      jobs=[];
      if(find.value)for(const [i,m] of all.entries()){
        if(+scope.value===1&&!selected.includes(m)||+scope.value>=2&&wrapOf(m)!==areas[+scope.value-2])continue;
        const filter=['','text','boxedText','callout'][+type.value];
        if(filter&&m.dataset.mode!==filter)continue;
        const d=m.dataset,limit=app.getShiftPhotoCompareMarkTextMaxLength(m),state=pagesFor(app,m);
        for(const [index,page] of state.pages.entries()){
          if(!pages.checked&&index!==state.current)continue;
          const before=page.text||'';
          const res=app.photoReplacement(before,find.value,to.value,page.textColorRuns,limit,ignore.checked);
          if(!res)continue;
          const problem=app.isShiftPhotoCompareMarkLocked(m)?'ロック中または非表示です。':res.overflow?
            '上限 '+limit+'文字を超えます（変更後 '+res.length+'文字）。':res.after===before?'変更はありません。':'';
          const title=ui.photoName(wrapOf(m))+'　'+(i+1)+' '+(d.layerName||ui.names[d.mode]||'文字')+
            (state.pages.length>1?'　'+(index+1)+'ページ目':'');
          jobs.push({m,index,before,res,title,problem,key:i+'-'+index});
        }
      }
      paint();
    }
    for(const f of [scope,type,pages,ignore])f.onchange=search;
    ui.keyboard(e=>{if(e.key==='Enter'&&e.target===find&&!e.isComposing){to.focus();return true;}return false;});
    search();
    if(!matchMedia('(pointer:coarse)').matches)requestAnimationFrame(()=>{if(find.isConnected)find.focus({preventScroll:true});});
  };
})();
