'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const storeSource = fs.readFileSync(path.join(__dirname, '..', 'store.js'), 'utf8');
const appSource = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
const stateKey = 'factory_maintenance_next_data_v2';
const preferenceKey = 'maintenance_selected_storage_source_v1';

function makeData(ids, savedAt) {
    return {
        currentDepartmentId: 'dept_default',
        departments: [{ id: 'dept_default', name: '初期部署' }],
        deptData: { dept_default: { machines: ids.map(id => ({ id })) } },
        settings: { lastSuccessfulSaveAt: savedAt }
    };
}

function makeEnvironment(idbData, localData, options = {}) {
    const localValues = options.localValues || new Map();
    const sessionValues = options.sessionValues || new Map();
    const idbState = options.idbState || { value: idbData };
    if (localData !== undefined) localValues.set(stateKey, typeof localData === 'string' ? localData : JSON.stringify(localData));
    let reloads = 0;
    const savedBackends = [];
    const idbBackups = new Map();
    const database = {
        close() {},
        transaction(name, mode) {
            assert.equal(name, 'state');
            const pendingWrites = [];
            let completionScheduled = false;
            let aborted = false;
            const transaction = {
                objectStore() {
                    return {
                        get(key) {
                            assert.equal(key, stateKey);
                            const request = {};
                            queueMicrotask(() => {
                                request.result = idbState.value;
                                request.onsuccess();
                                if (mode === 'readonly') transaction.oncomplete?.();
                            });
                            return request;
                        },
                        put(value, key) {
                            assert.equal(mode, 'readwrite');
                            assert.ok(key === stateKey || key.startsWith(`${stateKey}_invalid_original_`));
                            const request = {};
                            if (key !== stateKey && options.failIdbBackupWrite) {
                                aborted = true;
                                queueMicrotask(() => {
                                    transaction.error = new Error('backup quota');
                                    transaction.onabort();
                                });
                            }
                            pendingWrites.push({ value, key });
                            if (!completionScheduled) {
                                completionScheduled = true;
                                queueMicrotask(() => {
                                    if (aborted) return;
                                    for (const write of pendingWrites) {
                                        if (write.key === stateKey) idbState.value = write.value;
                                        else idbBackups.set(write.key, write.value);
                                    }
                                    savedBackends.push('indexeddb');
                                    transaction.oncomplete();
                                });
                            }
                            return request;
                        }
                    };
                }
            };
            return transaction;
        }
    };
    const window = {
        dispatchEvent() {},
        location: { reload() { reloads++; } }
    };
    const context = vm.createContext({
        window,
        localStorage: {
            getItem(key) { return localValues.get(key) ?? null; },
            setItem(key, value) {
                if (options.failPreferenceWrite && key === preferenceKey) throw new Error('quota');
                if (options.failCheckpointWrite && key.startsWith('maintenance_last_good_v1:')) throw new Error('quota');
                if (options.checkpointLimit && key.startsWith('maintenance_last_good_v1:') && value.length > options.checkpointLimit) throw new Error('quota');
                if (options.failMalformedBackupWrite && key.startsWith(`${stateKey}_invalid_original_`)) throw new Error('backup quota');
                localValues.set(key, String(value));
                if (key === stateKey) savedBackends.push('localStorage');
            }
        },
        sessionStorage: {
            getItem(key) { return sessionValues.get(key) ?? null; },
            setItem(key, value) { sessionValues.set(key, String(value)); },
            removeItem(key) { sessionValues.delete(key); }
        },
        indexedDB: {
            open() {
                const request = {};
                queueMicrotask(() => {
                    request.result = database;
                    request.onsuccess({ target: request });
                });
                return request;
            }
        },
        CustomEvent: class {},
        console: { error() {}, warn() {} },
        confirm: () => true,
        alert: () => {}
    });
    vm.runInContext(storeSource, context, { filename: 'store.js' });
    const store = window.store;
    return {
        store, context, localValues, sessionValues, idbState, idbBackups, savedBackends,
        get reloads() { return reloads; }
    };
}

test('newer local fallback opens and saves there while the older IndexedDB state stays intact', async () => {
    const older = makeData(['old'], '2026-11-12T10:00:00.000Z');
    const newer = makeData(['new'], '2026-11-13T10:00:00.000Z');
    const page = makeEnvironment(older, newer);
    await page.store.init();

    assert.equal(page.store.startupStateSource, 'localStorage');
    assert.equal(page.store.getActiveSaveBackend(), 'localStorage');
    assert.equal(page.store.data.deptData.dept_default.machines[0].id, 'new');
    assert.equal(page.store.storageCandidates.indexeddb.total, 1);
    assert.equal(page.store.storageLock, 'drop');
    assert.match(page.store.storageWarning.message, /機械のIDが全件/);
    await page.store.acceptReviewedState();
    page.store.activeData.machines.push({ id: 'latest' });
    await page.store.save();
    assert.equal(JSON.parse(page.localValues.get(stateKey)).deptData.dept_default.machines.length, 2);
    assert.equal(page.idbState.value.deptData.dept_default.machines[0].id, 'old');
    assert.equal(page.store.startupStateSource, 'localStorage');
});

