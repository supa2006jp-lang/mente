(function(){
    'use strict';
    const P=MaintenanceApp.prototype;
    const plain=s=>/^\d{1,5}$/.test(s.normalize('NFKC'));
    const code=s=>Number(s.normalize('NFKC'));
    const format=(value,style,source,app)=>{
        if(style==='circle')return app.getShiftPhotoCompareNumberText(value);
        if(style==='digit')return String(value);
        if(/^[①-⑳㉑-㉟㊱-㊿]$/u.test(source))return app.getShiftPhotoCompareNumberText(value);
        const normalized=source.normalize('NFKC');
        const str=String(value).padStart(normalized.startsWith('0')?normalized.length:1,'0');
        return /^[０-９]+$/.test(source)?str.replace(/[0-9]/g,x=>String.fromCharCode(x.charCodeAt(0)+0xfee0)):str;
    };
    // Retain row identity, not just the visible number. Its description, paired
    // text and any previously placed list continue to refer to the same object.
    P.photoNumberPlan=function(rows,{insert=false,at=0,start=1,style='keep',note=''}={}){
        const list=rows.filter(o=>plain(o.label)).map(o=>({...o,value:code(o.label)}));
        if(!insert&&(!Number.isInteger(start)||start<0))return;
        if(insert){
            if(!Number.isInteger(at)||at<0||at>list.length)return;
            const before=list[at-1],after=list[at],source=before||after;
            const v=before?before.value+1:after?.value??1;
            list.splice(at,0,{label:'',value:v,note,added:true,sample:source?.label||'①'});
            // Only push conflicting numbers forward. Stop at the first gap.
            for(let i=at+1;i<list.length&&list[i].value<=list[i-1].value;i++)list[i].value=list[i-1].value+1;
        }
        for(const [i,o] of list.entries()){
            if(!insert)o.value=start+i;
            if(o.value>99999)return;
            o.next=format(o.value,style,o.sample||o.label,this);
            o.change=o.next!==o.label;
        }
        return list;
    };
    P.photoRenumberEditor=function(ui){
        const {app,body,row,hint,button,select,node,selected,wrapOf,wraps,global,check,primary,say,commit}=ui;
        const layers=wraps.slice();
        if(global&&app.photoNumberRows(global).length)layers.push(global);
        const bar=row(body);
        const initial=ui.context.numberLayer||selected[0]&&wrapOf(selected[0]);delete ui.context.numberLayer;
        const pick=select(bar,'番号の対象',layers.map(ui.photoName),Math.max(0,initial?layers.indexOf(initial):layers.findIndex(w=>app.photoNumberRows(w).length)));
        const action=select(bar,'番号の操作',['途中に挿入','振り直し・欠番整理']);
        const style=select(bar,'番号の書式',['元の書式','丸数字（①〜⑳）','数字（1、2、3）']);
        const controls=row(body);
        const place=select(controls,'挿入する位置',[]);
        const first=app.photoNumericField(ui,controls,'開始番号',1,0,99999);
        const order=select(controls,'振り直す順番',['番号順','左から右','上から下','描いた順']);
        const label=node(controls,'label','新しい番号の説明','pa-field'),note=node(label,'input');
        note.type='text';note.setAttribute('aria-label','新しい番号の説明');note.maxLength=160;note.placeholder='任意';
        const embed=check(controls,'番号一覧を写真に追加',false);
        const changes=node(body,'div',null,'pp-number-list');
        const msg=hint(body,'');
        const view=app.photoStudioCanvas(ui,'番号の挿入位置と変更の見本',paint);
        let wrap,rows,legend,plan,center,drag,record;
        const insert=()=>action.value==='0';
        const apply=primary('番号を挿入',()=>{
            if(!view.ready||apply.disabled||!plan?.length)return;
            const adding=insert();
            if(plan.some(o=>o.change&&o.mark&&(!o.mark.isConnected||app.isShiftPhotoCompareMarkLocked(o.mark))))return say('ロックを確認してください。');
            commit(()=>{
                const fresh=adding&&app.newPhotoAnnotation(wrap,record);
                if(adding&&!fresh)return [];
                const states=[];
                for(const o of plan){
                    if(o.added||!o.change)continue;
                    app.photoSetNumberLabel(o.mark,o.next);
                    states.push({wrap,mark:o.mark});
                }
                app._shiftPhotoCompareNumberNext=Math.max(1,...plan.map(o=>o.value+1));
                app.refreshPhotoNumberLegend(wrap,embed.checked);
                if(fresh){app.selectShiftPhotoCompareMark(null);app.setShiftPhotoCompareMarkModeDirect('move');app.selectShiftPhotoCompareMark(fresh);states.push({wrap,mark:fresh});}
                return states;
            },adding?record.text+'を挿入し、後の番号を更新しました':'番号と説明の一覧を更新しました');
        },'numbers-apply');
        function load(){
            wrap=layers[+pick.value];
            rows=app.photoNumberRows(wrap).filter(o=>plain(o.label));
            legend=wrap.querySelector('[data-number-legend="1"]');
            embed.parentElement.hidden=!!legend;embed.checked=false;
            place.replaceChildren(new Option('先頭に追加',0));
            rows.forEach((o,i)=>place.add(new Option(o.label+' の後'+(rows[i+1]?'（'+rows[i+1].label+' の前）':'（最後）')+(o.note?'　'+o.note.slice(0,14):''),i+1)));
            const match=rows.findIndex(o=>selected.includes(o.mark)||selected.includes(o.pair));
            place.selectedIndex=match<0?rows.length:match+1;
            action.value=rows.length?action.value:'0';action.options[1].disabled=!rows.length;
            center=null;drag=null;apply.disabled=true;
            note.value='';view.load(wrap,rows.map(o=>o.mark).concat(legend?[legend]:[]));sync();
        }
        function sync(){
            const adding=insert();
            place.parentElement.hidden=label.hidden=!adding;
            first.parentElement.hidden=order.parentElement.hidden=adding;
            msg.textContent=(adding?'写真を押すと追加位置を移せます。後の番号は空きが見つかるまで送ります。':'図形を動かさずに番号と一覧を更新します。')+'説明は元の印に残ります。数字以外のラベルは対象外です。';
            apply.textContent=adding?'番号を挿入':'番号を振り直す';
            changes.replaceChildren();
            const list=rows.slice();
            if(!adding&&+order.value){
                const n=+order.value;
                const pos=(o,k)=>app.photoMarkPercent(o.mark,k);
                if(n===3){
                    const all=Array.from(wrap.querySelectorAll(ui.markSelector));
                    list.sort((a,b)=>all.indexOf(a.mark)-all.indexOf(b.mark));
                }else{
                    const k=n===1?'left':'top',j=n===1?'top':'left';
                    list.sort((a,b)=>pos(a,k)-pos(b,k)||pos(a,j)-pos(b,j));
                }
            }
            plan=app.photoNumberPlan(list,{insert:adding,at:place.selectedIndex,start:first.valueAsNumber,style:['keep','circle','digit'][+style.value],note:note.value.trim()});
            const fragment=document.createDocumentFragment();
            for(const o of plan||[]){
                const cell=node(fragment,'div',null,o.added?'pp-new-number':o.change?'pp-moved-number':'');
                node(cell,'strong',o.added?'追加 '+o.next:o.change?o.label+' → '+o.next:o.label);
                if(o.note)node(cell,'span',o.note);
            }
            changes.append(fragment);view.draw();
        }
        const position=(m,b)=>[app.photoMarkPercent(m,'left')*b.width/100,app.photoMarkPercent(m,'top')*b.height/100];
        function paint({scene:{photo:r,bounds:b},unit:u,ctx:g}){
            record=null;apply.disabled=true;
            if(!plan?.length)return say('開始番号と番号の上限（99999）を確認してください。');
            const at=place.selectedIndex,base=rows[at-1]?.mark||rows[at]?.mark;
            if(!center){
                let x=r.x+r.width/2,y=r.y+r.height/2;
                if(base){
                    [x,y]=position(base,b);
                    if(at&&rows[at]){
                        const other=position(rows[at].mark,b);
                        x=(x+other[0])/2;y=(y+other[1])/2;
                    }else{
                        const offset=(at?1:-1)*Math.min(r.width*.15,+base.dataset.size||40);
                        if(x+offset>r.x+r.width*.94||x+offset<r.x+r.width*.06)y+=y>r.y+r.height/2?-Math.abs(offset):Math.abs(offset);
                        else x+=offset;
                    }
                }
                center=[Math.min(.94,Math.max(.06,(x-r.x)/r.width)),Math.min(.94,Math.max(.06,(y-r.y)/r.height))];
            }
            const xy=[r.x+center[0]*r.width,r.y+center[1]*r.height];
            for(const o of plan){
                const [x,y]=o.added?xy:position(o.mark,b);
                if(o.added){
                    const d=base?.dataset||{};
                    record={mode:'number',x:x*100/b.width,y:y*100/b.height,text:o.next,numberNote:o.note,
                        color:d.color||app._shiftPhotoCompareMarkColor||'#dc2626',size:+d.size||44,font:d.font,
                        stroke:+d.stroke||1,angle:+d.angle||0,stretch:+d.stretch||1,stretchY:+d.stretchY||1,outline:d.outline!=='0',
                        outerOutlineColor:d.outerOutlineColor,outerOutlineWidth:+d.outerOutlineWidth||3,fitPhoto:d.fitPhoto==='1'};
                }
                g.font='bold '+17*u+'px sans-serif';g.textAlign='center';g.textBaseline='middle';
                const radius=Math.max(13*u,g.measureText(o.next).width/2+4*u);
                g.beginPath();g.arc(x,y,radius,0,Math.PI*2);
                g.fillStyle=o.added?'#facc15':o.change?'#99f6e4':'#ffffff';
                g.fill();g.strokeStyle='#123051';g.lineWidth=2*u;g.stroke();
                g.fillStyle='#0f172a';g.fillText(o.next,x,y);
            }
            const changed=plan.filter(o=>o.change&&!o.added);
            if(changed.some(o=>app.isShiftPhotoCompareMarkLocked(o.mark)||o.mark.dataset.layerHidden==='1')||
               legend&&app.isShiftPhotoCompareMarkLocked(legend))return say('対象の番号や一覧にロック中・非表示の項目があります。レイヤー管理で確認してください。');
            if(changed.some(o=>o.mark.dataset.copyGroup&&app.photoCopyParts(o.mark.dataset).includes('t')))return say('写真間で文字が連動しています。「写真間コピー」で文字の連動を解除してください。');
            if(!changed.length&&!record)return say('番号に変更はありません。');
            if((legend||embed.checked)&&app.photoNumberListText(plan.map(o=>({label:o.next,note:o.note}))).length>16000)return say('一覧が長いため、説明を短くしてください。');
            apply.disabled=false;say((record?'追加 '+record.text+'　':'')+'変更 '+changed.length+'件'+(legend?'　配置済みの一覧も更新':''));
        }
        const move=e=>{
            if(!view.ready||e.pointerId!==drag?.id)return;
            const [x,y]=view.project(e),r=view.scene.photo;
            center=[(x-r.x)/r.width,(y-r.y)/r.height];view.draw();
        };
        view.canvas.onpointerdown=e=>{
            if(!view.ready||e.button||drag||!insert())return;
            view.canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,center};move(e);
        };
        view.canvas.onpointermove=move;
        view.canvas.onpointerup=e=>{if(e.pointerId===drag?.id){move(e);drag=null;}};
        view.canvas.onpointercancel=view.canvas.onlostpointercapture=e=>{if(e.pointerId===drag?.id){center=drag.center;drag=null;view.draw();}};
        place.onchange=()=>{center=null;sync();};
        first.oninput=note.oninput=action.onchange=order.onchange=first.onchange=style.onchange=embed.onchange=sync;
        pick.onchange=load;load();return ()=>view.dispose();
    };
})();
