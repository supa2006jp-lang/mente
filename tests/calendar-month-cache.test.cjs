const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'app-calendar.js'), 'utf8');
const supportSource = fs.readFileSync(path.join(__dirname, '..', 'app-calendar-support.js'), 'utf8');
const storeSource = fs.readFileSync(path.join(__dirname, '..', 'store.js'), 'utf8').split('// Global instance')[0];
const MaintenanceStore = vm.runInNewContext(storeSource + '\nMaintenanceStore');

function makeApp(history, tasks = []) {
    class MaintenanceApp {}
    const store = {
        activeData: { history, tasks },
        getMachines: () => [{ id: 'machine-1' }],
        isMaintenanceTaskArchived: () => false
    };
    const metrics = new Map();
    const document = {
        getElementById(id) {
            if (!metrics.has(id)) metrics.set(id, { textContent: '' });
            return metrics.get(id);
        }
    };
    const context = vm.createContext({ MaintenanceApp, MaintenanceStore, store, document, console });
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'app-history.js'), 'utf8'), context, { filename: 'app-history.js' });
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'app-history.js'), 'utf8'), context, { filename: 'app-history.js' });
    vm.runInContext(source, context, { filename: 'app-calendar.js' });
    vm.runInContext(supportSource, context, { filename: 'app-calendar-support.js' });
    return { app: new MaintenanceApp(), store, metrics, document };
}

test('calendar deliveries index only dated outstanding orders once and never change stock', () => {
    const { app, store } = makeApp([]);
    const order = { id: 'p', name: '軸受', model: 'X', unit: '個', dueDate: '2024-02-29', quantity: 7, received: 2 };
    const orders = [
        order, { ...order, id: 'g', unit: 'g', quantity: 350, received: 50 },
        { ...order, id: 'closed', received: 7 }, { ...order, id: 'cancelled', cancelledOn: '2024-02-28' },
        { ...order, id: 'undated', dueDate: '' }, { ...order, id: 'invalid', dueDate: '2024-02-30' },
        { ...order, id: 'other', dueDate: '2024-03-01' }, { ...order, id: 'deleted', detachedPart: true },
        { ...order, id: 'bad-count', quantity: 'unknown' }
    ];
    let visits = 0;
    store.activeData.partsMaster = [{ stock: 1, usedStock: 4 }];
    store.activeData.partOrders = new Proxy(orders, {
        get(target, key) {
            if (/^\d+$/.test(String(key))) visits++;
            return target[key];
        }
    });
    const before = JSON.stringify(orders);
    const index = app.indexCalendarDeliveries('2024-02-');
    assert.equal(visits, orders.length);
    assert.deepEqual([...index.keys()], ['2024-02-29']);
    assert.deepEqual(Array.from(index.get(order.dueDate), row => [row.order.id, row.remaining]), [['p', 5], ['g', 300]]);
    assert.deepEqual(store.activeData.partsMaster, [{ stock: 1, usedStock: 4 }]);
    assert.equal(JSON.stringify(orders), before);
});

test('calendar arrivals follow the current department, local day, rescheduling and receipt corrections', () => {
    const { app, store } = makeApp([]);
    const today = MaintenanceStore.toLocalDateString();
    const order = { id: 'p', dueDate: today, quantity: 7, received: 2 };
    const a = store.activeData;
    a.partOrders = [order];
    assert.equal(app.getCalendarDeliveries(today)[0].overdue, false);
    order.dueDate = '2000-12-31';
    assert.equal(app.getCalendarDeliveries(today).length, 0);
    assert.equal(app.getCalendarDeliveries(order.dueDate)[0].overdue, true);
    order.received = 7;
    assert.equal(app.getCalendarDeliveries(order.dueDate).length, 0);
    order.received = 6;
    assert.equal(app.getCalendarDeliveries(order.dueDate)[0].remaining, 1);
    store.activeData = { partOrders: [] };
    assert.equal(app.getCalendarDeliveries(order.dueDate).length, 0);
    store.activeData = a;
    assert.equal(app.getCalendarDeliveries(order.dueDate).length, 1);
});