test('newer IndexedDB state remains active and leaves the older local candidate available', async () => {
    const newer = makeData(['new'], '2026-11-13T10:00:00.000Z');
    const older = makeData(['old'], '2026-11-12T10:00:00.000Z');
    const page = makeEnvironment(newer, older);
    await page.store.init();

    assert.equal(page.store.startupStateSource, 'indexeddb');
    assert.equal(page.store.getActiveSaveBackend(), 'indexeddb');
    assert.equal(page.store.storageCandidates.localStorage.total, 1);
    assert.equal(page.store.storageLock, 'drop');
    assert.match(page.store.storageWarning.message, /機械のIDが全件/);
    await page.store.acceptReviewedState();
    page.store.activeData.machines.push({ id: 'latest' });
    await page.store.save();
    assert.equal(page.idbState.value.deptData.dept_default.machines.length, 2);
    assert.equal(JSON.parse(page.localValues.get(stateKey)).deptData.dept_default.machines[0].id, 'old');
});

test('explicit candidate selection survives reload and can be reversed without overwriting either source', async () => {
    const idbState = { value: makeData(['idb-old'], '2026-11-12T10:00:00.000Z') };
    const localValues = new Map([[stateKey, JSON.stringify(makeData(['local-new'], '2026-11-13T10:00:00.000Z'))]]);
    const first = makeEnvironment(undefined, undefined, { idbState, localValues });
    await first.store.init();
    assert.equal(first.store.startupStateSource, 'localStorage');

    await first.store.selectStorageCandidate('indexeddb');
    const second = makeEnvironment(undefined, undefined, { idbState, localValues });
    await second.store.init();
    assert.equal(second.store.startupStateSource, 'indexeddb');
    assert.equal(second.store.data.deptData.dept_default.machines[0].id, 'idb-old');
    assert.equal(second.store.getActiveSaveBackend(), 'indexeddb');

    await second.store.selectStorageCandidate('localStorage');
    const third = makeEnvironment(undefined, undefined, { idbState, localValues });
    await third.store.init();
    assert.equal(third.store.startupStateSource, 'localStorage');
    assert.equal(third.store.data.deptData.dept_default.machines[0].id, 'local-new');
    assert.equal(idbState.value.deptData.dept_default.machines[0].id, 'idb-old');
});

test('a fallback saved after an explicit choice becomes the active candidate on the next launch', async () => {
    const idbState = { value: makeData(['idb'], '2026-11-12T10:00:00.000Z') };
    const localValues = new Map([[stateKey, JSON.stringify(makeData(['local'], '2026-11-13T10:00:00.000Z'))]]);
    const first = makeEnvironment(undefined, undefined, { idbState, localValues });
    await first.store.init();
    await first.store.selectStorageCandidate('indexeddb');

    localValues.set(stateKey, JSON.stringify(makeData(['newer-fallback'], '2099-11-13T10:00:00.000Z')));
    const second = makeEnvironment(undefined, undefined, { idbState, localValues });
    await second.store.init();
    assert.equal(second.store.startupStateSource, 'localStorage');
    assert.equal(second.store.data.deptData.dept_default.machines[0].id, 'newer-fallback');
});

test('manual selection remains effective when the alternate has a future timestamp already', async () => {
    const idbState = { value: makeData(['idb-old'], '2026-11-12T10:00:00.000Z') };
    const localValues = new Map([[stateKey, JSON.stringify(makeData(['local-future'], '2099-11-13T10:00:00.000Z'))]]);
    const first = makeEnvironment(undefined, undefined, { idbState, localValues });
    await first.store.init();
    assert.equal(first.store.startupStateSource, 'localStorage');
    await first.store.selectStorageCandidate('indexeddb');

    const second = makeEnvironment(undefined, undefined, { idbState, localValues });
    await second.store.init();
    assert.equal(second.store.startupStateSource, 'indexeddb');
    assert.equal(second.store.data.deptData.dept_default.machines[0].id, 'idb-old');
});

test('session preference overrides an old local preference when localStorage cannot write it', async () => {
    const idbState = { value: makeData(['idb'], '2026-11-12T10:00:00.000Z') };
    const localValues = new Map([
        [stateKey, JSON.stringify(makeData(['local'], '2026-11-13T10:00:00.000Z'))],
        [preferenceKey, JSON.stringify({ source: 'localStorage', selectedAt: '2026-11-13T12:00:00.000Z' })]
    ]);
    const sessionValues = new Map();
    const first = makeEnvironment(undefined, undefined, { idbState, localValues, sessionValues, failPreferenceWrite: true });
    await first.store.init();
    await first.store.selectStorageCandidate('indexeddb');
    assert.equal(JSON.parse(sessionValues.get(preferenceKey)).source, 'indexeddb');

    const second = makeEnvironment(undefined, undefined, { idbState, localValues, sessionValues, failPreferenceWrite: true });
    await second.store.init();
    assert.equal(second.store.startupStateSource, 'indexeddb');
});

