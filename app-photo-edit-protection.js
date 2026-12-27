// Partial locks constrain editor gestures, never the photo-to-screen projection.
(function(){
    'use strict';
    const P=MaintenanceApp.prototype;
    const drawings='.shift-photo-compare-mark:not([data-animation-ghost="1"]):not([data-drawing-preview])';
    const single=(s,alphabet)=>typeof s==='string'&&s.length<=12?[...alphabet].filter(k=>s.includes(k)).join(''):'';
    const flags={p:'位置',s:'サイズ',a:'回転',c:'色',w:'線の太さ',t:'文字'};
    const pointPath=d=>['freehand','polyline'].includes(d.mode);
    const bound=d=>d.editLink||d.leaderFor||d.penParent||d.connector||d.arrowTarget||d.numberLegend||d.regionComment==='1';
    const valid=d=>d&&!bound(d)&&['rect','circle','triangle','text','callout','boxedText','number','arrow','dimension','xmark','image','freehand','polyline'].includes(d.mode);
    P.canPartLockPhoto=valid;
    const locks=new WeakMap();
    const defaults='psa';
    P.photoSetNumberLabel=function(m,text){
        const child=[...m.childNodes].find(n=>n.nodeType===3);
        if(child)child.nodeValue=text;else m.prepend(document.createTextNode(text));
        m.dataset.text=text;
    };
    P.photoFixedParts=function(d){return valid(d)?single(d.fixedParts,defaults):'';};
    P.photoCopyParts=function(d){return single(d?.copyParts,'psacwt')||defaults;};
    P.photoPartFixed=function(m,k){return !!m?.dataset?.fixedParts&&this.photoFixedParts(m.dataset).includes(k);};
    P.photoEditDenied=function(states,part,quiet=false){
        if(!states.some(s=>this.photoPartFixed(s.mark,part)))return false;
        if(!quiet)this.showShiftPhotoCompareActionMessage?.(flags[part]+'を固定中です。「部分ロック」で変更できます。');
        return true;
    };
    P.photoConstrainSettings=function(m,settings){
        const d=m.dataset;
        if(!d?.fixedParts)return settings;
        const parts=this.photoFixedParts(d),v={...settings};
        if(parts.includes('s')){delete v.size;delete v.stretch;delete v.stretchY;}
        if(parts.includes('a'))delete v.angle;
        return v;
    };
    const box=pts=>{
        let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity;
        for(const p of pts){a=Math.min(a,p.x);b=Math.min(b,p.y);c=Math.max(c,p.x);d=Math.max(d,p.y);}
        return {cx:(a+c)/2,cy:(b+d)/2,w:c-a,h:d-b};
    };
    // For paths keep the protected centre and extents in the path's own axes.
    function local(pts,b,angle){
        const c=Math.cos(angle),s=Math.sin(angle);
        return pts.map(p=>({x:c*b.width*p.x-s*b.height*p.y,y:s*b.width*p.x+c*b.height*p.y}));
    }
    function measurePath(app,m){
        const d=m.dataset,pts=app.parseShiftPhotoCompareFreehandPoints(d.points),b=m.parentElement?.getBoundingClientRect();
        if(!pts.length||!b?.width||!b.height)return;
        const angle=(+d.angle||0)*Math.PI/180;
        return {pts,b,angle,rect:box(pts),extent:box(local(pts,b,-angle))};
    }
    P.photoRememberProtection=function(m){
        const d=m.dataset,parts=this.photoFixedParts(d);
        if(!parts){locks.delete(m);return;}
        const path=pointPath(d)?measurePath(this,m):null;
        locks.set(m,{parts,left:m.style.left,top:m.style.top,angle:d.angle,size:d.size,stretch:d.stretch,stretchY:d.stretchY,path});
    };
    P.enforcePhotoProtection=function(wrap,project=false){
        if(!wrap?.querySelectorAll)return;
        for(const m of wrap.querySelectorAll(drawings+'[data-fixed-parts]')){
            const d=m.dataset,prev=locks.get(m),parts=this.photoFixedParts(d);
            if(project||!prev||!parts||prev.parts!==parts){this.photoRememberProtection(m);continue;}
            const keep=k=>parts.includes(k),path=pointPath(d);
            const restore=(key,prop,suffix,def)=>{
                if(prev[key]===d[key])return;
                d[key]=String(prev[key]||def);
                m.style.setProperty(prop,d[key]+suffix);
            };
            if(keep('s')){
                restore('size','--mark-size','px',56);
                restore('stretch','--mark-scale-x','',1);
                restore('stretchY','--mark-scale-y','',1);
            }
            if(!path){
                if(keep('p')){
                    if(m.style.left!==prev.left)m.style.left=prev.left;
                    if(m.style.top!==prev.top)m.style.top=prev.top;
                }
                if(keep('a'))restore('angle','--mark-rotate','deg',0);
                continue;
            }
            const old=prev.path,now=measurePath(this,m);
            if(!old||!now)continue;
            const {b,rect,extent,angle}=now;
            if(keep('a')&&Math.abs(angle-old.angle)>.000001){
                d.angle=prev.angle||'0';
                this.updateShiftPhotoCompareFreehandMark(m,old.pts);
                continue;
            }
            const sx=keep('s')&&extent.w>.001?old.extent.w/extent.w:1,sy=keep('s')&&extent.h>.001?old.extent.h/extent.h:1;
            const dx=keep('p')?old.rect.cx-rect.cx:0,dy=keep('p')?old.rect.cy-rect.cy:0;
            if(Math.abs(sx-1)+Math.abs(sy-1)+Math.abs(dx)+Math.abs(dy)<.00005)continue;
            const proj=local(now.pts,b,-angle).map(p=>({
                x:extent.cx+(p.x-extent.cx)*sx,y:extent.cy+(p.y-extent.cy)*sy
            }));
            const mapped=local(proj,{width:1,height:1},angle).map(p=>({x:p.x/b.width,y:p.y/b.height}));
            const next=box(mapped),center=keep('p')?old.rect:rect;
            const fixed=mapped.map(p=>({x:p.x+center.cx-next.cx,y:p.y+center.cy-next.cy}));
            this.updateShiftPhotoCompareFreehandMark(m,fixed);
        }
    };
    P.photoProtectEditor=function(ui){
        const {app,body,selected,wraps,global,wrapOf,photoName,node,row,primary,check,hint,stateOf,commit,say}=ui;
        const all=[...wraps,global].filter(Boolean).flatMap(w=>[...w.querySelectorAll(drawings)]).filter(m=>valid(m.dataset)&&!app.isShiftPhotoCompareMarkLocked(m));
        if(!all.length)return void hint(body,'固定できる図形がありません。全体ロックを解除するか、連動している場合は元の図形を選択してください。');
        hint(body,'固定する項目にチェックします。色・線の太さ・文字の内容は引き続き編集できます。すべて外すと解除します。');
        const choice=row(body),pick=ui.select(choice,'固定する図形',[]),list=node(body,'div',null,'pw-checks');
        const first=ui.context.workshopMark;delete ui.context.workshopMark;
        const chosen=all.filter(m=>first?m===first:selected.includes(m));
        if(chosen.length>1)pick.add(new Option('選択した '+chosen.length+'件','all'));
        all.forEach((m,i)=>pick.add(new Option(app.photoWorkshopName(ui,m,i),i)));
        if(chosen.length===1)pick.value=String(all.indexOf(chosen[0]));
        const targets=()=>pick.value==='all'?chosen:[all[+pick.value]];
        const states=new Map(),inputs=new Map();
        for(const k of defaults){
            const input=check(list,flags[k]+'を固定',false);inputs.set(k,input);
            input.onchange=()=>{states.set(k,input.checked);update();};
        }
        const tools=row(body);
        ui.button(tools,'すべて解除',()=>{for(const [k,f] of inputs){f.indeterminate=false;f.checked=false;states.set(k,false);}update();},'unlock-parts');
        const parts=m=>[...defaults].filter(k=>states.get(k)??app.photoPartFixed(m,k)).join('');
        const changes=()=>targets().filter(m=>parts(m)!==app.photoFixedParts(m.dataset));
        const save=primary('固定を反映',()=>commit(()=>changes().map(m=>{
            const p=parts(m);
            if(p)m.dataset.fixedParts=p;else delete m.dataset.fixedParts;
            app.photoRememberProtection(m);
            return stateOf(m);
        }),'部分ロックを更新しました。'),'parts-apply');
        function update(){
            save.disabled=!changes().length;
            say(targets().length+'件　'+changes().length+'件を変更'+([...inputs.values()].some(el=>el.indeterminate)?'　横線は現在の設定を維持します':''));
        }
        function choose(){
            states.clear();
            for(const [k,input] of inputs){
                const v=targets().map(m=>app.photoPartFixed(m,k));
                input.checked=v.every(Boolean);input.indeterminate=!input.checked&&v.some(Boolean);
            }
            update();
        }
        pick.onchange=choose;choose();
        if(selected.length>chosen.length)hint(body,'すべてをロックした図形と、元の図形に追従する注釈は対象外です。');
    };

    // The original three axes remain the default for existing linked copies.
    P.photoCopyOptions=function(ui,bar,toggle){
        const {app,body,node,row,check,selected,button,commit,say,wrapOf,overlay,stateOf,hint}=ui;
        const groups=new Set(selected.map(m=>m.dataset.copyGroup).filter(Boolean));
        const scope=node(body,'div',null,'pw-copy-parts'),title=node(scope,'strong','連動する項目');
        const options=row(scope),inputs=new Map();
        const initial=app.photoCopyParts(selected.find(m=>m.dataset.copyGroup)?.dataset);
        const textMode=d=>['text','callout','boxedText','number','dimension'].includes(d.mode)&&!d.autoMeasure&&!d.editLink;
        for(const [k,label] of Object.entries(flags)){
            const b=check(options,label,initial.includes(k));
            b.disabled=k==='t'&&!selected.some(m=>textMode(m.dataset));
            if(b.disabled)b.checked=false;
            inputs.set(k,b);
        }
        const parts=()=>[...inputs].filter(([k,input])=>input.checked).map(([k])=>k).join('');
        hint(scope,'最初に複製するときは外観もコピーします。その後はチェックした項目だけを双方に反映します。部分ロックを優先します。');
        if(groups.size){
            const tools=row(scope);
            const peers=()=>Array.from(overlay.querySelectorAll('.shift-photo-compare-grid '+drawings+'[data-copy-group]')).filter(m=>groups.has(m.dataset.copyGroup));
            const update=button(tools,'既存の連動を更新',()=>{
                if(!parts())return say('連動する項目を1つ以上選んでください。');
                const all=peers();
                if(all.some(m=>app.isShiftPhotoCompareMarkLocked(m)))return say('連動先の非表示・ロックを解除してから変更してください。');
                commit(()=>{
                    for(const m of all)m.dataset.copyParts=parts();
                    const from=new Map(selected.map(m=>[m.dataset.copyGroup,m]));
                    for(const m of all){
                        const base=from.get(m.dataset.copyGroup);
                        if(base&&m!==base)app.photoTransferNow(base,m,parts());
                    }
                    for(const w of new Set(all.map(wrapOf)))app.rememberPhotoRegistrationMarks(w);
                    return all.map(stateOf);
                },'選んだ項目を現在の写真に合わせました。');
            },'copy-update');
            update.title='選択中の側を基準に、チェックした項目を揃えて連動します';
        }
        function sync(){
            scope.hidden=!toggle.checked||toggle.disabled;
            const apply=ui.actions.querySelector('[data-anno-action="apply"]');
            if(apply){apply.disabled=toggle.checked&&!parts();apply.textContent=toggle.checked?'コピーして連動':'同じ位置にコピー';}
            if(toggle.checked)say(parts()?'連動　'+[...parts()].map(k=>flags[k]).join('・'):'連動する項目を選んでください。');
            else say('');
        }
        toggle.addEventListener('change',sync);
        for(const f of inputs.values())f.onchange=sync;
        if(groups.size&&!toggle.disabled)toggle.checked=true;
        sync();
        return parts;
    };
    P.photoLinkSignatures=function(m){
        const d=m.dataset;
        return {p:[m.style.left,m.style.top,d.points].join('|'),
            s:[d.size,d.stretch,d.stretchY,d.curve,d.points,d.shapeVertices,d.extraContours,d.cornerRound,d.arcSweep,d.polygon].join('|'),
            a:d.angle||'0',c:[d.color,d.fillColor,d.textColor,d.innerOutlineColor,d.outerOutlineColor,d.polylineFillColor].join('|'),
            w:d.stroke,t:[d.text,d.numberNote].join('|')};
    };
    P.photoTransferParts=function(source,target,from,to,scaled,parts){
        const s=source.dataset,d=target.dataset;
        const got=k=>parts.includes(k)&&!this.photoPartFixed(target,k);
        const settings={};
        if(got('s'))Object.assign(settings,{size:scaled.size,stretch:scaled.stretch,stretchY:scaled.stretchY});
        if(got('a'))settings.angle=scaled.angle;
        if(got('c')){
            for(const k of ['color','fillColor','textColor','innerOutlineColor','outerOutlineColor'])
                if(/^#[\da-f]{6}$/i.test(s[k]||''))settings[k]=s[k];
            if(s.mode==='polyline'&&s.polylineFillColor)d.polylineFillColor=s.polylineFillColor;
        }
        if(got('w'))settings.stroke=+s.stroke||1;
        if(got('t')&&s.mode===d.mode&&!d.autoMeasure&&!d.editLink){
            if(['text','callout','boxedText','dimension'].includes(d.mode))settings.text=s.text||'';
            if(d.mode==='number'){
                d.numberNote=s.numberNote||'';
                d.text=s.text||'';
                this.photoSetNumberLabel?.(target,d.text);
            }
        }
        if(pointPath(s)&&pointPath(d)&&(got('p')||got('s')||got('a'))){
            const read=m=>this.parseShiftPhotoCompareFreehandPoints(m.dataset.points);
            const origin=read(source).map(p=>to.point(from.relative(p))),base=read(target);
            if(origin.length&&base.length){
                const a=box(origin),b=box(base),use=got('s')?origin:base,center=got('s')?a:b;
                const dest=got('p')?a:b,layer=target.parentElement.getBoundingClientRect();
                const delta=((got('a')?+s.angle:+d.angle)-(got('s')?+s.angle:+d.angle))||0;
                const c=Math.cos(delta*Math.PI/180),sn=Math.sin(delta*Math.PI/180);
                const pts=use.map(p=>{
                    const x=(p.x-center.cx)*layer.width,y=(p.y-center.cy)*layer.height;
                    return {x:dest.cx+(x*c-y*sn)/layer.width,y:dest.cy+(x*sn+y*c)/layer.height};
                });
                this.updateShiftPhotoCompareFreehandMark(target,pts);
                delete d.freehandSourcePoints;
                if(got('a'))d.angle=String(scaled.angle);
                delete settings.angle;
            }
        }else if(!pointPath(s)&&!pointPath(d)){
            if(got('p')){
                const p=to.point(from.relative({x:parseFloat(source.style.left),y:parseFloat(source.style.top)}));
                target.style.left=p.x+'%';target.style.top=p.y+'%';
            }
            if(got('s')&&s.mode===d.mode){
                for(const k of ['shapeVertices','extraContours','cornerRound','arcSweep','polygon','curve']){
                    if(s[k])d[k]=s[k];else delete d[k];
                }
            }
        }
        if(Object.keys(settings).length)this.applyShiftPhotoCompareSettingsToMark(target,settings);
        if(got('s'))d.fitPhoto='1';
        if('text' in settings)this.updateShiftPhotoCompareRichTextColorMirror?.(target);
    };
})();
