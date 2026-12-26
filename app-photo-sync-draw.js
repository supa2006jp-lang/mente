(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
    const keys=['move','freehand','circle','rect','arrow','text'];
    const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
    P.photoSyncDocumentPoint=function(view,[x,y]){
        return [clamp(view.x+(x-.5)/view.zoom),clamp(view.y+(y-.5)/view.zoom)];
    };
    P.photoSyncDraftMark=function(d,b,r){
        if(!r?.width||!b?.width||!d?.pts?.length)return null;
        const xy=([x,y])=>({x:r.x+x*r.width,y:r.y+y*r.height});
        const pct=({x,y})=>({x:x*100/b.width,y:y*100/b.height});
        const a=xy(d.pts[0]),z=xy(d.pts.at(-1));
        const common={mode:d.mode,fitPhoto:true,color:d.color,outline:false};
        if(d.mode==='text')return d.text?{...common,...pct(a),text:d.text,size:clamp(d.width*8,24,100),textColor:d.color}:null;
        if(d.mode==='freehand'){
            if(d.pts.length<2)return null;
            const size=clamp(d.width/.08,24,700),points=d.pts.map(p=>pct(xy(p)));
            return {...common,...points[0],size,stroke:d.width/(size*.08),points};
        }
        if(!['circle','rect','arrow'].includes(d.mode))return null;
        const len=Math.hypot(z.x-a.x,z.y-a.y);
        // A drag can be smaller than five document pixels when highly zoomed.
        const m=len>0&&len<5?6/len:1;
        const q=this.getShiftPhotoCompareDragGeometry(d.mode,a,{x:a.x+(z.x-a.x)*m,y:a.y+(z.y-a.y)*m},36);
        if(!q)return null;
        q.x=(a.x+z.x)/2;q.y=(a.y+z.y)/2;
        return {...common,...q,...pct(q),stroke:clamp(d.width/(q.size*.08),.35,3)};
    };
    P.photoSyncSketch=function(ui,pair,panes,paint,getView,ink){
        const {app,body,node,row,select,button,primary,commit,stateOf,say,context}=ui;
        const actions=row(body),mode=select(actions,'拡大中の操作',['移動','ペン','丸','四角','矢印','文字','図形を編集'],context._startSyncEdit?6:context._startSyncDraw?1:0);
        const target=select(actions,'描画先',['触れた写真','両方の写真','変更前のみ','変更後のみ']);
        const color=node(actions,'input');color.type='color';color.setAttribute('aria-label','同期描画の色');color.value=app._shiftPhotoCompareMarkColor||'#dc2626';
        const width=app.photoNumericField(ui,actions,'太さ',3,1,12);
        const text=node(actions,'input');text.type='text';text.maxLength=80;text.placeholder='写真に置く文字';text.setAttribute('aria-label','同期描画の文字');
        panes[0].pad?.closest('.pa-pair-grid')?.before(actions);
        const edit=app.photoSyncEditing(ui,pair,panes,paint,getView,mode,actions,ink);
        const direct=button(actions,'図形を編集',()=>{mode.value='6';mode.onchange();},'sync-edit');
        const history=[];let active;
        const back=button(actions,'1つ戻す',()=>{if(active)active=null;else history.pop();refresh();},'sync-undo');
        const save=primary('描画を反映',()=>{
            if(active||!history.length)return;
            const entries=[];
            for(const item of history)for(const wrap of item.targets){
                const scene=wrap.isConnected&&app.photoReviewScene(wrap);
                const entry=scene&&app.photoSyncDraftMark(item,scene.bounds,scene.photo);
                if(!entry)return say('写真に合わせられません。最後の線を戻して描き直してください。');
                entries.push({wrap,entry});
            }
            commit(()=>{
                const created=[];
                for(const {wrap,entry}of entries){
                    const m=app.newPhotoAnnotation(wrap,entry);
                    if(!m){created.forEach(s=>s.mark.remove());return [];}
                    created.push(stateOf(m));
                }
                return created;
            },entries.length+'件を写真に追加しました。移動モードで調整できます',true);
        },'sync-apply');
        function update(){
            const tool=keys[+mode.value];
            save.hidden=back.hidden=!history.length&&!active;
            save.disabled=!history.length||!!active;
            back.disabled=!active&&!history.length;
            text.hidden=tool!=='text';
            for(const el of [target.parentElement,color,width.parentElement])el.hidden=tool==='move'||edit.enabled;
            for(const p of panes)p.canvas.classList.toggle('pa-drawing',tool!=='move');
            for(const el of pair.bar.querySelectorAll('select,button'))el.disabled=!!active||!!history.length;
            direct.hidden=tool!=='move'||!!history.length;
            mode.options[6].disabled=!!history.length||!!active;
            edit.setMode(edit.enabled);
            if(edit.enabled)return;
            if(history.length)save.textContent='描画を反映（'+history.length+'）';
            if(!active)say((history.length?'未反映 '+history.length+'件。':'')+
                (tool==='move'?'移動はドラッグ、描画は「拡大中の操作」で選べます。':
                    tool==='text'?'文字を入力して、置きたい場所を押してください。':'写真をなぞって描画します。2本指は拡大・移動です。'));
        }
        function refresh(){update();paint();}
        mode.onchange=()=>{active=null;refresh();if(keys[+mode.value]==='text')text.focus();};
        function start(pointer,canvas,p){
            if(edit.enabled)return edit.start(pointer,canvas,p);
            if(mode.value==='0')return false;
            const wraps=pair.wraps,tool=keys[+mode.value],which=+target.value;
            if(tool==='text'&&!text.value.trim()){say('先に文字を入力してください。');return true;}
            if(history.length>=60){say('いったん描画を反映してください。');return true;}
            const targets=which===1?wraps:[wraps[which>1?which-2:panes.findIndex(v=>v.canvas===canvas)]];
            active={pointer,mode:tool,targets,pts:[app.photoSyncDocumentPoint(getView(),p)],width:clamp(+width.value||3,1,12),color:color.value,text:text.value.trim()};
            refresh();return true;
        }
        function move(id,p){
            if(edit.enabled)return edit.move(id,p);
            if(active?.pointer!==id)return;
            const q=app.photoSyncDocumentPoint(getView(),p),list=active.pts;
            if(active.mode==='text')list[0]=q;
            else if(active.mode==='freehand'){
                if(dist(q,list.at(-1))*getView().zoom<.0015)return;
                if(list.length>=500)active.pts=list.filter((_,i)=>i%2===0);
                active.pts.push(q);
            }else list[1]=q;
            paint();
        }
        function end(id,p,ok){
            if(edit.enabled)return edit.end(id,p,ok);
            if(!active||active.pointer!==id)return;
            if(ok){
                move(id,p);const a=active.pts;
                if(active.mode==='text'||a.length>1&&a.some(q=>dist(a[0],q)*getView().zoom>.006))history.push(active);
            }
            active=null;refresh();
        }
        function draw(i,c,g){
            if(edit.enabled)return edit.draw(i,c,g);
            if(!history.length&&!active)return;
            const wrap=pair.wraps[i],r=app.getShiftPhotoCompareDisplayImageRect(wrap);
            const b=app.getShiftPhotoCompareMarkLayerRect(wrap);
            if(!r?.width||!b?.width)return;
            const view=getView(),scale=c.width/r.width*view.zoom;
            g.save();g.lineJoin='round';g.lineCap='round';
            for(const item of active?[...history,active]:history){
                if(!item.targets.includes(wrap))continue;
                const pts=item.pts.map(([x,y])=>[c.width*(.5+(x-view.x)*view.zoom),c.height*(.5+(y-view.y)*view.zoom)]);
                const [x,y]=pts[0],[u,v]=pts.at(-1);
                g.strokeStyle=g.fillStyle=item.color;g.lineWidth=item.width*scale;g.beginPath();
                if(item.mode==='freehand'){
                    pts.forEach(p=>g.lineTo(...p));g.stroke();
                }else if(item.mode==='text'){
                    g.font='bold '+clamp(item.width*8,24,100)*scale+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(item.text,x,y);
                }else if(item.mode==='arrow'){
                    const a=Math.atan2(v-y,u-x),k=Math.min(Math.hypot(v-y,u-x)*.42,13*scale);
                    g.moveTo(x,y);g.lineTo(u,v);g.stroke();g.beginPath();g.moveTo(u,v);
                    for(const sign of [-1,1])g.lineTo(u-k*Math.cos(a+.5*sign),v-k*Math.sin(a+.5*sign));
                    g.fill();
                }else{
                    const w=Math.max(12*scale,Math.abs(x-u)),h=Math.max(12*scale,Math.abs(y-v));
                    if(item.mode==='circle')g.ellipse((x+u)/2,(y+v)/2,w/2,h/2,0,0,Math.PI*2);
                    else g.rect((x+u-w)/2,(y+v-h)/2,w,h);
                    g.stroke();
                }
            }
            g.restore();
        }
        update();
        return {start,move,end,draw,edit,get enabled(){return mode.value!=='0';},cancel(){if(edit.enabled)edit.cancel();if(active){active=null;refresh();}},
            undo(){if(edit.enabled)return edit.undo();if(!active&&!history.length)return false;back.click();return true;}};
    };
})();
