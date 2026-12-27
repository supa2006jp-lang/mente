// Spacing is measured edge-to-edge in the displayed plane. Guides are UI overlays.
(function(){
    'use strict';
    const P=MaintenanceApp.prototype;
    const key='maintenance-photo-gaps-v1';
    const read=()=>{
        let v;try{v=JSON.parse(localStorage.getItem(key)||'{}');}catch{}
        return {show:v?.show!==false,snap:['always','never','auto'].includes(v?.snap)?v.snap:'auto',unit:v?.unit==='source'?'source':'screen'};
    };
    P.photoGapEditor=function(ui){
        const {body,row,app,hint,primary,close,check,select,node}=ui;
        const opts=app._photoGaps||read();
        const show=check(row(body),'移動中に図形の間隔を表示',opts.show);
        const bar=row(body);
        const snap=select(bar,'等間隔への吸着',['通常の吸着設定に合わせる','常に吸着','表示のみ'],['auto','always','never'].indexOf(opts.snap));
        const units=select(bar,'間隔の単位',['表示上の px','元画像の px または基準の単位'],opts.unit==='source'?1:0);
        const sketch=node(body,'div',null,'pw-gap-demo');
        for(const text of ['','24 px','','24 px',''])node(sketch,text?'span':'i',text);
        hint(body,'上下左右で向かい合う図形の端どうしを測ります。等間隔に近づくと緑で表示します。Alt または Ctrl を押しながら移動すると吸着を一時解除します。');
        hint(body,'寸法の基準を使う場合、実寸は同じ平面上での目安です。共通レイヤーの間隔は表示上の px です。');
        const update=()=>{snap.disabled=units.disabled=!show.checked;sketch.hidden=!show.checked;};
        show.onchange=update;update();
        primary('設定を反映',()=>{
            app._photoGaps={show:show.checked,snap:['auto','always','never'][+snap.value],unit:+units.value?'source':'screen'};
            try{localStorage.setItem(key,JSON.stringify(app._photoGaps));}catch{}
            close();app.showShiftPhotoCompareActionMessage(show.checked?'図形を動かすと隙間を表示します。':'間隔ガイドをオフにしました。');
        },'gap-apply');
    };
    const shift=(b,x,y)=>({left:b.left+x,right:b.right+x,top:b.top+y,bottom:b.bottom+y});
    const pairs=[['left','right','top','bottom'],['top','bottom','left','right']];
    // Only consider neighbours whose projections overlap along the other axis.
    P.photoGapPlan=function(b,others){
        const result=[];
        for(const [i,[start,end,low,high]] of pairs.entries()){
            let first,last;
            for(const o of others){
                if(Math.min(o[high],b[high])-Math.max(o[low],b[low])<1)continue;
                if(o[end]<=b[start]&&(!first||first[end]<o[end]))first=o;
                if(o[start]>=b[end]&&(!last||last[start]>o[start]))last=o;
            }
            const left=first?b[start]-first[end]:null,right=last?last[start]-b[end]:null;
            const delta=first&&last?(right-left)/2:null;
            const lines=[];
            for(const [other,a,z] of [[first,first?.[end],b[start]],[last,b[end],last?.[start]]]){
                if(!other)continue;
                lines.push({a,z,through:(Math.max(b[low],other[low])+Math.min(b[high],other[high]))/2,vertical:i===1});
            }
            result.push({delta,lines});
        }
        return result;
    };
    P.photoStartGapGuides=function(model){
        const opts=this._photoGaps||=read();
        const primary=model.states[0],w=primary.wrap;
        if(!opts.show||model.states.some(s=>s.wrap!==w)||!w?.closest)return;
        const panel=w.closest('.shift-photo-compare-panel');
        if(!panel)return;
        const selected=new Set(model.states.map(s=>s.mark));
        const items=Array.from(w.querySelectorAll('.shift-photo-compare-mark')).filter(m=>!selected.has(m)&&!m.hidden&&
            !m.matches('[data-layer-hidden="1"],[data-animation-ghost="1"],[data-drawing-preview],.pw-peeled,.photo-focus-muted,.shift-photo-compare-animation-hidden')&&
            m.getClientRects().length&&m.dataset.mode!=='mosaic');
        if(!items.length)return;
        const others=items.map(m=>this.getShiftPhotoCompareMarkVisualRect(m)).filter(b=>b&&b.right>b.left&&b.bottom>b.top);
        const box=document.createElement('div');box.className='pw-gaps';box.setAttribute('aria-hidden','true');
        panel.append(box);
        const nodes=Array.from({length:4},()=>{
            const line=document.createElement('i'),caption=document.createElement('span');
            line.append(caption);line.hidden=true;box.append(line);return {line,caption};
        });
        const r=panel.getBoundingClientRect(),ox=r.left+panel.clientLeft,oy=r.top+panel.clientTop;
        const measure=opts.unit==='source'&&w.matches('.shift-photo-compare-image-wrap');
        const photo=measure&&this.getShiftPhotoCompareDisplayImageRect(w),scale=measure&&this.photoGuideState(w)?.scale;
        const length=n=>photo?.width?this.photoLinkedLength(w,photo,n,scale):Math.round(n*10)/10+' px';
        const compute=(x,y)=>this.photoGapPlan(shift(model.bounds,x,y),others);
        const active=opts.snap==='always'||opts.snap==='auto'&&this.isShiftPhotoCompareSnapGuideEnabled();
        return {
            snap:(dx,dy,e,axis)=>{
                if(!active||e.altKey||e.ctrlKey||e.metaKey)return {dx,dy};
                const [x,y]=compute(dx,dy),t=e.pointerType==='touch'?7:4;
                const adjust=(v,d)=>Math.abs(v)>1&&d!=null&&Math.abs(d)<=t?v+d:v;
                return {dx:axis==='y'?0:adjust(dx,x.delta),dy:axis==='x'?0:adjust(dy,y.delta)};
            },
            paint:({dx,dy})=>{
                let j=0;
                for(const {lines,delta} of compute(dx,dy))for(const p of lines){
                    const {line,caption}=nodes[j++],v=p.vertical;
                    line.hidden=false;
                    line.classList.toggle('vertical',v);
                    line.classList.toggle('equal',delta!=null&&Math.abs(delta)<.51);
                    const w=Math.max(1,p.z-p.a);
                    Object.assign(line.style,{left:((v?p.through:p.a)-ox)+'px',top:((v?p.a:p.through)-oy)+'px',
                        width:(v?1:w)+'px',height:(v?w:1)+'px'});
                    caption.textContent=length(p.z-p.a);
                }
                for(;j<nodes.length;j++)nodes[j].line.hidden=true;
            },
            dispose:()=>box.remove()
        };
    };
})();
