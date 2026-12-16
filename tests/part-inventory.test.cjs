'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '..', 'store.js'), 'utf8').split('// Global instance')[0];
const Store = vm.runInNewContext(source + '\nMaintenanceStore', { structuredClone, console });
const today = Store.toLocalDateString();
const base = { name: '軸受', model: 'T-1', unit: '個', stock: 10, minStock: 5, shelf: 'B-1' };
const oil = { name: '潤滑油', model: 'G', unit: 'g', stock: 1.25, shelf: 'A-10' };
const order = { name: base.name, model: base.model, unit: base.unit, id: 'po-1', quantity: 5, received: 1, date: '2020-01-01' };

function ledger(data = {}) {
    const store = Object.create(Store.prototype);
    const dept = { partsMaster: [base, oil], partStockMovements: [], partOrders: [], history: [], ...data };
    store.data = { currentDepartmentId: 'a', deptData: { a: structuredClone(dept) } };
    store._saveQueue = [];
    store.save = async () => {};
    store.snapshot = () => JSON.stringify(store.activeData);
    store.row = (i = 0) => store.getPartInventory().rows[i];
    store.entry = (i, actual) => {
        const { name, key, revision } = store.row(i);
        return { name, key, revision, actual };
    };
    store.adjust = (params, index = 0) => store.savePartStockEntry({ departmentId: 'a', direction: 'in', date: today,
        ...store.entry(index), ...params });
    store.check = (entries, extra = {}) => store.savePartStocktake({ departmentId: 'a', entries, ...extra });
    store.reverse = id => store.reversePartInventory({ departmentId: 'a', id, revision: store.getInventoryReversal(id).revision });
    return store;
}

test('part orders: a company number is optional text, never the identity used by a receipt', async () => {
    const s = ledger();
    const place = { ...base, action: 'place', departmentId: 'a', quantity: 5, date: today, supplier: '', contactId: '' };
    const original = s.snapshot();
    for (const value of [['123'], {}, false, 'A\nB', 'A\u0000B']) {
        await assert.rejects(s.savePartOrder({ ...place, systemOrderNumber: value }), /システム発注番号/);
        assert.equal(s.snapshot(), original);
    }
    const orderId = await s.savePartOrder({ ...place, systemOrderNumber: ' 001-AB/4 ' });
    const entry = () => s.activeData.partOrders[0];
    assert.equal(entry().systemOrderNumber, '001-AB/4');
    const expectedTarget = Store.partOrderTargetKey(base, entry());
    const edit = { ...place, action: 'changeSystemOrderNumber', orderId, expectedReceived: 0, expectedQuantity: 5,
        expectedTarget, systemOrderNumber: '00000012345678912345' };
    await assert.rejects(s.savePartOrder({ ...edit, departmentId: 'b' }), /部署/);
    await assert.rejects(s.savePartOrder({ ...edit, expectedTarget: undefined }), /発注番号/);
    await assert.rejects(s.savePartOrder({ ...edit, systemOrderNumber: ' 001-AB/4' }), /変更/);
    assert.equal(await s.savePartOrder(edit), orderId);
    const changed = s.snapshot();
    await assert.rejects(s.savePartOrder({ ...edit, action: 'receive', quantity: 1 }), /発注番号/);
    await assert.rejects(s.savePartOrder({ ...edit, systemOrderNumber: '' }), /発注番号/);
    assert.equal(s.snapshot(), changed);
    const next = { ...edit, expectedTarget: Store.partOrderTargetKey(base, entry()) };
    await s.savePartOrder({ ...next, action: 'reschedule', expectedDueDate: '', dueDate: today });
    await s.savePartOrder({ ...next, action: 'receive', quantity: 1, systemOrderNumber: 'ignored' });
    assert.equal(s.activeData.partStockMovements[0].sourceId, orderId);
    assert.equal(entry().systemOrderNumber, edit.systemOrderNumber);
    await s.savePartOrder({ ...next, action: 'cancel', expectedReceived: 1 });
    await s.savePartOrder({ ...next, expectedReceived: 1, systemOrderNumber: '' });
    assert.equal('systemOrderNumber' in entry(), false);
    assert.equal(entry().cancelledOn, today);
    assert.equal(s.activeData.partsMaster[0].stock, 11);
    assert.equal(s.activeData.partStockMovements.length, 1);
    await s.savePartOrder({ ...place, systemOrderNumber: '  ' });
    assert.equal('systemOrderNumber' in s.activeData.partOrders[1], false);
});

test('part orders: restore old orders and shared purchasing references without losing zeros or merging order IDs', () => {
    const dept = { partOrders: [{ ...order }, { ...order, id: 'po-2', systemOrderNumber: ' 000009 ' },
        { ...order, id: 'po-3', systemOrderNumber: '000009' }, { ...order, id: 'po-4', systemOrderNumber: 0 }] };
    Store.normalizePartOrders(dept, true);
    assert.deepEqual(dept.partOrders.map(o => o.systemOrderNumber), [undefined, '000009', '000009', '0']);
    assert.equal('systemOrderNumber' in dept.partOrders[0], false);
    assert.throws(() => Store.normalizePartOrders({ partOrders: [{ ...order, systemOrderNumber: {} }] }, true), /システム発注番号/);
    assert.throws(() => Store.normalizePartOrders({ partOrders: [{ ...order }, { ...order, systemOrderNumber: '001' }] }, true), /注文番号/);
});

test('part orders: the optional orderer is a current core employee of the ordering department', async () => {
    const s = ledger({
        shiftNotebookGroupPresets: [{ members: [' 佐藤 ', '山田', '鈴木', '退職', '非表示'] }, { members: ['佐藤', '田中'] }],
        shiftNotebookMemberOrder: ['鈴木', '田中', '山田', '佐藤'],
        shiftNotebookMemberTypes: { 佐藤: 'core', 鈴木: 'support' },
        archivedWorkers: ['非表示'], deletedWorkers: ['退職'], workerCandidates: ['作業者のみ']
    });
    s.data.deptData.b = { shiftNotebookGroupPresets: [{ members: ['別部署'] }] };
    assert.deepEqual(Array.from(s.getPartOrdererNames()), ['田中', '山田', '佐藤']);
    const place = { ...base, action: 'place', departmentId: 'a', quantity: 5, date: today, supplier: '', contactId: '' };
    const before = s.snapshot();
    for (const orderedBy of ['鈴木', '退職', '非表示', '別部署', '作業者のみ', ['田中'], ' ']) {
        await assert.rejects(s.savePartOrder({ ...place, orderedBy }), /発注者/);
        assert.equal(s.snapshot(), before);
    }
    await assert.rejects(s.savePartOrder({ ...place, departmentId: 'b', orderedBy: '別部署' }), /部署/);
    s.activeData.shiftNotebookMemberTypes.田中 = 'support';
    await assert.rejects(s.savePartOrder({ ...place, orderedBy: '田中' }), /発注者/);
    const id = await s.savePartOrder({ ...place, orderedBy: '佐藤' });
    assert.equal(s.activeData.partOrders[0].orderedBy, '佐藤');
    assert.equal(s.activeData.partsMaster[0].stock, 10);
    s.activeData.shiftNotebookGroupPresets = [];
    const change = { ...place, orderId: id, expectedQuantity: 5, expectedReceived: 0, orderedBy: '別部署' };
    await s.savePartOrder({ ...change, action: 'reschedule', expectedDueDate: '', dueDate: today });
    await s.savePartOrder({ ...change, action: 'receive', quantity: 2 });
    await s.savePartOrder({ ...change, action: 'cancel', expectedReceived: 2 });
    await s.savePartOrder(place);
    const restored = JSON.parse(s.snapshot());
    Store.normalizePartOrders(restored, true);
    assert.deepEqual(restored.partOrders.map(o => [o.orderedBy, o.received]), [['佐藤', 2], ['', 0]]);
    assert.equal(restored.partsMaster[0].stock, 12);
});

