export const ribLocalDefaults={supportMode:'linked',sideLevels:{},protectedRegions:[],segmented:false,segmentHeight:30,segmentWebLines:2,observations:[]};
const vector=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);
export function ribLocalSettings(p){
 if(!['linked','independent'].includes(p.supportMode))throw Error('接続段の方式を選んでください。');
 if(!p.sideLevels||Array.isArray(p.sideLevels)||typeof p.sideLevels!=='object')throw Error('方向別の高さを確認してください。');
 p.sideLevels=Object.fromEntries(Object.entries(p.sideLevels).map(([side,levels])=>{if(!/^[0-3]$/.test(side)||!Array.isArray(levels)||levels.length>60||levels.some((z,i)=>!Number.isFinite(z)||z<=2||i&&z-levels[i-1]<3.5))throw Error('方向別の高さは2 mmより上で、3.5 mm以上離して低い順に指定してください。');return [side,[...levels]];}));
 if(!Array.isArray(p.protectedRegions)||p.protectedRegions.length>256)throw Error('部分保護は256点までです。ブラシ径を大きくしてください。');
 p.protectedRegions=p.protectedRegions.map(r=>{if(!r||!vector(r.point)||!vector(r.normal)||Math.abs(Math.hypot(...r.normal)-1)>.01||!Number.isFinite(r.radius)||r.radius<.5||r.radius>30)throw Error('部分保護の位置・半径を確認してください。');return {point:[...r.point],normal:[...r.normal],radius:r.radius};});
 if(typeof p.segmented!=='boolean'||!Number.isFinite(p.segmentHeight)||p.segmentHeight<18||p.segmentHeight>150||!Number.isInteger(p.segmentWebLines)||p.segmentWebLines<1||p.segmentWebLines>8)throw Error('分割の高さ（18～150 mm）と残す壁の線数（1～8）を確認してください。');
 if(p.segmented&&p.segmentWebLines*p.lineWidth>p.wallThickness-.25)throw Error('分割溝を入れる厚みが足りません。壁の線数を増やすか、分割部に残す線数を減らしてください。');
 if(!Array.isArray(p.observations)||p.observations.length>100)throw Error('実物の記録は部品ごとに100件までです。');
 const ids=new Set();p.observations=p.observations.map(r=>{if(!r||typeof r.id!=='string'||!r.id||r.id.length>100||ids.has(r.id)||!vector(r.point)||!vector(r.normal)||Math.abs(Math.hypot(...r.normal)-1)>.01||!['wobble','fracture','removal'].includes(r.kind)||typeof r.notes!=='string'||r.notes.length>500||typeof r.date!=='string'||!Number.isFinite(Date.parse(r.date)))throw Error('実物の記録を確認してください。');ids.add(r.id);return {id:r.id,point:[...r.point],normal:[...r.normal],kind:r.kind,notes:r.notes,date:r.date,conditions:String(r.conditions||'').slice(0,200)};});return p;
}
