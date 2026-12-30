import fs from 'node:fs/promises';
import {unzipSync} from 'three/addons/libs/fflate.module.js';
import {binaryStlReport} from './stl-topology.mjs';

export async function mechanismUI(t){
 const {page,assert,tab,act,tap,q,by,v,ready,save,commit,load,pick,press,capture,fetchFile}=t;
 const quadruped=process.argv.includes('--quad');
 const setup=async()=>{
  if(quadruped){
   await tab('posture');await act('walk:stand');
   await tab('dress');await pick('shirt','vest');await pick('fabric','folds');await pick('pack','bag');
   await tab('kit');
   for(const name of ['face','shirt','pack'])await q('[data-kit-part][value='+name+']').check();
   await q('[data-kit-moving]').selectOption('all');await q('[data-kit-layout]').selectOption('color');
   await q('[data-kit-mood]').selectOption('sleep');return;
  }
  await tab('props');await press(q('[data-outfit="hat:cap"]'));await press(q('[data-outfit="prop:flower"]'));
  await tab('dress');await pick('shirt','vest');await pick('fabric','folds');await pick('pack','bag');await tab('kit');
  for(const name of ['hat','face','prop','pack','shirt'])await q('[data-kit-part][value='+name+']').check();
  await q('[data-kit-moving]').selectOption('all');await q('[data-kit-layout]').selectOption('color');
 };
 const inspect=async()=>{
  await act('kit:set');await by('kit:preview').click();
  await Promise.race([q('[data-print-part]').first().waitFor({timeout:320000}),q('.od-alert:not([hidden])').waitFor({timeout:320000}).then(async()=>{throw Error(await q('.od-alert').innerText());})]);
  assert.equal(await q('[data-print-part]').count(),quadruped?9:10);await q('.od-inspect canvas').waitFor();
  await q('.od-inspect [data-leave]').click();
  await q('[data-kit-finish]').click();await q('.od-inspect canvas').waitFor();
  assert.equal(await q('.od-inspect select').inputValue(),'-2');
  await capture(quadruped?'sleeping-kit':process.argv.includes('--pet-delta')&&await q('[data-kit-layout]').inputValue()==='assembled'?'angry-kit':'smiling-kit',q('[data-kit-zip]'));
  await q('.od-inspect [data-leave]').click();
 };
 await setup();
 if(quadruped){
  await inspect();await q('[data-test-limbs]').click();
  await q('[data-pet-joint]').waitFor();assert.equal(await q('[data-pet-joint] option').count(),4);
  await q('[data-pet-joint]').selectOption('hipL');await q('[data-bend-value]').fill('16');
  await page.setViewportSize({width:390,height:844});await page.waitForTimeout(520);
  await capture('quad-mobile');
  const dims=await q('.od-joint-test').evaluate(e=>{
   const c=e.querySelector('canvas').getBoundingClientRect(),v=e.querySelector('input').getBoundingClientRect();
   return [e.scrollWidth-e.clientWidth,c.width,c.height,v.width];});
  console.log('mobile joint check',dims);
  assert.ok(dims[0]<=2&&dims[1]>=190&&dims[2]>160&&dims[3]>78);
  await page.setViewportSize({width:1520,height:990});await q('.od-movie [data-leave]').click();
  await q('[data-kit-replay]').click();await q('.od-movie canvas').waitFor();
  assert.equal(await q('[data-impact]').getAttribute('data-blocked'),'false');
  await capture('quad-assembly');await q('.od-movie [data-leave]').click();
  const kit=unzipSync(await fetchFile(q('[data-kit-zip]'),'Quad.zip'));
  const record=JSON.parse(new TextDecoder().decode(kit['Fit.json']));
  assert.equal(record.parts.length,9);assert.equal(record.parts.filter(p=>p.ball).length,4);
  assert.equal(record.parts.filter(p=>p.key.startsWith('flank')).length,2);
  const model=JSON.parse(new TextDecoder().decode(kit['Kit.forma.json']));
  await tap('next');await commit();await load(model.features);
  console.log('PASS 4 mobile legs, detached vest halves, pack and sleeping face');return;
 }
 if(process.argv.includes('--pet-delta'))return await compare(t,inspect);
 await v('kitGap').fill('0.22');
 await q('[data-individual] summary').click();await q('[data-fit-id=hat] [data-own-fit]').check();
 await v('hat-gap').fill('0.25');
 await capture('mechanism-options',q('[data-kit-moving]'));
 await inspect();
 await q('[data-test-limbs]').click();await q('[data-pet-joint]').waitFor();
 assert.equal(await q('[data-pet-joint] option').count(),4);
 await q('[data-pet-joint]').selectOption('shoulderR');
 await capture('mechanism-rest',q('[data-test-limbs]'));
 await q('[data-bend-value]').fill('38');await page.waitForTimeout(450);
 await capture('mechanism-bend');
 assert.equal(await q('.od-movie output').innerText(),'38°');
 assert.equal(await q('[data-impact]').getAttribute('data-blocked'),'false');
 await q('[data-bend-axis]').selectOption('1');await q('[data-bend-value]').fill('-16');
 await q('[data-pet-joint]').selectOption('hipL');await q('[data-bend-value]').fill('28');
 await q('[data-pet-joint]').selectOption('shoulderR');assert.equal(await q('[data-bend-value]').inputValue(),'-16');
 await q('.od-movie [data-rest]').click();assert.equal(await q('[data-bend-value]').inputValue(),'0');
 await q('.od-movie [data-leave]').click();await q('[data-kit-replay]').click();await q('.od-movie canvas').waitFor();
 assert.equal(await q('[data-impact]').getAttribute('data-blocked'),'false');
 await capture('mechanism-assembly');await q('.od-movie [data-leave]').click();
 await tap('next');await commit();const doc=await save(),f=doc.features.at(-1);
 assert.equal(f.spec.kit.moving,'all');assert.equal(f.analysis.organic.kit.find(r=>r.id==='prop').owner,'shoulderR');
 assert.equal(f.outputs.length,10);await fs.writeFile('tmp/pet-mech.forma.json',JSON.stringify(doc));await load(doc.features);
 console.log('PASS movable and replaceable outfit, bending + resetting, assembly and reopen');
}

