import fs from 'node:fs/promises';

export async function plantUI({q,assert,page,capture,commit,save,load,fetchFile,tap}){
 const x=s=>q('.od-joint-test '+s);
 const knee=x('[data-pet-joint]'),axis=x('[data-bend-axis]'),angle=x('[data-bend-value]');
 await knee.selectOption('neck');
 for(const [i,n] of [8,5,-4].entries()){await axis.selectOption(String(i));await angle.fill(String(n));}
 await x('[data-hold-feet]').click();await x('[data-hips]').waitFor();
 assert.equal(await x('[data-reach]:visible').count(),0);
 await x('[data-hips]').press('ArrowDown');assert.equal(await x('[data-lower]').inputValue(),'0.1');
 await x('[data-auto-stop]').check();
 await x('[data-lower]').fill('5');
 await page.waitForFunction(()=>document.querySelector('.od-joint-test')?.dataset.checking==='false',null,{timeout:90000});
 const blocked=await x('[data-impact]').innerText();
 console.log('stop',blocked,await x('[data-height]').innerText());
 assert.match(blocked,/接触直前/);await capture('plant-stop');
 assert.ok(+await x('[data-lower]').inputValue()>0&&+await x('[data-lower]').inputValue()<5);
 await x('[data-auto-stop]').uncheck();
 await x('[data-lower]').fill('1');
 await knee.selectOption('kneeL');assert.ok(Math.abs(+await angle.inputValue())<1e-5);
 await axis.selectOption('0');assert.ok(+await angle.inputValue()<-10);assert.ok(await angle.isDisabled());
 await x('[data-tools=store]').click();await x('[data-pose-name]').fill('足裏固定と首の3軸');
 await x('[data-store-pose]').click();await x('[data-hide-tools]').click();
 await x('[data-rest]').click();await x('[data-tools=store]').click();
 await x('[data-recall-pose]').click();
 assert.equal(await x('[data-lower]').inputValue(),'1');
 await knee.selectOption('neck');
 for(const [i,n] of [8,5,-4].entries()){await axis.selectOption(String(i));assert.equal(+await angle.inputValue(),n);}
 await x('[data-tools=mass]').click();
 const total=()=>x('[data-mass-note]').innerText(),summary=()=>x('[data-current-summary]').innerText();
 const before=await total(),m=await summary();
 await x('[data-mass=fill]').fill('15');assert.notEqual(await total(),before);
 await x('[data-hide-tools]').click();assert.equal(await summary(),m);
 await x('[data-tools=mass]').click();assert.equal(await total(),before);
 await x('[data-mass=fill]').fill('15');
 await x('[data-mass-part]').selectOption('1');await x('[data-mass=partFill]').fill('65');
 await x('[data-mass=grams]').fill('18.5');await x('[data-mass-save]').click();
 assert.match(await total(),/実測 1 部品/);assert.notEqual(await summary(),m);
 await capture('plant-mass');
 const sample=process.argv.includes('--sample');
 if(sample){
  await x('[data-mass=grams]').fill('');await x('[data-mass=partFill]').fill('10');
  await x('[data-mass-save]').click();
  assert.match(await total(),/実測 0 部品/);assert.match(await summary(),/接地範囲内/);
  await capture('plant-light');
 }
 await x('[data-hide-tools]').click();
 await x('[data-tools=store]').click();await capture('plant-store');await x('[data-hide-tools]').click();
 await capture('plant-pose');
 if(process.argv.includes('--statue')){
  const buffer=await fetchFile(x('[data-statue]'),'Fixed.stl');
  assert.ok(buffer.length>200000);
 }
 if(process.argv.includes('--pose-tools'))await (await import('./organic-pose-tools-browser.mjs')).poseToolsUI({x,assert,page,capture});
 if(process.argv.includes('--motion'))await (await import('./organic-motion-browser.mjs')).motionUI({x,assert,page,capture,fetchFile});
 await x('[data-leave]').click();
 await q('[data-kit-balance]>summary').click();
 assert.match(await q('[data-stability]').innerText(),sample?/実測 0 部品/:/実測 1 部品/);
 const toggle=q('[data-weights]>summary'),chart=q('[data-stability]');
 const saved=await chart.innerText();
 await toggle.click();
 await q('[data-weights] [data-mass=fill]').fill('45');
 assert.notEqual(await chart.innerText(),saved);
 await toggle.click();await page.waitForFunction(v=>document.querySelector('[data-stability]').innerText===v,saved);
 await tap('next');await commit();const doc=await save(),shape=doc.features.at(-1).spec;
 assert.deepEqual(shape.jointPoses[0].angles.neck,[8,5,-4]);assert.equal(shape.jointPoses[0].lower,1);
 assert.equal(shape.partWeights.rows[0].grams,sample?undefined:18.5);assert.equal(shape.partWeights.fill,15);
 await fs.writeFile('tmp/plant.forma.json',JSON.stringify(doc));
 await load(doc.features);
 console.log('PASS foot lock, stop, pose, weight, save, reopen');
}
