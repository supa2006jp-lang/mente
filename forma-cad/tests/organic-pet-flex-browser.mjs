import {unzipSync} from 'three/addons/libs/fflate.module.js';
import {binaryStlReport} from './stl-topology.mjs';
import {differences} from '../src/organic-kit-record.js';

export async function flexUI(t){
 const {assert,page,q,tab,act,press,pick,by,fetchFile,capture,tap,commit,load}=t;
 if(process.argv.includes('--pet-retouch'))return (await import('./organic-pet-retouch-browser.mjs')).retouchUI(t);
 if(process.argv.includes('--pet-texture'))return (await import('./organic-pet-texture-browser.mjs')).textureUI(t);
 const quad=process.argv.includes('--quad');
 if(process.env.PET_REPORT){
  page.on('console',m=>{if(m.text().startsWith('phase '))console.log(m.text())});
  await page.evaluate(()=>{
   let prior;
   setInterval(()=>{
    const t=['[data-impact]','[data-kit-result]>p','[data-kit-balance]>p','[data-swap-note]','.og-status','.od-alert'].map(sel=>document.querySelector(sel)?.textContent).join(' / ');
    if(prior!==t){prior=t;console.log('phase '+t);}
   },1200);
  });
 }
 if(quad){
  await tab('posture');await act('walk:stand');
 }else{
  await tab('props');await press(q('[data-outfit="hat:cap"]'));await press(q('[data-outfit="prop:flower"]'));
  await q('[data-slide=gripAngle]').fill('-25');await t.ready();
 }
 await tab('dress');await pick('shirt','vest');await pick('fabric','folds');await pick('pack','bag');
 await tab('kit');
 for(const name of (quad?['shirt','pack','face']:['shirt','face','pack','hat','prop']))await q('[data-kit-part][value='+name+']').check();
 await q('[data-kit-moving]').selectOption(quad?'full':'all');
 if(quad)assert.ok(await q('[data-kit-part][value=tail]').isDisabled());
 await q('[data-kit-layout]').selectOption('color');
 const verify=async()=>{
  await Promise.race([q('[data-print-part]').first().waitFor({timeout:320000}),q('.od-alert:not([hidden])').waitFor({timeout:320000}).then(async()=>{throw Error(await q('.od-alert').innerText());})]);
  assert.equal(await q('[data-print-part]').count(),quad?19:10);
 };
 const check=(bytes,n)=>{
  const files=unzipSync(bytes),read=f=>JSON.parse(new TextDecoder().decode(files[f]));
  assert.equal(read('Manifest.json').parts,n);
  for(const [k,b] of Object.entries(files))if(k.endsWith('.stl')){
   const r=binaryStlReport(b);assert.ok(r.volume>0,k);
   for(const prop of ['nonmanifold','boundary','orientation','degenerate'])assert.equal(r[prop],0,k+' '+prop);
  }
  return read;
 };
 const poll=async(node,re,time=300000)=>{
  await page.waitForFunction(([selector,source])=>new RegExp(source).test(document.querySelector(selector)?.textContent||''),['#organic-dialog '+node,re.source],{timeout:time});
 };
 await act('kit:set');await by('kit:preview').click();await verify();
 await q('.od-inspect [data-leave]').click();await q('[data-test-limbs]').click();
 await q('[data-pet-joint]').waitFor();assert.equal(await q('[data-pet-joint] option').count(),quad?14:4);
 if(quad){
  await q('[data-pet-joint]').selectOption('elbowL');await q('[data-bend-value]').fill('18');
  await q('[data-pet-joint]').selectOption('tailJoint');await q('[data-bend-value]').fill('12');
  await page.waitForTimeout(450);await capture('flex-pose');
  await q('.od-movie [data-rest]').click();
 }else{
  await q('[data-pet-joint]').selectOption('shoulderR');await q('[data-bend-axis]').selectOption('1');
  await q('[data-bend-value]').fill('25');
  await q('[data-trim-garment]').waitFor();await capture('trim-before');
  await q('[data-trim-garment]').click();
  await poll('[data-impact]',/調整し、同じ|調整できません|まだ接触/);
  console.log('trim',await q('[data-impact]').textContent());
  assert.match(await q('[data-impact]').textContent(),/再検査しました。0°から1°刻みで25段階/);
  assert.ok(await q('[data-path-hit]').isHidden());
  assert.equal(await q('[data-bend-value]').inputValue(),'25');assert.ok(await q('[data-trim-garment]').isHidden());
  await capture('trim-after');
 }
 await q('.od-joint-test [data-leave]').click();
 await q('[data-kit-balance] summary').click();
 await q('[data-stability] svg').waitFor();await capture(quad?'quad-balance':'dress-balance',q('[data-kit-balance]'));
 const initial=await q('[data-stability]').textContent();console.log('balance',initial);
 await q('[data-fit-feet]').click();
 await poll('[data-kit-balance]',/調整前|維持しました|中止しました|変更していません|つながりません|時間内に終わりませんでした/);
 const msg=await q('[data-kit-balance]').textContent();console.log('adjust',msg);
 assert.match(msg,/調整前/);await verify();
 await capture(quad?'quad-safe':'dress-safe',q('[data-kit-balance]'));
 await q('[data-kit-finish]').click();await q('.od-inspect canvas').waitFor();
 await capture(quad?'flex-finish':'trim-finish',q('[data-kit-zip]'));await q('.od-inspect [data-leave]').click();
 const full=check(await fetchFile(q('[data-kit-zip]'),quad?'Flex14.zip':'TrimKit.zip'),quad?19:10);
 const record=full('Fit.json'),doc=full('Kit.forma.json');
 assert.equal(record.parts.filter(a=>a.ball).length,quad?14:4);assert.ok(doc.features[0].spec.kit.stance);
 if(!quad)assert.ok(doc.features[0].spec.kit.reliefs.length);
 if(quad){
  await q('[data-kit-replay]').click();await q('.od-movie canvas').waitFor();await capture('flex-layout');
  await q('.od-movie [data-leave]').click();
 }
 const select=q('[data-progress-part=face]');
 await q('[data-progress-kit] summary').click();
 assert.equal(await select.inputValue(),'todo');
 await q('[data-mark-done]').click();assert.equal(await select.inputValue(),'printed');
 await select.selectOption('failed');await q('[data-pick=failed]').click();
 await capture('piece-log',q('[data-retry-print]'));
 const retry=check(await fetchFile(q('[data-retry-print]'),quad?'FlexRetry.zip':'TrayRetry.zip'),1);
 assert.equal(retry('Progress.json').parts.find(p=>p.key==='face').status,'failed');
 await select.selectOption('printed');
 await q('[data-load-state]').setInputFiles({name:'Progress.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(retry('Progress.json')))});
 await poll('[data-progress-kit]',/進捗を復元/);assert.equal(await select.inputValue(),'failed');
 await q('[data-lock-body]').click();await q('.od-freeze canvas').waitFor();
 await q('[data-swap-style=face]').selectOption('angry');await q('[data-swap-style=shirt]').selectOption('pouch');
 await q('[data-swap-try]').click();
 await page.waitForFunction(()=>document.querySelector('[data-swap-try]')?.getAttribute('aria-busy')!=='true',null,{timeout:320000});
 console.log('lock',await q('[data-swap-note]').textContent());
 assert.ok(await q('[data-swap-zip]').isEnabled());
 assert.ok(await q('.od-freeze .od-side-controls').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
 await capture('locked-kit');await page.setViewportSize({width:390,height:844});await page.waitForTimeout(400);
 await capture('locked-mobile');await page.setViewportSize({width:1540,height:970});
 const locked=check(await fetchFile(q('[data-swap-zip]'),quad?'FlexSwap.zip':'TraySwap.zip'),quad?3:2);
 const diff=differences(record,locked('Fit.json'));
 assert.ok(diff.bodySame&&!diff.mounts.length);
 assert.deepEqual(diff.changed.map(p=>p.key).sort(),quad?['face','flankL','flankR']:['face','shirt']);
 await q('.od-freeze [data-leave]').click();await tap('next');await commit();await load(doc.features);
 console.log('PASS: motion, balance, preserved body, custom print selection',quad?'14 joints':'trim');
}
