// Portable per-design limits. An invalid location is never treated as a pass.
export const limitKinds={wall:'指定位置の壁厚',diameter:'穴径',gap:'部品のすき間',width:'幅 X',depth:'奥行 Y',height:'高さ Z',named:'名前付き寸法'};
const text=x=>typeof x==='string'&&!!x.trim()&&x.length<=240;
const value=x=>Number.isFinite(x)&&Math.abs(x)<=1000000;
const xyz=a=>Array.isArray(a)&&a.length===3&&a.every(value);
const axis=a=>xyz(a)&&Math.abs(Math.hypot(...a)-1)<.001;
export function readLimits(data){
 if(data==null)return [];
 if(!Array.isArray(data)||data.length>128)throw Error('監視する寸法は128件までです。');
 const seen=new Set();
 return data.map(rule=>{
  const {id,kind,label,target,other,key,anchor,normal,bore,min,max}=rule||{};
  if(!text(id)||seen.has(id)||!text(label)||!Object.hasOwn(limitKinds,kind)||
    min==null&&max==null||min!=null&&!value(min)||max!=null&&!value(max)||min!=null&&max!=null&&min>max||
    (kind==='named'?!text(key):!text(target))||kind==='gap'&&(!text(other)||target===other)||
    kind==='wall'&&(!xyz(anchor)||!axis(normal))||
    kind==='diameter'&&(!xyz(bore?.center)||!axis(bore.axis)||!value(bore.height)||bore.height<=0||!value(bore.diameter)||bore.diameter<=0))
   throw Error('監視する部品、測定位置、上下限を確認してください。');
  seen.add(id);
  return {id,kind,label:label.trim(),min:min??null,max:max??null,...(kind==='named'?{key}:{target}),
   ...(kind==='wall'?{anchor:[...anchor],normal:[...normal]}:{}),
   ...(kind==='diameter'?{bore:{center:[...bore.center],axis:[...bore.axis],height:bore.height,diameter:bore.diameter}}:{}),
   ...(kind==='gap'?{other}:{})};
 });
}
export function limitJudgments(rules,readings){
 const byId=new Map(readings.map(item=>[item.id,item]));
 return rules.map(row=>{
  const measured=byId.get(row.id),v=measured?.value;
  const state=!Number.isFinite(v)?'missing':row.min!=null&&v<row.min-1e-6?'below':row.max!=null&&v>row.max+1e-6?'above':'ok';
  return {...row,state,value:v,error:measured?.error};
 });
}
let rules=[],revision=0;
export const limitRevision=()=>revision;
export const savedLimits=()=>structuredClone(rules);
export const hasLimits=()=>!!rules.length;
export function updateLimits(data,restoring=false){
 rules=readLimits(data);revision++;
 if(!restoring&&typeof window!=='undefined')window.dispatchEvent(new Event('forma-limits-updated'));
}
