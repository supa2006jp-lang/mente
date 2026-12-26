(function () {
    'use strict';
    const P=MaintenanceApp.prototype;
    const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
    const canvasOf=(w,h)=>{
        const c=document.createElement('canvas');
        c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c;
    };
    // A homography maps the original photograph to its corrected plane.
    // Both axes are in units of image width, just like the two-point tool.
    const homogeneous=m=>m?.length===9?m:m?.length===4?[m[0],-m[1],m[2],m[1],m[0],m[3],0,0,1]:[1,0,0,0,1,0,0,0,1];
    const product=(a,b)=>Array.from({length:9},(_,n)=>{
        const i=Math.floor(n/3)*3,j=n%3;
        return a[i]*b[j]+a[i+1]*b[3+j]+a[i+2]*b[6+j];
    });
    function inverse([a,b,c,d,e,f,g,h,i]){
        const cof=[e*i-f*h,c*h-b*i,b*f-c*e,f*g-d*i,a*i-c*g,c*d-a*f,d*h-e*g,b*g-a*h,a*e-b*d];
        const det=a*cof[0]+b*cof[3]+c*cof[6];
        return !Number.isFinite(det)||Math.abs(det)<1e-10?null:cof.map(n=>n/det);
    }
    P.photoProjectiveRecord=function(m){
        if(!Array.isArray(m)||m.length!==9||!m.every(Number.isFinite)||Math.abs(m[8])<1e-7)return null;
        const matrix=m.map(n=>n/m[8]);
        if(matrix.some(n=>Math.abs(n)>1000)||!inverse(matrix))return null;
        return {mode:'registration',matrix};
    };
    P.composePhotoTransform=function(next,previous){
        return this.photoProjectiveRecord(product(homogeneous(next),homogeneous(previous)));
    };
    // Marks are already in the current display plane. Apply only the delta
    // between the previous registration and the newly composed map.
    P.photoRelativeTransform=function(next,previous){
        const inv=inverse(homogeneous(previous));
        return inv&&this.photoProjectiveRecord(product(homogeneous(next),inv))?.matrix;
    };
    P.photoProjectPoint=function(matrix,x,y){
        const [a,b,c,d,e,f,g,h,i]=homogeneous(matrix),z=g*x+h*y+i;
        return Math.abs(z)<1e-8?null:[(a*x+b*y+c)/z,(d*x+e*y+f)/z];
    };
    // Map the unit square to a clockwise convex quadrilateral, starting
    // with its top left corner. Reject a crossed or near-collapsed frame.
    function quad(points,aspect){
        if(!Array.isArray(points)||points.length!==4||!(aspect>0&&Number.isFinite(aspect))||
            !points.every(p=>p&&[p.x,p.y].every(n=>Number.isFinite(n)&&n>=-1e-7&&n<=1.0000001)))return null;
        for(let i=0;i<4;i++){
            const p=points[i],q=points[(i+1)%4],r=points[(i+2)%4];
            if((q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x)<.0002)return null;
        }
        const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=points.map(({x,y})=>[x,y*aspect]);
        const u=x1-x2,v=x3-x2,j=y1-y2,k=y3-y2,t=x0-x1+x2-x3,s=y0-y1+y2-y3;
        const den=u*k-v*j,g=(t*k-v*s)/den,h=(u*s-t*j)/den;
        return [x1-x0+g*x1,x3-x0+h*x3,x0,y1-y0+g*y1,y3-y0+h*y3,y0,g,h,1];
    }
    P.solvePhotoPerspective=function(reference,source,aspect,prior){
        const dst=quad(reference,aspect),src=quad(source,aspect),inv=src&&inverse(src);
        if(!dst||!inv)return null;
        const m=product(dst,inv);
        const div=source.map(p=>m[6]*p.x+m[7]*p.y*aspect+m[8]);
        if(Math.min(...div)<=.012||Math.max(...div)>80)return null;
        return this.composePhotoTransform(m,prior?.matrix);
    };
    P.photoPerspectivePair=function(points,aspect,targetAspect,prior,flatten=true) {
        if(points?.length!==8)return null;
        const left=points.slice(0,4),right=points.slice(4);
        if(!quad(left,aspect)||!quad(right,targetAspect))return null;
        let dst=left,base=null;
        if(flatten){
            const distance=(i,j)=>Math.hypot(left[i].x-left[j].x,(left[i].y-left[j].y)*aspect);
            const ratio=(distance(0,3)+distance(1,2))/(distance(0,1)+distance(3,2));
            const w=Math.min(1,aspect/ratio)*.94,h=w*ratio/aspect,l=(1-w)/2,t=(1-h)/2;
            dst=[{x:l,y:t},{x:l+w,y:t},{x:l+w,y:t+h},{x:l,y:t+h}];
            base=this.solvePhotoPerspective(dst,left,aspect,prior?.[0]);
            if(!base)return null;
        }
        const ref=this.photoReferencePoints(dst,aspect,targetAspect);
        const target=this.solvePhotoPerspective(ref,right,targetAspect,prior?.[1]);
        return target?{base,target}:null;
    };
    // Inverse-map pixel centres, interpolating the four neighbouring samples.
    // Transparent pixels outside the source are excluded from difference maps.
    P.photoPerspectiveImage=function(img,matrix,width,height,transparent=false){
        const inv=inverse(matrix);
        if(!inv||!img?.naturalWidth)throw Error('位置合わせの情報を確認してください。');
        const [a,b,c,d,e,f,g,h,k]=inv;
        const q=Math.min(1,4096/Math.max(img.naturalWidth,img.naturalHeight));
        const source=canvasOf(img.naturalWidth*q,img.naturalHeight*q);
        const input=source.getContext('2d',{willReadFrequently:true});
        const sw=source.width,sh=source.height,aspect=img.naturalHeight/img.naturalWidth;
        input.drawImage(img,0,0,sw,sh);
        const pixels=input.getImageData(0,0,sw,sh).data;
        source.width=source.height=1;
        const out=canvasOf(width,height),ctx=out.getContext('2d'),w=out.width,s=aspect/out.height;
        const chunk=Math.min(128,out.height),band=ctx.createImageData(w,chunk),data=band.data;
        for(let first=0;first<out.height;first+=chunk){
            let n=0;
            for(let y=first;y<Math.min(out.height,first+chunk);y++){
                const yy=(y+.5)*s;
                let dx=b*yy+c+a*.5/w,dy=e*yy+f+d*.5/w,z=h*yy+k+g*.5/w;
                for(let x=0;x<w;x++,n+=4,dx+=a/w,dy+=d/w,z+=g/w){
                    const rx=dx/z,ry=dy/z/aspect;
                    if(!(rx>=0&&rx<1&&ry>=0&&ry<1)){
                        data[n]=23;data[n+1]=32;data[n+2]=51;data[n+3]=transparent?0:255;continue;
                    }
                    const sx=Math.max(0,rx*sw-.5),sy=Math.max(0,ry*sh-.5);
                    const ix=Math.floor(sx),iy=Math.floor(sy),tx=sx-ix,ty=sy-iy;
                    const i=(iy*sw+ix)*4,j=i+(ix<sw-1?4:0),off=iy<sh-1?4*sw:0;
                    const l=(1-tx)*(1-ty),r=tx*(1-ty),u=(1-tx)*ty,v=tx*ty;
                    for(let t=0;t<4;t++)data[n+t]=l*pixels[i+t]+r*pixels[j+t]+u*pixels[i+off+t]+v*pixels[j+off+t];
                }
            }
            ctx.putImageData(band,0,first);
        }
        return out;
    };


    // Positive rectangles form a union, then all exclusion rectangles win.
    // The mask is shared by brightness correction, statistics and detection.
    P.photoDetectionMask=function(w,h,zones){
        if(!Array.isArray(zones)||!zones.length||zones.length>24||!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w*h>2400000)return null;
        const valid=zones.filter(z=>z&&Array.isArray(z.box)&&z.box.length===4&&z.box.every(v=>Number.isFinite(v)&&v>=0&&v<=1)&&
            z.box[0]<z.box[2]&&z.box[1]<z.box[3]&&typeof z.exclude==='boolean');
        if(!valid.length)return null;
        const mask=new Uint8Array(w*h);
        if(!valid.some(z=>!z.exclude))mask.fill(1);
        for(const exclude of [false,true])for(const z of valid){
            if(z.exclude!==exclude)continue;
            const [l,t,r,b]=z.box.map((v,i)=>Math.round(v*(i%2?h:w)));
            for(let y=t;y<b;y++)mask.fill(exclude?0:1,y*w+l,y*w+r);
        }
        return mask;
    };
    P.photoDifferenceLayer=function(map,w,h,value,tint){
        if(!map?.shared&&map?.shared!==0)return null;
        const layer=map.layer||canvasOf(w,h);
        const g=layer.getContext('2d');
        const image=map.map||g.createImageData(w,h),data=image.data;
        const level=3+Math.round(140*((100-value)/100)**1.5);
        const [r,green,b]=[[255,36,61],[22,237,255],[255,221,10]][tint]||[255,36,61];
        let changed=0;
        for(let i=0;i<map.diff.length;i++){
            const k=i*4;
            if(!map.valid[i]||map.diff[i]<level){data[k+3]=0;continue;}
            data[k]=r;data[k+1]=green;data[k+2]=b;data[k+3]=Math.min(228,125+2*(map.diff[i]-level));changed++;
        }
        g.putImageData(image,0,0);
        map.map=image;map.layer=layer;map.changed=changed;
        return map;
    };
    const palette=['#ff243d','#16edff','#ffdd0a'];
    function frameFor(w,h,lens){
        const side=Math.min(w,h)*clamp(lens.span,.22,.92);
        const width=Math.min(w*.94,side*1.16),height=Math.min(h*.94,side);
        const x=clamp(lens.at[0]*w,width/2,w-width/2),y=clamp(lens.at[1]*h,height/2,h-height/2);
        const l=x-width/2,t=y-height/2;
        return {x,y,width,height,l,t,split:l+lens.divide*width};
    }
    P.paintPhotoSplitWindow=function(ctx,images,lens,controls=false,fit=null) {
        const w=ctx.canvas.width,h=ctx.canvas.height;
        const f=frameFor(w,h,lens),q=lens.zoom;
        const {x,y,width,height,l,t,split}=f;
        const sx=lens.source[0]*w,sy=lens.source[1]*h;
        const u=controls?w/(ctx.canvas.clientWidth||w):Math.max(.7,Math.min(w,h)/440);
        const unit=Math.min(u,width/90,height/76);
        ctx.save();
        ctx.lineCap='round';
        ctx.strokeStyle='#102238';ctx.lineWidth=4*unit;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(x,y);ctx.stroke();
        ctx.strokeStyle='#5eead4';ctx.lineWidth=2*unit;ctx.stroke();
        const sw=width/q,sh=height/q;
        ctx.strokeStyle='#102238';ctx.lineWidth=4*unit;ctx.strokeRect(sx-sw/2,sy-sh/2,sw,sh);
        ctx.strokeStyle='#5eead4';ctx.lineWidth=2*unit;ctx.strokeRect(sx-sw/2,sy-sh/2,sw,sh);
        ctx.beginPath();ctx.roundRect(l,t,width,height,9*unit);
        ctx.save();ctx.shadowColor='#0009';ctx.shadowBlur=14*unit;ctx.shadowOffsetY=4*unit;
        ctx.fillStyle='#172033';ctx.fill();ctx.restore();
        ctx.save();ctx.clip();
        for(const [i,img]of images.entries()){
            ctx.save();ctx.beginPath();ctx.rect(i?split:l,t,i?l+width-split:split-l,height);ctx.clip();
            ctx.imageSmoothingQuality='high';
            const frame=!i&&fit?fit:{x:0,y:0,w:1,h:1};
            ctx.drawImage(img,x+(frame.x*w-sx)*q,y+(frame.y*h-sy)*q,frame.w*w*q,frame.h*h*q);
            if((i?l+width-split:split-l)>25*unit){
                const u=i?l+width-26*unit:l+4*unit;
                ctx.fillStyle='#0f172ade';ctx.fillRect(u,t+4*unit,22*unit,20*unit);
                ctx.fillStyle=i?'#fde68a':'#99f6e4';ctx.font='bold '+13*unit+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
                ctx.fillText(i?'後':'前',u+11*unit,t+14*unit);
            }
            ctx.restore();
        }
        ctx.fillStyle='#07162b';ctx.fillRect(split-2*unit,t,4*unit,height);
        ctx.fillStyle='#fff';ctx.fillRect(split-unit,t,2*unit,height);
        if(controls){
            ctx.beginPath();ctx.arc(split,y,12*unit,0,Math.PI*2);ctx.fillStyle='#0f3546';ctx.fill();
            ctx.strokeStyle='#fff';ctx.lineWidth=1.5*unit;ctx.stroke();
            for(const j of [-1,1]){
                ctx.beginPath();ctx.moveTo(split+3*j*unit,y-4*unit);ctx.lineTo(split+7*j*unit,y);ctx.lineTo(split+3*j*unit,y+4*unit);ctx.stroke();
            }
        }
        ctx.restore();ctx.beginPath();ctx.roundRect(l,t,width,height,9*unit);
        ctx.lineWidth=4*unit;ctx.strokeStyle='#102238';ctx.stroke();ctx.lineWidth=2*unit;ctx.strokeStyle='#f8fafc';ctx.stroke();ctx.restore();
        return f;
    };
    const rect=(a,b)=>[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])];
    P.installPhotoDetailControls=function(ui,api){
        const {app,node,row,button,select,hint,say}=ui;
        const {canvas,group,bar,state,schedule,invalidate,refresh}=api;
        const openSplit=button(bar,'拡大窓で比較',()=>{
            if(drag)return;
            if(lens)lens=null;else startLens();
            refresh();schedule();
        },'split-lens');
        const zone=button(bar,'検出範囲',()=>{
            if(drag)return;
            tool=tool?'':'include';refresh();schedule();
        },'detection-area');
        const tools=row(group);tools.classList.add('pa-inspection-tools');bar.after(tools);
        const zoom=select(tools,'拡大倍率',['1.5倍','2倍','3倍','4倍','5倍','6倍','8倍'],2);
        const levels=[1.5,2,3,4,5,6,8];
        const span=app.photoNumericField(ui,tools,'窓サイズ %',55,22,92);
        const range=node(tools,'label','窓の境界','pa-field pa-curve-range');
        const divider=node(range,'input'),read=node(range,'output','50%');
        Object.assign(divider,{type:'range',min:0,max:100,step:1,value:50});divider.setAttribute('aria-label','窓の境界');
        const home=button(tools,'中央に戻す',()=>{startLens();schedule();},'split-reset');
        const instructions=hint(group,'');tools.after(instructions);
        const areas=row(group);areas.classList.add('pa-areas');tools.after(areas);
        const include=button(areas,'＋ 検出する範囲',()=>{tool='include';refresh();},'area-include');
        const exclude=button(areas,'－ 除外する範囲',()=>{tool='exclude';refresh();},'area-exclude');
        const undo=button(areas,'範囲を1つ戻す',()=>{zones.pop();changed();},'area-undo');
        const clear=button(areas,'全体に戻す',()=>{zones=[];changed();},'area-reset');
        const done=button(areas,'範囲を確定',()=>{tool='';refresh();schedule();},'area-done');
        const total=node(areas,'span','','pa-hint');
        let mode,tool='',drag=null,zones=[],lens=null,detailSources;
        function drawLens(ctx,s,controls){
            // Reuse the full-resolution originals or corrected planes. Enlarging
            // the reduced difference-map bitmap would discard inspection detail.
            if(!detailSources||detailSources.key!==s.comparison){
                const planes=s.images.map(({img,registration},i)=>app.photoAlignedImage(img,(i?s.solved:s.solvedBase)||registration,3072));
                detailSources={key:s.comparison,planes};
            }
            app.paintPhotoSplitWindow(ctx,detailSources.planes,lens,controls,s.fit);
        }
        function changed(){invalidate();refresh();schedule();}
        function startLens(m){
            const s=state();
            let source=[.33,.57],at=[.69,.39],value=3,size=55;
            if(m?.dataset.lensZoom){
                const side=s.pair.indexOf(ui.wrapOf(m));
                if(side>=0){
                    const scene=app.photoReviewScene(s.pair[side]);
                    if(scene){
                        const r=scene.photo,box=app.photoMaskGeometry(m,scene.projection),windowBox=app.photoLensBox(box,r,m.dataset);
                        const fit=side===0?s.fit:{x:0,y:0,w:1,h:1};
                        const pt=(x,y)=>[clamp(fit.x+fit.w*(x-r.x)/r.width,0,1),clamp(fit.y+fit.h*(y-r.y)/r.height,0,1)];
                        source=pt(box.x,box.y);at=pt(windowBox.x,windowBox.y);
                        value=levels.reduce((best,k)=>Math.abs(k-windowBox.zoom)<Math.abs(best-windowBox.zoom)?k:best,3);
                        size=clamp(Math.round(100*windowBox.h/Math.min(r.width,r.height)),30,85);
                    }
                }
            }
            lens={source,at,span:size/100,divide:.5,zoom:value};
            zoom.value=String(levels.indexOf(value));span.value=size;divider.value='50';read.textContent='50%';
        }
        function rescale(){
            if(!lens)return;
            lens.zoom=levels[+zoom.value];lens.span=clamp(span.valueAsNumber||55,22,92)/100;
            lens.divide=+divider.value/100;read.textContent=divider.value+'%';schedule();
        }
        zoom.onchange=span.oninput=span.onchange=divider.oninput=rescale;
        function reset(){
            mode=null;zones=[];tool='';detailSources=lens=drag=null;
            tools.hidden=areas.hidden=instructions.hidden=true;
            canvas.classList.remove('pa-detail-active');
        }
        function show(key){
            if(key!==mode){
                mode=key;tool='';drag=null;
                if(key==='wipe'&&ui.context._compareLens&&!state().blocked)startLens(ui.context._compareLens);
            }
        }
        function update({enabled,saving,busy}){
            const wipe=mode==='wipe',active=wipe&&!!lens,marking=mode==='diff'&&!!tool;
            openSplit.hidden=!wipe;zone.hidden=mode!=='diff';
            openSplit.disabled=saving||busy||!!drag||enabled;
            openSplit.title=enabled?'描画の取り消しまたは反映後に開けます':'拡大窓の中で2枚を左右比較';
            openSplit.setAttribute('aria-pressed',String(active));
            openSplit.textContent=active?'拡大窓を閉じる':'拡大窓で比較';
            zone.disabled=busy||!!drag||saving;zone.setAttribute('aria-pressed',String(marking));
            zone.textContent='検出範囲'+(zones.length?'（'+zones.length+'）':'');
            tools.hidden=!active;areas.hidden=!marking;
            include.setAttribute('aria-pressed',String(tool==='include'));exclude.setAttribute('aria-pressed',String(tool==='exclude'));
            undo.disabled=clear.disabled=!zones.length||!!drag;
            done.disabled=include.disabled=exclude.disabled=!!drag;
            instructions.hidden=!active&&!marking;
            const n=zones.filter(z=>!z.exclude).length;
            total.textContent='検出 '+(n||'全体')+' ・ 除外 '+(zones.length-n);
            instructions.textContent=active?'窓の外を押して拡大位置を指定。窓の内側をドラッグして移動し、白い境界で前後を見比べます。':
                '写真をドラッグして囲みます。水色の内側を調べ、赤い範囲は除外します。検出枠がない場合は写真全体が対象です。';
            if(api.guide.dataset.standard){
                api.guide.textContent=active?'窓の外で拡大位置、窓内のドラッグで窓を移動。白い境界で前後を比較。':
                    marking?(tool==='include'?'検出する範囲':'除外する範囲')+'をドラッグして囲んでください。':api.guide.dataset.standard;
            }
            canvas.classList.toggle('pa-detail-active',!!(active||marking));
            canvas.toggleAttribute('data-touch-aim',!!marking);
            return {active,marking,drag:!!drag};
        }
        function paint(){
            const s=state(),w=canvas.width,h=canvas.height,ctx=canvas.getContext('2d');
            if(mode==='wipe'&&lens&&s.comparison)drawLens(ctx,s,true);
            if(mode==='diff'&&tool){
                const u=w/(canvas.clientWidth||w);
                const list=drag?[...zones,{exclude:tool==='exclude',box:rect(drag.start,drag.end)}]:zones;
                for(const {exclude,box}of list){
                    const [x,y,r,b]=box;
                    ctx.save();ctx.lineWidth=2.2*u;ctx.strokeStyle=exclude?'#fb7185':'#2dd4bf';
                    ctx.fillStyle=exclude?'rgba(251,113,133,.28)':'rgba(45,212,191,.13)';
                    ctx.fillRect(x*w,y*h,(r-x)*w,(b-y)*h);ctx.strokeRect(x*w,y*h,(r-x)*w,(b-y)*h);
                    ctx.fillStyle=ctx.strokeStyle;ctx.fillRect(x*w,y*h,18*u,18*u);
                    ctx.fillStyle='#0f172a';ctx.font='bold '+16*u+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
                    ctx.fillText(exclude?'−':'+',x*w+9*u,y*h+9*u);ctx.restore();
                }
            }
        }
        function project(e){
            e=app.photoCursorEvent(e);
            const b=canvas.getBoundingClientRect();
            return [clamp((e.clientX-b.left)/b.width,0,1),clamp((e.clientY-b.top)/b.height,0,1)];
        }
        function down(e){
            if(drag)return true;
            const wipe=mode==='wipe'&&lens;
            if(!wipe&&!tool)return false;
            if(!wipe&&zones.length>=24){say('検出枠と除外枠を合わせて24件までです。');return true;}
            e.preventDefault();canvas.setPointerCapture(e.pointerId);
            const p=project(e);
            drag={id:e.pointerId,start:p,end:p};
            if(wipe){
                const w=canvas.width,h=canvas.height,f=frameFor(w,h,lens),x=p[0]*w,y=p[1]*h;
                drag.before=structuredClone(lens);drag.frame=f;
                const inside=x>=f.l&&x<=f.l+f.width&&y>=f.t&&y<=f.t+f.height;
                drag.kind=inside?Math.abs(x-f.split)<Math.min(f.width*.2,16*w/canvas.clientWidth)?'divider':'window':'source';
                move(e);
            }
            refresh();return true;
        }
        function move(e){
            if(!drag)return false;
            if(drag.id!==e.pointerId)return true;
            const p=project(e);drag.end=p;
            if(mode==='wipe'&&lens){
                const f=drag.frame,w=canvas.width,h=canvas.height;
                if(drag.kind==='divider'){
                    lens.divide=clamp((p[0]*w-f.l)/f.width,0,1);
                    divider.value=Math.round(100*lens.divide);read.textContent=divider.value+'%';
                }else if(drag.kind==='window'){
                    lens.at=[clamp(f.x/w+p[0]-drag.start[0],0,1),clamp(f.y/h+p[1]-drag.start[1],0,1)];
                }else lens.source=p;
            }
            schedule();return true;
        }
        function cancel(){
            if(!drag)return;
            if(drag.before){lens=drag.before;divider.value=Math.round(lens.divide*100);read.textContent=divider.value+'%';}
            drag=null;refresh();schedule();
        }
        function up(e){
            if(e.pointerId!==drag?.id)return false;
            if(e.type!=='pointerup'){cancel();return true;}
            move(e);
            const b=rect(drag.start,drag.end);drag=null;
            if(tool&&(b[2]-b[0])*canvas.clientWidth>=4&&(b[3]-b[1])*canvas.clientHeight>=4){
                zones.push({box:b,exclude:tool==='exclude'});changed();
            }else{refresh();schedule();}
            return true;
        }
        reset();
        return {show,reset,update,paint,down,move,up,drawLens,mask:(w,h)=>app.photoDetectionMask(w,h,zones),
            get areas(){return zones;},restore(saved){zones=structuredClone(saved);},
            get hasAreas(){return !!zones.length;},get lens(){return mode==='wipe'?lens:null;},get drawing(){return !!drag;},
            key(e){if(e.key==='Escape'&&drag){cancel();return true;}return false;}};
    };


    P.photoComparisonSheet=function(panes,settings){
        const {names,caption,changeText,vertical,tint,corrected}=settings;
        const {width:w,height:h}=panes[0];
        const margin=30,gap=20,heading=54;
        const width=vertical?Math.max(800,w)+2*margin:Math.max(1100,3*w+2*gap)+2*margin;
        const rowHeight=h+heading;
        const f=vertical?23:clamp(Math.round(width/94),22,35);
        const header=Math.round(4.2*f);
        const area=vertical?3*rowHeight+gap*2:rowHeight;
        const scratch=canvasOf(1,1).getContext('2d'),lines=[];
        scratch.font='600 '+f+'px sans-serif';
        if(caption){
            let line='';
            for(const ch of Array.from(caption)){
                if(line&&scratch.measureText(line+ch).width>width-2*margin){
                    lines.push(line);line='';
                }
                line+=ch;
            }
            if(line)lines.push(line);
        }
        const footer=lines.length?Math.ceil(f*(1.5*lines.length+1.45)):0;
        const out=canvasOf(width,header+area+margin+footer);
        const g=out.getContext('2d');
        g.fillStyle='#0f1d31';g.fillRect(0,0,width,out.height);
        g.fillStyle='#5eead4';g.fillRect(0,0,10,header);
        g.fillStyle='#fff';g.textBaseline='middle';g.font='bold '+Math.round(1.32*f)+'px sans-serif';
        g.fillText('写真比較　'+names[0]+' → '+names[1]+(corrected?'　位置補正あり':''),margin,f*1.25,width-2*margin);
        g.fillStyle=palette[tint];g.fillRect(margin,2.48*f,.85*f,.85*f);
        g.fillStyle='#d5e3f5';g.font='600 '+Math.round(.91*f)+'px sans-serif';
        g.fillText(changeText,margin+1.3*f,2.9*f,width-2*margin-1.3*f);
        const lane=vertical?width-2*margin:(width-2*margin-2*gap)/3;
        for(const [i,pane]of panes.entries()){
            const x=Math.round(margin+(vertical?0:(gap+lane)*i)),y=header+(vertical?(rowHeight+gap)*i:0);
            g.fillStyle='#20354e';g.fillRect(x,y,lane,rowHeight);
            g.fillStyle=['#99f6e4','#fde68a',palette[tint]][i];g.fillRect(x,y,7,heading);
            g.fillStyle='#f8fafc';g.font='bold 25px sans-serif';
            g.fillText(['01　変更前','02　変更後','03　変化を強調'][i],x+24,y+heading/2,lane-42);
            g.drawImage(pane,Math.round(x+(lane-w)/2),y+heading);
        }
        if(lines.length){
            const y=out.height-footer;
            g.fillStyle='#f1f5f9';g.fillRect(0,y,width,footer);
            g.fillStyle='#112741';g.font='600 '+f+'px sans-serif';
            lines.forEach((s,i)=>g.fillText(s,margin,y+(1.45+1.5*i)*f));
        }
        return out;
    };

})();
