import {zip,unzipSync,strToU8} from 'three/addons/libs/fflate.module.js';
import {layoutContactRows} from './rib-layout-contact-edits.js';
import {packRibPlateFiles} from './rib-layout-export.js';

const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rounded=v=>Math.round(v*100)/100;
export function layoutCutGuide(analysis,animation,plate){
 const contacts=layoutContactRows(analysis).filter(c=>c.plate===plate),data=animation.plates.find(p=>p.plate===plate);
 if(!data&&contacts.length)throw Error('切断手順がありません。手順を計算し直してください。');
 if(!data)return {contacts,steps:[]};
 const mapped=data.contacts.map(c=>contacts.find(r=>r.point.every((v,j)=>Math.abs(v-c.point[j])<.01)));
 if(mapped.some(c=>!c)||mapped.length!==contacts.length||new Set(mapped.map(c=>c.contactId)).size!==contacts.length)throw Error('配置と切断手順が一致しません。配置を再計算してください。');
 const steps=[],removed=new Set(),order=[...data.orderCheck.order,...data.orderCheck.unresolved];
 for(const piece of order){const p=data.pieces[piece],row=data.orderCheck.rows[piece],hits=row.collisions.filter(c=>c.index===undefined||!removed.has(c.index));let blocked=row.status==='unknown'||!!hits.length;
  for(const contact of [...p.contacts].sort((a,b)=>data.contacts[b].point[2]-data.contacts[a].point[2])){const c=mapped[contact],tool=data.tools.find(t=>t.contactIndex===contact),clear=tool?.clear===true;blocked||=!clear;steps.push({number:steps.length+1,kind:'cut',piece,contactId:c.contactId,partNumber:c.partNumber,point:c.point,checked:clear,label:c.contactId+' を切断'+(clear?'':'（工具の干渉または未確認）')});}
  steps.push({number:steps.length+1,kind:'remove',piece,checked:!blocked,label:'壁の片 '+(piece+1)+' を取り外す'+(blocked?'（干渉または未確認）':'')});if(!blocked)removed.add(piece);
 }return {contacts,steps};
}
export function cutGuideSvg(analysis,plate,guide,names={}){
 const bed=analysis.bed,[w,h]=bed,scale=500/Math.max(w,h),tx=x=>65+(x+w/2)*scale,ty=y=>70+(h/2-y)*scale;let out=`<svg xmlns="http://www.w3.org/2000/svg" width="1180" height="760" viewBox="0 0 1180 760"><rect width="1180" height="760" fill="#f6fafc"/><g font-family="sans-serif" fill="#183747"><text x="35" y="35" font-size="23">プレート ${plate+1}　配置と切断順</text><text x="35" y="60" font-size="14">単位 mm・上から見た図。番号は画面・検査結果と共通です。</text><rect x="65" y="70" width="${w*scale}" height="${h*scale}" fill="#e8f3f5" stroke="#40808e"/>`;
 for(const p of analysis.reserved.filter(g=>g.plate===plate)){out+=`<rect x="${tx(p.min[0])}" y="${ty(p.max[1])}" width="${(p.max[0]-p.min[0])*scale}" height="${(p.max[1]-p.min[1])*scale}" fill="#c3dce2" stroke="#528596"/>`;}
 const ids=analysis.placements.map(p=>p.id);
 for(const p of analysis.placements.filter(p=>p.plate===plate)){const pos=p.platePosition||p.position,body='B'+(ids.indexOf(p.id)+1);out+=`<text x="${tx(pos[0])}" y="${ty(pos[1])}" text-anchor="middle" font-size="14">${body}</text>`;}
 const cutSteps=guide.steps.filter(s=>s.kind==='cut'),locations=[];const location=c=>{let i=locations.findIndex(p=>Math.hypot(p[0]-c.point[0],p[1]-c.point[1])<.01);if(i<0){i=locations.length;locations.push(c.point);}return i+1;};for(const c of guide.contacts)location(c);for(const [i,p]of locations.entries()){const checked=guide.contacts.filter(c=>location(c)===i+1).every(c=>cutSteps.find(s=>s.contactId===c.contactId)?.checked);out+=`<circle cx="${tx(p[0])}" cy="${ty(p[1])}" r="5" fill="${checked?'#168178':'#bd453b'}"/><text x="${tx(p[0])+8}" y="${ty(p[1])-6}" font-size="12">位置${i+1}</text>`;}
 out+=`<text x="630" y="70" font-size="18">切断位置と高さ</text>`;
 for(const [i,c]of guide.contacts.slice(0,28).entries()){const step=cutSteps.find(s=>s.contactId===c.contactId);out+=`<text x="630" y="${100+i*19}" font-size="12">位置${location(c)} / 手順${step?.number??'?'}: ${esc(c.contactId)} / ${esc(c.partNumber)} / Z ${rounded(c.point[2])} / 幅 ${rounded(c.dimensions.width)} / ${c.dimensions.layers}層</text>`;}
 if(guide.contacts.length>28)out+='<text x="630" y="650" font-size="12">全接続の一覧は contacts.csv と index.html に収録しています。</text>';
 out+='<text x="35" y="690" font-size="14">赤は工具の干渉または未確認。切断順は幾何形状からの候補です。</text><text x="35" y="715" font-size="14">破断・たわみ・工具の握り部分は再現していません。確認できない工程は進めず、条件を見直してください。</text></g></svg>';return out;
}
export async function packLayoutProduction(prepared,{analysis,input,animation,reviews=[],names={},printProfile,isCurrent=()=>true,name='Forma-ribs'}={}){
 if(input.addRibs===false)throw Error('補強リブを付ける設定で計算してください。配置だけの3MFは「全プレートを保存」から出力できます。');
 const printable=await packRibPlateFiles(prepared,{printProfile,isCurrent,name:'parts'}),files=printable.type==='application/zip'?unzipSync(printable.data):{[printable.name]:printable.data},contacts=layoutContactRows(analysis),guides=analysis.plates.filter(p=>p.sourceCount).map(p=>({plate:p.index,...layoutCutGuide(analysis,animation,p.index)}));
 const compactReviews=reviews.map(({plate,file,checkedAt,options,result})=>({plate,file,checkedAt,options:{offset:options.offset,rotation:options.rotation,head:options.head,extrusionMode:options.extrusionMode},confirmed:result.confirmed,complete:result.complete,warnings:result.warnings,summary:result.summary,head:result.head,contacts:result.contacts.map(c=>({contactId:c.contactId,point:c.point,status:c.status,connection:c.connection}))}));
 files['settings.json']=strToU8(JSON.stringify({version:1,units:'mm',input,printProfile},null,2));files['inspection.json']=strToU8(JSON.stringify({version:1,createdAt:new Date().toISOString(),checks:analysis.checks,removal:analysis.removal,gcode:compactReviews,plates:guides.map(g=>({plate:g.plate,steps:g.steps}))},null,2));
 const csvCell=s=>'"'+String(s).replaceAll('"','""')+'"';files['contacts.csv']=strToU8('\ufeff'+[['接続番号','部品番号','部品名','プレート','X','Y','Z','幅','層数','切断位置'],...contacts.map(c=>[c.contactId,c.partNumber,names[c.target]||c.target,c.plate+1,...c.point.map(rounded),c.dimensions.width,c.dimensions.layers,c.dimensions.cutOffset])].map(row=>row.map(csvCell).join(',')).join('\r\n'));
 let html='<!doctype html><html lang="ja"><meta charset="utf-8"><title>補強リブ 印刷・取り外し資料</title><style>body{font:16px/1.6 sans-serif;max-width:1100px;margin:30px auto;padding:20px;color:#183747}img{max-width:100%}table{border-collapse:collapse;width:100%}td,th{border:1px solid #abc;padding:6px}.unknown{color:#a53026}section{break-before:page}</style><h1>補強リブ 印刷・取り外し資料</h1><p>3MFをスライスし、経路と接続を確認してから印刷してください。切断・取り外しは幾何形状に基づく候補です。</p><p>設定：settings.json ／ 検査：inspection.json ／ 全接続：contacts.csv</p><p>G-code検査を収録したプレート：'+(compactReviews.map(r=>r.plate+1).join(', ')||'なし（未照合）')+'</p>';
 for(const guide of guides){const file='plate-'+(guide.plate+1)+'-cut-guide.svg';files[file]=strToU8(cutGuideSvg(analysis,guide.plate,guide,names));html+='<section><h2>プレート '+(guide.plate+1)+'</h2><img src="'+file+'" alt="配置と切断位置"><table><tr><th>順番</th><th>操作</th><th>確認</th></tr>'+guide.steps.map(s=>'<tr><td>'+s.number+'</td><td>'+esc(s.label)+'</td><td class="'+(s.checked?'':'unknown')+'">'+(s.checked?'検査した範囲で干渉なし':'干渉または未確認')+'</td></tr>').join('')+'</table><h3>接続一覧</h3><table><tr><th>接続</th><th>部品</th><th>位置 X,Y,Z</th></tr>'+guide.contacts.map(c=>'<tr><td>'+esc(c.contactId)+'</td><td>'+esc(c.partNumber+' '+(names[c.target]||c.target))+'</td><td>'+c.point.map(rounded).join(', ')+'</td></tr>').join('')+'</table></section>';}
 files['index.html']=strToU8(html+'</html>');if(!isCurrent())throw Error('モデルが変わったため資料の保存を中止しました。');const data=await new Promise((resolve,reject)=>zip(files,{level:1},(e,v)=>e?reject(e):resolve(v)));if(!isCurrent())throw Error('モデルが変わったため資料の保存を中止しました。');return {data,name:name+'-印刷資料.zip',type:'application/zip'};
}