test('archived records and notebook content count as stored data', async () => {
    const archived = makeData([], '2026-11-12T10:00:00.000Z');
    archived.deptData.dept_default.archivedTasks = ['task-1'];
    archived.deptData.dept_default.tipsNotes = [{}];
    archived.deptData.dept_default.shiftNotebooks = { '2026-11-13': {} };
    const page = makeEnvironment(archived, makeData([], '2026-11-13T10:00:00.000Z'));
    await page.store.init();
    assert.equal(page.store.storageCandidates.indexeddb.total, 3);
    vm.runInContext(`${appSource}\nglobalThis.TestApp = MaintenanceApp;`, page.context, { filename: 'app.js' });
    const app = Object.create(page.context.TestApp.prototype);
    app.updateSaveStatus = () => {};
    app.refreshSaveStatusAlternateCandidate();
    assert.equal(app._saveStatusAlternateCandidate.total, 0);
    assert.equal(page.store.startupStateSource, 'indexeddb');
    assert.equal(app.getSaveStatusCounts(archived).total, 3);
});

test('a newer nearly empty local candidate does not erase a richer IndexedDB candidate', async () => {
    const idb = makeData(['one', 'two', 'three', 'four', 'five'], '2026-11-12T10:00:00.000Z');
    const local = makeData([], '2026-11-13T10:00:00.000Z');
    const page = makeEnvironment(idb, local);
    await page.store.init();

    assert.equal(page.store.startupStateSource, 'indexeddb');
    assert.equal(page.store.storageCandidates.indexeddb.total, 5);
    await assert.rejects(page.store.selectStorageCandidate('localStorage'), /0件/);
    assert.equal(page.idbState.value.deptData.dept_default.machines.length, 5);
    assert.equal(page.savedBackends.length, 0);
});

test('a newer empty IndexedDB cannot hide a nonempty local backup, even with an old preference', async () => {
    const old = makeData(['keep'], '2025-01-01T00:00:00Z');
    const fresh = makeData([], '2026-01-01T00:00:00Z');
    fresh.deptData.dept_default.localTodoWorkers = [{ id:'default',name:'共通・未設定' }];
    const page = makeEnvironment(fresh,old);
    page.localValues.set(preferenceKey, JSON.stringify({source:'indexeddb',selectedAt:'2099-01-01T00:00:00Z'}));
    await page.store.init();
    assert.equal(page.store.activeData.machines[0].id,'keep');
    assert.equal(page.store.startupStateSource,'localStorage');
    assert.equal(page.savedBackends.length,0);
});

test('the last good count survives a missing primary and prevents accidental initialization', async () => {
    const first=makeEnvironment(makeData(['original'],'2025-01-01T00:00:00Z'));
    await first.store.init();
    const second=makeEnvironment(null,undefined,{localValues:first.localValues});
    await second.store.init();
    assert.equal(second.store.storageLock,'missing');
    await assert.rejects(second.store.startEmptyLedger(),{code:'STORAGE_PROTECTED'});
    assert.equal(second.store.lastKnownGood.total,1);
    assert.equal(second.savedBackends.length,0);
});

test('v97: even a surviving manual receipt alone prevents first-run initialization after data loss',async()=>{
    const page=makeEnvironment(null);
    page.localValues.set(page.store.protectedReceiptKey,JSON.stringify([null,{},{
        id:'copy',hash:'a'.repeat(64),at:'2026-12-12T00:00:00Z',total:101
    }]));
    await page.store.init();
    assert.equal(page.store.storageLock,'missing');
    await assert.rejects(page.store.startEmptyLedger(),{code:'STORAGE_PROTECTED'});
    assert.deepEqual(page.savedBackends,[]);
});

test('zero records are never written, and a large drop requires affirmative confirmation', async () => {
    const page=makeEnvironment(makeData(Array.from({length:10},(_,i)=>String(i)),'2025-01-01T00:00:00Z'));
    await page.store.init();
    const before=page.store.activeData.machines;
    let calls=0;
    page.context.confirm=()=>{calls++;return false;};
    page.store.activeData.machines=[];
    await assert.rejects(page.store.save(),{code:'STORAGE_PROTECTED'});
    assert.equal(calls,0);
    page.store.activeData.machines=before.slice(0,4);
    await assert.rejects(page.store.save(),{code:'STORAGE_PROTECTED'});
    assert.equal(calls,1);
    assert.equal(page.idbState.value.deptData.dept_default.machines.length,10);
    assert.equal(page.store.lastKnownGood.total,10);
    page.context.confirm=()=>true;
    await page.store.save();
    assert.equal(page.idbState.value.deptData.dept_default.machines.length,4);
    assert.equal(page.store.lastKnownGood.total,4);
});

function ledger80(countA=100, countB=900, date='2026-12-10T08:00:00Z', saveSequence=10) {
    const dept=(id,count)=>({machines:[{id}],tasks:[],history:Array.from({length:count},(_,i)=>({id:id+i,machineId:id}))});
    return { currentDepartmentId:'a', departments:[{id:'a',name:'A工程'},{id:'b',name:'B工程'}],
        deptData:{a:dept('a',countA),b:dept('b',countB)},settings:{lastSuccessfulSaveAt:date,saveSequence} };
}

