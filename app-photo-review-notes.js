(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const validId=v=>typeof v==='string'&&/^[\w-]{1,80}$/.test(v);
    const text=(s,n=120)=>typeof s==='string'?Array.from(s.slice(0,n*2).replace(/[\r\n\t]/g,' ')).slice(0,n).join(''):'';
    const validBox=a=>Array.isArray(a)&&a.length===4&&a.every(v=>Number.isFinite(v)&&v>=0&&v<=1)&&a[0]<a[2]&&a[1]<a[3];
    const stateNames=['未確認','確認済み','要対応'];
    const boxOf=r=>[r.x,r.y,r.right,r.bottom];
    const clamp=(x,a,b)=>Math.min(b,Math.max(x,a));
    const ids=new WeakMap();
    // A photo can be moved to a different grid cell. Store only a compact content
    // identifier, never a second copy of its data URL or the user's file name.
    function photoId(w){
        const img=w.querySelector(':scope > img');
        if(!img)return '';
        const src=img.getAttribute('src')||'';
        let entry=ids.get(img);
        if(!entry||src!==entry.src){
            let a=2166136261,b=5381;
            for(let i=0;i<src.length;i++){
                const c=src.charCodeAt(i);
                a=Math.imul(a^c,16777619);b=Math.imul(b,33)^c;
            }
            entry={src,id:[src.length,a>>>0,b>>>0].map(v=>v.toString(36)).join('-')};
            ids.set(img,entry);
        }
        return entry.id;
    }
    P.photoReviewKey=function(pair){
        return pair.map(w=>photoId(w)+'_'+(this.photoRegistration(w)?.matrix||[]).join(',')).join('/');
    };
    const validKey=s=>typeof s==='string'&&s.length<700&&/^[\w,.+-]+\/[\w,.+-]+$/.test(s);
    const choice=(value,max)=>Number.isInteger(value)&&value>=0&&value<max?value:0;
    const choiceOf=(s,n)=>typeof s==='string'&&n.includes(s)?s:n[0];
    const fieldNames=['未判定','OK','NG','要観察'];
    const kinds=['length','diameter','area'],unitNames=['mm','cm','m'];
    const entryValue=s=>typeof s==='string'&&s.length<=24&&s.trim()!==''&&Number.isFinite(+s)&&+s>=0?s:'';
    function cleanSheet(row) {
        if(!row||(!validId(row.left)&&!validId(row.right)))return null;
        return {left:validId(row.left)?row.left:'',right:validId(row.right)?row.right:'',checked:row.checked!==false,caption:text(row.caption,40),comment:text(row.comment),judge:choice(row.judge,4),
            auto:row.auto!==false,kind:choiceOf(row.kind,kinds),unit:choiceOf(row.unit,unitNames),
            before:entryValue(row.before),after:entryValue(row.after)};
    }
    P.photoSavedReports=function(raw){
        if(!Array.isArray(raw))return [];
        return raw.slice(0,24).filter(x=>validKey(x?.key)&&Array.isArray(x.rows)).map(r=>({
            key:r.key,title:text(r.title,55),rows:r.rows.slice(0,32).map(cleanSheet).filter(Boolean)
        })).filter(r=>r.rows.length);
    };
    P.photoSavedChecks=function(raw){
        if(!Array.isArray(raw))return [];
        const result=[];
        for(const v of raw.slice(0,24)){
            if(!validKey(v?.key)||!Array.isArray(v.items)||!v.items.length||v.items.length>32||v.items.some(z=>!validBox(z?.box)))continue;
            const areas=Array.isArray(v.areas)?v.areas.slice(0,24).filter(a=>validBox(a?.box)).map(a=>({box:a.box.slice(),exclude:a.exclude===true})):[];
            const items=v.items.map(z=>({box:z.box.slice(),state:choice(z.state,3),comment:text(z.comment),
                skip:z.skip===true,group:validId(z.group)?z.group:''}));
            result.push({key:v.key,sensitivity:choice(v.sensitivity,101),detail:choice(v.detail,3),
                light:v.light===true,at:choice(v.at,items.length),areas,items});
        }
        return result;
    };
    const same=(a,b)=>a.key===b.key&&a.sensitivity===b.sensitivity&&a.detail===b.detail&&a.light===b.light&&
        JSON.stringify(a.areas)===JSON.stringify(b.areas)&&a.items.length===b.items.length&&
        a.items.every((v,i)=>v.box.every((c,j)=>Math.abs(c-b.items[i].box[j])<1e-7));
    P.photoCheckBook=function(pair,regions,s,detail,areas){
        const book={key:this.photoReviewKey(pair),sensitivity:s.sensitivity,light:s.brightness,
            detail,at:0,areas:structuredClone(areas),items:regions.map(r=>({box:boxOf(r),state:0,comment:'',skip:false,group:''}))};
        const found=(this.photoGuideState(pair[1])?.checks||[]).find(v=>same(v,book));
        return {book:found||book,saved:!!found};
    };
    P.putPhotoCheckBook=function(pair,book){
        const checks=this.photoGuideState(pair[1])?.checks||[];
        book.key=this.photoReviewKey(pair);
        this.savePhotoGuide(pair[1],{checks:[book,...checks.filter(v=>!same(v,book))].slice(0,24)});
    };
    P.photoCheckEditor=function(ui){
        const {app,body,row,node,wraps,hint,button,photoName,context}=ui;
        const cache=new Map();
        const key=pair=>{
            const k=pair.map(w=>wraps.indexOf(w)).join('/');
            if(!cache.has(k))cache.set(k,app.photoReviewKey(pair));
            return cache.get(k);
        };
        const records=[];
        for(const after of wraps)for(const book of app.photoGuideState(after)?.checks||[]){
            const before=wraps.find(w=>w!==after&&key([w,after])===book.key);
            if(before)records.push({pair:[before,after],book});
        }
        hint(body,records.length?'確認したい行を押すと前後を拡大します。記録は変更後の写真に、検出条件ごとに直近24件まで残ります。':
            '「変化を強調」→「自動囲み」で確認した内容がここに残ります。再開時は同じ写真を2枚開き、補正を同じ状態にしてください。');
        function open(record,at){
            context._comparisonView='diff';context._comparisonShortcut='review';
            if(record)context._resumeCheck={...record,at};
            try{ui.render('align');}finally{delete context._comparisonView;delete context._comparisonShortcut;delete context._resumeCheck;}
        }
        if(wraps.length>1)button(row(body),'自動囲みを開く',()=>open(),'checks-start');
        for(const [i,record]of records.entries()){
            const {book:b,pair}=record;
            const outer=node(body,'section',null,'pa-check-log'),bar=row(outer);
            node(bar,'strong',pair.map(photoName).join(' → ')+'　感度 '+b.sensitivity+'％ ・ '+['小さな変化も','標準','大きな変化だけ'][b.detail]+
                (b.light?' ・ 明るさ補正':'')+(b.areas.length?' ・ 範囲指定あり':''));
            node(outer,'p',stateNames.map((name,s)=>name+' '+b.items.filter(v=>v.state===s).length).join('　'));
            button(bar,'続きから',()=>open(record,b.at),'checks-resume-'+i,'pa-primary');
            const index=b.items.findIndex(v=>!v.state);
            if(index>=0)button(bar,'未確認へ',()=>open(record,index),'checks-next-'+i);
            const list=node(outer,'div',null,'pa-log-items');
            b.items.forEach((v,j)=>{
                const line=button(list,(j+1)+'　'+stateNames[v.state]+(v.skip?' （出力対象外）':'')+(v.comment?'　'+v.comment:''),
                    ()=>open(record,j),'checks-row-'+i+'-'+j);
                line.dataset.checkState=v.state;
            });
        }
    };

    // Source rectangles are expressed in the comparison's frame. Remove
    // letterboxing separately, even when the two originals have different crops.
    const frame={x:0,y:0,w:1,h:1};
    function source(box,f){
        const [x,y,u,v]=box;
        const l=clamp((x-f.x)/f.w,0,1),t=clamp((y-f.y)/f.h,0,1);
        const w=clamp((u-f.x)/f.w,0,1)-l,h=clamp((v-f.y)/f.h,0,1)-t;
        return w>0&&h>0?{x:l+w/2,y:t+h/2,w,h}:null;
    }
    const area=(a,b)=>Math.max(0,(Math.min(a.x+a.w/2,b.x+b.w/2)-Math.max(a.x-a.w/2,b.x-b.w/2)))*
        Math.max(0,(Math.min(a.y+a.h/2,b.y+b.h/2)-Math.max(a.y-a.h/2,b.y-b.h/2)));
    P.photoCheckLayout=function(regions,fit,others=[]){
        const existing=others.slice(),sources=regions.map(z=>source(z.box,fit));
        const side=Math.min(.42,.86/Math.ceil(Math.sqrt(regions.length)));
        return sources.map(r=>{
            if(!r)return null;
            const zoom=clamp(Math.min(.86/r.w,.86/r.h),1.5,2.5);
            const w=Math.min(.88,Math.max(side*.64,r.w*zoom)),h=Math.min(.88,Math.max(side*.64,r.h*zoom));
            let best=Infinity,result;
            for(let j=0;j<=8;j++)for(let i=0;i<=8;i++){
                const p={x:.03+w/2+(.94-w)*i/8,y:.04+h/2+(.91-h)*j/8,w,h};
                const occupied=existing.reduce((sum,other)=>sum+area(p,other),0);
                const covered=sources.reduce((sum,b)=>sum+(b?area(p,b):0),0);
                const distance=Math.hypot(r.x-p.x,r.y-p.y);
                const score=occupied*30+covered*15+area(p,r)*50+.002*distance;
                if(score<best){best=score;result=p;}
            }
            existing.push({...result,w:w+.02,h:h+.045});
            return {r,...result,zoom};
        });
    };
    P.planCheckLenses=function(s,book,color){
        const scenes=s.pair.map(w=>this.photoReviewScene(w));
        if(!s.fit||!scenes.every(v=>v?.image))return null;
        const lenses=scenes.map(v=>this.photoDetailLenses(v));
        const rows=book.items.map((v,i)=>({...v,i})).filter(v=>!v.skip);
        const todo=rows.filter(v=>!v.group||lenses.some(side=>!side.some(f=>f.group===v.group)));
        if(!todo.length)return [];
        const layouts=lenses.map((list,i)=>this.photoCheckLayout(todo,i?frame:s.fit,
            list.map(v=>v.window).filter(Boolean)));
        const entries=[];
        const link=Math.abs(s.fit.w-1)+Math.abs(s.fit.h-1)<.0001;
        for(const [i,z]of todo.entries()){
            const boxes=layouts.map(list=>list[i]);
            if(boxes.some(v=>!v))continue;
            const group=z.group||store.generateId();
            const caption='変化 '+String(z.i+1).padStart(2,'0');
            const pending=[];
            for(let j=0;j<2;j++){
                if(lenses[j].some(v=>v.group===group))continue;
                const {bounds,photo}=scenes[j],{r,w,h,x,y,zoom}=boxes[j];
                const a={x:photo.x+(r.x-r.w/2)*photo.width,y:photo.y+(r.y-r.h/2)*photo.height};
                const b={x:photo.x+(r.x+r.w/2)*photo.width,y:photo.y+(r.y+r.h/2)*photo.height};
                const shape=this.getShiftPhotoCompareDragGeometry('rect',a,b,40)||{size:24,stretch:.5,stretchY:.5,angle:0};
                const unit=Math.hypot(photo.width,photo.height)/100;
                const data={...shape,mode:'rect',color,outline:false,fitPhoto:true,
                    x:(a.x+b.x)*50/bounds.width,y:(a.y+b.y)*50/bounds.height,
                    stroke:clamp(24/shape.size,.35,1),lensZoom:zoom,lensWidth:w*photo.width/unit,
                    lensHeight:h*photo.height/unit,lensX:x*100,lensY:y*100,lensCaption:caption,
                    lensColor:color,lensStroke:2.5,lensPair:group,...(link?{lensGroup:group}:{})};
                pending.push({wrap:s.pair[j],data});
            }
            if(pending.length)entries.push({i:z.i,group,pending});
        }
        return entries;
    };

    const kindLabels=['長さ','直径・幅','面積'];
    const display=v=>Number.isFinite(v)?String(+v.toPrecision(7)):'—';
    const signed=v=>(v>0?'+':'')+display(v);
    P.photoSheetValues=function(record){
        const {kind,unit,before,after}=record;
        const unitLabel=unit+(kind==='area'?'²':'');
        if(!entryValue(before)||!entryValue(after))return null;
        const d=this.photoMetricDelta({value:+before,unit},{value:+after,unit},kind);
        if(!d)return null;
        return {before:d.before,after:d.after,kind,delta:d.delta,rate:d.rate,unit:unitLabel,
            range:kindLabels[kinds.indexOf(kind)]+'  '+display(d.before)+' → '+display(d.after)+' '+unitLabel,
            result:'差 '+signed(d.delta)+' '+unitLabel+'　変化率 '+(d.rate==null?'—':signed(+d.rate.toFixed(2))+'%')};
    };
    // Only use a measurement with its centre inside the source crop. Never
    // combine different measurement kinds or extrapolate from photo pixels.
    P.photoSheetMetric=function(items,frames,scenes){
        const sides=items.map((list,i)=>{
            const f=frames[i]||frames[1-i],p=scenes[i]?.photo;
            if(!f||!p)return [];
            return list.flatMap(v=>{
                if(!Number.isFinite(v.value)||!v.g?.pts?.length)return [];
                const pts=v.g.pts;
                const x=(pts.reduce((s,a)=>s+a[0],0)/pts.length-p.x)/p.width;
                const y=(pts.reduce((s,a)=>s+a[1],0)/pts.length-p.y)/p.height;
                const dx=(x-f.x)*p.width,dy=(y-f.y)*p.height,cos=Math.cos(f.angle||0),sin=Math.sin(f.angle||0);
                const u=(dx*cos-dy*sin)/(f.w*p.width),w=(dx*sin+dy*cos)/(f.h*p.height);
                const dist=Math.hypot(u,w);
                if((f.mode==='circle'?dist:Math.max(Math.abs(u),Math.abs(w)))>.5)return [];
                return [{v,cost:dist+(v.auto?0:2)}];
            });
        });
        let best=Infinity,match=null;
        for(const a of sides[0])for(const b of sides[1]){
            const kind=a.v.kind,cost=a.cost+b.cost;
            if(cost>=best||kind!==b.v.kind)continue;
            const d=this.photoMetricDelta(a.v,b.v,kind);
            if(d){
                best=cost;
                match={kind,unit:a.v.unit,before:String(d.before),after:String(d.after)};
            }
        }
        return match;
    };
    const recordKey=f=>f?.mark.dataset.lensRecord||f?.pair||f?.group||'';
    P.photoSheetRecords=function(pair,lenses,scenes,rows){
        const key=this.photoReviewKey(pair),guide=this.photoGuideState(pair[1]);
        const saved=guide?.reports?.find(r=>r.key===key);
        const books=(guide?.checks||[]).filter(b=>b.key===key);
        const metrics=scenes.map((s,i)=>this.photoMetricRows(pair[i],s));
        const frames=r=>r.ids.map((id,i)=>lenses[i][id]);
        const original=rows.map(r=>({...r}));
        if(saved){
            const seen=lenses.map(()=>new Set());
            rows.length=0;
            for(const entry of saved.rows){
                const ids=[entry.left,entry.right].map((id,i)=>id?lenses[i].findIndex(f=>recordKey(f)===id):-1);
                if(ids.every(id=>id<0))continue;
                ids.forEach((v,i)=>{if(v>=0)seen[i].add(v);});
                rows.push({ids,caption:entry.caption,checked:entry.checked,record:{...entry}});
            }
            // Newly inserted windows stay available after re-opening a saved report.
            for(const r of original){
                r.ids=r.ids.map((v,i)=>seen[i].has(v)?-1:v);
                if(r.ids.some(v=>v>=0))rows.push({...r,checked:false});
            }
        }
        function refresh(r){
            const f=frames(r);
            const ids=f.flatMap(v=>v?[v.pair,v.group].filter(Boolean):[]);
            const check=books.flatMap(b=>b.items).find(v=>v.group&&ids.includes(v.group));
            const picked=this.photoSheetMetric(metrics,f,scenes);
            r.status=check?stateNames[check.state]:'';
            r.measured=picked;
            r.record??={judge:0,comment:check?.comment||'',auto:!!picked,kind:'length',unit:'mm',before:'',after:''};
            if(r.record.auto){
                if(!picked)r.record.auto=false;
                else Object.assign(r.record,picked);
            }
        }
        rows.forEach(refresh.bind(this));
        return {saved,refresh:refresh.bind(this)};
    };
    P.saveSheetRecords=function(ui,pair,lenses,rows,title){
        const key=this.photoReviewKey(pair),reports=this.photoGuideState(pair[1])?.reports||[];
        if(rows.length>32)return ui.say('記録の保存は32行までです。PNGは選択した24行まで保存できます。');
        if(rows.some(r=>r.ids.every(v=>v<0)))return ui.say('各部位で前後どちらかの拡大窓を選んでください。');
        ui.commit(()=>{
            for(const side of lenses)for(const f of side){
                if(!recordKey(f))f.mark.dataset.lensRecord=store.generateId();
            }
            const report={title,key,rows:rows.map(r=>({...r.record,caption:r.caption,checked:r.checked,
                left:recordKey(lenses[0][r.ids[0]]),right:recordKey(lenses[1][r.ids[1]])}))};
            this.savePhotoGuide(pair[1],{reports:[report,...reports.filter(v=>v.key!==key)]});
            return pair.map(wrap=>({wrap}));
        },'写真に点検欄と部位の並び順を記録しました。');
    };

    P.photoSheetFields=function(ui,bar,r,i,draw){
        const {node,select,check}=ui,n=i+1;
        const area=node(bar,'div',null,'pa-report-fields'),v=r.record;
        const judge=select(area,'判定',fieldNames,v.judge);judge.setAttribute('aria-label','判定 '+n);
        judge.onchange=()=>{v.judge=+judge.value;render();};
        const note=node(area,'input');note.type='text';note.placeholder='コメント';note.maxLength=120;
        note.setAttribute('aria-label','部位コメント '+n);note.value=v.comment;
        note.oninput=()=>{v.comment=note.value;draw();};
        const auto=check(area,'窓内の測定値',v.auto);
        auto.setAttribute('aria-label','窓内の測定値 '+n);auto.disabled=!r.measured;
        const kind=select(area,'種類',kindLabels,kinds.indexOf(v.kind));
        kind.setAttribute('aria-label','測定の種類 '+n);
        kind.onchange=()=>{v.kind=kinds[+kind.value];render();};
        const nums=['before','after'].map((key,side)=>{
            const label=side?'変更後':'変更前',field=node(area,'label',label,'pa-field'),el=node(field,'input');
            el.type='number';el.min=0;el.step='any';el.placeholder='任意';el.setAttribute('aria-label','部位寸法 '+n+' '+label);
            el.value=v[key];el.oninput=()=>{v[key]=el.value;render();};
            return el;
        });
        const units=select(area,'単位',unitNames,unitNames.indexOf(v.unit));
        units.setAttribute('aria-label','測定単位 '+n);units.onchange=()=>{v.unit=unitNames[+units.value];render();};
        const output=node(area,'output');output.setAttribute('aria-label','寸法差 '+n);
        auto.onchange=()=>{
            v.auto=auto.checked;
            if(v.auto){
                Object.assign(v,r.measured);
                nums[0].value=v.before;nums[1].value=v.after;
                units.value=unitNames.indexOf(v.unit);kind.value=kinds.indexOf(v.kind);
            }
            render();
        };
        const render=(redraw=true)=>{
            for(const control of [...nums,kind,units])control.disabled=v.auto;
            for(const [i,opt]of Array.from(units.options).entries())opt.textContent=unitNames[i]+(v.kind==='area'?'²':'');
            const value=this.photoSheetValues(v);
            output.textContent=(r.status?'確認状況　'+r.status+'　':'')+(value?value.result:
                v.before||v.after?'前後の数値を入力してください。':'前後の寸法を入れると差が表示されます。');
            area.dataset.judge=v.judge;
            if(redraw)draw();
        };
        render(false);
    };
    P.paintSheetNotes=function(g,row,y,h,label){
        const v=row.record,metric=this.photoSheetValues(v),x=1160,w=400;
        const tone=['#475569','#047857','#b91c1c','#92400e'][v.judge];
        g.fillStyle='#fff';g.fillRect(x,y,w,h);
        g.fillStyle=tone;g.fillRect(x+15,y+14,132,42);
        label(g,fieldNames[v.judge],x+81,y+36,113,25,'white','center');
        const state=[row.status,v.auto?'測定値':metric?'手入力':''].filter(Boolean).join(' ・ ');
        if(state)label(g,state,x+w-17,y+36,w-182,21,'#334155','right');
        label(g,metric?.range||'寸法　—',x+18,y+85,w-36,24,'#0f172a');
        if(metric)label(g,metric.result,x+18,y+122,w-36,23,tone);
        const chars=Array.from(text(v.comment)),count=Math.ceil(chars.length/17);
        if(!count)return;
        const height=Math.min(31,(h-158)/count);
        for(let line=0;chars.length;line++)label(g,chars.splice(0,17).join(''),x+18,y+146+(line+.5)*height,w-36,
            Math.floor(Math.min(21,height*.91)),'#223246');
    };
})();
