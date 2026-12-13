'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { webcrypto } = require('node:crypto');
const sources = ['store.js', 'app.js', 'app-storage-protection.js', 'app-persistence.js', 'app-recovery.js', 'app-recovery-diagnostics.js', 'app-archives.js']
    .map(name => new vm.Script(fs.readFileSync(path.join(__dirname, '..', name), 'utf8'), { filename: name }));

function fixture() {
    const window = {}, settings = new Map();
    const navigator = { storage: { estimate: async () => ({ usage: 123, quota: 456 }) } };
    const context = vm.createContext({
        window, document: { getElementById: () => null, querySelector: () => ({ content: '20261213-maintenance101' }) },
        crypto: webcrypto, Blob, navigator, console,
        localStorage: { getItem(key) { return settings.get(key) || null; } }
    });
    for (const source of sources) source.runInContext(context);
    const app = vm.runInContext('Object.create(MaintenanceApp.prototype)', context);
    const { store, maintenanceRecoveryDiagnostics: tools, maintenanceRecovery: recovery } = window;
    const make = (n, day = 1, mode = 'complete') => {
        const data = structuredClone(store.data);
        data.departments[0].name = 'PRIVATE部署';
        data.deptData.dept_default.machines = Array.from({length: n}, (_, id) => ({id: 'm' + id, name: 'PRIVATE機械' + id}));
        data.settings.lastSuccessfulSaveAt = '2025-11-' + String(day).padStart(2, '0') + 'T10:00:00.000Z';
        return JSON.stringify({mainData: data, imageExportMeta: {mode}});
    };
    return { app, tools, store, settings, recovery, navigator, make };
}

const file = (name, contents) => ({ kind: 'file', name, contents, async getFile() { return new File([this.contents], name); } });
function folder(name, ...items) {
    return {
        name, kind: 'directory', async *values() { yield* items; },
        async getFileHandle(key, options) {
            assert.equal(options, undefined);
            const handle = items.find(row => row.name === key);
            if (!handle) throw Error('file not found');
            return handle;
        }
    };
}
const generation = '2025-11-02_140000_1abc234d';

test('scan ranks the newest healthy candidate, skips unrelated files, never replaces the target and rechecks changes', async () => {
    const {app, store, tools, make, recovery} = fixture();
    let unrelated = 0;
    const prev = file('previous.json', make(8, 5));
    const gen = file('latest.json', make(8, 3));
    const versions = folder('メンテ管理帳_世代保存', folder(generation, gen), folder('2025-11-02_140000_1abc234e'));
    const dir = folder('PRIVATE', {name:'other.json',kind:'file',getFile(){unrelated++;}},
        {name:'other',kind:'directory',values(){unrelated++;}}, versions,
        file('latest.json',make(0,8)), prev, file('protected.json',make(8,4)),
        file('latest-888.json',make(1,6)), file('latest-777.json',make(8,7,'light')),
        file('previous-2025-11-02_140000_1abc234d.json',''), file('latest-999.json','{'));
    const original = JSON.stringify(store.data);
    app._latestJsonTarget = {dir,previousHash: await recovery.digest(await prev.getFile())};
    app._generationSchedule = {dir:versions,entries:[{folder:generation,hash:await recovery.digest(await gen.getFile())}]};
    const {rows, skipped} = await tools.scan(app,dir);
    assert.equal(rows.length,8);
    assert.equal(unrelated,0);
    assert.equal(skipped,1);
    assert.equal(rows[0].name,'previous.json');
    assert.ok(rows[0].recommended && rows[0].verified);
    assert.ok(rows[1].kind === 'generation' && rows[1].verified);
    assert.equal(rows.filter(r=>r.recommended).length,1);
    assert.deepEqual(Array.from(rows,r=>r.status).sort(),['drop','empty','invalid','legacy','ok','ok','partial','zero']);
    assert.equal(rows.find(r=>r.status==='zero').total,0);
    assert.equal(rows.filter(r=>!r.available).length,3);
    assert.equal(await (await tools.reopen(rows[0])).text(),prev.contents);
    prev.contents = make(9,6);
    await assert.rejects(tools.reopen(rows[0]), /もう一度診断/);
    assert.equal((await tools.scan(app,dir)).rows.find(r=>r.name===prev.name).status,'mismatch');
    assert.equal(JSON.stringify(store.data),original);
    assert.equal(app._latestJsonTarget.dir,dir);
});

test('scan checks sealed copies, bad media references and a local checkpoint even without an open database', async () => {
    const {store,app,tools,recovery,make} = fixture();
    store.storageLock = 'unavailable';
    const raw = JSON.parse(make(9));
    store.lastKnownGood = store.getStoredDataSummary(raw.mainData, 'indexeddb');
    raw.protectedIntegrity = {version:1,id:'test-id',createdAt:'2025-11-01T10:00:00.000Z'};
    raw.protectedIntegrity.sha256 = await recovery.digest(new Blob([JSON.stringify(raw)]));
    const sealed = JSON.stringify(raw);
    const media = JSON.parse(make(9));
    media.mainData.deptData.dept_default.photoManagerAudios = [{id:'not-included',mediaKey:'audio:missing',sourceType:'indexeddb'}];
    media.embeddedMedia = {version:1,entries:[]};
    const files = [new File([sealed], 'protected.json'), new File([sealed.replace('PRIVATE機械','altered')], 'protected (2).json'),
        new File([make(2, 3)], 'latest.json'), new File([JSON.stringify(media)], 'previous.json'), new File(['{}'], 'private.json')];
    const {rows} = await tools.scan(app,files);
    assert.equal(rows.length,4);
    assert.equal(rows[0].name,'protected.json');
    assert.ok(rows[0].verified && rows[0].recommended);
    assert.equal(rows.find(r=>r.name==='protected (2).json').status,'mismatch');
    assert.equal(rows.find(r=>r.name==='latest.json').status,'drop');
    assert.equal(rows.find(r=>r.name==='previous.json').status,'invalid');
    const bad = await tools.scan(app, files.slice(1));
    assert.ok(!bad.rows.some(r=>r.recommended));
    assert.equal(store.storageLock,'unavailable');
});

