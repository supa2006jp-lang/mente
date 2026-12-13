'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
const protection = fs.readFileSync(path.join(__dirname, '..', 'app-storage-protection.js'), 'utf8');

function makeApp(currentData, alternateData = null, legacyAlternateData = null) {
    const store = {
        data: currentData,
        db: {},
        STORAGE_KEY: 'factory_maintenance_next_data_v2',
        lastSuccessfulSaveAt: currentData.settings?.lastSuccessfulSaveAt || null
    };
    const values = new Map();
    const localStorage = {
        getItem(key) {
            if (values.has(key)) return values.get(key);
            const value = key === store.STORAGE_KEY ? alternateData
                : key === 'factory_maintenance_next_data' ? legacyAlternateData : null;
            return typeof value === 'string' ? value : value ? JSON.stringify(value) : null;
        },
        setItem(key, value) { values.set(key, String(value)); }
    };
    const context = vm.createContext({ store, localStorage, console });
    vm.runInContext(`${source}\nglobalThis.TestApp = MaintenanceApp;`, context, { filename: 'app.js' });
    vm.runInContext(protection, context, { filename: 'app-storage-protection.js' });
    const app = Object.create(context.TestApp.prototype);
    app.updateSaveStatus = () => {};
    return { app, store, context, localStorage };
}

test('save diagnostics distinguish all departments from the visible department', () => {
    const data = {
        currentDepartmentId: 'a',
        departments: [{ id: 'a', name: 'A工程' }, { id: 'b', name: 'B工程' }],
        deptData: {
            a: { machines: [{}], history: [{}], photoManagerLibrary: [{}], shiftNotebooks: { '2026-11-13': {} } },
            b: { machines: [{}, {}], tasks: [{}] }
        }
    };
    const { app } = makeApp(data);
    const result = app.getSaveStatusCounts(data);
    assert.equal(result.total, 7);
    assert.equal(result.current, 4);
    assert.equal(result.departmentName, 'A工程');
    assert.equal(result.departments, 2);
});

test('a newer localStorage save is flagged even when item counts match', () => {
    const current = {
        currentDepartmentId: 'a', departments: [{ id: 'a', name: 'A工程' }],
        deptData: { a: { machines: [{}] } },
        settings: { lastSuccessfulSaveAt: '2026-11-13T10:00:00.000Z' }
    };
    const alternate = {
        ...current,
        settings: { lastSuccessfulSaveAt: '2026-11-13T10:00:02.000Z' }
    };
    const { app } = makeApp(current, alternate);
    app.refreshSaveStatusAlternateCandidate();
    assert.equal(app._saveStatusAlternateCandidate.significant, true);
});

test('an older empty save remains visible as a switchable candidate', () => {
    const current = {
        currentDepartmentId: 'a', departments: [{ id: 'a', name: 'A工程' }],
        deptData: { a: { machines: [{}] } },
        settings: { lastSuccessfulSaveAt: '2026-11-13T10:00:00.000Z' }
    };
    const alternate = {
        ...current,
        deptData: { a: { machines: [] } },
        settings: { lastSuccessfulSaveAt: '2026-11-12T10:00:00.000Z' }
    };
    const { app, context } = makeApp(current, alternate);
    app.refreshSaveStatusAlternateCandidate();
    assert.equal(app._saveStatusAlternateCandidate.significant, false);
    const status = {
        className: 'app-save-status',
        classList: { contains: () => false },
        querySelector: () => null
    };
    context.document = {
        querySelectorAll: () => [status],
        getElementById: () => null
    };
    app.updateSaveStatus = context.TestApp.prototype.updateSaveStatus;
    app.updateSaveStatus('saved');
    assert.match(status.className, /alternate-candidate/);
    assert.match(status.innerHTML, /別保存候補あり/);
});

test('a corrupt new localStorage key does not hide a valid older candidate', () => {
    const current = {
        currentDepartmentId: 'a', departments: [{ id: 'a', name: 'A工程' }],
        deptData: { a: { machines: [{}] } }
    };
    const legacy = {
        ...current,
        deptData: { a: { machines: Array.from({ length: 8 }, () => ({})) } }
    };
    const { app } = makeApp(current, '{bad', legacy);
    app.refreshSaveStatusAlternateCandidate();
    assert.equal(app._saveStatusAlternateCandidate.total, 8);
    assert.equal(app._saveStatusAlternateCandidate.significant, true);
});