test('calendar month cache indexes history in one pass and keeps planned completion dates', () => {
    let scanned = 0;
    const records = [
        { id: 'late', taskId: 'task-1', date: '2026-11-10', scheduledDate: '2026-11-08' },
        { id: 'legacy', taskId: 'task-2', date: '2026-11-08' },
        { id: 'guide', date: '2026-11-10', isManualGuide: true }
    ];
    const history = {
        *[Symbol.iterator]() {
            for (const record of records) { scanned += 1; yield record; }
        }
    };
    const { app } = makeApp(history);
    const cache = app.buildCalendarRenderCache();

    assert.equal(scanned, records.length);
    assert.equal(cache.historyByDate.get('2026-11-10').length, 2);
    assert.equal(cache.historyByDate.get('2026-11-08')[0].id, 'legacy');
    assert.equal(cache.completionByTaskDate.has(JSON.stringify(['task-1', '2026-11-08'])), true);
    assert.equal(cache.completionByTaskDate.has(JSON.stringify(['task-1', '2026-11-10'])), false);
    assert.equal(cache.completionByTaskDate.has(JSON.stringify(['task-2', '2026-11-08'])), true);
    assert.equal(cache.legacyCompletionByTask.has('task-2'), true);
    assert.equal(cache.legacyCompletionByTask.has('task-1'), false);
});

test('each calendar render receives a fresh index after history changes', () => {
    const history = [{ id: 'one', date: '2026-11-08' }];
    const { app } = makeApp(history);
    const first = app.buildCalendarRenderCache();
    history.push({ id: 'two', date: '2026-11-09' });
    const second = app.buildCalendarRenderCache();

    assert.equal(first.historyByDate.has('2026-11-09'), false);
    assert.equal(second.historyByDate.get('2026-11-09')[0].id, 'two');
    assert.notEqual(first.scheduledByDate, second.scheduledByDate);
});

test('multiple schedule shifts retain old occurrences and count completions on work dates', () => {
    const task = { id: 'cycle', machineId: 'machine-1', startDate: '2026-11-01', periodDays: 7 };
    const history = [
        { taskId: 'cycle', date: '2026-11-09', scheduledDate: '2026-11-08' },
        { taskId: 'cycle', date: '2026-11-18', scheduledDate: '2026-11-17' }
    ];
    const { app, metrics } = makeApp(history, [task]);
    assert.equal(app.replaceTaskScheduleFromDate(task, '2026-11-15', '2026-11-17', 7), true);
    assert.equal(app.replaceTaskScheduleFromDate(task, '2026-11-24', '2026-11-22', 7), true);

    app.currentDate = new Date(2026, 10, 1);
    app._calendarRenderCache = app.buildCalendarRenderCache();
    app.indexCalendarScheduledTasks(2026, 10);
    const pendingDates = [...app._calendarRenderCache.scheduledByDate]
        .filter(([, tasks]) => tasks.length > 0)
        .map(([date]) => date);
    assert.deepEqual(pendingDates, ['2026-11-01', '2026-11-22', '2026-11-29']);
    assert.equal(app.getScheduledTasksForDate('2026-11-08').length, 0);
    assert.equal(app.getScheduledTasksForDate('2026-11-17').length, 0);
    app.updateCalendarStats();
    assert.equal(metrics.get('cal-stat-remaining').textContent, 3);
    assert.equal(metrics.get('cal-stat-done').textContent, 2);
});

test('monthly task index generates each task once, then serves all days and stats', () => {
    const tasks = Array.from({ length: 25 }, (_, index) => ({
        id: `daily-${index}`, machineId: 'machine-1', startDate: '2026-11-01', periodDays: 1
    }));
    let taskVisits = 0;
    const countedTasks = {
        *[Symbol.iterator]() {
            for (const task of tasks) { taskVisits++; yield task; }
        }
    };
    const { app, metrics } = makeApp([], countedTasks);
    let generated = 0;
    const getDates = app.getTaskScheduledDatesBetween;
    app.getTaskScheduledDatesBetween = function (...args) {
        generated++;
        return getDates.apply(this, args);
    };

    app.currentDate = new Date(2026, 10, 1);
    app._calendarRenderCache = app.buildCalendarRenderCache();
    app.indexCalendarScheduledTasks(2026, 10);
    for (let day = 1; day <= 30; day++) {
        const dateStr = `2026-11-${String(day).padStart(2, '0')}`;
        assert.equal(app.getScheduledTasksForDate(dateStr).length, tasks.length);
    }
    app.updateCalendarStats();

    assert.equal(taskVisits, tasks.length);
    assert.equal(generated, tasks.length);
    assert.equal(metrics.get('cal-stat-remaining').textContent, tasks.length * 30);
});