test('one department losing its history blocks startup and leaves the last good checkpoint intact',async()=>{
    const a=makeEnvironment(ledger80());
    await a.store.init();
    const key=a.store.checkpointKey;
    const checkpoint=a.localValues.get(key);
    const b=makeEnvironment(ledger80(0,1000),undefined,{localValues:a.localValues});
    await b.store.init();
    assert.equal(b.store.storageLock,'drop');
    assert.match(b.store.storageWarning.message,/A工程.*履歴.*100.*0/);
    await assert.rejects(b.store.save(),{code:'STORAGE_PROTECTED'});
    assert.throws(()=>b.store.exportAsJSON(),{code:'STORAGE_PROTECTED'});
    assert.equal(b.localValues.get(key),checkpoint);
    assert.deepEqual(b.savedBackends,[]);
});

test('accepting a new baseline rechecks both the primary and the checkpoint before unlocking', async () => {
    const a = makeEnvironment(ledger80(2, 4));
    await a.store.init();
    const key = a.store.checkpointKey;
    const checkpoint = a.localValues.get(key);
    const b = makeEnvironment(ledger80(0, 4), undefined, {localValues: a.localValues});
    await b.store.init();
    const original = b.idbState.value;
    b.idbState.value = ledger80(3, 4);
    await assert.rejects(b.store.acceptReviewedState(), /確認中に保存内容が変わりました/);
    assert.equal(b.localValues.get(key), checkpoint);
    b.idbState.value = original;
    b.localValues.set(key, JSON.stringify({...JSON.parse(checkpoint), saveSequence: 11}));
    await assert.rejects(b.store.acceptReviewedState(), /確認中に保存内容が変わりました/);
    assert.equal(b.store.storageLock, 'drop');
    b.localValues.set(key, checkpoint);
    await b.store.acceptReviewedState();
    assert.equal(b.store.storageLock, '');
    assert.equal(JSON.parse(b.localValues.get(key)).total, b.store.storageBaseline.total);
    assert.deepEqual(b.savedBackends, []);
});

test('a lost category triggers review even for a small department, a rename does not',async()=>{
    const page=makeEnvironment(ledger80(1));
    await page.store.init();
    let msg='';
    page.context.confirm=t=>{msg=t;return false;};
    page.store.data.departments[0].name='新名称';
    await page.store.save();
    assert.equal(msg,'');
    page.store.activeData.history=[];
    await assert.rejects(page.store.save(),{code:'STORAGE_PROTECTED'});
    assert.match(msg,/新名称.*履歴.*1.*0/);
    assert.equal(page.idbState.value.deptData.a.history.length,1);
    assert.equal(page.store.data.settings.saveSequence,11);
});

test('v95: each new category protects a single department even when the overall count rises', async () => {
    const page=makeEnvironment(ledger80(6,10));
    const {store}=page;
    const check = (values, label, replacement={}) => {
        const old=ledger80(6,10), now=ledger80(6,101);
        Object.assign(old.deptData.a,values);
        Object.assign(now.deptData.a,replacement);
        const warning=store.getStorageDrop(store.getStoredDataSummary(old),store.getStoredDataSummary(now));
        assert.ok(warning.includes('A工程') && warning.includes(label+' 1 → 0件'), warning || label);
    };
    for (const [field,label] of Object.entries({
        partOrders:'部品発注',partSuppliers:'仕入先',partStockMovements:'在庫移動',
        localTodos:'ToDo',localTodoLogs:'ToDo履歴',photoManagerVideos:'動画',photoManagerAudios:'音声',
        skillEvaluationHistory:'技能評価履歴'
    })) check({[field]:[{id:'one'}]},label);
    check({memos:{'2026-12-01':'メモ'}},'カレンダーメモ');
    check({skillEvaluations:{a:{job:'A'}}},'技能評価');
    check({partStockMovements:[{source:'part-order',id:'r1'}]},'入荷履歴',
        {partStockMovements:[{source:'manual',id:'m1'},{source:'part-order-correction',id:'r2'}]});
});

test('v95: completing a real order keeps that order and counts the movement only once', async () => {
    const input=ledger80(1,1);
    const item={name:'ベルト',model:'TX',unit:'個'};
    input.deptData.a.partsMaster=[{...item,stock:0}];
    input.deptData.a.partOrders=[{...item,id:'order',quantity:2,received:0,date:'2025-01-01'}];
    const page=makeEnvironment(input);
    await page.store.init();
    const before=page.store.storageBaseline.total;
    page.context.confirm=()=>assert.fail('ordinary receipt should not trigger a loss warning');
    await page.store.savePartOrder({...item,departmentId:'a',action:'receive',orderId:'order',date:'2025-01-03',
        quantity:2,expectedReceived:0,expectedQuantity:2});
    const {counts,total}=page.store.storageBaseline;
    assert.equal(page.store.getOpenPartOrders().length,0);
    assert.deepEqual([counts.partOrders,counts.partReceipts,counts.partStockMovements,total],[1,1,1,before+1]);
});