async function compare(t,inspect){
 const {assert,page,tab,q,press,v,fetchFile,capture,tap,commit,save,load}=t;
 const {createHash}=await import('node:crypto');
 const decode=bytes=>new TextDecoder().decode(bytes);
 const stl=(b,key)=>{
  const r=binaryStlReport(b);assert.ok(r.volume>0);
  for(const name of ['nonmanifold','boundary','orientation','degenerate'])assert.equal(r[name],0,key+' '+name);
  const dv=new DataView(b.buffer,b.byteOffset,b.byteLength);
  for(let j=96;j<b.length;j+=50)for(let k=j;k<j+36;k+=12){
   assert.ok(Math.abs(dv.getFloat32(k,true))<=86.01&&Math.abs(dv.getFloat32(k+4,true))<=86.01);
   assert.ok(dv.getFloat32(k+8,true)>=-.01&&dv.getFloat32(k+8,true)<=180.01);
  }
 };
 const verify=(bytes,n,plates)=>{
  const files=unzipSync(bytes),manifest=JSON.parse(decode(files['Manifest.json']));
  assert.equal(manifest.parts,n);assert.equal(manifest.plates,plates);
  for(const entry of manifest.files){
   const data=files[entry.file];
   assert.equal(createHash('sha256').update(data).digest('hex'),entry.sha256);
   if(entry.file.endsWith('.stl'))stl(data,entry.file);
  }
  const names=Object.keys(files).filter(n=>n.endsWith('.stl')).sort();
  assert.equal(names.length,plates);
  names.forEach((n,i)=>assert.ok(n.startsWith('Print/P'+String(i+1).padStart(2,'0')+'-'),n));
  if(files['Changes.csv'])for(const line of decode(files['Changes.csv']).trim().split('\n').slice(1)){
   const [plate,,color]=line.split(',').map(s=>s.replaceAll('"',''));
   assert.ok(names.some(n=>n.startsWith('Print/'+plate+'-'+color.slice(1).toLowerCase()+'-')));
  }
  assert.equal(JSON.parse(decode(files['Fit.json'])).parts.length,10);
  return files;
 };
 const expand=async attr=>{const el=q('['+attr+']');if(!await el.evaluate(e=>e.open))await el.locator('summary').click();};
 const status=q('[data-delta-summary]');
 await v('kitGap').fill('0.22');await expand('data-individual');await q('[data-fit-id=hat] [data-own-fit]').check();
 await v('hat-gap').fill('0.25');
 await inspect();await q('[data-print-name]').fill('お花のねこ');
 const prior=await fetchFile(q('[data-download-print]'),'Fit.json');
 assert.equal(JSON.parse(decode(prior)).parts.find(p=>p.key==='hat').fit.gap,.25);
 await q('[data-remember-print]').click();assert.match(await status.innerText(),/新しく印刷する部品はありません/);
 const full=verify(await fetchFile(q('[data-kit-zip]'),'MovingCat.zip'),10,4);
 await fs.writeFile('tmp/pet-assembly-moving.png',full['Assembly.png']);
 await capture('saved-record',q('[data-print-name]'));console.log('checked full kit');
 const faces=await fetchFile(q('[data-face-set]'),'3Faces.stl');stl(faces,'expressions');console.log('checked 3 faces');
 await tab('props');await press(q('[data-outfit="hat:silk"]'));await press(q('[data-outfit="prop:heart"]'));
 await tab('dress');await q('[data-opt-design=shirt]').selectOption('pouch');await t.ready();await tab('kit');
 await q('[data-kit-mood]').selectOption('angry');await q('[data-kit-layout]').selectOption('assembled');
 await v('kitGap').fill('0.33');await expand('data-individual');await v('hat-gap').fill('0.31');
 await expand('data-print-record');
 await q('[data-read-print]').setInputFiles({name:'Fit.json',mimeType:'application/json',buffer:prior});
 await page.waitForFunction(()=>document.querySelector('[data-print-message]').textContent.includes('個別設定'));
 await q('[data-apply-print]').click();assert.equal(+await v('kitGap').inputValue(),.22);assert.equal(+await v('hat-gap').inputValue(),.25);
 await capture('reuse',q('[data-apply-print]'));
 await inspect();await capture('changes',q('[data-delta-print]'));
 const text=await status.innerText();console.log(text);
 assert.match(text,/変更・追加 4部品/);assert.match(text,/取付条件は記録と一致/);
 const changes=verify(await fetchFile(q('[data-delta-print]'),'Updates.zip'),4,2);
 const csv=decode(changes['Changes.csv']);assert.ok(!changes['Kit.forma.json']&&!csv.includes('本体'));
 for(const name of ['hat','face','prop','shirt'])assert.ok(csv.includes('"'+name+'"'));
 assert.ok(await q('[data-delta-print]').isHidden());
 assert.equal(await q('[data-kit-layout]').inputValue(),'assembled');
 await tap('next');await commit();const doc=await save();await fs.writeFile('tmp/pet-variant.forma.json',JSON.stringify(doc));await load(doc.features);
 console.log('PASS 3 face plate, remembered fits, exactly four changes on two verified colour plates, assembled document intact');
}
