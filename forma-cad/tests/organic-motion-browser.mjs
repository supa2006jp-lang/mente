// node tests/organic-browser.mjs --pet-flex --quad --plant --motion --sample
import {unzipSync,strFromU8} from 'three/addons/libs/fflate.module.js';

export async function motionUI({x,assert,page,capture,fetchFile}){
 const open=key=>x('[data-tools='+key+']').click();
 const close=()=>x('[data-hide-tools]').click();
 const recall=async()=>{await open('store');await x('[data-recall-pose]').click();};
 const select=x('[data-pet-joint]'),value=x('[data-bend-value]');
 await open('load');
 const row=x('[data-load=neck]'),knee=x('[data-load=kneeL]');
 await row.click();assert.equal(await select.inputValue(),'neck');
 assert.equal(await row.getAttribute('aria-pressed'),'true');
 assert.match(await row.innerText(),/未測定/);
 await x('.om-meter summary').click();
 await x('[data-test-mm]').fill('30');await x('[data-test-grams]').fill('10');await x('[data-convert]').click();
 assert.ok(Math.abs(+await x('[data-limit]').inputValue()-2.941995)<1e-6);
 await x('.om-meter summary').click();
 for(const [ratio,msg] of [[.7,/保持を超過/],[1.2,/余裕小/],[2,/余裕あり/],[0,/未測定/]]){
  await x('[data-limit]').fill(ratio?String((+await row.locator('b').innerText())*ratio):'');
  await x('[data-load-set]').click();assert.match(await row.innerText(),msg);
  assert.match(await knee.innerText(),/未測定/);
 }
 await close();
 await open('pins');
 const keys=await x('[data-pin]:checked').evaluateAll(ns=>ns.map(n=>n.dataset.pin));
 assert.equal(keys.length,4);
 for(const k of keys)if(k!=='frontAnkleR')await x('[data-pin="'+k+'"]').uncheck();
 assert.equal(await x('[data-pin]:checked').count(),1);
 await select.selectOption('frontAnkleR');assert.ok(await value.isDisabled());
 await x('[data-lower]').fill('1.2');assert.equal(+await x('[data-lower]').inputValue(),1.2);
 await close();await x('[data-mirror-pose]').click();await open('pins');
 assert.equal(await select.inputValue(),'frontAnkleL');assert.ok(await x('[data-pin=frontAnkleL]').isChecked());
 await close();await recall();
 await x('[data-mirror-pose]').click();
 await open('movie');
 const check=x('[data-check-travel]');
 await check.click();await x('[data-cancel-travel]').click();
 assert.match(await x('[data-scan-note]').innerText(),/中止/);
 await check.click();
 await page.waitForFunction(()=>document.querySelector('.od-joint-test [data-cancel-travel]').hidden,null,{timeout:200000});
 assert.ok(await x('[data-show-player]').isVisible(),await x('[data-scan-note]').innerText());
 assert.ok(await value.isDisabled());
 if(await x('[data-play]').textContent()==='一時停止')await x('[data-play]').click();
 await x('[data-time]').fill('0.5');
 assert.match(await x('[data-between]').innerText(),/50%/);
 await capture('motion');
 await x('[data-take-frame]').click();
 // The selected knee is still constrained by the original foot lock.
 // A free joint should accept edits as soon as the player closes.
 assert.ok(await select.isEnabled());
 assert.equal(await x('[data-hold-feet]').getAttribute('aria-pressed'),'true');
 await select.selectOption('kneeL');assert.ok(await value.isDisabled());
 await select.selectOption('neck');assert.ok(await value.isEnabled());
 await recall();await open('print');
 await x('[data-retain=all]').click();assert.equal(await x('[data-keep-joint]:checked').count(),14);
 await x('[data-retain=neck]').click();assert.equal(await x('[data-retain=neck]').getAttribute('aria-pressed'),'true');assert.equal(await x('[data-keep-joint]:checked').count(),1);
 await x('[data-ink-summary]').click();await x('[data-unit-color=main]').selectOption('2');
 await x('[data-default-colors]').click();
 assert.ok(await x('[data-ink-rows] select').first().evaluate(s=>s.offsetWidth<=s.parentElement.offsetWidth/2));
 const expected=await x('[data-swatches] input').evaluateAll(ns=>ns.map(n=>n.value.toUpperCase()));
 await x('[data-ink-summary]').click();
 const files=unzipSync(await fetchFile(x('[data-output="3mf"]'),'Neck.3mf'));
 const model=strFromU8(files['3D/3dmodel.model']),profile=JSON.parse(strFromU8(files['Metadata/project_settings.config']));
 assert.equal((model.match(/<item\s/g)||[]).length,2);
 assert.match(model,/paint_color/);assert.match(profile.printer_settings_id,/A1 mini/);
 assert.deepEqual(profile.filament_colour,expected);
 await close();console.log('PASS pose anchors, load, mirror, cancel, replay, capture and neck-only 3MF');
}
