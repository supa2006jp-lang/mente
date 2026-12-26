import {drawingViewFrames} from './drawing-auto-layout.js';
import {drawingTitleBlock} from './drawing-paper-bounds.js';
import {minDrawingScale,maxDrawingScale} from './drawing-view-preferences.js';

// Reserve the callout lanes before maximizing the model. The left column
// keeps TOP aligned to FRONT, the second row keeps FRONT aligned to RIGHT.
// More complex documents use the full layout solver with their locks intact.
export function productionLayout(data,o){
 const frames=drawingViewFrames(data,o);
 const ids=Object.keys(frames);
 const cut=ids.find(n=>n.startsWith('section-'));
 if(!frames.top||!frames.front||!frames.right||ids.length!==(cut?4:3)||o.breakAxis||
    Object.keys(o.viewLocks??{}).length||Object.keys(o.viewScales??{}).length)return null;
 const paper=o.paper==='A3'?'A3':'A4',size=paper==='A3'?[420,297]:[297,210];
 const [width,height]=o.orientation==='portrait'?size.reverse():size;
 const bottom=(o.frame?drawingTitleBlock(width,height).y:height-8)-6;
 const top=23,gap=28;
 const leftW=Math.max(frames.top.width,frames.front.width);
 const rightW=Math.max(frames.right.width,frames[cut]?.width??0);
 const topH=Math.max(frames.top.height,frames[cut]?.height??0);
 const lowH=Math.max(frames.front.height,frames.right.height);
 const available=bottom-top-gap;
 const max=Math.min(maxDrawingScale,available/(topH+lowH),(width-120)/(leftW+rightW));
 if(!Number.isFinite(max)||max<minDrawingScale)return null;
 const step=10**(Math.floor(Math.log10(max))-1);
 const scale=Number((Math.floor((max+1e-8)/step)*step).toPrecision(8));
 if(scale<minDrawingScale)return null;
 const margin=(width-scale*(leftW+rightW))/4;
 const left=margin+scale*leftW/2,right=width-margin-scale*rightW/2;
 const extra=available-(topH+lowH)*scale;
 const y1=top+topH*scale/2+extra/3,y2=bottom-lowH*scale/2-extra/3;
 const at=(f,x,y)=>[x-f.width*scale/2,y-f.height*scale/2];
 const positions={top:at(frames.top,left,y1),front:at(frames.front,left,y2),right:at(frames.right,right,y2)};
 if(cut)positions[cut]=at(frames[cut],right,y1);
 return {paper,scale,positions};
}