test('v95: same-size ID replacement is blocked on save and restart without rewriting the checkpoint',async()=>{
    const input=ledger80(10,20);
    input.deptData.a.history.forEach((r,i)=>r.id='original-sensitive-id-'+i);
    const page=makeEnvironment(structuredClone(input));
    await page.store.init();
    const key=page.store.checkpointKey, baseline=page.localValues.get(key);
    assert.doesNotMatch(baseline,/original-sensitive-id/);
    page.context.confirm=()=>assert.fail('replacement cannot be approved as an ordinary deletion');
    const damaged=structuredClone(input);
    damaged.deptData.a.history.slice(0,5).forEach((r,i)=>r.id='new-'+i);
    page.store.activeData.history=damaged.deptData.a.history;
    await assert.rejects(page.store.save(),{code:'STORAGE_PROTECTED',message:/A工程.*履歴のID.*10件中5件/});
    assert.deepEqual(page.savedBackends,[]);
    const restart=makeEnvironment(damaged,undefined,{localValues:page.localValues});
    await restart.store.init();
    assert.equal(restart.store.storageLock,'drop');
    assert.match(restart.store.storageWarning.message,/履歴のID.*10 → 10件/);
    assert.equal(page.localValues.get(key),baseline);
});

test('v95: edits, numeric IDs, sorting, a minority of new IDs and old checkpoints remain usable',async()=>{
    const input=ledger80(10,1);
    input.deptData.a.history.forEach((r,i)=>r.id=i);
    const page=makeEnvironment(input);
    await page.store.init();
    const {store}=page;
    page.context.confirm=()=>assert.fail('unexpected warning');
    store.activeData.history.reverse().forEach((r,i)=>{r.id=String(r.id);r.note='edited '+i;});
    await store.save();
    store.activeData.history.slice(0,4).forEach((r,i)=>r.id='new-'+i);
    await store.save();
    const baseline=JSON.parse(page.localValues.get(store.checkpointKey));
    for (const dept of baseline.byDepartment) {
        delete dept.identities;
        delete dept.counts.partOrders;
    }
    page.localValues.set(store.checkpointKey,JSON.stringify(baseline));
    const restart=makeEnvironment(page.idbState.value,undefined,{localValues:page.localValues});
    await restart.store.init();
    assert.equal(restart.store.storageLock,'');
    assert.equal(restart.store.storageBaseline.byDepartment[0].identities.history.length,10);
});

test('older date, lower save number, or missing metadata cannot silently reset the checkpoint',async()=>{
    const a=makeEnvironment(ledger80(2,4));await a.store.init();
    const key=a.store.checkpointKey;
    const before=a.localValues.get(key);
    for(const [date,n,pattern] of [['2026-12-09T08:00:00Z',11,/日時/],['2026-12-11T08:00:00Z',9,/更新番号/],
        ['2026-12-10T08:00:00Z',null,/更新番号/],[null,10,/日時/]]) {
        const b=makeEnvironment(ledger80(2,4,date,n),undefined,{localValues:a.localValues});
        await b.store.init();
        assert.equal(b.store.storageLock,'rollback');
        assert.match(b.store.storageWarning.message,pattern);
        assert.equal(b.localValues.get(key),before);
        assert.equal(b.store.startupSaveSafe,false);
        await assert.rejects(b.store.save(),{code:'STORAGE_PROTECTED'});
    }
});

test('v79 state upgrades without a write and committed save numbers survive reload and queued saves',async()=>{
    const data=makeData(['device'],'2025-01-01T00:00:00Z');
    const a=makeEnvironment(data);
    await a.store.init();
    assert.equal(a.store.storageLock,'');
    assert.equal(a.savedBackends.length,0);
    await Promise.all([a.store.save(),a.store.save()]);
    assert.equal(a.store.data.settings.saveSequence,a.savedBackends.length);
    const b=makeEnvironment(a.idbState.value,undefined,{localValues:a.localValues});
    await b.store.init();assert.equal(b.store.storageLock,'');
    await b.store.save();
    assert.equal(b.idbState.value.settings.saveSequence,a.savedBackends.length+1);
    assert.equal(b.store.lastKnownGood.saveSequence,b.idbState.value.settings.saveSequence);
});

test('a full localStorage keeps the newer checkpoint for reload in the same tab', async () => {
    const options = { localValues: new Map(), sessionValues: new Map() };
    const page = makeEnvironment(ledger80(2, 4), undefined, options);
    await page.store.init();
    const key = page.store.checkpointKey;
    options.failCheckpointWrite = true;
    await page.store.save();
    assert.equal(JSON.parse(options.localValues.get(key)).saveSequence, 10);
    assert.equal(JSON.parse(options.sessionValues.get(key)).saveSequence, 11);
    assert.match(page.store.checkpointWarning, /このタブ/);
    const older = makeEnvironment(ledger80(2, 4), undefined, options);
    await older.store.init();
    assert.equal(older.store.storageLock, 'rollback');
    assert.equal(older.store.lastKnownGood.saveSequence, 11);
    options.failCheckpointWrite = false;
    const fresh = makeEnvironment(page.idbState.value, undefined, options);
    await fresh.store.init();
    assert.equal(fresh.store.storageLock, '');
    assert.equal(fresh.store.checkpointWarning, '');
    assert.equal(JSON.parse(options.localValues.get(key)).saveSequence, 11);
    assert.equal(options.sessionValues.has(key), false);
});