test('a larger localStorage candidate is flagged without changing the active data', () => {
    const current = {
        currentDepartmentId: 'a',
        departments: [{ id: 'a', name: 'A工程' }],
        deptData: { a: { machines: [{}] } },
        settings: { lastSuccessfulSaveAt: '2026-11-12T10:00:00.000Z' }
    };
    const alternate = {
        currentDepartmentId: 'a',
        departments: [{ id: 'a', name: 'A工程' }],
        deptData: { a: { machines: Array.from({ length: 8 }, () => ({})) } },
        settings: { lastSuccessfulSaveAt: '2026-11-13T10:00:00.000Z' }
    };
    const { app, store } = makeApp(current, alternate);
    app.refreshSaveStatusAlternateCandidate();
    assert.equal(app._saveStatusAlternateCandidate.total, 8);
    assert.equal(app._saveStatusAlternateCandidate.significant, true);
    assert.equal(store.data, current);
    assert.equal(store.data.deptData.a.machines.length, 1);
});

test('save failure history keeps only recent metadata across a later successful save and reload', () => {
    const { app, store, context, localStorage } = makeApp({ deptData: { dept_default: {} } });
    for (let revision = 1; revision <= 10; revision++) {
        app.recordSaveFailure({
            backend: revision % 2 ? 'indexeddb' : 'localStorage',
            revision,
            error: new Error(`failure ${revision}\nretry`)
        });
    }
    assert.equal(app._saveFailureHistory.length, 8);
    assert.deepEqual(Array.from(app._saveFailureHistory, entry => entry.revision), [10, 9, 8, 7, 6, 5, 4, 3]);
    assert.equal(app._saveFailureHistory[0].reason, 'failure 10 retry');
    const status = {
        className: 'app-save-status',
        classList: { contains: () => false },
        querySelector: () => null
    };
    context.document = { querySelectorAll: () => [status], getElementById: () => null };
    app.updateSaveStatus = context.TestApp.prototype.updateSaveStatus;
    app.updateSaveStatus('saved');
    assert.equal(app._saveFailureHistory.length, 8);
    assert.equal(JSON.parse(localStorage.getItem('maintenance_save_failure_history_v1')).length, 8);
    const reloaded = Object.create(context.TestApp.prototype);
    assert.deepEqual(Array.from(reloaded.loadSaveFailureHistory(), entry => entry.revision), [10, 9, 8, 7, 6, 5, 4, 3]);
    assert.equal(store.data.deptData.dept_default.machines, undefined);
});

test('storage overview distinguishes browser limits, unavailable estimates and temporary checkpoints', async () => {
    const { app, context, store } = makeApp({ deptData: { dept_default: {} } });
    const metric = id => app.getStorageOverview().find(row => row.id === id);
    await app.refreshBrowserCapacity();
    assert.equal(metric('quota').value, '不明');
    for (const [usage, level] of [[89, 'ok'], [90, 'warn'], [97, 'bad'], [101, 'bad']]) {
        context.navigator = { storage: { estimate: async () => ({ usage, quota: 100 }) } };
        await app.refreshBrowserCapacity();
        assert.equal(metric('quota').level, level);
        assert.match(metric('quota').detail, /ブラウザー/);
    }
    context.navigator.storage.estimate = async () => { throw new Error('unavailable'); };
    await app.refreshBrowserCapacity();
    assert.equal(metric('quota').value, '不明');
    store.checkpointWarning = 'このタブのみ';
    assert.equal(metric('db').value, '要確認');
    app._generationSchedule = { entries: [{}, {}], keep: 7 };
    assert.equal(metric('versions').value, '2/7');
    store.recoveryFile = { target: {} };
    assert.equal(metric('versions').value, '停止中');
    assert.equal(metric('db').value, '復旧中');
});

test('persistent storage status can be checked and requested from a user action', async () => {
    const { app, context } = makeApp({ deptData: { dept_default: {} } });
    let requested = 0;
    context.navigator = { storage: {
        async persisted() { return false; },
        async persist() { requested++; return true; }
    } };
    app.renderSaveStatusDiagnostics = () => {};
    assert.equal(await app.refreshPersistentStorageStatus(), 'not-granted');
    await app.requestPersistentStorage();
    assert.equal(requested, 1);
    assert.equal(app._persistentStorageState, 'granted');
});

