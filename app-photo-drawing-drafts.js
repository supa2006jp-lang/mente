// Recovery is local to this browser. A draft is not a save, and is never restored on its own.
(function () {
    'use strict';
    const P=MaintenanceApp.prototype;
    const DB='maintenance-photo-drawing-drafts-v1', STORE='drawing', DAY=86400000, KEEP=7;
    const errorText='下書きの保存に失敗しました。写真比較の「保存」をお使いください。';
    let database;
    function open() {
        if(database)return database;
        database=new Promise((resolve,reject)=>{
            const req=indexedDB.open(DB,1);
            req.onupgradeneeded=()=>{
                const s=req.result.createObjectStore(STORE,{keyPath:'id'});
                s.createIndex('scope','scope');s.createIndex('time','time');
            };
            req.onerror=()=>reject(req.error);
            req.onblocked=()=>reject(new Error('下書きの保管先を開けません。'));
            req.onsuccess=()=>{
                const db=req.result;
                db.onversionchange=()=>{db.close();database=null;};
                db.onclose=()=>{database=null;};
                resolve(db);
            };
        }).catch(error=>{database=null;throw error;});
        return database;
    }
    function transaction(db,write,work){
        return new Promise((resolve,reject)=>{
            const tx=db.transaction(STORE,write?'readwrite':'readonly');
            let result;
            tx.oncomplete=()=>resolve(result?.result);
            tx.onabort=()=>reject(tx.error||Error('中断しました。'));
            tx.onerror=()=>reject(tx.error||Error('保管先エラー'));
            try{result=work(tx.objectStore(STORE));}catch(e){tx.abort();reject(e);}
        });
    }
    const prune=db=>transaction(db,true,store=>{
        const cur=store.index('time').openKeyCursor(IDBKeyRange.upperBound(Date.now()-KEEP*DAY));
        cur.onsuccess=()=>{const c=cur.result;if(c){store.delete(c.primaryKey);c.continue();}};
    });
    const discard=(db,ids)=>transaction(db,true,s=>{for(const id of ids)s.delete(id);});
    const token=async value=>{
        if(!globalThis.crypto?.subtle)return value;
        const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
        return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
    };
    const count=s=>[...s.wraps.flatMap(w=>w.marks||[]),...(s.globalMarks||[])].filter(d=>!['photoGuide','registration'].includes(d?.mode)).length;
    const when=t=>new Date(t).toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit'});
    P.photoDraftScope=function(context){
        let key=this.getImageEditDocumentKey(context);
        if(/^blank-session:/.test(key))key='new-blank';
        return JSON.stringify([context.departmentId,context.source,key]);
    };
    // Original photographs are already held by the notebook or library. Store only
    // their identities plus the editing data, including any new pasted objects.
    const makeIdentity=async snapshot=>Promise.all(snapshot.wraps.map(async w=>({
        source:w.isBlankBase?'blank':await token(w.src||''), key:w.attachmentKey??null,
        blank:!!w.isBlankBase, index:w.photoIndex, from:w.sourceIndex
    })));
    P.matchPhotoDrawingDraft=function(row,scope,photos) {
        if(!row||row.scope!==scope||row.snapshot?.version!==1||!Array.isArray(row.photos)||
            row.photos.length!==photos.length||!Array.isArray(row.snapshot.wraps)||row.snapshot.wraps.length!==photos.length||
            !Array.isArray(row.snapshot.globalMarks)||!(row.time>Date.now()-KEEP*DAY))return false;
        return photos.every((p,i)=>{
            const stored=row.photos[i],w=row.snapshot.wraps[i];
            return stored&&w&&p.key===stored.key&&p.source===stored.source&&p.blank===stored.blank&&p.from===stored.from&&
                p.index===stored.index&&p.index===w.photoIndex&&p.from===w.sourceIndex&&p.key===(w.attachmentKey??null)&&
                p.blank===!!w.isBlankBase&&Array.isArray(w.marks)&&
                (!p.blank||/^data:image\/(?:png|jpeg|webp|svg\+xml)[;,]/i.test(w.src||''));
        });
    };
    P.installPhotoDrafts=function(context,overlay){
        if(!context?._imageStart?.wraps?.length || context.drawingDraft || !this.newPhotoEditId)return;
        const app=this,start=context._imageStart,scope=this.photoDraftScope(context),id=this.newPhotoEditId();
        const valid=()=>app._shiftPhotoCompareContext===context && !context._disposed && !context._closing &&
            context.departmentId===store.data.currentDepartmentId && overlay.isConnected;
        const abort=new AbortController(),{signal}=abort;
        let db,photos,backups=[],lastTime=0,paused=false,loading=true,error='',timer=0,dirty=false,writing=false,
            generation=0,job=Promise.resolve(),restored=null;
        const host=overlay.querySelector('.image-edit-workspace-tools'),status=host?.querySelector('#image-edit-save-status');
        const notification=document.createElement('button');
        notification.className='pe-recover';notification.type='button';
        notification.setAttribute('aria-label','下書き復旧');
        notification.onclick=()=>context.openAnnotation?.('recovery');
        function notify(){
            if(!valid())return;
            const available=backups.filter(b=>b.id!==restored);
            if(available.length||error) {
                notification.textContent=error?'下書き確認':'下書きあり';
                notification.title=error||('保存前の下書き '+available.length+'件。押すと内容を確認できます。');
                if(!notification.parentNode)host?.insertBefore(notification,status||null);
            }else notification.remove();
            const info=error|| (writing?'下書きを保存中':lastTime?'下書き '+when(lastTime):'');
            if(status) {status.title=info;status.dataset.localDraft=error?'error':lastTime?'saved':'idle';}
            context.drawingDraft.onUpdate?.();
        }
        const failure=()=>{writing=false;error=errorText;notify();};
        const ready=Promise.all([open(),makeIdentity(start)]).then(async result=>{
            [db,photos]=result;
            await prune(db);
            const list=await transaction(db,false,s=>s.index('scope').getAll(IDBKeyRange.only(scope)));
            backups=list.filter(row=>row.id!==id&&app.matchPhotoDrawingDraft(row,scope,photos)).sort((a,b)=>b.time-a.time);
            loading=false;notify();
            if(dirty)flush();
        }).catch(()=>{loading=false;failure();});
        function snapshot(){
            // Read committed data only. Taking a live DOM snapshot here would
            // cancel an active colour preview or include an unfinished drag.
            return {version:1,wraps:start.wraps.map(w=>{
                const p=context.photos[w.photoIndex]||{};
                return {...w,src:w.isBlankBase?p.src||w.src:'',marks:p.marks||w.marks,caption:p.caption??w.caption,
                    blankBaseColor:p.blankBaseColor||w.blankBaseColor,blankBaseGradient:p.blankBaseGradient??null};
            }),globalMarks:context.globalMarks||[]};
        }
        function flush(){
            clearTimeout(timer);timer=0;
            if(loading)return ready.then(()=>flush());
            // During before/after comparison the DOM temporarily shows the original.
             // context.photos still holds the committed edits, which must survive a reload.
            if(!valid()||paused||!dirty||context._applyingImageSnapshot)return job;
            if(!db||!photos){failure();return job;}
            dirty=false;writing=true;
            const epoch=generation,time=Date.now(),rec={id,scope,time,photos,snapshot:snapshot()};
            rec.count=count(rec.snapshot);
            // Start the transaction synchronously, including on pagehide.
            job=transaction(db,true,s=>s.put(rec)).then(()=>{
                if(epoch!==generation)return;
                writing=false;error='';lastTime=time;notify();
            },()=>{if(epoch===generation){dirty=true;failure();}});
            return job;
        }
        function schedule(){
            if(!valid()||context._saving||paused||context._imageComparison||context._applyingImageSnapshot)return;
            dirty=true;
            // Throttle rather than debounce indefinitely while the user draws.
            if(!timer)timer=setTimeout(flush,150);
        }
        async function saved(){
            const hasDraft=!!(lastTime||writing||restored);
            clearTimeout(timer);timer=0;dirty=writing=false;generation++;lastTime=0;
            if(!hasDraft)return;
            const ids=[id];if(restored)ids.push(restored);
            if(restored)backups=backups.filter(b=>b.id!==restored);
            restored=null;notify();
            try{await ready;if(db)await discard(db,ids);}
            catch{error='写真の保存後に下書きを消せませんでした。';notify();}
        }
        async function erase(item){
            if(!db||!valid()||!backups.includes(item))return;
            await discard(db,[item.id]);
            backups=backups.filter(r=>r!==item);notify();
        }
        async function restore(item){
            if(!valid()||context._saving||context._imageComparison||!backups.includes(item)||!app.matchPhotoDrawingDraft(item,scope,photos))
                throw Error('写真の組み合わせと部署を確認してください。');
            const current=app.captureImageEditSnapshot();
            if(JSON.stringify(await makeIdentity(current))!==JSON.stringify(photos)||!valid()||context._saving)
                throw Error('写真が変わったため復元を中止しました。');
            const snap={...item.snapshot,wraps:item.snapshot.wraps.map((w,i)=>({...w,src:w.isBlankBase?w.src:current.wraps[i].src}))};
            // All source positions and keys were checked above. This also supports
            // two identical photos occupying different slots in the same notebook.
            const before=app.getShiftPhotoCompareSnapshot();
            app.applyImageEditSnapshot(snap);
            app.pushShiftPhotoCompareUndo(before);
            restored=item.id;
            schedule();await flush();notify();
        }
        function dispose(){
            if(dirty&&!context._saving)flush();
            clearTimeout(timer);abort.abort();notification.remove();
        }
        context.drawingDraft={schedule,flush,ready,saved,restore,erase,dispose,scope,
            state:()=>({loading,backups:backups.filter(r=>r.id!==restored),lastTime,error,writing,paused,dirty}),
            pause:async stop=>{
                paused=stop;clearTimeout(timer);timer=0;
                if(stop){
                    generation++;dirty=writing=false;lastTime=0;
                    await ready;if(db)await discard(db,[id]);
                }else schedule();
                notify();
            }};
        const onClose=context.onClose;
        context.onClose=current=>{dispose();return onClose?.(current);};
        window.addEventListener('pagehide',flush,{signal});
        document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush();},{signal});
    };
    P.photoDraftEditor=function(ui){
        const {body,node,row,hint,button,primary,context,app,say,close}=ui;
        const service=context.drawingDraft;
        if(!service)return void hint(body,'この画面では下書きが利用できません。写真比較の「保存」をご利用ください。');
        const state=node(body,'div',null,'pe-recovery');
        const list=node(body,'div',null,'pe-recovery');
        hint(body,'確定した描画をこのブラウザーに7日間保管します。保存が成功すると今回の下書きを削除します。別の部署や異なる写真には復元しません。');
        hint(body,'復元すると今開いている写真の図形と説明が下書きに戻ります。「元に戻す」で取り消せます。画像の書き出しだけでは下書きは消えません。');
        let busy=false,last='';
        function render(){
            if(!state.isConnected)return;
            const {backups,error,lastTime,loading,paused,dirty,writing}=service.state();
            state.replaceChildren();
            const s=node(state,'div',null,'pe-record');
            const text=error||(loading?'下書きを検索中…':paused?'この編集では自動保存を停止中':writing||dirty?'下書きの保存中…':
                lastTime?'この端末に保存済み　'+when(lastTime):'下書きの自動保存はオンです。');
            node(s,'strong',text);
            if(loading)return;
            const toggle=button(s,paused?'自動保存を再開':'今回の自動保存を停止',async()=>{
                if(!paused&&lastTime&&toggle.dataset.sure!=='1'){
                    toggle.dataset.sure='1';toggle.textContent='今回の下書きを削除して停止';return;
                }
                try{await service.pause(!paused);}catch{say(errorText);}
            },'draft-pause');
            if(!paused)button(s,'今の状態を保管',async()=>{service.schedule();await service.flush();render();},'draft-now');
            const signature=backups.map(r=>r.id).join('|')||'-';
            if(signature===last)return;
            last=signature;list.replaceChildren();
            if(!backups.length)return void hint(list,'前回の未保存の下書きはありません。');
            node(list,'h4','同じ写真の未保存の下書き');
            for(const entry of backups){
                const item=node(list,'div',null,'pe-record');
                node(item,'strong',when(entry.time));
                node(item,'span',entry.photos.length+'枚　図形 '+entry.count+'件');
                button(item,'復元',async()=>{
                    if(busy)return;busy=true;
                    try{await service.restore(entry);close();app.showShiftPhotoCompareActionMessage('下書きを復元しました。元に戻す操作で取り消せます。');}
                    catch(e){say(e.message||'下書きを復元できませんでした。');}
                    finally{busy=false;}
                },'draft-restore','pa-primary');
                const remove=button(item,'削除',async()=>{
                    if(busy)return;
                    if(remove.dataset.confirm!=='1'){remove.dataset.confirm='1';remove.textContent='本当に削除';return;}
                    busy=true;
                    try{await service.erase(entry);}catch{say('下書きを削除できませんでした。');}finally{busy=false;}
                },'draft-delete');
            }
        }
        service.onUpdate=render;render();
        return ()=>{if(service.onUpdate===render)delete service.onUpdate;};
    };
})();
