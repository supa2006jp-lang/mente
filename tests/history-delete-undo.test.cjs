'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'app-history.js'), 'utf8');
const storeSource = fs.readFileSync(path.join(__dirname, '..', 'store.js'), 'utf8').split('// Global instance')[0];
const MaintenanceStore = vm.runInNewContext(storeSource + '\nMaintenanceStore');

function makeHarness(save = async () => {}) {
    class MaintenanceApp {}
    const record = {
        id: 'history-1',
        replacedParts: [{ name: 'bolt', model: 'M3', count: 2 }]
    };
    const master = { name: 'bolt', model: 'M3', stock: 5, unit: '個' };
    let active = {
        history: [record],
        partsMaster: [master],
        partStockMovements: []
    };
    const calls = [];
    const alerts = [];
    const button = { disabled: false, isConnected: true };
    const store = {
        data: { currentDepartmentId: 'dept-default' },
        get activeData() { return active; },
        set activeData(value) { active = value; },
        getPartMaster(name, model) {
            return active.partsMaster.find(part => part.name === name && part.model === model) || null;
        },
        recordPartStockMovement(part, delta, before, after, options) {
            const movement = { part, delta, before, after, ...options };
            active.partStockMovements.push(movement);
            return movement;
        },
        save(options) {
            const saveCount = calls.filter(call => call.type === 'save').length + 1;
            calls.push({ type: 'save', options, stock: active.partsMaster[0].stock, count: active.history.length });
            return save(saveCount);
        },
        async runAtomicSaveBatch(mutate) {
            const before = structuredClone(active);
            try {
                mutate();
                await this.save({ discardQueuedOnFailure: true });
            } catch (error) {
                active = before;
                throw error;
            }
        }
    };
    const context = vm.createContext({
        MaintenanceApp, MaintenanceStore, store,
        document: { querySelector: () => button },
        confirm: () => true,
        alert: message => alerts.push(message),
        console: { error() {}, warn() {} }
    });
    vm.runInContext(source, context, { filename: 'app-history.js' });
    const app = new MaintenanceApp();
    app.chooseHistoryStockReturn = async parts => parts; // The operator confirms all unverified returns in this fixture.
    app.closeModal = () => calls.push({ type: 'close' });
    app.renderCalendar = () => calls.push({ type: 'calendar' });
    app.renderHistory = () => calls.push({ type: 'history' });
    app.showHistoryDeleteUndoNotice = (deleted, undo) => {
        calls.push({ type: 'undo-notice', deleted });
        app.undoCallback = undo;
    };
    return { app, store, active, record, master, button, calls, alerts };
}

test('deletion and undo follow links in shared and legacy shift rows while preserving intervening edits', async () => {
    const h = makeHarness();
    const linked = id => ({ id, text: id, suddenRegistered: true, suddenHistoryId: h.record.id });
    const early = linked('early'), shared = linked('shared'), later = linked('later'), night = linked('night');
    const other = { id: 'other', suddenRegistered: true, suddenHistoryId: 'other-report' };
    h.active.shiftNotebooks = { first: { early: [early], sharedRows: [shared, other], night: { rows: [night] } }, second: { late: { rows: [later] } } };
    await h.app.deleteHistoryEntry(h.record.id);
    for (const row of [early, shared, later, night]) assert.deepEqual([row.suddenHistoryId, row.suddenRegistered], ['', false]);
    early.text = '引き継ぎを追記';
    later.suddenHistoryId = 'replacement';
    later.suddenRegistered = true;
    h.active.shiftNotebooks.first.night.rows = [];
    await h.app.undoCallback();
    assert.equal(early.text, '引き継ぎを追記');
    for (const row of [early, shared]) assert.deepEqual([row.suddenHistoryId, row.suddenRegistered], [h.record.id, true]);
    assert.equal(other.suddenHistoryId, 'other-report');
    assert.equal(later.suddenHistoryId, 'replacement');
    assert.deepEqual(h.active.shiftNotebooks.first.night.rows, []);
});