test('persistence distinguishes first check, denied request, revocation and read error across sessions', async () => {
    const { app, context, store } = makeApp({ deptData: { dept_default: {} } });
    let granted = false, requests = 0;
    context.navigator = { storage: {
        async persisted() { return granted; },
        async persist() { requests++; return granted; }
    }};
    assert.equal(await app.refreshPersistentStorageStatus(),'not-granted');
    assert.equal(app.getProtectionSummary().persistence.value,'通常保存');
    assert.equal(app.getProtectionHistory().永続化.最終要求結果,null);
    assert.equal(await app.requestPersistentStorage(),'denied');
    assert.equal(app.getProtectionSummary().persistence.value,'保護未許可');
    const reloaded = Object.create(context.TestApp.prototype);
    const warnings = [];
    reloaded.showToast = text => warnings.push(text);
    assert.equal(await reloaded.refreshPersistentStorageStatus(),'denied');
    assert.equal(reloaded.getProtectionHistory().永続化.最終要求結果,'未許可');
    granted = true;
    await reloaded.requestPersistentStorage();
    assert.equal(reloaded.getProtectionSummary().persistence.value,'保護有効');
    context.navigator.storage.persisted = async () => { throw Error('PRIVATE'); };
    assert.equal(await reloaded.refreshPersistentStorageStatus(),'error');
    assert.equal(reloaded.getProtectionSummary().persistence.value,'要確認');
    assert.equal(warnings.length,0);
    context.navigator.storage.persisted = async () => false;
    assert.equal(await reloaded.refreshPersistentStorageStatus(),'revoked');
    await reloaded.refreshPersistentStorageStatus();
    assert.equal(warnings.length,1);
    assert.match(warnings[0],/解除/);
    assert.equal(requests,2);
    const log = reloaded.getProtectionHistory().永続化;
    assert.ok(Date.parse(log.最終要求日時));
    assert.equal(log.最終要求結果,'許可');
    assert.equal(log.状態,'保護解除');
    assert.doesNotMatch(JSON.stringify(log),/PRIVATE/);
    assert.deepEqual(Object.keys(store.data),['deptData']);
});

test('a late persisted response cannot undo a grant or issue another request', async () => {
    const {app,context} = makeApp({deptData:{}});
    let finishCheck, finishRequest, requests = 0;
    context.navigator = { storage: {
        persisted: () => new Promise(resolve=>finishCheck=resolve),
        persist: () => { requests++; return new Promise(resolve=>finishRequest=resolve); }
    }};
    const pending = app.refreshPersistentStorageStatus();
    const asking = app.requestPersistentStorage();
    await app.requestPersistentStorage();
    await app.refreshPersistentStorageStatus();
    finishRequest(true);
    await asking;
    finishCheck(false);
    await pending;
    assert.equal(requests,1);
    assert.equal(app._persistentStorageState,'granted');
    assert.equal(app.getProtectionHistory().永続化.履歴.length,1);
});

test('clock gap, page resume and foreground events recheck without asking for permission', async () => {
    const {app,context} = makeApp({deptData:{}});
    const listeners = {};
    let now = 1, tick, checks = 0, requests = 0;
    const listen = (key, handler) => { listeners[key] = handler; };
    context.Date = class extends Date { static now() { return now; } };
    context.window = { addEventListener: listen, setInterval: fn=>{tick=fn;} };
    context.document = { visibilityState:'visible', addEventListener:listen, getElementById:()=>null };
    context.navigator = { storage: {
        persisted: async()=>{ checks++;return false; }, persist:async()=>{requests++;return true;}
    }};
    app.monitorStorageProtection();
    tick();
    listeners.focus();
    listeners.resume();
    listeners.pageshow({persisted:true});
    context.document.visibilityState = 'hidden';
    listeners.visibilitychange();
    context.document.visibilityState = 'visible';
    listeners.visibilitychange();
    now += 130000;
    tick();
    await Promise.resolve();
    assert.equal(checks,6);
    assert.equal(requests,0);
});

