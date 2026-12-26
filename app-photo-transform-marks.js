(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const distance=([a,b],[x,y])=>Math.hypot(x-a,y-b);
    const direction=([a,b],[x,y])=>(Math.atan2(y-b,x-a)*180/Math.PI+360)%360;
    const allowed=(a,b)=>a>=-.00001&&a<=b+.00001;
    const readable=['text','boxedText','callout','number','table','image','video'];
    // Geometry is in layer CSS pixels. The homography uses natural image
    // width as the unit for both axes, even for tall letterboxed images.
    P.photoMarkProjection=function(matrix,r,aspect) {
        return ([x,y])=>{
            const p=this.photoProjectPoint(matrix,(x-r.x)/r.width,(y-r.y)*aspect/r.height);
            return p?.every(Number.isFinite)?[r.x+p[0]*r.width,r.y+p[1]*r.height/aspect]:null;
        };
    };
    function frame(x,y,w,h,size,angle){
        const hi=Math.min(700,Math.min(w,h)*2),lo=Math.max(24,Math.max(w,h)/5);
        if(!(hi>=lo-1e-5))return null;
        size=Math.max(lo,Math.min(hi,size));
        return {x,y,size,stretch:w/size,stretchY:h/size,angle};
    }
    function ellipse(x,y,u,v,size){
        // Orthogonal axes of the ellipse after local perspective scaling.
        const a=u[0]**2+v[0]**2,b=u[0]*u[1]+v[0]*v[1],c=u[1]**2+v[1]**2;
        const diff=Math.hypot(a-c,2*b);
        let w=Math.sqrt(Math.max(0,(a+c+diff)/2)),h=Math.sqrt(Math.max(0,(a+c-diff)/2));
        let angle=diff<1e-6?Math.atan2(u[1],u[0]):Math.atan2(2*b,a-c)/2;
        if(Math.abs(u[0]*Math.cos(angle)+u[1]*Math.sin(angle))<Math.hypot(...u)*.7071){
            angle+=Math.PI/2;[w,h]=[h,w];
        }
        if(u[0]*Math.cos(angle)+u[1]*Math.sin(angle)<0)angle+=Math.PI;
        return frame(x,y,w,h,size,(angle*180/Math.PI+360)%360);
    }
    P.photoProjectMark=function(m,scene,project,similar=false){
        const d=m.dataset,b=scene.bounds;
        const inside=p=>p&&allowed(p[0],b.width)&&allowed(p[1],b.height);
        const path=raw=>{
            const pts=this.parseShiftPhotoCompareFreehandPoints(raw).map(p=>project([p.x*b.width/100,p.y*b.height/100]));
            return pts.length>=2&&pts.every(inside)?JSON.stringify(pts.map(([x,y])=>({x:x*100/b.width,y:y*100/b.height}))):null;
        };
        if(['freehand','polyline'].includes(d.mode)){
            const points=path(d.points);
            if(!points)return null;
            return {data:{points,freehandSourcePoints:path(d.freehandSourcePoints)||'[]'}};
        }
        const box=this.photoMaskGeometry(m,scene.projection);
        const {x,y,w,h,angle}=box,size=+d.size||56,s=Math.sin(angle),c=Math.cos(angle);
        const center=project([x,y]);
        const local=(u,v)=>project([x+u*w*c-v*h*s,y+u*w*s+v*h*c]);
        let pose;
        if(!inside(center))return null;
        if(['arrow','dimension'].includes(d.mode)){
            const ratio=Math.max(.35*size/w,.43),a=local(-ratio,0),z=local(ratio,0);
            if(!a||!z)return null;
            const len=distance(a,z),newSize=Math.min(size,Math.max(24,len/.7));
            if(len<8||len/.86/newSize>1000)return null;
            pose={x:(a[0]+z[0])/2,y:(a[1]+z[1])/2,angle:direction(a,z),stretch:len/.86/newSize,size:newSize};
        }else if(readable.includes(d.mode)){
            // Keep captions and pasted sources readable at their new centres.
            pose={x:center[0],y:center[1]};
        }else if(!similar&&['rect','triangle'].includes(d.mode)&&!d.arcSweep&&d.fillPattern!=='svg'){
            const rings=this.photoOutlineRings(d,true).map(r=>r.map(([u,v])=>local(u,v)));
            if(rings.some(r=>r.some(p=>!p)))return null;
            pose=this.photoContourPose(rings,{x:0,y:0,angle:0},size);
            if(pose)pose.angle=0;
        }else{
            const a=local(-.5,0),z=local(.5,0),q=local(0,-.5),t=local(0,.5);
            if(!a||!z||!q||!t)return null;
            pose=d.mode==='circle'&&!d.arcSweep?
                ellipse(...center,[z[0]-a[0],z[1]-a[1]],[t[0]-q[0],t[1]-q[1]],size):
                frame(...center,distance(a,z),distance(q,t),size,direction(a,z));
        }
        if(!pose||!inside([pose.x,pose.y]))return null;
        const {x:cx,y:cy,...data}=pose;
        return {data,style:{left:cx*100/b.width+'%',top:cy*100/b.height+'%'}};
    };
    P.photoTransformPlan=function(scene,img,next,previous) {
        const changes=new Map();let skipped=0;
        if(!scene||!img?.naturalWidth)return {changes,skipped};
        const matrix=this.photoRelativeTransform(next?.matrix,previous?.matrix);
        if(!matrix)return {changes,skipped:scene.marks.length};
        if(matrix.every((v,i)=>Math.abs(v-Number(i%4===0))<1e-9))return {changes,skipped};
        const project=this.photoMarkProjection(matrix,scene.photo,img.naturalHeight/img.naturalWidth);
        const similar=Math.abs(matrix[6])+Math.abs(matrix[7])+Math.abs(matrix[0]-matrix[4])+Math.abs(matrix[1]+matrix[3])<1e-7;
        for(const m of scene.marks){
            const d=m.dataset;
            if(d.mode==='mosaic'||d.numberLegend==='1')continue;
            const change=!this.isShiftPhotoCompareMarkLocked(m)&&this.photoProjectMark(m,scene,project,similar);
            if(change)changes.set(m,change);
            else skipped++;
        }
        return {changes,skipped};
    };
    P.applyPhotoTransformPlan=function(wrap,changes) {
        for(const [mark,{data,style}] of changes){
            if(!mark.isConnected||this.isShiftPhotoCompareMarkLocked(mark))continue;
            if(data.points){
                this.updateShiftPhotoCompareFreehandMark(mark,JSON.parse(data.points));
                mark.dataset.freehandSourcePoints=data.freehandSourcePoints;
            }else{
                this.applyShiftPhotoCompareSettingsToMark(mark,data);
                Object.assign(mark.style,style);
                if(data.polygon){
                    mark.dataset.polygon='1';mark.dataset.shapeVertices=data.shapeVertices;
                    if(data.extraContours)mark.dataset.extraContours=data.extraContours;
                    else delete mark.dataset.extraContours;
                }
            }
            mark.dataset.fitPhoto='1';
        }
        this.refreshPhotoArrows(wrap);
        this.rememberPhotoRegistrationMarks(wrap);
    };
})();