test('report excludes names, IDs, paths, raw exceptions and unexpected fields and distinguishes unread from zero', async () => {
    const {store, app, tools, navigator, make} = fixture();
    store.storageLock = 'unavailable';
    store.storageAttempts = 4;
    store.lastKnownGood = store.getStoredDataSummary(JSON.parse(make(12)).mainData, 'indexeddb');
    store.storageEvents = [{phase:'起動時の接続失敗',reason:'InvalidStateError / Connection disconnected PRIVATE',
        at:'2025-11-05T07:12:32.000Z',source:'indexeddb',attempt:2,previous:12,current:null,database:'PRIVATE'},
        {phase:'PRIVATE', source:'PRIVATE',reason:'PRIVATE',previous:'PRIVATE',current:0,at:'PRIVATE',quota:'PRIVATE'}];
    store.lastStorageError = new Error('接続が切れました PRIVATE');
    const scan = await tools.scan(app,folder('PRIVATE', file('latest.json',make(11))));
    scan.rows[0].label='PRIVATE';
    tools.rememberScan(app,scan);
    const report = await tools.buildReport(app);
    assert.doesNotMatch(JSON.stringify(report),/PRIVATE|test-id|latest\.json|Connection disconnected|FactoryMaintenanceDB/);
    assert.equal(report.アプリ版,'20261213-maintenance101');
    assert.equal(report.接続.うち再試行,3);
    assert.equal(report.本体.前回正常件数,12);
    assert.equal(report.本体.読込件数,null);
    assert.equal(report.バックアップ.最新,'未確認');
    assert.equal(report.バックアップ.前回,'未確認');
    assert.equal(report.接続と障害の履歴[0].エラー.種別,'InvalidStateError');
    assert.equal(report.接続と障害の履歴[0].エラー.分類,'接続切断');
    assert.equal(report.接続と障害の履歴[1].今回件数,0);
    assert.equal(report.ブラウザー容量.使用バイト,123);
    assert.equal(report.バックアップ.一括診断.結果[0].件数,11);
    navigator.storage.estimate = async () => {throw Error('PRIVATE');};
    assert.equal((await tools.buildReport(app)).ブラウザー容量.上限バイト,null);
});

test('protection report uses verified points for this ledger and keeps the last good sequence on startup failure', async () => {
    const {app, store, settings, navigator, tools} = fixture();
    const checkpoint = { total: 2, saveSequence: 16 };
    store.storageBaseline = checkpoint;
    store.lastKnownGood = checkpoint;
    settings.set('maintenance_protection_history_v1', JSON.stringify({
        events:[{at:'2025-01-01T00:00:00Z',action:'request',state:'granted',reason:'PRIVATE'},
            {at:'2025-01-01T00:00:00Z',action:'request',state:'PRIVATE'}],
        samples:[{at:'2025-01-01T00:00:00Z',usage:123,quota:900,other:'PRIVATE'}]
    }));
    navigator.storage.persisted=async()=>false;
    app.recordBackupRevision('protected',14);
    const report=await tools.buildReport(app);
    assert.equal(report.バックアップ.最終バックアップ以降の更新回数,2);
    assert.equal(report.バックアップ.最終照合保存の種類,'手動保管');
    assert.equal(report.永続化.状態,'保護解除');
    assert.equal(report.永続化.最終要求結果,'許可');
    assert.equal(report.ブラウザー容量の推移.length,2);
    assert.equal(report.ブラウザー容量の推移[0].空きバイト,333);
    assert.doesNotMatch(JSON.stringify(report),/PRIVATE/);
    store.storageLock='unavailable';
    store.storageBaseline=null;
    const locked=await tools.buildReport(app);
    assert.equal(locked.バックアップ.最終バックアップ以降の更新回数,2);
    assert.equal(locked.バックアップ.更新回数の基準,'前回の正常保存まで');
    store.DB_NAME='FactoryMaintenanceDB_recovery_another';
    assert.equal(app.getBackupRevision(),null);
    store.DB_NAME=store.primaryDatabase;
    store.lastKnownGood={saveSequence:12};
    assert.equal(app.getBackupRevision().delta,null);
    store.recoveryFile={};
    assert.equal(app.getBackupRevision(),null);
});

test('protection history is bounded, deduplicates checks and remains usable if local storage is full', async () => {
    const {app,navigator,store} = fixture();
    navigator.storage.persisted=async()=>false;
    await app.refreshPersistentStorageStatus();
    await app.refreshPersistentStorageStatus();
    assert.equal(app.getProtectionHistory().永続化.履歴.length,1);
    for(let i=0;i<35;i++){
        navigator.storage.persisted=async()=>!(i%2);
        await app.refreshPersistentStorageStatus();
        app.recordCapacitySample({usage:i%2?99:20,quota:100});
    }
    app.recordCapacitySample({usage:21,quota:100});
    const history=app.getProtectionHistory();
    assert.equal(history.永続化.履歴.length,30);
    assert.equal(history.ブラウザー容量の推移.length,24);
    assert.equal(history.ブラウザー容量の推移[0].使用バイト,20);
    assert.equal(history.ブラウザー容量の推移[1].使用バイト,99);
    assert.equal(store.storageEvents.length,0);
});
