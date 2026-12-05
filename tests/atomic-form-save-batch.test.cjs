'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'store.js'), 'utf8');
const storageKey = 'factory_maintenance_next_data_v2';

function makeStore({ failSave = false } = {}) {
    const values = new Map();
    let writes = 0;
    const window = { dispatchEvent() {} };
    const context = vm.createContext({
        window,
        localStorage: {
            getItem(key) { return values.get(key) ?? null; },
            setItem(key, value) {
                if (key === storageKey) {
                    writes++;
                    if (failSave) throw new Error('quota full');
                }
                values.set(key, String(value));
            }
        },
        CustomEvent: class {},
        console: { error() {}, warn() {} }
    });
    vm.runInContext(source, context, { filename: 'store.js' });
    const store = window.store;
    store.activeData.partsMaster = [{ name: '部品', model: 'A', stock: 5, unit: '個' }];
    return { store, values, get writes() { return writes; } };
}

test('a machine and stock update commit as one save with one movement record', async () => {
    const page = makeStore();
    const machine = await page.store.runAtomicSaveBatch(() => {
        const created = page.store.addMachine('機械', '型式');
        page.store.adjustStock('部品', 'A', -2, { source: 'maintenance' });
        return created;
    });

    assert.equal(page.writes, 1);
    assert.equal(page.store.activeData.machines[0].id, machine.id);
    assert.equal(page.store.activeData.partsMaster[0].stock, 3);
    assert.equal(page.store.activeData.partStockMovements.length, 1);
    const saved = JSON.parse(page.values.get(storageKey));
    assert.equal(saved.deptData.dept_default.machines.length, 1);
    assert.equal(saved.deptData.dept_default.partsMaster[0].stock, 3);
});

test('failed final save restores machine, stock and movement data in memory', async () => {
    const page = makeStore({ failSave: true });
    const originalData = page.store.data;
    await assert.rejects(page.store.runAtomicSaveBatch(() => {
        page.store.addMachine('機械', '型式');
        page.store.adjustStock('部品', 'A', -2, { source: 'maintenance' });
    }), /quota full/);

    assert.equal(page.writes, 1);
    assert.equal(page.store.data, originalData);
    assert.equal(page.store.activeData.machines.length, 0);
    assert.equal(page.store.activeData.partsMaster[0].stock, 5);
    assert.equal(page.store.activeData.partStockMovements, undefined);
    assert.equal(page.values.has(storageKey), false);
});

test('exception during a batch restores the old data without attempting a save', async () => {
    const page = makeStore();
    await assert.rejects(page.store.runAtomicSaveBatch(() => {
        page.store.addMachine('機械', '型式');
        throw new Error('invalid row');
    }), /invalid row/);
    assert.equal(page.store.activeData.machines.length, 0);
    assert.equal(page.writes, 0);
});

test('stock transfers reject invalid quantities, mixed units and circular substitutions without writing', async () => {
    const page = makeStore();
    const { store } = page;
    store.activeData.partsMaster.push({ name: '部品', model: 'B', stock: 2, unit: 'g' });
    const substitute = (from, to, amount) => store.runAtomicSaveBatch(() =>
        store.updatePartMaster('部品', from, { name: '部品', model: to }, true, amount));
    const original = JSON.stringify(store.activeData.partsMaster);
    for (const amount of [-1, 6, 0.0001]) await assert.rejects(substitute('A', 'C', amount), /数量/);
    await assert.rejects(substitute('A', 'B', 1), /単位/);
    await assert.rejects(substitute('A', 'ａ', 0), /異なる/);
    assert.equal(JSON.stringify(store.activeData.partsMaster), original);
    assert.equal(page.writes, 0);
    await substitute('A', 'B', 0);
    await assert.rejects(substitute('B', 'A', 0), /循環/);
    assert.equal(store.getPartMaster('部品', 'B').replacedBy, undefined);
    assert.equal(page.writes, 1);
});

