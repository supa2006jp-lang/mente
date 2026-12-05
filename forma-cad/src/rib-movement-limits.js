import {ribRotate} from './rib-layout-controls.js';
const EPS=.001;
export function movementAllowed(u,p,rotation,x,y,box){
 const offset=[x-box.min[0],y-box.min[1],0];
 return u.local.every(v=>{const pin=p.optimizationLocks?.[v.item.id];if(!pin?.position)return true;const c=ribRotate(v.center,rotation).map((n,i)=>n+offset[i]);return (pin.plate??0)===(p.plateIndex??0)&&(rotation-u.facing+360)%360===pin.rotation&&Math.hypot(...c.map((n,i)=>n-pin.position[i]))<=(pin.moveRadius??0)+EPS;});
}
export function movementAnchors(u,p,rotation,box){
 return u.local.flatMap(v=>{const pin=p.optimizationLocks?.[v.item.id];if(!pin?.position)return [];const c=ribRotate(v.center,rotation),x=pin.position[0]-c[0]+box.min[0],y=pin.position[1]-c[1]+box.min[1],r=pin.moveRadius??0;return [[x,y],...Array.from({length:8},(_,i)=>[x+r*Math.cos(i*Math.PI/4),y+r*Math.sin(i*Math.PI/4)])];});
}
export function assertMovementLimits(input,analysis){
 for(const [id,pin]of Object.entries(input.optimizationLocks||{})){if(!pin.position)continue;const row=analysis.placements.find(p=>p.id===id),pos=row?.platePosition||row?.position;if(!row||(row.plate??0)!==(pin.plate??0)||row.rotation!==pin.rotation||Math.hypot(...pos.map((v,i)=>v-pin.position[i]))>(pin.moveRadius??0)+EPS)throw Error('部品 '+id+' の固定・許容移動範囲・向き・プレートを維持できません。');}
 return true;
}
