import {ribRotate} from './rib-layout-controls.js';
export function individualLockRow(u,p,row){
 const fixed=u.local.filter(v=>p.optimizationLocks?.[v.item.id]?.position&&!(p.optimizationLocks[v.item.id].moveRadius>0));if(!fixed.length)return null;
 const first=fixed[0],pin=p.optimizationLocks[first.item.id],rotation=(pin.rotation+u.facing)%360,r=row(u,rotation,0,0),c=ribRotate(first.center,rotation),offset=pin.position.map((v,i)=>v-c[i]);
 r.x=offset[0]+r.box.min[0];r.y=offset[1]+r.box.min[1];
 for(const v of fixed){const lock=p.optimizationLocks[v.item.id],point=ribRotate(v.center,rotation).map((n,i)=>n+(offset[i]||0));if((rotation-u.facing+360)%360!==lock.rotation||point.some((n,i)=>Math.abs(n-lock.position[i])>.001))throw Error('固定した部品同士の位置を維持できない候補です。');}
 if(Math.abs(offset[2])>.001)throw Error('固定した高さを維持できません。底面をZ=0にそろえて固定してください。');
 if(u.lock&&(r.rotation!==u.lock.rotation||Math.abs(r.x+r.w/2-u.lock.center[0])>.001||Math.abs(r.y+r.h/2-u.lock.center[1])>.001))throw Error('組の位置固定と部品の位置固定が一致しません。');
 return r;
}
