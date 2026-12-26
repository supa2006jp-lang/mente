(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const limit=24;
    const shorten=(s,n)=>Array.from(String(s||'').trim()).slice(0,n).join('');
    const title='部位別比較シート';
    // Prefer linked lenses, then matching captions, then a close location.
    // Unpaired windows also work: sample that location on the other photo.
    P.photoDetailRows=function(a,b){
        const pair=a.map((item,i)=>[i,-1]),unused=new Set(b.map((_,j)=>j));
        for(const match of [
            (x,y)=>x.group&&x.group===y.group,
            (x,y)=>x.caption&&x.caption===y.caption,
            (x,y)=>Math.hypot(x.x-y.x,x.y-y.y)<=.035
        ]){
            for(const row of pair){
                if(row[1]!==-1)continue;
                const item=a[row[0]],j=[...unused].filter(n=>match(item,b[n]))
                    .sort((j,k)=>Math.hypot(item.x-b[j].x,item.y-b[j].y)-Math.hypot(item.x-b[k].x,item.y-b[k].y))[0];
                if(j!==undefined){row[1]=j;unused.delete(j);}
            }
        }
        for(const j of unused)pair.push([-1,j]);
        return pair.map((ids,i)=>({ids,caption:a[ids[0]]?.caption||b[ids[1]]?.caption||'部位 '+(i+1),checked:i<limit}));
    };
    P.photoDetailLenses=function(scene){
        if(!scene?.image)return [];
        const r=scene.photo;
        return scene.marks.filter(m=>m.dataset.lensZoom).map(m=>{
            const d=m.dataset,source=this.photoMaskGeometry(m,scene.projection);
            const box=this.photoLensBox(source,r,d);
            return {x:(source.x-r.x)/r.width,y:(source.y-r.y)/r.height,w:box.w/box.zoom/r.width,h:box.h/box.zoom/r.height,
                angle:box.angle,mode:box.mode,zoom:box.zoom,group:d.lensGroup||d.lensPair,pair:d.lensPair,mark:m,window:{x:(box.x-r.x)/r.width,y:(box.y-r.y)/r.height,w:box.w/r.width,h:box.h/r.height},caption:shorten(box.caption,60),ink:this.photoLensStrokes(d.lensInk)};
        }).filter(l=>l.w>0&&l.h>0&&[l.x,l.y,l.angle,l.w,l.h].every(Number.isFinite));
    };
    function detail(app,g,img,frame,x,y,w,h,ink) {
        const width=img.naturalWidth||img.width,height=img.naturalHeight||img.height;
        const sw=frame.w*width,sh=frame.h*height,cs=Math.abs(Math.cos(frame.angle)),sn=Math.abs(Math.sin(frame.angle));
        const k=Math.min(w/(sw*cs+sh*sn),h/(sh*cs+sw*sn)),cx=x+w/2,cy=y+h/2;
        const lens={...frame,x:cx,y:cy,w:sw*k,h:sh*k,sizeScale:1};
        g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
        g.fillStyle='#dfe7ee';g.fillRect(x,y,w,h);
        g.translate(cx,cy);g.rotate(frame.angle);g.beginPath();
        if(frame.mode==='circle')g.ellipse(0,0,lens.w/2,lens.h/2,0,0,2*Math.PI);
        else g.rect(-lens.w/2,-lens.h/2,lens.w,lens.h);
        g.clip();g.rotate(-frame.angle);g.scale(k,k);
        g.drawImage(img,-frame.x*width,-frame.y*height,width,height);g.restore();
        if(ink)app.paintPhotoLensInk(g,lens,frame.ink);
    }
    function label(g,text,x,y,width,font,color,align='left'){
        g.fillStyle=color;g.font='600 '+font+'px "Yu Gothic UI","Meiryo",sans-serif';g.textAlign=align;g.textBaseline='middle';
        g.fillText(text,x,y,width);
    }
    P.photoDetailSheet=function(sources,lenses,rows,names,heading,withInk=true,report=false){
        if(!rows.length||rows.length>limit||!sources?.every(x=>x?.width||x?.naturalWidth))return null;
        const out=document.createElement('canvas'),g=out.getContext('2d');
        const line=Math.min(428,Math.floor(7750/rows.length));
        out.width=1600;out.height=216+line*rows.length+58;
        g.imageSmoothingQuality='high';g.fillStyle='#f8fafc';g.fillRect(0,0,out.width,out.height);
        g.fillStyle='#10263d';g.fillRect(0,0,1600,125);
        label(g,shorten(heading,55)||title,55,66,1260,48,'#fff');
        label(g,rows.length+' 部位',1540,66,210,30,'#99f6e4','right');
        const headers=['部位','変更前  '+names[0],'変更後  '+names[1]];
        if(report)headers.push('点検結果');
        const pane=report?392:600;
        for(const [i,left]of (report?[40,344,752,1160]:[40,344,960]).entries()){
            g.fillStyle=['#334155','#115e59','#854d0e','#24455f'][i];const w=i===3?400:i?pane:288;
            g.fillRect(left,142,w,62);label(g,headers[i],left+w/2,173,w-16,28,'white','center');
        }
        rows.forEach(({ids,caption},i)=>{
            const y=216+i*line;
            g.fillStyle=i%2?'#e2e8f0':'#ecf2f8';g.fillRect(40,y,288,line-14);
            label(g,String(i+1).padStart(2,'0'),64,y+57,230,35,'#0f766e');
            const chars=Array.from(shorten(caption,40)||'部位 '+(i+1));
            for(let n=0;chars.length;n++)
                label(g,chars.splice(0,8).join(''),64,y+114+n*34,240,28,'#142d46');
            const frames=ids.map((id,s)=>lenses[s][id]);
            if(!frames[0]&&!frames[1])throw Error('比較する拡大窓を選択してください。');
            for(let s=0;s<2;s++){
                const frame=frames[s]||frames[1-s];
                detail(this,g,sources[s],frame,344+s*(pane+16),y,pane,line-14,withInk&&!!frames[s]);
            }
            if(report)this.paintSheetNotes(g,rows[i],y,line-14,label);
        });
        label(g,report?'撮影条件や基準の指定により測定値には誤差があります。変化率は変更前が 0 の場合「—」です。':'各部位の表示倍率は枠に合わせて調整しています。寸法の比較には「寸法比較」を使ってください。',42,out.height-33,1500,22,'#405467');
        return out;
    };

    P.photoSheetEditor=function(ui){
        const {app,node,row,body,wraps,hint,say,check,primary,button,select,photoName}=ui;
        if(wraps.length<2){hint(body,'部位比較には写真を2枚以上開いてください。');return;}
        const pair=app.photoPairControls(ui,load);
        const top=row(body),field=node(top,'label','表題','pa-field'),heading=node(field,'input');
        heading.type='text';heading.maxLength=55;heading.value=title;heading.setAttribute('aria-label','表題');
        const withInk=check(top,'窓に描いた線や文字を含める',true);
        const report=check(top,'点検欄を付ける',false),note=hint(body,'');
        const reportHint=hint(body,'窓内の測定値は、両方で基準を設定した同じ種類の寸法から選びます。値を確認し、手入力する場合はチェックを外してください。判定はご自身で選びます。');
        reportHint.hidden=true;
        const tools=row(body);
        button(tools,'すべて選択',()=>{rows.forEach((r,i)=>r.checked=i<limit);edit();},'sheet-all');
        button(tools,'選択解除',()=>{rows.forEach(r=>r.checked=false);edit();},'sheet-none');
        const list=node(body,'div',null,'pa-sheet-list');
        const pane=node(body,'div',null,'pa-sheet-preview'),preview=node(pane,'canvas');
        preview.setAttribute('aria-label','部位別比較シートのプレビュー');
        let rows=[],lenses=[],sources,records,seq=0,frame=0,revision=0,busy=false;
        const save=button(ui.actions,'点検欄を記録',()=>app.saveSheetRecords(ui,pair.wraps,lenses,rows,heading.value),'sheet-record');
        save.hidden=true;
        const download=primary('PNG画像を保存',async()=>{
            if(!sources||download.disabled||busy)return;
            const id=revision;busy=true;download.disabled=true;
            try{
                const blob=await new Promise(resolve=>preview.toBlob(resolve,'image/png'));
                if(id!==revision||!preview.isConnected)return;
                if(!blob)throw Error('PNG');
                const a=node(body,'a');a.href=URL.createObjectURL(blob);
                a.download=(report.checked?'点検報告書_':'部位別比較_')+new Date().toISOString().slice(0,10)+'.png';a.click();a.remove();
                setTimeout(()=>URL.revokeObjectURL(a.href),30000);
                say((report.checked?'点検報告書':'部位別比較シート')+'をPNGで書き出しました。');
            }catch{say('保存できません。部位の数を減らしてもう一度お試しください。');}
            finally{busy=false;if(id===revision)download.disabled=false;else if(preview.isConnected)draw();}
        },'sheet-export');
        function draw(){
            revision++;download.disabled=true;cancelAnimationFrame(frame);
            const chosen=rows.filter(r=>r.checked);
            pane.hidden=true;
            if(!sources)return;
            if(report.checked&&chosen.some(r=>{
                const v=r.record;
                return (v.before||v.after)&&!app.photoSheetValues(v);
            }))return say('前後の寸法は両方に0以上の数値を入れるか、両方を空にしてください。');
            if(!chosen.length)return say('表に載せる部位を選んでください。');
            if(chosen.some(r=>r.ids.every(id=>id<0)))return say('各行で少なくとも片方の拡大窓を選択してください。');
            if(chosen.length>limit)return say('1枚につき24部位まで選べます。');
            frame=requestAnimationFrame(()=>{
                let out;
                try{
                    out=app.photoDetailSheet(sources,lenses,chosen,pair.wraps.map(photoName),heading.value,withInk.checked,report.checked);
                    preview.width=out.width;preview.height=out.height;preview.getContext('2d').drawImage(out,0,0);
                    pane.hidden=false;download.disabled=busy;
                    say(chosen.length+' 部位 ・ '+out.width+' × '+out.height+' px ・ 並び順と対応を確認して保存してください。');
                }catch{say('プレビューを作成できませんでした。部位を少なくしてお試しください。');}
                finally{if(out)out.width=out.height=1;}
            });
        }
        function edit(){
            save.hidden=reportHint.hidden=!report.checked||!rows.length;
            list.classList.toggle('pa-report',report.checked);
            list.replaceChildren();
            for(const [i,r] of rows.entries()){
                const bar=row(list);
                const use=check(bar,String(i+1),r.checked);
                use.setAttribute('aria-label','部位 '+(i+1)+' を載せる');
                use.onchange=()=>{r.checked=use.checked;draw();};
                const input=node(bar,'input');input.type='text';input.maxLength=40;input.value=shorten(r.caption,40);
                input.placeholder='部位名';input.setAttribute('aria-label','部位名 '+(i+1));
                input.oninput=()=>{r.caption=input.value;draw();};
                for(const [side,items]of lenses.entries()){
                    const target=select(bar,side?'後':'前',['同じ位置',...items.map((v,i)=>(i+1)+' '+shorten(v.caption,8))],r.ids[side]+1);
                    target.setAttribute('aria-label','部位 '+(i+1)+(side?' 変更後':' 変更前'));
                    target.onchange=()=>{
                        r.ids[side]=+target.value-1;records.refresh(r);edit();
                    };
                }
                for(const dir of [-1,1]){
                    const up=button(bar,dir<0?'↑':'↓',()=>{
                        const j=i+dir;rows.splice(i,1);rows.splice(j,0,r);edit();
                        list.children[j]?.querySelector('input')?.focus();
                    },'sheet-'+(dir<0?'up-':'down-')+i);
                    up.disabled=!rows[i+dir];up.setAttribute('aria-label','部位 '+(i+1)+(dir<0?' を上へ':' を下へ'));
                }
                if(report.checked)app.photoSheetFields(ui,bar,r,i,draw);
            }
            draw();
        }
        async function load(){
            const id=++seq;revision++;cancelAnimationFrame(frame);
            sources=null;rows=[];pane.hidden=true;download.disabled=true;list.replaceChildren();
            const scenes=pair.wraps.map(w=>app.photoReviewScene(w));
            lenses=scenes.map(s=>app.photoDetailLenses(s));rows=app.photoDetailRows(...lenses);
            records=app.photoSheetRecords(pair.wraps,lenses,scenes,rows);
            report.checked=!!(records.saved||ui.context._sheetPair);
            heading.value=records.saved?.title||(report.checked?'点検報告書':title);
            report.disabled=!rows.length;
            save.hidden=reportHint.hidden=true;
            tools.hidden=!rows.length;
            if(!rows.length){
                note.textContent='先に「拡大窓」で比べたい部位を囲んでください。片方の写真だけでも、もう片方の同じ位置を並べられます。';
                button(list,'拡大窓を作る',()=>{ui.close();ui.context.runPhotoTool('lensDraw');},'sheet-new-lens');
                return say('比較できる拡大窓がありません。');
            }
            note.textContent='「同じ位置」はもう片方の窓と同じ相対位置を表示します。異なる箇所が並んだ場合は前・後の窓を指定します。'+
                (rows.length>limit?' 1枚に24部位まで選択できます。':'');
            edit();say('拡大窓を準備しています…');
            try{
                const imgs=await Promise.all(scenes.map(s=>app.photoPairSurface(s,true,true)));
                if(id!==seq)return;
                sources=imgs;draw();
            }catch{if(id===seq)say('写真を読み込んでから開いてください。');}
        }
        report.onchange=()=>{
            if(heading.value===title||heading.value==='点検報告書')heading.value=report.checked?'点検報告書':title;
            edit();
        };
        heading.oninput=draw;withInk.onchange=draw;load();
        return ()=>{cancelAnimationFrame(frame);revision++;seq++;sources=null;preview.width=preview.height=1;};
    };
})();