test('v95: low quota keeps durable counts and uses the full ID comparison in the same tab', async () => {
    const options={localValues:new Map(),sessionValues:new Map(),checkpointLimit:3000};
    const page=makeEnvironment(ledger80(),undefined,options);
    await page.store.init();
    const key=page.store.checkpointKey;
    const compact=JSON.parse(options.localValues.get(key));
    assert.equal(compact.countsOnly,true);
    assert.equal(compact.byDepartment[0].identities,undefined);
    assert.equal(compact.byDepartment[0].counts.history,100);
    assert.match(page.store.checkpointWarning,/記録ID.*このタブ/);
    const replaced=ledger80();
    replaced.deptData.a.history.forEach(r=>r.id='replacement-'+r.id);
    const tab=makeEnvironment(replaced,undefined,options);
    await tab.store.init();
    assert.equal(tab.store.storageLock,'drop');
    assert.match(tab.store.storageWarning.message,/履歴のID/);
    const fresh=makeEnvironment(ledger80(0,1000),undefined,{localValues:options.localValues});
    await fresh.store.init();
    assert.equal(fresh.store.storageLock,'drop');
    assert.match(fresh.store.storageWarning.message,/履歴 100 → 0件/);
});

test('v97: emptying important fields with unchanged IDs stops writes and protects the startup checkpoint', async () => {
    const input=ledger80();
    for(const row of input.deptData.a.history) Object.assign(row,{errorContent:'故障記録',notes:'対処済み',workers:['作業者A'],workTime:30});
    const options={localValues:new Map()};
    const page=makeEnvironment(input,undefined,options);
    const {store}=page;
    await store.init();
    page.context.confirm=()=>assert.fail('mass blanking should never use ordinary confirmation');
    store.activeData.history[0].notes='  ';
    store.activeData.history.forEach(row=>row.workTime=0);
    await store.save();
    const saved=options.localValues.get(store.checkpointKey);
    assert.doesNotMatch(saved,/作業者A|故障記録|対処済み/);
    const blank=d=>d.history.forEach(row=>Object.assign(row,{errorContent:'',notes:null,workers:[' '],workTime:''}));
    blank(store.activeData);
    await assert.rejects(store.save(),{code:'STORAGE_PROTECTED',message:/空欄.*A工程.*作業内容 100 → 0件.*担当者.*作業時間/});
    assert.equal(page.idbState.value.deptData.a.history[1].notes,'対処済み');
    const bad=structuredClone(page.idbState.value);
    blank(bad.deptData.a);
    const next=makeEnvironment(bad,undefined,options);
    await next.store.init();
    assert.equal(next.store.storageLock,'drop');
    assert.match(next.store.storageWarning.message,/入力済み項目/);
    assert.equal(options.localValues.get(store.checkpointKey),saved);
});

test('v97: normal row removal is not blanking; simultaneous loss of multiple fields protects small histories',async()=>{
    const initial=ledger80(4,1);
    initial.deptData.a.history.forEach(row=>Object.assign(row,{notes:'作業',workers:['A']}));
    const page=makeEnvironment(initial);
    await page.store.init();
    page.store.activeData.history.pop();
    await page.store.save();
    page.store.activeData.history.forEach(row=>{row.notes='';row.workers=[];});
    await assert.rejects(page.store.save(),/一斉に空欄/);
});

test('v97: the per-department high-water mark survives saves and restarts, and review only resets affected counts',async()=>{
    const options={localValues:new Map()};
    let page=makeEnvironment(ledger80(),undefined,options);
    await page.store.init();
    for (const n of [80,64,52]) {
        page.context.confirm=()=>assert.fail('not yet half the peak');
        page.store.activeData.history.length=n;
        page.store.data.deptData.b.history.length-=10;
        await page.store.save();
        page=makeEnvironment(page.idbState.value,undefined,options);
        await page.store.init();
        assert.equal(page.store.storageLock,'');
    }
    const {store}=page;
    const saved=options.localValues.get(store.checkpointKey);
    page.context.confirm=()=>false;
    store.activeData.history.length=42;
    await assert.rejects(store.save(),/A工程.*履歴 過去の基準 100 → 42件/);
    assert.equal(page.idbState.value.deptData.a.history.length,52);
    const damaged=structuredClone(page.idbState.value);
    damaged.deptData.a.history.length=42;
    const restart=makeEnvironment(damaged,undefined,options);
    await restart.store.init();
    assert.equal(restart.store.storageLock,'drop');
    assert.match(restart.store.storageWarning.message,/過去の基準 100 → 42件/);
    assert.equal(options.localValues.get(store.checkpointKey),saved);
    await restart.store.acceptReviewedState();
    const ref=restart.store.storageBaseline.highWater;
    assert.equal(ref.find(row=>row.id==='a').counts.history,42);
    assert.equal(ref.find(row=>row.id==='b').counts.history,900);
    await restart.store.save();
});

