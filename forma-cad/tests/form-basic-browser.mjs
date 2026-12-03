import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {chromium} from 'playwright';

const browser = await chromium.launch({channel: 'msedge', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
try {
  const page = await browser.newPage({viewport: {width: 1440, height: 960}, acceptDownloads: true});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('dialog', dialog => dialog.accept(dialog.defaultValue()));
  await page.addInitScript(() => Object.defineProperty(window, 'showSaveFilePicker', {value: undefined, configurable: true}));
  await page.goto(process.env.FORMA_TEST_URL || 'http://127.0.0.1:5188/');
  const el = key => page.locator('#form-' + key);
  const ready = () => page.waitForFunction(() => !document.querySelector('#form-apply').disabled, null, {timeout: 30000});
  const starter = key => page.locator('[data-form-starter="' + key + '"]');
  async function save() {
    const wait = page.waitForEvent('download');
    await page.locator('#save').click();
    return JSON.parse(await fs.readFile(await (await wait).path(), 'utf8'));
  }
  async function editMiddleWidth(width) {
    await el('section-buttons').getByRole('button', {name: '中段 1', exact: true}).click();
    await el('width').fill(String(width));
    await el('width').press('Enter');
    await ready();
  }
  await page.locator('#form-tool').click();
  await el('dialog').waitFor();
  assert.equal(await el('basic-mode').getAttribute('aria-pressed'), 'true');
  assert(await el('orientation').isHidden());
  await ready();
  await starter('cylinder').click(); await ready();
  const cylinderWidth = await el('width').inputValue();
  assert.equal(await starter('cylinder').getAttribute('aria-pressed'), 'true');
  await starter('tapered').click(); await ready();
  await el('section-buttons').getByRole('button', {name: '上端'}).click();
  assert.notEqual(await el('width').inputValue(), cylinderWidth);
  await el('undo').click(); await ready();
  assert.equal(await starter('cylinder').getAttribute('aria-pressed'), 'true');
  await el('section-buttons').getByRole('button', {name: '上端'}).click();
  assert.equal(await el('section').inputValue(), '3');
  assert.equal(await page.locator('.form-control-point:visible').count(), 8);
  assert.equal(await page.locator('.form-control-point:visible:not([data-section="3"])').count(), 0);
  await editMiddleWidth(47);
  await el('undo').click(); await ready();
  assert.equal(await el('width').inputValue(), cylinderWidth);
  await el('redo').click(); await ready();
  assert.equal(Number(await el('width').inputValue()), 47);
  await el('height').fill('0');
  assert(await el('apply').isDisabled());
  assert(await el('size-note').innerText());
  await el('height').fill('30'); await el('height').press('Enter'); await ready();
  await el('advanced-mode').click();
  assert(await el('guides').isVisible());
  assert.equal(await el('section').inputValue(), '1');
  await el('basic-mode').click();
  assert.equal(Number(await el('height').inputValue()), 30);
  await page.locator('[data-form-view=top]').click();
  const handle = page.locator('.form-control-point[data-section="1"][data-point="0"]');
  const handleBox = await handle.boundingBox();
  const hx = handleBox.x + handleBox.width / 2, hy = handleBox.y + handleBox.height / 2;
  await page.mouse.move(hx, hy); await page.mouse.down();
  await page.mouse.move(hx + 18, hy - 6, {steps: 4}); await page.mouse.up();
  await page.waitForFunction(() => Number(document.querySelector('#form-width').value) > 47.1);
  await el('undo').click(); await ready();
  assert.equal(Number(await el('width').inputValue()), 47);
  await el('apply').click(); await el('dialog').waitFor({state: 'hidden'});
  await page.waitForFunction(() => document.querySelector('#body-count').textContent === '1');
  const saved = await save();
  const feature = saved.features.find(f => f.spec?.type === 'form');
  assert(feature && feature.spec.form.rings.length === 4);
  const middle = feature.spec.form.rings[1].points;
  assert(Math.abs(middle[0][0] - middle[4][0] - 47) < 0.01);

  await page.locator('#file').setInputFiles({name: 'フォーム再編集.forma.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(saved))});
  await page.locator('#project-preview-open').click();
  await page.locator('#project-load-preview').waitFor({state: 'hidden'});
  await page.locator('#features').getByText('フォーム', {exact: false}).first().click();
  await el('dialog').waitFor(); await ready();
  assert(await el('starters').isHidden());
  assert.equal(await el('apply').textContent(), '変更を適用');
  assert.equal(Number(await el('width').inputValue()), 47);
  await page.setViewportSize({width: 390, height: 844});
  const box = await el('dialog').boundingBox();
  assert(box.y >= 400 && box.y + box.height <= 845, 'mobile panel leaves canvas space');
  const mobileCanvas = await page.locator('#canvas-host').boundingBox();
  assert(mobileCanvas.y + mobileCanvas.height <= box.y + 1, 'editing sheet reserves its own space below the canvas');
  assert(await page.locator('.form-control-point:visible').evaluateAll(points => points.some(point => {
    const b = point.getBoundingClientRect();
    return document.elementFromPoint(b.x + b.width/2, b.y + b.height/2) === point;
  })), 'at least one control point is directly reachable with the mobile panel open');
  const apply = await el('apply').boundingBox();
  assert(apply && apply.y + apply.height <= 845, 'finish action remains on screen');
  await el('fold').click(); assert(await el('work-body').isHidden());
  await el('fold').click(); await el('work-body').waitFor();
  await editMiddleWidth(53);
  await el('cancel').click();
  await page.setViewportSize({width: 1440, height: 960});
  assert.deepEqual((await save()).features.map(f => f.spec), saved.features.map(f => f.spec));
  assert.deepEqual(errors, []);
  console.log('PASS basic forms: all starters, section handles, live dimensions, validation, history, solid, reload, cancel and mobile');
} finally {
  await browser.close();
}
