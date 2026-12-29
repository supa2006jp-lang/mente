// Z from the plate, never from the model origin. The pause is before
// the first layer that would close the cavity, in one-based layer numbers.
export function insertPlan(spec){
 const {kind,size,thickness,gap,topGap,floor,wall,first,pitch,up,x,y}=spec;
 if(!['magnet','nut'].includes(kind)||!['z+','z-','x+','x-','y+','y-'].includes(up)||
   ![size,thickness,gap,topGap,floor,wall,first,pitch,x,y].every(v=>Number.isFinite(v)&&Math.abs(v)<=1e5)||
   size<=0||thickness<=0||gap<0||topGap<0||wall<.1||floor<wall||first<.02||pitch<.02||first>3||pitch>3)
  throw Error('寸法とすき間を確認してください。底厚は指定した最小肉厚以上にしてください。');
 const layers=z=>1+Math.max(0,Math.ceil((z-first)/pitch-1e-7));
 const floorLayers=layers(floor);
 const bottom=first+(floorLayers-1)*pitch;
 const pauseAfter=layers(bottom+thickness+topGap);
 const roof=first+(pauseAfter-1)*pitch,height=roof-bottom;
 const width=size+2*gap;
 return {width,bottom,roof,height,pauseAfter,before:pauseAfter+1,topGap:height-thickness};
}
export const upTurns={'z+':null,'z-':[180,[1,0,0]],'x+':[-90,[0,1,0]],'x-':[90,[0,1,0]],'y+':[90,[1,0,0]],'y-':[-90,[1,0,0]]};
export function hexCorners(width){
 return Array.from({length:6},(_,i)=>[Math.cos(i*Math.PI/3)*width/Math.sqrt(3),Math.sin(i*Math.PI/3)*width/Math.sqrt(3)]);
}
