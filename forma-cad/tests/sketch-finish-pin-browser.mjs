import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {chromium} from 'playwright';

const browser = await chromium.launch({
  channel: 'msedge', headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
try {
  const page = await browser.newPage({viewport: {width: 1366, height: 900}, reducedMotion: 'reduce', acceptDownloads: true});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('dialog', dialog => dialog.accept(dialog.defaultValue()));
  await page.addInitScript(() => Object.defineProperty(window, 'showSaveFilePicker', {value: undefined, configurable: true}));
  await page.goto(process.env.FORMA_TEST_URL || 'http://127.0.0.1:5227/');
  const rail = page.locator('.top-menu-rail[data-rail=sketch]');
  const scroller = rail.locator('.top-menu-sketch-scroll');
  const finish = rail.locator('#finish-sketch-tool');
  const next = rail.locator('[data-page=next]');
  const previous = rail.locator('[data-page=previous]');
  const mode = page.locator('#workspace-mode');
  const frame = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  async function resize(width) {
    await page.setViewportSize({width, height: 900});
    await frame();
  }
  async function pin() {
    const {left, right, gap, hitsButton} = await finish.evaluate(button => {
      const box = button.getBoundingClientRect();
      const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
      return {left: box.left, right: box.right, gap: button.closest('nav').getBoundingClientRect().right - box.right,
        hitsButton: button.contains(hit)};
    });
    assert(left >= 0 && right <= page.viewportSize().width + 1 && gap >= 0 && gap <= 12, 'button is at the right edge');
    assert(hitsButton, 'button is clickable at ' + page.viewportSize().width + 'px');
    return left;
  }
  async function finishAndCheck() {
    await finish.click();
    await finish.waitFor({state: 'hidden'});
    assert.equal(await mode.textContent(), 'ソリッド');
    assert.equal(await page.locator('#feature-count').textContent(), '1');
  }
  async function saveSketch() {
    const download = page.waitForEvent('download');
    await page.locator('#save').click();
    return JSON.parse(await fs.readFile(await (await download).path(), 'utf8')).features;
  }
  await scroller.waitFor();
  assert.equal(await page.locator('#finish-sketch-tool').count(), 1);
  assert(await finish.isHidden());
  await page.locator('#new-line').click();
  await finish.waitFor();
  const canvas = await page.locator('#canvas-host canvas').first().boundingBox();
  await page.mouse.click(canvas.x + canvas.width * 0.38, canvas.y + canvas.height * 0.56);
  await page.mouse.click(canvas.x + canvas.width * 0.54, canvas.y + canvas.height * 0.63);
  await page.waitForFunction(() => document.querySelector('#feature-count').textContent === '1');
  let overflowWidths = 0;
  for (const width of [2600, 1920, 1366, 768, 390, 320]) {
    await resize(width);
    await scroller.evaluate(el => { el.scrollLeft = 0; });
    await frame();
    const left = await pin();
    assert.equal(await mode.textContent(), 'スケッチ');
    if (await next.isVisible()) {
      overflowWidths++;
      assert.equal(await next.getAttribute('aria-controls'), await scroller.getAttribute('id'));
      assert(await previous.isDisabled());
      const arrowBox = await next.boundingBox();
      assert(arrowBox.x + arrowBox.width <= left + 1);
      await next.click();
      await page.waitForFunction(() => document.querySelector('.top-menu-sketch-scroll').scrollLeft > 0);
      assert(Math.abs(await pin() - left) <= 1);
      await scroller.evaluate(el => { el.scrollLeft = el.scrollWidth; });
      await frame();
      assert(await next.isDisabled());
      assert(Math.abs(await pin() - left) <= 1);
      await previous.click();
      await frame();
      assert(Math.abs(await pin() - left) <= 1);
    } else {
      assert(await scroller.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
    }
  }
  assert(overflowWidths > 1 && overflowWidths < 6, 'covers both scrolling and fully fitting toolbars');
  const drawingWidth = await scroller.evaluate(el => el.clientWidth);
  await finishAndCheck();
  await frame();
  assert(await scroller.evaluate(el => el.clientWidth) > drawingWidth, 'idle tools regain the button space');
  await resize(1366);
  const saved = await saveSketch();
  assert.equal(saved.length, 1);
  assert.equal(saved[0].kind, 'sketch');
  await page.locator('#sketches [data-sketch-group] .row-label').first().click();
  await finish.waitFor();
  await pin();
  await finish.focus();
  await finish.press('Enter');
  await finish.waitFor({state: 'hidden'});
  assert.equal(await mode.textContent(), 'ソリッド');
  assert.deepEqual(await saveSketch(), saved);

  await page.locator('#new-line').click();
  await finish.waitFor();
  await page.keyboard.press('Alt+f');
  await page.locator('body.forma-focus').waitFor();
  await frame();
  await pin();
  await finishAndCheck();
  assert(await rail.isHidden());
  assert.deepEqual(errors, []);
  console.log('PASS sketch finish: 6 viewport widths, paging, touch-width click, keyboard, focus mode and saved geometry');
} finally {
  await browser.close();
}