test('render restores the previous cache even if month indexing fails', () => {
    const { app, document } = makeApp([]);
    const existingCache = { marker: 'outer render' };
    app._calendarRenderCache = existingCache;
    app.currentDate = new Date(2026, 10, 1);
    app.renderCalendarLegend = () => {};
    document.getElementById = id => id === 'calendar-days'
        ? { closest: () => null, innerHTML: '' }
        : null;
    const failure = new Error('index failed');
    app.indexCalendarScheduledTasks = () => {
        assert.notEqual(app._calendarRenderCache, existingCache);
        throw failure;
    };

    assert.throws(() => app.renderCalendar(), error => error === failure);
    assert.equal(app._calendarRenderCache, existingCache);
});

test('calendar deliveries split one order across months and omit only the received, cancelled and undated balances', () => {
    const { app, store } = makeApp([]);
    const order = { id: 'a', quantity: 10, received: 0, date: '2024-02-01', dueDate: '2024-02-29',
        deliveryPlan: [{ dueDate: '2024-02-29', quantity: 3 }, { dueDate: '2024-03-01', quantity: 5 }, { dueDate: '', quantity: 2 }] };
    store.activeData.partOrders = [order, { ...order, id: 'cancelled', cancelledOn: '2024-02-01' }];
    const day = date => Array.from(app.getCalendarDeliveries(date), e => [e.order.id, e.dueDate, e.remaining]);
    assert.deepEqual(day('2024-02-29'), [['a', '2024-02-29', 3]]);
    assert.deepEqual(day('2024-03-01'), [['a', '2024-03-01', 5]]);
    order.received = 5;
    order.deliveryPlan.splice(1, 1);
    assert.deepEqual(day('2024-03-01'), []);
    assert.deepEqual([...app.indexCalendarDeliveries('').keys()], ['2024-02-29']);
});

test('one order scan serves the whole calendar and all past split dates with no auto-receipt', () => {
    const {app,store}=makeApp([]);
    const order={id:'A',date:'2019-11-01',name:'補修部品',model:'K1',quantity:17,received:4,
        deliveryPlan:[{dueDate:'2019-12-25',quantity:2},{dueDate:'2020-01-05',quantity:5},{dueDate:'',quantity:6}]};
    const others=[{...order,id:'B',cancelledOn:'2020-01-01'},{...order,id:'C',detachedPart:true},
        {id:'D',dueDate:MaintenanceStore.toLocalDateString(),quantity:1,received:0},
        {id:'E',dueDate:'2018-10-15',quantity:'8',received:'5'}];
    let scanned=0;
    store.activeData.partOrders=new Proxy([order,...others],{get(list,key) {
        if (/^\d+$/.test(String(key))) scanned++;
        return list[key];
    }});
    const original=JSON.stringify([order,...others]);
    const days=app.indexCalendarDeliveries();
    const overdue=app.getCalendarOverdueDeliveries(days);
    assert.equal(scanned,5);
    assert.deepEqual(Array.from(overdue,r=>[r.order.id,r.dueDate,r.remaining]),[
        ['E','2018-10-15',3],['A','2019-12-25',2],['A','2020-01-05',5]]);
    assert.equal(days.get(MaintenanceStore.toLocalDateString())[0].overdue,false);
    assert.equal(JSON.stringify([order,...others]),original);
    store.activeData={partOrders:[]};
    assert.equal(app.getCalendarOverdueDeliveries().length,0);
});
