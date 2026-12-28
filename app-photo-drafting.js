// Explicit endpoints and drawing on a calibrated photograph.
(function(){
    'use strict';
    const P=MaintenanceApp.prototype;
    const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
    const positive=v=>Number.isFinite(v)&&v>0;
    const types=['line','arrow','double','dimension'];
    const names=['直線','矢印','両矢印','寸法線'];
    const units=['mm','cm','m'],factors=[1,10,1000];
    const shape=['circle','rect','triangle','line','arrow','dimension'];
    const format=n=>Number(n.toPrecision(6));
    const sizeOf=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
    const coord=(p,b)=>({x:100*p[0]/b.width,y:100*p[1]/b.height});
    const angle=v=>(v%360+360)%360;
    function point(ctx,p,color,u){
        ctx.beginPath();ctx.arc(...p,4.5*u,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='#0f172a';ctx.lineWidth=1.5*u;ctx.stroke();
    }
    P.photoStraightType=function(d){
        if(!d||d.connector||d.leaderFor||d.editLink||d.arrowTarget||d.penParent||d.measureKind||d.layerHidden==='1'||
            +d.curve||d.wireLinks||d.wireId||d.dimRise||d.patternItem||d.copyGroup||d.animationMotion==='1'||d.fixedParts)return '';
        if(d.mode==='dimension')return 'dimension';
        if(d.mode==='arrow')return +d.arrowHeadHidden?'line':'arrow';
        if(d.mode!=='polyline'||this.parseShiftPhotoCompareFreehandPoints(d.points).length!==2)return '';
        return +d.polylineStartArrow&&+d.polylineEndArrow?'double':+d.polylineEndArrow||+d.polylineStartArrow?'arrow':'line';
    };
    P.photoStraightEnds=function(m,b){
        const d=m.dataset;
        if(d.mode==='polyline'){
            const pts=this.photoLinePixels(m,b);
            return +d.polylineStartArrow&&!+d.polylineEndArrow?pts.reverse():pts;
        }
        const t=(+d.angle||0)*Math.PI/180;
        const x=this.photoMarkPercent(m,'left')*b.width/100,y=this.photoMarkPercent(m,'top')*b.height/100;
        const l=+d.size*Math.max(.7,.86*(+d.stretch||1));
        return [-1,1].map(k=>[x+k*.5*l*Math.cos(t),y+k*.5*l*Math.sin(t)]);
    };
    P.photoStraightData=function(data,kind,ends,b,text='',measured=false){
        const [p,q]=ends||[],length=p&&q&&sizeOf(p,q);
        if(!types.includes(kind)||!(b?.width>0&&b.height>0)||!Number.isFinite(length)||length<.85||
           ends.some(pt=>pt.some((n,i)=>n<-.001||n>(i?b.height:b.width)+.001)))return null;
        const out={...data,fitPhoto:true,realDrawing:'1',arrowHeadHidden:false,polylineStartArrow:false,
            polylineEndArrow:false,text:'',points:[],freehandSourcePoints:[],stretch:1,stretchY:1,angle:0};
        for(const k of ['measureFit','polylineArrowPoints','autoMeasure','dimRise','curve','lineSections','imageX','imageY','imagePoints'])delete out[k];
        if(kind==='line'||kind==='double'){
            out.points=ends.map(t=>coord(t,b));
            Object.assign(out,out.points[0],{mode:'polyline',size:Math.max(24,+data.size||44)});
            out.polylineStartArrow=out.polylineEndArrow=kind==='double';
        }else{
            const size=Math.min(+data.size||44,length/.7);
            Object.assign(out,{mode:kind,angle:angle(Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI),
                ...coord([(p[0]+q[0])/2,(p[1]+q[1])/2],b),size,stretch:length/(.86*size)});
            if(size<24)out.measureFit=size/24;
            if(kind==='dimension'){
                out.text=text;
                if(measured)out.autoMeasure='1';
            }
        }
        return out;
    };
    function preview(ui,mark,record,wrap){
        const t=document.createElement('template');
        t.innerHTML=ui.app.getShiftPhotoCompareMarkHtml(record);
        const fresh=t.content.querySelector(ui.markSelector);
        if(!fresh||!mark.isConnected||ui.app.isShiftPhotoCompareMarkLocked(mark))return;
        return ()=>{
            mark.replaceWith(fresh);
            if(record.mode==='polyline')ui.app.updateShiftPhotoCompareFreehandMark(fresh,record.points);
            ui.app.photoRememberProtection(fresh);ui.app.rememberPhotoRegistrationMarks(wrap);
            return [ui.stateOf(fresh)];
        };
    }
    P.photoLineTypeEditor=function(ui){
        const {app,body,row,wraps,selected,wrapOf,hint,select,say,commit,primary}=ui;
        const all=wraps.flatMap(w=>[...w.querySelectorAll(ui.markSelector)]).filter(m=>app.photoStraightType(m.dataset)&&!app.isShiftPhotoCompareMarkLocked(m));
        if(!all.length)return void hint(body,'写真に直線または矢印を1本描いてください。曲がりのある線、連動・固定中の線、引き出し済みの寸法線は対象外です。');
        const bar=row(body);
        const which=select(bar,'変換する線',all.map((m,i)=>names[types.indexOf(app.photoStraightType(m.dataset))]+'　'+app.photoWorkshopName(ui,m,i)),Math.max(0,all.findIndex(m=>selected.includes(m))));
        const type=select(bar,'変換後の種類',names);
        let m,wrap,record,ends,from;
        const message=hint(body,'');
        const view=app.photoStudioCanvas(ui,'線の変換後の向きと長さを確認',paint);
        const apply=primary('線を変換',()=>{
            if(!view.ready||!record||apply.disabled)return;
            const replace=preview(ui,m,record,wrap);
            if(!replace)return say('編集する線を選び直してください。');
            commit(replace,names[+type.value]+'に変換しました',true);
        },'line-apply');
        function load(){
            m=all[which.selectedIndex];wrap=wrapOf(m);from=app.photoStraightType(m.dataset);
            type.value=from==='line'?'1':'0';apply.disabled=true;view.load(wrap,[m]);
        }
        function paint({ctx:g,scene:{bounds:b,photo:r},unit:u}){
            record=null;apply.disabled=true;
            const scale=app.photoGuideState(wrap)?.scale,kind=types[+type.value];
            ends=app.photoStraightEnds(m,b);
            const [p,q]=ends;
            if(!p||!q)return say('線の両端を確認してください。');
            const n=sizeOf(p,q),text=app.photoLinkedLength(wrap,r,n,scale);
            const data=app.readShiftPhotoCompareMarksFromWrap(wrap).find(v=>v.editId===m.dataset.editId);
            if(data)record=app.photoStraightData(data,kind,ends,b,text,!!scale);
            message.textContent='緑が始点、黄が終点です。'+(kind==='dimension'?(scale?'寸法基準で自動計算します。':'基準がないため元写真の px で表示します。'):'両端を保って変換します。');
            if(!record)return say('両端が写真の中にあり、十分な長さのある線を選んでください。');
            const color=m.dataset.color,t=Math.atan2(q[1]-p[1],q[0]-p[0]);
            app.photoPathEditorStroke(g,ends,'#ffffff',5*u);
            app.photoPathEditorStroke(g,ends,color,2.7*u);
            for(const [i,pt] of ends.entries()){
                g.save();g.translate(...pt);g.rotate(t+(i?Math.PI:0));g.scale(u,u);
                if(kind==='dimension')app.photoPathEditorStroke(g,[[0,-16],[0,16]],color,2);
                if(kind==='double'||kind==='dimension'||kind==='arrow'&&i)app.photoPathEditorStroke(g,[[18,-7],[0,0],[18,7]],color,3);
                g.restore();point(g,pt,i?'#fde047':'#5eead4',u);
            }
            if(kind==='dimension'){
                g.save();g.translate((p[0]+q[0])/2,(p[1]+q[1])/2);g.rotate(t+(Math.cos(t)<0?Math.PI:0));
                g.scale(u,u);g.font='bold 16px sans-serif';g.textAlign='center';
                g.strokeStyle='#fff';g.lineWidth=4;g.strokeText(text,0,-8);g.fillStyle=color;g.fillText(text,0,-8);g.restore();
            }
            apply.disabled=kind===from;
            say(names[types.indexOf(from)]+' → '+names[+type.value]+'　'+text);
        }
        which.onchange=load;type.onchange=()=>view.draw();load();return ()=>view.dispose();
    };

    P.photoCalibratedData=function(kind,spec,center,scene,scale){
        const b=scene?.bounds,r=scene?.photo,f=factors[units.indexOf(spec.unit)]/factors[units.indexOf(scale?.unit)];
        const step=r&&this.photoEstimateLength(scale,r.width,r.height,1);
        if(!step||!positive(f)||!positive(spec.width)||!Number.isFinite(spec.angle)||!shape.includes(kind))return;
        const width=spec.width*f/step,height=kind==='circle'?width:spec.height*f/step;
        const t=spec.angle*Math.PI/180,c=Math.cos(t),s=Math.sin(t);
        const pos=([dx,dy])=>[center[0]+dx*c-dy*s,center[1]+dx*s+dy*c];
        const inside=([x,y])=>x>=r.x-.001&&x<=r.x+r.width+.001&&y>=r.y-.001&&y<=r.y+r.height+.001;
        const data={color:spec.color,stroke:spec.stroke,fitPhoto:true,realDrawing:'1',outline:false};
        if(types.includes(kind)){
            const path=[pos([-width/2,0]),pos([width/2,0])];
            const record=this.photoStraightData({...data,size:36},kind,path,b,this.photoMeasureLabel('length',spec.width*f,scale.unit),true);
            return {path,inside:path.every(inside),record};
        }
        if(!positive(height))return;
        const triangle=kind==='triangle',circle=kind==='circle';
        const path=circle?Array.from({length:96},(_,i)=>pos([width*Math.cos(i*Math.PI/48)/2,width*Math.sin(i*Math.PI/48)/2])):
            (triangle?[[0,-.5],[.5,.5],[-.5,.5]]:[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]).map(([x,y])=>pos([x*width,y*height]));
        const w=width/(triangle?.76:1),h=height/(triangle?.66:1);
        const mid=pos([0,triangle?.01*h:0]);
        const insidePhoto=circle?[[-1,-1],[1,1]].every(([x,y])=>inside([center[0]+x*width/2,center[1]+y*width/2])):path.every(inside);
        const plan={path,inside:insidePhoto,closed:true};
        const small=Math.min(w,h),big=Math.max(w,h);
        if(small<1.2||big>3500||big>small*10)return plan;
        const basis=clamp(Math.sqrt(w*h),big/5,Math.min(700,small*2));
        const size=Math.max(24,basis);
        plan.record={...data,...coord(mid,b),mode:kind,angle:angle(spec.angle),size,stretch:w/size,stretchY:h/size,
            fillWithBorder:spec.fill,fillColor:spec.color,fillPattern:'solid',...(basis<24?{measureFit:Math.max(.05,basis/24)}:{})};
        return plan;
    };
    P.photoCanRedimension=function(m){
        const d=m?.dataset;
        if(!d||this.isShiftPhotoCompareMarkLocked(m)||d.layerHidden||d.fixedParts||d.copyGroup||d.editLink||
            d.patternItem||d.groupId||d.measureKind||d.animationMotion==='1'||d.lensZoom||d.lensGroup||d.penParent||d.shapeVertices||
            d.extraContours||d.arcSweep||d.sector||d.polygon||d.lineSections||d.spotlight||d.circleReading||d.marginSlot)return false;
        return ['rect','circle','triangle'].includes(d.mode)||!!this.photoStraightType(d);
    };
    // Anchors live in the rotated shape's local coordinate system. The
    // triangle's visual centre is offset from the origin used by its mark.
    P.photoPhysicalBox=function(mark,b){
        const d=mark.dataset,kind=this.photoStraightType(d);
        if(kind){
            const ends=this.photoStraightEnds(mark,b),[p,q]=ends;
            if(!p||!q)return;
            const width=sizeOf(p,q);
            if(!positive(width))return;
            return {kind,line:true,width,height:0,center:[(p[0]+q[0])/2,(p[1]+q[1])/2],
                angle:angle(Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI)};
        }
        const triangle=d.mode==='triangle',t=(+d.angle||0)*Math.PI/180;
        const w=+d.size*(+d.stretch||1),h=+d.size*(+d.stretchY||1),shift=triangle?.01*h:0;
        const x=this.photoMarkPercent(mark,'left')*b.width/100,y=this.photoMarkPercent(mark,'top')*b.height/100;
        return {kind:d.mode,angle:+d.angle||0,center:[x+shift*Math.sin(t),y-shift*Math.cos(t)],
            width:w*(triangle?.76:1),height:h*(triangle?.66:1),round:d.mode==='circle'&&Math.abs(w-h)<.001};
    };
    P.photoFixedResize=function(box,width,height,at){
        if(!box||!positive(width)||(!box.line&&!positive(height)))return;
        const [x,y]=box.center,t=box.angle*Math.PI/180,c=Math.cos(t),s=Math.sin(t);
        const move=(u,v)=>[x+u*c-v*s,y+u*s+v*c];
        const anchor=move(at[0]*box.width,at[1]*box.height);
        const center=move(at[0]*(box.width-width),at[1]*(box.height-height));
        return {anchor,center};
    };
    function resized(app,m,data,box,w,h,anchor,scene,scale,step){
        const {center}=anchor,[x,y]=center,t=box.angle*Math.PI/180,c=Math.cos(t),s=Math.sin(t);
        const {bounds:b,photo:r}=scene,inside=([px,py])=>px>=r.x-.001&&py>=r.y-.001&&px<=r.x+r.width+.001&&py<=r.y+r.height+.001;
        const pos=(dx,dy)=>[x+dx*c-dy*s,y+dx*s+dy*c];
        const output={...data,realDrawing:'1',fitPhoto:true};
        for(const k of ['measureFit','wrapWidth','wrapHeight','imageDisplayWidth','imageDisplayHeight','imageX','imageY','imagePoints','freehandSourcePoints'])delete output[k];
        const plan={closed:!box.line};
        if(box.line){
            const ends=plan.path=[pos(-w/2,0),pos(w/2,0)];
            plan.inside=ends.every(inside);
            if(w<.85||w>1e5)return plan;
            if(data.mode==='polyline'){
                const pts=ends.map(p=>coord(p,b));
                if(+m.dataset.polylineStartArrow&&!+m.dataset.polylineEndArrow)pts.reverse();
                Object.assign(output,pts[0],{points:pts});
            }else{
                const size=Math.min(data.size||44,w/.7);
                if(size<1.2||w/(.86*size)>1000)return plan;
                if(size<24)output.measureFit=size/24;
                Object.assign(output,coord(center,b),{size,stretch:w/(.86*size)});
                if(data.mode==='dimension'){
                    output.autoMeasure='1';output.text=app.photoMeasureLabel('length',w*step,scale.unit);
                }
            }
        }else{
            const circle=box.kind==='circle',tri=box.kind==='triangle';
            plan.path=circle?Array.from({length:120},(_,i)=>pos(w/2*Math.cos(i*Math.PI/60),h/2*Math.sin(i*Math.PI/60))):
                (tri?[[0,-.5],[.5,.5],[-.5,.5]]:[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]).map(([u,v])=>pos(w*u,h*v));
            const rx=Math.hypot(c*w,s*h)/2,ry=Math.hypot(s*w,c*h)/2;
            plan.inside=circle?inside([x-rx,y-ry])&&inside([x+rx,y+ry]):plan.path.every(inside);
            const dx=w/(tri?.76:1),dy=h/(tri?.66:1),small=Math.min(dx,dy),big=Math.max(dx,dy);
            if(small<1.2||big>3500||big>small*10)return plan;
            const base=clamp(data.size,big/5,Math.min(700,small*2)),size=Math.max(24,base);
            Object.assign(output,coord(pos(0,tri?.01*dy:0),b),{size,stretch:dx/size,stretchY:dy/size});
            if(base<24)output.measureFit=base/24;
        }
        plan.record=output;return plan;
    }
    P.photoRealSizeEditor=function(ui){
        const {app,body,row,wraps,selected,wrapOf,hint,select,say,commit,primary,check,button}=ui;
        const all=wraps.flatMap(w=>[...w.querySelectorAll(ui.markSelector)]).filter(m=>app.photoCanRedimension(m));
        if(!all.length)return void hint(body,'写真に丸・四角・三角・直線・矢印・寸法線を描いてください。変形した頂点や曲線、固定・連動中の図形は対象外です。');
        const top=row(body);
        const which=select(top,'寸法を変える図形',all.map((m,i)=>app.photoWorkshopName(ui,m,i)),Math.max(0,all.findIndex(m=>selected.includes(m))));
        const unit=select(top,'変更する単位',units);
        const calibrate=button(top,'寸法基準を指定',()=>{
            ui.context._measureTarget=wrap;try{ui.render('measure');}finally{delete ui.context._measureTarget;}
        },'resize-calibrate');
        const bar=row(body),field=key=>app.photoNumericField(ui,bar,key,20,.000001,1e8,'any');
        const width=field('幅'),height=field('高さ'),lock=check(bar,'縦横比を保つ',false);
        const fixed=select(bar,'固定する位置',['中心']);
        const note=hint(body,'');
        const view=app.photoStudioCanvas(ui,'寸法変更の見本。黄色の点が動かさない位置です。',paint);
        let mark,wrap,scale,box,step,data,record,anchors,prior;
        const apply=primary('この寸法に変更',()=>{
            if(!record||!view.ready||apply.disabled||!app.photoCanRedimension(mark))return;
            const replace=preview(ui,mark,record,wrap);
            if(!replace)return say('図形を選び直してください。');
            commit(replace,'固定点を保って寸法を変更しました。',true);
        },'resize-real');
        function load(){
            mark=all[which.selectedIndex];wrap=wrapOf(mark);scale=app.photoGuideState(wrap)?.scale;
            data=app.readShiftPhotoCompareMarksFromWrap(wrap).find(q=>q.editId===mark.dataset.editId);
            const r=app.getShiftPhotoCompareDisplayImageRect(wrap);
            box=app.photoPhysicalBox(mark,app.getShiftPhotoCompareMarkLayerRect(wrap));
            step=r?.width&&app.photoEstimateLength(scale,r.width,r.height,1);
            unit.selectedIndex=prior=Math.max(0,units.indexOf(scale?.unit));
            apply.disabled=true;record=null;calibrate.textContent=scale?'寸法基準を変更':'寸法基準を指定';
            if(!box)return say('長さのある図形を選び直してください。');
            const label=box.line?'長さ':box.round?'直径':'幅';
            width.parentElement.firstChild.nodeValue=label;width.setAttribute('aria-label',label);
            height.parentElement.hidden=lock.parentElement.hidden=!!(box.line||box.round);
            lock.checked=false;
            anchors=box.line?[[0,0],[-.5,0],[.5,0]]:[[0,0],[-.5,0],[.5,0],[0,-.5],[0,.5]];
            const labels=box.line?['中心','始点','終点（矢先）']:['中心','左端','右端','上端','下端'];
            if(box.kind==='rect'){labels.push('左上','右上','左下','右下');anchors.push([-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]);}
            fixed.replaceChildren(...labels.map((v,i)=>new Option(v,String(i))));
            for(const f of [unit,width,height,fixed,lock])f.disabled=!step;
            width.value=step?format(step*box.width):'';height.value=step&&!box.line?format(step*box.height):'';
            note.textContent=step?'黄色の点を固定します。写真内の基準と同じ平面での目安です。回転した図形では、端や角も図形と一緒に回転します。':
                '先に長さの分かる2点で寸法基準を保存してください。';
            view.load(wrap,[mark]);
        }
        function paint({ctx:g,unit:u,scene}){
            apply.disabled=true;record=null;
            if(!step||!scale)return say('寸法基準が必要です。');
            const factor=factors[unit.selectedIndex]/factors[units.indexOf(scale.unit)]/step;
            const w=width.valueAsNumber*factor,h=box.line?0:box.round?w:height.valueAsNumber*factor;
            const anchor=app.photoFixedResize(box,w,h,anchors[fixed.selectedIndex]);
            if(!anchor||!data)return say('正の値を入力してください。');
            const plan=resized(app,mark,data,box,w,h,anchor,scene,scale,step);
            const {path,inside,closed}=plan,color=inside?data.color:'#f43f5e';
            g.beginPath();for(const p of path)g.lineTo(...p);if(closed)g.closePath();
            if(closed&&mark.dataset.fillWithBorder==='1'){g.fillStyle=data.fillColor||color;g.globalAlpha=.8;g.fill();g.globalAlpha=1;}
            g.lineWidth=5*u;g.strokeStyle='#fff';g.stroke();g.lineWidth=2.5*u;g.strokeStyle=color;g.stroke();
            if(box.line)for(const [i,pt] of path.entries()){
                if(box.kind==='line'||box.kind==='arrow'&&!i)continue;
                g.save();g.translate(...pt);g.rotate(box.angle*Math.PI/180+i*Math.PI);g.scale(u,u);
                app.photoPathEditorStroke(g,[[16,-7],[0,0],[16,7]],color,3);g.restore();
            }
            point(g,anchor.anchor,'#facc15',u*1.5);
            if(!inside)return say('写真からはみ出します。固定する位置か寸法を変更してください。');
            if(!plan.record)return say('この大きさや縦横比では変更できません。');
            record=plan.record;apply.disabled=Math.abs(w-box.width)+Math.abs(h-box.height)<.0005;
            const show=(a,b)=>format(a/factor)+(height.parentElement.hidden?'':' × '+format(b/factor))+' '+units[unit.selectedIndex];
            say(show(box.width,box.height)+' → '+show(w,h));
        }
        which.onchange=load;fixed.onchange=view.draw;
        unit.onchange=()=>{
            const ratio=factors[prior]/factors[unit.selectedIndex];prior=unit.selectedIndex;
            for(const f of [width,height])if(f.value)f.value=format(f.valueAsNumber*ratio);
            view.draw();
        };
        const sync=f=>{
            if(lock.checked&&f.value){
                if(f===width)height.value=format(f.valueAsNumber*box.height/box.width);
                else width.value=format(f.valueAsNumber*box.width/box.height);
            }
            view.draw();
        };
        lock.onchange=()=>sync(width);
        for(const f of [width,height])f.oninput=f.onchange=()=>sync(f);
        load();return view.dispose;
    };
    P.photoRealDrawEditor=function(ui){
        const {app,body,row,wraps,selected,wrapOf,hint,select,say,commit,primary,check,button}=ui;
        const bar=row(body);
        const index=wraps.indexOf(ui.context.realPhoto||(selected[0]&&wrapOf(selected[0])));delete ui.context.realPhoto;
        const pick=select(bar,'作図する写真',wraps.map(ui.photoName),Math.max(0,index<0?wraps.findIndex(w=>app.photoGuideState(w)?.scale):index));
        const kind=select(bar,'作図する形',['丸','四角','三角','直線','矢印','寸法線']);
        const unit=select(bar,'作図単位',units);
        const spec=row(body);
        const field=(key,v)=>app.photoNumericField(ui,spec,key,v,.0001,1e7,'any');
        const width=field('直径',20),height=field('高さ',50);
        width.dataset.guide='size';
        const rot=app.photoNumericField(ui,spec,'角度 °',0,-360,360,.1);
        const ink=app.photoEditorColor(ui,spec,'作図色');
        const fill=check(spec,'塗りつぶす',false);
        const reference=row(body),note=ui.node(reference,'span',null,'pp-reference');
        const calibrate=button(reference,'基準を指定',()=>{
            ui.context._measureTarget=wrap;
            ui.render('measure');
            delete ui.context._measureTarget;
        },'real-calibrate');
        button(reference,'描いた図形の実寸を変更',()=>ui.render('realSize'),'real-resize');
        button(reference,'中央に戻す',()=>{center=[.5,.5];view.draw();},'real-center');
        hint(body,'写真を押すかドラッグして中心を指定します。寸法は同一平面での目安です。遠近や傾きがあると誤差が出ます。');
        const view=app.photoStudioCanvas(ui,'実寸図形を置く位置',paint);
        let wrap,scale,record,center=[.5,.5],drag,prior=0;
        const apply=primary('この寸法で追加',()=>{
            if(!view.ready||!record||apply.disabled)return;
            commit(()=>app.photoCreateMany(wrap,[record]),kind.selectedOptions[0].text+'を追加しました',true);
        },'real-apply');
        function update(){
            const k=shape[kind.selectedIndex],line=types.includes(k);
            const label=line?'長さ':k==='circle'?'直径':'幅';
            width.parentElement.firstChild.nodeValue=label;width.setAttribute('aria-label',label);
            height.parentElement.hidden=line||k==='circle';
            rot.parentElement.hidden=k==='circle';fill.parentElement.hidden=line;
            view.draw();
        }
        function load(){
            wrap=wraps[pick.selectedIndex];scale=app.photoGuideState(wrap)?.scale;drag=null;
            center=[.5,.5];apply.disabled=true;
            note.textContent=scale?'寸法基準　'+scale.length+' '+scale.unit:'先に長さが分かる区間の両端を指定して、基準を保存してください。';
            calibrate.textContent=scale?'基準を変更':'寸法基準を指定';
            view.load(wrap);update();
        }
        function paint({ctx:g,scene,unit:u}){
            apply.disabled=true;record=null;
            if(!scale)return say('寸法基準が必要です。');
            const r=scene.photo,pt=[r.x+center[0]*r.width,r.y+center[1]*r.height];
            const k=shape[kind.selectedIndex],name=units[unit.selectedIndex];
            const v={width:width.valueAsNumber,height:height.valueAsNumber,unit:name,color:ink.value,
                angle:k==='circle'?0:rot.valueAsNumber,fill:fill.checked,stroke:clamp((app._shiftPhotoCompareMarkStroke||100)/100,.35,3)};
            if([width,height,rot].some(el=>!el.parentElement.hidden&&(!el.validity.valid||!Number.isFinite(el.valueAsNumber))))return say('入力欄の値を確認してください。');
            const plan=app.photoCalibratedData(k,v,pt,scene,scale);
            if(!plan)return say('正の寸法を入力してください。');
            const {path,inside,closed}=plan;
            const color=inside?ink.value:'#e11d48';
            g.beginPath();for(const p of path)g.lineTo(...p);if(closed)g.closePath();
            if(v.fill&&closed){g.globalAlpha=.88;g.fillStyle=color;g.fill();g.globalAlpha=1;}
            g.strokeStyle='#fff';g.lineWidth=4*u;g.stroke();g.strokeStyle=color;g.lineWidth=2.3*u;g.stroke();
            if(!closed){
                for(const [i,p] of path.entries()){
                    if(k==='dimension'||k==='arrow'&&i){
                        g.save();g.translate(...p);g.rotate(v.angle*Math.PI/180+i*Math.PI);g.scale(u,u);
                        app.photoPathEditorStroke(g,[[15,-7],[0,0],[15,7]],color,3);g.restore();
                    }
                    point(g,p,color,u);
                }
            }
            point(g,pt,'#fde68a',u);
            if(!inside)return say('写真からはみ出しています。中心点を移すか寸法を調整してください。');
            if(!plan.record)return say('この大きさや縦横比では作図できません。寸法を調整してください。');
            record=plan.record;apply.disabled=false;
            say((k==='circle'?'直径 ':!closed?'長さ ':'')+v.width+(height.parentElement.hidden?'':' × '+v.height)+' '+name+'　'+(v.angle?v.angle+'°':''));
        }
        unit.onchange=()=>{
            const ratio=factors[prior]/factors[unit.selectedIndex];prior=unit.selectedIndex;
            for(const field of [width,height])if(field.value)field.value=format(field.valueAsNumber*ratio);
            view.draw();
        };
        kind.onchange=update;pick.onchange=load;
        for(const f of [width,height,rot,ink,fill])f.oninput=f.onchange=()=>view.draw();
        const move=e=>{
            if(!view.ready||e.pointerId!==drag?.id)return;
            const p=view.project(e),r=view.scene.photo;center=[(p[0]-r.x)/r.width,(p[1]-r.y)/r.height];view.draw();
        };
        view.canvas.onpointerdown=e=>{
            if(e.button||drag||!view.ready)return;
            view.canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,center};move(e);
        };
        view.canvas.onpointermove=move;
        view.canvas.onpointerup=e=>{if(drag?.id===e.pointerId){move(e);drag=null;}};
        view.canvas.onpointercancel=view.canvas.onlostpointercapture=e=>{if(e.pointerId===drag?.id){center=drag.center;drag=null;view.draw();}};
        ui.keyboard(e=>{
            const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
            if(!dir||!view.ready||e.target!==view.canvas)return false;
            const r=view.scene.photo;
            center=center.map((v,i)=>clamp(v+dir[i]*(e.shiftKey?10:1)/(i?r.height:r.width),0,1));
            view.draw();return true;
        });
        load();return ()=>view.dispose();
    };
})();