test('protection summary reflects saved state, both files, receipts and storage pressure', () => {
    const {app,store} = makeApp({machines:[{}],settings:{saveSequence:12,lastSuccessfulSaveAt:'2025-01-01T00:00:00.000Z'}});
    app._persistentStorageState='granted';
    app._saveStatusState='saved';
    app._browserCapacity={free:700,quota:1000};
    const target=app._latestJsonTarget={dir:{},coveredSequence:12,coveredAt:store.lastSuccessfulSaveAt};
    app._backupFileCheck={target,latest:'ok',previous:'ok',checkedAt:new Date().toISOString()};
    const check=()=>app.getProtectionSummary();
    assert.equal(check().protectedCopy.value,'未記録');
    assert.ok(check().actions.includes('protect'));
    store.readProtectedReceipts=()=>[{at:new Date().toISOString()}];
    assert.equal(check().value,'良好');
    app._backupFileCheck.previous='different';
    assert.equal(check().tone,'bad');
    assert.ok(check().actions.includes('scan'));
    app._backupFileCheck.previous='ok';
    app._browserCapacity.free=20;
    assert.equal(check().tone,'bad');
    app._browserCapacity.free=500;
    app._saveStatusState='error';
    assert.equal(check().tone,'bad');
    assert.ok(!check().actions.includes('export'));
    app._saveStatusState='saved';
    app._persistentStorageState='not-granted';
    assert.notEqual(check().tone,'ok');
    store.storageLock='disconnected';
    assert.equal(check().tone,'bad');
});

test('save failure history is copyable without copying saved data contents', async () => {
    const { app, context } = makeApp({ deptData: { dept_default: { machines: [{ id: 'private-machine' }] } } });
    let copied = '';
    context.navigator = { clipboard: { async writeText(value) { copied = value; } } };
    app.recordSaveFailure({ backend: 'indexeddb', revision: 7, error: new Error('QuotaExceededError') });
    app.showToast = () => {};
    await app.copySaveFailureHistory();
    assert.match(copied, /revision 7/);
    assert.match(copied, /QuotaExceededError/);
    assert.doesNotMatch(copied, /private-machine/);
});

test('save diagnostics show persistence request and copyable recent failures', () => {
    const { app, store, context } = makeApp({ deptData: { dept_default: {} } });
    class Element {
        constructor(tagName) { this.tagName = tagName; this.children = []; this.handlers = {}; this.hidden = false; }
        append(...children) { this.children.push(...children); }
        appendChild(child) { this.children.push(child); return child; }
        replaceChildren(...children) { this.children = [...children]; }
        addEventListener(type, listener) { this.handlers[type] = listener; }
    }
    const panel = new Element('div');
    context.document = {
        getElementById(id) { return id === 'app-save-diagnostics' ? panel : null; },
        createElement(tagName) { return new Element(tagName); }
    };
    context.navigator = { storage: { async persist() { return true; } } };
    app._persistentStorageState = 'not-granted';
    app._saveFailureHistory = [{ at: '2026-11-15T00:00:00.000Z', backend: 'indexeddb', revision: 4, reason: '保存領域エラー' }];
    store.malformedStorageReports = [{ source: 'indexeddb', key: store.STORAGE_KEY, issues: ['部署 dept_default.machines が配列ではありません'] }];
    store._repairCandidates = { indexeddb: { repaired: true } };
    store.startupRepairSource = 'indexeddb';
    store._malformedPrimary = { indexeddb: { data: { deptData: {} } } };
    app.renderSaveStatusDiagnostics();

    const text = panel.children.map(child => child.textContent || child.children.map(item => item.textContent).join(' ')).join('\n');
    assert.match(text, /永続化を要求/);
    assert.match(text, /保存失敗履歴/);
    assert.match(text, /保存領域エラー/);
    assert.match(text, /部署 dept_default\.machines が配列ではありません/);
    assert.match(text, /修復前データを出力/);
    assert.match(text, /不正な項目を補ったコピーを使用中/);
    assert.ok(panel.children.some(child => child.textContent === '失敗履歴をコピー' && typeof child.handlers.click === 'function'));
    assert.ok(panel.children.some(child => child.textContent === 'IndexedDB の修復前データを出力' && typeof child.handlers.click === 'function'));
});
