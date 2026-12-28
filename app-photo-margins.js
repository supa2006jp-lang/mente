// A non-destructive sheet surrounds the original photograph. Cropping,
// calibration and lenses continue to use the inner, unmodified image.
(function(){
    'use strict';
    const P=MaintenanceApp.prototype;
    const sides=['right','bottom','left','top'],names=['右','下','左','上'];
    const empty=()=>({right:0,bottom:0,left:0,top:0,color:'#ffffff'});
    const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
    const number=(v,lo,hi)=>Number.isFinite(v)&&v>=lo&&v<=hi;
    const round=v=>+v.toFixed(6);
    const textMark=d=>['text','callout','boxedText','number'].includes(d.mode);
    const hasRoom=d=>sides.some(k=>d[k]>0);
    P.photoMarginSpec=function(raw){
        if(!raw||typeof raw!=='object')return null;
        const out=empty();
        for(const k of sides)if(number(raw[k],.04,1))out[k]=round(raw[k]);
        if(/^#[a-f\d]{6}$/i.test(raw.color))out.color=raw.color;
        if(sides.includes(raw.legend)&&out[raw.legend])out.legend=raw.legend;
    return hasRoom(out)?out:null;
    };
    P.photoMarginSlot=function(d){
        if(!d?.marginSlot||(!textMark(d)&&!d.lensZoom)||typeof d.marginSlot!=='string'||d.marginSlot.length>400)return;
        let q;
        try{q=JSON.parse(d.marginSlot);}catch{return;}
        if(!q||!sides.includes(q.side)||!number(q.depth,.04,1)||!number(q.u,0,1)||!number(q.v,0,1))return;
        const {side,depth,u,v}=q;
        const slot={side,depth,u:round(u),v:round(v)};
        if(number(q.x,-1,2)&&number(q.y,-1,2)){slot.x=round(q.x);slot.y=round(q.y);}
        if(number(q.ratio,.1,1.5))slot.ratio=q.ratio;
        return slot;
    };
    P.photoMarginFrame=function(r,d){
        const x=r.x??r.left,y=r.y??r.top,w=r.width,h=r.height;
        const left=x-w*(d?.left||0),top=y-h*(d?.top||0);
        const right=x+w*(1+(d?.right||0)),bottom=y+h*(1+(d?.bottom||0));
        return {x:left,y:top,left,top,right,bottom,width:right-left,height:bottom-top};
    };
    P.photoMarginArea=function(r,side,depth){
        const {x,y,width:w,height:h}=r;
        if(side==='left'||side==='right')return {x:side==='right'?x+w:x-depth*w,y,width:depth*w,height:h};
        return {x,y:side==='bottom'?y+h:y-depth*h,width:w,height:depth*h};
    };
    P.photoMarginFit=function(width,height,iw,ih,d){
        const s=d||empty(),k=Math.min(width/(iw*(1+s.left+s.right)),height/(ih*(1+s.top+s.bottom)));
        const w=k*iw,h=k*ih;
        const left=(width-w*(1+s.right-s.left))/2,top=(height-h*(1+s.bottom-s.top))/2;
        return {left,top,x:left,y:top,width:w,height:h};
    };
    // DOM layout uses fractional CSS pixels. Avoid accumulating rounding
    // error by retaining the measured projection of each path.
    const pathFrames=new WeakMap();
    P.rememberPhotoPathFrame=function(m,b,r){
        pathFrames.set(m,{w:b.width,h:b.height,left:r.left-b.left,top:r.top-b.top,width:r.width,height:r.height});
    };
    P.photoMarginPathFrame=function(m,w,h,img,d){
        const frame=pathFrames.get(m);
        if(frame&&Math.abs(frame.w-w)<.005&&Math.abs(frame.h-h)<.005)return frame;
        return this.photoMarginFit(w,h,img.naturalWidth,img.naturalHeight,d);
    };
    P.layoutPhotoMargin=function(wrap,img){
        const old=wrap.querySelector(':scope > .pp-sheet-bg'),d=this.photoGuideState(wrap)?.margin;
        if(!d){
            if(old){old.remove();wrap.classList.remove('pp-with-sheet');}
            return null;
        }
        const b=this.getShiftPhotoCompareMarkLayerRect(wrap);
        const r=this.photoMarginFit(b.width,b.height,img.naturalWidth,img.naturalHeight,d);
        if(!r.width||!r.height)return d;
        const frame=this.photoMarginFrame(r,d);
        const background=old||document.createElement('div');
        if(!old){background.className='pp-sheet-bg';background.setAttribute('aria-hidden','true');wrap.prepend(background);}
        const style=(el,v)=>{for(const key of ['left','top','width','height'])el.style.setProperty('--pp-'+key,v[key]+'px');};
        style(background,frame);style(wrap,r);background.style.backgroundColor=d.color;
        wrap.classList.add('pp-with-sheet');return d;
    };
    P.photoMarginOutput=function(iw,ih,limit,spec){
        if(!spec)return;
        const s=this.photoMarginFrame({x:0,y:0,width:iw,height:ih},spec);
        const k=Math.min(1,limit/Math.max(s.width,s.height),Math.sqrt(40000000/(s.width*s.height)),16384/Math.max(s.width,s.height));
        const width=Math.max(1,Math.round(s.width*k)),height=Math.max(1,Math.round(s.height*k));
        const w=width/(1+spec.left+spec.right),h=height/(1+spec.top+spec.bottom);
        return {width,height,photo:{x:w*spec.left,y:h*spec.top,width:w,height:h},color:spec.color};
    };
    P.photoPlaceMarginLens=function(lens,r,d){
        const slot=this.photoMarginSlot(d);
        if(!slot)return lens;
        const field=this.photoMarginArea(r,slot.side,slot.depth);
        const pad=Math.min(7*lens.sizeScale,Math.min(field.width,field.height)*.12);
        const label=lens.caption?Math.min(34*lens.sizeScale,field.height*.28):0;
        const c=Math.abs(Math.cos(lens.angle)),s=Math.abs(Math.sin(lens.angle));
        const k=Math.min(slot.ratio||1,(field.width-2*pad)/(c*lens.w+s*lens.h),(field.height-2*pad-label)/(s*lens.w+c*lens.h));
        if(!(k>0))return lens;
        const w=lens.w*k,h=lens.h*k;
        const edgeX=(c*w+s*h)/2+pad,edgeY=(s*w+c*h)/2+pad;
        const x=field.x+clamp(slot.u*field.width,edgeX,field.width-edgeX);
        const y=field.y+clamp(slot.v*field.height,edgeY+(lens.side==='top'?label:0),field.height-edgeY-(lens.side!=='top'?label:0));
        return {...lens,w,h,x,y,edgeX,edgeY,margin:pad,round:lens.round*k,field};
    };

    const rel=(m,r,b)=>({x:(parseFloat(m.style.left)*b.width/100-r.x)/r.width,y:(parseFloat(m.style.top)*b.height/100-r.y)/r.height});
    const styleAt=(r,b,x,y)=>({left:100*(r.x+x*r.width)/b.width+'%',top:100*(r.y+y*r.height)/b.height+'%'});
    const vertical=k=>k==='left'||k==='right';
    const name=k=>names[sides.indexOf(k)];
    const moving=(app,m)=>!app.isShiftPhotoCompareMarkLocked(m)&&!app.photoPartFixed(m,'p')&&!m.dataset.groupId&&
        !m.dataset.copyGroup&&!m.dataset.lensGroup&&!m.dataset.pairId&&!m.dataset.leaderFor&&!m.dataset.measureKind&&!m.dataset.patternItem;
    const same=(u,v)=>JSON.stringify(u)===JSON.stringify(v);
    // Use relative coordinates so a saved sheet is independent of the letterbox.
    function original(app,m,scene){
        const {bounds:b,photo:r}=scene;
        const before=app.photoMarginSlot(m.dataset);
        const lens=!!m.dataset.lensZoom;
        const p=rel(m,r,b);
        const pos=before&&{...before};
        let shape;
        if(lens){
            const box=app.photoLensPad(m,{prepare:true,ignoreMargin:true});
            if(!box)return;
            shape=box.lens;
        }else{
            const a=m.getBoundingClientRect();
            const dx=a.left+a.width/2-b.left-r.x-p.x*r.width,dy=a.top+a.height/2-b.top-r.y-p.y*r.height;
            const factor=before?.ratio||1;
            shape={w:a.width/factor,h:a.height/factor,dx:dx/factor,dy:dy/factor,size:+m.dataset.size/factor};
            if(pos){
                const field=app.photoMarginArea(r,pos.side,pos.depth);
                // Respect normal drags made after the sheet was created.
                pos.u=clamp((r.x+r.width*p.x+dx-field.x)/field.width,0,1);
                pos.v=clamp((r.y+r.height*p.y+dy-field.y)/field.height,0,1);
            }
        }
        return {m,lens,shape,was:before,pos,p,can:moving(app,m)};
    }
    function output(app,item,scene,spec){
        const {photo:r,bounds:b}=scene,{pos,was,p,shape,lens}=item;
        if(!pos||!spec[pos.side]){
            if(!was)return null;
            const x=was.x??.5,y=was.y??.5;
            if(lens)return {data:{marginSlot:''}};
            return {data:{marginSlot:'',size:shape.size},style:styleAt(r,b,x,y),x,y};
        }
        const depth=spec[pos.side],slot={...pos,depth};
        const area=app.photoMarginArea(r,pos.side,depth);
        if(lens){
            const box=app.photoPlaceMarginLens(shape,r,{marginSlot:JSON.stringify(slot),lensZoom:1});
            return {data:{marginSlot:JSON.stringify(slot)},center:[box.x,box.y],w:box.w,h:box.h,area};
        }
        const {w,h,dx,dy,size}=shape;
        const ratio=Math.max(.1,Math.min(1,.88*area.width/Math.max(w,1),.88*area.height/Math.max(h,1)));
        slot.ratio=round(ratio);
        const cap=(dim,t,span)=>{const edge=Math.min(dim/2,span*ratio/2+3);return clamp(t*dim,edge,dim-edge);};
        const cx=area.x+cap(area.width,pos.u,w),cy=area.y+cap(area.height,pos.v,h);
        const x=(cx-dx*ratio-r.x)/r.width,y=(cy-dy*ratio-r.y)/r.height;
        return {style:styleAt(r,b,x,y),data:{size:Math.max(5,size*ratio),marginSlot:JSON.stringify(slot)},
            w:w*ratio,h:h*ratio,x,y,center:[cx,cy],area,tooSmall:w*ratio>area.width||h*ratio>area.height};
    }
    function labelRecord(app,text,where,scene,spec,color){
        const {photo:r,bounds:b}=scene;
        const field=app.photoMarginArea(r,where.side,spec[where.side]);
        const scale=Math.min(Math.max(25,r.width*.067),r.height*.16);
        const chars=Math.max(3,Math.min(48,Math.floor(field.width*.86/(scale*.5))));
        const lines=text.split('\n').flatMap(line=>{
            const out=[];let value='',n=0;
            for(const ch of line){
                const width=/[ -~]/.test(ch)?.6:1;
                if(n+width>chars&&value){out.push(value);value='';n=0;}
                value+=ch;n+=width;
            }
            return out.concat(value);
        });
        const size=Math.min(scale,.86*field.height/(.65*lines.length),.86*field.width/(.54*Math.min(chars,Math.max(...lines.map(s=>s.length)))));
        const shape={size,w:Math.min(field.width*.94,size*.54*chars+8),h:size*.63*lines.length+4,dx:0,dy:0};
        const p=output(app,{pos:where,shape},scene,spec);
        const data={mode:'text',color,text:lines.join('\n'),anchor:'center',textAlign:'center',outline:false,fitPhoto:true,layerName:'説明欄',
            ...p.data,x:parseFloat(p.style.left),y:parseFloat(p.style.top)};
        return {...p,record:data,tooSmall:size<6||lines.length>30};
    }

    // Capture the old projection before changing the paper. All normal marks
    // and freehand point arrays are then reprojected exactly once.
    P.photoSetMargin=function(wrap,next,previous,edits,added,originalWidth){
        const marks=[...wrap.querySelectorAll('.shift-photo-compare-mark:not([data-animation-ghost="1"]):not([data-drawing-preview])')];
        const snapshot=this.addShiftPhotoCompareImageCoordinates(this.readShiftPhotoCompareMarksFromWrap(wrap),wrap);
        marks.forEach((m,i)=>{if(snapshot[i]?.imageDisplayWidth)this.updateShiftPhotoCompareImageAnchor(m,snapshot[i]);});
        this.savePhotoGuide(wrap,{margin:next});
        this.applyShiftPhotoCompareResponsiveImageMarks(wrap,undefined,undefined,previous||null);
        const b=this.getShiftPhotoCompareMarkLayerRect(wrap),image=this.getShiftPhotoCompareDisplayImageRect(wrap);
        const r={x:image.left-b.left,y:image.top-b.top,width:image.width,height:image.height};
        const changed=[];
        for(const {item,patch} of edits){
            const {m}=item;
            if(patch.data.marginSlot)m.dataset.marginSlot=patch.data.marginSlot;
            else delete m.dataset.marginSlot;
            if(patch.style){
                Object.assign(m.style,styleAt(r,b,patch.x,patch.y));
                const size=patch.data.size*image.width/originalWidth;
                this.applyShiftPhotoCompareSettingsToMark(m,{size});
                m.dataset.fitPhoto='1';
            }
            changed.push({mark:m,wrap});
        }
        if(added){
            const data={...added.record,size:added.record.size*image.width/originalWidth};
            const style=styleAt(r,b,added.x,added.y);
            data.x=parseFloat(style.left);data.y=parseFloat(style.top);
            const m=this.newPhotoAnnotation(wrap,data);
            if(m)changed.push({mark:m,wrap});
        }
        this.rememberPhotoRegistrationMarks(wrap);
        this.renderPhotoDrawingLayer(wrap.querySelector('.shift-photo-compare-mark-layer'));
        return changed.length?changed:[{wrap}];
    };
    P.photoMarginEditor=function(ui){
        const {app,context,body,row,node,check,select,button,primary,commit,hint,say,wraps,wrapOf,selected,markSelector}=ui;
        const fromNotes=context.marginNotes;delete context.marginNotes;
        const drafts=fromNotes&&context.marginNotesDrafts||new Map();
        if(drafts.size)hint(body,'入力した説明も「説明欄を反映」でまとめて保存します。');
        const target=context.marginTarget||(!fromNotes&&selected[0]);delete context.marginTarget;
        const top=row(body);
        const pick=select(top,'説明欄の写真',wraps.map(ui.photoName),Math.max(0,fromNotes?wraps.indexOf(fromNotes):target?wraps.indexOf(wrapOf(target)):0));
        const side=select(top,'余白の位置',names);
        const width=app.photoNumericField(ui,top,'余白の幅 %',28,0,100,1);
        const color=app.photoEditorColor(ui,top,'余白の色','#ffffff');
        const remove=button(top,'この辺を解除',()=>{width.value='0';change();},'margin-clear-side');
        const overview=node(body,'div',null,'pp-sheet-sides');
        const shortcuts=sides.map((k,i)=>button(overview,names[i],()=>{side.selectedIndex=i;nextSide();},'margin-'+k));
        const legend=check(top,'番号一覧をこの辺に自動配置',false);
        const list=node(body,'div',null,'pp-sheet-list');
        const controls=row(body);
        const comment=node(node(controls,'label','説明を直接追加','pa-field pp-new-comment'),'textarea');
        comment.maxLength=240;comment.rows=2;comment.placeholder='任意。改行できます';comment.setAttribute('aria-label','説明を直接追加');
        const ink=app.photoEditorColor(ui,controls,'追加する文字の色','#172438');
        const ratio=app.photoNumericField(ui,controls,'窓の大きさ %',100,10,150);
        const arrange=button(controls,'等間隔に並べる',()=>{spread();dirty=true;paint();},'margin-spread');
        const guide=hint(body,'');
        const stage=node(body,'div',null,'pa-pad pa-studio pp-page-preview');
        const canvas=node(stage,'canvas'),g=canvas.getContext('2d');
        canvas.tabIndex=0;canvas.setAttribute('aria-label','説明欄と写真のプレビュー');
        let wrap,items,scene,spec,previous,where,outputBox,positions,active,drag,dirty=false,ready=false,stamp=0,raf=0,edits=[],added;
        const key=()=>sides[side.selectedIndex];
        const slot=(k,p)=>({side:k,depth:spec[k],u:.5,v:.5,x:clamp(p?.x??.5,0,1),y:clamp(p?.y??.5,0,1)});
        const entries=()=>items.filter(o=>o.pos?.side===key());
        const apply=primary('説明欄を反映',()=>{
            if(!ready||drag||apply.disabled||!wrap.isConnected)return;
            if(edits.some(o=>!o.item.m.isConnected||!moving(app,o.item.m)))return say('対象の固定や連動を確認してください。');
            if([...drafts.keys()].some(m=>!wrap.contains(m)||app.isShiftPhotoCompareMarkLocked(m)))
                return say('番号の位置とロックを確認してください。');
            commit(()=>{
                for(const [mark,note] of drafts){
                    if(note.trim())mark.dataset.numberNote=note.trim();
                    else delete mark.dataset.numberNote;
                }
                if(drafts.size)app.refreshPhotoNumberLegend(wrap);
                return app.photoSetMargin(wrap,app.photoMarginSpec(spec),previous,edits,added,scene.photo.width);
            },
                hasRoom(spec)?'説明欄を反映しました。文字は移動ツールで編集できます。':'余白を解除しました');
        },'margin-apply');
        function sync(){
            const k=key(),group=entries();
            for(const [i,s] of sides.entries()){
                shortcuts[i].textContent=names[i]+'　'+Math.round(spec[s]*100)+'%';
                shortcuts[i].setAttribute('aria-pressed',String(k===s));
            }
            remove.disabled=!spec[k];legend.checked=spec.legend===k;
            if(spec.legend)shortcuts[sides.indexOf(spec.legend)].textContent+='　番号一覧';
            for(const o of items){
                o.toggle.checked=o.pos?.side===k;
                o.toggle.parentElement.classList.toggle('pp-active-slot',o===active);
                o.toggle.nextElementSibling.textContent=o.label+(o.pos&&o.pos.side!==k?' （'+name(o.pos.side)+'に配置）':'')+(!o.can?' （固定・連動）':'');
            }
            arrange.disabled=!group.length&&!(where.side===k&&comment.value.trim());
            ratio.parentElement.hidden=!active?.lens||active.pos?.side!==k;
            if(!ratio.parentElement.hidden&&document.activeElement!==ratio)ratio.value=Math.round((active.pos.ratio||1)*100);
            guide.textContent='写真の幅・高さに対する割合で指定します。移す印にチェックして、下の見本でドラッグします。'+
                (items.length?'チェックを外すと元の位置に戻ります。':'文字や拡大窓があれば、ここで余白に移せます。');
            if(spec.legend)guide.textContent=name(spec.legend)+'の番号一覧は、番号の追加・削除・振り直しや説明の編集に追従します。非表示の番号は載せません。';
        }
        function spread(){
            const k=key(),group=entries().map(o=>o.pos);
            if(comment.value.trim()&&where.side===k)group.push(where);
            group.forEach((p,i)=>{
                p.u=vertical(k)?.5:(i+.5)/group.length;
                p.v=vertical(k)?(i+.5)/group.length:.5;
            });
        }
        function paint(){
            const seq=++stamp;
            cancelAnimationFrame(raf);apply.disabled=true;ready=false;sync();
            if(!scene?.photo)return say('写真を読み込んでから開いてください。');
            const r=scene.photo,frame=app.photoMarginFrame(r,spec);
            const changes=new Map(),extra=[],spots=[];
            edits=[];added=null;
            for(const item of items){
                const patch=output(app,item,scene,spec);
                if(!patch)continue;
                if(item.can){
                    edits.push({item,patch});changes.set(item.m,patch);
                    if(patch.center)spots.push({item,patch});
                }else if(item.was&&spec[item.was.side]!==previous?.[item.was.side])return say('この辺に固定・連動中の印があります。先に解除してください。');
            }
            if(comment.value.trim()){
                if(!spec[where.side])return say('新しく説明を追加する辺に余白を指定してください。');
                added=labelRecord(app,comment.value.trim(),where,scene,spec,ink.value);
                const t=document.createElement('template');t.innerHTML=app.getShiftPhotoCompareMarkHtml(added.record);
                const mark=t.content.querySelector(markSelector);
                if(mark)extra.push(mark);
                spots.push({item:null,patch:added});
            }
            for(const [mark,note] of drafts){
                const current=changes.get(mark);
                changes.set(mark,{...current,data:{...current?.data,numberNote:note.trim()}});
            }
            if(spec.legend&&(items.some(o=>o.pos?.side===spec.legend)||added&&where.side===spec.legend)){
                return say('番号一覧と重なります。'+name(spec.legend)+'の文字や拡大窓のチェックを外すか、一覧を別の辺に移してください。');
            }
            outputBox=frame;positions=spots;
            const tooSmall=spots.some(q=>q.patch.tooSmall);
            const invalid=+width.value!==0&&+width.value<4||!width.validity.valid||!width.value;
            const changed=dirty||!!added||!same(previous,app.photoMarginSpec(spec))||items.some(o=>o.pos&&!o.was);
            pick.disabled=!!(dirty||added)&&wraps.length>1;
            raf=requestAnimationFrame(async()=>{
                if(seq!==stamp)return;
                try{
                    const pad=await scene.render(frame,changes,true,{extra,paper:spec.color,margin:spec});
                    if(seq!==stamp||!canvas.isConnected)return;
                    if(canvas.width!==pad.width||canvas.height!==pad.height){
                        canvas.width=pad.width;canvas.height=pad.height;
                        canvas.style.setProperty('--pad-ratio',String(pad.width/pad.height));
                    }
                    g.drawImage(pad,0,0);
                    const unit=canvas.width/Math.max(1,canvas.clientWidth);
                    const sx=pad.width/frame.width,sy=pad.height/frame.height;
                    const area=app.photoMarginArea(r,key(),spec[key()]);
                    if(spec[key()]){
                        g.save();g.strokeStyle='#0f9488';g.lineWidth=2*unit;g.setLineDash([4*unit,3*unit]);
                        g.strokeRect((area.x-frame.x)*sx,(area.y-frame.y)*sy,area.width*sx,area.height*sy);g.restore();
                    }
                    for(const {item,patch} of spots){
                        const [x,y]=patch.center;
                        g.save();g.translate((x-frame.x)*sx,(y-frame.y)*sy);
                        g.strokeStyle=item===active?'#2563eb':'#64748b';g.lineWidth=1.5*unit;
                        g.setLineDash([4*unit,3*unit]);g.strokeRect(-patch.w*sx/2,-patch.h*sy/2,patch.w*sx,patch.h*sy);g.restore();
                    }
                    ready=true;apply.disabled=!!drag||!changed||tooSmall||invalid;
                    const w=scene.image.naturalWidth||scene.image.width,h=scene.image.naturalHeight||scene.image.height;
                    const out=app.photoMarginOutput(w,h,3200,app.photoMarginSpec(spec));
                    say(invalid?'余白は4〜100%で指定します。0で解除します。':tooSmall?'余白を広げるか説明を短くしてください。':
                        !hasRoom(spec)?'余白を取り除きます。':(out.width+' × '+out.height+' px　'+spots.length+'件配置'+(spec.legend?'　番号 '+app.photoNumberRows(wrap).filter(q=>!q.mark.dataset.layerHidden).length+'件':'')));
                }catch(e){if(seq===stamp){console.warn('Sheet preview',e);say('説明欄の見本を作成できませんでした。');}}
            });
        }
        function change(){
            const k=key();
            spec[k]=+width.value>=4?Math.min(1,+width.value/100):0;
            if(width.value==='0'){
                if(spec.legend===k)delete spec.legend;
                if(active?.pos?.side===k)active=null;
                for(const o of entries())if(o.can)o.pos=null;
            }
            dirty=true;paint();
        }
        function nextSide(){
            const k=key();
            if(!spec[k]&&!spec.legend&&!previous&&!dirty&&!items.some(o=>o.pos)&&!comment.value.trim()){
                const c=spec.color;spec=empty();spec.color=c;spec[k]=.28;
            }
            width.value=round(spec[k]*100);
            if(!comment.value.trim())where=slot(k);
            active=entries()[0]||null;paint();
        }
        function useSpace(){
            if(!spec[key()]){spec[key()]=.28;width.value=28;}
        }
        function load(){
            wrap=wraps[pick.selectedIndex];scene=app.photoReviewScene(wrap);
            if(!scene?.photo){apply.disabled=true;return say('写真を開いてください。');}
            previous=app.photoGuideState(wrap)?.margin||null;spec=previous?{...previous}:empty();
            dirty=false;comment.value='';active=drag=null;
            color.value=spec.color;list.replaceChildren();
            items=Array.from(wrap.querySelectorAll(markSelector)).filter(m=>(textMark(m.dataset)||m.dataset.lensZoom)&&!m.dataset.layerHidden)
                .map(m=>original(app,m,scene)).filter(Boolean);
            const chosen=items.filter(o=>o.can&&!fromNotes&&!spec.legend&&(o.m===target||selected.includes(o.m)));
            const k=spec.legend||chosen[0]?.pos?.side||(wrap===fromNotes?sides.find(s=>!items.some(o=>o.was?.side===s)):null)||sides.find(s=>spec[s])||'right';
            if(wrap===fromNotes){spec.legend=k;spec[k]||=.34;dirty=!!drafts.size||!previous?.legend;}
            if(!previous&&!spec[k])spec[k]=.28;
            side.selectedIndex=sides.indexOf(k);width.value=Math.round(spec[k]*100);where=slot(k);
            for(const [i,o] of items.entries()){
                const d=o.m.dataset;
                o.label=(i+1)+' '+(d.layerName||(o.lens?'拡大窓 '+(d.lensCaption||''):d.text?.slice(0,24)||ui.names[d.mode]));
                if(chosen.includes(o)&&!o.pos)o.pos=slot(k,o.p);
                const field=check(list,o.label,!!o.pos);
                field.disabled=!o.can;o.toggle=field;
                field.onchange=()=>{
                    useSpace();
                    if(field.checked){
                        const from=o.pos||o.was||o.p;
                        o.pos=slot(key(),from);active=o;spread();
                    }else{o.pos=null;active=null;}
                    dirty=true;paint();
                };
            }
            list.hidden=!items.length;active=chosen[0]||entries()[0]||null;
            if(chosen.some(o=>!o.was))spread();
            paint();
        }
        function local(e){
            const rect=canvas.getBoundingClientRect(),b=outputBox;
            return [b.x+(e.clientX-rect.left)*b.width/rect.width,b.y+(e.clientY-rect.top)*b.height/rect.height];
        }
        canvas.onpointerdown=e=>{
            if(!ready||drag||e.button)return;
            const [x,y]=local(e),pad=12*outputBox.width/canvas.clientWidth;
            const hit=positions.filter(({patch:p})=>Math.abs(x-p.center[0])<=p.w/2+pad&&Math.abs(y-p.center[1])<=p.h/2+pad)
                .sort((a,b)=>Math.hypot(x-a.patch.center[0],y-a.patch.center[1])-Math.hypot(x-b.patch.center[0],y-b.patch.center[1]))[0];
            if(!hit)return;
            e.preventDefault();canvas.setPointerCapture(e.pointerId);
            active=hit.item;const pos=active?active.pos:where;
            side.selectedIndex=sides.indexOf(pos.side);width.value=Math.round(100*spec[key()]);
            drag={id:e.pointerId,x,y,pos,old:{...pos},patch:hit.patch};apply.disabled=true;
        };
        const move=e=>{
            if(!drag||drag.id!==e.pointerId)return;
            const {x,y,pos,patch:{area,center}}=drag,[u,v]=local(e);
            pos.u=clamp((center[0]+u-x-area.x)/area.width,0,1);
            pos.v=clamp((center[1]+v-y-area.y)/area.height,0,1);
            dirty=true;paint();
        };
        canvas.onpointermove=move;
        canvas.onpointerup=e=>{if(drag?.id===e.pointerId){move(e);drag=null;paint();}};
        canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(drag?.id===e.pointerId){Object.assign(drag.pos,drag.old);drag=null;paint();}};
        comment.oninput=()=>{
            if(!comment.value.trim())where=slot(key());
            else if(!added){useSpace();where=slot(key());spread();}
            active=null;paint();
        };
        color.oninput=color.onchange=()=>{dirty=true;spec.color=color.value;paint();};
        ratio.oninput=ratio.onchange=()=>{if(active?.lens&&active.pos){active.pos.ratio=clamp(+ratio.value/100,.1,1.5);dirty=true;paint();}};
        width.onchange=width.oninput=change;ink.oninput=ink.onchange=paint;
        legend.onchange=()=>{
            if(legend.checked){
                useSpace();spec.legend=key();
                for(const o of entries())if(!o.was&&o.can)o.pos=null;
            }else delete spec.legend;
            dirty=true;paint();
        };
        pick.onchange=load;side.onchange=nextSide;load();
        return ()=>{stamp++;cancelAnimationFrame(raf);};
    };
})();