test('inventory: blanks are not zero, malformed quantities are rejected, Japanese entry and exact decimal arithmetic work', async () => {
    const s = ledger(), before = s.snapshot();
    for (const value of ['', ' ', null, -1, '1,0', '3個', true, 'Infinity', '1e999', '9999999999999999', NaN]) {
        assert.equal(Store.inventoryNumber(value), null);
        await assert.rejects(s.check([s.entry(0, value)]));
        await assert.rejects(s.adjust({ quantity: value }));
    }
    assert.equal(before, s.snapshot());
    await s.adjust({ quantity: '１，２５０．４', memo: ' 給油所 ', worker: ' 乙 ' }, 1);
    assert.equal(s.row(1).stock, 1251.65);
    await s.adjust({ direction: 'out', quantity: '0.65' }, 1);
    assert.equal(s.row(1).stock, 1251);
    const [m] = s.activeData.partStockMovements;
    assert.equal(m.worker, '乙');
    assert.equal(m.memo, '給油所');
    assert.equal(m.unit, 'g');
    await assert.rejects(s.adjust({ quantity: 11, direction: 'out' }), /現在庫/);
    await assert.rejects(s.adjust({ quantity: 1, date: '2023-02-29' }), /日/);
    await assert.rejects(s.adjust({ quantity: 1, date: '2999-01-01' }), /日/);
    await assert.rejects(s.adjust({ quantity: 1, departmentId: 'b' }), /部署/);
    assert.equal(s.activeData.partStockMovements.length, 2);
});

test('inventory: stocktake includes zero and unchanged items, records audit separately and reverts the entire batch', async () => {
    const s = ledger();
    const entries = [s.entry(0, '０'), s.entry(1, '1.25')];
    const receipt = await s.check(entries, { worker: 'テスト', memo: '定期棚卸' });
    assert.equal(receipt.checked, 2);
    assert.equal(receipt.changed, 1);
    assert.equal(s.row().countedOn, today);
    assert.equal(s.row().stock, 0);
    assert.equal(s.row(1).stock, 1.25);
    assert.equal(s.row(1).lastMove.delta, 0);
    assert.equal(s.row(1).lastMove.reason, '棚卸確認（差異なし）');
    const totals = () => Store.partStockTotalsForDay(s.activeData.partStockMovements, today, '個')[0];
    assert.equal(totals().out, 0);
    const id = s.row(1).lastMove.id;
    assert.equal(await s.reverse(id), 2);
    assert.equal(s.row().stock, 10);
    assert.equal(s.row().countedOn, undefined);
    assert.equal(totals().in, 0);
    assert.equal(s.activeData.partStockMovements.length, 4);
    assert.throws(() => s.getInventoryReversal(id), /取り消せません/);
    await assert.rejects(s.check(entries), /変わりました/);
});

test('inventory: stocktake never consumes pending orders, a selected receipt advances one order exactly once', async () => {
    const s = ledger({ partOrders: [order, { ...order, id: 'po-2' }] });
    const entries = [s.entry(0, 12)];
    await assert.rejects(s.check(entries), /入荷待ち/);
    await s.check(entries, { confirmPending: true });
    assert.equal(s.row().incoming, 8);
    await assert.rejects(s.adjust({ quantity: 2 }), /選んで/);
    await assert.rejects(s.adjust({ quantity: 5, orderId: order.id }), /範囲/);
    await assert.rejects(s.adjust({ quantity: 1.1, orderId: order.id }), /整数/);
    await assert.rejects(s.adjust({ quantity: 2, orderId: order.id, date: '2019-01-01' }), /発注日/);
    const moveId = await s.adjust({ quantity: 2, orderId: 'po-2' });
    assert.deepEqual(Array.from(s.activeData.partOrders, o => o.received), [1, 3]);
    assert.equal(s.row().stock, 14);
    assert.equal(s.row().lastMove.source, 'part-order');
    assert.throws(() => s.getInventoryReversal(moveId), /見つかりません/);
    const independent = await s.adjust({ quantity: 3, independent: true });
    assert.equal(s.row().stock, 17);
    assert.equal(s.row().incoming, 6);
    assert.equal(await s.reverse(independent), 1);
    assert.equal(s.row().stock, 14);
    assert.equal(Store.partStockTotalsForDay(s.activeData.partStockMovements, today, '個')[0].in, 2);
    Store.normalizePartOrders(s.activeData, true);
});

test('inventory: invalid or stale members and failed writes never leave partial stocktake or undo effects', async () => {
    const s = ledger(), before = s.snapshot();
    const entries = [s.entry(0, 14), s.entry(1, 200)];
    await assert.rejects(s.check([entries[0], entries[0]]), /複数回/);
    await assert.rejects(s.check(entries, { departmentId: 'b' }), /部署/);
    await assert.rejects(s.check([entries[0], s.entry(1, -2)]), /実棚数/);
    assert.equal(s.snapshot(), before);
    const ok = s.save;
    s.save = async () => { throw Error('write failed'); };
    await assert.rejects(s.check(entries), /write failed/);
    assert.equal(s.snapshot(), before);
    s.save = ok;
    await s.check(entries);
    const id = s.row().lastMove.id, done = s.snapshot(), revision = s.getInventoryReversal(id).revision;
    s.save = async () => { throw Error('write failed'); };
    await assert.rejects(s.reverse(id), /write failed/);
    assert.equal(s.snapshot(), done);
    s.save = ok;
    await s.adjust({ quantity: 3 }, 1);
    const current = s.snapshot();
    await assert.rejects(s.reversePartInventory({ departmentId: 'a', id, revision }), /取り消せません/);
    await assert.rejects(s.check([s.entry(0, 40), entries[1]]), /変わりました/);
    assert.equal(s.snapshot(), current);
});

test('inventory: Japanese unit labels and grouped balances normalize once, including kg, and invalid data never becomes zero', async () => {
    const s = ledger({ partsMaster: [
        { ...base, unit: '個 (pcs)', stock: '１，２５０', minStock: '１，３００', targetStock: '２，０００' },
        { ...oil, unit: 'kg（キログラム）', stock: '２．５', minStock: '１．２', price: 1200 },
        { name: '不明', model: '', unit: '個', stock: '12個', minStock: 20 }
    ] });
    Store.normalizeDepartmentUnits(s.activeData);
    const once = s.snapshot();
    Store.normalizeDepartmentUnits(s.activeData);
    assert.equal(s.snapshot(), once);
    assert.deepEqual(Array.from(s.getPartInventory().rows, r => [r.unit, r.stock, r.low, r.required]),
        [['個', 1250, true, 750], ['g', 2500, false, 0], ['個', null, false, 0]]);
    assert.equal(s.row(1).price, 1.2);
    for (const value of ['1e-999', '1,20', false, [1], '120個']) {
        assert.throws(() => s.adjustStock(base.name, base.model, value), /確認/);
        assert.throws(() => s.updatePartMaster(base.name, base.model, { stock: value }), /確認/);
    }
    assert.throws(() => s.adjustStock('不明', '', 5), /確認/);
    assert.equal(s.snapshot(), once);
    await s.runAtomicSaveBatch(() => s.adjustStock(base.name, base.model, '－０．７５'));
    assert.equal(s.row().stock, 1249.25);
    await s.runAtomicSaveBatch(() => s.updatePartMaster(base.name, base.model, { stock: '１，２５１' }));
    assert.equal(s.row().lastMove.delta, 1.75);
    const keys = s.activeData.partStockMovements;
    assert.deepEqual(Array.from(keys, m => [m.before, m.after]), [[1250, 1249.25], [1249.25, 1251]]);
});

