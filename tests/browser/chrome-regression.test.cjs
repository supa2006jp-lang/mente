'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

const root = path.resolve(__dirname, '..', '..');
const mime = {
    '.css': 'text/css', '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json',
    '.mjs': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg', '.woff': 'font/woff', '.woff2': 'font/woff2', '.wasm': 'application/wasm',
    '.gz': 'application/gzip'
};

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function until(check, label, timeoutMs = 30000) {
    const deadline = Date.now() + timeoutMs;
    let lastError;
    while (Date.now() < deadline) {
        try {
            const value = await check();
            if (value) return value;
        } catch (error) {
            lastError = error;
        }
        await sleep(100);
    }
    throw new Error(`Timed out waiting for ${label}${lastError ? `: ${lastError.message}` : ''}`);
}

function findChrome() {
    const candidates = [
        process.env.CHROME_BIN,
        process.platform === 'win32' && path.join(process.env.PROGRAMFILES || 'C:\\Program Files', 'Google', 'Chrome', 'Application', 'chrome.exe'),
        process.platform === 'win32' && path.join(process.env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)', 'Google', 'Chrome', 'Application', 'chrome.exe'),
        process.platform === 'linux' && '/usr/bin/google-chrome',
        process.platform === 'linux' && '/usr/bin/google-chrome-stable',
        process.platform === 'darwin' && '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
    ].filter(Boolean);
    const chrome = candidates.find(candidate => fs.existsSync(candidate));
    if (!chrome) throw new Error('Google Chrome が見つかりません。CHROME_BIN を設定してください。');
    return chrome;
}

function startServer(options = {}) {
    const server = http.createServer((request, response) => {
        let pathname;
        try { pathname = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname); }
        catch { response.writeHead(400).end(); return; }
        const file = path.resolve(root, `.${pathname === '/' ? '/index.html' : pathname}`);
        if (file !== path.join(root, 'index.html') && !file.startsWith(root + path.sep)) {
            response.writeHead(403).end();
            return;
        }
        fs.stat(file, (error, stat) => {
            if (error || !stat.isFile()) { response.writeHead(404).end(); return; }
            if (options.updateBuilds && ['index.html', 'service-worker.js'].includes(path.basename(file))) {
                let text = fs.readFileSync(file, 'utf8');
                text = text.replace(/(name="maintenance-build" content=")[^"]+/, '$1' + server.fixtureBuild)
                    .replace(/const APP_BUILD = '[^']+'/, `const APP_BUILD = '${server.fixtureBuild}'`)
                    .replace(/app-boot\.js\?v=[\w-]+/g, 'app-boot.js?v=' + server.fixtureBuild);
                response.writeHead(200, { 'Content-Type': mime[path.extname(file)], 'Cache-Control': 'no-store' }); response.end(text); return;
            }
            response.writeHead(200, { 'Content-Type': mime[path.extname(file).toLowerCase()] || 'application/octet-stream' });
            fs.createReadStream(file).pipe(response);
        });
    });
    server.fixtureBuild = 'test-old';
    return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server)));
}

class DevToolsPage {
    constructor(socket) {
        this.socket = socket;
        this.pending = new Map();
        this.nextId = 1;
        socket.addEventListener('message', event => {
            const message = JSON.parse(String(event.data));
            if (!message.id) return;
            const waiter = this.pending.get(message.id);
            if (!waiter) return;
            this.pending.delete(message.id);
            clearTimeout(waiter.timer);
            if (message.error) waiter.reject(new Error(message.error.message));
            else waiter.resolve(message.result || {});
        });
    }

    send(method, params = {}, timeoutMs = 15000) {
        const id = this.nextId++;
        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => {
                this.pending.delete(id);
                reject(new Error(`Chrome command timed out: ${method}`));
            }, timeoutMs);
            this.pending.set(id, { resolve, reject, timer });
            this.socket.send(JSON.stringify({ id, method, params }));
        });
    }

    async evaluate(expression, timeoutMs = 60000) {
        const response = await this.send('Runtime.evaluate', {
            expression, awaitPromise: true, returnByValue: true
        }, timeoutMs);
        if (response.exceptionDetails) {
            const description = response.exceptionDetails.exception?.description || response.exceptionDetails.text;
            throw new Error(description || 'Chrome page evaluation failed');
        }
        return response.result?.value;
    }

    waitFor(expression, label, timeoutMs = 60000) {
        return until(() => this.evaluate(expression), label, timeoutMs);
    }
}

async function reloadApp(page, label) {
    const previousOrigin = await page.evaluate('performance.timeOrigin');
    await page.send('Page.reload');
    await page.waitFor(`performance.timeOrigin !== ${previousOrigin} && Boolean(window.app && window.store?.data)`, label);
}

async function launchHarness(options = {}) {
    const server = await startServer(options);
    const origin = `http://127.0.0.1:${server.address().port}`;
    const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'maintenance-chrome-regression-'));
    const chrome = spawn(findChrome(), [
        '--headless=new', '--disable-gpu', '--no-sandbox', '--disable-extensions',
        '--disable-background-networking', '--no-first-run', '--no-default-browser-check',
        '--remote-debugging-port=0', `--user-data-dir=${profile}`, origin
    ], { stdio: ['ignore', 'ignore', 'pipe'] });
    let chromeStderr = '';
    chrome.stderr.on('data', chunk => { chromeStderr = (chromeStderr + chunk.toString()).slice(-4000); });
    let phase = 'Chrome launch';
    try {
        const portFile = path.join(profile, 'DevToolsActivePort');
        const port = await until(() => fs.existsSync(portFile) && Number(fs.readFileSync(portFile, 'utf8').split(/\r?\n/)[0]), 'Chrome debugging port');
        phase = 'target discovery';
        const target = await until(async () => {
            const response = await fetch(`http://127.0.0.1:${port}/json/list`);
            return (await response.json()).find(item => item.type === 'page' && item.url.startsWith(origin));
        }, 'Chrome app tab');
        const socket = new WebSocket(target.webSocketDebuggerUrl);
        await new Promise((resolve, reject) => {
            socket.addEventListener('open', resolve, { once: true });
            socket.addEventListener('error', reject, { once: true });
        });
        const page = new DevToolsPage(socket);
        phase = 'page initialization';
        await page.send('Page.enable');
        await page.send('Runtime.enable');
        phase = 'app startup';
        await page.waitFor('Boolean(window.app && window.store?.data)', 'app startup');
        phase = 'authorized reload';
        await page.evaluate("sessionStorage.setItem('is_authorized', 'true')");
        await reloadApp(page, 'authorized app startup');
        return {
            page, origin,
            deployBuild(build) { server.fixtureBuild = build; },
            async newPage() {
                const response = await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(origin)}`, { method: 'PUT' });
                const target = await response.json();
                const socket = new WebSocket(target.webSocketDebuggerUrl);
                await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
                const other = new DevToolsPage(socket);
                await other.send('Runtime.enable'); await other.send('Page.enable');
                await other.waitFor('Boolean(window.app && window.store?._saveConcurrencyReady)', 'second tab startup');
                other.close = async () => { await fetch(`http://127.0.0.1:${port}/json/close/${target.id}`); socket.close(); };
                return other;
            },
            async close() {
                socket.close();
                chrome.kill();
                await Promise.race([
                    new Promise(resolve => chrome.once('exit', resolve)),
                    sleep(4000)
                ]);
                await new Promise(resolve => server.close(resolve));
                // Only remove the newly created, task-specific profile under the OS temp directory.
                const safePrefix = path.join(os.tmpdir(), 'maintenance-chrome-regression-');
                if (profile.startsWith(safePrefix)) {
                    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 }); }
                    catch (error) { console.warn(`Chrome test profile cleanup: ${error.message}`); }
                }
            }
        };
    } catch (error) {
        chrome.kill();
        await new Promise(resolve => server.close(resolve));
        throw new Error(`${phase}: ${error.message}${chromeStderr ? `\nChrome stderr: ${chromeStderr}` : ''}`);
    }
}

function makeWorkbookFixture(files){let offset=0;const local=[],central=[];for(const [name,text] of Object.entries(files)){const n=Buffer.from(name),data=Buffer.from(text);let crc=0xffffffff;for(const byte of data){crc^=byte;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}crc=(crc^0xffffffff)>>>0;const a=Buffer.alloc(30);a.writeUInt32LE(0x04034b50);a.writeUInt16LE(20,4);a.writeUInt32LE(crc,14);a.writeUInt32LE(data.length,18);a.writeUInt32LE(data.length,22);a.writeUInt16LE(n.length,26);local.push(a,n,data);const c=Buffer.alloc(46);c.writeUInt32LE(0x02014b50);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt32LE(crc,16);c.writeUInt32LE(data.length,20);c.writeUInt32LE(data.length,24);c.writeUInt16LE(n.length,28);c.writeUInt32LE(offset,42);central.push(c,n);offset+=a.length+n.length+data.length;}const end=Buffer.alloc(22),directory=Buffer.concat(central);end.writeUInt32LE(0x06054b50);end.writeUInt16LE(central.length/2,8);end.writeUInt16LE(central.length/2,10);end.writeUInt32LE(directory.length,12);end.writeUInt32LE(offset,16);return Buffer.concat([...local,directory,end]).toString('base64');}

test('real Chrome regression: persistence, restore, offline photos, and save failure', { timeout: 180000 }, async t => {
    const harness = await launchHarness();
    t.after(() => harness.close());
    const { page } = harness;
    await t.test('calendar memo failure keeps the editor open until a successful retry', async () => {
        const result = await page.evaluate(`(async () => {
            app.openCalendarMemoEditor('2026-11-15');
            document.querySelector('.calendar-memo-editor-text').value = '保持するメモ';
            const write = store.writeSaveSnapshot; store.writeSaveSnapshot = async () => { throw Error('memo quota'); };
            await app.saveCalendarMemoEditor('2026-11-15');
            const retained=!!app._calendarMemoEditor && document.querySelector('.calendar-memo-editor-text').value === '保持するメモ';
            store.writeSaveSnapshot=write; await app.saveCalendarMemoEditor('2026-11-15');
            return {retained,closed:!app._calendarMemoEditor,saved:store.activeData.memos['2026-11-15']};
        })()`);
        assert.deepEqual(result,{retained:true,closed:true,saved:'保持するメモ'});
    });

    await t.test('a saved record survives reload and a JSON backup restores it', async () => {
        const marker = `chrome-smoke-${Date.now()}`;
        const saved = await page.evaluate(`(async () => {
            await store.runAtomicSaveBatch(() => {
                store.activeData.tips ||= [];
                store.activeData.tips.push({ id: ${JSON.stringify(marker)}, group: 'テスト', body: '保存確認', attachments: [] });
            });
            window.__browserSmokeBackup = store.exportAsJSON({ optimizeImages: true, mode: 'complete' });
            await store.runAtomicSaveBatch(() => {
                store.activeData.tips.push({ id: 'temporary-to-restore', group: 'テスト', body: '復元で削除', attachments: [] });
            });
            app.getImportPreviewInfo(window.__browserSmokeBackup, 'latest.json');
            return await store.importFromJSON(window.__browserSmokeBackup, { throwOnError: true });
        })()`);
        assert.equal(saved, true);
        await reloadApp(page, 'app reload');
        const result = await page.evaluate(`({
            found: store.activeData.tips?.some(item => item.id === ${JSON.stringify(marker)}),
            removed: !store.activeData.tips?.some(item => item.id === 'temporary-to-restore')
        })`);
        assert.deepEqual(result, { found: true, removed: true });
    });

    await t.test('search and filters stay with their view until the clear button is used', async () => {
        const result = await page.evaluate(`(() => {
            app.switchView('history');
            const search = document.getElementById('global-search');
            const period = document.getElementById('hist-filter-period');
            search.value = 'pump';
            search.dispatchEvent(new Event('input', { bubbles: true }));
            period.value = 'all';
            app.switchView('guides');
            search.value = 'manual';
            search.dispatchEvent(new Event('input', { bubbles: true }));
            app.switchView('history');
            const restored = { query: search.value, period: period.value };
            document.getElementById('view-filter-clear').click();
            const cleared = { query: search.value, period: period.value };
            app.switchView('fiveS');
            return { restored, cleared, disabled: search.disabled, explanation: search.placeholder };
        })()`);
        assert.deepEqual(result.restored, { query: 'pump', period: 'all' });
        assert.deepEqual(result.cleared, { query: '', period: 'last_this_month' });
        assert.equal(result.disabled, true);
        assert.match(result.explanation, /画面内の検索欄/);
    });

    await t.test('the installed app and unused photo modules open while offline', async () => {
        await page.waitFor('Boolean(navigator.serviceWorker?.controller)', 'service worker control');
        await page.evaluate('navigator.serviceWorker.ready.then(() => true)');
        await page.send('Network.enable');
        await page.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
        try {
            await reloadApp(page, 'offline app startup');
            const loaded = await page.evaluate('(async () => { await window.maintenanceLazyFeatures.loadPhotoEffects(); return typeof app.importPhotoManagerFiles === "function" && typeof app.openShiftPhotoCompare === "function"; })()', 90000);
            assert.equal(loaded, true);
        } finally {
            await page.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
        }
    });

    await t.test('image import commits before success and a failed save leaves no new image', async () => {
        const result = await page.evaluate(`(async () => {
            await window.maintenanceLazyFeatures.loadPhotos();
            const firstSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"><rect width="4" height="4" fill="red"/></svg>';
            const secondSvg = firstSvg.replace('red', 'blue');
            const makeFile = (svg, name) => new File([svg], name, { type: 'image/svg+xml' });
            const before = app.getPhotoManagerLibrary().length;
            await app.importPhotoManagerFiles([makeFile(firstSvg, 'smoke-red.svg')]);
            const afterSuccess = app.getPhotoManagerLibrary().length;
            const originalWrite = store.writeSaveSnapshot;
            store.writeSaveSnapshot = async () => { throw new Error('simulated browser save failure'); };
            try { await app.importPhotoManagerFiles([makeFile(secondSvg, 'smoke-blue.svg')]); }
            finally { store.writeSaveSnapshot = originalWrite; }
            return { before, afterSuccess, afterFailure: app.getPhotoManagerLibrary().length };
        })()`, 90000);
        assert.equal(result.afterSuccess, result.before + 1);
        assert.equal(result.afterFailure, result.afterSuccess);
        await reloadApp(page, 'image reload');
        const persisted = await page.evaluate("(async () => { await window.maintenanceLazyFeatures.loadPhotos(); return app.getPhotoManagerLibrary().filter(item => item.name?.startsWith('smoke-')).map(item => item.name); })()");
        assert.deepEqual(persisted, ['smoke-red']);
    });

    await t.test('old unreferenced image Blobs are reclaimed in IndexedDB', async () => {
        const result = await page.evaluate(`(async () => {
            const key = store.DURABLE_IMAGE_MEDIA_PREFIX + 'browser-gc-check-' + Date.now();
            await store.runMediaWriteTransaction(media => media.put({
                blob: new Blob(['image'], { type: 'image/png' }),
                size: 5,
                updatedAt: Date.now() - 31 * 24 * 60 * 60 * 1000
            }, key));
            const preview = await store.cleanupUnusedImageBlobs({ dryRun: true });
            const completed = await store.cleanupUnusedImageBlobs({ dryRun: false });
            const stillPresent = await new Promise((resolve, reject) => {
                const tx = store.db.transaction(store.MEDIA_STORE_NAME, 'readonly');
                const request = tx.objectStore(store.MEDIA_STORE_NAME).get(key);
                request.onsuccess = () => resolve(Boolean(request.result));
                request.onerror = () => reject(request.error);
            });
            return { previewed: preview.eligibleImages >= 1, reclaimed: completed.reclaimedImages >= 1, stillPresent };
        })()`);
        assert.deepEqual(result, { previewed: true, reclaimed: true, stillPresent: false });
    });
});

test('data refinements: measurement, validation, periodic imports, unknown time, Excel and undo', {timeout:180000}, async t=>{
    const h=await launchHarness();t.after(()=>h.close());const {page}=h;
    await page.evaluate(`(async()=>{
        await maintenanceLazyFeatures.loadNotebook();await maintenanceLazyFeatures.loadPhotos();
        await store.runAtomicSaveBatch(()=>{
            store.activeData.machineCategories=['循環'];store.activeData.machines=[{id:'d-machine',name:'データポンプ',model:'D1',lineNo:'1',category:'循環'}];
            store.activeData.tasks=[];store.activeData.history=[];store.activeData.historyImportLogs=[];store.activeData.partStockMovements=[];
            store.activeData.partsMaster=[{name:'オイル',model:'',price:1000,priceRaw:'1000',unit:'kg',stock:5,minStock:0},{name:'既存シール',model:'',price:null,priceRaw:'',unit:'個',stock:10,minStock:0}];
        });app.updateDataLists();
        window.dataImport=async(text,name='data.csv')=>{app.openHistoryImportModal();const d=new DataTransfer();d.items.add(new File([text],name));document.getElementById('hist-csv-upload').files=d.files;const confirm=window.confirm;try{window.confirm=()=>true;await app.processHistoryImportCSV();}finally{window.confirm=confirm;}};
    })()`);
    await t.test('weight import and edit preserve cost and convert stock in the master unit',async()=>{
        const result=await page.evaluate(`(async()=>{
            await dataImport('日付,機械名,作業内容,対応種別,ライン,部品名,部品数量,部品単位,部品単価\\n2026-11-01,データポンプ,オイル交換,突発,1,オイル,2,kg,1000');
            const record=store.activeData.history[0],before={part:record.replacedParts[0],cost:app.calculateHistoryPartCost(record),stock:store.getPartMaster('オイル','').stock};window.weightImportLog=store.activeData.historyImportLogs[0].id;
            app.openHistoryEditForm(record.id);const inputs={quantity:document.querySelector('.p-count').value,price:document.querySelector('.p-price').value,unit:document.querySelector('.p-unit').value};document.getElementById('e-notes').value='内容だけ更新';await app.saveModalData('edit-history');
            const unchanged=store.getPartMaster('オイル','').stock;app.openHistoryEditForm(record.id);document.querySelector('.p-count').value='3000';await app.saveModalData('edit-history');
            return {before,inputs,unchanged,after:store.getPartMaster('オイル','').stock,movement:store.activeData.partStockMovements.at(-1),cost:app.calculateHistoryPartCost(store.activeData.history.find(r=>r.id===record.id))};
        })()`);
        assert.equal(result.before.part.count,2000);assert.equal(result.before.part.unit,'g');assert.equal(result.before.part.price,1);assert.equal(result.before.cost,2000);assert.deepEqual(result.inputs,{quantity:'2000',price:'1',unit:'g'});assert.equal(result.unchanged,5);assert.equal(result.after,4);assert.equal(result.movement.delta,-1);assert.equal(result.movement.unit,'kg');assert.equal(result.cost,3000);
    });
    await t.test('invalid part numbers join row errors and negative form quantities cannot save',async()=>{
        const result=await page.evaluate(`(async()=>{
            const before=store.activeData.history.length;await dataImport('日付,機械名,作業内容,作業時間,部品名,部品数量,部品単位,部品単価\\n2026-02-30,データポンプ,不正確認,bad,シール,12abc,個,-5');
            const dialog=document.querySelector('.history-import-errors');const errors=dialog.textContent;dialog.close();app.closeModal();
            app.openHistoryEditForm(store.activeData.history[0].id);document.querySelector('.p-count').value='-2';const valid=document.getElementById('edit-history-form').checkValidity();await app.saveModalData('edit-history');
            const quantity=store.activeData.history[0].replacedParts[0].count;app.closeModal();return {errors,valid,quantity,unchanged:store.activeData.history.length===before};
        })()`);
        assert.match(result.errors,/日付/);assert.match(result.errors,/作業時間/);assert.match(result.errors,/部品数量/);assert.match(result.errors,/部品単価/);assert.equal(result.valid,false);assert.equal(result.quantity,3000);assert.equal(result.unchanged,true);
    });
    await t.test('periodic classification and unknown duration agree in history, worktime and CSV round trips',async()=>{
        const result=await page.evaluate(`(async()=>{
            await dataImport('日付,機械名,作業内容,対応種別,ライン,作業時間,作業者\\n2026-11-02,データポンプ,未確認点検,定期,1,,田中\\n2026-11-03,データポンプ,ゼロ点検,定期,1,0,田中\\n2026-11-04,データポンプ,定期点検,定期,1,12.5,田中\\n2026-11-05,データポンプ,突発点検,突発,1,10,田中');
            const records=store.activeData.history.filter(r=>r.taskContent?.includes('点検')||r.errorContent==='突発点検');
            app.switchView('worktime');document.getElementById('worktime-filter-period').value='all';app.workTimeGroupBy='worker';app.renderWorkTime('');
            const row=app._workTimeEvidenceContext.results.find(r=>r.name==='田中');const evidence=app.getWorkTimeEvidence(app._workTimeEvidenceContext.history,app._workTimeEvidenceContext.results,'worker',store.getMachines(true));
            app.switchView('history');app.clearCurrentViewSearchAndFilters();document.getElementById('hist-filter-period').value='all';document.getElementById('hist-filter-type').value='periodic';app.renderHistory();
            const table=document.getElementById('view-history').textContent;let csv;const download=app.downloadCSV;try{app.downloadCSV=(name,text)=>csv=text;app.exportHistoryAsCSV();}finally{app.downloadCSV=download;}
            let plan;const review=app.openHistoryImportReview;try{app.openHistoryImportReview=p=>plan=p;await dataImport(csv);}finally{app.openHistoryImportReview=review;app.closeModal();}
            return {types:records.map(r=>app.getHistoryTypeInfo(r).key),times:records.map(r=>r.workTime),row:{pt:row.pt,pc:row.pc,st:row.st,sc:row.sc},unknown:evidence.unknownTimes.length,table,csv,roundtrip:plan.entries.map(e=>({type:app.getHistoryTypeKey(e.record),time:e.record.workTime})),tasks:store.activeData.tasks.length};
        })()`);
        assert.deepEqual(result.types,['periodic','periodic','periodic','sudden']);assert.deepEqual(result.times,[null,0,12.5,10]);assert.deepEqual(result.row,{pt:12.5,pc:3,st:10,sc:1});assert.ok(result.unknown>=1);assert.match(result.table,/未確認点検/);assert.match(result.table,/未入力・要確認/);assert.deepEqual(result.roundtrip.map(r=>r.type),['periodic','periodic','periodic']);assert.deepEqual(result.roundtrip.map(r=>r.time).sort((a,b)=>(a??-1)-(b??-1)),[null,0,12.5]);assert.equal(result.tasks,0);
    });
    await t.test('real Excel bytes convert the selected date column including the 1904 date system',async()=>{
        // Minimal uncompressed ZIP: exercise the actual workbook parser without a runtime spreadsheet dependency.

        const sheet='<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData><row r="1">'+['作業日','実施日','設備名','作業内容','ライン'].map((s,i)=>`<c r="${String.fromCharCode(65+i)}1" t="inlineStr"><is><t>${s}</t></is></c>`).join('')+'</row><row r="7"><c r="A7"><v>44865</v></c><c r="B7"><v>44866</v></c><c r="C7" t="inlineStr"><is><t>データポンプ</t></is></c><c r="D7" t="inlineStr"><is><t>Excel確認</t></is></c><c r="E7"><v>1</v></c></row></sheetData></worksheet>';
        const bytes=makeWorkbookFixture({'xl/workbook.xml':'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><workbookPr date1904="1"/></workbook>','xl/worksheets/sheet1.xml':sheet});
        const result=await page.evaluate(`(async()=>{
            app.openHistoryImportModal();const d=new DataTransfer();d.items.add(new File([Uint8Array.from(atob('${bytes}'),c=>c.charCodeAt(0))],'dates.xlsx'));document.getElementById('hist-csv-upload').files=d.files;await app.refreshHistoryImportPreview();
            let select=document.querySelector('[data-import-column=date]');select.value='0';select.dispatchEvent(new Event('change'));const first=document.getElementById('hist-csv-preview').textContent;
            select=document.querySelector('[data-import-column=date]');select.value='1';select.dispatchEvent(new Event('change'));const second=document.getElementById('hist-csv-preview').textContent;
            const confirm=window.confirm;try{window.confirm=()=>true;await app.processHistoryImportCSV();}finally{window.confirm=confirm;}
            return {first,second,date:store.activeData.history.find(r=>r.errorContent==='Excel確認').date};
        })()`);
        assert.match(result.first,/2026-11-01/);assert.match(result.second,/2026-11-02/);assert.equal(result.date,'2026-11-02');
    });
    await t.test('reviewed undo reverses only edits to imported stock and retains other records',async()=>{
        const result=await page.evaluate(`(async()=>{
            app.openHistoryImportModal();app.openHistoryImportUndo(weightImportLog);const dialog=document.querySelector('.history-import-undo');const before={text:dialog.textContent,checked:dialog.querySelector('input').checked,disabled:document.getElementById('history-import-undo-save').disabled};
            dialog.querySelector('input').click();await document.getElementById('history-import-undo-save').onclick();
            return {before,stock:store.getPartMaster('オイル','').stock,removed:!store.activeData.history.some(r=>r.errorContent==='オイル交換'),retained:store.activeData.history.filter(r=>r.historyType==='periodic').length,movement:store.activeData.partStockMovements.at(-1)};
        })()`);
        assert.equal(result.before.checked,false);assert.equal(result.before.disabled,true);assert.match(result.before.text,/編集済み/);assert.match(result.before.text,/2000g.*3000g/);assert.equal(result.stock,5);assert.equal(result.removed,true);assert.equal(result.retained,3);assert.equal(result.movement.source,'import-undo');assert.equal(result.movement.delta,1);
    });
    await t.test('failed undo leaves all data and selections intact, then retry restores unused masters',async()=>{
        const result=await page.evaluate(`(async()=>{
            await dataImport('日付,機械名,作業内容,対応種別,交換部品\\n2026-11-06,取消用新機械,取消確認,突発,取消用部品 x2 個 @20 / 既存シール x1 個 @50');const id=store.activeData.historyImportLogs[0].id;const recordId=store.activeData.history.at(-1).id;
            app.openHistoryImportModal();app.openHistoryImportUndo(id);const write=store.writeSaveSnapshot;let failed;
            try{store.writeSaveSnapshot=async()=>{throw Error('取消保存の失敗確認')};await document.getElementById('history-import-undo-save').onclick();failed={exists:store.activeData.history.some(r=>r.id===recordId),master:!!store.getPartMaster('取消用部品',''),checked:document.querySelector('.history-import-undo input').checked,error:document.querySelector('.history-import-undo [role=alert]').textContent};}finally{store.writeSaveSnapshot=write;}
            await document.getElementById('history-import-undo-save').onclick();return {failed,record:store.activeData.history.some(r=>r.id===recordId),machine:store.activeData.machines.some(m=>m.name==='取消用新機械'),part:!!store.getPartMaster('取消用部品',''),price:store.getPartMaster('既存シール','').price,cancelled:store.activeData.historyImportLogs.find(l=>l.id===id).cancelledRecordIds.length};
        })()`);
        assert.equal(result.failed.exists,true);assert.equal(result.failed.master,true);assert.equal(result.failed.checked,true);assert.match(result.failed.error,/失敗確認/);assert.equal(result.record,false);assert.equal(result.machine,false);assert.equal(result.part,false);assert.equal(result.price,null);assert.equal(result.cancelled,1);
        await reloadApp(page,'undo persists');assert.equal(await page.evaluate("store.activeData.history.some(r=>r.errorContent==='取消確認')"),false);
    });
});

test('input refinements: workers, protected prices, column mapping, encodings, review and error reports', {timeout:180000}, async t=>{
    const h=await launchHarness();t.after(()=>h.close());const {page}=h;
    await page.evaluate(`(async()=>{
        await maintenanceLazyFeatures.loadNotebook();await maintenanceLazyFeatures.loadPhotos();
        await store.runAtomicSaveBatch(()=>{
            store.activeData.machineCategories=['循環'];
            store.activeData.machines=[{id:'in1',name:'入力ポンプ',model:'IN-1',lineNo:'1',category:'循環'},{id:'in2',name:'入力ポンプ',model:'IN-1',lineNo:'2',category:'循環'}];
            store.activeData.tasks=[{id:'in-task',machineId:'in1',content:'確認',periodDays:7,startDate:app.getLocalDateString()}];store.activeData.history=[];
            store.activeData.partsMaster=[{name:'シール',model:'a',price:200,priceRaw:'200',unit:'個'},{name:'シール',model:'b',price:500,priceRaw:'500',unit:'個'}];
        });app.updateDataLists();
        window.inputFile=bytes=>{const d=new DataTransfer();d.items.add(new File([bytes],'input.csv',{type:'text/csv'}));document.getElementById('hist-csv-upload').files=d.files;};
    })()`);
    await t.test('sudden, completion and history edit save distinct workers and reconcile person-minutes',async()=>{
        const result=await page.evaluate(`(async()=>{
            const alerts=[],alert=window.alert;window.alert=m=>alerts.push(m);
            try {
                app.openSuddenRecordModal();document.getElementById('s-machine-id').value='in1';app.onSuddenMachineChange('in1');
                document.getElementById('s-content').value='作業者確認';document.getElementById('s-work-time').value='10';document.getElementById('s-category').value='machine';document.getElementById('s-workers').value='田中、鈴木，田中／佐藤';
                await app.saveModalData('sudden');const sudden=store.activeData.history.find(r=>r.errorContent==='作業者確認');
                app.openEquipmentWorkspace('in1');[...document.querySelectorAll('#modal-content button')].find(b=>b.textContent==='完了を記録').click();
                document.getElementById('c-work-time').value='10';document.getElementById('c-category').value='machine';document.getElementById('c-workers').value='田中，鈴木、田中';await app.saveModalData('complete');
                const complete=store.activeData.history.find(r=>r.taskId==='in-task');
                app.closeModal();await app.openHistoryEditForm(sudden.id);document.getElementById('e-workers').value='田中、鈴木，佐藤、田中';await app.saveModalData('edit-history');
                const edited=store.activeData.history.find(r=>r.id===sudden.id);
                return {alerts,sudden:sudden.workers,complete:complete.workers,edit:edited.workers,labor:app.calculateHistoryCost(edited).laborMinutes,contribution:app.getWorkTimeContribution(edited,'worker','')};
            }finally{window.alert=alert;app.closeModal();}
        })()`);
        assert.deepEqual(result.alerts,[]);assert.deepEqual(result.sudden,['田中','鈴木','佐藤']);assert.deepEqual(result.complete,['田中','鈴木']);assert.deepEqual(result.edit,['田中','鈴木','佐藤']);assert.equal(result.labor,30);assert.equal(result.contribution,30);
    });
    await t.test('manual and saved zero prices survive name/model corrections until master price is explicitly requested',async()=>{
        const result=await page.evaluate(`(()=>{
            app.openSuddenRecordModal();app.addPartRow({name:'シール',model:'a',count:1,price:0},true);
            const row=document.querySelector('.part-row'),price=row.querySelector('.p-price'),model=row.querySelector('.p-model'),summary=row.querySelector('summary');
            model.value='b';model.dispatchEvent(new Event('input',{bubbles:true}));const zero=price.value;
            price.value='123';price.dispatchEvent(new Event('input',{bubbles:true}));model.value='a';model.dispatchEvent(new Event('input',{bubbles:true}));
            const typed=price.value;const confirm=window.confirm;try{window.confirm=()=>false;app.applyPartMasterToRow(row,store.activeData.partsMaster[1]);}finally{window.confirm=confirm;}
            const corrected={value:price.value,label:summary.textContent};row.querySelector('.part-use-master-price').click();const explicit={value:price.value,label:summary.textContent};
            price.value='';price.dispatchEvent(new Event('input',{bubbles:true}));model.value='a';model.dispatchEvent(new Event('input',{bubbles:true}));const blank=price.value;
            app.addPartRow(null,true);const automatic=document.querySelectorAll('.part-row')[1];automatic.querySelector('.p-name').value='シール';automatic.querySelector('.p-model').value='a';automatic.querySelector('.p-model').dispatchEvent(new Event('input'));
            const autoPrice=automatic.querySelector('.p-price').value,autoLabel=automatic.querySelector('summary').textContent;app.closeModal();return {zero,typed,corrected,explicit,blank,autoPrice,autoLabel};
        })()`);
        assert.equal(result.zero,'0');assert.equal(result.typed,'123');assert.equal(result.corrected.value,'123');assert.match(result.corrected.label,/123円/);assert.equal(result.explicit.value,'500');assert.match(result.explicit.label,/500円/);assert.equal(result.blank,'');assert.equal(result.autoPrice,'200');assert.match(result.autoLabel,/200円/);
    });
    await t.test('ambiguous columns can be chosen in preview and work category stays separate from occurrence type',async()=>{
        const result=await page.evaluate(`(async()=>{
            app.openHistoryImportModal();inputFile('日付,機械名,作業内容,作業区分,区分,対応種別,ライン\\n2026-11-01,入力ポンプ,列確認,電気,定期,突発,1');
            await app.refreshHistoryImportPreview();await app.processHistoryImportCSV();const blocked=!!document.querySelector('.history-import-errors');document.querySelector('.history-import-errors').close();
            const select=document.querySelector('[data-import-column=type]');select.value='5';select.dispatchEvent(new Event('change'));
            const confirm=window.confirm;try{window.confirm=()=>true;await app.processHistoryImportCSV();}finally{window.confirm=confirm;}
            const record=store.activeData.history.find(r=>r.errorContent==='列確認');return {blocked,sudden:record.isSudden,category:record.category};
        })()`);
        assert.deepEqual(result,{blocked:true,sudden:true,category:'electric'});
    });
    await t.test('Shift_JIS and UTF-8 previews show decoded Japanese and fit on a narrow screen',async()=>{
        await page.send('Emulation.setDeviceMetricsOverride',{width:390,height:900,deviceScaleFactor:1,mobile:false});
        const result=await page.evaluate(`(async()=>{
            app.openHistoryImportModal();
            // Shift_JIS: 日付,機械名,作業内容 / 2026-01-01,ポンプ,確認
            inputFile(Uint8Array.from([147,250,149,116,44,139,64,138,66,150,188,44,141,236,139,198,147,224,151,101,10,50,48,50,54,45,48,49,45,48,49,44,131,124,131,147,131,118,44,138,109,148,70]));
            await app.refreshHistoryImportPreview();const sjis=document.getElementById('hist-csv-preview').textContent;
            const encoding=document.getElementById('hist-csv-encoding');encoding.value='utf-8';await app.refreshHistoryImportPreview();const wrong=document.getElementById('hist-csv-preview').textContent;
            encoding.value='shift_jis';await app.refreshHistoryImportPreview();const explicit=document.getElementById('hist-csv-preview').textContent;
            inputFile('日付,機械名,作業内容\\n2026-01-02,ポンプ,確認');encoding.value='auto';await app.refreshHistoryImportPreview();
            const utf8=document.getElementById('hist-csv-preview').textContent,content=document.getElementById('modal-content');const layout={width:content.clientWidth,scroll:content.scrollWidth};
            app.closeModal();return {sjis,wrong,explicit,utf8,layout};
        })()`);
        assert.match(result.sjis,/Shift_JIS.*ポンプ.*確認/s);assert.doesNotMatch(result.sjis,/�/);assert.doesNotMatch(result.wrong,/先頭5件/);assert.match(result.explicit,/Shift_JIS.*確認/s);assert.match(result.utf8,/UTF-8.*ポンプ/s);assert.ok(result.layout.scroll<=result.layout.width+2,JSON.stringify(result.layout));
        await page.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
    });
    await t.test('large review filters rows, retains focus and scroll, and applies one target across pages',async()=>{
        const result=await page.evaluate(`(async()=>{
            app.openHistoryImportModal();const rows=Array.from({length:120},(_,i)=>'2026-10-01,入力ポンプ,IN-1,突発,'+(i===1?'大量0':'大量'+i));inputFile('日付,機械名,型式,区分,作業内容\\n'+rows.join('\\n'));await app.processHistoryImportCSV();
            const dialog=document.querySelector('.history-import-review'),list=dialog.querySelector('.history-import-review-list'),filter=dialog.querySelector('.history-import-review-filter select');
            const firstCount=list.querySelectorAll('section').length;
            const select=list.querySelector('[data-import-control=target]');select.focus();select.value='in2';select.dispatchEvent(new Event('change'));
            const targetFocus=document.activeElement.dataset.importControl;
            list.scrollTop=200;const check=list.querySelector('[data-import-control=include]');check.focus({preventScroll:true});const scrollBefore=list.scrollTop;check.click();
            const retained={focus:document.activeElement.dataset.importControl,scroll:list.scrollTop,checked:list.querySelector('input').checked};
            list.querySelector('.history-import-bulk-target').click();
            const status=dialog.querySelector('[role=status]').textContent,bulk=dialog.querySelector('.history-import-bulk-status').textContent;
            filter.value='unresolved';filter.dispatchEvent(new Event('change'));const unresolved=list.querySelectorAll('section').length;
            filter.value='all';filter.dispatchEvent(new Event('change'));list.querySelector('input').click();
            filter.value='duplicates';filter.dispatchEvent(new Event('change'));const duplicates=list.querySelectorAll('section').length;
            dialog.close();app.closeModal();return {firstCount,targetFocus,scrollBefore,retained,status,bulk,unresolved,duplicates};
        })()`);
        assert.equal(result.firstCount,50);assert.equal(result.targetFocus,'target');assert.equal(result.retained.focus,'include');assert.equal(result.retained.scroll,result.scrollBefore);assert.equal(result.retained.checked,false);assert.match(result.status,/取り込み先未選択 0/);assert.match(result.bulk,/119行/);assert.equal(result.unresolved,0);assert.equal(result.duplicates,1);
    });
    await t.test('all row errors can be paged and downloaded without partial saves',async()=>{
        const result=await page.evaluate(`(async()=>{
            app.openHistoryImportModal();const before=store.activeData.history.length;inputFile('日付,機械名,作業内容,作業時間\\n'+Array.from({length:30},()=>',,,bad').join('\\n'));await app.processHistoryImportCSV();
            const dialog=document.querySelector('.history-import-errors'),list=dialog.querySelector('.history-import-review-list');const first=list.querySelectorAll('section').length,text=dialog.textContent;
            [...dialog.querySelectorAll('button')].find(b=>b.textContent==='次へ').click();const second=list.querySelectorAll('section').length;
            const download=app.downloadCSV;let csv;try{app.downloadCSV=(name,text)=>csv=text;[...dialog.querySelectorAll('button')].find(b=>b.textContent==='エラー一覧をCSV保存').click();}finally{app.downloadCSV=download;}
            dialog.close();app.closeModal();return {first,second,text,csv,unchanged:store.activeData.history.length===before};
        })()`);
        assert.equal(result.first,50);assert.equal(result.second,50);assert.match(result.text,/30行・120件/);assert.equal(result.csv.split('\r\n').length,121);assert.match(result.csv,/"31","作業内容"/);assert.equal(result.unchanged,true);
    });
});

test('import refinements: machine choices, duplicate review, dates, part prices and chart restoration', {timeout:180000}, async t=>{
    const h=await launchHarness();t.after(()=>h.close());const {page}=h;
    await page.evaluate(`(async()=>{
        await maintenanceLazyFeatures.loadNotebook();await maintenanceLazyFeatures.loadPhotos();
        await store.runAtomicSaveBatch(()=>{
            store.activeData.machineCategories=['循環'];
            store.activeData.machines=[{id:'im1',name:'取込ポンプ',model:'IP-1',lineNo:'1',category:'循環'},{id:'im2',name:'取込ポンプ',model:'IP-1',lineNo:'2',category:'循環'}];
            store.activeData.tasks=[];store.activeData.history=[];
            store.activeData.partsMaster=[{name:'シール',model:'a',price:200,priceRaw:'200',unit:'個'}];
        });app.updateDataLists();
        window.setImportFile=text=>{const d=new DataTransfer();d.items.add(new File([text],'review.csv',{type:'text/csv'}));document.getElementById('hist-csv-upload').files=d.files;};
    })()`);
    await t.test('ambiguous equipment requires a choice, cancel writes nothing, and the chosen line is saved',async()=>{
        const opened=await page.evaluate(`(async()=>{
            app.openHistoryImportModal();setImportFile('日付,機械名,型式,区分,作業内容,作業時間,作業者\\n2026/1/2,取込ポンプ,IP-1,突発,CSV選択確認,12.5,田中');await app.processHistoryImportCSV();
            const dialog=document.querySelector('.history-import-review');const result={disabled:document.getElementById('history-import-review-save').disabled,count:store.activeData.history.length,options:dialog.querySelector('[data-import-control=target]').options.length};
            [...dialog.querySelectorAll('button')].find(b=>b.textContent==='キャンセル').click();return result;
        })()`);
        assert.equal(opened.disabled,true);assert.equal(opened.count,0);assert.equal(opened.options,4);
        await page.evaluate('app.processHistoryImportCSV()');
        await page.send('Emulation.setDeviceMetricsOverride',{width:390,height:900,deviceScaleFactor:1,mobile:false});
        const chosen=await page.evaluate(`(()=>{const dialog=document.querySelector('.history-import-review'),select=dialog.querySelector('[data-import-control=target]');select.value='im2';select.dispatchEvent(new Event('change',{bubbles:true}));return {disabled:document.getElementById('history-import-review-save').disabled,width:dialog.clientWidth,scroll:dialog.scrollWidth};})()`);
        assert.equal(chosen.disabled,false);assert.ok(chosen.scroll<=chosen.width+2,JSON.stringify(chosen));
        await page.evaluate("document.getElementById('history-import-review-save').click()");await page.waitFor("!document.querySelector('.history-import-review') && store.activeData.history.length===1",'selected CSV import');
        assert.equal(await page.evaluate('store.activeData.history[0].machineId'),'im2');
        assert.equal(await page.evaluate('store.activeData.history[0].date'),'2026-01-02');
        await page.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
    });
    await t.test('duplicate differences are visible, failed save preserves choices, and retry adds exactly one record',async()=>{
        const preview=await page.evaluate(`(async()=>{
            app.openHistoryImportModal();setImportFile('日付,機械名,型式,区分,作業内容,作業時間,作業者,ライン,交換部品\\n2026-01-02,取込ポンプ,IP-1,突発,CSV選択確認,12.5,鈴木,2,シール [a] x1 個 @0');await app.processHistoryImportCSV();
            const dialog=document.querySelector('.history-import-review');return {text:dialog.textContent,checked:dialog.querySelector('input[type=checkbox]').checked};
        })()`);
        assert.equal(preview.checked,false);assert.match(preview.text,/作業者：田中 → 鈴木/);assert.match(preview.text,/部品：未入力 →/);
        const failed=await page.evaluate(`(async()=>{
            const check=document.querySelector('.history-import-review input[type=checkbox]');check.click();
            const save=store.runAtomicSaveBatch,alert=window.alert;let message='';
            try {store.runAtomicSaveBatch=async()=>{throw new Error('保存失敗の確認')};window.alert=m=>message=m;await document.getElementById('history-import-review-save').onclick();return {message,count:store.activeData.history.length,checked:document.querySelector('.history-import-review input').checked};}
            finally{store.runAtomicSaveBatch=save;window.alert=alert;}
        })()`);
        assert.equal(failed.count,1);assert.equal(failed.checked,true);assert.match(failed.message,/保存失敗/);
        await page.evaluate("document.getElementById('history-import-review-save').click()");await page.waitFor("!document.querySelector('.history-import-review') && store.activeData.history.length===2",'duplicate retry');
        assert.deepEqual(await page.evaluate("store.activeData.history.map(r=>r.workers[0])"),['田中','鈴木']);
        assert.equal(await page.evaluate('store.activeData.history[1].replacedParts[0].price'),0);
    });
    await t.test('invalid dates stop before any write while leap-day and slash formats import correctly',async()=>{
        const result=await page.evaluate(`(async()=>{
            app.openHistoryImportModal();const alert=window.alert,confirm=window.confirm,messages=[];const before=store.activeData.history.length;
            try {window.alert=m=>messages.push(m);window.confirm=()=>true;
                setImportFile('日付,機械名,型式,区分,作業内容,ライン\\n2026-02-30,取込ポンプ,IP-1,突発,日付確認,2');await app.processHistoryImportCSV();const unchanged=store.activeData.history.length===before;messages.push(document.querySelector('.history-import-errors').textContent);document.querySelector('.history-import-errors').close();
                setImportFile('日付,機械名,型式,区分,作業内容,ライン\\n２０２４／２／２９,取込ポンプ,IP-1,突発,閏日確認,2');await app.processHistoryImportCSV();
                return {unchanged,messages,date:store.activeData.history.find(r=>r.errorContent==='閏日確認').date};
            }finally{window.alert=alert;window.confirm=confirm;}
        })()`);
        assert.equal(result.unchanged,true);assert.match(result.messages[0],/2行目/);assert.equal(result.date,'2024-02-29');
    });
    await t.test('zero prices remain editable and survive save and CSV export while unknown prices remain empty',async()=>{
        const before=await page.evaluate(`(async()=>{
            await store.runAtomicSaveBatch(()=>store.activeData.history.push({id:'price-record',machineId:'im2',date:'2026-11-01',isSudden:true,errorContent:'単価確認',workTime:10,category:'parts',workers:['田中'],photos:[],replacedParts:[{name:'シール',model:'a',count:2,unit:'個',price:0},{name:'未登録品',model:'z',count:1,unit:'個',price:null}]}));
            app.openHistoryEditForm('price-record');return {values:[...document.querySelectorAll('#s-parts-container .p-price')].map(n=>n.value),labels:[...document.querySelectorAll('.part-price-editor summary')].map(n=>n.textContent)};
        })()`);
        assert.deepEqual(before.values,['0','']);assert.match(before.labels[0],/0円/);
        await page.evaluate("document.getElementById('e-notes').value='無償交換確認';app.saveModalData('edit-history')");
        const after=await page.evaluate(`(()=>{
            const record=store.activeData.history.find(r=>r.id==='price-record');app.switchView('history');app.clearCurrentViewSearchAndFilters();document.getElementById('hist-filter-period').value='all';
            const download=app.downloadCSV;let csv='';try{app.downloadCSV=(name,text)=>csv=text;app.exportHistoryAsCSV();}finally{app.downloadCSV=download;}
            return {prices:record.replacedParts.map(p=>p.price),cost:app.calculateHistoryPartCost(record),csv};
        })()`);
        assert.deepEqual(after.prices,[0,null]);assert.equal(after.cost,0);assert.match(after.csv,/@0/);
    });
    await t.test('cost table and chart tooltips split the same part by actual unit price and reconcile to the total',async()=>{
        const result=await page.evaluate(`(async()=>{
            app.switchView('analysis');app.costDrillDownCategory=null;
            const record={machineId:'im2',workTime:0,replacedParts:[{name:'シール',model:'a',price:0,count:2,unit:'個'},{name:'シール',model:'a',price:100,count:1,unit:'個'},{name:'シール',model:'a',price:200,count:1,unit:'個'}]};
            app.renderMachineCostAnalysis([record]);await new Promise(r=>setTimeout(r,300));
            const cells=document.querySelectorAll('#analysis-container tbody tr:first-child td');const chart=Chart.getChart(document.getElementById('cost-ranking-chart'));
            const tooltip=chart.options.plugins.tooltip.callbacks.afterBody([{datasetIndex:0,dataIndex:0}]);
            return {total:cells[1].textContent,title:cells[2].title,tooltip,chart:chart.data.datasets[0].data[0]};
        })()`);
        assert.equal(result.total,'¥300');assert.equal(result.chart,300);
        for(const expected of ['¥0 × 2個 = ¥0','¥100 × 1個 = ¥100','¥200 × 1個 = ¥200']){assert.ok(result.title.includes(expected),result.title);assert.ok(result.tooltip.includes(expected),result.tooltip);}
    });
    await t.test('chart return restores expanded groups, both page sizes and nested scroll after back and completion',async()=>{
        await page.send('Emulation.setDeviceMetricsOverride',{width:900,height:650,deviceScaleFactor:1,mobile:false});
        const before=await page.evaluate(`(async()=>{
            const today=app.getLocalDateString(),day=n=>new Date(app.parseTaskScheduleDate(today)+n*86400000).toISOString().slice(0,10);
            await store.runAtomicSaveBatch(()=>{store.activeData.tasks=[{id:'long-task',machineId:'im2',startDate:day(-120),periodDays:1,content:'日次点検',workers:['田中']},...Array.from({length:52},(_,i)=>({id:'extra-'+i,machineId:'im2',startDate:day(-2),periodDays:30,content:'補助点検'+i,workers:['田中']}))];});
            app.openEquipmentWorkspace('im2');const root=document.getElementById('modal-content'),group=root.querySelector('[data-task-id="long-task"]');group.open=true;group.querySelector(':scope > button').click();
            root.querySelector('.equipment-overdue > details > div > button').click();
            const overdue=root.querySelector('.equipment-overdue-rows');overdue.scrollTop=360;root.scrollTop=50;
            const state=app.captureEquipmentWorkspaceState(root);group.querySelectorAll('.workspace-row button')[60].click();return state;
        })()`);
        assert.equal(before.groups['long-task'].shown,100);assert.equal(before.groupsShown,53);
        await page.evaluate("document.querySelector('.equipment-return-button').click()");await page.waitFor("document.getElementById('modal-container').dataset.modalType==='equipment-workspace'",'manual chart return');await sleep(100);
        const back=await page.evaluate("app.captureEquipmentWorkspaceState(document.getElementById('modal-content'))");
        assert.equal(back.groups['long-task'].open,true);assert.equal(back.groups['long-task'].shown,100);assert.equal(back.groupsShown,53);assert.equal(back.overdueScrollTop,before.overdueScrollTop);
        const saved=await page.evaluate(`(async()=>{
            document.querySelectorAll('[data-task-id=long-task] .workspace-row button')[60].click();document.getElementById('c-work-time').value='0';document.getElementById('c-workers').value='田中';document.getElementById('c-category').value='clean';
            const alert=window.alert,messages=[];try{window.alert=m=>messages.push(m);await app.saveModalData('complete');return {messages,error:document.querySelector('.edit-save-error')?.textContent,invalid:[...document.querySelectorAll('#complete-form :invalid')].map(n=>[n.id,n.value,n.validationMessage]),type:document.getElementById('modal-container').dataset.modalType};}finally{window.alert=alert;}
        })()`);
        assert.deepEqual(saved.messages,[],JSON.stringify(saved));assert.ok(!saved.error,JSON.stringify(saved));
        await sleep(300);
        const restored=await page.evaluate("({type:document.getElementById('modal-container').dataset.modalType,hidden:document.getElementById('modal-overlay').classList.contains('hidden'),count:store.activeData.history.length})");
        assert.equal(restored.type,'equipment-workspace',JSON.stringify({saved,restored}));
        const after=await page.evaluate("({state:app.captureEquipmentWorkspaceState(document.getElementById('modal-content')),count:app.getEquipmentWorkspace('im2').overdue.filter(x=>x.task.id==='long-task').length})");
        assert.equal(after.count,119);assert.equal(after.state.groups['long-task'].open,true);assert.equal(after.state.groups['long-task'].shown,100);assert.equal(after.state.groupsShown,53);assert.equal(after.state.overdueScrollTop,back.overdueScrollTop);
    });
});

test('accuracy refinements: cost, comparison, CSV, saved conditions and grouped overdue dates', {timeout:180000}, async t=>{
    const h = await launchHarness(); t.after(()=>h.close()); const {page} = h;
    await page.evaluate(`(async()=>{
        await maintenanceLazyFeatures.loadNotebook(); await maintenanceLazyFeatures.loadPhotos();
        const today=app.getLocalDateString(), day=n=>new Date(app.parseTaskScheduleDate(today)+n*86400000).toISOString().slice(0,10);
        await store.runAtomicSaveBatch(()=>{
            store.activeData.machineCategories=['包装'];
            store.activeData.machines=[{id:'ac-m',name:'確認ポンプ',model:'ACP-1',category:'包装',lineNo:'1'}];
            store.activeData.tasks=[{id:'ac-t',machineId:'ac-m',content:'週次点検',startDate:day(-28),periodDays:7,workers:['田中']}];
            store.activeData.history=[{id:'ac-h',machineId:'ac-m',date:'2026-02-15',workTime:12.5,workers:['田中',' 田中 ','鈴木'],isSudden:true,category:'parts',machineCategory:'包装',errorContent:'交換',photos:[],replacedParts:[{name:'シール',count:2,price:100}]}];
        }); app.updateDataLists(); app.syncLaborRateInputs(3600);
    })()`);
    await t.test('history, cost table and cost chart use identical deduplicated labor costs', async()=>{
        const result=await page.evaluate(`(async()=>{
            app.switchView('history');app.clearCurrentViewSearchAndFilters();document.getElementById('hist-filter-period').value='all';app.renderHistory();
            const history=document.querySelector('.history-metric-cell.cost').textContent;
            app.switchView('analysis');app.costDrillDownCategory=null;app.renderMachineCostAnalysis(store.activeData.history);
            await new Promise(r=>setTimeout(r,300));
            const cells=[...document.querySelectorAll('#analysis-container tbody tr:first-child td')].map(n=>n.textContent.trim());
            const chart=Chart.getChart(document.getElementById('cost-ranking-chart')).data.datasets.map(d=>d.data[0]);
            return {history,cells,chart};
        })()`);
        assert.match(result.history,/1,700/); assert.equal(result.cells[1],'¥1,700'); assert.equal(result.cells[3],'¥1,500');
        assert.equal(result.cells[4],'12.5 分'); assert.deepEqual(result.chart,[200,1500]);
    });
    await t.test('comparison prompts retain independent ranges, show the dates and filter each side', async()=>{
        const result=await page.evaluate(`(()=>{
            app.openTroubleComparisonModal();const prompt=window.prompt;
            try {for(const [side,start,end] of [['a','2026-01-01','2026-01-31'],['b','2026-02-01','2026-02-28']]) {
                const answers=[start,end];window.prompt=()=>answers.shift();const select=document.getElementById('compare-period-'+side);select.value='custom_range';select.dispatchEvent(new Event('change',{bubbles:true}));
            }}finally{window.prompt=prompt;}
            app.runTroubleComparison();return {a:document.getElementById('compare-range-a').textContent,b:document.getElementById('compare-range-b').textContent,result:document.getElementById('compare-result-container').textContent};
        })()`);
        assert.match(result.a,/2026-01-01 〜\s+2026-01-31（31日間）/); assert.match(result.b,/2026-02-01 〜\s+2026-02-28（28日間）/);
        assert.match(result.result,/12.5/); assert.match(result.result,/新規発生・＋1件/);
    });
    await t.test('zero baseline shows new totals, zero-to-zero stays neutral and a changed period clears stale results', async()=>{
        const text=await page.evaluate("document.getElementById('compare-result-container').textContent");
        assert.match(text,/新規発生・＋12.5分（合計）/); assert.doesNotMatch(text,/100.0%/);
        const changed=await page.evaluate(`(()=>{
            app.setPeriodDateState({start:'2026-01-01',end:'2026-01-31'},'compare-b');app.runTroubleComparison();
            const empty=document.getElementById('compare-result-container').textContent;
            const select=document.getElementById('compare-period-b');select.value='this_month';select.dispatchEvent(new Event('change',{bubbles:true}));
            return {empty,stale:document.getElementById('compare-result-container').textContent};
        })()`);
        assert.match(changed.empty,/変化なし/);assert.doesNotMatch(changed.empty,/新規発生・/);assert.match(changed.stale,/分析を実行/);
        await page.send('Emulation.setDeviceMetricsOverride',{width:390,height:900,deviceScaleFactor:1,mobile:false});
        const layout=await page.evaluate("({width:document.getElementById('modal-content').clientWidth,scroll:document.getElementById('modal-content').scrollWidth})");
        assert.ok(layout.scroll<=layout.width+2,JSON.stringify(layout));
        await page.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});await page.evaluate('app.closeModal()');
    });
    await t.test('CSV rejects invalid minutes before saving and imports fractional minutes exactly', async()=>{
        const result=await page.evaluate(`(async()=>{
            app.openHistoryImportModal();const alert=window.alert,confirm=window.confirm,messages=[];let confirmations=0;
            const file=text=>{const transfer=new DataTransfer();transfer.items.add(new File([text],'accuracy.csv',{type:'text/csv'}));document.getElementById('hist-csv-upload').files=transfer.files;};
            const header='日付,機械名,型式,区分,作業内容,作業時間\\n';
            const before=store.activeData.history.length;
            try {window.alert=m=>messages.push(m);window.confirm=()=>{confirmations++;return true;};
                file(header+'2026-11-12,確認ポンプ,ACP-1,突発,CSV確認,30min');await app.processHistoryImportCSV();
                const rejected=store.activeData.history.length===before && confirmations===0;messages.push(document.querySelector('.history-import-errors').textContent);document.querySelector('.history-import-errors').close();
                file(header+'2026-11-12,確認ポンプ,ACP-1,突発,CSV確認,12.5');await app.processHistoryImportCSV();
                return {rejected,messages,time:store.activeData.history.find(r=>r.errorContent==='CSV確認').workTime};
            } finally {window.alert=alert;window.confirm=confirm;}
        })()`);
        assert.equal(result.rejected,true);assert.match(result.messages[0],/2行目/);assert.equal(result.time,12.5);
    });
    await t.test('saved-condition controls update, rename, restore a deletion and fit on mobile', async()=>{
        const result=await page.evaluate(`(async()=>{
            app.closeModal();app.switchView('history');document.getElementById('search-scope').value='view';app.updateSearchScope();app.setSearchWorkspaceCollapsed(false);
            document.getElementById('global-search').value='初期';app.saveNamedSearch('確認条件');
            document.getElementById('global-search').value='CSV確認';document.getElementById('saved-search-update').click();
            document.getElementById('saved-search-name').value='更新済み';document.getElementById('saved-search-rename').click();
            document.getElementById('saved-search-delete').click();const undoVisible=!document.getElementById('saved-search-undo').hidden;
            document.getElementById('saved-search-undo').click();document.getElementById('global-search').value='';await app.applyNamedSearch('更新済み');
            document.querySelector('.saved-search-controls').open=true;
            return {undoVisible,query:document.getElementById('global-search').value,undoHidden:document.getElementById('saved-search-undo').hidden};
        })()`);
        assert.equal(result.undoVisible,true);assert.equal(result.query,'CSV確認');assert.equal(result.undoHidden,true);
        await page.send('Emulation.setDeviceMetricsOverride',{width:390,height:900,deviceScaleFactor:1,mobile:false});await sleep(200);
        const layout=await page.evaluate("({width:document.querySelector('.saved-search-panel').clientWidth,scroll:document.querySelector('.saved-search-panel').scrollWidth})");
        assert.ok(layout.scroll<=layout.width+2,JSON.stringify(layout));
        await page.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
        await reloadApp(page,'updated named condition persists');assert.equal(await page.evaluate("app.getNamedSearches().find(p=>p.name==='更新済み').query"),'CSV確認');
    });
    await t.test('overdue dates are folded into one task and completion applies only to the selected occurrence', async()=>{
        const before=await page.evaluate(`(()=>{
            app.openEquipmentWorkspace('ac-m');const groups=[...document.querySelectorAll('.equipment-overdue-group')];
            const snapshot={groups:groups.length,open:groups[0].open,summary:groups[0].querySelector('summary').textContent,count:app.getEquipmentWorkspace('ac-m').overdue.length};
            groups[0].open=true;const rows=groups[0].querySelectorAll('.workspace-row');snapshot.expected=app.getEquipmentWorkspace('ac-m').overdue[1].date;rows[1].querySelector('button').click();
            snapshot.selected=document.getElementById('c-scheduled-date').value;document.getElementById('c-work-time').value='0';document.getElementById('c-category').value='clean';return snapshot;
        })()`);
        assert.equal(before.groups,1);assert.equal(before.open,false);assert.equal(before.count,4);assert.match(before.summary,/未完了 4 回/);assert.equal(before.selected,before.expected);
        await page.evaluate("app.saveModalData('complete')");await page.waitFor("document.getElementById('modal-container').dataset.modalType==='equipment-workspace'",'grouped chart after completion');
        const after=await page.evaluate("({count:app.getEquipmentWorkspace('ac-m').overdue.length,dates:app.getEquipmentWorkspace('ac-m').overdue.map(x=>x.date),summary:document.querySelector('.equipment-overdue-group > summary').textContent})");
        assert.equal(after.count,3);assert.equal(after.dates.includes(before.selected),false);assert.match(after.summary,/未完了 3 回/);
    });
});

test('consistency improvements: real date presets, cross-view totals, safe return, zero time, folding and undo', {timeout:180000}, async t=>{
    const h=await launchHarness();t.after(()=>h.close());const {page}=h;
    await page.evaluate(`(async()=>{
        await maintenanceLazyFeatures.loadNotebook();await maintenanceLazyFeatures.loadPhotos();
        await store.runAtomicSaveBatch(()=>{
            store.activeData.machineCategories=['包装'];store.activeData.machines=[{id:'cx-m',name:'確認ポンプ',model:'CP-1',lineNo:'1',category:'包装'}];
            store.activeData.tasks=[{id:'cx-t',machineId:'cx-m',startDate:app.getLocalDateString(),periodDays:7,content:'定期点検',workers:['田中']}];
            store.activeData.history=[{id:'cx-h',machineId:'cx-m',date:'2026-11-14',lineNo:'1',machineCategory:'包装',errorContent:'シール交換',cause:'摩耗',notes:'交換確認',workTime:0,workers:['田中'],category:'clean',isSudden:true,photos:[],replacedParts:[]}];
        });app.updateDataLists();
    })()`);
    await t.test('actual custom_range dates restore and persist without changing another view',async()=>{
        const result=await page.evaluate(`(async()=>{
            app.switchView('history');document.getElementById('search-scope').value='view';app.updateSearchScope();
            const ask=window.prompt;try {const answers=['2026-11-01','2026-11-30'];window.prompt=()=>answers.shift();const el=document.getElementById('hist-filter-period');el.value='custom_range';app.onPeriodChange(el,()=>app.renderHistory());}finally{window.prompt=ask;}
            app.saveNamedSearch('日付込み');app.switchView('worktime');
            try {const answers=['2026-10-01','2026-10-31'];window.prompt=()=>answers.shift();const el=document.getElementById('worktime-filter-period');el.value='custom_range';el.dispatchEvent(new Event('change',{bubbles:true}));}finally{window.prompt=ask;}
            if(document.getElementById('worktime-filter-period').value!=='custom_range')throw new Error('Worktime period selection reverted');
            app.setPeriodDateState({start:'2026-09-01',end:'2026-09-30'},'history');
            await app.applyNamedSearch('日付込み');return {history:app.getPeriodDateState('history'),worktime:app.getPeriodDateState('worktime'),period:document.getElementById('hist-filter-period').value,visible:document.querySelector('.history-worktime-summary').textContent};
        })()`);
        assert.equal(result.history.start,'2026-11-01');assert.equal(result.history.end,'2026-11-30');assert.equal(result.worktime.start,'2026-10-01');assert.equal(result.period,'custom_range');assert.match(result.visible,/1\s*件/);
        await reloadApp(page,'date ranges persist');await page.evaluate("app.applyNamedSearch('日付込み')");
        assert.equal(await page.evaluate("app.getPeriodDateState('history').end"),'2026-11-30');
    });
    await t.test('dashboard, history, equipment and worktime use the same valid elapsed time',async()=>{
        const result=await page.evaluate(`(async()=>{
            const saved=store.activeData.history;
            try {
                const base={...saved[0],date:app.getLocalDateString()};store.activeData.history=[{...base,workTime:30.5},{...base,id:'cx-neg',workTime:-5},{...base,id:'cx-invalid',workTime:'30x'},{...base,id:'cx-guide',isManualGuide:true,workTime:999},{...base,id:'cx-periodic',taskId:'cx-t',isDokatei:true,workTime:15}];
                app.switchView('history');app.clearCurrentViewSearchAndFilters();document.getElementById('hist-filter-period').value='all';app.renderHistory();const history=document.querySelector('.history-worktime-summary').textContent;
                app.dashboardPeriod='all';app.renderDashboard();const dashboard=Number(document.querySelector('.dashboard-chart-card').textContent.split('合計:')[1].split('分')[0].trim());
                app.switchView('ranking');document.getElementById('ranking-filter-period').value='all';app.renderRanking();await new Promise(resolve=>setTimeout(resolve,250));const count=Chart.getChart(document.getElementById('ranking-freq-chart')).data.datasets[0].data.reduce((a,b)=>a+b,0);
                app.switchView('worktime');document.getElementById('worktime-filter-period').value='all';app.saveWorkTimePeriodSelection();app.setWorkTimeGroup('category');const c=app._workTimeEvidenceContext;const total=app.getWorkTimeEvidence(c.history,c.results,c.groupBy,c.machines).total;
                return {history,dashboard,count,total,equipment:app.getEquipmentWorkspace('cx-m').minutes};
            }finally{store.activeData.history=saved;}
        })()`);
        assert.equal(result.dashboard,45.5);assert.equal(result.total,45.5);assert.equal(result.equipment,45.5);assert.equal(result.count,3);assert.match(result.history,/4\s*件/);assert.match(result.history,/45\.5分合計/);
    });
    await t.test('search return refuses to leave while saving or while discard is declined',async()=>{
        await page.evaluate("app.openHistoryEditForm('cx-h')");
        const result=await page.evaluate(`(()=>{
            app._unifiedSearchReturn={query:'シール',period:'all'};document.getElementById('e-notes').value='未保存';
            app._modalSaveInProgress=true;app.reopenUnifiedSearchReturn();const busy=document.getElementById('modal-container').dataset.modalType;app._modalSaveInProgress=false;
            const durable=app.hasDurableEditDraft,ask=window.confirm;try{app.hasDurableEditDraft=()=>false;window.confirm=()=>false;app.reopenUnifiedSearchReturn();return {busy,type:document.getElementById('modal-container').dataset.modalType,value:document.getElementById('e-notes').value};}finally{app.hasDurableEditDraft=durable;window.confirm=ask;}
        })()`);
        assert.equal(result.busy,'edit-history');assert.equal(result.type,'edit-history');assert.equal(result.value,'未保存');
        await page.evaluate('app.reopenUnifiedSearchReturn()');await page.waitFor("document.getElementById('modal-container').dataset.modalType==='shift-notebook-search'",'search return');
        await page.evaluate('app.closeModal();app._unifiedSearchReturn=null');
    });
    await t.test('zero stays editable, negative time is rejected in all three forms and decimals persist',async()=>{
        await page.evaluate("app.openHistoryEditForm('cx-h')");
        assert.equal(await page.evaluate("document.getElementById('e-work-time').value"),'0');
        for(const [type,prefix,open] of [['edit-history','e',"app.openHistoryEditForm('cx-h')"],['complete','c',"app.openCompletionForm('cx-t',app.getLocalDateString())"],['sudden','s','app.openSuddenRecordModal()']]) {
            await page.evaluate(open);
            const result=await page.evaluate(`(async()=>{document.getElementById('${prefix}-work-time').value='-1';const before=JSON.stringify(store.activeData.history);await app.saveModalData('${type}');return {type:document.getElementById('modal-container').dataset.modalType,unchanged:before===JSON.stringify(store.activeData.history),message:document.getElementById('toast-container').textContent};})()`);
            assert.equal(result.type,type);assert.equal(result.unchanged,true);assert.match(result.message,/0以上/);
        }
        await page.evaluate("app.closeModal();app.openHistoryEditForm('cx-h');document.getElementById('e-notes').value='0分の確認';app.saveModalData('edit-history')");
        assert.equal(await page.evaluate("Number(store.activeData.history.find(r=>r.id==='cx-h').workTime)"),0);
        const decimal=await page.evaluate(`(async()=>{let record;await store.runAtomicSaveBatch(()=>{record=store.addHistoryRecord({...store.activeData.history[0],workTime:12.5});});return record.workTime;})()`);assert.equal(decimal,12.5);
    });
    await t.test('equipment sections remain compact and remember their open state after reload',async()=>{
        await page.evaluate("app.openEquipmentWorkspace('cx-m');document.querySelector('[data-equipment-section=history]').open=true");await sleep(100);
        const initial=await page.evaluate("({count:document.querySelectorAll('[data-equipment-section]').length,emptyOpen:document.querySelector('[data-equipment-section=guides]').open})");assert.equal(initial.count,5);assert.equal(initial.emptyOpen,false);
        await reloadApp(page,'equipment fold state');await page.evaluate("app.openEquipmentWorkspace('cx-m')");
        assert.equal(await page.evaluate("document.querySelector('[data-equipment-section=history]').open"),true);await page.evaluate('app.closeModal()');
    });
    await t.test('copy preview changes nothing, undo preserves later typing and removes untouched copied parts',async()=>{
        await page.evaluate(`(()=>{app.openSuddenRecordModal();document.getElementById('s-machine-id').value='cx-m';app.onSuddenMachineChange('cx-m');document.getElementById('s-machine-id').dispatchEvent(new Event('change',{bubbles:true}));})()`);
        const preview=await page.evaluate(`(()=>{
            const source={...store.activeData.history.find(r=>r.id==='cx-h'),cause:'摩耗',notes:'交換確認',workTime:12.5,replacedParts:[{name:'シール',count:2,unit:'個',price:0}]};app.showRecordReuseChoice(source,'s-');
            const check=document.querySelector('[data-reuse-field=parts]');check.checked=true;check.dispatchEvent(new Event('change',{bubbles:true}));
            return {text:document.querySelector('.record-reuse-preview').textContent,cause:document.getElementById('s-cause').value};})()`);
        assert.match(preview.text,/空欄 → 摩耗/);assert.equal(preview.cause,'');
        const undone=await page.evaluate(`(()=>{
            document.querySelector('.record-reuse > button').click();const copied=document.getElementById('s-cause').value;
            const notes=document.getElementById('s-notes');notes.value='今回だけの処置';notes.dispatchEvent(new Event('input',{bubbles:true}));
            document.querySelector('.record-reuse-undo').click();return {copied,cause:document.getElementById('s-cause').value,notes:notes.value,parts:document.querySelectorAll('#s-parts-container .part-row').length,feedback:document.querySelector('.record-reuse-feedback').textContent};})()`);
        assert.equal(undone.copied,'摩耗');assert.equal(undone.cause,'');assert.equal(undone.notes,'今回だけの処置');assert.equal(undone.parts,0);assert.match(undone.feedback,/保持/);
        await page.send('Emulation.setDeviceMetricsOverride',{width:390,height:900,deviceScaleFactor:1,mobile:false});await page.evaluate('document.fonts.ready');await sleep(450);
        const layout=await page.evaluate("({width:document.querySelector('.record-reuse').clientWidth,scroll:document.querySelector('.record-reuse').scrollWidth})");assert.ok(layout.scroll<=layout.width+2,JSON.stringify(layout));
        await page.evaluate('app.closeModal()');
    });
});

test('six refinements isolate filters, reconcile time and preserve equipment editing context', { timeout: 180000 }, async t => {
    const harness = await launchHarness(); t.after(() => harness.close());
    const { page } = harness;
    await page.evaluate(`(async () => {
        await maintenanceLazyFeatures.loadNotebook(); await maintenanceLazyFeatures.loadPhotos();
        const today=app.getLocalDateString(), day=n=>new Date(app.parseTaskScheduleDate(today)+n*86400000).toISOString().slice(0,10);
        await store.runAtomicSaveBatch(() => {
            store.activeData.machineCategories=['包装'];
            store.activeData.machines=[{id:'ref-machine',name:'検証ポンプ',model:'RP-1',lineNo:'1',category:'包装'}];
            store.activeData.tasks=[{id:'ref-task',machineId:'ref-machine',content:'点検',startDate:day(-14),periodDays:7,workers:['田中']}];
            store.activeData.history=[
                {id:'ref-history',machineId:'ref-machine',date:today,lineNo:'1',machineCategory:'包装',errorContent:'シール交換',cause:'摩耗',notes:'交換確認',workTime:30,workers:['田中','鈴木'],category:'parts',isSudden:true,photos:[],replacedParts:[]},
                {id:'ref-done',machineId:'ref-machine',taskId:'ref-task',scheduledDate:day(-7),date:day(-2),workTime:10,workers:['田中'],category:'clean',photos:[],replacedParts:[]}
            ];
        }); app.updateDataLists();
    })()`);
    await t.test('view presets and older snapshots leave unrelated views and date ranges intact', async () => {
        const result = await page.evaluate(`(async () => {
            app.switchView('history'); document.getElementById('search-scope').value='view'; app.updateSearchScope();
            document.getElementById('hist-filter-period').value='CUSTOM'; app.customStartDate='2026-10-01'; app.customEndDate='2026-10-31';
            document.getElementById('hist-filter-line').value='1'; document.getElementById('global-search').value='シール'; app.saveNamedSearch('履歴だけ');
            const key='maintenance-search-presets-v1:'+store.data.currentDepartmentId, old=JSON.parse(localStorage.getItem(key));
            old[0].props.todayWorkspaceFilters=null; old[0].props.workTimeGroupBy='category'; localStorage.setItem(key,JSON.stringify(old));
            app.switchView('worktime'); app.customStartDate='2026-09-01'; app.customEndDate='2026-09-30'; app.workTimeGroupBy='worker';
            app.getTodayWorkspaceFilters(); app.todayWorkspaceFilters={line:'1',worker:'田中'};
            await app.applyNamedSearch('履歴だけ');
            const historyDates=[app.customStartDate,app.customEndDate], untouched=app.todayWorkspaceFilters, group=app.workTimeGroupBy;
            app.switchView('worktime'); const workDates=[app.customStartDate,app.customEndDate]; app.switchView('history');
            return {historyDates,workDates,untouched,group,captured:Object.keys(app.captureNamedSearch('x').props)};
        })()`);
        assert.deepEqual(result.historyDates,['2026-10-01','2026-10-31']); assert.deepEqual(result.workDates,['2026-09-01','2026-09-30']);
        assert.deepEqual(result.untouched,{line:'1',worker:'田中'}); assert.equal(result.group,'worker'); assert.ok(!result.captured.includes('todayWorkspaceFilters'));
        const all = await page.evaluate(`(async () => {
            document.getElementById('search-scope').value='all'; app.updateSearchScope(); document.getElementById('notebook-search').value='シール'; app.saveNamedSearch('全体だけ');
            app.switchView('machines'); app.machineMaintenanceListFilters={status:'overdue',kind:'all',line:'1'};
            await app.applyNamedSearch('全体だけ');
            const result={view:app.currentView,filters:app.machineMaintenanceListFilters,type:document.getElementById('modal-container').dataset.modalType}; app.closeModal(); return result;
        })()`);
        assert.equal(all.view,'machines'); assert.equal(all.filters.status,'overdue'); assert.equal(all.type,'shift-notebook-search');
    });
    await t.test('collapsed search reports active conditions without adding toolbar height', async () => {
        await page.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
        const state = await page.evaluate(`(() => {
            app.switchView('history'); document.getElementById('search-scope').value='view'; app.updateSearchScope();
            document.getElementById('hist-filter-period').value='all'; document.getElementById('hist-filter-line').value='1';
            document.getElementById('global-search').value='シール'; app.setSearchWorkspaceCollapsed(true);
            const badge=document.getElementById('search-condition-summary');
            const result={text:badge.textContent,hidden:badge.hidden,title:badge.getAttribute('aria-label'),height:document.querySelector('.header-search-workspace').getBoundingClientRect().height};
            badge.click(); result.expanded=!document.getElementById('search-workspace-controls').hidden;
            app.clearCurrentViewSearchAndFilters(); return result;
        })()`);
        assert.match(state.text,/条件 2 件/); assert.equal(state.hidden,false); assert.match(state.title,/シール/); assert.equal(state.expanded,true); assert.ok(state.height<=32,JSON.stringify(state));
    });
    await t.test('legacy anomalies agree across table, graph, evidence and equipment totals without rewriting records', async () => {
        const result = await page.evaluate(`(() => {
            const saved=store.activeData.history; const today=app.getLocalDateString();
            try {
                store.activeData.history=[
                    {...saved[0],id:'duplicate',workers:['田中',' 田中 ','鈴木']},
                    {...saved[0],id:'negative',workTime:-20},
                    {...saved[0],id:'invalid',workTime:'30x'},
                    {...saved[0],id:'guide-only',isManualGuide:true,workTime:999}
                ]; const raw=JSON.stringify(store.activeData.history);
                app.switchView('worktime'); document.getElementById('worktime-filter-period').value='all'; app.saveWorkTimePeriodSelection(); app.setWorkTimeGroup('worker'); app.renderWorkTime('');
                const c=app._workTimeEvidenceContext, evidence=app.getWorkTimeEvidence(c.history,c.results,c.groupBy,c.machines);
                const table=c.results.reduce((n,r)=>n+r.totalTime,0);
                const trend=Chart.getChart(document.getElementById('worktime-trend-chart')).data.datasets.reduce((n,d)=>n+d.data.reduce((a,b)=>a+b,0),0);
                const download=app.downloadCSV; let csv='';
                try {app.downloadCSV=(name,text)=>{csv=text};app.exportWorkTimeAsCSV();}finally{app.downloadCSV=download;}
                const csvTotal=csv.split('\\n').slice(1).reduce((n,row)=>n+Number(row.split(',')[1].replace(/"/g,'')),0);
                app.openWorkTimeGraph();
                const graph=Object.values(app._currentGraphData.total).reduce((n,x)=>n+x,0); app.closeModal();
                const chart=app.getEquipmentWorkspace('ref-machine');
                return {total:evidence.total,table,graph,trend,csvTotal,elapsed:chart.minutes,duplicate:evidence.duplicateWorkers.length,invalid:evidence.unknownTimes.length,guides:evidence.guideOnly.length,unchanged:JSON.stringify(store.activeData.history)===raw};
            } finally {store.activeData.history=saved;}
        })()`);
        assert.deepEqual(result,{total:60,table:60,graph:60,trend:60,csvTotal:60,elapsed:30,duplicate:1,invalid:2,guides:1,unchanged:true});
    });
    await t.test('past due occurrence opens with its original date and successful save returns to refreshed chart', async () => {
        const before=await page.evaluate(`(() => {
            app._unifiedSearchReturn=null; app.openEquipmentWorkspace('ref-machine');
            const data=app.getEquipmentWorkspace('ref-machine'); document.querySelector('.equipment-overdue .workspace-row button').click();
            const result={overdue:data.overdue.length,scheduled:document.getElementById('c-scheduled-date').value,expected:data.overdue[0].date,back:!!document.querySelector('.equipment-return-button')};
            document.getElementById('c-work-time').value='12'; document.getElementById('c-category').value='clean'; return result;
        })()`);
        assert.equal(before.overdue,1); assert.equal(before.scheduled,before.expected); assert.equal(before.back,true);
        await page.evaluate("app.saveModalData('complete')");
        await page.waitFor("document.getElementById('modal-container').dataset.modalType==='equipment-workspace'",'chart after completion');
        assert.equal(await page.evaluate("app.getEquipmentWorkspace('ref-machine').overdue.length"),0);
        assert.match(await page.evaluate("document.querySelector('.equipment-overdue h3').textContent"),/0 件/);
    });
    await t.test('history return respects unsaved changes and a failed save, then refreshes after a successful edit', async () => {
        await page.evaluate(`(() => {
            app.openEquipmentWorkspace('ref-machine'); const root=document.getElementById('modal-content');root.scrollTop=120;
            [...root.querySelectorAll('button')].find(b=>b.textContent.startsWith('対応履歴')).click();
            [...document.querySelectorAll('#modal-content .workspace-row')].find(r=>r.textContent.includes('シール交換')).querySelector('button').click();
        })()`);
        assert.equal(await page.evaluate("document.getElementById('modal-container').dataset.modalType"),'edit-history');
        await page.send('Emulation.setDeviceMetricsOverride',{width:390,height:900,deviceScaleFactor:1,mobile:false});
        const footer=await page.evaluate(`(() => { const f=document.querySelector('.modal-footer');return {width:f.clientWidth,scroll:f.scrollWidth,button:document.querySelector('.equipment-return-button').getBoundingClientRect().height}; })()`);
        assert.ok(footer.scroll<=footer.width+2 && footer.button<50,JSON.stringify(footer));
        await page.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
        const blocked=await page.evaluate(`(() => {
            document.getElementById('e-notes').value='変更後の処置'; const old=app.hasDurableEditDraft, ask=window.confirm;
            try { app.hasDurableEditDraft=()=>false; window.confirm=()=>false; document.querySelector('.equipment-return-button').click(); return document.getElementById('modal-container').dataset.modalType; }
            finally {app.hasDurableEditDraft=old;window.confirm=ask;}
        })()`);
        assert.equal(blocked,'edit-history');
        const failed=await page.evaluate(`(async () => {
            const original=store.runAtomicSaveBatch; try {store.runAtomicSaveBatch=async()=>{throw new Error('検証用の保存失敗')};await app.saveModalData('edit-history');return {type:document.getElementById('modal-container').dataset.modalType,value:document.getElementById('e-notes').value,back:!!document.querySelector('.equipment-return-button')};}finally{store.runAtomicSaveBatch=original;}
        })()`);
        assert.equal(failed.type,'edit-history'); assert.equal(failed.value,'変更後の処置'); assert.equal(failed.back,true);
        await page.evaluate("app.saveModalData('edit-history')");
        await page.waitFor("document.getElementById('modal-container').dataset.modalType==='equipment-workspace'",'chart after history save');
        assert.equal(await page.evaluate("store.activeData.history.find(h=>h.id==='ref-history').notes"),'変更後の処置');
        const back = await page.evaluate(`(() => { document.querySelector('#modal-content section:not(.equipment-overdue)');
            [...document.querySelectorAll('#modal-content button')].find(b=>b.textContent.startsWith('対応履歴')).click(); document.querySelector('.equipment-return-button').click(); return document.getElementById('modal-container').dataset.modalType; })()`);
        assert.equal(back,'equipment-workspace'); await page.evaluate('app.closeModal()');
    });
    await t.test('reuse chooses fields and requires an explicit choice for duration and workers, including old copy actions', async () => {
        await page.evaluate(`(() => { app.openSuddenRecordModal(); document.getElementById('s-machine-id').value='ref-machine'; app.onSuddenMachineChange('ref-machine'); document.getElementById('s-machine-id').dispatchEvent(new Event('change',{bubbles:true})); })()`);
        const copied=await page.evaluate(`(() => {
            document.getElementById('s-work-time').value='';document.getElementById('s-workers').value='';document.getElementById('s-notes').value='今回の処置';
            store.activeData.history.find(h=>h.id==='ref-history').replacedParts=[{name:'シール',model:'P-1',count:2,unit:'個',price:0}];
            app.applyHistoryAssistCandidate('ref-history','s-','full');
            const before=document.getElementById('s-cause').value;
            document.querySelector('.record-reuse button').click();
            const after={cause:document.getElementById('s-cause').value,notes:document.getElementById('s-notes').value,time:document.getElementById('s-work-time').value,workers:document.getElementById('s-workers').value,partsBefore:document.querySelectorAll('#s-parts-container .part-row').length,before};
            document.querySelector('[data-reuse-field="work-time"]').checked=true;document.querySelector('[data-reuse-field="workers"]').checked=true;
            document.querySelector('[data-reuse-field="parts"]').checked=true;
            document.querySelector('[data-reuse-field="parts"]').dispatchEvent(new Event('change',{bubbles:true}));
            document.querySelector('.record-reuse button').click(); document.querySelector('.record-reuse button').click(); after.optedTime=document.getElementById('s-work-time').value;after.optedWorkers=document.getElementById('s-workers').value;after.partsAfter=document.querySelectorAll('#s-parts-container .part-row').length;return after;
        })()`);
        assert.equal(copied.before,'');assert.equal(copied.cause,'摩耗');assert.equal(copied.notes,'今回の処置');assert.equal(copied.time,'');assert.equal(copied.workers,'');assert.equal(copied.optedTime,'30');assert.equal(copied.optedWorkers,'田中, 鈴木');assert.equal(copied.partsBefore,0);assert.equal(copied.partsAfter,1);
        await page.send('Emulation.setDeviceMetricsOverride',{width:390,height:900,deviceScaleFactor:1,mobile:false});
        await page.evaluate('document.fonts.ready'); await sleep(450);
        const layout=await page.evaluate("({width:document.querySelector('.record-reuse').clientWidth,scroll:document.querySelector('.record-reuse').scrollWidth})");
        assert.ok(layout.scroll<=layout.width+2,JSON.stringify(layout)); await page.evaluate('app.closeModal()');
    });
});

test('edit safety: failed save, drafts, structural repair, and concurrent tabs', { timeout: 180000 }, async t => {
    const harness = await launchHarness(); t.after(() => harness.close());
    const { page } = harness;
    await t.test('ToDo failure retains input and retry creates exactly one record', async () => {
        const result = await page.evaluate(`(async () => {
            await maintenanceLazyFeatures.loadNotebook(); await maintenanceLazyFeatures.loadPhotos();
            app.openKanbanTodoModal();
            const title = document.getElementById('kt-task-title'); title.value = 'retry-todo'; title.dispatchEvent(new Event('input', { bubbles: true }));
            const write = store.writeSaveSnapshot; store.writeSaveSnapshot = async () => { throw Error('simulated quota'); };
            const before = store.activeData.localTodos.length;
            await app.saveKanbanTodoFromModal();
            const failed = { open: !!document.getElementById('kt-todo-modal-overlay'), title: title.value, count: store.activeData.localTodos.length, message: document.querySelector('.edit-save-error').textContent };
            store.writeSaveSnapshot = write;
            await app.saveKanbanTodoFromModal();
            return { before, failed, after: store.activeData.localTodos.length, closed: !document.getElementById('kt-todo-modal-overlay'), drafts: Object.keys(localStorage).filter(k => k.startsWith('maintenance-edit-draft-v1:')).length };
        })()`);
        assert.equal(result.failed.open, true); assert.equal(result.failed.title, 'retry-todo'); assert.equal(result.failed.count, result.before);
        assert.match(result.failed.message, /simulated quota/); assert.equal(result.after, result.before + 1); assert.equal(result.closed, true); assert.equal(result.drafts, 0);
    });
    await t.test('history fields, parts and photos restore after reload', async () => {
        await page.evaluate(`(async () => {
            await store.runAtomicSaveBatch(() => { store.activeData.machines.push({ id:'draft-machine', name:'下書き機械', model:'A', lineNo:'1' }); store.activeData.history.push({ id:'draft-history', machineId:'draft-machine', date:'2026-11-15', errorContent:'元の記録', photos:[], replacedParts:[], workers:[], isSudden:true, lineNo:'1' }); });
            await app.openHistoryEditForm('draft-history'); await Promise.resolve();
            document.getElementById('e-notes').value = '復元する作業内容';
            app.addPartRow({name:'部品', model:'P1', count:2, unit:'個'}, true);
            app._tempPhotos = ['data:image/png;base64,AQID'];
            document.getElementById('e-notes').dispatchEvent(new Event('input', {bubbles:true}));
        })()`);
        await reloadApp(page, 'draft reload');
        const restored = await page.evaluate(`(async () => {
            await app.openHistoryEditForm('draft-history'); await Promise.resolve();
            const before = document.getElementById('e-notes').value;
            [...document.querySelectorAll('.edit-safety-note button')].find(b => b.textContent === '下書きを復元').click();
            return {before, notes:document.getElementById('e-notes').value, part:document.querySelector('#s-parts-container .p-name').value, count:document.querySelector('#s-parts-container .p-count').value, photos:app._tempPhotos};
        })()`);
        assert.notEqual(restored.before, restored.notes); assert.equal(restored.notes, '復元する作業内容'); assert.equal(restored.part, '部品'); assert.equal(restored.count, '2'); assert.deepEqual(restored.photos, ['data:image/png;base64,AQID']);
        await page.evaluate('app.closeModal()');
    });
    await t.test('structural errors identify department and record and allow reviewed correction', async () => {
        const result = await page.evaluate(`(async () => {
            store.activeData.history.find(h => h.id === 'draft-history').photos = {};
            let error; try { await store.save(); } catch(e) { error=e; }
            app.openSaveStructureIssues(error);
            const d=document.querySelector('.edit-safety-dialog'); const label=d.querySelector('summary').textContent;
            const click=text=>[...d.querySelectorAll('button')].find(b=>b.textContent===text).click();
            click('修正前のデータをファイルに退避');
            d.querySelector('textarea').value='[]'; click('この修正を仮適用'); click('修正内容を保存');
            await new Promise(r=>setTimeout(r,300));
            const answer={label, valid:Array.isArray(store.activeData.history.find(h=>h.id==='draft-history').photos), text:d.textContent}; d.close(); return answer;
        })()`);
        assert.match(result.label, /初期部署.*メンテナンス履歴.*元の記録.*添付写真/); assert.equal(result.valid, true); assert.match(result.text, /修正を保存しました/);
    });
    await t.test('a stale second tab cannot overwrite an IndexedDB commit', async () => {
        const other = await harness.newPage();
        try {
            await page.evaluate("(async()=>{store.activeData.memos['concurrency']='new-value';await store.save()})()");
            const result = await other.evaluate("(async()=>{store.activeData.memos['stale']='old-tab';try{await store.save();return 'unexpected success'}catch(e){return e.code}})()");
            assert.equal(result, 'SAVE_CONFLICT');
            await reloadApp(page,'verify winning state');
            assert.deepEqual(await page.evaluate("({newValue:store.activeData.memos['concurrency'],hasStale:'stale' in store.activeData.memos})"), {newValue:'new-value',hasStale:false});
        } finally { await other.close(); }
    });
    await t.test('simultaneous localStorage fallback saves have one winner', async () => {
        const other = await harness.newPage();
        try {
            const setup="store.saveTarget='localStorage';store._saveBases.localStorage=localStorage.getItem(store.STORAGE_KEY);";
            await page.evaluate(setup); await other.evaluate(setup);
            const save=marker=>`(async()=>{store.activeData.memos['race']='${marker}';try{await store.save();return 'ok'}catch(e){return e.code}})()`;
            const results=await Promise.all([page.evaluate(save('one')),other.evaluate(save('two'))]);
            assert.deepEqual(results.sort(), ['SAVE_CONFLICT','ok']);
        } finally { await other.close(); }
    });
});

test('service worker update banner clears after update or a normal reload into the new build', { timeout: 120000 }, async () => {
    const harness = await launchHarness({ updateBuilds: true });
    const { page } = harness;
    let other;
    try {
        await page.waitFor('Boolean(navigator.serviceWorker.controller)', 'initial worker');
        await page.evaluate("(async()=>{store.activeData.memos['update-proof']='保存データは残る';await store.save()})()");
        harness.deployBuild('test-new');
        await page.evaluate('navigator.serviceWorker.getRegistration().then(r=>r.update()).then(()=>true)');
        await page.waitFor("Boolean(document.getElementById('maintenance-update-banner'))", 'actual new build banner');
        const before = await page.evaluate('performance.timeOrigin');
        await page.evaluate("window.confirm=()=>true;document.querySelector('#maintenance-update-banner button').click()");
        await page.waitFor(`performance.timeOrigin !== ${before} && Boolean(window.app)`, 'update reload');
        await page.waitFor("!document.getElementById('maintenance-update-banner') && document.querySelector('meta[name=maintenance-build]').content==='test-new'", 'no repeated update notice');
        await reloadApp(page, 'second reload after update');
        await page.waitFor('navigator.serviceWorker.getRegistration().then(r=>!r.waiting)', 'activated worker');
        assert.equal(await page.evaluate("Boolean(document.getElementById('maintenance-update-banner'))"), false);
        assert.equal(await page.evaluate("store.activeData.memos['update-proof']"), '保存データは残る');

        // Keep another app tab alive so a browser refresh cannot auto-activate the waiting worker.
        other = await harness.newPage();
        harness.deployBuild('test-next');
        await page.evaluate('navigator.serviceWorker.getRegistration().then(r=>r.update()).then(()=>true)');
        await page.waitFor("Boolean(document.getElementById('maintenance-update-banner'))", 'next actual update');
        await reloadApp(page, 'normal browser refresh with another tab');
        await page.waitFor("document.querySelector('meta[name=maintenance-build]').content==='test-next'", 'latest page loaded');
        await sleep(600);
        assert.equal(await page.evaluate("Boolean(document.getElementById('maintenance-update-banner'))"), false, 'a page already at the waiting build is current');
        assert.equal(await page.evaluate('navigator.serviceWorker.getRegistration().then(r=>!!r.waiting)'), true, 'old tab remains protected');
        await other.close(); other = null;
        await reloadApp(page, 'align worker after other tab closes');
        await page.waitFor('navigator.serviceWorker.getRegistration().then(r=>!r.waiting)', 'quiet activation of matching build');
        await sleep(300);
        assert.equal(await page.evaluate("Boolean(document.getElementById('maintenance-update-banner'))"), false);
    } finally { if (other) await other.close(); await harness.close(); }
});

test('maintenance report corrections, CSV links, part cards and skill ratings', { timeout: 120000 }, async t => {
    const harness = await launchHarness();
    t.after(() => harness.close());
    const { page } = harness;
    const evaluate = fn => page.evaluate(`(${fn.toString()})()`);
    await evaluate(async () => {
        await maintenanceLazyFeatures.loadNotebook();
        await maintenanceLazyFeatures.loadPhotos();
        window.confirm = () => true;
        window.resetReports = async () => {
            app.closeModal();
            await store.runAtomicSaveBatch(() => {
                const data = store.activeData;
                data.machineCategories = ['包装機'];
                data.machines = ['A', 'B'].map(letter => ({
                    id: letter, name: '包装機' + letter, model: 'P' + letter, lineNo: '1', category: '包装機'
                }));
                data.tasks = data.machines.map(machine => ({
                    id: 'weekly-' + machine.id, machineId: machine.id, content: '週次点検', startDate: '2026-11-01', periodDays: 7
                }));
                data.history = [{
                    id: 'report', machineId: 'A', taskId: 'weekly-A', taskContent: '週次点検', date: '2026-11-03', scheduledDate: '2026-11-01',
                    isSudden: false, isFirstTime: true, workers: ['佐藤'], workTime: 10, notes: '注油済み', category: 'clean',
                    machineCategory: '包装機', lineNo: '1', replacedParts: [{name: '潤滑油', model: 'x1', count: 0.25, unit: 'g', price: 1200}]
                }];
                data.partsMaster = [{name: '潤滑油', model: 'x1', price: 0, priceRaw: '0', stock: 0.4, minStock: 0.3, unit: 'g'}];
                data.historyImportLogs = [];
                data.partStockMovements = [];
                data.skillEvaluations = {};
                data.manualSkills = [];
            });
            app.updateDataLists();
        };
        window.changeField = (id, value) => {
            const field = document.getElementById(id);
            field.value = value;
            field.dispatchEvent(new Event('change', { bubbles: true }));
        };
        window.captureExport = name => {
            let result;
            const download = app.downloadCSV;
            try {
                app.downloadCSV = (_, csv) => { result = csv; };
                app[name]();
            } finally { app.downloadCSV = download; }
            return result;
        };
        window.importReports = async csv => {
            await app.openHistoryImportModal();
            const transfer = new DataTransfer();
            transfer.items.add(new File([csv], 'メンテ履歴.csv', {type: 'text/csv'}));
            document.getElementById('hist-csv-upload').files = transfer.files;
            await app.processHistoryImportCSV();
        };
        window.pending = date => app.getScheduledTasksForDate(date).map(task => task.machineId).sort();
    });

    await t.test('changing the machine moves just the chosen completion, checks conflicts and permits a standalone report', async () => {
        const result = await evaluate(async () => {
            await resetReports();
            await app.openHistoryEditForm('report');
            changeField('e-machine-id', 'B');
            const required = !document.getElementById('e-task-id').checkValidity();
            const candidates = [...document.getElementById('e-task-id').options].map(o => o.value);
            changeField('e-task-id', 'weekly-B');
            await app.saveModalData('edit-history');
            const moved = store.activeData.history[0];
            const afterMove = pending('2026-11-01');
            await store.runAtomicSaveBatch(() => {
                store.activeData.history.push({...moved, id: 'another', scheduledDate: '2026-11-08', date: '2026-11-08', machineId: 'A', taskId: 'weekly-A'});
            });
            await app.openHistoryEditForm('report');
            changeField('e-machine-id', 'A');
            changeField('e-task-id', 'weekly-A');
            changeField('e-scheduled-date', '2026-11-08');
            await app.saveModalData('edit-history');
            const blocked = !document.getElementById('scheduled-completion-notice').hidden && store.activeData.history[0].taskId === 'weekly-B';
            changeField('e-task-id', 'unlinked');
            await app.saveModalData('edit-history');
            const detached = store.activeData.history[0];
            return {required, candidates, moved: [moved.machineId,moved.taskId,moved.scheduledDate], afterMove, blocked,
                detached: [detached.machineId,detached.taskId || '',detached.scheduledDate || '',app.getHistoryTypeKey(detached)], afterDetach: pending('2026-11-01')};
        });
        assert.equal(result.required, true);
        assert.ok(result.candidates.includes('weekly-B') && !result.candidates.includes('weekly-A'));
        assert.deepEqual(result.moved, ['B','weekly-B','2026-11-01']);
        assert.deepEqual(result.afterMove, ['A']);
        assert.equal(result.blocked, true);
        assert.deepEqual(result.detached, ['A','','','periodic']);
        assert.deepEqual(result.afterDetach, ['A','B']);
    });

    await t.test('CSV round trip restores separately scheduled weeks completed on the same day and avoids a second completion', async () => {
        const result = await evaluate(async () => {
            await resetReports();
            await store.runAtomicSaveBatch(() => {
                const report = store.activeData.history[0];
                report.date = '2026-11-10';
                store.activeData.history.push({...report,id:'second',scheduledDate:'2026-11-08'});
            });
            app.switchView('history');
            document.getElementById('hist-filter-period').value = 'all';
            app.renderHistory();
            const csv = captureExport('exportHistoryAsCSV');
            await store.runAtomicSaveBatch(() => {store.activeData.history = [];});
            await importReports(csv);
            const restored = store.activeData.history.map(h => [h.machineId,h.taskId,h.scheduledDate,h.date]).sort();
            const rows = app.parseCSV(csv);
            const first = rows[1].slice();
            first[rows[0].indexOf('日付')] = '2026-11-12';
            first[rows[0].indexOf('作業時間(分)')] = '50';
            const repeated = [rows[0], first].map(row => row.map(v => app.csvEscape(v)).join(',')).join('\n');
            await importReports(repeated);
            const review = document.querySelector('.history-import-review[open]');
            const include = review.querySelector('input[type=checkbox]');
            const skipped = !include.checked && review.textContent.includes('完了済み');
            include.click();
            await review.querySelector('#history-import-review-save').onclick();
            const corrected = store.activeData.history.find(h => String(h.id) === first[rows[0].indexOf('履歴ID')]);
            const correctedState = [store.activeData.history.length, corrected.date, corrected.workTime, corrected.scheduledDate];
            first[rows[0].indexOf('履歴ID')] = '';
            first[rows[0].indexOf('履歴の部署ID')] = '';
            const independent = [rows[0], first].map(row => row.map(v => app.csvEscape(v)).join(',')).join('\n');
            await importReports(independent);
            const independentReview = document.querySelector('.history-import-review[open]');
            independentReview.querySelector('input[type=checkbox]').click();
            await independentReview.querySelector('#history-import-review-save').onclick();
            return {restored, skipped, correctedState, expectedDate: first[rows[0].indexOf('予定日')], linkedCount:store.activeData.history.filter(h => h.taskId).length,
                total:store.activeData.history.length, firstWeek: pending('2026-11-01'), secondWeek: pending('2026-11-08')};
        });
        assert.deepEqual(result.restored, [['A','weekly-A','2026-11-01','2026-11-10'],['A','weekly-A','2026-11-08','2026-11-10']]);
        assert.equal(result.skipped, true);
        assert.deepEqual(result.correctedState, [2, '2026-11-12', 50, result.expectedDate]);
        assert.equal(result.linkedCount, 2);
        assert.equal(result.total, 3);
        assert.deepEqual(result.firstWeek, ['B']);
        assert.deepEqual(result.secondWeek, ['B']);
    });

    await t.test('foreign and old CSVs import as independent history, and stale machine links never complete a calendar entry', async () => {
        const result = await evaluate(async () => {
            await resetReports();
            await store.runAtomicSaveBatch(() => {store.activeData.history[0].machineId = 'B';});
            const cached = app.buildCalendarRenderCache();
            const done = app.isScheduledTaskOccurrenceDone(store.activeData.tasks[0], '2026-11-01', store.activeData.history, cached);
            const header = '日付,機械名,型式,作業内容,対応種別,ライン';
            await importReports(header + ',予定ID,予定日,予定の部署ID\n2026-11-05,包装機A,PA,記録1,定期,1,weekly-A,2026-11-01,他部署');
            const review = document.querySelector('.history-import-review[open]');
            const warned = review.textContent.includes('履歴のみ');
            await review.querySelector('#history-import-review-save').onclick();
            await importReports(header + '\n2026-11-08,包装機B,PB,週次点検,定期,1');
            return {done, warned, imported:store.activeData.history.slice(1).map(h => [h.machineId,h.taskId || '']),
                tasks:store.activeData.tasks.length, pending:pending('2026-11-01')};
        });
        assert.deepEqual(result, {done:false,warned:true,imported:[['A',''],['B','']],tasks:2,pending:['A','B']});
    });

    await t.test('a delayed legacy one-off restores its scheduled date and original archived machine across reload', async () => {
        await evaluate(async () => {
            await resetReports();
            await store.runAtomicSaveBatch(() => {
                const data = store.activeData;
                data.machines.push({...data.machines[0], id:'replacement'});
                data.machines[0].deleted = true;
                data.tasks[0].periodDays = 0;
                data.tasks[0].deleted = true;
                data.history[0].isSingleMaintenance = true;
                delete data.history[0].scheduledDate;
            });
            app.switchView('history');
            document.getElementById('hist-filter-period').value = 'all';
            app.renderHistory();
            const csv = captureExport('exportHistoryAsCSV');
            await store.runAtomicSaveBatch(() => {store.activeData.history = [];});
            await importReports(csv);
        });
        const other = await harness.newPage();
        try {
            const result = await other.evaluate(`store.activeData.history.map(h => [h.machineId,h.taskId,h.scheduledDate,h.date,app.getHistoryTypeKey(h)])`);
            assert.deepEqual(result, [['A','weekly-A','2026-11-01','2026-11-03','singleMaintenance']]);
        } finally { await other.close(); }
    });

    await t.test('part cards retain fractional stock and usage and distinguish explicit zero, fallback and missing prices', async () => {
        const result = await evaluate(async () => {
            await resetReports();
            app.switchView('analysis');
            app.analysisMode = 'parts';
            document.getElementById('analysis-filter-period').value = 'all';
            const card = () => {
                app.renderAnalysis();
                return [...document.querySelectorAll('#analysis-container .card')].find(c => c.querySelector('h4').textContent === '潤滑油').innerText.replace(/\s+/g,' ');
            };
            const zero = card();
            await store.runAtomicSaveBatch(() => {store.activeData.partsMaster[0].priceRaw = '';});
            const fallback = card();
            await store.runAtomicSaveBatch(() => {store.activeData.history[0].replacedParts[0].price = null;});
            return {zero, fallback, missing:card()};
        });
        assert.match(result.zero, /¥0\b/);
        assert.match(result.zero, /現在庫状況 0\.4 g/);
        assert.match(result.zero, /合計使用数 \/ 消費ペース 0\.25 g/);
        assert.match(result.fallback, /¥1,200/);
        assert.match(result.missing, /価格未設定/);
    });

    await t.test('automatic and manual skill ratings agree in the grid, both filters and CSV after reload', async () => {
        await evaluate(async () => {
            await resetReports();
            await store.runAtomicSaveBatch(() => {
                const data = store.activeData, base = data.history[0];
                data.history.push({...base, id:'repeat', isFirstTime:false, workers:['再発のみ'], taskContent:'除外する作業', taskId:null});
                data.history.push({...base, id:'hidden', hideFromSkillMap:true, workers:['非表示'], taskContent:'非表示の作業', taskId:null});
            });
        });
        await reloadApp(page, 'skill ratings after reload');
        const result = await evaluate(async () => {
            app.switchView('workers');
            const read = async () => {
                await app.renderWorkers();
                let csv;
                const download = app.downloadCSV;
                try {app.downloadCSV = (_, text) => {csv = text;}; app.exportSkillMapAsCSV();}
                finally {app.downloadCSV = download;}
                return {csv: app.parseCSV(csv), chip:document.querySelector('#workers-container .skill-chip.active')?.textContent || ''};
            };
            const normal = await read();
            app.toggleSkillRiskFilter();
            const risk = await read();
            app.toggleSkillSoloFilter();
            const solo = await read();
            await app.saveSkillEval('佐藤','A__週次点検','△');
            const manualSolo = await read();
            app.toggleSkillRiskFilter();
            const manualRisk = await read();
            return {normal,risk,solo,manualSolo,manualRisk};
        });
        assert.deepEqual(result.normal.csv[0], ['作業内容','機械名','型式','佐藤']);
        assert.equal(result.normal.csv.length, 2);
        assert.equal(result.normal.chip, '○');
        assert.equal(result.normal.csv[1][3], '○');
        assert.deepEqual(result.risk, {csv:[result.normal.csv[0]],chip:''});
        assert.deepEqual(result.solo, result.normal);
        assert.deepEqual(result.manualSolo, result.risk);
        assert.equal(result.manualRisk.chip, '△');
        assert.equal(result.manualRisk.csv[1][3], '△');
    });
});

test('handover notebook, historical plan names, standard prices and existing ToDo assignments', { timeout: 120000 }, async t => {
    const harness = await launchHarness();
    t.after(() => harness.close());
    const { page } = harness;
    const evaluate = fn => page.evaluate(`(${fn.toString()})()`);

    await t.test('completing the early request from the late notebook keeps both private entries, members and pending typing', async () => {
        await evaluate(async () => {
            await maintenanceLazyFeatures.loadNotebook();
            await maintenanceLazyFeatures.loadPhotos();
            const d = store.activeData, date = '2026-11-03';
            const row = (id, group, text) => ({id, group, text, html: text});
            d.shiftNotebooks = {[date]: {
                early: {members:['佐藤'], rows:[row('p', '未設定', '早番専用・給油')]},
                late: {members:['田中'], rows:[row('p', '未設定', '遅番専用・振動確認')]},
                sharedRows: [row('shared', '貫通表示', '共通の点検')]
            }};
            d.localTodoWorkers = [{id:'sato', name:'佐藤'}, {id:'tanaka', name:'田中'}];
            const source = {dateStr:date, shift:'early', rowId:'shared'};
            const todo = {id:'job', title:'包装機の再点検', status:'todo', isRequest:true, assignedTo:['sato'], requestedBy:'tanaka', shiftRequestSource:source};
            d.localTodos = [todo];
            app.appendShiftTodoFeedback(todo, 'start');
            await store.save();
            await app.openShiftNotebookModal(date, 'late');
            const late = document.querySelector('[data-shift-row-id="p"] .shift-note-text');
            late.append('・追記');
            late.dispatchEvent(new Event('input', {bubbles:true}));
            // A same-ID private row in a different shift must never receive another shift's stamp.
            app.appendShiftTodoFeedback({...todo, id:'private', shiftRequestSource:{...source, rowId:'p'}}, 'progress');
            document.querySelector('[data-shift-row-id="shared"] .shift-todo-feedback.request').click();
            await app.renderKanbanLocalTodos();
            window.prompt = () => '異常なし';
            await app.moveKanbanTodo('job', 'done');
            await store.save();
        });
        await reloadApp(page, 'notebook handover reload');
        const result = await evaluate(async () => {
            await maintenanceLazyFeatures.loadNotebook();
            const day = store.activeData.shiftNotebooks['2026-11-03'];
            const html = document.createElement('div');
            html.innerHTML = day.sharedRows[0].html;
            return {early:day.early.members, earlyRow:day.early.rows[0].text, late:day.late.members,
                lateRow:day.late.rows[0].text, done:html.querySelectorAll('.shift-todo-feedback.done').length,
                stamp:html.querySelector('.shift-todo-feedback.done')?.textContent, status:store.activeData.localTodos[0].status};
        });
        assert.deepEqual(result.early, ['佐藤']);
        assert.match(result.earlyRow, /早番専用・給油/);
        assert.match(result.earlyRow, /ToDo進行中/);
        assert.deepEqual(result.late, ['田中']);
        assert.equal(result.lateRow, '遅番専用・振動確認・追記');
        assert.equal(result.done, 1);
        assert.match(result.stamp, /異常なし/);
        assert.equal(result.status, 'done');
    });

    await t.test('two plan renames keep the recorded title in history, search and CSV and the explicit skill rating', async () => {
        await evaluate(async () => {
            const d = store.activeData;
            d.machineCategories = ['包装機'];
            d.machines = [{id:'m', name:'包装機', model:'P1', lineNo:'1', category:'包装機'}];
            d.tasks = [{id:'plan', machineId:'m', content:'ベルト目視点検', startDate:'2026-10-25', periodDays:7}];
            d.history = [{id:'r', machineId:'m', taskId:'plan', date:'2026-11-03', scheduledDate:'2026-11-01',
                isSudden:false, isFirstTime:true, workers:['佐藤'], notes:'注油済み', replacedParts:[]}];
            d.skillEvaluations = {'佐藤':{'m__ベルト目視点検':'△'}};
            await store.save();
            for (const name of ['ベルト確認', 'ベルト張力確認']) {
                await app.openMachineModal('m');
                document.querySelector('#f-tasks-container .t-content').value = name;
                await app.saveModalData('machine');
            }
        });
        await reloadApp(page, 'renamed plan reload');
        const result = await evaluate(async () => {
            await maintenanceLazyFeatures.loadNotebook();
            app.switchView('history');
            document.getElementById('hist-filter-period').value = 'all';
            await app.renderHistory();
            const title = document.querySelector('.history-main-content').textContent.trim();
            let csv;
            const download = app.downloadCSV;
            try {app.downloadCSV = (_, text) => {csv = text;}; app.exportHistoryAsCSV();}
            finally {app.downloadCSV = download;}
            const historyMatches = name => app.collectUnifiedSearchResults(name, 'all').filter(row => row.type === 'history').length;
            const oldMatches = historyMatches('ベルト目視点検'), newMatches = historyMatches('ベルト張力確認');
            app.switchView('workers');
            await app.renderWorkers();
            return {title, csvTitle:app.parseCSV(csv)[1][6], oldMatches, newMatches, current:store.activeData.tasks[0].content,
                skill:document.querySelector('#workers-container .skill-chip.active')?.textContent,
                label:document.getElementById('workers-container').innerText.includes('ベルト張力確認')};
        });
        assert.deepEqual(result, {title:'ベルト目視点検', csvTitle:'ベルト目視点検', oldMatches:1, newMatches:0, current:'ベルト張力確認', skill:'△', label:true});
    });

    await t.test('preview and save agree for grouped and full-width weighted prices and leave a malformed card open', async () => {
        const result = await evaluate(async () => {
            store.activeData.partsMaster = [{name:'シール', model:'x1', price:100, priceRaw:'100', stock:4, minStock:1, unit:'g'}];
            await app.openPartMasterModal('シール','x1');
            const input = document.getElementById('pm-price-raw');
            const change = raw => {input.value = raw; input.dispatchEvent(new Event('input', {bubbles:true}));};
            change('１２，００');
            document.getElementById('pm-stock').value = '9';
            await app.saveModalData('part-master');
            const invalid = !input.validity.valid && !document.getElementById('modal-overlay').classList.contains('hidden');
            const original = store.activeData.partsMaster[0].stock;
            change('1,200');
            const plain = document.getElementById('pm-price-hint').textContent;
            await app.saveModalData('part-master');
            const first = store.activeData.partsMaster[0].price;
            await app.openPartMasterModal('シール','x1');
            const second = document.getElementById('pm-price-raw');
            second.value = '１５，０００ ／ ２０';
            second.dispatchEvent(new Event('input', {bubbles:true}));
            const perGram = document.getElementById('pm-price-hint').textContent;
            await app.saveModalData('part-master');
            return {invalid, original, plain, first, perGram};
        });
        assert.equal(result.invalid, true);
        assert.equal(result.original, 4);
        assert.match(result.plain, /1,200/);
        assert.equal(result.first, 1200);
        assert.match(result.perGram, /0\.7500/);
        await reloadApp(page, 'weighted part price reload');
        assert.deepEqual(await evaluate(() => {
            const {price, priceRaw, stock} = store.activeData.partsMaster[0];
            return {price,priceRaw,stock};
        }), {price:0.75, priceRaw:'15000/20', stock:9});
    });

    await t.test('support staff remain on existing requests and archived ToDos until explicitly handed off', async () => {
        await evaluate(async () => {
            await maintenanceLazyFeatures.loadNotebook();
            const d = store.activeData;
            d.shiftNotebookGroupPresets = [{name:'A班', members:['佐藤','田中']}];
            d.shiftNotebookMemberTypes = {'佐藤':'core','田中':'core'};
            d.localTodoWorkers = [{id:'sato', name:'佐藤'},{id:'tanaka', name:'田中'}];
            d.localTodos = [{id:'work', title:'給油依頼', description:'確認', status:'todo', isRequest:true, assignedTo:['sato','tanaka'], requestedBy:'sato'},
                {id:'past', title:'実施済み', archived:true, status:'done', assignedTo:['sato'], requestedBy:'sato'}];
            await store.save();
            await app.openShiftMemberTypeManageModal();
            const type = [...document.querySelectorAll('#modal-content select')].find(s => s.getAttribute('onchange').includes('佐藤'));
            type.value = 'support';
            type.dispatchEvent(new Event('change', {bubbles:true}));
            app.closeModal();
            app.changeKanbanTodoWorker('__all__');
            await app.renderKanbanLocalTodos();
            app.openKanbanTodoModal('todo','work');
            document.getElementById('kt-task-desc').value = '備考追記';
            await app.saveKanbanTodoFromModal();
        });
        await reloadApp(page, 'support worker reload');
        const result = await evaluate(async () => {
            await maintenanceLazyFeatures.loadNotebook();
            app.changeKanbanTodoWorker('__all__');
            await app.renderKanbanLocalTodos();
            const d = store.activeData;
            const existing = d.localTodos.find(todo => todo.id === 'work');
            const before = [...existing.assignedTo];
            app.openKanbanTodoModal('todo');
            const newOptions = [...document.querySelectorAll('.kt-worker-check input')].map(el => el.value);
            app.closeKanbanTodoModal();
            app.openKanbanTodoModal('todo','work');
            const old = document.querySelector('.kt-worker-check input[value="sato"]');
            const label = old?.checked && old.closest('label').textContent.trim();
            old.checked = false;
            await app.saveKanbanTodoFromModal();
            return {before, newOptions, label, assigned:existing.assignedTo, requestedBy:app.getKanbanTodoWorkerName(existing.requestedBy),
                archived:app.getKanbanTodoWorkerName(d.localTodos.find(todo => todo.id === 'past').assignedTo[0]), desc:existing.description};
        });
        assert.deepEqual(result, {before:['sato','tanaka'], newOptions:['all','tanaka'], label:'佐藤',
            assigned:['tanaka'], requestedBy:'佐藤', archived:'佐藤', desc:'備考追記'});
    });
});

test('duplicate part registration, daily consumption, deleted workers and CSV builder validation', { timeout: 120000 }, async t => {
    const harness = await launchHarness();
    t.after(() => harness.close());
    const { page } = harness;
    const run = fn => page.evaluate('(' + fn.toString() + ')()');
    await run(async () => {
        await maintenanceLazyFeatures.loadNotebook();
        await maintenanceLazyFeatures.loadPhotos();
        window.confirm = () => true;
        window.prompt = () => '実行';
        await store.runAtomicSaveBatch(() => Object.assign(store.activeData, {
            machines: [{ id: 'm', name: '組立機', model: 'A1', lineNo: '1', category: '加工' }], machineCategories: ['加工'],
            tasks: [], history: [], archivedParts: [], partStockMovements: [],
            partsMaster: [{ name: '軸受', model: 'B1', unit: '個', stock: 12, minStock: 3, price: 800, priceRaw: '800',
                shelf: 'A-2', supplier: 'A商事', seeds: [{ name: '旧軸受', model: 'X1' }] }]
        }));
        app.updateDataLists();
    });

    await t.test('a duplicate or alias cannot write stock, and the registered card opens with its saved values', async () => {
        const result = await run(async () => {
            app.switchView('analysis');
            const add = [...document.querySelectorAll('button')].find(b => b.textContent.trim() === '新規部品登録');
            const fill = (id, value) => {
                const field = document.getElementById('pm-' + id);
                field.value = value;
                field.dispatchEvent(new Event('input', { bubbles: true }));
            };
            const snapshot = () => JSON.stringify([store.activeData.partsMaster, store.activeData.partStockMovements]);
            const original = snapshot();
            add.click(); fill('name', '軸受'); fill('model', ' ｂ１ ');
            await app.saveModalData('part-master');
            const protectedStock = original === snapshot();
            fill('name', '旧軸受'); fill('model', 'x1');
            const notice = document.getElementById('pm-existing-part');
            const matched = !notice.hidden && notice.innerText.includes('軸受 [B1]');
            notice.querySelector('button').click();
            const values = ['name', 'model', 'stock', 'min-stock', 'price-raw', 'shelf', 'supplier'].map(id => document.getElementById('pm-' + id).value);
            app.closeModal();
            add.click(); fill('name', '軸受'); fill('model', 'B1'); fill('model', 'B2'); fill('stock', '2');
            const clear = document.getElementById('pm-existing-part').hidden;
            await app.saveModalData('part-master');
            return { protectedStock, matched, values, clear, cards: store.activeData.partsMaster.map(p => [p.model, p.stock]),
                moves: store.activeData.partStockMovements.map(m => [m.partModel, m.delta]) };
        });
        assert.equal(result.protectedStock, true);
        assert.equal(result.matched, true);
        assert.deepEqual(result.values, ['軸受', 'B1', '12', '3', '800', 'A-2', 'A商事']);
        assert.equal(result.clear, true);
        assert.deepEqual(result.cards, [['B1', 12], ['B2', 2]]);
        assert.deepEqual(result.moves, [['B2', 2]]);
    });

    await t.test('a part created while the registration form is saving retains its original stock and ledger', async () => {
        const result = await run(async () => {
            app.openPartMasterModal('', '');
            document.getElementById('pm-name').value = '入荷品';
            document.getElementById('pm-model').value = 'ｄ１';
            const save = store.runAtomicSaveBatch, alert = window.alert;
            try {
                window.alert = () => {};
                store.runAtomicSaveBatch = async function (mutate) {
                    this.runAtomicSaveBatch = save;
                    await save.call(this, () => this.updatePartMaster('入荷品', 'D1', { stock: 9, price: 800, unit: '個' }));
                    return save.call(this, mutate);
                };
                await app.saveModalData('part-master');
                const notice = document.getElementById('pm-existing-part');
                const card = store.getPartMaster('入荷品', 'D1');
                return { notice: notice && !notice.hidden, stock: card.stock, price: card.price,
                    movements: store.getPartStockMovements(card.name, card.model).map(move => move.delta) };
            } finally {
                store.runAtomicSaveBatch = save;
                window.alert = alert;
                app.closeModal();
            }
        });
        assert.deepEqual(result, { notice: true, stock: 9, price: 800, movements: [9] });
    });

    await t.test('split lines and aliases on one day remain unmeasured until a different day has positive usage', async () => {
        const result = await run(async () => {
            const part = { name: '軸受', model: 'B1', unit: '個', count: 2, price: 800 };
            const record = { id: 'one', machineId: 'm', machineCategory: '加工', lineNo: '1', date: '2026-01-02', workTime: 15,
                workers: ['中村'], errorContent: '軸受を交換', isSudden: true, replacedParts: [part] };
            await store.runAtomicSaveBatch(() => { store.activeData.history = [record]; });
            app.switchView('analysis'); app.analysisMode = 'parts';
            document.getElementById('analysis-filter-period').value = 'all';
            const metrics = async () => {
                await app.renderAnalysis();
                const card = [...document.querySelectorAll('#analysis-container .card')].find(c => c.innerText.includes('B1'));
                return ['合計使用数 / 消費ペース', '年間推定消費量', '年間推定コスト'].map(label =>
                    [...card.querySelectorAll('div')].find(el => !el.childElementCount && el.textContent === label).nextElementSibling.textContent.trim());
            };
            const combined = await metrics();
            await app.openHistoryEditForm('one');
            document.querySelector('#s-parts-container .p-count').value = '1';
            app.addPartRow({ name: '旧軸受', model: 'X1', unit: '個', count: 1, price: 800 }, true);
            await app.saveModalData('edit-history');
            await store.runAtomicSaveBatch(() => {
                store.activeData.history.push({ ...record, id: 'zero', date: '2026-01-07', replacedParts: [{ ...part, count: 0 }] });
            });
            const split = await metrics();
            await store.runAtomicSaveBatch(() => {
                store.activeData.history.push({ ...record, id: 'two', date: '2026-01-12', replacedParts: [{ ...part, count: 3 }] });
            });
            return { combined, split, counts: store.activeData.history[0].replacedParts.map(p => p.count), twoDays: await metrics() };
        });
        assert.deepEqual(result.combined, ['2 個', '計測中...', '-']);
        assert.deepEqual(result.counts, [1, 1]);
        assert.deepEqual(result.split, result.combined);
        assert.deepEqual(result.twoDays, ['5 個', '182.5 個', '¥146,000']);
    });

    await t.test('a permanent deletion keeps named history and former-worker hours after restart and backup restore', async () => {
        await run(async () => {
            const record = { id: 'repair', machineId: 'm', date: app.getLocalDateString(), isSudden: true,
                workTime: 45, workers: ['中村'], errorContent: '調整', replacedParts: [] };
            await store.runAtomicSaveBatch(() => {
                Object.assign(store.activeData, { history: [record], archivedWorkers: [], skillEvaluations: { '中村': { 'm__調整': '△' } } });
                store.data.departments.push({ id: 'second', name: '第二部署' });
                store.data.deptData.second = { machines: [], tasks: [], history: [], manualSkills: [], skillEvaluations: { '中村': { '別項目': '○' } } };
            });
            localStorage.setItem('skillEvaluations', JSON.stringify({ '中村': { 'm__調整': '△' } }));
            app.switchView('worktime'); app.workTimeGroupBy = 'worker';
            document.getElementById('worktime-filter-period').value = 'all';
            await app.renderWorkTime();
            document.querySelector('button[onclick*="archiveWorkerFromWorktime"]').click();
            await store.waitForSaveQueueIdle();
            app.openWorkerMaintenance(); app.setAdminManagementTab('archive');
            document.querySelector('button[onclick*="hardDeleteWorker"]').click();
        });
        await page.waitFor("store.isWorkerDeleted('中村') && !app._hardDeleteInProgress", 'archived worker deletion saved');
        await reloadApp(page, 'deleted worker remains retired after reload');
        const result = await run(async () => {
            const full = store.exportAsJSON(), single = store.exportCurrentDeptAsJSON();
            const restored = await store.importFromJSON(full);
            const singleRestored = await store.importToCurrentDeptFromJSON(single);
            await app.saveSkillEval('中村', 'm__調整', '○');
            app.switchView('worktime'); app.workTimeGroupBy = 'worker';
            document.getElementById('worktime-filter-period').value = 'all';
            await app.renderWorkTime(); app.updateDataLists();
            app.openWorkerMaintenance(); app.setAdminManagementTab('archive');
            const skill = app.getSkillMapData();
            return { restored, singleRestored: singleRestored.success, history: store.activeData.history[0].workers,
                rows: app._workTimeEvidenceContext.results.map(r => [r.name, r.totalTime]), workers: skill.workers,
                rating: skill.getEffectiveVal('中村', 'm__調整'), savedRating: store.activeData.skillEvaluations['中村'] ?? null,
                roster: store.getWorkers(), suggestions: [...document.querySelectorAll('#list-workers option')].map(o => o.value),
                canRestore: !!document.querySelector('[onclick*="toggleWorkerArchive"]'), global: JSON.parse(full).skillEvaluations['中村'],
                otherDepartment: store.data.deptData.second.skillEvaluations['中村'], singleDeleted: JSON.parse(single).data.deletedWorkers };
        });
        assert.equal(result.restored && result.singleRestored, true);
        assert.deepEqual(result.history, ['中村']);
        assert.deepEqual(result.rows, [['旧作業者合計', 45]]);
        assert.deepEqual([result.workers, result.roster, result.suggestions], [[], [], []]);
        assert.equal(result.rating, ''); assert.equal(result.savedRating, null); assert.equal(result.canRestore, false);
        assert.deepEqual(result.global, { '別項目': '○' }); assert.deepEqual(result.otherDepartment, result.global);
        assert.deepEqual(result.singleDeleted, ['中村']);
    });

    await t.test('CSV creation focuses each missing required field and the corrected file can be imported', async () => {
        const result = await run(async () => {
            app.openHistoryCsvBuilder();
            const day = app.getLocalDateString();
            const body = document.getElementById('history-csv-builder-body');
            body.querySelector('[data-field="machine"]').value = '組立機'; body.querySelector('[data-field="content"]').value = '午前点検';
            app.addHistoryCsvBuilderRow({ content: '　 ', partName: 'グリス', partCount: '5', partUnit: 'g' });
            const row = body.lastElementChild;
            const button = document.querySelector('button[onclick="app.downloadHistoryCsvBuilder()"]');
            const messages = [];
            let csv, downloads = 0;
            const download = app.downloadCSV;
            try {
                app.downloadCSV = (_, value) => { csv = value; downloads++; };
                for (const [key, value] of [['date', day], ['machine', '組立機'], ['content', '午後点検']]) {
                    button.click();
                    messages.push([document.activeElement.dataset.field, document.activeElement.validationMessage, downloads]);
                    const field = row.querySelector('[data-field="' + key + '"]');
                    field.value = value; field.dispatchEvent(new Event('input', { bubbles: true }));
                }
                button.click();
            } finally { app.downloadCSV = download; }
            app.openHistoryImportModal();
            const previousIds = new Set(store.activeData.history.map(h => h.id));
            const files = new DataTransfer(); files.items.add(new File([csv], '作成した履歴.csv', { type: 'text/csv' }));
            document.getElementById('hist-csv-upload').files = files.files;
            window.confirm = () => true;
            const feedback = [], alert = window.alert;
            try {
                window.alert = message => feedback.push(message);
                await app.processHistoryImportCSV();
                const dialog = document.querySelector('.history-import-errors[open], .history-import-review[open]');
                if (dialog) feedback.push(dialog.innerText);
            } finally { window.alert = alert; }
            const imported = store.activeData.history.filter(h => !previousIds.has(h.id)).map(h => h.errorContent).sort();
            const [headers, ...dataRows] = app.parseCSV(csv);
            const unitColumn = headers.findIndex(header => header.startsWith('部品単位'));
            return { messages, downloads, imported, feedback, units: dataRows.map(line => line[unitColumn]) };
        });
        assert.deepEqual(result.messages.map(([key, , count]) => [key, count]), [['date', 0], ['machine', 0], ['content', 0]]);
        for (const [, message] of result.messages) assert.match(message, /入力2行目/);
        assert.match(result.messages[2][1], /作業内容/);
        assert.equal(result.downloads, 1);
        assert.deepEqual(result.units, ['', 'g']);
        assert.deepEqual(result.imported, ['午前点検', '午後点検'], result.feedback.join('\n'));
    });
});

test('registered CSV worker names, monthly maintenance dates, substitute units and legacy ToDo deadlines', { timeout: 120000 }, async t => {
    const harness = await launchHarness();
    t.after(() => harness.close());
    const { page } = harness;
    const run = fn => page.evaluate('(' + fn.toString() + ')()');
    await run(async () => {
        await maintenanceLazyFeatures.loadNotebook();
        await maintenanceLazyFeatures.loadPhotos();
        window.confirm = () => true;
        await store.runAtomicSaveBatch(() => Object.assign(store.activeData, {
            machines: [{ id: 'm', name: '組立機', model: 'L-1', lineNo: '1', category: '加工' }],
            machineCategories: ['加工'], tasks: [], history: [], partsMaster: []
        }));
        app.updateDataLists();
    });

    await t.test('exporting and importing preserves parenthesized names and person-minutes', async () => {
        const result = await run(async () => {
            const record = { id: 'crew', machineId: 'm', date: app.getLocalDateString(), lineNo: '1',
                isSudden: true, errorContent: '共同点検', workers: ['山田（A）', '山田（B）'], workTime: 30 };
            await store.runAtomicSaveBatch(() => { store.activeData.history = [record, { ...record, id: 'kana',
                errorContent: '動作確認', workers: ['鈴木', '鈴木（スズキ）'], workTime: 10 }]; });
            app.switchView('history'); app.clearCurrentViewSearchAndFilters();
            document.getElementById('hist-filter-period').value = 'all';
            await app.renderHistory();
            let csv;
            const download = app.downloadCSV;
            try { app.downloadCSV = (_, text) => { csv = text; }; app.exportHistoryAsCSV(); }
            finally { app.downloadCSV = download; }
            await store.runAtomicSaveBatch(() => { store.activeData.history = []; });
            app.openHistoryImportModal();
            const files = new DataTransfer(); files.items.add(new File([csv], '履歴.csv', { type: 'text/csv' }));
            document.getElementById('hist-csv-upload').files = files.files;
            await app.processHistoryImportCSV();
            await new Promise(requestAnimationFrame);
            return Object.fromEntries(store.activeData.history.map(h => [h.errorContent, [h.workers, app.getWorkTimeContribution(h, 'worker', '')]]));
        });
        assert.deepEqual(result, { '共同点検': [['山田（A）', '山田（B）'], 60], '動作確認': [['鈴木', '鈴木（スズキ）'], 20] });
    });

    await t.test('the remaining list opens every displayed date and completing one removes only that occurrence', async () => {
        const result = await run(async () => {
            const weekly = { id: 'weekly', machineId: 'm', content: '毎週点検', startDate: '2026-10-26', periodDays: 7 };
            await store.runAtomicSaveBatch(() => {
                store.activeData.machines.push({ id: 'retired', name: '旧機', deleted: true });
                store.activeData.tasks = [weekly, { ...weekly, id: 'hidden' }, { ...weekly, id: 'retired-plan', machineId: 'retired' }];
                store.activeData.archivedMaintenanceTasks = ['hidden'];
            });
            app.switchView('machines');
            document.getElementById('global-search').value = '以前の検索';
            const openMonth = month => {
                app.switchView('calendar'); app.currentDate = new Date(2026, month - 1, 1); app.renderCalendar();
                document.querySelector('[onclick="app.openRemainingMaintenanceList()"]').click();
            };
            const dueRows = () => [...document.querySelectorAll('#machines-list .maintenance-next-due')];
            const state = () => [Number(document.getElementById('cal-stat-remaining').textContent), dueRows().map(el => el.textContent)];
            openMonth(11);
            const before = state();
            dueRows().find(el => el.textContent === '2026-11-16').closest('tr').querySelector('.maintenance-list-actions .primary-btn').click();
            const scheduled = document.getElementById('c-scheduled-date').value;
            document.getElementById('c-date').value = '2026-11-19';
            document.getElementById('c-work-time').value = '15';
            document.getElementById('c-workers').value = '点検担当';
            document.getElementById('c-category').value = 'clean';
            await app.saveModalData('complete');
            const after = state();
            const record = store.activeData.history.find(h => h.taskId === weekly.id);
            openMonth(12);
            return { before, scheduled, after, actual: record?.date, savedDate: record?.scheduledDate, december: state() };
        });
        const dates = ['2026-11-02', '2026-11-09', '2026-11-16', '2026-11-23', '2026-11-30'];
        assert.deepEqual(result.before, [5, dates]);
        assert.equal(result.scheduled, dates[2]); assert.equal(result.savedDate, dates[2]); assert.equal(result.actual, '2026-11-19');
        assert.deepEqual(result.after, [4, dates.filter(date => date !== result.scheduled)]);
        assert.deepEqual(result.december, [4, ['2026-12-07', '2026-12-14', '2026-12-21', '2026-12-28']]);
    });

    await t.test('incompatible substitute units have separate quantities, observation days and prices', async () => {
        const result = await run(async () => {
            const old = { name: 'グリスカートリッジ', model: 'OLD', unit: '個', stock: 5, price: 800, priceRaw: '800' };
            const next = { name: '補充グリス', model: 'NEW', unit: 'g', stock: 1200, price: 2, priceRaw: '2' };
            const usage = (id, date, part, count, unit = part.unit, price = null) => ({ id, date, machineId: 'm', isSudden: true,
                errorContent: '補充', replacedParts: [{ name: part.name, model: part.model, count, unit, price }] });
            await store.runAtomicSaveBatch(() => {
                Object.assign(store.activeData, { partsMaster: [old, next], partStockMovements: [],
                    history: [usage('old1', '2026-11-01', old, 2), usage('new1', '2026-11-11', next, 100)] });
            });
            app.switchView('analysis'); app.analysisMode = 'parts';
            document.getElementById('analysis-filter-period').value = 'all';
            app.openSubstituteModal(old.name, old.model);
            document.getElementById('sub-new-name').value = next.name;
            document.getElementById('sub-new-model').value = next.model;
            await app.saveModalData('substitute');
            const metrics = () => {
                app.renderAnalysis();
                const card = [...document.querySelectorAll('#analysis-container .card')].find(c => c.querySelector('h4').textContent === next.name);
                return ['合計使用数 / 消費ペース', '年間推定消費量', '年間推定コスト'].map(label =>
                    [...card.querySelectorAll('div')].find(el => !el.childElementCount && el.textContent === label).nextElementSibling.innerText.split('\n'));
            };
            const first = metrics();
            await store.runAtomicSaveBatch(() => {
                store.activeData.history.push(usage('old2', '2026-11-11', old, 1), usage('new2', '2026-11-21', next, 0.1, 'kg', 2000));
            });
            return { first, later: metrics(), stock: store.activeData.partsMaster.map(p => p.stock), moves: store.activeData.partStockMovements.length };
        });
        assert.deepEqual(result.first, [['100 g', '2 個'], ['g　計測中...', '個　計測中...'], ['g　-', '個　-']]);
        assert.deepEqual(result.later, [['200 g', '3 個'], ['7,300 g', '109.5 個'], ['g　¥14,600', '個　¥87,600']]);
        assert.deepEqual(result.stock, [5, 1200]); assert.equal(result.moves, 0);
    });

    await t.test('rescheduling and clearing an older ToDo synchronize both deadline formats through a restart', async () => {
        const changed = await run(async () => {
            await store.runAtomicSaveBatch(() => { store.activeData.localTodos = [{ id: 'old', title: '治具を点検',
                dueDate: '2026-09-10', deadline: '2026-09-10T13:17', done: false, isRequest: true, createdAt: '2026-08-10T02:00:00Z' }]; });
            app.switchView('todos'); app.openKanbanTodoModal('todo', 'old');
            const date = () => document.getElementById('kt-task-deadline-date');
            const time = () => document.getElementById('kt-task-deadline-time');
            const initial = [date().value, time().value];
            date().value = '2026-09-15'; time().value = '14:10';
            await app.saveKanbanTodoFromModal();
            const task = store.activeData.localTodos.find(todo => todo.id === 'old');
            const rescheduled = [task.deadlineDate, task.dueDate, task.deadline];
            app.openKanbanTodoModal('todo', 'old'); date().value = '';
            await app.saveKanbanTodoFromModal();
            return { initial, rescheduled };
        });
        assert.deepEqual(changed.initial, ['2026-09-10', '13:17']);
        assert.deepEqual(changed.rescheduled, ['2026-09-15', '2026-09-15', '2026-09-15T14:10']);
        await reloadApp(page, 'cleared deadline remains saved after reload');
        const cleared = await run(async () => {
            await maintenanceLazyFeatures.loadNotebook();
            app.switchView('todos'); app.openKanbanTodoModal('todo', 'old');
            const todo = store.activeData.localTodos.find(t => t.id === 'old');
            return [todo.dueDate, todo.deadline, todo.deadlineTime, document.getElementById('kt-task-deadline-date').value,
                document.getElementById('kt-task-deadline-time').value, app.getKanbanDeadlineStatus(todo, new Date(2026, 10, 29))];
        });
        assert.deepEqual(cleared, ['', '', '', '', '', '']);
    });
});

test('part master units, maintenance CSV round trips, low stock and ToDo archive dates', { timeout: 120000 }, async t => {
    const harness = await launchHarness();
    t.after(() => harness.close());
    const { page } = harness;
    const evaluate = fn => page.evaluate('(' + fn.toString() + ')()');
    await page.send('Emulation.setTimezoneOverride', { timezoneId: 'Asia/Tokyo' });
    await evaluate(async () => {
        await maintenanceLazyFeatures.loadNotebook();
        window.confirm = () => true;
        await store.runAtomicSaveBatch(() => Object.assign(store.activeData, {
            machines: [{ id: 'press', name: '検査機', model: 'P1', lineNo: '1', category: '検査' }], machineCategories: ['検査'],
            tasks: [], history: [], partsMaster: [], partStockMovements: [], archivedParts: [], localTodos: [], localTodoLogs: []
        }));
        app.updateDataLists();
    });

    await t.test('a unit change preserves the stock, ledger and ability to edit the original record', async () => {
        const result = await evaluate(async () => {
            await store.runAtomicSaveBatch(() => {
                store.updatePartMaster('シール', 'A1', { stock: 10, minStock: 3, unit: '個' });
                const part = { name: 'シール', model: 'A1', count: 3, unit: '個', price: 800 };
                store.activeData.history.push({ id: 'repair', machineId: 'press', date: app.getLocalDateString(), lineNo: '1',
                    workers: ['田中'], isSudden: true, errorContent: '交換', workTime: 15, replacedParts: [part], stockTracking: 'ledger' });
                store.adjustStock(part.name, part.model, -3, { unit: '個', source: 'maintenance', sourceId: 'repair' });
            });
            app.openPartMasterModal('シール', 'A1');
            const field = document.getElementById('pm-unit');
            field.value = 'g';
            field.dispatchEvent(new Event('change', { bubbles: true }));
            await app.saveModalData('part-master');
            const message = field.validationMessage;
            const stillOpen = document.getElementById('modal-container').dataset.modalType;
            app.closeModal();
            await app.openHistoryEditForm('repair');
            document.getElementById('e-notes').value = '漏れ確認済み';
            await app.saveModalData('edit-history');
            const master = store.getPartMaster('シール', 'A1');
            return { message, stillOpen, balance: [master.stock, master.unit, master.minStock],
                ledger: store.activeData.partStockMovements.map(move => [move.delta, move.unit]),
                notes: store.activeData.history[0].notes };
        });
        assert.match(result.message, /換算できない/);
        assert.equal(result.stillOpen, 'part-master');
        assert.deepEqual(result.balance, [7, '個', 3]);
        assert.deepEqual(result.ledger, [[10, '個'], [-3, '個']]);
        assert.equal(result.notes, '漏れ確認済み');
    });

    await t.test('night work and multiline notes survive a real export and import, including two shifts of equal length', async () => {
        const result = await evaluate(async () => {
            const notes = '\n仮復旧,"異音あり"\r\n翌朝に再点検\n';
            const base = { machineId: 'press', date: app.getLocalDateString(), lineNo: '1', isSudden: true,
                errorContent: '点検', category: 'machine', workers: ['田中'], replacedParts: [], notes, workTime: 30 };
            await store.runAtomicSaveBatch(() => {
                store.activeData.history = [
                    { ...base, id: 'night', startTime: '23:50', endTime: '00:20' },
                    { ...base, id: 'morning', startTime: '08:00', endTime: '08:30' }
                ];
            });
            app.switchView('history');
            app.clearCurrentViewSearchAndFilters();
            document.getElementById('hist-filter-period').value = 'all';
            await app.renderHistory();
            let csv;
            const download = app.downloadCSV;
            try { app.downloadCSV = (_, text) => { csv = text; }; app.exportHistoryAsCSV(); }
            finally { app.downloadCSV = download; }
            await store.runAtomicSaveBatch(() => { store.activeData.history = []; });
            app.openHistoryImportModal();
            const files = new DataTransfer();
            files.items.add(new File([csv], '夜勤.csv', { type: 'text/csv' }));
            document.getElementById('hist-csv-upload').files = files.files;
            await app.processHistoryImportCSV();
            await new Promise(requestAnimationFrame);
            return store.activeData.history.map(h => [h.startTime, h.endTime, h.workTime, h.notes]).sort();
        });
        const notes = '\n仮復旧,"異音あり"\r\n翌朝に再点検\n';
        assert.deepEqual(result, [['08:00', '08:30', 30, notes], ['23:50', '00:20', 30, notes]]);
    });

    await t.test('the fourth shortage opens from the full list and replenishing it updates the dashboard', async () => {
        const result = await evaluate(async () => {
            await store.runAtomicSaveBatch(() => {
                store.activeData.partsMaster = [
                    { name: '軸受', stock: 2 }, { name: 'ばね', stock: 1 }, { name: '油', stock: 2, minStock: 20, unit: 'g' },
                    { name: 'ナット', stock: 0 }, { name: '予備', stock: 3 }, { name: '廃番', stock: 0 }
                ].map(part => ({ model: '', unit: '個', minStock: 2, ...part }));
                store.activeData.archivedParts = ['廃番::'];
            });
            app.switchView('dashboard');
            await app.renderDashboard();
            const stockCard = () => document.querySelector('[data-dashboard-card="stock"]');
            const preview = [...stockCard().querySelectorAll('.hover-shadow.dashboard-clickable')].map(card =>
                store.activeData.partsMaster.find(part => card.innerText.includes(part.name)).name);
            const masterOrder = store.activeData.partsMaster.map(part => part.name);
            stockCard().querySelector('.dashboard-more-btn').click();
            const rows = [...document.querySelectorAll('#modal-content tbody tr')].map(row => [...row.cells].map(cell => cell.innerText));
            document.querySelector('#modal-content [data-stock-part="3"]').click();
            const name = document.getElementById('pm-name').value;
            document.getElementById('pm-stock').value = '5';
            await app.saveModalData('part-master');
            return { name, rows, preview, masterOrder, count: stockCard().querySelector('.badge').innerText, more: !!stockCard().querySelector('.dashboard-more-btn') };
        });
        assert.deepEqual(result.preview, ['ナット', '油', 'ばね']);
        assert.deepEqual(result.masterOrder, ['軸受', 'ばね', '油', 'ナット', '予備', '廃番']);
        assert.deepEqual(result.rows, [['ナット', '0 個', '2 個'], ['油', '2 g', '20 g'], ['ばね', '1 個', '2 個'], ['軸受', '2 個', '2 個']]);
        assert.equal(result.name, '軸受');
        assert.equal(result.count, '3件');
        assert.equal(result.more, false);
    });

    await t.test('night-shift ToDos use the Japanese day for dates and relative search periods', async () => {
        await page.send('Emulation.setTimezoneOverride', { timezoneId: 'America/Los_Angeles' });
        try {
            const result = await evaluate(async () => {
                const before = '2026-12-31T14:59:59Z', after = '2026-12-31T15:30:00Z';
                const todos = [
                    { id: 'created', createdAt: after },
                    { id: 'updated', createdAt: before, updatedAt: after },
                    { id: 'completed', updatedAt: before, completedAt: '2026-12-31T16:30:00+01:00' },
                    { id: 'wall-clock', createdAt: '2027-01-01T00:30:00' },
                    { id: 'date-only', createdAt: '2027-01-01' },
                    { id: 'fallback', completedAt: 'invalid', updatedAt: after },
                    { id: 'before', createdAt: before },
                    { id: 'deadline', deadlineDate: '2026-12-31', completedAt: after },
                    { id: 'legacy-deadline', dueDate: '2026-12-31', createdAt: after },
                    { id: 'undated' }
                ];
                await store.runAtomicSaveBatch(() => {
                    store.activeData.localTodos = todos.map(todo => ({ ...todo, status: 'todo', title: '夜勤 ' + todo.id }));
                });
                const now = Date.now;
                try {
                    Date.now = () => Date.parse(after);
                    const matches = period => app.collectUnifiedSearchResults('夜勤', period)
                        .filter(row => row.type === 'todo').map(row => row.resultKey.slice(5)).sort();
                    app.openShiftNotebookSearchResults('夜勤', 'today');
                    const dates = [...document.querySelectorAll('#modal-content article[data-search-type="todo"]')].map(row => row.dataset.searchDate);
                    app.closeModal();
                    return { today: matches('today'), yesterday: matches('yesterday'), month: matches('this_month'),
                        lastYear: matches('last_year'), all: matches('all'), dates };
                } finally { Date.now = now; }
            });
            const today = ['completed','created','date-only','fallback','updated','wall-clock'];
            const yesterday = ['before','deadline','legacy-deadline'];
            assert.deepEqual(result.today, today);
            assert.deepEqual(result.month, today);
            assert.deepEqual(result.yesterday, yesterday);
            assert.deepEqual(result.lastYear, yesterday);
            assert.deepEqual(result.dates, today.map(() => '2027-01-01'));
            assert.deepEqual(result.all, [...today, ...yesterday, 'undated'].sort());
        } finally {
            await page.send('Emulation.setTimezoneOverride', { timezoneId: 'Asia/Tokyo' });
        }
    });

    await t.test('manual moves persist, and old hand-archived work appears on the local calendar day', async () => {
        await evaluate(async () => {
            const recent = new Date().toISOString();
            const old = '2024-03-05T15:30:00.000Z';
            await store.runAtomicSaveBatch(() => {
                store.activeData.localTodos = [
                    { id: 'manual', title: '今日の清掃', status: 'done', completedAt: recent, updatedAt: recent },
                    { id: 'legacy', title: '夜勤の清掃', status: 'done', archived: true, completedAt: old, updatedAt: old }
                ];
            });
            app.switchView('todos');
            app.changeKanbanTodoWorker('__all__');
            document.querySelector('#kt-list-done .kt-card-archive').click();
            await store.waitForSaveQueueIdle();
        });
        await reloadApp(page, 'archive timestamp persisted');
        const result = await evaluate(async () => {
            await maintenanceLazyFeatures.loadNotebook();
            app.switchView('todos');
            app.toggleKanbanTodoHistory(true);
            const onDay = day => {
                document.getElementById('kt-history-date-from').value = day;
                const end = document.getElementById('kt-history-date-to');
                end.value = day;
                end.dispatchEvent(new Event('change', { bubbles: true }));
                return [...document.querySelectorAll('.kt-history-card b')].map(el => el.innerText);
            };
            const move = store.activeData.localTodos.find(todo => todo.id === 'manual');
            return { saved: !!move.archivedAt && move.updatedAt === move.archivedAt, today: onDay(app.getLocalDateString()),
                localDay: onDay('2024-03-06'), utcDay: onDay('2024-03-05') };
        });
        assert.equal(result.saved, true);
        assert.ok(result.today.some(text => text.includes('今日の清掃')));
        assert.ok(result.localDay.some(text => text.includes('夜勤の清掃')));
        assert.deepEqual(result.utcDay, []);
    });
});

test('guide references and drafts, retired machines and scoped trouble comparisons', { timeout:120000 }, async t => {
    const harness = await launchHarness();
    t.after(() => harness.close());
    const { page } = harness;
    const run = fn => page.evaluate(`(${fn.toString()})()`);
    const loadEditors = () => run(async () => {
        await maintenanceLazyFeatures.loadNotebook();
        await maintenanceLazyFeatures.loadPhotos();
        window.confirm = () => true;
        window.prompt = () => '実行';
    });
    const reload = async label => {
        await reloadApp(page, label);
        await loadEditors();
    };
    await loadEditors();
    const day = await run(() => app.getLocalDateString());
    const machine = (id, name, model, lineNo = '1') => ({ id, name, model, lineNo, category:'加工' });
    const record = (id, machineId, errorContent, fields = {}) => ({
        id, machineId, date:day, errorContent, notes:'実施済み', workers:['田中'], workTime:15,
        isSudden:true, isFirstTime:true, replacedParts:[], photos:[], category:'machine', ...fields
    });
    async function seed(data) {
        const department = { machines:[], history:[], tasks:[], manualGuideDrafts:[], archivedGuides:[], ...data };
        await page.evaluate(`(async () => {
            app.closeModal();
            await store.runAtomicSaveBatch(() => Object.assign(store.activeData, ${JSON.stringify(department)}));
            app.updateDataLists();
        })()`);
    }

    await t.test('history selects the most recently updated active guide and stops offering archived references', async () => {
        const guide = (title, updatedAt) => ({title, text:title, updatedAt, version:'v1.0', tags:[], photos:[]});
        await seed({machines:[machine('printer','印字機','PR-1')], history:[
            record('retired','printer','ローラー交換',{guide:guide('廃止版','2030-01-01')}),
            record('older','printer','ローラー交換',{date:'2026-08-01',guide:guide('旧手順','2026-08-01')}),
            record('current','printer','ローラー交換',{date:'2026-01-01',guide:guide('改訂済み手順','2026-11-15')}),
            record('other','other-machine','ローラー交換',{guide:guide('別設備用','2030-01-02')}),
            record('blank','printer','ローラー交換')
        ]});
        const result = await run(async () => {
            app.archiveGuide('retired','廃止版');
            await store.waitForSaveQueueIdle();
            app.switchView('history');
            document.getElementById('hist-filter-period').value = 'all';
            await app.renderHistory();
            document.querySelector('tr[data-history-id="blank"] .history-guide-icon-btn').click();
            const current = document.getElementById('g-text').textContent;
            app.closeModal();
            const equipment = app.getEquipmentWorkspace('printer').guides.map(h => h.id);
            store.toggleGuideArchive('current');
            store.toggleGuideArchive('older');
            await store.waitForSaveQueueIdle();
            await app.renderHistory();
            const button = document.querySelector('tr[data-history-id="blank"] .history-guide-icon-btn');
            const action = button.title;
            button.click();
            const empty = document.getElementById('g-text').textContent;
            app.closeModal();
            app.openGuideModal('retired');
            return {current, equipment, action, empty, archivedBody:document.getElementById('g-text').textContent};
        });
        assert.equal(result.current, '改訂済み手順');
        assert.deepEqual(result.equipment.sort(), ['current','older']);
        assert.equal(result.action, '手順を作成');
        assert.equal(result.empty, '');
        assert.equal(result.archivedBody, '廃止版');
    });

    await t.test('deleting a retired machine preserves its searchable name, model and scheduled work in CSV after reload', async () => {
        await seed({machines:[machine('oven','三号乾燥炉','D-21')], tasks:[{id:'plan',machineId:'oven',content:'温度点検',startDate:day,periodDays:7}],
            history:[record('oven-history','oven','',{taskId:'plan',isSudden:false,scheduledDate:day})]});
        await run(async () => {
            app.deleteMachine('oven');
            await store.waitForSaveQueueIdle();
            await app.hardDeleteMachine('oven','三号乾燥炉');
        });
        await reload('retired equipment backup');
        const result = await run(async () => {
            app.switchView('history');
            app.clearCurrentViewSearchAndFilters();
            document.getElementById('hist-filter-period').value = 'all';
            const filter = document.getElementById('hist-filter-machine');
            filter.value = 'oven';
            await app.renderHistory('三号乾燥炉 D-21');
            const row = document.querySelector('tr[data-history-id="oven-history"]');
            let csv;
            const original = app.downloadCSV;
            try { app.downloadCSV = (_, text) => { csv=text; }; app.exportHistoryAsCSV(); }
            finally { app.downloadCSV=original; }
            const exported = app.parseCSV(csv)[1];
            const global = app.collectUnifiedSearchResults('D-21','all');
            app.openHistoryEditForm('oven-history');
            return {csv:exported.slice(2,4), title:exported[6], matches:!!row, choice:filter.value,
                search:global.some(r=>r.resultKey==='history:oven-history'), edit:document.getElementById('e-machine-id').selectedOptions[0].textContent,
                machines:store.activeData.machines.length};
        });
        assert.deepEqual(result.csv, ['三号乾燥炉','D-21']);
        assert.equal(result.title, '温度点検');
        assert.equal(result.matches, true);
        assert.equal(result.search, true);
        assert.equal(result.choice, 'oven');
        assert.match(result.edit, /三号乾燥炉.*D-21/);
        assert.equal(result.machines, 0);
    });

    await t.test('standalone guides resume from a durable draft, publish once and never count as a machine fault', async () => {
        await seed({machines:[machine('seal','封緘機','F-1')]});
        const first = await run(async () => {
            app.openManualGuideRegistration();
            document.getElementById('m-guide-machine').value = 'seal';
            document.getElementById('m-guide-title').value = '清掃マニュアル';
            await app.submitManualGuideInit();
            const editor = document.getElementById('g-text');
            editor.textContent = '供給台を清掃する';
            editor.dispatchEvent(new Event('input',{bubbles:true}));
            const author = document.getElementById('g-author');
            author.value = '田中';
            author.dispatchEvent(new Event('input',{bubbles:true}));
            await store.waitForSaveQueueIdle();
            app.requestCloseModal();
            return [store.activeData.history.length, store.activeData.manualGuideDrafts.length];
        });
        assert.deepEqual(first, [0,1]);
        await reload('standalone guide draft reload');
        const result = await run(async () => {
            app.switchView('guides'); await app.renderGuides();
            const panel = document.getElementById('manual-guide-drafts');
            const listed = panel.querySelector('button').textContent;
            panel.querySelector('button').click();
            const body = document.getElementById('g-text').textContent;
            const author = document.getElementById('g-author').value;
            const originalSave = store.save;
            try {
                store.save = () => Promise.reject(new Error('検証用保存失敗'));
                await app.saveModalData('guide');
            } finally { store.save = originalSave; }
            const afterFailure = [store.activeData.history.length,store.activeData.manualGuideDrafts.length,document.getElementById('g-text').textContent];
            await app.saveModalData('guide');
            app.closeModal();
            app.switchView('machines'); await app.renderMachines();
            return {listed, body, author, afterFailure, history:store.activeData.history.length, drafts:store.activeData.manualGuideDrafts.length,
                version:store.activeData.history[0]?.guide?.version, recent:document.querySelector('.card-recent-troubles').innerText,
                last:document.querySelector('.machine-last-history-row.trouble').innerText, calc:app.getEquipmentWorkspace('seal').minutes};
        });
        assert.match(result.listed, /清掃マニュアル/);
        assert.equal(result.body, '供給台を清掃する');
        assert.equal(result.author, '田中');
        assert.deepEqual(result.afterFailure, [0,1,'供給台を清掃する']);
        assert.deepEqual([result.history,result.drafts,result.version,result.calc], [1,0,'v1.0',0]);
        assert.match(result.recent, /トラブル履歴なし/);
        assert.match(result.last, /無/);
    });

    await t.test('the ranking line applies to both comparison periods and a separate comparison can still show all lines', async () => {
        await seed({machines:[machine('a','プレスA','A','2'),machine('b','プレスB','B','2')],
            history:[record('a1','a','詰まり',{lineNo:'1'}),record('b1','b','位置調整',{workTime:45}),
                record('guide','a','手順書',{lineNo:'1',isManualGuide:true,guide:{text:'手順'}})]});
        const result = await run(async () => {
            app.switchView('ranking');
            document.getElementById('ranking-filter-line').value = '1';
            await app.renderRanking();
            const compare = () => {
                document.getElementById('compare-period-a').value = 'this_month';
                document.getElementById('compare-period-b').value = 'this_month';
                app.runTroubleComparison();
                const cells = [...document.querySelectorAll('#compare-result-container div')].filter(el =>
                    !el.childElementCount && /^期間[AB] (合計|件数)$/.test(el.textContent));
                return {line:document.getElementById('compare-line').textContent, values:cells.map(el=>el.nextElementSibling.textContent)};
            };
            document.querySelector('#ranking-container button[onclick*="openTroubleComparisonModal"]').click();
            const line = compare();
            app.closeModal(); app.switchView('history'); app.openTroubleComparisonModal();
            return {line, all:compare()};
        });
        assert.deepEqual(result.line, {line:'対象ライン：1号ライン',values:['15分','15分','1件','1件']});
        assert.deepEqual(result.all, {line:'対象ライン：全ライン',values:['60分','60分','2件','2件']});
    });
});

test('stock units, linked request status, permanent skill deletion and missing durations', { timeout: 120000 }, async t => {
    const harness = await launchHarness();
    t.after(() => harness.close());
    const { page } = harness;
    const run = fn => page.evaluate(`(${fn.toString()})()`);
    await run(async () => {
        await maintenanceLazyFeatures.loadNotebook();
        await maintenanceLazyFeatures.loadPhotos();
        const d = store.activeData, date = app.getLocalDateString();
        d.machines = [{id:'m',name:'包装機',model:'A1',lineNo:'1',category:'包装'}];
        d.machineCategories = ['包装'];
        const base = {machineId:'m',date,isSudden:true,isFirstTime:true,workers:['佐藤'],notes:'点検済み',replacedParts:[],category:'parts',lineNo:'1',machineCategory:'包装'};
        d.history = [{...base,id:'r',workTime:60,errorContent:'軸受交換'}, {...base,id:'unknown',workTime:null,errorContent:'動作確認'}];
        d.partsMaster = [{name:'軸受',model:'a1',unit:'個',stock:10,price:800,priceRaw:'800'}];
        d.skillEvaluations = {'佐藤':{'m__軸受交換':'△','m__動作確認':'✕'}};
        d.localTodoWorkers = [{id:'sato',name:'佐藤'}];
        d.shiftNotebookGroupPresets = [{name:'保全班',members:['佐藤']}];
        await store.save();
        app.updateDataLists();
    });

    await t.test('incompatible consumption cannot change stock or history and can be corrected in the same form', async () => {
        const result = await run(async () => {
            app.openHistoryEditForm('r');
            app.addPartRow({qty:3, unit:'個'}, true);
            const row = document.querySelector('#s-parts-container .part-row');
            row.querySelector('.p-name').value = '軸受';
            row.querySelector('.p-model').value = 'a1';
            const unit = row.querySelector('.p-unit');
            unit.value = 'g';
            unit.dispatchEvent(new Event('change', {bubbles:true}));
            await app.saveModalData('edit-history');
            const d = store.activeData;
            const rejected = {message:unit.validationMessage, stock:d.partsMaster[0].stock, records:d.history[0].replacedParts.length, moves:d.partStockMovements.length};
            unit.value = '個';
            unit.dispatchEvent(new Event('change', {bubbles:true}));
            await app.saveModalData('edit-history');
            const movement = d.partStockMovements[0];
            return {rejected, stock:d.partsMaster[0].stock, delta:movement.delta, unit:movement.unit, used:d.history[0].replacedParts[0].count};
        });
        assert.match(result.rejected.message, /在庫単位.*個.*g/);
        assert.deepEqual([result.rejected.stock,result.rejected.records,result.rejected.moves], [10,0,0]);
        assert.deepEqual([result.stock,result.delta,result.unit,result.used], [7,-3,'個',3]);
    });

    await t.test('old consumption is corrected against recorded stock, and mixed unit failures roll back the batch', async () => {
        const result = await run(async () => {
            const day = app.getLocalDateString();
            const master = (name, stock, unit = '個') => ({name, model:'', stock, unit});
            const usage = (name, count, unit) => ({name, model:'', count, unit});
            const known = {id:'known-legacy', replacedParts:[usage('ベルト',3,'g')]};
            const unknown = {id:'untracked-legacy', replacedParts:[usage('ヒューズ',2,'g')]};
            const correct = (record, parts) => {
                const unverified = app.applyEditedHistoryStock(record, parts, day);
                record.replacedParts = parts;
                return unverified;
            };
            const changes = await store.runAtomicSaveBatch(() => {
                const belt = master('ベルト',7), fuse = master('ヒューズ',11), oil = master('給油剤',2,'kg');
                store.activeData.partsMaster.push(belt, fuse, oil);
                store.recordPartStockMovement(belt,-3,10,7,{source:'maintenance-edit',sourceId:known.id});
                correct(known,[usage(belt.name,4,'個')]);
                const uncertain = correct(unknown,[usage(fuse.name,2,'個')]);
                const before = fuse.stock;
                correct(unknown,[usage(fuse.name,3,'個')]);
                store.adjustStock(oil.name,'',-250,{unit:'g'});
                const reversed = record => app.getHistoryStockReversalParts([record]).reduce((sum,p) => sum + p.delta,0);
                return {belt:belt.stock, uncertain, before, fuse:fuse.stock, oil:oil.stock, reversals:[reversed(known),reversed(unknown)]};
            });
            let message;
            const moves = store.activeData.partStockMovements.length;
            try {
                await store.runAtomicSaveBatch(() => {
                    store.adjustStock('ヒューズ','',-1,{unit:'個'});
                    store.adjustStock('ベルト','',-2,{unit:'g'});
                });
            } catch (error) {message = error.message;}
            return {changes, message, stock:store.getPartMaster('ヒューズ','').stock, extraMoves:store.activeData.partStockMovements.length - moves};
        });
        assert.deepEqual(result.changes, {belt:6, uncertain:['ヒューズ'], before:11, fuse:10, oil:1.75, reversals:[4,1]});
        assert.match(result.message, /ベルト.*個.*g/);
        assert.deepEqual([result.stock, result.extraMoves], [10,0]);
    });

    await t.test('missing durations are excluded from the average and explicit zero is included', async () => {
        const result = await run(async () => {
            app.switchView('history');
            app.clearCurrentViewSearchAndFilters();
            document.getElementById('hist-filter-period').value = 'all';
            const summary = async () => {
                await app.renderHistory();
                const row = document.querySelector('#hist-filter-summary .history-worktime-summary');
                return {values:[...row.querySelectorAll('b')].map(el => el.textContent), missing:row.querySelector('span')?.textContent || ''};
            };
            const mixed = await summary();
            const d = store.activeData;
            d.history[1].workTime = 0;
            const zero = await summary();
            d.history[0].workTime = null; d.history[1].workTime = '';
            const empty = await summary();
            d.history[0].workTime = 60; d.history[1].workTime = null;
            return {mixed, zero, empty};
        });
        assert.deepEqual(result.mixed, {values:['2','判明分 1時間','1時間'],missing:'未入力 1件'});
        assert.deepEqual(result.zero, {values:['2','1時間','30分'],missing:''});
        assert.deepEqual(result.empty, {values:['2','—','—'],missing:'未入力 2件'});
    });

    await t.test('hard-deleting a derived skill removes its rating but preserves reports and other skills after reload', async () => {
        await run(async () => {
            window.confirm = () => true;
            window.prompt = () => '実行';
            localStorage.setItem('skillEvaluations', JSON.stringify({'佐藤':{'m__軸受交換':'△', '旧項目':'◯'}}));
            store.data.departments.push({id:'other',name:'別部署'});
            store.data.deptData.other = {machines:[],tasks:[],history:[],partsMaster:[],manualSkills:[],skillEvaluations:{'木村':{'m__軸受交換':'◯'}}};
            await app.archiveSkillTask('m__軸受交換','軸受交換',false);
            await store.waitForSaveQueueIdle();
            await app.hardDeleteTask('m__軸受交換','軸受交換');
        });
        await reloadApp(page, 'permanently removed skill reload');
        const result = await run(async () => {
            const d = store.activeData;
            d.history.push({...d.history[0],id:'repeat'});
            app.switchView('workers');
            await app.renderWorkers();
            let csv;
            const download = app.downloadCSV;
            try {app.downloadCSV = (_, text) => {csv = text;}; app.exportSkillMapAsCSV();}
            finally {app.downloadCSV = download;}
            return {csv, visible:document.getElementById('workers-container').innerText.includes('軸受交換'),
                archive:d.archivedTasks, ratings:d.skillEvaluations['佐藤'], originals:d.history.filter(h => h.errorContent === '軸受交換').length,
                backup:JSON.parse(store.exportCurrentDeptAsJSON()).data.deletedSkillKeys, fullRatings:JSON.parse(store.exportAsJSON()).skillEvaluations,
                stock:d.partsMaster[0].stock};
        });
        assert.equal(result.visible, false);
        assert.doesNotMatch(result.csv, /軸受交換/);
        assert.match(result.csv, /動作確認/);
        assert.deepEqual(result.ratings, {'m__動作確認':'✕'});
        assert.deepEqual(result.archive, []);
        assert.deepEqual(result.backup, ['m__軸受交換']);
        assert.deepEqual(result.fullRatings, {'佐藤':{'旧項目':'◯','m__動作確認':'✕'},'木村':{'m__軸受交換':'◯'}});
        assert.equal(result.originals, 2);
        assert.equal(result.stock, 7);
    });

    await t.test('reopening and recompleting a request replaces its status and archived 5S requests remain linked', async () => {
        const steps = await run(async () => {
            await maintenanceLazyFeatures.loadNotebook();
            await maintenanceLazyFeatures.loadPhotos();
            const day = app.getLocalDateString(), d = store.activeData;
            const row = {id:'floor',group:'貫通表示',text:'通路を清掃',html:'通路を清掃',fiveS:true};
            d.shiftNotebooks = {[day]:{sharedRows:[row]}};
            const todo = {id:'clean',title:'通路の清掃',status:'todo',isRequest:true,assignedTo:['sato'],requestedBy:'sato',
                shiftRequestSource:{rowId:row.id,dateStr:day,shift:'late'}};
            d.localTodos = [todo];
            app.appendShiftTodoFeedback(todo, 'start');
            await store.save();
            const status = () => {
                const holder = document.createElement('div');
                holder.innerHTML = row.html;
                return [...holder.querySelectorAll('.shift-todo-feedback:not(.request)')].map(el => el.textContent);
            };
            app.switchView('todos');
            await app.renderKanbanLocalTodos();
            window.prompt = () => '仮調整';
            await app.moveKanbanTodo('clean','done');
            await app.moveKanbanTodo('clean','todo');
            const reopened = status();
            app.openKanbanTodoModal('todo','clean');
            document.getElementById('kt-task-status').value = 'progress';
            await app.saveKanbanTodoFromModal();
            const progress = status();
            window.prompt = () => '交換済み';
            app.openKanbanTodoModal('progress','clean');
            document.getElementById('kt-task-status').value = 'done';
            await app.saveKanbanTodoFromModal();
            const done = status();
            todo.completedAt = new Date(Date.now() - 8 * 86400000).toISOString();
            app.autoArchiveCompletedKanbanTodos();
            await store.save();
            return {reopened,progress,done,archived:todo.archived};
        });
        assert.equal(steps.reopened.length, 1);
        assert.match(steps.reopened[0], /未着手/);
        assert.equal(steps.progress.length, 1);
        assert.match(steps.progress[0], /進行中/);
        assert.equal(steps.done.length, 1);
        assert.match(steps.done[0], /交換済み/);
        assert.equal(steps.archived, true);
        await reloadApp(page, 'archived 5S request reload');
        const result = await run(async () => {
            await maintenanceLazyFeatures.loadNotebook();
            app.switchView('fiveS');
            document.getElementById('fiveS-filter-period').value = 'all';
            await app.renderFiveSManagement();
            const card = document.querySelector('#fiveS-list [data-five-s-todo-ids="clean"]');
            const label = card?.querySelector('.five-s-todo-status')?.textContent;
            const cards = document.getElementById('fiveS-list').innerText;
            card.querySelector('button[onclick*="openKanbanTodoFromSearch"]').click();
            await new Promise(resolve => setTimeout(resolve, 150));
            const detail = document.querySelector('.kt-history-detail-title')?.textContent;
            await app.restoreKanbanTodo('clean','todo');
            await store.waitForSaveQueueIdle();
            const row = Object.values(store.activeData.shiftNotebooks)[0].sharedRows[0];
            return {label, noTodo:cards.includes('ToDo未作成'),detail,reopened:row.text};
        });
        assert.equal(result.label, '完了');
        assert.equal(result.noTodo, false);
        assert.equal(result.detail, '通路の清掃');
        assert.match(result.reopened, /未着手/);
        assert.doesNotMatch(result.reopened, /ToDo完了/);
    });

    await t.test('opening old notebook rows repairs stale completion stamps once and preserves other notes', async () => {
        await run(async () => {
            await store.runAtomicSaveBatch(() => {
                const day = app.getLocalDateString(), d = store.activeData;
                const row = d.shiftNotebooks[day].sharedRows[0];
                row.html = '通路を清掃<br><span class="shift-todo-feedback request" data-todo-id="clean">ToDo依頼</span>'
                    + '<span class="shift-todo-feedback done" data-todo-id="clean">ToDo完了 / 内容: 仮調整</span>'
                    + '<span class="shift-todo-feedback request" data-todo-id="second">別の依頼</span><br>夜勤へ引き継ぎ';
                row.text = '通路を清掃 ToDo完了 / 内容: 仮調整 夜勤へ引き継ぎ';
                const todo = d.localTodos.find(item => item.id === 'clean');
                Object.assign(todo,{status:'done',done:true,completedAt:new Date().toISOString(),completionComment:'交換済み'});
            });
        });
        await reloadApp(page, 'old status reconciliation');
        await run(async () => {
            await maintenanceLazyFeatures.loadNotebook();
            await maintenanceLazyFeatures.loadPhotos();
            app.openShiftNotebookModal(app.getLocalDateString(),'early');
            await store.waitForSaveQueueIdle();
        });
        await reloadApp(page, 'persisted status correction');
        const result = await run(() => {
            const row = store.activeData.shiftNotebooks[app.getLocalDateString()].sharedRows[0];
            const holder = document.createElement('div');
            holder.innerHTML = row.html;
            return {text:row.text, current:[...holder.querySelectorAll('.done[data-todo-id="clean"]')].map(el => el.textContent),
                link:holder.querySelectorAll('.shift-todo-five-s-link[data-todo-id="clean"]').length, other:holder.querySelector('[data-todo-id="second"]')?.textContent};
        });
        assert.equal(result.current.length, 1);
        assert.match(result.current[0], /交換済み/);
        assert.match(result.text, /夜勤へ引き継ぎ/);
        assert.doesNotMatch(result.text, /仮調整/);
        assert.equal(result.other, '別の依頼');
        assert.equal(result.link, 1);
    });
});

test('department ratings, archived machines, alias balances and worktime memo backups', { timeout: 120000 }, async t => {
    const harness = await launchHarness();
    t.after(() => harness.close());
    const { page } = harness;
    const first = await page.evaluate(`(async () => {
        const id = store.data.currentDepartmentId;
        const create = (name, department) => ({
            machines: [{ id:'shared',name,model:'P',lineNo:'1',category:'包装機' }], tasks: [], partsMaster: [],
            machineCategories:['包装機'], manualSkills:[{id:'manual-'+department,label:department+'専用',machine:'共通'}], skillEvaluations:{},
            history:[{ id:'current',machineId:'shared',date:'2026-11-12',workTime:10,workers:['佐藤'],isSudden:true,isFirstTime:true,
                errorContent:'点検',category:'adjust',machineCategory:'包装機',lineNo:'1',notes:'作業済み',photos:[],replacedParts:[] }]
        });
        await store.runAtomicSaveBatch(() => {
            store.data.deptData[id]=create('包装機A','A');
            store.data.departments.push({id:'deptB',name:'B部署'});
            store.data.deptData.deptB=create('包装機B','B');
            store.activeData.machines.push({id:'retired',name:'旧包装機',model:'旧型',lineNo:'1',category:'包装機'});
            store.activeData.history.push({...store.activeData.history[0],id:'past',machineId:'retired',errorContent:'注油'});
            store.updatePartMaster('ベルト','b-1',{stock:10,unit:'個'});
            store.updatePartMaster('替ベルト','b-1',{stock:6,unit:'個'});
        });
        app.updateDataLists();
        return id;
    })()`);
    async function selectDepartment(id) {
        const before = await page.evaluate('performance.timeOrigin');
        await page.evaluate(`(() => {
            window.confirm=()=>true; app.openDepartmentModal();
            [...document.querySelectorAll('.dept-item-btn')].find(button=>button.dataset.id===${JSON.stringify(id)}).click();
        })()`);
        await page.waitFor(`performance.timeOrigin!==${before} && window.app && window.store?.data.currentDepartmentId===${JSON.stringify(id)}`, 'selected department');
    }
    async function rate(value) {
        await page.evaluate(`(async () => {
            app.switchView('workers'); await app.renderWorkers();
            const chip=[...document.querySelectorAll('.skill-chip')].find(b=>b.getAttribute('onclick').includes('shared__点検') && b.dataset.val===${JSON.stringify(value)});
            chip.click();
        })()`);
        await page.waitFor(`store.activeData.skillEvaluations['佐藤']?.['shared__点検']===${JSON.stringify(value)} && !store._saveQueueRunning`, 'rating committed');
    }
    async function writeMemo(value) {
        await page.evaluate(`(() => {
            app.switchView('worktime');
            const memo=document.getElementById('worktime-memo'); memo.value=${JSON.stringify(value)};
            memo.dispatchEvent(new Event('input',{bubbles:true}));
        })()`);
    }

    await t.test('editing an archived machine keeps its identity after reload and permits an explicit change', async () => {
        const result=await page.evaluate(`(async () => {
            window.confirm=()=>true; app.deleteMachine('retired'); await store.waitForSaveQueueIdle();
            await app.openHistoryEditForm('past');
            const select=document.getElementById('e-machine-id');
            const choice=[select.value,select.selectedOptions[0].textContent];
            document.getElementById('e-notes').value='備考だけを変更';
            await app.saveModalData('edit-history'); return choice;
        })()`);
        assert.equal(result[0],'retired'); assert.match(result[1],/アーカイブ済み/);
        await reloadApp(page,'archived machine history');
        const selected=await page.evaluate(`(async () => {
            const record=()=>store.activeData.history.find(h=>h.id==='past');
            const before=[record().machineId,record().notes];
            await app.openHistoryEditForm('past');
            const field=document.getElementById('e-machine-id'); field.value='shared'; field.dispatchEvent(new Event('change',{bubbles:true}));
            await app.saveModalData('edit-history'); return [before,record().machineId];
        })()`);
        assert.deepEqual(selected,[['retired','備考だけを変更'],'shared']);
    });

    await t.test('alias preview, keeping stock separate, both merge choices, rollback and undo reconcile the ledger', async () => {
        const result=await page.evaluate(`(async () => {
            const stock=(name)=>store.getPartMaster(name,'b-1').stock;
            const ledger=(name)=>store.getPartStockMovements(name,'b-1').reduce((s,m)=>s+m.delta,0);
            const open=async(mode)=>{
                await app.openPartMasterModal('ベルト','b-1');
                app.setPartAliasLines(['替ベルト [b-1]']);
                const field=document.querySelector('#pm-alias-stock-options select'); field.value=mode; field.dispatchEvent(new Event('change'));
                return document.getElementById('pm-alias-stock-total').textContent;
            };
            await open('keep'); await app.saveModalData('part-master');
            const separate=[stock('ベルト'),stock('替ベルト'),ledger('ベルト'),ledger('替ベルト')];
            const sumPreview=await open('sum'), save=store.writeSaveSnapshot;
            let failed;
            try {
                store.writeSaveSnapshot=async()=>{throw Error('テスト用の書込失敗');};
                await app.saveModalData('part-master');
                failed=[stock('ベルト'),stock('替ベルト'),document.querySelector('#pm-alias-stock-options select').value];
            } finally {store.writeSaveSnapshot=save;}
            await app.saveModalData('part-master');
            const summed=[stock('ベルト'),ledger('ベルト'),store.activeData.partsMaster.length];
            await store.runAtomicSaveBatch(()=>store.adjustStock('ベルト','b-1',-2));
            const log=store.activeData.systemActivityLogs.find(item=>item.detail?.stockModes);
            await app.restoreDeletedPartMasterLog(log.id);
            const restored=[stock('ベルト'),stock('替ベルト'),ledger('ベルト'),ledger('替ベルト')];
            const duplicatePreview=await open('duplicate'); await app.saveModalData('part-master');
            return {separate,sumPreview,failed,summed,restored,duplicatePreview,final:[stock('ベルト'),ledger('ベルト')]};
        })()`);
        assert.deepEqual(result.separate,[10,6,10,6]);
        assert.match(result.sumPreview,/保存後の在庫 16 個/);
        assert.deepEqual(result.failed,[10,6,'sum']);
        assert.deepEqual(result.summed,[16,16,1]);
        assert.deepEqual(result.restored,[8,6,8,6]);
        assert.match(result.duplicatePreview,/保存後の在庫 8 個/);
        assert.deepEqual(result.final,[8,8]);
        await reloadApp(page,'merged stock');
        assert.equal(await page.evaluate("store.getPartMaster('ベルト','b-1').stock"),8);
    });

    let backupB;
    await t.test('importing B leaves A’s rating for the same worker and exact same task key intact', async () => {
        await selectDepartment('deptB');
        await rate('✕'); await writeMemo('B部署の会議メモ');
        backupB=await page.evaluate("store.exportCurrentDeptAsJSON({optimizeImages:true,mode:'complete'})");
        assert.deepEqual(JSON.parse(backupB).manualSkills.map(s=>s.label),['B専用']);
        await selectDepartment(first);
        await rate('△'); await writeMemo('A部署の会議メモ');
        await selectDepartment('deptB'); await rate('○');
        const before=await page.evaluate('performance.timeOrigin');
        await page.evaluate(`(() => {
            window.confirm=()=>true; window.alert=()=>{};
            const input=document.getElementById('btn-import-dept'), files=new DataTransfer();
            files.items.add(new File([${JSON.stringify(backupB)}],'B.json',{type:'application/json'}));
            input.files=files.files; input.dispatchEvent(new Event('change',{bubbles:true}));
        })()`);
        await page.waitFor(`performance.timeOrigin!==${before} && window.app && window.store?.activeData.skillEvaluations?.['佐藤']?.['shared__点検']==='✕'`, ' B restored');
        await selectDepartment(first);
        const active=await page.evaluate(`(async()=>{
            app.switchView('workers'); await app.renderWorkers();
            return [...document.querySelectorAll('.skill-chip.active')].find(b=>b.getAttribute('onclick').includes('shared__点検')).textContent;
        })()`);
        assert.equal(active,'△');
    });

    await t.test('full and single department backups restore memos on a fresh browser with the correct department', async () => {
        const all=await page.evaluate("app.buildCompleteBackupJson(store.exportAsJSON({optimizeImages:true,mode:'complete'}))");
        const fresh=await launchHarness();
        try {
            const p=fresh.page;
            assert.equal(await p.evaluate(`store.importFromJSON(${JSON.stringify(all)},{throwOnError:true})`),true);
            await reloadApp(p,'restored worktime memo');
            assert.deepEqual(await p.evaluate(`[document.getElementById('worktime-memo').value, localStorage.getItem('worktime_memo_deptB'), store.activeData.skillEvaluations['佐藤']['shared__点検']]`),['A部署の会議メモ','B部署の会議メモ','△']);
            assert.equal(await p.evaluate(`(async()=>(await store.importToCurrentDeptFromJSON(${JSON.stringify(backupB)})).success)()`),true);
            await reloadApp(p,'single department memo remapped');
            assert.equal(await p.evaluate("document.getElementById('worktime-memo').value"),'B部署の会議メモ');
        } finally {await fresh.close();}
    });
});

test('stock transfers, explicit completion parts, monthly ToDos and department photo totals', { timeout: 120000 }, async t => {
    const h = await launchHarness();
    t.after(() => h.close());
    const { page } = h;
    await page.send('Emulation.setTimezoneOverride', { timezoneId: 'Asia/Tokyo' });
    await page.evaluate(`(async () => {
        await maintenanceLazyFeatures.loadNotebook();
        await maintenanceLazyFeatures.loadPhotos();
        await store.runAtomicSaveBatch(() => {
            const d = store.activeData;
            d.machineCategories = ['包装機'];
            d.machines = [{ id: 'm', name: '包装機', model: 'P1', lineNo: '1', category: '包装機' }];
            d.tasks = [{ id: 'visual', machineId: 'm', content: '目視点検', startDate: '2026-11-01', periodDays: 7, workers: ['担当A'] }];
            d.history = [{ id: 'repair', machineId: 'm', date: '2026-10-30', lineNo: '1', isSudden: true, errorContent: 'ベルト修理',
                replacedParts: [{ name: 'ベルト', model: 'b1', count: 1, unit: '個', price: 10 }] }];
            d.partsMaster = []; d.partStockMovements = [];
            store.updatePartMaster('ベルト', 'b1', { stock: 5, price: 10, unit: '個' });
            store.updatePartMaster('軸受', 'old-01', { stock: 12, minStock: 3, shelf: '棚A-2', price: 40, unit: '個' });
            d.localTodoWorkers = [{ id: 'w', name: '担当A' }];
            d.localTodos = []; d.photoManagerLibrary = [];
        });
        app.updateDataLists();
    })()`);

    await t.test('default keeps all stock; a partial transfer preserves existing balances, settings and paired movements after retry', async () => {
        const result = await page.evaluate(`(async () => {
            const open = () => {
                app.openPartMasterModal('軸受', 'old-01');
                document.querySelector('#modal-content button[onclick*="openSubstituteModal"]').click();
            };
            const get = model => store.getPartMaster('軸受', model);
            const balances = () => [get('old-01').stock, get('new-01').stock];
            open();
            const suggested = document.getElementById('sub-transfer-quantity').value;
            document.getElementById('sub-new-model').value = 'new-01';
            await app.saveModalData('substitute');
            const initial = [balances(), get('new-01').minStock, get('new-01').shelf, get('old-01').shelf];
            await store.runAtomicSaveBatch(() => store.updatePartMaster('軸受', 'new-01', { stock: 7, minStock: 2, shelf: '棚B', price: 60, priceRaw: '60' }));
            open();
            const field = document.getElementById('sub-transfer-quantity');
            field.value = '13';
            const excessive = !document.getElementById('substitute-form').checkValidity();
            field.value = '5';
            const write = store.writeSaveSnapshot;
            let failed;
            try {
                store.writeSaveSnapshot = async () => { throw Error('在庫移動の失敗確認'); };
                await app.saveModalData('substitute');
                failed = [balances(), field.value, store.activeData.partStockMovements.filter(m => m.source === 'substitute').length];
            } finally { store.writeSaveSnapshot = write; }
            await app.saveModalData('substitute');
            const moves = store.activeData.partStockMovements.filter(m => m.source === 'substitute');
            return { suggested, initial, excessive, failed, balances: balances(), target: [get('new-01').minStock, get('new-01').shelf, get('new-01').price],
                moves: moves.map(m => [m.partModel,m.delta,m.before,m.after]), linked: moves[0].sourceId === moves[1].sourceId,
                usage: store.getPartUsageMaster('軸受','old-01').model };
        })()`);
        assert.deepEqual(result, { suggested: '0', initial: [[12,0],3,'棚A-2','棚A-2'], excessive: true, failed: [[12,7],'5',0], balances: [7,12],
            target: [2,'棚B',60], moves: [['old-01',-5,12,7],['new-01',5,7,12]], linked: true, usage: 'new-01' });
        await reloadApp(page, 'persisted physical stock by model');
        assert.deepEqual(await page.evaluate("['old-01','new-01'].map(model => store.getPartMaster('軸受',model).stock)"), [7,12]);
        await page.evaluate('(async () => { await maintenanceLazyFeatures.loadNotebook(); await maintenanceLazyFeatures.loadPhotos(); })()');
    });

    await t.test('a no-parts inspection consumes nothing and only a selected same-task part is deducted', async () => {
        const result = await page.evaluate(`(async () => {
            const report = day => {
                app.openCompletionForm('visual', day);
                document.getElementById('c-work-time').value = '10';
                document.getElementById('c-category').value = 'clean';
            };
            const rows = () => document.querySelectorAll('#s-parts-container .part-row').length;
            const belt = () => store.getPartMaster('ベルト','b1').stock;
            report('2026-11-01');
            const empty = rows() === 0 && !document.querySelector('#c-previous-parts button');
            const unrelated = [...document.querySelectorAll('.record-reuse select option')].some(o => o.value === 'repair');
            await app.saveModalData('complete');
            const first = [belt(), store.activeData.history.find(r => r.scheduledDate === '2026-11-01').replacedParts.length];
            report('2026-11-08');
            app.addPartRow({ name: 'ベルト', model: 'b1', count: 1, unit: '個' }, true);
            app.addPartRow({ name: '軸受', model: 'old-01', count: 2, unit: '個' }, true);
            await app.saveModalData('complete');
            report('2026-11-15');
            const choices = [...document.querySelectorAll('#c-previous-parts button')];
            const before = [rows(), choices.length];
            const selected = choices.find(b => b.textContent.includes('ベルト'));
            selected.click(); selected.click();
            document.querySelector('#s-parts-container .p-count').value = '2';
            await app.saveModalData('complete');
            return { empty, unrelated, first, before, belt: belt(), bearings: ['old-01','new-01'].map(m=>store.getPartMaster('軸受',m).stock),
                used: store.activeData.history.find(r => r.scheduledDate === '2026-11-15').replacedParts.map(p=>[p.name,p.count]) };
        })()`);
        assert.deepEqual(result, {empty:true, unrelated:false, first:[5,0], before:[0,2], belt:2, bearings:[5,12], used:[['ベルト',2]]});
    });

    await t.test('one occurrence per series keeps the month-end anchor, repairs a legacy invalid deadline and survives reload', async () => {
        const result = await page.evaluate(`(async () => {
            const ActualDate = Date, oldPrompt = window.prompt;
            let now = new ActualDate(2027,1,1,12).getTime();
            window.Date = class extends ActualDate {
                constructor(...args) { super(...(args.length ? args : [now])); }
                static now() { return now; }
            };
            window.prompt = () => '';
            try {
                const january = { id:'end', title:'月末棚卸し', isRecurring:true, done:true, status:'done', deadlineDate:'2027-01-31',
                    deadlineTime:'13:00', completedAt:'2027-01-31T03:00:00Z', createdAt:'2027-01-10T03:00:00Z', updatedAt:'2027-01-31T03:00:00Z', assignedTo:['w'] };
                await store.runAtomicSaveBatch(() => { store.activeData.localTodos = [january,
                    { ...january, id:'legacy-feb', sourceRecurringId:'legacy', status:'progress', done:false, createdAt:'2027-02-01T03:00:00Z',
                        deadlineDate:'', deadlineTime:null, deadline:'2027-02-31T13:00' }]; });
                const occurrences = () => store.activeData.localTodos.filter(t => t.sourceRecurringId === 'end');
                const write = store.writeSaveSnapshot;
                let failed;
                try {
                    store.writeSaveSnapshot = async () => { throw Error('定期ToDoの失敗確認'); };
                    await app.syncKanbanRecurringTodos();
                    failed = [occurrences().length, store.activeData.localTodos.find(t => t.id === 'legacy-feb').deadline];
                } finally { store.writeSaveSnapshot = write; }
                app.switchView('todos');
                await Promise.all([app.syncKanbanRecurringTodos(), app.syncKanbanRecurringTodos()]);
                const feb = occurrences()[0];
                const legacy = store.activeData.localTodos.find(t => t.id === 'legacy-feb');
                app.openKanbanTodoModal('todo', feb.id);
                const formDate = document.getElementById('kt-task-deadline-date').value;
                app.closeKanbanTodoModal();
                now = new ActualDate(2027,1,28,14).getTime();
                const due = app.getKanbanDeadlineStatus(feb);
                await app.moveKanbanTodo(feb.id,'done');
                await store.waitForSaveQueueIdle();
                now = new ActualDate(2027,2,1,12).getTime();
                app.renderKanbanLocalTodos(); app.renderKanbanLocalTodos();
                await app.syncKanbanRecurringTodos();
                app.renderKanbanLocalTodos();
                const pending = occurrences().filter(t => t.status === 'todo');
                const leap = app.getKanbanRecurringPlan([january], '2028-02').additions[0].date;
                const jan30 = { ...january, id:'day30', deadlineDate:'', deadlineTime:null, deadline:'2027-01-30T09:15' };
                const feb30 = { ...jan30, id:'f30', sourceRecurringId:'day30', deadline:'2027-02-28T09:15', createdAt:'2027-02-01T03:00:00Z' };
                const march30 = app.getKanbanRecurringPlan([jan30, feb30], '2027-03').additions[0];
                return { failed, formDate, due, legacy:legacy.deadline, march:pending.map(t=>[t.deadlineDate,t.deadlineTime,t.completedAt]), leap,
                    march30:[march30.date,march30.time] };
            } finally { window.Date = ActualDate; window.prompt = oldPrompt; app.switchView('calendar'); }
        })()`);
        assert.deepEqual(result,{failed:[0,'2027-02-31T13:00'],formDate:'2027-02-28',due:'overdue',legacy:'2027-02-28T13:00',
            march:[['2027-03-31','13:00','']],leap:'2028-02-29',march30:['2027-03-30','09:15']});
        await reloadApp(page, 'recurring month persisted');
        assert.equal(await page.evaluate("store.activeData.localTodos.filter(t => t.sourceRecurringId === 'end' && t.recurringMonth === '2027-03').length"),1);
    });

    await t.test('deletion preview matches visible gallery images in the selected department without counting links or videos', async () => {
        const counts = await page.evaluate(`(async () => {
            await maintenanceLazyFeatures.loadNotebook(); await maintenanceLazyFeatures.loadPhotos();
            const canvas = document.createElement('canvas'); canvas.width = canvas.height = 8;
            const png = color => { const ctx = canvas.getContext('2d'); ctx.fillStyle = color; ctx.fillRect(0,0,8,8); return canvas.toDataURL(); };
            const red = png('red'), blue = png('blue'), green = png('green');
            const current = store.data.currentDepartmentId;
            await store.runAtomicSaveBatch(() => {
                const d = store.activeData;
                d.photoManagerLibrary = [{id:'pic-a',src:red},{id:'pic-b',src:blue}];
                d.history[0].photos = [{id:'pic-a',source:'photoManager'}];
                d.shiftNotebooks = {'2026-11-01':{early:[{id:'r',photos:[{source:'photoManager',photoManagerId:'pic-b'},{videoId:'v',source:'photoManagerVideo'}]}]}};
                store.data.departments.push({id:'review-other',name:'別部署'});
                store.data.deptData['review-other'] = {machines:[{id:'other-m',photo:red}], tasks:[],partsMaster:[{name:'部品',photo:blue}],
                    photoManagerLibrary:[], history:[{id:'h',guide:{photos:[green]}}], shiftNotebooks:{}};
            });
            const gallery = app.collectPhotoManagerItems().filter(p=>!p.referenceOnly).length;
            const messages = [], old = window.confirm;
            try {
                window.confirm = m => { messages.push(m); return false; };
                app.openDepartmentModal();
                for (const id of [current,'review-other']) {
                    [...document.querySelectorAll('.dept-delete-btn')].find(b=>b.dataset.id===id).click();
                }
                app.closeModal();
            } finally { window.confirm = old; }
            return {gallery,counts:messages.map(m=>Number(m.match(/写真: ([0-9]+)件/)?.[1])), departments:store.data.departments.length};
        })()`);
        assert.equal(counts.gallery,2);
        assert.deepEqual(counts.counts,[2,3]);
        assert.ok(counts.departments >= 2);
    });
});

test('bulk workers, single inspection changes, part quantities and substitute stock alerts', { timeout: 120000 }, async t => {
    const harness = await launchHarness();
    t.after(() => harness.close());
    const { page } = harness;
    const run = (fn, ...args) => page.evaluate('(' + fn.toString() + ')(...' + JSON.stringify(args) + ')');
    const ready = () => run(async () => {
        await Promise.all([maintenanceLazyFeatures.loadNotebook(), maintenanceLazyFeatures.loadPhotos()]);
        window.confirm = () => true;
        window.prompt = () => '実行';
    });
    const reload = async label => { await reloadApp(page, label); await ready(); };
    const seed = async data => {
        await ready();
        await run(async data => {
            app.closeModal();
            await store.runAtomicSaveBatch(() => Object.assign(store.activeData, {
                machines: [{ id:'m', name:'搬送機', model:'R1', category:'搬送', lineNo:'2' }],
                machineCategories:['搬送'], history:[], tasks:[], partsMaster:[], partStockMovements:[],
                archivedParts:[], archivedMaintenanceTasks:[], localTodos:[], ...data
            }));
            app.updateDataLists();
        }, data);
    };
    const [past, today, future] = await run(() => [-2,0,2].map(offset => {
        const d = new Date(); d.setDate(d.getDate() + offset); return app.getLocalDateString(d);
    }));
    const report = (id, overrides = {}) => ({id, machineId:'m', lineNo:'2', machineCategory:'搬送', date:today,
        isSudden:true, errorContent:'給油', category:'machine', workTime:15, workers:['佐藤'], replacedParts:[], ...overrides});

    await t.test('bulk append and remove preserve other workers in legacy strings and grouped arrays', async () => {
        await seed({history:[report('one',{workers:'佐藤、田中'}), report('two',{workers:['佐藤／田中', '鈴木']})]});
        await reload('legacy worker data');
        const edit = (mode, names) => run(async (mode, names) => {
            app.switchView('history');
            await app.renderHistory();
            for (const box of document.querySelectorAll('#history-list-body .history-row-select')) box.click();
            app.openHistoryBulkEditModal();
            document.getElementById('bulk-use-workers').checked = true;
            document.getElementById('bulk-workers-mode').value = mode;
            document.getElementById('bulk-workers').value = names;
            await app.applyHistoryBulkEdit();
        }, mode, names);
        const workers = () => run(() => store.activeData.history.map(h => h.workers));
        await edit('add','鈴木');
        await reload('appended workers');
        assert.deepEqual(await workers(), [['佐藤','田中','鈴木'],['佐藤','田中','鈴木']]);
        await run(() => store.runAtomicSaveBatch(() => { store.activeData.history[0].workers = '佐藤、田中、鈴木'; }));
        await edit('remove','田中');
        await reload('removed one worker');
        assert.deepEqual(await workers(), [['佐藤','鈴木'],['佐藤','鈴木']]);
    });

    await t.test('postponing an overdue one-off leaves one date and permanent cancellation survives reload', async () => {
        await seed({tasks:[{id:'once', machineId:'m', content:'安全カバー点検', periodDays:0, startDate:past}]});
        await run(async future => {
            await app.openMachineModal('m');
            const date = document.querySelector('#f-tasks-container .t-start');
            date.value = future; date.dispatchEvent(new Event('input', {bubbles:true}));
            await app.saveModalData('machine');
        }, future);
        const dates = () => run((past, future) => {
            const {overdue, upcoming} = app.getEquipmentWorkspace('m');
            const scheduled = [past, future].map(date => app.getScheduledTasksForDate(date, null).length);
            return [overdue.map(entry => entry.date), upcoming.map(entry => entry.date), scheduled];
        }, past, future);
        await reload('moved single inspection');
        assert.deepEqual(await dates(), [[],[future],[0,1]]);
        await run(async () => {
            app.archiveMaintenanceTask('once','安全カバー点検');
            await store.waitForSaveQueueIdle();
            await app.hardDeleteMaintenanceTask('once','安全カバー点検');
        });
        await reload('cancelled single inspection');
        assert.deepEqual(await dates(), [[],[],[0,0]]);
        assert.equal(await run(() => app.collectUnifiedSearchResults('安全カバー点検','all').some(row => row.type === 'task')), false);
    });

    await t.test('old duplicated dates are repaired without erasing completions or deliberately detached plans', async () => {
        const task = id => ({id, machineId:'m', content:id, periodDays:0, startDate:future, scheduleEffectiveDate:today,
            scheduleHistory:[{startDate:past, fromDate:past, untilDate:today, periodDays:0}]});
        await seed({tasks:[task('moved'), task('reported'), {...task('detached'), scheduleHistory:[], deleted:true}],
            history:[report('proof', {taskId:'reported', taskContent:'reported', isSudden:false, date:today, scheduledDate:past})]});
        await reload('legacy inspection schedules');
        const status = await run((past, future) => {
            const find = id => store.activeData.tasks.find(t => t.id === id);
            return [app.isScheduledTaskOccurrenceDate(find('moved'),past), app.isScheduledTaskOccurrenceDate(find('reported'),past),
                app.isScheduledTaskOccurrenceDone(find('reported'),past), app.getScheduledTasksForDate(future,null).map(t => t.id).sort()];
        }, past, future);
        assert.deepEqual(status,[false,true,true,['detached','moved','reported']]);
        await run(async future => {
            await app.openCompletionForm('detached',future);
            document.getElementById('c-cancel-detached-task').click();
        }, future);
        await page.waitFor("!store.activeData.tasks.some(t=>t.id==='detached') && document.getElementById('modal-overlay').classList.contains('hidden')", 'cancelled detached plan');
        await reload('old detached plan cancellation');
        assert.deepEqual(await run(future => [app.getScheduledTasksForDate(future,null).map(t=>t.id).sort(),store.activeData.history[0].scheduledDate],future),
            [['moved','reported'],past]);
        assert.deepEqual(await run(async future => {
            app.archiveMaintenanceTask('reported','reported');
            await store.waitForSaveQueueIdle();
            await app.hardDeleteMaintenanceTask('reported','reported');
            await app.openHistoryEditForm('proof');
            return [app.getScheduledTasksForDate(future,null).map(t=>t.id), document.getElementById('e-scheduled-date').value];
        }, future), [['moved'],past]);
    });

    await t.test('machine and same-model part cards keep pieces and grams separate, including legacy quantities', async () => {
        await seed({machines:[{id:'m',name:'搬送機',model:'R1'},{id:'other',name:'予備機',model:'R1'}], history:[
            report('pieces',{date:past,replacedParts:[{name:'グリス',model:'p2',count:2,unit:'pcs'}]}),
            report('grams',{replacedParts:[{name:'グリス',model:'p2',qty:100,unit:'g'}]})
        ]});
        const cards = () => run(async () => {
            const result = [];
            for (const id of ['m','other']) {
                await app.openMachineModal(id);
                const card = document.querySelector('.machine-used-part-card');
                const summary = card.querySelector('.machine-used-part-meta').textContent.trim();
                card.click();
                const used = [...document.querySelectorAll('.machine-part-history-meta span:first-child')].map(row=>row.textContent);
                result.push([summary,used]);
                app.closeModal();
            }
            return result;
        });
        for (const [summary,used] of await cards()) {
            assert.match(summary,/累計 2個・100g/);
            assert.deepEqual(used,['使用数: 100g','使用数: 2個']);
        }
        await run(() => store.runAtomicSaveBatch(() => {
            const gramReport = store.activeData.history[1];
            gramReport.replacedParts.push({name:'グリス',model:'p2',count:0.25,unit:'kg'});
        }));
        await reload('mixed unit totals');
        for (const [summary] of await cards()) assert.match(summary,/累計 2個・350g/);
    });

    await t.test('changing models routes low-stock alerts and respects the explicit option to order both models', async () => {
        await seed({partsMaster:[{name:'軸受',model:'b1',unit:'個',stock:10,minStock:3,price:600}]});
        const switchModel = (stock, keep) => run(async (stock, keep) => {
            app.switchView('analysis');
            app.openPartMasterModal('軸受','b1');
            document.querySelector('#modal-content button[onclick*="openSubstituteModal"]').click();
            const option = document.getElementById('sub-keep-source-alert');
            const previous = option.checked;
            document.getElementById('sub-new-model').value = 'b2';
            document.getElementById('sub-transfer-quantity').value = stock;
            option.checked = keep;
            await app.saveModalData('substitute');
            return previous;
        },stock,keep);
        const state = () => run(async () => {
            app.switchView('dashboard');
            await app.renderDashboard();
            const card = document.querySelector('[data-dashboard-card="stock"]');
            app.openLowStockParts();
            const items = [...document.querySelectorAll('#modal-content [data-stock-part]')].map(btn => btn.textContent);
            app.closeModal();
            return [store.activeData.partsMaster.map(part => [part.model,part.stock,part.minStock]),
                store.getLowStockParts().map(part => part.model), card.querySelector('.badge').textContent, items];
        });
        assert.equal(await switchModel('10',false),false);
        await reload('reorder settings and stock transfer');
        assert.deepEqual(await state(),[[['b1',0,3],['b2',10,3]],[],'0件',[]]);
        await run(async () => {
            app.openPartMasterModal('軸受','b2');
            document.getElementById('pm-stock').value = '2';
            document.getElementById('pm-min-stock').value = '2';
            await app.saveModalData('part-master');
        });
        assert.deepEqual(await state(),[[['b1',0,3],['b2',2,2]],['b2'],'1件',['軸受 [b2]']]);
        assert.equal(await switchModel('0',true),false);
        await reload('order both model numbers');
        assert.deepEqual((await state()).slice(1),[['b1','b2'],'2件',['軸受 [b1]','軸受 [b2]']]);
        assert.equal(await switchModel('0',false),true);
        assert.deepEqual((await state())[1],['b2']);
    });
});

test('maintenance schedule preservation, undated plans and Japan calendar days', { timeout: 120000 }, async t => {
    const harness = await launchHarness();
    t.after(() => harness.close());
    const { page } = harness;
    const run = (fn, ...args) => page.evaluate('(' + fn.toString() + ')(...' + JSON.stringify(args) + ')');
    const ready = () => run(async () => {
        await Promise.all([maintenanceLazyFeatures.loadNotebook(), maintenanceLazyFeatures.loadPhotos()]);
        window.scheduleMessages = [];
        window.confirm = message => { scheduleMessages.push(message); return true; };
        window.alert = message => scheduleMessages.push(message);
    });
    const reload = async label => { await reloadApp(page, label); await ready(); };
    await ready();
    const [threeWeeks, twoWeeks, lastWeek, today, tomorrow, nextWeek] = await run(() => [-21,-14,-7,0,1,8].map(offset => {
        const d = new Date(); d.setDate(d.getDate() + offset); return app.getLocalDateString(d);
    }));
    const machine = {id:'press', name:'プレス機', model:'P1', lineNo:'2', category:'プレス', remarks:'設置済み'};
    const plan = (id, days, start) => ({id,content:id,machineId:machine.id,periodDays:days,startDate:start,workers:['佐藤']});
    const report = {id:'past',machineId:machine.id,taskId:'週次給油',taskContent:'週次給油',date:threeWeeks,scheduledDate:threeWeeks,
        workers:['田中'],lineNo:'2',machineCategory:'プレス',category:'machine',workTime:20,isSudden:false,notes:'実施済み'};
    const seed = (tasks = [], history = [], archived = []) => run(async (machine,tasks,history,archived) => {
        app.closeModal();
        await store.runAtomicSaveBatch(() => Object.assign(store.activeData, {
            machines:[machine],tasks,history,archivedMaintenanceTasks:archived,machineCategories:['プレス'],localTodos:[]
        }));
        app.updateDataLists();
    },machine,tasks,history,archived);
    const pending = (...days) => run(days => days.map(day => app.getScheduledTasksForDate(day,null).map(task=>task.content).sort()), days);

    await t.test('saving archived machine remarks preserves displayed, hidden and newly added plans through restoration', async () => {
        await seed([plan('週次給油',7,threeWeeks),plan('保管中の点検',30,today)],[report],['保管中の点検']);
        const displayed = await run(async tomorrow => {
            app.deleteMachine('press'); await store.waitForSaveQueueIdle();
            app.switchView('history'); app.clearHistoryFilters(false);
            document.getElementById('hist-filter-period').value = 'all'; app.renderHistory();
            document.querySelector('tr[data-history-id="past"] .history-machine-edit-btn').click();
            const titles = [...document.querySelectorAll('#f-tasks-container .t-content')].map(field=>field.value);
            // Independent schedule changes made while the remarks editor is open.
            await store.runAtomicSaveBatch(() => {
                store.addTask('press','追加点検',0,tomorrow);
                store.activeData.tasks[0].workers = ['鈴木'];
            });
            document.getElementById('f-machine-remarks').value = '移設済み';
            await app.saveModalData('machine');
            return titles;
        },tomorrow);
        assert.deepEqual(displayed,['週次給油']);
        await reload('saved archived machine');
        assert.deepEqual(await run(() => [store.getMachines(true)[0].remarks,store.getTasks('press').length,
            store.activeData.tasks.map(t=>t.content),store.activeData.tasks[0].workers,store.activeData.history[0].notes]),
            ['移設済み',0,['週次給油','保管中の点検','追加点検'],['鈴木'],'実施済み']);
        await run(async () => { await app.restoreMachine('press'); app.closeModal(); });
        await reload('restored schedules');
        assert.deepEqual(await pending(today,tomorrow),[['週次給油'],['追加点検']]);
    });

    await t.test('cancelling the new one-off leaves earlier weekly work and reports intact after a failed save and retry', async () => {
        await seed([plan('週次給油',7,threeWeeks)],[report]);
        const actions = await run(async (old,due) => {
            app.editMachine('press');
            const row = document.querySelector('#f-tasks-container .task-row');
            row.querySelector('.t-period').value = '0'; row.querySelector('.t-start').value = due;
            await app.saveModalData('machine');
            app.openCompletionForm('週次給油',old);
            const button = document.getElementById('c-delete-occurrence');
            const onWeekly = button.disabled;
            const date = document.getElementById('c-scheduled-date');
            date.value = due; date.dispatchEvent(new Event('change',{bubbles:true}));
            const onSingle = button.disabled;
            const save = store.save;
            try {
                store.save = function(options) {
                    if (options?.discardQueuedOnFailure) return Promise.reject(Error('fixture storage full'));
                    return save.call(this, options);
                };
                await button.onclick();
            } finally { store.save = save; }
            return [onWeekly,onSingle,app.isScheduledTaskOccurrenceDate(store.activeData.tasks[0],due),
                !document.getElementById('modal-overlay').classList.contains('hidden'),scheduleMessages.some(m=>m.includes('fixture storage full'))];
        },lastWeek,tomorrow);
        assert.deepEqual(actions,[true,false,true,true,true]);
        await run(() => document.getElementById('c-delete-occurrence').onclick());
        await reload('cancelled just the selected occurrence');
        assert.deepEqual(await pending(threeWeeks,twoWeeks,lastWeek,tomorrow),[[],['週次給油'],['週次給油'],[]]);
        assert.deepEqual(await run(() => [store.activeData.history.map(h=>h.id),
            app.getEquipmentWorkspace('press').overdue.map(entry=>entry.date),
            app.getTodayActionSummary().overdueTasks.map(entry=>entry.date)]),[['past'],[twoWeeks,lastWeek],[twoWeeks,lastWeek]]);
    });

    await t.test('undated weekly and single plans stay off the calendar until a date is supplied', async () => {
        await seed();
        const initial = await run(async today => {
            app.editMachine('press');
            const weekly = document.querySelector('#f-tasks-container .task-row');
            weekly.querySelector('.t-content').value = '始期未定点検'; weekly.querySelector('.t-period').value = 7;
            app.updateTaskCyclePreview(weekly);
            const blankSingle = app.addTaskRow(); blankSingle.querySelector('.t-content').value = '単発未定';
            const datedSingle = app.addTaskRow(); datedSingle.querySelector('.t-content').value = '指定日に一回';
            datedSingle.querySelector('.t-start').value = today;
            const initial = [weekly.querySelector('.t-start').value,weekly.querySelector('.task-cycle-preview').textContent];
            await app.saveModalData('machine');
            return [...initial,scheduleMessages.at(-1)];
        },today);
        assert.deepEqual(initial.slice(0,2),['','日程未定']); assert.match(initial[2],/2件は「日程未定」/);
        await reload('undated schedules');
        assert.deepEqual(await pending(today,tomorrow,nextWeek),[['指定日に一回'],[],[]]);
        const list = await run(() => {
            app.switchView('machines'); app.machineMaintenanceListMode = true;
            app.machineMaintenanceListFilters = {status:'all',kind:'all',line:'all'}; app.renderMachines();
            const rows = [...document.querySelectorAll('#machines-list tbody tr')];
            const row = rows.find(el=>el.querySelector('.maintenance-list-task')?.textContent === '始期未定点検');
            return [row.querySelector('.maintenance-next-due').textContent,row.querySelector('.primary-btn').disabled,
                store.activeData.tasks.map(task=>[task.periodDays,task.startDate])];
        });
        assert.deepEqual(list,['日程未定',true,[[7,''],[0,''],[0,today]]]);
        await run(async date => {
            app.editMachine('press'); const row = document.querySelector('#f-tasks-container .task-row');
            row.querySelector('.t-start').value = date; await app.saveModalData('machine');
        },tomorrow);
        await reload('dated weekly schedule');
        assert.deepEqual(await pending(today,tomorrow,nextWeek),[['指定日に一回'],['始期未定点検'],['始期未定点検']]);
    });

    await t.test('the zero-stoppage counter advances at Japan midnight even on a UTC workstation', async () => {
        await seed();
        await page.send('Emulation.setTimezoneOverride',{timezoneId:'UTC'});
        const results = await run(async () => {
            await store.runAtomicSaveBatch(() => {store.activeData.dokateiCounters = [
                {location:'11/30発生',lastDate:'2026-11-30'}, {location:'12/1発生',lastDate:'2026-12-01'}, {location:'未設定',lastDate:''}
            ];});
            const RealDate = Date;
            const read = instant => {
                window.Date = class extends RealDate {
                    constructor(...args) { super(...(args.length ? args : [instant])); }
                    static now() { return RealDate.parse(instant); }
                };
                app.switchView('dashboard'); app.renderDashboard();
                return [...document.querySelectorAll('[data-dashboard-card="counter"] div')].filter(el=>el.textContent === 'DAYS')
                    .map(el=>el.previousElementSibling.textContent);
            };
            try {
                return [read('2026-11-30T14:59:59Z')[0], read('2026-11-30T15:00:00Z'), read('2026-11-30T21:00:00Z')];
            } finally { window.Date = RealDate; app.renderDashboard(); }
        });
        assert.deepEqual(results,['0',['1','0','-'],['1','0','-']]);
    });
});

test('maintenance report photo ownership, active machines, worker displays and one-off totals', { timeout: 120000 }, async t => {
    const harness = await launchHarness();
    t.after(() => harness.close());
    const { page } = harness;
    const run = (fn, ...args) => page.evaluate('(' + fn.toString() + ')(...' + JSON.stringify(args) + ')');
    const ready = () => run(async () => {
        await Promise.all([maintenanceLazyFeatures.loadNotebook(), maintenanceLazyFeatures.loadPhotos()]);
        window.confirm = () => true;
        window.repairAlerts = [];
        window.alert = message => repairAlerts.push(String(message));
    });
    const reload = async label => { await reloadApp(page, label); await ready(); };
    await ready();
    const [past, today] = await run(() => [-2, 0].map(offset => {
        const d = new Date(); d.setDate(d.getDate() + offset); return app.getLocalDateString(d);
    }));
    const machine = { id:'plant', name:'搬送機', model:'A1', lineNo:'2', category:'搬送' };
    const plan = (id, periodDays, startDate = today) => ({ id, machineId:'plant', content:id, periodDays, startDate, workers:['佐藤'] });
    const report = (id, overrides = {}) => ({
        id, machineId:'plant', date:today, workers:['佐藤'], workTime:15, isSudden:true, isFirstTime:true,
        category:'machine', machineCategory:'搬送', lineNo:'2', errorContent:id, notes:'確認', replacedParts:[], photos:[], ...overrides
    });
    const seed = async (data = {}) => {
        await run(async (data, machine) => {
            app.closeModal();
            await store.runAtomicSaveBatch(() => Object.assign(store.activeData, {
                machines:[machine], tasks:[], history:[], localTodos:[], partsMaster:[], partStockMovements:[],
                archivedMaintenanceTasks:[], machineCategories:['搬送'], ...data
            }));
            app.updateDataLists();
        }, data, machine);
    };
    const fillCompletion = minutes => run(minutes => {
        const field = id => document.getElementById('c-' + id);
        field('line-no').value = '2'; field('machine-category').value = '搬送'; field('category').value = 'machine';
        field('work-time').value = minutes; field('workers').value = '佐藤';
        if (!document.getElementById('complete-form').checkValidity()) throw Error('Invalid completion fixture');
    }, minutes);
    const startPhotoRead = () => run(async () => {
        const input = document.querySelector('#modal-content input[type=file][data-history-photo-ready]');
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 2;
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
        const transfer = new DataTransfer();
        transfer.items.add(new File([blob], '点検A.png', {type:'image/png'}));
        const read = MaintenanceStore.readImageAsDataUrl;
        let release, entered;
        const gate = new Promise(resolve => { release = resolve; });
        const started = new Promise(resolve => { entered = resolve; });
        MaintenanceStore.readImageAsDataUrl = async file => {
            entered();
            const success = await gate;
            if (!success) throw Error('fixture image read failure');
            return read.call(MaintenanceStore, file);
        };
        window.releasePhoto = (success = true) => {
            MaintenanceStore.readImageAsDataUrl = read;
            release(success);
        };
        window.readingPhotoInput = input;
        input.files = transfer.files;
        input.dispatchEvent(new Event('change', {bubbles:true}));
        await started;
    });
    const photos = () => run(() => store.activeData.history.map(h => [h.id, h.photos.map(p => p.name)]));

    await t.test('saving during photo read attaches the file to its original report once, including after reload', async () => {
        await seed({history:[report('点検A'), report('点検B')]});
        await run(() => { app.switchView('history'); app.openHistoryEditForm('点検A'); });
        await startPhotoRead();
        const waiting = await run(() => {
            document.getElementById('e-notes').value = '添付を確認';
            const save = document.getElementById('modal-save-btn');
            save.click(); save.click();
            return [app.requestCloseModal(), document.getElementById('e-h-id').value, store.activeData.history[0].notes];
        });
        assert.deepEqual(waiting, [false, '点検A', '確認']);
        await run(() => releasePhoto());
        await page.waitFor("document.getElementById('modal-overlay').classList.contains('hidden')", 'photo and report saved');
        await run(async () => {
            app.openHistoryEditForm('点検B');
            if (document.getElementById('e-photo-previews').querySelector('img')) throw Error('photo from another report');
            await app.saveModalData('edit-history');
        });
        await reload('stored photo ownership');
        assert.deepEqual(await photos(), [['点検A',['点検A.png']],['点検B',[]]]);
    });

    await t.test('a cancelled or unreadable photo cannot enter another report or silently submit the current form', async () => {
        await seed({history:[report('点検A'), report('点検B')]});
        await run(() => app.openHistoryEditForm('点検A'));
        await startPhotoRead();
        await run(() => { app.requestCloseModal(); app.openHistoryEditForm('点検B'); releasePhoto(); });
        await page.waitFor('!readingPhotoInput.disabled', 'discarded photo read');
        assert.equal(await run(() => app.getHistoryPhotosForSave().length), 0);
        await startPhotoRead();
        await run(() => { document.getElementById('e-notes').value = '再試行'; document.getElementById('modal-save-btn').click(); releasePhoto(false); });
        await page.waitFor('!readingPhotoInput.disabled && !app._modalSaveInProgress', 'failed read is recoverable');
        const rejected = await run(() => [document.getElementById('e-h-id').value, store.activeData.history[1].notes, repairAlerts.join(' ')]);
        assert.deepEqual(rejected.slice(0, 2), ['点検B','確認']);
        assert.match(rejected[2], /添付できません/);
        await startPhotoRead();
        await run(() => { document.getElementById('modal-save-btn').click(); releasePhoto(); });
        await page.waitFor("document.getElementById('modal-overlay').classList.contains('hidden')", 'retried photo saved');
        await reload('retried photo');
        assert.deepEqual(await photos(), [['点検A',[]],['点検B',['点検A.png']]]);
    });

    await t.test('archived machines reject new and already-open completions, retain history, and resume after restore', async () => {
        await seed({tasks:[plan('週次点検', 7, past)], history:[report('過去の実績', {isSudden:false, historyType:'periodic', taskContent:'旧点検', errorContent:''})]});
        await run(past => { app.switchView('machines'); app.openCompletionForm('週次点検', past); }, past);
        await fillCompletion(15);
        const stale = await run(async () => {
            app.deleteMachine('plant');
            await store.waitForSaveQueueIdle();
            await app.saveModalData('complete');
            return [store.activeData.history.length, store.activeData.partStockMovements.length, !!document.querySelector('.edit-save-error')];
        });
        assert.deepEqual(stale, [1,0,true]);
        await reload('archived machine');
        const retired = await run(today => {
            app.switchView('machines');
            app.machineMaintenanceListMode = true;
            const visible = status => {
                app.machineMaintenanceListFilters = {status, kind:'all', line:'all'}; app.renderMachines();
                return document.querySelector('#machines-list tbody').textContent.includes('週次点検');
            };
            const states = ['all','active','overdue','calendarRemaining'].map(visible);
            app.openCompletionForm('週次点検', today);
            app.openCompletedMaintenanceList();
            const historical = document.querySelector('#machines-list [data-history-id]');
            historical.click();
            return [states, repairAlerts.join(' '), document.getElementById('e-h-id').value];
        }, today);
        assert.deepEqual(retired[0], [false,false,false,false]);
        assert.match(retired[1], /アーカイブ済み/);
        assert.equal(retired[2], '過去の実績');
        await run(async () => {
            app.closeModal(); await app.restoreMachine('plant'); app.closeModal();
            app.machineMaintenanceListFilters = {status:'overdue', kind:'all', line:'all'}; app.renderMachines();
            document.querySelector('#machines-list tbody .primary-btn').click();
        });
        await fillCompletion(15);
        await run(() => app.saveModalData('complete'));
        assert.equal(await run(() => store.activeData.history.filter(h => h.taskId === '週次点検').length), 1);
    });

    await t.test('legacy worker strings and grouped arrays render in both dashboard cards and the equipment evidence', async () => {
        await seed({history:[report('ベルト点検', {workers:'佐藤、田中'}), report('停止対応', {isDokatei:true, workers:['鈴木／田中','鈴木']})]});
        await reload('old worker fields');
        const result = await run(() => {
            app.switchView('dashboard'); app.renderDashboard();
            const recent = document.querySelector('[data-dashboard-card="recent"]').textContent;
            const worst = document.querySelector('[data-dashboard-card="worst"]').textContent;
            app.openEquipmentWorkspace('plant');
            const evidence = document.querySelector('[data-equipment-section="history"]').textContent;
            return [recent,worst,evidence,store.activeData.history[0].workers];
        });
        assert.match(result[0], /佐藤、田中/); assert.match(result[1], /鈴木、田中/);
        assert.match(result[2], /佐藤、田中/); assert.match(result[2], /鈴木、田中/);
        assert.equal(result[3], '佐藤、田中');
    });

    await t.test('scheduled report types, CSV and dashboard details agree on exactly two records and 45 minutes', async () => {
        await seed({tasks:[plan('定期点検',7),plan('臨時点検',0)]});
        for (const [name, minutes] of [['定期点検',30],['臨時点検',15]]) {
            await run((name, today) => { app.switchView('calendar'); app.openCompletionForm(name,today); }, name, today);
            await fillCompletion(minutes);
            await run(() => app.saveModalData('complete'));
        }
        await reload('planned report types');
        const result = await run(async today => {
            app.switchView('history'); app.clearHistoryFilters(false);
            const type = document.getElementById('hist-filter-type');
            const choose = value => { type.value = value; return app.getFilteredHistoryContext('').filtered.map(h => h.taskContent); };
            const single = choose('singleMaintenance'), periodic = choose('periodic');
            choose('plannedBundle');
            let rows;
            const download = app.downloadCSV;
            try { app.downloadCSV = (_, csv) => { rows = app.parseCSV(csv); }; app.exportHistoryAsCSV(); }
            finally { app.downloadCSV = download; }
            document.getElementById('global-search').value = '別の記録';
            document.getElementById('hist-filter-photos').checked = true;
            app.workerFilter = '別の担当';
            app.switchView('dashboard');
            app.dashboardPeriod = 'custom_range'; app.setPeriodDateState({start:today, end:today}, 'dashboard'); app.renderDashboard();
            const card = document.querySelector('[data-dashboard-card="time"] .dashboard-metric-card');
            const total = card.textContent.replace(/\s+/g, ' ').trim();
            card.click();
            const visible = app.getFilteredHistoryContext('').filtered;
            return {single, periodic, csv:rows.slice(1).map(r => [r[6],r[4]]).sort(),
                total, detail:visible.map(h=>h.taskContent).sort(), sum:visible.reduce((n,h)=>n+h.workTime,0),
                type:type.value, period:document.getElementById('hist-filter-period').value, range:app.getPeriodDateState('history').start};
        }, today);
        assert.deepEqual(result.single,['臨時点検']); assert.deepEqual(result.periodic,['定期点検']);
        assert.deepEqual(result.csv,[['定期点検','定期'],['臨時点検','単発']]);
        assert.match(result.total,/45分.*2件/); assert.deepEqual(result.detail,['定期点検','臨時点検']); assert.equal(result.sum,45);
        assert.deepEqual([result.type,result.period,result.range],['plannedBundle','custom_range',today]);
    });

    await t.test('moving a report between schedules and importing an old linked CSV use the actual occurrence type', async function() {
        await seed({tasks:[plan('一回点検',0), plan('週次点検',7)], history:[report('変更対象',{
            isSudden:false, isSingleMaintenance:false, taskId:'週次点検', taskContent:'週次点検', scheduledDate:today, errorContent:''
        })]});
        const move = id => run(async (id, today) => {
            const original = store.activeData.history[0];
            app.openHistoryEditForm(original.id);
            const select = document.getElementById('e-task-id');
            select.value = id; select.dispatchEvent(new Event('change', {bubbles:true}));
            document.getElementById('e-scheduled-date').value = today;
            await app.saveModalData('edit-history');
            const saved = store.activeData.history[0];
            return [saved.taskId, saved.historyType, saved.isSingleMaintenance];
        }, id, today);
        assert.deepEqual(await move('一回点検'), ['一回点検','singleMaintenance',true]);
        await reload('reassigned to one-off');
        assert.deepEqual(await move('週次点検'), ['週次点検','periodic',false]);
        const imported = await run(async today => {
            const headers = ['日付','機械名','型式','作業内容','対応種別','ライン','作業時間','作業者','予定ID','予定日','予定の部署ID','予定の機械ID'];
            const row = [today,'搬送機','A1','一回点検','定期','2','10','田中','一回点検',today,store.data.currentDepartmentId,'plant'];
            app.openHistoryImportModal();
            const transfer = new DataTransfer();
            transfer.items.add(new File([[headers.join(','),row.join(',')].join('\n')], '点検.csv',{type:'text/csv'}));
            document.getElementById('hist-csv-upload').files = transfer.files;
            await app.processHistoryImportCSV();
            const h = store.activeData.history.find(h => h.taskId === '一回点検');
            return h && [h.historyType,h.isSingleMaintenance,h.scheduledDate];
        }, today);
        assert.deepEqual(imported,['singleMaintenance',true,today]);
        await reload('old CSV with linked one-off');
        assert.deepEqual(await run(() => store.activeData.history.map(h => app.getHistoryTypeInfo(h).label).sort()), ['単発','定期']);
    });

    await t.test('rescheduling a completed weekly inspection as a one-off preserves the original report through CSV', async () => {
        await seed({tasks:[plan('周期変更',7)]});
        await run(today => app.openCompletionForm('周期変更',today), today);
        await fillCompletion(30);
        await run(async today => {
            await app.saveModalData('complete');
            await store.runAtomicSaveBatch(() => app.updateTaskScheduleFromEditor(store.activeData.tasks[0], today, 0));
        }, today);
        await reload('changed period after completion');
        const original = await run(() => {
            const record = store.activeData.history[0];
            app.openCompletedMaintenanceList(); app.setMachineMaintenanceListFilter('kind', 'periodic');
            return [store.activeData.tasks[0].periodDays, record.scheduledPeriodDays, app.getHistoryTypeInfo(record).label,
                !!document.querySelector('#machines-list [data-history-id]')];
        });
        assert.deepEqual(original,[0,7,'定期',true]);
        const exported = await run(async () => {
            app.switchView('history'); app.clearHistoryFilters(false); app.renderHistory();
            let csv;
            const download = app.downloadCSV;
            try { app.downloadCSV = (_, text) => { csv = text; }; app.exportHistoryAsCSV(); }
            finally { app.downloadCSV = download; }
            const rows = app.parseCSV(csv);
            await store.runAtomicSaveBatch(() => { store.activeData.history = []; });
            app.openHistoryImportModal();
            const transfer = new DataTransfer();
            transfer.items.add(new File([csv], '周期変更.csv', {type:'text/csv'}));
            document.getElementById('hist-csv-upload').files = transfer.files;
            await app.processHistoryImportCSV();
            return [rows[1][4],rows[1][rows[0].indexOf('予定周期(日)')]];
        });
        assert.deepEqual(exported,['定期','7']);
        await reload('reimported original period');
        assert.deepEqual(await run(() => store.activeData.history.map(h => [h.taskId,h.scheduledPeriodDays,app.getHistoryTypeInfo(h).label,h.workTime])),
            [['周期変更',7,'定期',30]]);
    });
});

test('packaged part costs, history search, monthly 5S and notebook registration', { timeout: 120000 }, async t => {
    const harness = await launchHarness();
    t.after(() => harness.close());
    const { page } = harness;
    const run = (fn, ...args) => page.evaluate('(' + fn.toString() + ')(...' + JSON.stringify(args) + ')');
    const seed = () => run(async () => {
        await Promise.all([maintenanceLazyFeatures.loadNotebook(), maintenanceLazyFeatures.loadPhotos()]);
        window.confirm = () => true;
        window.prompt = () => '清掃完了';
        app.closeModal();
        await store.runAtomicSaveBatch(() => Object.assign(store.activeData, {
            machines: [{id:'m', name:'搬送機', model:'R1', category:'搬送', lineNo:'2'}], machineCategories:['搬送'],
            history:[], tasks:[], partsMaster:[], partStockMovements:[], localTodos:[], shiftNotebooks:{},
            shiftNotebookGroupPresets:[{name:'A班', members:['佐藤']}], shiftNotebookMemberTypes:{'佐藤':'core'},
            localTodoWorkers:[{id:'sato', name:'佐藤'}]
        }));
        app.updateDataLists();
    });
    const saveReport = (fromNotebook = false, withPart = false) => run(async (fromNotebook, withPart) => {
        if (!fromNotebook) app.openSuddenRecordModal();
        document.getElementById('s-machine-id').value = 'm';
        app.onSuddenMachineChange('m');
        for (const [field, value] of Object.entries({content:'駆動部点検', 'error-no':'E-47', workers:'佐藤', 'work-time':'15', category:'machine'})) {
            document.getElementById('s-' + field).value = value;
        }
        if (withPart) {
            app.addPartRow(null, true);
            const row = document.querySelector('#s-parts-container .part-row');
            const search = row.querySelector('.p-master-search');
            search.value = 'グリス缶';
            search.dispatchEvent(new Event('input', {bubbles:true}));
            row.querySelector('.part-master-result').click();
            row.querySelector('.p-count').value = '2';
        }
        await app.saveModalData('sudden');
        await store.waitForSaveQueueIdle();
        return store.activeData.history[0].id;
    }, fromNotebook, withPart);

    await t.test('a two-kilogram can costs its package price and issues whole cans', async () => {
        await seed();
        const hints = await run(async () => {
            await app.openPartMasterModal();
            for (const [field, value] of Object.entries({name:'グリス缶', model:'p2', stock:'10', 'price-raw':'１０００／２'})) {
                document.getElementById('pm-' + field).value = value;
            }
            const select = document.getElementById('pm-unit');
            const hint = unit => {
                select.value = unit;
                select.dispatchEvent(new Event('change', {bubbles:true}));
                return document.getElementById('pm-price-hint').textContent;
            };
            const result = [hint('g'), hint('個')];
            await app.saveModalData('part-master');
            return result;
        });
        assert.match(hints[0], /1gあたり ¥0\.5000/);
        assert.match(hints[1], /1個あたり ¥1,000/);
        const id = await saveReport(false, true);
        await reloadApp(page, 'package cost and stock');
        assert.deepEqual(await run(id => {
            const report = store.activeData.history.find(h => h.id === id);
            const master = store.getPartMaster('グリス缶', 'p2');
            return [master.price, master.stock, report.replacedParts[0].price, app.calculateHistoryPartCost(report)];
        }, id), [1000, 8, 1000, 2000]);
        assert.match(await run(async () => {
            app.switchView('analysis');
            await app.renderAnalysis();
            return document.getElementById('analysis-container').innerText;
        }), /¥1,000 \/ 個/);
    });

    await t.test('history and unified search match workers, error codes and parts, including mixed-width AND queries', async () => {
        await seed();
        await run(() => store.runAtomicSaveBatch(() => {
            store.activeData.partsMaster.push({name:'グリス缶', model:'p2', unit:'個', price:1000, stock:10});
        }));
        const id = await saveReport(false, true);
        const result = await run(async () => {
            app.switchView('history');
            app.clearHistoryFilters(false);
            document.getElementById('hist-filter-period').value = 'all';
            const search = document.getElementById('global-search');
            const matches = [];
            for (const text of ['佐藤','Ｅ－４７','グリス缶','Ｐ２','佐藤　ｅ－４７ Ｐ２','ｸﾞﾘｽ缶','佐藤 P3']) {
                search.value = text;
                search.dispatchEvent(new Event('input', {bubbles:true}));
                await app.renderHistory();
                const hits = app.collectUnifiedSearchResults(text, 'all').filter(row => row.type === 'history');
                matches.push([app.getFilteredHistoryContext().filtered.map(h => h.id), hits.map(row => row.resultKey),
                    hits[0]?.matchLabels || [], document.querySelectorAll('#history-list-body .history-main-content').length]);
            }
            return matches;
        });
        for (const [records, keys, , visible] of result.slice(0, -1)) {
            assert.deepEqual(records, [id]);
            assert.deepEqual(keys, ['history:' + id]);
            assert.equal(visible, 1);
        }
        assert.deepEqual(result[4][2].sort(), ['作業者','エラー番号','部品型番'].sort());
        assert.deepEqual(result.at(-1), [[], [], [], 0]);
    });

    await t.test('a monthly ToDo keeps the original 5S request completed, including after upgrading an old copy', async () => {
        await seed();
        const dates = await run(() => {
            const now = new Date(), y = now.getFullYear(), m = now.getMonth();
            return [app.getLocalDateString(new Date(y,m+1,0,12)), app.getLocalDateString(new Date(y,m+2,0,12))];
        });
        const [day, nextEnd] = dates;
        const state = await run(async (day, nextEnd) => {
            const d = store.activeData;
            d.shiftNotebooks[day] = {early:{rows:[{id:'floor', group:'A班', text:'通路清掃', html:'通路清掃', fiveS:true}]}};
            await store.save();
            app.openFiveSTodoRequest(day,'early','floor',0,false);
            document.querySelector('#shift-row-request-overlay .shift-request-member').checked = true;
            app.createShiftRowTodoRequest();
            await store.waitForSaveQueueIdle();
            const original = d.localTodos[0];
            app.switchView('todos');
            app.openKanbanTodoModal('todo', original.id);
            document.getElementById('kt-task-recurring').checked = true;
            document.getElementById('kt-task-deadline-date').value = day;
            await app.saveKanbanTodoFromModal();
            await app.moveKanbanTodo(original.id,'done');
            await store.waitForSaveQueueIdle();
            const row = d.shiftNotebooks[day].early.rows[0];
            const before = row.html;
            const first = new Date(nextEnd.slice(0,7) + '-01T12:00:00');
            await app.syncKanbanRecurringTodos(first);
            await app.syncKanbanRecurringTodos(first);
            const child = d.localTodos.find(todo => todo.sourceRecurringId === original.id);
            const status = app.getFiveSRowTodoStatus(app.collectFiveSNotebookRows()[0]);
            const current = [child.deadlineDate, child.status, child.title === original.title, child.assignedTo, child.isRecurring,
                !!child.shiftRequestSource, status.key, status.count, d.localTodos.length];
            await app.moveKanbanTodo(child.id,'progress');
            const preserved = row.html === before;
            // Recreate the source pointer and feedback actually written by older builds.
            child.shiftRequestSource = {...original.shiftRequestSource};
            app.appendShiftTodoFeedback(child, 'progress');
            const hadOldStamp = row.html.includes(child.id);
            await store.save();
            return {current, preserved, hadOldStamp};
        }, day, nextEnd);
        assert.deepEqual(state.current,[nextEnd,'todo',true,['sato'],true,false,'done',1,2]);
        assert.equal(state.preserved, true);
        assert.equal(state.hadOldStamp, true);
        await reloadApp(page, 'legacy recurring request repair');
        assert.deepEqual(await run(async day => {
            await maintenanceLazyFeatures.loadNotebook();
            const row = app.collectFiveSNotebookRows()[0];
            const status = app.getFiveSRowTodoStatus(row);
            const child = store.activeData.localTodos.find(todo => todo.sourceRecurringId);
            const html = store.activeData.shiftNotebooks[day].early.rows[0].html;
            await store.waitForSaveQueueIdle();
            return [status.key,status.count,child.status,!!child.shiftRequestSource,html.includes(child.id),html.includes('清掃完了')];
        }, day), ['done',1,'progress',false,false,true]);
    });

    await t.test('deleting a registered report clears its notebook stamp, undo restores the open row and a second deletion survives reload', async () => {
        await seed();
        const day = await run(async () => {
            const date = app.getLocalDateString();
            store.activeData.shiftNotebooks[date] = {early:{rows:[{id:'source', text:'駆動部点検', group:'A班'}]}};
            await store.save();
            await app.openShiftNotebookModal(date, 'early');
            document.querySelector('#shift-notebook-rows .shift-row-sudden-register').click();
            return date;
        });
        const id = await saveReport(true);
        const open = () => run(async day => {
            await app.openShiftNotebookModal(day, 'early');
            const row = document.querySelector('#shift-notebook-rows .shift-notebook-row');
            return [row.dataset.suddenHistoryId || '', row.classList.contains('shift-row-sudden-registered')];
        }, day);
        assert.deepEqual(await open(),[id,true]);
        await run(async id => {
            document.querySelector('.shift-sudden-registered-stamp').click();
            await app.deleteHistoryEntry(id);
        }, id);
        assert.deepEqual(await open(),['',false]);
        await run(() => document.querySelector('.history-delete-undo-toast button').click());
        await page.waitFor("document.querySelector('#shift-notebook-rows .shift-row-sudden-registered') && !document.querySelector('.history-delete-undo-toast')", 'restored visible notebook stamp');
        assert.equal(await run(() => document.querySelector('#shift-notebook-rows .shift-notebook-row').dataset.suddenHistoryId), id);
        await run(async id => {
            document.querySelector('.shift-sudden-registered-stamp').click();
            if (!document.getElementById('e-symptom')) throw Error('The restored stamp must open its report');
            await app.deleteHistoryEntry(id);
        }, id);
        await reloadApp(page, 'deleted report notebook stamp');
        assert.deepEqual(await open(),['',false]);
        const stillEditing = await run(async day => {
            const visible = document.querySelector('#shift-notebook-rows .shift-notebook-row');
            visible.dataset.suddenHistoryId = 'gone';
            visible.classList.add('shift-row-sudden-registered');
            visible.querySelector('.shift-sudden-registered-stamp').click();
            const open = app.isShiftNotebookEditorOpen(day, 'early') && !visible.classList.contains('shift-row-sudden-registered');
            app.closeModal();
            await store.runAtomicSaveBatch(() => {
                Object.assign(store.activeData.shiftNotebooks[day].early.rows[0], {suddenHistoryId:'gone', suddenRegistered:true});
            });
            return open;
        }, day);
        assert.equal(stillEditing, true);
        await reloadApp(page, 'legacy dangling report stamp');
        assert.deepEqual(await open(),['',false]);
    });
});

test('maintenance stock returns, recurrence links, worktime drill-down and zero labor rates', { timeout: 120000 }, async t => {
    const harness = await launchHarness();
    t.after(() => harness.close());
    const { page } = harness;
    const run = (fn, ...args) => page.evaluate('(' + fn.toString() + ')(...' + JSON.stringify(args) + ')');
    const seed = (history = []) => run(async history => {
        await Promise.all([maintenanceLazyFeatures.loadNotebook(), maintenanceLazyFeatures.loadPhotos()]);
        window.confirm = () => true;
        app.closeModal();
        await store.runAtomicSaveBatch(() => Object.assign(store.activeData, {
            machines: [{ id: 'm', name: '搬送機', model: 'R-12', category: '搬送', lineNo: '2' },
                { id: 'm3', name: '予備機', model: 'R-12', category: '包装', lineNo: '3' }],
            tasks: [], partsMaster: [], partStockMovements: [], archivedParts: [], machineCategories: ['搬送', '包装'],
            history: history.map(h => ({ machineId: 'm', lineNo: '2', machineCategory: '搬送', category: 'machine',
                isSudden: true, date: '2026-11-16', errorContent: '搬送機調整', workTime: 15,
                workers: ['佐藤'], photos: [], replacedParts: [], ...h }))
        }));
        app.updateDataLists();
    }, history);
    const openReport = title => run(title => {
        app.openSuddenRecordModal();
        document.getElementById('s-machine-id').value = 'm';
        app.onSuddenMachineChange('m');
        for (const [field, value] of Object.entries({ content: title, date: '2026-11-16', workers: '佐藤', 'work-time': '25', category: 'machine' })) {
            document.getElementById('s-' + field).value = value;
        }
        document.getElementById('s-content').dispatchEvent(new Event('input', { bubbles: true }));
    }, title);

    await t.test('only the outstanding issues for the edited report can be returned', async () => {
        await seed();
        const reportWithPart = async title => {
            await openReport(title);
            return run(async title => {
                app.addPartRow({ name: 'シール', model: 's1', count: 4, unit: '個', price: 100 });
                await app.saveModalData('sudden');
                return store.activeData.history.find(h => h.errorContent === title).id;
            }, title);
        };
        const correct = (id, count) => run(async (id, count) => {
            app.openHistoryEditForm(id);
            const row = document.querySelector('#s-parts-container .part-row');
            if (count === null) row.remove();
            else row.querySelector('.p-count').value = count;
            await app.saveModalData('edit-history');
            const record = store.activeData.history.find(h => h.id === id);
            const deltas = store.activeData.partStockMovements.filter(m => m.sourceId === id).map(m => m.delta);
            return [store.getPartMaster('シール', 's1').stock, record.replacedParts[0]?.count ?? null, deltas];
        }, id, count);
        const old = await reportWithPart('部品登録前の交換');
        await run(async () => {
            app.openPartMasterModal();
            for (const [field, value] of Object.entries({ name: 'シール', model: 's1', stock: '10', unit: '個', 'price-raw': '100' })) {
                document.getElementById('pm-' + field).value = value;
            }
            await app.saveModalData('part-master');
        });
        assert.deepEqual(await correct(old, 2), [10, 2, []]);
        const current = await reportWithPart('部品登録後の交換');
        assert.deepEqual(await correct(old, 3), [5, 3, [-1]]);
        assert.deepEqual(await correct(old, null), [6, null, [-1, 1]]);
        assert.deepEqual(await correct(current, 2), [8, 2, [-4, 2]]);
        assert.deepEqual(await correct(current, 2), [8, 2, [-4, 2]]);
        await reloadApp(page, 'stock and issuance ledger after corrections');
        assert.equal(await run(() => store.getPartMaster('シール', 's1').stock), 8);
    });

    await t.test('recurrence choices survive edits and reloads and count each linked report once', async () => {
        const belt = '搬送ベルト 蛇行', pump = 'ポンプ圧力低下';
        await seed([{ id: 'b1', errorContent: belt, date: '2026-11-02' }, { id: 'b2', errorContent: belt, date: '2026-11-09' },
            { id: 'p1', errorContent: pump }, { id: 'p2', errorContent: pump },
            { id: 'x1', errorContent: '別機械の故障', machineId: 'm3' }, { id: 'x2', errorContent: '別機械の故障', machineId: 'm3' }]);
        await openReport('搬送ベルト 異音');
        const offered = await run(() => {
            document.querySelector('[name="s-occurrence"][value="recurrence"]').click();
            const select = document.getElementById('s-recurrence-link');
            return { visible: !select.parentElement.hidden, selected: select.selectedOptions[0].textContent, labels: [...select.options].map(o => o.text) };
        });
        assert.equal(offered.visible, true);
        assert.equal(offered.selected, belt);
        assert.ok(offered.labels.includes(pump));
        assert.ok(!offered.labels.includes('別機械の故障'));
        const id = await run(async () => {
            await app.saveModalData('sudden');
            return store.activeData.history.find(h => h.errorContent === '搬送ベルト 異音').id;
        });
        const summary = () => run(id => {
            const record = store.activeData.history.find(h => h.id === id);
            const group = app.getHistoryRecurrenceFrequencyMap().get(id);
            return [record.recurrenceGroup.title, group.title, group.count, group.totalTime, group.histories.map(h => h.id).sort()];
        }, id);
        assert.deepEqual(await summary(), [belt, belt, 3, 55, ['b1', 'b2', id].sort()]);
        await reloadApp(page, 'saved recurrence group');
        assert.deepEqual(await summary(), [belt, belt, 3, 55, ['b1', 'b2', id].sort()]);
        const edit = await run(async (id, pump, belt) => {
            await Promise.all([maintenanceLazyFeatures.loadNotebook(), maintenanceLazyFeatures.loadPhotos()]);
            app.openHistoryEditForm(id);
            const select = document.getElementById('e-recurrence-link');
            const initial = select.selectedOptions[0].text;
            select.value = [...select.options].find(o => o.text === pump).value;
            select.dispatchEvent(new Event('change', { bubbles: true }));
            const content = document.getElementById('e-symptom');
            content.value = belt;
            content.dispatchEvent(new Event('input', { bubbles: true }));
            const chosen = select.selectedOptions[0].text;
            await app.saveModalData('edit-history');
            return [initial, chosen];
        }, id, pump, belt);
        assert.deepEqual(edit, [belt, pump]);
        await reloadApp(page, 'manually changed recurrence group');
        assert.deepEqual(await summary(), [pump, pump, 3, 55, ['p1', 'p2', id].sort()]);
        assert.equal(await run(belt => app.collectRecurrenceGroupSummaries().find(g => g.title === belt).count, belt), 2);
        await run(async id => {
            await Promise.all([maintenanceLazyFeatures.loadNotebook(), maintenanceLazyFeatures.loadPhotos()]);
            app.openHistoryEditForm(id);
            document.getElementById('e-notes').value = '処置のみ追記';
            await app.saveModalData('edit-history');
        }, id);
        assert.deepEqual(await summary(), [pump, pump, 3, 55, ['p1', 'p2', id].sort()]);
    });

    await t.test('time breakdowns carry dates, line and grouping through history and back', async () => {
        await seed([{ id: 'oct', date: '2026-10-20', workTime: 70 }, { id: 'nov', date: '2026-11-05', workTime: 30 },
            { id: 'line3', machineId: 'm3', machineCategory: '包装', lineNo: '3', workTime: 80 },
            { id: 'single', isSingleMaintenance: true, isSudden: false, errorContent: '給油', workers: ['田中'], workTime: 20 },
            { id: 'plan', taskId: 't', taskContent: '月例', notes: '給油済み', workers: ['田中'], workTime: 10 }]);
        const first = await run(() => {
            app.switchView('worktime');
            app.setPeriodDateState({ start: '2026-11-01', end: '2026-11-30' }, 'worktime');
            app.setPeriodDateState({ start: '2026-10-10', end: '2026-10-20' }, 'history');
            app.updateHistoryPeriodOptions();
            document.getElementById('worktime-filter-period').value = 'custom_range';
            app.saveWorkTimePeriodSelection();
            app.setWorkTimeGroup('worker');
            document.getElementById('worktime-filter-line').value = '2';
            app.renderWorkTime();
            document.getElementById('hist-filter-parts').checked = true;
            app._viewSearchQueries.history = '古い検索';
            const link = [...document.querySelectorAll('button.worktime-worker-link')].find(b => b.textContent.includes('佐藤'));
            const shown = link.closest('tr').querySelector('.worktime-evidence-number').textContent.trim();
            link.click();
            const rows = app.getFilteredHistoryContext('').filtered;
            const dates = app.getPeriodDateState('history');
            return [shown, document.getElementById('hist-filter-period').value, dates.start, dates.end,
                document.getElementById('hist-filter-line').value, document.getElementById('global-search').value,
                rows.map(h => h.id), rows.reduce((sum, h) => sum + h.workTime, 0)];
        });
        assert.deepEqual(first, ['30', 'custom_range', '2026-11-01', '2026-11-30', '2', '', ['nov'], 30]);
        const details = await run(() => {
            const ids = () => app.getFilteredHistoryContext('').filtered.map(h => h.id).sort();
            document.querySelector('.history-return-banner button').click();
            const returned = [app.currentView, document.getElementById('worktime-filter-period').value, document.getElementById('worktime-filter-line').value];
            app.setPeriodDateState({ since: '2026-11-10' }, 'worktime');
            app.updateHistoryPeriodOptions();
            document.getElementById('worktime-filter-period').value = 'custom';
            app.saveWorkTimePeriodSelection();
            app.openWorkTimeMachineCategoryHistory('搬送');
            const category = [document.getElementById('hist-filter-period').value, app.getPeriodDateState('history').since, ids()];
            app.returnToWorkTimeFromHistory();
            app.openWorkTimeTypeHistory('定期メンテ');
            const planned = ids();
            app.returnToWorkTimeFromHistory();
            app.openWorkTimeGroupedTroubleHistory('給油', 'periodic', '田中', 'worker');
            return [returned, category, planned, ids()];
        });
        assert.deepEqual(details, [['worktime', 'custom_range', '2'], ['custom', '2026-11-10', ['plan', 'single']], ['plan', 'single'], ['single']]);
    });

    await t.test('zero hourly labor rates persist across views while recorded part prices still count', async () => {
        await seed([{ id: 'rate', workTime: 60, replacedParts: [{ name: 'シール', count: 2, unit: '個', price: 100 }] }]);
        const change = (view, value) => run(async (view, value) => {
            await Promise.all([maintenanceLazyFeatures.loadNotebook(), maintenanceLazyFeatures.loadPhotos()]);
            app.switchView(view);
            if (view === 'analysis') app.setAnalysisMode('machines');
            else if (!document.querySelector('.history-filter-bar').classList.contains('history-filters-expanded')) app.toggleHistoryFilterDetails();
            const field = document.getElementById(view + '-labor-rate');
            field.focus();
            field.value = value;
            field.dispatchEvent(new Event('input', { bubbles: true }));
            field.blur();
            const cost = app.calculateHistoryCost(store.activeData.history[0]);
            return [document.getElementById('history-labor-rate').value, document.getElementById('analysis-labor-rate').value,
                localStorage.getItem('maintenance_labor_rate'), cost.labor, cost.parts, cost.total];
        }, view, value);
        const zero = ['0', '0', '0', 0, 200, 200];
        assert.deepEqual(await change('history', '0'), zero);
        await reloadApp(page, 'explicit zero hourly labor rate');
        assert.deepEqual(await run(() => [app.getHistoryLaborRate(), document.getElementById('history-labor-rate').value,
            document.getElementById('analysis-labor-rate').value]), [0, '0', '0']);
        assert.deepEqual(await change('analysis', '4200'), ['4200', '4200', '4200', 4200, 200, 4400]);
        assert.deepEqual(await change('analysis', '0'), zero);
        assert.deepEqual(await change('history', ''), zero);
    });
});

test('guide photo destinations, selected history edits, completed reports and fault ranking', { timeout: 120000 }, async t => {
    const harness = await launchHarness();
    t.after(() => harness.close());
    const { page } = harness;
    const run = (fn, ...args) => page.evaluate('(' + fn.toString() + ')(...' + JSON.stringify(args) + ')');
    const seed = (history, tasks = []) => run(async (history, tasks) => {
        await Promise.all([maintenanceLazyFeatures.loadNotebook(), maintenanceLazyFeatures.loadPhotos()]);
        window.confirm = () => true;
        app.closeModal();
        await store.runAtomicSaveBatch(() => Object.assign(store.activeData, {
            machines: [{ id: 'm', name: '搬送機', model: 'M1', category: '搬送', lineNo: '2' }],
            machineCategories: ['搬送', '包装'], tasks, archivedMaintenanceTasks: [], manualGuideDrafts: [],
            history: history.map(h => ({ machineId: 'm', date: '2026-11-11', workers: ['佐藤'], workTime: 10,
                category: 'machine', isSudden: true, errorContent: '点検', photos: [], replacedParts: [], ...h }))
        }));
        app.updateDataLists();
    }, history, tasks);

    await t.test('photos stay with the originating guide after switching, retrying and reloading', async () => {
        await seed(['A','B'].map(id => ({ id, isManualGuide: true, guide: { title: id, text: id, photos: [] } })));
        const result = await run(async () => {
            const canvas = document.createElement('canvas');
            const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
            const choosePhoto = () => {
                const input = document.getElementById('g-photos');
                const files = new DataTransfer();
                files.items.add(new File([blob], '手順.png', { type: 'image/png' }));
                input.files = files.files;
                return input.onchange();
            };
            app.openGuideModal('A');
            const loading = choosePhoto();
            app.requestCloseModal();
            app.openGuideModal('B');
            const title = document.getElementById('g-title');
            title.value = 'Bの追記';
            title.dispatchEvent(new Event('input', { bubbles: true }));
            await loading;
            const counts = () => store.activeData.history.map(h => h.guide.photos.length);
            const afterSwitch = counts();
            const visible = document.querySelectorAll('#g-photo-previews .guide-photo-item').length;
            const write = store.writeSaveSnapshot;
            try {
                store.writeSaveSnapshot = async () => { throw new Error('写真保存失敗テスト'); };
                await choosePhoto();
            } finally { store.writeSaveSnapshot = write; }
            const afterFailure = counts();
            await choosePhoto();
            const afterRetry = counts();
            canvas.getContext('2d').fillRect(0,0,12,12);
            const libraryPhoto = app.createPhotoManagerLibraryImage(canvas.toDataURL(), '棚の配置図');
            await store.runAtomicSaveBatch(() => app.getPhotoManagerLibrary().push(libraryPhoto));
            app.openGuideModal('A');
            app.openImageSourceChoice(document.getElementById('g-photos'));
            const choice = [...document.querySelectorAll('#image-source-choice-list input')].find(el => el.value === libraryPhoto.id);
            choice.checked = true;
            const picked = app.applySelectedImageSourceChoice();
            app.closeImageSourceChoice();
            app.requestCloseModal();
            app.openGuideModal('B');
            await picked;
            return { afterSwitch, visible, afterFailure, afterRetry, afterLibrary: counts() };
        });
        assert.deepEqual(result, { afterSwitch: [1,0], visible: 0, afterFailure: [1,0], afterRetry: [1,1], afterLibrary: [2,1] });
        await reloadApp(page, 'attached photos and the other guide edit are durable');
        assert.deepEqual(await run(() => store.activeData.history.map(h => [h.guide.title, h.guide.photos.length])), [['A',2],['Bの追記',1]]);
    });

    await t.test('changing a category updates only checked reports, keeping the machine and fallback categories', async () => {
        await seed([{ id: 'chosen', machineCategory: '搬送' }, { id: 'legacy' }, { id: 'explicit', machineCategory: '搬送' }]);
        await run(async () => {
            app.switchView('history');
            app.toggleHistorySelection('chosen', true);
            app.openHistoryBulkEditModal();
            document.getElementById('bulk-use-machine-category').checked = true;
            document.getElementById('bulk-machine-category').value = '包装';
            await app.applyHistoryBulkEdit();
        });
        await reloadApp(page, 'bulk category correction is scoped to the selected record');
        assert.deepEqual(await run(() => {
            const machine = store.activeData.machines[0];
            return [machine.category, ...store.activeData.history.map(h => app.getRecordedMachineCategory(h, machine))];
        }), ['搬送','包装','搬送','搬送']);
    });

    await t.test('every completed report has its own working link, including retired plans and standalone records', async () => {
        const periodic = { taskId: 'weekly', isSudden: false, taskContent: '毎週点検', errorContent: '' };
        await seed([
            { ...periodic, id: 'first', date: '2026-11-05', scheduledDate: '2026-11-04' },
            { ...periodic, id: 'second', date: '2026-11-12', scheduledDate: '2026-11-11' },
            { ...periodic, id: 'same-day', date: '2026-11-12', scheduledDate: '2026-10-28' },
            { ...periodic, id: 'outside', date: '2026-12-01', scheduledDate: '2026-11-25' },
            { id: 'retired', date: '2026-11-13', historyType: 'singleMaintenance', isSudden: false,
                machineId: 'old', machineName: '旧設備', lineNo: '8' },
            { id: 'fault' }, { id: 'guide', isManualGuide: true }
        ], [{ id: 'weekly', machineId: 'm', content: '変更後の点検名', periodDays: 7, startDate: '2026-10-28' }]);
        await run(async () => {
            await store.runAtomicSaveBatch(() => store.activeData.archivedMaintenanceTasks.push('weekly'));
            app.switchView('machines');
            document.getElementById('global-search').value = '以前の検索';
            app.switchView('calendar');
            app.currentDate = new Date(2026,10,1);
            app.renderCalendar();
        });
        const details = await run(() => {
            const stat = document.getElementById('cal-stat-done');
            const count = stat.textContent;
            stat.closest('[onclick]').click();
            const root = document.getElementById('machines-list');
            const reports = [...root.querySelectorAll('button[data-history-id]')].map(button => {
                const cells = button.closest('tr').cells;
                button.click();
                const id = document.getElementById('e-h-id')?.value;
                app.closeModal();
                return [id, cells[0].textContent, cells[1].textContent];
            });
            app.setMachineMaintenanceListFilter('kind', 'oneOff');
            const oneOff = root.querySelector('button[data-history-id]')?.dataset.historyId;
            return { count, reports, oneOff };
        });
        assert.equal(details.count, '4');
        assert.deepEqual(details.reports, [['retired','2026-11-13','—'], ['second','2026-11-12','2026-11-11'],
            ['same-day','2026-11-12','2026-10-28'], ['first','2026-11-05','2026-11-04']]);
        assert.equal(details.oneOff, 'retired');
        await run(async () => {
            app.setMachineMaintenanceListFilter('kind', 'all');
            document.querySelector('button[data-history-id="first"]').click();
            document.getElementById('e-date').value = '2026-12-02';
            await app.saveModalData('edit-history');
        });
        assert.equal(await run(() => document.querySelectorAll('#machines-list button[data-history-id]').length), 3);
    });

    await t.test('fault charts and history drilldown use the same type, custom period, line and machine', async () => {
        await seed([
            { id: 'break', category: 'electric', cause: '断線' },
            { id: 'major', isDokatei: true, category: 'electric', cause: '接触不良' },
            { id: 'idle', isNonProductionStop: true, category: 'adjust', cause: 'ずれ' },
            { id: 'planned', historyType: 'periodic', isSudden: false, category: 'clean', cause: '定期給油' },
            { id: 'single', isSingleMaintenance: true, category: 'clean', cause: '定期清掃' },
            { id: 'other-line', lineNo: '3' }, { id: 'outside', date: '2026-10-31' }, { id: 'guide', isManualGuide: true }
        ]);
        await run(() => {
            app.switchView('history');
            document.getElementById('global-search').value = '古い検索';
            document.getElementById('hist-filter-photos').checked = true;
            app.workerFilter = '別の作業者';
            app.switchView('ranking');
            app.setPeriodDateState({ start: '2026-11-01', end: '2026-11-20' }, 'ranking');
            app.updateHistoryPeriodOptions();
            document.getElementById('ranking-filter-period').value = 'custom_range';
            document.getElementById('ranking-filter-line').value = '2';
            app.renderRanking();
        });
        await page.waitFor("!!Chart.getChart(document.getElementById('ranking-cat-pie'))", 'ranking charts ready');
        const result = await run(() => {
            const chart = id => Chart.getChart(document.getElementById(id)).data;
            const pie = chart('ranking-cat-pie');
            const counts = Object.fromEntries(pie.labels.map((label,i) => [label, pie.datasets[0].data[i]]));
            const freq = chart('ranking-freq-chart').datasets[0].data;
            const keywords = document.getElementById('ranking-container').innerText;
            document.querySelector('button[data-ranking-machine="m"]').click();
            const ids = app.getFilteredHistoryContext('').filtered.map(h => h.id).sort();
            const controls = ['period','line','machine','type'].map(key => document.getElementById('hist-filter-' + key).value);
            return { counts, freq, keywords, ids, controls, dates: app.getPeriodDateState('history') };
        });
        assert.deepEqual(result.counts, { '電気系': 2, '調整': 1 });
        assert.deepEqual(result.freq, [3]);
        assert.doesNotMatch(result.keywords, /定期給油|定期清掃/);
        assert.deepEqual(result.ids, ['break','idle','major']);
        assert.deepEqual(result.controls, ['custom_range','2','m','suddenBundle']);
        assert.equal(result.dates.start, '2026-11-01');
        assert.equal(result.dates.end, '2026-11-20');
    });
});

test('occurrence drafts, notebook read marks, request rejection and dated skill trends', { timeout: 120000 }, async t => {
    const harness = await launchHarness();
    t.after(() => harness.close());
    const { page } = harness;
    const run = (fn, ...args) => page.evaluate('(' + fn.toString() + ')(...' + JSON.stringify(args) + ')');
    const seed = overrides => run(async overrides => {
        await maintenanceLazyFeatures.loadNotebook();
        await maintenanceLazyFeatures.loadPhotos();
        app.closeModal();
        await store.runAtomicSaveBatch(() => Object.assign(store.activeData, {
            machines: [{ id: 'm', name: '搬送機', category: '搬送', model: 'R1', lineNo: '2' }],
            tasks: [], history: [], machineCategories: ['搬送'], localTodos: [], shiftNotebooks: {}, shiftNotebookRowGroups: ['4号L'],
            skillEvaluations: {}, skillEvaluationHistory: [], manualSkills: []
        }, overrides));
        app.updateDataLists();
    }, overrides);

    await t.test('weekly drafts use planned dates even when work dates differ and survive independent saves', async () => {
        const first = '2026-11-04', second = '2026-11-11';
        await seed({ tasks: [{ id: 'weekly', machineId: 'm', content: 'ローラー点検', startDate: first, periodDays: 7 }] });
        const open = date => run(async date => {
            app.openCompletionForm('weekly', date);
            await new Promise(requestAnimationFrame);
            return [...document.querySelectorAll('.edit-safety-note button')].some(b => b.textContent === '下書きを復元');
        }, date);
        const leaveDraft = (notes, workDate) => run((notes, workDate) => {
            for (const [key, value] of Object.entries({ 'c-date': workDate, 'c-notes': notes, 'c-workers': '田中', 'c-work-time': '15', 'c-category': 'clean' })) {
                const el = document.getElementById(key);
                el.value = value;
                el.dispatchEvent(new Event('input', { bubbles: true }));
            }
            app.requestCloseModal();
        }, notes, workDate);
        assert.equal(await open(first), false);
        await leaveDraft('初回の確認', '2026-11-05');
        assert.equal(await open(second), false);
        await leaveDraft('次週の確認', '2026-11-12');
        await reloadApp(page, 'two independent occurrence drafts');
        const listed = await run(async second => {
            app.openEditDrafts();
            const rows = [...document.querySelectorAll('.edit-safety-dialog .edit-safety-note')];
            rows.find(row => row.textContent.includes(second)).querySelector('button').click();
            return rows.map(row => row.textContent);
        }, second);
        assert.ok(listed.some(row => row.includes(first) && row.includes('ローラー点検')));
        await page.waitFor("document.getElementById('c-scheduled-date')?.value === '2026-11-11' && !!document.querySelector('.edit-safety-note')", 'selected draft opens on its own date');
        const restore = () => run(() => {
            [...document.querySelectorAll('.edit-safety-note button')].find(b => b.textContent === '下書きを復元').click();
            return ['c-scheduled-date','c-date','c-notes'].map(id => document.getElementById(id).value);
        });
        assert.deepEqual(await restore(), [second, '2026-11-12', '次週の確認']);
        await run(() => app.saveModalData('complete'));
        assert.equal(await open(first), true);
        await run(second => { document.getElementById('c-scheduled-date').value = second; }, second);
        assert.equal((await restore())[0], second, 'a stale restore button cannot change the occurrence');
        await run(first => { document.getElementById('c-scheduled-date').value = first; }, first);
        assert.deepEqual(await restore(), [first, '2026-11-05', '初回の確認']);
        await run(() => app.saveModalData('complete'));
        await reloadApp(page, 'verify the dates actually saved to history');
        assert.deepEqual(await run(() => store.activeData.history.map(h => [h.scheduledDate,h.date,h.notes]).sort()),
            [[first,'2026-11-05','初回の確認'], [second,'2026-11-12','次週の確認']]);
    });

    await t.test('read marks follow the original notebook row through insertion, reload and shared shifts', async () => {
        const day = await run(() => app.getLocalDateString());
        await seed({ shiftNotebooks: { [day]: {
            sharedRows: [{ id: 'shared', group: '貫通表示', text: '引継 共通' }],
            early: { rows: [{ id: 'belt', group: '4号L', text: '引継 ベルト' }] }
        }, '2020-01-02': { early: [{ group: '4号L', text: '引継 旧形式' }] } } });
        const search = () => run(async () => {
            app.switchView('calendar');
            await app.openShiftNotebookSearchResults('引継', 'all');
            return [...document.querySelectorAll('article[data-search-type="notebook"]')].map(card => [
                card.dataset.searchTitle, !card.querySelector('.unified-search-opened-badge').classList.contains('hidden')
            ]);
        });
        const openRow = text => run(text => {
            const card = [...document.querySelectorAll('article[data-search-type="notebook"]')].find(card => card.dataset.searchTitle === text);
            return card.querySelector('button.notebook-search-open').onclick();
        }, text);
        await search();
        await openRow('引継 ベルト');
        await run(async day => {
            const belt = document.querySelector('#shift-notebook-rows [data-shift-row-id="belt"]');
            app.insertShiftNotebookBlankRowFromGroupStamp('4号L', belt);
            const editor = belt.previousElementSibling.querySelector('.shift-note-text');
            editor.textContent = '引継 新しい異常';
            editor.dispatchEvent(new Event('input', { bubbles: true }));
            await app.saveShiftNotebook(day, 'early');
        }, day);
        await reloadApp(page, 'notebook row order changed');
        const reordered = await search();
        assert.ok(reordered.some(([text, checked]) => text === '引継 ベルト' && checked));
        assert.ok(reordered.some(([text, checked]) => text === '引継 新しい異常' && !checked));
        await openRow('引継 共通');
        await run(() => app.closeModal());
        const shared = (await search()).filter(([text]) => text === '引継 共通');
        assert.equal(shared.length, 3);
        assert.ok(shared.every(([, checked]) => checked));
        await openRow('引継 旧形式');
        await run(() => app.closeModal());
        await reloadApp(page, 'reopen a checked legacy row');
        assert.ok((await search()).some(([text, checked]) => text === '引継 旧形式' && checked));
    });

    await t.test('declines name each recipient, partial declines keep other assignments, and reissues persist', async () => {
        const workers = [{ id: 'sender', name: '田中' }, { id: 'a', name: '佐藤' }, { id: 'b', name: '鈴木' }];
        await seed({
            localTodoWorkers: workers, localTodoPastWorkers: [], shiftNotebookGroupPresets: [{ name: '日勤', members: workers.map(w => w.name) }],
            localTodos: [{ id: 'request', title: 'センサー手配', isRequest: true, requestedBy: 'sender', assignedTo: ['a','b'],
                status: 'todo', createdAt: new Date().toISOString() }]
        });
        const open = async worker => run(async worker => {
            app.switchView('todos');
            await app.renderKanbanLocalTodos();
            app.changeKanbanTodoWorker(worker);
            app.openKanbanTodoModal('todo', 'request');
        }, worker);
        const reject = () => run(() => app.rejectKanbanTodo('request'));
        const state = () => run(() => {
            const todo = store.activeData.localTodos.find(t => t.id === 'request');
            return { assigned: todo.assignedTo, rejected: todo.rejectedBy, progress: app.getKanbanTodoRequestProgress(todo).label };
        });
        await open('a');
        assert.equal(await run(async () => {
            const write = store.writeSaveSnapshot;
            try {
                store.writeSaveSnapshot = async () => { throw new Error('拒否保存テスト'); };
                return await app.rejectKanbanTodo('request');
            } finally { store.writeSaveSnapshot = write; }
        }), false);
        assert.deepEqual((await state()).rejected, []);
        assert.equal(await reject(), true);
        assert.doesNotMatch((await state()).progress, /再依頼待ち/);
        assert.match((await state()).progress, /拒否.*佐藤/);
        await open('b');
        assert.equal(await reject(), true);
        assert.match((await state()).progress, /再依頼待ち.*佐藤.*鈴木/);
        const summary = await run(() => {
            app.changeKanbanTodoWorker('sender');
            const card = document.querySelector('.kt-task-card')?.innerText;
            app.openKanbanRequestDashboard();
            const panel = document.querySelector('.kt-request-panel-item')?.innerText;
            const workers = [...document.querySelectorAll('.kt-request-worker-row')].map(row => row.innerText);
            app.closeKanbanTodoModal();
            return { card, panel, workers };
        });
        assert.match(summary.card, /再依頼待ち.*佐藤.*鈴木/);
        assert.match(summary.panel, /再依頼待ち.*佐藤.*鈴木/);
        assert.deepEqual(summary.workers, []);

        await open('sender');
        await run(() => {
            document.querySelector('input[name="kt-reissue"][value="a"]').click();
            return app.saveKanbanTodoFromModal();
        });
        assert.deepEqual((await state()).rejected, ['b']);
        const reassign = async selected => {
            await open('sender');
            await run(selected => {
                for (const box of document.querySelectorAll('.kt-worker-check input')) box.checked = selected.includes(box.value);
                return app.saveKanbanTodoFromModal();
            }, selected);
        };
        await reassign(['a']);
        await reassign(['a','b']);
        await reloadApp(page, 'reissued ToDo after removing and re-adding the recipient');
        await open('b');
        await run(() => app.closeKanbanTodoModal());
        assert.deepEqual((await state()).rejected, []);
        assert.match(await run(() => document.getElementById('kt-list-todo').innerText), /センサー手配/);
    });

    await t.test('the chart keeps past experience and dated evaluations through reload, reset and a department backup', async () => {
        const dates = await run(() => {
            const now = new Date();
            const month = n => app.getLocalDateString(new Date(now.getFullYear(), now.getMonth() + n, 3));
            return { first: month(-2), last: month(-1), today: app.getLocalDateString(now) };
        });
        const key = 'm__軸受交換';
        await seed({
            history: [{ id: 'bearing', machineId: 'm', date: dates.first, errorContent: '軸受交換', isSudden: true,
                isFirstTime: true, workers: ['田中'], workTime: 30 }],
            skillEvaluations: { '田中': { [key]: '○' } },
            skillEvaluationHistory: [{ worker: '田中', taskKey: key, date: dates.last, value: '○' }]
        });
        const graph = async () => run(async () => {
            app.switchView('workers');
            await app.renderWorkers();
            app.renderSkillTrendGraph('田中');
            const chart = Chart.getChart(document.getElementById('skillTrendChart'));
            const series = Object.fromEntries(chart.data.datasets.map(s => [s.label, s.data.slice(-3)]));
            app.closeModal();
            return series;
        });
        const allCovered = { '実施経験率': [100,100,100], '単独可能率': [100,100,100] };
        const supported = { '実施経験率': [100,100,100], '単独可能率': [100,100,0] };
        assert.deepEqual(await graph(), allCovered);
        await run(key => app.saveSkillEval('田中',key,'△'), key);
        assert.deepEqual(await graph(), supported);
        await reloadApp(page, 'dated skill evaluation');
        assert.deepEqual(await graph(), supported);
        const result = await run(async () => {
            const backup = store.exportCurrentDeptAsJSON();
            const events = JSON.parse(backup).data.skillEvaluationHistory;
            await store.runAtomicSaveBatch(() => { store.activeData.skillEvaluationHistory = []; store.activeData.skillEvaluations = {}; });
            const imported = await store.importToCurrentDeptFromJSON(backup);
            return { events, success: imported.success };
        });
        assert.equal(result.success, true);
        assert.deepEqual(result.events.map(e => [e.date,e.value]), [[dates.last,'○'], [dates.today,'△']]);
        assert.deepEqual(await graph(), supported);
        await run(key => app.saveSkillEval('田中',key,'△'), key);
        assert.deepEqual(await graph(), allCovered);
        const history = await run(() => store.activeData.skillEvaluationHistory);
        assert.deepEqual(history.map(e => [e.date,e.value]), [[dates.last,'○'],[dates.today,'']]);
    });
});

test('maintenance ledger row links, recurring search, ToDo undo and legacy quantities', { timeout: 120000 }, async t => {
    const harness = await launchHarness();
    t.after(() => harness.close());
    const { page } = harness;
    const run = (fn, ...args) => page.evaluate('(' + fn.toString() + ')(...' + JSON.stringify(args) + ')');
    const day = await run(() => app.getLocalDateString());
    const seed = overrides => run(async overrides => {
        await maintenanceLazyFeatures.loadNotebook();
        await maintenanceLazyFeatures.loadPhotos();
        app.closeModal();
        await store.runAtomicSaveBatch(() => Object.assign(store.activeData, {
            machines: [{ id: 'm', name: '搬送機', model: 'R-12', category: '搬送', lineNo: '2' }],
            tasks: [], history: [], machineCategories: ['搬送'], partsMaster: [], localTodos: [],
            archivedMaintenanceTasks: [], shiftNotebooks: {}, shiftNotebookRowGroups: ['4号L']
        }, overrides));
        app.updateDataLists();
    }, overrides);

    await t.test('clearing the last notebook row breaks its history link and undo restores the original row', async () => {
        await seed({
            history: [{ id: 'old-noise', machineId: 'm', date: day, isSudden: true, errorContent: '軸受の異音', workers: ['田中'], workTime: 15 }],
            shiftNotebooks: { [day]: { early: { members: ['田中'], rows: [{
                id: 'old-row', group: '4号L', text: '軸受の異音', important: true, suddenRegistered: true, suddenHistoryId: 'old-noise'
            }] } } }
        });
        const result = await run(async day => {
            await app.openShiftNotebookModal(day, 'early');
            await new Promise(requestAnimationFrame);
            const root = document.getElementById('shift-notebook-rows');
            const original = root.querySelector('.shift-notebook-row');
            original.querySelector('.shift-row-delete').click();
            const firstBlank = root.querySelector('.shift-notebook-row');
            document.querySelector('.shift-notebook-undo-toast button').click();
            const restored = root.querySelector('.shift-notebook-row');
            const undo = [root.children.length, restored.dataset.shiftRowId, restored.dataset.suddenHistoryId, restored.classList.contains('shift-row-important')];
            restored.querySelector('.shift-row-delete').click();
            const blank = root.querySelector('.shift-notebook-row');
            const editor = blank.querySelector('.shift-note-text');
            editor.textContent = '搬送センサーの位置ずれ';
            editor.dispatchEvent(new Event('input', { bubbles: true }));
            await app.saveShiftNotebook(day, 'early');
            return { firstId: firstBlank.dataset.shiftRowId, id: blank.dataset.shiftRowId, undo };
        }, day);
        assert.notEqual(result.firstId, 'old-row');
        assert.notEqual(result.id, 'old-row');
        assert.deepEqual(result.undo, [1, 'old-row', 'old-noise', true]);
        await reloadApp(page, 'reopen the replacement notebook row');
        const saved = await run(async day => {
            await app.openShiftNotebookModal(day, 'early');
            await new Promise(requestAnimationFrame);
            const row = document.querySelector('#shift-notebook-rows .shift-notebook-row');
            const stampVisible = row.querySelector('.shift-sudden-registered-stamp').getClientRects().length > 0;
            row.querySelector('.shift-row-sudden-register').click();
            return { id: row.dataset.shiftRowId, stampVisible, linked: row.dataset.suddenHistoryId || '',
                pending: app._pendingShiftSuddenRegistration?.rowId, content: app._pendingShiftSuddenRegistration?.content,
                oldHistory: store.activeData.history.find(h => h.id === 'old-noise')?.errorContent };
        }, day);
        assert.deepEqual(saved, { id: result.id, stampVisible: false, linked: '', pending: result.id, content: '搬送センサーの位置ずれ', oldHistory: '軸受の異音' });
    });

    await t.test('month search lists each pending calendar date and opens the selected occurrence', async () => {
        const first = day.slice(0, 8) + '01';
        const dateAfter = (date, days) => new Date(Date.parse(date + 'T00:00Z') + days * 86400000).toISOString().slice(0, 10);
        const start = dateAfter(first, -7);
        const moved = dateAfter(first, 7);
        const weekly = { id: 'weekly', machineId: '17', content: '搬送ローラー給油', startDate: start, periodDays: 7 };
        await seed({
            machines: [{ id: 17, name: '搬送機' }, { id: 'm', name: '検査機' }, { id: 'retired', name: '旧搬送機', deleted: true }],
            tasks: [weekly, { ...weekly, id: 'archived' }, { ...weekly, id: 'retired', machineId: 'retired' },
                { id: 'single', machineId: 'm', content: '単発確認', startDate: start, periodDays: 0 },
                { id: 'change', machineId: 'm', content: '周期変更点検', startDate: dateAfter(first, 14), periodDays: 7,
                    scheduleEffectiveDate: dateAfter(first, 10), scheduleHistory: [
                        { startDate: first, fromDate: first, untilDate: dateAfter(first, 10), periodDays: 3 }
                    ] }],
            archivedMaintenanceTasks: ['archived'],
            history: [{ id: 'finished', machineId: 17, taskId: weekly.id, date: dateAfter(moved, 1), scheduledDate: moved }]
        });
        const dates = [];
        for (let d = first; d.slice(0, 7) === first.slice(0, 7); d = dateAfter(d, 7)) if (d !== moved) dates.push(d);
        const result = await run(async ({ first, last, query }) => {
            app.switchView('calendar');
            app.currentDate = new Date(first + 'T12:00:00');
            app.renderCalendar();
            const scheduled = [];
            for (let n = 1; n <= 31; n++) {
                const date = first.slice(0, 8) + String(n).padStart(2, '0');
                if (app.getScheduledTasksForDate(date).some(task => task.id === 'weekly')) scheduled.push(date);
            }
            document.getElementById('notebook-search').value = query;
            document.getElementById('notebook-search-period').value = 'this_month';
            document.getElementById('notebook-search-btn').click();
            await new Promise(requestAnimationFrame);
            const cards = [...document.querySelectorAll('#modal-content article[data-search-type="task"]')];
            const dateOf = card => card.querySelector('.notebook-search-date').textContent.slice(0, 10);
            const found = cards.map(dateOf).sort();
            cards.find(card => dateOf(card) === last)?.querySelector('.notebook-search-open').click();
            await new Promise(requestAnimationFrame);
            return { found, scheduled, opened: document.getElementById('c-scheduled-date')?.value };
        }, { first, last: dates.at(-1), query: weekly.content });
        assert.deepEqual(result, { found: dates, scheduled: dates, opened: dates.at(-1) });
        const all = await run((query, last) => {
            const taskDates = q => app.collectUnifiedSearchResults(q, 'all').filter(r => r.type === 'task').map(r => r.date);
            return { next: taskDates(query), named: taskDates(query + ' ' + last), single: taskDates('単発確認') };
        }, weekly.content, dates.at(-1));
        let next = first;
        while (next < day || next === moved) next = dateAfter(next, 7);
        assert.deepEqual(all, { next: [next], named: [dates.at(-1)], single: [start] });
        const changed = await run(() => app.collectUnifiedSearchResults('周期変更点検', 'this_month')
            .filter(r => r.type === 'task').map(r => [r.date, r.text]).sort());
        const changedDates = [0, 3, 6, 9, 14, 21, 28].map(n => [dateAfter(first, n), n < 10 ? '3日周期' : '7日周期'])
            .filter(([date]) => date.slice(0, 7) === first.slice(0, 7));
        assert.deepEqual(changed, changedDates);
    });

    await t.test('ToDo deletion, write failure, immediate reload and undo keep source stamps consistent', async () => {
        const now = new Date().toISOString();
        const source = { dateStr: day, shift: 'early', rowId: 'source' };
        const request = { isRequest: true, priority: 'medium', assignedTo: ['default'], requestedBy: 'default',
            createdAt: now, updatedAt: now, shiftRequestSource: source };
        await seed({
            localTodos: [{ ...request, id: 'active', title: '配線の確認', status: 'progress', shiftRequestStatusAt: now, shiftRequestStatusBy: 'default' },
                { ...request, id: 'waiting', title: '部品の手配', status: 'todo' }],
            localTodoWorkers: [{ id: 'default', name: '田中' }],
            shiftNotebooks: { [day]: { early: { rows: [{ id: 'source', group: '4号L', text: '引き継ぎ' }] } } }
        });
        await run(async () => {
            await store.runAtomicSaveBatch(() => {
                for (const todo of store.activeData.localTodos) {
                    app.appendShiftTodoFeedback(todo, 'start');
                    if (todo.status === 'progress') app.appendShiftTodoFeedback(todo, 'progress');
                }
            });
            app.switchView('todos');
            await app.renderKanbanLocalTodos();
            app.openKanbanTodoModal('progress', 'active');
        });
        const state = () => run(day => {
            const row = store.activeData.shiftNotebooks[day].early.rows[0];
            const div = document.createElement('div');
            div.innerHTML = row.html;
            const stamps = id => [...div.querySelectorAll('span[data-todo-id]')].filter(el => el.dataset.todoId === id).map(el => el.outerHTML);
            return { tasks: store.activeData.localTodos.map(t => t.id), active: stamps('active'), waiting: stamps('waiting'), text: row.text };
        }, day);
        const before = await state();
        const failed = await run(async () => {
            const write = store.writeSaveSnapshot;
            let writes = 0;
            try {
                store.writeSaveSnapshot = async () => { writes++; throw new Error('ToDo保存失敗テスト'); };
                const saved = await app.deleteKanbanTodoFromModal();
                return { saved, writes, modal: !!document.getElementById('kt-todo-modal-overlay'), undo: !!document.querySelector('.todo-undo') };
            } finally { store.writeSaveSnapshot = write; }
        });
        assert.deepEqual(failed, { saved: false, writes: 1, modal: true, undo: false });
        assert.deepEqual(await state(), before);

        const clickDelete = async () => {
            await run(() => document.querySelector('#kt-todo-modal-overlay button[onclick="app.deleteKanbanTodoFromModal()"]').click());
            await page.waitFor("!!document.querySelector('.todo-undo button') && !app._safeEditBusy", 'saved deletion with undo available');
        };
        const clickUndo = async () => {
            await run(() => document.querySelector('.todo-undo button').click());
            await page.waitFor('!app._safeEditBusy', 'durable ToDo undo');
        };
        await clickDelete();
        const failedUndo = await run(async () => {
            const write = store.writeSaveSnapshot;
            try {
                store.writeSaveSnapshot = async () => { throw new Error('取消保存失敗テスト'); };
                document.querySelector('.todo-undo button').click();
                while (app._safeEditBusy) await new Promise(resolve => setTimeout(resolve, 10));
                return !!document.querySelector('.todo-undo button');
            } finally { store.writeSaveSnapshot = write; }
        });
        assert.equal(failedUndo, true);
        assert.deepEqual((await state()).tasks, ['waiting']);
        await clickUndo();
        assert.deepEqual(await state(), before);
        await run(() => app.openKanbanTodoModal('progress', 'active'));
        await clickDelete();
        await reloadApp(page, 'reload during ToDo undo countdown');
        const deleted = await state();
        assert.deepEqual(deleted.tasks, ['waiting']);
        assert.match(deleted.active.join(''), /依頼のタスクが削除されました/);
        assert.doesNotMatch(deleted.active.join(''), /ToDo進行中/);
        assert.deepEqual(deleted.waiting, before.waiting);
        await run(async day => {
            await app.openShiftNotebookModal(day, 'early');
            await new Promise(requestAnimationFrame);
        }, day);
        assert.match(await run(() => document.querySelector('#shift-notebook-rows .shift-todo-feedback.deleted').textContent), /削除/);
        await run(async () => {
            app.closeModal();
            app.switchView('todos');
            await app.renderKanbanLocalTodos();
            app.openKanbanTodoModal('todo', 'waiting');
        });
        await clickDelete();
        await run(async day => {
            await store.runAtomicSaveBatch(() => {
                const row = store.activeData.shiftNotebooks[day].early.rows[0];
                row.html += ' 次の班からの追記';
                row.text = app.stripShiftNoteHtml(row.html).trim();
            });
        }, day);
        await clickUndo();
        await reloadApp(page, 'restored request with a concurrent handover edit');
        const restored = await state();
        assert.deepEqual(restored.tasks, ['waiting']);
        assert.deepEqual(restored.waiting, before.waiting);
        assert.deepEqual(restored.active, deleted.active);
        assert.match(restored.text, /次の班からの追記/);
    });

    await t.test('equipment and parts management count legacy and current quantities after reload', async () => {
        await seed({
            partsMaster: [{ name: '軸受', model: 'b1', unit: '個', stock: 9, price: 150 }, { name: '潤滑剤', model: 'l1', unit: 'g', stock: 2000, price: 1 }],
            history: [{ id: 'replacement', machineId: 'm', date: day, workers: ['田中'], workTime: 15,
                replacedParts: [{ name: '軸受', model: 'b1', qty: '3', unit: '個' }, { name: '軸受', model: 'b1', count: 2, unit: '個' },
                    { name: '軸受', model: 'b1', count: 0, qty: 7, unit: '個' }, { name: '潤滑剤', model: 'l1', qty: 0.5, unit: 'kg' },
                    { name: '潤滑剤', model: 'l1', count: 20, unit: 'g' }] }]
        });
        await reloadApp(page, 'open a machine with older part quantities');
        const result = await run(async () => {
            await maintenanceLazyFeatures.loadNotebook();
            await maintenanceLazyFeatures.loadPhotos();
            app.switchView('analysis');
            document.getElementById('analysis-filter-period').value = 'all';
            app.renderAnalysis();
            const cards = [...document.querySelectorAll('#analysis-container .card')].map(card => card.innerText);
            app.openEquipmentWorkspace('m');
            const parts = document.querySelector('[data-equipment-section="parts"]');
            parts.open = true;
            return { cards, equipment: parts.innerText, originalQty: store.activeData.history[0].replacedParts[0].qty };
        });
        assert.match(result.cards.find(text => text.includes('軸受')), /合計使用数[^\n]*\n5 個/);
        assert.match(result.cards.find(text => text.includes('潤滑剤')), /合計使用数[^\n]*\n520 g/);
        assert.match(result.equipment, /軸受 b1\s+5 個/);
        assert.match(result.equipment, /潤滑剤 l1\s+520 g/);
        assert.equal(result.originalQty, '3');
    });
});

test('maintenance fixes for part corrections, shift copies, categories and 5S evidence', { timeout: 120000 }, async t => {
    const harness = await launchHarness();
    t.after(() => harness.close());
    const { page } = harness;
    const run = (fn, ...args) => page.evaluate('(' + fn.toString() + ')(...' + JSON.stringify(args) + ')');

    await t.test('cancel, failed write, retry and keeping the original stock card', async () => {
        const seed = (issued = true) => run(async issued => {
            await store.runAtomicSaveBatch(() => {
                Object.assign(store.activeData, {
                    machines: [{ id: 'm', name: '組立機', model: 'L1', category: '加工', lineNo: '1' }], machineCategories: ['加工'], tasks: [],
                    history: [{ id: 'repair', machineId: 'm', date: app.getLocalDateString(), isSudden: true, errorContent: 'シール交換',
                        machineCategory: '加工', lineNo: '1', category: 'machine', notes: '交換済み',
                        workers: ['田中'], workTime: 15, replacedParts: [{ name: '旧パッキン', model: '', count: 1, unit: '個', price: 800 }] }],
                    partsMaster: [{ name: '旧パッキン', stock: 12, unit: '個', price: 800 },
                        { name: '新パッキン', model: 'p2', stock: 7, unit: '個', price: 750 }],
                    archivedParts: [], partStockMovements: []
                });
                if (issued) store.recordPartStockMovement(store.activeData.partsMaster[0], -1, 13, 12, { source: 'maintenance', sourceId: 'repair' });
            });
            app.updateDataLists();
        }, issued);
        const selectPart = remove => run(async remove => {
            app.switchView('history');
            await app.openHistoryEditForm('repair');
            await new Promise(requestAnimationFrame);
            const row = document.querySelector('#s-parts-container .part-row');
            const search = row.querySelector('.p-master-search');
            search.value = '新パッキン';
            search.dispatchEvent(new Event('input', { bubbles: true }));
            const confirm = window.confirm;
            try {
                window.confirm = () => remove;
                row.querySelector('.part-master-result').click();
            } finally { window.confirm = confirm; }
            return !!row.querySelector('.part-master-deletion-note');
        }, remove);
        const state = () => run(() => ({
            cards: store.activeData.partsMaster.map(p => [p.name, p.stock]),
            used: store.activeData.history[0].replacedParts[0].name,
            movements: store.activeData.partStockMovements.map(m => m.delta)
        }));
        const original = { cards: [['旧パッキン',12], ['新パッキン',7]], used: '旧パッキン', movements: [-1] };
        await seed();
        assert.equal(await selectPart(true), true);
        assert.deepEqual(await state(), original);
        await run(() => document.querySelector('.modal-footer button[onclick="app.requestCloseModal()"]').click());
        await reloadApp(page, 'cancelled part correction');
        assert.deepEqual(await state(), original);

        assert.equal(await selectPart(true), true);
        const retry = await run(async () => {
            const write = store.writeSaveSnapshot;
            let writes = 0;
            try {
                store.writeSaveSnapshot = async () => { writes++; throw new Error('部品訂正の書込失敗テスト'); };
                await app.saveModalData('edit-history');
            } finally { store.writeSaveSnapshot = write; }
            return { type: document.getElementById('modal-container').dataset.modalType, part: document.querySelector('.p-name').value,
                writes, invalid: [...document.querySelectorAll('#edit-history-form :invalid')].map(field => field.id) };
        });
        assert.deepEqual(retry, { type: 'edit-history', part: '新パッキン', writes: 1, invalid: [] });
        assert.deepEqual(await state(), original);
        await run(() => app.saveModalData('edit-history'));
        await reloadApp(page, 'retried part correction');
        assert.deepEqual(await state(), { cards: [['新パッキン',6]], used: '新パッキン', movements: [-1, 1, -1] });

        await seed();
        assert.equal(await selectPart(false), false);
        await run(() => app.saveModalData('edit-history'));
        const kept = { cards: [['旧パッキン',13], ['新パッキン',6]], used: '新パッキン', movements: [-1, 1, -1] };
        assert.deepEqual(await state(), kept);

        await seed();
        await selectPart(true);
        const pending = await run(async () => {
            app.addPartRow({ name: '旧パッキン', count: 1, unit: '個' }, true);
            await app.saveModalData('edit-history');
            return document.querySelector('.edit-save-error')?.textContent;
        });
        assert.match(pending, /別の行で使用/);
        assert.deepEqual(await state(), original);
        await run(async () => {
            document.querySelector('#s-parts-container .part-row:last-child .close-btn').click();
            document.querySelector('.part-master-deletion-note button').click();
            await app.saveModalData('edit-history');
        });
        assert.deepEqual(await state(), kept);

        await seed(false);
        await selectPart(false);
        await run(() => app.saveModalData('edit-history'));
        assert.deepEqual(await state(), { cards: [['旧パッキン',12], ['新パッキン',6]], used: '新パッキン', movements: [-1] });
    });

    await t.test('distinct source rows with identical text, legacy IDs and shared rows survive reopening', async () => {
        const date = '2026-11-26';
        await run(async date => {
            await maintenanceLazyFeatures.loadNotebook();
            const row = (group, id) => ({ group, id, tag: '通常', text: '清掃完了', html: '清掃完了' });
            await store.runAtomicSaveBatch(() => Object.assign(store.activeData, {
                shiftNotebookRowGroups: ['4号L', '5号L'],
                shiftNotebooks: { [date]: {
                    sharedRows: [row('貫通表示')],
                    early: { rows: [row('4号L', 'first'), row('5号L'), row('4号L', 'second')] },
                    late: { rows: [row('4号L', 'local')] }
                } }
            }));
        }, date);
        const copy = () => run(async date => {
            await maintenanceLazyFeatures.loadNotebook();
            await app.openShiftNotebookModal(date, 'late');
            document.querySelector('[onclick="app.togglePreviousShiftRowsPanel()"]').click();
            const panel = document.getElementById('shift-previous-copy-panel');
            panel.querySelector('[onclick="app.importSelectedPreviousShiftRows()"]').click();
            await store.waitForSaveQueueIdle();
            const day = store.activeData.shiftNotebooks[date];
            return { groups: day.late.rows.map(row => row.group).sort(), ids: day.late.rows.map(row => row.id),
                origins: day.late.rows.map(row => row.copiedFromRowKey).filter(Boolean).sort(), shared: day.sharedRows.length };
        }, date);
        const first = await copy();
        assert.deepEqual(first.groups, ['4号L','4号L','4号L','5号L']);
        assert.equal(new Set(first.ids).size, 4);
        assert.equal(first.ids.includes('first'), false);
        assert.equal(first.ids.includes('local'), true);
        assert.equal(new Set(first.origins).size, 3);
        assert.equal(first.shared, 1);
        const legacyId = await run(async date => {
            const rows = store.activeData.shiftNotebooks[date].early.rows;
            const [moved] = rows.splice(1, 1);
            rows.unshift(moved);
            await store.save();
            return moved.id;
        }, date);
        assert.ok(legacyId);
        assert.ok(first.origins.includes(JSON.stringify([date, 'early', legacyId])));
        await reloadApp(page, 'copied rows keep source identity');
        assert.deepEqual(await copy(), first);
        await run(async date => { await app.saveShiftNotebook(date, 'late'); }, date);
    });

    await t.test('category table, trend, pie, source records, CSV and history agree after renaming a machine category', async () => {
        const result = await run(async () => {
            const date = app.getLocalDateString();
            const record = (id, time, extra = {}) => ({ id, date, machineId: 'press', isSudden: true, errorContent: id,
                workers: ['佐藤'], workTime: time, replacedParts: [], ...extra });
            await store.runAtomicSaveBatch(() => Object.assign(store.activeData, {
                machines: [{ id: 'press', name: 'プレス機', model: 'P1', category: '加工', lineNo: '1' }],
                machineCategories: ['加工','組立'], tasks: [], history: [
                    record('bearing',45,{ machineCategory:'加工' }), record('legacy',12), record('orphan',3,{ machineId:'missing' })
                ]
            }));
            app.switchView('machines');
            app.openMachineModal('press');
            document.getElementById('f-machine-category').value = '組立';
            await app.saveModalData('machine');
            app.switchView('worktime');
            app.setWorkTimeGroup('category');
            document.getElementById('worktime-filter-period').value = 'all';
            app.renderWorkTime();
            const context = app._workTimeEvidenceContext;
            const table = Object.fromEntries(context.results.map(row => [row.name, row.totalTime]));
            const trend = Object.fromEntries(app._trendChart.data.datasets.map(d => [d.label, d.data.reduce((a,b) => a+b, 0)]));
            const evidence = app.getWorkTimeEvidence(context.history, context.results, context.groupBy, context.machines, { name:'加工' });
            const trouble = app.getWorkTimeGroupedRecords('加工','category','sudden').map(h => h.id);
            let csv;
            const download = app.downloadCSV;
            try { app.downloadCSV = (name, text) => { csv = text; }; app.exportWorkTimeAsCSV(); }
            finally { app.downloadCSV = download; }
            document.querySelector('[onclick="app.openWorkTimeGraph()"]').click();
            await new Promise(requestAnimationFrame);
            const pie = app._charts.st.data;
            const slices = Object.fromEntries(pie.labels.map((label,i) => [label, pie.datasets[0].data[i]]));
            app.closeModal();
            [...document.querySelectorAll('.worktime-worker-link')].find(button => button.textContent.trim() === '加工').click();
            return { table, trend, slices, evidence: [evidence.total,evidence.rows.map(h => h.id)], trouble, csv,
                history: app.getFilteredHistoryContext().filtered.map(h => h.id) };
        });
        const expected = { '加工':45, '組立':12, 'その他':3 };
        assert.deepEqual(result.table, expected);
        assert.deepEqual(result.trend, expected);
        assert.deepEqual(result.slices, expected);
        assert.deepEqual(result.evidence, [45, ['bearing']]);
        assert.deepEqual(result.trouble, ['bearing']);
        assert.deepEqual(result.history, ['bearing']);
        assert.match(result.csv, /"?加工"?,\"?45\b/);
    });

    await t.test('5S previews identify missing sides and the monthly report counts every complete pair', async () => {
        const result = await run(async () => {
            await maintenanceLazyFeatures.loadNotebook();
            const date = app.getLocalDateString();
            const row = (id, captions) => ({ id, fiveS: true, text: id, group: '4号L',
                photos: captions.map(caption => ({ src:'assets/maintenance-book-title.png', caption })) });
            await store.runAtomicSaveBatch(() => {
                store.activeData.shiftNotebooks = { [date]: { early: { rows:[
                    row('incomplete', ['改善前 入口','改善前 棚']),
                    row('different', ['対応前 通路','対応後 作業台','平面図']),
                    row('neutral', ['全景','側面']),
                    row('complete', ['改善後 A','改善前 A','Before','After','3-1','3-2','清掃前 棚','清掃後 棚'])
                ] } } };
            });
            app.switchView('fiveS');
            document.getElementById('fiveS-filter-period').value = 'all';
            await app.renderFiveSManagement();
            const card = id => document.querySelector('#fiveS-list [data-five-s-row-id="' + id + '"]');
            const sides = id => [...card(id).querySelectorAll('.five-s-photo-compare-side')].map(s => s.querySelector('img')?.alt || s.querySelector('div').textContent);
            const ordinary = id => [...card(id).querySelectorAll('.five-s-photos img')].map(img => img.alt);
            const stat = [...document.querySelectorAll('#fiveS-monthly-report .five-s-monthly-grid > div')].find(d => d.querySelector('span').textContent === '前後ペア');
            return { incomplete: sides('incomplete'), warning: card('incomplete').innerText.includes('前後ペアなし'),
                different: sides('different'), other: ordinary('different'), neutral: ordinary('neutral'),
                neutralTiles: sides('neutral'), preview: sides('complete'), overflow: ordinary('complete'),
                month: [stat.querySelector('b').textContent, stat.querySelector('small').textContent] };
        });
        assert.deepEqual(result.incomplete, ['改善前 入口','対応後なし','改善前 棚','対応後なし']);
        assert.equal(result.warning, true);
        assert.deepEqual(result.different, ['対応前 通路','対応後なし','対応前なし','対応後 作業台']);
        assert.deepEqual(result.other, ['平面図']);
        assert.deepEqual(result.neutral, ['全景','側面']);
        assert.deepEqual(result.neutralTiles, []);
        assert.deepEqual(result.preview, ['改善前 A','改善後 A','Before','After','3-1','3-2']);
        assert.deepEqual(result.overflow, ['清掃前 棚','清掃後 棚']);
        assert.deepEqual(result.month, ['4','1件']);
    });
});

test('maintenance occurrence integrity and timed ToDo deadlines', { timeout: 120000 }, async t => {
    const harness = await launchHarness();
    t.after(() => harness.close());
    const { page } = harness;
    await page.send('Emulation.setTimezoneOverride', { timezoneId: 'Asia/Tokyo' });
    await page.evaluate(`(async () => {
        await maintenanceLazyFeatures.loadNotebook();
        await maintenanceLazyFeatures.loadPhotos();
        const RealDate = Date;
        window.fixtureNow = new RealDate(2026, 10, 29, 12).getTime();
        window.Date = class extends RealDate {
            constructor(...args) { super(...(args.length ? args : [fixtureNow])); }
        };
        window.confirm = () => true;
        await store.runAtomicSaveBatch(() => {
            const d = store.activeData;
            d.machineCategories = ['包装機'];
            d.machines = [{ id: 'm', name: '包装1号機', model: 'P1', category: '包装機', lineNo: '1' }];
            d.tasks = [
                { id: 'weekly', content: 'ベルト点検', startDate: '2026-11-21', periodDays: 7 },
                { id: 'single', content: '単発点検', startDate: '2026-11-29', periodDays: 0 },
                { id: 'deleted', content: '削除した単発予定', startDate: '2026-11-29', periodDays: 0, deleted: true },
                { id: 'move', content: '給油点検', startDate: '2026-11-19', periodDays: 7 }
            ].map(task => ({ ...task, machineId: 'm', workers: ['担当A'] }));
            d.history = [{ id: 'past', taskId: 'single', machineId: 'm', date: '2026-10-29', scheduledDate: '2026-10-29' }];
            d.archivedMaintenanceTasks = [];
            d.partsMaster = [{ name: 'ベルト', model: 'b1', unit: '個', price: 10, stock: 5 }];
            d.partStockMovements = [];
            d.localTodoWorkers = [{ id: 'w', name: '担当A' }];
            d.localTodos = [
                { id: 'timed', deadlineTime: '13:17' }, { id: 'all-day' },
                { id: 'closed', deadlineTime: '09:00', done: true }, { id: 'archived', deadlineTime: '09:00', archived: true }
            ].map(todo => ({ ...todo, title: todo.id, isRequest: true, assignedTo: ['w'], deadlineDate: '2026-11-29' }));
        });
        app.updateDataLists();
        app.currentDate = new Date(2026, 10, 1);
        app.renderCalendar();
        window.dayCell = day => [...document.querySelectorAll('#calendar-days .day-cell:not(.empty)')][day - 1];
    })()`);

    await t.test('duplicate completion and history reassignment preserve work minutes and stock', async () => {
        const result = await page.evaluate(`(async () => {
            const field = id => document.getElementById(id);
            const openReport = day => {
                dayCell(day).querySelectorAll('.event-badge').forEach(badge => {
                    if (badge.textContent.includes('ベルト点検')) badge.click();
                });
                field('c-work-time').value = '30';
                field('c-category').value = 'clean';
            };
            const totals = () => {
                const records = store.activeData.history.filter(h => h.taskId === 'weekly');
                return [records.length, records.reduce((sum, h) => sum + Number(h.workTime), 0),
                    store.getPartMaster('ベルト', 'b1').stock, store.activeData.partStockMovements.length];
            };
            openReport(21);
            app.addPartRow({ name: 'ベルト', model: 'b1', count: 1, unit: '個' }, true);
            await app.saveModalData('complete');
            const first = store.activeData.history.find(h => h.taskId === 'weekly');
            const before = totals();
            openReport(28);
            field('c-previous-parts').querySelector('button').click();
            field('c-scheduled-date').value = '2026-11-21';
            field('c-scheduled-date').dispatchEvent(new Event('change', { bubbles: true }));
            const preview = !field('scheduled-completion-notice').hidden;
            await app.saveModalData('complete');
            const blocked = totals();
            field('scheduled-completion-notice').querySelector('button').click();
            const opened = field('e-h-id')?.value === first.id;
            field('e-notes').value = '既存記録へ追記';
            await app.saveModalData('edit-history');
            const edited = store.activeData.history.find(h => h.id === first.id).notes;
            openReport(28);
            field('c-previous-parts').querySelector('button').click();
            await app.saveModalData('complete');
            const second = store.activeData.history.find(h => h.scheduledDate === '2026-11-28');
            app.openHistoryEditForm(second.id);
            field('e-scheduled-date').value = '2026-11-21';
            document.querySelector('#s-parts-container .p-count').value = '3';
            await app.saveModalData('edit-history');
            const editBlocked = !field('scheduled-completion-notice').hidden && field('e-h-id').value === second.id;
            app.closeModal();
            return { before, preview, blocked, opened, edited, editBlocked, after: totals(),
                dates: store.activeData.history.filter(h => h.taskId === 'weekly').map(h => h.scheduledDate).sort() };
        })()`);
        assert.deepEqual(result, { before: [1, 30, 4, 1], preview: true, blocked: [1, 30, 4, 1], opened: true,
            edited: '既存記録へ追記', editBlocked: true, after: [2, 60, 3, 2], dates: ['2026-11-21', '2026-11-28'] });
    });

    await t.test('archiving a one-off hides it from both calendar modes, the day menu and the dashboard until restored', async () => {
        const result = await page.evaluate(`(async () => {
            const inspect = () => {
                app.calendarCompactMode = false;
                app.renderCalendar();
                const badges = [...dayCell(29).querySelectorAll('.one-off-planned')];
                const normal = badges.some(b => b.textContent.includes('単発点検'));
                const deleted = badges.some(b => b.textContent.includes('削除した単発予定'));
                app.calendarCompactMode = true;
                app.renderCalendar();
                const compact = dayCell(29).querySelector('.one-off-planned')?.textContent;
                app.openDayQuickMenu('2026-11-29');
                const agenda = document.getElementById('modal-content').textContent.includes('単発点検');
                app.closeModal();
                const dashboard = app.getTodayActionSummary().todayTasks.some(task => task.id === 'single');
                return { normal, deleted, compact, agenda, dashboard };
            };
            const before = inspect();
            app.archiveMaintenanceTask('single', '単発点検');
            const archived = inspect();
            const history = app.getHistoryForDate('2026-10-29').some(h => h.id === 'past');
            app.toggleMaintenanceTaskArchive('single');
            app.closeModal();
            const restored = inspect();
            app.calendarCompactMode = false;
            await store.waitForSaveQueueIdle();
            return { before, archived, history, restored };
        })()`);
        assert.equal(result.before.normal && result.before.agenda && result.before.dashboard, true);
        assert.deepEqual(result.restored, result.before);
        assert.deepEqual([result.archived.normal, result.archived.agenda, result.archived.dashboard], [false, false, false]);
        assert.equal(result.archived.deleted && result.history, true);
        assert.match(result.before.compact, /2/);
        assert.match(result.archived.compact, /1/);
    });

    await t.test('dashboard, filtered board and open request overview update as a deadline passes', async () => {
        const before = await page.evaluate(`(() => {
            fixtureNow = new Date(2026, 10, 29, 13, 16, 59, 900).getTime();
            app.switchView('dashboard');
            app.renderDashboard();
            window.dashboardCount = () => [...document.querySelectorAll('.today-action-panel button')]
                .find(b => b.querySelector('span')?.textContent === '期限切れの依頼').querySelector('b').textContent;
            const count = dashboardCount();
            fixtureNow += 200;
            return count;
        })()`);
        assert.equal(before, '0');
        await page.waitFor("dashboardCount() === '1'", 'timed dashboard count', 5000);
        const boardBefore = await page.evaluate(`(() => {
            fixtureNow -= 200;
            app.switchView('todos');
            app.changeKanbanTodoWorker('__all__');
            app.toggleKanbanOverdueOnly(true);
            app.openKanbanRequestDashboard();
            const count = document.getElementById('kt-request-overdue-count').textContent;
            const cards = document.querySelectorAll('#kt-list-todo .kt-task-card').length;
            fixtureNow += 200;
            return [count, cards];
        })()`);
        assert.deepEqual(boardBefore, ['0', 0]);
        await page.waitFor("document.getElementById('kt-request-overdue-count')?.textContent === '1' && document.querySelector('#kt-list-todo .deadline-overdue .kt-card-title')?.textContent === 'timed'", 'timed board and request count', 5000);
        const dates = await page.evaluate(`(() => {
            const timed = store.activeData.localTodos.find(t => t.id === 'timed');
            const day = store.activeData.localTodos.find(t => t.id === 'all-day');
            const status = (todo, date) => app.getKanbanDeadlineStatus(todo, new Date(date));
            const values = [status(timed, '2026-11-29T13:17:00'), status(day, '2026-11-29T23:59:59.999'),
                status(day, '2026-11-30T00:00:00'), status(day, '2026-11-28T23:59:59'),
                status({ deadline: '2026-11-29T12:30' }, '2026-11-29T13:00:00')];
            fixtureNow = new Date(2026, 10, 29, 23, 59, 59, 900).getTime();
            app.renderKanbanLocalTodos();
            fixtureNow += 200;
            return values;
        })()`);
        assert.deepEqual(dates, ['today', 'today', 'overdue', 'tomorrow', 'overdue']);
        await page.waitFor("document.getElementById('kt-request-overdue-count').textContent === '2' && document.querySelectorAll('#kt-list-todo .deadline-overdue').length === 2", 'date-only midnight transition', 5000);
        await page.evaluate('app.closeKanbanTodoModal()');
    });

    await t.test('failed calendar drop restores the old cycle and one retry survives reload', async () => {
        const result = await page.evaluate(`(async () => {
            app.switchView('calendar');
            app.currentDate = new Date(2026, 10, 1);
            app.renderCalendar();
            const current = () => store.activeData.tasks.find(t => t.id === 'move');
            const before = JSON.stringify(current());
            const badge = day => [...dayCell(day).querySelectorAll('.event-badge')].find(b => b.textContent.includes('給油点検'));
            const transfer = new DataTransfer();
            badge(26).dispatchEvent(new DragEvent('dragstart', { bubbles: true, dataTransfer: transfer }));
            const write = store.writeSaveSnapshot;
            try {
                store.writeSaveSnapshot = async () => { throw new Error('移動の保存失敗テスト'); };
                dayCell(27).dispatchEvent(new DragEvent('drop', { bubbles: true, dataTransfer: transfer }));
                while (app._calendarMoveSaving) await new Promise(resolve => setTimeout(resolve, 10));
            } finally { store.writeSaveSnapshot = write; }
            const panel = document.getElementById('calendar-move-feedback');
            const restored = JSON.stringify(current()) === before && !!badge(26) && !badge(27);
            const feedback = panel.hidden ? '' : panel.textContent;
            const retry = panel.querySelector('button');
            retry.click(); retry.click();
            while (app._calendarMoveSaving) await new Promise(resolve => setTimeout(resolve, 10));
            return { restored, feedback, success: panel.hidden && !badge(26) && !!badge(27),
                historySegments: current().scheduleHistory?.length };
        })()`);
        assert.equal(result.restored, true);
        assert.match(result.feedback, /2026-11-26.*2026-11-27/);
        assert.equal(result.success, true);
        assert.equal(result.historySegments, 1);
        await reloadApp(page, 'saved schedule after retry');
        assert.deepEqual(await page.evaluate("app.getTaskScheduledDatesBetween(store.activeData.tasks.find(t => t.id === 'move'), '2026-11-01', '2026-12-05')"),
            ['2026-11-19', '2026-11-27', '2026-12-04']);
    });
});

test('dashboard inspections, shift handover, memo retry and month navigation', { timeout: 120000 }, async t => {
    const harness = await launchHarness();
    t.after(() => harness.close());
    const { page } = harness;
    await page.send('Emulation.setTimezoneOverride', { timezoneId: 'Asia/Tokyo' });
    await page.evaluate(`(async () => {
        const RealDate = Date;
        window.fixtureNow = new RealDate(2026, 10, 29, 2).getTime();
        window.Date = class extends RealDate {
            constructor(...args) { super(...(args.length ? args : [window.fixtureNow])); }
        };
        await store.runAtomicSaveBatch(() => {
            const dept = store.activeData;
            dept.machineCategories = ['包装機'];
            dept.machines = [{ id: 'm', name: '包装1号機', model: 'P1', category: '包装機', lineNo: '1' }];
            dept.tasks = [{ id: 'weekly', machineId: 'm', content: 'ベルト点検', periodDays: 7, startDate: '2026-11-21', workers: ['担当A'] }];
            dept.history = [{ id: 'late', machineId: 'm', taskId: 'weekly', date: '2026-11-22', scheduledDate: '2026-11-21' }];
            dept.shiftNotebooks = {
                '2026-11-28': {
                    sharedRows: [{ id: 'shared', group: '貫通表示', text: '全班申し送り', important: true }],
                    early: [{ text: '前日の早番限定', important: true }],
                    night: { members: ['担当A'], rows: [{ id: 'night', text: '深夜の引き継ぎ', important: true, hidden: true }] }
                },
                '2026-11-29': { early: [{ id: 'early', text: '当日の早番連絡', important: true }] }
            };
            dept.memos = { '2026-11-29': '保存前の値' };
        });
        app.updateDataLists();
        app.switchView('dashboard');
    })()`);
    await page.waitFor("Boolean(document.getElementById('today-overdue-inspections'))", 'dashboard loaded from navigation');

    await t.test('the overdue row records the scheduled day and actual work day, then disappears', async () => {
        const result = await page.evaluate(`(() => {
            app.setTodayWorkspaceFilter('worker', '__unset__');
            const excluded = document.querySelectorAll('#today-overdue-inspections [data-task-id]').length;
            app.setTodayWorkspaceFilter('worker', '担当A');
            const section = document.getElementById('today-overdue-inspections');
            const rows = section.querySelectorAll('[data-task-id]');
            rows[0].click();
            const dates = ['c-scheduled-date', 'c-date'].map(id => document.getElementById(id).value);
            document.getElementById('c-work-time').value = '15';
            document.getElementById('c-category').value = 'clean';
            return { excluded, count: rows.length, label: rows[0].textContent, dates };
        })()`);
        assert.equal(result.excluded, 0);
        assert.equal(result.count, 1);
        assert.match(result.label, /包装1号機/);
        assert.deepEqual(result.dates, ['2026-11-28', '2026-11-29']);
        await page.evaluate("app.saveModalData('complete')");
        assert.equal(await page.evaluate("document.querySelectorAll('#today-overdue-inspections [data-task-id]').length"), 0);
        assert.equal(await page.evaluate("store.activeData.history.find(h => h.scheduledDate === '2026-11-28').date"), '2026-11-29');
        await page.evaluate("app.setTodayWorkspaceFilter('worker', 'all')");
    });

    await t.test('the night handover opens the original row, counts shared rows once and ends at 05:00', async () => {
        const list = '#today-important-notices .today-action-item';
        const notices = await page.evaluate(`[...document.querySelectorAll('${list}')].map(b => b.textContent)`);
        assert.equal(notices.length, 3);
        assert.ok(notices.some(text => text.includes('2026-11-28 共通')));
        await page.evaluate(`(() => {
            localStorage.setItem('shift_notebook_hide_checked', 'true');
            store.activeData.shiftNotebooks['2026-11-28'].sharedRows.unshift({ id: 'extra', group: '貫通表示', text: '追加行' });
        })()`);
        await page.evaluate(`[...document.querySelectorAll('${list}')].find(b => b.textContent.includes('深夜の引き継ぎ')).click()`);
        await page.waitFor("document.querySelector('.shift-row-highlight')?.dataset.shiftRowId === 'night'", 'source row in the previous night notebook');
        assert.equal(await page.evaluate("document.querySelector('.shift-row-highlight').getClientRects().length > 0"), true);
        assert.deepEqual(await page.evaluate('app._editingShiftNotebook'), { dateStr: '2026-11-28', shift: 'night' });
        await page.evaluate(`(async () => {
            await app.autoSaveShiftNotebook(true);
            app.closeModal();
            window.fixtureNow = new Date(2026, 10, 29, 5).getTime() - 800;
            app.renderDashboard();
            window.fixtureNow += 800;
        })()`);
        await page.waitFor(`document.querySelectorAll('${list}').length === 1`, 'automatic shift change at five');
        assert.match(await page.evaluate(`document.querySelector('${list}').textContent`), /当日の早番連絡/);
    });

    await t.test('failed memo autosave keeps the text through a redraw and retry persists it', async () => {
        await page.evaluate(`(async () => {
            await store.waitForSaveQueueIdle();
            const write = store.writeSaveSnapshot;
            store.writeSaveSnapshot = () => new Promise((resolve, reject) => {
                window.failMemoWrite = () => { store.writeSaveSnapshot = write; reject(new Error('テスト用の保存失敗')); };
            });
            const editor = document.getElementById('dashboard-memo-editor');
            editor.focus();
            editor.value = '再試行するメモ';
            editor.dispatchEvent(new Event('input', { bubbles: true }));
            editor.blur();
        })()`);
        await page.waitFor('typeof window.failMemoWrite === "function"', 'memo write started');
        const status = "document.getElementById('dashboard-memo-save-status').dataset.state";
        assert.equal(await page.evaluate(status), 'saving');
        await page.evaluate('window.failMemoWrite()');
        await page.waitFor(status + " === 'error'", 'failed memo status');
        await page.evaluate('app.renderDashboard()');
        assert.equal(await page.evaluate("store.activeData.memos['2026-11-29']"), '保存前の値');
        assert.equal(await page.evaluate("document.getElementById('dashboard-memo-editor').value"), '再試行するメモ');
        assert.equal(await page.evaluate("document.getElementById('dashboard-memo-retry').hidden"), false);
        await page.evaluate("document.getElementById('dashboard-memo-retry').click()");
        await page.waitFor(status + " === 'saved'", 'confirmed memo save');
        await reloadApp(page, 'memo persists after retry');
        assert.equal(await page.evaluate("store.activeData.memos['2026-11-29']"), '再試行するメモ');
    });

    await t.test('month controls move exactly one month at month and year ends', async () => {
        const months = await page.evaluate(`(() => {
            app.switchView('calendar');
            return [[2026, 0, 31, 'next'], [2026, 2, 31, 'prev'], [2024, 2, 31, 'prev'], [2026, 11, 31, 'next']].map(([year, month, day, step]) => {
                app.currentDate = new Date(year, month, day);
                document.getElementById('cal-' + step).click();
                return document.getElementById('current-month-display').textContent;
            });
        })()`);
        assert.deepEqual(months, ['2026年 2月', '2026年 2月', '2024年 2月', '2027年 1月']);
    });
});

test('workspace improvements: equipment, today actions, saved searches, forms, evidence and responsive layout', { timeout: 180000 }, async t => {
    const harness = await launchHarness(); t.after(() => harness.close());
    const { page } = harness;
    await page.evaluate(`(async () => {
        await maintenanceLazyFeatures.loadNotebook(); await maintenanceLazyFeatures.loadPhotos();
        const today = app.getLocalDateString();
        await store.runAtomicSaveBatch(() => {
            store.activeData.machineCategories = ['包装機'];
            store.activeData.machines = [{id:'ws-machine',name:'テスト包装機',model:'PK-1',lineNo:'1',category:'包装機'}];
            store.activeData.tasks = [{id:'ws-task',machineId:'ws-machine',content:'定期点検',periodDays:7,startDate:today,workers:['田中']}];
            store.activeData.history = [{id:'ws-history',machineId:'ws-machine',date:today,lineNo:'1',machineCategory:'包装機',errorContent:'ベルト交換',cause:'摩耗',notes:'交換して動作確認',workTime:30,workers:['田中','鈴木'],category:'parts',isSudden:true,photos:[],replacedParts:[]}];
        });
        app.updateDataLists();
    })()`);
    await t.test('machine chart exposes history, next occurrence and its completion form', async () => {
        const result = await page.evaluate(`(() => {
            app.openEquipmentWorkspace('ws-machine');
            const text = document.getElementById('modal-content').textContent;
            [...document.querySelectorAll('#modal-content button')].find(b=>b.textContent==='完了を記録').click();
            return {text,type:document.getElementById('modal-container').dataset.modalType,workers:document.getElementById('c-workers').value};
        })()`);
        assert.match(result.text,/ベルト交換/); assert.match(result.text,/次回のメンテ予定/); assert.equal(result.type,'complete'); assert.equal(result.workers,'田中');
        await page.evaluate('app.closeModal()');
    });
    await t.test('today filters show the real scheduled occurrence and saving removes it', async () => {
        const before = await page.evaluate(`(() => {
            app.switchView('dashboard'); app.setTodayWorkspaceFilter('line','1'); app.setTodayWorkspaceFilter('worker','田中');
            const count=app.getTodayActionSummary().todayTasks.length;
            document.querySelector('.today-scheduled-list [data-task-id="ws-task"]').click();
            document.getElementById('c-work-time').value='10'; document.getElementById('c-category').value='clean';
            return {count,valid:document.getElementById('complete-form').checkValidity(),invalid:[...document.querySelectorAll('#complete-form :invalid')].map(n=>({id:n.id,value:n.value,options:[...(n.options||[])].map(o=>o.value)}))};
        })()`);
        assert.equal(before.count,1); assert.equal(before.valid,true,JSON.stringify(before));
        await page.evaluate("app.saveModalData('complete')");
        assert.equal(await page.evaluate('app.getTodayActionSummary().todayTasks.length'),0);
        assert.equal(await page.evaluate("store.activeData.history.filter(h=>h.taskId==='ws-task').length"),1);
        await page.evaluate("app.setTodayWorkspaceFilter('line','all'); app.setTodayWorkspaceFilter('worker','all')");
    });
    await t.test('named searches restore query, line, period and scope after reload', async () => {
        await page.evaluate(`(() => {
            app.switchView('history');
            document.getElementById('global-search').value='ベルト'; document.getElementById('global-search').dispatchEvent(new Event('input',{bubbles:true}));
            document.getElementById('hist-filter-period').value='all'; document.getElementById('hist-filter-line').value='1';
            app.saveNamedSearch('包装機のベルト');
        })()`);
        await reloadApp(page,'saved search persists');
        await page.evaluate("app.applyNamedSearch('包装機のベルト')");
        assert.deepEqual(await page.evaluate("({view:app.currentView,q:document.getElementById('global-search').value,line:document.getElementById('hist-filter-line').value,period:document.getElementById('hist-filter-period').value,scope:document.getElementById('search-scope').value})"),{view:'history',q:'ベルト',line:'1',period:'all',scope:'view'});
        await page.evaluate(`(() => { document.getElementById('search-scope').value='all'; app.updateSearchScope(); document.getElementById('notebook-search').value='ベルト'; document.getElementById('notebook-search-period').value='this_month'; app.saveNamedSearch('全体のベルト'); })()`);
        await page.evaluate("app.applyNamedSearch('全体のベルト')");
        assert.equal(await page.evaluate("document.getElementById('modal-container').dataset.modalType"),'shift-notebook-search');
        assert.equal(await page.evaluate("document.getElementById('notebook-search-period').value"),'this_month');
        await page.evaluate('app.closeModal()');
    });
    await t.test('organized forms keep required fields visible and reuse only blank values', async () => {
        const result = await page.evaluate(`(() => {
            app.openSuddenRecordModal(); document.getElementById('s-machine-id').value='ws-machine'; app.onSuddenMachineChange('ws-machine');
            document.getElementById('s-machine-id').dispatchEvent(new Event('change',{bubbles:true}));
            document.getElementById('s-notes').value='今回の処置'; document.getElementById('record-reuse-select').value='ws-history';
            document.getElementById('record-reuse-select').dispatchEvent(new Event('change',{bubbles:true}));
            document.querySelector('.record-reuse button').click();
            return {cause:document.getElementById('s-cause').value,notes:document.getElementById('s-notes').value,required:[...document.querySelectorAll('#sudden-form [required]')].every(f=>!f.closest('details')||f.closest('details').open),open:document.querySelector('.maintenance-form-details').open};
        })()`);
        assert.equal(result.cause,'摩耗'); assert.equal(result.notes,'今回の処置'); assert.equal(result.required,true); assert.equal(result.open,true);
        await page.evaluate('app.closeModal()');
    });
    await t.test('worktime numbers drill into the exact records including multiperson contribution', async () => {
        const result = await page.evaluate(`(() => {
            app.switchView('worktime'); document.getElementById('worktime-filter-period').value='all'; app.saveWorkTimePeriodSelection(); app.setWorkTimeGroup('worker');
            const data=app._workTimeEvidenceContext;
            const sum=app.getWorkTimeEvidence(data.history,data.results,data.groupBy,data.machines).total;
            document.querySelector('.worktime-evidence-number').click();
            return {sum,text:document.getElementById('modal-content').textContent,type:document.getElementById('modal-container').dataset.modalType};
        })()`);
        assert.equal(result.sum,70); assert.equal(result.type,'evidence-records'); assert.match(result.text,/集計への加算/);
        await page.evaluate('app.closeModal()');
    });
    await t.test('mobile and 200 percent equivalent viewport keep the new controls and forms usable', async () => {
        for (const width of [390,640]) {
            await page.send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:width===640?2:1,mobile:false});
            await page.evaluate("app.switchView('history'); document.getElementById('search-scope').value='view'; app.updateSearchScope(); app.openSuddenRecordModal()");
            await page.evaluate('document.fonts.ready.then(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))');
            const layout = await page.evaluate(`(() => {
                const dialog=document.getElementById('modal-container'), form=document.getElementById('sudden-form'), bar=document.querySelector('.header-search-workspace');
                const overflow=[...form.querySelectorAll('*')].filter(n=>n.getBoundingClientRect().width && n.getBoundingClientRect().right>form.getBoundingClientRect().right+2).slice(0,8).map(n=>({tag:n.tagName,id:n.id,width:n.getBoundingClientRect().width}));
                return {viewport:innerWidth,dialogRight:dialog.getBoundingClientRect().right,dialogLeft:dialog.getBoundingClientRect().left,formWidth:form.clientWidth,formScroll:form.scrollWidth,barLeft:bar.getBoundingClientRect().left,barRight:bar.getBoundingClientRect().right,scopeWidth:document.getElementById('search-scope').getBoundingClientRect().width,overflow};
            })()`);
            assert.ok(layout.dialogLeft>=-1 && layout.dialogRight<=width+1,JSON.stringify(layout));
            assert.ok(layout.formScroll<=layout.formWidth+2,JSON.stringify(layout));
            assert.ok(layout.barLeft<20 && layout.barRight<=width+1 && layout.scopeWidth>30,JSON.stringify(layout));
            await page.evaluate('app.closeModal()');
        }
    });
    await t.test('ten thousand real records render a bounded evidence page and reconcile the worktime table', async () => {
        await page.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
        const result = await page.evaluate(`(() => {
            const saved = store.activeData.history;
            const records = Array.from({length:10000},(_,i)=>({...saved[0],id:'bulk-'+i,workers:['田中','鈴木'],workTime:30}));
            try {
                store.activeData.history=records;
                const start=performance.now(); app.switchView('worktime'); app.renderWorkTime('');
                const c=app._workTimeEvidenceContext, evidence=app.getWorkTimeEvidence(c.history,c.results,c.groupBy,c.machines);
                app.openWorkTimeEvidence();
                const rendered=document.querySelectorAll('#modal-content .workspace-row').length;
                const text=document.querySelector('#modal-content .workspace-toolbar').textContent;
                return {total:evidence.total,rendered,text,ms:performance.now()-start};
            } finally { store.activeData.history=saved; app.closeModal(); }
        })()`);
        assert.equal(result.total,600000); assert.equal(result.rendered,50); assert.match(result.text,/200 ページ・全 10000 件/);
        assert.ok(result.ms<8000,JSON.stringify(result));
        t.diagnostic(`10,000 records: ${Math.round(result.ms)} ms, 50 visible evidence rows`);
    });
    await t.test('compact search collapses without clearing input and machine chart buttons remain horizontal', async () => {
        await page.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
        await page.evaluate("app.switchView('machines'); app.machineMaintenanceListMode=false; document.getElementById('global-search').value=''; app.renderMachines(); document.getElementById('search-scope').value='all'; app.updateSearchScope()");
        await page.evaluate('document.fonts.ready.then(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))');
        const sizes = await page.evaluate(`(() => {
            const bar=document.querySelector('.header-search-workspace'), chart=document.querySelector('.machine-card-chart-link'), edit=document.querySelector('.machine-card-actions .edit-btn');
            const openHeight=bar.getBoundingClientRect().height;
            document.querySelector('.saved-search-controls').open=true;
            const panelHeight=bar.getBoundingClientRect().height;
            const savedName=document.getElementById('saved-search-name'), fieldRect=savedName.getBoundingClientRect();
            const panelAccessible=document.elementFromPoint(fieldRect.left+fieldRect.width/2,fieldRect.top+fieldRect.height/2)===savedName;
            document.getElementById('notebook-search').value='保持する検索';
            document.getElementById('search-workspace-toggle').click();
            const folded={height:bar.getBoundingClientRect().height,hidden:document.getElementById('search-workspace-controls').hidden,expanded:document.getElementById('search-workspace-toggle').getAttribute('aria-expanded')};
            document.getElementById('search-workspace-toggle').click();
            const text=document.getElementById('notebook-search').value;
            document.getElementById('search-workspace-toggle').click();
            const a=chart.getBoundingClientRect(), b=edit.getBoundingClientRect();
            return {openHeight,panelHeight,panelAccessible,folded,text,chartHeight:a.height,chartWidth:a.width,overlap:a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top};
        })()`);
        assert.ok(sizes.openHeight<=48,JSON.stringify(sizes)); assert.equal(sizes.panelHeight,sizes.openHeight);
        assert.equal(sizes.panelAccessible,true);
        assert.ok(sizes.folded.height<=32,JSON.stringify(sizes)); assert.equal(sizes.folded.hidden,true); assert.equal(sizes.folded.expanded,'false'); assert.equal(sizes.text,'保持する検索');
        assert.ok(sizes.chartHeight<=32 && sizes.chartWidth>sizes.chartHeight*2,JSON.stringify(sizes)); assert.equal(sizes.overlap,false);
        await reloadApp(page,'collapsed search preference');
        assert.equal(await page.evaluate("document.getElementById('search-workspace-controls').hidden"),true);
        await page.evaluate('app.setSearchWorkspaceCollapsed(false)');
    });
});


test('integrity refinements: exact exports, strict CSV, selected worksheets, stock deletion and legacy reloads', {timeout:180000}, async t=>{
    const h=await launchHarness();t.after(()=>h.close());const {page}=h;
    await page.evaluate(`(async()=>{
        await maintenanceLazyFeatures.loadNotebook();await maintenanceLazyFeatures.loadPhotos();
        window.integrityImport=async(text)=>{
            app.openHistoryImportModal();const files=new DataTransfer();files.items.add(new File([text],'integrity.csv'));document.getElementById('hist-csv-upload').files=files.files;
            const confirm=window.confirm;try{window.confirm=()=>true;await app.processHistoryImportCSV();}finally{window.confirm=confirm;}
        };
        await store.runAtomicSaveBatch(()=>{
            store.activeData.machines=[{id:'if1',name:'対象ポンプ',model:'P1',lineNo:'1',category:'循環'},{id:'if2',name:'他ポンプ',model:'P2',lineNo:'2',category:'電気'}];
            store.activeData.history=[];store.activeData.tasks=[];store.activeData.partsMaster=[];store.activeData.partStockMovements=[];store.activeData.historyImportLogs=[];
        });app.updateDataLists();
    })()`);
    await t.test('every history filter exports the same records and count shown in the screen',async()=>{
        const result=await page.evaluate(`(async()=>{
            const common={machineId:'if1',date:'2026-11-01',isSudden:true,workers:['田中'],workTime:10,category:'parts',notes:'処置',cause:'原因',replacedParts:[],photos:[]};
            await store.runAtomicSaveBatch(()=>store.activeData.history=[
                {...common,id:'a',errorContent:'対象a',cause:'',guide:'手順',replacedParts:[{name:'部品',model:'',count:1,unit:'個',price:5}],photos:[{source:'photoManagerVideo',videoId:'v'}]},
                {...common,id:'b',errorContent:'対象b',machineId:'if2',isDokatei:true,notes:''},
                {...common,id:'c',errorContent:'対象c',isSudden:false,historyType:'periodic'},
                {...common,id:'d',errorContent:'対象d',isSudden:false,isSingleMaintenance:true},
                {...common,id:'g',errorContent:'手順書',isManualGuide:true}
            ]);
            app.switchView('history');app.updateDataLists();const result=[];
            const cases=[
                ['line',()=>document.getElementById('hist-filter-line').value='2'],
                ['parts',()=>document.getElementById('hist-filter-parts').checked=true],
                ['photos',()=>document.getElementById('hist-filter-photos').checked=true],
                ['guide',()=>document.getElementById('hist-filter-guide').checked=true],
                ['category',()=>app.machineCategoryFilter='電気'],
                ['model',()=>app.modelFilter='P2'],
                ['worker',()=>app.workerFilter='田中'],
                ['missing',()=>app.historyMissingDetailFilter='cause'],
                ['recurrence',()=>app.historyRecurrenceFrequencyFilter={ids:['b'],kind:'single',label:'選択履歴'}],
                ['type',()=>document.getElementById('hist-filter-type').value='suddenBundle'],
                ['query',()=>document.getElementById('global-search').value='対象c'],
                ['combined',()=>{document.getElementById('hist-filter-line').value='1';document.getElementById('hist-filter-parts').checked=true;app.historyMissingDetailFilter='cause';}],
                ['empty',()=>app.workerFilter='存在しない作業者']
            ];
            for(const [name,configure] of cases){
                app.clearCurrentViewSearchAndFilters();document.getElementById('hist-filter-period').value='all';configure();app.renderHistory();
                const visible=[...document.querySelectorAll('#view-history tr[data-history-id]')].map(tr=>store.activeData.history.find(r=>r.id===tr.dataset.historyId).errorContent);
                let csv;const original=app.downloadCSV;try{app.downloadCSV=(n,v)=>csv=v;app.exportHistoryAsCSV();}finally{app.downloadCSV=original;}
                const rows=app.parseCSV(csv);result.push({name,visible,exported:rows.slice(1).map(row=>row[6]),button:document.getElementById('history-export-csv').textContent});
            }
            return result;
        })()`);
        const expected={line:['対象b'],parts:['対象a'],photos:['対象a'],guide:['対象a'],category:['対象b'],model:['対象b'],worker:['対象a','対象b','対象c','対象d'],missing:['対象a'],recurrence:['対象b'],type:['対象a','対象b'],query:['対象c'],combined:['対象a'],empty:[]};
        for(const row of result){assert.deepEqual(row.exported,row.visible,row.name);assert.deepEqual([...row.exported].sort(),expected[row.name],row.name);assert.match(row.button,new RegExp(row.exported.length+'件'));}
    });
    await t.test('malformed CSV shows row diagnostics and writes neither records nor provisional masters',async()=>{
        const result=await page.evaluate(`(async()=>{
            app.clearCurrentViewSearchAndFilters();const before=JSON.stringify(store.activeData),messages=[];
            for(const text of ['日付,機械名,作業内容\\n2026-11-01,新規機械,"閉じない\\n2026-11-02,別機械,確認','日付,機械名,作業内容\\n2026-11-01,新規機械,交換,余分']){
                await integrityImport(text.replaceAll('\\\\n','\\n'));
                const dialog=document.querySelector('.history-import-errors');messages.push(dialog.textContent);dialog.close();app.closeModal();
            }
            return {unchanged:JSON.stringify(store.activeData)===before,messages};
        })()`);
        assert.equal(result.unchanged,true);assert.match(result.messages[0],/引用符が閉じていません/);assert.match(result.messages[1],/見出しは3列/);
    });
    await t.test('imported history deletion and immediate undo preserve stock, then batch undo reverses only edited stock',async()=>{
        const result=await page.evaluate(`(async()=>{
            await store.runAtomicSaveBatch(()=>store.activeData.partsMaster=[{name:'シール',model:'',stock:10,price:2,unit:'個'}]);
            await integrityImport('日付,機械名,型式,作業内容,部品名,部品数量,部品単位\\n2026-11-10,対象ポンプ,P1,削除検証,シール,2,個'.replaceAll('\\\\n','\\n'));
            const record=store.activeData.history.find(r=>r.errorContent==='削除検証'),log=store.activeData.historyImportLogs[0];
            let undo;const notice=app.showHistoryDeleteUndoNotice,confirm=window.confirm;
            try{
                app.showHistoryDeleteUndoNotice=(r,action)=>undo=action;window.confirm=()=>true;
                await app.deleteHistoryEntry(record.id);const deleted=store.getPartMaster('シール','').stock;await undo();const restored=store.getPartMaster('シール','').stock;
                await store.runAtomicSaveBatch(()=>{store.adjustStock('シール','',-1,{unit:'個',source:'maintenance-edit',sourceId:record.id});store.activeData.history.find(r=>r.id===record.id).replacedParts[0].count=3;});
                await app.deleteHistoryEntry(record.id);const afterEditDelete=store.getPartMaster('シール','').stock;await undo();
                const plan=app.createHistoryImportUndoPlan(log.id);plan.selected.add(record.id);await app.commitHistoryImportUndo(plan);
                return {deleted,restored,afterEditDelete,batchStock:store.getPartMaster('シール','').stock,exists:store.activeData.history.some(r=>r.id===record.id)};
            }finally{app.showHistoryDeleteUndoNotice=notice;window.confirm=confirm;app.closeModal();}
        })()`);
        assert.deepEqual(result,{deleted:10,restored:10,afterEditDelete:10,batchStock:10,exists:false});
    });
    await t.test('workbook relationships preserve sheet names and selection previews the exact rows on mobile',async()=>{
        const sheet=(name,date)=>'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData><row r="1">'+['日付','機械名','型式','作業内容'].map((s,i)=>`<c r="${String.fromCharCode(65+i)}1" t="inlineStr"><is><t>${s}</t></is></c>`).join('')+'</row><row r="8"><c r="A8"><v>'+date+'</v></c><c r="B8" t="inlineStr"><is><t>対象ポンプ</t></is></c><c r="C8" t="inlineStr"><is><t>P1</t></is></c><c r="D8" t="inlineStr"><is><t>'+name+'</t></is></c></row></sheetData></worksheet>';
        const bytes=makeWorkbookFixture({
            'xl/workbook.xml':'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><workbookPr date1904="1"/><sheets><sheet name="使い方" sheetId="9" r:id="cover"/><sheet name="先月の作業" sheetId="7" r:id="previous"/><sheet name="今月の作業" sheetId="3" r:id="current"/></sheets></workbook>',
            'xl/_rels/workbook.xml.rels':'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="cover" Target="worksheets/cover.xml"/><Relationship Id="previous" Target="worksheets/sheet7.xml"/><Relationship Id="current" Target="/xl/worksheets/sheet3.xml"/></Relationships>',
            'xl/worksheets/cover.xml':'<worksheet><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>入力方法の説明</t></is></c></row></sheetData></worksheet>',
            'xl/worksheets/sheet7.xml':sheet('先月の点検',44865),'xl/worksheets/sheet3.xml':sheet('今月の点検',44866)
        });
        await page.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
        const result=await page.evaluate(`(async()=>{
            app.openHistoryImportModal();const files=new DataTransfer();files.items.add(new File([Uint8Array.from(atob('${bytes}'),c=>c.charCodeAt(0))],'multi.xlsx'));document.getElementById('hist-csv-upload').files=files.files;
            await app.refreshHistoryImportPreview();let select=document.getElementById('hist-import-sheet');const names=[...select.options].map(o=>o.textContent),recommended=select.selectedOptions[0].textContent;
            select.value='xl/worksheets/cover.xml';select.onchange();const cover=document.getElementById('hist-csv-preview').textContent;
            const before=store.activeData.history.length,confirm=window.confirm;window.confirm=()=>true;
            try{
                await app.processHistoryImportCSV();const blocked=store.activeData.history.length===before,errors=document.querySelector('.history-import-errors').textContent;document.querySelector('.history-import-errors').close();
                select=document.getElementById('hist-import-sheet');select.value='xl/worksheets/sheet3.xml';select.onchange();
                const preview=document.getElementById('hist-csv-preview').textContent,box=document.getElementById('hist-import-sheet').getBoundingClientRect();
                await app.processHistoryImportCSV();return {names,recommended,cover,blocked,errors,preview,fits:box.left>=0&&box.right<=innerWidth,record:store.activeData.history.find(r=>r.errorContent==='今月の点検'),wrong:store.activeData.history.some(r=>r.errorContent==='先月の点検')};
            }finally{window.confirm=confirm;}
        })()`);
        assert.deepEqual(result.names,['使い方','先月の作業','今月の作業']);assert.equal(result.recommended,'先月の作業');assert.equal(result.blocked,true);assert.match(result.errors,/取込シート/);assert.match(result.cover,/別のシート/);assert.match(result.preview,/2026-11-02/);assert.match(result.preview,/今月の点検/);assert.equal(result.fits,true);assert.equal(result.record.date,'2026-11-02');assert.equal(result.wrong,false);
        await page.send('Emulation.clearDeviceMetricsOverride');
    });
    await t.test('legacy kg records and import-undo baselines keep cost through repeated persistence reloads',async()=>{
        await page.evaluate(`(async()=>{
            await store.runAtomicSaveBatch(()=>{
                store.activeData.partsMaster=[{name:'旧油',model:'',unit:'kg',stock:10,minStock:1,price:1500,priceRaw:'1500'}];
                const record={id:'legacy-weight',machineId:'if1',date:'2026-11-15',isSudden:true,errorContent:'旧データ確認',workTime:0,workers:[],importBatchId:'legacy-batch',replacedParts:[{name:'旧油',model:'',unit:'kg',count:2,price:1500}]};
                store.activeData.history=[record];store.activeData.partStockMovements=[{id:'weight-movement',partName:'旧油',partModel:'',unit:'kg',delta:-.5,quantity:.5,before:10.5,after:10,source:'manual',sourceId:''}];
                store.activeData.historyImportLogs=[{id:'legacy-batch',undo:{version:1,records:JSON.parse(JSON.stringify([record])),machines:[],partsMaster:[]}}];
            });
        })()`);
        for(let i=0;i<2;i++){
            await reloadApp(page,'legacy weight reload');
            const result=await page.evaluate(`(async()=>{const record=store.activeData.history.find(r=>r.id==='legacy-weight');const result={cost:app.calculateHistoryPartCost(record),count:record.replacedParts[0].count,price:record.replacedParts[0].price,stock:store.activeData.partsMaster[0].stock,delta:store.activeData.partStockMovements[0].delta,changed:app.getHistoryImportUndoEntries(store.activeData.historyImportLogs[0])[0].changed};await store.save();return result;})()`);
            assert.deepEqual(result,{cost:3000,count:2000,price:1.5,stock:10000,delta:-500,changed:false});
        }
    });
});


async function openMaintenanceLedgerFixture(t) {
    const harness = await launchHarness();
    t.after(() => harness.close());
    const { page } = harness;
    const run = (fn, ...args) => page.evaluate('(' + fn.toString() + ')(...' + JSON.stringify(args) + ')');
    const seed = data => run(async data => {
        await Promise.all([maintenanceLazyFeatures.loadNotebook(), maintenanceLazyFeatures.loadPhotos()]);
        app.closeModal();
        await store.runAtomicSaveBatch(() => Object.assign(store.activeData, {
            machines: [{ id: 'm', name: '試験機', model: 'X1', category: '搬送', lineNo: '2' }],
            machineCategories: ['搬送'], tasks: [], history: [], partsMaster: [], archivedParts: [],
            deletedPartKeys: [], partStockMovements: [], historyImportLogs: []
        }, data));
        app.updateDataLists();
    }, data);
    return { page, run, seed };
}

test('maintenance ledger: incompatible part units, historical price sources, legacy machines and schedule collisions', { timeout: 120000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);
    const days = await run(() => {
        const midnight = Date.parse(app.getLocalDateString() + 'T00:00:00Z');
        return [0, 7, 14, 21, 28].map(n => new Date(midnight + n * 86400000).toISOString().slice(0, 10));
    });
    const [today, week, fortnight, threeWeeks, month] = days;
    const history = { date: today, machineId: 'm', isSudden: true, category: 'machine', workers: ['佐藤'], workTime: 10, errorContent: '給油' };
    const task = { id: 'weekly', machineId: 'm', content: '週次点検', startDate: today, periodDays: 7 };

    await t.test('replacing grams with pieces requires a new quantity and an explicit price before stock changes', async () => {
        const oil = { name: 'グリス', model: 'g1', unit: 'g', price: 8 };
        const pack = { name: '給油カートリッジ', model: 'c1', unit: '個', price: 120 };
        await seed({ partsMaster: [{ ...oil, stock: 950 }, { ...pack, stock: 1000 }],
            history: [{ ...history, id: 'use', replacedParts: [{ ...oil, count: 50 }] }] });
        const changed = await run(async () => {
            app.openHistoryEditForm('use');
            const row = document.querySelector('#s-parts-container .part-row');
            const field = name => row.querySelector('.p-' + name);
            const search = field('master-search');
            search.value = '給油カートリッジ'; search.dispatchEvent(new Event('input', { bubbles: true }));
            const confirm = window.confirm;
            try { window.confirm = () => false; row.querySelector('.part-master-result').click(); }
            finally { window.confirm = confirm; }
            const reset = [field('count').value, field('unit').value, field('price').value, row.querySelector('details').open];
            await app.saveModalData('edit-history');
            const first = store.activeData.history[0].replacedParts[0].name;
            field('count').value = '2'; field('count').dispatchEvent(new Event('input', { bubbles: true }));
            await app.saveModalData('edit-history');
            const blocked = !field('price').validity.valid && store.getPartMaster('給油カートリッジ', 'c1').stock === 1000;
            row.querySelector('.part-use-master-price').click();
            await app.saveModalData('edit-history');
            const saved = store.activeData.history[0].replacedParts[0];
            return { reset, first, blocked, saved: [saved.count, saved.unit, saved.price], stock: store.getPartMaster(saved.name, saved.model).stock };
        });
        assert.deepEqual(changed, { reset: ['', '個', '', true], first: 'グリス', blocked: true, saved: [2, '個', 120], stock: 998 });
    });

    await t.test('a note edit and a recovered draft preserve reference prices while a typed zero stays recorded', async () => {
        const part = { name: '軸受', model: 'a1', unit: '個' };
        await seed({ partsMaster: [{ ...part, stock: 15, price: 100, priceRaw: '100' }],
            history: [{ ...history, id: 'cost', replacedParts: [{ ...part, count: 1, price: null }] }] });
        await run(() => app.openHistoryEditForm('cost'));
        await page.waitFor("!!document.querySelector('#edit-history-form') && !!document.querySelector('.edit-safety-note')", 'history draft controls');
        await run(() => {
            const notes = document.getElementById('e-notes');
            notes.value = '備考だけ訂正'; notes.dispatchEvent(new Event('input', { bubbles: true }));
            app.requestCloseModal();
        });
        await reloadApp(page, 'unpriced history draft');
        await run(() => app.openHistoryEditForm('cost'));
        await page.waitFor("[...document.querySelectorAll('.edit-safety-note button')].some(b => b.textContent === '下書きを復元')", 'saved history draft');
        const result = await run(async () => {
            [...document.querySelectorAll('.edit-safety-note button')].find(b => b.textContent === '下書きを復元').click();
            const label = document.querySelector('.part-price-editor summary').textContent;
            await app.saveModalData('edit-history');
            const read = () => store.activeData.history.find(h => h.id === 'cost').replacedParts[0];
            const saved = read().price;
            await store.runAtomicSaveBatch(() => Object.assign(store.getPartMaster('軸受', 'a1'), { price: 150, priceRaw: '150' }));
            const reference = app.getHistoryPartPrice(read());
            app.openHistoryEditForm('cost');
            const price = document.querySelector('.p-price');
            price.value = '0'; price.dispatchEvent(new Event('input', { bubbles: true }));
            await app.saveModalData('edit-history');
            return { label, saved, reference, explicit: app.getHistoryPartPrice(read()), notes: store.activeData.history[0].notes };
        });
        assert.match(result.label, /参考単価.*100円/);
        assert.equal(result.saved, null);
        assert.deepEqual(result.reference, { price: 150, source: 'master' });
        assert.deepEqual(result.explicit, { price: 0, source: 'record' });
        assert.equal(result.notes, '備考だけ訂正');
    });

    await t.test('a draft from the previous build keeps an older unpriced row linked to its master', async () => {
        const part = { name: '軸受', model: 'a1', unit: '個' };
        await seed({ partsMaster: [{ ...part, stock: 10, price: 100, priceRaw: '100' }],
            history: [{ ...history, id: 'legacy-cost', replacedParts: [{ ...part, count: 1 }] }] });
        await run(() => app.openHistoryEditForm('legacy-cost'));
        await page.waitFor("!!document.querySelector('.edit-safety-note')", 'history draft controls');
        await run(() => {
            const notes = document.getElementById('e-notes');
            notes.value = '旧版の下書き'; notes.dispatchEvent(new Event('input', { bubbles: true })); app.requestCloseModal();
            const key = Object.keys(localStorage).find(key => key.startsWith('maintenance-edit-draft-v1:')
                && JSON.parse(localStorage.getItem(key)).entity === 'legacy-cost');
            const draft = JSON.parse(localStorage.getItem(key));
            draft.state.parts[0].useMasterPrice = true;
            delete draft.state.parts[0].priceMode;
            localStorage.setItem(key, JSON.stringify(draft));
            app.openHistoryEditForm('legacy-cost');
        });
        await page.waitFor("[...document.querySelectorAll('.edit-safety-note button')].some(b => b.textContent === '下書きを復元')", 'previous-format draft');
        const result = await run(async () => {
            [...document.querySelectorAll('.edit-safety-note button')].find(b => b.textContent === '下書きを復元').click();
            await app.saveModalData('edit-history');
            const record = store.activeData.history[0];
            return [record.notes, record.replacedParts[0].price, app.getHistoryPartPrice(record.replacedParts[0]).source];
        });
        assert.deepEqual(result, ['旧版の下書き', null, 'master']);
    });

    await t.test('guide filters and editors share only for a resolved machine and retain the original unassigned guide', async () => {
        const legacy = { ...history, machineId: null };
        await seed({ tasks: [task], history: [
            { ...legacy, id: 'press', machineName: 'プレス機', machineModel: 'P1', guide: { title: 'プレス機専用', text: 'プレス機の手順' } },
            { ...legacy, id: 'belt', machineName: '搬送機', machineModel: 'B2' },
            { ...history, id: 'source', guide: { title: '試験機専用', text: '試験機の手順' } },
            { ...legacy, id: 'linked', taskId: 'weekly' }
        ] });
        const result = await run(() => {
            const byId = id => store.activeData.history.find(h => h.id === id);
            app.switchView('history'); app.clearCurrentViewSearchAndFilters();
            document.getElementById('hist-filter-period').value = 'all';
            document.getElementById('hist-filter-guide').checked = true; app.renderHistory();
            const ids = [...document.querySelectorAll('#view-history tr[data-history-id]')].map(row => row.dataset.historyId).sort();
            app.openGuideModal('belt');
            const unrelated = document.getElementById('g-title').value; app.closeModal();
            app.openGuideModal('linked');
            const related = document.getElementById('g-title').value; app.closeModal();
            return { ids, unrelated, related, sameMachine: app.getRelatedHistoryLinksHtml(byId('belt')).includes('同じ機械') };
        });
        assert.deepEqual(result.ids, ['linked', 'press', 'source']);
        assert.notEqual(result.unrelated, 'プレス機専用');
        assert.equal(result.related, '試験機専用');
        assert.equal(result.sameMachine, false);
    });

    await t.test('machine and line filters include a unique task owner and exclude shared IDs across machines', async () => {
        const part = { name: '軸受', model: 'a1', unit: '個', count: 1 };
        const reported = { date: today, taskContent: '点検', replacedParts: [part] };
        await seed({ machines: [{id: 0, name: '試験機', model: 'X1', lineNo: '2'}, {id: 'b', name: '予備機', model: 'X2', lineNo: '3'}],
            tasks: [{ ...task, id: 0, machineId: 0 }, { ...task, id: 'shared', machineId: 0 }, { ...task, id: 'shared', machineId: 'b' }],
            history: [{ ...reported, id: 'unique', taskId: 0 }, { ...reported, id: 'ambiguous', taskId: 'shared' },
                { ...reported, id: 'other', taskId: 0, machineId: 'b' }, { ...reported, id: 'moved', taskId: 0, lineNo: '9' }] });
        const result = await run(() => {
            app.switchView('history'); app.clearCurrentViewSearchAndFilters();
            const field = name => document.getElementById('hist-filter-' + name);
            const rows = () => { app.renderHistory(); return [...document.querySelectorAll('#view-history tr[data-history-id]')].map(r => r.dataset.historyId).sort(); };
            field('period').value = 'all'; field('machine').value = '0'; const machine = rows();
            field('machine').value = ''; field('line').value = '2'; const line = rows();
            const parts = app.getMachinePartHistories(new Set(['0'])).map(h => h.id).sort();
            return { machine, line, parts };
        });
        assert.deepEqual(result, { machine: ['moved', 'unique'], line: ['unique'], parts: ['moved', 'unique'] });
    });

    await t.test('editing a cycle previews and preserves an early completed occurrence across reloads and later edits', async () => {
        await seed({ tasks: [task, { ...task, machineId: 'other' }], history: [
            { ...history, id: 'early', isSudden: false, taskId: 'weekly', scheduledDate: week, scheduledPeriodDays: 7 },
            { ...history, id: 'different', machineId: 'other', isSudden: false, taskId: 'weekly', scheduledDate: threeWeeks }
        ] });
        const preview = await run(async () => {
            app.openMachineModal('m');
            const row = document.querySelector('#f-tasks-container .task-row');
            const input = row.querySelector('.t-period'); input.value = '14'; input.dispatchEvent(new Event('input', { bubbles: true }));
            const note = row.querySelector('.task-cycle-retained');
            const result = [!note.hidden, note.textContent];
            await app.saveModalData('machine');
            return result;
        });
        assert.equal(preview[0], true); assert.ok(preview[1].includes(week)); assert.ok(!preview[1].includes(threeWeeks));
        await reloadApp(page, 'retained early completion');
        const persisted = await run(async ([now, due, next, end]) => {
            const task = () => app.findScheduledTask('weekly', 'm');
            const dates = app.getTaskScheduledDatesBetween(task(), now, end);
            const done = app.findScheduledTaskCompletion(task(), due)?.id;
            const cycle = app.getScheduledTaskOccurrencePeriodDays(task(), due);
            const nextDone = app.isScheduledTaskOccurrenceDone(task(), next);
            app.openMachineModal('m'); const input = document.querySelector('#f-tasks-container .t-period');
            input.value = '28'; input.dispatchEvent(new Event('input', { bubbles: true })); await app.saveModalData('machine');
            const report = store.activeData.history.find(h => h.id === 'early');
            return { dates, done, cycle, nextDone, kept: app.isScheduledTaskOccurrenceDate(task(), due), recorded: [report.date, report.scheduledDate] };
        }, days);
        assert.deepEqual(persisted, { dates: [today, week, fortnight], done: 'early', cycle: 7, nextDone: false, kept: true, recorded: [today, week] });
    });

    await t.test('dropping onto an earlier pending occurrence shows its date and leaves the cycle intact', async () => {
        await seed({ tasks: [task] });
        const result = await run(async ([now, target, source, later, end]) => {
            app.switchView('calendar');
            const current = () => app.findScheduledTask('weekly', 'm');
            const before = JSON.stringify(current()), warnings = [], prompts = [];
            const toast = app.showToast, confirm = window.confirm;
            try {
                app.showToast = message => warnings.push(message);
                window.confirm = message => { prompts.push(message); return false; };
                await app.handleTaskDrop('weekly', source, target, 'm');
                const firstPrompts = prompts.length;
                await app.handleTaskDrop('weekly', source, later, 'm');
                return { unchanged: JSON.stringify(current()) === before, dates: app.getTaskScheduledDatesBetween(current(), now, end),
                    firstPrompts, warning: warnings[0], forward: prompts[0] };
            } finally { app.showToast = toast; window.confirm = confirm; }
        }, days);
        assert.equal(result.unchanged, true); assert.deepEqual(result.dates, [today, week, fortnight, threeWeeks, month]);
        assert.equal(result.firstPrompts, 0); assert.ok(result.warning.includes(week) && result.warning.includes('未完了予定'));
        assert.ok(result.forward.includes(threeWeeks) && result.forward.includes('未完了予定'));
    });
});

test('maintenance ledger: master prices, substitute retention, fractional usage and dashboard record links', { timeout: 120000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);

    await t.test('planned downtime conversion confirms the affected date and reconciles the calendar, ranking and CSV', async () => {
        const date = await run(() => app.getLocalDateString());
        await seed({ tasks: [{ id: 'weekly', machineId: 'm', content: '軸受点検', startDate: date, periodDays: 7 }] });
        const result = await run(async date => {
            const field = id => document.getElementById(id);
            app.openCompletionForm('weekly', date);
            field('c-workers').value = '佐藤';
            field('c-category').value = 'machine';
            field('c-work-time').value = '35';
            await app.saveModalData('complete');
            const record = store.activeData.history[0], task = store.activeData.tasks[0];
            app.openHistoryEditForm(record.id);
            field('e-is-dokatei').click();
            const notice = field('e-stop-schedule-notice');
            const preview = notice.getBoundingClientRect().height > 0 && field('e-task-id').disabled;
            const previousConfirm = window.confirm;
            let prompt, afterCancel;
            try {
                window.confirm = message => { prompt = message; return false; };
                await app.saveModalData('edit-history');
                afterCancel = app.findScheduledTaskCompletion(task, date)?.id === record.id && !record.isDokatei;
                window.confirm = () => true;
                await app.saveModalData('edit-history');
            } finally { window.confirm = previousConfirm; }
            const saved = store.activeData.history[0];
            const reopened = !app.isScheduledTaskOccurrenceDone(task, date);
            app.switchView('dashboard');
            const ranked = document.querySelector('[data-dashboard-card="worst"] .dashboard-rank-row')?.dataset.historyId === record.id;
            app.switchView('history'); app.clearCurrentViewSearchAndFilters();
            field('hist-filter-period').value = 'all'; field('hist-filter-type').value = 'dokatei'; app.renderHistory();
            const badge = document.querySelector('#view-history tr[data-history-id] .badge')?.textContent;
            const download = app.downloadCSV;
            let csv;
            try { app.downloadCSV = (_, value) => { csv = value; }; app.exportHistoryAsCSV(); }
            finally { app.downloadCSV = download; }
            const row = app.parseCSV(csv)[1];
            return { preview, prompt, afterCancel, reopened, ranked, badge, csvType: row[4], csvTask: row[15],
                detached: !saved.taskId && !saved.scheduledDate && saved.isSudden && !saved.isSingleMaintenance,
                historyCount: store.activeData.history.length };
        }, date);
        assert.match(result.prompt, /軸受点検.*予定日/);
        assert.ok(result.prompt.includes(date));
        assert.match(result.prompt, /未完了/);
        const { prompt, ...outcome } = result;
        assert.deepEqual(outcome, { preview: true, afterCancel: true, reopened: true, ranked: true, badge: 'ドカ停',
            csvType: 'ドカ停', csvTask: '', detached: true, historyCount: 1 });
        await reloadApp(page, 'saved downtime conversion');
        assert.equal(await run(() => app.getHistoryTypeKey(store.activeData.history[0])), 'dokatei');
    });

    await t.test('retired parts stay out of new work and stock issues while historical reports can still be corrected', async () => {
        const seal = { name: '旧シール', model: 's1', unit: '個', price: 100 };
        const previous = { id: 'use', machineId: 'm', date: '2026-11-20', category: 'machine', machineCategory: '搬送',
            lineNo: '2', isSudden: true, workers: ['佐藤'], workTime: 10, errorContent: '部品交換', replacedParts: [{ ...seal, count: 2 }] };
        await seed({ partsMaster: [{ ...seal, stock: 8, seeds: [{ name: '旧パッキン', model: 's1' }] }],
            history: [previous, { ...previous, id: 'other', replacedParts: [{ name: '履歴品', model: 'l1', count: 1, unit: '個' }] }],
            partStockMovements: [{ id: 'out', partName: seal.name, partModel: seal.model, delta: -2, quantity: 2, unit: '個',
                before: 10, after: 8, source: 'maintenance', sourceId: 'use' }] });
        const result = await run(async () => {
            const field = id => document.getElementById(id);
            const confirm = window.confirm;
            try { window.confirm = () => true; app.archivePart('旧シール', 's1'); } finally { window.confirm = confirm; }
            await store.waitForSaveQueueIdle();
            app.openSuddenRecordModal();
            field('s-machine-id').value = 'm'; app.onSuddenMachineChange('m');
            field('s-content').value = '追加出庫'; field('s-category').value = 'machine';
            field('s-workers').value = '佐藤'; field('s-work-time').value = '10';
            app.addPartRow(null, true);
            const row = document.querySelector('#s-parts-container .part-row');
            const search = row.querySelector('.p-master-search');
            search.value = '旧シール'; search.dispatchEvent(new Event('input', { bubbles: true }));
            const candidates = row.querySelectorAll('.part-master-result').length;
            row.querySelector('.p-name').value = '旧パッキン';
            row.querySelector('.p-model').value = 'Ｓ１';
            row.querySelector('.p-count').value = '1';
            await app.saveModalData('sudden');
            const blocked = document.querySelector('.edit-save-error')?.textContent.includes('廃止済み');
            const unchanged = store.getPartMaster('旧シール', 's1').stock === 8 && store.activeData.history.length === 2;
            app.closeModal();
            app.openHistoryEditForm('use');
            const quantity = document.querySelector('#s-parts-container .p-count');
            quantity.value = '3'; await app.saveModalData('edit-history');
            const increaseBlocked = store.activeData.history.find(r => r.id === 'use').replacedParts[0].count === 2;
            quantity.value = '1'; field('e-notes').value = '使用数を訂正'; await app.saveModalData('edit-history');
            return { candidates, blocked, unchanged, increaseBlocked, stock: store.getPartMaster('旧シール', 's1').stock,
                notes: store.activeData.history.find(r => r.id === 'use').notes };
        });
        assert.deepEqual(result, { candidates: 0, blocked: true, unchanged: true, increaseBlocked: true, stock: 9, notes: '使用数を訂正' });
        const beforeReload = await run(async () => {
            app.togglePartArchive('旧シール', 's1');
            const restored = app.collectPartSearchEntries().some(e => e.part.name === '旧シール');
            app.togglePartArchive('旧シール', 's1');
            const confirm = window.confirm, prompt = window.prompt;
            try {
                window.confirm = () => true; window.prompt = () => '実行';
                await app.hardDeletePart('旧シール', 's1');
            } finally { window.confirm = confirm; window.prompt = prompt; }
            return restored;
        });
        assert.ok(beforeReload);
        await reloadApp(page, 'retired part identities');
        const persisted = await run(async () => {
            app.switchView('analysis'); document.getElementById('analysis-filter-period').value = 'all'; app.setAnalysisMode('parts');
            await app.renderAnalysis();
            const cards = [...document.querySelectorAll('#view-analysis h4[title]')].map(el => el.title);
            const part = store.activeData.history.find(r => r.id === 'use').replacedParts[0];
            app.upsertImportedPartMasters([part]);
            return { cards, old: part.name, deleted: !store.getPartMaster('旧シール', 's1'), alias: store.isPartRetired('旧パッキン', 'S1') };
        });
        assert.deepEqual(persisted, { cards: ['履歴品'], old: '旧シール', deleted: true, alias: true });
    });

    await t.test('search matches the displayed single and periodic types in history and unified search', async () => {
        const common = { machineId: 'm', date: '2026-11-20', isSudden: false };
        await seed({ history: [
            { ...common, id: 'one', historyType: 'singleMaintenance', taskContent: '軸受点検' },
            { ...common, id: 'weekly', historyType: 'periodic', taskContent: 'ベルト確認' }
        ] });
        const matches = await run(() => {
            app.switchView('history'); app.clearCurrentViewSearchAndFilters();
            document.getElementById('hist-filter-period').value = 'all';
            return ['単発', '定期'].map(query => {
                app.renderHistory(query);
                const ids = [...document.querySelectorAll('#view-history tr[data-history-id]')].map(tr => tr.dataset.historyId);
                const unified = app.collectUnifiedSearchResults(query, 'all').filter(row => row.type === 'history').map(row => row.resultKey);
                return { ids, unified };
            });
        });
        assert.deepEqual(matches, [{ ids: ['one'], unified: ['history:one'] }, { ids: ['weekly'], unified: ['history:weekly'] }]);
    });

    await t.test('reusing a planned work title matches the preview, respects existing text and supports undo', async () => {
        await seed({ tasks: [{ id: 'task', machineId: 'm', content: '現在の作業名' }], history: [
            { id: 'old', machineId: 'm', date: '2026-11-20', taskId: 'task', taskContent: '給油ノズル清掃', isSudden: false },
            { id: 'legacy', machineId: 'm', date: '2026-11-19', taskId: 'task', isSudden: false }
        ] });
        const result = await run(() => {
            const field = id => document.getElementById(id);
            app.openSuddenRecordModal();
            field('s-machine-id').value = 'm'; field('s-machine-id').dispatchEvent(new Event('change', { bubbles: true }));
            const panel = document.querySelector('.record-reuse');
            for (const check of panel.querySelectorAll('[data-reuse-field]')) check.checked = check.dataset.reuseField === 'content';
            const choose = id => { field('record-reuse-select').value = id; field('record-reuse-select').dispatchEvent(new Event('change', { bubbles: true })); };
            const apply = panel.querySelector('button');
            choose('old');
            const preview = panel.querySelector('.record-reuse-preview').textContent;
            apply.click();
            const title = field('s-content').value;
            panel.querySelector('.record-reuse-undo').click();
            const undone = field('s-content').value;
            choose('legacy'); apply.click();
            const legacy = field('s-content').value;
            choose('old'); apply.click();
            return { preview, title, undone, legacy, kept: field('s-content').value, disabled: apply.disabled };
        });
        assert.match(result.preview, /空欄 → 給油ノズル清掃/);
        assert.equal(result.title, '給油ノズル清掃');
        assert.equal(result.undone, '');
        assert.equal(result.legacy, '現在の作業名');
        assert.equal(result.kept, result.legacy);
        assert.ok(result.disabled);
    });

    await t.test('following the master price survives a draft and saves the selected model price', async () => {
        await seed({ partsMaster: [
            { name: 'シール', model: 'a', price: 100, stock: 10, unit: '個' },
            { name: 'シール', model: 'b', price: 500, stock: 10, unit: '個' }
        ] });
        const changed = await run(async () => {
            app.openSuddenRecordModal();
            await Promise.resolve();
            document.getElementById('s-machine-id').value = 'm';
            app.onSuddenMachineChange('m');
            for (const [key, value] of Object.entries({ content: '駆動部交換', workers: '佐藤', 'work-time': '15', category: 'machine' })) {
                document.getElementById('s-' + key).value = value;
            }
            app.addPartRow({ name: 'シール', model: 'a', count: 2 }, true);
            app.addPartRow({ name: 'シール', model: 'a', count: 1, price: 0 }, true);
            const row = document.querySelector('#s-parts-container .part-row');
            const price = row.querySelector('.p-price'), model = row.querySelector('.p-model');
            price.value = '30';
            price.dispatchEvent(new Event('input', { bubbles: true }));
            row.querySelector('.part-use-master-price').click();
            const reset = price.value;
            model.value = 'b';
            model.dispatchEvent(new Event('input', { bubbles: true }));
            const next = price.value;
            model.value = 'a';
            model.dispatchEvent(new Event('input', { bubbles: true }));
            app.requestCloseModal();
            return [reset, next];
        });
        assert.deepEqual(changed, ['100', '500']);
        await reloadApp(page, 'master price draft');
        const saved = await run(async () => {
            await Promise.all([maintenanceLazyFeatures.loadNotebook(), maintenanceLazyFeatures.loadPhotos()]);
            app.openSuddenRecordModal();
            await Promise.resolve();
            [...document.querySelectorAll('.edit-safety-note button')].find(b => b.textContent === '下書きを復元').click();
            for (const input of document.querySelectorAll('#s-parts-container .p-model')) {
                input.value = 'b';
                input.dispatchEvent(new Event('input', { bubbles: true }));
            }
            await app.saveModalData('sudden');
            const record = store.activeData.history.find(h => h.errorContent === '駆動部交換');
            return { items: record.replacedParts.map(p => [p.model, p.count, p.price]), cost: app.calculateHistoryPartCost(record) };
        });
        assert.deepEqual(saved, { items: [['b', 2, 500], ['b', 1, 0]], cost: 1000 });
    });

    await t.test('undo keeps a newly imported substitute in use and removes the unused imported part', async () => {
        await seed({ partsMaster: [{ name: 'ベルト', model: 'a1', price: 100, stock: 0, unit: '個' }] });
        await run(async () => {
            const parts = ['b2', 'c3'].map(model => ({ name: 'ベルト', model, count: 1, price: 300, unit: '個' }));
            const csv = '日付,機械名,型式,ライン,作業内容,対応種別,交換部品データ\n'
                + [app.getLocalDateString(), '試験機', 'X1', '2', '交換', '突発', app.csvEscape(JSON.stringify({ version: 1, parts }))].join(',');
            app.openHistoryImportModal();
            const transfer = new DataTransfer();
            transfer.items.add(new File([csv], 'parts.csv'));
            document.getElementById('hist-csv-upload').files = transfer.files;
            const previousConfirm = window.confirm;
            try {
                window.confirm = () => true;
                await app.processHistoryImportCSV();
            } finally { window.confirm = previousConfirm; }
            app.openSubstituteModal('ベルト', 'a1');
            document.getElementById('sub-new-model').value = 'b2';
            await app.saveModalData('substitute');
        });
        const beforeUndo = await run(() => store.activeData.partsMaster.map(p => p.model).sort());
        assert.deepEqual(beforeUndo, ['a1', 'b2', 'c3']);
        await reloadApp(page, 'import and substitute saved');
        await run(async () => {
            app.openHistoryImportModal();
            app.openHistoryImportUndo(store.activeData.historyImportLogs[0].id);
            await document.getElementById('history-import-undo-save').onclick();
        });
        await reloadApp(page, 'substitute after import undo');
        const result = await run(() => ({
            masters: store.activeData.partsMaster.map(p => p.model).sort(),
            target: store.getPartUsageMaster('ベルト', 'a1')?.model,
            price: store.getPartMaster('ベルト', 'b2')?.price,
            history: store.activeData.history.length,
            cancelled: store.activeData.historyImportLogs[0].cancelledRecordIds.length
        }));
        assert.deepEqual(result, { masters: ['a1', 'b2'], target: 'b2', price: 300, history: 0, cancelled: 1 });
    });

    await t.test('part detail shows the measured quantities for current and legacy units', async () => {
        const part = { name: 'グリス', model: 'g1', unit: 'g', price: 10 };
        const usages = [{ qty: 0.25, unit: 'kg' }, { qty: 2.5 }, { count: 0.25 }, { count: 0.0005 }];
        await seed({ partsMaster: [part], history: usages.map((usage, i) => ({
            id: 'use-' + i, machineId: 'm', date: '2026-11-0' + (i + 1), isSudden: true, replacedParts: [{ ...part, ...usage }]
        })) });
        const quantities = await run(() => {
            app.openPartMasterModal('グリス', 'g1');
            const table = [...document.querySelectorAll('#part-master-form table')].find(t => t.tHead?.rows[0].cells[2]?.textContent === '数量');
            return [...table.tBodies[0].rows].map(row => row.cells[2].textContent.trim());
        });
        assert.deepEqual(quantities, ['0.0005 g', '0.25 g', '2.5 g', '250 g']);
    });

    await t.test('each downtime ranking entry opens its own record across history filters', async () => {
        const previousMonth = await run(() => {
            const date = new Date();
            date.setDate(15);
            date.setMonth(date.getMonth() - 1);
            return app.getLocalDateString(date);
        });
        const record = { date: previousMonth, machineId: 'm', isSudden: true, isDokatei: true, workers: ['佐藤'], category: 'machine' };
        await seed({ history: [
            { ...record, id: 'short', errorContent: '短時間の停止', workTime: 30 },
            { ...record, id: 101, errorContent: '長時間の停止', workTime: 120 },
            { ...record, id: 'other', errorContent: '同日の別件', isDokatei: false, workTime: 20 }
        ] });
        const opened = await run(() => {
            app.switchView('history');
            const historyPeriod = document.getElementById('hist-filter-period');
            historyPeriod.value = 'this_month';
            app.renderHistory();
            app.switchView('dashboard');
            const records = [...document.querySelectorAll('[data-dashboard-card="worst"] button.dashboard-rank-row')].map(button => {
                button.click();
                const details = [document.getElementById('e-h-id').value, document.getElementById('e-symptom').value];
                app.requestCloseModal();
                return details;
            });
            return { records, period: historyPeriod.value, view: app.currentView };
        });
        assert.deepEqual(opened, { records: [['101', '長時間の停止'], ['short', '短時間の停止']], period: 'this_month', view: 'dashboard' });
    });
});

test('maintenance ledger: stock card edits, completed move targets, partial part rows and retired equipment costs', { timeout: 120000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);
    const seal = { name: 'オイルシール', model: 's1', price: 100, unit: '個' };
    const record = { machineId: 'm', date: '2026-11-16', isSudden: true, errorContent: '確認', notes: '処置済み',
        cause: '摩耗', workTime: 30, workers: ['佐藤'], lineNo: '2', category: 'machine', machineCategory: '搬送' };

    await t.test('saving remarks after undoing a deletion keeps the restored issue and an explicit conflicting balance is rejected', async () => {
        await seed({ partsMaster: [{ ...seal, stock: 8 }], history: [{ ...record, id: 'use', stockTracking: 'ledger', replacedParts: [{ ...seal, count: 2 }] }],
            partStockMovements: [{ partName: seal.name, partModel: seal.model, delta: -2, unit: '個', before: 10, after: 8, source: 'maintenance', sourceId: 'use' }] });
        await run(async () => {
            window.confirm = () => true;
            await app.deleteHistoryEntry('use');
            app.openPartMasterModal('オイルシール', 's1');
            document.getElementById('pm-remarks').value = '棚の右側';
            document.querySelector('.history-delete-undo-toast button').click();
        });
        await page.waitFor("store.activeData.history.some(h => h.id === 'use') && !document.querySelector('.history-delete-undo-toast')", 'history deletion reversed');
        const result = await run(async () => {
            const card = () => store.getPartMaster('オイルシール', 's1');
            const openedAt = document.getElementById('pm-stock').value;
            await app.saveModalData('part-master');
            return { openedAt, stock: card().stock, remarks: card().remarks, deltas: store.activeData.partStockMovements.map(x => x.delta) };
        });
        assert.deepEqual(result, { openedAt: '10', stock: 8, remarks: '棚の右側', deltas: [-2, 2, -2] });
        await reloadApp(page, 'updated stock card');
        const conflict = await run(async () => {
            const card = () => store.getPartMaster('オイルシール', 's1');
            app.openPartMasterModal('オイルシール', 's1');
            document.getElementById('pm-stock').value = '12';
            await store.runAtomicSaveBatch(() => store.adjustStock('オイルシール', 's1', -1));
            await app.saveModalData('part-master');
            const denied = [card().stock, document.getElementById('pm-stock').value, document.querySelector('.edit-save-error')?.textContent];
            app.closeModal();
            app.openPartMasterModal('オイルシール', 's1');
            document.getElementById('pm-stock').value = '12';
            await app.saveModalData('part-master');
            return { denied, final: card().stock, deltas: store.activeData.partStockMovements.map(x => x.delta) };
        });
        assert.deepEqual(conflict.denied.slice(0, 2), [7, '12']);
        assert.match(conflict.denied[2], /最新の在庫は 7/);
        assert.deepEqual([conflict.final, conflict.deltas], [12, [-2, 2, -2, -1, 5]]);
    });

    await t.test('dropping on a completed occurrence keeps the original pending and a different target remains usable', async () => {
        const task = { id: 'weekly', machineId: 'm', content: '給油点検', startDate: '2026-11-02', periodDays: 7 };
        await seed({ tasks: [task], history: [{ ...record, id: 'done', taskId: 'weekly', taskContent: task.content,
            isSudden: false, date: '2026-11-17', scheduledDate: '2026-11-16' }] });
        const outcome = await run(async () => {
            let confirmations = 0;
            const confirm = window.confirm;
            try {
                window.confirm = () => { confirmations++; return true; };
                app.switchView('calendar');
                app.currentDate = new Date(2026, 10, 1);
                await app.renderCalendar();
                const cell = n => document.querySelectorAll('#calendar-days .day-cell:not(.empty)')[n - 1];
                const drag = async target => {
                    const badge = [...cell(9).querySelectorAll('.event-badge')].find(b => b.draggable && b.textContent.includes('給油点検'));
                    const transfer = new DataTransfer();
                    badge.dispatchEvent(new DragEvent('dragstart', { bubbles: true, dataTransfer: transfer }));
                    cell(target).dispatchEvent(new DragEvent('drop', { bubbles: true, dataTransfer: transfer }));
                    await store.waitForSaveQueueIdle();
                    while (app._calendarMoveSaving) await new Promise(resolve => setTimeout(resolve, 10));
                };
                const current = () => store.activeData.tasks[0];
                await drag(16);
                const blocked = {
                    confirmations, original: app.isScheduledTaskOccurrenceDate(current(), '2026-11-09'),
                    pending: !app.isScheduledTaskOccurrenceDone(current(), '2026-11-09', undefined, null),
                    completed: app.isScheduledTaskOccurrenceDone(current(), '2026-11-16', undefined, null),
                    warning: document.getElementById('toast-container').textContent
                };
                await drag(10);
                return { blocked, confirmations, newDate: current().startDate, history: store.activeData.history.length };
            } finally { window.confirm = confirm; }
        });
        assert.equal(outcome.blocked.confirmations, 0);
        assert.ok(outcome.blocked.original && outcome.blocked.pending && outcome.blocked.completed);
        assert.match(outcome.blocked.warning, /2026-11-16.*給油点検.*完了記録.*別の移動先/);
        assert.deepEqual([outcome.confirmations, outcome.newDate, outcome.history], [1, '2026-11-10', 1]);
    });

    await t.test('new reports, completions and history edits flag partial rows and accept corrections, blank rows and explicit zero', async () => {
        const task = { id: 'inspection', machineId: 'm', content: '給油点検', startDate: '2026-11-16', periodDays: 7 };
        await seed({ tasks: [task], partsMaster: [{ ...seal, stock: 10 }] });
        const reports = await run(async () => {
            const field = id => document.getElementById(id);
            const rows = () => [...document.querySelectorAll('#s-parts-container .part-row')];
            const input = (row, selector, value) => {
                const node = row.querySelector(selector);
                node.value = value;
                node.dispatchEvent(new Event('input', { bubbles: true }));
            };
            const stock = () => store.getPartMaster('オイルシール', 's1').stock;
            const snapshot = () => [stock(), store.activeData.history.length, store.activeData.partStockMovements.length];
            app.openSuddenRecordModal();
            field('s-machine-id').value = 'm'; app.onSuddenMachineChange('m');
            field('s-content').value = 'シール交換'; field('s-category').value = 'machine';
            field('s-workers').value = '佐藤'; field('s-work-time').value = '15';
            app.addPartRow({ name: 'オイルシール', model: 's1' }, true);
            app.addPartRow({ model: 'b2', count: 2 }, true);
            app.addPartRow(null, true);
            const [first, partial] = rows();
            await app.saveModalData('sudden');
            const rejected = {
                state: snapshot(), focus: document.activeElement === first.querySelector('.p-count'),
                errors: rows().map(row => row.querySelector('.part-row-error').textContent),
                visible: first.querySelector('.part-row-error').checkVisibility()
            };
            input(first, '.p-count', '1.5');
            partial.remove();
            await app.saveModalData('sudden');
            const saved = store.activeData.history[0];
            const afterReport = [saved.replacedParts.length, saved.replacedParts[0].count, stock()];

            app.openCompletionForm('inspection', '2026-11-16');
            field('c-workers').value = '佐藤'; field('c-category').value = 'machine'; field('c-work-time').value = '10';
            app.addPartRow({ model: 's1', count: 2 }, true);
            await app.saveModalData('complete');
            const afterIncomplete = snapshot();
            input(rows()[0], '.p-name', 'オイルシール');
            await app.saveModalData('complete');
            const afterCompletion = snapshot();

            app.openHistoryEditForm(saved.id);
            input(rows()[0], '.p-count', '');
            await app.saveModalData('edit-history');
            const afterIncompleteEdit = snapshot();
            input(rows()[0], '.p-count', '0');
            await app.saveModalData('edit-history');
            const edited = store.activeData.history.find(h => h.id === saved.id);
            return { rejected, afterReport, afterIncomplete, afterCompletion, afterIncompleteEdit, editedQuantity: edited.replacedParts[0].count, final: snapshot() };
        });
        assert.deepEqual(reports.rejected.state, [10, 0, 0]);
        assert.ok(reports.rejected.focus && reports.rejected.visible);
        assert.deepEqual(reports.rejected.errors, ['数量を入力してください。', '部品名を入力してください。', '']);
        assert.deepEqual(reports.afterReport, [1, 1.5, 8.5]);
        assert.deepEqual(reports.afterIncomplete, [8.5, 1, 1]);
        assert.deepEqual(reports.afterCompletion, [6.5, 2, 2]);
        assert.deepEqual(reports.afterIncompleteEdit, reports.afterCompletion);
        assert.deepEqual([reports.editedQuantity, reports.final], [0, [8, 2, 3]]);
    });

    await t.test('retired equipment retains separate named costs after reload and diagnostics still flag unresolved references', async () => {
        const machines = [{ id: 'p1', name: '搬送ポンプ', model: 'P<1>' }, { id: 'p2', name: '冷却ポンプ', model: 'P&2' }];
        await seed({ machines: machines.map(m => ({ ...m, lineNo: '2', category: '搬送' })), history: [
            { ...record, id: 'a', machineId: 'p1', workTime: 30 }, { ...record, id: 'b', machineId: 'p2', workTime: 60 },
            { ...record, id: 'legacy', machineId: 'p3', machineName: '旧式ポンプ', machineModel: '', workTime: 0 },
            { ...record, id: 'orphan', machineId: 'missing', workTime: 0 }
        ] });
        await run(async machines => {
            window.confirm = () => true; window.prompt = () => '実行';
            for (const machine of machines) {
                app.deleteMachine(machine.id); await store.waitForSaveQueueIdle();
                await app.hardDeleteMachine(machine.id, machine.name);
            }
        }, machines);
        await reloadApp(page, 'retired machines and their saved names');
        await run(() => {
            app.switchView('analysis');
            document.getElementById('analysis-filter-period').value = 'all';
            app.setAnalysisMode('machines');
        });
        await page.waitFor("Chart.getChart(document.getElementById('cost-ranking-chart'))?.data.labels.some(label => label[0] === '搬送')", 'category cost chart');
        const result = await run(async () => {
            const chart = Chart.getChart(document.getElementById('cost-ranking-chart'));
            const index = chart.data.labels.findIndex(label => label[0] === '搬送');
            chart.options.onClick(null, [{ index }]);
            await app.renderAnalysis();
            const costs = [...document.querySelectorAll('#analysis-container tbody tr')].map(row =>
                [row.cells[0].children[0].textContent, row.cells[0].children[1].textContent, row.cells[1].textContent]);
            const broken = app.getBrokenDataReport();
            const missing = app.getHistoryQualityChecks().find(check => check.key === 'missingMachine').items.map(item => item.id);
            return { costs, missing, broken: broken.missingMachineHistories, ids: store.activeData.history.slice(0, 2).map(h => h.retiredMachineId) };
        });
        assert.deepEqual(result.costs.slice(0, 2), [['冷却ポンプ', 'P&2', '¥3,500'], ['搬送ポンプ', 'P<1>', '¥1,750']]);
        assert.ok(result.costs.some(([name]) => name === '旧式ポンプ'));
        assert.deepEqual(result.broken, ['orphan']);
        assert.deepEqual(result.missing, ['orphan']);
        assert.deepEqual(result.ids, ['p1', 'p2']);
    });
});

test('maintenance ledger: filtered notebook deletion, stock consumption, quality checks and history neighbors', { timeout: 120000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);
    const date = '2026-11-16';
    const record = { machineId: 'm', date, isSudden: true, errorContent: '確認', notes: '処置済み',
        workers: ['佐藤'], workTime: 15, machineCategory: '搬送', lineNo: '2', replacedParts: [] };

    await t.test('bulk delete counts only visible rows and undo restores their order among surviving rows', async () => {
        const row = (id, options = {}) => ({ id, text: id, html: id, group: '未設定', tag: '通常', ...options });
        await seed({ shiftNotebooks: { [date]: {
            early: { rows: [row('first', { important: true }), row('second', { important: true }), row('normal'),
                row('checked', { important: true, hidden: true }), row('parent', { important: true }),
                row('reply', { important: true, replyTo: 'parent' })] },
            late: { rows: [row('late-only')] }, sharedRows: [row('shared', { group: '貫通表示' })]
        } } });
        const result = await run(async day => {
            app.openShiftNotebookModal(day, 'early');
            app.clearShiftNotebookRowFilters();
            const field = id => document.getElementById(id);
            const rows = () => [...field('shift-notebook-rows').querySelectorAll('.shift-notebook-row')];
            const find = id => rows().find(el => el.dataset.shiftRowId === id);
            const visible = () => rows().filter(el => el.checkVisibility()).map(el => el.dataset.shiftRowId);
            find('parent').querySelector('.shift-row-reply-toggle').click();
            field('shift-important-only-btn').click();
            field('shift-hide-checked-btn').click();
            const before = rows().map(el => el.dataset.shiftRowId);
            const shown = visible();
            const messages = [];
            let approve = false;
            const confirm = window.confirm;
            try {
                window.confirm = message => { messages.push(message); return approve; };
                const remove = () => document.querySelector('.shift-clear-all-rows-btn').click();
                remove();
                const cancelled = rows().map(el => el.dataset.shiftRowId);
                approve = true;
                remove();
                await store.waitForSaveQueueIdle();
                const remaining = store.activeData.shiftNotebooks[day].early.rows.map(r => r.id);
                const replyStandsAlone = !find('reply').classList.contains('shift-reply-row');
                app.clearShiftNotebookRowFilters();
                const editor = find('normal').querySelector('.shift-note-text');
                editor.textContent = '追記済み';
                editor.dispatchEvent(new Event('input', { bubbles: true }));
                document.querySelector('.shift-notebook-undo-toast button').click();
                await store.waitForSaveQueueIdle();
                const restored = rows().map(el => el.dataset.shiftRowId);
                const keptEdit = store.activeData.shiftNotebooks[day].early.rows.find(r => r.id === 'normal').text;
                const replyReattached = find('reply').classList.contains('shift-reply-row');
                field('shift-important-only-btn').click();
                field('shift-hide-checked-btn').click();
                const restoredVisible = visible();
                remove();
                await store.waitForSaveQueueIdle();
                return { before, shown, cancelled, messages, remaining, restored, keptEdit, restoredVisible, replyStandsAlone, replyReattached };
            } finally { window.confirm = confirm; }
        }, date);
        assert.deepEqual(result.shown, ['first', 'second', 'parent']);
        assert.deepEqual(result.cancelled, result.before);
        assert.deepEqual(result.remaining, ['normal', 'checked', 'reply']);
        assert.deepEqual(result.restored, result.before);
        assert.deepEqual(result.restoredVisible, result.shown);
        assert.ok(result.replyStandsAlone && result.replyReattached);
        assert.equal(result.keptEdit, '追記済み');
        assert.deepEqual(result.messages, Array(3).fill('現在表示中の3行を全て削除します。よろしいですか？'));
        await reloadApp(page, 'filtered notebook deletion persisted');
        const persisted = await run(async day => {
            await app.openShiftNotebookModal(day, 'late');
            let prompts = 0;
            const confirm = window.confirm;
            try {
                window.confirm = () => { prompts++; return true; };
                document.querySelector('.shift-clear-all-rows-btn').click();
                const data = store.activeData.shiftNotebooks[day];
                return { prompts, early: data.early.rows.map(r => r.id), late: data.late.rows.map(r => r.id), shared: data.sharedRows.map(r => r.id) };
            } finally { window.confirm = confirm; }
        }, date);
        assert.deepEqual(persisted, { prompts: 0, early: ['normal', 'checked', 'reply'], late: ['late-only'], shared: ['shared'] });
    });

    await t.test('all-history stock alerts and part cards share alias, unit and consumption-period calculations', async () => {
        const master = (name, model, unit, seeds = []) => ({ name, model, unit, seeds, stock: 1, minStock: 3 });
        const seal = { name: 'パッキン', model: '旧1' };
        const grease = { name: '旧グリス', model: '旧2' };
        const spare = { name: '予備部品', model: 'B' };
        await seed({ partsMaster: [master('オイルシール', 'S1', '個', [seal]), master('グリス', 'G1', 'g', [grease]), master(spare.name, spare.model, '個')],
            history: [
                { ...record, id: 'first-use', date: '2026-10-01', replacedParts: [{ ...seal, qty: 2 }, { ...grease, count: 0.25, unit: 'kg' }, { ...spare, count: 1 }] },
                { ...record, id: 'second-use', date: '2026-10-11', replacedParts: [{ ...seal, count: 3 }, { ...grease, count: 750, unit: 'g' }] },
                { ...record, id: 'guide', date: '2026-10-20', isManualGuide: true, replacedParts: [{ ...seal, count: 90 }] }
            ] });
        const result = await run(() => {
            app.switchView('dashboard');
            const metrics = (el, label) => [...el.querySelectorAll('div')].find(d => d.textContent === label).nextElementSibling;
            const alerts = [...document.querySelectorAll('[data-dashboard-card="stock"] .hover-shadow')]
                .map(el => metrics(el, '消費サイクル').innerText);
            app.switchView('analysis');
            document.getElementById('analysis-filter-period').value = 'all';
            app.setAnalysisMode('parts');
            const cards = {};
            for (const card of document.querySelectorAll('#analysis-container .card')) {
                const total = metrics(card, '合計使用数 / 消費ペース');
                cards[card.querySelector('h4').textContent.trim()] = [total.innerText, total.nextElementSibling.innerText];
            }
            return { alerts, cards };
        });
        assert.deepEqual(result.alerts, ['約 2.0 日 / 1個', '約 10.0 日 / 1000g', '計測中']);
        assert.deepEqual(result.cards['オイルシール'], ['5 個', '( 約 2.0 日 / 1個 )']);
        assert.deepEqual(result.cards['グリス'], ['1,000 g', '( 約 10.0 日 / 1000g )']);
        assert.deepEqual(result.cards['予備部品'], ['1 個', '( 計測中 )']);
    });

    await t.test('quality checks recognize legacy workers, blanks, leap days and impossible dates', async () => {
        await seed({ history: [
            { ...record, id: 'joined', errorContent: '旧形式', date: '2024-02-29', workers: '田中、佐藤' },
            { ...record, id: 'blank', errorContent: '空白のみ', workers: ['　', '、／ '] },
            { ...record, id: 'bad-day', errorContent: '2月30日', date: '2026-02-30' },
            { ...record, id: 'bad-leap', errorContent: '平年の2月29日', date: '2026-02-29' },
            { ...record, id: 'missing', errorContent: '日付なし', date: '' }
        ] });
        const result = await run(() => {
            app.openHistoryQualityCheck();
            const titles = label => {
                const card = [...document.querySelectorAll('.history-quality-card')].find(el => el.querySelector('header b').textContent === label);
                return [...card.querySelectorAll('.history-quality-item span')].map(el => el.textContent);
            };
            return { workers: titles('作業者未入力'), dates: titles('日付不正・未入力') };
        });
        assert.deepEqual(result, { workers: ['空白のみ'], dates: ['2月30日', '平年の2月29日', '日付なし'] });
    });

    await t.test('previous and next visit each equipment record once in both directions, including tied and missing times', async () => {
        const history = [
            { id: 'afternoon', startTime: '14:00' }, { id: 'tie-first', startTime: '08:00' },
            { id: 'yesterday', date: '2026-11-15' }, { id: 88, startTime: '8:00' }, { id: 'end-only', endTime: '10:30' },
            { id: 'untimed' }, { id: 'other', machineId: 'other' }, { id: 'guide', isManualGuide: true },
            { id: 'invalid', date: '2026-02-30' }, { id: 'tomorrow', date: '2026-11-17' }
        ];
        await seed({ history: history.map(item => ({ ...record, ...item })) });
        const result = await run(() => {
            app.openHistoryEditForm('yesterday');
            const button = label => [...document.querySelectorAll('.history-neighbor-btn')].find(el => el.querySelector('span').textContent === label);
            const follow = label => {
                const visited = [document.getElementById('e-h-id').value];
                while (button(label) && visited.length <= 10) {
                    button(label).click();
                    visited.push(document.getElementById('e-h-id').value);
                }
                return visited;
            };
            const firstHasPrevious = !!button('前回');
            const forward = follow('次回');
            const lastHasNext = !!button('次回');
            const backward = follow('前回');
            app.openHistoryEditForm('afternoon');
            const previousLabel = button('前回').querySelector('b').textContent;
            app.openHistoryEditForm('invalid');
            return { firstHasPrevious, forward, lastHasNext, backward, previousLabel, invalidHasNeighbors: !!document.querySelector('.history-neighbor-btn') };
        });
        const order = ['yesterday', 'untimed', 'tie-first', '88', 'end-only', 'afternoon', 'tomorrow'];
        assert.deepEqual(result, { firstHasPrevious: false, forward: order, lastHasNext: false, backward: [...order].reverse(),
            previousLabel: date + ' 10:30', invalidHasNeighbors: false });
    });
});

test('maintenance ledger: notebook report registration, draft sources, ToDo recipients and category graph totals', { timeout: 120000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);
    const day = '2026-11-16';
    const part = { name: 'オイルシール', model: 's1', unit: '個', price: 100, stock: 10, minStock: 2 };
    const row = (id, text, group = '未設定') => ({ id, text, html: text, tag: '通常', group });
    const openRow = (shift, id) => run(async (day, shift, id) => {
        await app.openShiftNotebookModal(day, shift);
        const row = [...document.querySelectorAll('#shift-notebook-rows .shift-notebook-row')].find(el => el.dataset.shiftRowId === id);
        row.querySelector('.shift-row-sudden-register').click();
        await Promise.resolve();
        return { type: document.getElementById('modal-container').dataset.modalType, historyId: document.getElementById('e-h-id')?.value || '',
            restore: [...document.querySelectorAll('.edit-safety-note button')].some(b => b.textContent === '下書きを復元') };
    }, day, shift, id);
    const fillReport = (title, usePart = false) => run((title, usePart) => {
        const field = id => document.getElementById(id);
        field('s-machine-id').value = 'm';
        field('s-machine-id').dispatchEvent(new Event('change', { bubbles: true }));
        field('s-content').value = title;
        field('s-category').value = 'machine';
        field('s-workers').value = '佐藤';
        field('s-work-time').value = '25';
        if (usePart) app.addPartRow({ name: 'オイルシール', model: 's1', unit: '個', count: 1 }, true);
        field('s-workers').dispatchEvent(new Event('input', { bubbles: true }));
    }, title, usePart);
    const openDraft = title => run(async title => {
        app.openEditDrafts();
        const row = [...document.querySelectorAll('dialog[open] .edit-safety-note')].find(el => el.innerText.includes(title));
        await [...row.querySelectorAll('button')].find(b => b.textContent === '開く').onclick();
        await Promise.resolve();
    }, title);
    const restoreDraft = () => run(() => [...document.querySelectorAll('#modal-content .edit-safety-note button')].find(b => b.textContent === '下書きを復元').click());
    const saveReport = () => run(async () => { await app.saveModalData('sudden'); await store.waitForSaveQueueIdle(); });
    const stockAndHistory = () => run(() => [store.activeData.partsMaster[0].stock, store.activeData.history.length, store.activeData.partStockMovements.length]);

    await t.test('a shared row opens its saved report in every shift and a failed first save can be retried exactly once', async () => {
        await seed({ partsMaster: [part], shiftNotebooks: { [day]: { sharedRows: [row('seal', 'シール交換', '貫通表示')] } } });
        await openRow('early', 'seal');
        await fillReport('早番のシール交換', true);
        const failure = await run(async day => {
            await store.waitForSaveQueueIdle();
            const write = store.writeSaveSnapshot;
            try {
                store.writeSaveSnapshot = async () => { throw new Error('テスト保存失敗'); };
                await app.saveModalData('sudden');
                return [!!store.activeData.shiftNotebooks[day].sharedRows[0].suddenHistoryId, !!document.querySelector('.edit-save-error')];
            } finally { store.writeSaveSnapshot = write; }
        }, day);
        assert.deepEqual(failure, [false, true]);
        assert.deepEqual(await stockAndHistory(), [10, 0, 0]);
        await saveReport();
        const id = await run(day => store.activeData.shiftNotebooks[day].sharedRows[0].suddenHistoryId, day);
        assert.ok(id);
        await reloadApp(page, 'shared report and stock issue');
        assert.deepEqual(await openRow('late', 'seal'), { type: 'edit-history', historyId: id, restore: false });
        assert.deepEqual(await stockAndHistory(), [9, 1, 1]);
    });

    await t.test('draft recovery after reload marks only its original row and a different shift cannot offer that draft', async () => {
        await seed({ shiftNotebooks: { [day]: { early: { rows: [row('same-id', '早番の点検')] }, late: { rows: [row('same-id', '遅番の点検')] } } } });
        await openRow('early', 'same-id');
        await fillReport('下書きからフィルター交換');
        await run(() => app.requestCloseModal());
        assert.equal((await openRow('late', 'same-id')).restore, false);
        await run(() => app.requestCloseModal());
        await reloadApp(page, 'notebook report draft');
        await openDraft('下書きからフィルター交換');
        await restoreDraft();
        await saveReport();
        const result = await run(day => {
            const data = store.activeData;
            const saved = data.history[0];
            return [saved.errorContent, saved.workTime, data.shiftNotebooks[day].early.rows[0].suddenHistoryId === saved.id,
                !!data.shiftNotebooks[day].late.rows[0].suddenHistoryId];
        }, day);
        assert.deepEqual(result, ['下書きからフィルター交換', 25, true, false]);
    });

    await t.test('a row registered while a draft is open cannot issue stock again and the existing report is reachable', async () => {
        await seed({ partsMaster: [part], shiftNotebooks: { [day]: { early: { rows: [row('conflict', 'ポンプ点検')] } } } });
        await openRow('early', 'conflict');
        await fillReport('入力中のポンプ点検', true);
        const existing = await run(async day => {
            let other;
            await store.runAtomicSaveBatch(() => {
                other = store.addHistoryRecord({ machineId: 'm', date: day, errorContent: '登録済みポンプ点検', isSudden: true,
                    workers: ['田中'], workTime: 15, replacedParts: [{ name: 'オイルシール', model: 's1', unit: '個', count: 1 }] });
                store.adjustStock('オイルシール', 's1', -1, { source: 'maintenance', sourceId: other.id, unit: '個', date: day });
                Object.assign(store.activeData.shiftNotebooks[day].early.rows[0], { suddenRegistered: true, suddenHistoryId: other.id });
            });
            return other.id;
        }, day);
        await saveReport();
        assert.deepEqual(await stockAndHistory(), [9, 1, 1]);
        const opened = await run(() => {
            document.querySelector('.edit-save-error button').click();
            return document.getElementById('e-h-id').value;
        });
        assert.equal(opened, existing);
        await run(() => app.requestCloseModal());
        await openDraft('入力中のポンプ点検');
        assert.equal(await run(() => document.getElementById('e-h-id').value), existing);
        assert.deepEqual(await stockAndHistory(), [9, 1, 1]);
    });

    await t.test('a missing notebook source can be recovered independently without stamping a different row', async () => {
        await seed({ shiftNotebooks: { [day]: { early: { rows: [row('gone', '目視点検'), row('similar', '目視点検')] } } } });
        await openRow('early', 'gone');
        await fillReport('取り外し後の点検');
        await run(async day => {
            app.requestCloseModal();
            await store.runAtomicSaveBatch(() => { store.activeData.shiftNotebooks[day].early.rows.shift(); });
            window.confirm = () => false;
        }, day);
        await openDraft('取り外し後の点検');
        assert.ok(await run(() => document.querySelector('dialog[open]') && !store.activeData.history.length));
        await run(() => { document.querySelector('dialog[open]').close(); window.confirm = () => true; });
        await openDraft('取り外し後の点検');
        await restoreDraft();
        await saveReport();
        assert.deepEqual(await run(day => [store.activeData.history[0].errorContent,
            !!store.activeData.shiftNotebooks[day].early.rows[0].suddenHistoryId], day), ['取り外し後の点検', false]);
    });

    await t.test('ToDo requests select only a matching team and keep individually selected recipients', async () => {
        const members = [{ id: 'a', name: '佐藤' }, { id: 'b', name: '山田' }, { id: 'c', name: '鈴木' }];
        await seed({ shiftNotebooks: { [day]: { early: { rows: [row('none', '寸法確認'), row('match', 'A班の点検', 'A班'), row('other', '個別依頼', '設備')] } } },
            shiftNotebookRowGroups: ['A班', '設備'], shiftNotebookGroupPresets: [{ name: 'A班', members: ['佐藤', '山田'] }, { name: 'B班', members: ['鈴木'] }],
            shiftNotebookMemberTypes: { '佐藤': 'core', '山田': 'core', '鈴木': 'core' }, localTodoWorkers: members, localTodoPastWorkers: [] });
        const result = await run(async day => {
            await app.openShiftNotebookModal(day, 'early');
            const open = id => {
                document.querySelector('[data-shift-row-id="' + id + '"] .shift-row-todo-request').click();
                return [...document.querySelectorAll('.shift-request-group:checked')].map(el => el.closest('label').querySelector('span').innerText);
            };
            const unmatched = open('other');
            app.closeShiftRowTodoRequest();
            const matches = open('match');
            app.closeShiftRowTodoRequest();
            const unset = open('none');
            [...document.querySelectorAll('.shift-request-member')].find(el => el.closest('label').innerText.includes('鈴木')).click();
            document.querySelector('#shift-row-request-overlay .primary-btn').click();
            await store.waitForSaveQueueIdle();
            return { unmatched, matches, unset, assigned: store.activeData.localTodos[0].assignedTo.map(id => app.getKanbanTodoWorkerName(id)) };
        }, day);
        assert.deepEqual(result, { unmatched: [], matches: ['A班'], unset: [], assigned: ['鈴木'] });
    });

    await t.test('the selected equipment category scopes graph totals, breakdowns and print data together', async () => {
        const today = await run(() => app.getLocalDateString());
        const record = { date: today, isSudden: true, workers: ['佐藤'], lineNo: '2', errorContent: '点検' };
        await seed({ machines: [{ id: 'm', name: '搬送機', category: '搬送', lineNo: '2' }, { id: 'p', name: '包装機', category: '包装', lineNo: '2' }],
            machineCategories: ['搬送', '包装'], history: [{ ...record, id: 'a', machineId: 'm', machineCategory: '搬送', workTime: 30 },
                { ...record, id: 'b', machineId: 'p', machineCategory: '包装', workTime: 90 }] });
        const result = await run(() => {
            app.switchView('worktime');
            app.setWorkTimeGroup('category');
            app._trendChart.options.plugins.legend.onClick(null, { text: '搬送' });
            document.querySelector('button[onclick="app.openWorkTimeGraph()"]').click();
            const metrics = () => ({ title: document.getElementById('modal-title').textContent,
                badge: document.getElementById('modal-content').innerText.match(/全体構成\s*合計\s*(\d+)\s*分/)[1],
                total: Chart.getChart(document.getElementById('chart-total')).data.datasets[0].data,
                parts: Chart.getChart(document.getElementById('chart-st')).data.datasets[0].data,
                printMinutes: app._currentGraphData.total.stTime });
            const selected = metrics();
            [...document.querySelectorAll('.modal-footer button')].find(el => el.textContent.includes('全体に戻る')).click();
            return { selected, all: metrics() };
        });
        assert.match(result.selected.title, /搬送 内の機器別集計/);
        assert.deepEqual([result.selected.badge, result.selected.total, result.selected.parts, result.selected.printMinutes], ['30', [0,30,0,0], [30], 30]);
        assert.deepEqual([result.all.badge, result.all.total, result.all.parts, result.all.printMinutes], ['120', [0,120,0,0], [90,30], 120]);
    });
});

test('maintenance ledger: department switch retries, literal CSV names, equipment aliases and department read marks', { timeout: 120000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);
    await seed({ memos: { '2026-11-01': 'Aのメモ' } });
    const first = await run(async () => {
        const id = store.data.currentDepartmentId;
        await store.runAtomicSaveBatch(() => {
            store.data.departments.find(d => d.id === id).name = '組立課';
            store.data.departments.push({ id: 'dept-b', name: '加工課' });
            store.data.deptData['dept-b'] = { ...structuredClone(store.activeData), memos: { '2026-11-01': 'Bのメモ' } };
        });
        app.updateDepartmentUI();
        return id;
    });
    const choose = id => run(id => {
        app.closeModal();
        app.openDepartmentModal();
        window.confirm = () => true;
        document.querySelector('.dept-item-btn[data-id="' + CSS.escape(id) + '"]').click();
    }, id);
    const waitForSelection = (origin, id) => page.waitFor(`performance.timeOrigin !== ${origin} && window.app && window.store?.data.currentDepartmentId === ${JSON.stringify(id)}`, 'department selected after reload');
    const switchTo = async id => {
        const origin = await run(() => performance.timeOrigin);
        await choose(id);
        await waitForSelection(origin, id);
    };

    await t.test('failed switches retain the active department and typed name, and retry survives a queued autosave', async () => {
        const holdWrite = () => run(() => {
            const original = store.writeSaveSnapshot;
            store.writeSaveSnapshot = (snapshot, backend) => {
                if (snapshot.currentDepartmentId === store.data.currentDepartmentId) return original.call(store, snapshot, backend);
                return new Promise((resolve, reject) => {
                    window.finishDepartmentWrite = succeed => {
                        delete window.finishDepartmentWrite;
                        store.writeSaveSnapshot = original;
                        if (succeed) resolve(original.call(store, snapshot, backend));
                        else reject(new Error('試験用の保存失敗'));
                    };
                });
            };
        });
        const originalOrigin = await run(() => performance.timeOrigin);
        await holdWrite();
        await choose('dept-b');
        await page.waitFor('typeof window.finishDepartmentWrite === "function"', 'switch waiting for durable save');
        const during = await run(() => ({
            id: store.data.currentDepartmentId, memo: store.activeData.memos['2026-11-01'],
            label: document.getElementById('current-dept-display').textContent,
            locked: document.querySelector('.dept-management-controls').disabled, canClose: app.requestCloseModal()
        }));
        assert.deepEqual(during, { id: first, memo: 'Aのメモ', label: '組立課', locked: true, canClose: false });
        await run(() => window.finishDepartmentWrite(false));
        await page.waitFor('document.querySelector(".dept-switch-status")?.textContent.includes("もう一度") && !document.querySelector(".dept-management-controls").disabled', 'switch retry available');
        assert.equal(await run(() => store.data.currentDepartmentId), first);
        await holdWrite();
        await run(() => document.querySelector('.dept-item-btn[data-id="dept-b"]').click());
        await page.waitFor('typeof window.finishDepartmentWrite === "function"', 'retry waiting for save');
        await run(() => {
            store.activeData.memos['2026-11-01'] = '切替待ちにAで追記';
            store.save();
            window.finishDepartmentWrite(true);
        });
        await waitForSelection(originalOrigin, 'dept-b');
        assert.deepEqual(await run(first => [store.data.deptData[first].memos['2026-11-01'], store.activeData.memos['2026-11-01'],
            document.getElementById('current-dept-display').textContent], first), ['切替待ちにAで追記', 'Bのメモ', '加工課']);

        await holdWrite();
        await run(() => {
            app.openDepartmentModal();
            document.getElementById('new-dept-name').value = '検査課';
            document.getElementById('btn-create-dept').click();
        });
        await page.waitFor('typeof window.finishDepartmentWrite === "function"', 'creation waiting for save');
        await run(() => window.finishDepartmentWrite(false));
        await page.waitFor('!document.querySelector(".dept-management-controls").disabled', 'creation retry available');
        assert.deepEqual(await run(() => [store.data.currentDepartmentId, document.getElementById('new-dept-name').value,
            store.data.departments.some(d => d.name === '検査課')]), ['dept-b', '検査課', false]);
        const beforeCreate = await run(() => performance.timeOrigin);
        await run(() => { window.alert = () => {}; document.getElementById('btn-create-dept').click(); });
        await page.waitFor(`performance.timeOrigin !== ${beforeCreate} && window.app && document.querySelector('#current-dept-display')?.textContent === '検査課'`, 'new department selected');
        assert.equal(await run(() => store.data.departments.filter(d => d.name === '検査課').length), 1);
    });

    await t.test('a dedicated CSV part name keeps its literal characters in records and masters after reload', async () => {
        await seed({});
        const names = ['継手1/2', 'ノズル／A;予備 x2 @500', 'リング；小 [M]'];
        const packed = await run(async names => {
            const csv = ['日付,機械名,型式,ライン,作業内容,対応種別,部品名,部品数量,部品単位,部品単価',
                ...names.map((name, i) => [app.getLocalDateString(), '試験機', 'X1', '2', '交換' + i, '突発', name, i + 1, '個', 10 + i].join(','))].join('\n');
            app.openHistoryImportModal();
            const transfer = new DataTransfer();
            transfer.items.add(new File([csv], 'parts.csv'));
            document.getElementById('hist-csv-upload').files = transfer.files;
            window.confirm = () => true;
            await app.processHistoryImportCSV();
            return app.parseHistoryImportParts('シール x2 個 @30 / ベルト x1 個 @60', '', '', '', '').map(p => [p.name, p.count, p.price]);
        }, names);
        assert.deepEqual(packed, [['シール', 2, 30], ['ベルト', 1, 60]]);
        await reloadApp(page, 'literal part names saved');
        const items = await run(() => store.activeData.history.slice().sort((a, b) => a.errorContent.localeCompare(b.errorContent))
            .map(h => h.replacedParts.map(p => [p.name, p.model, p.count, p.unit, p.price, store.getPartMaster(p.name, p.model)?.name])));
        assert.deepEqual(items, names.map((name, i) => [[name, '', i + 1, '個', i + 10, name]]));
    });

    await t.test('equipment shows canonical totals, original name and model breakdown, and separate incompatible units', async () => {
        const old = { name: 'パッキン', model: '旧1' }, seal = { name: 'オイルシール', model: 'A' };
        const oil = { name: '油', model: '', unit: 'g', seeds: [{ name: '旧油', model: '' }] };
        const history = [
            { id: 'one', machineId: 'm', replacedParts: [{ ...old, qty: 2 }, { name: '旧油', unit: 'kg', count: 0.25 }] },
            { id: 'two', machineId: 'm', replacedParts: [{ ...seal, count: 3 }, { ...seal, model: 'B', count: 4 }, { name: '油', unit: 'g', count: 50 }, { name: '油', unit: '個', count: 1 }] },
            { id: 'other', machineId: 'other', replacedParts: [{ ...old, count: 90 }] },
            { id: 'guide', machineId: 'm', isManualGuide: true, replacedParts: [{ ...old, count: 80 }] }
        ].map(h => ({ ...h, date: '2026-11-01' }));
        await seed({ history, partsMaster: [{ ...seal, unit: '個', seeds: [old] }, { ...seal, model: 'B', unit: '個' }, oil] });
        const result = await run(() => {
            const original = JSON.stringify(store.activeData.history);
            const data = app.getEquipmentWorkspace('m');
            app.openEquipmentWorkspace('m');
            const section = document.querySelector('[data-equipment-section="parts"]');
            section.querySelector('summary').click();
            const details = [...section.querySelectorAll('details')].find(d => d.querySelector('summary').textContent.includes('オイルシール'));
            details.querySelector('summary').click();
            return {
                totals: data.parts.map(p => [p.name, p.model, p.unit, p.count]),
                label: details.querySelector('summary').textContent,
                visibleSources: [...details.querySelectorAll('p')].filter(p => p.getBoundingClientRect().height > 0).map(p => p.textContent.trim()),
                unchanged: original === JSON.stringify(store.activeData.history)
            };
        });
        const sorted = values => values.map(v => JSON.stringify(v)).sort();
        assert.deepEqual(sorted(result.totals), sorted([['オイルシール', 'A', '個', 5], ['オイルシール', 'B', '個', 4], ['油', '', 'g', 300], ['油', '', '個', 1]]));
        assert.match(result.label, /オイルシール A\s+5 個/);
        assert.deepEqual(result.visibleSources, ['パッキン 旧1　2 個', 'オイルシール A　3 個']);
        assert.equal(result.unchanged, true);
    });

    await t.test('same-day memo badges, legacy migration and resets are scoped to their department', async () => {
        const shared = '2026-11-01', unique = '2026-11-02';
        await run(async (first, shared, unique) => {
            await store.runAtomicSaveBatch(() => {
                store.data.deptData[first].memos = { [shared]: '照合 A' };
                store.data.deptData['dept-b'].memos = { [shared]: '照合 B', [unique]: '照合 Bのみ' };
            });
            localStorage.setItem('unified_search_opened_keys', JSON.stringify(['memo:' + shared, 'memo:' + unique]));
        }, first, shared, unique);
        const badges = () => run(async () => {
            await Promise.all([maintenanceLazyFeatures.loadNotebook(), maintenanceLazyFeatures.loadPhotos()]);
            app.closeModal();
            await app.openShiftNotebookSearchResults('照合', 'all');
            return Object.fromEntries([...document.querySelectorAll('article[data-search-type="memo"]')].map(card =>
                [card.dataset.searchDate, !card.querySelector('.unified-search-opened-badge').classList.contains('hidden')]));
        });
        const openMemo = () => run(shared => document.querySelector('article[data-result-key="memo:' + shared + '"] .notebook-search-open').click(), shared);
        await switchTo(first);
        assert.deepEqual(await badges(), { [shared]: false });
        await openMemo();
        await switchTo('dept-b');
        assert.deepEqual(await badges(), { [shared]: false, [unique]: true });
        await openMemo();
        await switchTo(first);
        assert.deepEqual(await badges(), { [shared]: true });
        await run(() => { window.confirm = () => true; document.querySelector('.unified-search-reset-opened-btn').click(); });
        await reloadApp(page, 'department read marks reset');
        assert.deepEqual(await badges(), { [shared]: false });
        await switchTo('dept-b');
        assert.deepEqual(await badges(), { [shared]: true, [unique]: true });
    });
});

test('maintenance ledger: photo-only part registration, operation log destinations, dashboard deadlines and untagged guides', { timeout: 120000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);
    const day = await run(() => app.getLocalDateString());

    await t.test('file and library photos preserve unknown and explicit zero prices, models and history units', async () => {
        const png = await run(() => document.createElement('canvas').toDataURL());
        await seed({ partsMaster: [{ name: 'シール', model: 'z', price: 0, priceRaw: '0', stock: 9, minStock: 2, unit: '個' }],
            photoManagerLibrary: [{ id: 'photo-sample', src: png, name: '試験写真' }],
            history: [{ id: 'report', machineId: 'm', date: day, isSudden: true, errorContent: '部品交換', replacedParts: [
                { name: '試験油', model: '', unit: 'kg', qty: 0.25, price: null },
                { name: 'シール', model: 'n', unit: '個', count: 1, price: null }
            ] }] });
        const result = await run(async () => {
            app.switchView('analysis'); app.analysisMode = 'parts';
            document.getElementById('analysis-filter-period').value = 'all'; app.renderAnalysis();
            const choose = name => document.querySelector('button.machine-photo-placeholder[data-photo-name="' + name + '"]').click();
            choose('試験油');
            const input = document.getElementById('machine-photo-quick-input');
            const blob = await new Promise(done => document.createElement('canvas').toBlob(done));
            const transfer = new DataTransfer(); transfer.items.add(new File([blob], '写真.png', { type: 'image/png' }));
            input.files = transfer.files;
            await input.onchange({ target: input }); app.closeImageSourceChoice();
            const ring = document.querySelector('button.machine-photo-placeholder[data-photo-model="n"]');
            ring.click();
            const libraryItem = [...document.querySelectorAll('#image-source-choice-list input')].find(el => el.value === 'photo-sample');
            libraryItem.checked = true;
            const write = store.writeSaveSnapshot;
            store.writeSaveSnapshot = () => Promise.reject(new Error('試験用の保存失敗'));
            try { await app.applySelectedImageSourceChoice(); } finally { store.writeSaveSnapshot = write; }
            const retryable = !store.getPartMaster('シール', 'n') && !!document.getElementById('image-source-choice-overlay');
            await app.applySelectedImageSourceChoice();
            await app.applyPartPhotoFromSource('シール', 'Ｚ', store.getPartMaster('試験油', '').photo);
            const record = store.activeData.history.find(h => h.id === 'report');
            return { retryable, missing: app.getHistoryMissingPartPrices(record).map(p => p.name), closed: !document.getElementById('image-source-choice-overlay') };
        });
        assert.deepEqual(result, { retryable: true, missing: ['試験油', 'シール'], closed: true });
        await reloadApp(page, 'part photos and prices persisted');
        assert.deepEqual(await run(() => store.activeData.partsMaster.map(p => [p.name, p.model, p.unit, p.price, p.priceRaw, p.stock, p.minStock, !!p.photo])),
            [['シール', 'z', '個', 0, '0', 9, 2, true], ['試験油', '', 'g', null, '', 0, 0, true], ['シール', 'n', '個', null, '', 0, 0, true]]);
    });

    await t.test('a log opens its original record after switching, retries failed writes and protects ambiguous older logs', async () => {
        const guide = { id: 'shared', machineId: 'm', date: day, isManualGuide: true, errorContent: '組立点検', guide: { title: '組立手順', text: '組立課の手順', tags: [] } };
        await seed({ history: [guide, { ...guide, id: 'unique' }], archivedGuides: ['shared'] });
        const ids = await run(async () => {
            const first = store.data.currentDepartmentId;
            await store.runAtomicSaveBatch(() => {
                store.data.departments.find(d => d.id === first).name = '組立課';
                store.data.departments.push({ id: 'inspect', name: '検査課' });
                const second = store.data.deptData.inspect = structuredClone(store.activeData);
                second.history = [second.history[0]]; second.history[0].guide.title = '検査手順';
            });
            app.openWorkerMaintenance(); app.toggleGuideArchive('shared'); await store.waitForSaveQueueIdle();
            const [logged] = app.getAdminOperationLogs();
            app.saveAdminOperationLogs([logged, ...['shared', 'unique'].map(id => ({
                id: 'old-' + id, title: '旧ログ', target: { view: 'guide', id } })),
                { ...logged, id: 'deleted-dept', departmentId: 'removed', departmentName: '旧部署' }]);
            return { first, log: logged.id, origin: logged.departmentId };
        });
        assert.equal(ids.origin, ids.first);
        const before = await run(() => performance.timeOrigin);
        await run(() => { app.closeModal(); app.openDepartmentModal(); window.confirm = () => true; document.querySelector('.dept-item-btn[data-id="inspect"]').click(); });
        await page.waitFor(`performance.timeOrigin !== ${before} && window.app && window.store?.data.currentDepartmentId === "inspect"`, 'view logs in another department');
        const checked = await run(async id => {
            app.openWorkerMaintenance(); app.setAdminManagementTab('log');
            const row = id => document.querySelector('[data-log-id="' + id + '"]');
            const state = [row(id).textContent.includes('組立課'), row('old-shared').disabled, row('old-unique').textContent.includes('組立課'), row('deleted-dept').disabled];
            const write = store.writeSaveSnapshot;
            store.writeSaveSnapshot = () => Promise.reject(new Error('試験用の保存失敗'));
            try { await app.openAdminOperationLogTarget(id); } finally { store.writeSaveSnapshot = write; }
            return [...state, store.data.currentDepartmentId, !!document.getElementById('g-title'), !!app._modalSaveInProgress];
        }, ids.log);
        assert.deepEqual(checked, [true, true, true, true, 'inspect', false, false]);
        const retry = await run(() => performance.timeOrigin);
        await run(id => document.querySelector('[data-log-id="' + id + '"]').click(), ids.log);
        await page.waitFor(`performance.timeOrigin !== ${retry} && document.getElementById('g-title')?.value === '組立手順'`, 'original guide after department switch');
        await run(async () => {
            document.getElementById('g-title').value = '組立手順の改訂';
            await app.saveModalData('guide');
        });
        await reloadApp(page, 'guide edit kept in original department and navigation consumed');
        assert.deepEqual(await run(() => [store.activeData.history[0].guide.title, store.data.deptData.inspect.history[0].guide.title,
            !!document.getElementById('g-title')]), ['組立手順の改訂', '検査手順', false]);
    });

    await t.test('due-today requests keep their own visible section, with overdue and undated requests separate', async () => {
        const rows = [...Array.from({ length: 4 }, (_, i) => ({ title: '期限なし' + i })),
            ...Array.from({ length: 5 }, (_, i) => ({ title: '本日' + i, deadlineDate: day })),
            { title: '午前', deadline: day + 'T09:00' }, { title: '午後', deadlineDate: day, deadlineTime: '15:00' },
            { title: '前日以前', deadlineDate: '2001-01-01' }, { title: '未来', deadlineDate: '2099-01-01' }, { title: '完了', deadlineDate: day, status: 'done' }];
        await seed({ localTodos: rows.map((r, i) => ({ id: 'todo' + i, assignedTo: ['all'], status: 'todo', isRequest: true, ...r })) });
        const result = await run(day => {
            app.switchView('dashboard'); app.renderDashboard();
            const section = id => document.getElementById('today-' + id + '-requests');
            const titles = id => [...section(id).querySelectorAll('.today-action-item span')].map(el => el.textContent);
            const noon = app.getTodayActionSummary(new Date(day + 'T12:00'));
            return { open: [section('due').open, section('undated').open], shown: titles('due'), undated: titles('undated'),
                noonDue: noon.todayTodos.map(t => t.title), noonOverdue: noon.overdueTodos.map(t => t.title) };
        }, day);
        assert.deepEqual(result.open, [true, false]);
        for (const i of [0, 1, 2, 3, 4]) assert.ok(result.shown.includes('本日' + i));
        assert.deepEqual(result.undated, ['期限なし0', '期限なし1', '期限なし2', '期限なし3']);
        assert.deepEqual(result.noonDue, ['午後', '本日0', '本日1', '本日2', '本日3', '本日4']);
        assert.deepEqual(result.noonOverdue, ['前日以前', '午前']);
        await run(() => [...document.querySelectorAll('#today-due-requests button')].find(b => b.textContent.includes('本日4')).click());
        await page.waitFor('document.getElementById("kt-task-title")?.value === "本日4"', 'due request opens from dashboard');
        await run(() => app.closeKanbanTodoModal());
    });

    await t.test('untagged guides stay searchable by title and body alongside tagged guides after reload', async () => {
        const guides = [{ title: '給油点検', text: '軸に注油' }, { title: '冷却手順', text: '冷却水を交換', tags: null },
            { title: 'ベルト調整', text: '調整', tags: ['搬送'] }, { title: '旧手順', text: '洗浄', tags: '清掃、保守' }];
        await seed({ history: guides.map((guide, i) => ({ id: 'guide' + i, machineId: 'm', date: day, isManualGuide: true, guide })) });
        await reloadApp(page, 'stored optional guide tags');
        const result = await run(async () => {
            await Promise.all([maintenanceLazyFeatures.loadNotebook(), maintenanceLazyFeatures.loadPhotos()]);
            app.switchView('guides');
            const input = document.getElementById('global-search');
            const titles = () => [...document.querySelectorAll('#guides-container .card h4')].map(el => el.textContent.trim());
            const search = query => { input.value = query; input.dispatchEvent(new Event('input', { bubbles: true })); return titles(); };
            const hits = ['給油点検', '冷却水', '搬送', '保守', '対象外'].map(search);
            search(''); document.querySelector('[data-guide-tag="清掃"]').click();
            return { hits, filtered: titles(), untouched: !Object.hasOwn(store.activeData.history[0].guide, 'tags') };
        });
        assert.deepEqual(result, { hits: [['給油点検'], ['冷却手順'], ['ベルト調整'], ['旧手順'], []], filtered: ['旧手順'], untouched: true });
    });
});

test('maintenance ledger: equipment references, recent trouble, dashboard request lists and part aliases', { timeout: 120000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);
    const day = await run(() => app.getLocalDateString());
    const machines = [
        { id: 'press', name: 'プレス機', model: '-', lineNo: '1' },
        { id: 'pump', name: '循環ポンプ', model: '-', lineNo: '2' },
        { id: 'fan1', name: '送風機１', model: 'Ｆ－１', lineNo: '1' },
        { id: 'fan2', name: '送風機２', model: ' f-1 ', lineNo: '2' }
    ];
    const report = (id, machineId, errorContent, replacedParts = []) =>
        ({ id, machineId, date: day, isSudden: true, errorContent, replacedParts });

    await t.test('unknown models only show their own guides, while actual matching models share guides and parts', async () => {
        const guides = machines.map(m => ({ id: 'guide-' + m.id, machineId: m.id, date: day,
            isManualGuide: true, errorContent: m.name + 'の手順', guide: { title: m.name + 'の手順', text: '点検' } }));
        await seed({ machines, history: [...guides,
            report('pump-use', 'pump', 'ポンプ整備', [{ name: 'ポンプ専用シール', count: 1 }]),
            report('fan-use', 'fan2', '羽根交換', [{ name: '交換羽根', count: 1 }])] });
        const result = await run(() => {
            app.switchView('machines');
            const inspect = id => {
                const link = document.querySelector('.machine-card-chart-link[data-machine-id="' + id + '"]');
                link.click();
                const panel = document.querySelector('[data-equipment-section="guides"]');
                panel.open = true;
                const guides = [...panel.querySelectorAll('button')].map(b => b.textContent.split(' ').slice(1).join(' '));
                app.closeModal();
                link.closest('.machine-card').querySelector('.edit-btn').click();
                const cards = [...document.querySelectorAll('.machine-used-part-card.reference')];
                const parts = cards.map(card => card.querySelector('.machine-used-part-name').textContent);
                if (cards.length) cards[0].click();
                const details = [...document.querySelectorAll('.machine-part-history-title')].map(row => row.textContent);
                app.closeModal();
                return { guides, parts, details };
            };
            const unknownModels = ['', '－', '?', '？', 'なし', '無し', '無', '空欄', 'ナシ'].map(model => {
                const pair = [{ id: 'a', model }, { id: 'b', model }];
                return store.getOtherSameModelMachineIds(pair[0], pair).size;
            });
            return { unknownModels, press: inspect('press'), fan: inspect('fan1') };
        });
        assert.ok(result.unknownModels.every(count => count === 0));
        assert.deepEqual(result.press, { guides: ['プレス機の手順'], parts: [], details: [] });
        assert.deepEqual(result.fan, { guides: ['送風機１の手順', '送風機２の手順'], parts: ['交換羽根'], details: ['羽根交換'] });
    });

    await t.test('same-day identical symptoms open by ID and preserve the machine search on return', async () => {
        const symptom = "搬送停止 'A' <確認>";
        await seed({ machines, history: ['morning', 'afternoon'].map((id, i) => ({
            ...report(id, 'press', symptom), date: '2020-02-02', notes: ['午前の処置', '午後の処置'][i]
        })) });
        const result = await run(() => {
            const input = document.getElementById('global-search');
            const search = value => { input.value = value; input.dispatchEvent(new Event('input', { bubbles: true })); };
            app.switchView('history'); search('以前の履歴検索');
            document.getElementById('hist-filter-photos').checked = true;
            app.switchView('machines'); search('プレス');
            return ['morning', 'afternoon'].map(id => {
                const button = document.querySelector('.recent-trouble-item[data-history-id="' + id + '"]');
                const label = button.querySelector('.content').textContent;
                button.click();
                const rows = [...document.querySelectorAll('#history-list-body tr[data-history-id]')].map(r => r.dataset.historyId);
                const query = input.value;
                app.switchView('machines');
                return { label, rows, query, returned: input.value, cards: document.querySelectorAll('#machines-list .machine-card').length };
            });
        });
        assert.deepEqual(result, ['morning', 'afternoon'].map(id => ({ label: symptom, rows: [id], query: '', returned: 'プレス', cards: 1 })));
    });

    await t.test('dashboard request counts open exactly their line, worker and deadline selection, including empty lists', async () => {
        const task = (id, overrides = {}) => ({ id, title: id, lineNo: '1', isRequest: true, status: 'todo', assignedTo: ['a'], ...overrides });
        await seed({ machines, localTodoWorkers: [{ id: 'a', name: '佐藤' }, { id: 'b', name: '山田' }],
            shiftNotebookMemberTypes: { '佐藤': 'core', '山田': 'core' }, localTodos: [
                task('期限超過', { deadline: '2020-01-01' }), task('進行中', { status: 'progress', deadlineDate: '2099-01-01' }),
                task('別ライン', { lineNo: '2' }), task('別担当', { assignedTo: ['b'] }), task('通常タスク', { isRequest: false }),
                task('完了済', { done: true, status: 'done' }), task('保管済', { archived: true })
            ] });
        const result = await run(() => {
            app.switchView('dashboard');
            const select = (id, value) => {
                const el = document.getElementById('today-filter-' + id);
                el.value = value; el.dispatchEvent(new Event('change', { bubbles: true }));
            };
            const open = key => {
                const stat = document.querySelector('[data-today-requests="' + key + '"]');
                const count = Number(stat.querySelector('b').textContent); stat.click();
                const list = document.getElementById('kt-panel-overlay');
                const items = [...list.querySelectorAll('.kt-request-panel-title')].map(el => el.textContent).sort();
                const empty = !!list.querySelector('.kt-muted');
                app.closeKanbanTodoModal();
                return { count, items, empty };
            };
            select('line', '1'); select('worker', '佐藤');
            const pending = open('pendingRequests'), overdue = open('overdueTodos');
            select('line', '__unset__');
            const empty = open('pendingRequests');
            select('line', '1');
            document.querySelector('[data-today-requests="overdueTodos"]').click();
            document.querySelector('#kt-panel-overlay .kt-request-panel-item').click();
            return { pending, overdue, empty };
        });
        assert.deepEqual(result.pending, { count: 2, items: ['期限超過', '進行中'].sort(), empty: false });
        assert.deepEqual(result.overdue, { count: 1, items: ['期限超過'], empty: false });
        assert.deepEqual(result.empty, { count: 0, items: [], empty: true });
        await page.waitFor('document.getElementById("kt-task-title")?.value === "期限超過"', 'filtered request opens its task');
        await run(() => app.closeKanbanTodoModal());
    });

    await t.test('part aliases match normalized names and models and count each filtered report once', async () => {
        const alias = model => ({ name: '旧パッキン', model, unit: '個', count: 1 });
        const official = { name: 'オイルシール', model: 'S2', unit: '個' };
        await seed({ machines, deletedPartKeys: ['["廃棄ﾊﾟｯｷﾝ","a1"]'], archivedParts: ['保管ﾍﾞﾙﾄ::z9'],
            partsMaster: [{ ...official, seeds: [alias('A1'), alias('ａ１')] },
            { name: 'ベルト', model: 'A2', unit: '個' }], history: [
                report('1', 'press', '交換', [alias('ａ１'), alias('A1'), { ...official, count: 3 }]),
                report('2', 'pump', '交換', [{ ...alias('a1'), name: '旧ﾊﾟｯｷﾝ' }]),
                { ...report('guide', 'press', '手順', [alias('a1')]), isManualGuide: true, guide: { title: '手順', text: '参考' } }
            ] });
        await reloadApp(page, 'reload saved aliases');
        await run(() => app.switchView('analysis'));
        await page.waitFor('document.querySelector("#analysis-container .part-master-alias-chip")', 'saved alias card');
        const result = await run(() => {
            app.clearCurrentViewSearchAndFilters();
            document.getElementById('analysis-filter-period').value = 'all'; app.renderAnalysis();
            const input = document.getElementById('global-search');
            const matches = query => {
                input.value = query; input.dispatchEvent(new Event('input', { bubbles: true }));
                return [...document.querySelectorAll('#analysis-container .search-match h4')].map(el => el.textContent.trim());
            };
            const hits = ['オイルシール', '旧パッキン', '旧ﾊﾟｯｷﾝ　Ａ１', 'a1', '旧パッキン A2'].map(matches);
            const chips = () => [...document.querySelectorAll('#analysis-container .part-master-alias-chip b')].map(el => el.textContent);
            const all = chips();
            const combined = document.querySelector('.part-master-alias-chip').closest('.card').innerText.replace(/\s+/g, ' ');
            const line = document.getElementById('analysis-filter-line'); line.value = '1'; line.dispatchEvent(new Event('change', { bubbles: true }));
            const filtered = chips();
            app.openPartMasterModal('オイルシール', 'S2');
            const preview = document.getElementById('pm-alias-preview').textContent;
            app.closeModal();
            const retired = [store.isPartRetired('廃棄パッキン', 'Ａ１'), store.isPartRetired('保管ベルト', 'Z9')];
            store.clearPartDeletion({ name: '廃棄パッキン', model: 'Ａ１' });
            return { hits, all, combined, filtered, preview, retired, restored: !store.isPartRetired('廃棄ﾊﾟｯｷﾝ', 'a1') };
        });
        assert.deepEqual(result.hits, [['オイルシール'], ['オイルシール'], ['オイルシール'], ['オイルシール'], []]);
        assert.deepEqual(result.all, ['2件']);
        assert.deepEqual(result.filtered, ['1件']);
        assert.match(result.combined, /合計使用数 \/ 消費ペース\s+6 個/);
        assert.match(result.preview, /該当履歴 2件/);
        assert.deepEqual(result.retired, [true, true]);
        assert.ok(result.restored);
    });
});

test('maintenance ledger: guide metadata, recent activities, dashboard pie periods and normalized stock merges', { timeout: 120000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);
    const day = await run(() => app.getLocalDateString());

    await t.test('author-only and tag-only edits to a registered guide survive closing and reloading', async () => {
        await seed({ history: [{ id: 'guide', machineId: 'm', date: day, isSudden: true, errorContent: '搬送停止',
            guide: { title: '注油手順', text: '既存の本文', author: '田中', tags: '給油', version: 'v1.0', changeNote: '作成' } }] });
        const editAndClose = (id, value) => run(async (id, value) => {
            await Promise.all([maintenanceLazyFeatures.loadNotebook(), maintenanceLazyFeatures.loadPhotos()]);
            app.switchView('guides', { force: true });
            document.querySelector('#guides-container .guide-management-card h4').click();
            const input = document.getElementById(id);
            input.value = value;
            input.dispatchEvent(new Event('input', { bubbles: true }));
            document.querySelector('#modal-container .modal-footer .secondary-btn[onclick="app.requestCloseModal()"]').click();
            await store.waitForSaveQueueIdle();
        }, id, value);
        await editAndClose('g-author', '佐藤');
        await reloadApp(page, 'author-only guide edit');
        assert.equal(await run(() => store.activeData.history[0].guide.author), '佐藤');
        await editAndClose('g-tags', '点検， 安全');
        await reloadApp(page, 'tag-only guide edit');
        const result = await run(async () => {
            await Promise.all([maintenanceLazyFeatures.loadNotebook(), maintenanceLazyFeatures.loadPhotos()]);
            app.switchView('guides', { force: true });
            document.querySelector('#guides-container .guide-management-card h4').click();
            const guide = store.activeData.history[0].guide;
            return { author: document.getElementById('g-author').value, tags: document.getElementById('g-tags').value,
                storedTags: guide.tags, body: guide.text, version: guide.version, note: guide.changeNote };
        });
        assert.deepEqual(result, { author: '佐藤', tags: '点検, 安全', storedTags: ['点検', '安全'],
            body: '既存の本文', version: 'v1.0', note: '作成' });
    });

    await t.test('recent activity opens the selected record across filters and shows the retired machine name', async () => {
        await seed({ machines: [{ id: 'press', name: 'プレス機', model: 'P1', lineNo: '1' },
            { id: 42, name: '旧コンプレッサ', model: 'C2', lineNo: '2' }],
            history: [
                ...[['press-stop', 'press'], [17, 42], ['other', 42]].map(([id, machineId]) =>
                    ({ id, machineId, date: day, isSudden: true, errorContent: '圧力低下' })),
                { id: 'manual', machineId: 'COMMON', date: day, isManualGuide: true, guide: { title: '共通の手順', text: '記録' } }
            ] });
        const result = await run(async () => {
            await store.runAtomicSaveBatch(() => store.hardDeleteMachine(42));
            app.updateDataLists();
            app.switchView('history');
            const input = document.getElementById('global-search');
            input.value = '対象外'; input.dispatchEvent(new Event('input', { bubbles: true }));
            const machine = document.getElementById('hist-filter-machine');
            machine.value = 'press';
            document.getElementById('hist-filter-line').value = '1';
            document.getElementById('hist-filter-photos').checked = true;
            const dashboard = () => app.switchView('dashboard', { force: true });
            const row = id => document.querySelector('.dashboard-timeline-item[data-history-id="' + id + '"]');
            dashboard();
            const label = row(17).querySelector('b').textContent;
            row(17).querySelector('.history-inline-action').click();
            const history = { view: app.currentView, rows: [...document.querySelectorAll('#history-list-body tr[data-history-id]')].map(r => r.dataset.historyId),
                query: input.value, machine: machine.selectedOptions[0]?.textContent };
            dashboard();
            row(17).querySelector('.icon-btn').click();
            const editId = document.getElementById('e-h-id').value;
            app.closeModal();
            dashboard();
            row('manual').querySelector('.history-inline-action').click();
            return { label, history, editId, guide: [document.getElementById('g-h-id').value, document.getElementById('g-title').value] };
        });
        assert.match(result.label, /旧コンプレッサ \[c2\]/);
        assert.equal(result.history.view, 'history');
        assert.deepEqual(result.history.rows, ['17']);
        assert.equal(result.history.query, '');
        assert.match(result.history.machine, /旧コンプレッサ/);
        assert.equal(result.editId, '17');
        assert.deepEqual(result.guide, ['manual', '共通の手順']);
    });

    await t.test('consecutive period changes display the final pie and release superseded charts', async () => {
        const previous = await run(() => {
            const now = new Date();
            return app.getLocalDateString(new Date(now.getFullYear(), now.getMonth() - 1, 15));
        });
        await seed({ history: [
            { id: 'planned', machineId: 'm', date: day, taskId: 'weekly', taskContent: '包装機点検', scheduledPeriodDays: 7, workTime: 10 },
            { id: 'stopped', machineId: 'm', date: previous, isSudden: true, isDokatei: true, errorContent: 'コンベア停止', workTime: 45 }
        ] });
        const result = await run(async () => {
            app.dashboardPeriod = 'this_month';
            app.switchView('dashboard', { force: true });
            const canvas = () => document.getElementById('dashboard-pie-chart');
            const values = () => Chart.getChart(canvas())?.data.datasets[0].data.slice() || [];
            const change = period => {
                const select = document.getElementById('dashboard-filter-period');
                select.value = period; select.dispatchEvent(new Event('change', { bubbles: true }));
            };
            const startCanvas = canvas();
            change('last_month');
            const middleCanvas = canvas(), previousValues = values();
            change('this_month');
            await new Promise(resolve => setTimeout(resolve, 180));
            const current = values(), heading = document.querySelector('[data-dashboard-card="chart"]').textContent;
            const currentCanvas = canvas();
            change('yesterday');
            return { previousValues, current, heading, empty: values(), released: [startCanvas, middleCanvas, currentCanvas].every(old => !Chart.getChart(old)) };
        });
        assert.deepEqual(result.previousValues, [0, 0, 0, 45]);
        assert.deepEqual(result.current, [10, 0, 0, 0]);
        assert.match(result.heading, /今月\s*合計:\s*10分/);
        assert.deepEqual(result.empty, []);
        assert.equal(result.released, true);
    });

    await t.test('a width or case variation previews and merges one physical card, with reversible stock movements', async () => {
        await seed({ history: [{ id: 'seal-use', machineId: 'm', date: day, isSudden: true, errorContent: 'シール交換',
            replacedParts: [{ name: '旧パッキン', model: 'a1', count: 1, unit: '個' }] }] });
        await run(async () => {
            await store.runAtomicSaveBatch(() => {
                store.updatePartMaster('オイルシール', 'S2', { stock: 5, unit: '個' });
                store.updatePartMaster('旧パッキン', 'a1', { stock: 7, unit: '個' });
                store.updatePartMaster('別部品', 'a1', { stock: 3, unit: '個' });
            });
        });
        const result = await run(async () => {
            await app.openPartMasterModal('オイルシール', 'S2');
            const input = document.getElementById('pm-seeds');
            const enter = text => { input.value = text; input.dispatchEvent(new Event('input', { bubbles: true })); };
            enter('旧パッキン [Ａ１]\n旧ﾊﾟｯｷﾝ [A1]');
            const count = document.querySelectorAll('#pm-alias-stock-options select').length;
            enter('旧パッキン [Ａ１]');
            const select = document.querySelector('#pm-alias-stock-options select');
            const before = { count, model: select.dataset.model, stock: select.dataset.stock, selected: select.value,
                modes: [...select.options].map(o => o.value), hits: document.getElementById('pm-alias-preview').textContent };
            select.value = 'sum'; select.dispatchEvent(new Event('change', { bubbles: true }));
            const preview = document.getElementById('pm-alias-stock-total').textContent;
            await app.saveModalData('part-master');
            return { before, preview };
        });
        assert.deepEqual([result.before.count, result.before.model, result.before.stock, result.before.selected], [1, 'a1', '7', 'keep']);
        assert.deepEqual(result.before.modes, ['keep', 'sum', 'duplicate']);
        assert.match(result.before.hits, /該当履歴 1件/);
        assert.match(result.preview, /保存後の在庫 12 個/);
        await reloadApp(page, 'normalized alias stock merge');
        const balances = await run(async () => {
            await maintenanceLazyFeatures.loadNotebook();
            const state = () => Object.fromEntries(store.activeData.partsMaster.map(part => [part.name, [
                part.stock, store.getPartStockMovements(part.name, part.model).reduce((total, row) => total + row.delta, 0)
            ]]));
            const includesOldReceipt = () => store.getPartStockMovements('オイルシール', 'S2')
                .some(row => row.partName === '旧パッキン' && row.partModel === 'a1' && row.delta === 7);
            const merged = state();
            const mergedHasOldReceipt = includesOldReceipt();
            window.confirm = () => true;
            const log = store.activeData.systemActivityLogs.find(item => item.detail?.stockModes);
            await app.restoreDeletedPartMasterLog(log.id);
            return { merged, mergedHasOldReceipt, restored: state(), restoredHasOldReceipt: includesOldReceipt() };
        });
        assert.deepEqual(balances.merged, { オイルシール: [12, 12], 別部品: [3, 3] });
        assert.deepEqual(balances.restored, { オイルシール: [5, 5], 旧パッキン: [7, 7], 別部品: [3, 3] });
        assert.equal(balances.mergedHasOldReceipt, true);
        assert.equal(balances.restoredHasOldReceipt, false);
    });
});

test('maintenance ledger: reversible recurrence exclusions, empty cost charts, guide skills and numeric history deletion', { timeout: 120000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);
    const day = await run(() => app.getLocalDateString());
    const report = (id, title, extra = {}) => ({ id, machineId: 'm', date: day, errorContent: title, isSudden: true, ...extra });

    await t.test('legacy exclusions migrate only for unique IDs and a per-department exclusion can be restored later', async () => {
        await seed({ history: [report('shared', '搬送停止'), report('a', '搬送停止'), report('legacy', '検出異常')] });
        const original = await run(async () => {
            const id = store.data.currentDepartmentId;
            await store.runAtomicSaveBatch(() => {
                store.data.departments.push({ id: 'second', name: '別部署' });
                const copy = store.cloneStoredData(store.activeData);
                copy.history = copy.history.slice(0, 2);
                copy.history[1].id = 'b';
                store.data.deptData.second = copy;
            });
            localStorage.setItem('recurrence_group_excluded_history_ids', JSON.stringify(['shared', 'legacy']));
            return id;
        });
        const switchDepartment = async id => {
            const before = await page.evaluate('performance.timeOrigin');
            await run(id => {
                window.confirm = () => true;
                app.openDepartmentModal();
                [...document.querySelectorAll('.dept-item-btn')].find(b => b.dataset.id === id).click();
            }, id);
            await page.waitFor('performance.timeOrigin !== ' + before + ' && window.app && window.store?.data.currentDepartmentId === ' + JSON.stringify(id), 'recurrence department');
        };
        const state = () => run(() => ({
            excluded: [...app.getRecurrenceExcludedIds()].sort(),
            count: app.getHistoryAssistCandidates('m', '搬送停止').recurrence?.count || 0
        }));
        await reloadApp(page, 'legacy recurrence migration');
        assert.deepEqual(await state(), { excluded: ['legacy'], count: 2 });
        await run(async day => {
            await Promise.all([maintenanceLazyFeatures.loadNotebook(), maintenanceLazyFeatures.loadPhotos()]);
            app.openSuddenRecordModal(day);
            const machine = document.getElementById('s-machine-id');
            machine.value = 'm'; machine.dispatchEvent(new Event('change', { bubbles: true }));
            const button = document.querySelector('#s-history-assist-panel button.exclude[data-history-id="shared"]');
            button.closest('details').open = true;
            button.click();
        }, day);
        await page.waitFor('document.querySelector("#s-history-assist-panel [data-recurrence-exclusions] button[data-history-id=shared]")', 'undo available after group disappears');
        assert.deepEqual(await state(), { excluded: ['legacy', 'shared'], count: 0 });
        await run(() => app.closeModal());
        await switchDepartment('second');
        assert.deepEqual(await state(), { excluded: [], count: 2 });
        await switchDepartment(original);
        assert.deepEqual(await state(), { excluded: ['legacy', 'shared'], count: 0 });
        for (const id of ['shared', 'legacy']) {
            await run(async id => {
                await maintenanceLazyFeatures.loadNotebook();
                app.openRecurrenceGroupsModal();
                const list = document.querySelector('#modal-content [data-recurrence-exclusions]');
                list.open = true;
                list.querySelector('button[data-history-id="' + id + '"]').click();
            }, id);
            await page.waitFor('!app.getRecurrenceExcludedIds().has(' + JSON.stringify(id) + ') && !store._saveQueueRunning', 'recurrence exclusion restored');
        }
        await reloadApp(page, 'restored old exclusion stays restored');
        assert.deepEqual(await state(), { excluded: [], count: 2 });
    });

    await t.test('an empty cost period clears the plot and returning to a populated period redraws exactly its records', async () => {
        const previous = await run(() => { const now = new Date(); return app.getLocalDateString(new Date(now.getFullYear(), now.getMonth() - 1, 15)); });
        const cost = (name, price) => [{ name, price, count: 1, unit: '個' }];
        await seed({ history: [report('today', 'ローラー交換', { replacedParts: cost('ローラー', 1800) }),
            report('last', 'シール交換', { date: previous, replacedParts: cost('シール', 350) })] });
        const result = await run(async () => {
            app.switchView('analysis');
            document.getElementById('btn-analysis-machines').click();
            const canvas = () => document.getElementById('cost-ranking-chart');
            const choose = period => {
                const s = document.getElementById('analysis-filter-period');
                s.value = period; s.dispatchEvent(new Event('change', { bubbles: true }));
            };
            const area = document.getElementById('analysis-container');
            choose('today');
            const first = canvas(), firstValue = Chart.getChart(first).data.datasets[0].data[0];
            choose('yesterday');
            await new Promise(resolve => setTimeout(resolve, 100));
            const empty = { rows: area.querySelectorAll('tbody tr').length, message: area.querySelector('[role="status"]')?.textContent,
                total: area.textContent.match(/集計期間内\s*総コスト\s*(¥[\d,]+)/)?.[1], canvas: !!canvas() };
            choose('today'); choose('yesterday'); choose('all');
            const last = canvas(), lastValue = Chart.getChart(last).data.datasets[0].data[0];
            document.getElementById('btn-analysis-parts').click();
            return { firstValue, empty, lastValue, released: [first, last].every(c => !Chart.getChart(c)) };
        });
        assert.deepEqual(result, { firstValue: 1800, empty: { rows: 0, message: '対象データなし', total: '¥0', canvas: false }, lastValue: 2150, released: true });
    });

    await t.test('a visible standalone guide is unrated even without workers, can be rated, and later shares real experience', async () => {
        const title = '包装ベルトの張り調整';
        await seed({ history: [report('hidden', '非表示の手順', { isManualGuide: true, hideFromSkillMap: true, guide: { title: '非表示の手順' } })],
            manualGuideDrafts: [{ id: 'draft', isManualGuide: true, machineId: 'm', date: day, guide: { title: '下書き' } }], manualSkills: [], skillEvaluations: {} });
        const initial = await run(async title => {
            app.openManualGuideRegistration();
            document.getElementById('m-guide-machine').value = 'm';
            document.getElementById('m-guide-title').value = title;
            await app.submitManualGuideInit();
            const author = document.getElementById('g-author');
            author.value = '執筆者'; author.dispatchEvent(new Event('input', { bubbles: true }));
            const body = document.getElementById('g-text');
            body.innerText = '規定の張りを確認する'; body.dispatchEvent(new Event('input', { bubbles: true }));
            await app.saveModalData('guide');
            app.switchView('workers'); await app.renderWorkers();
            const data = app.getSkillMapData();
            const button = document.querySelector('#workers-container [data-guide-id]');
            const row = button.closest('tr').textContent;
            button.click();
            const opened = document.getElementById('g-title').value;
            app.closeModal();
            return { workers: data.workers, titles: data.allTaskEntries.map(([, info]) => info.label), row, opened };
        }, title);
        assert.deepEqual(initial.workers, []);
        assert.deepEqual(initial.titles, [title]);
        assert.match(initial.row, /未評価/);
        assert.equal(initial.opened, title);
        await run(async record => {
            await store.runAtomicSaveBatch(() => store.activeData.history.push(record));
            app.renderWorkers();
            const row = document.querySelector('#workers-container [data-guide-id]').closest('tr');
            row.querySelector('[data-val="△"]').click();
        }, report('employee', '別の点検', { workers: ['佐藤'] }));
        await page.waitFor('document.querySelector("#workers-container [data-guide-id]")?.closest("tr").querySelector(".skill-chip.active")?.dataset.val === "△"', 'guide skill rated');
        await reloadApp(page, 'guide skill rating');
        const continued = await run(async record => {
            await store.runAtomicSaveBatch(() => store.activeData.history.push(record));
            const data = app.getSkillMapData(), entries = data.allTaskEntries.filter(([, info]) => info.label === record.errorContent);
            const key = entries[0][0];
            return { count: entries.length, recorded: data.getEffectiveVal('鈴木', key), manual: data.getEffectiveVal('佐藤', key), writer: data.workers.includes('執筆者') };
        }, report('actual', title, { workers: ['鈴木'] }));
        assert.deepEqual(continued, { count: 1, recorded: '○', manual: '△', writer: false });
    });

    await t.test('deleting and undoing a numeric ID restores its original type, parts and linked notebook row', async () => {
        await seed({ history: [report(17, 'シール交換', { stockTracking: 'ledger', replacedParts: [{ name: 'シール', model: '', count: 2, unit: '個' }] }),
            report('017', '別の記録')], partsMaster: [{ name: 'シール', model: '', stock: 8, unit: '個' }],
            partStockMovements: [{ partName: 'シール', partModel: '', delta: -2, source: 'maintenance', sourceId: '17', unit: '個' }],
            shiftNotebooks: { [day]: { sharedRows: [{ id: 'note', suddenRegistered: true, suddenHistoryId: 17 }] } } });
        const read = () => run(day => {
            const note = store.activeData.shiftNotebooks[day].sharedRows[0];
            return { ids: store.activeData.history.map(h => h.id), stock: store.getPartMaster('シール', '').stock, link: note.suddenHistoryId, registered: note.suddenRegistered };
        }, day);
        const original = await read();
        const cancelled = await run(async () => {
            app.switchView('history');
            await app.openHistoryEditForm('17');
            let prompted = false;
            window.confirm = () => { prompted = true; return false; };
            document.querySelector('#modal-container .danger-btn[data-history-id]').click();
            return prompted;
        });
        assert.equal(cancelled, true);
        assert.deepEqual(await read(), original);
        await run(() => { window.confirm = () => true; document.querySelector('#modal-container .danger-btn[data-history-id]').click(); });
        await page.waitFor('document.querySelector(".history-delete-undo-toast button")', 'numeric history can be restored');
        assert.deepEqual(await read(), { ids: ['017'], stock: 10, link: '', registered: false });
        await run(() => document.querySelector('.history-delete-undo-toast button').click());
        await page.waitFor('!document.querySelector(".history-delete-undo-toast") && !store._saveQueueRunning', 'numeric history undo saved');
        await reloadApp(page, 'numeric ID and stock after undo');
        assert.deepEqual(await read(), original);
    });
});

test('maintenance ledger: incomplete plans, memo date switches, recorded units and calendar lines', { timeout: 120000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);
    const today = await run(() => app.getLocalDateString());

    await t.test('a partially entered or cleared plan stays editable until corrected or explicitly deleted', async () => {
        await seed({});
        const entered = await run(async date => {
            app.openMachineModal('m');
            const row = document.querySelector('.task-row');
            const content = row.querySelector('.t-content');
            row.querySelector('.t-period').value = '7';
            row.querySelector('.t-start').value = date;
            row.querySelector('.t-workers').value = '佐藤';
            await app.saveModalData('machine');
            const invalid = [document.activeElement === content, content.validationMessage, store.getTasks('m').length];
            content.value = '給油点検';
            await app.saveModalData('machine');
            const task = store.getTasks('m')[0];
            return { invalid, saved: [task.content, task.startDate, task.periodDays, task.workers] };
        }, today);
        assert.deepEqual(entered.invalid, [true, 'この点検予定の作業内容を入力してください。', 0]);
        assert.deepEqual(entered.saved, ['給油点検', today, 7, ['佐藤']]);
        await reloadApp(page, 'new weekly plan');
        const result = await run(async () => {
            app.openMachineModal('m');
            const row = document.querySelector('.task-row');
            const content = row.querySelector('.t-content');
            content.value = '　 ';
            await app.saveModalData('machine');
            const retained = [content.validity.customError, store.getTasks('m')[0].content];
            const original = window.confirm;
            try {
                window.confirm = () => false;
                row.querySelector('[title="削除"]').click();
                retained.push(row.isConnected);
                window.confirm = () => true;
                row.querySelector('[title="削除"]').click();
                while (app._safeEditBusy) await new Promise(requestAnimationFrame);
                retained.push(!row.isConnected);
            } finally { window.confirm = original; }
            app.addTaskRow();
            document.getElementById('f-machine-remarks').value = '点検予定なし';
            await app.saveModalData('machine');
            return [retained, store.getTasks('m').length, store.getMachines()[0].remarks];
        });
        assert.deepEqual(result, [[true, '給油点検', true, true], 0, '点検予定なし']);
    });

    await t.test('rapid clicks on memo icons, delayed writes and a failed date switch retain both days', async () => {
        await seed({ memos: {} });
        await page.send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
        await run(() => {
            app.calendarCompactMode = false;
            app.switchView('calendar', { force: true });
            app.renderCalendar();
        });
        const clickDay = async (...skip) => {
            const point = await run(skip => {
                for (const icon of document.querySelectorAll('#calendar-days .calendar-day-memo')) {
                    const day = Number(icon.closest('.day-cell').querySelector('.day-number').textContent);
                    const date = app.getLocalDateString(new Date(app.currentDate.getFullYear(), app.currentDate.getMonth(), day));
                    const r = icon.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
                    if (!skip.includes(date) && document.elementFromPoint(x, y)?.closest('.calendar-day-memo') === icon) return { date, x, y };
                }
                throw Error('No visible memo icon');
            }, skip);
            for (const type of ['mousePressed', 'mouseReleased']) {
                await page.send('Input.dispatchMouseEvent', { type, x: point.x, y: point.y, button: 'left', clickCount: 1 });
            }
            return point.date;
        };
        const first = await clickDay();
        await page.send('Input.insertText', { text: '一日目の給油依頼' });
        await run(() => {
            const write = store.writeSaveSnapshot;
            const gate = new Promise(resolve => { window.releaseMemoWrite = resolve; });
            store.writeSaveSnapshot = async function (...args) {
                window.memoWriteStarted = true;
                await gate;
                return write.apply(this, args);
            };
            window.restoreMemoWrite = () => { store.writeSaveSnapshot = write; window.releaseMemoWrite(); };
        });
        let last;
        try {
            const second = await clickDay(first);
            await page.waitFor('window.memoWriteStarted', 'first memo write pending');
            last = await clickDay(first, second);
            assert.deepEqual(await run(() => [document.querySelectorAll('.calendar-memo-editor-popover').length,
                app._calendarMemoEditorDate, document.querySelector('.calendar-memo-editor-text').value]), [1, first, '一日目の給油依頼']);
        } finally { await run(() => window.restoreMemoWrite()); }
        await page.waitFor('app._calendarMemoEditorDate === ' + JSON.stringify(last), 'last clicked memo open');
        await page.send('Input.insertText', { text: '次の日の点検依頼' });
        assert.deepEqual(await run(() => [document.querySelectorAll('.calendar-memo-editor-popover').length,
            document.activeElement.className, document.activeElement.value]), [1, 'calendar-memo-editor-text', '次の日の点検依頼']);
        const retry = await run(async (first, last) => {
            const write = store.writeSaveSnapshot;
            try {
                store.writeSaveSnapshot = async () => { throw Error('test write failure'); };
                await app.openCalendarMemoEditor(first);
            } finally { store.writeSaveSnapshot = write; }
            const retained = [app._calendarMemoEditorDate, document.querySelector('.calendar-memo-editor-text').value,
                !!document.querySelector('.calendar-memo-editor-popover .edit-save-error')];
            await app.openCalendarMemoEditor(first);
            retained.push(app._calendarMemoEditorDate, document.querySelector('.calendar-memo-editor-text').value);
            document.querySelector('.calendar-memo-editor-discard').click();
            return retained;
        }, first, last);
        assert.deepEqual(retry, [last, '次の日の点検依頼', true, first, '一日目の給油依頼']);
        await reloadApp(page, 'both calendar memos persisted');
        assert.deepEqual(await run(() => store.activeData.memos), { [first]: '一日目の給油依頼', [last]: '次の日の点検依頼' });
    });

    await t.test('registration offers recorded units, converts compatible weights and explains conflicting history', async () => {
        await seed({ history: [{ id: 'r', date: today, machineId: 'm', isSudden: true, errorContent: '交換',
            replacedParts: [{ name: '駆動ベルト', model: 'B1', count: 4, unit: '本' }] }] });
        const result = await run(async () => {
            app.switchView('analysis', { force: true });
            app.setAnalysisMode('parts');
            document.querySelector('#analysis-container [data-part-name]').click();
            const field = document.getElementById('pm-unit');
            const initial = [field.value, field.checkValidity()];
            field.value = '個';
            field.dispatchEvent(new Event('change'));
            initial.push(field.checkValidity());
            field.value = '本';
            field.dispatchEvent(new Event('change'));
            document.getElementById('pm-stock').value = '8';
            await app.saveModalData('part-master');
            return initial;
        });
        assert.deepEqual(result, ['本', true, false]);
        await reloadApp(page, 'custom unit part master');
        assert.deepEqual(await run(() => {
            const part = store.getPartMaster('駆動ベルト', 'Ｂ１');
            return [part.unit, part.stock, store.activeData.history[0].replacedParts[0].count];
        }), ['本', 8, 4]);
        await seed({ history: [{ id: 'r', date: today, machineId: 'm', replacedParts: [
            { name: '油', model: 'G1', count: 1, unit: 'kg' }, { name: '油', model: 'Ｇ１', count: 25, unit: 'g' },
            { name: '板', model: 'A1', count: 2, unit: '枚' }] }],
            partStockMovements: [{ partName: '板', partModel: 'Ａ１', unit: '本', quantity: 1 }] });
        const alternate = await run(() => {
            app.openPartMasterModal();
            const name = document.getElementById('pm-name'), model = document.getElementById('pm-model'), field = document.getElementById('pm-unit');
            const blank = field.value;
            name.value = '油'; model.value = 'Ｇ１'; model.dispatchEvent(new Event('input'));
            const weight = [field.value, field.checkValidity()];
            name.value = '板'; model.value = 'a1'; model.dispatchEvent(new Event('input'));
            return [blank, weight, field.value, field.checkValidity(), document.getElementById('pm-unit-hint').textContent];
        });
        assert.deepEqual(alternate.slice(0, 4), ['個', ['g', true], '', false]);
        assert.match(alternate[4], /本.*枚|枚.*本/);
    });

    await t.test('the date menu and its completion buttons follow the calendar line filter and recorded lines', async () => {
        const machines = [{ id: 11, name: '包装機', model: 'W1', category: '包装', lineNo: '1' },
            { id: 'm2', name: '充填機', model: 'F2', category: '充填', lineNo: '2' }];
        await seed({ machines, tasks: machines.map((m, i) => ({ id: 't' + i, machineId: m.id, content: m.name + '点検', startDate: today, periodDays: 0 })),
            history: [
                { id: 'r1', machineId: '11', date: today, isSudden: true, errorContent: '包装の復旧' },
                { id: 'r2', machineId: 'm2', date: today, isSudden: true, errorContent: '充填の復旧' },
                { id: 'r3', machineId: 'm2', lineNo: '1', date: today, isSudden: true, errorContent: '移設前の復旧' }
            ] });
        await reloadApp(page, 'two calendar lines');
        await run(() => { app.calendarCompactMode = false; app.switchView('calendar', { force: true }); });
        const inspect = line => run(line => {
            const select = document.getElementById('cal-filter-line');
            select.value = line; select.dispatchEvent(new Event('change', { bubbles: true }));
            const cell = document.querySelector('#calendar-days .today');
            const badges = cell.querySelectorAll('.event-badge').length;
            cell.click();
            const menu = document.getElementById('modal-content');
            const planned = [...menu.querySelectorAll('button[onclick*="openCompletionForm"]')];
            const history = [...menu.querySelectorAll('button[onclick*="openHistoryEditForm"]')];
            const ids = (buttons, field) => buttons.map(b => b.getAttribute('onclick').match(field)[1]).sort();
            const idsShown = [badges, ids(planned, /openCompletionForm\('([^']+)'/), ids(history, /openHistoryEditForm\('([^']+)'/)];
            planned[0].click();
            idsShown.push(document.getElementById('c-task-id').value);
            app.closeModal();
            return idsShown;
        }, line);
        assert.deepEqual(await inspect('1'), [3, ['t0'], ['r1', 'r3'], 't0']);
        assert.deepEqual(await inspect('2'), [2, ['t1'], ['r2'], 't1']);
        assert.deepEqual(await inspect('all'), [5, ['t0', 't1'], ['r1', 'r2', 'r3'], 't0']);
    });
});

test('maintenance ledger: consumption units, CSV equipment identity, memo deletion and live line choices', { timeout: 120000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);
    const today = await run(() => app.getLocalDateString());

    await t.test('editing notes preserves the original unit and using a registered part deducts that unit from stock', async () => {
        const prior = { id: 'prior', machineId: 'm', date: today, category: 'parts', isSudden: true,
            errorContent: 'ベルト交換', notes: '交換済', workers: ['佐藤'], workTime: 15,
            replacedParts: [{ name: '駆動ベルト', model: 'B1', count: 4, unit: '本', price: 250 }] };
        await seed({ history: [prior] });
        assert.equal(await run(async () => {
            app.openHistoryEditForm('prior');
            const unit = document.querySelector('#s-parts-container .p-unit').value;
            document.getElementById('e-notes').value = '張りを確認済み';
            await app.saveModalData('edit-history');
            return unit;
        }), '本');
        await reloadApp(page, 'edited usage with original unit');
        assert.deepEqual(await run(() => {
            const h = store.activeData.history[0];
            return [h.notes, h.replacedParts[0].count, h.replacedParts[0].unit];
        }), ['張りを確認済み', 4, '本']);

        await seed({ history: [prior], partsMaster: [{ name: '駆動ベルト', model: 'b1', stock: 8, unit: '本', price: 250 }] });
        const fields = await run(async () => {
            app.openSuddenRecordModal();
            const field = id => document.getElementById(id);
            field('s-machine-id').value = 'm'; app.onSuddenMachineChange('m');
            field('s-content').value = 'ベルト交換'; field('s-category').value = 'parts';
            field('s-workers').value = '佐藤'; field('s-work-time').value = '15';
            app.addPartRow(null, true);
            const row = document.querySelector('#s-parts-container .part-row');
            const search = row.querySelector('.p-master-search'), unit = row.querySelector('.p-unit');
            search.value = '駆動ベルト'; search.dispatchEvent(new Event('input', { bubbles: true }));
            row.querySelector('.part-master-result').click();
            row.querySelector('.p-count').value = '1';
            const initial = unit.value;
            unit.value = 'g'; unit.dispatchEvent(new Event('change', { bubbles: true }));
            await app.saveModalData('sudden');
            const rejected = !unit.validity.valid && store.activeData.history.length === 1;
            unit.value = '本'; unit.dispatchEvent(new Event('change', { bubbles: true }));
            await app.saveModalData('sudden');
            return [initial, rejected];
        });
        assert.deepEqual(fields, ['本', true]);
        await reloadApp(page, 'custom unit stock deduction');
        assert.deepEqual(await run(() => {
            const usage = store.activeData.history.find(h => h.id !== 'prior').replacedParts[0];
            const move = store.activeData.partStockMovements[0];
            return [usage.count, usage.unit, store.getPartMaster('駆動ベルト', 'B1').stock, move.delta, move.unit];
        }), [1, '本', 7, -1, '本']);
    });

    await t.test('an explicitly selected CSV machine retains its line and identity through export and import', async () => {
        const machines = [['P1', '1'], ['P2', '2'], [0, '2']].map(([id, lineNo]) => ({ id, lineNo, name: '包装機', model: 'PK-10' }));
        await seed({ machines });
        const output = await run(async day => {
            app.openHistoryCsvBuilder();
            const row = document.querySelector('#history-csv-builder-body tr');
            const field = key => row.querySelector('[data-field="' + key + '"]');
            const choices = [...document.querySelectorAll('#history-csv-machine-options option')];
            const choice = choices.find(option => option.dataset.id === '0');
            field('date').value = day; field('line').value = '2'; field('content').value = '包装ずれを調整';
            field('machine').value = choice.value; field('machine').dispatchEvent(new Event('change', { bubbles: true }));
            const selected = [field('line').value, field('machine').value, field('model').value];
            const originalDownload = app.downloadCSV;
            let csv;
            try { app.downloadCSV = (_, text) => { csv = text; }; app.downloadHistoryCsvBuilder(); } finally { app.downloadCSV = originalDownload; }
            const [headers, data] = app.parseCSV(csv);
            field('line').value = '1';
            const edited = app.getHistoryCsvBuilderRows()[0];
            app.openHistoryImportModal();
            const transfer = new DataTransfer();
            transfer.items.add(new File([csv], '履歴.csv', { type: 'text/csv' }));
            document.getElementById('hist-csv-upload').files = transfer.files;
            const confirm = window.confirm;
            try { window.confirm = () => true; await app.processHistoryImportCSV(); } finally { window.confirm = confirm; }
            return { choices: choices.map(o => o.value), selected, exported: [data[headers.indexOf('ライン')], data[headers.indexOf('設備ID')]],
                manual: [edited[1], edited[headers.indexOf('設備ID')]] };
        }, today);
        assert.equal(new Set(output.choices).size, 3);
        assert.match(output.choices[0], /1号ライン/);
        assert.match(output.choices[2], /2号ライン/);
        assert.deepEqual(output.selected, ['2', '包装機', 'PK-10']);
        assert.deepEqual(output.exported, ['2号ライン', '0']);
        assert.deepEqual(output.manual, ['1号ライン', '']);
        await reloadApp(page, 'imported selected machine');
        assert.deepEqual(await run(() => store.activeData.history.map(h => [h.machineId, h.lineNo])), [[0, '2']]);
    });

    await t.test('cancelling memo deletion keeps the editor, its text and focus in both calendar modes', async () => {
        const other = await run(() => app.getLocalDateString(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() === 1 ? 2 : 1)));
        await seed({ memos: { [today]: '朝の引き継ぎ', [other]: '別日のメモ' } });
        const result = await run(async (today, other) => {
            const originalConfirm = window.confirm;
            const results = [];
            try {
                app.switchView('calendar', { force: true });
                for (const compact of [false, true]) {
                    app.calendarCompactMode = compact; app.renderCalendar();
                    const icon = document.querySelector('#calendar-days .today .calendar-day-memo-delete');
                    // The day menu opens the editor without a reference to a grid icon.
                    app.openCalendarMemoEditor(today, null, { returnToDayMenu: true });
                    const editor = app._calendarMemoEditor, area = editor.querySelector('textarea');
                    area.value += '／追加で給油'; window.confirm = () => false;
                    icon.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
                    icon.click();
                    await store.waitForSaveQueueIdle();
                    results.push([app._calendarMemoEditor === editor, document.activeElement === area, area.value, store.activeData.memos[today]]);
                    editor.querySelector('.calendar-memo-editor-discard').click();
                }
                app.openCalendarMemoEditor(today);
                const area = app._calendarMemoEditor.querySelector('textarea');
                area.value = '作業中'; window.confirm = () => true;
                await app.deleteDayMemo(other);
                results.push([app._calendarMemoEditorDate, area.value, store.activeData.memos[other] ?? null]);
                const write = store.writeSaveSnapshot;
                try {
                    store.writeSaveSnapshot = async () => { throw Error('test write failure'); };
                    await app.deleteDayMemo(today);
                } finally { store.writeSaveSnapshot = write; }
                results.push([app._calendarMemoEditorDate, area.value, store.activeData.memos[today]]);
                await app.deleteDayMemo(today);
            } finally { window.confirm = originalConfirm; }
            return results;
        }, today, other);
        const cancelled = [true, true, '朝の引き継ぎ／追加で給油', '朝の引き継ぎ'];
        assert.deepEqual(result, [cancelled, cancelled, [today, '作業中', null], [today, '作業中', '朝の引き継ぎ']]);
        await reloadApp(page, 'confirmed calendar memo deletions');
        assert.deepEqual(await run(() => store.activeData.memos), {});
    });

    await t.test('saving a new machine and guide refreshes line choices and preserves existing selections', async () => {
        await seed({ machines: [{ id: 'm1', name: '包装機', model: 'W1', lineNo: '1', category: '搬送' }],
            history: [{ id: 'g1', machineId: 'm1', date: today, lineNo: '1', isManualGuide: true, guide: { title: '包装手順', text: '包装を確認' } }] });
        const result = await run(async () => {
            const field = id => document.getElementById(id);
            const ids = ['cal-filter-line', 'hist-filter-line', 'guides-filter-line'];
            const options = () => ids.map(id => [...field(id).options].map(o => o.value));
            app.switchView('guides', { force: true });
            const before = options();
            app.calLineFilter = '1';
            for (const id of ids) field(id).value = '1';
            app.openMachineModal();
            field('f-machine-name').value = '充填機'; field('f-machine-model').value = 'F2';
            field('f-machine-category').value = '搬送'; field('f-machine-line-no').value = '2';
            await app.saveModalData('machine');
            const machine = store.getMachines().find(m => m.name === '充填機');
            app.openManualGuideRegistration();
            field('m-guide-machine').value = machine.id; field('m-guide-title').value = '充填手順';
            await app.submitManualGuideInit();
            field('g-text').innerText = '流量を確認'; field('g-text').dispatchEvent(new Event('input', { bubbles: true }));
            await app.saveModalData('guide');
            const after = options(), preserved = ids.map(id => field(id).value);
            field('guides-filter-line').value = '2'; field('guides-filter-line').dispatchEvent(new Event('change'));
            const shown = [...document.querySelectorAll('#guides-container h4')].map(h => h.textContent.trim());
            return { before, after, preserved, shown };
        });
        assert.deepEqual(result.before, [['all','1'], ['all','1'], ['all','1','COMMON_ONLY']]);
        assert.deepEqual(result.after, [['all','1','2'], ['all','1','2'], ['all','1','2','COMMON_ONLY']]);
        assert.deepEqual(result.preserved, ['1', '1', '1']);
        assert.deepEqual(result.shown, ['充填手順']);
    });
});

test('maintenance ledger: CSV validation, retained inspections, durable photos and in-place guide reference', { timeout: 120000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);
    const day = await run(() => app.getLocalDateString());

    await t.test('CSV export focuses the invalid row and round-trips explicit zero and decimal values', async () => {
        await seed({});
        const result = await run(async day => {
            app.openHistoryCsvBuilder();
            const rows = () => [...document.querySelectorAll('#history-csv-builder-body tr')];
            const field = (row, key) => row.querySelector(`[data-field="${key}"]`);
            const first = rows()[0];
            for (const [key, value] of Object.entries({date:day, machine:'試験機', content:'予備の点検', partName:'予備品', partCount:'0'})) field(first, key).value = value;
            app.addHistoryCsvBuilderRow({ date:day, machine:'試験機', content:'ベルト交換', partName:'ベルト', partPrice:'800' });
            const second = rows()[1];
            const original = app.downloadCSV, confirm = window.confirm;
            let csv, downloads = 0;
            try {
                app.downloadCSV = (_, data) => { csv = data; downloads++; };
                const check = (changes = {}) => {
                    for (const [key, value] of Object.entries(changes)) field(second, key).value = value;
                    app.downloadHistoryCsvBuilder();
                    const input = document.activeElement;
                    return [rows().indexOf(input.closest('tr')), input.dataset.field, input.validationMessage, downloads];
                };
                const invalid = [check(), check({partCount:'-1'}), check({partCount:'0.125', time:'-5'}),
                    check({time:'.5', partPrice:'-1'}), check({partPrice:'800', partName:''})];
                field(second, 'partName').value = 'ベルト';
                field(second, 'partUnit').value = 'g';
                app.downloadHistoryCsvBuilder();
                app.openHistoryImportModal();
                const transfer = new DataTransfer();
                transfer.items.add(new File([csv], '点検.csv', {type:'text/csv'}));
                document.getElementById('hist-csv-upload').files = transfer.files;
                window.confirm = () => true;
                await app.processHistoryImportCSV();
                return { invalid, downloads, history: store.activeData.history.map(h =>
                    [h.replacedParts[0].name, h.replacedParts[0].count, h.replacedParts[0].unit, Number(h.workTime || 0), app.calculateHistoryPartCost(h)]) };
            } finally { app.downloadCSV = original; window.confirm = confirm; }
        }, day);
        assert.deepEqual(result.invalid.map(([row, key, message, downloads]) => [row, key, message.includes('入力2行目'), downloads]),
            ['partCount','partCount','time','partPrice','partName'].map(key => [1, key, true, 0]));
        assert.equal(result.downloads, 1);
        assert.deepEqual(result.history.sort(), [['ベルト', 0.125, 'g', 0.5, 100], ['予備品', 0, '個', 0, 0]].sort());
    });

    await t.test('a retained one-off stays overdue across months until its scheduled occurrence is completed', async () => {
        const due = await run(() => { const d = new Date(); d.setDate(0); return app.getLocalDateString(d); });
        const once = { id:'once', machineId:'m', content:'カバー点検', periodDays:0, startDate:due };
        await seed({ tasks:[once, {...once,id:'cancel',scheduleCancelled:true}, {...once,id:'archive'}, {...once,id:'legacy'},
            {...once,id:'today',startDate:day}, {...once,id:'recur',periodDays:7,deleted:true}, {...once,id:'missing',machineId:'removed'}],
            history:[{id:'completed',taskId:'legacy',date:due,scheduledDate:due}],
            archivedMaintenanceTasks:['archive'] });
        const result = await run(async due => {
            const telop = () => document.getElementById('cal-telop-text').textContent;
            const count = () => document.getElementById('cal-stat-remaining').textContent;
            const otherScreens = () => {
                app.renderDashboard();
                const dashboard = document.querySelector('#today-overdue-inspections > summary').textContent;
                app.openEquipmentWorkspace('m');
                const equipment = document.querySelector('[data-equipment-section="overdue"]').dataset.itemCount;
                app.closeModal();
                return [dashboard, equipment];
            };
            app.switchView('calendar', {force:true});
            app.openMachineModal('m');
            const confirm = window.confirm;
            try {
                window.confirm = () => true;
                const row = document.querySelector('#f-tasks-container .t-id[value="once"]').closest('.task-row');
                row.querySelector('button[title="削除"]').click();
                await store.waitForSaveQueueIdle();
            } finally { window.confirm = confirm; }
            app.closeModal(); app.renderCalendar();
            const otherMonth = telop();
            const beforeCompletion = otherScreens();
            app.currentDate = new Date(due + 'T12:00:00'); app.renderCalendar();
            const calendarCount = count();
            app.openDayQuickMenu(due);
            document.querySelector('#modal-content button[onclick*="openCompletionForm"]').click();
            document.getElementById('c-workers').value = '佐藤';
            document.getElementById('c-category').value = 'machine';
            document.getElementById('c-work-time').value = '10';
            await app.saveModalData('complete');
            app.renderCalendar();
            return { otherMonth, calendarCount, beforeCompletion, after:telop(), left:count(), afterCompletion:otherScreens(), deleted:store.activeData.tasks.find(t => t.id === 'once').deleted,
                completed:store.activeData.history.find(h => h.taskId === 'once')?.scheduledDate };
        }, due);
        assert.match(result.otherMonth, /1件.*カバー点検/);
        assert.equal(result.calendarCount, '1'); assert.equal(result.deleted, true);
        assert.deepEqual(result.beforeCompletion, ['未実施の点検（期限超過） 1 件', '1']);
        assert.deepEqual(result.afterCompletion, ['未実施の点検（期限超過） 0 件', '0']);
        assert.equal(result.completed, due); assert.equal(result.left, '0');
        assert.match(result.after, /未完了の定期メンテナンスはありません/);
    });

    await t.test('duplicate photo cleanup preserves the review and selection on failure and commits once on retry', async () => {
        const src = await run(() => document.createElement('canvas').toDataURL());
        await seed({
            photoManagerLibrary: [{ id:'keep', name:'残す写真', src }, { id:'copy', name:'整理する写真', src }],
            photoManagerTrash: [], photoManagerNames: { copy:'点検箇所' },
            photoManagerOverlays: { copy:[{ mode:'mosaic', x:20, y:50 }] }, photoManagerSvgPreviewColors: { copy:'#ffffff' }
        });
        const result = await run(async () => {
            app.switchView('photos');
            const selection = app.ensurePhotoManagerSelectionStore();
            selection.add('keep'); selection.add('copy');
            app.openPhotoManagerDuplicateReview();
            const review = document.getElementById('photo-manager-review-overlay');
            const button = review.querySelector('button[onclick*="executePhotoManagerDuplicateCleanup"]');
            const status = review.querySelector('[data-duplicate-status]');
            const write = store.writeSaveSnapshot, execute = app.executePhotoManagerDuplicateCleanup;
            const confirm = window.confirm, notice = app.showPhotoManagerNotice, notices = [];
            let confirmations = 0, writes = 0, pending, started, release;
            const ready = new Promise(resolve => { started = resolve; });
            const gate = new Promise(resolve => { release = resolve; });
            try {
                window.confirm = () => { confirmations++; return true; };
                app.showPhotoManagerNotice = text => notices.push(text);
                app.executePhotoManagerDuplicateCleanup = function (control) { return pending = execute.call(this, control); };
                store.writeSaveSnapshot = async () => { writes++; started(); await gate; throw Error('保存容量のテスト'); };
                button.click();
                await ready;
                const repeated = await execute.call(app, button);
                const waiting = { visible:review.isConnected, disabled:button.disabled, text:status.textContent, notices:[...notices] };
                app.renderPhotoManager();
                release();
                await pending;
                const afterFailure = { ids:store.activeData.photoManagerLibrary.map(item => item.id),
                    trash:store.activeData.photoManagerTrash.length, name:store.activeData.photoManagerNames.copy,
                    mark:store.activeData.photoManagerOverlays.copy[0].mode, color:store.activeData.photoManagerSvgPreviewColors.copy,
                    selected:[...selection].sort(), visible:review.isConnected, disabled:button.disabled, text:status.textContent, notices:[...notices] };
                store.writeSaveSnapshot = function (...args) { writes++; return write.apply(this, args); };
                button.click();
                await pending;
                return { waiting, repeated, afterFailure, confirmations, writes, notices, closed:!review.isConnected, selected:[...selection] };
            } finally {
                release(); window.confirm = confirm; app.showPhotoManagerNotice = notice;
                store.writeSaveSnapshot = write; app.executePhotoManagerDuplicateCleanup = execute;
            }
        });
        assert.equal(result.repeated, false);
        assert.deepEqual(result.waiting, { visible:true, disabled:true, text:'重複画像の整理を保存しています…', notices:[] });
        assert.deepEqual(result.afterFailure, { ids:['keep','copy'], trash:0, name:'点検箇所', mark:'mosaic', color:'#ffffff',
            selected:['copy','keep'], visible:true, disabled:false, text:'重複画像を整理できませんでした。保存容量のテスト', notices:[] });
        assert.deepEqual([result.confirmations, result.writes, result.closed, result.selected, result.notices],
            [2, 2, true, ['keep'], ['1件の重複画像を削除しました。']]);
        await reloadApp(page, 'duplicate photo cleanup and trash persisted');
        const saved = await run(() => [store.activeData.photoManagerLibrary.map(item => item.id),
            store.activeData.photoManagerTrash.map(item => item.id), store.activeData.photoManagerNames.copy ?? null]);
        assert.deepEqual(saved, [['keep'], ['copy'], null]);
    });

    await t.test('machine and guide photos acknowledge durable saves and retry library and direct file choices', async () => {
        const png = await run(() => document.createElement('canvas').toDataURL());
        const old = [{ source:'photoManagerVideo', videoId:'prior-video' }, { src:png, marks:[{type:'rect',x:0.2}], printSize:45 }];
        await seed({ machines:[{id:'m', name:'試験機', model:'X1'}, {id:'other', name:'乾燥機', model:'Y2'}],
            photoManagerLibrary:[{id:'selected', name:'現場写真', src:png}], history:[{id:'g', machineId:'other', date:day, isManualGuide:true,
                guide:{title:'点検手順', text:'[[写真2]]を確認', photos:old}}] });
        for (const view of ['machines', 'guides']) {
            const result = await run(async view => {
                app.machineMaintenanceListMode = false; app.switchView(view, {force:true});
                const machine = view === 'machines';
                (machine ? [...document.querySelectorAll('#machines-list button[onclick*="openMachinePhotoChoice"]')].find(b => b.getAttribute('onclick').includes("'m'"))
                    : document.querySelector('#guides-container button[onclick*="openGuidePhotoChoice"]')).click();
                const choice = document.querySelector('#image-source-choice-list input[value="selected"]');
                choice.checked = true;
                const state = () => machine ? (store.getMachines().find(m => m.id === 'm').photo || null) : store.activeData.history[0].guide.photos;
                const before = JSON.stringify(state());
                const write = store.writeSaveSnapshot;
                let start, release, writes = 0;
                const ready = new Promise(resolve => { start = resolve; }), gate = new Promise(resolve => { release = resolve; });
                const notice = document.querySelector('.five-s-photo-save-toast');
                notice?.remove();
                let pending, rollback, selection;
                try {
                    store.writeSaveSnapshot = async () => { writes++; start(); await gate; throw new DOMException('写真の書込試験', 'QuotaExceededError'); };
                    const first = app.applySelectedImageSourceChoice(), second = app.applySelectedImageSourceChoice();
                    await ready;
                    pending = !!document.querySelector('#image-source-choice-overlay') && !document.querySelector('.five-s-photo-save-toast');
                    release(); await Promise.all([first, second]); await store.waitForSaveQueueIdle();
                    rollback = before === JSON.stringify(state());
                    selection = choice.checked && choice.isConnected && document.querySelector('.image-source-choice-foot').textContent.includes('再試行');
                } finally { release(); store.writeSaveSnapshot = write; }
                const retry = await app.applySelectedImageSourceChoice(); await store.waitForSaveQueueIdle();
                return { pending, rollback, selection, writes, retry, closed: !document.querySelector('#image-source-choice-overlay') };
            }, view);
            assert.deepEqual(result, {pending:true, rollback:true, selection:true, writes:1, retry:true, closed:true});
        }
        await reloadApp(page, 'committed representative photos');
        const [machinePhoto, attachments, body, firstKey] = await run(() => {
            const guide = store.activeData.history[0].guide;
            return [store.getMachines().find(m => m.id === 'm').photo, guide.photos, guide.text, '1|' + app.hashPhotoManagerSrc(guide.photos[2].src)];
        });
        const { attachmentKey, ...cover } = attachments[0];
        assert.ok(typeof attachmentKey === 'string' && attachmentKey.length > 0 && attachmentKey !== firstKey);
        assert.deepEqual([machinePhoto, [cover, ...attachments.slice(1)], body],
            [png, [{src:png, marks:[], printSize:72}, old[0], {...old[1], attachmentKey:firstKey}], '[[写真3]]を確認']);

        await run(async () => {
            await Promise.all([maintenanceLazyFeatures.loadNotebook(), maintenanceLazyFeatures.loadPhotos()]);
            app.openMachinePhotoChoice('other');
            const input = document.getElementById('machine-photo-quick-input');
            input.addEventListener('click', event => event.preventDefault(), { once:true });
            app.chooseImageSourceDirectFile();
            const transfer = new DataTransfer();
            transfer.items.add(new File(['<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><rect width="8" height="8"/></svg>'], '乾燥機.svg', {type:'image/svg+xml'}));
            input.files = transfer.files;
            window.originalPhotoWrite = store.writeSaveSnapshot;
            store.writeSaveSnapshot = async () => { throw Error('ファイルの保存試験'); };
            input.dispatchEvent(new Event('change', {bubbles:true}));
        });
        try {
            await page.waitFor("!!document.querySelector('.quick-photo-retry')", 'local file retained after failure');
            assert.match(await run(() => document.querySelector('.image-source-choice-foot').innerText), /乾燥機\.svg/);
        } finally {
            await run(() => { store.writeSaveSnapshot = window.originalPhotoWrite; delete window.originalPhotoWrite; });
        }
        await run(() => document.querySelector('.quick-photo-retry').click());
        await page.waitFor("!!document.querySelector('#image-source-choice-list input:checked')", 'retried file selected for review');
        assert.equal(await run(async () => { const saved = await app.applySelectedImageSourceChoice(); await store.waitForSaveQueueIdle(); return saved; }), true);
        await reloadApp(page, 'local file attached after retry');
        assert.match(await run(() => store.getMachines().find(m => m.id === 'other').photo), /^data:image\/svg\+xml/);
        const switched = await run(async () => {
            await Promise.all([maintenanceLazyFeatures.loadNotebook(), maintenanceLazyFeatures.loadPhotos()]);
            app.openGuidePhotoChoice('g');
            const src = store.getMachines().find(m => m.id === 'other').photo;
            const id = store.activeData.photoManagerLibrary.find(item => item.src === src).id;
            [...document.querySelectorAll('#image-source-choice-list input')].find(input => input.value === id).checked = true;
            const write = store.writeSaveSnapshot;
            let start, release, writes = 0;
            const ready = new Promise(r => { start = r; }), gate = new Promise(r => { release = r; });
            try {
                store.writeSaveSnapshot = async function (...args) { writes++; start(); await gate; return write.apply(this, args); };
                const saving = app.applySelectedImageSourceChoice(), repeated = app.applySelectedImageSourceChoice();
                await ready;
                app.openMachinePhotoChoice('m');
                release();
                await Promise.all([saving, repeated]); await store.waitForSaveQueueIdle();
                return [app._imageSourceChoiceInput?._quickPhotoTarget?.id, store.activeData.history[0].guide.photos.filter(p => p.src === src).length,
                    store.getMachines().find(m => m.id === 'm').photo === src, writes];
            } finally { release(); store.writeSaveSnapshot = write; app.closeImageSourceChoice(); }
        });
        assert.deepEqual(switched, ['m', 1, false, 1]);
    });

    await t.test('related guide returns to the live report with parts, photos, time fields and notebook source', async () => {
        const photo = await run(() => document.createElement('canvas').toDataURL());
        await seed({ history:[{id:'g', machineId:'m', date:day, isManualGuide:true, guide:{title:'ベルト復旧手順', text:'張りを確認 [[写真1]]',
            html:'<b>張りを確認</b> [[写真1]]', photos:[photo]}}],
            shiftNotebooks:{[day]:{sharedRows:[{id:'row',group:'貫通表示',text:'搬送で異音'}]}} });
        await run(day => app.openSuddenRecordModal(day, {content:'搬送で異音', shiftSource:{
            departmentId:store.data.currentDepartmentId, dateStr:day, bucket:'sharedRows', rowId:'row'
        }}), day);
        await page.waitFor("!!document.querySelector('#modal-container .edit-safety-note')", 'report draft active');
        await run(photo => {
            const field = id => document.getElementById('s-' + id);
            field('machine-id').value = 'm'; field('machine-id').dispatchEvent(new Event('change', {bubbles:true}));
            for (const [key, value] of Object.entries({content:'搬送で異音', notes:'ベルトを調整', workers:'佐藤', category:'machine',
                'start-time':'09:15', 'end-time':'09:30', 'work-time':'15'})) field(key).value = value;
            field('is-dokatei').checked = true;
            app.addPartRow({name:'グリス', count:0.25, unit:'g', price:4}, true);
            app._tempPhotos.push(photo);
            window.reportFormBeforeGuide = document.getElementById('sudden-form');
            document.querySelector('#s-related-guides-list button').click();
        }, photo);
        await page.waitFor("!!document.querySelector('#sudden-guide-reference[open] article img')", 'related guide with inline photo');
        assert.deepEqual(await run(() => [document.getElementById('sudden-guide-title').textContent,
            document.querySelector('#sudden-guide-reference article').textContent.trim(),
            document.querySelector('#sudden-guide-reference header button').textContent.trim()]), ['ベルト復旧手順','張りを確認','対応記録へ戻る']);
        await run(() => document.querySelector('#sudden-guide-reference header button').click());
        await page.waitFor("!document.getElementById('sudden-guide-reference')", 'report restored once');
        await run(() => document.querySelector('#s-related-guides-list button').click());
        await page.waitFor("!!document.querySelector('#sudden-guide-reference[open]')", 'guide reopened from same report');
        await page.send('Input.dispatchKeyEvent', {type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
        await page.send('Input.dispatchKeyEvent', {type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
        await page.waitFor("!document.getElementById('sudden-guide-reference')", 'escape returns to the report');
        const result = await run(async () => {
            const form = document.getElementById('sudden-form'), row = form.querySelector('.part-row');
            const values = ['machine-id','content','notes','workers','category','date','start-time','end-time','work-time'].map(id => document.getElementById('s-' + id).value);
            const state = [window.reportFormBeforeGuide === form, document.activeElement.matches('.guide-search-result'),
                document.getElementById('s-is-dokatei').checked, row.querySelector('.p-count').value, row.querySelector('.p-unit').value,
                row.dataset.priceMode, row.querySelector('.p-price').value, app._tempPhotos.length, app._pendingShiftSuddenRegistration.rowId];
            await app.saveModalData('sudden');
            const saved = store.activeData.history.find(h => !h.isManualGuide);
            return { values, state, linked:saved?.id === store.activeData.shiftNotebooks[values[5]].sharedRows[0].suddenHistoryId && !!saved,
                photos:saved?.photos?.length, cost:saved && app.calculateHistoryPartCost(saved) };
        });
        assert.deepEqual(result, {values:['m','搬送で異音','ベルトを調整','佐藤','machine',day,'09:15','09:30','15'],
            state:[true,true,true,'0.25','g','manual','4',1,'row'], linked:true, photos:1, cost:1});
        assert.equal(await run(async () => { await app.openGuideModal('g'); return document.querySelector('#g-text').isContentEditable; }), true);
    });
});

test('maintenance ledger: unexported CSV rows, missing comparison times, retired calendar equipment and category transactions', { timeout: 120000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);
    const day = await run(() => app.getLocalDateString());

    await t.test('sample rows append and every close action protects edits since the last successful CSV export', async () => {
        await seed({});
        const result = await run(day => {
            const field = (row, name) => row.querySelector(`[data-field="${name}"]`);
            const body = () => document.getElementById('history-csv-builder-body');
            const closed = () => document.getElementById('modal-overlay').classList.contains('hidden');
            const sample = () => document.querySelector('button[onclick="app.fillHistoryCsvBuilderSample()"]').click();
            const footer = () => document.getElementById('modal-cancel').click();
            const header = () => document.querySelector('#modal-container .close-btn').click();
            const confirm = window.confirm, download = app.downloadCSV, prompts = [], exports = [];
            let discard = false;
            try {
                window.confirm = message => { prompts.push(message); return discard; };
                app.downloadCSV = (_, csv) => exports.push(app.parseCSV(csv));
                app.openHistoryCsvBuilder(); footer();
                const clean = closed() && !prompts.length;
                app.openHistoryCsvBuilder(); sample();
                const initialSample = body().rows.length === 1 && field(body().rows[0], 'content').value === 'ベルトの異音';
                discard = true; header(); discard = false;
                app.openHistoryCsvBuilder();
                const first = body().rows[0], machine = field(first, 'machine');
                machine.value = document.querySelector('#history-csv-machine-options option[data-id="m"]').value;
                machine.dispatchEvent(new Event('change', {bubbles:true}));
                field(first, 'content').value = '軸受の点検';
                field(first, 'notes').value = '改行を含む\n記録';
                app.addHistoryCsvBuilderRow({ date:day, machine:'乾燥機', content:'フィルター交換', time:'-1' });
                sample();
                const labels = [...body().rows].map(row => field(row, 'content').value);
                app.downloadHistoryCsvBuilder();
                for (const close of [footer, header, () => first.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape',bubbles:true,cancelable:true}))]) close();
                const refused = !closed() && body().rows[0] === first && exports.length === 0 && prompts.length === 4;
                field(body().rows[1], 'time').value = '15';
                app.downloadHistoryCsvBuilder();
                const exported = exports[0];
                field(first, 'notes').value += '追記'; header();
                const editsProtected = !closed() && prompts.length === 5;
                field(first, 'notes').value = '改行を含む\n記録'; footer();
                const afterExport = closed() && prompts.length === 5;
                app.openHistoryCsvBuilder();
                field(body().rows[0], 'content').value = '破棄する入力';
                discard = true; footer(); app.openHistoryCsvBuilder();
                return { clean, initialSample, labels, refused, editsProtected, afterExport,
                    csv:[exported.length - 1, exported[1][8], exported[1].at(-1)],
                    discarded:prompts.length === 6 && !field(body().rows[0], 'content').value,
                    csvPrompts:prompts.every(message => message.includes('CSV')) };
            } finally { window.confirm = confirm; app.downloadCSV = download; app.closeModal(); }
        }, day);
        assert.deepEqual(result, { clean:true, initialSample:true, labels:['軸受の点検','フィルター交換','ベルトの異音'],
            refused:true, editsProtected:true, afterExport:true, csv:[3,'改行を含む\n記録','m'], discarded:true, csvPrompts:true });
    });

    await t.test('comparison distinguishes measured zero, partial input, no incidents and unknown time in either period', async () => {
        const base = { machineId:'m', isSudden:true, lineNo:'2', category:'machine', workers:['佐藤'] };
        await seed({ history:[
            {...base,id:'measured',date:'2026-11-01',workTime:60}, {...base,id:'blank',date:'2026-11-02',workTime:null},
            {...base,id:'zero',date:'2026-11-03',workTime:0}, {...base,id:'known',date:'2026-11-04',workTime:'12.5'},
            {...base,id:'invalid',date:'2026-11-04',workTime:'不明'}, {...base,id:'other-line',date:'2026-11-02',lineNo:'3',workTime:45},
            {...base,id:'guide',date:'2026-11-02',isManualGuide:true,workTime:80}
        ]});
        const results = await run(() => {
            app.openTroubleComparisonModal('2');
            const compare = (dayA, dayB) => {
                for (const [side, day] of [['a',dayA],['b',dayB]]) {
                    const date = '2026-11-' + day;
                    document.getElementById('compare-period-' + side).value = 'custom_range';
                    app.setPeriodDateState({start:date, end:date}, 'compare-' + side);
                }
                document.querySelector('button[onclick="app.runTroubleComparison()"]').click();
                return document.getElementById('compare-result-container').innerText.replace(/\s+/g, ' ');
            };
            return { blank:compare('01','02'), blankBase:compare('02','01'), zero:compare('01','03'),
                mixed:compare('01','04'), empty:compare('05','01'), bothBlank:compare('02','02') };
        });
        for (const report of [results.blank, results.blankBase, results.bothBlank]) {
            assert.match(report, /作業時間未入力 1件/); assert.match(report, /作業時間: 比較不可/);
            assert.doesNotMatch(report, /-100\.0%|新規発生・/);
            assert.match(report, /期間A 件数 1件.*期間B 件数 1件/);
        }
        assert.match(results.zero, /期間B 合計 0分.*作業時間: -100\.0%/);
        assert.match(results.mixed, /12\.5分.*作業時間未入力 1件.*期間B 件数 2件.*作業時間: -79\.2%（入力済み分の参考値）/);
        assert.match(results.empty, /期間A 合計 0分.*作業時間: 新規発生・＋60分/);
    });

    await t.test('both day detail views display the saved equipment name and model after permanent removal and reload', async () => {
        const old = {id:'oven', name:'三号乾燥炉', model:'D<21>', lineNo:'2', category:'搬送'};
        const records = Array.from({length:8}, (_, i) => ({id:'r'+i, machineId:'oven', date:day, isSudden:true,
            errorContent:'温度低下'+i, lineNo:'2', workers:['佐藤'], workTime:20}));
        await seed({ machines:[old,{id:42,name:'現役機',model:'X',lineNo:'2'}], history:[...records,
            {...records[0],id:'active',machineId:'42',errorContent:'現役の調整'}, {...records[0],id:'missing',machineId:'gone',errorContent:'設備情報なし'}] });
        await run(async () => {
            const confirm = window.confirm, prompt = window.prompt;
            try {
                window.confirm = () => true; window.prompt = () => '実行';
                app.deleteMachine('oven'); await store.waitForSaveQueueIdle(); await app.hardDeleteMachine('oven','三号乾燥炉');
                await store.waitForSaveQueueIdle();
            } finally { window.confirm = confirm; window.prompt = prompt; }
        });
        await reloadApp(page, 'calendar equipment snapshots after restart');
        const views = await run(day => {
            app.switchView('calendar',{force:true}); app.calLineFilter = 'all'; app.currentDate = new Date(day+'T12:00:00');
            const read = () => [...document.querySelectorAll('#modal-content .compact-detail-card')].map(button => [
                button.querySelector('.compact-detail-title').textContent, button.querySelector('.compact-detail-sub').textContent
            ]);
            app.calendarCompactMode = false; app.renderCalendar(); document.querySelector('#calendar-days .calendar-day-more-btn').click();
            const normal = read(); app.closeModal();
            app.calendarCompactMode = true; app.renderCalendar(); document.querySelector('#calendar-days .compact-event-chip[title*="突発"]').click();
            return [normal, read()];
        }, day);
        for (const rows of views) {
            assert.equal(rows.filter(([, sub]) => sub === '三号乾燥炉 [D<21>] / 佐藤').length, 8);
            assert.equal(rows.filter(([, sub]) => sub === '現役機 [X] / 佐藤').length, 1);
            assert.equal(rows.filter(([, sub]) => sub === '対象機械なし / 佐藤').length, 1);
        }
    });

    await t.test('a cancelled or failed machine save cannot register a category and a retry commits the category and machine once', async () => {
        await seed({});
        const trySaving = async fail => run(async fail => {
            app.openMachineModal('m');
            const select = document.getElementById('f-machine-category');
            select.value = 'ADD_NEW_CATEGORY'; select.dispatchEvent(new Event('change', {bubbles:true}));
            document.getElementById('f-new-category-input').value = '予備機';
            const row = document.querySelector('#f-tasks-container .task-row');
            row.querySelector('.t-content').value = '給油'; row.querySelector('.t-period').value = '7'; row.querySelector('.t-start').value = '';
            const confirm = window.confirm, alert = window.alert, write = store.writeSaveSnapshot;
            const state = () => [store.getMachines()[0].category, store.getMachineCategories().filter(x => x === '予備機').length, store.getTasks().length];
            let writes = 0;
            try {
                window.confirm = () => fail; window.alert = () => {};
                store.writeSaveSnapshot = async function (...args) {
                    writes++;
                    if (fail) throw Error('区分の書き込み試験');
                    return write.apply(this, args);
                };
                await app.saveModalData('machine'); await store.waitForSaveQueueIdle();
                const after = state(), retained = document.getElementById('f-new-category-input').value;
                if (!fail) return {after,retained,writes};
                store.writeSaveSnapshot = async function (...args) { writes++; return write.apply(this, args); };
                await app.saveModalData('machine'); await store.waitForSaveQueueIdle();
                return {after,retained,writes,retried:state()};
            } finally { window.confirm = confirm; window.alert = alert; store.writeSaveSnapshot = write; }
        }, fail);
        assert.deepEqual(await trySaving(false), {after:['搬送',0,0],retained:'予備機',writes:0});
        await reloadApp(page, 'cancelled category not persisted');
        assert.deepEqual(await run(() => store.getMachineCategories()), ['搬送']);
        assert.deepEqual(await trySaving(true), {after:['搬送',0,0],retained:'予備機',writes:2,retried:['予備機',1,1]});
        await reloadApp(page, 'committed category and plan');
        assert.deepEqual(await run(() => [store.getMachines()[0].category,store.getMachineCategories().filter(s => s === '予備機').length,store.getTasks()[0].content]), ['予備機',1,'給油']);
    });
});

test('maintenance ledger: historical CSV categories, durable equipment restoration and guide title choices', { timeout: 120000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);
    const day = await run(() => app.getLocalDateString());

    await t.test('CSV keeps each historical category through automatic matching and manual target selection', async () => {
        const machine = { id: 'p', name: '包装機', model: 'P1', lineNo: '2', category: '充填' };
        const records = ['包装', '検査'].map((machineCategory, index) => ({
            id: 'record' + index, date: day, machineId: 'p', machineCategory, lineNo: '2', workTime: 35 + index,
            errorContent: '駆動部の点検' + index, isSudden: true, category: 'machine'
        }));
        await seed({ machines: [machine], history: records });
        const csv = await run(() => {
            app.switchView('history', { force: true });
            let output;
            const download = app.downloadCSV;
            try { app.downloadCSV = (_, text) => { output = text; }; app.exportHistoryAsCSV(); }
            finally { app.downloadCSV = download; }
            return output;
        });
        const upload = (text, target) => run(async (text, target) => {
            const confirm = window.confirm;
            try {
                window.confirm = () => true;
                app.openHistoryImportModal();
                const transfer = new DataTransfer();
                transfer.items.add(new File([text], '履歴.csv', { type: 'text/csv' }));
                document.getElementById('hist-csv-upload').files = transfer.files;
                if (target) {
                    await app.prepareHistoryImportFile();
                    const equipmentColumn = document.querySelector('[data-import-column="equipmentId"]');
                    equipmentColumn.value = '-1';
                    equipmentColumn.dispatchEvent(new Event('change'));
                }
                await app.processHistoryImportCSV();
                if (target) {
                    const review = document.querySelector('.history-import-review[open]');
                    const select = review.querySelector('[data-import-control="target"]');
                    select.value = target;
                    select.dispatchEvent(new Event('change', { bubbles: true }));
                    review.querySelector('[data-import-control="bulk"]').click();
                    await review.querySelector('#history-import-review-save').onclick();
                }
                return store.activeData.history.map(h => [h.machineId, h.machineCategory, h.workTime]).sort((a,b) => a[2] - b[2]);
            } finally { window.confirm = confirm; }
        }, text, target);
        assert.match(csv.split('\n')[0], /記録時の装置区分/);
        await seed({ machines: [machine] });
        assert.deepEqual(await upload(csv), [['p','包装',35], ['p','検査',36]]);
        await seed({ machines: [machine, { ...machine, id: 'other', category: '搬送' }] });
        assert.deepEqual(await upload(csv, 'other'), [['other','包装',35], ['other','検査',36]]);
        await reloadApp(page, 'reimported historical categories');
        assert.deepEqual(await run(() => store.activeData.machines.map(m => m.category)), ['充填','搬送']);
        await run(() => {
            app.switchView('worktime');
            app.setWorkTimeGroup('category');
        });
        await page.waitFor("app._workTimeEvidenceContext?.groupBy === 'category'", 'historical equipment category totals after reload');
        assert.deepEqual(await run(() => Object.fromEntries(app._workTimeEvidenceContext.results.map(row => [row.name, row.totalTime]))),
            { '包装': 35, '検査': 36 });
        await seed({ machines: [machine] });
        const legacy = '日付,機械名,型式,作業内容,作業時間\n' + day + ',包装機,P1,清掃,5';
        assert.deepEqual(await upload(legacy), [['p','充填',5]]);
    });

    await t.test('a numeric equipment ID restores once and only a persisted restoration enters the log', async () => {
        await seed({ machines: [{ id: 42, name: '旧型プレス', model: 'P', lineNo: '2', deleted: true }] });
        const result = await run(async () => {
            app.renderWorkerMaintenanceModal();
            app.setAdminManagementTab('archive');
            const selector = '[data-restore-machine="42"]';
            const button = document.querySelector(selector);
            const logs = () => app.getAdminOperationLogs().filter(log => log.type === 'restore' && String(log.target.id) === '42');
            const restore = app.restoreMachine, write = store.writeSaveSnapshot;
            let operation, started, release;
            const writing = new Promise(resolve => { started = resolve; });
            const gate = new Promise(resolve => { release = resolve; });
            let clicks = 0;
            try {
                app.restoreMachine = (...args) => { clicks++; return operation = restore.apply(app, args); };
                store.writeSaveSnapshot = async () => { started(); await gate; throw Error('装置の復元書き込み試験'); };
                button.click(); button.click();
                await writing;
                const pending = [button.disabled, logs().length, clicks];
                release();
                await operation;
                const failed = [button.disabled, store.getMachines().length, logs().length];
                let writes = 0;
                store.writeSaveSnapshot = function (...args) { writes++; return write.apply(this, args); };
                button.click();
                await operation;
                const restored = [store.getMachines()[0]?.id, !!document.querySelector(selector), logs().length];
                await restore.call(app, '42');
                await restore.call(app, 'missing');
                return { pending, failed, restored, writes, log: logs().map(log => [log.title, log.target.id]) };
            } finally { release(); app.restoreMachine = restore; store.writeSaveSnapshot = write; }
        });
        assert.deepEqual(result, { pending: [true,0,1], failed: [false,0,0], restored: [42,false,1], writes: 1, log: [['装置を復元',42]] });
        await reloadApp(page, 'restored numeric equipment');
        assert.deepEqual(await run(() => [store.getMachines()[0]?.id, store.getMachines()[0]?.deleted]), [42,false]);
    });

    await t.test('guide candidates are named buttons and cancellation and a failed save keep the prior title', async () => {
        await seed({ history: [{ id: 'guide', machineId: 'm', date: day, errorContent: 'カバーの点検', notes: '軸を調整', isSudden: true,
            guide: { title: '元の手順', text: '軸とカバーを確認する', author: '佐藤', photos: [] } }] });
        const result = await run(async () => {
            app.switchView('guides', { force: true }); app.renderGuides();
            const picker = () => document.querySelector('[data-guide-title-picker="guide"]').click();
            const choices = () => [...document.querySelectorAll('#modal-content .guide-search-result')];
            const savedTitle = () => store.activeData.history[0].guide.title;
            picker();
            const candidates = choices().map(button => button.textContent);
            document.querySelector('#modal-container .modal-footer .secondary-btn').click();
            const cancelled = savedTitle();
            picker();
            const choice = choices()[1];
            const write = store.writeSaveSnapshot;
            let failed;
            try {
                store.writeSaveSnapshot = async () => { throw Error('タイトルの書き込み試験'); };
                await choice.onclick();
                failed = [savedTitle(), choice.disabled, document.getElementById('modal-container').dataset.modalType];
            } finally { store.writeSaveSnapshot = write; }
            await choice.onclick();
            return { candidates, cancelled, failed, selected: savedTitle(), focused: document.activeElement.dataset.guideTitlePicker };
        });
        assert.ok(result.candidates.length > 1);
        assert.equal(result.cancelled, '元の手順');
        assert.deepEqual(result.failed, ['元の手順',false,'guide-title-candidates']);
        assert.equal(result.selected, result.candidates[1]);
        assert.equal(result.focused, 'guide');
        await reloadApp(page, 'selected guide title');
        assert.equal(await run(() => store.activeData.history[0].guide.title), result.selected);
    });
});

test('photo comparison: range mosaics cover the same image pixels in animation and grouped pages', { timeout: 120000 }, async t => {
    const harness = await launchHarness();
    t.after(() => harness.close());
    const { page } = harness;
    await page.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    const result = await page.evaluate('(' + (async () => {
        await maintenanceLazyFeatures.loadPhotoEffects();
        const day = app.getLocalDateString();
        const photo = (width, height, caption) => {
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = 'white';
            ctx.fillRect(0, 0, width, height);
            ctx.fillStyle = 'black';
            for (let x = 0; x < width; x += 8) ctx.fillRect(x, 0, 4, height);
            return { src: canvas.toDataURL(), caption };
        };
        const landscape = photo(960, 480, '対応前 1');
        const portrait = photo(360, 720, '対応後 1');
        store.activeData.shiftNotebooks[day] = { early: { rows: [
            { id: 'pair', text: '写真2枚', photos: [landscape, portrait], animationGroup: '比較', animationPage: 1 },
            { id: 'single', text: '写真1枚', photos: [portrait], animationGroup: '比較', animationPage: 2 }
        ] } };
        await store.save();
        await app.openShiftNotebookModal(day, 'early');
        const settle = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        const ready = async grid => {
            await Promise.all([...grid.querySelectorAll('.shift-photo-compare-image-wrap > img')].map(img => img.decode()));
            await settle();
            return grid;
        };
        const edit = id => {
            const row = [...document.querySelectorAll('#shift-notebook-rows .shift-notebook-row')].find(row => row.dataset.shiftRowId === id);
            row.querySelector('.shift-photo-compare-btn').click();
            return ready(document.querySelector('#shift-photo-compare-overlay .shift-photo-compare-grid'));
        };
        const play = () => {
            document.querySelector('#shift-photo-compare-overlay .shift-photo-compare-animation-play-btn').click();
            return ready(app._shiftPhotoCompareAnimationState.grid);
        };
        const wrapAt = (grid, index) => grid.querySelectorAll('.shift-photo-compare-image-wrap')[index];
        const imageRect = wrap => {
            const img = wrap.querySelector(':scope > img'), box = img.getBoundingClientRect();
            const scale = Math.min(box.width / img.naturalWidth, box.height / img.naturalHeight);
            const w = scale * img.naturalWidth, h = scale * img.naturalHeight;
            return new DOMRect(box.x + (box.width - w) / 2, box.y + (box.height - h) / 2, w, h);
        };
        const drag = async (grid, index, global, bounds) => {
            if (Boolean(app._shiftPhotoCompareGlobalTarget) !== global) document.querySelector('.shift-photo-compare-global-target').click();
            document.querySelector('.shift-photo-compare-mosaic-range').click();
            await settle();
            const wrap = wrapAt(grid, index), img = imageRect(wrap);
            const host = global ? grid.querySelector('.shift-photo-compare-global-layer') : wrap;
            const pointer = (type, x, y) => new PointerEvent(type, { pointerId: 1, bubbles: true, button: 0,
                clientX: img.x + x * img.width, clientY: img.y + y * img.height });
            host.dispatchEvent(pointer('pointerdown', bounds[0], bounds[1]));
            window.dispatchEvent(pointer('pointermove', bounds[2] - 0.04, bounds[3] - 0.03));
            window.dispatchEvent(pointer('pointerup', bounds[2], bounds[3]));
            await settle();
        };
        const masks = grid => {
            const wraps = [...grid.querySelectorAll('.shift-photo-compare-image-wrap')];
            return [...grid.querySelectorAll('.shift-photo-compare-mark.mosaic')].map(mark => {
                const img = imageRect(mark.closest('.shift-photo-compare-image-wrap') || wraps.at(-1));
                const box = mark.getBoundingClientRect();
                return [(box.left - img.left) / img.width, (box.top - img.top) / img.height,
                    (box.right - img.left) / img.width, (box.bottom - img.top) / img.height];
            });
        };
        const pair = await edit('pair');
        await drag(pair, 0, false, [0.15, 0.22, 0.38, 0.45]);
        await drag(pair, 1, true, [0.55, 0.55, 0.82, 0.76]);
        const staticExports = await (async () => {
            const wraps = [wrapAt(pair, 0), wrapAt(pair, 1)];
            const images = wraps.map(imageRect);
            const globalLayer = pair.querySelector('.shift-photo-compare-global-layer');
            const firstLayer = wraps[0].querySelector('.shift-photo-compare-mark-layer');
            const point = (box, x, y) => ({ x: box.left + x * box.width, y: box.top + y * box.height });
            const percent = (box, p) => ({ x: 100 * (p.x - box.left) / box.width, y: 100 * (p.y - box.top) / box.height });
            const lineStart = point(images[0], .5, .16), lineEnd = point(images[1], .8, .16);
            const arrowAt = point(images[0], .70, .70), textAt = point(images[0], .68, .90);
            const add = (layer, data) => {
                layer.insertAdjacentHTML('beforeend', app.getShiftPhotoCompareMarkHtml(data));
                return layer.lastElementChild;
            };
            const shapes = [
                add(globalLayer, { mode: 'polyline', size: 56, stroke: 1, color: '#ef1111', outline: false,
                    points: [lineStart, lineEnd].map(p => percent(globalLayer.getBoundingClientRect(), p)) }),
                add(firstLayer, { mode: 'arrow', size: 36, color: '#0055ff', outline: false, ...percent(firstLayer.getBoundingClientRect(), arrowAt) }),
                add(firstLayer, { mode: 'text', size: 36, text: 'ABC', color: '#088a18', outline: false, ...percent(firstLayer.getBoundingClientRect(), textAt) })
            ];
            try {
                const combined = await app.renderShiftPhotoCompareAllVisibleImagesToCanvas(1280);
                const bounds = new DOMRect(Math.min(...images.map(r => r.left)), Math.min(...images.map(r => r.top)),
                    Math.max(...images.map(r => r.right)) - Math.min(...images.map(r => r.left)),
                    Math.max(...images.map(r => r.bottom)) - Math.min(...images.map(r => r.top)));
                const png = async src => {
                    const img = await app.loadShiftPhotoCompareImage(src), c = document.createElement('canvas');
                    c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext('2d').drawImage(img, 0, 0);
                    return c;
                };
                const editor = app._shiftPhotoCompareContext;
                const stored = await Promise.all(wraps.map((wrap, i) => app.renderPhotoManagerImageWithMarks({
                    src: editor.photos[i].src, source: 'shift', photoIndex: i, photoCount: 2,
                    marks: app.parseShiftPhotoCompareMarks(JSON.stringify(editor.photos[i].marks)),
                    globalMarks: app.parseShiftPhotoCompareMarks(JSON.stringify(editor.globalMarks))
                }).then(png)));
                const live = await Promise.all(wraps.map(wrap => app.renderShiftPhotoCompareWrapToCanvas(wrap)));
                const sample = (c, box, p, w, h) => {
                    const x = Math.round((p.x - box.left) / box.width * c.width);
                    const y = Math.round((p.y - box.top) / box.height * c.height);
                    return c.getContext('2d').getImageData(x - (w >> 1), y - (h >> 1), w, h).data;
                };
                const masked = (c, box, p) => [...sample(c, box, p, 12, 1)].filter((_, i) => i % 4 === 0).every(v => Math.abs(v - 128) < 40);
                const color = (c, box, p, radius, matches) => {
                    const bytes = sample(c, box, p, radius * 2 + 1, radius * 2 + 1);
                    for (let i = 0; i < bytes.length; i += 4) if (matches(bytes[i], bytes[i+1], bytes[i+2])) return true;
                    return false;
                };
                const red = (r,g,b) => r - Math.max(g,b) > 90;
                const blue = (r,g,b) => b - Math.max(r,g) > 80;
                const green = (r,g,b) => g - Math.max(r,b) > 50;
                const inside = [point(images[0], .265, .335), point(images[1], .685, .655)];
                const outside = [point(images[0], .52, .33), point(images[1], .30, .65)];
                const sets = [[combined, combined], live, stored];
                return {
                    aspectError: Math.abs(combined.width / combined.height - bounds.width / bounds.height),
                    masks: sets.map((set,n) => set.map((canvas,i) => [masked(canvas, n ? images[i] : bounds, inside[i]), masked(canvas, n ? images[i] : bounds, outside[i])])),
                    symbols: sets.map((set,n) => [color(set[0], n ? images[0] : bounds, arrowAt, 16, blue),
                        color(set[0], n ? images[0] : bounds, textAt, 20, green),
                        color(set[1], n ? images[1] : bounds, point(images[1], .32, .16), 3, red)]),
                    gapLine: color(combined, bounds, { x: (images[0].right + images[1].left) / 2, y: lineStart.y }, 3, red)
                };
            } finally {
                shapes.forEach(shape => shape.remove());
                app.syncShiftPhotoCompareMarks(wraps[0]); app.syncShiftPhotoCompareGlobalMarks(globalLayer);
            }
        })();
        const pairEditor = masks(pair), live = await play(), pairPlayback = masks(live);
        app.toggleShiftPhotoCompareAnimationTimeline();
        await settle();
        const refit = masks(live);
        const canvas = await app.renderShiftPhotoCompareAnimationContentToCanvas(1440);
        const marks = [...live.querySelectorAll('.mosaic.shift-photo-compare-mark')];
        const gridRect = live.getBoundingClientRect();
        const raster = marks.map(mark => {
            const r = mark.getBoundingClientRect();
            const x = Math.round((r.x + r.width / 2 - gridRect.x) * canvas.width / gridRect.width);
            const y = Math.round((r.y + r.height / 2 - gridRect.y) * canvas.height / gridRect.height);
            const row = [...canvas.getContext('2d').getImageData(x - 8, y, 16, 1).data].filter((_, i) => i % 4 === 0);
            return Math.max(...row.map(v => Math.abs(v - 128)));
        });
        // A corner of the portrait's frame is letterbox, not part of the striped photograph.
        const frame = wrapAt(live, 1).getBoundingClientRect();
        const px = Math.round((frame.x + 4 - gridRect.x) * canvas.width / gridRect.width);
        const py = Math.round((frame.y + frame.height / 2 - gridRect.y) * canvas.height / gridRect.height);
        const letterbox = [...canvas.getContext('2d').getImageData(px, py, 1, 1).data];
        // The animated mask moves from red stripes onto blue stripes and turns a quarter turn.
        const motionCanvas = document.createElement('canvas');
        motionCanvas.width = 160;
        motionCanvas.height = 96;
        const motionCtx = motionCanvas.getContext('2d');
        for (let x = 0; x < motionCanvas.width; x++) {
            motionCtx.fillStyle = x % 2 === 0 ? 'black' : (x < 80 ? 'red' : 'blue');
            motionCtx.fillRect(x, 0, 1, motionCanvas.height);
        }
        const movingMark = marks[0].cloneNode(false);
        Object.assign(movingMark.style, { left: '25%', top: '50%' });
        Object.assign(movingMark.dataset, { size: '48', stretch: '1', stretchY: '0.28', angle: '90', animationExportTranslateX: '50' });
        await app.drawShiftPhotoCompareAnimationExportMark(motionCtx, movingMark, { x: 0, y: 0, width: 160, height: 96 });
        const motionPixels = [[119, 60], [141, 48], [41, 48]].map(([x, y]) => [...motionCtx.getImageData(x, y, 1, 1).data]);
        app.closeShiftPhotoCompareAnimation();
        await app.closeShiftPhotoCompare();
        const single = await edit('single');
        await drag(single, 0, false, [0.54, 0.23, 0.80, 0.47]);
        const singleEditor = masks(single), singlePlayback = masks(await play());
        const state = app._shiftPhotoCompareAnimationState;
        app.activateShiftPhotoCompareAnimationPage(state.pages.findIndex(p => p.row.dataset.shiftRowId === 'pair'));
        const grouped = masks(await ready(state.grid));
        app.closeShiftPhotoCompareAnimation();
        await app.closeShiftPhotoCompare();
        const reopened = masks(await edit('pair'));
        await app.closeShiftPhotoCompare();
        const pairRow = document.querySelector('.shift-notebook-row[data-shift-row-id="pair"]');
        const legacyMarks = JSON.parse(pairRow.dataset.shiftPhotoGlobalMarks);
        for (const saved of legacyMarks) {
            for (const field of ['mosaicPhotoIndex', 'imageX', 'imageY', 'imageDisplayWidth', 'imageDisplayHeight']) delete saved[field];
        }
        pairRow.dataset.shiftPhotoGlobalMarks = JSON.stringify(legacyMarks);
        const legacyEditor = masks(await edit('pair')), legacyPlayback = masks(await play());
        return { staticExports, pairEditor, pairPlayback, refit, raster, letterbox, motionPixels, singleEditor, singlePlayback, grouped, reopened, legacyEditor, legacyPlayback };
    }).toString() + ')()');
    const near = (actual, expected, label) => {
        assert.equal(actual.length, expected.length, label);
        actual.forEach((edges, i) => edges.forEach((value, j) =>
            assert.ok(Math.abs(value - expected[i][j]) < 0.006, label + ': ' + JSON.stringify({ actual, expected }))));
    };
    assert.ok(result.staticExports.aspectError < .02, 'combined output preserves the layout of the photographs');
    assert.deepEqual(result.staticExports.masks, Array.from({length: 3}, () => [[true,false],[true,false]]));
    assert.deepEqual(result.staticExports.symbols, Array.from({length: 3}, () => [true,true,true]));
    assert.equal(result.staticExports.gapLine, true);
    near(result.pairEditor, [[0.15, 0.22, 0.38, 0.45], [0.55, 0.55, 0.82, 0.76]], 'range tool');
    near(result.pairPlayback, result.pairEditor, 'two photos');
    near(result.refit, result.pairEditor, 'timeline resized');
    near(result.grouped, result.pairEditor, 'grouped page from saved marks');
    near(result.reopened, result.pairEditor, 'reopened editor');
    near(result.legacyPlayback, result.legacyEditor, 'previously saved mosaic');
    near(result.singlePlayback, result.singleEditor, 'cropped portrait');
    near(result.singleEditor, [[0.54, 0.23, 0.80, 0.47]], 'portrait selection');
    assert.deepEqual(result.letterbox, [2, 6, 23, 255]);
    assert.deepEqual(result.motionPixels, [[0, 0, 128, 255], [0, 0, 255, 255], [255, 0, 0, 255]]);
    assert.ok(result.raster.every(deviation => deviation < 42), 'Export must pixelate the stripes inside each displayed mask: ' + result.raster);
});

test('photo comparison: saved and animated annotation geometry', { timeout: 120000 }, async (t) => {
    const harness = await launchHarness();
    t.after(() => harness.close());
    const { page } = harness;
    const resize = (width, height) => page.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    const run = fn => page.evaluate('(' + fn.toString() + ')()');
    await resize(1440, 900);
    await run(async () => {
        await maintenanceLazyFeatures.loadPhotoEffects();
        const canvas = document.createElement('canvas');
        canvas.width = 360;
        canvas.height = 720;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, 360, 720);
        ctx.fillStyle = 'black';
        for (let x = 0; x < 360; x += 8) ctx.fillRect(x, 0, 4, 720);
        const photo = { src: canvas.toDataURL(), caption: '縦写真' };
        const rows = [1, 2, 3, 4].map(count => ({
            id: `geometry-${count}`, text: `${count}枚`, photos: Array.from({ length: count }, () => ({ ...photo }))
        }));
        canvas.width = 960;
        canvas.height = 480;
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, 960, 480);
        rows.push({ id: 'geometry-wide', text: '文字の幅', photos: [{ src: canvas.toDataURL() }] });
        const date = app.getLocalDateString();
        store.activeData.shiftNotebooks[date] = { early: { rows } };
        await store.save();
        await app.openShiftNotebookModal(date, 'early');
        const settle = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        const open = async count => {
            if (document.getElementById('shift-photo-compare-overlay')) await app.closeShiftPhotoCompare();
            document.querySelector(`[data-shift-row-id="geometry-${count}"] .shift-photo-compare-btn`).click();
            const grid = document.querySelector('#shift-photo-compare-overlay .shift-photo-compare-grid');
            await Promise.all([...grid.querySelectorAll('.shift-photo-compare-image-wrap > img')].map(img => img.decode()));
            await settle();
            return grid;
        };
        const place = (layer, mark) => {
            layer.insertAdjacentHTML('beforeend', app.getShiftPhotoCompareMarkHtml({ size: 32, color: '#ff00aa', outline: false, ...mark }));
            return layer.lastElementChild;
        };
        const inLayer = (layer, photo, x, y) => {
            const box = layer.getBoundingClientRect();
            return { x: (photo.left + x * photo.width - box.left) / box.width * 100, y: (photo.top + y * photo.height - box.top) / box.height * 100 };
        };
        const png = async url => {
            const img = new Image();
            img.src = url;
            await img.decode();
            const out = document.createElement('canvas');
            out.width = img.naturalWidth;
            out.height = img.naturalHeight;
            out.getContext('2d').drawImage(img, 0, 0);
            return out;
        };
        window.compareGeometry = { open, settle, place, inLayer, png };
    });
    await t.test('video thumbnails retain shared masks and per-photo PNGs omit endpoint guides', async () => {
        const values = await run(async () => {
            const { open, place, inLayer, png, settle } = window.compareGeometry;
            const grid = await open(2);
            const wrap = grid.querySelectorAll('.shift-photo-compare-image-wrap')[1];
            const photo = app.getShiftPhotoCompareDisplayImageRect(wrap);
            const local = wrap.querySelector('.shift-photo-compare-mark-layer');
            const shared = grid.querySelector('.shift-photo-compare-global-layer');
            place(shared, { mode: 'mosaic', ...inLayer(shared, photo, .5, .5) });
            place(local, { mode: 'video', videoId: 'missing-local-clip', ...inLayer(local, photo, .25, .2) });
            app.syncShiftPhotoCompareMarks(wrap);
            app.syncShiftPhotoCompareGlobalMarks(shared);
            await app.saveTransparentShiftPhotoCompareBaseImageToManager(wrap);
            const thumb = await png(app.getPhotoManagerLibrary().find(item => item.name.includes('記号込み')).src);
            const row = thumb.getContext('2d').getImageData(172, 360, 16, 1).data;
            const brightness = [...row].filter((_, i) => i % 4 === 0);

            const single = await open(1);
            const frame = single.querySelector('.shift-photo-compare-image-wrap');
            const layer = frame.querySelector('.shift-photo-compare-mark-layer');
            const image = app.getShiftPhotoCompareDisplayImageRect(frame);
            const circle = place(layer, { mode: 'circle', ...inLayer(layer, image, .5, .25) });
            app.startShiftPhotoCompareAnimationEndpointEdit(circle);
            const ghost = frame.querySelector('[data-animation-ghost="1"]');
            ghost.style.top = inLayer(layer, image, .5, .75).y + '%';
            app.saveShiftPhotoCompareAnimationEndpoint(ghost);
            await app.exportShiftPhotoCompareEachImage();
            const preview = document.querySelector('.image-export-preview img');
            for (let i = 0; !preview.naturalWidth && i < 60; i++) await settle();
            const out = await png(preview.src);
            document.querySelector('.image-export-dialog').close();
            const bytes = out.getContext('2d').getImageData(0, 0, out.width, out.height).data;
            const halves = [0, 0];
            for (let i = 0; i < bytes.length; i += 4) {
                if (bytes[i] > 220 && bytes[i + 1] < 50 && bytes[i + 2] > 120) halves[Number(i >= bytes.length / 2)]++;
            }
            return { contrast: Math.max(...brightness) - Math.min(...brightness), circles: halves.map(n => n > 20) };
        });
        assert.ok(values.contrast < 35);
        assert.deepEqual(values.circles, [true, false]);
    });
    await t.test('cropping preserves the angle of a path beginning outside a photo, including legacy exports', async () => {
        const result = await run(async () => {
            const { open, place, inLayer, png, settle } = window.compareGeometry;
            const grid = await open(1);
            const wrap = grid.querySelector('.shift-photo-compare-image-wrap');
            const layer = wrap.querySelector('.shift-photo-compare-mark-layer');
            layer.replaceChildren();
            const photo = app.getShiftPhotoCompareDisplayImageRect(wrap);
            place(layer, { mode: 'polyline', stroke: 2, points: [inLayer(layer, photo, -.55, .15), inLayer(layer, photo, .75, .80)] });
            app.syncShiftPhotoCompareMarks(wrap);
            const record = app._shiftPhotoCompareContext.photos[0];
            const saved = app.parseShiftPhotoCompareMarks(JSON.stringify(record.marks));
            const firstX = saved[0].imagePoints[0].x;
            saved[0].imagePoints[0].x = -20;
            const stored = await png(await app.renderPhotoManagerImageWithMarks({ src: record.src, marks: saved, source: 'shift' }));
            const lineAt20Percent = canvas => {
                const data = canvas.getContext('2d').getImageData(Math.round(canvas.width * .2), 0, 1, canvas.height).data;
                const ys = [];
                for (let i = 0; i < data.length; i += 4) if (data[i] > 190 && data[i+1] < 60 && data[i+2] > 100) ys.push(i / 4);
                return ys.reduce((sum, y) => sum + y, 0) / ys.length / canvas.height;
            };
            document.querySelector('.shift-photo-compare-animation-play-btn').click();
            await settle();
            const video = await app.renderShiftPhotoCompareAnimationContentToCanvas(1440);
            app.closeShiftPhotoCompareAnimation();
            return [firstX, lineAt20Percent(stored), lineAt20Percent(video)];
        });
        assert.ok(Math.abs(result[0] + 55) < .01);
        for (const y of result.slice(1)) assert.ok(Math.abs(y - .525) < .012, JSON.stringify(result));
    });
    await t.test('the recording frame includes photo-local marks in its letterbox', async () => {
        const painted = await run(async () => {
            const { open, place, inLayer, settle } = window.compareGeometry;
            const grid = await open(2);
            const wrap = grid.querySelector('.shift-photo-compare-image-wrap');
            const layer = wrap.querySelector('.shift-photo-compare-mark-layer');
            const photo = app.getShiftPhotoCompareDisplayImageRect(wrap);
            place(layer, { mode: 'circle', color: '#00ff00', ...inLayer(layer, photo, -.28, .4) });
            app.syncShiftPhotoCompareMarks(wrap);
            document.querySelector('.shift-photo-compare-animation-play-btn').click();
            await settle();
            const frame = await app.renderShiftPhotoCompareAnimationContentToCanvas(1440);
            const rgba = frame.getContext('2d').getImageData(0, 0, frame.width, frame.height).data;
            let green = 0;
            for (let i = 0; i < rgba.length; i += 4) {
                if (rgba[i] < 60 && rgba[i + 1] > 200 && rgba[i + 2] < 60) green++;
            }
            app.closeShiftPhotoCompareAnimation();
            return green;
        });
        assert.ok(painted > 15);
    });
    await t.test('short text boxes and number labels use the editor geometry in saved images', async () => {
        const differences = await run(async () => {
            const { open, place, inLayer, png, settle } = window.compareGeometry;
            const grid = await open('wide');
            const wrap = grid.querySelector('.shift-photo-compare-image-wrap');
            const layer = wrap.querySelector('.shift-photo-compare-mark-layer');
            const photo = app.getShiftPhotoCompareDisplayImageRect(wrap);
            const box = place(layer, { mode: 'boxedText', text: '点検', fillColor: '#ff00aa', color: '#ff00aa',
                size: 44, ...inLayer(layer, photo, .5, .25) });
            const number = place(layer, { mode: 'number', text: '1', size: 44, color: '#008800', ...inLayer(layer, photo, .35, .7) });
            app.selectShiftPhotoCompareMark(number);
            document.getElementById('shift-photo-compare-text-input').value = '部品 AB';
            app.addTextNextToSelectedShiftPhotoNumber();
            app.clearShiftPhotoCompareSelection();
            app.syncShiftPhotoCompareMarks(wrap);
            await settle();
            const photoRect = app.getShiftPhotoCompareDisplayImageRect(wrap);
            const label = layer.querySelector('.shift-photo-compare-mark.text .shift-photo-plain-text-display');
            const range = document.createRange();
            range.selectNodeContents(label);
            const scale = 960 / photoRect.width;
            const expectedStart = (range.getBoundingClientRect().left - photoRect.left) * scale;
            const expectedBoxWidth = box.getBoundingClientRect().width * scale;
            const data = app._shiftPhotoCompareContext.photos[0];
            const outputs = [await app.renderShiftPhotoCompareWrapToCanvas(wrap),
                await png(await app.renderPhotoManagerImageWithMarks({ src: data.src, marks: data.marks, source: 'shift' }))];
            return outputs.map(canvas => {
                const bytes = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
                let left = Infinity, right = -Infinity, labelLeft = Infinity;
                for (let i = 0; i < bytes.length; i += 4) {
                    const x = (i / 4) % canvas.width;
                    if (bytes[i] > 200 && bytes[i+1] < 60 && bytes[i+2] > 120) {
                        left = Math.min(left, x);
                        right = Math.max(right, x);
                    }
                    if (x >= expectedStart - 5 && bytes[i] < 65 && bytes[i+1] > 80 && bytes[i+1] < 190 && bytes[i+2] < 65) {
                        labelLeft = Math.min(labelLeft, x);
                    }
                }
                return [Math.abs(right - left - expectedBoxWidth), Math.abs(labelLeft - expectedStart)];
            });
        });
        for (const [width, x] of differences) {
            assert.ok(Number.isFinite(width) && width < 6, 'box width error ' + width);
            assert.ok(Number.isFinite(x) && x < 5, 'number label position error ' + x);
        }
    });
    await t.test('resizing and reopening preserve a photo anchor and stacked comparisons retain every photograph', async () => {
        await run(async () => {
            const { open, place, inLayer } = window.compareGeometry;
            const grid = await open(1);
            const wrap = grid.querySelector('.shift-photo-compare-image-wrap');
            const layer = wrap.querySelector('.shift-photo-compare-mark-layer');
            const photo = app.getShiftPhotoCompareDisplayImageRect(wrap);
            place(layer, { mode: 'arrow', ...inLayer(layer, photo, .75, .3) });
            app.syncShiftPhotoCompareMarks(wrap);
        });
        await resize(430, 850);
        const positions = await run(async () => {
            const { open, settle } = window.compareGeometry;
            const position = () => {
                const mark = document.querySelector('#shift-photo-compare-overlay .shift-photo-compare-mark.arrow');
                const image = app.getShiftPhotoCompareDisplayImageRect(mark.closest('.shift-photo-compare-image-wrap'));
                const b = mark.getBoundingClientRect();
                return (b.left + b.width / 2 - image.left) / image.width;
            };
            await settle();
            const first = position();
            await open(1);
            return [first, position()];
        });
        for (const x of positions) assert.ok(Math.abs(x - .75) < .003);
        await resize(790, 900);
        const photos = await run(async () => {
            const results = [];
            for (const n of [3, 4]) {
                const grid = await window.compareGeometry.open(n);
                const boxes = [...grid.querySelectorAll('.shift-photo-compare-image-wrap')].map(w => app.getShiftPhotoCompareDisplayImageRect(w));
                const composite = await app.renderShiftPhotoCompareAllVisibleImagesToCanvas(1280);
                results.push(boxes.length === n && boxes.every(b => b?.height >= 100) && composite?.height > 0);
            }
            return results;
        });
        assert.deepEqual(photos, [true, true]);
    });
});

test('maintenance ledger: early completions, equipment-scoped suggestions, retired equipment skills and printed guide videos', { timeout: 120000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);

    await t.test('the normal list opens the first outstanding occurrence after consecutive early reports', async () => {
        const [today, first, second, third, past] = await run(() => [0, 1, 8, 15, -2].map(days => {
            const date = new Date();
            date.setDate(date.getDate() + days);
            return app.getLocalDateString(date);
        }));
        await seed({ tasks: [
            { id: 0, machineId: 'm', content: '週次点検', startDate: first, periodDays: 7 },
            { id: 'one', machineId: 'm', content: '単発点検', startDate: first, periodDays: 0 },
            { id: 'late', machineId: 'm', content: '期限超過', startDate: past, periodDays: 7 }
        ], history: [{ id: 'other', machineId: 'other', taskId: 0, date: today, scheduledDate: third }] });
        const result = await run(async (today, first, second, third) => {
            const field = id => document.getElementById(id);
            for (const [id, due] of [[0, first], [0, second], ['one', first]]) {
                app.openCompletionForm(id, due);
                field('c-date').value = today;
                field('c-workers').value = '佐藤';
                field('c-category').value = 'machine';
                field('c-work-time').value = '10';
                await app.saveModalData('complete');
            }
            app.switchView('machines');
            app.machineMaintenanceListMode = true;
            app.machineMaintenanceListFilters = { status: 'all', kind: 'all', line: 'all' };
            app.renderMachines();
            const rows = () => [...document.querySelectorAll('.maintenance-list-task')];
            const cells = Object.fromEntries(rows().map(label => {
                const row = label.closest('tr');
                return [label.textContent.trim(), [row.querySelector('.maintenance-next-due').textContent.trim(), row.querySelector('.primary-btn').disabled]];
            }));
            rows().find(el => el.textContent.trim() === '週次点検').closest('tr').querySelector('.primary-btn').click();
            const opens = [field('c-scheduled-date').value, field('scheduled-completion-notice').hidden];
            app.closeModal();
            app.setMachineMaintenanceListFilter('status', 'active');
            const active = rows().map(el => el.textContent.trim()).sort();
            const calendar = [first, second, third].map(date => app.getScheduledTasksForDate(date).map(task => task.id));
            const workspace = app.getEquipmentWorkspace('m').upcoming.find(item => item.task.id === 0)?.date;
            return { cells, opens, active, calendar, workspace };
        }, today, first, second, third);
        assert.deepEqual(result, { cells: { '週次点検': [third, false], '単発点検': ['完了済み', true], '期限超過': [past, false] },
            opens: [third, true], active: ['期限超過', '週次点検'], calendar: [[], [], [0]], workspace: third });
    });

    await t.test('new and edit report suggestions follow the selected equipment when the model is unknown', async () => {
        const machines = [{ id: 0, model: '' }, { id: 'b', model: '空欄' }, { id: 'c', model: 'Ｘ－１' }, { id: 'd', model: 'x-1' }];
        const cause = '軸受 "A&B"';
        await seed({ machines: machines.map(m => ({ ...m, name: `設備${m.id}`, lineNo: '2' })),
            history: machines.map(({ id }) => ({ id: `h${id}`, machineId: String(id), date: '2026-11-20', isSudden: true, isFirstTime: true,
                errorContent: `異音${id}`, errorNo: `E${id}`, cause: id === 0 ? cause : `原因${id}`, notes: `処置${id}` })) });
        const result = await run(() => {
            const field = id => document.getElementById(id);
            const select = (prefix, id) => {
                const machine = field(prefix + 'machine-id');
                machine.value = id;
                machine.dispatchEvent(new Event('change', { bubbles: true }));
            };
            const options = (prefix, type) => [...field(prefix + 'list-model-' + type).options].map(o => o.value).sort();
            app.openSuddenRecordModal();
            select('s-', '0');
            const own = ['error-nos', 'contents', 'causes', 'treatments'].map(type => options('s-', type));
            field('s-cause-suggestions').querySelector('button').click();
            const picked = field('s-cause').value;
            const smart = app.getHistoryAssistCandidates(0, '異音').candidates.map(item => item.history.machineId);
            field('s-cause').value = '';
            select('s-', 'b');
            const placeholder = options('s-', 'causes');
            select('s-', 'c');
            const shared = options('s-', 'causes');
            select('s-', 'NEW_MACHINE');
            field('s-content').dispatchEvent(new Event('input', { bubbles: true }));
            const cleared = [field('s-content-suggestions').childElementCount, options('s-', 'causes').length, options('s-', 'error-nos').length];
            app.closeModal();
            app.openHistoryEditForm('hb');
            select('e-', '0');
            field('e-symptom').value = '異音0';
            field('e-symptom').dispatchEvent(new Event('input', { bubbles: true }));
            const edit = [options('e-', 'causes'), options('e-', 'error-nos')];
            app.closeModal();
            return { own, picked, smart, placeholder, shared, cleared, edit };
        });
        assert.deepEqual(result, { own: [['E0'], ['異音0'], [cause], ['処置0']], picked: cause, smart: ['0'],
            placeholder: ['原因b'], shared: ['原因c', '原因d'], cleared: [0, 0, 0], edit: [[cause], ['E0']] });
    });

    await t.test('skills retain recorded equipment names, model spelling and ratings after permanent retirement', async () => {
        await seed({ machines: [{ id: 'oven', name: '三号乾燥炉', model: 'D-21' }, { id: 7, name: '四号乾燥炉', model: 'Ｄ－２１' }],
            history: [['oven', '温度点検'], ['7', '扉点検']].map(([machineId, label]) => ({
                id: `r${machineId}`, machineId, date: '2026-11-20', errorContent: label, isSudden: true, isFirstTime: true, workers: ['佐藤']
            })), skillEvaluations: { '佐藤': { 'oven__温度点検': '△' } } });
        await run(async () => {
            const confirm = window.confirm, prompt = window.prompt;
            try {
                window.confirm = () => true;
                window.prompt = () => '実行';
                app.deleteMachine('oven');
                await store.waitForSaveQueueIdle();
                await app.hardDeleteMachine('oven', '三号乾燥炉');
                await store.waitForSaveQueueIdle();
            } finally { window.confirm = confirm; window.prompt = prompt; }
        });
        await reloadApp(page, 'retired equipment skills');
        const result = await run(async () => {
            app.switchView('workers');
            app.skillModelFilter = 'd-21';
            await app.renderWorkers();
            const cells = () => [...document.querySelectorAll('#workers-container tbody tr')].map(row => row.cells[0].textContent.replace(/\s+/g, ' ').trim());
            const filtered = cells();
            document.querySelector('#workers-container [title="型式フィルタ"]').click();
            const toggledOff = !app.skillModelFilter;
            app.skillSearchQuery = 'ｄ－２１ 三号';
            app.renderWorkers();
            const found = cells();
            const download = app.downloadCSV;
            let csv;
            try { app.downloadCSV = (_, value) => { csv = value; }; app.exportSkillMapAsCSV(); }
            finally { app.downloadCSV = download; }
            return { filtered, toggledOff, found, row: app.parseCSV(csv).find(row => row[0] === '温度点検'),
                retired: !store.getMachines(true).some(m => m.id === 'oven') };
        });
        assert.equal(result.retired && result.toggledOff, true);
        assert.equal(result.filtered.length, 2);
        assert.ok(result.filtered.some(label => label.includes('四号乾燥炉 [Ｄ－２１]')));
        assert.equal(result.found.length, 1);
        assert.match(result.found[0], /三号乾燥炉 \[D-21\]/);
        assert.deepEqual(result.row, ['温度点検', '三号乾燥炉', 'D-21', '△']);
    });

    await t.test('paper guides name inline and trailing videos alongside photos in attachment order', async () => {
        const image = await run(() => document.createElement('canvas').toDataURL());
        await seed({ photoManagerVideos: [{ id: 'v1', name: '弁 <右> & 確認' }, { id: 'v4', fileName: 'clip4.webm' }],
            history: [{ id: 'guide', machineId: 'COMMON', isManualGuide: true, date: '2026-11-20', guide: {
                title: '点検', text: '[[写真2]][[写真1]] を見て再度 [[写真1]]', photos: [
                    { source: 'photoManagerVideo', id: 'v1', videoId: '' }, { src: image, printSize: 40 },
                    { videoId: 'retired', name: '引継 <動画>' }, { videoId: 'v4' }, { src: image, printSize: 25 }
                ]
            } }] });
        await reloadApp(page, 'print guide before opening the photo manager');
        const result = await run(async () => {
            const open = window.open;
            let html = '';
            try {
                window.open = () => ({ document: { write: value => { html += value; }, close() {} }, close() {} });
                await app.printGuide('guide');
            } finally { window.open = open; }
            const doc = new DOMParser().parseFromString(html, 'text/html');
            const items = selector => [...doc.querySelector(selector).querySelectorAll('img,.guide-video-reference')].map(el =>
                el.tagName === 'IMG' ? [el.alt, el.style.getPropertyValue('--guide-photo-size') || el.style.width] : el.textContent);
            return { inline: items('.content'), footer: items('.guide-photo-rest'), tokens: doc.body.textContent.includes('[[写真') };
        });
        assert.deepEqual(result, { inline: [['写真2', '40%'], '参考動画「弁 <右> & 確認」', '参考動画「弁 <右> & 確認」'],
            footer: ['参考動画「引継 <動画>」', '参考動画「clip4.webm」', ['写真5', '25%']], tokens: false });
    });
});

test('maintenance ledger: actual work minutes, overdue report dates, distinct equipment charts and unrated manual skills', { timeout: 120000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);
    const day = await run(() => app.getLocalDateString());
    const record = (id, machineId, workTime, extra = {}) => ({ id, machineId, date: day, workTime, workers: ['佐藤'],
        isSudden: true, isFirstTime: true, category: 'machine', errorContent: '軸受点検', ...extra });

    await t.test('editing unrelated notes preserves actual work, including old records, until the user requests clock-based minutes', async () => {
        await seed({ history: [record('old', 'm', 0, { startTime: '23:30', endTime: '00:30', lineNo: '2' })] });
        const id = await run(async () => {
            app.openSuddenRecordModal();
            await new Promise(requestAnimationFrame);
            const set = (id, value, event = 'input') => {
                const el = document.getElementById('s-' + id); el.value = value; el.dispatchEvent(new Event(event, { bubbles: true }));
            };
            set('machine-id', 'm', 'change'); set('content', '実働を記録'); set('workers', '佐藤'); set('category', 'machine', 'change');
            set('start-time', '09:00'); set('end-time', '10:00'); set('work-time', '40');
            app.requestCloseModal(); app.openSuddenRecordModal(); await new Promise(requestAnimationFrame);
            [...document.querySelectorAll('.edit-safety-note button')].find(b => b.textContent === '下書きを復元').click();
            set('end-time', '10:10'); set('end-time', '10:00');
            await app.saveModalData('sudden');
            return store.activeData.history.find(h => h.errorContent === '実働を記録').id;
        });
        await reloadApp(page, 'persisted manual minutes');
        const result = await run(async id => {
            const field = suffix => document.getElementById('e-' + suffix);
            const set = (suffix, value) => { const el = field(suffix); el.value = value; el.dispatchEvent(new Event('input', { bubbles: true })); };
            await app.openHistoryEditForm(id);
            const opened = field('work-time').value;
            set('notes', '確認済み'); await app.saveModalData('edit-history');
            const saved = store.activeData.history.find(h => h.id === id).workTime;
            app.switchView('worktime'); app.setWorkTimeGroup('worker'); await app.renderWorkTime();
            const total = app._workTimeEvidenceContext.results.find(row => row.name === '佐藤').totalTime;
            app.openHistoryEditForm(id);
            field('time-status').querySelector('button').click(); set('end-time', '10:15');
            const recalculated = field('work-time').value;
            await app.saveModalData('edit-history');
            app.openHistoryEditForm(id); set('end-time', '10:20');
            const automatic = field('work-time').value;
            set('work-time', automatic); await app.saveModalData('edit-history');
            app.openHistoryEditForm(id); set('end-time', '10:30');
            const explicit = field('work-time').value;
            app.closeModal(); app.openHistoryEditForm('old');
            const old = [field('work-time').value, field('time-status').textContent.includes('日またぎ')];
            app.closeModal();
            return { opened, saved, total, recalculated, automatic, explicit, old };
        }, id);
        assert.deepEqual(result, { opened: '40', saved: 40, total: 40, recalculated: '75', automatic: '80', explicit: '80', old: ['0', true] });
    });

    await t.test('all outstanding-work lists use today for overdue work and preserve the exact scheduled occurrence', async () => {
        const [past, future] = await run(() => [-1, 2].map(delta => {
            const date = new Date(); date.setDate(date.getDate() + delta); return app.getLocalDateString(date);
        }));
        await seed({ tasks: [{ id: 'late', machineId: 'm', content: '遅れ点検', startDate: past, periodDays: 0 },
            { id: 'next', machineId: 'm', content: '先の点検', startDate: future, periodDays: 0 }] });
        const result = await run(async (past, future) => {
            const field = id => document.getElementById(id);
            const dates = () => [field('c-scheduled-date').value, field('c-date').value];
            app.switchView('dashboard'); await app.renderDashboard();
            document.querySelector('#today-overdue-inspections [data-task-id="late"]').click();
            const dashboard = dates(); app.closeModal();
            app.switchView('machines'); app.machineMaintenanceListMode = true;
            app.machineMaintenanceListFilters = { kind: 'all', status: 'all', line: 'all' }; await app.renderMachines();
            app.openEquipmentWorkspace('m');
            [...document.querySelectorAll('.equipment-overdue-rows button')].find(b => b.textContent === '完了を記録').click();
            const equipment = dates(); app.closeModal();
            const openRow = title => [...document.querySelectorAll('.maintenance-list-task')].find(el => el.textContent === title).closest('tr').querySelector('button.primary-btn').click();
            openRow('先の点検'); const upcoming = dates(); app.closeModal();
            openRow('遅れ点検'); const list = dates();
            field('c-category').value = 'machine'; field('c-workers').value = '佐藤'; field('c-work-time').value = '12';
            await app.saveModalData('complete');
            const done = store.activeData.history.find(h => h.taskId === 'late');
            return { dashboard, equipment, list, upcoming, saved: [done.scheduledDate, done.date],
                remaining: app.getScheduledTasksForDate(past).map(t => t.id) };
        }, past, future);
        assert.deepEqual(result, { dashboard: [past, day], equipment: [past, day], list: [past, day],
            upcoming: [future, future], saved: [past, day], remaining: [] });
    });

    await t.test('monthly points and pie slices keep identically named machines on different lines linked to their own history', async () => {
        await seed({ machines: [{ id: 0, lineNo: '1' }, { id: 'b', lineNo: '2' }].map(m => ({ ...m, name: '循環ポンプ', model: 'P-1', category: '送液' })),
            history: [record('one', '0', 20, { machineCategory: '送液', lineNo: '1' }), record('two', 'b', 50, { machineCategory: '送液', lineNo: '2' }),
                record('other', 'b', 7, { machineCategory: '冷却', lineNo: '2' })] });
        const result = await run(async () => {
            const detail = async () => {
                app.switchView('worktime'); app.setWorkTimeGroup('category'); await app.renderWorkTime();
                app._trendChart.options.plugins.legend.onClick(null, { text: '送液' });
                return app._trendChart;
            };
            const follow = (chart, datasetIndex, index) => {
                const point = chart.getDatasetMeta(datasetIndex).data[index];
                chart.tooltip.setActiveElements([{ datasetIndex, index }], point.getCenterPoint()); chart.update('none');
                chart.canvas.parentElement.querySelector('.worktime-chart-tooltip-line').click();
                return [document.getElementById('hist-filter-machine').value,
                    [...document.querySelectorAll('#history-list-body tr[data-history-id]')].map(row => row.dataset.historyId)];
            };
            const chart = await detail();
            const series = chart.data.datasets.map(s => [s.label, s.machineId, s.data.at(-1)]);
            const first = follow(chart, series.findIndex(([, id]) => id === '0'), chart.data.labels.length - 1);
            await detail();
            document.querySelector('button[onclick="app.openWorkTimeGraph()"]').click();
            const pie = Chart.getChart('chart-st');
            const slices = pie.data.labels.map((label, index) => [label, pie.data.datasets[0].machineIds[index], pie.data.datasets[0].data[index]]);
            const printed = app._currentGraphData.st.map(s => [s.label, s.time]);
            const second = follow(pie, 0, slices.findIndex(([, id]) => id === 'b'));
            await store.runAtomicSaveBatch(() => store.activeData.history.push({
                id: 'inspection', machineId: '0', machineCategory: '送液', lineNo: '1', date: app.getLocalDateString(),
                taskId: 'weekly', isSudden: false, workTime: 12, workers: ['佐藤'], taskContent: '周期点検'
            }));
            await detail(); document.getElementById('trend-exclude-periodic').click();
            const excludedChart = app._trendChart;
            const excluded = follow(excludedChart, excludedChart.data.datasets.findIndex(s => s.machineId === '0'), excludedChart.data.labels.length - 1);
            return { series, slices, printed, first, second, excluded };
        });
        const groups = [['循環ポンプ [P-1]（2号ライン）', 'b', 50], ['循環ポンプ [P-1]（1号ライン）', '0', 20]];
        assert.deepEqual(result, { series: groups, slices: groups, printed: groups.map(([label,, minutes]) => [label, minutes]),
            first: ['0', ['one']], second: ['b', ['two']], excluded: ['0', ['one']] });
    });

    await t.test('manual skills are visible and exportable before the first worker, and keep their ratings once workers are added', async () => {
        await seed({ manualSkills: [], skillEvaluations: {} });
        await run(async () => {
            app.switchView('workers'); await app.renderWorkers();
            document.querySelector('#view-workers [onclick*="openAddManualSkillModal"]').click();
            document.getElementById('ms-label').value = '軸芯調整';
            document.getElementById('ms-machine').value = 'ポンプ';
            document.getElementById('ms-model').value = 'P-1';
            await app.saveManualSkill();
        });
        await reloadApp(page, 'saved unrated manual skill');
        const result = await run(async first => {
            app.switchView('workers'); await app.renderWorkers();
            const row = () => [...document.querySelectorAll('#workers-container tbody tr')].find(tr => tr.cells[0].textContent.includes('軸芯調整'));
            const csv = () => {
                const old = app.downloadCSV; let content;
                try { app.downloadCSV = (_, data) => { content = data; }; app.exportSkillMapAsCSV(); } finally { app.downloadCSV = old; }
                return app.parseCSV(content);
            };
            const empty = [row().textContent.includes('未評価'), csv()];
            await store.runAtomicSaveBatch(() => store.activeData.history.push(first));
            await app.renderWorkers();
            row().querySelector('[data-val="△"]').click(); await store.waitForSaveQueueIdle();
            const rated = csv().find(cells => cells[0] === '軸芯調整');
            return { empty, rated };
        }, record('first', 'm', 10));
        assert.deepEqual(result, { empty: [true, [['作業内容', '機械名', '型式', '評価状況'], ['軸芯調整', 'ポンプ', 'P-1', '未評価']]],
            rated: ['軸芯調整', 'ポンプ', 'P-1', '△'] });
    });
});

test('maintenance ledger: scoped worktime rows, skill evidence, related guides and deadline order', { timeout: 120000 }, async function (t) {
    const { run, seed } = await openMaintenanceLedgerFixture(t);
    const day = await run(() => app.getLocalDateString());
    const machine = (id, name, model = 'B-1', lineNo = '1') => ({ id, name, model, lineNo, category: '搬送' });
    const record = (id, machineId, label, workTime, extras = {}) => ({
        id, machineId, date: day, workers: ['佐藤'], workTime, errorContent: label, isSudden: true,
        isFirstTime: true, machineCategory: '搬送', category: 'machine', lineNo: '1', ...extras
    });

    await t.test('a selected category uses the same equipment and records for table, evidence, count details and CSV', async () => {
        await seed({
            machines: [machine(0, 'ベルト機'), machine("m'2", 'ベルト機'), machine('unused', '旧ライン機', 'C', '2')],
            history: [
                record('one', '0', 'ベルト点検', 12, { workers: ['佐藤', '鈴木'] }),
                record('two', "m'2", 'ベルト点検', 8),
                record('other-category', '0', 'ベルト点検', 90, { machineCategory: '包装' }),
                record('other-line', 'unused', '別ライン点検', 40, { lineNo: '2' }),
                record('old', '0', '古い点検', 75, { date: '2000-01-01' })
            ]
        });
        const result = await run(async () => {
            app.switchView('worktime');
            const el = id => document.getElementById(id);
            el('worktime-filter-period').value = 'this_month';
            app.saveWorkTimePeriodSelection();
            el('btn-worktime-category').click();
            el('worktime-filter-line').value = '1';
            el('worktime-search').value = '搬';
            app.renderWorkTime();
            const chart = app._trendChart;
            chart.options.plugins.legend.onClick(null, chart.legend.legendItems.find(item => item.text === '搬送'));
            const table = () => el('worktime-container').querySelector('table');
            const rows = () => [...table().tBodies[0].rows].map(row => [
                row.cells[0].textContent.trim(), row.cells[1].querySelector('button').textContent, row.cells[1].querySelector('span').textContent.trim()
            ]);
            const heading = table().tHead.rows[0].cells[0].textContent;
            const displayed = rows();
            const trend = app._trendChart.data.datasets.map(series => [series.machineId, series.data.at(-1)]);
            let csv;
            const download = app.downloadCSV;
            try {
                app.downloadCSV = (_, content) => { csv = app.parseCSV(content); };
                app.exportWorkTimeAsCSV();
            } finally { app.downloadCSV = download; }
            const button = () => [...table().querySelectorAll('.worktime-evidence-number')].find(b => b.dataset.name === "id:m'2" && !b.dataset.kind);
            button().click();
            const source = [...el('modal-content').querySelectorAll('.workspace-row small')].map(row => row.textContent);
            app.closeModal();
            button().closest('tr').querySelector('.worktime-count-badge.clickable').click();
            const detailName = el('modal-title').textContent;
            el('modal-content').querySelector('.worktime-count-detail-item').click();
            const history = app.getFilteredHistoryContext().filtered.map(h => h.id);
            app.returnToWorkTimeFromHistory();
            el('worktime-search').value = '包装';
            app.renderWorkTime();
            const empty = [app._workTimeEvidenceContext.results.length, ...[...table().querySelectorAll('.worktime-empty-stat em')].map(e => e.textContent)];
            el('worktime-search').value = '';
            app.renderWorkTime('');
            app.openWorkTimeGraph();
            const pieTotal = app._currentGraphData.total.stTime;
            [...document.querySelectorAll('.modal-footer button')].find(b => b.textContent.includes('全体に戻る')).click();
            app.closeModal();
            const overview = rows();
            return { heading, displayed, trend, csv: csv.map(row => row.slice(0, 3)), source, detailName, history, empty, pieTotal, overview };
        });
        const label = 'ベルト機 [B-1]（1号ライン）';
        assert.equal(result.heading, '機械名');
        assert.deepEqual(result.displayed, [[label, '12', '(60.0%)'], [label, '8', '(40.0%)']]);
        assert.deepEqual(result.csv, [['機械名', '合計時間(分)', '区分内割合(%)'], [label, '12', '60.0'], [label, '8', '40.0']]);
        assert.deepEqual(result.trend, [['0', 12], ["m'2", 8]]);
        assert.equal(result.source.length, 1);
        assert.match(result.source[0], /集計への加算 8 分/);
        assert.ok(result.detailName.includes(label));
        assert.deepEqual(result.history, ['two']);
        assert.equal(result.empty[0], 0);
        assert.ok(result.empty.length > 1 && result.empty.slice(1).every(value => value === '0分'));
        assert.equal(result.pieTotal, 20);
        assert.deepEqual(result.overview.map(row => row.slice(0, 2)), [['包装', '90'], ['搬送', '20']]);
    });

    await t.test('skill evidence uses contributing records across periods without matching notes or unrelated work', async () => {
        const label = 'ベルト__張力点検';
        const old = '2000-08-01';
        await seed({
            machines: [machine(0, 'ベルト機'), machine('other', '別の設備')],
            tasks: [{ id: 'plan-a', machineId: '0', content: '張力測定', skillKey: 'shared-plan' },
                { id: 'plan-b', machineId: 'other', content: '巡回時の張力測定', skillKey: 'shared-plan' }],
            history: [
                record(17, '0', label, 20, { date: old, workers: ['佐藤', '鈴木'] }),
                record('notes', '0', 'センサー交換', 5, { notes: label }),
                record('recurrence', '0', label, 8, { isFirstTime: false }),
                record('hidden', '0', label, 9, { hideFromSkillMap: true }),
                record('other', 'other', label, 7),
                record('first-plan', '0', '', 10, { isSudden: false, taskId: 'plan-a', taskContent: '張力測定', date: '2001-02-01' }),
                record('second-plan', 'other', '', 10, { isSudden: false, taskId: 'plan-b', taskContent: '巡回時の張力測定', date: '2001-03-01' }),
                record('guide', '0', '手順書のみ', 0, { isManualGuide: true, guide: { title: '単独の手順書', text: '手順', photos: [] } })
            ],
            manualSkills: [{ id: 'manual-only', label: '手入力スキル', machine: 'ベルト機' }], skillEvaluations: {}
        });
        const result = await run(async (label) => {
            app.switchView('history');
            document.getElementById('hist-filter-period').value = 'last_this_month';
            document.getElementById('hist-filter-photos').checked = true;
            app.switchView('workers');
            const grid = document.getElementById('workers-container');
            const manual = [...grid.querySelectorAll('tbody tr')].find(row => row.cells[0].textContent.includes('手入力スキル'));
            const manualLink = !!manual.cells[0].querySelector('[data-skill-key]');
            const guide = grid.querySelector('[data-guide-id="guide"]').textContent;
            grid.querySelector('[data-skill-key="shared-plan"]').click();
            const shared = [...document.querySelectorAll('#modal-content .workspace-row b')].map(row => row.textContent.slice(0, 10));
            app.closeModal();
            [...grid.querySelectorAll('[data-skill-key]')].find(b => b.dataset.skillKey === '0__' + label).click();
            const title = document.getElementById('modal-title').textContent;
            const rows = [...document.querySelectorAll('#modal-content .workspace-row')];
            const shown = rows.map(row => row.querySelector('b').textContent);
            rows[0].querySelector('button').click();
            await new Promise(requestAnimationFrame);
            const recordId = document.getElementById('e-h-id').value;
            return { manualLink, guide, shared, title, shown, recordId, view: app.currentView,
                period: document.getElementById('hist-filter-period').value, photos: document.getElementById('hist-filter-photos').checked };
        }, label);
        assert.deepEqual(result, { manualLink: false, guide: '単独の手順書', shared: ['2001-03-01', '2001-02-01'], title: label + ' の根拠となる履歴',
            shown: [old + '　' + label], recordId: '17', view: 'workers', period: 'last_this_month', photos: true });
    });

    await t.test('the sudden form and equipment workspace agree on own, same-model, blank and archived guides', async () => {
        const guide = (id, machineId) => record(id, machineId, '登録手順 ' + id, 10, { guide: { title: '登録手順 ' + id, text: '点検', photos: [] } });
        await seed({
            machines: [machine(0, '第一設備', 'Ｘ－１'), machine('other', '第二設備', 'x-1', '2'),
                machine('blank', '型式未登録', '－'), machine('blank2', '型式なし', 'なし')],
            history: [guide(1, '0'), guide(2, 'other'), guide(3, 'blank'), guide(4, 'blank2'), guide(5, 0)],
            archivedGuides: ['5']
        });
        const results = await run(async () => {
            await app.openSuddenRecordModal();
            const select = document.getElementById('s-machine-id');
            const section = document.getElementById('s-related-guides-section');
            const cases = [];
            for (const id of ['0', 'other', 'blank', 'blank2', 'NEW_MACHINE']) {
                select.value = id;
                select.dispatchEvent(new Event('change', { bubbles: true }));
                const candidates = [...section.querySelectorAll('[data-guide-id]')].map(b => b.dataset.guideId).sort();
                const equipment = (app.getEquipmentWorkspace(id)?.guides || []).map(h => String(h.id)).sort();
                cases.push([id, candidates, equipment, getComputedStyle(section).display !== 'none']);
            }
            return cases;
        });
        assert.deepEqual(results, [['0', ['1', '2'], ['1', '2'], true], ['other', ['1', '2'], ['1', '2'], true],
            ['blank', ['3'], ['3'], true], ['blank2', ['4'], ['4'], true], ['NEW_MACHINE', [], [], false]]);
    });

    await t.test('board and pending requests share deadline boundaries, legacy times and tie breakers', async () => {
        const base = { status: 'todo', priority: 'medium', isRequest: true, assignedTo: ['all'], createdAt: day + 'T07:00:00' };
        const todos = [
            { id: 'anytime', deadlineDate: day, deadlineTime: '', priority: 'high' },
            { id: 'late', deadlineDate: day, deadlineTime: '23:59' },
            { id: 'morning', deadline: day + 'T08:30' },
            { id: 'urgent', deadlineDate: day, deadlineTime: '08:30', priority: 'high' },
            { id: 'undated', priority: 'high' },
            { id: 'future', deadlineDate: '2099-01-01', deadlineTime: '00:00' }
        ].map(todo => ({ ...base, ...todo, title: todo.id }));
        await seed({ localTodos: todos, localTodoLogs: [] });
        const result = await run(day => {
            const requests = app.getPendingTodoRequests().map(todo => todo.id);
            app.switchView('todos');
            app.kanbanTodoWorkerId = '__all__';
            app.renderKanbanLocalTodos();
            const cards = [...document.querySelectorAll('#kt-list-todo .kt-card-title')].map(el => el.textContent);
            const noon = new Date(day + 'T12:00:00');
            const statuses = store.activeData.localTodos.map(todo => [todo.id, app.getKanbanDeadlineStatus(todo, noon)]);
            return { cards, requests, statuses: Object.fromEntries(statuses) };
        }, day);
        const ordered = ['urgent', 'morning', 'late', 'anytime', 'future', 'undated'];
        assert.deepEqual(result.requests, ordered);
        assert.deepEqual(result.cards, ordered);
        assert.equal(result.statuses.morning, 'overdue');
        assert.equal(result.statuses.anytime, 'today');
    });
});

test('maintenance ledger: equipment identity, guide rollback, registered lines, import classifications and incomplete costs', { timeout: 120000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);
    const day = await run(() => app.getLocalDateString());
    const machine = (id, lineNo = '1', category = '送液') => ({ id, lineNo, category, name: '循環ポンプ', model: 'P-1' });
    const record = (id, machineId, extras = {}) => ({
        id, machineId, date: day, lineNo: '1', category: 'machine', isSudden: true, isFirstTime: true,
        errorContent: 'シール交換', workTime: 0, workers: ['佐藤'], replacedParts: [], ...extras
    });
    const upload = (contents, name = '履歴.csv') => run(async (contents, name) => {
        app.openHistoryImportModal();
        const data = name.endsWith('.xlsx') ? Uint8Array.from(atob(contents), char => char.charCodeAt(0)) : contents;
        const transfer = new DataTransfer();
        transfer.items.add(new File([data], name));
        document.getElementById('hist-csv-upload').files = transfer.files;
        const previous = window.confirm;
        try { window.confirm = () => true; await app.processHistoryImportCSV(); }
        finally { window.confirm = previous; }
    }, contents, name);

    await t.test('a moved machine reimports on its recorded line and detects the original duplicate', async () => {
        const a = machine('A'), b = machine('B');
        await seed({ machines: [a], history: [record('original', 'A')] });
        const report = await run(async b => {
            app.openMachineModal('A');
            document.getElementById('f-machine-line-no').value = '2';
            await app.saveModalData('machine');
            await store.runAtomicSaveBatch(() => store.activeData.machines.push(b));
            app.updateDataLists();
            app.switchView('history'); app.clearHistoryFilters(false); app.renderHistory('');
            const download = app.downloadCSV;
            let csv;
            try { app.downloadCSV = (_, text) => { csv = text; }; app.exportHistoryAsCSV(); }
            finally { app.downloadCSV = download; }
            const [headers, row] = app.parseCSV(csv);
            return { csv, origin: ['設備の部署ID', '設備ID', 'ライン', '記録時のライン'].map(key => row[headers.indexOf(key)]), department: String(store.data.currentDepartmentId) };
        }, b);
        assert.deepEqual(report.origin, [report.department, 'A', '1号ライン', '1']);
        await upload(report.csv);
        assert.deepEqual(await run(() => {
            const review = document.querySelector('.history-import-review[open]');
            const target = review.querySelector('[data-import-control="target"]').value;
            const selected = review.querySelector('[data-import-control="include"]').checked;
            review.close();
            return [target, selected, store.activeData.history.length];
        }), ['A', false, 1]);
        await seed({ machines: [machine('A', '2'), b] });
        await upload(report.csv);
        assert.deepEqual(await run(() => store.activeData.history.map(h => [h.machineId, h.lineNo])), [['A', '1']]);
    });

    await t.test('restoring an old guide keeps the numbered video, following image and print font after reload', async () => {
        const image = await run(() => document.createElement('canvas').toDataURL());
        const revision = { version: 'v1.0', title: 'ポンプ交換', fontSize: 20, text: '工具の使い方 [[写真1]]',
            html: '<p><strong>工具の使い方</strong> [[写真1]]</p>', tags: ['ポンプ'],
            photos: [{ source: 'photoManagerVideo', videoId: 'movie', name: '工具の動画' }, { src: image, printSize: 35, attachmentKey: 'part-photo' }] };
        await seed({ machines: [machine('g')], photoManagerVideos: [{ id: 'movie', name: '工具の動画' }],
            history: [record('guide', 'g', { guide: { title: '最新版', version: 'v2.0', text: '改訂済', photos: [], revisions: [revision] } })] });
        await run(async () => {
            await app.openGuideModal('guide');
            document.querySelector('.modal-footer [onclick*="openGuideVersionHistory"]').click();
            const previous = window.confirm;
            try { window.confirm = () => true; document.querySelector('#modal-content [onclick*="rollbackGuideVersion"]').click(); }
            finally { window.confirm = previous; }
        });
        await page.waitFor("document.getElementById('g-font-size')?.value === '20'", 'restored guide editor');
        await reloadApp(page, 'restored guide is durable');
        const result = await run(async () => {
            const guide = store.activeData.history.find(h => h.id === 'guide').guide;
            let html = '';
            const open = window.open;
            try {
                window.open = () => ({ document: { write: text => { html += text; }, close() {} }, close() {} });
                await app.printGuide('guide');
            } finally { window.open = open; }
            const doc = new DOMParser().parseFromString(html, 'text/html');
            return { order: guide.photos.map(p => p.videoId || p.attachmentKey), width: guide.photos[1].printSize,
                font: guide.fontSize, printedFont: html.includes('20pt'), version: guide.version,
                tag: guide.tags[0], bold: doc.querySelector('.content strong')?.textContent,
                video: doc.querySelector('.content .guide-video-reference')?.textContent, inlineImages: doc.querySelectorAll('.content img').length };
        });
        assert.deepEqual(result, { order: ['movie', 'part-photo'], width: 35, font: 20, printedFont: true, version: 'v2.1',
            tag: 'ポンプ', bold: '工具の使い方', video: '参考動画「工具の動画」', inlineImages: 0 });
    });

    await t.test('line ten survives builder export, import, note-only edits and equipment selection', async () => {
        await seed({ machines: [{ ...machine('retired', 13), deleted: true }], history: [record('older', 'retired', { lineNo: 12 })] });
        const csv = await run(day => {
            app.openHistoryCsvBuilder();
            const row = document.querySelector('#history-csv-builder-body tr');
            const field = key => row.querySelector('[data-field="' + key + '"]');
            for (const [key, value] of Object.entries({ date: day, line: '10', machine: '計量機', model: 'W-10', content: '計量皿を交換', workers: '佐藤', time: '20' })) field(key).value = value;
            const download = app.downloadCSV;
            let text;
            try { app.downloadCSV = (_, csv) => { text = csv; }; app.downloadHistoryCsvBuilder(); }
            finally { app.downloadCSV = download; }
            return { text, lines: [...field('line').options].map(o => o.value) };
        }, day);
        assert.deepEqual(csv.lines, ['', ...Array.from({ length: 10 }, (_, i) => String(i + 1)), '12', '13', 'other']);
        await upload(csv.text);
        const result = await run(async () => {
            const el = id => document.getElementById(id);
            const h = store.activeData.history.find(h => h.errorContent === '計量皿を交換');
            await app.openHistoryEditForm(h.id);
            const initial = el('e-line-no').value;
            el('e-notes').value = '確認済み';
            const invalidFields = [...el('edit-history-form').querySelectorAll(':invalid')].map(field => field.id);
            await app.saveModalData('edit-history');
            const saved = store.activeData.history.find(item => item.id === h.id);
            app.openMachineModal(h.machineId);
            const master = el('f-machine-line-no').value;
            app.closeModal(); await app.openSuddenRecordModal();
            el('s-machine-id').value = h.machineId; el('s-machine-id').dispatchEvent(new Event('change', { bubbles: true }));
            const sudden = el('s-line-no').value;
            app.closeModal(); await app.openHistoryEditForm('older');
            return [invalidFields, initial, saved.lineNo, saved.notes, master, sudden, el('e-line-no').value];
        });
        assert.deepEqual(result, [[], '10', '10', '確認済み', '10', '10', '12']);
    });

    await t.test('CSV and Excel show the source row and keep valid rows pending until all classifications are corrected', async () => {
        const headers = ['日付', '機械名', '作業内容', '対応種別', '初回/再発', '作業区分'];
        const valid = [day, '循環ポンプ', '手順\n確認', '定期メンテナンス', '初回', '機械修理'];
        const invalid = [day, '循環ポンプ', '軸の点検', '要確認', '未判定', '確認中'];
        const csv = [headers, valid, invalid].map(row => row.map(value => `"${value}"`).join(',')).join('\r\n');
        const sheetRow = (n, row) => `<row r="${n}">${row.map((value, i) => `<c r="${String.fromCharCode(65+i)}${n}" t="inlineStr"><is><t>${value}</t></is></c>`).join('')}</row>`;
        const sheet = `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${sheetRow(3, headers)}${sheetRow(7, valid)}${sheetRow(12, invalid)}</sheetData></worksheet>`;
        const excel = makeWorkbookFixture({ 'xl/workbook.xml': '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"/>', 'xl/worksheets/sheet1.xml': sheet });
        for (const [name, contents, sourceRow] of [['履歴.csv', csv, 4], ['履歴.xlsx', excel, 12]]) {
            await seed({ machines: [machine('m')] });
            await upload(contents, name);
            const result = await run(async () => {
                const errors = document.querySelector('.history-import-errors[open]');
                const rows = [...errors.querySelectorAll('section')].map(section => [section.querySelector('strong').textContent, section.querySelector('p').textContent]);
                const selects = [...errors.querySelectorAll('select')];
                const recheck = [...errors.querySelectorAll('button')].find(button => button.textContent === '分類を修正して再確認');
                const disabled = [];
                selects.forEach((select, index) => {
                    disabled.push(recheck.disabled);
                    select.value = ['ドカ停', '再発', '電気'][index];
                    select.dispatchEvent(new Event('change'));
                });
                disabled.push(recheck.disabled);
                const before = store.activeData.history.length;
                const previous = window.confirm;
                try { window.confirm = () => true; await recheck.onclick(); }
                finally { window.confirm = previous; }
                return { rows, disabled, before,
                    after: store.activeData.history.map(h => [app.getHistoryTypeKey(h), h.isFirstTime, h.category]) };
            });
            assert.deepEqual(result.rows, ['対応種別', '初回・再発', '作業区分'].map((field, i) => [`${sourceRow}行目・${field}`, `入力値：${invalid[i + 3]}`]));
            assert.deepEqual(result.disabled, [true, true, true, false]);
            assert.equal(result.before, 0);
            assert.deepEqual(result.after, [['periodic', true, 'machine'], ['dokatei', false, 'electric']]);
        }
    });

    await t.test('unknown, free and master-priced parts stay distinct in totals, charts and machine drilldown', async () => {
        const part = (name, price, count = 1) => ({ name, model: '', count, unit: '個', price });
        await seed({ machines: [machine('u','1','未設定のみ'), machine('f','2','無償'), machine('p','3','一部判明'), machine('k','4','確定')],
            partsMaster: [{ name: '既知の部品', model: '', price: 50, unit: '個' }],
            history: [
                record('unknown','u',{ replacedParts: [part('リレー',null,2)] }),
                record('zero','f',{ replacedParts: [part('支給品',0),part('未使用',null,0)] }),
                record('partial','p',{ workTime: 60, replacedParts: [part('リレー',null),part('既知の部品',null,2)] }),
                record('known','k',{ replacedParts: [part('既知の部品',null,2)] })
            ] });
        const result = await run(() => {
            app.syncLaborRateInputs(1200); app.switchView('analysis'); app.setAnalysisMode('machines');
            const container = document.getElementById('analysis-container');
            const rows = () => Object.fromEntries([...container.querySelectorAll('tbody tr')].map(row => [
                row.cells[0].firstElementChild.textContent, { total: row.cells[1].textContent.trim(), parts: row.cells[2].textContent.trim(), tip: row.cells[2].title, share: row.cells[5].textContent.trim() }
            ]));
            const overall = rows(), summary = container.querySelector('.card').textContent;
            const chart = Chart.getChart(document.getElementById('cost-ranking-chart'));
            const dataIndex = chart.data.labels.findIndex(label => label[0] === '一部判明');
            const point = { dataIndex, datasetIndex: 0, raw: chart.data.datasets[0].data[dataIndex], dataset: chart.data.datasets[0] };
            const tooltip = chart.options.plugins.tooltip.callbacks;
            const chartText = [tooltip.label(point), tooltip.afterBody([point])];
            chart.options.onClick({}, [{ index: dataIndex }]);
            return { overall, summary, chartText, drill: rows()['循環ポンプ'] };
        });
        assert.match(result.summary, /判明分 ¥1,400/);
        assert.match(result.summary, /単価未設定 2件/);
        assert.equal(result.overall['未設定のみ'].total, '判明分 ¥0');
        assert.match(result.overall['未設定のみ'].parts, /単価未設定 1件/);
        assert.doesNotMatch(result.overall['未設定のみ'].tip, /¥0/);
        assert.equal(result.overall['無償'].parts, '¥0');
        assert.match(result.overall['無償'].tip, /¥0 × 1個 = ¥0/);
        for (const category of ['無償', '未設定のみ', '一部判明']) assert.equal(result.overall[category].share, '―');
        assert.equal(result.overall['確定'].parts, '¥100');
        assert.match(result.overall['確定'].share, /部品 100.0%/);
        assert.match(result.chartText[0], /判明分 ¥100/);
        assert.match(result.chartText[1], /単価未設定 1件/);
        assert.deepEqual(result.drill, result.overall['一部判明']);
    });
});

test('maintenance ledger: portable department media, machine card IDs, complete pie totals and positive part usage', { timeout: 120000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);
    const day = await run(() => app.getLocalDateString());
    const machine = (id, name = '循環ポンプ') => ({ id, name, model: 'P-1', category: '送液', lineNo: '1' });
    const record = (id, machineId, extra = {}) => ({ id, machineId, date: day, lineNo: '1', workers: ['田中'],
        isSudden: true, isFirstTime: true, errorContent: '点検 ' + id, workTime: 10, category: 'machine', machineCategory: '送液', replacedParts: [], ...extra });

    await t.test('moving the current department to a fresh browser restores playable media and supports another complete backup', async subtest => {
        await seed({});
        const exported = await run(async () => {
            const dept = store.data.currentDepartmentId;
            const videoKey = app.getPhotoManagerVideoMediaKey('belt');
            const audioKey = 'photo-manager-audio:' + dept + ':sound';
            const canvas = document.createElement('canvas'); canvas.width = canvas.height = 64;
            const ctx = canvas.getContext('2d'), stream = canvas.captureStream(10);
            const recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp8' });
            const chunks = [];
            recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
            const video = new Promise(resolve => { recorder.onstop = () => resolve(new Blob(chunks, { type: 'video/webm' })); });
            recorder.start();
            for (const color of ['blue', 'orange', 'white']) {
                ctx.fillStyle = color; ctx.fillRect(0, 0, 64, 64);
                await new Promise(resolve => setTimeout(resolve, 110));
            }
            recorder.stop(); await store.saveMediaBlob(videoKey, await video);
            stream.getTracks().forEach(track => track.stop());
            const pcm = new ArrayBuffer(44 + 1600), view = new DataView(pcm);
            for (const [offset, tag] of [[0,'RIFF'], [8,'WAVE'], [12,'fmt '], [36,'data']]) {
                [...tag].forEach((char, n) => view.setUint8(offset+n, char.charCodeAt(0)));
            }
            for (const [offset, value] of [[4,1636], [16,16], [24,8000], [28,16000], [40,1600]]) view.setUint32(offset,value,true);
            for (const [offset, value] of [[20,1], [22,1], [32,2], [34,16]]) view.setUint16(offset,value,true);
            await store.saveMediaBlob(audioKey, new Blob([pcm], { type: 'audio/wav' }));
            await store.saveMediaBlob('video:other-dept:belt', new Blob(['別部署の動画'], { type: 'video/webm' }));
            await store.saveMediaBlob('unused-audio', new Blob(['未使用の音声'], { type: 'audio/wav' }));
            await store.runAtomicSaveBatch(() => {
                store.activeData.photoManagerVideos = [{ id: 'belt', name: 'ベルトの張り方', fileName: 'belt.webm' }];
                store.activeData.photoManagerAudios = [{ id: 'sound', name: '運転音', mediaKey: audioKey }];
            });
            app.openWorkerMaintenance();
            document.getElementById('initial-json-mode').value = 'keep_current_dept';
            app.openInitialDataExportPreview();
            const previous = app.downloadJsonText, alert = window.alert;
            try {
                const captured = await new Promise((resolve, reject) => {
                    app.downloadJsonText = (name, json) => resolve({ name, json });
                    window.alert = message => reject(Error(message));
                    document.getElementById('initial-data-export-confirm').click();
                });
                return { ...captured, keys: [videoKey,audioKey] };
            } finally { app.downloadJsonText = previous; window.alert = alert; }
        });
        const manifest = JSON.parse(exported.json).embeddedMedia;
        assert.deepEqual(manifest.entries.map(e => e.key).sort(), [...exported.keys].sort());
        const target = await openMaintenanceLedgerFixture(subtest);
        const oldOrigin = await target.run((name, json) => {
            window.confirm = () => true; window.prompt = () => '実行';
            window.showSaveFilePicker = async ({ suggestedName }) => (await navigator.storage.getDirectory()).getFileHandle(suggestedName, { create: true });
            const files = new DataTransfer(); files.items.add(new File([json], name, { type: 'application/json' }));
            const input = document.getElementById('btn-import'); input.files = files.files; input.dispatchEvent(new Event('change'));
            return performance.timeOrigin;
        }, exported.name, exported.json);
        await target.page.waitFor("document.querySelector('#modal-container[data-modal-type=\"full-import-preview\"]')", 'department restore preview');
        assert.equal(await target.run(() => app.pendingFullImportPreview.mediaBackup.count), 2);
        await target.run(() => { document.querySelector('.modal-footer .danger-btn').click(); });
        await target.page.waitFor(`performance.timeOrigin !== ${oldOrigin} && window.store?.activeData?.photoManagerVideos?.some(v => v.id === 'belt')`, 'restored department after reload');
        const restored = await target.run(async keys => {
            const media = [];
            for (const key of keys) {
                const blob = await store.loadMediaBlob(key);
                const player = document.createElement(blob.type.startsWith('video') ? 'video' : 'audio');
                const url = URL.createObjectURL(blob);
                try {
                    await new Promise((resolve, reject) => {
                        player.onloadeddata = resolve; player.onerror = () => reject(Error('Restored media did not decode'));
                        player.preload = 'auto'; player.src = url;
                    });
                    media.push([blob.size, player.videoWidth || 0]);
                } finally { player.removeAttribute('src'); player.load(); URL.revokeObjectURL(url); }
            }
            const backup = JSON.parse(await app.buildCompleteBackupJson(store.exportAsJSON({ mode: 'complete', optimizeImages: true })));
            return { names: [store.activeData.photoManagerVideos[0].name, store.activeData.photoManagerAudios[0].name], media, entries: backup.embeddedMedia.entries };
        }, exported.keys);
        assert.deepEqual(restored.names, ['ベルトの張り方','運転音']);
        assert.deepEqual(restored.media, exported.keys.map((key, i) => [manifest.entries.find(e => e.key === key).size, i === 0 ? 64 : 0]));
        assert.deepEqual(restored.entries.sort((a,b) => a.key.localeCompare(b.key)), manifest.entries.sort((a,b) => a.key.localeCompare(b.key)));
    });

    await t.test('legacy string references and new reports for numeric equipment agree on cards, ranking and equipment history', async () => {
        const plannedReport = { isSudden: false, historyType: 'periodic', taskId: 'lubrication', taskContent: '給油' };
        await seed({ machines: [machine(7), machine(0, '予備ポンプ')], machineCategories: ['送液'], history: [
            record('older', '7'), record('zero', 0), record('schedule', '7', plannedReport), record('standby-service', 0, plannedReport)
        ] });
        const observed = await run(async () => {
            const el = id => document.getElementById(id);
            app.switchView('machines'); await app.openSuddenRecordModal();
            el('s-machine-id').value = '7'; el('s-machine-id').dispatchEvent(new Event('change', { bubbles: true }));
            el('s-content').value = '軸の点検'; el('s-work-time').value = '12'; el('s-category').value = 'machine'; el('s-workers').value = '田中';
            await app.saveModalData('sudden'); await store.waitForSaveQueueIdle(); app.switchView('machines'); app.renderMachines('');
            const card = id => document.querySelector(`.machine-card-chart-link[data-machine-id="${id}"]`).closest('.machine-card');
            const rank = id => [...card(id).querySelectorAll('.trouble-stat-row')].find(row => row.textContent.includes('不具合頻度順位')).querySelector('.value').textContent;
            const original = card(7), recent = original.querySelector('.card-recent-troubles').textContent;
            const ranks = [rank(7), rank(0)], planned = !!original.querySelector('.machine-last-history-row.maintenance button');
            original.querySelector('.machine-card-chart-link').click();
            const count = document.querySelector('[data-equipment-section="history"]').dataset.itemCount;
            app.closeModal(); app.openMachineModal(0);
            const completions = [7, '0'].map(machineId => app.getCompletionHistory({ id: 'lubrication', machineId }).map(record => record.id));
            return { ranks, recent, planned, count, completions, savedId: store.activeData.history.find(h => h.errorContent === '軸の点検').machineId,
                queried: [store.getHistory({ machineId: '7' }).length, store.getHistory({ machineId: 0 }).length], formId: el('f-machine-id').value };
        });
        assert.deepEqual(observed.ranks, ['第 1 位 (2回)','第 2 位 (1回)']);
        assert.match(observed.recent,/軸の点検/); assert.match(observed.recent,/点検 older/);
        assert.equal(observed.planned,true); assert.equal(observed.count,'3'); assert.equal(observed.savedId,7);
        assert.deepEqual(observed.queried, [3, 2]); assert.equal(observed.formId, '0');
        assert.deepEqual(observed.completions, [['schedule'], ['standby-service']]);
    });

    await t.test('all four pies and printed percentages use the whole total and the remainder opens its exact records', async () => {
        const types = { pt: { isSudden: false, historyType: 'periodic', taskContent: '定期点検' }, st: {}, np: { isNonProductionStop: true }, dt: { isDokatei: true } };
        const categories = Array.from({ length: 16 }, (_, i) => i ? '区分' + i : 'その他');
        const history = Object.entries(types).flatMap(([key, flags]) => categories.map((name, i) =>
            record(key + i, 'm', { machineCategory: name, ...flags })));
        history.push(record('np-extra','m',{ machineCategory: '追加区分', isNonProductionStop: true, workTime: 5 }));
        await seed({ machines: [machine('m')], machineCategories: categories, history });
        const result = await run(() => {
            app.switchView('worktime'); app.resetWorkTimeFilters();
            document.getElementById('worktime-filter-period').value = 'all'; app.setWorkTimeGroup('category'); app.renderWorkTime('');
            app.openWorkTimeGraph();
            const charts = {};
            for (const key of ['pt','st','np','dt']) {
                const chart = app._charts[key]; chart.update('none');
                const series = chart.data.datasets[0];
                charts[key] = { sum: series.data.reduce((sum,v) => sum+v,0), last: series.data.at(-1), label: chart.data.labels.at(-1),
                    count: series.data.length, first: chart.getDatasetMeta(0).data[0].$datalabels[0]._model.lines.join(' ') };
            }
            let html = ''; const open = window.open;
            try {
                window.open = () => ({ document: { write: value => { html += value; }, close() {} } });
                app.printWorkTimeGraph();
            } finally { window.open = open; }
            const doc = new DOMParser().parseFromString(html,'text/html');
            const tables = [...doc.querySelectorAll('table')].map(table => {
                const rows = [...table.tBodies[0].rows];
                return { sum: rows.reduce((sum,row) => sum+parseFloat(row.cells[1].textContent),0),
                    first: rows[0].cells[2].textContent, last: rows.at(-1).cells[0].textContent };
            });
            const chart = app._charts.np, index = chart.data.labels.length-1;
            chart.tooltip.setActiveElements([{ datasetIndex: 0, index }], chart.getDatasetMeta(0).data[index].getCenterPoint());
            chart.update('none'); chart.canvas.parentElement.querySelector('.worktime-chart-tooltip-line').click();
            const linked = app.getFilteredHistoryContext().filtered.map(h => h.id).sort();
            return { charts, tables, linked };
        });
        for (const [i,key] of ['pt','st','np','dt'].entries()) {
            const hasExtra = key === 'np', total = hasExtra ? 165 : 160;
            const label = `その他（残り${hasExtra ? 2 : 1}項目）`, percent = hasExtra ? '6.1%' : '6.3%';
            assert.deepEqual(result.charts[key], { sum: total, last: hasExtra ? 15 : 10, label, count: 16, first: 'その他 ' + percent });
            assert.deepEqual(result.tables[i], { sum: total, first: percent, last: label });
        }
        assert.deepEqual(result.linked, ['np-extra','np15']);
    });

    await t.test('zero-quantity CSV rows remain visible without changing actual use dates, frequency or equipment parts', async () => {
        const before = await run(() => { const date = new Date(); date.setDate(date.getDate()-7); return app.getLocalDateString(date); });
        const part = count => ({ name: 'シール', model: '', unit: '個', count, price: 40 });
        await seed({ machines: [machine('m')], history: [record('used','m',{
            date: before, errorContent: '実際の交換', replacedParts: [part(1),part(1)]
        })] });
        const result = await run(async day => {
            const csv = '日付,機械名,型式,作業内容,部品名,部品数量,部品単位\n' + day + ',循環ポンプ,P-1,在庫確認,シール,0,個\n' + day + ',循環ポンプ,P-1,予備品確認,予備品,0,個';
            app.openHistoryImportModal();
            const transfer = new DataTransfer(); transfer.items.add(new File([csv],'確認.csv'));
            document.getElementById('hist-csv-upload').files = transfer.files;
            const confirm = window.confirm;
            try { window.confirm = () => true; await app.processHistoryImportCSV(); } finally { window.confirm = confirm; }
            app.openMachineModal('m');
            const cards = [...document.querySelectorAll('.machine-used-part-card')].map(card => card.textContent.trim());
            document.querySelector('.machine-used-part-card').click();
            const title = document.getElementById('modal-title').textContent;
            const details = document.querySelector('.machine-part-history-list').textContent;
            const pace = document.querySelector('.machine-part-pace-summary').textContent.trim();
            app.closeModal(); app.openEquipmentWorkspace('m');
            const equipment = document.querySelector('[data-equipment-section="parts"]');
            const raw = store.activeData.history.filter(h => h.errorContent.includes('確認')).map(h => h.replacedParts[0].count);
            return { cards, title, details, pace, raw, equipment: [equipment.dataset.itemCount,equipment.textContent] };
        }, day);
        assert.equal(result.cards.length,1); assert.ok(result.cards[0].includes('最終使用 ' + before));
        assert.match(result.cards[0],/累計 2個/); assert.match(result.title,/使用履歴 1件/);
        assert.match(result.details,/在庫確認/); assert.match(result.details,/使用数: 0個（使用実績の集計対象外）/);
        assert.match(result.pace,/過去6か月 1回.*最終から7日/);
        assert.deepEqual(result.raw,[0,0]); assert.equal(result.equipment[0],'1'); assert.doesNotMatch(result.equipment[1],/予備品/);
        assert.match(await run(() => {
            const data = store.activeData.history;
            return app.collectUsedPartsFromHistories([data[0], { ...data[0], id: 'another' }])[0].paceText;
        }), /過去6か月 2回.*平均1日未満/);
    });
});

test('maintenance ledger: empty history selection, Excel phonetics, incomplete labor costs and ToDo comment search', { timeout: 120000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);
    const today = await run(() => app.getLocalDateString());
    const record = (id, title, extra = {}) => ({
        id, date: today, machineId: 'm', isSudden: true, isFirstTime: true,
        errorContent: title, workers: ['山田'], workTime: 10, replacedParts: [], ...extra
    });

    await t.test('select-all has no target on empty results and recovers with exactly the visible rows', async () => {
        await seed({ history: [record('pump', 'ポンプ確認'), record('belt', 'ベルト確認')] });
        const result = await run(() => {
            app.switchView('history'); app.clearHistoryFilters(false);
            document.getElementById('hist-filter-period').value = 'all';
            const bar = document.getElementById('hist-bulk-bar');
            const header = document.getElementById('history-select-all');
            const button = () => [...bar.querySelectorAll('button')].find(b => b.textContent.includes('表示中を全選択'));
            const search = text => {
                const field = document.getElementById('global-search');
                field.value = text; field.dispatchEvent(new Event('input', { bubbles: true }));
            };
            const state = () => ({
                rows: document.querySelectorAll('.history-row-select').length,
                disabled: [header.disabled, button().disabled], checked: header.checked,
                selected: app.getSelectedHistoryRecords().map(h => h.id).sort()
            });
            search('');
            const start = state();
            search('該当なし'); button().click(); header.click(); app.toggleVisibleHistorySelection(true);
            const empty = state();
            search('ポンプ'); header.click();
            const one = state();
            search('該当なし'); button().click();
            const retained = state(), notice = bar.querySelector('b').textContent;
            search('ベルト'); button().click(); const combined = state();
            header.click(); const deselected = state();
            app.clearHistorySelection(); search('');
            return { start, empty, one, retained, notice, combined, deselected };
        });
        assert.deepEqual(result.start, { rows: 2, disabled: [false, false], checked: false, selected: [] });
        assert.deepEqual(result.empty, { rows: 0, disabled: [true, true], checked: false, selected: [] });
        assert.deepEqual(result.one, { rows: 1, disabled: [false, false], checked: true, selected: ['pump'] });
        assert.deepEqual(result.retained, { ...result.empty, selected: ['pump'] });
        assert.match(result.notice, /表示外 1件/);
        assert.deepEqual(result.combined.selected, ['belt', 'pump']);
        assert.deepEqual(result.deselected.selected, ['pump']);
    });

    await t.test('Excel imports displayed plain and rich text from shared and inline cells into the existing machine', async () => {
        await seed({ machines: [{ id: 'conveyor', name: '搬送機', model: '', lineNo: '1' }] });
        const ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
        const reading = (text, length) => `<rPh sb="0" eb="${length}"><t>${text}</t></rPh>`;
        const inline = (cell, xml) => `<c r="${cell}" t="inlineStr"><is>${xml}</is></c>`;
        const shared = (cell, index) => `<c r="${cell}" t="s"><v>${index}</v></c>`;
        const rich = text => `<r><t xml:space="preserve">${text}</t></r>`;
        const book = makeWorkbookFixture({
            'xl/workbook.xml': `<workbook xmlns="${ns}"/>`,
            'xl/sharedStrings.xml': `<sst xmlns="${ns}"><si><t>機械名</t>${reading('キカイメイ', 3)}</si><si>${rich('搬送')}${rich('機')}${reading('ハンソウキ', 3)}</si></sst>`,
            'xl/worksheets/sheet1.xml': `<worksheet xmlns="${ns}"><sheetData>
                <row r="1">${inline('A1', '<t>日付</t>')}${shared('B1', 0)}${inline('C1', '<t>作業内容</t>')}${inline('D1', '<t>作業者</t>')}</row>
                <row r="2">${inline('A2', `<t>${today}</t>`)}${shared('B2', 1)}${inline('C2', rich('給油 ') + rich('OK') + reading('キュウユ', 2))}${inline('D2', '<t>山田</t>' + reading('ヤマダ', 2))}</row>
            </sheetData></worksheet>`
        });
        const result = await run(async base64 => {
            app.switchView('history'); app.openHistoryImportModal();
            const file = new File([Uint8Array.from(atob(base64), c => c.charCodeAt(0))], 'ふりがな.xlsx');
            const transfer = new DataTransfer(); transfer.items.add(file);
            document.getElementById('hist-csv-upload').files = transfer.files;
            const prepared = await app.prepareHistoryImportFile();
            const previousConfirm = window.confirm;
            let confirmation = '';
            try {
                window.confirm = message => { confirmation = message; return true; };
                await app.processHistoryImportCSV();
            } finally { window.confirm = previousConfirm; }
            const added = store.activeData.history[0];
            return { headings: prepared.headers, row: prepared.rows[1], confirmation,
                machines: store.activeData.machines.map(m => m.id), saved: [added.machineId, added.errorContent, added.workers] };
        }, book);
        assert.deepEqual(result.headings, ['日付', '機械名', '作業内容', '作業者']);
        assert.deepEqual(result.row, [today, '搬送機', '給油 OK', '山田']);
        assert.match(result.confirmation, /新規機械登録: 0件/);
        assert.deepEqual(result.machines, ['conveyor']);
        assert.deepEqual(result.saved, ['conveyor', '給油 OK', ['山田']]);
    });

    await t.test('cost summary, category and equipment rows and chart distinguish missing, zero and partly known labor', async () => {
        const seal = [{ name: 'シール', count: 1, price: 500, unit: '個' }];
        const machines = ['未入力', 'ゼロ', '混在'].map(category => ({ id: category, name: category + '機', category }));
        await seed({ machines, history: [
            record('blank', '点検', { machineId: '未入力', workTime: null, replacedParts: seal }),
            record('zero', '点検', { machineId: 'ゼロ', workTime: 0, replacedParts: seal }),
            record('known', '点検', { machineId: '混在', workTime: '30', workers: ['山田', '田中'] }),
            record('unknown', '部品交換', { machineId: '混在', workTime: '', replacedParts: [{ name: 'リレー', count: 1, price: null }] })
        ] });
        const result = await run(() => {
            app.syncLaborRateInputs(1200); app.switchView('analysis'); app.setAnalysisMode('machines');
            const container = document.getElementById('analysis-container');
            const rows = () => Object.fromEntries([...container.querySelectorAll('tbody tr')].map(row => [
                row.cells[0].firstElementChild.textContent, [...row.cells].slice(1).map(cell => cell.textContent.trim())
            ]));
            const overall = rows(), summary = container.querySelector('.card').textContent;
            const chart = Chart.getChart(container.querySelector('canvas'));
            chart.update('none');
            const group = chart.data.labels.findIndex(label => label[0] === '混在');
            const point = datasetIndex => ({ dataIndex: group, datasetIndex, dataset: chart.data.datasets[datasetIndex], raw: chart.data.datasets[datasetIndex].data[group] });
            const tooltip = chart.options.plugins.tooltip.callbacks;
            const laborTip = tooltip.label(point(1)), partsDetails = tooltip.afterBody([point(0)]);
            const laborLabel = chart.getDatasetMeta(1).data[group].$datalabels[0]._model.lines.join(' ');
            chart.options.onClick({}, [{ index: group }]);
            const detail = rows()['混在機'];
            app.clearCostDrilldown();
            return { overall, summary, laborTip, partsDetails, laborLabel, detail };
        });
        assert.match(result.summary, /判明分 ¥2,200/);
        assert.match(result.summary, /作業時間未入力 2件/);
        assert.match(result.summary, /部品単価未設定 1件/);
        assert.deepEqual(result.overall['未入力'], ['判明分 ¥500', '¥500', '未確定', '作業時間未入力 1件', '―']);
        assert.deepEqual(result.overall['ゼロ'].slice(0, 4), ['¥500', '¥500', '¥0', '0 分']);
        assert.match(result.overall['ゼロ'][4], /部品 100.0%/);
        assert.deepEqual(result.overall['混在'], ['判明分 ¥1,200', '判明分 ¥0単価未設定 1件', '判明分 ¥1,200', '30 分作業時間未入力 1件', '―']);
        assert.deepEqual(result.detail, result.overall['混在']);
        assert.match(result.laborTip, /判明分 ¥1,200/);
        assert.equal(result.laborLabel, '判明分 ¥1,200');
        assert.match(result.partsDetails, /作業時間未入力 1件/);
    });

    await t.test('a ToDo completion comment matches across fields, shows its matching sentence and opens the archived detail', async () => {
        const comment = '初回点検を実施。逆止弁を交換済み。翌朝に再確認。';
        const done = { status: 'done', done: true, createdAt: today + 'T00:00:00Z', completedAt: today + 'T01:00:00Z', assignedTo: [] };
        await seed({ localTodos: [
            { ...done, id: 'archived', title: '定期確認', description: '主機の確認', archived: true, archivedAt: today + 'T02:00:00Z', completionComment: comment },
            { ...done, id: 'recent', title: '予備機', completionComment: '逆止弁を清掃。' },
            { ...done, id: 'old', title: '旧記録', description: '以前の作業', completedAt: '2020-01-01T01:00:00Z' }
        ] });
        const result = await run(async () => {
            await app.openShiftNotebookSearchResults('逆止弁', 'all');
            const cards = () => [...document.querySelectorAll('article[data-search-type="todo"]')];
            const ids = cards().map(card => card.dataset.resultKey).sort();
            const item = cards().find(card => card.dataset.resultKey === 'todo:archived');
            const sentence = item.querySelector('.notebook-search-text').textContent.trim();
            const highlight = item.querySelector('mark').textContent;
            app.closeModal(); await app.openShiftNotebookSearchResults('定期確認 逆止弁', 'all');
            const mixed = cards().map(card => card.dataset.resultKey);
            const badge = cards()[0].querySelector('.unified-search-match-labels').textContent;
            const archiveSearch = app.getFilteredKanbanTodoHistory({ query: '逆止弁' }).map(todo => todo.id);
            const titleOnly = app.collectUnifiedSearchResults('旧記録', 'all').filter(row => row.type === 'todo').map(row => row.title);
            cards()[0].querySelector('.notebook-search-open').click();
            return { ids, sentence, highlight, mixed, badge, archiveSearch, titleOnly };
        });
        assert.deepEqual(result.ids, ['todo:archived', 'todo:recent']);
        assert.deepEqual(result.mixed, ['todo:archived']);
        assert.equal(result.sentence, '逆止弁を交換済み。');
        assert.equal(result.highlight, '逆止弁');
        assert.match(result.badge, /完了コメントに一致/);
        assert.deepEqual(result.archiveSearch, ['archived']);
        assert.deepEqual(result.titleOnly, ['旧記録']);
        await page.waitFor("!!document.querySelector('.kt-history-detail-grid')", 'archived ToDo opens from its matching comment');
        assert.ok(await run(expected => document.querySelector('.kt-history-detail-grid').textContent.includes(expected), comment));
    });
});

test('maintenance ledger: edited CSV titles, durable 5S assignments, restored worker candidates and trouble recurrence', { timeout: 120000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);
    const day = await run(() => app.getLocalDateString());
    const machine = { id: 'm', name: '搬送機', model: '', lineNo: '1', category: '搬送' };

    await t.test('reimporting an edited standalone task leaves one 20-minute record', async () => {
        await seed({ machines: [machine] });
        const result = await run(async day => {
            const upload = async csv => {
                app.openHistoryImportModal();
                const files = new DataTransfer();
                files.items.add(new File([csv], '履歴.csv'));
                document.getElementById('hist-csv-upload').files = files.files;
                await app.processHistoryImportCSV();
                await new Promise(resolve => requestAnimationFrame(resolve));
            };
            const confirm = window.confirm, download = app.downloadCSV;
            try {
                window.confirm = () => true;
                await upload(`日付,機械名,作業内容,対応種別,作業時間,作業者\n${day},搬送機,ベルト点検,単発メンテ,20,山田`);
                await app.openHistoryEditForm(store.activeData.history[0].id);
                document.getElementById('e-symptom').value = 'ベルト張り再調整';
                await app.saveModalData('edit-history');
                app.switchView('history'); app.clearHistoryFilters(false); app.renderHistory('');
                let csv;
                app.downloadCSV = (_, text) => { csv = text; };
                app.exportHistoryAsCSV();
                const [headers, row] = app.parseCSV(csv);
                await upload(csv);
                const review = document.querySelector('.history-import-review[open]');
                const result = {
                    title: row[headers.indexOf('作業内容(症状)')],
                    selected: review?.querySelector('[data-import-control="include"]').checked,
                    differences: review?.querySelector('details')?.textContent,
                    minutes: store.activeData.history.map(h => h.workTime)
                };
                review?.close();
                return result;
            } finally { app.downloadCSV = download; window.confirm = confirm; }
        }, day);
        assert.equal(result.title, 'ベルト張り再調整');
        assert.equal(result.selected, false);
        assert.match(result.differences, /重複候補 1 件/);
        assert.doesNotMatch(result.differences, /作業内容：/);
        assert.deepEqual(result.minutes, [20]);
    });

    await t.test('a failed 5S assignment rolls back all visible rows and keeps the bulk choice for retry', async () => {
        await seed({
            shiftNotebookGroupPresets: [{ name: '保全', members: ['山田'] }],
            shiftNotebookMemberTypes: { 山田: 'core' }, localTodoWorkers: [{ id: 'y', name: '山田' }],
            shiftNotebooks: { [day]: {
                early: [{ id: 14, fiveS: true, group: '保全', text: '床' }, { id: 'b', fiveS: true, group: '別班', text: '棚' }],
                sharedRows: [{ fiveS: true, group: '保全', text: '通路' }]
            } }
        });
        const failed = await run(async day => {
            app.switchView('fiveS');
            document.getElementById('fiveS-filter-group').value = '保全';
            app.renderFiveSManagement(); await store.waitForSaveQueueIdle();
            const select = () => document.getElementById('fiveS-bulk-assignee-select');
            select().value = 'y';
            const button = select().parentElement.querySelector('button');
            const original = store.writeSaveSnapshot, originalAlert = window.alert;
            let start, release, report, writes = 0;
            const started = new Promise(resolve => { start = resolve; });
            const gate = new Promise(resolve => { release = resolve; });
            const failed = new Promise(resolve => { report = resolve; });
            try {
                window.alert = report;
                store.writeSaveSnapshot = async () => { writes++; start(); await gate; throw new DOMException('容量不足', 'QuotaExceededError'); };
                button.click(); await started;
                const pending = [button.disabled, select().disabled, !!document.querySelector('.five-s-photo-save-toast')];
                button.click(); release();
                const message = await failed;
                const rows = store.activeData.shiftNotebooks[day];
                return { pending, message, writes, retry: select().value, disabled: select().disabled,
                    assignments: [...rows.early, ...rows.sharedRows].map(row => row.fiveSAssigneeId || ''),
                    legacyId: rows.sharedRows[0].id || '', successToast: !!document.querySelector('.five-s-photo-save-toast') };
            } finally { release(); store.writeSaveSnapshot = original; window.alert = originalAlert; }
        }, day);
        assert.deepEqual(failed.pending, [true, true, false]);
        assert.equal(failed.writes, 1); assert.match(failed.message, /保存できませんでした/);
        assert.equal(failed.retry, 'y'); assert.equal(failed.disabled || failed.successToast, false);
        assert.deepEqual(failed.assignments, ['', '', '']); assert.equal(failed.legacyId, '');
        await run(() => document.getElementById('fiveS-bulk-assignee-select').parentElement.querySelector('button').click());
        await page.waitFor("document.querySelector('.five-s-photo-save-toast')?.textContent.includes('2件の5S担当を変更しました')", '5S saved notice after retry');
        const single = await run(async () => {
            const write = store.writeSaveSnapshot, alert = window.alert;
            const control = () => document.querySelector('[data-five-s-row-id="14"] .five-s-assignee-select select');
            try {
                store.writeSaveSnapshot = async () => { throw Error('個別変更の容量不足'); };
                const error = new Promise(resolve => { window.alert = resolve; });
                control().value = ''; control().dispatchEvent(new Event('change'));
                return [await error, control().value, !!document.querySelector('.five-s-photo-save-toast')];
            } finally { store.writeSaveSnapshot = write; window.alert = alert; }
        });
        assert.match(single[0], /個別変更の容量不足/);
        assert.deepEqual(single.slice(1), ['y', false]);
        await reloadApp(page, '5S retry persisted');
        const saved = await run(day => {
            const rows = store.activeData.shiftNotebooks[day];
            return [...rows.early, ...rows.sharedRows].map(row => [!!row.id, row.fiveSAssigneeId || '']);
        }, day);
        assert.deepEqual(saved, [[true, 'y'], [true, ''], [true, 'y']]);
    });

    await t.test('worker-only initialization survives file import, empty history and older initialization files', async () => {
        const names = ["O'Neil", '山田'];
        await seed({ machines: [machine], history: [{ id: 'people', machineId: 'm', date: day, workers: names, isSudden: true }] });
        const exported = await run(async () => {
            app.openWorkerMaintenance(); document.getElementById('initial-json-mode').value = 'keep_workers';
            app.openInitialDataExportPreview();
            const count = app.pendingInitialDataPreview.counts.workers;
            const previous = app.downloadJsonText;
            try {
                let file;
                app.downloadJsonText = (name, json) => { file = { name, json }; };
                await app.confirmInitialDataExport();
                return { ...file, count };
            } finally { app.downloadJsonText = previous; }
        });
        assert.equal(exported.count, 2);
        const origin = await run(({ name, json }) => {
            window.confirm = () => true; window.prompt = () => '実行';
            window.showSaveFilePicker = async ({ suggestedName }) => (await navigator.storage.getDirectory()).getFileHandle(suggestedName, { create: true });
            const files = new DataTransfer(); files.items.add(new File([json], name, { type: 'application/json' }));
            const input = document.getElementById('btn-import'); input.files = files.files; input.dispatchEvent(new Event('change'));
            return performance.timeOrigin;
        }, exported);
        await page.waitFor("document.querySelector('#modal-container[data-modal-type=\"full-import-preview\"]')", 'worker initialization preview');
        assert.equal(await run(() => app.pendingFullImportPreview.incomingCounts.workers), 2);
        await run(() => document.querySelector('.modal-footer .danger-btn').click());
        await page.waitFor(`performance.timeOrigin !== ${origin} && window.app && window.store?.activeData`, 'worker initialization applied');
        const restored = await run(async (machine, day, oldJson) => {
            const options = id => Array.from(document.getElementById(id).list.options, option => option.value).sort();
            await store.runAtomicSaveBatch(() => {
                store.activeData.machines = [machine];
                store.activeData.tasks = [{ id: 'weekly', machineId: machine.id, content: '週次点検', startDate: day, periodDays: 7 }];
            });
            app.updateDataLists(); await app.openSuddenRecordModal();
            const sudden = options('s-workers');
            document.querySelector('.suggestion-badge[data-worker="O\'Neil"] button').click();
            const chosen = document.getElementById('s-workers').value;
            app.closeModal(); app.openCompletionForm('weekly', day);
            const completion = options('c-workers'); app.closeModal();
            const count = app.getInitialDataPreview('keep_workers').counts.workers;
            const history = store.activeData.history.length;
            const old = JSON.parse(oldJson), dept = old.mainData.deptData.dept_default;
            delete dept.workerCandidates;
            dept.localTodoWorkers.push({ id: 'default', name: '共通・未設定' }, { id: 'shift-core-K', name: 'ToDo専用' });
            const imported = await store.importFromJSON(JSON.stringify(old));
            return { sudden, chosen, completion, count, history, imported, legacy: store.getWorkers(),
                empty: app.getInitialDataPreview('empty').counts.workers };
        }, machine, day, exported.json);
        assert.deepEqual(restored, { sudden: names, chosen: names[0], completion: names, count: 2, history: 0,
            imported: true, legacy: names, empty: 0 });
    });

    await t.test('repeated planned completions never rank as trouble and genuine recurrences retain their rank', async () => {
        const [first, second] = await run(() => [14, 7].map(days => { const date = new Date(); date.setDate(date.getDate() - days); return app.getLocalDateString(date); }));
        const lastYear = `${Number(day.slice(0, 4)) - 1}-12-01`;
        const recurring = (id, machineId, date) => ({ id, machineId, date, isSudden: true, isFirstTime: false, errorContent: '圧力低下' });
        await seed({
            machines: [machine, { ...machine, id: 'p', name: 'ポンプ' }, { ...machine, id: 'v', name: '弁' }],
            tasks: [{ id: 'weekly', machineId: 'm', content: '定期給油', startDate: first, periodDays: 7 }],
            history: [recurring('old', 'p', lastYear), recurring('new', 'p', day), recurring('valve', 'v', day)]
        });
        const cards = await run(async (first, second) => {
            const flags = [];
            for (const due of [first, second]) {
                app.openCompletionForm('weekly', due);
                document.getElementById('c-date').value = due; document.getElementById('c-workers').value = '山田';
                document.getElementById('c-category').value = 'clean'; document.getElementById('c-work-time').value = '10';
                flags.push(document.querySelector('[name="c-occurrence"]:checked').value);
                await app.saveModalData('complete');
            }
            await store.runAtomicSaveBatch(() => store.activeData.history.push(
                { id: 'once', machineId: 'm', historyType: 'singleMaintenance', isFirstTime: false, date: first },
                { id: 'legacy', machineId: 'm', taskId: 0, scheduledPeriodDays: 7, isFirstTime: false, date: first }));
            app.switchView('machines'); app.machineMaintenanceListMode = false; app.renderMachines('');
            const cards = Array.from(document.querySelectorAll('.machine-card'));
            const card = id => cards.find(el => el.querySelector('.machine-card-chart-link').dataset.machineId === id);
            const badge = id => card(id).querySelector('.machine-recurrence-badge')?.textContent ?? '';
            return { flags, planned: badge('m'), noTrouble: card('m').textContent.includes('トラブル履歴なし'), pump: badge('p'), valve: badge('v') };
        }, first, second);
        assert.deepEqual(cards.flags, ['first', 'recurrence']);
        assert.equal(cards.planned, ''); assert.equal(cards.noTrouble, true);
        assert.match(cards.pump, /累計2回\/今年1回\(第1位\)/);
        assert.match(cards.valve, /累計1回\/今年1回\(第2位\)/);
    });
});

test('maintenance ledger: archived machine initialization, zero schedule IDs, annual part costs and downtime date bounds', { timeout: 120000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);
    const machine = { id: 'm', name: '搬送機', model: 'C1', lineNo: '1', category: '搬送' };

    await t.test('machine-only initialization keeps archived equipment out of report choices after restore', async () => {
        const retired = { ...machine, id: 'retired', name: '旧プレス', model: 'P1' };
        await seed({ machines: [machine, retired] });
        const file = await run(async () => {
            const confirm = window.confirm, download = app.downloadJsonText;
            try {
                window.confirm = () => true;
                app.deleteMachine('retired'); await store.waitForSaveQueueIdle();
                app.openWorkerMaintenance(); document.getElementById('initial-json-mode').value = 'keep_machines';
                app.openInitialDataExportPreview();
                let file;
                app.downloadJsonText = (name, json) => { file = { name, json }; };
                await app.confirmInitialDataExport();
                return file;
            } finally { window.confirm = confirm; app.downloadJsonText = download; }
        });
        const saved = JSON.parse(file.json).mainData.deptData.dept_default.machines;
        assert.deepEqual(saved.map(m => [m.id, m.model, !!m.deleted]), [['m', 'C1', false], ['retired', 'P1', true]]);
        const origin = await run(({ name, json }) => {
            window.confirm = () => true; window.prompt = () => '実行';
            window.showSaveFilePicker = async ({ suggestedName }) => (await navigator.storage.getDirectory()).getFileHandle(suggestedName, { create: true });
            const files = new DataTransfer(); files.items.add(new File([json], name, { type: 'application/json' }));
            const input = document.getElementById('btn-import'); input.files = files.files; input.dispatchEvent(new Event('change'));
            return performance.timeOrigin;
        }, file);
        await page.waitFor("document.querySelector('#modal-container[data-modal-type=\"full-import-preview\"]')", 'machine initialization preview');
        await run(() => document.querySelector('.modal-footer .danger-btn').click());
        await page.waitFor(`performance.timeOrigin !== ${origin} && window.app && window.store?.activeData?.machines?.length === 2`, 'restored equipment');
        const result = await run(async () => {
            await app.openSuddenRecordModal();
            const choices = Array.from(document.getElementById('s-machine-id').options, option => option.value);
            return [store.getMachines().map(m => m.id), store.getMachines(true).filter(m => m.deleted).map(m => m.id), choices.includes('m'), choices.includes('retired')];
        });
        assert.deepEqual(result, [['m'], ['retired'], true, false]);
    });

    await t.test('CSV round trip preserves schedule zero and detects conflicting completions for the same day', async () => {
        const first = '2026-04-01', next = '2026-04-08';
        const task = { id: 0, machineId: 'm', content: '週次給油', startDate: first, periodDays: 7 };
        const weekly = { machineId: 'm', isSudden: false, workTime: 20, workers: ['山田'], category: 'clean', replacedParts: [] };
        await seed({ machines: [machine], tasks: [task], history: [
            { ...weekly, id: 'first', taskId: 0, scheduledDate: first, date: '2026-04-02', scheduledPeriodDays: 7, taskContent: '初回給油' },
            { ...weekly, id: 'next', taskId: '0', date: next, taskContent: '次回給油' },
            { ...weekly, id: 'free', date: first, isSudden: true, errorContent: '臨時対応' }
        ] });
        const exported = await run(() => {
            app.switchView('history'); app.clearHistoryFilters(false); document.getElementById('hist-filter-period').value = 'all'; app.renderHistory('');
            let csv;
            const download = app.downloadCSV;
            try { app.downloadCSV = (_, text) => { csv = text; }; app.exportHistoryAsCSV(); } finally { app.downloadCSV = download; }
            const [headers, ...rows] = app.parseCSV(csv);
            const title = headers.indexOf('作業内容(症状)');
            const fields = ['予定ID', '予定日', '予定周期(日)', '予定の部署ID', '予定の機械ID'];
            const schedules = Object.fromEntries(rows.map(row => [row[title], fields.map(key => row[headers.indexOf(key)])]));
            const changed = [...rows.find(row => row[title] === '初回給油')]; changed[title] = '同じ予定の別報告';
            const conflict = [headers, changed].map(row => row.map(cell => app.csvEscape(cell)).join(',')).join('\n');
            return { csv, conflict, schedules, department: store.data.currentDepartmentId };
        });
        assert.deepEqual(exported.schedules, {
            初回給油: ['0', first, '7', exported.department, 'm'], 次回給油: ['0', next, '', exported.department, 'm'],
            臨時対応: ['', '', '', '', '']
        });
        await seed({ machines: [machine], tasks: [task] });
        const upload = csv => run(async text => {
            app.openHistoryImportModal();
            const files = new DataTransfer(); files.items.add(new File([text], '履歴.csv'));
            document.getElementById('hist-csv-upload').files = files.files;
            const confirm = window.confirm;
            try { window.confirm = () => true; await app.processHistoryImportCSV(); } finally { window.confirm = confirm; }
        }, csv);
        await upload(exported.csv); await reloadApp(page, 'CSV completions persisted');
        const restored = await run((first, next) => ({
            links: store.activeData.history.filter(h => h.taskId != null).map(h => [h.scheduledDate, h.taskId, h.scheduledPeriodDays]).sort(),
            pending: [first, next].map(day => app.getScheduledTasksForDate(day, null).length)
        }), first, next);
        assert.deepEqual(restored, { links: [[first, 0, 7], [next, 0, 7]], pending: [0, 0] });
        await upload(exported.conflict);
        const duplicate = await run(() => {
            const dialog = document.querySelector('.history-import-review[open]');
            const result = [dialog?.querySelector('[data-import-control="include"]').checked, dialog?.textContent];
            dialog?.close(); return result;
        });
        assert.equal(duplicate[0], false); assert.match(duplicate[1], /2026-04-01 の予定は既存履歴で完了済み/);
    });

    await t.test('annual part costs distinguish unpriced usage, partial totals, free parts and master prices', async () => {
        const relay = { name: 'リレー', model: 'R1', unit: '個' };
        const fuse = { name: 'ヒューズ', model: 'F1', unit: '個' };
        const usage = (date, parts) => ({ id: date, date, machineId: 'm', isSudden: true, replacedParts: parts });
        await seed({ machines: [machine], partsMaster: [{ ...relay, price: 0, priceRaw: '' }, { ...fuse, price: 150 }],
            history: [
                usage('2026-04-01', [{ ...relay, count: 2, price: null }, { ...relay, count: 1, price: 300 }, { ...fuse, count: 2 }]),
                usage('2026-03-31', [{ ...relay, count: 2 }]),
                usage('2025-03-31', [{ ...relay, count: 1, price: 0 }, { ...relay, count: 0 }]),
                usage('2024-03-31', [{ ...relay, count: 1, price: 0 }, { ...relay, count: 1, price: '' }])
            ] });
        const read = (name, model) => run((name, model) => {
            app.openPartMasterModal(name, model);
            const table = [...document.querySelectorAll('#part-master-form table')].find(t => t.rows[0]?.cells[0].textContent.endsWith('年度'));
            const years = [...table.rows].map(row => [row.cells[0].textContent, row.cells[1].firstChild.textContent.trim(), row.cells[1].querySelector('small')?.textContent ?? '']);
            app.closeModal(); return years;
        }, name, model);
        assert.deepEqual(await read(relay.name, relay.model), [
            ['2026年度', '判明分 ¥300', '単価未設定 1件'], ['2025年度', '未確定', '単価未設定 1件'],
            ['2024年度', '¥0', ''], ['2023年度', '判明分 ¥0', '単価未設定 1件']
        ]);
        assert.deepEqual(await read(fuse.name, fuse.model), [['2026年度', '¥300', '']]);
    });

    await t.test('the three-month downtime ranking includes both boundaries, clamps month ends and excludes future reports', async () => {
        const failure = (id, date, workTime) => ({ id, date, workTime, machineId: 'm', isDokatei: true, isSudden: true, errorContent: id });
        await seed({ machines: [machine], history: [
            failure('before', '2028-02-28', 200), failure('first', '2028-02-29', 30),
            failure('today', '2028-05-31', 20), failure('tomorrow', '2028-06-01', 120)
        ] });
        const result = await run(() => {
            const RealDate = window.Date;
            const ranking = (month, day) => {
                const timestamp = new RealDate(2028, month - 1, day, 12).getTime();
                window.Date = class extends RealDate {
                    constructor(...args) { super(...(args.length ? args : [timestamp])); }
                    static now() { return timestamp; }
                };
                app.renderDashboard();
                const card = document.querySelector('[data-dashboard-card="worst"]');
                return [card.querySelector('.badge-dokatei').textContent, [...card.querySelectorAll('.dashboard-rank-row')].map(row => row.dataset.historyId)];
            };
            try { app.switchView('dashboard'); return [ranking(5, 31), ranking(6, 1)]; }
            finally { window.Date = RealDate; app.switchView('calendar'); }
        });
        assert.deepEqual(result, [['2件', ['first', 'today']], ['2件', ['tomorrow', 'today']]]);
    });
});

test('maintenance ledger: dashboard assignees, line usage, ToDo restoration, backdated completions and reorder precision', { timeout: 120000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);

    await t.test('today and overdue lists match each individual in legacy worker fields', async () => {
        const [today, yesterday] = await run(() => [0, 1].map(days => {
            const date = new Date();
            date.setDate(date.getDate() - days);
            return app.getLocalDateString(date);
        }));
        const task = (id, startDate, workers) => ({ id, machineId: 'm', content: id, startDate, periodDays: 0, workers });
        await seed({ localTodos: [], workerCandidates: [], tasks: [
            task('today', today, '山田、佐藤'), task('late', yesterday, ['佐藤／山田', '田中']),
            task('other', today, ['中村']), task('unassigned', today, [])
        ] });
        const result = await run(() => {
            app.switchView('dashboard');
            const filter = () => document.getElementById('today-filter-worker');
            const ids = id => Array.from(document.querySelectorAll('#' + id + ' [data-task-id]'), el => el.dataset.taskId).sort();
            const select = value => {
                filter().value = value;
                filter().dispatchEvent(new Event('change', { bubbles: true }));
                return [ids('today-scheduled-inspections'), ids('today-overdue-inspections')];
            };
            return { options: Array.from(filter().options, o => o.value), yamada: select('山田'), sato: select('佐藤'),
                tanaka: select('田中'), unset: select('__unset__'), all: select('all') };
        });
        assert.equal(result.options.filter(name => name === '山田').length, 1);
        assert.ok(!result.options.includes('山田、佐藤') && !result.options.includes('佐藤／山田'));
        assert.deepEqual(result.yamada, [['today'], ['late']]);
        assert.deepEqual(result.sato, result.yamada);
        assert.deepEqual(result.tanaka, [[], ['late']]);
        assert.deepEqual(result.unset, [['unassigned'], []]);
        assert.deepEqual(result.all, [['other', 'today', 'unassigned'], ['late']]);
    });

    await t.test('history and part usage agree on legacy IDs and on the line recorded at the time', async () => {
        const date = await run(() => app.getLocalDateString());
        const record = (id, count, extra = {}) => ({ id, date, machineId: '7', isSudden: true, errorContent: id,
            replacedParts: [{ name: 'ベルト', model: 'B', unit: '個', count, price: 100 }], ...extra });
        await seed({ machines: [{ id: 7, name: '循環ポンプ', model: 'P', lineNo: '2' }],
            partsMaster: [{ name: 'ベルト', model: 'B', unit: '個', price: 100 }],
            history: [record('通常の交換', 2), record('別ラインの交換', 3, { lineNo: 3 })] });
        const result = await run(() => {
            const field = id => document.getElementById(id);
            app.switchView('history'); app.clearHistoryFilters(false);
            field('hist-filter-period').value = 'all'; field('hist-filter-line').value = '2'; app.renderHistory('');
            const historyText = field('view-history').innerText;
            app.switchView('analysis'); app.setAnalysisMode('parts');
            field('analysis-filter-period').value = 'all';
            const amounts = ['all', '2', '3'].map(line => {
                field('analysis-filter-line').value = line;
                field('analysis-filter-line').dispatchEvent(new Event('change', { bubbles: true }));
                const label = [...field('analysis-container').querySelectorAll('div')].find(el => el.textContent === '合計使用数 / 消費ペース');
                return label.nextElementSibling.textContent.trim();
            });
            return [historyText.includes('通常の交換'), historyText.includes('別ラインの交換'), amounts];
        });
        assert.deepEqual(result, [true, false, ['5 個', '2 個', '3 個']]);
    });

    await t.test('a restored completed ToDo keeps its completion date and receives a fresh archive countdown', async () => {
        const ago = days => new Date(Date.now() - days * 86400000).toISOString();
        const completedAt = ago(16);
        const done = (id, at) => ({ id, title: id, status: 'done', done: true, completedAt: at, updatedAt: at });
        const older = Array.from({ length: 5 }, (_, i) => done('最近' + (i + 1), ago(i + 1)));
        await seed({ localTodoLogs: [], localTodos: [
            { ...done('排水口点検', completedAt), archived: true, archivedAt: ago(8), completionComment: '確認済み' }, ...older
        ] });
        const restore = await run(async () => {
            app.switchView('todos'); app.toggleKanbanTodoHistory(true);
            document.querySelector('.kt-history-restore-btn').click();
            while (app._safeEditBusy) await new Promise(requestAnimationFrame);
            await store.waitForSaveQueueIdle();
            const task = store.activeData.localTodos.find(todo => todo.id === '排水口点検');
            const card = [...document.querySelectorAll('#kt-list-done .kt-task-card')].find(el => el.textContent.includes(task.title));
            return [task.archived, task.completedAt, task.completionComment, Boolean(Date.parse(task.restoredAt)),
                card?.querySelector('.kt-archive-countdown')?.textContent.trim(),
                store.activeData.localTodoLogs.some(log => log.text.includes('履歴から復元（処理済）') && log.text.includes(task.title)),
                store.activeData.localTodos.find(todo => todo.id === '最近5').archived];
        });
        assert.deepEqual(restore, [false, completedAt, '確認済み', true, '履歴化まであと7日', true, true]);
        await reloadApp(page, 'restored completed ToDo persists');
        const reopened = await run(async () => {
            app.switchView('todos');
            const task = store.activeData.localTodos.find(todo => todo.id === '排水口点検');
            const saved = [task.completedAt, task.archived];
            await app.archiveKanbanTodo(task.id); await app.restoreKanbanTodo(task.id, 'progress');
            await store.waitForSaveQueueIdle();
            return [...saved, task.status, task.completedAt];
        });
        assert.deepEqual(reopened, [completedAt, false, 'progress', '']);
    });

    await t.test('backdated reports follow the actual work date and retain an explicit choice across a draft', async () => {
        await seed({ tasks: [{ id: 'weekly', machineId: 'm', content: '週次給油', startDate: '2026-11-13', periodDays: 7 }],
            history: [{ id: 'later', machineId: 'm', taskId: 'weekly', date: '2026-11-27', scheduledDate: '2026-11-27',
                isSudden: false, isFirstTime: true, replacedParts: [{ name: 'グリス', count: 1 }] }] });
        const result = await run(async () => {
            const field = id => document.getElementById(id);
            const chooseDate = date => {
                field('c-date').value = date;
                field('c-date').dispatchEvent(new Event('change', { bubbles: true }));
                return document.querySelector('[name="c-occurrence"]:checked').value;
            };
            app.openCompletionForm('weekly', '2026-11-20', '2026-11-28');
            const later = chooseDate('2026-11-28'), withParts = !!document.querySelector('#c-previous-parts button');
            const sameDay = chooseDate('2026-11-27'), early = chooseDate('2026-11-20');
            const withoutParts = !document.querySelector('#c-previous-parts button');
            field('c-category').value = 'clean'; field('c-work-time').value = '10'; field('c-workers').value = '佐藤';
            await app.saveModalData('complete');
            const saved = store.activeData.history.find(record => record.scheduledDate === '2026-11-20');
            app.openCompletionForm('weekly', '2026-11-13');
            await new Promise(requestAnimationFrame);
            document.querySelector('[name="c-occurrence"][value="recurrence"]').click();
            const manual = chooseDate('2026-11-14');
            app.requestCloseModal(); app.openCompletionForm('weekly', '2026-11-13');
            await new Promise(requestAnimationFrame);
            [...document.querySelectorAll('.edit-safety-note button')].find(b => b.textContent === '下書きを復元').click();
            const draft = chooseDate('2026-11-13');
            return { later, withParts, sameDay, early, withoutParts, saved: saved?.isFirstTime, manual, draft };
        });
        assert.deepEqual(result, { later: 'recurrence', withParts: true, sameDay: 'first', early: 'first',
            withoutParts: true, saved: true, manual: 'recurrence', draft: 'recurrence' });
    });

    await t.test('fractional reorder thresholds persist and alert at the exact boundary', async () => {
        await seed({ partsMaster: [{ name: 'グリス', model: 'G', unit: 'g', stock: 1, minStock: 0, price: 50 }] });
        const save = (stock, threshold) => run(async (stock, threshold) => {
            app.openPartMasterModal('グリス', 'G');
            document.getElementById('pm-stock').value = stock;
            const min = document.getElementById('pm-min-stock');
            min.value = threshold;
            const valid = min.validity.valid;
            await app.saveModalData('part-master');
            const part = store.getPartMaster('グリス', 'G');
            return [valid, part.stock, part.minStock, store.getLowStockParts().some(p => p.name === part.name)];
        }, stock, threshold);
        assert.deepEqual(await save('0.245', '0.25'), [true, 0.245, 0.25, true]);
        await reloadApp(page, 'fractional reorder threshold persists');
        assert.equal(await run(() => store.getPartMaster('グリス', 'G').minStock), 0.25);
        assert.deepEqual(await save('0.026', '0.025'), [true, 0.026, 0.025, false]);
        assert.deepEqual(await save('0.025', '0.025'), [true, 0.025, 0.025, true]);
        assert.deepEqual(await save('0', '0'), [true, 0, 0, false]);
    });
});

test('maintenance ledger: chart record links, usage prices, partial history costs, saved modes, worker suggestions and fractional totals', { timeout: 120000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);
    const [today, lastWeek, twoWeeksAgo, threeWeeksAgo, lastMonth] = await run(() => {
        const dates = [0, 7, 14, 21].map(days => {
            const date = new Date();
            date.setDate(date.getDate() - days);
            return app.getLocalDateString(date);
        });
        const previous = new Date();
        previous.setDate(1);
        previous.setMonth(previous.getMonth() - 1);
        return [...dates, app.getLocalDateString(previous)];
    });
    const record = (id, date, title, minutes, extra = {}) => ({
        id, date, machineId: 'm', machineCategory: '搬送', lineNo: '2', isSudden: true, isFirstTime: true,
        category: 'parts', errorContent: title, workTime: minutes, workers: ['佐藤'], replacedParts: [], ...extra
    });
    const part = (count, price) => ({ name: '軸受', model: 'b1', unit: '個', count, price });

    await t.test('pie and monthly points open only contributing records across dates, workers and matching notes', async () => {
        await seed({ history: [
            record(0, today, 'ベルト交換', 10), record('previous', lastMonth, 'ベルト交換', 25),
            record('memo', today, 'ローラー調整', 5, { notes: '前回のベルト交換跡を確認' }),
            record('other-worker', today, 'ベルト交換', 90, { workers: ['山田'] }), record('zero', today, 'ベルト交換', 0)
        ] });
        const openPoint = mode => run(async mode => {
            const ids = () => app.getFilteredHistoryContext().filtered.map(h => String(h.id)).sort();
            app.switchView('worktime');
            app.setWorkTimeGroup('worker');
            document.getElementById('worktime-filter-period').value = 'all';
            document.getElementById('worktime-search').value = '佐藤';
            app.workTimeDrillDownCategory = mode === 'month' ? app.getWorkTimeHistoryTypeLabel('sudden') : null;
            app.renderWorkTime('佐藤');
            if (mode !== 'month') app.openWorkTimeGraph();
            await new Promise(requestAnimationFrame);
            const chart = mode === 'month' ? app._trendChart : mode === 'total' ? app._charts.total : app._charts.st;
            const series = mode === 'month' ? chart.data.datasets.findIndex(set => set.label === 'ベルト交換') : 0;
            const amount = mode === 'total' ? 40 : 10;
            const index = chart.data.datasets[series].data.findIndex(value => value === amount);
            if (index < 0) throw new Error(`Chart amount ${amount} missing from ${mode}`);
            if (mode === 'total') {
                chart.options.onClick({}, [{ datasetIndex: series, index }], chart);
            } else {
                chart.tooltip.setActiveElements([{ datasetIndex: series, index }], chart.getDatasetMeta(series).data[index].getCenterPoint());
                chart.update('none');
                chart.canvas.parentElement.querySelector('.worktime-chart-tooltip-line').click();
            }
            await new Promise(requestAnimationFrame);
            return { ids: ids(), totals: [...document.querySelectorAll('.history-worktime-summary b')].map(el => el.textContent) };
        }, mode);
        for (const mode of ['slice', 'month']) {
            const result = await openPoint(mode);
            assert.deepEqual(result.ids, ['0'], mode);
            assert.deepEqual(result.totals.slice(0, 2), ['1', '10分'], mode);
        }
        const total = await openPoint('total');
        assert.deepEqual(total.ids, ['0', 'memo', 'previous']);
        assert.deepEqual(total.totals.slice(0, 2), ['3', '40分']);
    });

    await t.test('editing a zero-quantity inventory check leaves the usage-based annual price intact', async () => {
        await seed({ partsMaster: [{ name: '軸受', model: 'b1', unit: '個', price: 0, priceRaw: '', stock: 20 }], history: [
            record('点検A', lastWeek, '点検A', 10, { replacedParts: [part(1, 100)] }),
            record('点検B', twoWeeksAgo, '点検B', 10, { replacedParts: [part(1, 100)] }),
            record('在庫確認', threeWeeksAgo, '在庫確認', 10, { replacedParts: [part(0, 10000)] })
        ] });
        const result = await run(async today => {
            const field = id => document.getElementById(id);
            const read = () => {
                app.switchView('analysis');
                field('btn-analysis-parts').click();
                field('analysis-filter-period').value = 'all';
                app.renderAnalysis();
                const labels = [...field('analysis-container').querySelectorAll('div')].filter(el => !el.childElementCount);
                const value = text => labels.find(el => el.textContent === text)?.nextElementSibling?.textContent.trim();
                return [value('合計使用数 / 消費ペース'), value('年間推定コスト')];
            };
            const before = read();
            app.openHistoryEditForm('在庫確認');
            field('e-date').value = today;
            field('e-date').dispatchEvent(new Event('change', { bubbles: true }));
            await app.saveModalData('edit-history');
            const saved = store.activeData.history.find(h => h.id === '在庫確認');
            const master = store.getPartMaster('軸受', 'b1');
            const after = read();
            const usedPart = store.activeData.history.find(h => h.id === '点検A').replacedParts[0];
            await store.runAtomicSaveBatch(() => { usedPart.price = 0; });
            return { before, after, free: read(), saved: [saved.date, saved.replacedParts[0].count, saved.replacedParts[0].price], stock: master.stock };
        }, today);
        assert.deepEqual(result.before, ['2 個', '¥10,429']);
        assert.deepEqual(result.after, result.before);
        assert.deepEqual(result.free, ['2 個', '¥0']);
        assert.deepEqual(result.saved, [today, 0, 10000]);
        assert.equal(result.stock, 20);
    });

    await t.test('recent history, table headings and individual rows distinguish unknown, partial and free work', async () => {
        await seed({ history: [
            record('unknown', today, '軸受確認', '', { replacedParts: [part(1, '')] }),
            record('priced', lastWeek, '交換', 10, { replacedParts: [part(1, 100)] }),
            record('zero', twoWeeksAgo, '確認', 0, { replacedParts: [part(1, 0), part(0, '')] })
        ] });
        const result = await run(async () => {
            app.updateHistoryLaborRate('3600');
            app.switchView('dashboard');
            app.renderDashboard();
            document.querySelector('.dashboard-timeline-item[data-history-id="unknown"] .history-inline-action').click();
            await new Promise(requestAnimationFrame);
            const cost = () => document.getElementById('history-visible-cost-total');
            const cell = (id, kind) => document.querySelector(`tr[data-history-id="${id}"] .history-metric-cell.${kind}`);
            const single = { banner: document.querySelector('.history-recurrence-filter-stats').innerText,
                time: cell('unknown', 'time').innerText, row: cell('unknown', 'cost').innerText, header: cost().innerText };
            app.clearHistoryFilters(false);
            document.getElementById('hist-filter-period').value = 'all';
            app.renderHistory('');
            return { single, total: cost().innerText, details: cost().title, time: document.querySelector('.history-worktime-summary').innerText,
                zero: [cell('zero', 'time').querySelector('b').innerText, cell('zero', 'cost').querySelector('b').innerText] };
        });
        assert.match(result.single.banner, /作業時間未入力 1件/);
        assert.match(result.single.banner, /部品単価未設定 1件/);
        assert.doesNotMatch(result.single.banner, /0分/);
        assert.match(result.single.time, /未入力/);
        assert.match(result.single.row, /人 未確定/);
        assert.match(result.single.row, /部 判明分 ¥0/);
        assert.equal(result.single.header, '判明分 ¥0');
        assert.equal(result.total, '判明分 ¥700');
        assert.match(result.details, /作業時間未入力 1件.*部品単価未設定 1件/);
        assert.match(result.time, /判明分 10分/);
        assert.deepEqual(result.zero, ['0分', '¥0']);
    });

    await t.test('saved part and machine conditions restore their modes, controls and drill-down after reload', async () => {
        await seed({ history: [record('cost', today, '部品交換', 10, { replacedParts: [part(1, 100)] })] });
        const saved = await run(() => {
            app.switchView('analysis');
            const field = id => document.getElementById(id);
            field('search-scope').value = 'view';
            field('search-scope').dispatchEvent(new Event('change', { bubbles: true }));
            field('btn-analysis-machines').click();
            field('btn-cost-sudden').click();
            field('analysis-filter-period').value = 'all';
            field('analysis-filter-line').value = '2';
            app.costDrillDownCategory = '搬送';
            app.renderAnalysis();
            const machines = app.saveNamedSearch('装置別点検');
            field('btn-analysis-parts').click();
            field('analysis-filter-line').value = 'all';
            return [machines, app.saveNamedSearch('部品点検')];
        });
        assert.deepEqual(saved, [true, true]);
        await reloadApp(page, 'saved analysis modes available');
        const read = name => run(async name => {
            await app.applyNamedSearch(name);
            const field = id => document.getElementById(id);
            return { mode: app.analysisMode, line: field('analysis-filter-line').value, category: app.costDrillDownCategory,
                buttons: ['btn-analysis-machines', 'btn-analysis-parts'].map(id => field(id).classList.contains('active')),
                costFilter: field('btn-cost-sudden').classList.contains('active'), rateVisible: !!field('cost-labor-rate-box').getClientRects().length,
                chart: !!field('cost-ranking-chart'), parts: field('analysis-container').innerText.includes('合計使用数') };
        }, name);
        assert.deepEqual(await read('装置別点検'), { mode: 'machines', line: '2', category: '搬送', buttons: [true, false],
            costFilter: true, rateVisible: true, chart: true, parts: false });
        assert.deepEqual(await read('部品点検'), { mode: 'parts', line: 'all', category: null, buttons: [false, true],
            costFilter: true, rateVisible: false, chart: false, parts: true });
        await run(() => {
            const presets = app.getNamedSearches().map(preset => { delete preset.props.analysisMode; return preset; });
            app.writeNamedSearches(presets);
        });
        assert.equal((await read('装置別点検')).mode, 'machines');
        assert.equal((await read('部品点検')).mode, 'machines');
    });

    await t.test('hiding and restoring a worker updates all input choices and keeps past assignments', async () => {
        await seed({ archivedSuggestions: { workers: [] }, tasks: [{ id: 'task', machineId: 'm', content: '点検', startDate: today, periodDays: 7 }],
            history: [record('people', today, '点検', 20, { workers: ['山田', '佐藤'] })] });
        const choices = (input, badges = false) => run((id, badges) => {
            const values = Array.from(document.getElementById(id).list.options, option => option.value).sort();
            if (!badges) return values;
            return [values, Array.from(document.querySelectorAll(`[data-worker-input="${id}"] [data-worker]`), el => el.dataset.worker).sort()];
        }, input, badges);
        await run(async () => { await app.openSuddenRecordModal(); });
        assert.deepEqual(await choices('s-workers', true), [['佐藤', '山田'], ['佐藤', '山田']]);
        await run(() => { document.querySelector('[data-worker="山田"] button[title="今後サジェストしない"]').click(); });
        await page.waitFor("store.activeData.archivedSuggestions.workers.includes('山田')", 'hidden worker stored');
        assert.deepEqual(await choices('s-workers', true), [['佐藤'], ['佐藤']]);
        await run(() => store.waitForSaveQueueIdle());
        await reloadApp(page, 'hidden worker persisted');
        await run(() => app.openHistoryEditForm('people'));
        assert.deepEqual(await choices('e-workers', true), [['佐藤'], ['佐藤']]);
        assert.match(await run(() => document.getElementById('e-workers').value), /山田/);
        await run(day => { app.closeModal(); app.openCompletionForm('task', day); }, today);
        assert.deepEqual(await choices('c-workers'), ['佐藤']);
        await run(async () => { app.closeModal(); await app.toggleArchivedSuggestion('workers', '山田'); await app.openSuddenRecordModal(); });
        assert.deepEqual(await choices('s-workers', true), [['佐藤', '山田'], ['佐藤', '山田']]);
    });

    await t.test('fractional work totals carry hours without rounding the remaining minutes to sixty', async () => {
        await seed({ history: [record('one-hour', today, '交換', 60), record('fraction', lastWeek, '清掃', 59.5)] });
        const result = await run(() => {
            app.switchView('history');
            app.clearHistoryFilters(false);
            document.getElementById('hist-filter-period').value = 'all';
            app.renderHistory('');
            return { totals: [...document.querySelectorAll('.history-worktime-summary b')].map(el => el.textContent),
                boundaries: [0, 59.99, 60, 60.01, 119.99, 120, 0.1 + 0.2].map(value => app.formatMinutesAsHours(value)) };
        });
        assert.deepEqual(result.totals, ['2', '1時間59.5分', '59.8分']);
        assert.deepEqual(result.boundaries, ['0分', '59.99分', '1時間', '1時間0.01分', '1時間59.99分', '2時間', '0.3分']);
    });
});

test('maintenance ledger: substitute targets, CSV line identity and record corrections, confirmed calendar moves and zero task IDs', { timeout: 120000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);
    const day = await run(() => app.getLocalDateString());
    const machine = (id, lineNo) => ({ id, lineNo, name: '搬送機', model: 'R1', category: '搬送' });
    const part = (model, stock) => ({ name: '軸受', model, stock, minStock: 5, unit: '個', price: 100 });
    const upload = csv => run(async csv => {
        app.openHistoryImportModal();
        const files = new DataTransfer();
        files.items.add(new File([csv], 'メンテ履歴.csv'));
        document.getElementById('hist-csv-upload').files = files.files;
        const confirm = window.confirm;
        try { window.confirm = () => true; await app.processHistoryImportCSV(); }
        finally { window.confirm = confirm; }
        await new Promise(requestAnimationFrame);
    }, csv);
    const exportRows = () => run(() => {
        app.switchView('history'); app.clearHistoryFilters(false);
        document.getElementById('hist-filter-period').value = 'all'; app.renderHistory('');
        const download = app.downloadCSV;
        try {
            let csv;
            app.downloadCSV = (_, value) => { csv = value; };
            app.exportHistoryAsCSV();
            return app.parseCSV(csv);
        } finally { app.downloadCSV = download; }
    });
    const csvText = rows => rows.map(row => row.map(cell => '"' + String(cell ?? '').replaceAll('"', '""') + '"').join(',')).join('\n');
    const acceptCorrection = () => run(async () => {
        const dialog = document.querySelector('.history-import-review[open]');
        const include = dialog.querySelector('[data-import-control="include"]');
        const info = [include.checked, dialog.querySelector('details').textContent];
        include.click();
        await document.getElementById('history-import-review-save').onclick();
        await new Promise(requestAnimationFrame);
        return info;
    });
    const undo = () => run(async () => {
        app.openHistoryImportUndo(store.activeData.historyImportLogs[0].id);
        await document.getElementById('history-import-undo-save').onclick();
        app.closeModal();
    });

    await t.test('retired replacement parts keep their source stock and alert until the destination is restored', async () => {
        await seed({ partsMaster: [part('a', 4), part('b', 0)], archivedParts: ['軸受::b'] });
        const result = await run(async () => {
            app.openSubstituteModal('軸受', 'a');
            const model = document.getElementById('sub-new-model');
            model.value = 'b'; model.dispatchEvent(new Event('input', { bubbles: true }));
            document.getElementById('sub-transfer-quantity').value = '4';
            const message = document.getElementById('sub-target-status').textContent;
            await app.saveModalData('substitute');
            const state = () => ({ balances: store.activeData.partsMaster.map(p => p.stock), alerts: store.getLowStockParts().map(p => p.model),
                deltas: store.activeData.partStockMovements.map(m => m.delta), replacement: store.getPartMaster('軸受', 'a').replacedBy?.model || '' });
            const blocked = state();
            app.closeModal();
            await store.runAtomicSaveBatch(() => store.togglePartArchive('軸受', 'b'));
            app.openSubstituteModal('軸受', 'a');
            document.getElementById('sub-new-model').value = 'b';
            document.getElementById('sub-transfer-quantity').value = '4';
            await app.saveModalData('substitute');
            return { message, blocked, restored: state() };
        });
        assert.match(result.message, /アーカイブ済み.*復元/);
        assert.deepEqual(result.blocked, { balances: [4, 0], alerts: ['a'], deltas: [], replacement: '' });
        assert.deepEqual(result.restored, { balances: [0, 4], alerts: ['b'], deltas: [-4, 4], replacement: 'b' });
    });

    await t.test('registered alphanumeric lines stay distinct from numeric lines and unmatched labels require a selection', async () => {
        await seed({ machines: [machine('east', 'A-2'), machine('base', '2')] });
        const rows = [['日付', '機械名', '型式', 'ライン', '作業内容']];
        await upload(csvText([...rows, [day, '搬送機', 'R1', 'A-2', '軸受点検'], [day, '搬送機', 'R1', 'Ａ－２号ライン', '異音確認'], [day, '搬送機', 'R1', '２号ライン', '給油']]));
        assert.deepEqual(await run(() => store.activeData.history.map(h => [h.machineId, h.lineNo])), [['east', 'A-2'], ['east', 'A-2'], ['base', '2']]);
        await upload(csvText([...rows, [day, '搬送機', 'R1', 'B-2', '設備移設前の点検']]));
        const result = await run(async () => {
            const select = document.querySelector('.history-import-review[open] [data-import-control="target"]');
            const before = [select.value, select.options.length, store.activeData.history.length];
            select.value = 'east'; select.dispatchEvent(new Event('change'));
            await document.getElementById('history-import-review-save').onclick();
            const record = store.activeData.history.at(-1);
            return [before, record.machineId, record.lineNo, store.activeData.machines.length];
        });
        assert.deepEqual(result, [['', 4, 3], 'east', 'B-2', 2]);
        await seed({ machines: [machine('east', 'A-2'), machine('wide', 'Ａ－２')] });
        await upload(csvText([...rows, [day, '搬送機', 'R1', 'Ａ-２号ライン', '給油']]));
        const ambiguous = await run(async () => {
            const dialog = document.querySelector('.history-import-review[open]');
            const select = dialog.querySelector('[data-import-control="target"]');
            const before = [select.value, dialog.textContent.includes('該当するラインが複数')];
            select.value = 'wide'; select.dispatchEvent(new Event('change'));
            await dialog.querySelector('#history-import-review-save').onclick();
            return [...before, store.activeData.history[0].machineId, store.activeData.history[0].lineNo];
        });
        assert.deepEqual(ambiguous, ['', true, 'wide', 'Ａ－２']);
        await upload(csvText([...rows, [day, '新設の機械', 'R1', '北工区2', '点検']]));
        const newLine = await run(async () => {
            const dialog = document.querySelector('.history-import-review[open]');
            const select = dialog.querySelector('[data-import-control="target"]');
            const before = [select.value, dialog.querySelector('#history-import-review-save').disabled];
            select.selectedIndex = select.options.length - 1; select.dispatchEvent(new Event('change'));
            await dialog.querySelector('#history-import-review-save').onclick();
            return [...before, store.activeData.history.at(-1).lineNo, store.activeData.machines.at(-1).lineNo];
        });
        assert.deepEqual(newLine, ['', true, '北工区2', '北工区2']);
    });

    await t.test('corrected export updates the original ID and can be undone without removing its attachments or issuing stock twice', async () => {
        const photo = await run(() => document.createElement('canvas').toDataURL());
        await seed({ machines: [machine('m', '2')], partsMaster: [part('a', 8)],
            history: [{ id: 0, machineId: 'm', lineNo: '2', machineCategory: '搬送', date: day, errorContent: '軸受交換', notes: '交換済み',
                isSudden: true, isFirstTime: true, category: 'parts', workers: ['佐藤'], workTime: 20, startTime: '09:00', endTime: '09:20',
                stockTracking: 'ledger', replacedParts: [{ name: '軸受', model: 'a', count: 2, unit: '個', price: 100 }],
                photos: [{ src: photo, name: '交換後' }], guide: { title: '交換手順', text: '給油' }, createdAt: '2026-01-01' }],
            partStockMovements: [{ partName: '軸受', partModel: 'a', unit: '個', delta: -2, source: 'maintenance', sourceId: '0' }]
        });
        const [headers, row] = await exportRows();
        assert.equal(row[headers.indexOf('履歴ID')], '0');
        assert.equal(row[headers.indexOf('履歴の部署ID')], await run(() => String(store.data.currentDepartmentId)));
        const read = () => run(() => {
            const h = store.activeData.history[0];
            return { ids: store.activeData.history.map(r => r.id), minutes: h.workTime, count: h.replacedParts[0].count, stock: store.getPartMaster('軸受', 'a').stock,
                photos: h.photos.map(p => p.name), guide: h.guide.title, created: h.createdAt, deltas: store.activeData.partStockMovements.map(m => m.delta) };
        });
        const original = await read();
        row[headers.indexOf('作業時間(分)')] = '25';
        await upload(csvText([headers, row]));
        const [selected, diff] = await acceptCorrection();
        assert.equal(selected, false); assert.match(diff, /作業時間：20分 → 25分/); assert.doesNotMatch(diff, /写真：/);
        await reloadApp(page, 'CSV duration correction persisted');
        assert.deepEqual(await read(), { ...original, minutes: 25 });
        const totals = await run(async () => {
            app.switchView('history'); app.clearHistoryFilters(false);
            document.getElementById('hist-filter-period').value = 'all'; await app.renderHistory('');
            return [...document.querySelectorAll('#hist-filter-summary .history-worktime-summary b')].map(el => el.textContent);
        });
        assert.deepEqual(totals, ['1', '25分', '25分']);
        const summary = await run(() => [store.activeData.historyImportLogs[0].added, store.activeData.historyImportLogs[0].updated, store.activeData.history[0].workTimeManualOverride]);
        assert.deepEqual(summary, [0, 1, true]);
        await undo();
        assert.deepEqual(await read(), original);
        assert.equal(await run(() => app.createHistoryImportUndoPlan(store.activeData.historyImportLogs[0].id).entries.length), 0);
        const column = headers.indexOf('交換部品データ');
        const data = JSON.parse(row[column]); data.parts[0].count = 3; row[column] = JSON.stringify(data);
        await upload(csvText([headers, row, row]));
        const failed = await run(async () => {
            const review = document.querySelector('.history-import-review[open]');
            const source = review.querySelector('[data-import-control="parts-source"]');
            source.value = 'structured'; source.dispatchEvent(new Event('change'));
            review.querySelector('[data-import-control="include"]').click();
            const included = () => [...review.querySelectorAll('[data-import-control="include"]')].map(c => [c.checked, c.disabled]);
            await store.waitForSaveQueueIdle();
            const persist = store.writeSaveSnapshot, alert = window.alert;
            try {
                store.writeSaveSnapshot = async () => { throw Error('test save failure'); };
                window.alert = () => {};
                await review.querySelector('#history-import-review-save').onclick();
                return { selected: included(), message: review.querySelector('[role="alert"]').textContent,
                    logs: store.activeData.historyImportLogs.length };
            } finally { store.writeSaveSnapshot = persist; window.alert = alert; }
        });
        assert.deepEqual(failed.selected, [[true, false], [false, true]]);
        assert.match(failed.message, /保存できません/);
        assert.equal(failed.logs, 1);
        assert.deepEqual(await read(), original);
        await run(async () => {
            await document.querySelector('.history-import-review[open] #history-import-review-save').onclick();
            await new Promise(requestAnimationFrame);
        });
        assert.deepEqual(await read(), { ...original, minutes: 25, count: 3, stock: 7, deltas: [-2, -1] });
        await upload(csvText([headers, row]));
        assert.equal(await run(() => {
            const review = document.querySelector('.history-import-review[open]');
            const chosen = review.querySelector('[data-import-control="include"]').checked; review.close(); app.closeModal(); return chosen;
        }), false);
        await undo();
        assert.deepEqual(await read(), { ...original, deltas: [-2, -1, 1] });
        const legacy = await exportRows();
        legacy[1][legacy[0].indexOf('作業時間(分)')] = '30';
        const keep = legacy[0].map(name => !['履歴の部署ID', '履歴ID'].includes(name));
        await upload(csvText(legacy.map(cells => cells.filter((_, index) => keep[index]))));
        const legacyPreview = await run(async () => {
            const dialog = document.querySelector('.history-import-review[open]');
            const selected = () => dialog.querySelector('[data-import-control="include"]').checked;
            const initially = selected();
            const choice = dialog.querySelector('[data-import-control="legacy-update"]');
            choice.value = '0'; choice.dispatchEvent(new Event('change'));
            const preview = [initially, selected(), dialog.querySelector('details').textContent];
            await dialog.querySelector('#history-import-review-save').onclick();
            await new Promise(requestAnimationFrame);
            return preview;
        });
        assert.deepEqual(legacyPreview.slice(0, 2), [false, true]);
        assert.match(legacyPreview[2], /作業時間：20分 → 30分/);
        assert.deepEqual(await read(), { ...original, minutes: 30, deltas: [-2, -1, 1] });
        await undo();
        assert.deepEqual(await read(), { ...original, deltas: [-2, -1, 1] });
        row[headers.indexOf('履歴の部署ID')] = '別部署';
        await upload(csvText([headers, row]));
        await run(async () => {
            const review = document.querySelector('.history-import-review[open]');
            const source = review.querySelector('[data-import-control="parts-source"]');
            source.value = 'structured'; source.dispatchEvent(new Event('change'));
            await review.querySelector('#history-import-review-save').onclick();
        });
        assert.deepEqual(await run(() => store.activeData.history.map(h => h.workTime)), [20, 25]);
    });

    await t.test('CSV corrections retain inferred completion dates and undo cannot duplicate a newly completed occurrence', async () => {
        await seed({ machines: [machine('m', '2')], tasks: [{ id: 'weekly', machineId: 'm', content: '週次点検', startDate: '2026-12-01', periodDays: 7 }],
            history: [{ id: 'done', machineId: 'm', taskId: 'weekly', date: '2026-12-15', taskContent: '週次点検', workTime: 10 }] });
        const [headers, row] = await exportRows();
        assert.equal(row[headers.indexOf('予定日')], '2026-12-15');
        row[headers.indexOf('日付')] = '2026-12-14';
        await upload(csvText([headers, row]));
        await acceptCorrection();
        const report = () => run(() => store.activeData.history.map(h => [h.id, h.date, h.scheduledDate ?? null]));
        assert.deepEqual(await report(), [['done', '2026-12-14', '2026-12-15']]);
        await undo();
        assert.deepEqual(await report(), [['done', '2026-12-15', null]]);
        row[headers.indexOf('予定日')] = '2026-12-22';
        await upload(csvText([headers, row]));
        await acceptCorrection();
        const error = await run(async () => {
            await store.runAtomicSaveBatch(() => store.activeData.history.push({ id: 'other', taskId: 'weekly', machineId: 'm',
                date: '2026-12-10', scheduledDate: '2026-12-15', taskContent: '週次点検' }));
            app.openHistoryImportUndo(store.activeData.historyImportLogs[0].id);
            const dialog = document.querySelector('.history-import-undo[open]');
            await dialog.querySelector('#history-import-undo-save').onclick();
            const message = dialog.querySelector('[role="alert"]').textContent;
            dialog.close();
            return message;
        });
        assert.match(error, /2026-12-15.*別の完了記録/);
        assert.deepEqual(await report(), [['done', '2026-12-14', '2026-12-22'], ['other', '2026-12-10', '2026-12-15']]);
    });

    const drag = (from, to, accept, title) => run(async (from, to, accept, title) => {
        app.switchView('calendar'); app.currentDate = new Date(2026, 11, 1); app.calendarCompactMode = false; app.renderCalendar();
        const cell = day => document.querySelectorAll('#calendar-days .day-cell:not(.empty)')[day - 1];
        const badge = [...cell(from).querySelectorAll('[draggable="true"]')].find(el => el.textContent.includes(title));
        const transfer = new DataTransfer(), prompts = [], confirm = window.confirm;
        try {
            window.confirm = message => { prompts.push(message); return accept; };
            badge.dispatchEvent(new DragEvent('dragstart', { bubbles: true, dataTransfer: transfer }));
            cell(to).dispatchEvent(new DragEvent('drop', { bubbles: true, dataTransfer: transfer }));
            while (app._calendarMoveSaving) await new Promise(resolve => setTimeout(resolve, 10));
            return prompts;
        } finally { window.confirm = confirm; }
    }, from, to, accept, title);

    await t.test('moving a weekly cycle previews completed dates and carries early reports through cancellation, save and restart', async () => {
        await seed({ tasks: [{ id: 'week', machineId: 'm', content: '週次給油', startDate: '2026-12-01', periodDays: 7 }] });
        await run(async () => {
            for (const due of ['2026-12-15', '2026-12-22']) {
                app.openCompletionForm('week', due);
                document.getElementById('c-date').value = '2026-12-04'; document.getElementById('c-workers').value = '佐藤';
                document.getElementById('c-category').value = 'clean'; document.getElementById('c-work-time').value = '10';
                await app.saveModalData('complete');
            }
        });
        const schedule = () => run(() => ({ start: store.activeData.tasks[0].startDate, reports: store.activeData.history.map(h => [h.date, h.scheduledDate]),
            open: ['08','09','15','16','22','23','30'].filter(day => app.getScheduledTasksForDate('2026-12-' + day, null).length) }));
        const before = await schedule();
        const prompt = await drag(8, 9, false, '週次給油');
        assert.match(prompt[0], /2026-12-15 → 2026-12-16/); assert.match(prompt[0], /2026-12-22 → 2026-12-23/);
        assert.deepEqual(await schedule(), before);
        await drag(8, 9, true, '週次給油');
        await reloadApp(page, 'rescheduled completions persisted');
        assert.deepEqual(await schedule(), { start: '2026-12-09', reports: [['2026-12-04','2026-12-16'], ['2026-12-04','2026-12-23']], open: ['09','30'] });
    });

    await t.test('numeric schedule zero supports dragging, note edits, cancellation and confirmed unlinking', async () => {
        await seed({ tasks: [{ id: 0, machineId: 'm', content: '単発給油', startDate: '2026-12-08', periodDays: 0 }] });
        assert.equal((await drag(8, 9, true, '単発給油')).length, 1);
        assert.equal(await run(() => store.activeData.tasks[0].startDate), '2026-12-09');
        await seed({ tasks: [{ id: 0, machineId: 'm', content: '週次点検', startDate: day, periodDays: 7 }] });
        const result = await run(async day => {
            app.openCompletionForm(0, day);
            document.getElementById('c-workers').value = '佐藤';
            document.getElementById('c-category').value = 'machine';
            document.getElementById('c-work-time').value = '10';
            await app.saveModalData('complete');
            const report = store.activeData.history[0], initialId = report.taskId;
            app.openHistoryEditForm(report.id);
            const link = document.getElementById('e-task-id').value;
            document.getElementById('e-notes').value = '点検済み';
            await app.saveModalData('edit-history'); const id = store.activeData.history[0].taskId;
            app.openHistoryEditForm(report.id); document.getElementById('e-is-dokatei').click();
            const notice = document.getElementById('e-stop-schedule-notice').textContent;
            const done = () => app.isScheduledTaskOccurrenceDone(store.activeData.tasks[0], day, undefined, null);
            const confirm = window.confirm, prompts = [];
            try {
                window.confirm = message => { prompts.push(message); return false; };
                await app.saveModalData('edit-history'); const cancelled = done();
                window.confirm = message => { prompts.push(message); return true; };
                await app.saveModalData('edit-history');
                return { initialId, link, id, notice, prompts, cancelled, after: done(), type: app.getHistoryTypeKey(store.activeData.history[0]) };
            } finally { window.confirm = confirm; }
        }, day);
        assert.equal(result.initialId, 0); assert.equal(result.link, '0'); assert.equal(result.id, 0); assert.match(result.notice, /週次点検.*未完了/);
        assert.equal(result.prompts.length, 2); assert.equal(result.cancelled, true); assert.equal(result.after, false); assert.equal(result.type, 'dokatei');
    });
});

test('maintenance ledger: printed part corrections, duplicate completion undo, ToDo cancellation and 5S counts and navigation', { timeout: 120000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);
    const day = await run(() => app.getLocalDateString());
    const part = { name: '軸受', model: 'b1', unit: '個', price: 100 };
    const initialStock = { partsMaster: [{ ...part, stock: 8 }], partStockMovements: [
        { source: 'maintenance', sourceId: 'first', partName: part.name, partModel: part.model, delta: -2, unit: part.unit }
    ] };
    const record = { id: 'first', machineId: 'm', date: day, workTime: 20, workers: ['佐藤'], category: 'parts',
        stockTracking: 'ledger', replacedParts: [{ ...part, count: 2 }] };

    await t.test('both CSV parts columns are shown and the chosen quantity changes the original report and stock exactly once', async () => {
        await seed({ ...initialStock, history: [{ ...record, isSudden: true, errorContent: '軸受交換' }] });
        const result = await run(async () => {
            app.switchView('history'); app.clearHistoryFilters(false);
            document.getElementById('hist-filter-period').value = 'all'; await app.renderHistory();
            const download = app.downloadCSV; let exported;
            try { app.downloadCSV = (_, data) => { exported = data; }; app.exportHistoryAsCSV(); }
            finally { app.downloadCSV = download; }
            const [headers, original] = app.parseCSV(exported);
            const choose = async (text, value, legacy = false) => {
                const row = [...original]; row[headers.indexOf('交換部品')] = text;
                const keep = (_, i) => !legacy || !['履歴ID', '履歴の部署ID'].includes(headers[i]);
                const csv = [headers.filter(keep), row.filter(keep)].map(r => r.map(v => app.csvEscape(v)).join(',')).join('\n');
                app.openHistoryImportModal();
                const files = new DataTransfer(); files.items.add(new File([csv], '軸受訂正.csv'));
                document.getElementById('hist-csv-upload').files = files.files;
                await app.processHistoryImportCSV();
                const dialog = document.querySelector('.history-import-review[open]');
                if (legacy) {
                    const target = dialog.querySelector('[data-import-control="legacy-update"]');
                    target.value = 'first'; target.dispatchEvent(new Event('change'));
                }
                const include = dialog.querySelector('[data-import-control="include"]');
                if (!include.checked) include.click();
                const save = dialog.querySelector('#history-import-review-save');
                const source = dialog.querySelector('[data-import-control="parts-source"]');
                const before = [source.value, save.disabled, source.options[1].disabled, dialog.querySelector('details').textContent];
                source.value = value; source.dispatchEvent(new Event('change'));
                const diff = dialog.querySelector('details').textContent;
                await save.onclick(); await new Promise(requestAnimationFrame);
                return { before, diff, stock: store.getPartMaster('軸受', 'b1').stock, count: store.activeData.history[0].replacedParts.length,
                    qty: store.activeData.history[0].replacedParts[0]?.count, ids: store.activeData.history.map(h => h.id),
                    logs: store.activeData.historyImportLogs.length, deltas: store.activeData.partStockMovements.map(m => m.delta) };
            };
            const printed = original[headers.indexOf('交換部品')].replace('x2 ', 'x3 ');
            const invalid = await choose('軸受 [b1] x3 個 @誤記', 'structured');
            const unchanged = await choose(printed, 'structured');
            const changed = await choose(printed, 'display', true);
            const repeated = await choose(printed, 'display');
            const cleared = await choose('', 'display');
            return { invalid, unchanged, changed, repeated, cleared };
        });
        assert.equal(result.invalid.before[2], true);
        assert.deepEqual(result.unchanged.before.slice(0, 3), ['', true, false]);
        assert.doesNotMatch(result.unchanged.before[3], /項目は一致/);
        assert.deepEqual([result.unchanged.qty, result.unchanged.stock, result.unchanged.logs], [2, 8, 0]);
        assert.match(result.changed.diff, /2個.*→.*3個/);
        assert.deepEqual([result.changed.ids, result.changed.qty, result.changed.stock, result.changed.deltas], [['first'], 3, 7, [-2, -1]]);
        assert.deepEqual([result.repeated.logs, result.repeated.deltas], [1, [-2, -1]]);
        assert.deepEqual([result.cleared.count, result.cleared.stock, result.cleared.ids], [0, 10, ['first']]);
    });

    await t.test('undo offers either completion, rechecks later edits and saves the selected record with its stock movements', async () => {
        const makeConflict = async () => {
            await seed({ ...initialStock, tasks: [{ id: 0, machineId: 'm', startDate: day, periodDays: 7, content: '給油点検' }],
                history: [{ ...record, taskId: 0, taskContent: '給油点検', scheduledPeriodDays: 7 }] });
            await run(async day => {
                app.switchView('history'); await app.renderHistory(); app.openHistoryEditForm('first');
                const confirm = window.confirm;
                try { window.confirm = () => true; await app.deleteHistoryEntry('first'); } finally { window.confirm = confirm; }
                app.openCompletionForm(0, day);
                document.getElementById('c-workers').value = '佐藤'; document.getElementById('c-category').value = 'parts';
                document.getElementById('c-work-time').value = '25';
                app.addPartRow({ name: '軸受', model: 'b1', count: 3, unit: '個' }, true);
                await app.saveModalData('complete');
            }, day);
        };
        const open = () => run(() => {
            document.querySelector('.history-delete-undo-toast button').click();
            return document.querySelector('.history-undo-conflict[open]').textContent;
        });
        const choose = value => run(value => document.querySelector('[data-undo-choice="' + value + '"]').click(), value);
        const read = () => run(() => [store.activeData.history.map(h => h.workTime), store.getPartMaster('軸受', 'b1').stock,
            store.activeData.partStockMovements.map(m => m.delta)]);
        await makeConflict(); const prompt = await open();
        assert.match(prompt, /20分/); assert.match(prompt, /25分/);
        await choose('current');
        await page.waitFor("!document.querySelector('.history-delete-undo-toast')", 'choice of the replacement is closed');
        assert.deepEqual(await read(), [[25], 7, [-2, 2, -3]]);
        await makeConflict(); await open(); await choose('cancel');
        await page.waitFor("!document.querySelector('.history-delete-undo-toast button').disabled", 'cancel leaves undo available');
        await open();
        await run(() => store.runAtomicSaveBatch(() => { store.activeData.history[0].workTime = 26; }));
        await choose('restore');
        await page.waitFor("document.querySelector('.history-delete-undo-toast').textContent.includes('完了履歴が変わりました')", 'stale completion cannot be replaced');
        assert.deepEqual(await read(), [[26], 7, [-2, 2, -3]]);
        await open();
        await run(async () => {
            const persist = store.writeSaveSnapshot;
            try {
                store.writeSaveSnapshot = async () => { throw Error('test write failure'); };
                document.querySelector('[data-undo-choice="restore"]').click();
                const until = Date.now() + 3000;
                while (!document.querySelector('.history-delete-undo-toast')?.textContent.includes('test write failure') && Date.now() < until) {
                    await new Promise(r => setTimeout(r, 10));
                }
            } finally { store.writeSaveSnapshot = persist; }
        });
        assert.deepEqual(await read(), [[26], 7, [-2, 2, -3]]);
        await open(); await choose('restore');
        await page.waitFor("!document.querySelector('.history-delete-undo-toast')", 'restoration completed');
        await reloadApp(page, 'one durable completion after undo');
        assert.deepEqual(await read(), [[20], 8, [-2, 2, -3, 3, -2]]);
    });

    const setupRequests = async (rowId = 'floor') => {
        const source = { rowId, dateStr: day, shift: 'early' };
        const tasks = [['job-extra', '床の塗装'], ['job', '通路の清掃']].map(([id, title]) => ({
            id, title, priority: 'low', status: 'todo', deadlineDate: '2099-01-01', assignedTo: ['all'],
            isRequest: true, requestedBy: 'source', shiftRequestSource: source
        }));
        await seed({ localTodos: tasks, localTodoLogs: [], shiftNotebooks: { [day]: { early: { rows: [
            { id: rowId, fiveS: true, text: '通路と床の整備', html: '通路と床の整備' }
        ] } } } });
        await run(async () => { app.switchView('fiveS'); document.getElementById('fiveS-filter-period').value = 'all'; await app.renderFiveSManagement(); });
    };

    await t.test('cancelling the completion prompt in drag and edit flows leaves both the request and its 5S source open', async () => {
        await setupRequests();
        const result = await run(async () => {
            app.switchView('todos'); await app.renderKanbanLocalTodos();
            const read = () => {
                const h = store.activeData.localTodos.find(t => t.id === 'job');
                return [h.status, !!h.completedAt, h.completionComment || '', store.activeData.localTodoLogs.length];
            };
            const before = read(), prompt = window.prompt;
            try {
                window.prompt = () => null;
                const transfer = new DataTransfer(); transfer.setData('text/plain', 'job');
                app.dropKanbanTodo(new DragEvent('drop', { dataTransfer: transfer }), 'done');
                const drag = read();
                app.openKanbanTodoModal('todo', 'job');
                document.getElementById('kt-task-desc').value = '確認中の下書き';
                document.getElementById('kt-task-status').value = 'done'; await app.saveKanbanTodoFromModal();
                const cancel = [read(), document.getElementById('kt-task-status').value, document.getElementById('kt-task-desc').value];
                await app.renderFiveSManagement();
                const open = document.querySelector('#fiveS-list .five-s-todo-status').title;
                window.prompt = () => '';
                document.getElementById('kt-task-status').value = 'done'; await app.saveKanbanTodoFromModal();
                await app.renderFiveSManagement();
                return { before, drag, cancel, open, done: read(), final: document.querySelector('#fiveS-list .five-s-todo-status').title };
            } finally { window.prompt = prompt; }
        });
        assert.deepEqual(result.drag, result.before);
        assert.deepEqual(result.cancel, [result.before, 'todo', '確認中の下書き']);
        assert.match(result.open, /未完了 2件.*完了 0件/); assert.match(result.final, /未完了 1件.*完了 1件/);
        assert.deepEqual(result.done.slice(0, 3), ['done', true, '']);
    });

    await t.test('5S totals count open tasks per visible record and agree with the individual cards', async () => {
        await setupRequests();
        const result = await run(async () => {
            const get = () => [document.getElementById('fiveS-summary').textContent, document.querySelector('#fiveS-list .five-s-todo-status')?.title || ''];
            const initial = get();
            const query = document.getElementById('fiveS-filter-query');
            query.value = '該当なし'; await app.renderFiveSManagement(); const none = get();
            query.value = ''; await app.renderFiveSManagement();
            return { initial, none, monthly: document.getElementById('fiveS-monthly-report').textContent };
        });
        assert.match(result.initial[0], /未完了ToDo 2件（5S記録1件）/); assert.match(result.initial[1], /未完了 2件/);
        assert.match(result.none[0], /未完了ToDo 0件（5S記録0件）/); assert.equal(result.none[1], '');
        assert.match(result.monthly, /未完了ToDo 2件（5S記録1件）/);
    });

    await t.test('a 5S link temporarily reveals only its exact card and preserves both views’ filter settings', async () => {
        await setupRequests(0);
        const result = await run(async () => {
            app.switchView('todos'); app.toggleKanbanOverdueOnly(true); app.changeKanbanTodoPriorityFilter('high');
            const cards = () => [...document.querySelectorAll('.kt-task-card')].map(c => c.dataset.todoId);
            const worker = app.kanbanTodoWorkerId;
            app.switchView('fiveS'); const query = document.getElementById('fiveS-filter-query');
            query.value = '通路'; await app.renderFiveSManagement();
            const link = () => [...document.querySelectorAll('#fiveS-list .five-s-todo-options button')].find(button => button.getAttribute('onclick').includes("'job'"));
            link().click(); await new Promise(r => setTimeout(r, 150));
            const jump = [cards(), document.querySelector('.kt-task-card-jump')?.dataset.todoId, app.kanbanOverdueOnly, app.kanbanTodoPriorityFilter, app.kanbanTodoWorkerId === worker];
            document.querySelector('#kt-five-s-return-notice button[onclick*="openFiveS"]').click();
            const back = [app.currentView, query.value];
            app.switchView('todos'); await app.renderKanbanLocalTodos();
            const ordinary = [cards(), app.kanbanOverdueOnly, app.kanbanTodoPriorityFilter];
            app.switchView('fiveS'); await app.renderFiveSManagement(); link().click(); await new Promise(requestAnimationFrame);
            document.querySelector('.kt-five-s-return-close').click();
            return { jump, back, ordinary, dismissed: cards() };
        });
        assert.deepEqual(result.jump, [['job'], 'job', true, 'high', true]);
        assert.deepEqual(result.back, ['fiveS', '通路']); assert.deepEqual(result.ordinary, [[], true, 'high']);
        assert.deepEqual(result.dismissed, []);
    });
});

test('maintenance ledger: masked 5S output, scoped stock returns, notebook links, retained skills, historical lines and archive counts', { timeout: 120000 }, async function (t) {
    const { run, seed } = await openMaintenanceLedgerFixture(t);
    const day = await run(() => app.getLocalDateString());
    await t.test('5S thumbnails and embedded Excel images include local, shared and media-manager masks', async () => {
        await seed({ shiftNotebooks: {}, localTodos: [], photoManagerOverlays: {}, photoManagerEditorGlobals: {} });
        const result = await run(async day => {
            await maintenanceLazyFeatures.loadPhotoEffects();
            const canvas = document.createElement('canvas');
            canvas.width = 320;
            canvas.height = 160;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = 'white';
            ctx.fillRect(0, 0, 320, 160);
            ctx.fillStyle = 'black';
            for (let x = 0; x < 320; x += 8) ctx.fillRect(x, 0, 4, 160);
            const src = canvas.toDataURL();
            const mask = { mode: 'mosaic', x: 50, y: 50, size: 70, wrapWidth: 320, wrapHeight: 160 };
            const captions = ['対応前', '対応後', '棚', '原状'];
            const row = {
                id: 'photos', text: '棚の整理', fiveS: true,
                photos: [{ source: 'photoManagerVideo', videoId: 'video' }, ...captions.map(caption => ({ src, caption }))],
                photoCompareMarks: [{ ...mask, photoFrames: [{ index: 2, x: 0, y: 0, width: 1, height: 1 }] }]
            };
            row.photos[1].marks = [mask];
            const vector = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="16"><rect width="32" height="16" fill="red"/></svg>');
            const diagramRow = { id: 'diagram', text: '配置図', fiveS: true, photos: [{ src: vector, caption: '配置図' }] };
            await store.runAtomicSaveBatch(() => { store.activeData.shiftNotebooks[day] = { early: { rows: [row, diagramRow] } }; });
            const items = () => app.collectPhotoManagerItems().filter(item => item.source === 'shift' && captions.includes(item.caption))
                .sort((a, b) => a.photoIndex - b.photoIndex);
            const managed = items().find(item => item.caption === '棚');
            await store.runAtomicSaveBatch(() => { store.activeData.photoManagerOverlays[managed.id] = [mask]; });
            const expected = await Promise.all(items().map(item => app.renderPhotoManagerImageWithMarks(item)));
            app.switchView('fiveS');
            app.renderFiveSManagement();
            const previews = [];
            for (const caption of captions) {
                const img = document.querySelector(`#fiveS-list img[alt="${caption}"]`);
                img.scrollIntoView({ block: 'center' });
                for (let i = 0; i < 100 && !img.getAttribute('src'); i++) await new Promise(resolve => setTimeout(resolve, 20));
                previews.push(img.getAttribute('src'));
            }
            const createUrl = URL.createObjectURL, click = HTMLAnchorElement.prototype.click;
            const originalRender = app.renderPhotoManagerImageWithMarks;
            const downloads = [];
            try {
                URL.createObjectURL = blob => { downloads.push(blob); return createUrl.call(URL, blob); };
                HTMLAnchorElement.prototype.click = () => {};
                document.getElementById('photo-manager-export-mode').value = 'original';
                await app.exportFiveSManagementExcel();
                const file = await downloads[0].text();
                const embedded = Array.from(file.matchAll(/Content-Location: 5s_photo_1_\d+\.[^\r\n]+[\r\n]+([\s\S]*?)(?=\r?\n--)/gi), m => m[1].replace(/\s/g, ''));
                app.renderPhotoManagerImageWithMarks = async () => { throw Error('描画失敗'); };
                await app.exportFiveSManagementExcel();
                return {
                    masks: expected.map(image => image !== src),
                    previews: previews.map((image, index) => image === expected[index]),
                    embedded: embedded.map((bytes, index) => bytes === expected[index].split(',')[1]),
                    embeddedDiagram: /Content-Location: 5s_photo_2_1\.png[\r\n]+iVBOR/.test(file),
                    downloads: downloads.length
                };
            } finally {
                URL.createObjectURL = createUrl;
                HTMLAnchorElement.prototype.click = click;
                app.renderPhotoManagerImageWithMarks = originalRender;
            }
        }, day);
        assert.deepEqual(result.masks, [true, true, true, false]);
        assert.deepEqual(result.previews, [true, true, true, true]);
        assert.deepEqual(result.embedded, [true, true, true, true]);
        assert.equal(result.embeddedDiagram, true);
        assert.equal(result.downloads, 1);
    });

    await t.test('CSV reimports with the same record ID only return stock issued by their own edits', async () => {
        const part = { name: '軸受', model: 'B1', unit: '個', price: 100 };
        await seed({
            partsMaster: [{ ...part, stock: 8 }],
            history: [{ id: 'use', machineId: 'm', date: day, isSudden: true, errorContent: '軸受を交換', workers: ['佐藤'],
                category: 'parts', workTime: 15, replacedParts: [{ ...part, count: 2 }], stockTracking: 'ledger' }],
            partStockMovements: [{ id: 'issue', source: 'maintenance', sourceId: 'use', partName: part.name, partModel: part.model,
                delta: -2, before: 10, after: 8, quantity: 2, unit: '個', date: day }]
        });
        const result = await run(async () => {
            const download = app.downloadCSV, confirm = window.confirm;
            let csv;
            const stock = () => store.getPartMaster('軸受', 'B1').stock;
            const importFile = async () => {
                app.openHistoryImportModal();
                const transfer = new DataTransfer();
                transfer.items.add(new File([csv], '保全履歴.csv'));
                document.getElementById('hist-csv-upload').files = transfer.files;
                await app.processHistoryImportCSV();
                await store.waitForSaveQueueIdle();
            };
            const quantity = async count => {
                await app.openHistoryEditForm('use');
                document.querySelector('#s-parts-container .p-count').value = String(count);
                await app.saveModalData('edit-history');
            };
            try {
                window.confirm = () => true;
                app.downloadCSV = (_, value) => { csv = value; };
                app.switchView('history');
                app.clearHistoryFilters(false);
                document.getElementById('hist-filter-period').value = 'all';
                await app.renderHistory();
                app.exportHistoryAsCSV();
                const balances = [stock()];
                await app.deleteHistoryEntry('use');
                balances.push(stock());
                await importFile();
                const first = app.getHistoryImportLogs()[0];
                balances.push(stock());
                await app.deleteHistoryEntry('use');
                balances.push(stock());
                await importFile();
                const record = store.activeData.history[0];
                const staleUndo = app.getHistoryImportUndoEntries(first).length;
                await quantity(1);
                balances.push(stock());
                await quantity(3);
                balances.push(stock());
                const tagged = store.activeData.partStockMovements.find(move => move.source === 'maintenance-edit')?.importBatchId;
                await app.deleteHistoryEntry('use');
                balances.push(stock());
                return { balances, staleUndo, importId: record.id, tagged: !!tagged && tagged === record.importBatchId };
            } finally { app.downloadCSV = download; window.confirm = confirm; }
        });
        assert.deepEqual(result.balances, [8, 10, 10, 10, 10, 8, 10]);
        assert.equal(result.importId, 'use');
        assert.equal(result.staleUndo, 0);
        assert.equal(result.tagged, true);
    });

    await t.test('notebook links resolve the selected row after shared rows and reordered legacy rows', async () => {
        await seed({ localTodos: [], shiftNotebooks: { [day]: {
            sharedRows: [{ id: 'shared', text: '全員への周知', group: '貫通表示', fiveS: true }],
            early: { rows: [{ id: 'target', text: '点検棚の整理', fiveS: true }, { text: '旧形式の行', fiveS: true }] }
        } } });
        const focused = await run(async day => {
            const open = async (id, reorder) => {
                app.switchView('fiveS');
                app.renderFiveSManagement();
                const button = document.querySelector(`.five-s-card[data-five-s-row-id="${id}"] [title="連絡帳へ"]`);
                if (reorder) store.activeData.shiftNotebooks[day].early.rows.unshift({ text: '臨時作業', fiveS: true });
                button.click();
                for (let i = 0; i < 50 && !document.activeElement.closest('.shift-notebook-row'); i++) await new Promise(resolve => setTimeout(resolve, 20));
                const row = document.activeElement.closest('.shift-notebook-row');
                const text = row?.querySelector('.shift-note-text')?.textContent;
                app.closeModal();
                return text;
            };
            return [await open('target'), await open('shared'), await open('', true)];
        }, day);
        assert.deepEqual(focused, ['点検棚の整理', '全員への周知', '旧形式の行']);
    });

    await t.test('an archived sole worker leaves a risk in both the skill map and CSV', async () => {
        await seed({ archivedWorkers: [], deletedWorkers: [], manualSkills: [], archivedTasks: [], deletedSkillKeys: [], skillEvaluations: {},
            history: [{ id: 'belt', machineId: 'm', date: day, isSudden: true, workers: ['佐藤'], isFirstTime: true,
                errorContent: '搬送ベルトの張力調整', workTime: 15, category: 'adjust' }] });
        const result = await run(async day => {
            app.switchView('workers');
            app.openWorkerMaintenance();
            app.toggleWorkerArchive('佐藤');
            app.closeModal();
            const snapshot = () => {
                app.renderWorkers();
                return {
                    tasks: app._lastSkillData.allTaskEntries.map(([, task]) => task.label),
                    workers: app._lastSkillData.workers,
                    risk: Number(document.getElementById('skill-stats-drawer-content').textContent.match(/リスクスキル\s*(\d+)/)?.[1])
                };
            };
            const before = snapshot();
            const previous = app.downloadCSV;
            let csv;
            try { app.downloadCSV = (_, content) => { csv = content; }; app.exportSkillMapAsCSV(); }
            finally { app.downloadCSV = previous; }
            await store.runAtomicSaveBatch(() => { store.activeData.history.push({ id: 'filter', machineId: 'm', date: day,
                isSudden: true, isFirstTime: true, workers: ['田中'], errorContent: 'フィルター交換', workTime: 10 }); });
            return { before, after: snapshot(), csv };
        }, day);
        assert.deepEqual(result.before.workers, []);
        assert.ok(result.before.tasks.includes('搬送ベルトの張力調整'));
        assert.ok(result.after.tasks.includes('搬送ベルトの張力調整'));
        assert.deepEqual([result.before.risk, result.after.risk], [1, 1]);
        assert.match(result.csv, /搬送ベルトの張力調整[^\n]*リスク（現役の担当者なし）/);
    });

    await t.test('line badges and ranking drill-down use the lines of records in the selection', async () => {
        const fault = { date: day, machineId: 'm', isSudden: true, errorContent: 'ベルトずれ', category: 'adjust', workTime: 8, workers: ['佐藤'] };
        await seed({ machines: [{ id: 'm', name: '搬送機', lineNo: '1' }], history: [{ ...fault, id: 'old', lineNo: '1' }, { ...fault, id: 'legacy' }] });
        const result = await run(async () => {
            await store.runAtomicSaveBatch(() => store.updateMachine('m', { lineNo: '2' }));
            app.updateDataLists();
            app.switchView('ranking');
            const lines = value => {
                document.getElementById('ranking-filter-line').value = value;
                app.renderRanking();
                return [...document.querySelectorAll('[data-ranking-machine="m"] .line-filter-badge')].map(el => el.textContent);
            };
            const all = lines('all'), second = lines('2'), first = lines('1');
            document.querySelector('[data-ranking-machine="m"]').click();
            return { all, second, first, detail: app.getFilteredHistoryContext('').filtered.map(record => record.id) };
        });
        assert.deepEqual(result.all, [...result.first, ...result.second]);
        assert.deepEqual(result.first, ['1号ライン']);
        assert.deepEqual(result.second, ['2号ライン']);
        assert.deepEqual(result.detail, ['old']);
    });

    await t.test('the archive badge counts each restorable person once, including a person without history', async () => {
        await seed({ archivedWorkers: ['佐藤', '鈴木', '削除済'], deletedWorkers: ['削除済'], archivedMachineCategories: [],
            archivedTasks: [], archivedMaintenanceTasks: [], archivedGuides: [],
            history: [1, 2, 3].map(i => ({ id: 'log-' + i, machineId: 'm', date: day, workers: ['佐藤'], errorContent: '日常点検', workTime: 5 })) });
        const result = await run(async () => {
            app.openWorkerMaintenance();
            app.setAdminManagementTab('archive');
            const count = () => Number(document.querySelector('[data-admin-tab-btn="archive"] em').textContent);
            const workerRow = name => [...document.querySelectorAll('#modal-content tr')].find(row => row.cells[0]?.textContent.trim() === name);
            const before = count(), hidden = !workerRow('削除済');
            workerRow('鈴木').querySelector('button').click();
            const once = count();
            workerRow('佐藤').querySelector('button').click();
            await store.waitForSaveQueueIdle();
            return { counts: [before, once, count()], hidden };
        });
        assert.deepEqual(result.counts, [2, 1, 0]);
        assert.equal(result.hidden, true);
    });
});

test('maintenance ledger: remaining alias stock, late monthly ToDos, complete 5S photo sheets, exact jumps, numeric archives and missing minutes', { timeout: 120000 }, async function (t) {
    const { seed, run, page } = await openMaintenanceLedgerFixture(t);
    const day = await run(() => app.getLocalDateString());

    await t.test('restoring combined part cards allocates available stock and rechecks a changed balance', async () => {
        const cards = [['ベルト', 2], ['替ベルト', 5], ['予備ベルト', 3]];
        await seed({ partsMaster: cards.map(([name, stock]) => ({ name, model: 'B-1', stock, unit: '個' })), systemActivityLogs: [] });
        const result = await run(async () => {
            const balance = () => Object.fromEntries(store.activeData.partsMaster.map(p => [p.name, p.stock]));
            await app.openPartMasterModal('ベルト', 'B-1');
            app.setPartAliasLines(['替ベルト [B-1]', '予備ベルト [B-1]']);
            for (const select of document.querySelectorAll('#pm-alias-stock-options select')) {
                select.value = 'sum';
                select.dispatchEvent(new Event('change'));
            }
            await app.saveModalData('part-master');
            const merged = balance();
            await app.openSuddenRecordModal();
            document.getElementById('s-machine-id').value = 'm';
            app.onSuddenMachineChange('m');
            for (const [name, value] of Object.entries({ content: 'ベルト7個を交換', date: app.getLocalDateString(), workers: '佐藤', 'work-time': '25', category: 'machine' })) {
                document.getElementById('s-' + name).value = value;
            }
            document.getElementById('s-content').dispatchEvent(new Event('input', { bubbles: true }));
            app.addPartRow({ name: 'ベルト', model: 'B-1', count: 7, unit: '個', price: 100 });
            await app.saveModalData('sudden');
            const logId = store.activeData.systemActivityLogs.find(log => log.detail?.stockModes).id;
            const readForm = () => document.getElementById('part-alias-restore-form');
            const set = (form, amounts) => {
                [...form.elements.quantity].forEach((field, i) => { field.value = String(amounts[i]); });
                form.dispatchEvent(new Event('input'));
            };
            await app.restoreDeletedPartMasterLog(logId);
            const before = balance();
            let form = readForm();
            set(form, [2, 2]);
            const over = form.querySelector('[type="submit"]').disabled;
            form.querySelector('[type="button"]').click();
            const cancelled = balance();
            await app.restoreDeletedPartMasterLog(logId);
            form = readForm();
            set(form, [1, 1]);
            await store.runAtomicSaveBatch(() => store.adjustStock('ベルト', 'B-1', -0.5));
            form.querySelector('[type="submit"]').click();
            const refreshed = readForm();
            const changed = refreshed !== form && refreshed.textContent.includes('在庫が変わりました');
            set(refreshed, [0.75, 1.25]);
            const remaining = refreshed.querySelector('[role="status"]').textContent;
            refreshed.querySelector('[type="submit"]').click();
            await store.waitForSaveQueueIdle();
            const ledger = Object.fromEntries(store.activeData.partsMaster.map(p =>
                [p.name, store.getPartStockMovements(p.name, p.model).reduce((sum, m) => sum + m.delta, 0)]));
            const log = store.activeData.systemActivityLogs.find(item => item.id === logId);
            return { merged, before, cancelled, over, changed, remaining, final: balance(), ledger, restorable: !!log.restoreAction };
        });
        assert.deepEqual(result.merged, { ベルト: 10 });
        assert.deepEqual(result.before, { ベルト: 3 });
        assert.deepEqual(result.cancelled, result.before);
        assert.equal(result.over, true);
        assert.equal(result.changed, true);
        assert.match(result.remaining, /0\.5 個/);
        assert.deepEqual(result.final, { ベルト: 0.5, 替ベルト: 0.75, 予備ベルト: 1.25 });
        assert.deepEqual(result.ledger, result.final);
        assert.equal(result.restorable, false);
        await reloadApp(page, 'restored alias stock persists');
        assert.deepEqual(await run(() => Object.fromEntries(store.activeData.partsMaster.map(p => [p.name, p.stock]))), result.final);
    });

    await t.test('a month-end ToDo finished the following month generates exactly one occurrence for that month', async () => {
        const base = { isRecurring: true, title: '棚卸し', assignedTo: [], deadlineDate: '2026-11-30', deadlineTime: '17:00',
            status: 'done', done: true, completedAt: '2026-12-01T03:00:00Z', createdAt: '2026-11-10T03:00:00Z' };
        await seed({ localTodos: [ { ...base, id: 'late' }, { ...base, id: 'pending', status: 'progress', done: false, completedAt: '' },
            { ...base, id: 'future', deadlineDate: '2026-12-31' } ] });
        const result = await run(async () => {
            app.switchView('history');
            const december = new Date('2026-12-05T03:00:00Z');
            await Promise.all([app.syncKanbanRecurringTodos(december), app.syncKanbanRecurringTodos(december)]);
            await app.syncKanbanRecurringTodos(december);
            const generated = () => store.activeData.localTodos.filter(todo => todo.sourceRecurringId === 'late');
            const dec = generated().map(todo => [todo.deadlineDate, todo.deadlineTime, todo.status]);
            await store.runAtomicSaveBatch(() => Object.assign(generated()[0], { done: true, status: 'done', completedAt: '2027-01-01T02:00:00Z' }));
            await app.syncKanbanRecurringTodos(new Date('2027-01-02T03:00:00Z'));
            return { dec, dates: generated().map(todo => todo.deadlineDate).sort(),
                pendingCopies: store.activeData.localTodos.filter(todo => todo.sourceRecurringId === 'pending').length };
        });
        assert.deepEqual(result.dec, [['2026-12-31', '17:00', 'todo']]);
        assert.deepEqual(result.dates, ['2026-12-31', '2027-01-31']);
        assert.equal(result.pendingCopies, 0);
    });

    await t.test('a filtered 5S workbook preserves image order and markings across three rows', async () => {
        await seed({ shiftNotebooks: {}, photoManagerOverlays: {}, photoManagerEditorGlobals: {}, localTodos: [] });
        const result = await run(async day => {
            await maintenanceLazyFeatures.loadPhotoEffects();
            const canvas = document.createElement('canvas');
            canvas.width = 120;
            canvas.height = 60;
            const ctx = canvas.getContext('2d');
            const photos = Array.from({ length: 17 }, (_, i) => {
                ctx.fillStyle = 'white';
                ctx.fillRect(0, 0, 120, 60);
                ctx.fillStyle = `rgb(${i * 10}, 5, 0)`;
                for (let x = 0; x < 120; x += 4) ctx.fillRect(x, 0, 2, 60);
                return { src: canvas.toDataURL(), caption: `棚${i + 1}` };
            });
            photos[16].marks = [{ mode: 'mosaic', size: 45, x: 50, y: 50, wrapWidth: 120, wrapHeight: 60 }];
            await store.runAtomicSaveBatch(() => {
                store.activeData.shiftNotebooks[day] = { early: { rows: [
                    { id: 'photos', fiveS: true, text: '棚の整理', group: '作業', photos },
                    { id: 'empty', fiveS: true, text: '棚の最終確認', group: '作業', photos: [] },
                    { id: 'hidden', fiveS: true, text: '清掃', group: '作業', photos: [{ src: photos[0].src, caption: '通路' }] }
                ] } };
            });
            app.switchView('fiveS');
            document.getElementById('fiveS-filter-query').value = '棚';
            app.renderFiveSManagement();
            const expected = await app.renderPhotoManagerImageWithMarks(app.collectPhotoManagerItems().find(i => i.source === 'shift' && i.caption === '棚17'));
            const create = URL.createObjectURL, click = HTMLAnchorElement.prototype.click;
            let blob;
            try {
                URL.createObjectURL = b => { blob = b; return create.call(URL, b); };
                HTMLAnchorElement.prototype.click = () => {};
                await app.exportFiveSManagementExcel();
            } finally { URL.createObjectURL = create; HTMLAnchorElement.prototype.click = click; }
            const text = await blob.text();
            const xls = new DOMParser().parseFromString(text.match(/<html>[\s\S]*?<\/html>/)[0], 'text/html');
            const rows = [...xls.querySelectorAll('tbody tr')];
            const embedded = Array.from(text.matchAll(/Content-Location: (5s_photo_[^\r\n]+)[\r\n]+([\s\S]*?)(?=\r?\n--)/g),
                m => [m[1], m[2].replace(/\s/g, '')]);
            return { sizes: rows.map(row => row.querySelectorAll('img').length), span: rows[0].cells[0].rowSpan,
                references: rows.flatMap(row => [...row.querySelectorAll('img')].map(img => img.getAttribute('src'))),
                files: embedded.map(([name]) => name), order: embedded.slice(0, 16).every(([, data], i) => data === photos[i].src.split(',')[1]),
                masked: expected !== photos[16].src && embedded[16]?.[1] === expected.split(',')[1],
                lastLabel: rows[2].textContent.trim(), lastRow: rows[3].textContent.includes('棚の最終確認') };
        }, day);
        assert.deepEqual(result.sizes, [8, 8, 1, 0]);
        assert.equal(result.span, 3);
        assert.deepEqual(result.references, Array.from({ length: 17 }, (_, i) => `5s_photo_1_${i + 1}.png`));
        assert.deepEqual(result.files, result.references);
        assert.equal(result.order, true);
        assert.equal(result.masked, true);
        assert.equal(result.lastLabel, '写真17');
        assert.equal(result.lastRow, true);
    });

    await t.test('the 5S card pinned from a ToDo is also the highlighted source record', async () => {
        await seed({ localTodos: [
            { id: 17, title: '5S対応: 工具の点検', status: 'todo', isRequest: true, assignedTo: ['all'], shiftRequestSource: { dateStr: day, shift: 'early', rowId: 'second' } },
            { id: 'custom', title: '工具庫を確認', status: 'todo', isRequest: true, assignedTo: ['all'], shiftRequestSource: { dateStr: day, shift: 'early', rowId: '0' } },
            { id: 'missing', title: '5S対応: 移動済み', status: 'todo', isRequest: true, assignedTo: ['all'], shiftRequestSource: { dateStr: day, shift: 'early', rowId: 'removed' } }
        ], shiftNotebooks: { [day]: { early: { rows: [
            { id: 'first', fiveS: true, text: '通路の清掃' }, { id: 'second', fiveS: true, text: '工具の点検' },
            { id: 0, fiveS: true, text: '工具庫の確認' }
        ] } } } });
        const result = await run(() => {
            const open = id => {
                app.switchView('todos');
                app.changeKanbanTodoWorker('__all__');
                document.querySelector(`.kt-task-card[data-todo-id="${id}"] .kt-mini-badge.five-s`).click();
                const pinned = document.querySelector('#fiveS-list .five-s-card-pinned');
                const highlighted = document.querySelector('#fiveS-list .five-s-card-highlight');
                return { pinned: pinned?.dataset.fiveSRowId ?? null, highlighted: highlighted?.dataset.fiveSRowId ?? null };
            };
            const selected = open('17');
            return { selected, numeric: open('custom'), stale: open('missing') };
        });
        assert.deepEqual(result.selected, { pinned: 'second', highlighted: 'second' });
        assert.deepEqual(result.numeric, { pinned: '0', highlighted: '0' });
        assert.deepEqual(result.stale, { pinned: null, highlighted: null });
    });

    await t.test('numeric archive IDs including zero work for paging, editing and restoring', async () => {
        await seed({ localTodos: [27, 0, '28'].map((id, i) => ({ id, title: '点検' + id, done: true, status: 'done', archived: true,
            assignedTo: [], archivedAt: `2026-12-0${3 - i}T00:00:00Z`, completedAt: '2026-12-01T00:00:00Z' })) });
        const result = await run(async () => {
            app.switchView('todos');
            app.toggleKanbanTodoHistory(true);
            const entry = id => [...document.querySelectorAll('.kt-history-card')].find(el => el.querySelector('b')?.textContent.endsWith('点検' + id));
            entry(27).click();
            const heading = () => document.querySelector('.kt-history-detail-title').textContent;
            const first = heading();
            [...document.querySelectorAll('#kt-panel-overlay button')].find(b => b.textContent.trim() === '次へ').click();
            const second = heading();
            document.getElementById('kt-history-detail-desc-input').value = '今週再確認';
            await app.saveKanbanTodoHistoryDescription('0');
            document.getElementById('kt-history-restore-status').value = 'progress';
            document.querySelector('#kt-panel-overlay button[onclick*="app.restoreKanbanTodo"]').click();
            while (app._safeEditBusy) await new Promise(requestAnimationFrame);
            app.toggleKanbanTodoHistory(true);
            entry(27).querySelector('.kt-history-restore-btn').click();
            while (app._safeEditBusy) await new Promise(requestAnimationFrame);
            return { first, second, records: store.activeData.localTodos.map(todo => [todo.id, todo.archived, todo.status, todo.description]) };
        });
        assert.ok(result.first.includes('点検27'));
        assert.ok(result.second.includes('点検0'));
        assert.deepEqual(result.records, [[27, false, 'done', ''], [0, false, 'progress', '今週再確認'], ['28', true, 'done', '']]);
    });

    await t.test('dashboard time distinguishes missing, known zero, partial and empty periods', async () => {
        const record = { machineId: 'm', isSudden: true, date: day };
        await seed({ history: [{ ...record, id: 'a', workTime: '' }, { ...record, id: 'b', workTime: null },
            { ...record, id: 'guide', isManualGuide: true }, { ...record, id: 'old', date: '2000-01-01' }] });
        const result = await run(async () => {
            app.switchView('dashboard');
            app.dashboardPeriod = 'today';
            const snapshot = () => {
                app.renderDashboard();
                return { chart: document.querySelector('[data-dashboard-card="chart"]').textContent.replace(/\s+/g, ' '),
                    metric: [...document.querySelectorAll('.dashboard-metric-card')].find(el => el.getAttribute('onclick')?.includes("'sudden'"))?.textContent,
                    pie: Chart.getChart(document.getElementById('dashboard-pie-chart'))?.data.datasets[0].data };
            };
            const allMissing = snapshot();
            await store.runAtomicSaveBatch(() => { store.activeData.history[0].workTime = 20; });
            const partial = snapshot();
            await store.runAtomicSaveBatch(() => { store.activeData.history[0].workTime = 0; });
            const partialZero = snapshot();
            await store.runAtomicSaveBatch(() => { store.activeData.history[1].workTime = '0'; });
            const zero = snapshot();
            app.dashboardPeriod = 'yesterday';
            return { allMissing, partial, partialZero, zero, empty: snapshot() };
        });
        assert.match(result.allMissing.chart, /作業時間未入力2件/);
        assert.doesNotMatch(result.allMissing.chart, /合計:\s*0分/);
        assert.match(result.partial.chart, /入力済みの合計:\s*20分・未入力1件/);
        assert.match(result.partial.metric, /時間未入力1件/);
        assert.deepEqual(result.partial.pie, [0, 20, 0, 0]);
        assert.match(result.partialZero.chart, /入力済みの合計:\s*0分・未入力1件/);
        assert.match(result.zero.chart, /合計:\s*0分/);
        assert.doesNotMatch(result.zero.chart, /未入力/);
        assert.match(result.empty.chart, /記録なし/);
    });
});

test('maintenance ledger: fractional stock, legacy equipment reports, recurrence dates, printed periods and stock ledger pages', { timeout: 120000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);

    await t.test('two sub-gram issues, report editing, deletion and undo retain their balances across reload', async () => {
        await seed({ partsMaster: [{ name: '精密グリス', model: 'G', unit: 'kg', stock: 1, price: 1000 }] });
        const issued = await run(async () => {
            for (const content of ['左軸に給油', '右軸に給油']) {
                await app.openSuddenRecordModal();
                document.getElementById('s-machine-id').value = 'm';
                app.onSuddenMachineChange('m');
                for (const [field, value] of Object.entries({ content, date: app.getLocalDateString(), workers: '佐藤', 'work-time': '3', category: 'clean' })) {
                    document.getElementById('s-' + field).value = value;
                }
                document.getElementById('s-content').dispatchEvent(new Event('input', { bubbles: true }));
                app.addPartRow({ name: '精密グリス', model: 'G', count: 0.4, unit: 'g', price: 1 });
                await app.saveModalData('sudden');
            }
            return {
                stock: store.getPartMaster('精密グリス', 'G').stock,
                moves: store.activeData.partStockMovements.map(m => [m.delta, m.before, m.after]),
                quantities: store.activeData.history.map(h => h.replacedParts[0].count)
            };
        });
        assert.deepEqual(issued, { stock: 0.9992, moves: [[-0.0004, 1, 0.9996], [-0.0004, 0.9996, 0.9992]], quantities: [0.4, 0.4] });
        const balances = await run(async () => {
            const stock = () => store.getPartMaster('精密グリス', 'G').stock;
            const id = store.activeData.history[0].id;
            await app.openHistoryEditForm(id);
            document.querySelector('#s-parts-container .p-count').value = '0.8';
            await app.saveModalData('edit-history');
            const edited = stock();
            const confirm = window.confirm;
            try { window.confirm = () => true; await app.deleteHistoryEntry(id); }
            finally { window.confirm = confirm; }
            const deleted = stock();
            document.querySelector('.history-delete-undo-toast button').click();
            return [edited, deleted];
        });
        assert.deepEqual(balances, [0.9988, 0.9996]);
        await until(() => run(() => store.activeData.history.length === 2 && !document.querySelector('.history-delete-undo-toast')), 'fractional issue restored');
        await reloadApp(page, 'fractional stock in grams');
        assert.deepEqual(await run(() => {
            const part = store.getPartMaster('精密グリス', 'G');
            return [part.stock, part.unit, store.activeData.partStockMovements.map(m => m.delta)];
        }), [998.8, 'g', [-0.4, -0.4, -0.4, 0.4, 0.4, -0.4, -0.4]]);
    });

    await t.test('the equipment chart includes a uniquely owned completion and leaves ambiguous tasks out', async () => {
        const day = await run(() => app.getLocalDateString());
        const task = { id: 0, machineId: 'm', content: '給油点検', startDate: day, periodDays: 0 };
        const history = { id: 'old', taskId: '0', machineId: '', taskContent: '給油点検', date: day, scheduledDate: day,
            workers: ['佐藤'], workTime: 20, replacedParts: [{ name: 'パッキン', count: 1, unit: '個' }] };
        await seed({
            machines: [{ id: 'm', name: '一号機' }, { id: 'other', name: '二号機' }],
            tasks: [task, { ...task, id: 'shared' }, { ...task, id: 'shared', machineId: 'other' }],
            history: [history, { ...history, id: 'assigned', machineId: 'other' },
                { ...history, id: 'ambiguous', taskId: 'shared' }, { ...history, id: 'orphan', taskId: 'missing' }]
        });
        const result = await run(day => {
            app.openEquipmentWorkspace('m');
            const data = app.getEquipmentWorkspace('m');
            const text = sel => document.querySelector(sel).textContent;
            const stats = text('.workspace-stats');
            const parts = text('[data-equipment-section="parts"]');
            document.querySelector('.workspace-stats button').click();
            return { done: app.findScheduledTaskCompletion(store.activeData.tasks[0], day)?.id,
                records: data.history.map(h => h.id), others: app.getEquipmentWorkspace('other').history.map(h => h.id),
                stats, parts, evidence: text('#modal-content .workspace-row'), storedOwner: store.activeData.history[0].machineId };
        }, day);
        assert.deepEqual([result.done, result.records, result.others, result.storedOwner], ['old', ['old'], ['assigned'], '']);
        assert.match(result.stats, /対応履歴 1 件.*作業時間 20 分/);
        assert.match(result.parts, /パッキン\s+1 個/);
        assert.match(result.evidence, /給油点検.*20 分/);
    });

    await t.test('linked recurrence groups and history chips count exactly 90 local calendar days through today', async () => {
        const dates = await run(() => [-90, -89, -2, 0, 1].map(offset => {
            const date = new Date(); date.setDate(date.getDate() + offset);
            return app.getLocalDateString(date);
        }));
        await seed({ history: dates.map((date, i) => ({ id: 'fault-' + i, date, machineId: 'm', isSudden: true,
            isFirstTime: i === 0, category: 'machine', taskContent: '供給ベルト破損', workers: ['佐藤'], workTime: 5,
            recurrenceGroup: { groupId: 'belt', title: '供給ベルト破損' } })) });
        const result = await run(() => {
            const groups = app.collectRecurrenceGroupSummaries;
            const linked = app.collectRecurrenceGroupSummaries()[0];
            try {
                app.collectRecurrenceGroupSummaries = () => [];
                const fallback = app.getHistoryRecurrenceFrequencyMap().get('fault-0');
                const root = document.createElement('div');
                root.innerHTML = app.renderHistoryRecurrenceFrequencyChip(fallback);
                return [linked.count, linked.recent90Count, fallback.count, fallback.recent90Count, root.querySelector('button').title];
            } finally { app.collectRecurrenceGroupSummaries = groups; }
        });
        assert.deepEqual(result.slice(0, 4), [5, 3, 5, 3]);
        assert.match(result[4], /直近90日 3件/);
    });

    await t.test('the list, chart and printable sheet share the selected range and exclude other dates', async () => {
        await seed({ history: ['2026-12-03', '2026-11-27'].map((date, i) => ({ id: 'work-' + i, date, machineId: 'm',
            taskContent: '軸受給油', isSudden: true, category: 'clean', workers: ['佐藤'], workTime: i ? 100 : 15 })) });
        const result = await run(() => {
            app.switchView('worktime'); app.resetWorkTimeFilters();
            const period = document.getElementById('worktime-filter-period');
            const prompt = window.prompt, open = window.open;
            try {
                const dates = ['2026-12-01', '2026-12-05'];
                window.prompt = () => dates.shift();
                period.value = 'custom_range';
                period.dispatchEvent(new Event('change', { bubbles: true }));
                const label = app.getWorkTimePeriodBadgeLabel(period.value);
                const visible = document.getElementById('worktime-container').textContent.includes(label);
                document.querySelector('button[onclick="app.openWorkTimeGraph()"]').click();
                let html = '';
                window.open = () => ({ document: { write: text => { html += text; }, close() {} } });
                app.printWorkTimeGraph();
                const doc = new DOMParser().parseFromString(html, 'text/html');
                return { label, visible, modal: document.getElementById('modal-title').textContent, printed: doc.querySelector('.period-badge').textContent,
                    total: doc.querySelector('.overall-total').textContent };
            } finally { window.prompt = prompt; window.open = open; }
        });
        assert.match(result.label, /2026-12-01.*2026-12-05/);
        assert.ok(result.visible && result.modal.includes(result.label) && result.printed.includes(result.label));
        assert.match(result.total, /15 分/);
    });

    await t.test('older stock pages append in order, preserve unsaved card edits and stop at the oldest movement', async () => {
        const name = '交換パッキン';
        const moves = Array.from({ length: 106 }, (_, i) => ({ id: 'move-' + i, partName: name, partModel: 'P', type: 'in',
            before: i, after: i + 1, quantity: 1, delta: 1, unit: '個', reason: '補充' + (i + 1),
            occurredAt: new Date(Date.UTC(2026, 5, i + 1)).toISOString() }));
        await seed({ partsMaster: [{ name, model: 'P', unit: '個', stock: 106 }], partStockMovements: moves });
        const result = await run(name => {
            app.openPartMasterModal(name, 'P');
            const ledger = document.querySelector('.part-stock-ledger'), more = ledger.querySelector('button');
            const viewport = ledger.querySelector('[role="region"]');
            const reasons = () => Array.from(ledger.querySelector('tbody').rows, row => row.cells[4].textContent);
            const draft = document.getElementById('pm-supplier');
            draft.value = '編集中';
            const counts = [reasons().length];
            more.click(); counts.push(reasons().length);
            const olderRowsVisible = viewport.scrollTop > 0;
            more.click(); counts.push(reasons().length);
            return { counts, reasons: reasons(), draft: draft.value, finished: !more.isConnected || more.getClientRects().length === 0,
                olderRowsVisible, status: ledger.querySelector('[role="status"]').textContent };
        }, name);
        assert.deepEqual(result.counts, [50, 100, 106]);
        assert.deepEqual(result.reasons, moves.map(m => m.reason).reverse());
        assert.deepEqual([result.draft, result.finished, result.olderRowsVisible], ['編集中', true, true]);
        assert.match(result.status, /106件中 106件/);
    });
});

test('maintenance ledger: saved drill-downs, insufficient stock, duration searches, restored cards and numeric skills', { timeout: 120000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);
    const day = await run(() => app.getLocalDateString());
    const report = { machineId: 'm', date: day, workers: ['佐藤'], isSudden: true, workTime: 10, category: 'parts' };

    await t.test('a saved worktime breakdown restores its exact CSV and ordinary presets still use partial matches', async () => {
        await seed({ history: ['ベルト交換', 'ベルト交換後の異音調整'].map((title, i) => ({
            ...report, id: i, errorContent: title, taskContent: title
        })) });
        assert.deepEqual(await run(() => {
            app.switchView('worktime'); app.resetWorkTimeFilters();
            document.getElementById('search-scope').value = 'view'; app.updateSearchScope();
            [...document.querySelectorAll('.worktime-count-badge.clickable')].find(b => b.dataset.groupKey === '佐藤' && b.title.includes('突発')).click();
            document.querySelector('button[data-label="ベルト交換"]').click();
            app.saveNamedSearch('交換のみ');
            return app.getFilteredHistoryContext().filtered.map(h => h.id);
        }), [0]);
        await reloadApp(page, 'saved exact history search');
        const result = await run(async () => {
            const ids = () => app.getFilteredHistoryContext().filtered.map(h => h.id).sort();
            await app.applyNamedSearch('交換のみ');
            const exact = ids(), back = !!document.querySelector('.history-return-banner button');
            let rows;
            const download = app.downloadCSV;
            try { app.downloadCSV = (_, csv) => { rows = app.parseCSV(csv); }; app.exportHistoryAsCSV(); }
            finally { app.downloadCSV = download; }
            app.historyReturnContext = null;
            app.saveNamedSearch('通常検索');
            const saved = app.getNamedSearches();
            delete saved.find(preset => preset.name === '通常検索').historyMatch;
            localStorage.setItem('maintenance-search-presets-v1:' + store.data.currentDepartmentId, JSON.stringify(saved));
            app.openWorkTimeHistory('機械の該当記録', { equipmentRecordIds: [1] });
            app.saveNamedSearch('機械の記録');
            app.openWorkTimeHistory('機械の該当記録', { equipmentRecordIds: [] });
            app.saveNamedSearch('該当なし');
            await app.applyNamedSearch('通常検索'); const partial = ids();
            await app.applyNamedSearch('機械の記録'); const equipment = ids();
            await app.applyNamedSearch('該当なし');
            return { exact, back, exported: rows.slice(1).map(row => row[rows[0].indexOf('履歴ID')]), partial, equipment, empty: ids() };
        });
        assert.deepEqual(result, { exact: [0], back: false, exported: ['0'], partial: [0, 1], equipment: [1], empty: [] });
    });

    await t.test('cancel preserves the report form and stock, correction and confirmed extra issues survive reload', async () => {
        const part = { name: '交換ベルト', model: 'B', unit: '個', price: 100 };
        await seed({ partsMaster: [{ ...part, stock: 2 }] });
        const result = await run(async part => {
            const reports = () => store.activeData.history.length;
            const deltas = () => store.activeData.partStockMovements.map(m => m.delta);
            const stock = () => store.getPartMaster(part.name, part.model).stock;
            const count = () => document.querySelector('#s-parts-container .p-count');
            const alerts = [], dialog = window.confirm;
            let accept = false;
            try {
                window.confirm = message => { alerts.push(message); return accept; };
                await app.openSuddenRecordModal();
                document.getElementById('s-machine-id').value = 'm'; app.onSuddenMachineChange('m');
                for (const [key, value] of Object.entries({ content: 'ベルト交換', date: app.getLocalDateString(), workers: '佐藤', 'work-time': '10', category: 'parts' })) {
                    document.getElementById('s-' + key).value = value;
                }
                document.getElementById('s-content').dispatchEvent(new Event('input', { bubbles: true }));
                app.addPartRow({ ...part, count: 5 });
                await app.saveModalData('sudden');
                const cancelled = [stock(), reports(), deltas(), count()?.value, document.activeElement === count()];
                count().value = '2'; await app.saveModalData('sudden');
                const corrected = [stock(), reports(), deltas(), alerts.length];
                const id = store.activeData.history[0].id;
                await app.openHistoryEditForm(id);
                count().value = '5'; await app.saveModalData('edit-history');
                const cancelledEdit = [stock(), store.activeData.history[0].replacedParts[0].count, deltas()];
                accept = true; await app.saveModalData('edit-history');
                await app.openHistoryEditForm(id);
                document.getElementById('e-notes').value = '追記'; await app.saveModalData('edit-history');
                return { cancelled, corrected, cancelledEdit, alerts, stock: stock(), reports: reports(), deltas: deltas() };
            } finally { window.confirm = dialog; }
        }, part);
        assert.deepEqual(result.cancelled, [2, 0, [], '5', true]);
        assert.deepEqual(result.corrected, [0, 1, [-2], 1]);
        assert.deepEqual(result.cancelledEdit, [0, 2, [-2]]);
        assert.equal(result.alerts.length, 3);
        assert.match(result.alerts[0], /交換ベルト.*現在庫 2個.*出庫 5個.*不足 3個.*登録後 -3個/);
        assert.match(result.alerts[1], /出庫 3個.*不足 3個/);
        assert.deepEqual([result.stock, result.reports, result.deltas], [-3, 1, [-2, -3]]);
        await reloadApp(page, 'confirmed negative stock');
        assert.deepEqual(await run(() => [store.activeData.partsMaster[0].stock, store.activeData.history[0].notes, store.activeData.partStockMovements.length]), [-3, '追記', 2]);
    });

    await t.test('scheduled completion totals equivalent parts in the stock unit and only advances once', async () => {
        await seed({ partsMaster: [{ name: '給油材', model: 'G', unit: 'kg', stock: 1, price: 50, seeds: [{ name: '旧給油材', model: 'G' }] }],
            tasks: [{ id: 'oil', content: '軸点検', machineId: 'm', periodDays: 7, startDate: day, nextDueDate: day }] });
        const result = await run(async day => {
            app.openCompletionForm('oil', day);
            document.getElementById('c-workers').value = '佐藤'; document.getElementById('c-work-time').value = '10';
            document.getElementById('c-category').value = 'parts';
            app.addPartRow({ name: '給油材', model: 'G', unit: 'kg', count: 0.7 }, true);
            app.addPartRow({ name: '旧給油材', model: 'G', unit: 'g', count: 600 }, true);
            const messages = [], dialog = window.confirm;
            let accept = false;
            try {
                window.confirm = message => { messages.push(message); return accept; };
                const task = () => JSON.stringify(store.activeData.tasks[0]);
                const before = task(); await app.saveModalData('complete');
                const cancelled = [store.activeData.history.length, store.activeData.partsMaster[0].stock, task() === before];
                accept = true; await app.saveModalData('complete');
                return { messages, cancelled, stock: store.activeData.partsMaster[0].stock, history: store.activeData.history.map(h => h.taskId) };
            } finally { window.confirm = dialog; }
        }, day);
        assert.deepEqual(result.cancelled, [0, 1, true]);
        assert.equal(result.messages.length, 2);
        assert.match(result.messages[0], /給油材.*現在庫 1kg.*出庫 1\.3kg.*不足 0\.3kg.*登録後 -0\.3kg/);
        assert.deepEqual([result.stock, result.history], [-0.3, ['oil']]);
    });

    await t.test('a CSV correction that exceeds stock can be cancelled and retried from the same review', async () => {
        const part = { name: '軸受', model: 'B', unit: '個', price: 100 };
        await seed({ partsMaster: [{ ...part, stock: 2 }], history: [{ ...report, id: 'existing', errorContent: '軸受交換',
            replacedParts: [{ ...part, count: 1 }], stockTracking: 'ledger' }],
            partStockMovements: [{ partName: '軸受', partModel: 'B', source: 'maintenance', sourceId: 'existing', unit: '個', delta: -1 }] });
        const result = await run(async () => {
            app.switchView('history'); app.clearHistoryFilters(false);
            document.getElementById('hist-filter-period').value = 'all'; await app.renderHistory();
            let rows;
            const download = app.downloadCSV;
            try { app.downloadCSV = (_, csv) => { rows = app.parseCSV(csv); }; app.exportHistoryAsCSV(); }
            finally { app.downloadCSV = download; }
            const column = rows[0].indexOf('交換部品');
            rows[1][column] = rows[1][column].replace('x1 ', 'x6 ');
            const csv = rows.map(row => row.map(v => app.csvEscape(v)).join(',')).join('\n');
            app.openHistoryImportModal();
            const files = new DataTransfer(); files.items.add(new File([csv], '数量訂正.csv'));
            document.getElementById('hist-csv-upload').files = files.files;
            await app.processHistoryImportCSV();
            const dialog = document.querySelector('.history-import-review[open]');
            const include = dialog.querySelector('[data-import-control="include"]');
            if (!include.checked) include.click();
            const source = dialog.querySelector('[data-import-control="parts-source"]');
            source.value = 'display'; source.dispatchEvent(new Event('change'));
            const save = dialog.querySelector('#history-import-review-save');
            const snapshot = () => [store.activeData.partsMaster[0].stock, store.activeData.history[0].replacedParts[0].count,
                store.activeData.historyImportLogs.length, store.activeData.partStockMovements.length];
            const before = window.confirm, messages = [];
            let accept = false;
            try {
                window.confirm = message => { messages.push(message); return accept; };
                await save.onclick();
                const cancelled = snapshot(), reviewKept = dialog.open && !save.disabled && dialog.querySelector('[data-import-control="include"]').checked;
                accept = true; await save.onclick(); await new Promise(requestAnimationFrame);
                return { cancelled, reviewKept, final: snapshot(), messages };
            } finally { window.confirm = before; }
        });
        assert.deepEqual(result.cancelled, [2, 1, 0, 1]);
        assert.equal(result.reviewKept, true);
        assert.deepEqual(result.final, [-3, 6, 1, 2]);
        assert.equal(result.messages.length, 2);
        assert.match(result.messages[0], /出庫 5個.*不足 3個/);
    });

    await t.test('history and unified search distinguish zero, decimals and missing duration', async () => {
        await seed({ history: [0, '10', null, '1.50', '0.0'].map((workTime, i) => ({
            ...report, id: 'r' + i, workTime, errorContent: i === 2 ? '10分後再確認' : '搬送点検', workers: [i === 4 ? '山本' : '佐藤']
        })) });
        const rows = await run(() => {
            app.switchView('history'); app.clearHistoryFilters(false);
            document.getElementById('hist-filter-period').value = 'all';
            return ['0分', '１０分', '１．５分', '佐藤 ０ 分', '．５ 分', '送点'].map(query => {
                document.getElementById('global-search').value = query; app.renderHistory(query);
                const history = app.getFilteredHistoryContext().filtered.map(h => h.id).sort();
                const matches = app.collectUnifiedSearchResults(query, 'all').filter(hit => hit.type === 'history');
                return [history, matches.map(hit => hit.resultKey.slice(8)).sort(), [...new Set(matches.flatMap(hit => hit.matchLabels))].sort()];
            });
        });
        const ids = [['r0', 'r4'], ['r1'], ['r3'], ['r0'], [], ['r0', 'r1', 'r3', 'r4']];
        rows.forEach(([history, unified, labels], i) => {
            assert.deepEqual(history, ids[i]); assert.deepEqual(unified, ids[i]);
            if (i < 3) assert.deepEqual(labels, ['作業時間']);
            if (i === 3) assert.deepEqual(labels, ['作業時間', '作業者']);
        });
    });

    await t.test('both archive restore buttons reveal their card and preserve the board filters after reload', async () => {
        await seed({ localTodoWorkers: [{ id: 'w', name: '佐藤' }], localTodos: [0, 7, 9].map(id => ({
            id, title: '復元点検' + id, status: id === 9 ? 'todo' : 'done', done: id !== 9, archived: id !== 9,
            assignedTo: [], archivedAt: day, completedAt: id === 9 ? '' : day
        })) });
        const result = await run(async () => {
            app.switchView('todos'); app.changeKanbanTodoWorker('w'); app.toggleKanbanRequesterOnly(true);
            app.changeKanbanTodoPriorityFilter('high');
            const visible = () => [...document.querySelectorAll('.kt-task-card')].map(card => card.dataset.todoId);
            const highlighted = () => document.querySelector('.kt-task-card-jump')?.dataset.todoId;
            const notice = () => document.getElementById('kt-five-s-return-notice');
            app.toggleKanbanTodoHistory(true); app.openKanbanTodoHistoryDetail('0');
            document.getElementById('kt-history-restore-status').value = 'todo';
            document.querySelector('#kt-panel-overlay button[onclick*="app.restoreKanbanTodo"]').click();
            while (app._safeEditBusy) await new Promise(requestAnimationFrame);
            const first = [visible(), highlighted(), notice().textContent.includes('過去履歴から戻した'), !!document.querySelector('#kt-list-todo [data-todo-id="0"]')];
            notice().querySelector('.kt-five-s-return-close').click();
            const closed = visible();
            app.toggleKanbanTodoHistory(true); document.querySelector('.kt-history-card .kt-history-restore-btn').click();
            while (app._safeEditBusy) await new Promise(requestAnimationFrame);
            const quick = [visible(), highlighted(), !!document.querySelector('#kt-list-done [data-todo-id="7"]')];
            await store.waitForSaveQueueIdle();
            return { first, closed, quick };
        });
        assert.deepEqual(result, { first: [['0'], '0', true, true], closed: [], quick: [['7'], '7', true] });
        await reloadApp(page, 'archive restore and filters');
        assert.deepEqual(await run(async () => {
            await Promise.all([maintenanceLazyFeatures.loadNotebook(), maintenanceLazyFeatures.loadPhotos()]);
            app.switchView('todos');
            return [app.kanbanRequesterOnly, app.kanbanTodoWorkerId, app.kanbanTodoPriorityFilter, document.querySelectorAll('.kt-task-card').length,
                store.activeData.localTodos.slice(0, 2).map(todo => [todo.archived, todo.status])];
        }), [true, 'w', 'high', 0, [[false, 'todo'], [false, 'done']]]);
    });

    await t.test('manual skill deletion via the map removes numeric keys and preserves a distinct padded key', async () => {
        await seed({ manualSkills: [7, 0, '07'].map(id => ({ id, label: '手動' + id, machine: '試験機' })),
            skillEvaluations: { '佐藤': { 7: '○', 0: '△', '07': '✕' }, '山本': { 7: '△', '07': '○' } },
            skillEvaluationHistory: ['7', '0', '07'].map(taskKey => ({ worker: '佐藤', taskKey, date: day, value: '△' })) });
        await run(async () => {
            app.switchView('workers'); app.renderWorkers();
            const dialog = window.confirm;
            try {
                window.confirm = () => true;
                for (const id of ['7', '0']) {
                    [...document.querySelectorAll('button[onclick*="app.archiveSkillTask"]')].find(b => b.getAttribute('onclick').includes("('" + id + "',")).click();
                    await store.waitForSaveQueueIdle();
                    await new Promise(requestAnimationFrame);
                }
            } finally { window.confirm = dialog; }
        });
        await reloadApp(page, 'numeric manual skill removal');
        const result = await run(() => [store.activeData.manualSkills.map(skill => skill.id), store.activeData.skillEvaluations,
            [...new Set(store.activeData.skillEvaluationHistory.map(change => change.taskKey))]]);
        assert.deepEqual(result, [['07'], { '佐藤': { '07': '✕' }, '山本': { '07': '○' } }, ['07']]);
    });
});

test('maintenance ledger: ambiguous schedules, durable ToDo restores, manual ratings, part aliases, legacy ranking and department names', { timeout: 150000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);
    const day = await run(() => app.getLocalDateString());
    const machines = ['one', 'two'].map((id, index) => ({
        id, name: ['一号機', '二号機'][index], model: 'X', category: '搬送', lineNo: String(index + 1)
    }));

    await t.test('a shared task ID only completes the machine selected on the calendar', async () => {
        const tasks = machines.map(machine => ({ id: 'shared', machineId: machine.id, content: machine.name + '給油', startDate: day, periodDays: 7 }));
        tasks.push({ ...tasks[0], id: 'unique', content: '単独の点検' });
        const legacy = { machineId: '', date: day, scheduledDate: day, workers: ['佐藤'], workTime: 10 };
        await seed({ machines, tasks, history: [{ ...legacy, id: 'old', taskId: 'shared', taskContent: '旧給油' },
            { ...legacy, id: 'attributable', taskId: 'unique', taskContent: '単独の点検' }] });
        const states = () => run(day => {
            const tasks = store.activeData.tasks, cache = app.buildCalendarRenderCache();
            return [null, cache].map(index => tasks.map(task => app.isScheduledTaskOccurrenceDone(task, day, undefined, index)));
        }, day);
        assert.deepEqual(await states(), [[false, false, true], [false, false, true]]);
        const selected = await run(async day => {
            app.switchView('calendar'); app.openDayQuickMenu(day);
            const buttons = [...document.querySelectorAll('#modal-content button')].filter(b => b.textContent.trim() === '完了を記録');
            const button = buttons.find(b => b.parentElement.textContent.includes('二号機給油'));
            button.click();
            const id = document.getElementById('c-machine-id').value;
            document.getElementById('c-workers').value = '佐藤';
            document.getElementById('c-work-time').value = '15';
            document.getElementById('c-category').value = 'clean';
            await app.saveModalData('complete');
            return [buttons.length, id];
        }, day);
        assert.deepEqual(selected, [2, 'two']);
        await reloadApp(page, 'shared task completion persisted');
        assert.deepEqual(await states(), [[false, true, true], [false, true, true]]);
        assert.deepEqual(await run(day => {
            app.openDayQuickMenu(day);
            const [year, month] = day.split('-').map(Number);
            const machines = new Map(store.getMachines().map(machine => [String(machine.id), machine]));
            const rows = document.createElement('tbody');
            rows.innerHTML = app.getMachineMaintenancePlanRows('', { status: 'calendarRemaining', kind: 'all', line: 'all' }, machines, year, month - 1).join('');
            const remaining = [...rows.querySelectorAll('tr')].filter(row => row.querySelector('.maintenance-next-due').textContent === day);
            return [store.activeData.history.find(h => h.id === 'old').machineId,
                store.activeData.history.find(h => h.machineId === 'two')?.taskContent,
                remaining.map(row => row.querySelector('.maintenance-list-task').textContent),
                [...document.querySelectorAll('#modal-content button')].filter(b => b.textContent.trim() === '完了を記録').map(b => b.parentElement.textContent.includes('一号機給油'))];
        }, day), ['', '二号機給油', ['一号機給油'], [true]]);
    });

    await t.test('a failed archived ToDo restore keeps the status, log and retry controls', async () => {
        const source = { dateStr: day, shift: 'early', rowId: 0 };
        await seed({ localTodos: [{ id: 0, title: '復元点検', status: 'done', done: true, archived: true, archivedAt: day, completedAt: day,
            assignedTo: ['default'], isRequest: true, requestedBy: 'default', shiftRequestSource: source }], localTodoLogs: [],
            shiftNotebooks: { [day]: { early: { rows: [{ id: 0, text: '点検依頼', html: '点検依頼' }] } } } });
        const failed = await run(async () => {
            await store.runAtomicSaveBatch(() => app.appendShiftTodoFeedback(store.activeData.localTodos[0], 'done'));
            app.switchView('todos'); app.toggleKanbanRequesterOnly(true); app.toggleKanbanTodoHistory(true); app.openKanbanTodoHistoryDetail('0');
            const status = document.getElementById('kt-history-restore-status');
            const retry = document.querySelector('#kt-panel-overlay button[onclick*="app.restoreKanbanTodo"]');
            status.value = 'todo';
            const write = store.writeSaveSnapshot;
            try {
                store.writeSaveSnapshot = async () => { throw new Error('試験用の容量不足'); };
                retry.click();
                while (app._safeEditBusy) await new Promise(requestAnimationFrame);
                const todo = store.activeData.localTodos[0];
                const row = app.findShiftNotebookRowByTodoSource(todo.shiftRequestSource);
                return [todo.archived, todo.status, row.html.includes('ToDo完了') && !row.html.includes('ToDo未着手'), store.activeData.localTodoLogs.length, retry.isConnected && !retry.disabled,
                    status.value, !!document.querySelector('#kt-panel-overlay [role=alert]'), !!document.querySelector('.kt-task-card[data-todo-id="0"]')];
            } finally { store.writeSaveSnapshot = write; }
        });
        assert.deepEqual(failed, [true, 'done', true, 0, true, 'todo', true, false]);
        const retry = await run(async () => {
            const button = document.querySelector('#kt-panel-overlay button[onclick*="app.restoreKanbanTodo"]');
            const write = store.writeSaveSnapshot;
            let release, begin;
            const waiting = new Promise(resolve => { begin = resolve; });
            const gate = new Promise(resolve => { release = resolve; });
            try {
                store.writeSaveSnapshot = async (...args) => { begin(); await gate; return write.apply(store, args); };
                button.click(); button.click(); await waiting;
                const during = [button.isConnected, button.disabled, !!document.querySelector('.kt-task-card[data-todo-id="0"]')];
                release();
                while (app._safeEditBusy) await new Promise(requestAnimationFrame);
                return [during, !!document.querySelector('#kt-list-todo .kt-task-card[data-todo-id="0"]')];
            } finally { release(); store.writeSaveSnapshot = write; }
        });
        assert.deepEqual(retry, [[true, true, false], true]);
        await reloadApp(page, 'restored ToDo and single audit entry');
        assert.deepEqual(await run(day => [store.activeData.localTodos[0].archived, store.activeData.localTodos[0].status,
            store.activeData.localTodoLogs.filter(log => log.text.includes('履歴から復元')).length,
            store.activeData.shiftNotebooks[day].early.rows[0].html.includes('ToDo未着手（再開）')], day), [false, 'todo', 1, true]);
    });

    await t.test('correcting the only first occurrence retains the independent manual rating on the map and in CSV', async () => {
        await seed({ history: [{ id: 'origin', machineId: 'm', date: day, isSudden: true, isFirstTime: true,
            errorContent: '搬送点検', workers: ['山本'], workTime: 15, category: 'adjust' }],
            manualSkills: [{ id: 'training', label: '資格区分A', machine: '試験機', category: 'machine', createdAt: day }],
            skillEvaluations: { 山本: { training: '○' }, 退職: { training: '○' }, 削除済: { training: '△' } },
            archivedWorkers: ['退職'], deletedWorkers: ['削除済'] });
        await run(async () => {
            await app.openHistoryEditForm('origin');
            document.querySelector('input[name="e-occurrence"][value="recurrence"]').click();
            await app.saveModalData('edit-history');
        });
        await reloadApp(page, 'persisted independent skill evaluation');
        const result = await run(async () => {
            await Promise.all([maintenanceLazyFeatures.loadPhotos(), maintenanceLazyFeatures.loadNotebook()]);
            app.switchView('workers'); await app.renderWorkers();
            const original = app.downloadCSV;
            let csv;
            try { app.downloadCSV = (_, contents) => { csv = contents; }; app.exportSkillMapAsCSV(); }
            finally { app.downloadCSV = original; }
            const data = app._lastSkillData;
            const chip = document.querySelector('.skill-chip.active[data-val="○"]');
            return { first: store.activeData.history[0].isFirstTime, workers: data.workers,
                tasks: data.allTaskEntries.map(([, info]) => info.label), experienced: Object.keys(data.workerTasks['山本'] || {}),
                value: chip?.textContent.trim(), csv };
        });
        assert.deepEqual([result.first, result.workers, result.tasks, result.experienced], [false, ['山本'], ['資格区分A'], []]);
        assert.ok(result.value?.includes('○')); assert.match(result.csv, /山本/); assert.match(result.csv, /資格区分A[^\r\n]*○/);
        assert.doesNotMatch(result.csv, /退職|削除済/);
    });

    await t.test('canonical part totals, source breakdown and positive records agree on both machines', async () => {
        const old = { name: '旧軸受', model: 'A', unit: '個' }, official = { name: '正規軸受', model: 'A', unit: '個' };
        const uses = [[old, 1, '旧名で交換'], [official, 2, '現行名で交換'], [old, 0, '使用なし']];
        await seed({ machines, partsMaster: [{ ...official, stock: 8, seeds: [old] }], history: uses.map(([part, count, title], index) => ({
            id: String(index), date: day, machineId: 'one', isSudden: true, errorContent: title, workTime: 10,
            replacedParts: [{ ...part, count }]
        })) });
        for (const [id, selector] of [['one', '.machine-used-part-card:not(.reference)'], ['two', '.machine-used-part-card.reference']]) {
            const view = await run((id, selector) => {
                app.openMachineModal(id);
                const cards = [...document.querySelectorAll(selector)], text = cards[0]?.textContent;
                cards[0]?.click();
                return [cards.length, text, document.getElementById('modal-title').textContent,
                    [...document.querySelectorAll('.machine-part-history-card')].map(row => row.textContent)];
            }, id, selector);
            assert.equal(view[0], 1); assert.match(view[1], /累計 3個/);
            assert.match(view[1], /旧軸受 \[A\] 1個/); assert.match(view[1], /正規軸受 \[A\] 2個/);
            assert.match(view[2], /正規軸受 使用履歴 2件/); assert.equal(view[3].length, 3);
            assert.ok(view[3].some(row => row.includes('旧名で交換') && row.includes('登録名: 旧軸受')));
            assert.ok(view[3].some(row => row.includes('使用なし') && row.includes('集計対象外')));
        }
        assert.deepEqual(await run(() => {
            app.openEquipmentWorkspace('one');
            const section = document.querySelector('[data-equipment-section="parts"]');
            return [section.dataset.itemCount, ...[...section.querySelector('details').querySelectorAll('summary, p')].map(el => el.textContent.replace(/\s+/g, ' ').trim()).sort()];
        }), ['1', '旧軸受 A 1 個', '正規軸受 A 2 個', '正規軸受 A 3 個（登録名別の内訳）']);
    });

    await t.test('ranking cards and chart select the correct machine, model and recorded line for records without IDs', async () => {
        const sources = [['A搬送機', 'X', '1', '一番線交換'], ['A搬送機', 'X', '2', '二番線交換'],
            ['A搬送機', 'P', '1', '別型式調整'], ['B包装機', 'X', '1', '包装機点検']];
        const fault = { machineId: '', date: day, isSudden: true, isFirstTime: true, workTime: 10, workers: ['山本'], category: 'machine' };
        await seed({ history: [...sources.map(([machineName, machineModel, lineNo, errorContent], i) =>
            ({ ...fault, id: 'h' + i, machineName, machineModel, lineNo, errorContent })),
            ...['1', '2'].map(lineNo => ({ ...fault, id: 'known' + lineNo, machineId: 'm', lineNo, errorContent: '登録機の故障' }))] });
        await run(() => { app.switchView('ranking'); app.renderRanking(); });
        await page.waitFor('Boolean(Chart.getChart(document.querySelector("#ranking-freq-chart")))', 'failure ranking chart');
        const groups = await run(() => {
            const chart = Chart.getChart(document.getElementById('ranking-freq-chart'));
            const cards = [...document.querySelectorAll('[data-ranking-machine]')];
            const detail = () => [...document.querySelectorAll('#modal-content .workspace-row b')].map(el => el.textContent);
            return cards.map((card, index) => {
                if (card.dataset.rankingMachine) return [card.dataset.rankingMachine, chart.data.datasets[0].data[index]];
                card.click(); const rows = detail(); app.closeModal();
                chart.options.onClick(null, [{ index }]); const chartRows = detail(); app.closeModal();
                return [JSON.parse(card.dataset.rankingGroup), chart.data.datasets[0].data[index], rows, chartRows, chart.data.labels[index]];
            });
        });
        assert.deepEqual(groups[0], ['m', 2]);
        for (const [machineName, model, line, title] of sources) {
            const group = groups.find(([key]) => Array.isArray(key) && key.join('|') === [machineName, model, line].join('|'));
            assert.deepEqual(group?.slice(0, 4), [[machineName, model, line], 1, [day + '　' + title], [day + '　' + title]]);
        }
        assert.equal(new Set(groups.slice(1).map(group => group[4])).size, sources.length);
    });

    await t.test('duplicate department names leave the active records intact and only one concurrent creation succeeds', async () => {
        await seed({ history: [{ id: 'original', machineId: 'm', date: day, errorContent: '元の部署の記録' }] });
        const current = await run(async () => {
            const current = store.data.currentDepartmentId;
            await store.runAtomicSaveBatch(() => { store.data.departments.find(d => d.id === current).name = '設備保全'; });
            app.openDepartmentModal();
            const field = document.getElementById('new-dept-name');
            field.value = '　設備保全 '; document.getElementById('btn-create-dept').click();
            return [current, store.data.currentDepartmentId, store.data.departments.length, store.activeData.history[0].id,
                field.value, document.querySelector('.dept-switch-status').textContent];
        });
        assert.deepEqual(current, [current[0], current[0], 1, 'original', '　設備保全 ', '同じ名前の部署が既にあります。']);
        const origin = await run(() => {
            window.alert = () => {};
            document.getElementById('new-dept-name').value = ' 設備保全二課 ';
            document.getElementById('btn-create-dept').click();
            return performance.timeOrigin;
        });
        await page.waitFor('performance.timeOrigin !== ' + origin + ' && Boolean(window.app && window.store?.data)', 'created different department');
        assert.deepEqual(await run(id => [store.data.departments.find(d => d.id === store.data.currentDepartmentId).name,
            store.activeData.history.length, store.data.deptData[id].history[0].id], current[0]), ['設備保全二課', 0, 'original']);
        const saved = await run(async () => {
            const trySave = id => store.save({ departmentChange: { id, name: '同時作成' } });
            const results = await Promise.allSettled([trySave('parallel-a'), trySave('parallel-b')]);
            return results.map(r => r.status === 'fulfilled' ? '成功' : r.reason.message);
        });
        assert.deepEqual(saved, ['成功', '同じ名前の部署が既にあります。']);
        await reloadApp(page, 'only one of two concurrent departments persisted');
        assert.deepEqual(await run(id => [store.data.departments.map(d => d.name).sort(), store.data.currentDepartmentId, store.data.deptData[id].history[0].id], current[0]),
            [['設備保全', '設備保全二課', '同時作成'].sort(), 'parallel-a', 'original']);
    });
});

test('maintenance ledger: equipment-specific deletion, dashboard lines, skill repair, cost groups, renames and revision cleanup', { timeout: 150000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);
    const day = await run(() => app.getLocalDateString());
    const machines = [{ id: 0, name: '一号機', model: 'A', lineNo: '1' }, { id: 27, name: '二号機', model: 'B', lineNo: '2' }];
    const tasks = machines.map(machine => ({ id: 'shared', machineId: String(machine.id), content: machine.name + '給油', startDate: day, periodDays: 7 }));

    await t.test('deleting the second setting preserves the first and freezes only the second machine’s reports', async () => {
        const history = ['', 0, '27'].map((machineId, index) => ({ id: 'record' + index, machineId, date: day, taskId: 'shared' }));
        await seed({ machines, tasks, history, archivedMaintenanceTasks: [] });
        await run(async () => {
            app.openMachineModal('27');
            const confirm = window.confirm;
            try {
                window.confirm = () => true;
                document.querySelector('#f-tasks-container [data-task-action="delete"]').click();
                while (app._safeEditBusy) await new Promise(requestAnimationFrame);
                await app.saveModalData('machine');
            } finally { window.confirm = confirm; }
        });
        await reloadApp(page, 'scoped deletion and machine editor saved');
        assert.deepEqual(await run(day => [
            store.getTasks().map(t => t.content), store.activeData.tasks.map(t => [t.content, !!t.deleted]),
            store.activeData.history.map(h => h.taskContent || ''),
            app.isScheduledTaskOccurrenceDone(store.getTasks()[0], day, [store.activeData.history[0]], null)
        ], day), [['一号機給油'], [['一号機給油', false], ['二号機給油', true]], ['', '', '二号機給油'], false]);

        await seed({ machines, tasks, history: [], archivedMaintenanceTasks: ['shared'] });
        const archive = await run(async () => {
            app.openWorkerMaintenance(); app.setAdminManagementTab('archive');
            const rows = [...document.querySelectorAll('button[onclick*="app.hardDeleteMaintenanceTask"]')];
            const labels = rows.map(button => button.closest('tr').cells[0].textContent.trim());
            const confirm = app.requireDangerConfirm;
            try {
                app.requireDangerConfirm = () => true;
                rows.find(button => button.closest('tr').textContent.includes('二号機給油')).click();
                while (app._hardDeleteInProgress) await new Promise(requestAnimationFrame);
            } finally { app.requireDangerConfirm = confirm; }
            return labels;
        });
        assert.deepEqual(archive, ['一号機 / 一号機給油', '二号機 / 二号機給油']);
        await reloadApp(page, 'scoped permanent deletion preserves sibling archive');
        assert.deepEqual(await run(() => [store.getArchivedMaintenanceTaskEntries().map(e => e.task.content),
            store.activeData.tasks.map(t => !!t.scheduleCancelled)]), [['一号機給油'], [false, true]]);
    });

    await t.test('today’s line selector treats numeric and string machine IDs equally, including zero', async () => {
        await seed({ machines, tasks });
        const lines = await run(() => {
            app.switchView('dashboard');
            const select = value => {
                const filter = document.getElementById('today-filter-line');
                filter.value = value; filter.dispatchEvent(new Event('change', { bubbles: true }));
                return [...document.querySelectorAll('#today-scheduled-inspections .today-action-list button')].map(b => b.textContent);
            };
            return ['all', '2', '1', '__unset__'].map(select);
        });
        assert.equal(lines[0].length, 2); assert.equal(lines[1].length, 1); assert.ok(lines[1][0].includes('二号機 / 二号機給油'));
        assert.equal(lines[2].length, 1); assert.ok(lines[2][0].includes('一号機 / 一号機給油')); assert.deepEqual(lines[3], []);
    });

    await t.test('verified auto repair removes only orphan skill exclusions and keeps a numeric manual skill hidden', async () => {
        await seed({ manualSkills: [{ id: 7, label: '既存資格', machine: '試験機' }, { id: '07', label: '別資格', machine: '試験機' }],
            archivedTasks: ['7', '消失'], archivedMaintenanceTasks: [], archivedGuides: [] });
        const before = await run(async () => {
            const report = app.getBrokenDataReport();
            const dir = await navigator.storage.getDirectory();
            const file = await dir.getFileHandle('skill-repair-test.json', { create: true });
            const picker = window.showSaveFilePicker, confirm = app.requireDangerConfirm;
            try {
                window.showSaveFilePicker = async () => file; app.requireDangerConfirm = () => true;
                await app.cleanupBrokenDataReferences(); await store.waitForSaveQueueIdle();
            } finally { window.showSaveFilePicker = picker; app.requireDangerConfirm = confirm; }
            return [report.archivedTasks, (await file.getFile()).size > 0];
        });
        assert.deepEqual(before, [['消失'], true]);
        await reloadApp(page, 'skill exclusions after repair');
        assert.deepEqual(await run(async () => {
            const labels = () => app.getSkillMapData().allTaskEntries.map(([, item]) => item.label).sort();
            const before = [store.activeData.archivedTasks.slice(), app.getArchivedSkillLabel('7'), labels()];
            await store.runAtomicSaveBatch(() => store.toggleTaskArchive(7));
            return [before, labels()];
        }), [[['7'], '既存資格', ['別資格']], ['別資格', '既存資格'].sort()]);
    });

    await t.test('the cost table and bars separate recorded equipment, model and line, while registered IDs stay grouped', async () => {
        const source = [
            ['', '包装A', 'MA', '1', 150], ['', '包装A', 'MA', '1', 50], ['', '包装B', 'MB', '2', 500],
            ['', '包装A', 'MA', '2', 100], ['', '包装A', 'MB', '1', 70], ['m', '旧名称', 'X', '1', 10], ['m', '新名称', 'X', '2', 20]
        ];
        await seed({ history: source.map(([machineId, machineName, machineModel, lineNo, price], index) => ({
            id: 'cost' + index, machineId, machineName, machineModel, lineNo, machineCategory: '設備', date: day,
            isSudden: true, workTime: 0, replacedParts: [{ name: '交換材', count: 1, unit: '個', price }]
        })) });
        await run(() => { app.switchView('analysis'); app.setAnalysisMode('machines'); });
        await page.waitFor('Boolean(Chart.getChart("cost-ranking-chart"))', 'equipment cost chart');
        const totals = await run(() => {
            const chart = () => Chart.getChart('cost-ranking-chart');
            const all = chart().data.datasets[0].data.slice();
            chart().options.onClick(null, [{ index: 0 }]);
            const rows = [...document.querySelectorAll('#analysis-container tbody tr')].map(row => [
                row.cells[0].children[0].textContent, row.cells[0].children[1].textContent, Number(row.cells[2].textContent.replace(/[^\d]/g, ''))
            ]);
            return [all, rows, chart().data.labels, chart().data.datasets[0].data];
        });
        const rows = [['包装B', 'MB / 2号ライン', 500], ['包装A', 'MA / 1号ライン', 200], ['包装A', 'MA / 2号ライン', 100],
            ['包装A', 'MB / 1号ライン', 70], ['試験機', 'X1', 30]];
        assert.deepEqual(totals, [[900], rows, rows.map(r => r.slice(0, 2)), rows.map(r => r[2])]);
    });

    await t.test('a rejected department rename cannot leak into a queued memo save and the same button retries the typed name', async () => {
        await seed({});
        const result = await run(async () => {
            const id = store.data.currentDepartmentId;
            await store.runAtomicSaveBatch(() => { store.data.departments.find(d => d.id === id).name = '元部署'; });
            app.updateDepartmentUI(); app.openDepartmentModal();
            const button = document.querySelector('.dept-rename-btn'), status = document.querySelector('.dept-switch-status');
            const write = store.writeSaveSnapshot, prompt = window.prompt;
            let entered, release;
            const writing = new Promise(resolve => { entered = resolve; }), gate = new Promise(resolve => { release = resolve; });
            const defaults = [], stored = [];
            const nameOf = data => data.departments.find(d => d.id === id).name;
            try {
                window.prompt = (_, name) => { defaults.push(name); return '新部署'; };
                store.writeSaveSnapshot = async (snapshot, backend) => {
                    if (nameOf(snapshot) === '新部署') { entered(); await gate; throw new Error('試験用の保存失敗'); }
                    await write.call(store, snapshot, backend); stored.push(nameOf(snapshot));
                };
                button.click(); await writing;
                const pending = [nameOf(store.data), button.closest('fieldset').disabled];
                (store.activeData.memos ||= {})[app.getLocalDateString()] = '独立したメモ';
                const memoSaved = store.save();
                release(); await memoSaved;
                while (app._modalSaveInProgress) await new Promise(requestAnimationFrame);
                const failed = [nameOf(store.data), document.getElementById('current-dept-display').textContent, status.textContent.includes('再試行'), button.closest('fieldset').disabled];
                store.writeSaveSnapshot = write;
                button.click();
                while (app._modalSaveInProgress) await new Promise(requestAnimationFrame);
                return [pending, failed, stored, defaults, nameOf(store.data)];
            } finally { release(); window.prompt = prompt; store.writeSaveSnapshot = write; }
        });
        assert.deepEqual(result, [['元部署', true], ['元部署', '元部署', true, false], ['元部署'], ['元部署', '新部署'], '新部署']);
        await reloadApp(page, 'retried department rename and queued memo');
        assert.deepEqual(await run(day => [document.getElementById('current-dept-display').textContent, store.activeData.memos[day]], day), ['新部署', '独立したメモ']);
    });

    await t.test('guide revision cleanup and its log roll back together, then retry once from the open review', async () => {
        const versions = ['v1.0', 'v2.0'].map(version => ({ version, text: version }));
        await seed({ history: [{ id: 'guide', machineId: 'm', date: day, isManualGuide: true,
            guide: { title: '始業手順', version: 'v3.0', text: '現行', revisions: versions } }], systemActivityLogs: [] });
        const result = await run(async () => {
            app.openStorageGuideRevisionCleanupReview(1);
            const button = document.querySelector('button[onclick*="applyStorageGuideRevisionCleanup"]');
            const confirm = window.confirm, write = store.writeSaveSnapshot, toast = app.showToast;
            const notices = [];
            const versions = () => store.activeData.history[0].guide.revisions.map(r => r.version);
            const logs = () => store.activeData.systemActivityLogs.filter(l => l.title === '手順書の版履歴を整理');
            let release, entered;
            const writing = new Promise(resolve => { entered = resolve; }), gate = new Promise(resolve => { release = resolve; });
            try {
                window.confirm = () => true;
                app.showToast = (msg, type) => { if (type === 'success' && msg.includes('整理しました')) notices.push(msg); };
                store.writeSaveSnapshot = async () => { throw new Error('試験用の保存失敗'); };
                button.click(); while (app._safeEditBusy) await new Promise(requestAnimationFrame);
                const failed = [versions(), logs().length, notices.length, button.isConnected && !button.disabled, !!document.querySelector('#modal-content [role=alert]')];
                store.writeSaveSnapshot = async (...args) => { entered(); await gate; return write.apply(store, args); };
                button.click(); button.click(); await writing;
                const pending = [button.isConnected && button.disabled, notices.length];
                release(); while (app._safeEditBusy) await new Promise(requestAnimationFrame);
                return [failed, pending, versions(), logs().map(l => l.detail), notices];
            } finally { release(); window.confirm = confirm; store.writeSaveSnapshot = write; app.showToast = toast; }
        });
        assert.deepEqual(result, [[['v1.0', 'v2.0'], 0, 0, true, true], [true, 0], ['v2.0'],
            ['現在の手順書と直近1版を残し、古い版履歴1版・画像0件を整理しました。'], ['古い版履歴1版を整理しました']]);
        await reloadApp(page, 'revision cleanup and log persisted together');
        assert.deepEqual(await run(() => [store.activeData.history[0].guide.revisions.map(r => r.version),
            store.activeData.systemActivityLogs.filter(log => log.title === '手順書の版履歴を整理').length]), [['v2.0'], 1]);
    });
});

test('maintenance ledger: scoped history undo, CSV time and type, durable archiving, task marks and guide authors', { timeout: 120000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);
    const day = await run(() => app.getLocalDateString());
    const machines = ['a', 'b'].map((id, i) => ({ id, name: ['甲機', '乙機'][i], model: 'R', lineNo: String(i + 1) }));
    const upload = csv => run(async csv => {
        app.openHistoryImportModal();
        const files = new DataTransfer();
        files.items.add(new File([csv], '履歴.csv', { type: 'text/csv' }));
        document.getElementById('hist-csv-upload').files = files.files;
        const confirm = window.confirm;
        try { window.confirm = () => true; await app.processHistoryImportCSV(); }
        finally { window.confirm = confirm; }
        await new Promise(requestAnimationFrame);
    }, csv);

    await t.test('undo of a legacy completion preserves the other week of the same equipment', async () => {
        await seed({ machines, tasks: [
            { id: 'same', machineId: 'a', content: '甲の単発', startDate: '2026-12-01', periodDays: 0 },
            { id: 'same', machineId: 'b', content: '乙の週次', startDate: '2026-12-01', periodDays: 7 }
        ], history: [
            { id: 'w1', machineId: 'b', taskId: 'same', date: '2026-12-01', scheduledDate: '2026-12-01', taskContent: '第1週点検' },
            { id: 'w2', machineId: 'b', taskId: 'same', date: '2026-12-08', taskContent: '第2週点検' }
        ] });
        await run(async () => {
            const confirm = window.confirm;
            try { window.confirm = () => true; await app.deleteHistoryEntry('w2'); }
            finally { window.confirm = confirm; }
            document.querySelector('.history-delete-undo-toast button').click();
        });
        await page.waitFor("store.activeData.history.some(h => h.id === 'w2')", 'second week restored');
        const rows = await run(async () => {
            await store.waitForSaveQueueIdle();
            const saved = (await store.readIndexedDbCandidate()).data.deptData[store.data.currentDepartmentId];
            return saved.history.map(h => [h.id, app.getHistoryScheduledDate(h, app.findScheduledTask(h.taskId, h.machineId))]);
        });
        assert.deepEqual(rows, [['w1', '2026-12-01'], ['w2', '2026-12-08']]);

        await seed({ machines, tasks: [{ id: 'once', machineId: 'b', content: '給油', startDate: day, periodDays: 0 }],
            history: [{ id: 'old', taskId: 'once', taskContent: '乙機での給油', date: day }] });
        await run(async day => {
            const confirm = window.confirm;
            try { window.confirm = () => true; await app.deleteHistoryEntry('old'); }
            finally { window.confirm = confirm; }
            await store.runAtomicSaveBatch(() => {
                store.activeData.tasks[0].machineId = 'a';
                store.activeData.history.push({ id: 'other', machineId: 'a', taskId: 'once', taskContent: '甲機での給油', date: day, scheduledDate: day });
            });
            document.querySelector('.history-delete-undo-toast button').click();
        }, day);
        await page.waitFor("store.activeData.history.some(h => h.id === 'old')", 'original owner restored');
        assert.deepEqual(await run(() => store.activeData.history.map(h => [h.id, h.machineId])), [['old','b'], ['other','a']]);
    });

    await t.test('clock-only CSV corrections keep manual minutes and recompute automatic minutes', async () => {
        await seed({});
        await upload('日付,機械名,型式,作業内容,作業時間,開始時刻,終了時刻\n' +
            [15, 0, 60].map(n => `2026-12-05,試験機,X1,記録${n},${n},09:00,10:00`).join('\n'));
        const csv = await run(() => '日付,機械名,型式,作業内容,履歴の部署ID,履歴ID,終了時刻\n' +
            store.activeData.history.map(h => [h.date,'試験機','X1',h.errorContent,store.data.currentDepartmentId,h.id,'10:10'].join(',')).join('\n'));
        await upload(csv);
        const after = await run(async () => {
            const dialog = document.querySelector('.history-import-review[open]');
            const count = dialog.querySelectorAll('[data-import-control="include"]').length;
            for (let i = 0; i < count; i++) {
                const include = dialog.querySelectorAll('[data-import-control="include"]')[i];
                if (!include.checked) include.click();
            }
            await dialog.querySelector('#history-import-review-save').onclick();
            const saved = (await store.readIndexedDbCandidate()).data.deptData[store.data.currentDepartmentId];
            return saved.history.map(h => [h.errorContent, h.workTime, h.workTimeManualOverride, h.endTime]).sort();
        });
        assert.deepEqual(after, [['記録0',0,true,'10:10'], ['記録15',15,true,'10:10'], ['記録60',70,false,'10:10']]);
    });

    await t.test('manual and automatic archiving preserve the board and log during failed saves and can retry', async () => {
        for (const automatic of [false, true]) {
            await run(() => app.switchView('history'));
            const completedAt = new Date(Date.now() - (automatic ? 8 : 0) * 86400000).toISOString();
            const ids = automatic ? [0, 2] : [0];
            await seed({ localTodoLogs: [], memos: {}, localTodos: ids.map(id => ({
                id, title: '確認' + id, status: 'done', done: true, archived: false, createdAt: completedAt, completedAt
            })) });
            const state = await run(async automatic => {
                await store.waitForSaveQueueIdle();
                const department = store.data.currentDepartmentId, write = store.writeSaveSnapshot;
                const board = () => [...document.querySelectorAll('#kt-list-done .kt-task-card')];
                const summary = d => [d.localTodos.filter(t => t.archived).length, d.localTodoLogs.length];
                const saved = async () => (await store.readIndexedDbCandidate()).data.deptData[department];
                let writing, release, attempts = 0;
                const started = new Promise(resolve => writing = resolve);
                const gate = new Promise(resolve => release = resolve);
                try {
                    store.writeSaveSnapshot = async function(snapshot, backend) {
                        if (snapshot.deptData[department].localTodos.some(t => t.archived)) {
                            attempts++; writing(); await gate; throw Error('試験用の保存失敗');
                        }
                        return write.call(store, snapshot, backend);
                    };
                    app.switchView('todos');
                    app.changeKanbanTodoWorker('__all__');
                    if (!automatic) board()[0].querySelector('.kt-card-archive').click();
                    await started;
                    app.renderKanbanLocalTodos();
                    const pending = [board().length, ...summary(store.activeData)];
                    store.activeData.memos['2026-12-05'] = '別件のメモ';
                    const memo = store.save();
                    release(); await memo;
                    const db = await saved();
                    const failed = [attempts, board().length, ...summary(db), db.memos['2026-12-05'], !!document.querySelector('.kt-archive-retry')];
                    store.writeSaveSnapshot = write;
                    document.querySelector('.kt-archive-retry').click();
                    await store.waitForSaveQueueIdle();
                    return { pending, failed, retried: [board().length, ...summary(await saved())] };
                } finally { release(); store.writeSaveSnapshot = write; }
            }, automatic);
            assert.deepEqual(state, { pending: [ids.length,0,0], failed: [1,ids.length,0,0,'別件のメモ',true], retried: [0,ids.length,1] });
        }
    });

    await t.test('task read marks follow the machine and migrate only legacy marks with one owner', async () => {
        const tasks = [['a','shared:1','甲'],['b','shared:1','乙'],['a',0,'丙']].map(([machineId, id, suffix]) =>
            ({ id, machineId, content: '始業点検' + suffix, startDate: day, periodDays: 0 }));
        await seed({ machines, tasks });
        const read = () => run(async () => {
            await Promise.all([maintenanceLazyFeatures.loadNotebook(), maintenanceLazyFeatures.loadPhotos()]);
            await app.openShiftNotebookSearchResults('始業点検');
            return Object.fromEntries([...document.querySelectorAll('[data-search-type=task]')].map(el =>
                [el.dataset.searchTitle, !el.querySelector('.unified-search-opened-badge').classList.contains('hidden')]));
        });
        await run(day => localStorage.setItem('unified_search_opened_keys:' + store.data.currentDepartmentId,
            JSON.stringify(['task:0:' + day, 'task:shared:1:' + day])), day);
        assert.deepEqual(await read(), { '始業点検甲':false, '始業点検乙':false, '始業点検丙':true });
        const form = await run(() => {
            document.querySelector('[data-search-title="始業点検乙"] .notebook-search-open').click();
            return document.getElementById('modal-title').textContent;
        });
        assert.equal(form, 'メンテナンス完了報告');
        await reloadApp(page, 'scoped read mark');
        await page.waitFor("store.activeData.tasks.some(t => t.id === 'shared:1')", 'equipment restored after reload');
        assert.deepEqual(await read(), { '始業点検甲':false, '始業点検乙':true, '始業点検丙':true });
    });

    await t.test('CSV accepts full-width integer and decimal durations while retaining original invalid input', async () => {
        await seed({});
        const header = '日付,機械名,型式,作業内容,作業時間\n';
        await upload(header + ['３０','０．５','0',''].map((n,i) => `2026-12-05,試験機,X1,確認${i},${n}`).join('\n'));
        assert.deepEqual(await run(() => store.activeData.history.map(h => [h.errorContent,h.workTime]).sort()),
            [['確認0',30],['確認1',0.5],['確認2',0],['確認3',null]]);
        await upload(header + '2026-12-05,試験機,X1,無効,３０分');
        assert.match(await run(() => document.querySelector('.history-import-review[open]').textContent), /３０分/);
        await run(() => document.querySelector('.history-import-review[open]').close());
    });

    await t.test('single maintenance from the CSV builder imports with the same classification as the templates', async () => {
        await seed({});
        const output = await run(() => {
            app.openHistoryCsvBuilder();
            const field = key => document.querySelector('#history-csv-builder-body [data-field="' + key + '"]');
            for (const [k,v] of Object.entries({ date: '2026-12-05', machine:'試験機', model:'X1', type:'単発', content:'臨時の注油' })) field(k).value = v;
            const download = app.downloadCSV;
            let csv;
            try { app.downloadCSV = (_, text) => csv = text; app.downloadHistoryCsvBuilder(); } finally { app.downloadCSV = download; }
            return [csv, field('type').value, app.getHistoryImportCsvHeaders()[4]];
        });
        assert.equal(output[1], '単発');
        assert.match(output[2], /定期\/単発\/ドカ停/);
        const excel = await run(async () => {
            app.openHistoryImportModal();
            const link = document.querySelector('.history-import-template-actions a[download]');
            const bytes = await (await fetch(link.href)).arrayBuffer();
            const files = new DataTransfer();
            files.items.add(new File([bytes], '履歴テンプレート.xlsx'));
            document.getElementById('hist-csv-upload').files = files.files;
            const { indexMap } = await app.prepareHistoryImportFile();
            const zip = await app.readXlsxZipEntries(bytes);
            const xml = name => new DOMParser().parseFromString(new TextDecoder().decode(zip[name]), 'application/xml');
            const sheet = xml('xl/worksheets/sheet1.xml'), strings = xml('xl/sharedStrings.xml').getElementsByTagName('si');
            const headerIndex = sheet.querySelector('c[r="E27"] v').textContent;
            const rule = sheet.querySelector('dataValidation[sqref="E28:E500"] formula1').textContent;
            return [strings[Number(headerIndex)].textContent, rule, [indexMap.date, indexMap.machine, indexMap.content, indexMap.type]];
        });
        assert.deepEqual(excel, [output[2], '"突発,非生産停止,定期,単発,ドカ停"', [0, 2, 6, 4]]);
        await upload(output[0]);
        assert.deepEqual(await run(() => store.activeData.history.map(h => [app.getHistoryDisplayText(h),app.getHistoryTypeInfo(h).label])), [['臨時の注油','単発']]);
    });

    await t.test('author-only and combined guide searches work in the guide list and unified search', async () => {
        await seed({ history: ['小野寺','佐藤'].map((author,i) => ({
            id:'guide' + i, machineId:'m', date:day, isManualGuide:true, errorContent:'保全手順' + i,
            guide:{ title:'注油手順' + i, text:'グリスを補給', author, tags:[] }
        })) });
        const result = await run(() => {
            app.switchView('guides');
            const input = document.getElementById('global-search');
            const search = term => {
                input.value = term; app.renderGuides();
                const cards = [...document.querySelectorAll('#guides-container h4')].map(h => h.textContent);
                const guides = app.collectUnifiedSearchResults(term, 'all').filter(r => r.type === 'guide');
                return [cards, guides.map(r => r.title), guides[0].matchLabels.includes('作成者')];
            };
            return [search('小野寺'),search('小野寺 注油')];
        });
        assert.deepEqual(result[0], [['注油手順0'],['注油手順0'],true]);
        assert.deepEqual(result[1].slice(0, 2), [['注油手順0'],['注油手順0']]);
    });
});

test('maintenance ledger: equipment skill ratings, durable board moves, filtered minutes, linked CSV dates, sample costs and part history owners', { timeout: 150000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);
    const day = await run(() => app.getLocalDateString());
    const machines = [{ id: 'a', name: '包装機A', model: 'MX', category: '搬送', lineNo: '1' },
        { id: 'b', name: '包装機B', model: 'MX', category: '搬送', lineNo: '2' }];
    const tasks = machines.map((m, i) => ({ id: 'shared', machineId: m.id, content: i ? 'シール確認' : 'ベルト確認',
        startDate: i ? '2026-12-07' : '2026-12-01', periodDays: 0 }));
    const planned = tasks.map((task, i) => ({ id: 'r' + i, machineId: task.machineId, taskId: task.id,
        taskContent: task.content, date: i ? '2026-12-08' : '2026-12-02', isSingleMaintenance: true,
        isFirstTime: true, isSudden: false, workers: ['佐藤'], replacedParts: [] }));

    await t.test('renaming two machines’ plans retains their distinct ratings and supporting records after reload', async () => {
        await seed({ machines, tasks, history: planned, skillEvaluations: { '佐藤': { 'a__ベルト確認': '○', 'b__シール確認': '△' } } });
        await run(async () => {
            for (const [id, name] of [['a', 'ベルト点検'], ['b', 'シール点検']]) {
                await app.openMachineModal(id);
                document.querySelector('#f-tasks-container .t-content').value = name;
                await app.saveModalData('machine');
            }
        });
        await reloadApp(page, 'equipment-specific skill ratings');
        const entries = await run(() => {
            const skills = app.getSkillMapData();
            return skills.allTaskEntries.map(([key, info]) => [
                info.machine, info.label, skills.getEffectiveVal('佐藤', key), skills.recordsBySkill.get(key).map(h => h.id)
            ]).sort((a, b) => a[0].localeCompare(b[0]));
        });
        assert.deepEqual(entries, [['包装機A', 'ベルト点検', '○', ['r0']], ['包装機B', 'シール点検', '△', ['r1']]]);
    });

    await t.test('a failed board move stays pending on the board and notebook, and retries with the original comment', async () => {
        await seed({ localTodoWorkers: [{ id: 'sato', name: '佐藤' }], localTodoLogs: [], memos: {},
            localTodos: [{ id: 'job', title: 'ベルトの増締め', status: 'todo', isRequest: true, assignedTo: ['sato'],
                requestedBy: 'tanaka', shiftRequestSource: { dateStr: day, shift: 'early', rowId: 'row' } }],
            shiftNotebooks: { [day]: { early: { members: ['佐藤'], rows: [{ id: 'row', group: '未設定', text: '引き継ぎ', html: '引き継ぎ' }] }, sharedRows: [] } } });
        const result = await run(async day => {
            app.switchView('todos');
            app.changeKanbanTodoWorker('sato');
            await app.openShiftNotebookModal(day, 'early');
            await store.waitForSaveQueueIdle();
            const write = store.writeSaveSnapshot, prompt = window.prompt;
            const department = store.data.currentDepartmentId;
            const boardState = () => [store.activeData.localTodos[0].status, !!document.querySelector('#kt-list-done [data-todo-id="job"]'),
                !!document.querySelector('[data-shift-row-id="row"] .shift-note-text .shift-todo-feedback.done')];
            let entered, release, prompts = 0;
            const writing = new Promise(resolve => { entered = resolve; }), gate = new Promise(resolve => { release = resolve; });
            try {
                window.prompt = () => { prompts++; return '増締め完了'; };
                store.writeSaveSnapshot = async (snapshot, backend) => {
                    if (snapshot.deptData[department].localTodos[0].status === 'done') {
                        entered(); await gate; throw new Error('容量不足のテスト');
                    }
                    return write.call(store, snapshot, backend);
                };
                const move = app.dropKanbanTodo({ preventDefault() {}, dataTransfer: { getData: () => 'job' } }, 'done');
                await writing;
                await app.renderKanbanLocalTodos();
                const pending = boardState();
                store.activeData.memos[day] = '別件のメモ';
                const memoSaved = store.save();
                release(); await memoSaved; const first = await move;
                const saved = (await store.readIndexedDbCandidate()).data.deptData[department];
                const afterFailure = [first, ...boardState(), saved.localTodos[0].status, saved.localTodoLogs.length,
                    saved.shiftNotebooks[day].early.rows[0].html.includes('増締め完了'), saved.memos[day]];
                return [pending, afterFailure, !!document.querySelector('#kt-list-todo .kt-move-retry'), prompts];
            } finally { release(); store.writeSaveSnapshot = write; window.prompt = prompt; }
        }, day);
        assert.deepEqual(result, [['todo', false, false], [false, 'todo', false, false, 'todo', 0, false, '別件のメモ'], true, 1]);
        await reloadApp(page, 'uncommitted move and retry comment');
        const retry = await run(async day => {
            await Promise.all([maintenanceLazyFeatures.loadNotebook(), maintenanceLazyFeatures.loadPhotos()]);
            app.switchView('todos'); app.changeKanbanTodoWorker('sato');
            await app.openShiftNotebookModal(day, 'early');
            const prompt = window.prompt; let prompts = 0;
            try {
                window.prompt = () => { prompts++; return null; };
                document.querySelector('#kt-list-todo .kt-move-retry').click();
                while (!document.querySelector('#kt-list-done [data-todo-id="job"]')) await new Promise(requestAnimationFrame);
                return [store.activeData.localTodos[0].status, !!document.querySelector('[data-shift-row-id="row"] .shift-note-text .shift-todo-feedback.done'), prompts];
            } finally { window.prompt = prompt; }
        }, day);
        assert.deepEqual(retry, ['done', true, 0]);
        await reloadApp(page, 'retried board move and notebook');
        const saved = await run(day => {
            const d = store.activeData, row = document.createElement('div');
            row.innerHTML = d.shiftNotebooks[day].early.rows[0].html;
            return [d.localTodos[0].completionComment, row.querySelectorAll('.shift-todo-feedback.done').length,
                row.textContent.includes('増締め完了'), d.localTodoLogs.filter(log => log.text.includes('処理済へ移動')).length];
        }, day);
        assert.deepEqual(saved, ['増締め完了', 1, true, 1]);
    });

    await t.test('the worker graph, table, evidence and CSV agree on the selected response type', async () => {
        await seed({ history: [{ id: 'p', machineId: 'm', date: day, taskContent: '定期点検', isSudden: false, workTime: 40, workers: ['佐藤'] },
            { id: 's', machineId: 'm', date: day, errorContent: '詰まり解消', isSudden: true, workTime: 10, workers: ['佐藤'] }] });
        const result = await run(() => {
            app.switchView('worktime');
            document.getElementById('worktime-filter-period').value = 'this_month';
            app.saveWorkTimePeriodSelection(); app.setWorkTimeGroup('worker'); app.renderWorkTime();
            const chart = app._trendChart;
            chart.options.plugins.legend.onClick(null, chart.legend.legendItems.find(item => item.text === '突発対応'));
            const trend = app._trendChart.data.datasets.map(item => item.data.reduce((sum, minutes) => sum + minutes, 0));
            const total = () => document.querySelector('#worktime-container tbody tr td:nth-child(2) button');
            const download = app.downloadCSV; let csv;
            try { app.downloadCSV = (_, text) => { csv = app.parseCSV(text)[1][1]; }; app.exportWorkTimeAsCSV(); }
            finally { app.downloadCSV = download; }
            const table = total().textContent;
            total().click();
            const evidence = [...document.querySelectorAll('#modal-content .workspace-row b')].map(n => n.textContent);
            app.closeModal(); app.workTimeDrillDownCategory = null; app.renderWorkTime();
            return [trend, table, csv, evidence, total().textContent];
        });
        assert.deepEqual(result, [[10], '10', '10', [day + '　詰まり解消'], '50']);
    });

    await t.test('CSV uses the matching machine for legacy planned dates and keeps an ambiguous date blank', async () => {
        await seed({ machines, tasks, history: [...planned, { ...planned[0], id: 'ambiguous', machineId: '' },
            { ...planned[0], id: 'explicit', scheduledDate: '2026-11-30' }] });
        const dates = await run(() => {
            app.switchView('history');
            document.getElementById('hist-filter-period').value = 'all';
            app.renderHistory('');
            const download = app.downloadCSV; let rows;
            try { app.downloadCSV = (_, text) => { rows = app.parseCSV(text).slice(1); }; app.exportHistoryAsCSV(); }
            finally { app.downloadCSV = download; }
            return Object.fromEntries(rows.map(r => [r.at(-1), r[16]]));
        });
        assert.deepEqual(dates, { r0: '2026-12-01', r1: '2026-12-07', ambiguous: '', explicit: '2026-11-30' });
    });

    await t.test('the unchanged downloadable sample imports oil as 50 grams costing 400 yen', async () => {
        await seed({});
        const entries = await run(async () => {
            const download = app.downloadCSV, confirm = window.confirm; let csv;
            try {
                app.downloadCSV = (_, text) => { csv = text; };
                app.downloadHistoryImportTemplate(); app.openHistoryImportModal();
                const transfer = new DataTransfer(); transfer.items.add(new File([csv], '見本.csv', { type: 'text/csv' }));
                document.getElementById('hist-csv-upload').files = transfer.files;
                window.confirm = () => true; await app.processHistoryImportCSV();
                return store.activeData.history.map(h => {
                    const p = h.replacedParts[0];
                    return [p.name, p.count, p.unit, p.price, app.calculateHistoryPartCost(h)];
                });
            } finally { app.downloadCSV = download; window.confirm = confirm; }
        });
        assert.deepEqual(entries, [['ベルト', 1, '個', 1200, 1200], ['オイル', 50, 'g', 8, 400]]);
    });

    await t.test('same-model part details name each inferred owner and exclude ambiguous reports', async () => {
        const allMachines = [...machines, { ...machines[1], id: 0, name: '包装機C' }];
        const allTasks = [...tasks, { ...tasks[1], id: 'only-b' }, { ...tasks[0], id: 0, machineId: '0' }];
        const history = ['only-b', 'shared', 0].map((taskId, i) => ({ id: 'h' + i, taskId, date: day,
            taskContent: 'フィルター交換', replacedParts: [{ name: 'フィルター', count: 1, unit: '個' }] }));
        await seed({ machines: allMachines, tasks: allTasks, history });
        const names = await run(() => {
            app.openMachineModal('a');
            document.querySelector('.machine-used-part-card.reference').click();
            return [...document.querySelectorAll('.machine-part-history-top span:nth-child(2)')].map(n => n.textContent).sort();
        });
        assert.deepEqual(names, ['包装機B [MX]', '包装機C [MX]']);
    });
});

test('guide photos: print masks, rotation, stable references and filtered selection', { timeout: 120000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);
    await page.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    const install = () => run(async () => {
        await maintenanceLazyFeatures.loadPhotoEffects();
        const fixture = window.guideCheck = {};
        fixture.wait = async check => {
            for (let i = 0; i < 200; i++) {
                if (check()) return;
                await new Promise(resolve => setTimeout(resolve, 20));
            }
            throw new Error('Guide photo operation did not finish');
        };
        fixture.image = (color = 'white', stripes = false) => {
            const canvas = document.createElement('canvas');
            canvas.width = 320; canvas.height = 160;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = color; ctx.fillRect(0, 0, 320, 160);
            if (stripes) {
                ctx.fillStyle = '#181818';
                for (let x = 0; x < 320; x += 8) ctx.fillRect(x, 0, 4, 160);
            }
            return canvas.toDataURL();
        };
        fixture.print = async id => {
            const previous = window.open;
            let html = '';
            try {
                window.open = () => ({ document: { write: value => { html += value; }, close() {} }, close() {} });
                await app.printGuide(id);
            } finally { window.open = previous; }
            return new DOMParser().parseFromString(html, 'text/html');
        };
        fixture.changeCount = async (src, marked, x, y, width = 9, height = 9) => {
            const images = await Promise.all([src, marked].map(value => app.loadPhotoManagerImage(value)));
            const canvas = document.createElement('canvas');
            canvas.width = images[0].naturalWidth; canvas.height = images[0].naturalHeight;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            const sample = images.map(img => {
                ctx.drawImage(img, 0, 0);
                return ctx.getImageData(Math.round(canvas.width * x / 100) - width, Math.round(canvas.height * y / 100) - height, width * 2, height * 2).data;
            });
            let changed = 0;
            for (let i = 0; i < sample[0].length; i += 4) if (Math.abs(sample[0][i] - sample[1][i]) > 16) changed++;
            return changed;
        };
        fixture.record = (id, guide) => ({ id, isManualGuide: true, machineId: 'COMMON', date: app.getLocalDateString(), guide });
    });
    await seed({ photoManagerLibrary: [], photoManagerTrash: [], photoManagerOverlays: {}, photoManagerEditorGlobals: {}, shiftNotebooks: {} });
    await install();

    await t.test('a mosaic saved through the photo manager reaches inline and trailing print images only for its own attachment', async () => {
        await run(async () => {
            const f = guideCheck, src = f.image('white', true);
            await store.runAtomicSaveBatch(() => {
                store.activeData.history = ['masked', 'other'].map(id => f.record(id, { title: id, text: '手順 [[写真1]]', photos: [src, src] }));
            });
            app.switchView('photos'); app.renderPhotoManager();
            const id = app.buildPhotoManagerId(['guide', 'masked', 0], src);
            document.querySelector(`.photo-manager-card[data-photo-id="${id}"] button[aria-label="編集"]`).click();
            await f.wait(() => document.querySelector('#shift-photo-compare-overlay .shift-photo-compare-image-wrap'));
            const wrap = document.querySelector('#shift-photo-compare-overlay .shift-photo-compare-image-wrap');
            await wrap.querySelector('img').decode();
            const frame = app.getShiftPhotoCompareDisplayImageRect(wrap);
            const layer = document.querySelector('#shift-photo-compare-overlay .shift-photo-compare-global-layer');
            const bounds = layer.getBoundingClientRect();
            layer.insertAdjacentHTML('beforeend', app.getShiftPhotoCompareMarkHtml({ mode: 'mosaic', size: 43,
                x: 100 * (frame.left + frame.width / 2 - bounds.left) / bounds.width,
                y: 100 * (frame.top + frame.height / 2 - bounds.top) / bounds.height }));
            app.syncShiftPhotoCompareGlobalMarks(layer);
            await app.saveShiftPhotoCompare(); await app.closeShiftPhotoCompare(); await store.waitForSaveQueueIdle();
        });
        await reloadApp(page, 'saved guide mask');
        await install();
        const result = await run(async () => {
            const f = guideCheck, guide = store.activeData.history[0].guide, src = guide.photos[0];
            document.getElementById('photo-manager-export-mode').value = 'withMarks';
            const item = app.collectPhotoManagerItems().find(item => item.id === app.buildPhotoManagerId(['guide', 'masked', 0], src));
            const marked = await app.getPhotoManagerDownloadSrc(item);
            const first = await f.print('masked'), other = await f.print('other');
            const inline = first.querySelector('.content img').getAttribute('src');
            await store.runAtomicSaveBatch(() => { guide.text = '添付参照'; });
            const rest = [...(await f.print('masked')).querySelectorAll('.guide-photo-rest img')].map(img => img.getAttribute('src'));
            app.switchView('guides'); app.renderGuides();
            const cover = document.querySelector('[data-guide-marked-cover]');
            cover.scrollIntoView();
            await f.wait(() => cover.getAttribute('src'));
            const renderer = app.renderPhotoManagerImageWithMarks;
            let failed;
            try {
                app.renderPhotoManagerImageWithMarks = async () => { throw new Error('canvas unavailable'); };
                failed = !(await f.print('masked')).body.querySelector('img');
            } finally { app.renderPhotoManagerImageWithMarks = renderer; }
            const coverMatches = cover.src === marked;
            await app.openGuideModal('masked');
            await f.wait(() => document.querySelector('#g-photo-previews .rotate-btn'));
            document.querySelector('#g-photo-previews .rotate-btn').click();
            await f.wait(() => app.findPhotoManagerItem(item.id).src !== src);
            await store.waitForSaveQueueIdle(); app.closeModal();
            const footprint = async () => {
                const current = app.findPhotoManagerItem(item.id);
                return f.changeCount(current.src, await app.getPhotoManagerDownloadSrc(current), 50, 50, 25, 25);
            };
            const rotatedMask = await footprint();
            await app.openPhotoManagerEditor(item.id);
            const image = document.querySelector('#shift-photo-compare-overlay .shift-photo-compare-image-wrap > img');
            await image.decode();
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
            await app.closeShiftPhotoCompare(); await store.waitForSaveQueueIdle();
            const reopenedMask = await footprint();
            return [await f.changeCount(src, marked, 50, 50), inline === marked, first.querySelector('.guide-photo-rest img').getAttribute('src') === src,
                [...other.images].every(img => img.getAttribute('src') === src), rest[0] === marked && rest[1] === src, coverMatches, failed,
                rotatedMask > 100 && Math.abs(rotatedMask - reopenedMask) < 15];
        });
        assert.ok(result[0] > 80);
        assert.deepEqual(result.slice(1), [true, true, true, true, true, true, true]);
    });

    await t.test('clockwise rotation keeps native and photo-manager annotations aligned on a rectangular image through four turns and a failed save', async () => {
        const result = await run(async () => {
            const f = guideCheck, src = f.image('white', true);
            const mark = { mode: 'mosaic', size: 32, x: 25, y: 25, imageX: 25, imageY: 25, imageDisplayWidth: 320, stretch: 1.3,
                animationEndX: 40, animationEndY: 30, animationEndImageX: 40, animationEndImageY: 30, animationEndAngle: 45 };
            const path = { mode: 'freehand', size: 25, points: [{ x: 5, y: 88 }, { x: 17, y: 92 }], color: '#e5263c' };
            const id = app.buildPhotoManagerId(['guide', 'rotation', 0], src);
            await store.runAtomicSaveBatch(() => {
                store.activeData.history = [f.record('rotation', { title: '回転', text: '[[写真1]]', photos: [{ src, marks: [mark, path], printSize: 64 }] })];
                store.activeData.photoManagerEditorGlobals[id] = [{ mode: 'mosaic', x: 65, y: 65, size: 32, wrapWidth: 400, wrapHeight: 200,
                    photoFrames: [{ index: 0, x: 0.1, y: 0.1, width: 0.8, height: 0.8 }] }];
            });
            await app.openGuideModal('rotation');
            const live = () => store.activeData.history[0].guide.photos[0];
            const click = () => document.querySelector('#g-photo-previews .rotate-btn').click();
            await f.wait(() => document.querySelector('#g-photo-previews .rotate-btn'));
            const write = store.writeSaveSnapshot;
            try {
                store.writeSaveSnapshot = async () => { throw new DOMException('full', 'QuotaExceededError'); };
                click();
                await f.wait(() => document.querySelector('#g-photo-previews .rotate-btn')?.disabled === false && !store._saveQueueRunning && app._tempPhotos[0].src === src);
            } finally { store.writeSaveSnapshot = write; }
            const afterFailure = live().src === src && live().marks[0].angle == null && store.activeData.photoManagerEditorGlobals[id][0].x === 65;
            const turns = [];
            for (const [x, y, gx, gy] of [[75,25,31.25,68.75], [75,75,31.25,31.25], [25,75,68.75,31.25], [25,25,68.75,68.75]]) {
                const before = live().src;
                click();
                await f.wait(() => live().src !== before);
                await store.waitForSaveQueueIdle();
                const photo = live(), item = app.findPhotoManagerItem(id);
                const output = (await f.print('rotation')).querySelector('.content img').getAttribute('src');
                turns.push({ pixels: await f.changeCount(photo.src, output, x, y), globalPixels: await f.changeCount(photo.src, output, gx, gy),
                    x: photo.marks[0].imageX, y: photo.marks[0].imageY, angle: photo.marks[0].angle, size: photo.printSize,
                    path: photo.marks[1].points[0], end: [photo.marks[0].animationEndX, photo.marks[0].animationEndY, photo.marks[0].animationEndAngle],
                    frames: item.managerGlobalMarks[0].photoFrames.length });
            }
            return { afterFailure, turns };
        });
        assert.equal(result.afterFailure, true);
        for (const turn of result.turns) {
            assert.ok(turn.pixels > 80 && turn.globalPixels > 70, JSON.stringify(turn));
            assert.deepEqual([turn.size, turn.frames], [64, 1]);
        }
        assert.deepEqual(result.turns.map(t => [t.x, t.y, t.angle]), [[75,25,90], [75,75,180], [25,75,270], [25,25,0]]);
        assert.deepEqual(result.turns[0].path, { x: 12, y: 5 });
        assert.deepEqual(result.turns[0].end, [70,40,135]);
        assert.deepEqual(result.turns[3].path, { x: 5, y: 88 });
    });

    await t.test('deletions in the guide and the photo manager keep rich text and repeated photos bound to the same slots', async () => {
        const result = await run(async () => {
            const f = guideCheck, a = f.image('red'), b = f.image('white', true), c = f.image('blue');
            const html = '<p><b>保持 [[写</b><span>真3]]</span> ／ 削除 [[写真1]] ／ 複製 [[写真4]] ／ 最後 [[写真5]]</p>';
            const key = app.buildPhotoManagerId(['guide', 'numbers', 2], b);
            await store.runAtomicSaveBatch(() => {
                store.activeData.history = [f.record('numbers', { title: '参照', html, text: '保持 [[写真3]] ／ 削除 [[写真1]] ／ 複製 [[写真4]] ／ 最後 [[写真5]]',
                    photos: [a, { source: 'photoManagerVideo', videoId: 'video', name: '動画' }, b, b, c] })];
                store.activeData.photoManagerOverlays[key] = [{ mode: 'mosaic', x: 50, y: 50, size: 50, wrapWidth: 320, wrapHeight: 160 }];
            });
            await app.openGuideModal('numbers');
            const removeFirst = () => document.querySelector('#g-photo-previews [data-guide-photo-index="0"] .close-btn').click();
            await f.wait(() => document.querySelector('#g-photo-previews .close-btn'));
            const guide = () => store.activeData.history[0].guide;
            removeFirst(); await f.wait(() => guide().photos.length === 4);
            await store.waitForSaveQueueIdle();
            const text = guide().text, preservedBold = guide().html.includes('<b>保持');
            const video = document.querySelector('#g-photo-previews .guide-video-item button.close-btn');
            video.click(); await f.wait(() => guide().photos.length === 3);
            await store.waitForSaveQueueIdle(); app.closeModal();
            const marked = idx => app.getGuidePrintablePhotoSrc(app.getGuidePhotoRenderItem(guide().photos[idx], 'numbers', idx));
            const expected = await marked(0);
            const prints = async () => [...(await f.print('numbers')).querySelectorAll('.content img')].map(img => img.getAttribute('src'));
            const both = await prints();
            app.switchView('photos'); app.renderPhotoManager();
            const target = app.collectPhotoManagerItems().find(item => item.source === 'guide' && item.deleteIndex === 1);
            const oldConfirm = window.confirm;
            try {
                window.confirm = () => true;
                await app.deletePhotoManagerItem(target.id);
            } finally { window.confirm = oldConfirm; }
            const afterDelete = await prints();
            await app.applyGuidePhotoFromSource('numbers', a);
            const afterCover = await prints();
            return { text, preservedBold, masked: expected !== b, both: both[0] === expected && both[1] === b && both[2] === c,
                afterDelete: afterDelete.length === 2 && afterDelete[0] === expected && afterDelete[1] === c,
                afterCover: afterCover.length === 2 && afterCover[0] === expected && afterCover[1] === c,
                final: guide().text, sameId: app.findPhotoManagerItem(key)?.deleteIndex === 1 };
        });
        assert.match(result.text, /保持 \[\[写真2\]\] ／ 削除 （写真削除済み） ／ 複製 \[\[写真3\]\] ／ 最後 \[\[写真4\]\]/);
        assert.match(result.final, /保持 \[\[写真2\]\] ／ 削除 （写真削除済み） ／ 複製 （写真削除済み） ／ 最後 \[\[写真3\]\]/);
        assert.deepEqual([result.preservedBold, result.masked, result.both, result.afterDelete, result.afterCover, result.sameId], Array(6).fill(true));
    });

    await t.test('the toolbar, ZIP contents and delete confirmation use the complete selection across filters and pages', async () => {
        const result = await run(async () => {
            const f = guideCheck;
            const src = f.image('red');
            await store.runAtomicSaveBatch(() => {
                store.activeData.history = [];
                store.activeData.photoManagerLibrary = Array.from({ length: 50 }, (_, i) => ({ id: 'p' + i, src,
                    name: String(i).padStart(2, '0') + (i ? '-ベルト' : '-軸受') }));
            });
            app.switchView('photos'); app.ensurePhotoManagerSelectionStore().clear();
            document.getElementById('photo-manager-sort').value = 'name';
            const query = document.getElementById('photo-manager-query');
            const filter = value => { query.value = value; app.renderPhotoManager(); };
            const select = id => document.querySelector(`[data-photo-id="${id}"] .photo-manager-select`).click();
            filter(''); select('p0'); document.querySelector('#photo-manager-pagination button:last-child').click(); select('p49');
            filter('軸受');
            const exportButton = document.getElementById('photo-manager-export-count').parentElement;
            const deleteButton = document.getElementById('photo-manager-delete-count').parentElement;
            const summary = document.getElementById('photo-manager-selection-count').textContent;
            let prompt, blob;
            const confirm = window.confirm, download = app.downloadPhotoManagerBlob;
            try {
                window.confirm = value => { prompt = value; return false; };
                deleteButton.click(); exportButton.click();
                await f.wait(() => document.querySelector('.image-export-dialog[open]'));
                const dialog = document.querySelector('.image-export-dialog');
                const caption = dialog.querySelector('p').textContent;
                const save = [...dialog.querySelectorAll('button')].at(-1);
                await f.wait(() => !save.disabled);
                app.downloadPhotoManagerBlob = value => { blob = value; };
                save.click(); await f.wait(() => blob);
                const bytes = new Uint8Array(await blob.arrayBuffer()), view = new DataView(bytes.buffer);
                const names = [];
                for (let i = 0; i + 46 <= bytes.length; i++) {
                    if (view.getUint32(i, true) !== 0x02014b50) continue;
                    names.push(new TextDecoder().decode(bytes.subarray(i + 46, i + 46 + view.getUint16(i + 28, true))));
                }
                const two = [exportButton.textContent.trim(), deleteButton.textContent.trim()];
                filter('一致しない検索語');
                const empty = !document.querySelector('.photo-manager-card') && !exportButton.disabled;
                window.confirm = () => true; await app.deleteSelectedPhotoManagerItems();
                const remaining = app.getPhotoManagerLibrary();
                filter('01-');
                const fallback = app.getPhotoManagerActionItems(true).map(item => item.id);
                return { summary, prompt, caption, two, names, empty, removed: remaining.length === 48 && remaining.every(p => !['p0','p49'].includes(p.id)),
                    fallback, disabled: deleteButton.disabled, exportCount: exportButton.textContent.trim() };
            } finally { window.confirm = confirm; app.downloadPhotoManagerBlob = download; }
        });
        assert.match(result.summary, /選択 2枚（絞り込み外 1枚）/);
        assert.match(result.prompt, /^2枚/);
        assert.match(result.caption, /2枚/);
        assert.deepEqual(result.two, ['出力（2枚）', '選択削除（2枚）']);
        assert.deepEqual(result.names, ['00-軸受.png', '49-ベルト.png']);
        assert.deepEqual([result.empty, result.removed, result.disabled, result.fallback, result.exportCount], [true, true, true, ['p1'], '出力（1枚）']);
    });

    await seed({ photoManagerLibrary: [], photoManagerTrash: [], photoManagerOverlays: {}, photoManagerEditorGlobals: {}, photoManagerTags: {}, shiftNotebooks: {} });
    await run(() => {
        app.ensurePhotoManagerSelectionStore().clear();
        document.getElementById('photo-manager-query').value = '';
        document.getElementById('photo-manager-source').value = 'all';
    });

    await t.test('the guide picker and cover copy the selected masks independently of an identical unmarked image', async () => {
        const copied = await run(async () => {
            const f = guideCheck, src = f.image('white', true), d = store.activeData;
            await store.runAtomicSaveBatch(() => {
                d.photoManagerLibrary = [{ id: 'masked', name: '加工原本', src }, { id: 'plain', name: '同じ原画像', src }];
                d.history = [f.record('import', { title: '添付先', text: '[[写真1]]', photos: [] }),
                    f.record('cover', { title: '代表写真', text: '[[写真1]]', photos: [src] })];
            });
            app.switchView('photos'); app.renderPhotoManager();
            document.querySelector('[data-photo-id="masked"] button[aria-label="編集"]').click();
            await f.wait(() => document.querySelector('#shift-photo-compare-overlay .shift-photo-compare-image-wrap'));
            const wrap = document.querySelector('#shift-photo-compare-overlay .shift-photo-compare-image-wrap');
            await wrap.querySelector('img').decode();
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
            const image = app.getShiftPhotoCompareDisplayImageRect(wrap);
            const layer = document.querySelector('#shift-photo-compare-overlay .shift-photo-compare-global-layer');
            const rect = layer.getBoundingClientRect();
            layer.insertAdjacentHTML('beforeend', app.getShiftPhotoCompareMarkHtml({ mode: 'mosaic', size: 68,
                x: 100 * (image.left + image.width / 2 - rect.left) / rect.width,
                y: 100 * (image.top + image.height / 2 - rect.top) / rect.height }));
            app.syncShiftPhotoCompareGlobalMarks(layer);
            await app.saveShiftPhotoCompare(); await app.closeShiftPhotoCompare(); await store.waitForSaveQueueIdle();
            await store.runAtomicSaveBatch(() => {
                const stamp = f.image('#235acf');
                d.photoManagerLibrary[0].marks = app.compactShiftPhotoCompareMarkImages([
                    { mode: 'boxedText', text: '点検', x: 10, y: 30, size: 24, wallpaperSrc: stamp },
                    { mode: 'image', x: 70, y: 50, size: 85, imageSrc: stamp },
                    { mode: 'mosaic', x: 25, y: 50, size: 54 }
                ]);
            });
            const mode = document.getElementById('photo-manager-export-mode');
            mode.value = 'withMarks';
            const item = app.findPhotoManagerItem('masked'), expected = await app.getPhotoManagerDownloadSrc(item);
            const expanded = await app.renderPhotoManagerImageWithMarks({ ...item, marks: app.expandShiftPhotoCompareMarkImageRefs(item.marks) });
            mode.value = 'original';
            const choose = async (...ids) => {
                await f.wait(() => document.getElementById('image-source-choice-list'));
                for (const id of ids) document.querySelector(`#image-source-choice-list input[value="${id}"]`).click();
                await app.applySelectedImageSourceChoice();
                await f.wait(() => !document.getElementById('image-source-choice-overlay'));
            };
            app.switchView('guides'); await app.openGuideModal('import');
            await f.wait(() => document.getElementById('g-photos'));
            document.getElementById('g-photos').click(); await choose('masked', 'plain');
            document.getElementById('g-photos').click(); await choose('masked');
            await f.wait(() => document.querySelector('#g-photo-previews [data-guide-photo-index="2"] img')?.getAttribute('src'));
            const previews = [...document.querySelectorAll('#g-photo-previews .img-box img')].map(img => img.src);
            app.closeModal();
            app.openGuidePhotoChoice('cover'); await choose('masked');
            app.openGuidePhotoChoice('cover'); await choose('masked');
            const printed = await f.print('import'), cover = d.history[1].guide;
            const trailing = [...printed.querySelectorAll('.guide-photo-rest img')].map(img => img.getAttribute('src'));
            const entries = d.history[0].guide.photos.map((p, i) => app.getGuidePhotoRenderItem(p, 'import', i));
            return {
                changed: await f.changeCount(src, expected, 50, 50), stamp: !!item.marks[1].imageSrcRef && expected === expanded,
                preview: previews.join() === [expected, src, expected].join(),
                inline: printed.querySelector('.content img').getAttribute('src') === expected,
                trailing: trailing.length === 2 && trailing[0] === src && trailing[1] === expected,
                independent: entries[0].attachmentKey !== entries[2].attachmentKey && entries[0].managerGlobalMarks !== entries[2].managerGlobalMarks,
                cover: cover.photos.length === 2 && cover.text === '[[写真2]]' &&
                    (await f.print('cover')).querySelector('.guide-photo-rest img').getAttribute('src') === expected
            };
        });
        assert.ok(copied.changed > 80);
        assert.deepEqual([copied.stamp, copied.preview, copied.inline, copied.trailing, copied.independent, copied.cover], Array(6).fill(true));
        await reloadApp(page, 'independent copies of library annotations');
        await install();
        const retained = await run(async () => {
            const f = guideCheck, d = store.activeData;
            document.getElementById('photo-manager-export-mode').value = 'withMarks';
            const expected = await app.getPhotoManagerDownloadSrc(app.findPhotoManagerItem('masked'));
            await store.runAtomicSaveBatch(() => {
                d.photoManagerLibrary[0].marks = [];
                delete d.photoManagerEditorGlobals.masked;
                const first = app.getGuidePhotoManagerId('import', d.history[0].guide.photos[0], 0);
                delete d.photoManagerEditorGlobals[first];
                delete d.photoManagerOverlays[first];
            });
            const printed = await f.print('import');
            const images = [...printed.querySelectorAll('img')].map(img => img.getAttribute('src'));
            return images.length === 3 && images[0] === d.photoManagerLibrary[0].src && images[1] === images[0] && images[2] === expected;
        });
        assert.equal(retained, true);
    });

    await t.test('shared notebook masks use the selected photo frame when copied to a guide', async () => {
        const result = await run(async () => {
            const f = guideCheck, d = store.activeData, src = f.image('white', true);
            await store.runAtomicSaveBatch(() => {
                d.history = [f.record('grid', { title: '比較写真', text: '[[写真1]]', photos: [] })];
                d.shiftNotebooks = { [app.getLocalDateString()]: { early: { rows: [{
                    id: 'r', text: '選択位置', photos: [{ src: f.image('orange') }, { src }],
                    photoCompareMarks: [{ mode: 'mosaic', x: 75, y: 50, size: 65, wrapWidth: 800, wrapHeight: 300,
                        photoFrames: [{ index: 0, x: 0, y: .2, width: .49, height: .6 }, { index: 1, x: .51, y: .2, width: .49, height: .6 }] },
                        { mode: 'mosaic', x: 25, y: 50, size: 50, anchorPhotoIndex: 0 }]
                }] } } };
            });
            const item = app.collectPhotoManagerItems().find(p => p.source === 'shift' && p.photoIndex === 1);
            document.getElementById('photo-manager-export-mode').value = 'withMarks';
            const expected = await app.getPhotoManagerDownloadSrc(item);
            const saved = await app.applyGuidePhotoFromSource('grid', src, store.data.currentDepartmentId, item);
            const printed = (await f.print('grid')).querySelector('.content img').getAttribute('src');
            return { saved, changed: await f.changeCount(src, expected, 50, 50), same: expected === printed,
                frames: d.history[0].guide.photos[0].globalMarks.map(mark => mark.photoFrames.map(f => f.index)) };
        });
        assert.equal(result.saved, true);
        assert.ok(result.changed > 40);
        assert.equal(result.same, true);
        assert.deepEqual(result.frames, [[0]]);
    });

    await t.test('blank-composition stamp originals, compact page references and manager overlays survive unused cleanup', async () => {
        await run(async () => {
            const f = guideCheck, d = store.activeData;
            await store.runAtomicSaveBatch(() => {
                d.history = []; d.shiftNotebooks = {};
                d.photoManagerLibrary = ['stamp', 'page', 'overlay', 'spare'].map((id, i) => ({ id, name: id, src: f.image(['red', 'blue', 'green', 'gray'][i]) }));
                d.photoManagerEditorGlobals = {}; d.photoManagerOverlays = {};
            });
            app.switchView('photos'); app.renderPhotoManager();
            document.querySelector('#view-photos .photo-manager-blank-compare-btn').click();
            await f.wait(() => document.querySelector('#shift-photo-compare-overlay .shift-photo-compare-image-wrap'));
            const wrap = document.querySelector('#shift-photo-compare-overlay .shift-photo-compare-image-wrap');
            await wrap.querySelector('img').decode();
            const src = d.photoManagerLibrary[0].src, layer = wrap.querySelector('.shift-photo-compare-mark-layer');
            layer.insertAdjacentHTML('beforeend', app.getShiftPhotoCompareMarkHtml({ mode: 'image', imageSrc: src, originalImageSrc: src, x: 50, y: 50, size: 80 }));
            await layer.querySelector('.shift-photo-compare-mark.image img').decode(); app.syncShiftPhotoCompareMarks(wrap);
            await app.saveShiftPhotoCompare(); await app.closeShiftPhotoCompare(); await store.waitForSaveQueueIdle();
            const composition = d.photoManagerLibrary.find(p => p.photoCompareBlankEdit);
            await store.runAtomicSaveBatch(() => {
                const page = app.findPhotoManagerItem('page').src, overlay = app.findPhotoManagerItem('overlay').src;
                composition.photoCompareBlankEdit.globalMarks = app.compactShiftPhotoCompareMarkImages([
                    { mode: 'boxedText', text: '点検', wallpaperSrc: page },
                    { mode: 'image', imageSrc: src, originalImageSrc: src, pages: [{ imageSrc: src, originalImageSrc: page }] }
                ]);
                app.replacePhotoManagerSourceReferences(page, f.image('navy'));
                d.photoManagerEditorGlobals[composition.id] = [{ mode: 'image', imageSrc: overlay, originalImageSrc: overlay }];
                d.history = [f.record('used', { title: '白紙編集の使用先', text: '', photos: [composition.src] })];
            });
        });
        await reloadApp(page, 'stored editable blank composition');
        await install();
        const result = await run(async () => {
            const d = store.activeData, f = guideCheck;
            app.switchView('photos'); app.renderPhotoManager();
            const card = id => document.querySelector(`[data-photo-id="${id}"]`);
            const badges = ['stamp', 'page', 'overlay'].map(id => card(id).querySelector('.photo-manager-usage-badge').textContent.trim());
            app.openPhotoManagerUsageList('stamp');
            const relations = document.querySelectorAll('.photo-manager-relation-item');
            const count = relations.length;
            relations[0].querySelector('button').click();
            await f.wait(() => document.querySelector('#shift-photo-compare-overlay .shift-photo-compare-mark.image img'));
            await app.closeShiftPhotoCompare(); await store.waitForSaveQueueIdle(); app.closePhotoManagerReviewDialog();
            app.openGuidePhotoChoice('used');
            const popular = document.querySelector('[data-image-choice-id="page"] em.popular')?.textContent.trim();
            app.closeImageSourceChoice();
            document.querySelector('#view-photos button[onclick*="deleteUnusedPhotoManagerLibraryItems"]').click();
            const targets = [...document.querySelectorAll('.photo-manager-delete-review-card b')].map(el => el.textContent);
            await store.runAtomicSaveBatch(() => d.photoManagerLibrary.push({ id: 'later', name: '後から追加', src: f.image('purple') }));
            document.querySelector('[data-delete-reviewed-unused]').click();
            await f.wait(() => !document.getElementById('photo-manager-review-overlay')); await store.waitForSaveQueueIdle();
            const remaining = d.photoManagerLibrary.map(p => p.id);
            return { badges, count, popular, targets, kept: ['stamp', 'page', 'overlay', 'later'].every(id => remaining.includes(id)),
                deleted: !remaining.includes('spare') && d.photoManagerTrash.some(entry => entry.id === 'spare') };
        });
        assert.deepEqual(result.badges, Array(3).fill('スタンプで使用中'));
        assert.equal(result.count, 1);
        assert.match(result.popular, /1回使用/);
        assert.deepEqual(result.targets, ['spare']);
        assert.deepEqual([result.kept, result.deleted], [true, true]);
    });

    await t.test('single and bulk OCR append recognized tags, preserve manual tags and count only additions', async () => {
        const result = await run(async () => {
            const d = store.activeData;
            const labelImage = text => {
                const canvas = document.createElement('canvas');
                canvas.width = 640; canvas.height = 320;
                const ctx = canvas.getContext('2d');
                ctx.fillStyle = 'white'; ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.fillStyle = '#161616'; ctx.font = 'bold 70px sans-serif'; ctx.fillText(text, 26, 178);
                return canvas.toDataURL();
            };
            await store.runAtomicSaveBatch(() => {
                d.history = [];
                d.photoManagerLibrary = [{ id: 'pump', name: '軸受', src: labelImage('PUMP FILTER') },
                    { id: 'belt', name: 'ベルト', src: labelImage('BELT COVER') }];
                d.photoManagerTags = { pump: ['優先点検', 'ＰＵＭＰ'], belt: ['第二工場', 'cover'] };
            });
            app.switchView('photos'); app.renderPhotoManager();
            const notice = () => document.querySelector('.five-s-photo-save-toast').textContent.trim();
            await app.autoTagPhotoManagerItem('pump');
            const single = notice();
            for (const id of ['pump', 'belt']) document.querySelector(`[data-photo-id="${id}"] .photo-manager-select`).click();
            await app.autoTagSelectedPhotoManagerItems(); const bulk = notice();
            await app.autoTagSelectedPhotoManagerItems();
            return { single, bulk, rerun: notice(), tags: d.photoManagerTags };
        });
        assert.match(result.single, /2件のタグを追加.*PUMP FILTER/);
        assert.match(result.bulk, /2件のタグを追加.*2\/2/);
        assert.match(result.rerun, /追加できる新しいタグはありません/);
        const expected = { pump: ['優先点検', 'ＰＵＭＰ', 'PUMP FILTER', 'FILTER'], belt: ['第二工場', 'cover', 'BELT COVER', 'BELT'] };
        assert.deepEqual(result.tags, expected);
        await reloadApp(page, 'OCR tags and manual tags persisted');
        await install();
        assert.deepEqual(await run(() => store.activeData.photoManagerTags), expected);
        const race = await run(async () => {
            const read = app.getPhotoManagerImageText, write = store.writeSaveSnapshot;
            try {
                let finish;
                app.getPhotoManagerImageText = () => new Promise(resolve => { finish = resolve; });
                const pending = app.autoTagPhotoManagerItem('pump');
                const manual = Array.from({ length: 11 }, (_, i) => '手入力' + i);
                app.setPhotoManagerTags('pump', manual.join(','));
                await store.waitForSaveQueueIdle(); finish('EXTRA LABEL'); await pending;
                const tags = store.activeData.photoManagerTags.pump;
                const full = tags.length === 12 && manual.every((tag, i) => tags[i] === tag) && tags[11] === 'EXTRA LABEL';
                const before = store.activeData.photoManagerTags.belt.slice();
                app.getPhotoManagerImageText = async () => 'OIL';
                store.writeSaveSnapshot = async () => { throw new DOMException('full', 'QuotaExceededError'); };
                const failed = await app.autoTagPhotoManagerItem('belt');
                const restored = JSON.stringify(store.activeData.photoManagerTags.belt) === JSON.stringify(before);
                store.writeSaveSnapshot = write;
                const retried = await app.autoTagPhotoManagerItem('belt');
                return { full, failed, restored, retried, last: store.activeData.photoManagerTags.belt.at(-1) };
            } finally { app.getPhotoManagerImageText = read; store.writeSaveSnapshot = write; }
        });
        assert.deepEqual(race, { full: true, failed: false, restored: true, retried: true, last: 'OIL' });
    });

    await t.test('trailing print photos retain their saved border-box widths, aspect ratios and page margins', async () => {
        await run(async () => {
            const f = guideCheck, src = f.image('#438cab');
            await store.runAtomicSaveBatch(() => {
                store.activeData.history = [
                    f.record('sizes', { title: '末尾の写真', text: '点検', photos: [src, src, src, src] }),
                    f.record('single', { title: '単独の写真', text: '', photos: [{ src, printSize: 100 }] })
                ];
            });
            app.switchView('guides'); await app.openGuideModal('sizes');
            await f.wait(() => document.querySelector('#g-photo-previews .guide-photo-size-control input'));
            for (const [i, value] of [20, 30, 60, 100].entries()) {
                const input = document.querySelectorAll('#g-photo-previews .guide-photo-size-control input')[i];
                input.value = value; input.dispatchEvent(new Event('input', { bubbles: true })); await store.waitForSaveQueueIdle();
            }
            app.closeModal();
        });
        await page.send('Emulation.setEmulatedMedia', { media: 'print' });
        try {
            const result = await run(async () => {
                const measure = async id => {
                    const doc = await guideCheck.print(id), frame = document.createElement('iframe');
                    frame.style.cssText = 'position:fixed;left:-2500px;top:0;width:960px;height:1100px';
                    frame.sandbox = 'allow-same-origin';
                    frame.srcdoc = '<!doctype html>' + doc.documentElement.outerHTML;
                    const ready = new Promise(resolve => { frame.onload = resolve; });
                    document.body.appendChild(frame);
                    try {
                        await ready;
                        const container = frame.contentDocument.querySelector('.guide-photo-rest');
                        const bounds = container.getBoundingClientRect(), images = [...container.querySelectorAll('img')];
                        await Promise.all(images.map(img => img.decode()));
                        return images.map(img => {
                            const r = img.getBoundingClientRect(), style = frame.contentWindow.getComputedStyle(img);
                            const contentW = r.width - parseFloat(style.borderLeftWidth) - parseFloat(style.borderRightWidth);
                            const contentH = r.height - parseFloat(style.borderTopWidth) - parseFloat(style.borderBottomWidth);
                            return { percent: Math.round(100 * r.width / bounds.width), fits: r.left >= bounds.left - .1 && r.right <= bounds.right + .1,
                                aspect: Math.abs(contentH - contentW * img.naturalHeight / img.naturalWidth) < 1 };
                        });
                    } finally { frame.remove(); }
                };
                return { saved: store.activeData.history[0].guide.photos.map(p => p.printSize),
                    sizes: await measure('sizes'), single: await measure('single') };
            });
            assert.deepEqual(result.saved, [20, 30, 60, 100]);
            assert.deepEqual(result.sizes.map(p => p.percent), result.saved);
            assert.deepEqual(result.single.map(p => p.percent), [100]);
            assert.ok([...result.sizes, ...result.single].every(p => p.fits && p.aspect));
        } finally { await page.send('Emulation.setEmulatedMedia', { media: 'screen' }); }
    });
});

test('photo library: referenced originals, compressed annotations, notebook videos and editable trash', { timeout: 120000 }, async t => {
    const { page, run, seed } = await openMaintenanceLedgerFixture(t);
    await page.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await seed({ photoManagerLibrary: [], photoManagerTrash: [], shiftNotebooks: {} });
    const openPhotos = () => run(async () => {
        await maintenanceLazyFeatures.loadPhotoEffects();
        app.switchView('photos');
        window.confirm = () => true;
    });
    await openPhotos();

    await t.test('keeping a notebook attachment protects its original and removes an independent duplicate', async () => {
        const result = await run(async () => {
            const src = document.createElement('canvas').toDataURL();
            const d = store.activeData, day = app.getPhotoManagerToday();
            const id = app.buildPhotoManagerId(['library', 1], src);
            await store.runAtomicSaveBatch(() => {
                d.photoManagerLibrary = [{ id: 'spare', name: '余分なコピー', src }, { name: '参照される原本', src }];
                d.history = [{ id: 'inspection', date: day, photos: [{ photoManagerId: id }] }];
                d.shiftNotebooks[day] = { early: { rows: [{ id: 'memo', photos: [{ source: 'photoManager', id }] }] } };
            });
            const row = app.collectPhotoManagerItems().find(item => item.source === 'shift');
            app.setPhotoManagerDuplicateKeep(src, row.id);
            const targets = app.getPhotoManagerDuplicateDeleteTargets().map(item => item.id);
            const button = document.querySelector('#photo-manager-review-overlay button[onclick*="executePhotoManagerDuplicateCleanup"]');
            await app.executePhotoManagerDuplicateCleanup(button);
            app.openPhotoManagerDuplicateReview();
            return { id, targets, remaining: d.photoManagerLibrary.map(photo => photo.id), trash: d.photoManagerTrash.map(photo => photo.id),
                disabled: document.querySelector('#photo-manager-review-overlay button[onclick*="executePhotoManagerDuplicateCleanup"]').disabled };
        });
        assert.deepEqual(result.targets, ['spare']);
        assert.deepEqual(result.remaining, [result.id]);
        assert.deepEqual(result.trash, ['spare']);
        assert.equal(result.disabled, true);
        await reloadApp(page, 'retained photo and its references persisted');
        await openPhotos();
        assert.deepEqual(await run(() => {
            const d = store.activeData, day = app.getPhotoManagerToday(), src = d.photoManagerLibrary[0].src;
            return [app.getHistoryPhotoSrc(d.history[0].photos[0]) === src,
                app.normalizeShiftNotebookPhoto(d.shiftNotebooks[day].early.rows[0].photos[0]).src === src];
        }), [true, true]);
    });

    await t.test('single and bulk compression retain each attachment’s own tags, editor layers and linked originals', async () => {
        const result = await run(async () => {
            const d = store.activeData, day = app.getPhotoManagerToday();
            const canvas = document.createElement('canvas');
            canvas.width = 320; canvas.height = 240;
            const ctx = canvas.getContext('2d'), pixels = ctx.createImageData(canvas.width, canvas.height);
            let noise = 617;
            for (let i = 0; i < pixels.data.length; i += 4) {
                const pixel = i / 4, x = pixel % canvas.width, y = Math.floor(pixel / canvas.width);
                noise = (Math.imul(noise, 1664525) + 1013904223) >>> 0;
                const stripe = (x >> 2) % 2 ? 255 : 0;
                const center = x > 80 && x < 240 && y > 60 && y < 180;
                pixels.data.set(center ? [stripe, stripe, stripe, 255] : [noise >>> 24, (noise >>> 16) & 255, (noise >>> 8) & 255, 255], i);
            }
            ctx.putImageData(pixels, 0, 0);
            const src = canvas.toDataURL();
            const machineKey = app.buildPhotoManagerId(['machine', 'press'], src);
            await store.runAtomicSaveBatch(() => {
                d.photoManagerLibrary = [{ id: 'master', name: '同じ写真', src }];
                d.machines = [{ id: 'press', name: 'プレス機', photo: src }];
                d.partsMaster = [{ name: '軸', model: 'A', photo: src }];
                d.history = [{ id: 'inspection', date: day, photos: [{ source: 'photoManager', id: machineKey }],
                    guide: { title: '手順', photos: [{ url: src }] } }];
                d.shiftNotebooks[day] = { early: { rows: [{ id: 'memo', photos: [{ source: 'photoManager', id: 'master' }] }] } };
                for (const item of app.collectPhotoManagerItems()) d.photoManagerTags[item.id] = [item.source];
            });
            await app.openPhotoManagerEditor(machineKey);
            const wrap = document.querySelector('#shift-photo-compare-overlay .shift-photo-compare-image-wrap');
            await wrap.querySelector(':scope > img').decode();
            const photo = app.getShiftPhotoCompareDisplayImageRect(wrap);
            const layer = document.querySelector('#shift-photo-compare-overlay .shift-photo-compare-global-layer'), bounds = layer.getBoundingClientRect();
            layer.insertAdjacentHTML('beforeend', app.getShiftPhotoCompareMarkHtml({ mode: 'mosaic', size: 42,
                x: (photo.left + photo.width / 2 - bounds.left) * 100 / bounds.width,
                y: (photo.top + photo.height / 2 - bounds.top) * 100 / bounds.height }));
            app.syncShiftPhotoCompareGlobalMarks(layer);
            await app.closeShiftPhotoCompare();
            await store.waitForSaveQueueIdle();
            const machine = () => app.collectPhotoManagerItems().find(item => item.source === 'machine');
            const countMasked = async item => {
                const load = source => app.loadPhotoManagerImage(source);
                const [base, output] = await Promise.all([load(item.src), load(await app.getPhotoManagerDownloadSrc(item))]);
                const counter = document.createElement('canvas');
                counter.width = base.naturalWidth; counter.height = base.naturalHeight;
                const c = counter.getContext('2d', { willReadFrequently: true });
                c.drawImage(base, 0, 0);
                const raw = c.getImageData(0, 0, counter.width, counter.height).data;
                c.drawImage(output, 0, 0);
                const marked = c.getImageData(0, 0, counter.width, counter.height).data;
                let different = 0;
                for (let i = 0; i < raw.length; i += 4) if (Math.abs(raw[i] - marked[i]) > 12) different++;
                return different;
            };
            document.getElementById('photo-manager-export-mode').value = 'withMarks';
            const before = await countMasked(machine());
            await app.compressPhotoManagerImage('master');
            const write = store.writeSaveSnapshot;
            let failed;
            try {
                store.writeSaveSnapshot = async () => { throw new DOMException('full', 'QuotaExceededError'); };
                failed = await app.applyPhotoManagerCompressionPreview();
            } finally { store.writeSaveSnapshot = write; }
            const rolledBack = machine().src === src && machine().managerGlobalMarks.length === 1 && !!app._photoManagerCompressionPreview;
            const saved = await app.applyPhotoManagerCompressionPreview();
            const live = store.activeData, compressed = machine().src;
            const tags = app.collectPhotoManagerItems().every(item => item.tags.includes(item.source));
            const row = live.shiftNotebooks[day].early.rows[0], guide = live.history[0].guide.photos[0];
            const firstResult = { before, after: await countMasked(machine()), rolledBack, failed, saved, tags,
                compressed: compressed !== src, legacyLink: app.getHistoryPhotoSrc(live.history[0].photos[0]) === compressed,
                inlineGuide: guide.url === compressed, compact: !row.photos[0].src && app.normalizeShiftNotebookPhoto(row.photos[0]).src === compressed };

            await store.runAtomicSaveBatch(() => {
                live.partsMaster = [{ name: '予備', model: 'B', photo: src }];
                live.photoManagerLibrary.push({ id: 'second', src, name: '一括用' });
                const part = app.collectPhotoManagerItems().find(item => item.source === 'part');
                live.photoManagerTags[part.id] = ['一括'];
                app.ensurePhotoManagerSelectionStore().add(part.id);
                app.ensurePhotoManagerSelectionStore().add('second');
            });
            await app.compressSelectedPhotoManagerImages();
            const part = app.collectPhotoManagerItems().find(item => item.source === 'part');
            return { ...firstResult, bulk: part.src !== src && part.tags.includes('一括') };
        });
        assert.ok(result.before > 50);
        assert.equal(result.after, result.before);
        assert.deepEqual([result.failed, result.rolledBack, result.saved, result.tags, result.compressed, result.legacyLink,
            result.inlineGuide, result.compact, result.bulk], [false, true, true, true, true, true, true, true, true]);
        await reloadApp(page, 'compressed annotation persisted');
        await openPhotos();
        assert.deepEqual(await run(() => {
            const machine = app.collectPhotoManagerItems().find(item => item.source === 'machine');
            return [machine.managerGlobalMarks[0].mode, machine.tags];
        }), ['mosaic', ['machine']]);
    });

    await t.test('daily image expiry preserves old notebook video playback while expiring an ordinary image', async () => {
        const day = await run(async () => {
            const d = store.activeData, old = new Date();
            old.setDate(old.getDate() - 50);
            const day = app.getLocalDateString(old);
            const canvas = document.createElement('canvas');
            canvas.width = 32; canvas.height = 24;
            const ctx = canvas.getContext('2d'), stream = canvas.captureStream(20);
            const recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp8' }), chunks = [];
            recorder.ondataavailable = e => chunks.push(e.data);
            const recorded = new Promise(resolve => { recorder.onstop = () => resolve(new Blob(chunks, { type: 'video/webm' })); });
            recorder.start();
            for (const color of ['red', 'blue', 'green', 'red']) {
                ctx.fillStyle = color; ctx.fillRect(0, 0, 32, 24);
                await new Promise(r => setTimeout(r, 75));
            }
            recorder.stop();
            const video = { id: 'video-test', name: '調整手順', mimeType: 'video/webm' };
            await store.saveMediaBlob(app.getPhotoManagerVideoMediaKey(video.id), await recorded);
            stream.getTracks().forEach(track => track.stop());
            await store.runAtomicSaveBatch(() => {
                d.photoManagerVideos = [video];
                d.shiftNotebooks = { [day]: { early: { rows: [{ id: 'video-row', photos: [
                    canvas.toDataURL(), app.createPhotoManagerVideoAttachmentReference(video)
                ] }] } } };
                delete d.photoManagerLastAutoCleanup;
            });
            await app.cleanupExpiredShiftNotebookPhotos();
            await store.waitForSaveQueueIdle();
            return day;
        });
        await reloadApp(page, 'video attachment survived cleanup');
        await openPhotos();
        const kept = await run(async day => {
            const d = store.activeData;
            await app.openShiftNotebookModal(day, 'early');
            document.querySelector('#shift-notebook-rows .registered-video-attachment-open').click();
            return [d.shiftNotebooks[day].early.rows[0].photos.map(photo => photo.videoId), d.photoManagerLastAutoCleanupCount];
        }, day);
        assert.deepEqual(kept, [['video-test'], 1]);
        await page.waitFor('document.querySelector("#registered-video-attachment-viewer video")?.videoWidth === 32', 'old notebook video decoded');
        await run(async () => {
            const video = document.querySelector('#registered-video-attachment-viewer video');
            video.muted = true;
            await video.play();
        });
        await page.waitFor('document.querySelector("#registered-video-attachment-viewer video")?.currentTime > 0', 'old notebook video played');
        await run(() => { app.closeRegisteredVideoAttachment(); app.closeModal(); });
    });

    await t.test('trash restores editable blank objects, retained older versions and legacy flat images', async () => {
        const removal = await run(async () => {
            await app.openPhotoManagerBlankShiftPhotoCompare();
            const wrap = document.querySelector('#shift-photo-compare-overlay .shift-photo-compare-image-wrap');
            await wrap.querySelector(':scope > img').decode();
            wrap.querySelector('.shift-photo-compare-mark-layer').insertAdjacentHTML('beforeend',
                app.getShiftPhotoCompareMarkHtml({ mode: 'circle', x: 50, y: 50, size: 24 }));
            app.syncShiftPhotoCompareMarks(wrap);
            await app.saveShiftPhotoCompare();
            const id = app._shiftPhotoCompareContext.photoManagerBlankEditItemId;
            await app.closeShiftPhotoCompare();
            const write = store.writeSaveSnapshot;
            let failed;
            try {
                store.writeSaveSnapshot = async () => { throw Error('full'); };
                failed = await app.deletePhotoManagerItem(id);
            } finally { store.writeSaveSnapshot = write; }
            const retained = !!app.findPhotoManagerItem(id)?.photoCompareBlankEdit && !store.activeData.photoManagerTrash.some(entry => entry.id === id);
            const deleted = await app.deletePhotoManagerItem(id);
            return { id, failed, retained, deleted };
        });
        assert.deepEqual([removal.failed, removal.retained, removal.deleted], [false, true, true]);
        await reloadApp(page, 'editable drawing persisted in trash');
        await openPhotos();
        const restored = await run(async id => {
            const trashId = store.activeData.photoManagerTrash.find(entry => entry.id === id).trashId;
            const write = store.writeSaveSnapshot;
            try {
                store.writeSaveSnapshot = async () => { throw Error('full'); };
                await app.restorePhotoManagerTrashItem(trashId);
            } finally { store.writeSaveSnapshot = write; }
            const retained = store.activeData.photoManagerTrash.some(entry => entry.trashId === trashId) && !app.findPhotoManagerItem(id);
            await app.restorePhotoManagerTrashItem(trashId);
            const card = [...document.querySelectorAll('.photo-manager-card')].find(card => card.dataset.photoId === id);
            card.querySelector('.photo-manager-blank-edit-btn').click();
            const wrap = document.querySelector('#shift-photo-compare-overlay .shift-photo-compare-image-wrap');
            const mark = wrap.querySelector('.shift-photo-compare-mark.circle');
            mark.style.left = '57%';
            app.syncShiftPhotoCompareMarks(wrap);
            await app.saveShiftPhotoCompare();
            await app.closeShiftPhotoCompare();
            const position = app.findPhotoManagerItem(id).photoCompareBlankEdit.marks[0].x;
            await app.deletePhotoManagerItem(id);
            const older = store.activeData.photoManagerTrash.find(entry => entry.id === id);
            delete older.photoCompareBlankEdit;
            delete older.metadata;
            await app.restorePhotoManagerTrashItem(older.trashId);
            const recovered = app.findPhotoManagerItem(id).photoCompareBlankEdit.marks[0];
            store.activeData.photoManagerTrash.unshift({ trashId: 'old-flat', id, src: older.src, name: '旧画像', tags: ['旧データ'] });
            await app.restorePhotoManagerTrashItem('old-flat');
            const flat = app.collectPhotoManagerItems().find(item => item.displayName === '旧画像');
            return [retained, position, recovered.mode, recovered.x, flat.id !== id, flat.tags, !!flat.photoCompareBlankEdit];
        }, removal.id);
        assert.deepEqual(restored, [true, 57, 'circle', 57, true, ['旧データ'], false]);
    });
});

test('photo comparison: attachment identity, durable library saves and PNG fidelity', { timeout: 120000 }, async t => {
    const harness = await launchHarness();
    const { page } = harness;
    t.after(() => harness.close());
    const run = fn => page.evaluate('(' + fn.toString() + ')()');
    await page.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await run(async () => {
        await maintenanceLazyFeatures.loadPhotoEffects();
        const stripe = document.createElement('canvas');
        stripe.width = 320; stripe.height = 480;
        const ctx = stripe.getContext('2d');
        ctx.fillStyle = 'white'; ctx.fillRect(0, 0, 320, 480);
        ctx.fillStyle = 'black';
        for (let x = 0; x < 320; x += 8) ctx.fillRect(x, 0, 4, 480);
        const src = stripe.toDataURL();
        const day = app.getLocalDateString();
        store.activeData.shiftNotebooks[day] = { early: { rows: ['manager', 'notebook'].map(id => ({
            id, text: id, photos: ['A', 'B', 'C'].map(caption => ({ src, caption }))
        })) } };
        await store.save();
        const settle = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const rowElement = id => document.querySelector('#shift-notebook-rows [data-shift-row-id="' + id + '"]');
        const open = async id => {
            await app.openShiftNotebookModal(day, 'early');
            rowElement(id).querySelector('.shift-photo-compare-btn').click();
            const grid = document.querySelector('#shift-photo-compare-overlay .shift-photo-compare-grid');
            await Promise.all([...grid.querySelectorAll('.shift-photo-compare-image-wrap > img')].map(img => img.decode()));
            await settle();
            return grid;
        };
        const maskSecond = async id => {
            const grid = await open(id);
            const wrap = grid.querySelectorAll('.shift-photo-compare-image-wrap')[1];
            const photo = app.getShiftPhotoCompareDisplayImageRect(wrap);
            const layer = grid.querySelector('.shift-photo-compare-global-layer'), bounds = layer.getBoundingClientRect();
            layer.insertAdjacentHTML('beforeend', app.getShiftPhotoCompareMarkHtml({ mode: 'mosaic', size: 42,
                x: (photo.left + photo.width / 2 - bounds.left) / bounds.width * 100,
                y: (photo.top + photo.height / 2 - bounds.top) / bounds.height * 100 }));
            app.syncShiftPhotoCompareGlobalMarks(layer);
            await app.closeShiftPhotoCompare();
            await app.autoSaveShiftNotebook(true);
            await store.waitForSaveQueueIdle();
        };
        const items = id => app.collectPhotoManagerItems().filter(i => i.source === 'shift' && i.title.endsWith(' ' + id))
            .sort((a, b) => a.photoIndex - b.photoIndex);
        const maskPixels = async item => {
            const img = new Image();
            img.src = await app.renderPhotoManagerImageWithMarks(item);
            await img.decode();
            const c = document.createElement('canvas');
            c.width = img.naturalWidth; c.height = img.naturalHeight;
            const k = c.getContext('2d');
            k.drawImage(img, 0, 0);
            const bytes = k.getImageData(0, 0, c.width, c.height).data;
            let count = 0;
            for (let i = 0; i < bytes.length; i += 4) if (bytes[i] > 40 && bytes[i] < 220) count++;
            return count;
        };
        window.photoOutputTest = { day, src, settle, rowElement, open, maskSecond, items, maskPixels };
    });

    await t.test('deleting an earlier identical attachment keeps the mask and tags on the same photograph', async () => {
        const result = await run(async () => {
            const f = window.photoOutputTest;
            await f.maskSecond('manager');
            // Legacy compacted marks can store a surviving stamp's bytes on the removed mark.
            const stamp = app.remapNotebookPhotoMarks([
                { anchorPhotoIndex: 0, pages: [{ imageSrcAssetId: 'img1', imageSrc: f.src }] },
                { anchorPhotoIndex: 1, imageSrcRef: 'img1' }
            ], ['0', '1'], ['1'])[0];
            if (stamp.imageSrc !== f.src || stamp.anchorPhotoIndex !== 0) throw Error('lost shared stamp');
            app.closeModal();
            const [a, b, c] = f.items('manager');
            app.setPhotoManagerTags(b.id, 'inspect');
            const before = await Promise.all([a, b, c].map(f.maskPixels));
            const confirm = window.confirm;
            window.confirm = () => true;
            try {
                await app.deletePhotoManagerItem(a.id);
                const survivors = f.items('manager');
                const after = await Promise.all(survivors.map(f.maskPixels));
                const tags = survivors.map(x => app.getPhotoManagerTags(x));
                const idsKept = survivors[0].id === b.id && survivors[1].id === c.id;
                const grid = await f.open('manager');
                await f.settle();
                const mark = grid.querySelector('.shift-photo-compare-global-layer .mosaic');
                const rect = mark.getBoundingClientRect();
                const photo = app.getShiftPhotoCompareDisplayImageRect(grid.querySelector('.shift-photo-compare-image-wrap'));
                const center = (rect.left + rect.width / 2 - photo.left) / photo.width;
                await app.closeShiftPhotoCompare(); app.closeModal();
                await app.deletePhotoManagerItem(b.id);
                const [last] = f.items('manager');
                return { before, after, tags, idsKept, center, lastMasks: last.globalMarks.length, lastPixels: await f.maskPixels(last) };
            } finally { window.confirm = confirm; }
        });
        assert.equal(result.before[0], 0); assert.ok(result.before[1] > 100); assert.equal(result.before[2], 0);
        assert.deepEqual(result.after, result.before.slice(1));
        assert.deepEqual(result.tags, [['inspect'], []]);
        assert.equal(result.idsKept, true);
        assert.ok(Math.abs(result.center - .5) < .01, 'reopened mosaic moved: ' + result.center);
        assert.deepEqual([result.lastMasks, result.lastPixels], [0, 0]);
    });

    await t.test('notebook reordering, removal and a new copy preserve legacy attachment identities', async () => {
        const result = await run(async () => {
            const f = window.photoOutputTest;
            await f.maskSecond('notebook');
            const [a, b, c] = f.items('notebook');
            app.setPhotoManagerTags(b.id, 'inspect');
            const row = f.rowElement('notebook'), list = row.querySelector('.shift-photo-previews');
            list.prepend(list.querySelectorAll('.shift-photo-item')[2]);
            await app.autoSaveShiftNotebook(true);
            const swapped = f.items('notebook');
            const afterReorder = await Promise.all(swapped.map(f.maskPixels));
            list.querySelectorAll('.shift-photo-item')[1].querySelector('.close-btn').click();
            await app.autoSaveShiftNotebook(true);
            row.querySelector('.shift-photo-input')._shiftPhotoAddSrc({ src: f.src, caption: 'D' });
            await app.autoSaveShiftNotebook(true);
            const remaining = f.items('notebook');
            const coordinates = await Promise.all(remaining.map(f.maskPixels));
            return { swapped: swapped.map(x => x.id), expected: [c.id, a.id, b.id], afterReorder,
                captions: remaining.map(x => x.caption), same: remaining[1].id === b.id, distinct: new Set(remaining.map(x => x.id)).size,
                tags: remaining.map(x => app.getPhotoManagerTags(x)), coordinates };
        });
        assert.deepEqual(result.swapped, result.expected);
        assert.deepEqual(result.afterReorder.map(Boolean), [false, false, true]);
        assert.deepEqual(result.captions, ['C', 'B', 'D']);
        assert.equal(result.same, true); assert.equal(result.distinct, 3);
        assert.deepEqual(result.tags, [[], ['inspect'], []]);
        assert.deepEqual(result.coordinates, [0, result.afterReorder[2], 0]);
    });

    await t.test('a failed annotated library save leaves the editor intact and retry writes one copy', async () => {
        const result = await run(async () => {
            const f = window.photoOutputTest; app.closeModal();
            const original = app.addPhotoManagerLibraryImage(f.src, 'original-proof');
            original.caption = 'save-proof';
            await store.save();
            app.openPhotoManagerEditor(original.id);
            const wrap = document.querySelector('#shift-photo-compare-overlay .shift-photo-compare-image-wrap');
            await wrap.querySelector(':scope > img').decode(); await f.settle();
            wrap.querySelector('.shift-photo-compare-mark-layer').insertAdjacentHTML('beforeend',
                app.getShiftPhotoCompareMarkHtml({ mode: 'circle', x: 50, y: 50, size: 24 }));
            app.syncShiftPhotoCompareMarks(wrap);
            await app.saveShiftPhotoCompare();
            await store.waitForSaveQueueIdle();
            const libraryCount = () => app.getPhotoManagerLibrary().filter(p => p.name.includes('save-proof')).length;
            const write = store.writeSaveSnapshot;
            let start, release, writes = 0;
            const started = new Promise(r => { start = r; }), gate = new Promise(r => { release = r; });
            let before, after;
            try {
                store.writeSaveSnapshot = async () => { writes++; start(); await gate; throw new DOMException('full', 'QuotaExceededError'); };
                const first = app.saveTransparentShiftPhotoCompareBaseImageToManager(wrap);
                const repeated = app.saveTransparentShiftPhotoCompareBaseImageToManager(wrap);
                await started;
                before = document.getElementById('shift-photo-compare-mode-hint').textContent;
                if (await app.closeShiftPhotoCompare()) throw Error('closed during a pending library write');
                release(); await Promise.all([first, repeated]); await store.waitForSaveQueueIdle();
                after = { count: libraryCount(), message: document.getElementById('shift-photo-compare-mode-hint').textContent,
                    mark: !!wrap.querySelector('.shift-photo-compare-mark.circle') };
            } finally { release(); store.writeSaveSnapshot = write; }
            wrap.querySelector('.shift-photo-compare-mark-layer').insertAdjacentHTML('beforeend',
                app.getShiftPhotoCompareMarkHtml({ mode: 'rect', x: 60, y: 60, size: 24 }));
            app.syncShiftPhotoCompareMarks(wrap);
            await app.saveShiftPhotoCompare();
            const originalMarks = app.getPhotoManagerLibrary().find(p => p.id === original.id).marks.map(m => m.mode);
            await Promise.all([app.saveTransparentShiftPhotoCompareBaseImageToManager(wrap), app.saveTransparentShiftPhotoCompareBaseImageToManager(wrap)]);
            const count = libraryCount();
            await app.closeShiftPhotoCompare();
            return { before, after, count, writes, originalMarks };
        });
        assert.deepEqual(result.originalMarks, ['circle', 'rect']);
        assert.doesNotMatch(result.before, /保存しました/);
        assert.match(result.after.message, /保存できません/);
        assert.deepEqual([result.after.count, result.after.mark, result.count, result.writes], [0, true, 1, 1]);

        const blank = await run(async () => {
            const size = app.getPhotoManagerLibrary().length;
            app.openPhotoManagerBlankShiftPhotoCompare();
            const wrap = document.querySelector('#shift-photo-compare-overlay .shift-photo-compare-image-wrap');
            await wrap.querySelector(':scope > img').decode();
            const layer = wrap.querySelector('.shift-photo-compare-mark-layer');
            layer.insertAdjacentHTML('beforeend', app.getShiftPhotoCompareMarkHtml({ mode: 'circle', x: 50, y: 50, size: 24 }));
            app.syncShiftPhotoCompareMarks(wrap);
            await app.saveTransparentShiftPhotoCompareBaseImageToManager(wrap);
            const id = app._shiftPhotoCompareContext.photoManagerBlankEditItemId;
            const original = app.getPhotoManagerLibrary().find(p => p.id === id).src;
            const photo = app.getShiftPhotoCompareDisplayImageRect(wrap), bounds = layer.getBoundingClientRect();
            layer.insertAdjacentHTML('beforeend', app.getShiftPhotoCompareMarkHtml({ mode: 'rect', size: 24,
                x: (photo.left + photo.width * .75 - bounds.left) * 100 / bounds.width,
                y: (photo.top + photo.height * .5 - bounds.top) * 100 / bounds.height }));
            app.syncShiftPhotoCompareMarks(wrap);
            app.openShiftPhotoCompareBaseImageTransparencyPreview(original, original, { sourceWrap: wrap, name: 'overwrite-proof' });
            const write = store.writeSaveSnapshot;
            let retained;
            try {
                store.writeSaveSnapshot = async () => { throw new DOMException('full', 'QuotaExceededError'); };
                await app.saveShiftPhotoCompareAlphaPreviewToManager();
                retained = !!document.getElementById('shift-photo-compare-alpha-preview')
                    && app.getPhotoManagerLibrary().find(p => p.id === id).src === original;
            } finally { store.writeSaveSnapshot = write; }
            await app.saveShiftPhotoCompareAlphaPreviewToManager();
            const dismissed = !document.getElementById('shift-photo-compare-alpha-preview');
            await app.closeShiftPhotoCompare();
            const saved = app.getPhotoManagerLibrary().find(p => p.id === id);
            return [retained, dismissed, app.getPhotoManagerLibrary().length - size, saved.src !== original, saved.photoCompareBlankEdit.marks.length];
        });
        assert.deepEqual(blank, [true, true, 1, true, 2]);
    });

    await t.test('the copied PNG retains alpha and composite export respects each source resolution', async () => {
        const output = await run(async () => {
            const { settle } = window.photoOutputTest;
            const source = document.createElement('canvas'); source.width = 160; source.height = 90;
            const paint = source.getContext('2d');
            paint.fillStyle = 'rgba(255,0,0,.5)'; paint.fillRect(20, 10, 20, 20);
            paint.fillStyle = 'red'; paint.fillRect(0, 40, 160, 10);
            const small = source.toDataURL();
            const open = async photos => {
                app.openShiftPhotoCompareWithPhotos(photos.map(src => ({ src })), {});
                const wraps = [...document.querySelectorAll('#shift-photo-compare-overlay .shift-photo-compare-image-wrap')];
                await Promise.all(wraps.map(w => w.querySelector(':scope > img').decode())); await settle();
                return wraps[0];
            };
            const info = async blob => {
                const bitmap = await createImageBitmap(blob);
                const c = document.createElement('canvas'); c.width = bitmap.width; c.height = bitmap.height;
                const k = c.getContext('2d'); k.drawImage(bitmap, 0, 0); bitmap.close();
                return [c.width, c.height, k.getImageData(0, 0, 1, 1).data[3], k.getImageData(25, 15, 1, 1).data[3]];
            };
            const wrap = await open([small]);
            let copied, downloaded;
            const descriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard'), download = app.downloadPhotoManagerBlob;
            try {
                Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
                    write: async items => { copied = await info(await items[0].getType('image/png')); }
                } });
                await app.copyShiftPhotoCompareVisibleImageToClipboard(wrap);
                const dialog = await app.exportShiftPhotoCompareImage();
                const button = [...dialog.querySelectorAll('button')].find(b => b.textContent === '画像を保存');
                while (button.disabled) await settle();
                app.downloadPhotoManagerBlob = blob => { downloaded = info(blob); };
                button.click();
                downloaded = await downloaded;
                dialog.close();
            } finally {
                if (descriptor) Object.defineProperty(navigator, 'clipboard', descriptor); else delete navigator.clipboard;
                app.downloadPhotoManagerBlob = download;
            }
            await app.closeShiftPhotoCompare();
            source.width = 640; source.height = 360;
            paint.fillStyle = 'green'; paint.fillRect(0, 0, 640, 360);
            await open([small, source.toDataURL()]);
            const composite = await app.renderShiftPhotoCompareAllVisibleImagesToCanvas(3200);
            const bytes = composite.getContext('2d').getImageData(0, 0, composite.width, composite.height).data;
            let min = Infinity, max = -1;
            for (let i = 0; i < bytes.length; i += 4) {
                if (bytes[i] > 220 && bytes[i + 1] < 30 && bytes[i + 3] > 250) {
                    const x = i / 4 % composite.width; min = Math.min(min, x); max = Math.max(max, x);
                }
            }
            return { copied, downloaded, redWidth: max - min + 1 };
        });
        assert.deepEqual(output.copied, [160, 90, 0, 128]); assert.deepEqual(output.downloaded, output.copied);
        assert.ok(output.redWidth >= 158 && output.redWidth <= 160, 'small image width in composite: ' + output.redWidth);
    });

    await reloadApp(page, 'reopen the saved attachment changes');
    await page.evaluate('maintenanceLazyFeatures.loadPhotoEffects().then(()=>true)');
    const persisted = await run(() => {
        const items = app.collectPhotoManagerItems().filter(i => i.source === 'shift' && i.title.endsWith(' notebook'));
        return [app.getPhotoManagerLibrary().filter(p => p.name.includes('save-proof')).length,
            items.filter(i => app.getPhotoManagerTags(i).includes('inspect')).map(i => i.caption)];
    });
    assert.deepEqual(persisted, [1, ['B']]);
});

test('image editor: awaited saves, redo, persistent versions, comparison and export preview', {timeout:180000}, async t=>{
    const harness=await launchHarness();t.after(()=>harness.close());const {page}=harness;
    await page.evaluate(`(async()=>{
        await maintenanceLazyFeatures.loadPhotoEffects();
        const canvas=document.createElement('canvas');canvas.width=2000;canvas.height=1000;const c=canvas.getContext('2d');c.fillStyle='#0f766e';c.fillRect(300,250,1000,500);
        await store.runAtomicSaveBatch(()=>{window.imageTestId=app.addPhotoManagerLibraryImage(canvas.toDataURL('image/png'),'画像検証').id;});
        await app.openPhotoManagerEditor(imageTestId);
        window.imageTestAddMark=(x=30)=>{app.pushShiftPhotoCompareUndo();const wrap=document.querySelector('.shift-photo-compare-image-wrap');wrap.querySelector('.shift-photo-compare-mark-layer').insertAdjacentHTML('beforeend',app.getShiftPhotoCompareMarkHtml({mode:'circle',x,y:50,size:60,color:'#dc2626'}));app.syncShiftPhotoCompareMarks(wrap);};
        window.imageTestFlush=async()=>{await Promise.allSettled([...(app._shiftPhotoCompareContext?.imagePendingSaves||[])]);};
        window.imageTestCount=()=>document.querySelectorAll('.shift-photo-compare-image-wrap .shift-photo-compare-mark:not([data-animation-ghost="1"])').length;
    })()`);
    await t.test('new photo editors have numeric scale labels with room for four digits', async () => {
        const result = await page.evaluate(`(() => {
            const values = ['shift-photo-compare-stretch-value','shift-photo-compare-stretch-y-value'].map(id=>document.getElementById(id).textContent);
            const clean = !document.querySelector('.shift-photo-compare-header').innerText.includes('undefined');
            app._shiftPhotoCompareMarkStretch = 1000; app._shiftPhotoCompareMarkStretchY = 1200;
            app.updateShiftPhotoCompareSizeControls('mosaic');
            const fits = ['shift-photo-compare-stretch-value','shift-photo-compare-stretch-y-value'].every(id=>{const el=document.getElementById(id);return el.scrollWidth<=el.clientWidth;});
            app._shiftPhotoCompareMarkStretch = 100; app._shiftPhotoCompareMarkStretchY = 100; app.updateShiftPhotoCompareSizeControls();
            return {values,clean,fits};
        })()`);
        assert.deepEqual(result.values, ['100','100']); assert.equal(result.clean,true); assert.equal(result.fits,true);
    });
    await t.test('save cannot report success before disk completion and failed close keeps the editor retryable',async()=>{
        const result=await page.evaluate(`(async()=>{
            const write=store.writeSaveSnapshot;let release;const gate=new Promise(r=>release=r);let done=false;
            try{
                store.writeSaveSnapshot=async function(...args){await gate;return write.apply(this,args);};
                imageTestAddMark();const saving=app.saveShiftPhotoCompare().then(result=>{done=true;return result;});
                await new Promise(r=>setTimeout(r,60));const pending={done,text:document.querySelector('.shift-photo-compare-save').textContent,status:document.getElementById('image-edit-save-status').textContent};
                release();const saved=await saving;
                store.writeSaveSnapshot=async()=>{throw Error('画像保存の失敗テスト');};
                imageTestAddMark(60);await imageTestFlush();const closed=await app.closeShiftPhotoCompare();
                const failed={closed,open:!!document.getElementById('shift-photo-compare-overlay'),count:imageTestCount(),status:document.getElementById('image-edit-save-status').textContent};
                store.writeSaveSnapshot=write;const retried=await app.saveShiftPhotoCompare();return {pending,saved,failed,retried};
            }finally{release?.();store.writeSaveSnapshot=write;}
        })()`);
        assert.equal(result.pending.done,false);assert.match(result.pending.text,/保存中/);assert.equal(result.saved,true);
        assert.deepEqual(result.failed,{closed:false,open:true,count:2,status:'保存失敗・再保存できます'});assert.equal(result.retried,true);
    });
    await t.test('undo and redo preserve annotation data and shortcuts leave text input and IME alone',async()=>{
        const result=await page.evaluate(`(async()=>{
            const counts=[imageTestCount()];document.querySelector('.shift-photo-compare-undo').click();await imageTestFlush();counts.push(imageTestCount());
            document.querySelector('.shift-photo-compare-redo').click();await imageTestFlush();counts.push(imageTestCount());
            document.getElementById('shift-photo-compare-overlay').focus();document.dispatchEvent(new KeyboardEvent('keydown',{key:'z',ctrlKey:true,bubbles:true}));await imageTestFlush();counts.push(imageTestCount());
            document.dispatchEvent(new KeyboardEvent('keydown',{key:'z',ctrlKey:true,shiftKey:true,bubbles:true}));await imageTestFlush();counts.push(imageTestCount());
            app.setImageEditToolbarCategory('text');const input=document.getElementById('shift-photo-compare-text-input');input.focus();document.dispatchEvent(new KeyboardEvent('keydown',{key:'z',ctrlKey:true,bubbles:true}));counts.push(imageTestCount());
            document.getElementById('shift-photo-compare-overlay').focus();document.dispatchEvent(new KeyboardEvent('keydown',{key:'z',ctrlKey:true,isComposing:true,bubbles:true}));counts.push(imageTestCount());
            app.undoShiftPhotoCompareMarkChange();imageTestAddMark(80);await imageTestFlush();const reset=document.querySelector('.shift-photo-compare-redo').disabled;await app.saveShiftPhotoCompare();return {counts,reset};
        })()`);
        assert.deepEqual(result.counts,[2,1,2,1,2,2,2]);assert.equal(result.reset,true);
    });
    await t.test('comparison is read-only and does not rewrite the current image or its saved data',async()=>{
        const result=await page.evaluate(`(async()=>{
            await imageTestFlush();const before=JSON.stringify(store.activeData),count=imageTestCount();
            document.getElementById('image-edit-compare').click();const showing=imageTestCount(),readonly=document.querySelector('.shift-photo-compare-grid').inert;
            app.undoShiftPhotoCompareMarkChange();const ignored=imageTestCount();document.getElementById('image-edit-compare').click();
            return {showing,readonly,ignored,restored:imageTestCount()===count,unchanged:before===JSON.stringify(store.activeData)};
        })()`);
        assert.deepEqual(result,{showing:0,readonly:true,ignored:0,restored:true,unchanged:true});
    });
    await t.test('saved versions survive close and reload, and restoring a version can itself be undone',async()=>{
        await page.evaluate('(async()=>{await app.saveShiftPhotoCompare();await app.closeShiftPhotoCompare();})()');
        await reloadApp(page,'image version reload');
        const result=await page.evaluate(`(async()=>{
            await maintenanceLazyFeatures.loadPhotoEffects();const item=app.getPhotoManagerLibrary().find(p=>p.name==='画像検証');window.imageTestId=item.id;await app.openPhotoManagerEditor(item.id);
            app.updateShiftPhotoCompareCaption(0,'点検後 点検完了');await app.saveShiftPhotoCompare();
            const versions=app.getImageEditVersions(),before=app.captureImageEditSnapshot();app.openImageEditVersions();
            const buttons=[...document.querySelectorAll('.image-edit-version button')];buttons.at(-1).click();
            const restored=app.captureImageEditSnapshot(),restoredCaption=document.querySelector('.shift-photo-compare-caption-input').value;app.undoShiftPhotoCompareMarkChange();await app.saveShiftPhotoCompare();
            return {count:versions.length,restored:restored.wraps[0].marks.length,undo:app.captureImageEditSnapshot().wraps[0].marks.length,original:before.wraps[0].marks.length,captionRestored:restoredCaption===restored.wraps[0].caption,captionUndone:document.querySelector('.shift-photo-compare-caption-input').value,role:app._shiftPhotoCompareContext.photos[0].role};
        })()`);
        assert.ok(result.count>=3);assert.equal(result.restored,0);assert.equal(result.undo,result.original);assert.equal(result.original,2);assert.equal(result.captionRestored,true);assert.equal(result.captionUndone,'点検後 点検完了');assert.equal(result.role,'after');
    });
    await t.test('export preview matches PNG transparency, JPEG background, dimensions and downloaded bytes',async()=>{
        await page.evaluate(`(()=>{const item=app.findPhotoManagerItem(imageTestId);app.openPhotoManagerExportSettings([item]);})()`);
        await page.waitFor("document.querySelector('.image-export-dialog .image-edit-dialog-actions button:last-child')?.disabled===false",'image export preview');
        const png=await page.evaluate(`(async()=>{
            const dialog=document.querySelector('.image-export-dialog'),image=dialog.querySelector('img');await image.decode();const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;const c=canvas.getContext('2d');c.drawImage(image,0,0);
            const output={width:image.naturalWidth,height:image.naturalHeight,alpha:c.getImageData(0,0,1,1).data[3],status:dialog.querySelector('[role=status]').textContent};
            const format=dialog.querySelector('[aria-label="形式"]'),size=dialog.querySelector('[aria-label="長辺の上限"]');format.value='jpeg';format.dispatchEvent(new Event('input'));size.value='1280';size.dispatchEvent(new Event('input'));return output;
        })()`);
        assert.equal(png.width,1920);assert.equal(png.height,960);assert.equal(png.alpha,0);assert.match(png.status,/1920.*960/);
        await page.waitFor("document.querySelector('.image-export-dialog .image-edit-dialog-actions button:last-child')?.disabled===false",'JPEG export preview');
        const jpeg=await page.evaluate(`(async()=>{
            const dialog=document.querySelector('.image-export-dialog'),image=dialog.querySelector('img');await image.decode();const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;const c=canvas.getContext('2d');c.drawImage(image,0,0);const pixel=[...c.getImageData(0,0,1,1).data];
            let captured;const download=app.downloadPhotoManagerBlob;try{app.downloadPhotoManagerBlob=(blob,name)=>captured={blob,name};await dialog.querySelector('.image-edit-dialog-actions button:last-child').onclick();}finally{app.downloadPhotoManagerBlob=download;}
            const bytes=new Uint8Array(await captured.blob.arrayBuffer());const output={pixel,width:image.naturalWidth,height:image.naturalHeight,mime:captured.blob.type,name:captured.name,signature:[bytes[0],bytes[1]]};dialog.close();return output;
        })()`);
        assert.deepEqual(jpeg.pixel,[255,255,255,255]);assert.equal(jpeg.width,1280);assert.equal(jpeg.height,640);assert.equal(jpeg.mime,'image/jpeg');assert.match(jpeg.name,/\.jpg$/);assert.deepEqual(jpeg.signature,[255,216]);
    });
    await t.test('bulk export uses the chosen format, unique names and a responsive preview',async()=>{
        await page.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
        await page.evaluate(`(()=>{const item=app.findPhotoManagerItem(imageTestId);app.openPhotoManagerExportSettings([item,item]);})()`);
        await page.waitFor("document.querySelector('.image-export-dialog .image-edit-dialog-actions button:last-child')?.disabled===false",'bulk preview');
        const result=await page.evaluate(`(async()=>{
            const dialog=document.querySelector('.image-export-dialog'),box=dialog.getBoundingClientRect();let captured;const download=app.downloadPhotoManagerBlob;
            try{app.downloadPhotoManagerBlob=(blob,name)=>captured={blob,name};await dialog.querySelector('.image-edit-dialog-actions button:last-child').onclick();}finally{app.downloadPhotoManagerBlob=download;}
            const entries=await app.readXlsxZipEntries(await captured.blob.arrayBuffer()),names=Object.keys(entries);const output={names,jpeg:names.every(n=>entries[n][0]===255&&entries[n][1]===216),fits:box.left>=0&&box.right<=innerWidth&&dialog.scrollWidth<=dialog.clientWidth,name:captured.name};dialog.close();return output;
        })()`);
        assert.equal(result.names.length,2);assert.equal(new Set(result.names).size,2);assert.ok(result.names.every(n=>n.endsWith('.jpg')));assert.equal(result.jpeg,true);assert.equal(result.fits,true);assert.match(result.name,/\.zip$/);
        await page.send('Emulation.clearDeviceMetricsOverride');
    });
    await t.test('global annotations persist and blank background undo survives a failed save and retry',async()=>{
        const result=await page.evaluate(`(async()=>{
            app.pushShiftPhotoCompareUndo();const layer=document.querySelector('.shift-photo-compare-global-layer');layer.insertAdjacentHTML('beforeend',app.getShiftPhotoCompareMarkHtml({mode:'arrow',x:50,y:50,size:70,color:'#dc2626'}));app.syncShiftPhotoCompareGlobalMarks(layer);await app.saveShiftPhotoCompare();await app.closeShiftPhotoCompare();
            await app.openPhotoManagerEditor(imageTestId);const globals=app._shiftPhotoCompareContext.globalMarks.length;await app.closeShiftPhotoCompare();
            await app.openShiftPhotoCompareWithPhotos([app.createShiftPhotoCompareBlankBasePhoto()],{source:'photoManagerBlank',title:'背景検証'});
            app.setShiftPhotoCompareBlankBaseColor('#ff0000');app.undoShiftPhotoCompareMarkChange();const undone=app.getShiftPhotoCompareBlankBaseColor();app.redoShiftPhotoCompareMarkChange();const redone=app.getShiftPhotoCompareBlankBaseColor();
            const write=store.writeSaveSnapshot;let failed;
            try{store.writeSaveSnapshot=async()=>{throw Error('白紙保存失敗')};failed=await app.saveShiftPhotoCompare();}finally{store.writeSaveSnapshot=write;}
            const retained=!!document.getElementById('shift-photo-compare-overlay'),retry=await app.saveShiftPhotoCompare(),id=app._shiftPhotoCompareContext.photoManagerBlankEditItemId;
            const saved=app.getPhotoManagerLibrary().find(p=>p.id===id).photoCompareBlankEdit.blankBaseColor;await app.closeShiftPhotoCompare();await app.openPhotoManagerBlankEdit(id);
            return {globals,undone,redone,failed,retained,retry,saved,reopened:app.getShiftPhotoCompareBlankBaseColor(),versions:app.getImageEditVersions().length};
        })()`);
        assert.equal(result.globals,1);assert.equal(result.undone,'#ffffff');assert.equal(result.redone,'#ff0000');assert.equal(result.failed,false);assert.equal(result.retained,true);assert.equal(result.retry,true);assert.equal(result.saved,'#ff0000');assert.equal(result.reopened,'#ff0000');assert.ok(result.versions>=2);
    });
});

test('image editor toolbar: categories, selection, keyboard, readonly and responsive canvas', { timeout: 180000 }, async t => {
    const harness=await launchHarness();t.after(()=>harness.close());const {page}=harness;
    await page.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
    const result=await page.evaluate(`(async()=>{
        await maintenanceLazyFeatures.loadPhotoEffects();
        const photo=app.createShiftPhotoCompareBlankBasePhoto('#dbeafe');
        photo.marks=[{mode:'text',x:40,y:40,size:60,text:'点検',color:'#dc2626'},{mode:'circle',x:65,y:60,size:60,color:'#dc2626'},{mode:'image',x:75,y:30,size:60,imageSrc:app.createShiftPhotoCompareBlankBaseSrc('#16a34a')}];
        await app.openShiftPhotoCompareWithPhotos([photo],{source:'photoManagerBlank',title:'ツールバー検証'});
        const overlay=document.getElementById('shift-photo-compare-overlay'),bar=overlay.querySelector('.shift-photo-compare-markbar');
        const visible=e=>e.getClientRects().length>0;
        const initial={category:app._shiftPhotoCompareContext.toolbarCategory,textHidden:!visible(bar.querySelector('.shift-photo-compare-text')),backgroundHidden:!visible(bar.querySelector('.shift-photo-compare-blank-background-controls')),undoVisible:visible(overlay.querySelector('.shift-photo-compare-undo')),height:overlay.querySelector('.shift-photo-compare-header').offsetHeight};
        app.selectShiftPhotoCompareMark(overlay.querySelector('.shift-photo-compare-mark.text'));
        const textCategory=app._shiftPhotoCompareContext.toolbarCategory,input=document.getElementById('shift-photo-compare-text-input');
        const before=JSON.stringify(app.captureImageEditSnapshot()),count=app._shiftPhotoCompareUndoStack.length;
        for(const key of ['image','background','output','draw','text'])document.getElementById('image-edit-tab-'+key).click();
        const preserved=before===JSON.stringify(app.captureImageEditSnapshot())&&count===app._shiftPhotoCompareUndoStack.length&&input===document.getElementById('shift-photo-compare-text-input')&&input.value==='点検';
        app.selectShiftPhotoCompareMark(overlay.querySelector('.shift-photo-compare-mark.image'));const imageCategory=app._shiftPhotoCompareContext.toolbarCategory;
        app.setShiftPhotoCompareMarkMode('circle');const drawCategory=app._shiftPhotoCompareContext.toolbarCategory;
        document.getElementById('image-edit-tab-background').click();const moved=app._shiftPhotoCompareMarkMode==='move';
        app.toggleShiftPhotoCompareBlankBackgroundPanel(true);document.getElementById('image-edit-tab-output').click();
        const closed=!document.getElementById('shift-photo-compare-blank-bg-panel').matches(':popover-open');
        const tab=document.getElementById('image-edit-tab-output');tab.focus();tab.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
        const keyboard=app._shiftPhotoCompareContext.toolbarCategory==='draw'&&document.activeElement.id==='image-edit-tab-draw';
        document.getElementById('image-edit-compare').click();document.getElementById('image-edit-tab-text').click();
        const readonly=overlay.querySelector('.image-edit-common-tools').inert&&overlay.querySelector('.image-edit-toolbar-tabs').inert&&app._shiftPhotoCompareContext.toolbarCategory==='draw'&&!document.getElementById('image-edit-compare').closest('[inert]');
        document.getElementById('image-edit-compare').click();const writable=!overlay.querySelector('.image-edit-common-tools').inert;
        app._shiftPhotoCompareContext._saving=true;document.getElementById('image-edit-tab-text').click();const savingProtected=app._shiftPhotoCompareContext.toolbarCategory==='draw';app._shiftPhotoCompareContext._saving=false;
        const reachable=new Set();for(const key of ['draw','text','image','background','output']){app.setImageEditToolbarCategory(key);for(const child of bar.children)if(!child.classList.contains('image-edit-category-hidden'))reachable.add(child);}
        const complete=reachable.size===bar.children.length;
        return {initial,textCategory,preserved,imageCategory,drawCategory,moved,closed,keyboard,readonly,writable,savingProtected,complete};
    })()`);
    assert.deepEqual({...result.initial,height:0},{category:'draw',textHidden:true,backgroundHidden:true,undoVisible:true,height:0});
    assert.ok(result.initial.height<260,'desktop toolbar is compact: '+result.initial.height);
    assert.equal(result.textCategory,'text');assert.equal(result.imageCategory,'image');assert.equal(result.drawCategory,'draw');
    for(const key of ['preserved','moved','closed','keyboard','readonly','writable','savingProtected','complete'])assert.equal(result[key],true,key);
    for(const [name,width,height] of [['desktop',1440,1000],['mobile',390,844],['small',360,640]]){
        await page.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
        for(const category of ['draw','text','image','background','output']){
            await page.evaluate(`document.getElementById('image-edit-tab-${category}').click()`);
            const layout=await page.evaluate(`(()=>{const o=document.getElementById('shift-photo-compare-overlay'),bar=o.querySelector('.shift-photo-compare-markbar'),header=o.querySelector('.shift-photo-compare-header'),picture=o.querySelector('.shift-photo-compare-image-wrap').getBoundingClientRect(),p=o.querySelector('.shift-photo-compare-panel');return {fits:p.scrollWidth<=p.clientWidth&&header.scrollWidth<=header.clientWidth&&bar.scrollWidth<=bar.clientWidth,barHeight:bar.offsetHeight,pictureHeight:Math.max(0,Math.min(picture.bottom,innerHeight)-Math.max(picture.top,0)),tabs:[...o.querySelectorAll('[role=tab]')].every(b=>{const r=b.getBoundingClientRect();return r.width>0&&r.left>=0&&r.right<=innerWidth&&b.scrollWidth<=b.clientWidth;}),save:o.querySelector('.shift-photo-compare-save').getBoundingClientRect().right<=innerWidth};})()`);
            if(process.env.PHOTO_TOOLBAR_SCREENSHOTS&&name!=='small'){
                const capture=await page.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(os.tmpdir(),'photo-toolbar-'+name+'-'+category+'.png'),Buffer.from(capture.data,'base64'));
            }
            if(!layout.fits) layout.widths=await page.evaluate(`['.shift-photo-compare-panel','.shift-photo-compare-header','.shift-photo-compare-markbar'].map(s=>{const e=document.querySelector(s);return [s,e.scrollWidth,e.clientWidth];})`);
            assert.equal(layout.fits,true,name+' '+category+' fits: '+JSON.stringify(layout));assert.equal(layout.tabs,true,name+' tabs fit');assert.equal(layout.save,true,name+' save visible');
            assert.ok(layout.barHeight<=162,name+' bounded settings');assert.ok(layout.pictureHeight>130,name+' '+category+' photo remains visible: '+layout.pictureHeight);
        }
    }
    const pixels=await page.evaluate(`(async()=>{const wrap=document.querySelector('.shift-photo-compare-image-wrap');await wrap.querySelector(':scope > img').decode();const c=await app.renderShiftPhotoCompareWrapToCanvas(wrap,800);return [...c.getContext('2d').getImageData(10,10,1,1).data];})()`);
    assert.deepEqual(pixels,[219,234,254,255]);
    await page.evaluate('app.closeShiftPhotoCompare()');
});

test('photo background gradient: controls, pixels, undo, persistence and templates', { timeout: 180000 }, async t => {
    const harness = await launchHarness();
    t.after(() => harness.close());
    const { page } = harness;
    await page.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
    const result = await page.evaluate(`(async () => {
        await maintenanceLazyFeatures.loadPhotoEffects();
        await app.openShiftPhotoCompareWithPhotos([], { source: 'photoManagerBlank', title: 'Gradient test' });
        document.querySelector('.shift-photo-compare-blank-bg-toggle').click();
        document.querySelector('[data-bg-mode="gradient"]').click();
        const end = document.querySelector('.shift-photo-compare-blank-bg-end-color input');
        end.value = '#336699'; end.dispatchEvent(new Event('change', { bubbles: true }));
        const direction = document.querySelector('.shift-photo-compare-blank-bg-direction');
        direction.value = 'horizontal'; direction.dispatchEvent(new Event('change', { bubbles: true }));
        const wrap = document.querySelector('.shift-photo-compare-image-wrap');
        const image = wrap.querySelector(':scope > img'); await image.decode();
        const exported = await app.renderShiftPhotoCompareWrapToCanvas(wrap, 1600);
        const c = exported.getContext('2d');
        const pixels = [10, exported.width - 11].map(x => [...c.getImageData(x, Math.floor(exported.height / 2), 1, 1).data]);
        app.undoShiftPhotoCompareMarkChange(); const undone = direction.value;
        app.redoShiftPhotoCompareMarkChange(); const redone = direction.value;
        document.querySelector('[data-bg-mode="solid"]').click();
        const solidHidden = document.querySelector('.shift-photo-compare-blank-bg-gradient-options').hidden;
        app.undoShiftPhotoCompareMarkChange();
        const restored = { visible: !document.querySelector('.shift-photo-compare-blank-bg-gradient-options').hidden, color: end.value };
        const saved = await app.saveShiftPhotoCompare();
        window.gradientTestId = app._shiftPhotoCompareContext.photoManagerBlankEditItemId;
        const edit = app.getPhotoManagerLibrary().find(p => p.id === gradientTestId).photoCompareBlankEdit;
        await app.closeShiftPhotoCompare();
        return { pixels, undone, redone, solidHidden, restored, saved, gradient: edit.blankBaseGradient };
    })()`);
    assert.equal(result.pixels[0][3], 255);
    assert.ok(result.pixels[0][0] > 245 && result.pixels[0][1] > 245 && result.pixels[0][2] > 245);
    assert.ok(Math.abs(result.pixels[1][0] - 51) < 5 && Math.abs(result.pixels[1][1] - 102) < 5 && Math.abs(result.pixels[1][2] - 153) < 5);
    assert.equal(result.undone, 'vertical'); assert.equal(result.redone, 'horizontal');
    assert.equal(result.solidHidden, true); assert.deepEqual(result.restored, { visible: true, color: '#336699' });
    assert.equal(result.saved, true);
    assert.deepEqual(result.gradient, { enabled: true, color: '#336699', direction: 'horizontal', type: 'linear', centerX: 50, centerY: 50 });
    await reloadApp(page, 'gradient reload');
    const reopened = await page.evaluate(`(async () => {
        await maintenanceLazyFeatures.loadPhotoEffects();
        const item = app.getPhotoManagerLibrary().find(p => p.photoCompareBlankEdit?.blankBaseGradient?.enabled);
        await app.openPhotoManagerBlankEdit(item.id);
        const gradient = app._shiftPhotoCompareContext.photos[0].blankBaseGradient;
        const color = document.querySelector('.shift-photo-compare-blank-bg-end-color input').value;
        app.savePhotoManagerBlankTemplate(item.id);
        await app.closeShiftPhotoCompare();
        app.openPhotoManagerBlankTemplate(app.getPhotoManagerBlankTemplates()[0].id);
        await document.querySelector('.shift-photo-compare-image-wrap > img').decode();
        return { gradient, color, template: app._shiftPhotoCompareContext.photos[0].blankBaseGradient };
    })()`);
    assert.deepEqual(reopened.gradient, result.gradient);
    assert.deepEqual(reopened.template, result.gradient);
    assert.equal(reopened.color, '#336699');
    for (const [name, width, height] of [['desktop', 1440, 1000], ['mobile', 390, 844]]) {
        await page.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
        const layout = await page.evaluate(`(() => {
            const controls = document.querySelector('.shift-photo-compare-blank-background-controls');
            controls.querySelector('.shift-photo-compare-blank-bg-toggle').scrollIntoView({block:'center', inline:'nearest'});
            app.toggleShiftPhotoCompareBlankBackgroundPanel(true);
            return [...controls.querySelectorAll('button,input,select')].filter(el=>el.getClientRects().length).map(el => { const r=el.getBoundingClientRect(); return {left:r.left,right:r.right,width:r.width,height:r.height}; });
        })()`);
        assert.ok(layout.every(r => r.width > 0 && r.height > 0 && r.left >= 0 && r.right <= width), name + ' background controls fit');
        if (process.env.PHOTO_GRADIENT_SCREENSHOTS) {
            const capture = await page.send('Page.captureScreenshot', { format: 'png' });
            fs.writeFileSync(path.join(os.tmpdir(), `photo-gradient-${name}.png`), Buffer.from(capture.data, 'base64'));
        }
    }
    await page.evaluate('app.closeShiftPhotoCompare()');
});

test('photo background radial: panel, center preview, swap, export and saved state', { timeout: 180000 }, async t => {
    const harness = await launchHarness(); t.after(() => harness.close()); const { page } = harness;
    await page.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
    const result = await page.evaluate(`(async () => {
        await maintenanceLazyFeatures.loadPhotoEffects();
        await app.openShiftPhotoCompareWithPhotos([], { source:'photoManagerBlank', title:'Radial test' });
        if (document.querySelector('.shift-photo-compare-header').innerText.includes('undefined')) throw Error('Uninitialized photo controls');
        const panel = document.getElementById('shift-photo-compare-blank-bg-panel');
        const collapsed = !panel.matches(':popover-open');
        document.querySelector('.shift-photo-compare-blank-bg-toggle').click();
        document.querySelector('[data-bg-mode="gradient"]').click();
        const end = panel.querySelector('.shift-photo-compare-blank-bg-end-color input');
        end.value = '#336699'; end.dispatchEvent(new Event('change', {bubbles:true}));
        panel.querySelector('[data-bg-type="radial"]').click();
        const x = panel.querySelector('[data-bg-center="centerX"]'), y = panel.querySelector('[data-bg-center="centerY"]');
        const historyCount = app._shiftPhotoCompareUndoStack.length;
        x.value='25'; x.dispatchEvent(new Event('input', {bubbles:true}));
        const preview = { unchanged:app._shiftPhotoCompareContext.photos[0].blankBaseGradient.centerX === 50, noUndo:app._shiftPhotoCompareUndoStack.length === historyCount, src:decodeURIComponent(panel.querySelector('.shift-photo-compare-blank-bg-preview').style.backgroundImage) };
        x.dispatchEvent(new Event('change', {bubbles:true}));
        y.value='75'; y.dispatchEvent(new Event('change', {bubbles:true}));
        const beforeSwap = app.captureImageEditSnapshot();
        const beforeCount = app._shiftPhotoCompareUndoStack.length;
        panel.querySelector('.shift-photo-compare-blank-bg-swap').click();
        const once = app._shiftPhotoCompareUndoStack.length === beforeCount + 1;
        app.undoShiftPhotoCompareMarkChange();
        const undone = JSON.stringify(app.captureImageEditSnapshot()) === JSON.stringify(beforeSwap);
        app.redoShiftPhotoCompareMarkChange();
        const photo = app._shiftPhotoCompareContext.photos[0];
        const wrap = document.querySelector('.shift-photo-compare-image-wrap'); await wrap.querySelector(':scope > img').decode();
        const canvas = await app.renderShiftPhotoCompareWrapToCanvas(wrap, 1600), c = canvas.getContext('2d');
        const center = [...c.getImageData(Math.round(canvas.width*.25),Math.round(canvas.height*.75),1,1).data];
        const corner = [...c.getImageData(canvas.width-1,0,1,1).data];
        const colors = [photo.blankBaseColor,photo.blankBaseGradient.color];
        document.querySelector('[data-bg-mode="solid"]').click();
        document.querySelector('[data-bg-mode="gradient"]').click();
        const preserved = JSON.parse(JSON.stringify(photo.blankBaseGradient));
        await app.saveShiftPhotoCompare();
        const id = app._shiftPhotoCompareContext.photoManagerBlankEditItemId;
        await app.closeShiftPhotoCompare(); await app.openPhotoManagerBlankEdit(id);
        return {collapsed,preview,once,undone,center,corner,colors,preserved,reopened:app._shiftPhotoCompareContext.photos[0].blankBaseGradient};
    })()`);
    assert.equal(result.collapsed, true); assert.equal(result.preview.unchanged, true); assert.equal(result.preview.noUndo, true);
    assert.match(result.preview.src, /cx="400" cy="500"/);
    assert.equal(result.once, true); assert.equal(result.undone, true);
    assert.deepEqual(result.colors, ['#336699', '#ffffff']);
    assert.ok(Math.abs(result.center[0]-51)<5 && Math.abs(result.center[1]-102)<5 && Math.abs(result.center[2]-153)<5);
    assert.ok(result.corner.slice(0,3).every(v=>v>245));
    assert.deepEqual(result.reopened, result.preserved);
    assert.equal(result.reopened.type, 'radial'); assert.equal(result.reopened.centerX, 25); assert.equal(result.reopened.centerY, 75);
    for (const [name, width, height] of [['desktop',1440,1000], ['mobile',390,844]]) {
        await page.send('Emulation.setDeviceMetricsOverride', {width,height,deviceScaleFactor:1,mobile:false});
        await page.evaluate(`document.querySelector('.shift-photo-compare-blank-bg-toggle').scrollIntoView({block:'center'});app.toggleShiftPhotoCompareBlankBackgroundPanel(true)`);
        await page.waitFor("document.querySelector('.shift-photo-compare-blank-bg-toggle').getAttribute('aria-expanded')==='true'", 'background panel');
        const bounds = await page.evaluate(`(() => { const p=document.getElementById('shift-photo-compare-blank-bg-panel'),r=p.getBoundingClientRect(),b=document.querySelector('.shift-photo-compare-blank-bg-toggle');return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,overflow:p.scrollWidth>p.clientWidth,buttonFits:b.scrollWidth<=b.clientWidth,labelColor:getComputedStyle(p.querySelector('label span')).color}; })()`);
        assert.ok(bounds.left>=0 && bounds.right<=width && bounds.top>=0 && bounds.bottom<=height && !bounds.overflow, name+' panel fits');
        assert.equal(bounds.buttonFits, true); assert.equal(bounds.labelColor, 'rgb(51, 65, 85)');
        if (process.env.PHOTO_GRADIENT_SCREENSHOTS) {
            const capture = await page.send('Page.captureScreenshot', {format:'png'});
            fs.writeFileSync(path.join(os.tmpdir(), `photo-radial-${name}.png`), Buffer.from(capture.data,'base64'));
        }
        await page.send('Input.dispatchKeyEvent', {type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
        await page.send('Input.dispatchKeyEvent', {type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
        await page.waitFor("document.querySelector('.shift-photo-compare-blank-bg-toggle').getAttribute('aria-expanded')==='false'", 'background panel closes');
        assert.equal(await page.evaluate("!!document.getElementById('shift-photo-compare-overlay')"), true);
    }
    await page.evaluate("document.querySelector('.shift-photo-compare-blank-bg-toggle').click()");
    await page.waitFor("document.getElementById('shift-photo-compare-blank-bg-panel').matches(':popover-open')", 'toggle opens panel');
    await page.evaluate("document.querySelector('.shift-photo-compare-blank-bg-toggle').click()");
    await page.waitFor("!document.getElementById('shift-photo-compare-blank-bg-panel').matches(':popover-open')", 'toggle closes panel');
    await page.evaluate("document.querySelector('.shift-photo-compare-blank-bg-toggle').click()");
    await page.send('Input.dispatchMouseEvent', {type:'mousePressed',x:100,y:30,button:'left',clickCount:1});
    await page.send('Input.dispatchMouseEvent', {type:'mouseReleased',x:100,y:30,button:'left',clickCount:1});
    await page.waitFor("!document.getElementById('shift-photo-compare-blank-bg-panel').matches(':popover-open')", 'outside click closes panel');
    assert.equal(await page.evaluate("!!document.getElementById('shift-photo-compare-overlay')"), true);
    await page.evaluate('app.closeShiftPhotoCompare()');
});

test('photo background foil: patterns, preview, export, undo, save and templates', { timeout: 180000 }, async t => {
    const harness = await launchHarness(); t.after(() => harness.close()); const { page } = harness;
    await page.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
    const result = await page.evaluate(`(async () => {
        await maintenanceLazyFeatures.loadPhotoEffects();
        await app.openShiftPhotoCompareWithPhotos([], {source:'photoManagerBlank',title:'キラ背景'});
        document.querySelector('.shift-photo-compare-blank-bg-toggle').click();
        document.querySelector('[data-bg-mode="foil"]').click();
        const panel = document.getElementById('shift-photo-compare-blank-bg-panel');
        const photo = app._shiftPhotoCompareContext.photos[0];
        const selected = panel.querySelector('[data-bg-mode="foil"]').getAttribute('aria-pressed') === 'true';
        const slider = panel.querySelector('[data-bg-foil="strength"]');
        const before = JSON.stringify(app.captureImageEditSnapshot()), count = app._shiftPhotoCompareUndoStack.length;
        slider.value = '95'; slider.dispatchEvent(new Event('input', {bubbles:true}));
        const previewOnly = photo.blankBaseGradient.foil.strength === 80 && app._shiftPhotoCompareUndoStack.length === count;
        const previewChanged = decodeURIComponent(panel.querySelector('.shift-photo-compare-blank-bg-preview').style.backgroundImage).includes('opacity="0.95"');
        slider.dispatchEvent(new Event('change', {bubbles:true}));
        const once = app._shiftPhotoCompareUndoStack.length === count + 1;
        app.undoShiftPhotoCompareMarkChange(); const undone = JSON.stringify(app.captureImageEditSnapshot()) === before;
        app.redoShiftPhotoCompareMarkChange(); const redone = photo.blankBaseGradient.foil.strength === 95;
        const wrap = document.querySelector('.shift-photo-compare-image-wrap'), image = wrap.querySelector(':scope > img');
        const patterns = [], samples = [];
        for (const pattern of ['prism','diamond','crystal','gold','silver','stars']) {
            const select = panel.querySelector('[data-bg-foil-pattern]'); select.value = pattern; select.dispatchEvent(new Event('change',{bubbles:true}));
            await image.decode(); const canvas = await app.renderShiftPhotoCompareWrapToCanvas(wrap, 800), c = canvas.getContext('2d');
            const pixels = []; for(let y=20;y<canvas.height;y+=23) for(let x=20;x<canvas.width;x+=29) pixels.push([...c.getImageData(x,y,1,1).data]);
            const colors = new Set(pixels.map(p=>p.slice(0,3).map(v=>Math.round(v/16)).join(','))).size;
            const opaque = pixels.every(p=>p[3]===255);
            const mean = [0,1,2].map(channel=>pixels.reduce((sum,p)=>sum+p[channel],0)/pixels.length);
            patterns.push({pattern,colors,opaque,mean,signature:pixels.slice(0,100).map(p=>p.join(',')).join(';')});
            samples.push(canvas.toDataURL());
        }
        window.foilPatternImages = samples;
        const angle = panel.querySelector('[data-bg-foil="angle"]'); angle.value='70'; angle.dispatchEvent(new Event('change',{bubbles:true}));
        const scale = panel.querySelector('[data-bg-foil="scale"]'); scale.value='110'; scale.dispatchEvent(new Event('change',{bubbles:true}));
        app.setShiftPhotoCompareBlankFoil({strength:0}); app.setShiftPhotoCompareBlankBaseColor('#123456');
        await image.decode(); const zero = await app.renderShiftPhotoCompareWrapToCanvas(wrap, 800);
        const zeroPixel = [...zero.getContext('2d').getImageData(100,100,1,1).data];
        app.setShiftPhotoCompareBlankBaseColor('#ffffff'); app.setShiftPhotoCompareBlankFoil({strength:95});
        const expected = JSON.parse(JSON.stringify(photo.blankBaseGradient));
        document.querySelector('[data-bg-mode="solid"]').click(); const disabled = !photo.blankBaseGradient.foil.enabled;
        document.querySelector('[data-bg-mode="foil"]').click(); const retained = JSON.stringify(photo.blankBaseGradient) === JSON.stringify(expected);
        const saved = await app.saveShiftPhotoCompare(); window.foilTestId = app._shiftPhotoCompareContext.photoManagerBlankEditItemId;
        await app.closeShiftPhotoCompare();
        return {selected,previewOnly,previewChanged,once,undone,redone,patterns,zeroPixel,disabled,retained,saved,expected};
    })()`);
    assert.equal(result.selected,true); assert.equal(result.previewOnly,true); assert.equal(result.previewChanged,true);
    assert.equal(result.once,true); assert.equal(result.undone,true); assert.equal(result.redone,true);
    assert.ok(result.patterns.every(p=>p.colors>(p.pattern==='silver'?8:15) && p.opaque), JSON.stringify(result.patterns.map(({pattern,colors,opaque})=>({pattern,colors,opaque}))));
    assert.equal(new Set(result.patterns.map(p=>p.signature)).size,6);
    const gold = result.patterns.find(p=>p.pattern==='gold'), silver = result.patterns.find(p=>p.pattern==='silver');
    assert.ok(gold.mean[0]-gold.mean[2]>40, 'gold has a warm metallic tint');
    assert.ok(Math.max(...silver.mean)-Math.min(...silver.mean)<20, 'silver keeps a neutral metallic tint');
    assert.deepEqual(result.zeroPixel,[18,52,86,255]);
    assert.equal(result.disabled,true); assert.equal(result.retained,true); assert.equal(result.saved,true);
    if (process.env.PHOTO_FOIL_SCREENSHOTS) {
        const patterns = ['prism','diamond','crystal','gold','silver','stars'];
        for (let i=0;i<patterns.length;i++) {
            const sample = await page.evaluate(`foilPatternImages[${i}]`);
            fs.writeFileSync(path.join(os.tmpdir(), 'photo-foil-'+patterns[i]+'.png'), Buffer.from(sample.split(',')[1],'base64'));
        }
    }
    await reloadApp(page, 'foil reload');
    const reopened = await page.evaluate(`(async()=>{
        await maintenanceLazyFeatures.loadPhotoEffects();
        const item = app.getPhotoManagerLibrary().find(p=>p.photoCompareBlankEdit?.blankBaseGradient?.foil?.enabled);
        await app.openPhotoManagerBlankEdit(item.id);
        const gradient = JSON.parse(JSON.stringify(app._shiftPhotoCompareContext.photos[0].blankBaseGradient));
        app.savePhotoManagerBlankTemplate(item.id); await app.closeShiftPhotoCompare();
        app.openPhotoManagerBlankTemplate(app.getPhotoManagerBlankTemplates()[0].id);
        await document.querySelector('.shift-photo-compare-image-wrap > img').decode();
        return {gradient,template:app._shiftPhotoCompareContext.photos[0].blankBaseGradient};
    })()`);
    assert.deepEqual(reopened.gradient,result.expected); assert.deepEqual(reopened.template,result.expected);
    for (const [name,width,height] of [['desktop',1440,1000],['mobile',390,844]]) {
        await page.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
        await page.evaluate("document.querySelector('.shift-photo-compare-blank-bg-toggle').scrollIntoView({block:'center'});app.toggleShiftPhotoCompareBlankBackgroundPanel(true)");
        const fits = await page.evaluate(`(()=>{const p=document.getElementById('shift-photo-compare-blank-bg-panel'),r=p.getBoundingClientRect();return !p.innerText.includes('undefined')&&p.scrollWidth<=p.clientWidth&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&[...p.querySelectorAll('button,select,input')].filter(e=>e.getClientRects().length).every(e=>e.scrollWidth<=e.clientWidth);})()`);
        assert.equal(fits,true,name+' foil controls fit');
        if(process.env.PHOTO_FOIL_SCREENSHOTS){const capture=await page.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(os.tmpdir(),'photo-foil-'+name+'.png'),Buffer.from(capture.data,'base64'));}
    }
    await page.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
    for (const pattern of ['gold','silver','stars']) {
        const restored = await page.evaluate(`(async()=>{
            app.setShiftPhotoCompareBlankFoil({pattern:'${pattern}'});
            const snapshot = async()=>{
                const wrap=document.querySelector('.shift-photo-compare-image-wrap');await wrap.querySelector(':scope > img').decode();
                return (await app.renderShiftPhotoCompareWrapToCanvas(wrap,800)).toDataURL();
            };
            const before=await snapshot();const saved=await app.saveShiftPhotoCompare();
            const id=app._shiftPhotoCompareContext.photoManagerBlankEditItemId;
            await app.closeShiftPhotoCompare();await app.openPhotoManagerBlankEdit(id);
            return {saved,pattern:app._shiftPhotoCompareContext.photos[0].blankBaseGradient.foil.pattern,pixelsMatch:before===await snapshot(),selected:document.querySelector('[data-bg-foil-pattern]').value};
        })()`);
        assert.deepEqual(restored,{saved:true,pattern,pixelsMatch:true,selected:pattern});
    }
    await page.evaluate('app.closeShiftPhotoCompare()');
});

test('photo palette: destinations, recent colors and non-destructive hover previews', { timeout: 180000 }, async t => {
    const harness=await launchHarness();t.after(()=>harness.close());const {page}=harness;
    await page.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
    await page.evaluate(`(async()=>{
        await maintenanceLazyFeatures.loadPhotoEffects();
        const photo=app.createShiftPhotoCompareBlankBasePhoto('#336699',{enabled:true,color:'#ffffff'});
        photo.marks=[{mode:'circle',x:30,y:45,size:70,color:'#dc2626'},{mode:'text',x:55,y:35,size:50,text:'点検',color:'#dc2626'},{mode:'boxedText',x:55,y:65,size:90,text:'確認',color:'#111111',fillColor:'#ffffff',textColor:'#111111'}];
        await app.openShiftPhotoCompareWithPhotos([photo],{source:'photoManagerBlank',title:'パレット検証'});
        window.paletteSelect=target=>{const select=document.querySelector('.shift-photo-compare-picker-target');select.value=target;select.dispatchEvent(new Event('change',{bubbles:true}));};
        window.paletteSwatch=color=>document.querySelector('.shift-photo-compare-picker-matrix .shift-photo-compare-picker-swatch[data-color="'+color+'"]');
        window.paletteHover=color=>paletteSwatch(color).dispatchEvent(new PointerEvent('pointerover',{bubbles:true,pointerType:'mouse'}));
        window.palettePick=color=>paletteSwatch(color).dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'mouse',button:0}));
        app.pickShiftPhotoCompareScreenColor('blank');
    })()`);
    const background=await page.evaluate(`(async()=>{
        const photo=app._shiftPhotoCompareContext.photos[0],before=JSON.stringify(photo),undo=app._shiftPhotoCompareUndoStack.length;
        paletteHover('#22c55e');
        const preview=!!document.querySelector('.shift-palette-background-preview'),unmodified=before===JSON.stringify(photo)&&undo===app._shiftPhotoCompareUndoStack.length&&app.getShiftPhotoComparePaletteRecentColors().length===0;
        document.getElementById('shift-photo-compare-picker-palette').dispatchEvent(new PointerEvent('pointerleave'));
        const reverted=!document.querySelector('.shift-palette-background-preview');
        palettePick('#22c55e');paletteSelect('blankEnd');paletteHover('#2563eb');palettePick('#2563eb');
        const applied={start:photo.blankBaseColor,end:photo.blankBaseGradient.color,recent:app.getShiftPhotoComparePaletteRecentColors()};
        app.undoShiftPhotoCompareMarkChange();const undone=photo.blankBaseGradient.color;app.redoShiftPhotoCompareMarkChange();
        return {preview,unmodified,reverted,applied,undone};
    })()`);
    assert.equal(background.preview,true);assert.equal(background.unmodified,true);assert.equal(background.reverted,true);
    assert.deepEqual(background.applied,{start:'#22c55e',end:'#2563eb',recent:['#2563eb','#22c55e']});assert.equal(background.undone,'#ffffff');
    const marks=await page.evaluate(`(()=>{
        app.setShiftPhotoCompareMarkModeDirect('move');const rows=[];
        for(const [mode,target,key] of [['circle','border','color'],['text','text','color'],['boxedText','text','textColor'],['boxedText','fill','fillColor']]){
            const mark=document.querySelector('.shift-photo-compare-mark-layer .shift-photo-compare-mark.'+mode);app.selectShiftPhotoCompareMark(mark);paletteSelect(target);
            const before=JSON.stringify(app.captureImageEditSnapshot()),original=mark.dataset[key],count=app._shiftPhotoCompareUndoStack.length;
            paletteHover('#f97316');const copy=document.querySelector('.shift-palette-mark-preview');
            const diagnostic={copy:!!copy,color:copy?.dataset[key],originalVisibility:getComputedStyle(mark).visibility,copyVisibility:copy&&getComputedStyle(copy).visibility,selected:app.getShiftPhotoCompareStyleTargetMarks().length};
            const visible=!!copy&&copy.dataset[key]==='#f97316'&&getComputedStyle(mark).visibility==='hidden'&&getComputedStyle(copy).visibility!=='hidden';
            const clean=mark.dataset[key]===original&&count===app._shiftPhotoCompareUndoStack.length;
            app.clearShiftPhotoComparePalettePreview();const restored=before===JSON.stringify(app.captureImageEditSnapshot())&&getComputedStyle(mark).visibility!=='hidden';
            paletteHover('#f97316');palettePick('#f97316');rows.push({mode,target,visible,clean,restored,applied:mark.dataset[key]==='#f97316',noGhost:!document.querySelector('.shift-palette-mark-preview'),diagnostic});
        }
        return rows;
    })()`);
    for(const row of marks)for(const key of ['visible','clean','restored','applied','noGhost'])assert.equal(row[key],true,row.mode+' '+row.target+' '+key+' '+JSON.stringify(row.diagnostic));
    const saved=await page.evaluate(`(async()=>{
        for(let i=0;i<12;i++)app.rememberShiftPhotoComparePaletteColor('#'+i.toString(16).padStart(6,'0'));
        app.rememberShiftPhotoComparePaletteColor('#00000A');const recent=app.getShiftPhotoComparePaletteRecentColors();
        paletteSelect('blank');paletteHover('#f97316');
        const rendered=await app.renderShiftPhotoCompareWrapToCanvas(document.querySelector('.shift-photo-compare-image-wrap'),800);
        const noPreview=!document.querySelector('.shift-palette-background-preview'),pixels=[...rendered.getContext('2d').getImageData(0,0,1,1).data];
        paletteHover('#f97316');await app.saveShiftPhotoCompare();const id=app._shiftPhotoCompareContext.photoManagerBlankEditItemId;
        const color=app._shiftPhotoCompareContext.photos[0].blankBaseColor;await app.closeShiftPhotoCompare();
        return {id,recent,noPreview,pixels,color};
    })()`);
    assert.equal(saved.recent.length,10);assert.equal(saved.recent[0],'#00000a');assert.equal(new Set(saved.recent).size,10);
    assert.equal(saved.noPreview,true);assert.equal(saved.color,'#22c55e');assert.ok(saved.pixels[1]>150&&saved.pixels[0]<80);
    await reloadApp(page,'palette recent colors reload');
    const restored=await page.evaluate(`(async()=>{await maintenanceLazyFeatures.loadPhotoEffects();await app.openPhotoManagerBlankEdit(${JSON.stringify(saved.id)});app.pickShiftPhotoCompareScreenColor('blank');return app.getShiftPhotoComparePaletteRecentColors();})()`);
    assert.deepEqual(restored,saved.recent);
    for(const [name,width,height] of [['desktop',1440,1000],['mobile',390,844],['small',360,640]]){
        await page.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
        const fits=await page.evaluate(`(()=>{app.positionShiftPhotoComparePickerPalette();const p=document.getElementById('shift-photo-compare-picker-palette'),r=p.getBoundingClientRect(),select=p.querySelector('select').getBoundingClientRect();return {fits:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight,noOverflow:p.scrollWidth<=p.clientWidth,selectFits:select.width>0&&select.right<=r.right};})()`);
        assert.equal(fits.fits,true,name+' palette fits');assert.equal(fits.noOverflow,true,name+' no horizontal overflow');assert.equal(fits.selectFits,true,name+' target fits');
        if(process.env.PHOTO_PALETTE_SCREENSHOTS){const capture=await page.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(os.tmpdir(),'photo-palette-'+name+'.png'),Buffer.from(capture.data,'base64'));}
    }
    await page.evaluate('app.closeShiftPhotoCompare()');
});

test('photo palette previews table cells, outlines and polyline fills without storing ghosts', { timeout: 180000 }, async t => {
    const harness=await launchHarness();t.after(()=>harness.close());const {page}=harness;
    const result=await page.evaluate(`(async()=>{
        await maintenanceLazyFeatures.loadPhotoEffects();
        const photo=app.createShiftPhotoCompareBlankBasePhoto('#ffffff');
        photo.marks=[{mode:'table',x:50,y:50,size:80,tableRows:2,tableCols:2,color:'#111111'}, {mode:'polyline',points:[{x:15,y:15},{x:35,y:15},{x:35,y:35},{x:15,y:35},{x:15,y:15}],color:'#dc2626',polylineFill:true,polylineFillColor:'#ffffff',polylineFillOpacity:1}];
        await app.openShiftPhotoCompareWithPhotos([photo],{source:'photoManagerBlank',title:'Palette advanced preview'});
        app.setShiftPhotoCompareMarkModeDirect('move');const rows=[];
        const swatch=()=>document.querySelector('.shift-photo-compare-picker-matrix [data-color="#2563eb"]');
        for(const kind of ['tableFill','tableText','outline','region']){
            const mark=document.querySelector('.shift-photo-compare-mark-layer .'+(kind.startsWith('table')?'table':'polyline'));
            app.selectShiftPhotoCompareMark(mark);
            if(kind==='outline')await app.pickShiftPhotoCompareOutlineColor(mark,'outer');
            else if(kind==='region')await app.pickShiftPhotoComparePolylineFillColor(mark,0,20);
            else app.setShiftPhotoComparePaletteTarget(kind==='tableFill'?'fill':'text');
            const original=JSON.stringify(mark.dataset),undo=app._shiftPhotoCompareUndoStack.length;
            swatch().dispatchEvent(new PointerEvent('pointerover',{bubbles:true,pointerType:'mouse'}));
            const copy=document.querySelector('.shift-palette-mark-preview');
            const getColor=node=>!node?'':kind==='outline'?node.dataset.outerOutlineColor:kind==='region'?JSON.parse(node.dataset.polylineRegionFills)[0].color:JSON.parse(node.dataset.tableCells)[0][kind==='tableFill'?'fillColor':'textColor'];
            const preview=getColor(copy)==='#2563eb',clean=original===JSON.stringify(mark.dataset)&&undo===app._shiftPhotoCompareUndoStack.length;
            swatch().click();await new Promise(resolve=>setTimeout(resolve,20));
            rows.push({kind,preview,clean,applied:getColor(mark)==='#2563eb',noGhost:!document.querySelector('.shift-palette-mark-preview')});
            app.stopShiftPhotoComparePaletteEyedropper();
        }
        const mark=document.querySelector('.shift-photo-compare-mark-layer .table');app.selectShiftPhotoCompareMark(mark);app.setShiftPhotoComparePaletteTarget('fill');
        swatch().dispatchEvent(new PointerEvent('pointerover',{bubbles:true,pointerType:'mouse'}));app.setShiftPhotoComparePaletteTarget('border');
        const switched=!document.querySelector('.shift-palette-mark-preview')&&!mark.classList.contains('shift-palette-preview-hidden');
        app.toggleShiftPhotoComparePickerPalette(false);await app.closeShiftPhotoCompare();return {rows,switched};
    })()`);
    for(const row of result.rows)for(const key of ['preview','clean','applied','noGhost'])assert.equal(row[key],true,row.kind+' '+key);
    assert.equal(result.switched,true);
});

test('photo eyedroppers automatically open the palette for every color target', { timeout: 180000 }, async t => {
    const harness = await launchHarness(); t.after(() => harness.close()); const { page } = harness;
    await page.send('Emulation.setDeviceMetricsOverride', {width:1440,height:1000,deviceScaleFactor:1,mobile:false});
    const result = await page.evaluate(`(async () => {
        await maintenanceLazyFeatures.loadPhotoEffects();
        await app.openShiftPhotoCompareWithPhotos([app.createShiftPhotoCompareBlankBasePhoto('#336699',{enabled:true,color:'#ffffff'})],{source:'photoManagerBlank',title:'Palette auto open'});
        const palette=document.getElementById('shift-photo-compare-picker-palette');
        const toggle=document.getElementById('shift-photo-compare-palette-toggle');
        const snapshot=JSON.stringify(app.captureImageEditSnapshot()),results=[];
        for(const target of ['active','blank','blankEnd','fill','text','border','favorite','choose']){
            app.toggleShiftPhotoComparePickerPalette(false);
            app.pickShiftPhotoCompareScreenColor(target);
            const opened=!palette.hidden&&palette.getBoundingClientRect().width>0&&toggle.classList.contains('active');
            const picking=palette.classList.contains('eyedropper-active')&&app._shiftPhotoCompareEyedropperTarget===target;
            const labelled=palette.querySelector('.shift-photo-compare-picker-target').selectedOptions[0].textContent===app.getShiftPhotoComparePaletteEyedropperLabel();
            app.pickShiftPhotoCompareScreenColor(target);
            const staysOpen=!palette.hidden;
            app.stopShiftPhotoComparePaletteEyedropper();
            const stopped=!app._shiftPhotoCompareEyedropperTarget&&!palette.classList.contains('eyedropper-active')&&!palette.hidden;
            app.pickShiftPhotoCompareScreenColor(target);
            app.toggleShiftPhotoComparePickerPalette(false);
            results.push({target,opened,picking,labelled,staysOpen,stopped,closed:palette.hidden&&!app._shiftPhotoCompareEyedropperTarget&&!toggle.classList.contains('active')});
        }
        const unchanged=JSON.stringify(app.captureImageEditSnapshot())===snapshot;
        const mark=document.createElement('div');document.querySelector('.shift-photo-compare-image-wrap').appendChild(mark);
        const fallback=[];
        for(const kind of ['outer','inner','region']){
            app.toggleShiftPhotoComparePickerPalette(false);
            if(kind==='region')await app.pickShiftPhotoComparePolylineFillColor(mark,0);
            else await app.pickShiftPhotoCompareOutlineColor(mark,kind);
            const opened=!palette.hidden&&palette.classList.contains('eyedropper-active')&&!!app._shiftPhotoCompareFallbackEyedropper;
            app.toggleShiftPhotoComparePickerPalette(false);
            fallback.push({kind,opened,closed:palette.hidden&&!app._shiftPhotoCompareFallbackEyedropper});
        }
        mark.remove();await app.closeShiftPhotoCompare();return {results,unchanged,fallback};
    })()`);
    for(const row of result.results)for(const key of ['opened','picking','labelled','staysOpen','stopped','closed'])assert.equal(row[key],true,row.target+' '+key);
    for(const row of result.fallback){assert.equal(row.opened,true,row.kind+' opened');assert.equal(row.closed,true,row.kind+' closed');}
    assert.equal(result.unchanged,true,'starting and stopping eyedroppers does not edit the image');
});

test('photo background eyedropper: independent endpoints, image and palette picking, undo and save', { timeout: 180000 }, async t => {
    const harness = await launchHarness(); t.after(() => harness.close()); const { page } = harness;
    await page.send('Emulation.setDeviceMetricsOverride', {width:1440,height:1000,deviceScaleFactor:1,mobile:false});
    const pick = await page.evaluate(`(async () => {
        await maintenanceLazyFeatures.loadPhotoEffects();
        await app.openShiftPhotoCompareWithPhotos([app.createShiftPhotoCompareBlankBasePhoto('#336699',{enabled:true,color:'#ffffff',type:'radial',centerX:25,centerY:75})],{source:'photoManagerBlank',title:'Eyedropper test'});
        const wrap=document.querySelector('.shift-photo-compare-image-wrap'),image=wrap.querySelector(':scope > img');await image.decode();
        window.backgroundPickBefore=app.captureImageEditSnapshot();
        document.querySelector('.shift-photo-compare-blank-bg-toggle').click();
        document.querySelector('.shift-photo-compare-blank-bg-end-color .shift-photo-compare-eyedropper').click();
        const r=wrap.getBoundingClientRect(),drawn=app.getShiftPhotoCompareRenderedImageRect(image,r.width,r.height),point={x:r.left+drawn.x+drawn.width*.1,y:r.top+drawn.y+drawn.height*.9};
        window.backgroundPickExpected=await app.getShiftPhotoCompareColorAtPoint(wrap,point.x,point.y);
        return {...point,expected:backgroundPickExpected,target:app._shiftPhotoCompareEyedropperTarget,label:app.getShiftPhotoComparePaletteEyedropperLabel(),endActive:document.querySelector('.shift-photo-compare-blank-bg-end-color').classList.contains('eyedropper-target-active'),startActive:document.querySelector('.shift-photo-compare-blank-bg-color').classList.contains('eyedropper-target-active')};
    })()`);
    assert.match(pick.expected,/^#[0-9a-f]{6}$/); assert.notEqual(pick.expected,'#ffffff');
    assert.equal(pick.target,'blankEnd'); assert.equal(pick.label,'背景の終了色'); assert.equal(pick.endActive,true); assert.equal(pick.startActive,false);
    await page.send('Input.dispatchMouseEvent',{type:'mousePressed',x:pick.x,y:pick.y,button:'left',clickCount:1});
    await page.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:pick.x,y:pick.y,button:'left',clickCount:1});
    await page.waitFor('app._shiftPhotoCompareContext.photos[0].blankBaseGradient.color===backgroundPickExpected','end color sampled from image');
    const result=await page.evaluate(`(async()=>{
        const photo=app._shiftPhotoCompareContext.photos[0];
        const startUnchanged=photo.blankBaseColor==='#336699';
        const inputUpdated=document.querySelector('.shift-photo-compare-blank-bg-end-color input').value===backgroundPickExpected;
        app.cancelShiftPhotoCompareEyedropper();
        const cleared=!document.querySelector('.shift-photo-compare-blank-bg-end-color').classList.contains('eyedropper-target-active');
        app.undoShiftPhotoCompareMarkChange();const undo=JSON.stringify(app.captureImageEditSnapshot())===JSON.stringify(backgroundPickBefore);
        app.redoShiftPhotoCompareMarkChange();const redo=photo.blankBaseGradient.color===backgroundPickExpected;
        document.querySelector('.shift-photo-compare-blank-bg-toggle').click();
        document.querySelector('.shift-photo-compare-blank-bg-color .shift-photo-compare-eyedropper').click();
        const swatch=document.querySelector('.shift-photo-compare-picker-swatch[data-color="#dc2626"]');
        swatch.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));
        const palette={start:photo.blankBaseColor,end:photo.blankBaseGradient.color};
        app.cancelShiftPhotoCompareEyedropper();
        app.applyShiftPhotoComparePickedColor('#abcdef','choose');
        document.querySelector('#shift-photo-picked-color-menu button[onclick*=blankEnd]').click();
        const chosen={start:photo.blankBaseColor,end:photo.blankBaseGradient.color};
        const geometry={type:photo.blankBaseGradient.type,x:photo.blankBaseGradient.centerX,y:photo.blankBaseGradient.centerY};
        await app.saveShiftPhotoCompare();const id=app._shiftPhotoCompareContext.photoManagerBlankEditItemId;
        await app.closeShiftPhotoCompare();await app.openPhotoManagerBlankEdit(id);
        return {startUnchanged,inputUpdated,cleared,undo,redo,palette,chosen,geometry,reopened:{start:app._shiftPhotoCompareContext.photos[0].blankBaseColor,end:app._shiftPhotoCompareContext.photos[0].blankBaseGradient.color}};
    })()`);
    assert.equal(result.startUnchanged,true);assert.equal(result.inputUpdated,true);assert.equal(result.cleared,true);assert.equal(result.undo,true);assert.equal(result.redo,true);
    assert.deepEqual(result.palette,{start:'#dc2626',end:pick.expected});
    assert.deepEqual(result.chosen,{start:'#dc2626',end:'#abcdef'});
    assert.deepEqual(result.geometry,{type:'radial',x:25,y:75});
    assert.deepEqual(result.reopened,result.chosen);
    for(const [name,width,height] of [['desktop',1440,1000],['mobile',390,844]]){
        await page.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
        await page.evaluate("document.querySelector('.shift-photo-compare-blank-bg-toggle').scrollIntoView({block:'center'});app.toggleShiftPhotoCompareBlankBackgroundPanel(true)");
        const fits=await page.evaluate(`(()=>{const p=document.getElementById('shift-photo-compare-blank-bg-panel'),r=p.getBoundingClientRect(),b=p.querySelector('.shift-photo-compare-blank-bg-end-color button').getBoundingClientRect();return p.scrollWidth<=p.clientWidth&&r.left>=0&&r.right<=innerWidth&&b.width>0&&b.right<=r.right;})()`);
        assert.equal(fits,true,name+' end eyedropper fits');
        if(process.env.PHOTO_GRADIENT_SCREENSHOTS){const capture=await page.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(os.tmpdir(),'photo-eyedropper-'+name+'.png'),Buffer.from(capture.data,'base64'));}
    }
    await page.evaluate('app.closeShiftPhotoCompare()');
});