test('v97: replacing all 1–4 IDs asks before writing; edits and partial replacements do not',async()=>{
    for (const count of [1,2,3,4]) {
        const initial=ledger80(1,2);
        initial.deptData.a.partOrders=Array.from({length:count},(_,i)=>({id:'order-'+i,name:'A',model:'',unit:'個',quantity:1,received:0}));
        const page=makeEnvironment(initial);await page.store.init();
        const {store}=page;
        let calls=0;
        page.context.confirm=msg=>{calls++;assert.match(msg,/A工程.*部品発注のIDが全件/);return false;};
        store.activeData.partOrders[0].name='編集';
        if(count>1)store.activeData.partOrders[0].id='partial';
        await store.save();
        assert.equal(calls,0);
        store.activeData.partOrders.forEach(row=>row.id='other-'+row.id);
        await assert.rejects(store.save(),{code:'STORAGE_PROTECTED'});
        assert.equal(calls,1);
        assert.ok(!page.idbState.value.deptData.a.partOrders[0].id.startsWith('other-'));
        page.context.confirm=()=>true;
        await store.save();
        assert.ok(page.idbState.value.deptData.a.partOrders.every(order=>order.id.startsWith('other-')));
    }
});

test('a failed reconnect comparison keeps the live draft and blocks every state change', async () => {
    const page=makeEnvironment(makeData(['original'],'2025-01-01T00:00:00Z'));
    await page.store.init();
    const current=page.store;
    current.activeData.machines.push({id:'draft'});
    current.db.onclose();
    page.idbState.value=makeData(['another-tab'],'2026-01-01T00:00:00Z');
    await assert.rejects(current.reconnectDatabase(),/保存内容が変わりました/);
    await assert.rejects(current.save(),{code:'STORAGE_PROTECTED'});
    await assert.rejects(current.cleanupUnusedImageBlobs({dryRun:false}),{code:'STORAGE_PROTECTED'});
    await assert.rejects(current.runMediaWriteTransaction(()=>{}),{code:'STORAGE_PROTECTED'});
    assert.throws(()=>current.exportAsJSON(),{code:'STORAGE_PROTECTED'});
    assert.equal(current.activeData.machines[1].id,'draft');
    assert.equal(page.idbState.value.deptData.dept_default.machines[0].id,'another-tab');
    assert.ok(current.storageEvents.some(item=>/再照合失敗/.test(item.phase)));
});

test('an intermittent open error retries without a single fallback write or lost record', async () => {
    const page=makeEnvironment(makeData(['intact'],'2025-01-01T00:00:00Z'));
    const original=page.context.indexedDB.open;
    let attempts=0;
    page.context.indexedDB.open=()=>{ if (++attempts<3) throw new Error('connection lost');return original(); };
    await page.store.init();
    assert.equal(attempts,3);
    assert.equal(page.store.storageLock,'');
    assert.equal(page.store.activeData.machines[0].id,'intact');
    assert.equal(page.savedBackends.length,0);
    assert.ok(page.store.storageEvents.some(event=>event.reason.includes('connection lost')));
});

test('corrupt local candidate is skipped and a valid legacy key remains recoverable', async () => {
    const localValues = new Map([
        [stateKey, '{bad'],
        ['factory_maintenance_next_data', JSON.stringify(makeData(['legacy'], '2026-11-13T10:00:00.000Z'))]
    ]);
    const page = makeEnvironment(makeData(['idb'], '2026-11-12T10:00:00.000Z'), undefined, { localValues });
    await page.store.init();

    assert.equal(page.store.startupStateSource, 'localStorage');
    assert.equal(page.store.data.deptData.dept_default.machines[0].id, 'legacy');
    assert.equal(page.store.storageCandidates.localStorage.key, 'factory_maintenance_next_data');
});

test('malformed department arrays are skipped in favor of a valid other backend', async () => {
    const broken = makeData(['idb'], '2026-11-14T10:00:00.000Z');
    broken.deptData.dept_default.machines = { id: 'not-an-array' };
    const local = makeData(['local'], '2026-11-13T10:00:00.000Z');
    const page = makeEnvironment(broken, local);
    await page.store.init();

    assert.equal(page.store.startupStateSource, 'localStorage');
    assert.equal(page.store.activeData.machines[0].id, 'local');
    assert.equal(page.store.malformedStorageReports[0].source, 'indexeddb');
    assert.match(page.store.storageWarning.message, /machines/);
    assert.deepEqual(page.idbState.value, broken);
    assert.equal(page.savedBackends.length, 0);
});

test('legacy fallback preserves a malformed current local record before the first edit save', async () => {
    const broken = makeData(['bad'], '2026-11-14T10:00:00.000Z');
    broken.deptData.dept_default.machines = { id: 'not-an-array' };
    const raw = JSON.stringify(broken);
    const localValues = new Map([
        [stateKey, raw],
        ['factory_maintenance_next_data', JSON.stringify(makeData(['legacy'], '2026-11-13T10:00:00.000Z'))]
    ]);
    const page = makeEnvironment(undefined, undefined, { localValues });
    await page.store.init();

    assert.equal(page.store.activeData.machines[0].id, 'legacy');
    assert.equal(localValues.get(stateKey), raw);
    page.store.activeData.machines.push({ id: 'new' });
    await page.store.save();
    const backupKey = [...localValues.keys()].find(key => key.startsWith(`${stateKey}_invalid_original_`));
    assert.ok(backupKey);
    assert.equal(localValues.get(backupKey), raw);
    assert.equal(JSON.parse(localValues.get(stateKey)).deptData.dept_default.machines.length, 2);
});

