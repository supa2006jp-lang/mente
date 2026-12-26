(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const shape = d => ['rect','triangle','circle'].includes(d.mode)&&!d.arcSweep;
    const axes = d => [(+d.size||56)*(+d.stretch||1),(+d.size||56)*(+d.stretchY||1)];
    const extent=points=>{
        const x=points.map(p=>p[0]),y=points.map(p=>p[1]);
        return [Math.max(...x)-Math.min(...x),Math.max(...y)-Math.min(...y)];
    };
    // Measure the local contour, before rotation, rather than the screen-aligned
    // selection handles. Stock triangles use only part of their symbol box.
    P.photoShapeDimensions=function(d) {
        const [w,h]=axes(d),rings=this.photoOutlineRings(d,true);
        const [u,v]=rings?extent(rings.flat()):[1,1];
        return {width:u*w,height:v*h,u,v,angle:+d.angle||0};
    };
    P.photoMatchedSize=function(reference,d,flags) {
        const a=this.photoShapeDimensions(reference),b=this.photoShapeDimensions(d);
        const w=(flags.width?a.width:b.width)/b.u,h=(flags.height?a.height:b.height)/b.v;
        const lo=Math.max(24,w/5,h/5),hi=Math.min(700,2*w,2*h);
        if(!Number.isFinite(w+h)||lo>hi+1e-7)return null;
        const size=Math.max(lo,Math.min(hi,+d.size||56));
        return {size,stretch:w/size,stretchY:h/size,angle:flags.angle?a.angle:b.angle};
    };
    P.photoShapePath=function(d,box) {
        const c=Math.cos(box.angle),s=Math.sin(box.angle);
        const rings=d.mode==='circle'?[Array.from({length:56},(_,i)=>{
            const t=i*Math.PI/28;return [Math.cos(t)*.5,Math.sin(t)*.5];
        })]:(box.rings||this.photoOutlineRings(d,true));
        return rings?.map(r=>r.map(([x,y])=>[box.x+x*box.w*c-y*box.h*s,box.y+x*box.w*s+y*box.h*c]));
    };
    P.combinePhotoPaths=function(sets,op,tolerance=.25) {
        if(!Array.isArray(sets)||sets.length<2||!['union','subtract','intersection'].includes(op))return null;
        const simplify=rings=>rings.map(r=>r.length>120?this.simplifyPhotoContour(r,tolerance):r);
        let result=simplify(sets[0]);
        for(const paths of sets.slice(1)){
            const next=this.photoEditContours(result,simplify(paths),op==='intersection'?'intersection':op==='subtract');
            if(!next?.length)return next;
            result=simplify(next);
        }
        return result;
    };
    function shapeEditor(ui,merge) {
        const {app,wraps,global,selected,body,row,button,check,node,select,say,primary,commit,markSelector,wrapOf,stateOf,photoName,hint}=ui;
        const allowed=m=>shape(m.dataset)&&(!merge||(!m.dataset.lensZoom&&!m.dataset.copyGroup&&!m.dataset.lensGroup&&!m.dataset.spotlight));
        const sets=[...wraps,global].filter(Boolean).map(w=>({w,items:[...w.querySelectorAll(markSelector)].filter(allowed)}))
            .filter(s=>s.items.length>1);
        if(!sets.length){
            hint(body,'同じ写真に丸・四角・三角・多角形を2つ以上置きます。'+
                (merge?'拡大窓やスポットライトは対象外です。写真間の連動は解除してください。':'ロックした図形も基準に使えます。'));
            button(row(body),'図形を追加',()=>ui.render('shape'),'new-shape');return;
        }
        const bar=row(body),source=select(bar,'加工する写真',sets.map(s=>photoName(s.w)),Math.max(0,sets.findIndex(s=>s.items.some(m=>selected.includes(m)))));
        const ref=select(bar,'基準の図形',[]);
        const controls=row(body);
        let op='union',ops={},fill,width,height,angle;
        if(merge){
            for(const [id,label]of [['union','合体'],['subtract','型抜き'],['intersection','重なる部分']]){
                ops[id]=button(controls,label,()=>{op=id;if(op==='subtract')fill.checked=true;refresh();},'combine-'+id);
            }
            fill=check(controls,'塗りつぶす',true);fill.onchange=refresh;
        }else{
            width=check(controls,'幅',true);height=check(controls,'高さ',true);angle=check(controls,'角度',false);
            for(const field of [width,height,angle])field.onchange=refresh;
        }
        const tip=hint(body,''),picks=node(body,'div',null,'pa-pick-list');
        const commands=row(body);
        button(commands,'すべて選択',()=>pick(true),'pick-all');
        button(commands,'全解除',()=>pick(false),'pick-none');
        const original=check(commands,'操作前を見る',false);original.onchange=refresh;
        const stage=node(body,'div',null,'pa-flat-preview');
        let wrap,scene,items,base,targets,chosen,plan,seq=0,raw;
        const label=(m,i)=>{
            const d=m.dataset,b=app.photoShapeDimensions(d);
            return (i+1)+'　'+(d.polygon?'多角形':ui.names[d.mode])+' '+Math.round(b.width)+'×'+Math.round(b.height)+
                (app.isShiftPhotoCompareMarkLocked(m)?' 固定':'');
        };
        const apply=primary(merge?'図形を合成':'サイズを反映',()=>{
            if(!plan||apply.disabled||!base.isConnected||targets.some(m=>!m.isConnected||app.isShiftPhotoCompareMarkLocked(m)))return;
            if(merge&&app.isShiftPhotoCompareMarkLocked(base))return;
            commit(()=>{
                if(!merge){
                    const states=[];
                    for(const [m,patch] of plan){
                        app.applyShiftPhotoCompareSettingsToMark(m,patch.data);m.dataset.fitPhoto='1';
                        if(m.dataset.mode==='rect')app.refreshShiftPhotoCompareRectDashDots(m);
                        states.push(stateOf(m));
                    }
                    app.renderPhotoAnnotationMarks(scene.layer);
                    return states;
                }
                const saved=app.readShiftPhotoCompareMarksFromWrap(wrap)[[...wrap.querySelectorAll(markSelector)].indexOf(base)];
                if(!saved)return [];
                const entry={...saved,...plan.get(base).data,mode:'rect',x:raw.x*100/scene.bounds.width,y:raw.y*100/scene.bounds.height,
                    fillWithBorder:fill.checked,angle:0,fitPhoto:true};
                for(const k of ['imageX','imageY','imageDisplayWidth','imageDisplayHeight','arcSweep','cornerRound','copyGroup','measureKind','measureText'])delete entry[k];
                const mark=app.newPhotoAnnotation(wrap,entry);
                if(!mark)return [];
                const ids=new Set(targets.map(t=>t.dataset.shapeId).filter(Boolean));
                if(ids.size){
                    const viewers=[...wrap.querySelectorAll('[data-arrow-target]')].filter(m=>ids.has(m.dataset.arrowTarget));
                    if(viewers.length&&!mark.dataset.shapeId)mark.dataset.shapeId=store.generateId();
                    for(const m of viewers)m.dataset.arrowTarget=mark.dataset.shapeId;
                }
                base.replaceWith(mark);
                for(const m of targets)m.remove();
                app.renderPhotoAnnotationMarks(scene.layer);
                return [stateOf(mark)];
            },merge?'図形を1つにまとめました。輪郭・角丸から調整できます':targets.length+'件の図形を基準にそろえました',true);
        });
        function pick(value){
            for(const [m,el]of chosen)if(!el.disabled)el.checked=value;
            refresh();
        }
        function resetList(){
            const before=chosen,previous=base;
            base=items[+ref.value];chosen=new Map();picks.replaceChildren();
            items.forEach((m,i)=>{
                if(m===base)return;
                const locked=app.isShiftPhotoCompareMarkLocked(m);
                const field=check(picks,label(m,i),!locked&&(before?.get(m)?.checked??(selected.includes(m)||items.length===2||before&&m===previous&&before.get(base)?.checked)));
                field.disabled=locked;chosen.set(m,field);field.onchange=refresh;
                const swatch=node(field.parentElement,'i',null,'pa-color-dot');
                swatch.style.background=m.dataset.color;field.after(swatch);
            });
            if(merge&&fill)fill.checked=base.dataset.fillWithBorder==='1'||op==='subtract';
            refresh();
        }
        function load(){
            ({w:wrap,items}=sets[+source.value]);scene=app.photoReviewScene(wrap);chosen=null;
            ref.replaceChildren();items.forEach((m,i)=>ref.add(new Option(label(m,i),String(i))));
            ref.selectedIndex=Math.max(0,items.findIndex(m=>selected.includes(m)));
            resetList();
        }
        function compute(){
            if(!targets.length)return '下の一覧で、基準と組み合わせる図形を選んでください。';
            const updates=new Map();
            if(!merge){
                const flags={width:width.checked,height:height.checked,angle:angle.checked};
                if(!flags.width&&!flags.height&&!flags.angle)return '幅・高さ・角度のいずれかを選んでください。';
                for(const m of targets){
                    const data=app.photoMatchedSize(base.dataset,m.dataset,flags);
                    if(!data)return 'この縦横比では合わせられません。幅と高さを一緒に選んでください。';
                    updates.set(m,{data});
                }
            }else{
                if(app.isShiftPhotoCompareMarkLocked(base))return '基準の図形のロックを解除してください。';
                if(targets.length>23)return '一度に24個まで合成できます。';
                const shapes=[base,...targets].map(m=>app.photoShapePath(m.dataset,app.photoMaskGeometry(m,scene.projection)));
                const result=app.combinePhotoPaths(shapes,op);
                if(!result)return '輪郭が複雑です。図形を減らしてお試しください。';
                if(!result.length)return '図形が残りません。位置や基準を見直してください。';
                if(op==='subtract'){
                    const area=rings=>Math.abs(rings.reduce((total,r)=>total+r.reduce((sum,[x,y],i)=>{
                        const [u,v]=r[(i+1)%r.length];return sum+x*v-y*u;
                    },0),0));
                    if(Math.abs(area(result)-area(shapes[0]))<.001)return '型抜きする図形を基準に重ねてください。';
                }
                raw=app.photoContourPose(result,{x:0,y:0,angle:0},+base.dataset.size||56);
                if(!raw)return '細かい輪郭が多いため合成できません。図形を減らしてください。';
                const {x,y,...pose}=raw;
                if(x<0||y<0||x>scene.bounds.width||y>scene.bounds.height)return '中心が写真の外になります。位置を調整してください。';
                updates.set(base,{data:{...pose,mode:'rect',angle:0,cornerRound:0,fillWithBorder:fill.checked?'1':'0'},
                    style:{left:x*100/scene.bounds.width+'%',top:y*100/scene.bounds.height+'%'}});
                targets.forEach(m=>updates.set(m,null));
            }
            plan=updates;
            return merge? (targets.length+1)+'個 → 1個　基準の色で合成します':targets.length+'件を変更します。中心位置はそのままです。';
        }
        async function refresh(){
            const id=++seq;apply.disabled=true;plan=null;
            targets=[...chosen].filter(([,f])=>f.checked&&!f.disabled).map(([m])=>m);
            if(!scene)return say('写真が表示されてから開き直してください。');
            for(const [key,b]of Object.entries(ops))b.setAttribute('aria-pressed',String(op===key));
            tip.textContent=!merge?'基準とそろえる項目、変更する図形を選びます。数値は回転前の幅×高さ（px）です。':
                (op==='subtract'?'選んだ図形で基準をくり抜きます。':op==='intersection'?'全てが重なる部分だけを残します。':'選んだ図形を合わせます。')+
                '確定すると元の図形は1つになります。元に戻す操作で分けられます。';
            apply.textContent=merge?({union:'合体する',subtract:'型抜きする',intersection:'重なる部分を残す'})[op]:'選んだ項目を統一';
            const message=compute();say(message);
            try{
                const cv=await scene.render(scene.photo,original.checked||!plan?new Map():plan);
                if(id!==seq||!stage.isConnected)return;
                cv.setAttribute('aria-label','編集後の図形を確認');stage.replaceChildren(cv);
                if(original.checked||!plan){
                    const g=cv.getContext('2d'),f=cv.width/scene.photo.width;
                    items.forEach((m,i)=>{
                        const x=(parseFloat(m.style.left)*scene.bounds.width/100-scene.photo.x)*f;
                        const y=(parseFloat(m.style.top)*scene.bounds.height/100-scene.photo.y)*cv.height/scene.photo.height;
                        const r=Math.min(26,cv.width*.031);g.fillStyle=m===base?'#fbbf24':'#134e4a';
                        g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
                        g.fillStyle=m===base?'#0f172a':'#fff';g.textAlign='center';g.textBaseline='middle';g.font='bold '+r+'px sans-serif';g.fillText(String(i+1),x,y);
                    });
                }
                apply.disabled=!plan||original.checked;
            }catch{if(id===seq)say('画像を再度開いてください。プレビューが作成できませんでした。');}
        }
        source.onchange=load;ref.onchange=resetList;load();
        return ()=>{seq++;};
    }
    P.photoUnifyEditor=ui=>shapeEditor(ui,false);
    P.photoBooleanEditor=ui=>shapeEditor(ui,true);
})();
