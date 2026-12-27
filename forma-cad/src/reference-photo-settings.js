export function photoFitSettings(photo){
 return {frame:structuredClone(photo.frame),offset:photo.offset,center:[...photo.center],width:photo.width,height:photo.height,angle:photo.angle,sourceAngle:photo.surface?.fittedAngle||0};
}
export function fittedPhotoSurface(photo,info){
 const [a,b,c,d,x,y]=info.matrix,map=ring=>ring.map(([u,v])=>[a*u+b*v+x,c*u+d*v+y]);
 return {...photo,surface:{...photo.surface,outer:map(photo.surface.outer),holes:photo.surface.holes.map(map),fittedAngle:info.angle}};
}