test('a full backup area prevents overwriting the only malformed original', async () => {
    const broken = makeData(['bad'], '2026-11-14T10:00:00.000Z');
    broken.deptData.dept_default.machines = { id: 'not-an-array' };
    const localValues = new Map([
        [stateKey, JSON.stringify(broken)],
        ['factory_maintenance_next_data', JSON.stringify(makeData(['legacy'], '2026-11-13T10:00:00.000Z'))]
    ]);
    const page = makeEnvironment(undefined, undefined, { localValues, failMalformedBackupWrite: true });
    await page.store.init();
    page.store.activeData.machines.push({ id: 'new' });
    await assert.rejects(page.store.save(), /退避できませんでした/);
    assert.deepEqual(JSON.parse(localValues.get(stateKey)), broken);
    assert.match(page.store.storageWarning.message, /退避できませんでした/);
});

test('repairable IndexedDB data stays locked until manual recovery', async () => {
    const broken = makeData(['bad'], '2026-11-14T10:00:00.000Z');
    broken.deptData.dept_default.machines = { id: 'not-an-array' };
    broken.deptData.dept_default.history = [{ id: 'kept', replacedParts: { invalid: true }, photos: { invalid: true } }];
    const page = makeEnvironment(broken, undefined);
    await page.store.init();

    assert.equal(page.store.startupStateSource, 'indexeddb');
    assert.equal(page.store.startupSaveSafe, false);
    assert.equal(page.store.activeData.machines.length, 0);
    assert.equal(page.store.activeData.history[0].id, 'kept');
    assert.equal(page.store.activeData.history[0].replacedParts.length, 0);
    assert.equal(page.store.activeData.history[0].photos.length, 0);
    assert.ok(page.store.malformedStorageReports[0].issues.some(issue => issue.includes('写真')));
    assert.deepEqual(page.idbState.value, broken);
    assert.equal(page.savedBackends.length, 0);

    page.store.activeData.machines.push({ id: 'new' });
    await assert.rejects(page.store.save(), {code: 'STORAGE_PROTECTED'});
    assert.equal(page.idbBackups.size, 0);
    assert.deepEqual(page.idbState.value, broken);
});

test('invalid department-list entries are repaired in a copy and retain department records', async () => {
    const broken = makeData(['kept'], '2026-11-14T10:00:00.000Z');
    broken.departments = [null, 7, { name: 'missing id' }, { id: { invalid: true } }];
    broken.currentDepartmentId = 'missing';
    const page = makeEnvironment(broken, undefined);
    await page.store.init();

    assert.equal(page.store.startupRepairSource, 'indexeddb');
    assert.equal(page.store.data.departments[0].id, 'dept_default');
    assert.equal(page.store.activeData.machines[0].id, 'kept');
    assert.deepEqual(page.idbState.value, broken);
    assert.equal(page.savedBackends.length, 0);
});

test('a failed IndexedDB backup copy never retries without protection', async () => {
    const broken = makeData(['bad'], '2026-11-14T10:00:00.000Z');
    broken.deptData.dept_default.machines = { id: 'not-an-array' };
    const page = makeEnvironment(broken, undefined, { failIdbBackupWrite: true });
    await page.store.init();
    page.store.activeData.machines.push({ id: 'new' });
    await assert.rejects(page.store.save(), {code:'STORAGE_PROTECTED'});
    assert.equal(page.idbBackups.size, 0);
    assert.deepEqual(page.idbState.value, broken);
});

test('save diagnostics expose the inactive candidate and the switch reloads the app', async () => {
    const page = makeEnvironment(
        makeData(['idb-one', 'idb-two', 'idb-three', 'idb-four', 'idb-five'], '2026-11-12T10:00:00.000Z'),
        makeData(['local'], '2026-11-13T10:00:00.000Z')
    );
    await page.store.init();
    vm.runInContext(`${appSource}\nglobalThis.TestApp = MaintenanceApp;`, page.context, { filename: 'app.js' });
    const app = Object.create(page.context.TestApp.prototype);
    app.updateSaveStatus = () => {};
    app.refreshSaveStatusAlternateCandidate();
    assert.equal(app._saveStatusAlternateCandidate.source, 'indexeddb');
    assert.equal(app._saveStatusAlternateCandidate.significant, true);
    const panel = {
        children: [],
        replaceChildren() { this.children = []; },
        appendChild(node) { this.children.push(node); }
    };
    page.context.document = {
        getElementById(id) { return id === 'app-save-diagnostics' ? panel : null; },
        createElement(tagName) {
            return {
                tagName, children: [], listeners: {},
                append(...nodes) { this.children.push(...nodes); },
                addEventListener(name, handler) { this.listeners[name] = handler; }
            };
        }
    };
    app.renderSaveStatusDiagnostics();
    const switchButton = panel.children.find(node => node.tagName === 'button'
        && /IndexedDB 側の内容に切り替える/.test(node.textContent));
    assert.match(switchButton.textContent, /IndexedDB 側の内容に切り替える/);
    await app.switchSaveStatusCandidate('indexeddb');
    assert.equal(page.reloads, 1);
    assert.equal(JSON.parse(page.localValues.get(preferenceKey)).source, 'indexeddb');
    assert.equal(page.idbState.value.deptData.dept_default.machines.length, 5);
});
