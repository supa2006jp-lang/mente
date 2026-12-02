'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'app-maintenance-forms.js'), 'utf8');
const storeSource = fs.readFileSync(path.join(__dirname, '..', 'store.js'), 'utf8').split('// Global instance')[0];
const MaintenanceStore = vm.runInNewContext(storeSource + '\nMaintenanceStore');

function makePage({ fail = false, price = '100' } = {}) {
    class MaintenanceApp {}
    const values = {
        'pm-name': '部品', 'pm-model': 'A', 'pm-price-raw': price,
        'pm-supplier': '仕入先', 'pm-shelf': '棚1', 'pm-remarks': '',
        'pm-photo-base64': '', 'pm-seeds': '', 'pm-stock': '8',
        'pm-min-stock': '2', 'pm-unit': '個',
        'sub-old-name': '部品', 'sub-old-model': 'A',
        'sub-new-name': '正式名', 'sub-new-model': 'B', 'sub-new-price': '120'
    };
    const document = { getElementById(id) { return id in values ? { value: values[id] } : null; } };
    const updates = [];
    let saves = 0;
    let closed = 0;
    let rendered = 0;
    const store = {
        activeData: { partsMaster: [{ name: '部品', model: 'A', price: 50 }] },
        getPartMaster() { return this.activeData.partsMaster[0]; },
        updatePartMaster(...args) { updates.push(args); },
        async runAtomicSaveBatch(mutate) {
            mutate();
            if (fail) throw new Error('disk full');
            saves++;
        }
    };
    const alerts = [];
    const context = vm.createContext({
        MaintenanceApp, MaintenanceStore, store, document,
        alert: message => alerts.push(message), confirm: () => false,
        console: { error() {} }, Date
    });
    vm.runInContext(source, context, { filename: 'app-maintenance-forms.js' });
    const app = new MaintenanceApp();
    app.getPartAliasMasterDeletionCandidates = () => [];
    app.closeModal = () => { closed++; };
    app.renderAnalysis = () => { rendered++; };
    return { app, updates, alerts, get saves() { return saves; }, get closed() { return closed; }, get rendered() { return rendered; } };
}

test('part master waits for one confirmed save before closing', async () => {
    const page = makePage();
    await page.app.saveModalData('part-master');
    assert.equal(page.saves, 1);
    assert.equal(page.closed, 1);
    assert.equal(page.rendered, 1);
    assert.equal(page.updates.length, 1);
    assert.equal(page.updates[0][2].stock, 8);
    assert.deepEqual(page.alerts, []);
});

test('substitute stays open when its save fails', async () => {
    const page = makePage({ fail: true });
    await page.app.saveModalData('substitute');
    assert.equal(page.closed, 0);
    assert.equal(page.rendered, 0);
    assert.match(page.alerts[0], /disk full/);
});

test('unit protection covers zero balances, aliases and historical parts without cards', () => {
    const store = Object.create(MaintenanceStore.prototype);
    const data = { partsMaster: [
        { name: '帳簿のみ', stock: 0, unit: '個' },
        { name: '正式名', stock: 0, unit: '個', seeds: [{ name: '旧名' }] },
        { name: '未使用', stock: 0, unit: '個' }
    ], partStockMovements: [{ partName: '帳簿のみ', unit: '個', delta: -1 }],
    history: [{ replacedParts: [{ name: '旧名', unit: '個' }, { name: '未登録油', unit: 'g' }] }] };
    store.data = { currentDepartmentId: 'a', deptData: { a: data } };
    store.save = () => {};
    const snapshot = JSON.stringify(data);
    for (const [name, unit] of [['帳簿のみ', 'g'], ['正式名', 'g'], ['未登録油', '個']]) {
        assert.throws(() => store.updatePartMaster(name, '', { unit }), /換算できない/);
    }
    assert.equal(JSON.stringify(data), snapshot);
    store.updatePartMaster('未使用', '', { unit: 'g', stock: 5 });
    store.updatePartMaster('未登録油', '', { unit: 'g' });
    assert.equal(store.getPartMaster('未使用', '').unit, 'g');
    assert.equal(store.getPartMaster('未登録油', '').unit, 'g');
    assert.equal(data.partStockMovements.at(-1).unit, 'g');
});

test('opening and saving a legacy kilogram master preserves quantities and prices without an extra receipt', () => {
    const store = Object.create(MaintenanceStore.prototype);
    const master = { name: '油', unit: 'kg', stock: 7, minStock: 3, price: 800, priceRaw: '800' };
    const data = { partsMaster: [master], history: [], partStockMovements: [] };
    store.data = { currentDepartmentId: 'a', deptData: { a: data } };
    store.save = () => {};
    const form = MaintenanceStore.partMasterInGrams(master);
    assert.equal(master.stock, 7);
    store.updatePartMaster('油', '', { unit: form.unit, stock: form.stock });
    const saved = store.getPartMaster('油', '');
    assert.deepEqual([saved.unit, saved.stock, saved.minStock, saved.price, saved.priceRaw], ['g', 7000, 3000, .8, '0.8']);
    assert.equal(data.partStockMovements.length, 0);
});

test('part master accepts grouped and full-width amounts and validates the complete expression before saving', async () => {
    for (const [input, raw, amount] of [['1,200', '1200', 1200], ['１２００', '1200', 1200],
        ['１５，０００ ／ ２０', '15000/20', 15000], ['0', '0', 0], ['', '', 0], ['0.00001', '0.00001', 0.00001]]) {
        const page = makePage({price: input});
        await page.app.saveModalData('part-master');
        assert.equal(page.saves, 1, input);
        assert.equal(page.updates[0][2].price, amount);
        assert.equal(page.updates[0][2].priceRaw, raw);
    }
    for (const price of ['12,00', '1,200円', '-10', '1/0', '1/2/3', '９／', '1/Infinity', '1e309']) {
        const page = makePage({price});
        await page.app.saveModalData('part-master');
        assert.equal(page.saves, 0, price);
        assert.equal(page.updates.length, 0, price);
        assert.equal(page.closed, 0, price);
    }
});