test('inventory: a stocktake cannot cross a shelf or unit change, a new order, an archive or a duplicate card', async () => {
    for (const edit of [
        d => { d.partsMaster[0].shelf = 'D-1'; },
        d => { d.partsMaster[0].unit = 'g'; },
        d => { d.partOrders.push({ ...order }); },
        d => { d.archivedParts = [base.name + '::' + base.model]; },
        d => { d.partsMaster.push({ ...base }); },
        d => { d.partsMaster[0].stockCardId = 'replaced'; }
    ]) {
        const s = ledger(), original = s.entry(0, 3), unchanged = s.entry(1, 0);
        edit(s.activeData);
        const before = s.snapshot();
        await assert.rejects(s.check([unchanged, original]), /変わりました/);
        assert.equal(s.snapshot(), before);
    }
});

test('inventory: renamed aliases resolve to the right physical card and their old movements stay detached after deletion', async () => {
    const b = { ...base, seeds: [{ name: '旧名', model: 'B' }, { name: oil.name, model: oil.model }] };
    const previous = { id: 'early', date: '2020-04-01', partName: '旧名', partModel: 'B', delta: -1, unit: '個' };
    const other = { id: 'separate', date: today, partName: oil.name, partModel: oil.model, delta: -5, unit: 'g' };
    const s = ledger({ partsMaster: [b, oil], partStockMovements: [previous, other], history: [{ id: 'legacy',
        replacedParts: [{ name: '旧名', model: 'B', count: 1, unit: '個' }, { name: oil.name, model: oil.model, count: 5, unit: 'g' }] }] });
    assert.equal(s.row().lastMove.id, previous.id);
    assert.equal(s.row(1).lastMove.id, other.id);
    const input = s.entry(0, 1);
    await s.runAtomicSaveBatch(() => s.hardDeletePart(base.name, base.model));
    await s.runAtomicSaveBatch(() => s.updatePartMaster(base.name, base.model, { stock: base.stock, unit: 'g', shelf: base.shelf }));
    await assert.rejects(s.check([input]), /変わりました/);
    const d = s.activeData;
    assert.equal(d.partStockMovements[0].detachedPart, true);
    assert.equal(d.partStockMovements[1].detachedPart, undefined);
    assert.deepEqual(Array.from(d.history[0].detachedStockParts), [Store.partIdentityKey('旧名', 'B')]);
    assert.equal(s.getPartStockMovements(oil.name, oil.model).length, 1);
});

test('inventory: one action can only be saved once and its reversal must match the last inspected state', async () => {
    const s = ledger(), input = { ...s.entry(0), direction: 'out', quantity: 3, date: today, departmentId: 'a' };
    const attempts = await Promise.allSettled([s.savePartStockEntry(input), s.savePartStockEntry(input)]);
    assert.equal(attempts.filter(r => r.status === 'fulfilled').length, 1);
    assert.equal(s.row().stock, 7);
    const id = s.row().lastMove.id;
    const { revision } = s.getInventoryReversal(id);
    s.activeData.partsMaster[0].shelf = 'A-2';
    await assert.rejects(s.reversePartInventory({ departmentId: 'a', id, revision }), /変わりました/);
    assert.equal(s.row().stock, 7);
    assert.equal(s.activeData.partStockMovements.length, 1);
});

test('inventory: render index honors exact physical cards, normalized aliases and substitute chains without reusing stale matches', () => {
    const s = ledger({ partsMaster: [
        { ...base, name: 'ナット', model: 'Ｍ６', seeds: [{ name: '旧ナット', model: 'A' }] },
        { ...base, name: 'ナット', model: 'M6', replacedBy: { name: '新型', model: '1' } },
        { ...base, name: '新型', model: '1', seeds: [{ name: 'ナット', model: 'M6' }] },
        { ...base, name: '別名先', model: 'A', seeds: [{ name: '旧ナット', model: 'A' }] }
    ] });
    const index = Store.indexPartCards(s.activeData.partsMaster);
    for (const [name, model] of [['ナット', 'Ｍ６'], ['ナット', 'M6'], ['ナット', 'm6'], ['新型', '１'],
        ['旧ナット', 'Ａ'], ['別名先', 'A'], ['削除済み', 'B']]) {
        assert.equal(s.getPartMaster(name, model, index), s.getPartMaster(name, model));
        assert.equal(s.getPartUsageMaster(name, model, index), s.getPartUsageMaster(name, model));
    }
    const first = index.lookup('ナット', 'M6');
    s.activeData.partsMaster.splice(1, 1);
    assert.notEqual(Store.indexPartCards(s.activeData.partsMaster).lookup('ナット', 'M6'), first);
});

test('inventory: a legacy order, receipt and balance convert to the same unit and remain valid after another load', () => {
    for (const [unit, expected, factor] of [['kg', 'g', 1000], ['pcs', '個', 1], ['個 (pcs)', '個', 1]]) {
        const data = {
            partsMaster: [{ ...base, unit }], partOrders: [{ ...order, unit, receiptOpening: 0 }],
            partStockMovements: [{ unit, partName: base.name, partModel: base.model, source: 'part-order',
                id: 'r', sourceId: order.id, quantity: 1, delta: 1, type: 'in', before: 9, after: 10, date: today }]
        };
        Store.normalizePartOrders(data, true);
        Store.normalizeDepartmentUnits(data);
        const snapshot = JSON.stringify(data);
        Store.normalizePartOrders(data, true);
        Store.normalizeDepartmentUnits(data);
        assert.equal(JSON.stringify(data), snapshot);
        assert.deepEqual([data.partOrders[0].unit, data.partStockMovements[0].unit, data.partsMaster[0].unit], [expected, expected, expected]);
        const stock = ledger(data).row();
        assert.deepEqual([stock.stock, stock.incoming, stock.lastMove.quantity], [10 * factor, 4 * factor, factor]);
    }
});

test('inventory: archiving and deleting one spelling leave a second physical card and its pending receipts usable', async () => {
    const a = { ...base, model: 'M6' }, b = { ...base, model: 'Ｍ６', stock: 6 };
    const purchase = { ...order, model: b.model, received: 0 };
    const s = ledger({ partsMaster: [a, b], partOrders: [purchase] });
    await s.runAtomicSaveBatch(() => s.togglePartArchive(a.name, a.model));
    assert.equal(s.isPartArchived(a.name, a.model), true);
    assert.equal(s.isPartArchived(b.name, b.model), false);
    assert.deepEqual(Array.from(s.getPartInventory().rows, r => r.model), [b.model]);
    await s.runAtomicSaveBatch(() => s.hardDeletePart(a.name, a.model));
    assert.equal(s.isPartRetired(b.name, b.model), false);
    assert.deepEqual(Array.from(s.activeData.archivedParts), []);
    await s.adjust({ orderId: order.id, quantity: 2 });
    assert.equal(s.row().stock, 8);
    assert.equal(s.row().incoming, 3);
    const old = ledger({ partsMaster: [b], archivedParts: ['軸受::m6'] });
    assert.equal(old.isPartRetired(b.name, b.model), true);
    await old.runAtomicSaveBatch(() => old.togglePartArchive(b.name, b.model));
    assert.equal(old.isPartRetired(b.name, b.model), false);
});

