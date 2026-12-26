(function () {
    'use strict';
    const P=MaintenanceApp.prototype;
    const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));

    function draw(ctx,box,s,app) {
        ctx.save();
        const min=Math.min(box.w,box.h);
        ctx.lineJoin=ctx.lineCap='round';
        ctx.strokeStyle=ctx.fillStyle=s.color;ctx.lineWidth=s.width*min;
        if(s.tool==='text'||s.tool==='number') {
            const [a,b,c,d]=s.xy, x=(a+c)*box.w/2,y=(b+d)*box.h/2;
            const w=Math.max(.01,Math.abs(c-a)*box.w),h=Math.max(.01,Math.abs(b-d)*box.h);
            const n=s.tool==='number',font=n?Math.min(w,h)*.62:h*.8;
            ctx.font='bold '+font+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
            ctx.lineWidth=Math.max(font*.035,Math.min(font*.22,s.width*min*.52));
            if(n) {
                ctx.beginPath();ctx.ellipse(x,y,w/2,h/2,0,0,Math.PI*2);ctx.fill();
                ctx.strokeStyle='#fff';ctx.stroke();
                const rgb=parseInt(s.color.slice(1),16);
                ctx.fillStyle=((rgb>>16)*299+((rgb>>8)&255)*587+(rgb&255)*114>153000)?'#111827':'#ffffff';
            }else {
                const rgb=parseInt(s.color.slice(1),16);
                ctx.strokeStyle=((rgb>>16)*299+((rgb>>8)&255)*587+(rgb&255)*114>127000)?'#0f172a':'#ffffff';
                ctx.strokeText(s.text||'文字',x,y,w);
            }
            ctx.fillText(s.text||(n?'1':'文字'),x,y,n?w*.8:w);
        }else{
            const path=app.photoInkPath(box,s);
            if(s.fill)ctx.fill(path);
            ctx.stroke(path);
        }
        ctx.restore();
    }

    // Each erased path belongs to its own object. Erasing cannot clear the
    // underlying photograph, reveal a mosaic or cut through a later drawing.
    let scratch;
    P.paintPhotoLensStroke=function (ctx,box,s) {
        if(!s.cuts?.length)return draw(ctx,box,s,this);
        scratch ||= document.createElement('canvas');
        const scale=Math.min(2,1800/Math.max(box.w,box.h));
        scratch.width=Math.max(1,Math.round(box.w*scale));
        scratch.height=Math.max(1,Math.round(box.h*scale));
        const g=scratch.getContext('2d');
        g.scale(scratch.width/box.w,scratch.height/box.h);
        draw(g,box,s,this);
        g.globalCompositeOperation='destination-out';
        g.lineCap=g.lineJoin='round';
        for(const c of s.cuts) {
            g.lineWidth=c.width*Math.min(box.w,box.h);
            g.stroke(this.photoInkPath(box,c));
        }
        ctx.drawImage(scratch,0,0,box.w,box.h);
    };
    P.photoInkErasedAt=function (ctx,box,s,x,y) {
        return s.cuts?.some(c=>{
            ctx.lineWidth=c.width*Math.min(box.w,box.h);
            return ctx.isPointInStroke(this.photoInkPath(box,c),x,y);
        });
    };
    P.photoInkTransformCuts=function (stroke,newXY) {
        if(!stroke.cuts?.length)return {};
        function factors(axis){
            const xy=stroke.xy;
            let first=axis,last=axis;
            for(let i=axis+2;i<xy.length;i+=2) {
                if(xy[i]<xy[first])first=i;
                if(xy[i]>xy[last])last=i;
            }
            const scale=xy[first]===xy[last]?1:(newXY[last]-newXY[first])/(xy[last]-xy[first]);
            return {scale,delta:newXY[first]-xy[first]*scale};
        }
        const f=[factors(0),factors(1)];
        return {cuts:stroke.cuts.map(c=>({width:c.width*Math.sqrt(Math.max(.002,Math.abs(f[0].scale*f[1].scale))),
            xy:c.xy.map((v,i)=>v*f[i%2].scale+f[i%2].delta)}))};
    };
    function intersects(ctx,app,box,s,c) {
        const p=app.photoInkPath(box,s),v=c.xy;
        const solid=s.fill||['number','text'].includes(s.tool);
        ctx.lineWidth=(s.width+c.width)*Math.min(box.w,box.h);
        ctx.lineJoin=ctx.lineCap='round';
        const step=Math.max(1,ctx.lineWidth*.3);
        for(let i=2;i<v.length;i+=2) {
            const x=v[i-2]*box.w,y=v[i-1]*box.h,dx=v[i]*box.w-x,dy=v[i+1]*box.h-y;
            const count=Math.max(1,Math.ceil(Math.hypot(dx,dy)/step));
            for(let j=0;j<=count;j++) {
                const px=x+dx*j/count,py=y+dy*j/count;
                if((solid&&ctx.isPointInPath(p,px,py))||ctx.isPointInStroke(p,px,py))return true;
            }
        }
        return false;
    }
    P.photoEraseLensInk=function (ctx,box,strokes,c) {
        const cut={xy:c.xy.slice(),width:c.width};
        if(cut.xy.length===4&&cut.xy[0]===cut.xy[2]&&cut.xy[1]===cut.xy[3])cut.xy[2]+=.00005;
        ctx.save();
        const next=strokes.map(s=>intersects(ctx,this,box,s,cut)?{...s,cuts:[...(s.cuts||[]),cut]}:s);
        ctx.restore();
        return next;
    };

    P.photoLensLabelBox=function (tool,text,p,box,size=.13) {
        const base=Math.min(box.w,box.h)*size;
        const w=clamp(base*(tool==='number'?1:Math.max(1.2,Array.from(text).length*.87))/box.w,.018,.98);
        const h=clamp(base/box.h,.018,.98);
        const x=clamp(p[0]-w/2,.01,.99-w),y=clamp(p[1]-h/2,.01,.99-h);
        return [x,y,x+w,y+h];
    };

    P.photoLensPalette=function (ui,host,choose,canPick) {
        const {node,row,button}=ui;
        const panel=row(ui.body);panel.classList.add('pa-ink-palette');panel.hidden=true;
        const toggle=button(host,'パレット',()=>{
            panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));
            if(panel.hidden)stop();
        },'ink-palette');
        toggle.setAttribute('aria-expanded','false');
        const swatches=[];
        let sampling=false;
        for(const [i,[name,hex]] of [
            ['赤','#dc2626'],['オレンジ','#f97316'],['黄','#facc15'],['緑','#16a34a'],['水色','#06b6d4'],
            ['青','#2563eb'],['紫','#9333ea'],['桃','#db2777'],['白','#ffffff'],['灰','#64748b'],['黒','#111827']
        ].entries()){
            const b=button(panel,'',()=>{stop();choose(hex);},'ink-color-'+i,'pa-ink-swatch');
            b.title=name+' '+hex;b.setAttribute('aria-label',name);b.style.backgroundColor=hex;
            swatches.push({hex,b});
        }
        const custom=node(node(panel,'label','色番号','pa-field'),'input');
        custom.type='text';custom.maxLength=7;custom.setAttribute('aria-label','色番号');
        custom.onchange=()=>{
            const value=custom.value.trim().replace(/^#/,'');
            if(/^[a-f0-9]{6}$/i.test(value))choose('#'+value.toLowerCase());
            else ui.say('色番号は # と6桁の英数字で入力してください。');
        };
        const drop=button(panel,'窓から色を取る',()=>{
            sampling=!sampling;drop.setAttribute('aria-pressed',String(sampling));
            if(sampling)ui.say('キャンバス上の色を押してください。');
        },'ink-dropper');
        drop.hidden=!canPick;
        const stop=()=>{sampling=false;drop.setAttribute('aria-pressed','false');};
        return {
            stop, get sampling(){return sampling;},
            sample(ctx,x,y){
                stop();
                const rgba=ctx.getImageData(clamp(Math.floor(x),0,ctx.canvas.width-1),clamp(Math.floor(y),0,ctx.canvas.height-1),1,1).data;
                if(rgba[3])choose('#'+Array.from(rgba.slice(0,3),v=>v.toString(16).padStart(2,'0')).join(''));
            },
            refresh(color,disabled){
                toggle.disabled=drop.disabled=custom.disabled=disabled;
                if(disabled)stop();
                if(document.activeElement!==custom)custom.value=color;
                for(const {b,hex}of swatches){
                    b.setAttribute('aria-pressed',String(hex===color));b.textContent=hex===color?'✓':'';b.disabled=disabled;
                }
            }
        };
    };

})();
