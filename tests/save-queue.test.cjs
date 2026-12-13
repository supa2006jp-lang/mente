'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'store.js'), 'utf8');

function makeStore(confirm) {
    const events = [];
    const started = [];
    const committed = [];
    const localValues = new Map();
    const window = { dispatchEvent(event) { events.push(event.detail.status); } };
    const context = vm.createContext({
        window,
        confirm,
        localStorage: {
            getItem(key) { return localValues.get(key) ?? null; },
            setItem(key, value) { localValues.set(key, String(value)); },
            removeItem(key) { localValues.delete(key); }
        },
        CustomEvent: class {
            constructor(type, options) { this.type = type; this.detail = options.detail; }
        },
        console: { error() {}, warn() {} }
    });
    vm.runInContext(source, context, { filename: 'store.js' });
    const store = window.store;
    store.db = {
        transaction(name, mode) {
            assert.equal(name, 'state');
            assert.equal(mode, 'readwrite');
            const tx = {
                objectStore() {
                    return {
                        put(snapshot, key) {
                            assert.equal(key, store.STORAGE_KEY);
                            const request = {};
                            started.push({ snapshot, tx, request });
                            return request;
                        }
                    };
                }
            };
            return tx;
        }
    };
    const tick = () => new Promise(resolve => setImmediate(resolve));
    return {
        store, events, started, committed, localValues, tick,
        complete(index) {
            const write = started[index];
            committed.push(write.snapshot);
            write.tx.oncomplete();
        },
        abort(index) {
            const write = started[index];
            write.tx.error = new Error('Transaction aborted');
            write.tx.onabort();
        }
    };
}

test('overlapping saves serialize and pending edits collapse into the newest snapshot', async () => {
    const page = makeStore();
    const { store } = page;
    store.activeData.machines.push({ id: 'one' });
    const first = store.save();
    assert.equal(page.started.length, 1);

    store.activeData.machines.push({ id: 'two' });
    const second = store.save();
    store.activeData.machines.push({ id: 'three' });
    const third = store.save();
    assert.equal(page.started.length, 1);
    assert.equal(page.started[0].snapshot.deptData.dept_default.machines.length, 1);
    assert.equal(store._saveRequestedRevision, 3);

    page.complete(0);
    await page.tick();
    assert.equal(page.started.length, 2);
    assert.equal(page.started[1].snapshot.deptData.dept_default.machines.length, 3);
    assert.deepEqual(page.events, ['saving', 'saving']);

    page.complete(1);
    await Promise.all([first, second, third]);
    assert.deepEqual(page.events, ['saving', 'saving', 'saved']);
    assert.equal(page.committed.length, 2);
    assert.equal(store._savePersistedRevision, 3);
    assert.equal(store.storageCandidates.indexeddb.total, 3);
});

for (const [name, corrupt, expectedPath] of [
    ['a department array', store => { store.activeData.machines = {}; }, /部署 dept_default\.machines/],
    ['the department list', store => { store.data.departments = {}; }, /部署一覧/],
    ['nested history photos', store => { store.activeData.history = [{ id: 'h1', photos: {} }]; }, /history\[0\]\.photos/]
]) {
    test(`corrupt ${name} is rejected before IndexedDB is written`, async () => {
        const page = makeStore();
        corrupt(page.store);

        await assert.rejects(page.store.save(), error =>
            error.code === 'INVALID_SAVE_SHAPE' && expectedPath.test(error.message));
        assert.equal(page.started.length, 0);
        assert.equal(page.localValues.has(page.store.STORAGE_KEY), false);
        assert.deepEqual(page.events, ['error']);
    });
}

test('an invalid later edit cannot replace an earlier valid queued snapshot', async () => {
    const page = makeStore();
    page.store.activeData.machines.push({ id: 'valid' });
    const validSave = page.store.save();
    page.store.activeData.machines = { invalid: true };

    await assert.rejects(page.store.save(), error => error.code === 'INVALID_SAVE_SHAPE');
    assert.equal(page.started.length, 1);
    page.complete(0);
    await validSave;

    assert.equal(page.committed[0].deptData.dept_default.machines[0].id, 'valid');
    assert.deepEqual(page.events, ['saving', 'error']);
});

test('invalid state is not written to the localStorage fallback and can be corrected', async () => {
    const page = makeStore();
    page.store.db = null;
    page.store.activeData.tasks = 'invalid';

    await assert.rejects(page.store.save(), error =>
        error.code === 'INVALID_SAVE_SHAPE' && /部署 dept_default\.tasks/.test(error.message));
    assert.equal(page.localValues.has(page.store.STORAGE_KEY), false);

    page.store.activeData.tasks = [];
    await page.store.save();
    assert.equal(JSON.parse(page.localValues.get(page.store.STORAGE_KEY)).deptData.dept_default.tasks.length, 0);
    assert.deepEqual(page.events, ['error', 'saving', 'saved']);
});

test('a failed write rejects its caller while a newer queued edit can still save', async () => {
    const page = makeStore();
    const { store } = page;
    store.activeData.machines.push({ id: 'first' });
    const first = store.save().then(() => null, error => error);
    store.activeData.machines.push({ id: 'second' });
    const second = store.save();

    page.abort(0);
    assert.match((await first).message, /Transaction aborted/);
    await page.tick();
    assert.equal(page.started.length, 2);
    page.complete(1);
    await second;

    assert.deepEqual(page.events, ['saving', 'error', 'saving', 'saved']);
    assert.equal(page.committed.length, 1);
    assert.equal(page.committed[0].deptData.dept_default.machines.length, 2);
    assert.equal(store._savePersistedRevision, 2);
});

