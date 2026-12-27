(function(){
  'use strict';
  const P=MaintenanceApp.prototype;
  const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
  const val=f=>clamp(f.valueAsNumber||0,+f.min,+f.max);
  const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const add=(a,b,t=1)=>[a[0]+b[0]*t,a[1]+b[1]*t];
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
  function arc(pts){
    const s=[0];
    if(!Array.isArray(pts)||pts.length<2||pts.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)))return;
    for(let i=1;i<pts.length;i++)s[i]=s[i-1]+d(pts[i],pts[i-1]);
    const len=s.at(-1);
    if(len<.001||!Number.isFinite(len))return;
    function at(t){
      t=clamp(t,0,len);
      let a=0,b=s.length-1;
      while(a+1<b){const m=(a+b)>>1;if(s[m]<t)a=m;else b=m;}
      return add(pts[a],sub(pts[b],pts[a]),(t-s[a])/(s[b]-s[a]||1));
    }
    return {s,len,at};
  }
  // Work in distance along the line, so a crossing or nearby return stroke
  // doesn't move with the strand being pulled. Insert samples even on a straight run.
  P.photoPullPath=function(pts,at,delta,radius,pin=true,rect){
    const t=arc(pts);
    if(!t||!Number.isFinite(at)||!delta?.every(Number.isFinite)||!(radius>0)||!Number.isFinite(radius))return [];
    const {s,len}=t;
    const i=clamp(Math.floor(at),0,s.length-2),mid=s[i]+(s[i+1]-s[i])*clamp(at-i,0,1);
    if(pin&&(mid<.001||len-mid<.001))return pts;
    const l=Math.max(0,mid-radius),r=Math.min(len,mid+radius);
    const knots=[...s,mid,l,r];
    for(const tip of [l,r]){
      for(let j=1;j<15;j++){
        const q=mid+(tip-mid)*j/15;
        if(!s.some(v=>Math.abs(v-q)<Math.min(2,radius/25)))knots.push(q);
      }
    }
    const sorted=knots.sort((a,b)=>a-b).filter((v,i,q)=>!i||v-q[i-1]>.00001);
    const path=sorted.map(v=>{
      const w=pin?(v<mid?mid-l:r-mid):radius;
      const u=clamp(Math.abs(v-mid)/(w||1),0,1);
      const pt=add(t.at(v),delta,1-u*u*(3-2*u));
      if(rect&&u<1){
        pt[0]=clamp(pt[0],rect.x,rect.x+rect.width);
        pt[1]=clamp(pt[1],rect.y,rect.y+rect.height);
      }
      return pt;
    });
    // Keep both endpoints and the handle. Thin only the least significant bends.
    while(path.length>500){
      let p=1,best=Infinity;
      for(let i=1;i<path.length-1;i++){
        if(Math.abs(sorted[i]-mid)<.00001)continue;
        const a=sub(path[i],path[i-1]),b=sub(path[i+1],path[i]);
        const cost=Math.abs(a[0]*b[1]-a[1]*b[0])+.0001*d(path[i+1],path[i-1]);
        if(cost<best){best=cost;p=i;}
      }
      path.splice(p,1);sorted.splice(p,1);
    }
    return path;
  };
  const pen=(m,app)=>m.dataset.mode==='freehand'&&!app.isShiftPhotoCompareMarkLocked(m)&&
    !m.dataset.fixedParts&&!m.dataset.editLink&&!m.dataset.highlighter&&!m.dataset.penParent&&!m.dataset.measureKind;
  const lines=(ui,filter)=>ui.wraps.flatMap(w=>[...w.querySelectorAll(ui.markSelector)].filter(filter));
  function pathPicker(ui,items,label){
    return ui.select(ui.row(ui.body),label,items.map((m,i)=>ui.app.photoWorkshopName(ui,m,i)),
      Math.max(0,items.findIndex(m=>ui.selected.includes(m))));
  }
  const stroke=(g,p,width,color)=>{
    g.beginPath();p.forEach(a=>g.lineTo(...a));g.lineWidth=width;g.strokeStyle=color;g.stroke();
  };
  P.photoPullEditor=function(ui){
    const {body,row,app,check,button,primary,commit,say,wrapOf,stateOf}=ui;
    const items=lines(ui,m=>pen(m,app));
    if(!items.length)return void ui.hint(body,'写真にペンで線を描いてください。ロックや追従を設定した線は、解除してからつまめます。');
    const pick=pathPicker(ui,items,'直すペン線'),bar=row(body);
    const radius=app.photoNumericField(ui,bar,'影響範囲 px',55,4,1000);
    const slide=ui.node(bar,'input');Object.assign(slide,{type:'range',min:4,max:300,value:55});
    slide.setAttribute('aria-label','範囲を調整');
    const pin=check(bar,'両端を固定',true);
    const back=button(bar,'1つ戻す',()=>{cancel();if(history.length)path=history.pop();view.draw();},'pull-back');
    const reset=button(bar,'最初に戻す',()=>{cancel();history=[];path=original;view.draw();},'pull-reset');
    ui.hint(body,'線の直したい場所を押して、好きな方向に引っ張ります。何度でも直せます。交差した線はつまんだ側だけが動きます。');
    const view=app.photoStudioCanvas(ui,'ペン線をつまんでドラッグ',paint);
    let m,path,original,history=[],op,hover,preview,miss='';
    const apply=primary('修正を確定',()=>{
      if(!view.ready||apply.disabled||op||!m.isConnected||!pen(m,app))return;
      commit(()=>{
        app.updateShiftPhotoCompareFreehandMark(m,app.photoPathPercent(path,view.scene.bounds));
        delete m.dataset.freehandSourcePoints;
        return [stateOf(m)];
      },'ペン線を修正しました',true);
    },'pull-apply');
    function paint({ctx:g,unit:u,scene}){
      const p=preview||path,k=m.dataset;
      if(!p?.length)return;
      const ghost=m.cloneNode(false);ghost.dataset.points=JSON.stringify(app.photoPathPercent(p,scene.bounds));
      app.drawShiftPhotoCompareMark(g,ghost,{x:0,y:0,width:scene.bounds.width,height:scene.bounds.height});
      const h=op?.near||hover;
      if(h){
        const a=arc(path);
        if(a){
          const i=Math.min(Math.floor(h.at),a.s.length-2),mid=a.s[i]+(h.at-i)*(a.s[i+1]-a.s[i]);
          const pts=Array.from({length:55},(_,j)=>a.at(mid+val(radius)*(j-27)/27));
          stroke(g,pts,Math.max(7*u,+k.size*.08*(+k.stroke||1)+5*u),'rgba(45,212,191,.38)');
        }
        g.beginPath();g.arc(...(op?.pos||h.point),5*u,0,Math.PI*2);
        g.fillStyle='#5eead4';g.fill();g.strokeStyle='#10243c';g.lineWidth=1.5*u;g.stroke();
      }
      back.disabled=!history.length||!!op;
      apply.disabled=reset.disabled=path===original||!!op;
      say(miss||(op?'離すとこの位置に決まります':path===original?'線をつまんでください':'修正 '+history.length+'回　「修正を確定」で写真に反映します'));
    }
    const near=p=>{
      const q=app.photoClosestPoint(path,p);
      return q&&q.distance<=Math.max(18*view.unit,+m.dataset.size*.04*(+m.dataset.stroke||1))?q:null;
    };
    function move(p){
      const shift=sub(p,op.start);
      op.pos=add(op.near.point,shift);
      preview=app.photoPullPath(path,op.near.at,shift,val(radius),pin.checked,view.scene.photo);
    }
    const clear=()=>{op=hover=preview=null;};
    const cancel=app.photoStrokeInput(ui,view,{
      start(p){
        const q=near(p);miss='';
        if(!q||pin.checked&&(q.at<.001||q.at>path.length-1.001)){
          miss=q?'端を動かすには「両端を固定」を外してください。':'線の近くを押してください。';view.draw();return false;
        }
        op={start:p,near:q};return true;
      },
      move(_,p){move(p);},
      end(_,p){
        move(p);
        if(d(p,op.start)>.3*view.unit&&preview?.length>=2&&preview!==path){
          history.push(path);path=preview;
          if(history.length>60)history.shift();
        }
        clear();
      },cancel:clear
    });
    view.canvas.addEventListener('pointermove',e=>{
      if(!op&&view.ready){miss='';hover=near(view.project(e));view.canvas.style.cursor=hover?'grab':'crosshair';view.draw();}
    });
    view.canvas.onpointerleave=()=>{if(!op){hover=null;view.draw();}};
    function load(){
      cancel();clear();history=[];miss='';m=items[+pick.value];
      apply.disabled=reset.disabled=back.disabled=true;
      view.load(wrapOf(m),[m]);
      path=original=view.scene?app.photoLinePixels(m,view.scene.bounds):[];
    }
    pick.onchange=load;
    slide.oninput=()=>{radius.value=slide.value;view.draw();};
    radius.oninput=()=>{slide.value=val(radius);view.draw();};pin.onchange=()=>view.draw();
    load();return ()=>{cancel();view.dispose();};
  };

  // The intervals are measured along the path, independently of the input
  // sampling rate. On a closed path the seam is only included once.
  P.photoPathStations=function(path,{count=5,spacing=0,margin=0,offset=0,reverse=false}={}){
    if(!Array.isArray(path)||![count,spacing,margin,offset].every(Number.isFinite)||spacing<0||margin<0)return [];
    const t=arc(reverse?[...path].reverse():path);
    if(!t||t.len<=2*margin)return [];
    const ring=d(path[0],path.at(-1))<.01&&margin===0;
    const run=t.len-2*margin;
    const n=spacing?(ring?Math.ceil(run/spacing-1e-8):1+Math.floor(run/spacing+1e-8)):Math.round(count);
    if(n<1||n>100)return [];
    const step=spacing||run/Math.max(1,ring?n:n-1);
    const samples=[];
    for(let i=0;i<n;i++){
      const pos=n===1&&!spacing?t.len/2:margin+i*step;
      const q=t.at(pos),e=Math.min(3,step*.22);
      const a=t.at(ring&&pos<e?t.len+pos-e:pos-e),b=t.at(ring&&pos+e>t.len?pos+e-t.len:pos+e);
      const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
      const [x,y]=add(q,[-Math.sin(angle),Math.cos(angle)],offset);
      samples.push({x,y,angle:(angle*180/Math.PI+360)%360,distance:pos});
    }
    return samples;
  };
  P.photoPathPatternEditor=function(ui){
    const {app,body,row,select,check,say,primary,commit,wrapOf}=ui;
    const items=lines(ui,m=>['arrow','polyline','freehand'].includes(m.dataset.mode)&&!m.dataset.layerHidden&&!m.dataset.highlighter);
    if(!items.length)return void ui.hint(body,'先にペン、折れ線、直線または曲線の矢印を描きます。その線を使って図形を並べます。');
    const pick=pathPicker(ui,items,'並べる基準線'),a=row(body);
    const kind=select(a,'並べる図形',['丸','矢印','連番','四角','三角']);
    const layout=select(a,'並べ方',['個数で指定','間隔で指定']);
    const count=app.photoNumericField(ui,a,'個数',5,2,100);
    const pitch=app.photoNumericField(ui,a,'間隔 px',50,1,3000,.5);
    const size=app.photoNumericField(ui,a,'図形サイズ px',32,24,300);
    const color=app.photoEditorColor(ui,a,'記号の色');
    const bar=row(body);
    const first=app.photoNumericField(ui,bar,'開始番号',1,1,999);
    const margin=app.photoNumericField(ui,bar,'両端の余白 px',0,0,2000,.5);
    const offset=app.photoNumericField(ui,bar,'線からの距離 px',0,-1500,1500,.5);
    const reverse=check(bar,'逆向き',false),follow=check(bar,'線に沿って回転',false);
    const fill=check(bar,'塗りつぶし',true);
    ui.hint(body,'中心の間隔を線の長さに沿ってそろえます。線からの距離をマイナスにすると反対側に並びます。元の線は残ります。');
    const view=app.photoStudioCanvas(ui,'線に沿って図形を並べる',paint);
    const modes=['circle','arrow','number','rect','triangle'];
    let m,wrap,plan=[],sources=[],base,cache=new Map();
    const apply=primary('並べて追加',()=>{
      if(!view.ready||apply.disabled||!plan.length||!m.isConnected)return;
      commit(()=>app.photoCreateMany(wrap,plan),plan.length+'個を追加しました',true);
    },'pattern-apply');
    function paint({ctx:g,scene}){
      const b=scene.bounds,r=scene.photo,byGap=+layout.value===1;
      const line=app.photoLinePixels(m,b),mode=base?.mode||modes[+kind.value];
      const numbered=mode==='number';
      first.parentElement.hidden=!numbered;
      pitch.parentElement.hidden=!byGap;count.parentElement.hidden=byGap;
      fill.parentElement.hidden=!['circle','rect','triangle'].includes(mode);
      const samples=app.photoPathStations(line,{count:val(count),spacing:byGap?val(pitch):0,
        margin:val(margin),offset:val(offset),reverse:reverse.checked});
      let outside=false;
      const s=Math.round(val(size));
      plan=samples.map(({x,y,angle},i)=>{
        if(x<r.x-.01||x>r.x+r.width+.01||y<r.y-.01||y>r.y+r.height+.01)outside=true;
        const text=numbered?app.getShiftPhotoCompareNumberText(Math.round(val(first))+i):'';
        const data={stroke:1,outline:false,...base,mode,fitPhoto:true,size:s,x:x/b.width*100,y:y/b.height*100,color:color.value,
          angle:follow.checked?angle:+base?.angle||0,text,fillWithBorder:!fill.parentElement.hidden&&fill.checked};
        // Reuse the mark renderer for the same arrowheads and numbers as output.
        const key=[mode,s,color.value,text,data.fillWithBorder].join(':');
        if(!cache.has(key)){
          const temp=document.createElement('template');
          temp.innerHTML=app.getShiftPhotoCompareMarkHtml(data);
          const el=temp.content.querySelector(ui.markSelector);
          delete el.dataset.lineAlpha;delete el.dataset.fillAlpha;
          if(cache.size>180)cache.clear();
          cache.set(key,el);
        }
        const ghost=cache.get(key);
        ghost.style.left=data.x+'%';ghost.style.top=data.y+'%';ghost.dataset.angle=data.angle;
        app.drawShiftPhotoCompareMark(g,ghost,{x:0,y:0,width:b.width,height:b.height});
        return data;
      });
      apply.disabled=outside||!plan.length;
      const interval=samples.length>=2?samples[1].distance-samples[0].distance:0;
      say(!plan.length?'余白を小さくするか間隔を広げてください。最大100個です。':outside?'写真に収まるように線からの距離や余白を調整してください。':
        plan.length+'個　'+(interval?'中心の間隔 '+Number(interval.toFixed(1))+' px':'')+(interval&&interval<s*.85?'　図形が重なる場合は個数を減らしてください。':''));
    }
    function choose(){
      const src=sources[+kind.value-modes.length];
      base=null;cache.clear();
      if(src){
        const bundle=app.photoDrawingBundle([src]);
        if(bundle){
          base={...bundle.marks[0]};
          for(const k of Object.keys(base)){
            if(/^(?:edit|layer|group|shapeId|arrowTarget|leader|wire|pen|chain|pair|regionComment|spotlight|number|copy|measure|lens|fixedParts|connector|dimRise)/.test(k))delete base[k];
          }
          size.value=clamp(Math.round(+base.size||32),24,300);
          color.value=base.color;fill.checked=!!base.fillWithBorder;
        }
      }
      follow.checked=(base?.mode||modes[+kind.value])==='arrow';
    }
    function load(){
      m=items[+pick.value];wrap=wrapOf(m);
      while(kind.options.length>modes.length)kind.options[modes.length].remove();
      sources=[...wrap.querySelectorAll(ui.markSelector)].filter(x=>x!==m&&
        ['circle','rect','triangle','arrow','xmark'].includes(x.dataset.mode)&&!x.dataset.layerHidden&&!x.dataset.lensZoom&&
        !x.dataset.measureKind&&!x.dataset.editLink&&!x.dataset.arcSweep&&!x.dataset.sector);
      sources.forEach((x,i)=>kind.add(new Option('図形から　'+app.photoWorkshopName(ui,x,i),i+modes.length)));
      const selected=sources.findIndex(x=>ui.selected.includes(x));
      if(selected>=0)kind.value=String(selected+modes.length);
      apply.disabled=true;choose();view.load(wrap);
    }
    kind.onchange=()=>{choose();view.draw();};pick.onchange=load;
    for(const el of [layout,count,pitch,size,color,first,margin,offset,reverse,follow,fill])el.oninput=el.onchange=()=>view.draw();
    load();return ()=>view.dispose();
  };
})();
