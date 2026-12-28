// Derived overlays are re-laid out from the current numbers and calibration.
// They do not add selectable copies of the notes or change the source image.
(function(){
  'use strict';
  const P=MaintenanceApp.prototype,units={mm:1,cm:10,m:1000};
  const corners=['br','bl','tr','tl'];
  const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
  P.photoScaleBarSpec=function(value){
    if(!value||!corners.includes(value.corner)||![2,5,10].includes(value.divisions))return;
    const spec={corner:value.corner,divisions:value.divisions};
    if(value.length!=null){
      if(!Number.isFinite(value.length)||value.length<.000001||value.length>1e8||!Object.hasOwn(units,value.unit))return;
      Object.assign(spec,{length:value.length,unit:value.unit});
    }
    return spec;
  };
  // An overlay edited in the photo manager can add a ruler without
    // replacing the caption margin saved in the source document (and vice versa).
    P.photoSheetOutputGuide=function(original,overlay){
        const a=this.normalizePhotoGuide(original),b=this.normalizePhotoGuide(overlay);
        const ruler=b?.scaleBar?b:a;
        return this.normalizePhotoGuide({margin:b?.margin||a?.margin,scale:ruler?.scale,scaleBar:ruler?.scaleBar});
    };
    P.photoScaleBarGeometry=function(r,scale,spec){
    if(!scale||!spec||!r?.width||!r.height)return;
    const unit=spec.unit||scale.unit;
    const full=this.photoEstimateLength(scale,r.width,r.height,r.width)*units[scale.unit]/units[unit];
    if(!Number.isFinite(full)||full<=0)return;
        const ideal=full*.26,base=10**Math.floor(Math.log10(ideal));
    const length=spec.length||+(base*(ideal>=5*base?5:ideal>=2*base?2:1)).toPrecision(7);
    const width=length*r.width/full;
    if(!Number.isFinite(width)||width<r.width*.008||width>r.width*.87)return;
    const h=Math.min(r.width,r.height),s=h*.041,pad=h*.036;
    const x=r.x+(spec.corner[1]==='r'?r.width-pad-width:pad);
    const y=r.y+(spec.corner[0]==='t'?pad+s*1.8:r.height-pad);
    return {x,y,width,s,divisions:spec.divisions,length,unit,title:length+' '+unit};
  };
  // A fixed physical length may cease to fit after recalibration.
    // Keep its corner and tick count but never clamp or mislabel it.
    P.photoAdaptScaleBar=function(r,scale,spec){
        if(!spec?.length||!scale||!r?.width||!r.height||this.photoScaleBarGeometry(r,scale,spec))return spec;
        return {corner:spec.corner,divisions:spec.divisions};
    };
    function ruler(g,b,r){
    const {x,y,width,s,divisions,title}=b;
    g.save();
    g.font='bold '+s+'px sans-serif';g.textAlign='center';g.textBaseline='middle';
    const a=Math.min(.87*r.width,Math.max(width,g.measureText(title).width));
    const cx=clamp(x+width/2,r.x+a/2+s*.42,r.x+r.width-a/2-s*.42);
    g.fillStyle='rgba(10,20,35,.85)';
    g.fillRect(cx-a/2-s*.36,y-2.04*s,a+s*.72,2.4*s);
    g.fillStyle=g.strokeStyle='#ffffff';g.fillText(title,cx,y-1.31*s,a);
    g.lineWidth=s*.1;g.lineCap='square';
    g.beginPath();g.moveTo(x,y);g.lineTo(x+width,y);
    for(let i=0;i<=divisions;i++){
      const u=x+width*i/divisions;
      g.moveTo(u,y);g.lineTo(u,y-s*(i===0||i===divisions?.66:.34));
    }
    g.stroke();g.restore();
  }
  const isDark=hex=>parseInt(hex.slice(1,3),16)*.299+parseInt(hex.slice(3,5),16)*.587+parseInt(hex.slice(5),16)*.114<135;
  const notes=rows=>rows.map(row=>({...row,chars:Array.from(row.note||'（説明なし）')}));
  // Work in a fixed coordinate space so export and preview break lines in
  // the same places even on displays with different pixel densities.
  function layout(rows,w,h,s,cols){
    const cell=w/cols,room=cell/s-3.7;
    if(room<2)return;
    const entries=[];
    let y=0,col=0;
    for(const row of rows){
      let text='',used=0;
      const lines=[];
      // A small compression is preferable to a lone kana on a new line.
      const advance=c=>/[ -~]/.test(c)?.68:1.04;
      const total=row.chars.reduce((a,c)=>a+advance(c),0);
      const limit=total<=room*1.15?total+.01:room;
      for(const c of row.chars){
        const step=advance(c);
        if(used+step>limit&&text&&!/[、。，．）』」]/.test(c)){lines.push(text);text='';used=0;}
        text+=c;used+=step;
      }
      lines.push(text);
      const height=(.86+lines.length*1.28)*s;
      if(y+height>h){y=0;col++;}
      if(col>=cols||height>h)return;
      entries.push({x:col*cell,y,cell,height,label:row.label,lines});
      y+=height;
    }
    return {entries,s};
  }
  function arrange(rows,w,h){
    const data=notes(rows);
    for(let s=38;s>=.05;s*=.92){
      const columns=Math.min(10,rows.length,Math.max(1,Math.ceil(w/h*2)));
      for(let i=1;i<=columns;i++){
        const found=layout(data,w,h,s,i);
        if(found)return found;
      }
    }
  }
  function drawRows(app,g,r,margin,list){
    const side=margin.legend;
    const rows=app.photoRowsForList(list);
    if(!rows.length)return;
    const area=app.photoMarginArea(r,side,margin[side]);
    const scale=Math.min(r.width,r.height)/1000;
    const w=area.width/scale,h=area.height/scale;
    const plan=arrange(rows,w*.96,h*.96);
    if(!plan)return;
    const {s,entries}=plan,dark=isDark(margin.color);
    g.save();g.translate(area.x+area.width*.02,area.y+area.height*.02);g.scale(scale,scale);
    g.beginPath();g.rect(0,0,w*.96,h*.96);g.clip();
    g.textBaseline='middle';
    for(const {x,y,cell,height,label,lines} of entries){
      g.fillStyle=dark?'#a7f3d0':'#115e59';
      g.fillRect(x+s*.18,y+s*.28,s*2.3,s*1.55);
      g.textAlign='center';g.font='bold '+s+'px sans-serif';g.fillStyle=dark?'#142337':'#ffffff';
      g.fillText(label,x+s*1.33,y+s*1.09,s*2.11);
      g.textAlign='left';g.fillStyle=dark?'#ffffff':'#0b1727';g.font='600 '+s+'px sans-serif';
      lines.forEach((v,i)=>g.fillText(v,x+2.93*s,y+(1.09+i*1.28)*s,cell-s*3.3));
      g.fillStyle=dark?'rgba(255,255,255,.3)':'rgba(10,25,50,.2)';
      g.fillRect(x+s*.15,y+height-s*.04,cell-s*.52,s*.036);
    }
    g.restore();
    return {count:rows.length,font:s*scale,labels:rows.map(row=>row.label+'　'+row.note)};
  }
  P.paintPhotoSheetGuides=function(g,r,guide,marks){
    if(!guide||!r?.width||!r.height)return;
    const margin=guide.margin;
    const bar=this.photoScaleBarGeometry(r,guide.scale,guide.scaleBar);
    if(bar)ruler(g,bar,r);
    const legend=margin?.legend&&drawRows(this,g,r,margin,marks.filter(m=>m.dataset.layerHidden!=='1'));
    return {bar,legend};
  };
  const last=new WeakMap();
  P.renderPhotoSheetGuides=function(layer){
    if(!layer?.isConnected||!layer.matches('.shift-photo-compare-mark-layer'))return;
    let pad=layer.querySelector(':scope > .ps-sheet-guides');
    if(!pad&&!layer.querySelector('.photo-work-guides'))return;
    const guide=this.photoGuideState(layer),wrap=layer.closest('.shift-photo-compare-image-wrap');
    if(!guide?.scaleBar&&!guide?.margin?.legend){pad?.remove();return;}
    const image=this.getShiftPhotoCompareDisplayImageRect(wrap),b=layer.getBoundingClientRect();
    if(!image?.width||!b.width||!b.height)return;
    const r={x:image.left-b.left,y:image.top-b.top,width:image.width,height:image.height};
    const list=guide.margin?.legend?this.getShiftPhotoCompareOutputMarks(layer):[];
    const density=Math.min(2.5,Math.max(1,window.devicePixelRatio||1),3200/Math.max(b.width,b.height));
    const signature=JSON.stringify([b.width,b.height,r,density,guide.scale,guide.scaleBar,guide.margin,
      list.filter(m=>m.dataset.mode==='number'||m.dataset.pairRole==='text').map(({dataset:d})=>[d.text,d.numberNote,d.pairId,d.pairRole])]);
    if(pad&&last.get(pad)===signature)return;
    if(!pad){
      pad=document.createElement('canvas');pad.className='ps-sheet-guides';
      pad.setAttribute('role','img');layer.prepend(pad);
    }
    pad.width=Math.ceil(b.width*density);pad.height=Math.ceil(b.height*density);
    const g=pad.getContext('2d');g.scale(pad.width/b.width,pad.height/b.height);
    const {bar,legend}=this.paintPhotoSheetGuides(g,r,guide,list);
    pad.setAttribute('aria-label',[bar&&'縮尺 '+bar.title,...(legend?.labels||[])].filter(Boolean).join('、'));
    pad.hidden=!bar&&!legend;last.set(pad,signature);
  };

  P.photoScaleBarEditor=function(ui){
    const {app,context,selected,wraps,wrapOf,photoName,body,row,select,button,check,hint,say,commit}=ui;
    if(!wraps.length)return hint(body,'写真を開いてください。');
    const target=context.realPhoto||(selected.length&&wrapOf(selected[0]));delete context.realPhoto;
    const top=row(body);
    const pick=select(top,'縮尺バーの写真',wraps.map(photoName),Math.max(0,wraps.indexOf(target)));
    const where=select(top,'縮尺バーの位置',['右下','左下','右上','左上']);
    const ticks=select(top,'目盛りの分割数',['2等分','5等分','10等分'],1);
    const controls=row(body),auto=check(controls,'長さを自動で決める',true);
    const value=app.photoNumericField(ui,controls,'バーの長さ',10,.000001,1e8,'any');
    const unit=select(controls,'バーの単位',Object.keys(units));
    const calibrate=button(controls,'寸法基準を設定',()=>{
      context._measureTarget=wrap;try{ui.render('measure');}finally{delete context._measureTarget;}
    },'bar-calibrate');
    const help=hint(body,'');
    let wrap,guide;
    const view=app.photoStudioCanvas(ui,'縮尺バーの見本。四隅を押して移動できます。',paint);
    const store=next=>commit(()=>{
      app.savePhotoGuide(wrap,{scaleBar:next});
      app.renderPhotoSheetGuides(view.scene.layer);
      return [{wrap}];
    },next?'縮尺バーを配置しました。':'縮尺バーを外しました。');
    const remove=button(controls,'バーを削除',()=>store(null),'bar-remove');
    const apply=ui.primary('縮尺バーを反映',()=>{if(!apply.disabled&&view.ready)store(read());},'bar-apply');
    function read(){
      const spec={corner:corners[where.selectedIndex],divisions:[2,5,10][ticks.selectedIndex]};
      if(!auto.checked)Object.assign(spec,{length:value.valueAsNumber,unit:Object.keys(units)[unit.selectedIndex]});
      return app.photoScaleBarSpec(spec);
    }
    function paint(){
      const scale=guide?.scale,b=app.photoScaleBarGeometry(view.scene.photo,scale,read());
      apply.disabled=!b;unit.disabled=value.disabled=auto.checked||!scale;
      auto.disabled=ticks.disabled=where.disabled=!scale;
      if(!scale)return say('「寸法基準を設定」で長さの分かる2点と実寸を保存してください。');
      if(!b)return say('写真の幅の0.8〜87%に収まる長さにしてください。');
      if(auto.checked){value.value=b.length;unit.selectedIndex=Object.keys(units).indexOf(b.unit);}
      ruler(view.ctx,b,view.scene.photo);
      say(b.title+'　1目盛り '+Number((b.length/b.divisions).toPrecision(5))+' '+b.unit+'　写真の幅の '+Number((100*b.width/view.scene.photo.width).toFixed(1))+'%');
    }
    function load(){
      wrap=wraps[pick.selectedIndex];guide=app.photoGuideState(wrap);
      const old=guide?.scaleBar;
      where.selectedIndex=corners.indexOf(old?.corner||'br');
      ticks.selectedIndex=[2,5,10].indexOf(old?.divisions||5);
      value.value=old?.length||10;unit.selectedIndex=Object.keys(units).indexOf(old?.unit||guide?.scale?.unit||'mm');
      auto.checked=!old?.length;remove.disabled=!old;apply.disabled=true;
      calibrate.textContent=guide?.scale?'寸法基準を変更':'寸法基準を設定';
      help.textContent=guide?.scale?'四隅を押すと移動します。基準と同じ平面の目安です。遠近や角度によって誤差が出ます。':'先に寸法測定で基準を保存します。';
      view.load(wrap,[],{hideGuides:true});
    }
    view.canvas.onclick=e=>{
      if(!view.ready||!guide?.scale)return;
      const [x,y]=view.project(e),r=view.scene.photo;
      where.selectedIndex=(x<r.x+r.width/2?1:0)+(y<r.y+r.height/2?2:0);view.draw();
    };
    for(const f of [where,ticks,value,auto,unit])f.oninput=f.onchange=view.draw;
    pick.onchange=load;load();return view.dispose;
  };
})();