test('history delete saves record and stock together, then undo restores both', async () => {
    const h = makeHarness();
    await h.app.deleteHistoryEntry(h.record.id);

    assert.equal(h.active.history.length, 0);
    assert.equal(h.master.stock, 7);
    assert.equal(h.active.partStockMovements.length, 1);
    assert.equal(h.active.partStockMovements[0].source, 'maintenance-delete');
    assert.equal(h.calls.filter(call => call.type === 'save').length, 1);
    assert.equal(h.calls.find(call => call.type === 'save').options.discardQueuedOnFailure, true);
    assert.ok(h.calls.findIndex(call => call.type === 'save') < h.calls.findIndex(call => call.type === 'close'));
    assert.equal(h.button.disabled, false);

    await h.app.undoCallback();
    assert.equal(h.active.history[0], h.record);
    assert.equal(h.master.stock, 5);
    assert.equal(h.active.partStockMovements.length, 2);
    assert.equal(h.active.partStockMovements[1].source, 'maintenance-delete-undo');
    assert.equal(h.calls.filter(call => call.type === 'save').length, 2);
});

test('failed history deletion rolls back record, stock, and movement without closing the form', async () => {
    const h = makeHarness(async () => { throw new Error('storage failed'); });
    const row = { id: 'r', suddenHistoryId: h.record.id, suddenRegistered: true };
    h.active.shiftNotebooks = { day: { early: { rows: [row] } } };
    await h.app.deleteHistoryEntry(h.record.id);
    assert.deepEqual([row.suddenHistoryId, row.suddenRegistered], [h.record.id, true]);

    assert.equal(h.active.history[0], h.record);
    assert.equal(h.master.stock, 5);
    assert.equal(h.active.partStockMovements.length, 0);
    assert.equal(h.calls.some(call => call.type === 'close'), false);
    assert.equal(h.calls.some(call => call.type === 'undo-notice'), false);
    assert.match(h.alerts[0], /storage failed/);
    assert.equal(h.button.disabled, false);
});

test('failed undo leaves the successful deletion in place for retry', async () => {
    const h = makeHarness(async count => {
        if (count === 2) throw new Error('undo save failed');
    });
    h.active.shiftNotebooks = { date: { sharedRows: [{ id: 'r', suddenRegistered: true, suddenHistoryId: h.record.id }] } };
    const row = () => h.store.activeData.shiftNotebooks.date.sharedRows[0];
    await h.app.deleteHistoryEntry(h.record.id);
    await assert.rejects(h.app.undoCallback(), /undo save failed/);
    assert.equal(row().suddenHistoryId, '');

    assert.equal(h.store.activeData.history.length, 0);
    assert.equal(h.store.activeData.partsMaster[0].stock, 7);
    assert.equal(h.store.activeData.partStockMovements.length, 1);
    assert.equal(h.calls.filter(call => call.type === 'calendar').length, 1);
    await h.app.undoCallback();
    assert.deepEqual([row().suddenHistoryId, row().suddenRegistered], [h.record.id, true]);
});

test('undo reverses only the deletion stock delta after another stock change', async () => {
    const h = makeHarness();
    await h.app.deleteHistoryEntry(h.record.id);
    h.master.stock += 3;
    await h.app.undoCallback();

    assert.equal(h.master.stock, 8);
    assert.equal(h.active.history[0], h.record);
});

test('undo restores current department after another failed batch replaced its objects', async () => {
    const h = makeHarness();
    await h.app.deleteHistoryEntry(h.record.id);
    const staleActive = h.store.activeData;
    h.store.activeData = structuredClone(staleActive);

    await h.app.undoCallback();

    assert.equal(staleActive.history.length, 0);
    assert.equal(h.store.activeData.history[0].id, h.record.id);
    assert.equal(h.store.activeData.partsMaster[0].stock, 5);
    assert.equal(h.store.activeData.partStockMovements[1].source, 'maintenance-delete-undo');
});

