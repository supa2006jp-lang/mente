(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
    const contains=(r,[x,y])=>x>r.x && y>r.y && x<r.x+r.w && y<r.y+r.h;
    // A segment on the edge of an already padded box is allowed. Only
    // crossing its interior blocks the leader.
    P.photoLeaderBlocked=function(a,b,r){
        let lo=0,hi=1;
        for(let i=0;i<2;i++){
            const lower=(i?r.y:r.x)+.00001,upper=lower+(i?r.h:r.w)-.00002;
            const d=b[i]-a[i];
            if(Math.abs(d)<1e-8){if(a[i]<=lower||a[i]>=upper)return false;continue;}
            const t=(lower-a[i])/d,u=(upper-a[i])/d;
            lo=Math.max(lo,Math.min(t,u));hi=Math.min(hi,Math.max(t,u));
            if(lo>=hi-1e-9)return false;
        }
        return true;
    };
    P.photoLeaderRoute=function(start,tip,frame,boxes,gap=6,first=17,rest=5){
        if(!frame?.width||!frame?.height||!Array.isArray(boxes)||![...start,...tip,gap].every(Number.isFinite))return null;
        const obstacles=[];
        for(const r of boxes){
            if(!(r.w>0&&r.h>0))continue;
            if(contains(r,tip)||contains(r,start)){
                if(r.protected)return null;
                continue; // The part being identified is itself a target.
            }
            const margin=p=>Math.hypot(Math.max(r.x-p[0],0,p[0]-r.x-r.w),Math.max(r.y-p[1],0,p[1]-r.y-r.h));
            const delta=Math.min(Math.max(0,gap),margin(tip)*.6,margin(start)*.6);
            obstacles.push({x:r.x-delta,y:r.y-delta,w:r.w+2*delta,h:r.h+2*delta});
        }
        const clear=(a,b)=>!obstacles.some(r=>this.photoLeaderBlocked(a,b,r));
        if(clear(start,tip)&&dist(start,tip)>=first)return [];
        if(obstacles.length>160)return null;
        const nodes=[start,tip],seen=new Set();
        function add(pt){
            const [x,y]=pt,k=x.toFixed(3)+'/'+y.toFixed(3);
            if(x<frame.x||y<frame.y||x>frame.x+frame.width||y>frame.y+frame.height||
                seen.has(k)||obstacles.some(r=>contains(r,pt)))return;
            seen.add(k);nodes.push(pt);
        }
        for(const {x,y,w,h}of obstacles){
            add([x,y]);add([x+w,y]);add([x+w,y+h]);add([x,y+h]);
        }
        // Search the visibility graph and favour shorter routes with fewer
        // bends. Keep all bends editable in the existing six-point format.
        const costs=nodes.map(()=>Infinity),paths=nodes.map(()=>null),done=new Set();
        paths[0]=[];costs[0]=0;
        for(let i=0;i<nodes.length;i++){
            let j=-1;
            for(let k=0;k<nodes.length;k++)if(!done.has(k)&&Number.isFinite(costs[k])&&(j<0||costs[k]<costs[j]))j=k;
            if(j<0)return null;
            if(j===1)return paths[1];
            done.add(j);
            for(let k=1;k<nodes.length;k++){
                if(done.has(k)||k!==1&&paths[j].length>=6)continue;
                const w=dist(nodes[j],nodes[k]),score=costs[j]+w+(k===1?0:Math.max(3,gap*.8));
                if(w<(j?rest:first)||costs[k]<=score||!clear(nodes[j],nodes[k]))continue;
                paths[k]=k===1?paths[j]:[...paths[j],nodes[k]];costs[k]=score;
            }
        }
        return null;
    };
})();