test('inventory: old unsigned quantities and signed movements give the same daily totals as their cards', () => {
    const totals = Store.partStockTotalsForDay([
        { date: today, type: 'out', quantity: '２．５' },
        { date: today, type: 'in', quantity: '１，２００' },
        { date: today, delta: -0.6 },
        { date: today, quantity: '不明', type: 'in' },
        { date: today, quantity: 20, type: 'out', kind: 'adjustment' }
    ], today, 'g');
    assert.deepEqual([totals[0].in, totals[0].out, totals[0].unit], [1200, 3.1, 'g']);
});

test('inventory: the parts page opens its illustrated guide separately, including offline under a subpath', async () => {
    const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
    const menu = read('index.html').match(/<div class="pi-menu"[^>]*>([\s\S]*?)<\/div>/)[1];
    const link = menu.match(/<a\b[^>]*href="([^"]+)"[^>]*>[\s\S]*?操作ガイド<\/a>/);
    assert.ok(link);
    assert.match(link[0], /target="_blank"/);
    assert.match(link[0], /rel="[^"]*\bnoopener\b/);
    const scope = 'https://example.test/mente/';
    const guide = new URL(link[1], scope + 'index.html');
    assert.equal(guide.href, scope + 'docs/parts-inventory.html');
    const html = read(guide.href.slice(scope.length));
    assert.match(html, /<title>部品管理の使い方/);
    const back = html.match(/<a\b[^>]*id="back-to-parts"[^>]*href="([^"]+)"[^>]*>.*?部品管理に戻る<\/a>/);
    assert.ok(back, 'the independent reader needs a real link back to the parts page');
    assert.equal(new URL(back[1], guide).href, scope + 'index.html#parts');
    assert.match(html, /\.guide-bar\{position:sticky/);
    assert.match(html, /@media print\{[\s\S]*\.guide-bar\{display:none/);
    assert.match(read('app-boot.js'), /hash === '#parts'[\s\S]*?app\.switchView\('analysis'\)/);
    assert.ok(html.includes('<img '));
    assert.doesNotMatch(html, /<img\b[^>]*src="(?!data:image\/)/);

    const handlers = {};
    const cached = new Set();
    const cache = {
        addAll: async requests => requests.forEach(req => cached.add(req.url)),
        match: async req => cached.has(req.url) ? new Response(html) : undefined
    };
    vm.runInNewContext(read('service-worker.js'), {
        self: { registration: { scope }, addEventListener: (name, cb) => { handlers[name] = cb; } },
        caches: { open: async () => cache },
        fetch: async () => { throw Error('offline'); },
        Request, Response, URL
    });
    let pending;
    handlers.install({ waitUntil(task) { pending = task; } });
    await pending;
    assert.ok(cached.has(guide.href));
    const offline = url => {
        let response;
        handlers.fetch({ request: new Request(url), respondWith(task) { response = task; } });
        return response;
    };
    assert.equal(await (await offline(guide)).text(), html);
    assert.equal(offline(scope + 'docs/other.html'), undefined);
});

function usedEntry(s, i = 0, actual) {
    const { name, key, revision } = s.getPartInventory('used').rows[i];
    return { name, key, revision, actual, stockCondition: 'used' };
}

test('used inventory: legacy cards start at zero used, daily movements and orders use separate balances', async () => {
    const s = ledger({ partsMaster: [{ ...base, stock: 0, price: 500 }], partOrders: [order] });
    const initial = s.row();
    assert.equal(initial.usedStock, 0);
    assert.deepEqual([initial.low, initial.required, initial.incoming], [true, 2, 4]);
    const used = () => s.getPartInventory('used').rows[0];
    assert.deepEqual([used().stock, used().price, used().low, used().required, used().incoming], [0, 0, false, 0, 0]);
    assert.notEqual(used().revision, initial.revision);
    await assert.rejects(s.adjust({ ...usedEntry(s), quantity: 1, orderId: order.id }), /発注/);
    await assert.rejects(s.adjust({ ...usedEntry(s), quantity: 1, direction: 'out' }), /超える/);
    await s.adjust({ ...usedEntry(s), quantity: '１２' });
    assert.equal(s.row().revision, initial.revision);
    assert.deepEqual([s.row().stock, used().stock, s.row().required, s.row().low], [0, 12, 2, true]);
    const revision = used().revision;
    await s.adjust({ quantity: 2, orderId: order.id });
    assert.equal(used().revision, revision);
    const id = await s.adjust({ ...usedEntry(s), direction: 'out', quantity: 2 });
    await s.adjust({ direction: 'out', quantity: 1 });
    assert.deepEqual([s.row().stock, used().stock, s.row().incoming], [1, 10, 2]);
    const daily = condition => Store.partStockTotalsForDay(s.activeData.partStockMovements, today, '個', condition)[0];
    assert.deepEqual([daily().in, daily().out, daily('used').in, daily('used').out], [2, 1, 12, 2]);
    await s.reverse(id);
    assert.deepEqual([s.row().stock, used().stock, daily('used').in, daily('used').out, daily().out], [1, 12, 12, 0, 1]);
    assert.equal(s.activeData.partOrders[0].received, 3);
    assert.equal(s.getPartStockMovements(base.name, base.model, 'used').length, 3);
});

test('used inventory: count revisions and reversals are isolated even at equal balances', async () => {
    const s = ledger({ partsMaster: [{ ...base, usedStock: 10 }, { ...oil, usedStock: 1.25 }] });
    const before = s.snapshot(), used = { stockCondition: 'used' };
    const entries = [usedEntry(s, 0, 3), usedEntry(s, 1, 0)];
    await assert.rejects(s.check(entries), /変わりました/);
    await assert.rejects(s.check([s.entry(0, 0)], used), /変わりました/);
    await assert.rejects(s.check([entries[0], s.entry(1, 5)], used), /変わりました/);
    assert.equal(s.snapshot(), before);
    await s.check(entries, used);
    const id = s.activeData.partStockMovements[0].id;
    assert.deepEqual([s.row().stock, s.row().usedStock, s.row(1).stock, s.row(1).usedStock], [10, 3, 1.25, 0]);
    assert.equal(s.getPartInventory('used').rows[0].countedOn, today);
    assert.ok(!s.row().countedOn);
    await assert.rejects(s.check(entries, used), /変わりました/);
    await s.check([s.entry(0, 9)]);
    await s.reverse(id);
    assert.deepEqual([s.row().stock, s.row().usedStock, s.row(1).usedStock, s.row().countedOn], [9, 10, 1.25, today]);
    assert.ok(!s.getPartInventory('used').rows[0].countedOn);
});

test('used inventory: edits, repair, units, rejected shortages and rollback never borrow unused stock', async () => {
    const s = ledger();
    s.updatePartMaster(oil.name, oil.model, { usedStock: '２，０００．２５', stock: 1.5 });
    const before = s.snapshot();
    assert.throws(() => s.updatePartMaster(oil.name, oil.model, { usedStock: -1 }));
    assert.throws(() => s.adjustStock(oil.name, oil.model, -2001, { stockCondition: 'used' }), /中古在庫/);
    assert.throws(() => s.adjustStock(oil.name, oil.model, -2, { stockCondition: 'typo' }));
    assert.throws(() => s.adjustStock('未登録', '', -1, { stockCondition: 'used' }), /登録/);
    assert.equal(s.snapshot(), before);
    await assert.rejects(s.runAtomicSaveBatch(() => {
        s.adjustStock(oil.name, oil.model, -1);
        s.adjustStock(oil.name, oil.model, -3, { stockCondition: 'used', unit: 'kg' });
    }), /中古在庫/);
    assert.equal(s.snapshot(), before);
    s.adjustStock(oil.name, oil.model, -1.75, { stockCondition: 'used', unit: 'kg' });
    assert.deepEqual([s.row(1).stock, s.row(1).usedStock], [1.5, 250.25]);
    const data = { partsMaster: [{ ...oil, unit: 'kg', usedStock: '０．２５' }],
        history: [{ replacedParts: [{ ...oil, unit: 'kg', stockCondition: 'used', price: 200, count: .25 }] }] };
    Store.normalizeDepartmentUnits(data);
    Store.normalizeDepartmentUnits(data);
    assert.deepEqual([data.partsMaster[0].stock, data.partsMaster[0].usedStock, data.history[0].replacedParts[0].price], [1250, 250, 0]);
    s.activeData.partsMaster[0].usedStock = '不明';
    assert.equal(s.row().usedStock, null);
    s.repairPartBalance(base.name, base.model, '不明', 4, 'used');
    assert.deepEqual([s.row().stock, s.row().usedStock], [10, 4]);
    assert.equal(s.activeData.partStockMovements.at(-1).stockCondition, 'used');
});

test('used inventory: alias consolidation, partial restoration and model changes preserve both pools', async () => {
    const alias = { ...base, name: '別名', stock: 2, usedStock: 4 };
    const s = ledger({ partsMaster: [{ ...base, usedStock: 1, seeds: [{ name: alias.name, model: alias.model }] }, alias] });
    await assert.rejects(s.runAtomicSaveBatch(() => s.mergePartAliasCards(base.name, base.model, [
        { ...alias, mode: 'sum', usedStock: 3 }
    ])), /変わりました/);
    const detail = s.mergePartAliasCards(base.name, base.model, [{ ...alias, mode: 'sum' }]);
    assert.deepEqual([s.row().stock, s.row().usedStock], [12, 5]);
    s.adjustStock(base.name, base.model, -3, { stockCondition: 'used' });
    const plan = s.getPartAliasRestorePlan(detail);
    assert.ok(plan.needsAllocation);
    assert.equal(plan.used.parts[0].quantity, 2);
    assert.throws(() => s.restorePartAliasCards(detail));
    s.restorePartAliasCards(detail, { stock: 12, quantities: [2], used: { stock: 2, quantities: [1] } });
    assert.deepEqual([s.row().stock, s.row().usedStock, s.row(1).stock, s.row(1).usedStock], [10, 1, 2, 1]);
    s.setPartSubstitute(base.name, base.model, { name: '新型', model: 'T-2', transferUsedQuantity: 1 }, 3);
    assert.deepEqual([s.row().stock, s.row().usedStock, s.row(2).stock, s.row(2).usedStock], [7, 0, 3, 1]);
    assert.deepEqual(Array.from(s.activeData.partStockMovements.slice(-2), m => [m.stockCondition, m.delta]), [['used', -1], ['used', 1]]);
});

test('split orders: reject invalid allocations and keep only the chosen balance in sync with stock and receipts', async () => {
    const s = ledger({ partsMaster: [{ ...base, usedStock: 3 }] });
    const d1 = '2020-01-15', d2 = '2020-01-22';
    const place = { ...base, action: 'place', departmentId: 'a', date: '2020-01-03', quantity: 10, supplier: '', contactId: '' };
    const row = (dueDate, quantity) => ({ dueDate, quantity });
    const before = s.snapshot();
    for (const deliveryPlan of [[], [row(d1, 1), row(d2, 8)], [row(d1, 4), row(d1, 6)], [row('', 3), row('', 7)],
        [row('2020-01-02', 10)], [row('2020-02-30', 10)], [row(d1, 1.5), row('', 8.5)], [row(d1, 0), row(d2, 10)]]) {
        await assert.rejects(s.savePartOrder({ ...place, deliveryPlan }), /分納|予定日/);
        assert.equal(s.snapshot(), before);
    }
    const orderId = await s.savePartOrder({ ...place, deliveryPlan: [row(d2, 6), row(d1, 4)] });
    const current = () => s.activeData.partOrders[0];
    const remaining = () => Array.from(Store.partDeliveryPlan(current()), r => [r.dueDate, r.quantity]);
    const input = { ...base, action: 'receive', departmentId: 'a', date: today, orderId, expectedQuantity: 10, expectedReceived: 0 };
    assert.deepEqual([s.activeData.partOrders.length, current().dueDate, s.row().stock, s.row().incoming, s.row().usedStock], [1, d1, 10, 10, 3]);
    assert.deepEqual(remaining(), [[d1, 4], [d2, 6]]);
    const prior = s.snapshot();
    for (const [deliveryDate, quantity] of [[undefined, 1], [d1, 5], ['', 1], [d2, 7]]) {
        await assert.rejects(s.savePartOrder({ ...input, deliveryDate, quantity }), /予定日/);
        assert.equal(s.snapshot(), prior);
    }
    const original = Store.partDeliveryKey(current());
    await s.savePartOrder({ ...input, quantity: 2, deliveryDate: d2, expectedPlan: original, worker: ' 受取担当 ', memo: ' 確認済 ' });
    assert.deepEqual(remaining(), [[d1, 4], [d2, 4]]);
    assert.deepEqual([s.row().lastMove.scheduledDueDate, s.row().lastMove.worker, s.row().lastMove.memo], [d2, '受取担当', '確認済']);
    await assert.rejects(s.savePartOrder({ ...input, expectedReceived: 2, deliveryDate: d1, expectedPlan: original, quantity: 1 }), /予定日/);
    await s.adjust({ orderId, quantity: 4, deliveryDate: d1, worker: '乙' });
    assert.deepEqual([s.row().stock, current().dueDate, s.row().incoming, s.row().lastMove.worker], [16, d2, 4, '乙']);
    const receiptId = s.row().lastMove.id;
    await s.adjust({ orderId, quantity: 4, deliveryDate: d2 });
    assert.deepEqual(remaining(), []);
    assert.deepEqual([s.row().stock, s.row().incoming, s.row().usedStock], [20, 0, 3]);
    await s.savePartOrder({ ...input, action: 'correct', expectedReceived: 10, expectedReceipt: 4, expectedStock: 20,
        receiptId, expectedCancelled: '', expectedCorrection: '', quantity: 1 });
    assert.deepEqual(remaining(), [[d1, 3]]);
    assert.deepEqual([s.row().stock, s.row().incoming, s.row().usedStock], [17, 3, 3]);
    const restored = JSON.parse(s.snapshot());
    Store.normalizePartOrders(restored, true);
    assert.deepEqual(Array.from(restored.partOrders[0].deliveryPlan, r => [r.dueDate, r.quantity]), [[d1, 3]]);
    restored.partOrders[0].deliveryPlan[0].quantity = 4;
    assert.throws(() => Store.normalizePartOrders(restored, true), /分納/);
});

test('split orders: reschedule the remainder, reject stale options, restore on failed save and keep cancelled units out of inventory', async () => {
    const s = ledger({ partOrders: [{ ...order, quantity: 11 }] });
    const input = { ...base, action: 'reschedule', departmentId: 'a', date: today, orderId: order.id, expectedQuantity: 11,
        expectedReceived: 1, expectedDueDate: '' };
    const change = (n, day = '2020-01-15') => [{ dueDate: day, quantity: n }, { dueDate: '', quantity: 10 - n }];
    await s.savePartOrder({ ...input, deliveryPlan: change(4) });
    const prior = s.entry(0), option = Store.partDeliveryOptions(s.row().pending)[0];
    await s.savePartOrder({ ...input, expectedDueDate: '2020-01-15', deliveryPlan: change(5) });
    assert.notEqual(s.row().revision, prior.revision);
    await assert.rejects(s.adjust({ ...prior, orderId: order.id, quantity: 1, deliveryDate: '' }));
    const receive = { ...input, action: 'receive', quantity: 2, deliveryDate: '' };
    await assert.rejects(s.savePartOrder({ ...receive, expectedPlan: option.expectedPlan }), /予定日/);
    const snap = s.snapshot(), save = s.save;
    s.save = async () => { if (!s._atomicSaveBatch) throw Error('保存失敗'); };
    await assert.rejects(s.savePartOrder(receive), /保存失敗/);
    assert.equal(s.snapshot(), snap);
    s.save = save;
    await s.savePartOrder(receive);
    assert.deepEqual(Array.from(s.row().arrivals, d => [d.dueDate, d.quantity]), [['2020-01-15', 5], ['', 3]]);
    await s.savePartOrder({ ...input, action: 'cancel', expectedReceived: 3 });
    assert.equal(s.row().arrivals.length, 0);
    assert.equal(s.row().stock, 12);
    Store.normalizePartOrders(JSON.parse(s.snapshot()), true);
});

test('part orders: changing a core orderer leaves an audit trail and never changes stock or historical receiver names', async () => {
    const s = ledger({ partOrders: [{ ...order, received: 0 }], shiftNotebookGroupPresets: [{ members: ['甲', '乙', '丙'] }],
        shiftNotebookMemberTypes: { 丙: 'support' } });
    const change = { ...base, action: 'changeOrderer', departmentId: 'a', date: today, orderId: order.id,
        expectedQuantity: 5, expectedReceived: 0, expectedOrderedBy: '', expectedOrdererChanges: 0 };
    await assert.rejects(s.savePartOrder({ ...change, orderedBy: '丙' }), /基幹社員/);
    await s.savePartOrder({ ...change, orderedBy: '甲' });
    await assert.rejects(s.savePartOrder({ ...change, orderedBy: '乙' }), /発注者/);
    assert.equal(s.activeData.partStockMovements.length, 0);
    await assert.rejects(s.adjust({ orderId: order.id, quantity: 1, expectedOrderedBy: '' }), /発注者/);
    await s.savePartOrder({ ...change, action: 'receive', expectedOrderedBy: '甲', quantity: 5, worker: '丙', memo: '検品済' });
    await s.savePartOrder({ ...change, expectedReceived: 5, expectedOrderedBy: '甲', expectedOrdererChanges: 1, orderedBy: '乙' });
    const restored = JSON.parse(s.snapshot());
    Store.normalizePartOrders(restored, true);
    const [o] = restored.partOrders;
    assert.deepEqual(o.ordererHistory.map(e => [e.from, e.to]), [['', '甲'], ['甲', '乙']]);
    assert.deepEqual([o.orderedBy, s.row().stock, s.row().lastMove.worker, s.row().lastMove.memo, s.row().movementCount], ['乙', 15, '丙', '検品済', 1]);
    o.ordererHistory[1].changedAt = '';
    assert.throws(() => Store.normalizePartOrders(restored, true), /訂正履歴/);
});

test('delivery filters: the local seven days include today, exclude day eight and handle year boundaries', () => {
    const filter = Store.partDeliveryFilters('2026-12-30');
    const days = ['2026-12-29', '2026-12-30', '2027-01-05', '2027-01-06', ''].map(dueDate => ({ dueDate }));
    assert.deepEqual(days.filter(filter.dueToday), [days[1]]);
    assert.deepEqual(days.filter(filter.dueWeek), [days[1], days[2]]);
    assert.deepEqual(days.filter(filter.undated), [days[4]]);
});

test('split orders: legacy kilograms and their outstanding deliveries convert to grams exactly once', () => {
    const legacy = { partOrders: [{ ...order, quantity: 10, unit: 'kg', received: 1, receiptOpening: 1,
        deliveryPlan: [{ dueDate: '2020-01-15', quantity: 4 }, { dueDate: '', quantity: 5 }] }] };
    Store.normalizePartOrders(legacy, true);
    Store.normalizeDepartmentUnits(legacy);
    Store.normalizeDepartmentUnits(legacy);
    Store.normalizePartOrders(legacy, true);
    const [converted] = legacy.partOrders;
    assert.deepEqual([converted.unit, converted.quantity, converted.received, converted.receiptOpening], ['g', 10000, 1000, 1000]);
    assert.deepEqual(Array.from(converted.deliveryPlan, d => d.quantity), [4000, 5000]);
});

test('orders: duplicate physical cards cannot acquire a new purchase or an arrival, even when created while a dialog was open', async () => {
    const s = ledger({ partOrders: [order] });
    const request = { departmentId: 'a', name: base.name, model: base.model, unit: '個', date: today, quantity: 1 };
    s.activeData.partsMaster.push({ ...base, supplier: '別の仕入先', stock: 13 });
    const before = s.snapshot();
    await assert.rejects(s.savePartOrder({ ...request, action: 'receive', orderId: order.id,
        expectedReceived: 1, expectedQuantity: 5 }), /部品名と型番が重複/);
    await assert.rejects(s.savePartOrder({ ...request, action: 'place', supplier: '', contactId: '',
        confirmDuplicate: true, knownOrders: [order.id] }), /部品名と型番が重複/);
    assert.equal(s.snapshot(), before);
    s.activeData.partsMaster[2].model = 'T-2';
    await s.savePartOrder({ ...request, action: 'receive', orderId: order.id, expectedReceived: 1, expectedQuantity: 5 });
    assert.deepEqual(Array.from(s.activeData.partsMaster, p => p.stock), [11, 1.25, 13]);
});

test('orders: a colliding order number cannot leave a partial purchase in an atomic batch', async () => {
    const s = ledger();
    const before = s.snapshot();
    s.generateId = () => 'same';
    await assert.rejects(s.runAtomicSaveBatch(() => {
        for (const p of [base, oil]) s.applyPartOrder({ departmentId: 'a', name: p.name, model: p.model, unit: p.unit,
            action: 'place', supplier: '', contactId: '', date: today, quantity: 1 });
    }), /注文番号が重複/);
    assert.equal(s.snapshot(), before);
});

function deliverySlip() {
    const split = { ...order, date: '2020-01-03', quantity: 10, received: 2, receiptOpening: 2, dueDate: '2020-01-10',
        deliveryPlan: [{ dueDate: '2020-01-10', quantity: 3 }, { dueDate: '', quantity: 5 }] };
    const other = { ...order, id: 'po-2', received: 0, dueDate: '2020-01-12' };
    const grams = { ...order, id: 'po-3', name: oil.name, model: oil.model, unit: oil.unit, received: 0, quantity: 250 };
    const s = ledger({ partsMaster: [{ ...base, stockCardId: 'm1', usedStock: 8 }, oil], partOrders: [split, other, grams] });
    const entry = (o, deliveryDate, quantity) => {
        const p = s.getPartMaster(o.name, o.model);
        return { orderId: o.id, deliveryDate, quantity, expected: { order: JSON.stringify(o), cardId: p.stockCardId, stock: p.stock } };
    };
    const request = { departmentId: 'a', date: '2020-01-08', worker: '佐藤', memo: '納品書 004',
        items: [entry(split, '', 4), entry(other, other.dueDate, 5), entry(split, split.dueDate, 3), entry(grams, '', 25)] };
    const save = () => s.runAtomicSaveBatch(() => s.applyPartReceipts(request));
    return { s, request, save, data: s.activeData };
}

test('delivery slip: two orders on one card, multiple days of one order, a partial balance and decimal stock', async () => {
    const { s, request, save, data } = deliverySlip();
    const initial = s.snapshot();
    const previews = s.preparePartReceipts(request);
    assert.equal(s.snapshot(), initial);
    assert.deepEqual(Array.from(previews, r => [r.stock, r.after, r.remaining]), [[10,14,1], [14,19,0], [19,22,0], [1.25,26.25,225]]);
    await save();
    assert.deepEqual(data.partsMaster.map(p => p.stock), [22,26.25]);
    assert.equal(data.partsMaster[0].usedStock, 8);
    assert.deepEqual(data.partOrders.map(o => o.received), [9,5,25]);
    assert.deepEqual(Array.from(Store.partDeliveryPlan(data.partOrders[0]), d => [d.dueDate,d.quantity]), [['',1]]);
    assert.equal(new Set(data.partStockMovements.map(m => m.id)).size, 4);
    assert.ok(data.partStockMovements.every(m => m.date === request.date && m.worker === request.worker && m.memo === request.memo));
    assert.equal(Store.checkPartReceipts(data.partOrders, data.partStockMovements), 1);
    const beforeRetry = s.snapshot();
    await assert.rejects(save(), /注文|在庫/);
    assert.equal(s.snapshot(), beforeRetry);
});

test('delivery slip: no duplicate installments, wrong cards, stale dates, invalid quantities or mixed departments', async () => {
    const cases = [
        ({ request }) => { request.departmentId = 'x'; },
        ({ request }) => { request.date = '2020-01-01'; },
        ({ request }) => { request.date = '2099-02-30'; },
        ({ request }) => { request.items = []; },
        ({ request }) => request.items.push(request.items[0]),
        ({ request }) => { request.items[2].quantity = 4; },
        ({ request }) => { request.items[0].deliveryDate = '2030-01-01'; },
        ({ request }) => { request.items[3].quantity = 0.5; },
        ({ data }) => { data.partOrders[0].orderedBy = '別の担当'; },
        ({ data }) => { data.partOrders[0].deliveryPlan[0].quantity = 1; },
        ({ data }) => { data.partOrders[1].cancelledOn = today; },
        ({ data }) => { data.partsMaster[0].stockCardId = 'replaced'; },
        ({ data }) => { data.partsMaster[1].stock++; },
        ({ data }) => data.partsMaster.push({ ...data.partsMaster[0] }),
        ({ data }) => data.partOrders.push({ ...data.partOrders[0] })
    ];
    for (const mutate of cases) {
        const fixture = deliverySlip();
        mutate(fixture);
        const before = fixture.s.snapshot();
        await assert.rejects(fixture.save(), /入荷|注文|在庫|部署|部品|発注/);
        assert.equal(fixture.s.snapshot(), before);
    }
});

test('delivery slip: a repeated receipt number or interrupted write rolls back every line', async () => {
    const { s, save } = deliverySlip();
    const snapshot = s.snapshot();
    const record = s.recordPartStockMovement;
    s.recordPartStockMovement = function (...args) {
        const move = record.apply(this, args);
        move.id = 'repeated';
        return move;
    };
    await assert.rejects(save(), /入荷履歴/);
    assert.equal(s.snapshot(), snapshot);
    s.recordPartStockMovement = record;
    const persist = s.save;
    s.save = async () => { if (!s._atomicSaveBatch) throw Error('write failed'); };
    await assert.rejects(save(), /write failed/);
    assert.equal(s.snapshot(), snapshot);
    s.save = persist;
    await save();
    assert.equal(s.activeData.partStockMovements.length, 4);
});

test('delivery changes: correcting an earlier receipt never consumes a later promise, even for a single-date order', async () => {
    const oldDay = '2020-01-03', nextDay = '2020-02-02';
    const s = ledger({ partOrders: [{ ...order, received: 0, dueDate: oldDay }] });
    const data = { ...base, departmentId: 'a', date: today, orderId: order.id, expectedQuantity: 5 };
    await s.savePartOrder({ ...data, action: 'receive', quantity: 3, expectedReceived: 0 });
    const receiptId = s.row().lastMove.id;
    await s.savePartOrder({ ...data, action: 'reschedule', expectedReceived: 3, expectedDueDate: oldDay, dueDate: nextDay });
    const correct = quantity => s.savePartOrder({ ...data, action: 'correct', quantity, expectedReceived: 3,
        expectedReceipt: 3, receiptId, expectedStock: 13, expectedCancelled: '', expectedCorrection: '' });
    const prior = s.snapshot();
    await assert.rejects(correct(4), /予定日/);
    assert.equal(s.snapshot(), prior);
    await correct(1);
    assert.deepEqual(Array.from(s.row().arrivals, r => [r.dueDate, r.quantity]), [[oldDay, 2], [nextDay, 2]]);
    assert.equal(s.row().stock, 11);
    Store.normalizePartOrders(JSON.parse(s.snapshot()), true);
});

function dateChanges() {
    const { s, request } = deliverySlip();
    const items = request.items;
    items[0].quantity = 5;
    items[3].quantity = 250;
    const changes = { departmentId: 'a', dueDate: '2020-01-19', memo: ' 先方回答 1/9 ', items };
    const save = () => s.runAtomicSaveBatch(() => s.applyPartReschedules(changes));
    return { s, changes, save };
}

test('delivery changes: merge only selected dates, retain other days, units, stock, previous versions and legacy opening balance', async () => {
    const { s, changes, save } = dateChanges();
    const before = s.snapshot();
    const preview = s.preparePartReschedules(changes);
    assert.equal(s.snapshot(), before);
    assert.deepEqual(Array.from(preview, p => [p.order.id, p.moved, p.existing]), [['po-1', 8, 0], ['po-2', 5, 0], ['po-3', 250, 0]]);
    await save();
    const saved = JSON.parse(s.snapshot());
    assert.deepEqual(saved.partsMaster, JSON.parse(before).partsMaster);
    assert.deepEqual(saved.partStockMovements, []);
    assert.equal(new Set(saved.partOrders.map(p => p.deliveryHistory[0].changedAt)).size, 1);
    assert.deepEqual(saved.partOrders.map(p => [p.dueDate, p.received, p.quantity, p.deliveryHistory[0].memo]),
        [[changes.dueDate,2,10,'先方回答 1/9'], [changes.dueDate,0,5,'先方回答 1/9'], [changes.dueDate,0,250,'先方回答 1/9']]);
    assert.equal(Store.normalizePartOrders(saved, true), 1);
    assert.deepEqual(JSON.parse(JSON.stringify(saved.partOrders[0].deliveryHistory[0].from)),
        [{ dueDate: '2020-01-10', quantity: 3 }, { dueDate: '', quantity: 5 }]);
    const snapshot = s.snapshot();
    await assert.rejects(save(), /変わりました/);
    assert.equal(s.snapshot(), snapshot);
    await s.adjust({ orderId: 'po-1', quantity: 4, deliveryDate: changes.dueDate });
    assert.equal(s.activeData.partOrders[0].deliveryHistory[0].to[0].quantity, 8);
    assert.equal(s.activeData.partOrders[0].deliveryPlan[0].quantity, 4);
    Store.normalizePartOrders(JSON.parse(s.snapshot()), true);
});

test('delivery changes: a destination already on the plan is combined once and a different split stays separate', async () => {
    const { s, changes, save } = dateChanges();
    const p = s.activeData.partOrders[0];
    p.deliveryPlan[1].quantity -= 2;
    p.deliveryPlan.splice(1, 0, { dueDate: '2020-01-20', quantity: 2 });
    changes.items = [{ ...changes.items[2], expected: { ...changes.items[2].expected, order: JSON.stringify(p) } }];
    changes.dueDate = '';
    assert.equal(s.preparePartReschedules(changes)[0].existing, 3);
    await save();
    assert.deepEqual(Array.from(p.deliveryPlan, row => [row.dueDate, row.quantity]), [['2020-01-20', 2], ['', 6]]);
    assert.equal(p.dueDate, '2020-01-20');
    assert.equal(s.activeData.partOrders[1].deliveryHistory, undefined);
    assert.equal(s.row().stock, 10);
});

test('delivery changes: invalid, stale and duplicated lines, different departments, card changes and failed writes are atomic', async () => {
    for (const change of [
        q => { q.departmentId = 'wrong'; }, q => { q.dueDate = '2020-02-31'; }, q => { q.dueDate = '2020-01-02'; },
        q => { q.items.push(q.items[0]); }, q => { q.items = []; }, q => { q.items[0].deliveryDate = '2040-02-01'; },
        q => { q.items[3].quantity = 249; }, q => { q.items[0].quantity = 0; }, q => { q.memo = 'あ'.repeat(201); },
        (q,d) => { d.partOrders[2].orderedBy = '変更'; }, (q,d) => { d.partOrders[2].received = 1; },
        (q,d) => { d.partOrders[2].cancelledOn = today; }, (q,d) => { d.partsMaster[0].stockCardId = 'other'; },
        (q,d) => { d.partsMaster.push({ ...d.partsMaster[0] }); }, (q,d) => { d.partOrders.push({ ...d.partOrders[0] }); }
    ]) {
        const { s, changes, save } = dateChanges();
        change(changes, s.activeData);
        const prior = s.snapshot();
        await assert.rejects(save());
        assert.equal(s.snapshot(), prior);
    }
    const { s, save } = dateChanges();
    const prior = s.snapshot(), persist = s.save;
    s.save = async () => { if (!s._atomicSaveBatch) throw Error('disk'); };
    await assert.rejects(save(), /disk/);
    assert.equal(s.snapshot(), prior);
    s.save = persist;
    await save();
    assert.equal(s.activeData.partOrders[0].deliveryHistory.length, 1);
});

test('delivery changes: returning to an old date does not revive stale forms; imported change history must balance', async () => {
    const s = ledger({ partOrders: [{ ...order, received: 0, dueDate: '' }] });
    const request = { ...base, action: 'reschedule', departmentId: 'a', date: today, orderId: order.id, expectedQuantity: 5, expectedReceived: 0 };
    const planKey = () => Store.partDeliveryKey(s.activeData.partOrders[0]);
    const original = planKey();
    const unchanged = s.snapshot();
    await assert.rejects(s.savePartOrder({ ...request, expectedDueDate: '', dueDate: '', memo: '変更なし' }), /変更してください/);
    assert.equal(s.snapshot(), unchanged);
    await s.savePartOrder({ ...request, expectedDueDate: '', dueDate: '2020-01-26' });
    await s.savePartOrder({ ...request, expectedDueDate: '2020-01-26', dueDate: '' });
    assert.notEqual(planKey(), original);
    await assert.rejects(s.savePartOrder({ ...request, expectedDueDate: '', dueDate: '2020-03-06', expectedPlan: original }), /予定日/);
    const snapshot = JSON.parse(s.snapshot());
    Store.normalizePartOrders(snapshot, true);
    const o = snapshot.partOrders[0];
    assert.equal(o.deliveryHistory.length, 2);
    o.unit = 'kg';
    Store.normalizeDepartmentUnits(snapshot);
    Store.normalizeDepartmentUnits(snapshot);
    assert.equal(o.deliveryHistory[0].from[0].quantity, 5000);
    assert.equal(o.deliveryHistory[1].to[0].quantity, 5000);
    Store.normalizePartOrders(snapshot, true);
    o.deliveryHistory[0].to[0].quantity -= 1;
    assert.throws(() => Store.normalizePartOrders(snapshot, true), /予定日変更履歴/);
});

test('receipt annotations: correct or clear a slip and worker without moving stock; reject stale changes and keep the old text', async () => {
    const { s, save } = deliverySlip();
    await save();
    const receipt = () => s.activeData.partStockMovements[0];
    const request = { ...base, departmentId: 'a', date: today, action: 'correct', orderId: 'po-1', expectedQuantity: 10,
        expectedReceived: 9, expectedReceipt: 4, expectedStock: 22, expectedCancelled: '', expectedCorrection: '',
        quantity: 4, receiptId: receipt().id, expectedNotes: Store.receiptNotesKey(receipt()),
        receiptNotes: { worker: ' 山田 ', memo: ' 納品書 007 ' } };
    const oldOrders = JSON.stringify(s.activeData.partOrders);
    await s.savePartOrder(request);
    assert.deepEqual([receipt().worker, receipt().memo, receipt().noteCorrections[0].worker, receipt().noteCorrections[0].memo],
        ['山田', '納品書 007', '佐藤', '納品書 004']);
    const stable = s.snapshot();
    await assert.rejects(s.savePartOrder({ ...request, quantity: 3 }), /入荷履歴/);
    await assert.rejects(s.savePartOrder({ ...request, expectedNotes: undefined }), /受取/);
    assert.equal(s.snapshot(), stable);
    const clear = { ...request, expectedNotes: Store.receiptNotesKey(receipt()), receiptNotes: { worker: '', memo: '' } };
    const persist = s.save;
    s.save = async () => { if (!s._atomicSaveBatch) throw Error('disk'); };
    await assert.rejects(s.savePartOrder(clear), /disk/);
    assert.equal(s.snapshot(), stable);
    s.save = persist;
    await s.savePartOrder(clear);
    assert.deepEqual([receipt().worker, receipt().memo, receipt().noteCorrections.length], ['', '', 2]);
    assert.equal(JSON.stringify(s.activeData.partOrders), oldOrders);
    assert.equal(s.row().stock, 22);
    assert.equal(s.activeData.partStockMovements.length, 4);
    const restored = JSON.parse(s.snapshot());
    Store.normalizePartOrders(restored, true);
    restored.partStockMovements[0].noteCorrections[0].worker = 5;
    assert.throws(() => Store.normalizePartOrders(restored, true), /受取/);
});