test('a request error keeps later writes queued until the transaction aborts', async () => {
    const page = makeStore();
    const { store } = page;
    const first = store.save().then(() => null, error => error);
    const second = store.save();

    page.started[0].request.error = new Error('Put failed');
    page.started[0].request.onerror();
    await page.tick();
    assert.equal(page.started.length, 1);

    page.abort(0);
    assert.match((await first).message, /Put failed/);
    await page.tick();
    assert.equal(page.started.length, 2);
    page.complete(1);
    await second;
});

test('queued creation, rename of an inactive department and a later switch preserve each committed change', async () => {
    const page = makeStore();
    const { store } = page;
    const initial = store.data.currentDepartmentId;
    store.data.departments.push({ id: 'other', name: '二課' });
    store.data.deptData.other = { machines: [], tasks: [], history: [], partsMaster: [] };
    const name = state => state.departments.find(dept => dept.id === 'other').name;
    const create = store.save({ departmentChange: { id: 'new', name: '新課' } });
    const rename = store.save({ departmentChange: { type: 'rename', id: 'other', previousName: '二課', name: '整備課' } });
    const select = store.save({ departmentChange: { id: initial } });
    const autosave = store.save();

    assert.deepEqual([store.data.currentDepartmentId, name(store.data)], [initial, '二課']);
    for (const [index, id, expectedName] of [[0, 'new', '二課'], [1, 'new', '整備課'], [2, initial, '整備課'], [3, initial, '整備課']]) {
        const snapshot = page.started[index].snapshot;
        assert.equal(snapshot.currentDepartmentId, id);
        assert.equal(name(snapshot), expectedName);
        assert.equal(snapshot.departments.filter(dept => dept.id === 'new').length, 1);
        page.complete(index);
        await page.tick();
    }
    await Promise.all([create, rename, select, autosave]);
    assert.deepEqual([store.data.currentDepartmentId, name(store.data)], [initial, '整備課']);
});

test('repair failure discards queued snapshots of the rolled-back object but allows future saves', async () => {
    const page = makeStore();
    const { store } = page;
    store.activeData.machines.push({ id: 'kept' });
    store.activeData.machines.length = 0;
    const repair = store.save({ discardQueuedOnFailure: true }).then(() => null, error => error);

    const follower = store.save().then(() => null, error => error);
    page.abort(0);
    assert.match((await repair).message, /Transaction aborted/);
    assert.match((await follower).message, /待機中の保存を中止/);
    await page.tick();
    assert.equal(page.started.length, 1);

    store.activeData.machines.push({ id: 'kept' });
    const afterRollback = store.save();
    assert.equal(page.started.length, 2);
    page.complete(1);
    await afterRollback;
    assert.equal(page.committed[0].deptData.dept_default.machines[0].id, 'kept');
});

test('failed import cannot be re-saved by a later queued callback from its discarded state', async () => {
    const page = makeStore(message => {
        assert.match(message, /機械のIDが全件入れ替わっています/);
        return true;
    });
    const { store } = page;
    const original = store.data;
    store.activeData.machines.push({ id: 'previous' });
    const previousSave = store.save();
    const importedData = {
        currentDepartmentId: 'dept_default',
        departments: [{ id: 'dept_default', name: '初期部署' }],
        deptData: { dept_default: { machines: [{ id: 'imported' }] } },
        settings: {}
    };
    const importResult = store.importFromJSON(JSON.stringify({
        mainData: importedData,
        skillEvaluations: { worker: { machine: '○' } }
    }));
    await page.tick();
    assert.equal(store.data.deptData.dept_default.machines[0].id, 'previous');
    assert.equal(page.localValues.has('skillEvaluations'), false);
    page.complete(0);
    await previousSave;
    await page.tick();
    assert.equal(store.data.deptData.dept_default.machines[0].id, 'imported');
    assert.equal(page.localValues.has('skillEvaluations'), true);
    assert.equal(page.started.length, 2);

    const lateSave = store.save().then(() => null, error => error);
    page.abort(1);
    assert.equal(await importResult, false);
    assert.match((await lateSave).message, /失敗した取込データ/);
    await page.tick();
    assert.equal(page.started.length, 2);
    assert.equal(page.committed.length, 1);
    assert.equal(page.committed[0].deptData.dept_default.machines[0].id, 'previous');
    assert.equal(store.data, original);
    assert.equal(page.localValues.has('skillEvaluations'), false);
});

test('import stops if another edit saves while waiting for the old queue to drain', async () => {
    const page = makeStore();
    const { store } = page;
    const original = store.data;
    const importedData = {
        currentDepartmentId: 'dept_default',
        departments: [{ id: 'dept_default', name: '初期部署' }],
        deptData: { dept_default: { machines: [{ id: 'imported' }] } },
        settings: {}
    };
    const importResult = store.importFromJSON(JSON.stringify({ mainData: importedData }), {
        expectedDataRef: original,
        expectedRevision: store._saveRequestedRevision,
        throwOnError: true
    }).then(() => null, error => error);

    store.activeData.machines.push({ id: 'late-edit' });
    const lateSave = store.save();
    assert.equal(page.started.length, 1);
    page.complete(0);
    await lateSave;
    const error = await importResult;

    assert.match(error.message, /バックアップ後に現在のデータが変更/);
    assert.equal(store.data, original);
    assert.equal(store.activeData.machines[0].id, 'late-edit');
    assert.equal(page.started.length, 1);
});
