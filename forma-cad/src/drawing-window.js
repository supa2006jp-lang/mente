import {drawingProjections,drawingSectionPlane} from './drawing-view-preferences.js';
import {croppedPath} from './drawing-vectors.js';

export const cutWindowLabels={right:'右を断面',left:'左を断面',upper:'上を断面',lower:'下を断面',local:'部分断面'};
export function validCutWindow(w){
 if(w===undefined)return true;
 if(!w||!Object.hasOwn(cutWindowLabels,w.kind))return false;
 const finite=n=>Number.isFinite(n)&&Math.abs(n)<=1e6;
 return w.kind==='local'?Array.isArray(w.center)&&w.center.length===2&&w.center.every(finite)&&finite(w.radius)&&w.radius>1e-5:
  w.at===undefined||finite(w.at);
}
export function reversedCutWindow(s){
 const w=s.window;if(!w)return;
 const i=s.orientation!=='angled'&&drawingSectionPlane(s).axis===2?1:0;
 if(w.kind==='local')return {...w,center:w.center.map((n,j)=>j===i?-n:n)};
 const kind=(i?{upper:'lower',lower:'upper'}:{left:'right',right:'left'})[w.kind];
 return kind?{kind,...(w.at==null?{}:{at:-w.at})}:w;
}
export function cutWindowMask(w,box){
 if(w.kind==='local')return {center:w.center,radius:w.radius};
 const axis=['upper','lower'].includes(w.kind)?1:0;
 const at=w.at??(box[axis]+box[axis+2]/2);
 if(at<=box[axis]||at>=box[axis]+box[axis+2])throw Error('境界線を図の内側に置いてください。');
 return {axis,at,sign:['right','lower'].includes(w.kind)?1:-1};
}
export function windowCutForView(name,bounds,window,preferred=[]){
 const target=drawingProjections[name];
 if(!target)throw Error('正面・上面・側面などの投影図を選んでください。');
 const matches=cut=>{
  const frame=drawingSectionPlane(cut);
  return frame.direction.every((n,i)=>n===target.normal[i])&&frame.horizontal.every((n,i)=>n===target.horizontal[i]);
 };
 for(const cut of preferred){
  if(cut.orientation==='angled'||cut.steps)continue;
  for(const reverse of [cut.reverse,!cut.reverse])if(matches({...cut,reverse}))return {...cut,reverse,window};
 }
 for(const [view,p] of Object.entries(drawingProjections))for(const orientation of ['vertical','horizontal']){
  const axis=p[orientation==='vertical'?'horizontal':'vertical'];
  const coordinate=axis.reduce((v,n,i)=>v+n*(bounds[0][i]+bounds[1][i])/2,0);
  for(const reverse of [false,true]){
   const cut={view,orientation,coordinate,reverse,window};
   if(matches(cut))return cut;
  }
 }
 throw Error('この向きから切断できません。');
}

// Use the same camera for both projections. Split the actual drawing
// strokes, so snaps, dimensions, detail views, PDF and DXF see the same edges.
export function combineCutWindow(cut,outside,window){
 const mask=cutWindowMask(window,outside.viewBox);
 const layers=[[cut,true],[outside,false]];
 const paths=style=>layers.flatMap(([shape,inside])=>shape[style].map((d,i)=>{
  if(shape.threadReplaced?.[style]?.includes(i))return '';
  const ink=style==='visible'?shape.threadContours?.[i]??d:d;
  return croppedPath(ink,mask,inside);
 }).filter(Boolean));
 const threadInk=layers.flatMap(([shape,inside])=>(shape.threadInk??[]).map(layer=>({...layer,
  ...Object.fromEntries(['thin','bold','hidden'].map(key=>[key,croppedPath(layer[key],mask,inside)]))
 })));
 const visible=paths('visible'),hidden=paths('hidden');
 return {visible,hidden,viewBox:outside.viewBox,plane:cut.plane,triangles:cut.triangles,windowMask:mask,threadInk,
  ...(outside.silhouette?{silhouette:outside.silhouette}:{})};
}
export function windowLineSVG(v,s){
 const m=v.windowMask;if(!m)return '';
 const [x,y,w,h]=v.viewBox;
 const attrs=' fill="none" stroke="#335769" stroke-width="'+(.21/s)+'" pointer-events="none"';
 if(m.radius)return '<circle data-cut-window="local" cx="'+m.center[0]+'" cy="'+m.center[1]+'" r="'+m.radius+'"'+attrs+'/>';
 const points=m.axis?[x,m.at,x+w,m.at]:[m.at,y,m.at,y+h];
 return '<path data-cut-window="half" d="M '+points.slice(0,2).join(' ')+' L '+points.slice(2).join(' ')+'" stroke-dasharray="'+[5,1,1,1].map(n=>n/s).join(' ')+'"'+attrs+'/>';
}