test('fractional gram balances survive transfers, alias merging and a partial restoration', async () => {
    const { store } = makeStore();
    const name = 'グリス';
    store.activeData.partsMaster = [
        { name, model: 'A', unit: 'g', stock: 0.0012, seeds: [{ name, model: 'B' }] },
        { name, model: 'B', unit: 'g', stock: 0.0007 }
    ];
    const detail = await store.runAtomicSaveBatch(() => {
        store.updatePartMaster(name, 'A', { name, model: 'C' }, true, 0.0004);
        return store.mergePartAliasCards(name, 'A', [{ name, model: 'B', stock: 0.0007, unit: 'g', mode: 'sum' }]);
    });
    assert.equal(store.getPartMaster(name, 'A').stock, 0.0015);
    await store.runAtomicSaveBatch(() => store.adjustStock(name, 'A', -0.001));
    const plan = store.getPartAliasRestorePlan(detail);
    assert.equal(plan.parts[0].quantity, 0.0005);
    await assert.rejects(store.runAtomicSaveBatch(() =>
        store.restorePartAliasCards(detail, { stock: plan.stock, quantities: [0.0006] })), /合計が現在庫を超え/);
    await store.runAtomicSaveBatch(() => store.restorePartAliasCards(detail, { stock: plan.stock, quantities: [0.0003] }));
    assert.deepEqual(['A', 'B', 'C'].map(model => store.getPartMaster(name, model).stock), [0.0002, 0.0003, 0.0004]);
});

test('a legacy alias keeps its physical stock and usage history follows successive replacement models', async () => {
    const { store } = makeStore();
    store.activeData.partsMaster[0].seeds = [{ name: 'Old', model: 'LEGACY' }];
    await store.runAtomicSaveBatch(() => {
        store.updatePartMaster('部品', 'A', { name: '部品', model: 'B' }, true, 2);
        store.updatePartMaster('部品', 'B', { name: '部品', model: 'C', price: 0 }, true, 1);
        store.adjustStock('ＯＬＤ', 'legacy', -1);
        store.updatePartMaster('履歴の部品', '初代', { name: '履歴の部品', model: '二代目' }, true);
    });
    assert.equal(store.getPartMaster('部品', 'A').stock, 2);
    assert.equal(store.getPartMaster('部品', 'B').stock, 1);
    assert.equal(store.getPartMaster('部品', 'C').stock, 1);
    assert.equal(store.getPartUsageMaster('Old', 'LEGACY').model, 'C');
    assert.equal(store.getPartMaster('部品', 'C').price, 0);
    assert.equal(store.getPartMaster('履歴の部品', '初代').stock, 0);
    assert.equal(store.getPartMaster('履歴の部品', '二代目').stock, 0);
});

test('merging older cards reconciles opening balances and restores their replacement links and aliases', async () => {
    const { store } = makeStore();
    const [original] = store.activeData.partsMaster;
    original.seeds = [{name:'部品',model:'B'}];
    original.replacedBy = {name:'部品',model:'B'};
    store.activeData.partsMaster.push({name:'部品',model:'B',stock:1.5,unit:'個',seeds:[{name:'旧表記',model:'B'}]});
    const sum = model => store.getPartStockMovements('部品',model).reduce((n,move)=>n+move.delta,0);
    const detail = await store.runAtomicSaveBatch(()=>store.mergePartAliasCards('部品','A',[
        {name:'部品',model:'B',stock:1.5,unit:'個',mode:'sum'}
    ]));
    assert.equal(sum('A'),6.5);
    assert.equal(store.getPartMaster('旧表記','B').stock,6.5);
    assert.equal(store.getPartUsageMaster('部品','A').replacedBy,undefined);
    await store.runAtomicSaveBatch(()=>store.restorePartAliasCards(detail));
    assert.deepEqual([sum('A'),sum('B')],[5,1.5]);
    assert.equal(store.getPartMaster('旧表記','B').stock,1.5);
    assert.equal(store.getPartUsageMaster('部品','A').model,'B');
    assert.equal(store.getPartUsageMaster('部品','B').model,'B');
});

test('invalid final state rolls back an atomic edit without writing it', async () => {
    const page = makeStore();
    const originalData = page.store.data;

    await assert.rejects(page.store.runAtomicSaveBatch(() => {
        page.store.addMachine('機械', '型式');
        page.store.activeData.history = { invalid: true };
    }), error => error.code === 'INVALID_SAVE_SHAPE' && /部署 dept_default\.history/.test(error.message));

    assert.equal(page.store.data, originalData);
    assert.equal(page.store.activeData.machines.length, 0);
    assert.equal(page.store.activeData.history.length, 0);
    assert.equal(page.writes, 0);
    assert.equal(page.values.has(storageKey), false);
});
