// Position the distance in viewport coordinates, independent of the arrow's
// rotation. Prefer below the handle, away from the native pointer tooltip.
export function readoutPosition({x,y,width,height,w,h,obstacles=[]}){
 const clamp=(v,end)=>Math.max(4,Math.min(end-4,v));
 let best,penalty=Infinity;
 for(const [cx,cy] of [[0,1],[1,0],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
  const left=clamp(x+cx*(36+w/2)-w/2,width-w);
  const top=clamp(y+cy*(40+h/2)-h/2,height-h);
  let overlap=0;
  for(const b of obstacles){
   overlap+=Math.max(0,Math.min(left+w,b.right+4)-Math.max(left,b.left-4))*
            Math.max(0,Math.min(top+h,b.bottom+4)-Math.max(top,b.top-4));
  }
  if(left<x+31&&left+w>x-31&&top<y+35&&top+h>y-35)overlap+=w*h*10;
  if(overlap<penalty){penalty=overlap;best={left,top};}
  if(!overlap)break;
 }
 return best;
}

export function createExtrusionReadout(handle){
 const label=document.createElement('output');
 label.id='extrude-tip-distance';
 label.setAttribute('aria-label','押し出し距離');
 label.setAttribute('aria-live','off');
 label.hidden=true;
 label.style.cssText='position:absolute;z-index:12;pointer-events:none;user-select:none;white-space:nowrap;'+
  'font-size:15px;font-weight:700;font-variant-numeric:tabular-nums;line-height:20px;'+
  'border:1px solid #087eac;border-radius:6px;padding:3px 9px;background:#fff;color:#073c52;box-shadow:0 2px 7px #10314940';
 handle.after(label);
 return {
  prepare(value,symmetric){
   const hidden=!value;
   if(label.hidden!==hidden)label.hidden=hidden;
   if(hidden)return;
   const text=(symmetric?'片側 ':'')+value+' mm';
   if(label.textContent!==text)label.textContent=text;
  },
  place(options){
   if(label.hidden)return;
   const spot=readoutPosition({...options,w:label.offsetWidth,h:label.offsetHeight});
   label.style.left=spot.left+'px';
   label.style.top=spot.top+'px';
  }
 };
}
