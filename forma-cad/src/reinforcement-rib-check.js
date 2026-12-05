export function reinforcementRibCheck(p,{bounds,contacts=[],overhangs=[]}){
 const issues=[],add=(code,message,region,severity='warning')=>issues.push({code,message,severity,...(region?{bounds:region}:{})}),[lo,hi]=bounds,neckBounds=c=>c.bounds;
 if(p.neckWidth<p.lineWidth*.95)for(const c of contacts)add('thin-neck','横つなぎの最も細い所が押出線1本より細くなっています。',neckBounds(c));
 if(p.tabHeight<p.layerHeight*1.9)for(const c of contacts)add('few-layers','横つなぎが2層未満です。途中で切れる可能性があります。',neckBounds(c));
 if((p.sizing==='manual'||p.contactHeight!=null)&&Math.abs(p.tabHeight/p.layerHeight-Math.round(p.tabHeight/p.layerHeight))>.05)add('layer-rounding','横つなぎの厚さが積層ピッチの整数倍ではありません。実際の層数をスライサーで確認してください。');
 if(p.lineWidth<p.nozzleDiameter*.8||p.lineWidth>p.nozzleDiameter*1.5)add('line-width','押出幅とノズル径の組み合わせをスライサーで確認してください。');
 if(lo[2]>.05)add('floating','リブの底面が造形台から浮いています。全体を造形台に下ろして配置してください。',[lo,[hi[0],hi[1],lo[2]+.84]],'error');
 if(lo[2]<-.05)add('below-bed','モデルの一部が造形台より下にあります。',bounds,'error');
 const low=p.bedOrigin==='center'?[-p.bed[0]/2,-p.bed[1]/2,0]:[0,0,0],high=low.map((n,i)=>n+p.bed[i]);
 if(lo.some((n,i)=>n<low[i]-.05)||hi.some((n,i)=>n>high[i]+.05))add('bed-range','設定した造形範囲からはみ出しています。リブを含めて配置を確認してください。',bounds,'error');
 if(p.disableAutoSupport&&overhangs.length)for(const box of overhangs.slice(0,8))add('other-overhang','本体に下向きの面があります。自動サポートOFFで印刷できるかスライサーで確認してください（ブリッジなども候補に含みます）。',box);
 if(p.wallStyle==='windows')add('lightweight','窓付きリブは材料を減らす形状です。揺れ止めの効果は試し刷りで確認してください。');
 return {issues,errors:issues.filter(x=>x.severity==='error').length,warnings:issues.filter(x=>x.severity==='warning').length,bed:[...p.bed],bedOrigin:p.bedOrigin,method:'geometry-screening'};
}
export function downwardRegions(mesh,bedZ,layerHeight){
 const {vertices:v,triangles:t}=mesh,groups=mesh.faceGroups?.length?mesh.faceGroups:[{start:0,count:t.length}],regions=[];
 for(const g of groups){const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];let area=0;for(let i=g.start;i<g.start+g.count;i+=3){const a=v.slice(t[i]*3,t[i]*3+3),b=v.slice(t[i+1]*3,t[i+1]*3+3),c=v.slice(t[i+2]*3,t[i+2]*3+3),u=b.map((x,j)=>x-a[j]),w=c.map((x,j)=>x-a[j]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],length=Math.hypot(...n);if(!length||n[2]/length>-.707||Math.max(a[2],b[2],c[2])<=bedZ+layerHeight*2)continue;area+=length/2;for(const p of [a,b,c])for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],p[j]);hi[j]=Math.max(hi[j],p[j]);}}
 if(area>.5)regions.push([lo,hi]);if(regions.length>=20)break;}return regions;
}
