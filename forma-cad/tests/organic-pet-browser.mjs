import fs from 'node:fs/promises';
import {binaryStlReport} from './stl-topology.mjs';
import {unzipSync} from 'three/addons/libs/fflate.module.js';

export async function petUI({page,assert,q,ready,save,show,commit,load,defaults}){
 const d=page.locator('#organic-dialog'),by=k=>q('[data-design="'+k+'"]'),v=k=>q('[data-val="'+k+'"]');
 page.setDefaultTimeout(70000);await fs.mkdir('tmp',{recursive:true});
 const press=async b=>{await b.click();await ready();};
 const tap=k=>press(q('[data-beginner="'+k+'"]')),act=k=>press(by(k)),tab=k=>act('tab:'+k);
 const pick=async (k,a)=>{await q('[data-opt-design="'+k+'"]').selectOption(a);await ready();};
 const capture=async (key,target=null)=>{
  if(target)await target.evaluate(el=>el.scrollIntoView({block:'center'}));
  await d.screenshot({path:'tmp/pet-'+key+'.png'});
  const overflow=await q('.og-design').evaluate(el=>el.scrollWidth-el.clientWidth);
  assert.ok(overflow<=1,'横幅 '+key+' '+overflow);console.log('view',key);
 };
 const fetchFile=async(b,title)=>{
  const download=page.waitForEvent('download',{timeout:320000});
  await b.click();
  const f=await Promise.race([download,q('[data-pet-error=true]').first().waitFor({timeout:320000}).then(async()=>{throw Error(await q('[data-pet-error=true]').first().innerText());})]);
  const bytes=await fs.readFile(await f.path());await f.saveAs('tmp/pet-'+title);
  return bytes;
 };
 const tall=process.argv.includes('--pet-kit');
 const costume=process.argv.includes('--pet-dress');
 if(costume)await load([{...defaults,id:'gift',kind:'extrusion',name:'包み',width:22,height:15,depth:13}]);
 try{
  await show();await ready();await tap('sample-cat');await tap('next');await act('open');
  if(process.argv.some(k=>/^--pet-(flex|retouch|texture)$/.test(k)))return await (await import('./organic-pet-flex-browser.mjs')).flexUI({page,assert,tab,act,tap,q,by,v,ready,save,commit,load,pick,press,capture,fetchFile});
  if(process.argv.some(k=>/^--pet-(mech|delta)$/.test(k)))return await (await import('./organic-pet-mechanism-browser.mjs')).mechanismUI({page,assert,tab,act,tap,q,by,v,ready,save,commit,load,pick,press,capture,fetchFile});
  if(process.argv.some(k=>/^--pet-(photo|walk)$/.test(k)))return await (await import('./organic-pet-studio-browser.mjs')).animalUI({page,assert,tab,act,tap,q,by,v,ready,save,commit,load,pick,press,capture,fetchFile});
  if(tall&&process.argv.includes('--assembled'))return await assembledTest({page,q,by,ready,tab,act,fetchFile,assert,capture,tap,commit,save});
  if(tall)return await kitTest({q,tab,tap,act,capture,fetchFile,assert,commit,save,load,ready,page,v,by});
  if(costume){
   await tab('dress');await pick('shirt','vest');await pick('collar','scarf');await pick('pack','bag');
   await act('front');await capture('costume',q('[data-opt-design=collar]'));await act('back');await capture('pack');
   await act('front');await tab('support');await by('stand').click();
   await q('[data-stand-dir=left]').waitFor();assert.ok(await q('[data-stand-dir]:enabled').count());
   await capture('tripod',q('[data-tripod]'));await press(q('[data-stand-dir]:enabled').first());
   await tab('dress');await q('[data-acc-name]').fill('箱の帽子');
   await q('[data-access=save]').click();await q('[data-acc-note]').filter({hasText:'登録しました'}).waitFor();
   await press(q('[data-access=wear]'));await capture('accessory',q('[data-access=wear]'));
   await tab('parts');await tab('dress');await q('[data-accessory] option[value^="saved:"]').first().waitFor({state:'attached'});
   await tap('next');await commit();const doc=await save(),f=doc.features.at(-1);
   assert.equal(f.spec.own.hat.asset.label,'箱の帽子');assert.equal(f.spec.outfit.pack,'bag');
   assert.ok(f.spec.tailStand);assert.ok(f.outputs.length);
   const only={...doc,features:[f]};await fs.writeFile('tmp/pet-coat.forma.json',JSON.stringify(only));await load(only.features);
   console.log('PASS independent library asset, clothes, verified feet contacts and reopen');return;
  }
  await tab('ideas');await pick('keep','face');await by('suggest').click();
  await q('[data-proposal="5"]').waitFor({timeout:145000});assert.equal(await q('[data-proposal]:enabled').count(),6);
  await capture('ideas',q('[data-variants]'));await press(q('[data-proposal="1"]'));
  await tab('portrait');
  const png=await page.evaluate(()=>{
   const c=document.createElement('canvas');c.width=640;c.height=540;const g=c.getContext('2d');
   g.fillStyle='#f0f5f1';g.fillRect(0,0,c.width,c.height);
   const oval=(x,y,a,b,color)=>{g.fillStyle=color;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill();};
   oval(320,258,242,200,'#eba668');oval(218,165,64,61,'#5c4135');oval(417,318,89,74,'#ffdca8');
   for(const x of [226,414])oval(x,248,19,27,'#372621');
   oval(320,306,26,16,'#bf615d');return c.toDataURL().split(',')[1];
  });
  await q('[data-portrait]').setInputFiles({name:'sample.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
  const board=q('[data-portrait-pad]');await board.waitFor();
  const b=await board.boundingBox();
  for(const [x,y] of [[78,258],[562,258],[226,248],[414,248],[320,306]])
   await board.click({position:{x:x*b.width/640,y:y*b.height/540}});
  await q('[data-scan-start]').click();await q('[data-coat-apply]').waitFor();
  assert.ok(await q('[data-spot]').count()>=2);
  await capture('scan',q('[data-scan-start]'));await press(q('[data-coat-apply]'));
  await press(q('[data-look-at=center]'));await capture('spots',q('[data-portrait-pad]'));
  await tap('next');await commit();const doc=await save(),feature=doc.features.at(-1);
  assert.ok(feature.spec.regions.filter(p=>p.coat==='head').length>=2);assert.ok(feature.spec.gaze.glint&&feature.spec.gaze.white);
  const focus=feature.spec.regions.filter(p=>p.coat==='head').sort((a,b)=>a.center[0]-b.center[0]);
  assert.equal(focus[0].ink,1);assert.equal(focus.at(-1).ink,2);assert.ok(feature.outputs.length>=7);
  assert(!JSON.stringify(doc).includes('data:image/png'));await fs.writeFile('tmp/pet-patch.forma.json',JSON.stringify(doc));
  await load(doc.features);console.log('PASS photo markings, real color solids and limited variants');
 }catch(error){await page.screenshot({path:'tmp/pet-failure.png'});console.log(await q('.og-status').allTextContents(),await q('.od-alert').allTextContents());throw error;}
}

async function kitTest({q,tab,tap,act,capture,fetchFile,assert,commit,save,load,ready,page,v,by}){
 const {createHash}=await import('node:crypto');
 const check=(bytes,title)=>{
  const r=binaryStlReport(Buffer.from(bytes));
  for(const k of ['nonmanifold','degenerate','orientation','boundary'])assert.equal(r[k],0,k+' '+title);
  assert.ok(r.volume>0,title);return r;
 };
 const enter=async k=>{await q('[data-outfit="'+k+'"]').click();await ready();};
 await tab('props');await enter('hat:cap');await enter('prop:flower');await tab('kit');
 for(const v of ['hat','ears','tail','prop'])await q('[data-kit-part][value="'+v+'"]').check();
 for(const v of [1,2,3])await q('[data-kit-ink][value="'+v+'"]').check();
 await q('[data-kit-layout]').selectOption('color');
 const expand=async attr=>{const detail=q('[data-'+attr+']');if(!await detail.evaluate(e=>e.open))await detail.locator('summary').click();};
 await expand('individual');await q('[data-fit-id=earL] [data-own-fit]').check();
 await v('earL-pin').fill('2.9');await v('earL-depth').fill('2.95');await v('earL-gap').fill('0.18');
 await capture('fit',v('earL-pin'));await expand('key-trial');
 await q('[data-trial-key]').selectOption('hat');
 await capture('trial',q('[data-key-act=trial]'));
 const t=await fetchFile(q('[data-key-act=trial]'),'D-keys.stl');check(t,'D-keys');
 await q('[data-key-act=trial]:enabled').waitFor();console.log('checked trial');
 await q('[data-trial-n]').selectOption('3');await q('[data-key-act=remember]').click();await ready();
 await expand('individual');assert.equal(+await v('hat-gap').inputValue(),.25);
 await expand('key-trial');
 await q('[data-trial-mat]').selectOption('PLA');assert.ok(await q('[data-key-act=recall]').isDisabled());
 await q('[data-trial-mat]').selectOption('PETG');assert.ok(await q('[data-key-act=recall]').isEnabled());
 await q('[data-key-act=recall]').click();await ready();
 await by('kit:preview').click();
 await Promise.race([q('[data-print-part]').first().waitFor({timeout:300000}),q('.od-alert:not([hidden])').waitFor({timeout:300000}).then(async()=>{throw Error(await q('.od-alert').innerText());})]);
 assert.equal(await q('[data-print-part]').count(),10);assert.equal(await q('[data-kit-color]').count(),4);
 await q('.od-inspect canvas').waitFor();await capture('plates',q('[data-kit-replay]'));
 await q('[data-replay]').click();
 await q('.od-movie canvas').waitFor();assert.equal(await q('[data-impact]').getAttribute('data-blocked'),'false');
 await capture('motion',q('[data-kit-zip]'));
 const inside=await q('[data-impact]').evaluate(e=>{const a=e.getBoundingClientRect(),b=e.closest('.og-view').getBoundingClientRect();return a.bottom<=b.bottom+1&&a.left>=b.left-1&&a.right<=b.right+1&&a.height>0;});
 assert.ok(inside,'再生時の干渉表示が見切れています');
 await q('[data-motion=play]').click();await page.waitForFunction(()=>+document.querySelector('.od-movie input').value>65);
 await q('[data-motion=play]').click();await q('.od-movie select').selectOption('1');
 await q('.od-movie input').fill('550');await capture('half');
 await q('[data-motion=in]').click();assert.equal(await q('.od-movie input').inputValue(),'1000');
 await q('[data-motion=parts]').click();await q('.od-inspect [data-leave]').click();
 const zipped=await fetchFile(q('[data-kit-zip]'),'Cat.zip');
 const files=unzipSync(zipped),decode=k=>new TextDecoder().decode(files[k]);
 const manifest=JSON.parse(decode('Manifest.json'));assert.equal(manifest.plates,4);assert.equal(manifest.parts,10);
 for(const item of manifest.files){
  const b=files[item.file];assert.equal(b.length,item.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),item.sha256);
  if(item.file.endsWith('.stl')){
   check(b,item.file);
   const v=new DataView(b.buffer,b.byteOffset,b.byteLength);
   for(let j=96;j<b.length;j+=50)for(let k=j;k<j+36;k+=12){
    assert.ok(Math.abs(v.getFloat32(k,true))<=86.1&&Math.abs(v.getFloat32(k+4,true))<=86.1);
    assert.ok(v.getFloat32(k+8,true)>=-.01&&v.getFloat32(k+8,true)<=180);
   }
  }
 }
 assert.ok(files['Assembly.png'].length>30000);await fs.writeFile('tmp/pet-assembly.png',files['Assembly.png']);
 assert.equal(decode('Parts.csv').trim().split('\n').length,11);
 const f=JSON.parse(decode('Kit.forma.json')).features[0];
 assert.equal(f.id,f.spec.id);assert.equal(f.spec.kit.layout,'color');
 assert.deepEqual(f.spec.kit.fits.earL,{pin:2.9,depth:2.95,gap:.18});assert.equal(f.spec.kit.fits.hat.gap,.25);
 await tap('next');await commit();const doc=await save();assert.deepEqual(doc.features.at(-1).spec.kit,f.spec.kit);
 await load([f]);console.log('PASS trial, partial fit, motion, CSV, four printable plates, hashes and editable ZIP');
}

async function assembledTest({page,q,by,ready,tab,act,fetchFile,assert,capture,tap,commit,save}){
 await tab('kit');
 await q('[data-kit-part][value=ears]').check();await q('[data-kit-ink][value="1"]').check();
 await q('[data-kit-layout]').selectOption('assembled');
 await act('kit:set');await by('kit:preview').click();
 await q('[data-print-part]').first().waitFor({timeout:240000});
 assert.equal(await q('[data-kit-color]').count(),0);
 await q('.od-inspect [data-replay]').click();await q('.od-movie canvas').waitFor();
 for(const [width,height] of [[875,710],[390,844]]){
  await page.setViewportSize({width,height});await page.waitForTimeout(450);
  await capture('compact'+width);
  const dims=await q('.od-movie').evaluate(e=>{
   const box=e.getBoundingClientRect(),c=e.querySelector('canvas').getBoundingClientRect(),t=e.querySelector('[data-impact]').getBoundingClientRect();
   return [e.scrollWidth-e.clientWidth,c.width,c.height,t.bottom-box.bottom];
  });
  console.log('player dimensions',dims);
  assert.ok(dims[0]<=2&&dims[1]>=190&&dims[2]>180&&dims[3]<=1);
 }
 await page.setViewportSize({width:1450,height:940});await q('.od-movie [data-leave]').click();
 const files=unzipSync(await fetchFile(q('[data-kit-zip]'),'assembled.zip'));
 assert.equal(Object.keys(files).filter(k=>k.endsWith('.stl')).length,2);
 const kit=JSON.parse(new TextDecoder().decode(files['Kit.forma.json'])).features[0];
 assert.equal(kit.spec.kit.layout,'color');assert.ok(kit.analysis.organic.packing.byColor);
 assert.equal(await q('[data-kit-layout]').inputValue(),'assembled');
 await tap('next');await commit();
 const original=(await save()).features.at(-1);
 assert.equal(original.spec.kit.layout,'assembled');assert.ok(!original.analysis.organic.packing);
 console.log('PASS mounted layout and compact replay, independent print export');
}
