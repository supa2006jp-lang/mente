(function(){
    'use strict';
    const P=MaintenanceApp.prototype;
    const clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
    const mix=(p,q,t)=>[p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])];
    const color=v=>typeof v==='string'&&/^#[a-f\d]{6}$/i.test(v);
    const line=d=>['polyline','freehand','arrow'].includes(d.mode)&&!d.highlighter;
    const sourceWidth=d=>Math.max(.5,(+d.size||56)*.08*(+d.stroke||1));
    const value=el=>clamp(+el.value||0,+el.min,+el.max);
    const dataset=v=>{try{return typeof v==='string'&&v.length<18000?JSON.parse(v):v;}catch{return null;}};
    // Store the endpoints as fractions of the path's length. Styling a section
    // neither inserts vertices nor changes the identity of the original line.
    P.photoLineSections=function(raw){
        const a=dataset(raw);
        if(!Array.isArray(a)||a.length>100)return [];
        const result=[];
        for(const r of a){
            if(!r||![r.a,r.b,r.k].every(Number.isFinite)||r.a<0||r.a>=r.b||r.b>1||r.k<.05||r.k>50||
                !color(r.color)||(result.at(-1)?.b||0)>r.a)return [];
            result.push({a:r.a,b:r.b,k:r.k,color:r.color});
        }
        return result;
    };
    P.photoReplaceLineSection=function(list,start,end,style){
        const a=clamp(Math.min(start,end),0,1),b=clamp(Math.max(start,end),0,1);
        const out=[];
        if(!(b>a))return list.slice();
        for(const r of list){
            if(r.b<=a||r.a>=b)out.push({...r});
            else{
                if(r.a<a)out.push({...r,b:a});
                if(r.b>b)out.push({...r,a:b});
            }
        }
        if(style)out.push({a,b,k:style.k,color:style.color});
        const merged=[];
        for(const r of out.sort((x,y)=>x.a-y.a)){
            const last=merged.at(-1);
            if(last&&last.color===r.color&&last.k===r.k&&last.b===r.a)last.b=r.b;
            else merged.push(r);
        }
        return merged;
    };
    // A cut, join or fixed bridge changes the distance between an old point
    // and the start of its new line. Remap only the portion that survives.
    P.photoMapLineSections=function(raw,project){
        const at=t=>+clamp(project(t),0,1).toFixed(10);
        return this.photoLineSections(raw).map(r=>{
            const x=at(r.a),y=at(r.b);
            return {...r,a:Math.min(x,y),b:Math.max(x,y)};
        }).filter(r=>r.b>r.a).sort((a,b)=>a.a-b.a);
    };
    function metric(points){
        const ds=[0];
        for(let i=1;i<points.length;i++)ds.push(ds[i-1]+dist(points[i-1],points[i]));
        const len=ds.at(-1);
        const at=t=>{
            const d=clamp(t,0,1)*len;
            let lo=1,hi=ds.length-1;
            while(lo<hi){const mid=(lo+hi)>>1;if(ds[mid]<d)lo=mid+1;else hi=mid;}
            return mix(points[lo-1],points[lo],(d-ds[lo-1])/(ds[lo]-ds[lo-1]||1));
        };
        const slice=(a,b)=>[at(a),...points.filter((p,i)=>ds[i]>a*len&&ds[i]<b*len),at(b)];
        return {points,len,ds,at,slice};
    }
    P.photoStyledSegments=function(points,sections,effects=[]){
        if(points.length<2)return [];
        const path=metric(points);if(!path.len)return [];
        const spans=effects.filter(s=>s.type!=='dot');
        const marks=[...new Set([0,1,...sections.flatMap(s=>[s.a,s.b]),...spans.flatMap(s=>[s.a,s.b])])].sort((a,b)=>a-b);
        const out=[];
        for(let i=1;i<marks.length;i++){
            const a=marks[i-1],b=marks[i],mid=(a+b)/2;
            const special=spans.find(s=>s.a<=mid&&s.b>=mid);
            if(special?.type==='gap')continue;
            const style=sections.find(s=>s.a<=mid&&s.b>=mid);
            const pts=special?.type==='bridge'?metric(special.arc).slice((a-special.a)/(special.b-special.a),(b-special.a)/(special.b-special.a)):path.slice(a,b);
            out.push({pts,style,a,b,offset:a*path.len});
        }
        return out;
    };
    const dashFor=(d,s)=>d.dashed==='1'?(d.mode==='freehand'?[12*s,9*s]:[Math.max(8*s,+d.size*.2*s),Math.max(6*s,+d.size*.14*s)]):[];
    function trace(ctx,pts){
        ctx.beginPath();ctx.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)ctx.lineTo(...pts[i]);ctx.stroke();
    }
    P.paintPhotoStyledLine=function(ctx,mark,rect,scale=1,points=null,style=null){
        const d=mark.dataset,sections=this.photoLineSections(d.lineSections);
        const effects=this.photoWirePaint?.(d.wirePaint,rect)||[];
        if(!sections.length&&!effects.length)return false;
        let coords=points;
        if(!coords)coords=this.photoPathPixels(d,rect).map(([x,y])=>[rect.x+x,rect.y+y]);
        if(coords.length<2)return false;
        const parts=this.photoStyledSegments(coords,sections,effects);
        const pen=d.mode==='freehand',arrow=d.mode==='arrow',size=(+d.size||56)*scale;
        const width=arrow?Math.max(2,size*.08*(+d.stroke||1)):sourceWidth(d)*scale;
        const outer=d.outline!=='0'?scale*(+d.outerOutlineWidth||6):0;
        const inner=d.innerOutline==='1'?scale*(+d.innerOutlineWidth||3):0;
        const layers=[];
        if(outer)layers.push(['outer',d.outerOutlineColor||'#ffffff',(outer+inner)*(pen?1:2)]);
        if(inner)layers.push(['inner',d.innerOutlineColor||'#111111',inner*(pen?1:2)]);
        layers.push(['main',null,0]);
        ctx.save();ctx.shadowBlur=0;ctx.lineJoin='round';ctx.lineCap='round';
        const dash=dashFor(d,scale);ctx.setLineDash(dash);
        const polyline=d.mode==='polyline'&&this.parseShiftPhotoCompareFreehandPoints(d.points);
        const lengths=polyline&&sections.length?metric(coords):null;
        const sectionAt=lengths?index=>{
            const t=lengths.ds[index]/lengths.len;
            return sections.find(r=>r.a<=t&&t<=r.b);
        }:null;
        for(const [layer,c,extra] of layers){
            for(const part of parts){
                ctx.strokeStyle=c||part.style?.color||d.color;
                ctx.lineWidth=Math.max(.2*scale,width*(part.style?.k||1))+extra;
                ctx.lineDashOffset=part.offset;
                trace(ctx,part.pts);
            }
            if(arrow&&d.arrowHeadHidden!=='1'){
                const p=coords.at(-1),angle=Math.atan(-4*(+d.curve||0)),rise=size*.24*(+d.stretchY||1);
                const arm=y=>[p[0]-.30*size*Math.cos(angle)-y*Math.sin(angle),p[1]-.30*size*Math.sin(angle)+y*Math.cos(angle)];
                ctx.lineDashOffset=0;trace(ctx,[arm(rise),p,arm(-rise)]);
            }else if(polyline){
                const info=style||{size,scale,lineWidth:width,color:d.color,outline:!!outer,innerOutline:!!inner,outerWidth:outer,
                    innerWidth:inner,outerColor:d.outerOutlineColor||'#ffffff',innerColor:d.innerOutlineColor||'#111111'};
                this.drawShiftPhotoComparePolylineArrowheads(ctx,mark,polyline,rect,{...info,layer,sectionAt});
            }
        }
        ctx.setLineDash([]);ctx.fillStyle='#000';
        for(const v of effects)if(v.type==='dot'){
            ctx.beginPath();ctx.arc(...v.p,v.radius*scale,0,2*Math.PI);ctx.fill();
        }
        ctx.restore();return true;
    };

    const paints=new WeakMap();
    // Keep the original SVG hit targets and vertex handles. Only replace the
    // visible ink; crop the canvas to the portion occupied by the line.
    P.renderPhotoStyledLines=function(layer){
        const marks=layer.querySelectorAll('.shift-photo-compare-mark:is([data-line-sections],[data-wire-paint],:has(> .photo-line-paint))');
        if(!marks.length)return;
        const {width,height}=layer.getBoundingClientRect();
        if(!width||!height)return;
        const b={width,height,x:0,y:0};
        for(const m of marks){
            const d=m.dataset;
            if(d.mode==='arrow')continue;
            let canvas=m.querySelector(':scope > .photo-line-paint');
            const sections=this.photoLineSections(d.lineSections);
            const effects=this.photoWirePaint?.(d.wirePaint,b)||[];
            if(!sections.length&&!effects.length||!line(d)){canvas?.remove();paints.delete(m);continue;}
            const key=[width,height,d.points,d.size,d.stroke,d.color,d.outline,d.innerOutline,d.outerOutlineWidth,d.innerOutlineWidth,
                d.outerOutlineColor,d.innerOutlineColor,d.dashed,d.polylineStartArrow,d.polylineEndArrow,d.polylineArrowPoints,
                d.penFrame,d.wirePaint,d.lineSections].join('|');
            if(canvas&&paints.get(m)===key)continue;
            const pts=this.photoPathPixels(d,b);
            if(pts.length<2){canvas?.remove();continue;}
            const all=pts.concat(effects.flatMap(s=>s.arc||[])),xs=all.map(p=>p[0]),ys=all.map(p=>p[1]);
            const pad=4+sourceWidth(d)*Math.max(1,...sections.map(s=>s.k))+
                (+d.outerOutlineWidth||6)+(+d.innerOutlineWidth||3)+
                (d.mode==='polyline'&&(d.polylineEndArrow==='1'||d.polylineStartArrow==='1'||d.polylineArrowPoints?.length>2)?Math.max(42,+d.size,5*sourceWidth(d)*Math.max(1,...sections.map(s=>s.k))):0)+
                Math.max(0,...effects.map(s=>s.radius||0));
            const left=Math.max(0,Math.floor(Math.min(...xs)-pad)),top=Math.max(0,Math.floor(Math.min(...ys)-pad));
            const w=Math.max(1,Math.min(width,Math.ceil(Math.max(...xs)+pad))-left);
            const h=Math.max(1,Math.min(height,Math.ceil(Math.max(...ys)+pad))-top);
            if(!canvas){
                canvas=document.createElement('canvas');canvas.className='photo-line-paint';
                canvas.setAttribute('aria-hidden','true');m.append(canvas);
            }
            const dpi=Math.min(2,3000/Math.max(w,h));
            canvas.width=Math.ceil(w*dpi);canvas.height=Math.ceil(h*dpi);
            Object.assign(canvas.style,{width:w+'px',height:h+'px',left:left+'px',top:top+'px'});
            const g=canvas.getContext('2d');g.scale(canvas.width/w,canvas.height/h);g.translate(-left,-top);
            if(d.penFrame)this.clipPhotoPenCanvas(g,d,b);
            this.paintPhotoStyledLine(g,m,b);paints.set(m,key);
        }
    };
    function eligible(ui){
        const {wraps,global,markSelector,app}=ui;
        return [...wraps,global].filter(Boolean).flatMap(w=>Array.from(w.querySelectorAll(markSelector)).filter(m=>
            line(m.dataset)&&!app.isShiftPhotoCompareMarkLocked(m)&&(!m.dataset.measureKind||m.dataset.measureKind==='path')));
    }
    const nameOf=(ui,m,i)=>ui.photoName(ui.wrapOf(m))+' ・ '+(i+1)+' '+ui.names[m.dataset.mode]+' '+m.dataset.color;
    function marker(g,p,u,c){
        g.beginPath();g.arc(...p,6*u,0,2*Math.PI);g.fillStyle=c;g.fill();g.strokeStyle='#0f172a';g.lineWidth=1.8*u;g.stroke();
    }
    P.photoSectionEditor=function(ui){
        const {app,selected,body,button,row,select,primary,commit,stateOf,wrapOf,hint,say}=ui;
        const items=eligible(ui);
        if(!items.length)return hint(body,'ペン・直線・折れ線・矢印を描き、ロックを解除してから使います。');
        const bar=row(body),pick=select(bar,'区間を変える線',items.map((m,i)=>nameOf(ui,m,i)),Math.max(0,items.findIndex(m=>selected.includes(m))));
        const region=select(bar,'編集する区間',[]);
        const colorInput=app.photoEditorColor(ui,bar,'区間の色');
        const width=app.photoNumericField(ui,bar,'区間の太さ %',160,5,500,5);
        const sub=row(body),a=app.photoNumericField(ui,sub,'始点 %',25,0,100,.1);
        const b=app.photoNumericField(ui,sub,'終点 %',75,0,100,.1);
        const action=select(sub,'変更内容',['色と太さ','色だけ','太さだけ','元の線に戻す']);
        const keep=button(sub,'次の区間へ',()=>{if(!plan||plan.length>100)return;list=plan;reset();view.draw();},'section-next');
        button(sub,'全区間を解除',()=>{list=[];reset();view.draw();},'section-clear');
        hint(body,'線の始点と終点を順に押すか、線上をドラッグします。青緑と黄色の点で範囲を調整できます。太さは元の線が100%です。');
        let mark,wrap,path,drag,plan,list=[],pending=false,off=false;
        const view=app.photoStudioCanvas(ui,'色と太さを変える区間を指定',paint);
        const save=primary('区間を反映',()=>{
            if(!view.ready||save.disabled||!plan)return;
            commit(()=>{
                if(!mark.isConnected||app.isShiftPhotoCompareMarkLocked(mark))return [];
                if(plan.length)mark.dataset.lineSections=JSON.stringify(plan);else delete mark.dataset.lineSections;
                app.renderPhotoAnnotationMarks(view.scene.layer);return [stateOf(mark)];
            },plan.length?plan.length+'区間の見た目を変更しました':'元の線に戻しました',true);
        },'section-apply');
        function rebuild(){
            region.replaceChildren(new Option('新しい区間',''));
            list.forEach((r,i)=>region.add(new Option((i+1)+'　'+pct(r.a)+'〜'+pct(r.b)+'%　'+r.color+'　'+pct(r.k)+'%',String(i))));
            region.parentElement.hidden=!list.length;
        }
        const pct=n=>Math.round(n*1000)/10;
        region.onchange=()=>{
            pending=false;off=region.value==='';
            if(!off){
                const r=list[+region.value];
                a.value=pct(r.a);b.value=pct(r.b);colorInput.value=r.color;width.value=pct(r.k);action.value=0;
            }else{a.value=b.value=0;}
            view.draw();
        };
        function reset(){pending=false;off=true;a.value=0;b.value=0;rebuild();}
        function paint({scene,ctx:g,unit}){
            const pts=app.photoLinePixels(mark,scene.bounds);
            if(pts.length<2){save.disabled=keep.disabled=true;return say('この線は短すぎます。');}
            path=metric(pts);
            const start=+(value(a)/100).toFixed(9),end=+(value(b)/100).toFixed(9);
            const factor=value(width)/100,key=+action.value;
            width.parentElement.hidden=key===1||key===3;colorInput.parentElement.hidden=key===2||key===3;
            // Changing either end of a saved span replaces that span, leaving
            // no old colour behind outside the new endpoints.
            const current=!off&&region.value!==''?list[+region.value]:null;
            plan=list.filter(r=>r!==current);
            if(!off&&start!==end){
                const lo=Math.min(start,end),hi=Math.max(start,end);
                const cuts=[lo,...list.flatMap(r=>[r.a,r.b]).filter(t=>t>lo&&t<hi).sort((x,y)=>x-y),hi];
                for(let i=1;i<cuts.length;i++){
                    const t=(cuts[i-1]+cuts[i])/2,prev=list.find(r=>r.a<=t&&r.b>=t);
                    plan=app.photoReplaceLineSection(plan,cuts[i-1],cuts[i],key===3?null:{
                        k:key===1?current?.k||prev?.k||1:factor,color:key===2?current?.color||prev?.color||mark.dataset.color:colorInput.value});
                }
            }
            if(!off){
                g.save();g.strokeStyle='#fde04788';g.lineWidth=sourceWidth(mark.dataset)+8*unit;
                trace(g,path.slice(Math.min(start,end),Math.max(start,end)));g.restore();
            }
            const clone=mark.cloneNode(false);
            clone.dataset.lineSections=JSON.stringify(plan);
            if(mark.dataset.mode==='arrow'){
                const z=app.photoMaskGeometry(mark,scene.projection),u=+mark.dataset.curve||0;
                const l=z.sizeScale*mark.dataset.size*Math.max(.7,.86*mark.dataset.stretch);
                g.save();g.translate(z.x,z.y);g.rotate(z.angle);
                const local=pts.map((_,i)=>{const t=i/(pts.length-1);return [l*(t-.5),4*t*(1-t)*l*u];});
                if(!app.paintPhotoStyledLine(g,clone,scene.projection.rect,1,local)){
                    g.strokeStyle=mark.dataset.color;g.lineWidth=sourceWidth(mark.dataset);trace(g,local);
                }
                g.restore();
            }else{
                g.save();if(mark.dataset.penFrame)app.clipPhotoPenCanvas(g,mark.dataset,scene.projection.rect);
                if(!app.paintPhotoStyledLine(g,clone,scene.projection.rect)){
                    g.strokeStyle=mark.dataset.color;g.lineWidth=sourceWidth(mark.dataset);trace(g,pts);
                }
                g.restore();
            }
            if(!off){marker(g,path.at(start),unit,'#2dd4bf');if(!pending||start!==end)marker(g,path.at(end),unit,'#fbbf24');}
            keep.disabled=!!drag||pending||off||start===end||plan.length>100;
            save.disabled=!!drag||pending||(!off&&start===end)||plan.length>100;
            pick.disabled=region.disabled=!!drag;
            say(pending?'次に終点を押してください。':plan.length>100?'100区間を超えています。範囲を調整してください。':
                off?'反映する区間 '+plan.length+'件　線上を押すと次の区間を指定できます。':
                Math.min(value(a),value(b))+'〜'+Math.max(value(a),value(b))+'%　反映する区間 '+plan.length+'件');
        }
        function load(){
            mark=items[+pick.value];wrap=wrapOf(mark);list=app.photoLineSections(mark.dataset.lineSections);
            drag=null;pending=false;off=list.length>0;
            a.value=25;b.value=75;action.value=0;rebuild();
            colorInput.value=mark.dataset.color==='#dc2626'?'#2563eb':'#dc2626';
            save.disabled=keep.disabled=true;view.load(wrap,[mark]);
        }
        function at(p){
            const hit=app.photoClosestPoint(path.points,p);
            if(!hit)return null;
            const i=Math.min(Math.floor(hit.at),path.points.length-2);
            return {t:Math.round((path.ds[i]+dist(hit.point,path.points[i]))*1000/path.len)/10,d:hit.distance/view.unit};
        }
        const cancel=app.photoStrokeInput(ui,view,{
            start(p,e){
                if(!path?.len)return false;
                const hit=at(p);if(!hit||hit.d>(e.pointerType==='touch'?34:23)+sourceWidth(mark.dataset)/view.unit/2){say('線の近くを押してください。');return false;}
                const grip=!pending&&!off?[a,b].find(el=>dist(path.at(value(el)/100),p)<(e.pointerType==='touch'?18:10)*view.unit):null;
                drag={a:a.value,b:b.value,pending,off,grip,p,t:hit.t};off=false;
                if(grip)grip.value=hit.t;
                else if(pending){b.value=hit.t;pending=false;}
                else{a.value=b.value=hit.t;pending=true;}
            },
            move(pts,p){
                if(dist(p,drag.p)<2*view.unit)return;
                const hit=at(p);if(hit){(drag.grip||b).value=hit.t;pending=false;}
            },
            end(pts,p){if(dist(p,drag.p)>=2*view.unit){(drag.grip||b).value=at(p)?.t??drag.t;pending=false;}drag=null;},
            cancel(){a.value=drag.a;b.value=drag.b;pending=drag.pending;off=drag.off;drag=null;}
        });
        for(const el of [a,b])el.oninput=()=>{pending=off=false;view.draw();};
        for(const el of [colorInput,width,action])el.oninput=()=>view.draw();
        pick.onchange=load;load();return ()=>{cancel();view.dispose();};
    };

    const rasterCache=new WeakMap();
    function raster(img){
        const key=img.currentSrc||img.src||img;
        const old=rasterCache.get(img);if(old?.key===key)return old;
        const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;
        if(!w||!h)return null;
        try{
            const f=Math.min(1,512/Math.max(w,h)),c=document.createElement('canvas');
            c.width=Math.max(1,Math.round(w*f));c.height=Math.max(1,Math.round(h*f));
            const ctx=c.getContext('2d');ctx.drawImage(img,0,0,c.width,c.height);
            const result={key,width:c.width,height:c.height,pixels:ctx.getImageData(0,0,c.width,c.height).data};
            rasterCache.set(img,result);c.width=c.height=1;return result;
        }catch{return null;}
    }
    P.photoContrastEdge=function(samples,ink){
        const light=values=>.2126*values[0]+.7152*values[1]+.0722*values[2];
        const stroke=color(ink)?light(ink.slice(1).match(/../g).map(v=>parseInt(v,16))):120;
        const usable=samples.filter(v=>v.length>=3&&(v[3]??255)>=100);
        const average=usable.length?usable.reduce((n,v)=>n+light(v),0)/usable.length:stroke;
        return .83*average+.17*stroke>=128?'#000000':'#ffffff';
    };
    P.photoChooseLineEdge=function(scene,m){
        const pixels=scene?.image&&raster(scene.image),samples=[];
        if(pixels){
            const {photo:r,bounds:b}=scene,pts=this.photoLinePixels(m,b);
            if(pts.length>1){
                const path=metric(pts);
                for(let i=0;i<32;i++){
                    const [x,y]=path.at((i+.5)/32);
                    if(scene.masks?.some(box=>Math.hypot(x-box.x,y-box.y)<Math.hypot(box.w,box.h)/2+3))continue;
                    const px=Math.floor((x-r.x)*pixels.width/r.width),py=Math.floor((y-r.y)*pixels.height/r.height);
                    if(px<0||py<0||px>=pixels.width||py>=pixels.height)continue;
                    const at=(py*pixels.width+px)*4;samples.push(pixels.pixels.subarray(at,at+4));
                }
            }
        }
        return this.photoContrastEdge(samples,m.dataset.color);
    };
    P.refreshPhotoAutoEdges=function(layer){
        if(!layer?.querySelector?.('[data-auto-edge]'))return;
        const scene=this.photoReviewScene(layer);
        if(!scene?.image)return;
        for(const m of scene.marks){
            const d=m.dataset;if(!d.autoEdge||this.isShiftPhotoCompareMarkLocked(m))continue;
            // A manual paint/outline choice takes precedence on the next edit.
            if(d.outline==='0'||d.outerOutlineColor?.toLowerCase()!==d.autoEdge){delete d.autoEdge;continue;}
            const c=this.photoChooseLineEdge(scene,m);
            if(d.autoEdge!==c){
                d.autoEdge=d.outerOutlineColor=c;
                this.applyShiftPhotoCompareOutlineWidthStyles(m);
            }
        }
    };
    P.photoOutlineEditor=function(ui){
        const {app,body,selected,row,select,wrapOf,hint,primary,commit,stateOf,node,say}=ui;
        const items=eligible(ui).filter(m=>ui.wraps.includes(wrapOf(m)));
        if(!items.length)return hint(body,'写真上のペン・直線・折れ線・矢印を選んで使います。ロック中の線は対象外です。');
        const group=items.filter(m=>selected.includes(m));
        const a=row(body),pick=select(a,'縁取りする線',items.map((m,i)=>nameOf(ui,m,i)),Math.max(0,items.indexOf(group[0])));
        const scope=select(a,'縁取りの対象',['指定した線','選択中の線','同じ写真の全線','全写真の線'],group.length>1?1:0);
        scope.options[1].disabled=!group.length;
        const style=select(a,'縁の色',['自動（白・黒）','白で固定','黒で固定','縁を外す']);
        const width=app.photoNumericField(ui,a,'縁の太さ px',2,1,18,.5);
        hint(body,'自動では線の下の写真を調べ、暗い部分は白縁、明るい部分は黒縁にします。線を動かすと再判定します。');
        const pad=node(body,'div',null,'pa-pad pa-studio'),canvas=node(pad,'canvas');
        canvas.width=canvas.height=1;canvas.setAttribute('aria-label','縁取りのプレビュー');
        let seq=0,plan=[];
        const save=primary('縁取りを反映',()=>{
            if(save.disabled||!plan.length)return;
            commit(()=>{
                const states=[];
                for(const {m,c,outer} of plan){
                    if(!m.isConnected||app.isShiftPhotoCompareMarkLocked(m))continue;
                    const active=style.value!=='3';
                    app.applyShiftPhotoCompareSettingsToMark(m,active?{outline:true,outerOutlineColor:c,outerOutlineWidth:outer}:{outline:false});
                    if(!+style.value)m.dataset.autoEdge=c;else delete m.dataset.autoEdge;
                    states.push(stateOf(m));
                }
                return states;
            },plan.length+'件の縁取りを更新しました',true);
        },'edge-apply');
        async function refresh(){
            const id=++seq,source=items[+pick.value],w=wrapOf(source),kind=+scope.value;
            const targets=kind===3?items:kind===2?items.filter(m=>wrapOf(m)===w):kind===1?group:[source];
            save.disabled=true;width.parentElement.hidden=style.value==='3';
            if(kind===1&&!group.some(m=>wrapOf(m)===w)){pick.value=items.indexOf(group[0]);return refresh();}
            Array.from(pick.options).forEach((o,i)=>o.disabled=kind===1&&!group.some(m=>wrapOf(m)===wrapOf(items[i])));
            const scenes=new Map(),get=wrap=>{
                if(!scenes.has(wrap))scenes.set(wrap,app.photoReviewScene(wrap));
                return scenes.get(wrap);
            };
            const scene=get(w);
            if(!scene?.image)return say('写真を読み込んでください。');
            const edits=new Map();
            plan=targets.map(m=>{
                const c=+style.value===1?'#ffffff':+style.value===2?'#000000':app.photoChooseLineEdge(get(wrapOf(m)),m);
                const outer=value(width)*(m.dataset.mode==='freehand'?2:1);
                if(wrapOf(m)===w)edits.set(m,{data:{outline:style.value==='3'?'0':'1',outerOutlineColor:c,outerOutlineWidth:String(outer)}});
                return {m,c,outer};
            });
            try{
                const rendered=await scene.render(scene.photo,edits);if(id!==seq||!canvas.isConnected)return;
                canvas.width=rendered.width;canvas.height=rendered.height;
                canvas.style.setProperty('--pad-ratio',String(canvas.width/canvas.height));canvas.getContext('2d').drawImage(rendered,0,0);
                const white=plan.filter(p=>p.c==='#ffffff').length;
                say(style.value==='3'?plan.length+'件の外縁を外します。':'白縁 '+white+'件　黒縁 '+(plan.length-white)+'件　表示中の写真 '+edits.size+'件');
                save.disabled=!plan.length;
            }catch{if(id===seq)say('縁取りのプレビューを準備できませんでした。');}
        }
        pick.onchange=scope.onchange=style.onchange=width.oninput=refresh;refresh();return ()=>{seq++;canvas.width=canvas.height=1;};
    };
})();
