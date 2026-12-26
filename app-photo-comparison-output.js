(function () {
    'use strict';
    const P=MaintenanceApp.prototype;
    const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));

    // Group only valid shared pixels in a compact grid. Eight-neighbour
    // components connect small texture gaps without combining distant changes.
    P.photoChangeRegions=function (map,w,h,threshold,detail=1) {
        if(!map?.shared||!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||
            w*h!==map.diff?.length||w*h!==map.valid?.length||w*h>2400000)return [];
        const step=[2,4,7][detail]||4,columns=Math.ceil(w/step),rows=Math.ceil(h/step);
        const counts=new Uint16Array(columns*rows),queue=new Int32Array(counts.length);
        for(let y=0;y<h;y++){
            const row=Math.floor(y/step)*columns;
            for(let x=0;x<w;x++){
                const i=y*w+x;
                if(map.valid[i]&&map.diff[i]>=threshold)counts[row+Math.floor(x/step)]++;
            }
        }
        const minArea=Math.max(4,Math.round(map.shared*([.00004,.00024,.0012][detail]||.00024)));
        const boxes=[];
        for(let k=0;k<counts.length;k++){
            if(!counts[k])continue;
            let head=0,tail=1,area=counts[k],x0=columns,x1=0,y0=rows,y1=0;
            queue[0]=k;counts[k]=0;
            while(head<tail){
                const i=queue[head++],x=i%columns,y=(i-x)/columns;
                x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);
                for(let b=Math.max(0,y-1);b<=Math.min(rows-1,y+1);b++){
                    for(let a=Math.max(0,x-1);a<=Math.min(columns-1,x+1);a++){
                        const j=b*columns+a;
                        if(counts[j]){area+=counts[j];counts[j]=0;queue[tail++]=j;}
                    }
                }
            }
            if(area<minArea)continue;
            const pad=Math.max(5,Math.min(w,h)*.012);
            const x=(x0*step-pad)/w,y=(y0*step-pad)/h;
            boxes.push({x:Math.max(0,x),y:Math.max(0,y),right:Math.min(1,((x1+1)*step+pad)/w),
                bottom:Math.min(1,((y1+1)*step+pad)/h),area});
        }
        return boxes.sort((a,b)=>b.area-a.area).slice(0,32).sort((a,b)=>a.y-b.y||a.x-b.x);
    };
    const boxOf=([x,y,u,v])=>({x:Math.min(x,u),y:Math.min(y,v),w:Math.abs(u-x),h:Math.abs(v-y)});
    const frame={x:0,y:0,w:1,h:1};
    const within=(p,r)=>p[0]>=r.x&&p[1]>=r.y&&p[0]<=r.x+r.w&&p[1]<=r.y+r.h;
    function drawPath(app,ctx,s,w,h){
        const box={x:w/2,y:h/2,w,h};
        ctx.save();ctx.lineJoin=ctx.lineCap='round';
        const path=app.photoInkPath(box,s);
        ctx.lineWidth=s.width*Math.min(w,h)+Math.max(1,Math.min(w,h)*.003);
        ctx.strokeStyle='rgba(8,20,39,.8)';ctx.stroke(path);
        ctx.strokeStyle=s.color;ctx.lineWidth=s.width*Math.min(w,h);ctx.stroke(path);ctx.restore();
    }
    // Map the viewer to an individual photo before adding normal editor marks.
    // This removes both the comparison's and the main grid's letterboxing.
    P.photoComparisonMark=function(s,fit,photo,bounds){
        if(!fit?.w||!fit.h||!photo?.width||!photo.height||!bounds?.width||!bounds.height)return null;
        const points=[];
        for(let i=0;i<s.xy.length;i+=2) {
            const x=clamp((s.xy[i]-fit.x)/fit.w,0,1)*photo.width+photo.x;
            const y=clamp((s.xy[i+1]-fit.y)/fit.h,0,1)*photo.height+photo.y;
            points.push({x,y});
        }
        const scale=p=>({x:p.x*100/bounds.width,y:p.y*100/bounds.height});
        const a=points[0],b=points.at(-1);
        if(!a||!b||points.length<2)return null;
        const width=s.width*Math.min(photo.width/fit.w,photo.height/fit.h);
        const base={color:s.color,fitPhoto:true,outline:false};
        if(s.tool==='pen'||s.tool==='line'){
            const path=points.map(scale);
            const xy=this.fitShiftPhotoComparePenPoints(path,bounds.width,bounds.height);
            return {...base,mode:'freehand',size:50,stroke:clamp(width/4,.1,8),points:xy,...xy[0]};
        }
        const mode=s.tool;
        const geo=this.getShiftPhotoCompareDragGeometry(mode,a,b,44);
        if(!geo)return null;
        return {...base,...geo,...scale(geo),mode,stroke:clamp(width/(.08*geo.size),.35,3)};
    };

    P.photoComparisonReport=function (photo,{title,detail,swatch,caption}) {
        const c=document.createElement('canvas');
        const w=Math.max(640,photo.width), h=photo.height, f=clamp(Math.round(w/48),15,26);
        const margin=Math.round(f*1.15),header=Math.round(3.7*f),footer=caption?Math.round(2.6*f):0;
        c.width=w;c.height=header+h+footer;
        const ctx=c.getContext('2d');
        ctx.fillStyle='#101b2e';ctx.fillRect(0,0,c.width,c.height);
        ctx.fillStyle='#5eead4';ctx.fillRect(0,0,Math.round(.29*f),header);
        ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillStyle='#fff';
        ctx.font='bold '+Math.round(1.15*f)+'px sans-serif';ctx.fillText(title,margin,1.27*f,w-2*margin);
        let offset=margin;
        if(swatch){ctx.fillStyle=swatch;ctx.fillRect(margin,2.25*f,.8*f,.8*f);offset+=1.2*f;}
        ctx.fillStyle='#cbd5e1';ctx.font='600 '+Math.round(.82*f)+'px sans-serif';
        ctx.fillText(detail,offset,2.68*f,w-margin-offset);
        ctx.drawImage(photo,Math.floor((w-photo.width)/2),header);
        if(caption){
            ctx.fillStyle='#f1f5f9';ctx.fillRect(0,header+h,w,footer);
            ctx.font='bold '+f+'px sans-serif';ctx.fillStyle='#10243d';
            ctx.fillText(caption,margin,header+h+footer/2,w-2*margin);
        }
        return c;
    };


    P.photoReviewArea=function(box,w,h) {
        if(!box||!(w>0&&h>0)||![box.x,box.y,box.right,box.bottom].every(Number.isFinite)||
            box.right<=box.x||box.bottom<=box.y)return null;
        const width=(box.right-box.x)*w,height=(box.bottom-box.y)*h;
        const span=Math.max(width,height*1.5,Math.min(w,h)*.11)*1.48;
        const a=Math.min(w,span),b=Math.min(h,span/1.5);
        return {x:clamp((box.x+box.right)*w/2-a/2,0,w-a),y:clamp((box.y+box.bottom)*h/2-b/2,0,h-b),w:a,h:b};
    };
    function reviewPanel(ui,api,parent,regionList,toggle,schedule){
        const {app,button,row,node,say}=ui;
        const box=node(parent,'section',null,'pa-review');
        box.hidden=true;
        const top=row(box),views=node(box,'div',null,'pa-review-pair'),bottom=row(box);
        const status=node(top,'strong');
        status.setAttribute('role','status');
        const fold=button(top,'拡大を閉じる',()=>{expanded=!expanded;update();schedule();},'review-fold');
        const previous=button(bottom,'前へ',()=>step(-1),'review-back');
        const following=button(bottom,'次へ',()=>step(1),'review-next');
        const done=button(bottom,'確認済み',()=>setState(1),'review-done');
        const action=button(bottom,'要対応',()=>setState(2),'review-action');
        const pending=button(bottom,'未確認へ',()=>step(1,true),'review-open');
        const include=button(bottom,'出力に含める',()=>toggle(index),'review-include');
        const detail=row(box),note=node(detail,'input');
        note.type='text';note.placeholder='この箇所のコメント';note.maxLength=120;note.setAttribute('aria-label','確認コメント');
        const save=button(detail,'記録を保存',()=>saveNow(),'review-save');
        const batch=row(box),lenses=button(batch,'選択分の拡大窓を作成',()=>make(),'review-lenses','pa-primary');
        const sheet=button(batch,'部位比較へ',()=>{flush();ui.context._sheetPair=pair;try{ui.render('sheet');}finally{delete ui.context._sheetPair;}},'review-sheet');
        const tips=node(box,'small');
        const panes=['変更前','変更後'].map(text=>{
            const item=node(views,'div');node(item,'span',text);
            const c=node(item,'canvas');c.width=600;c.height=400;c.setAttribute('aria-label',text+'の変化箇所');return c;
        });
        let index=0,expanded=true,book,pair,saved=false,dirty=false,edited=false,solved=false,timer;
        function setState(value){
            const v=book.items[index];v.state=v.state===value?0:value;
            change();update();
        }
        function capture(){
            if(!book)return;
            const {excluded}=regionList();
            book.at=index;
            for(const [i,z]of book.items.entries())z.skip=excluded.has(i);
        }
        function flush(){
            clearTimeout(timer);
            if(!book||!dirty||solved||!pair.every(w=>w.isConnected)||app._shiftPhotoCompareContext!==ui.context)return;
            const before=edited?null:app.getShiftPhotoCompareSnapshot();
            app.putPhotoCheckBook(pair,book);
            app.commitPhotoSelectionEdit({states:[{wrap:pair[1]}]},before);
            saved=edited=true;dirty=false;
        }
        function change(delay=false){
            if(!book)return;
            capture();dirty=true;
            clearTimeout(timer);
            if(delay)timer=setTimeout(flush,400);else flush();
        }
        note.oninput=()=>{if(book){book.items[index].comment=note.value;change(true);}};
        note.onblur=flush;
        function store(states){
            if(!book)return;
            clearTimeout(timer);capture();
            app.putPhotoCheckBook(pair,book);
            states.push({wrap:pair[1]});dirty=false;saved=true;
        }
        function saveNow(){
            if(!book||regionList().saving||api.hasMasks())return;
            if(solved){
                ui.commit(()=>{const states=api.applyPosition();store(states);return states;},'位置補正と点検記録を保存しました。');
                return;
            }
            change();update();say('点検記録を保存しました。「点検記録」で確認を再開できます。');
        }
        function make(){
            if(!book||regionList().saving||api.hasMasks())return;
            capture();
            const s=api.state(),plans=app.planCheckLenses(s,book,regionList().color);
            if(!plans)return say('写真の読み込み後にもう一度お試しください。');
            if(!plans.length)return say('選んだ箇所にはすでに前後の窓があります。「部位比較」で確認できます。');
            ui.commit(()=>{
                const states=solved?api.applyPosition():[];
                for(const {i,group,pending}of plans){
                    for(const {wrap,data}of pending){
                        app.newPhotoAnnotation(wrap,data);
                        // Keep per-photo letterbox corrections and clear space during this initial layout.
                        if(!states.some(x=>x.wrap===wrap))states.push({wrap});
                    }
                    book.items[i].group=group;
                }
                store(states);
                return states;
            },plans.length+'箇所の拡大窓を追加しました。「部位比較」で前後を並べられます。');
        }
        function step(direction,skip=false){
            const n=book.items.length;
            for(let i=1;i<=n;i++){
                index=(index+direction+n)%n;
                if(!skip||!book.items[index].state)break;
            }
            if(saved||dirty)change();
            expanded=true;update();schedule();
        }
        function reset(){
            flush();book=pair=null;
            dirty=edited=saved=solved=false;index=0;box.hidden=true;expanded=true;
            for(const c of panes)c.getContext('2d').clearRect(0,0,c.width,c.height);
        }
        function start(s,detail,areas,resume){
            if(!regionList().regions.length)return;
            const {regions,excluded}=regionList();
            pair=s.pair.slice();solved=!!s.solved;
            const initial=app.photoCheckBook(pair,regions,s,detail,areas);
            book=initial.book;saved=initial.saved&&!solved;
            if(solved){
                book.at=0;
                book.items=regions.map(r=>({box:[r.x,r.y,r.right,r.bottom],state:0,comment:'',skip:false,group:''}));
            }
            index=saved?(resume?.at??book.at):0;
            book.items.forEach((v,i)=>{if(v.skip)excluded.add(i);});
        }
        function update(){
            const {regions,enabled,excluded,saving}=regionList(),s=api.state(),n=regions.length;
            box.hidden=!enabled||s.mode!=='diff'||!s.comparison||!n||!book;
            if(box.hidden)return;
            if(index>=n)index=0;
            box.dataset.current=String(index);
            const count=k=>book.items.filter(v=>v.state===k).length;
            status.textContent='候補 '+(index+1)+' / '+n+'　確認済み '+count(1)+' / '+n+'　要対応 '+count(2)+'　未確認 '+count(0);
            for(const control of parent.querySelectorAll('button[data-region]')){
                const i=+control.dataset.region,k=book.items[i].state;
                control.setAttribute('aria-current',String(expanded&&i===index));
                control.dataset.reviewed=String(k===1);control.dataset.checkState=k;
                control.setAttribute('aria-label','候補 '+(i+1)+' '+['未確認','確認済み','要対応'][k]+
                    (excluded.has(i)?' 出力しない':' 出力に含める'));
            }
            const v=book.items[index],keep=!excluded.has(index);
            if(note.value!==v.comment)note.value=v.comment;
            done.setAttribute('aria-pressed',String(v.state===1));done.textContent=(v.state===1?'✓ ':'')+'確認済み';
            action.setAttribute('aria-pressed',String(v.state===2));action.textContent=(v.state===2?'✓ ':'')+'要対応';
            include.setAttribute('aria-pressed',String(keep));include.textContent=(keep?'✓ ':'')+'出力に含める';
            pending.disabled=saving||!count(0);
            previous.disabled=following.disabled=saving||n<2;done.disabled=include.disabled=action.disabled=note.disabled=save.disabled=saving;
            lenses.disabled=saving||excluded.size===n;
            lenses.textContent=(solved?'補正と':'')+'前後の拡大窓を作成（'+(n-excluded.size)+'件）';
            sheet.hidden=!book.items.some(z=>z.group)||solved;sheet.disabled=saving;
            save.textContent=solved?'補正と記録を保存':'記録を保存';
            tips.textContent=(solved?'補正案の確認中です。「補正と記録を保存」で確定してください。':'確認状態とコメントは自動記録。「点検記録」で再開できます。')+
                ' 状態をもう一度押すと未確認に戻ります。印や窓を残す箇所は「出力に含める」で選びます。';
            fold.textContent=expanded?'拡大を閉じる':'1件ずつ拡大';fold.setAttribute('aria-expanded',String(expanded));
            views.hidden=bottom.hidden=detail.hidden=tips.hidden=!expanded;
            if(!expanded)return;
            const region=regions[index],{width:w,height:h}=s.comparison[1],r=app.photoReviewArea(region,w,h);
            for(const [i,c]of panes.entries()){
                const ctx=c.getContext('2d'),k=Math.min(c.width/r.w,c.height/r.h);
                const ox=(c.width-r.w*k)/2,oy=(c.height-r.h*k)/2;
                ctx.fillStyle='#081224';ctx.fillRect(0,0,c.width,c.height);ctx.imageSmoothingQuality='high';
                ctx.drawImage(s.comparison[i],r.x,r.y,r.w,r.h,ox,oy,r.w*k,r.h*k);
                const dims=[ox+(region.x*w-r.x)*k,oy+(region.y*h-r.y)*k,(region.right-region.x)*w*k,(region.bottom-region.y)*h*k];
                ctx.strokeStyle='#081224';ctx.lineWidth=5;ctx.strokeRect(...dims);
                ctx.strokeStyle=i?'#fde047':'#5eead4';ctx.lineWidth=2.5;ctx.strokeRect(...dims);
            }
        }
        return {box,reset,start,update,
            updateOutput(){if(saved||dirty)change();},
            saveEdits(states){if(saved||dirty)store(states);},
            get active(){return expanded&&!box.hidden?index:-1;},
            select(i){if(i>=0&&i<regionList().regions.length)index=i;},
            key(e){
                if(box.hidden||!expanded||e.target===note||!box.contains(e.target)||regionList().saving)return false;
                if(['ArrowLeft','ArrowRight'].includes(e.key)){step(e.key==='ArrowLeft'?-1:1);return true;}
                return false;
            }};
    }

    P.installPhotoComparisonOutput=function(ui,api) {
        const {app,body,primary,button,node,row,select,check,say,commit,photoName,stateOf}=ui;
        const {canvas,viewer,settings,state,hold,hasMasks,schedule}=api;
        const group=node(body,'section',null,'pa-comparison-tools');
        settings.after(group);group.hidden=true;
        const bar=row(group),editor=row(group),stamps=row(group),settingsOut=row(group);
        const main=button(bar,'比較に描画',()=>{
            if(drag||saving)return;
            if(enabled&&(strokes.length||regions.length)) {
                armed=!armed;
                refresh();schedule();return;
            }
            enabled=!enabled;armed=enabled;
            if(!enabled) dropDrafts();
            refresh();schedule();
        },'comparison-tools');
        const undo=button(bar,'戻す',()=>step(false),'comparison-undo');
        const redo=button(bar,'やり直す',()=>step(true),'comparison-redo');
        const remove=button(bar,'取消',()=>{dropDrafts();enabled=armed=false;refresh();schedule();},'comparison-clear');
        remove.title='この画面で付けた未反映の印だけを取り消す';
        let multiple=false;
        const report=button(bar,'比較画像を保存',()=>options(false),'comparison-export');
        const batch=button(bar,'3枚を一括出力',()=>options(true),'comparison-batch');
        report.setAttribute('aria-expanded','false');batch.setAttribute('aria-expanded','false');
        function options(triple){
            settingsOut.hidden=multiple===triple&&!settingsOut.hidden;multiple=triple;
            report.setAttribute('aria-expanded',String(!settingsOut.hidden&&!triple));
            batch.setAttribute('aria-expanded',String(!settingsOut.hidden&&triple));
            arrangement.parentElement.hidden=!triple;
            batchInfo.hidden=!triple;preview.hidden=true;
            previewBtn.hidden=!triple;
            download.textContent=triple?'3枚を1枚のPNGに保存':'PNGを保存';
        }
        const target=select(editor,'描画先',['変更前（基準）','変更後（補正側）','両方'],1);
        const tool=select(editor,'描画の種類',['丸','四角','矢印','直線','ペン','三角']);
        const detail=select(editor,'検出サイズ',['小さな変化も','標準','大きな変化だけ'],1);
        const color=node(node(editor,'label','線色','pa-field'),'input');
        color.type='color';color.value='#ffdc35';color.setAttribute('aria-label','比較の線色');
        const weight=select(editor,'線幅',['細','中','太'],1);
        const total=node(bar,'span','','pa-hint');
        const caption=node(node(settingsOut,'label','説明','pa-field'),'input');
        caption.type='text';caption.placeholder='例　交換前と交換後';caption.maxLength=80;caption.setAttribute('aria-label','画像の説明');
        const include=check(settingsOut,'既存の注釈も出力',true);
        const arrangement=select(settingsOut,'並べ方',['横に3枚','縦に3枚']);
        const batchInfo=node(settingsOut,'span','変更前・変更後・変化強調を説明付きで1枚にします。','pa-hint');
        const previewBtn=button(settingsOut,'仕上がりを確認',()=>exportReport(true),'preview-report');
        const download=button(settingsOut,'PNGを保存',()=>exportReport(false),'save-report','pa-primary');
        const preview=node(settingsOut,'canvas',null,'pa-sheet-preview');
        preview.hidden=true;preview.setAttribute('aria-label','一括出力のプレビュー');
        for(const el of [caption,include,arrangement])el.addEventListener('input',()=>{preview.hidden=true;});
        const apply=primary('注釈を反映',saveMarks,'comparison-apply');
        const tools=['circle','rect','arrow','line','pen','triangle'];
        let mode,enabled=false,armed=false,strokes=[],future=[],drag,regions=[],map,threshold,filter;
        let excluded=new Set(),history=[],saving=false,closed=false;
        let resume=api.resume;
        const review=reviewPanel(ui,api,group,()=>({regions,enabled,excluded,saving,color:color.value}),toggle,schedule);
        stamps.before(review.box);
        const inspection=app.installPhotoDetailControls(ui,{...api,group,bar,refresh});
        for(const type of ['input','change'])settings.addEventListener(type,()=>{preview.hidden=true;});
        const width=()=>[.0035,.0065,.012][+weight.value];
        function dropDrafts() {
            strokes=[];future=[];regions=[];map=null;excluded=new Set();history=[];drag=null;
            review.reset();stamps.replaceChildren();
        }
        function clear(){
            dropDrafts();enabled=armed=false;
            settingsOut.hidden=preview.hidden=true;report.setAttribute('aria-expanded','false');batch.setAttribute('aria-expanded','false');
            apply.hidden=editor.hidden=stamps.hidden=group.hidden=true;
            color.value='#ffdc35';target.value='1';tool.value='0';detail.value='1';
            caption.value='';
        }
        function modeChanged(key,blocked){
            if(mode!==key){clear();mode=key;}
            inspection.show(mode);
            if(resume&&mode==='diff'&&!blocked){
                detail.value=resume.book.detail;inspection.restore(resume.book.areas);
            }
            group.hidden=blocked||!['wipe','diff'].includes(mode);
            if(!group.hidden) {
                main.textContent=mode==='wipe'?'比較に描画':'自動囲み';
                tool.options.length=mode==='diff'?2:tools.length;
                ['丸','四角','矢印','直線','ペン','三角'].slice(0,tool.length).forEach((s,i)=>{
                    tool.options[i].textContent=s;tool.options[i].value=String(i);
                });
                tool.selectedIndex=0;
                refresh();
            }
        }
        function chosen(){
            if(!enabled)return [];
            if(mode==='wipe')return strokes;
            return regions.flatMap((r,i)=>{
                if(excluded.has(i))return [];
                const bounds=[r.x,r.y,r.right,r.bottom];
                if(tool.value==='0'){
                    const dx=(r.right-r.x)*.13,dy=(r.bottom-r.y)*.13;
                    bounds.splice(0,4,Math.max(0,r.x-dx),Math.max(0,r.y-dy),Math.min(1,r.right+dx),Math.min(1,r.bottom+dy));
                }
                return [{xy:bounds,tool:tools[+tool.value],side:+target.value,color:color.value,width:width()}];
            });
        }
        function refresh() {
            if(group.hidden)return;
            const s=state(),diff=mode==='diff',list=chosen();
            review.update();
            const pending=enabled&&(strokes.length>0||regions.length>0||!!drag);
            const details=inspection.update({enabled,saving,busy:!!drag});
            hold(pending||saving||details.drag);
            main.textContent=!enabled?(diff?'自動囲み':'比較に描画'):!pending?(diff?'自動囲みを終了':'描画を終了'):
                diff?(armed?'番号を隠す':'番号を表示'):(armed?'境界を動かす':'描画を続ける');
            main.setAttribute('aria-pressed',String(armed&&enabled));
            editor.hidden=remove.hidden=!enabled;
            stamps.hidden=!diff||!enabled||!armed||!regions.length;
            detail.parentElement.hidden=!diff;
            undo.hidden=redo.hidden=!enabled;
            undo.disabled=!!drag||!(diff?history:strokes).length;
            redo.disabled=!!drag||!future.length;
            remove.disabled=main.disabled=!!drag||saving||details.drag||details.active||!!details.marking;
            batch.disabled=report.disabled=saving||details.drag||!!drag;
            previewBtn.disabled=saving||details.drag||!!drag;
            if(!saving)preview.hidden=true;
            viewer.classList.toggle('pa-marking',enabled&&armed);
            apply.hidden=!enabled||!pending;
            apply.disabled=!list.length||!!drag||saving||details.drag||!!details.marking;
            download.disabled=saving||details.drag||!!drag;
            apply.textContent=s.solved?'補正と注釈を反映':'注釈を反映';
            const text=diff ? regions.length ? list.length+' / '+regions.length+'件を選択' : '該当なし ・ 感度か検出サイズを調整' :
                strokes.length+'件 ・ '+(armed?'写真をドラッグ':'境界をドラッグ');
            total.textContent=enabled?text:'';
            if(enabled) say(diff?(armed?'印か番号を押して候補を選択・除外できます。確定後も図形ごとに編集できます。':'「番号を表示」で候補の選択に戻れます。'):
                '描画先を選び、写真上をドラッグ。変更前は左側、変更後は右側だけに表示します。');
            if(!enabled&&!saving) say(s.solved?'補正案を確認中です。':'「比較画像を保存」で凡例付きの画像を作成できます。');
            if(details.marking)say('範囲を囲んだら「範囲を確定」を押してください。');
            if(details.active)say('左が変更前、右が変更後です。窓を含めてPNGに保存できます。');
            for(const b of stamps.querySelectorAll('button[data-region]')){
                const active=!excluded.has(+b.dataset.region);
                b.setAttribute('aria-pressed',String(active));b.textContent=(active?'✓ ':'')+(+b.dataset.region+1);
            }
        }
        function detect(s) {
            const level=3+Math.round(140*((100-s.value)/100)**1.5);
            if(!s.difference||map===s.difference&&level===threshold&&filter===detail.value)return;
            map=s.difference;threshold=level;filter=detail.value;
            regions=resume?resume.book.items.map(({box:[x,y,right,bottom]})=>({x,y,right,bottom,area:(right-x)*(bottom-y)*map.shared})):
                app.photoChangeRegions(map,canvas.width,canvas.height,level,+filter);
            excluded=new Set();history=[];future=[];
            review.reset();stamps.replaceChildren();
            review.start(s,+filter,inspection.areas,resume);resume=null;
            if(regions.length) {
                button(stamps,'すべて',()=>toggle(-1),'region-all');
                button(stamps,'全解除',()=>toggle(-2),'region-none');
                regions.forEach((r,i)=>{
                    const b=button(stamps,String(i+1),()=>toggle(i),'region-'+i);
                    b.dataset.region=String(i);b.title='候補 '+(i+1)+' ・ '+(100*r.area/map.shared).toFixed(2)+'%';
                });
            }
            refresh();
        }
        function toggle(i){
            review.select(i);
            history.push(new Set(excluded));future=[];
            if(i===-1)excluded.clear();
            else if(i===-2)excluded=new Set(regions.map((_,k)=>k));
            else if(excluded.has(i))excluded.delete(i);else excluded.add(i);
            review.updateOutput();
            refresh();schedule();
        }
        function step(forward){
            if(drag||!enabled)return;
            const diff=mode==='diff', list=diff?history:strokes, from=forward?future:list,to=forward?list:future;
            if(!from.length)return;
            if(diff){to.push(excluded);excluded=from.pop();review.updateOutput();}
            else to.push(from.pop());
            refresh();schedule();
        }
        for(const el of [target,tool,color,weight,detail])el.onchange=()=>{refresh();schedule();};
        function drawOne(ctx,s,stroke) {
            const w=ctx.canvas.width,h=ctx.canvas.height;
            ctx.save();
            if(s.mode==='wipe'&&stroke.side!==2){
                const x=Math.round(s.value*w/100);
                ctx.beginPath();ctx.rect(stroke.side?x:0,0,stroke.side?w-x:x,h);ctx.clip();
            }
            drawPath(app,ctx,stroke,w,h);
            ctx.restore();
        }
        function paint(){
            if(!enabled)return;
            const s=state(),ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
            if(mode==='diff')detect(s);
            for(const stroke of chosen())drawOne(ctx,s,stroke);
            if(drag) {
                drawOne(ctx,s,drag.stroke);
                if(drag.stroke.side!==2) {
                    ctx.save();ctx.globalAlpha=.42;drawPath(app,ctx,drag.stroke,w,h);ctx.restore();
                }
            }
            if(mode==='diff'&&armed){
                const factor=w/(canvas.clientWidth||620);
                ctx.save();ctx.textBaseline='middle';ctx.textAlign='center';ctx.font='bold '+12*factor+'px sans-serif';
                regions.forEach((r,i)=>{
                    const x=clamp(r.x*w,12*factor,w-12*factor),y=clamp(r.y*h,12*factor,h-12*factor);
                    if(i===review.active){
                        ctx.strokeStyle='#fde047';ctx.lineWidth=2*factor;ctx.setLineDash([5*factor,3*factor]);
                        ctx.strokeRect(r.x*w,r.y*h,(r.right-r.x)*w,(r.bottom-r.y)*h);ctx.setLineDash([]);
                    }
                    ctx.fillStyle=excluded.has(i)?'#475569':'#065e5b';
                    ctx.strokeStyle=excluded.has(i)?'#94a3b8':'#99f6e4';ctx.lineWidth=1.6*factor;
                    ctx.beginPath();ctx.arc(x,y,11*factor,0,2*Math.PI);ctx.fill();ctx.stroke();
                    ctx.fillStyle='#fff';ctx.fillText(String(i+1),x,y);
                });
                ctx.restore();
            }
        }
        function point(e){
            const r=canvas.getBoundingClientRect();
            return [clamp((e.clientX-r.left)/r.width,0,1),clamp((e.clientY-r.top)/r.height,0,1)];
        }
        function down(e){
            if(saving||drag)return true;
            if(inspection.down(e))return true;
            if(!enabled||!armed)return false;
            const p=point(e),s=state(),r=canvas.getBoundingClientRect();
            if(mode==='diff'){
                e.preventDefault();
                let best=Infinity,idx=-1;
                regions.forEach((box,i)=>{
                    const d=Math.hypot(p[0]*r.width-clamp(box.x*r.width,12,r.width-12),p[1]*r.height-clamp(box.y*r.height,12,r.height-12));
                    const inside=p[0]>=box.x&&p[0]<=box.right&&p[1]>=box.y&&p[1]<=box.bottom;
                    const score=d<17?d:inside?20+(box.right-box.x)*(box.bottom-box.y):Infinity;
                    if(score<best){best=score;idx=i;}
                });
                if(idx>=0)toggle(idx);
                return true;
            }
            if(s.value>0&&s.value<100&&Math.hypot((p[0]-s.value/100)*r.width,(p[1]-.5)*r.height)<19)return false;
            if(strokes.length>=100){say('一度に追加できるのは100件までです。');return true;}
            const side=+target.value,fit=side===1?frame:s.fit;
            if(!within(p,fit)){say('基準写真が写っている範囲から描き始めてください。');return true;}
            e.preventDefault();canvas.setPointerCapture(e.pointerId);
            drag={id:e.pointerId,fit,stroke:{side,tool:tools[+tool.value],xy:[...p,...p],color:color.value,width:width()}};
            refresh();return true;
        }
        function move(e){
            if(inspection.move(e))return true;
            if(!drag)return false;
            if(e.pointerId!==drag.id)return true;
            const {stroke,fit}=drag,xy=stroke.xy,p=point(e);
            const x=clamp(p[0],fit.x,fit.x+fit.w),y=clamp(p[1],fit.y,fit.y+fit.h);
            if(stroke.tool==='pen'){
                if(xy.length<3200&&Math.hypot(x-xy.at(-2),y-xy.at(-1))>.001)xy.push(x,y);
            }else{xy[2]=x;xy[3]=y;}
            schedule();return true;
        }
        function up(e) {
            if(inspection.up(e))return true;
            if(e.pointerId!==drag?.id)return false;
            if(e.type==='pointerup'){
                move(e);
                const {stroke}=drag,xy=stroke.xy;
                if(xy.length>4||Math.hypot((xy[0]-xy[2])*canvas.clientWidth,(xy[1]-xy[3])*canvas.clientHeight)>=4){
                    strokes.push(stroke);future=[];
                }
            }
            drag=null;refresh();schedule();return true;
        }
        function key(e){
            if(inspection.key(e)||review.key(e))return true;
            if(!enabled||e.target.matches('input,textarea,select'))return false;
            if(e.key==='Escape'&&drag){drag=null;refresh();schedule();return true;}
            if((e.ctrlKey||e.metaKey)&&/^[zy]$/i.test(e.key)){step(e.shiftKey||e.key.toLowerCase()==='y');return true;}
            return false;
        }
        function saveMarks(){
            if(saving||drag||hasMasks()||closed)return;
            const s=state(),entries=[],list=chosen();
            for(const [i,w]of s.pair.entries()){
                const scene=app.photoReviewScene(w);
                if(!scene)return say('写真を読み込んだ後でやり直してください。');
                for(const stroke of list){
                    if(stroke.side!==2&&stroke.side!==i)continue;
                    const data=app.photoComparisonMark(stroke,i?frame:s.fit,scene.photo,scene.bounds);
                    if(data)entries.push({w,data});
                }
            }
            if(!entries.length)return say('もう少し大きく描いてください。');
            commit(()=>{
                const states=s.solved?api.applyPosition():[];
                if(s.mode==='diff')review.saveEdits(states);
                for(const {w,data}of entries){
                    const m=app.newPhotoAnnotation(w,data);
                    if(!m)continue;
                    if(data.mode==='freehand')app.updateShiftPhotoCompareFreehandMark(m,data.points);
                    states.push(stateOf(m));
                }
                return states;
            },entries.length+'件の図形を追加しました。移動モードで編集できます。');
        }


        async function sheet(s,list,withInk,notes,w,h,vertical){
            const map=api.ensureDifference();
            if(!map?.shared)throw Error('比較する共通範囲がありません。');
            const panes=[];
            for(let i=0;i<3;i++){
                const pic=document.createElement('canvas');pic.width=w;pic.height=h;
                const ctx=pic.getContext('2d');
                ctx.fillStyle='#172033';ctx.fillRect(0,0,w,h);ctx.drawImage(s.comparison[i?1:0],0,0);
                if(i===2){
                    ctx.fillStyle='rgba(4,13,28,.32)';ctx.fillRect(0,0,w,h);ctx.drawImage(map.layer,0,0);
                }
                panes.push(pic);
            }
            for(const [i,wrap]of s.pair.entries()){
                const destinations=i?[panes[1],panes[2]]:[panes[0]];
                if(withInk){
                    const scene=app.photoReviewScene(wrap);
                    if(!scene||closed||hasMasks())throw Error('写真の状態が変わりました。');
                    const r=i?frame:s.fit;
                    const panel=await scene.render(scene.photo,api.projected(scene,i),true,{inkOnly:true,image:i?s.comparison[1]:s.solvedBase?app.photoAlignedImage(s.images[0].img,s.solvedBase,1540):scene.image});
                    for(const dest of destinations)dest.getContext('2d').drawImage(panel,r.x*w,r.y*h,r.w*w,r.h*h);
                    panel.width=panel.height=1;
                }
                for(const stroke of list){
                    if(stroke.side!==2&&stroke.side!==i)continue;
                    for(const dest of destinations)drawPath(app,dest.getContext('2d'),stroke,w,h);
                }
            }
            const changeText=(inspection.hasAreas?'指定範囲':'共通範囲')+'の約 '+(map.changed*100/map.shared).toFixed(1)+'% を強調　感度 '+s.sensitivity+'%'+
                (s.brightness?'　明るさを調整':'')+'　※ 影や位置ずれを含む目安です';
            return app.photoComparisonSheet(panes,{names:s.pair.map(photoName),caption:notes,vertical,tint:s.tint,
                corrected:!!s.solved||s.images.some(i=>i.registration),changeText});
        }
        async function exportReport(previewOnly=false) {
            if(closed||drag||saving||inspection.drawing||hasMasks())return;
            const s=state(),wipe=s.mode==='wipe',w=canvas.width,h=canvas.height,triple=multiple;
            if(!s.comparison||s.blocked)return;
            if(!wipe){try{
                s.difference=api.ensureDifference();
                const {shared,changed}=s.difference;
                s.stats=shared?(inspection.hasAreas?'指定範囲の約 ':'共通範囲の約 ')+(changed*100/shared).toFixed(1)+'% を強調':'重なる範囲がありません';
            }catch{return say('写真を読み込んでからもう一度お試しください。');}}
            const title=(wipe?'左右比較':'変化を強調')+'　'+photoName(s.pair[0])+' → '+photoName(s.pair[1])+(s.solved?'　位置補正案':'');
            const split=Math.round(s.value*w/100);
            const detail=wipe?'左　変更前（基準）　｜　右　変更後　　境界 '+s.value+'%':
                '色の変化　'+s.stats+'　感度 '+s.value+'%'+(s.brightness?'　明るさの差を調整':'');
            const swatch=wipe?null:['#ff243d','#16edff','#ffdd0a'][s.tint];
            const list=chosen(),withInk=include.checked,notes=caption.value.trim();
            const pic=document.createElement('canvas');pic.width=w;pic.height=h;
            const g=pic.getContext('2d');
            saving=true;download.disabled=true;refresh();say('比較画像を作成中…');
            try{
                let result;
                if(triple)result=await sheet(s,list,withInk,notes,w,h,arrangement.value==='1');
                else{
                g.fillStyle='#172033';g.fillRect(0,0,w,h);g.drawImage(s.comparison[1],0,0);
                if(wipe){
                    g.save();g.beginPath();g.rect(0,0,split,h);g.clip();
                    g.fillRect(0,0,w,h);g.drawImage(s.comparison[0],0,0);g.restore();
                }else{
                    g.fillStyle='rgba(4,13,28,.32)';g.fillRect(0,0,w,h);
                    g.drawImage(s.difference.layer,0,0);
                }
                if(withInk){
                    for(const [i,wrap]of s.pair.entries()){
                        if(!wipe&&!i)continue;
                        const scene=app.photoReviewScene(wrap);
                        if(!scene||closed||hasMasks())return;
                        const overlay=await scene.render(scene.photo,api.projected(scene,i),true,{inkOnly:true,image:i?s.comparison[1]:s.solvedBase?app.photoAlignedImage(s.images[0].img,s.solvedBase,1540):scene.image});
                        const r=i?frame:s.fit;
                        g.save();g.beginPath();
                        g.rect(wipe&&i?split:0,0,wipe?i?w-split:split:w,h);g.clip();
                        g.drawImage(overlay,r.x*w,r.y*h,r.w*w,r.h*h);g.restore();
                    }
                }
                for(const stroke of list)drawOne(g,s,stroke);
                if(wipe&&split>0&&split<w) {
                    g.fillStyle='#102033';g.fillRect(split-3,0,6,h);
                    g.fillStyle='#fff';g.fillRect(split-1,0,2,h);
                }
                if(wipe&&inspection.lens)inspection.drawLens(g,s,false);
                result=app.photoComparisonReport(pic,{title,detail:detail+(wipe&&inspection.lens?' ・ 窓内 '+inspection.lens.zoom+'倍':''),swatch,caption:notes});
                }
                if(closed||hasMasks()||!ui.dialog.open||!group.isConnected)return;
                if(previewOnly){
                    saving=false;refresh();
                    const factor=Math.min(1,1728/Math.max(result.width,result.height));
                    preview.width=Math.max(1,Math.round(result.width*factor));preview.height=Math.max(1,Math.round(result.height*factor));
                    preview.getContext('2d').drawImage(result,0,0,preview.width,preview.height);preview.hidden=false;
                    preview.scrollIntoView({block:'nearest'});
                    say('出力サイズ '+result.width+' × '+result.height+' px ・ PNG 1枚');
                    return;
                }
                const blob=await new Promise(resolve=>result.toBlob(resolve,'image/png'));
                if(closed||hasMasks()||!ui.dialog.open||!group.isConnected)return;
                if(!blob)throw Error('PNG');
                const url=URL.createObjectURL(blob),a=node(group,'a');
                a.href=url;a.download='写真比較_'+(triple?'一括出力':wipe?'左右比較':'変化を強調')+'_'+new Date().toISOString().slice(0,10)+'.png';
                a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
                saving=false;refresh();
                say('PNGの保存を開始しました。元写真は変わりません。');
            }catch(error) {
                console.warn('Comparison PNG',error);
                if(!closed){saving=false;refresh();say(error.message==='比較する共通範囲がありません。'?error.message:'画像を作成できませんでした。写真の読み込みをご確認ください。');}
            }finally{
                if(saving&&!closed){saving=false;refresh();}
                download.disabled=false;
            }
        }
        return {modeChanged,paint,down,move,up,key,mask:inspection.mask,get hasAreas(){return inspection.hasAreas;},overlay:inspection.paint,
            clear(){inspection.reset();clear();},dispose(){closed=true;dropDrafts();}};
    };

})();
