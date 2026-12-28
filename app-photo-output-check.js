(function(){
  'use strict';
  const P=MaintenanceApp.prototype;
  const ink=new Set(['text','boxedText','callout','number','dimension']);
  const lines=new Set(['freehand','polyline','arrow','circle','rect','triangle','xmark']);
  const rgb=s=>typeof s==='string'&&/^#[a-f0-9]{6}$/i.test(s)?[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)):null;
  const lum=v=>v.reduce((a,x,i)=>a+[.2126,.7152,.0722][i]*((x/=255)<=.04045?x/12.92:((x+.055)/1.055)**2.4),0);
  const ratio=(x,y)=>(Math.max(x,y)+.05)/(Math.min(x,y)+.05);
  const baseline=(m,d)=>{
    const size=+d.size||56;
    if(d.mode==='text')return Math.max(12,size*.48*(+d.textScale||1));
    if(d.mode==='number')return Math.max(12,size*.62);
    if(d.mode==='dimension')return Math.max(12,size*.28);
    const f=m.querySelector('.shift-photo-callout-text,.shift-photo-boxed-text-editor');
    return f?parseFloat(getComputedStyle(f).fontSize)||0:0;
  };
  P.photoReadability=function(color,samples,outline){
    const fg=rgb(color),edge=rgb(outline);
    if(!fg||!samples?.length)return;
    const background=samples.map(lum).sort((a,b)=>a-b),median=background[Math.floor(background.length/2)];
    const level=lum(fg),border=edge&&lum(edge);
    const contrast=background.map(bg=>Math.max(ratio(level,bg),edge?Math.min(ratio(level,border),ratio(border,bg)):1)).sort((a,b)=>a-b);
    const recommended=ratio(0,median)>=ratio(1,median)?'#111111':'#ffffff';
    return {ratio:contrast[Math.floor(contrast.length/2)],recommended};
  };
  P.photoOutside=function(b,r){
    const x1=r.x,x2=x1+r.width,y1=r.y,y2=y1+r.height;
    const edges=[['左',x1-b.left],['右',b.right-x2],['上',y1-b.top],['下',b.bottom-y2]].filter(p=>p[1]>1.2);
    if(!edges.length)return;
    const fits=b.right-b.left<r.width-2&&b.bottom-b.top<r.height-2;
    return {sides:edges.map(q=>q[0]).join('・'),amount:Math.ceil(Math.max(...edges.map(q=>q[1]))),fits,
      dx:Math.max(x1+1-b.left,0)+Math.min(x2-1-b.right,0),
      dy:Math.max(y1+1-b.top,0)+Math.min(y2-1-b.bottom,0)};
  };
  // The window moves to the paper but its magnification source stays on the photo.
  P.photoCheckArea=function(photo,margin,d){
    const slot=this.photoMarginSlot(d);
    if(slot&&!d.lensZoom&&margin?.[slot.side])return this.photoMarginArea(photo,slot.side,margin[slot.side]);
    return margin&&!d.lensZoom?this.photoMarginFrame(photo,margin):photo;
  };
  const rectOf=(app,m,b)=>{
    const r=app.getShiftPhotoCompareMarkVisualRect(m);
    const result={left:r.left-b.left,top:r.top-b.top,right:r.right-b.left,bottom:r.bottom-b.top};
    if(m.dataset.dimRise)for(const el of m.querySelectorAll('.shift-photo-dimension-extension')){
      const q=el.getBoundingClientRect();
      result.left=Math.min(result.left,q.left-b.left);result.right=Math.max(result.right,q.right-b.left);
      result.top=Math.min(result.top,q.top-b.top);result.bottom=Math.max(result.bottom,q.bottom-b.top);
    }
    return result;
  };

  // Take background samples only from the masked review renderer. A failed
  // canvas read leaves geometry and font checks available.
  async function sampler(scene){
    const r=scene.appFrame||scene.photo;
    const blank=scene.marks.filter(m=>ink.has(m.dataset.mode)||lines.has(m.dataset.mode)&&m.dataset.fillWithBorder!=='1'&&!m.dataset.lensZoom);
    const pad=await scene.render(r,new Map(blank.map(m=>[m,null])),false,{paper:scene.margin?.color,hideGuides:true});
    try{
      const w=pad.width,h=pad.height,data=pad.getContext('2d').getImageData(0,0,w,h).data;
      return ([x,y])=>{
        const i=Math.floor((x-r.x)*w/r.width),j=Math.floor((y-r.y)*h/r.height);
        if(i<0||j<0||i>=w||j>=h)return;
        if(scene.masks.some(box=>{
          const c=Math.cos(box.angle),s=Math.sin(box.angle),dx=x-box.x,dy=y-box.y;
          return Math.abs(dx*c+dy*s)<=box.w/2+3&&Math.abs(dy*c-dx*s)<=box.h/2+3;
        }))return;
        const k=4*(j*w+i);return [data[k],data[k+1],data[k+2]];
      };
    }finally{pad.width=pad.height=1;}
  }
  function contrast(app,m,box,scene,sample){
    const d=m.dataset,text=ink.has(d.mode),label=d.mode==='callout'||d.mode==='boxedText';
    if((!text&&!lines.has(d.mode))||d.lensZoom||d.highlighter||d.textEffect||d.wallpaperSrc||d.fillSvgSrc)return;
    let color=label?d.textColor||d.color:d.color;
    let background;
    if(label)background=rgb(d.fillColor);
    if(d.mode==='dimension')background=[255,255,255];
    const xs=[],cx=(box.left+box.right)/2,cy=(box.top+box.bottom)/2;
    if(background)xs.push(background);
    else if(sample){
      let points=[];
      if(['polyline','freehand','arrow'].includes(d.mode)){
        points=app.photoPathStations(app.photoLinePixels(m,scene.bounds),{count:13}).map(p=>[p.x,p.y]);
      }else if(['circle','triangle','rect'].includes(d.mode)){
        const shape=app.photoMaskGeometry(m,scene.projection);
        const [x,y]=[shape.x,shape.y],c=Math.cos(shape.angle),s=Math.sin(shape.angle);
        const sign=d.fillWithBorder==='1'?1:0;
        const w=shape.w/2+sign*(+d.size*.06*(+d.stroke||1)+6),h=shape.h/2+sign*(+d.size*.06*(+d.stroke||1)+6);
        const contour=d.mode==='circle'?Array.from({length:20},(_,i)=>[Math.cos(i*Math.PI/10),Math.sin(i*Math.PI/10)]):
          d.mode==='triangle'?[[0,-1],[-1,1],[1,1]]:[[-1,-1],[1,-1],[1,1],[-1,1]];
        const path=contour.map(([u,v])=>[x+c*u*w-s*v*h,y+s*u*w+c*v*h]);
        points=app.photoPathStations(path.concat([path[0]]),{count:18}).map(p=>[p.x,p.y]);
      }else{
        for(let j=-1;j<=1;j++)for(let i=-2;i<=2;i++)
          points.push([cx+(box.right-box.left)*.17*i,cy+(box.bottom-box.top)*.21*j]);
      }
      for(const p of points){const q=sample(p);if(q)xs.push(q);}
      if(xs.length<3)return;
    }
    const edge=d.outline!=='0'&&!label&&d.mode!=='dimension'?(d.outerOutlineColor||'#ffffff'):'';
    const result=app.photoReadability(color,xs,edge);
    if(result&&result.ratio<(text?3:1.9))return result;
  }
  P.photoOutputCheckEditor=function(ui){
    const {app,selected,wraps,global,body,row,select,node,button,hint,commit,stateOf,close,say}=ui;
    const areas=[...wraps,global].filter(Boolean);
    const bar=row(body),scope=select(bar,'点検範囲',['すべての写真と共通レイヤー','選択中だけ',...areas.map(ui.photoName)]);
    scope.options[1].disabled=!selected.length;
    const min=app.photoNumericField(ui,bar,'文字サイズの目安 px',16,8,80);
    const bg=ui.check(bar,'背景との明暗差',true);
    button(bar,'再チェック',run,'check-again');
    const summary=node(body,'output',null,'pw-summary');
    hint(body,'現在の表示サイズで、文字の小ささ・写真からのはみ出し・背景との明暗差を確認します。明暗差は代表点での目安です。保存には影響しません。');
    const batch=row(body);
    const enlarge=ui.check(batch,'小さい文字を拡大',true),recolor=ui.check(batch,'読みやすい色に変更',true);
    const move=ui.check(batch,'はみ出しを内側へ移動',false);
    const fields={'check-enlarge':enlarge,'check-color':recolor,'check-inside':move};
    const runBatch=button(batch,'一括修正',()=>{
      const ready=plan();
      if(!ready.length||ready.some(q=>!q.m.isConnected||app.isShiftPhotoCompareMarkLocked(q.m)))return run();
      commit(()=>ready.map(({m,fixes})=>{
        for(const [,,action] of fixes)action();
        return stateOf(m);
      }),ready.length+'件の図形を修正しました。元に戻すとまとめて取り消せます。');
    },'check-batch');
    let candidates=[];
    function plan(){
      return candidates.filter(q=>!app.isShiftPhotoCompareMarkLocked(q.m)&&q.include?.checked)
        .map(q=>({...q,fixes:q.fixes.filter(f=>fields[f[1]]?.checked)})).filter(q=>q.fixes.length);
    }
    function update(){
      const n=plan().length;
      runBatch.disabled=!n;runBatch.textContent=n?n+'件を一括修正':'一括修正';
    }
    for(const field of Object.values(fields))field.onchange=update;
    hint(body,'種類と図形を選んで一括修正できます。ロック中の図形や連動中の図形は対象外です。');
    const list=node(body,'div',null,'pw-list pw-issues');
    ui.primary('編集に戻る',close,'check-close');
    let token=0;
    function show(issue){
      const {m,index,problems,fixes}=issue;
      const card=node(list,'article',null,'pw-card');
      const text=node(card,'div');
      node(text,'h4',app.photoWorkshopName(ui,m,index));
      for(const [type,message] of problems){
        const el=node(text,'p');node(el,'strong',type+'　');el.append(message);
      }
      if(app.isShiftPhotoCompareMarkLocked(m)){
        node(text,'p','ロックを解除すると編集できます。');return;
      }
      const bar=row(card);
      if(fixes.length){
        issue.include=ui.check(bar,'一括対象',true);
        issue.include.onchange=update;
      }
      if(m.dataset.connector&&m.dataset.connectionBlocked)button(bar,'経路を修正',()=>{
        ui.context.repairConnector=m;ui.render('connector');
      },'check-route');
      button(bar,'選択して調整',()=>{
        if(!m.isConnected)return run();
        close();app.photoSelectExact([m]);m.scrollIntoView({block:'nearest',inline:'nearest'});
      },'check-select');
      for(const [label,name,action] of fixes)button(bar,label,()=>{
        if(!m.isConnected||app.isShiftPhotoCompareMarkLocked(m))return run();
        commit(()=>{action();return [stateOf(m)];},label+'を適用しました。',true);
      },name);
    }
    function examine(m,index,scene,sample){
      const b=scene.bounds,d=m.dataset,box=rectOf(app,m,b),problems=[],fixes=[];
      const linked=d.copyGroup||d.editLink||d.connector||d.leaderFor||d.leaderId||d.groupId||d.pairId||d.penParent||d.regionComment==='1'||d.arrowTarget;
      const limit=app.photoCheckArea(scene.photo,scene.margin,d);
      const band=!!(scene.margin&&app.photoMarginSlot(d)&&!d.lensZoom);
      const outside=app.photoOutside(box,limit);
      if(outside){
        problems.push(['はみ出し',outside.sides+'に約 '+outside.amount+' px。'+(outside.fits?(band?'説明欄の内側へ移動してください。':scene.margin?'用紙の内側へ移動してください。':'写真の内側へ移動してください。'):'図形を縮小してください。')]);
        if(!linked&&outside.fits&&!app.photoPartFixed(m,'p')&&!d.dimRise&&!d.measureKind&&!d.lensZoom&&!d.anchorPhotoIndex)
          fixes.push(['内側へ移動','check-inside',()=>{
            if(app.isShiftPhotoComparePointPathMode(d.mode)){
              const pts=app.parseShiftPhotoCompareFreehandPoints(d.points);
              app.updateShiftPhotoCompareFreehandMark(m,pts.map(p=>({x:p.x+outside.dx*100/b.width,y:p.y+outside.dy*100/b.height})));
              delete d.freehandSourcePoints;
            }else{
              m.style.left=parseFloat(m.style.left)+outside.dx*100/b.width+'%';
              m.style.top=parseFloat(m.style.top)+outside.dy*100/b.height+'%';
            }
          }]);
      }
      const size=ink.has(d.mode)&&d.text?.trim()?baseline(m,d):0,goal=clampSize();
      if(size&&size<goal-.05){
        problems.push(['小さい文字','約 '+Number(size.toFixed(1))+' px。'+goal+' px 以上に拡大するか文を短くしてください。']);
        if(!outside&&!linked&&!app.photoPartFixed(m,'s')&&['text','number'].includes(d.mode)){
          const scale=d.mode==='number'?.62:.48*(+d.textScale||1);
          const n=Math.ceil(goal/scale);
          const factor=n/+d.size,ax=parseFloat(m.style.left)*b.width/100,ay=parseFloat(m.style.top)*b.height/100;
          const next={left:ax+factor*(box.left-ax),right:ax+factor*(box.right-ax),
            top:ay+factor*(box.top-ay),bottom:ay+factor*(box.bottom-ay)};
          if(n<=app.getShiftPhotoCompareMarkSizeMax(d.mode)&&factor>1&&!app.photoOutside(next,limit))fixes.push(['文字を拡大','check-enlarge',()=>app.applyShiftPhotoCompareSettingsToMark(m,{size:n})]);
        }
      }
      const low=bg.checked&&contrast(app,m,box,scene,sample);
      if(low){
        const light=low.recommended==='#ffffff';
        problems.push(['背景と同化','明暗比 約 '+low.ratio.toFixed(1)+' 対 1。'+(light?'白':'黒')+'にするか、縁の色を変更してください。']);
        if(!linked&&!d.measureKind&&!d.lineSections&&!d.numberLegend)
          fixes.push([light?'白に変更':'黒に変更','check-color',()=>app.applyShiftPhotoCompareSettingsToMark(m,['boxedText','callout'].includes(d.mode)?{textColor:low.recommended}:{color:low.recommended})]);
      }
      if(d.connectionBlocked)problems.push(['接続線','迂回できないため、障害物または接続点を移動してください。']);
      if(problems.length)return {m,index,problems,fixes};
    }
    function clampSize(){return Math.max(8,Math.min(80,min.valueAsNumber||16));}
    async function run(){
      const stamp=++token;
      candidates=[];update();recolor.disabled=!bg.checked;
      list.replaceChildren();summary.textContent='確認中…';delete summary.dataset.ready;
      say('表示中の図形を確認しています。');
      let n=0,failed=0,issues=[];
      for(const [i,w] of areas.entries()){
        if(+scope.value>=2&&i!==+scope.value-2)continue;
        const marks=[...w.querySelectorAll(ui.markSelector)].filter(m=>!m.dataset.layerHidden&&!m.classList.contains('pw-peeled')&&
          !['mosaic','photoGuide','registration'].includes(m.dataset.mode)&&(+scope.value!==1||selected.includes(m)));
        if(!marks.length)continue;
        const scene=app.photoReviewScene(w);
        if(!scene?.photo?.width){failed++;continue;}
        scene.margin=app.photoGuideState(w)?.margin;
        scene.appFrame=app.photoMarginFrame(scene.photo,scene.margin);
        let sample;
        if(bg.checked)try{sample=await sampler(scene);}catch{failed++;}
        if(stamp!==token||!list.isConnected)return;
        for(const [j,m] of marks.entries()){
          n++;
          const issue=examine(m,j,scene,sample);
          if(issue)issues.push(issue);
        }
      }
      if(stamp!==token||!summary.isConnected)return;
      for(const issue of issues)show(issue);
      candidates=issues;update();
      const count=issues.reduce((n,f)=>n+f.problems.length,0);
      summary.textContent=n?n+'件を確認　'+(count?issues.length+'件に '+count+'か所の確認候補':'確認候補はありません'):'点検できる図形がありません。';
      summary.dataset.ready='1';
      say(failed?'一部の画像は読み取れず、点検を省略しました。':count?'候補を選んで調整できます。変更は元に戻せます。':'必要に応じて書き出す大きさでも確認してください。');
    }
    scope.onchange=min.onchange=bg.onchange=run;run();return ()=>{token++;};
  };
})();
