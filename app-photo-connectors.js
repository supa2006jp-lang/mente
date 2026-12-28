(function(){
  'use strict';
  const P=MaintenanceApp.prototype;
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const round=v=>+v.toFixed(6);
  const id=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{5,48}$/.test(s);
  const sides={auto:'自動',left:'左端',right:'右端',top:'上端',bottom:'下端',center:'中心'};
  const mode=d=>['circle','rect','triangle','text','boxedText','number','callout','xmark','image','table'].includes(d.mode);
  const sel='.shift-photo-compare-mark:not([data-animation-ghost="1"]):not([data-drawing-preview])';
  const allowable=(p,r)=>p[0]>=r.x-.001&&p[1]>=r.y-.001&&p[0]<=r.x+r.width+.001&&p[1]<=r.y+r.height+.001;
  P.photoReadConnector=function(d){
    if(d.mode!=='polyline'||d.editLink||d.leaderFor||d.measureKind||typeof d.connector!=='string'||d.connector.length>720)return;
    let v;
    try{v=JSON.parse(d.connector);}catch{return;}
    const end=p=>Array.isArray(p)&&p.length===2&&id(p[0])&&p[0]!==d.editId&&typeof p[1]==='string'&&Object.hasOwn(sides,p[1]);
    if(!v||!end(v.a)||!end(v.b)||v.a[0]===v.b[0]||!['auto','straight','elbow'].includes(v.route))return;
    const clean={a:v.a,b:v.b,route:v.route};
    if(v.route==='auto'&&v.tight===true)clean.tight=true;
    if(v.via!==undefined){
      if(!Array.isArray(v.via)||v.via.length>12||v.via.some(p=>!Array.isArray(p)||p.length!==2||p.some(t=>!Number.isFinite(t)||t<0||t>1)))return;
      if(v.via.length)clean.via=v.via.map(p=>p.map(round));
    }
    return clean;
  };
  P.photoRemapConnector=function(d,map){
    const v=this.photoReadConnector(d);
    if(!v||!map.has(v.a[0])||!map.has(v.b[0]))return '';
    v.a[0]=map.get(v.a[0]);v.b[0]=map.get(v.b[0]);
    return JSON.stringify(v);
  };
  P.photoConnectionFields=function(d){
    const out={},c=this.photoReadConnector(d);
    if(c)out.connector=JSON.stringify(c);
    const n=+d.dimRise;
    if(d.mode==='dimension'&&Number.isFinite(n)&&n&&Math.abs(n)<=4)out.dimRise=String(+n.toFixed(9));
    return out;
  };
  const simplified=path=>{
    const result=[];
    for(const pt of path){
      if(result.length&&dist(result.at(-1),pt)<1e-6)continue;
      if(result.length>1){
        const a=result.at(-2),b=result.at(-1);
        if([0,1].some(i=>Math.abs(a[i]-b[i])+Math.abs(b[i]-pt[i])<1e-6))result.pop();
      }
      result.push(pt);
    }
    return result;
  };
  // Orthogonal visibility grid. Test the short candidates first; only build
  // the graph if obstacles force a detour. A turn has a small extra cost.
  P.photoOrthoRoute=function(a,b,r,boxes=[],gap=6){
    if(!a||!b||![...a,...b,r?.x,r?.y,r?.width,r?.height,gap].every(Number.isFinite)||
        !allowable(a,r)||!allowable(b,r)||dist(a,b)<.01)return null;
    const obs=[];
    const distance=(p,o)=>Math.hypot(Math.max(o.x-p[0],0,p[0]-o.x-o.w),Math.max(o.y-p[1],0,p[1]-o.y-o.h));
    for(const o of boxes){
      if(!(o.w>0&&o.h>0))continue;
      const k=Math.min(gap,distance(a,o)*.8,distance(b,o)*.8);
      const pad={x:o.x-k,y:o.y-k,w:o.w+k*2,h:o.h+k*2};
      if([a,b].some(([x,y])=>x>pad.x+.001&&y>pad.y+.001&&x<pad.x+pad.w-.001&&y<pad.y+pad.h-.001))return null;
      obs.push(pad);
    }
    const free=(p,q)=>!obs.some(o=>this.photoLeaderBlocked(p,q,o));
    const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;
    const direct=[[a,[b[0],a[1]],b],[a,[a[0],b[1]],b],[a,[x,a[1]],[x,b[1]],b],[a,[a[0],y],[b[0],y],b]];
    for(const path of direct)if(path.every((p,i)=>i===0||free(path[i-1],p)))return simplified(path);
    if(obs.length>60)return null;
    const grid=[0,1].map(i=>{
      const lo=i?r.y:r.x,hi=lo+(i?r.height:r.width);
      return [...new Set([a[i],b[i],lo,hi,...obs.flatMap(o=>i?[o.y,o.y+o.h]:[o.x,o.x+o.w])])]
        .filter(n=>n>=lo-.0001&&n<=hi+.0001).sort((a,b)=>a-b);
    });
    const [xs,ys]=grid,n=xs.length;
    const index=p=>ys.indexOf(p[1])*n+xs.indexOf(p[0]);
    const point=j=>[xs[j%n],ys[Math.floor(j/n)]];
    const start=index(a)*2,end=index(b);
    const costs=new Float64Array(n*ys.length*2).fill(Infinity),prev=new Int32Array(costs.length).fill(-1);
    const queue=[];
    function offer(k,c,f){
      if(c>=costs[k])return;
      costs[k]=c;prev[k]=f;
      const p=point(k>>1),v=c+Math.abs(b[0]-p[0])+Math.abs(b[1]-p[1]);
      let lo=0,hi=queue.length;
      while(lo<hi){const mid=(lo+hi)>>1;if(queue[mid].v<v)hi=mid;else lo=mid+1;}
      queue.splice(lo,0,{k,c,v});
    }
    offer(start,0,-1);offer(start+1,0,-1);
    while(queue.length){
      const {k,c}=queue.pop();
      if(c>costs[k])continue;
      const j=k>>1,p=point(j);
      if(j===end){
        const result=[];
        for(let z=k;z>=0;z=prev[z])result.push(point(z>>1));
        return simplified(result.reverse());
      }
      for(const h of [0,1])for(const sign of [-1,1]){
        const next=j+sign*(h?n:1);
        if(next<0||next>=n*ys.length||!h&&Math.floor(next/n)!==Math.floor(j/n))continue;
        const q=point(next);
        if(free(p,q))offer(next*2+h,c+dist(p,q)+(h!==(k&1)?14:0),k);
      }
    }
    return null;
  };
  function box(app,m,b){
    const r=app.getShiftPhotoCompareMarkVisualRect(m);
    return {x:r.left-b.left,y:r.top-b.top,w:r.width,h:r.height};
  }
  const anchors=(app,m,b)=>{
    const o=box(app,m,b),x=o.x+o.w/2,y=o.y+o.h/2;
    const result={center:[x,y],left:[o.x,y],right:[o.x+o.w,y],top:[x,o.y],bottom:[x,o.y+o.h]};
    if(['rect','circle','triangle'].includes(m.dataset.mode)){
      for(const k in result)result[k]=app.photoLinkAnchor(m,k,b)||result[k];
    }
    return result;
  };
  const closest=(pool,key,p)=>pool[key]||['right','left','bottom','top'].map(k=>pool[k]).sort((a,b)=>dist(a,p)-dist(b,p))[0];
  const pinPixels=(via,r)=>via.map(([x,y])=>[r.x+r.width*x,r.y+r.height*y]);
  const cache=new WeakMap();
  P.photoPlanConnector=function(m,v,from,to,marks,b,r){
    const first=anchors(this,from,b),second=anchors(this,to,b);
    const via=pinPixels(v.via||[],r);
    const p=closest(first,v.a[1],via[0]||second.center),q=closest(second,v.b[1],via.at(-1)||first.center);
    if(!via.length&&dist(p,q)<1)return null;
    const obs=v.route!=='auto'?[]:marks.filter(t=>t!==from&&t!==to&&t!==m&&!t.dataset.layerHidden&&
      (mode(t.dataset)||t.dataset.mode==='mosaic')&&t.getClientRects().length).map(t=>box(this,t,b));
    const key=JSON.stringify([p,via,q,v.route,!!v.tight,r,obs]);
    if(m&&cache.get(m)?.key===key)return cache.get(m).plan;
    const stops=[p,...via,q],path=[p];
    let blocked=false;
    // Only simplify within a leg. Even a collinear waypoint is an anchor.
    for(let i=1;i<stops.length;i++){
      const start=stops[i-1],end=stops[i];
      if(dist(start,end)<.1)return null;
      let leg=v.route==='straight'?[start,end]:this.photoOrthoRoute(start,end,r,obs,v.tight?1:7);
      if(!leg){blocked=true;leg=simplified([start,[end[0],start[1]],end]);}
      path.push(...leg.slice(1));
      if(path.length>500)return null;
    }
    const plan={path,blocked};
    if(m)cache.set(m,{key,plan});
    return plan;
  };
  // Examine the segment which failed before offering any new route. Every
  // proposal goes back through the same planner as the saved connector.
  P.photoConnectorAdvice=function(v,from,to,marks,b,r,plan,explainOnly=false){
    const pins=pinPixels(v.via||[],r);
    const ends=plan?[plan.path[0],plan.path.at(-1)]:[];
    const items=marks.filter(m=>m!==from&&m!==to&&!m.dataset.layerHidden&&
      (mode(m.dataset)||m.dataset.mode==='mosaic')&&m.getClientRects().length)
      .map(m=>({m,...box(this,m,b)}));
    const intersects=(o,path,pad=0)=>path.some((q,i)=>i&&this.photoLeaderBlocked(path[i-1],q,
      {x:o.x-pad,y:o.y-pad,w:o.w+2*pad,h:o.h+2*pad}));
    const covers=(o,[x,y])=>x>o.x+.001&&x<o.x+o.w-.001&&y>o.y+.001&&y<o.y+o.h-.001;
    const blocking=items.filter(o=>[...ends,...pins].some(p=>covers(o,p)));
    if(!blocking.length&&plan){
      blocking.push(...items.filter(o=>intersects(o,plan.path)));
      if(!blocking.length)blocking.push(...items.filter(o=>intersects(o,plan.path,v.tight?1:7)));
    }
    const choices=[],seen=new Set(),result={blocking,choices};
    if(explainOnly||v.route!=='auto')return result;
    const tryPlan=(next,label)=>{
      if(choices.length>=3)return;
      const test=this.photoPlanConnector(null,next,from,to,marks,b,r);
      if(!test||test.blocked||test.path.some(p=>!allowable(p,r)))return;
      const key=JSON.stringify(test.path);
      if(seen.has(key)||items.some(o=>intersects(o,test.path)))return;
      if(choices.some(o=>o.label===label))return;
            seen.add(key);choices.push({next,label,path:test.path});
    };
    // Preserve as many user-pinned waypoints as possible. Never discard
    // pins unless the labelled alternative is explicitly picked.
    const offsets=[8,3];
    const movable=pins.map((p,i)=>({i,p,boxes:blocking.filter(o=>covers(o,p))})).filter(e=>e.boxes.length);
    if(movable.length){
      const candidates=movable.map(({p:[x,y],boxes})=>offsets.flatMap(d=>[
        [Math.min(...boxes.map(o=>o.x))-d,y],[Math.max(...boxes.map(o=>o.x+o.w))+d,y],
        [x,Math.min(...boxes.map(o=>o.y))-d],[x,Math.max(...boxes.map(o=>o.y+o.h))+d]
      ]).filter(p=>allowable(p,r)&&!items.some(o=>covers(o,p))).sort((p,q)=>dist(p,[x,y])-dist(q,[x,y])));
      if(candidates.every(c=>c.length))for(let j=0;j<Math.max(...candidates.map(c=>c.length))&&choices.length<3;j++){
        const via=v.via.slice();
        movable.forEach(({i},k)=>{
          const [x,y]=candidates[k][j%candidates[k].length];
          via[i]=[round((x-r.x)/r.width),round((y-r.y)/r.height)];
        });
        const directions=movable.map(({p:[x,y],i},k)=>{
                    const [nx,ny]=candidates[k][j%candidates[k].length];
                    return (i+1)+' を'+(nx===x?(ny<y?'上':'下'):(nx<x?'左':'右'))+'へ';
                });
                tryPlan({...v,via},'経由点 '+directions.join('、'));
      }
      const other=v.via.filter((_,i)=>!movable.some(a=>a.i===i));
      if(!choices.length)tryPlan({...v,via:other},'重なった経由点のみ解除');
    }else{
      if(!v.tight)tryPlan({...v,tight:true},'通路の余裕を1 pxに縮小');
      const sidesFor=(i,current)=>ends[i]&&(!allowable(ends[i],r)||blocking.some(o=>covers(o,ends[i])))?
        ['auto','top','bottom','right','left'].filter(k=>k!==current):[current];
      const a=sidesFor(0,v.a[1]),z=sidesFor(1,v.b[1]);
      for(const left of a)for(const right of z){
        if(left===v.a[1]&&right===v.b[1])continue;
        tryPlan({...v,a:[v.a[0],left],b:[v.b[0],right]},'始点 '+sides[left]+'・終点 '+sides[right]);
      }
    }
    if(!choices.length&&v.via?.length)tryPlan({...v,via:[]},'経由点を全て外して迂回');
    return result;
  };
  P.refreshPhotoConnectors=function(layer,remove=false){
    if(!layer?.querySelector?.('[data-connector]'))return;
    const w=layer.closest('.shift-photo-compare-image-wrap');
    if(!w)return;
    const b=layer.getBoundingClientRect(),img=this.getShiftPhotoCompareDisplayImageRect(w);
    if(!b.width||!b.height||!img?.width||!img.height)return;
    const r={x:img.left-b.left,y:img.top-b.top,width:img.width,height:img.height};
    const marks=[...layer.querySelectorAll(sel)],map=new Map(marks.filter(m=>mode(m.dataset)).map(m=>[m.dataset.editId,m]));
    for(const m of marks){
      if(!m.dataset.connector)continue;
      const v=this.photoReadConnector(m.dataset),a=v&&map.get(v.a[0]),z=v&&map.get(v.b[0]);
      if(!a||!z){
        if(remove){delete m.dataset.connector;delete m.dataset.connectionBlocked;cache.delete(m);}
        continue;
      }
      if(this.isShiftPhotoCompareMarkLocked(m)||a.dataset.layerHidden==='1'||z.dataset.layerHidden==='1')continue;
      const plan=this.photoPlanConnector(m,v,a,z,marks,b,r);
      if(plan?.blocked||!plan){if(!m.dataset.connectionBlocked)m.dataset.connectionBlocked='1';}
      else if(m.dataset.connectionBlocked)delete m.dataset.connectionBlocked;
      if(!plan||plan.path.length>500)continue;
      const pts=this.photoPathPercent(plan.path,b).map(p=>({x:round(p.x),y:round(p.y)}));
      if(pts.some(p=>p.x<0||p.x>100||p.y<0||p.y>100))continue;
      if(JSON.stringify(pts)!==m.dataset.points)this.updateShiftPhotoCompareFreehandMark(m,pts);
    }
  };

  const dot=(g,p,u,color,label,r=7)=>{
    g.beginPath();g.arc(...p,r*u,0,Math.PI*2);
    g.fillStyle=color;g.fill();g.strokeStyle='#10243c';g.lineWidth=1.5*u;g.stroke();
    if(label){
      g.fillStyle='#10243c';g.textAlign='center';g.textBaseline='middle';
      g.font='bold '+11*u+'px sans-serif';g.fillText(label,...p);
    }
  };
  P.photoConnectorEditor=function(ui){
    const {app,selected,body,row,select,button,hint,primary,commit,wraps,say,wrapOf,stateOf}=ui;
    const first=ui.context.repairConnector||selected.find(m=>m.dataset.connector)||selected[0];delete ui.context.repairConnector;
    const bar=row(body);
    const pick=select(bar,'対象の写真',wraps.map(ui.photoName),Math.max(0,first?wraps.indexOf(wrapOf(first)):0));
    const edit=select(bar,'接続線',[]);
    const route=select(bar,'経路',['直角で自動迂回','直線','直角のみ']);
    const ends=select(bar,'矢印の向き',['なし','終点','両端','始点'],1);
    const color=app.photoEditorColor(ui,bar,'接続線の色');
    let wrap,marks,items=[],wires=[],active=0,record,pins=[];
    const ports=['始点','終点'].map((s,i)=>{
      const r=row(body);
      const btn=button(r,(i?'② ':'① ')+s,()=>{active=i;adding=false;view.draw();},i?'connect-end':'connect-start');
      const target=select(r,s+'の図形',[]);
      const side=select(r,s+'の位置',Object.values(sides));
      target.onchange=side.onchange=()=>{active=i;adding=false;view.draw();};
      return {btn,target,side};
    });
    const wire=()=>wires[+edit.value-1];
    const controls=row(body);
    let via=[],adding=false,drag=null,current=-1;
    const add=button(controls,'＋ 経由点',()=>{adding=!adding;view.draw();},'pin-add');
    add.title='有効にしてから、写真を通過する順に押します。もう一度押すと終了します。';
    const which=select(controls,'固定した経由点',[]);
    which.onchange=()=>{current=which.selectedIndex;view.draw();};
    const erase=button(controls,'1点削除',()=>{
      if(current>=0)via.splice(current,1);
      current=Math.min(via.length-1,current);view.draw();
    },'pin-remove');
    const clear=button(controls,'全点解除',()=>{via=[];current=-1;adding=false;view.draw();},'pin-clear');
    const updatePins=()=>{
      if(which.options.length!==via.length){
        which.replaceChildren();
        via.forEach((_,i)=>which.add(new Option('経由 '+(i+1),i)));
      }
      which.selectedIndex=current;
      which.parentElement.hidden=erase.hidden=clear.hidden=!via.length;
      add.setAttribute('aria-pressed',String(adding));
      add.textContent=adding?'経由点を終了':'＋ 経由点';
      add.disabled=via.length>=12;
    };
    const detach=button(controls,'接続解除して線を残す',()=>{
      const m=wire();if(!m||app.isShiftPhotoCompareMarkLocked(m))return;
      commit(()=>{delete m.dataset.connector;delete m.dataset.connectionBlocked;return [stateOf(m)];},'追従を解除しました。',true);
    },'connect-detach');
    hint(body,'白い点で接続先を指定します。「＋ 経由点」で写真を順に押すと最大12か所を固定。ピンクの点はドラッグで移せます。');
    const tight=ui.check(controls,'狭い所も通す',false);
    const help=row(body);help.classList.add('ps-route-tips');help.hidden=true;
    const view=app.photoStudioCanvas(ui,'接続したい図形を2つ選択',paint);
    let original=null;
    function testRoute(v){
      for(const [i,p]of ports.entries())p.side.selectedIndex=Object.keys(sides).indexOf((i?v.b:v.a)[1]);
      tight.checked=!!v.tight;via=(v.via||[]).slice();current=via.length-1;adding=false;view.draw();
    }
    const apply=primary('接続線を追加',()=>{
      if(!record||apply.disabled||!view.ready)return;
      const m=wire();
      if(m&&app.isShiftPhotoCompareMarkLocked(m))return;
      commit(()=>{
        if(!m)return app.photoCreateMany(wrap,[record]);
        m.dataset.connector=record.connector;
        m.dataset.polylineStartArrow=record.polylineStartArrow?'1':'0';
        m.dataset.polylineEndArrow=record.polylineEndArrow?'1':'0';
        app.applyShiftPhotoCompareSettingsToMark(m,{color:color.value});
        app.updateShiftPhotoCompareFreehandMark(m,record.points);
        cache.delete(m);
        return [stateOf(m)];
      },m?'接続線を更新しました':'接続線を追加しました',true);
    },'connect-apply');
    function choose(){
      const m=wire(),v=m&&app.photoReadConnector(m.dataset);
      const defaults=items.filter(m=>selected.includes(m));
      if(defaults.length===1)defaults.push(items.find(x=>x!==defaults[0]));
      for(const [i,{target,side}] of ports.entries()){
        const port=v?.[i?'b':'a'];
        const n=port?items.findIndex(x=>x.dataset.editId===port[0]):items.indexOf(defaults[i]||items[i]);
        target.value=String(n);
        side.value=String(Math.max(0,Object.keys(sides).indexOf(port?.[1])));
      }
      route.value=String(Math.max(0,['auto','straight','elbow'].indexOf(v?.route)));
      ends.value=m?m.dataset.polylineStartArrow==='1'?m.dataset.polylineEndArrow==='1'?'2':'3':m.dataset.polylineEndArrow==='1'?'1':'0':'1';
      color.value=m?.dataset.color||app._shiftPhotoCompareMarkColor||'#dc2626';
      detach.hidden=!m;active=0;adding=false;drag=null;
      original=null;tight.checked=!!v?.tight;via=v?.via||[];current=via.length-1;updatePins();
      apply.textContent=m?'接続線を更新':'接続線を追加';apply.disabled=true;
      view.load(wrap,m?[m]:[]);
    }
    function load(){
      wrap=wraps[+pick.value];marks=[...wrap.querySelectorAll(sel)];
      items=marks.filter(m=>mode(m.dataset)&&m.dataset.layerHidden!=='1'&&id(m.dataset.editId));
      wires=marks.filter(m=>app.photoReadConnector(m.dataset)&&!app.isShiftPhotoCompareMarkLocked(m));
      edit.replaceChildren(new Option('新しくつなぐ',0));
      wires.forEach((m,i)=>edit.add(new Option('編集　'+app.photoWorkshopName(ui,m,i),i+1)));
      edit.value=String(wires.indexOf(first)+1);
      for(const {target} of ports){
        target.replaceChildren();
        items.forEach((m,i)=>target.add(new Option(app.photoWorkshopName(ui,m,i),i)));
      }
      choose();
    }
    function paint({scene:{bounds:b,photo:r},ctx:g,unit:u}){
      apply.disabled=true;record=null;pins=[];updatePins();
      help.replaceChildren();help.hidden=true;tight.parentElement.hidden=+route.value!==0;
      if(original){
        help.hidden=false;
        button(help,'提案前に戻す',()=>{const v=original;original=null;testRoute(v);},'route-reset');
      }
      const drawPins=()=>pinPixels(via,r).forEach((q,i)=>dot(g,q,u,i===current?'#fda4af':'#fbcfe8',i+1,i===current?10:8));
      for(const [i,p] of ports.entries())p.btn.setAttribute('aria-pressed',String(!adding&&i===active));
      if(items.length<2)return say('同じ写真に丸、四角、三角、文字などを2つ以上置いてください。');
      for(const m of items){
        const p=anchors(app,m,b).center;
        pins.push(p);dot(g,p,u,'#ffffff','',4);
      }
      const [from,to]=ports.map(p=>items[+p.target.value]);
      if(!from||!to||from===to||ports.some(p=>p.target.selectedIndex<0)){drawPins();return say('別々の図形を2つ選んでください。');}
      const [a,z]=ports.map(p=>[items[+p.target.value].dataset.editId,Object.keys(sides)[+p.side.value]]);
      const v={a,b:z,route:['auto','straight','elbow'][+route.value]};
      if(via.length)v.via=via;
      if(tight.checked&&v.route==='auto')v.tight=true;
      const plan=app.photoPlanConnector(null,v,from,to,marks.filter(m=>m!==wire()),b,r);
      if(v.route==='auto'&&(!plan||plan.blocked)){
        const advice=app.photoConnectorAdvice(v,from,to,marks,b,r,plan,!!drag);
        const {blocking,choices}=advice;
        g.save();
        g.fillStyle='rgba(239,68,68,.22)';g.strokeStyle='#ed153d';g.lineWidth=3*u;
        for(const {x,y,w,h} of blocking){g.fillRect(x,y,w,h);g.strokeRect(x,y,w,h);}
        if(!drag){
          help.hidden=false;
          const names=blocking.slice(0,3).map(q=>q.m.dataset.mode==='mosaic'?'モザイク':app.photoWorkshopName(ui,q.m,Math.max(0,items.indexOf(q.m))));
          ui.node(help,'span',names.length?'赤枠に重なる図形　'+names.join('、')+(blocking.length>3?' ほか':''):'接続点や経由点を確認してください。');
          if(choices.length){
            g.setLineDash([6*u,4*u]);app.photoPathEditorStroke(g,choices[0].path,'#0d9488',4*u);
            for(const [i,o] of choices.entries())button(help,(i+1)+'　'+o.label,()=>{
              if(!original)original={...v,via:via.slice()};
              testRoute(o.next);
            },'route-try-'+i);
          }
        }
        g.restore();
        if(plan)app.photoPathEditorStroke(g,plan.path,'#e11d48',1.6*u);
        drawPins();
        return say(drag?'経由点が重なっています。':choices.length?'緑の点線は提案1。候補を押すと試せます。確定するまで元の線は変わりません。':
          !plan?'接続点が重なっています。端か経由点を変更してください。':'自動で迂回できません。赤枠の図形か接続点を移動してください。');
      }
      if(!plan){drawPins();return say('点が重なるか経路が長すぎます。点を動かすか減らしてください。');}
      const {path,blocked}=plan;
      const points=app.photoPathPercent(path,b);
      record={mode:'polyline',...points[0],points,fitPhoto:true,color:color.value,size:36,stroke:1,outline:true,outerOutlineWidth:2,
        polylineStartArrow:['2','3'].includes(ends.value),polylineEndArrow:['1','2'].includes(ends.value),connector:JSON.stringify(v)};
      app.photoPathEditorStroke(g,path,'#0f172a',4*u);
      app.photoPathEditorStroke(g,path,color.value,2.6*u);
      for(const [i,p,q,arrow] of [[0,path[0],path[1],record.polylineStartArrow],[1,path.at(-1),path.at(-2),record.polylineEndArrow]]){
        if(arrow){
          const a=Math.atan2(q[1]-p[1],q[0]-p[0]);
          g.save();g.translate(...p);g.rotate(a);g.scale(u,u);
          app.photoPathEditorStroke(g,[[21,6],[9,0],[21,-6]],color.value,3);g.restore();
        }
        dot(g,p,u,i?'#fde047':'#5eead4',i+1,8);
      }
      drawPins();
      if(path.some(q=>!allowable(q,r)))return say('接続点が写真の外です。端または図形を変更してください。');
      if(blocked)return say('この位置には迂回の余地がありません。接続する端か経路を変えてください。');
      say(adding?'写真を押して経由点を追加します　'+via.length+' / 12':via.length?'経由点 '+via.length+'か所を固定。ドラッグで調整できます。':'次に選ぶのは'+(active?'② 終点':'① 始点')+'　折れ曲がり '+(path.length-2)+'か所');
      apply.disabled=false;
    }
    const pinPoint=p=>{
      const r=view.scene.photo;
      return [round(clamp((p[0]-r.x)/r.width,0,1)),round(clamp((p[1]-r.y)/r.height,0,1))];
    };
    const movePin=e=>{
      if(!drag||e.pointerId!==drag.id||!view.ready)return;
      via[current]=pinPoint(view.project(e));view.draw();
    };
    view.canvas.onpointermove=movePin;
    view.canvas.onpointerup=e=>{if(drag?.id===e.pointerId){movePin(e);drag=null;view.draw();}};
    view.canvas.onlostpointercapture=view.canvas.onpointercancel=e=>{
      if(drag?.id!==e.pointerId)return;
      ({via,current,adding}=drag);drag=null;view.draw();
    };
    view.canvas.onpointerdown=e=>{
      if(drag||e.button||!view.ready||!pins.length)return;
      const p=view.project(e),near=pinPixels(via,view.scene.photo).reduce((best,q,i)=>{
        const delta=dist(p,q)/view.unit;return delta<best.delta?{delta,i}:best;
      },{delta:e.pointerType==='touch'?18:12,i:-1});
      if(near.i>=0||adding&&via.length<12){
        e.preventDefault();view.canvas.setPointerCapture(e.pointerId);
        drag={id:e.pointerId,via:via.slice(),current,adding};
        if(near.i>=0)current=near.i;
        else {current=via.length;via.push(pinPoint(p));if(via.length>=12)adding=false;}
        view.draw();return;
      }
      const i=pins.reduce((n,q,i)=>dist(p,q)<dist(p,pins[n])?i:n,0);
      const hit=box(app,items[i],view.scene.bounds);
      if(dist(p,pins[i])>25*view.unit&&(p[0]<hit.x||p[0]>hit.x+hit.w||p[1]<hit.y||p[1]>hit.y+hit.h))return say('図形の中心にある白い点を押してください。');
      ports[active].target.value=String(i);active=1-active;view.draw();
    };
    for(const f of [route,ends,color,tight])f.onchange=f.oninput=()=>view.draw();
    pick.onchange=load;edit.onchange=choose;load();return ()=>view.dispose();
  };

  // dimRise is signed distance perpendicular to the measured segment, as a
  // fraction of the photo width. The displayed line is a parallel translation.
  P.photoDimensionShift=function(d,w,angle=+d.angle||0){
    const offset=(+d.dimRise||0)*w,a=angle*Math.PI/180;
    return [-Math.sin(a)*offset,Math.cos(a)*offset];
  };
  P.renderPhotoDimensionRises=function(layer){
    if(!layer?.querySelector?.('[data-dim-rise]'))return;
    const w=layer.closest('.shift-photo-compare-image-wrap');
    const width=w&&this.getShiftPhotoCompareDisplayImageRect(w)?.width;
    if(!width)return;
    for(const m of layer.querySelectorAll(sel+'[data-dim-rise]')){
      const d=m.dataset,y=+d.dimRise*width/(+d.stretchY||1);
      if(!Number.isFinite(y))continue;
      if(d.dimDisplayWidth!==String(width))d.dimDisplayWidth=width;
      for(const [key,n] of [['--pw-dim-up',y],['--pw-dim-down',-y]]){
        const v=Math.max(0,n)+'px';
        if(m.style.getPropertyValue(key)!==v)m.style.setProperty(key,v);
      }
    }
  };
  P.photoDimensionRiseEditor=function(ui){
    const {app,body,row,button,select,hint,say,primary,commit,wraps,wrapOf,selected,stateOf}=ui;
    const valid=m=>m.dataset.mode==='dimension'&&!app.isShiftPhotoCompareMarkLocked(m)&&!app.photoPartFixed(m,'p');
    const items=wraps.flatMap(w=>[...w.querySelectorAll(sel)].filter(valid));
    if(!items.length){
      hint(body,'写真に寸法線を置くか、「寸法の追従」で2点を指定します。位置を固定した寸法線は、部分ロックを外してから使えます。');
      button(row(body),'寸法の追従を開く',()=>ui.render('attachDim'),'rise-connect');return;
    }
    const bar=row(body);
    const pick=select(bar,'引き出す寸法線',items.map((m,i)=>app.photoWorkshopName(ui,m,i)),Math.max(0,items.findIndex(m=>selected.includes(m))));
    const num=app.photoNumericField(ui,bar,'引き出し量 px',0,-4000,4000,.5);
    const slider=ui.node(bar,'input');Object.assign(slider,{type:'range',min:-300,max:300,value:0,step:.5});
    slider.setAttribute('aria-label','引き出し量を調整');
    button(bar,'反対側',()=>set(-value()),'rise-flip');
    button(bar,'測点に戻す',()=>set(0),'rise-zero');
    hint(body,'置きたい位置を押すかドラッグします。水色の2点が測点です。数値や測点を変えずに寸法線だけを移動します。');
    const view=app.photoStudioCanvas(ui,'寸法線を引き出す位置を指定',paint);
    let m,w,from,to,normal,start,target,original;
    const value=()=>clamp(num.valueAsNumber||0,+num.min,+num.max);
    const apply=primary('引き出しを反映',()=>{
      if(!view.ready||!target||apply.disabled||!m.isConnected||!valid(m))return;
      const b=view.scene.bounds,r=view.scene.photo;
      commit(()=>{
        if(Math.abs(value())>.0001)m.dataset.dimRise=String(+(value()/r.width).toFixed(9));
        else{
          delete m.dataset.dimRise;delete m.dataset.dimDisplayWidth;
          m.style.removeProperty('--pw-dim-up');m.style.removeProperty('--pw-dim-down');
        }
        m.style.left=target[0]/b.width*100+'%';m.style.top=target[1]/b.height*100+'%';
        m.dataset.fitPhoto='1';
        app.renderPhotoDimensionRises(m.parentElement);
        return [stateOf(m)];
      },'測点を保ったまま寸法線を移動しました',true);
    },'rise-apply');
    function set(n){
      num.value=clamp(Math.round(n*2)/2,+num.min,+num.max);slider.value=num.value;
      view.draw();
    }
    const shift=(p,n)=>[p[0]+normal[0]*n,p[1]+normal[1]*n];
    function paint({scene:{bounds:b,photo:r},ctx:g,unit:u}){
      const n=value(),p=shift(from,n),q=shift(to,n);
      target=[(p[0]+q[0])/2,(p[1]+q[1])/2];
      const ghost=m.cloneNode(true);
      ghost.dataset.dimDisplayWidth=r.width;ghost.dataset.dimRise=n/r.width;
      ghost.style.left=target[0]*100/b.width+'%';ghost.style.top=target[1]*100/b.height+'%';
      g.save();g.setLineDash([5*u,4*u]);app.photoPathEditorStroke(g,[from,to],'#0f766e',2*u);g.restore();
      app.drawShiftPhotoCompareMark(g,ghost,{x:0,y:0,width:b.width,height:b.height});
      for(const a of [from,to])dot(g,a,u,'#5eead4','',4.5);
      const outside=![p,q].every(pt=>allowable(pt,r));
      apply.disabled=outside||Math.abs(n-original)<.001;
      say(outside?'線が写真の外に出ています。引き出し量を減らしてください。':(m.dataset.text||'100 mm')+'　引き出し '+n+' px');
    }
    const move=p=>set((p[0]-from[0])*normal[0]+(p[1]-from[1])*normal[1]);
    const cancel=app.photoStrokeInput(ui,view,{
      start(){start=value();},move(_,p){move(p);},end(_,p){move(p);},cancel(){set(start);}
    });
    function load(){
      cancel();m=items[+pick.value];w=wrapOf(m);
      apply.disabled=true;
      view.load(w,[m]);
      if(!view.scene)return;
      const {bounds:b,photo:r}=view.scene;
      const a=(+m.dataset.angle||0)*Math.PI/180;
      normal=[-Math.sin(a),Math.cos(a)];
      original=(+m.dataset.dimRise||0)*r.width;
      const pts=app.getShiftPhotoCompareArrowEndpointPixels(m,w);
      [from,to]=[pts.start,pts.end].map(p=>shift([p.x-b.left,p.y-b.top],-original));
      const max=Math.ceil(Math.max(10,Math.min(4*r.width,Math.hypot(r.width,r.height))));
      num.max=slider.max=max;num.min=slider.min=-max;
      num.value=slider.value=original?+original.toFixed(3):0;
    }
    pick.onchange=load;slider.oninput=()=>set(slider.valueAsNumber);
    num.oninput=num.onchange=()=>{slider.value=value();view.draw();};
    load();return ()=>{cancel();view.dispose();};
  };
})();