test('deleting an untouched CSV import and undoing never changes stock', async () => {
    const h = makeHarness(); h.record.importBatchId = 'csv-batch';
    await h.app.deleteHistoryEntry(h.record.id);
    assert.equal(h.master.stock, 5); assert.equal(h.active.partStockMovements.length, 0);
    await h.app.undoCallback();
    assert.equal(h.master.stock, 5); assert.equal(h.active.history.length, 1);
});

test('import delete reverses only actual edits, including different parts and unit changes, on repeated undo', async () => {
    const h = makeHarness(); h.record.importBatchId = 'csv-batch';
    h.active.partsMaster.push({name:'oil',model:'',stock:4500,unit:'g'});
    h.active.partStockMovements.push(
        {source:'maintenance-edit',sourceId:h.record.id,partName:'bolt',partModel:'M3',delta:-1,unit:'個'},
        {source:'maintenance-edit',sourceId:h.record.id,partName:'oil',partModel:'',delta:-.5,unit:'kg'},
        {source:'manual',sourceId:h.record.id,partName:'bolt',partModel:'M3',delta:20,unit:'個'},
        {source:'maintenance-edit',sourceId:'other',partName:'bolt',partModel:'M3',delta:-4,unit:'個'});
    for(let i=0;i<2;i++) {
        await h.app.deleteHistoryEntry(h.record.id);
        assert.equal(h.master.stock,6); assert.equal(h.active.partsMaster[1].stock,5000);
        await h.app.undoCallback();
        assert.equal(h.master.stock,5); assert.equal(h.active.partsMaster[1].stock,4500);
    }
});

test('an older CSV import returns only its own edits even when the history ID was reused', async () => {
    const h = makeHarness();
    Object.assign(h.record, { importBatchId: 'second', stockTracking: 'ledger', createdAt: '2026-10-10T09:00:00Z' });
    const move = { source: 'maintenance-edit', sourceId: h.record.id, partName: 'bolt', partModel: 'M3', unit: '個' };
    h.active.partStockMovements.push(
        { ...move, source: 'maintenance', delta: -8, occurredAt: '2026-10-01T10:00:00Z' },
        { ...move, delta: -4, occurredAt: '2026-10-09T08:00:00Z' },
        { ...move, importBatchId: 'first', delta: -2, occurredAt: '2026-10-10T09:00:00Z' },
        { ...move, delta: -1, occurredAt: '2026-10-10T09:01:00Z' }
    );
    await h.app.deleteHistoryEntry(h.record.id);
    assert.equal(h.master.stock, 6);
    await h.app.undoCallback();
    assert.equal(h.master.stock, 5);
});

test('failed imported-history deletion restores stock and only removes its new ledger movements', async () => {
    const h = makeHarness(async () => {throw Error('write failed');}); h.record.importBatchId='batch';
    h.active.partStockMovements.push({source:'maintenance-edit',sourceId:h.record.id,partName:'bolt',partModel:'M3',delta:1,unit:'個'});
    await h.app.deleteHistoryEntry(h.record.id);
    assert.equal(h.master.stock,5);assert.equal(h.active.history.length,1);assert.equal(h.active.partStockMovements.length,1);
});

test('ledger-tracked records do not return parts for which no stock was originally deducted', async () => {
    const h=makeHarness();h.record.stockTracking='ledger';
    await h.app.deleteHistoryEntry(h.record.id);assert.equal(h.master.stock,5);
    await h.app.undoCallback();
    h.active.partStockMovements.push({source:'maintenance',sourceId:h.record.id,partName:'bolt',partModel:'M3',delta:-1,unit:'個'});
    await h.app.deleteHistoryEntry(h.record.id);assert.equal(h.master.stock,6);
});
