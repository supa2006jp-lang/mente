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
            return {restored, skipped, linkedCount:store.activeData.history.filter(h => h.taskId).length,
                total:store.activeData.history.length, firstWeek: pending('2026-11-01'), secondWeek: pending('2026-11-08')};
        });
        assert.deepEqual(result.restored, [['A','weekly-A','2026-11-01','2026-11-10'],['A','weekly-A','2026-11-08','2026-11-10']]);
        assert.equal(result.skipped, true);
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
            app.moveKanbanTodo('job', 'done');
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
                    { name: '軸受', stock: 2 }, { name: 'ナット', stock: 0 }, { name: 'ばね', stock: 1 },
                    { name: '油', stock: 1, unit: 'g' }, { name: '予備', stock: 3 }, { name: '廃番', stock: 0 }
                ].map(part => ({ model: '', unit: '個', minStock: 2, ...part }));
                store.activeData.archivedParts = ['廃番::'];
            });
            app.switchView('dashboard');
            await app.renderDashboard();
            const stockCard = () => document.querySelector('[data-dashboard-card="stock"]');
            stockCard().querySelector('.dashboard-more-btn').click();
            const rows = [...document.querySelectorAll('#modal-content tbody tr')].map(row => [...row.cells].map(cell => cell.innerText));
            document.querySelector('#modal-content [data-stock-part="3"]').click();
            const name = document.getElementById('pm-name').value;
            document.getElementById('pm-stock').value = '5';
            await app.saveModalData('part-master');
            return { name, rows, count: stockCard().querySelector('.badge').innerText, more: !!stockCard().querySelector('.dashboard-more-btn') };
        });
        assert.deepEqual(result.rows, [['軸受', '2 個', '2 個'], ['ナット', '0 個', '2 個'], ['ばね', '1 個', '2 個'], ['油', '1 g', '2 g']]);
        assert.equal(result.name, '油');
        assert.equal(result.count, '3件');
        assert.equal(result.more, false);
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
        assert.deepEqual(result.mixed, {values:['2','1時間','1時間'],missing:'未入力 1件'});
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
            app.moveKanbanTodo('clean','done');
            app.moveKanbanTodo('clean','todo');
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
            app.restoreKanbanTodo('clean','todo');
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
                app.moveKanbanTodo(feb.id,'done');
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
            app.moveKanbanTodo(original.id,'done');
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
            app.moveKanbanTodo(child.id,'progress');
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
        const weekly = { id: 'weekly', machineId: 'm', content: '搬送ローラー給油', startDate: start, periodDays: 7 };
        await seed({
            tasks: [weekly, { ...weekly, id: 'archived' }, { ...weekly, id: 'retired', machineId: 'retired' },
                { id: 'single', machineId: 'm', content: '単発確認', startDate: start, periodDays: 0 },
                { id: 'change', machineId: 'm', content: '周期変更点検', startDate: dateAfter(first, 14), periodDays: 7,
                    scheduleEffectiveDate: dateAfter(first, 10), scheduleHistory: [
                        { startDate: first, fromDate: first, untilDate: dateAfter(first, 10), periodDays: 3 }
                    ] }],
            archivedMaintenanceTasks: ['archived'],
            history: [{ id: 'finished', machineId: 'm', taskId: weekly.id, date: dateAfter(moved, 1), scheduledDate: moved }]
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
                await store.waitForSaveQueueIdle();
            } finally { window.confirm = original; }
            app.addTaskRow();
            document.getElementById('f-machine-remarks').value = '点検予定なし';
            await app.saveModalData('machine');
            return [retained, store.getTasks('m').length, store.getMachines()[0].remarks];
        });
        assert.deepEqual(result, [[true, '給油点検', true], 0, '点検予定なし']);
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
        assert.deepEqual(await run(() => [store.getMachines().find(m => m.id === 'm').photo, store.activeData.history[0].guide.photos, store.activeData.history[0].guide.text]),
            [png, [{src:png, marks:[], printSize:72}, ...old], '[[写真3]]を確認']);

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
