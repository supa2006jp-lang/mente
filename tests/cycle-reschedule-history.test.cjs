const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function createApp(task, history = []) {
    const elements = new Map();
    const machines = [{ id: 'machine-1', model: 'A' }];
    let saves = 0;
    const store = {
        data: { currentDepartmentId: 'main' },
        activeData: { tasks: [task], history },
        getTasks() { return this.activeData.tasks; },
        getMachines() { return machines; },
        isMaintenanceTaskArchived() { return false; },
        async runAtomicSaveBatch(mutate) { mutate(); saves++; }
    };
    class MaintenanceApp {
        static toHalfWidthLower(value) { return String(value).toLowerCase(); }
    }
    const context = vm.createContext({
        MaintenanceApp,
        store,
        document: { getElementById(id) { return elements.get(id); } },
        confirm: () => true,
        Date
    });
    for (const name of ['app-history.js', 'app-worktime.js', 'app-calendar-support.js', 'app-machines.js']) {
        const source = fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
        vm.runInContext(source, context, { filename: name });
    }
    const app = new MaintenanceApp();
    app.getLocalDateString = () => '2026-11-16';
    app.renderCalendar = () => {};
    return { app, store, elements, get saves() { return saves; } };
}

const recurring = () => ({ id: 'task-1', machineId: 'machine-1', content: '点検', startDate: '2026-11-01', periodDays: 7 });
const dates = (app, task, end = '2026-12-01') => Array.from(app.getTaskScheduledDatesBetween(task, '2026-11-01', end));

test('legacy plan renames recover named ratings and exclusions and keep independent skills with the same name', () => {
    const source = fs.readFileSync(path.join(__dirname, '..', 'store.js'), 'utf8').split('// Global instance')[0];
    const Store = vm.runInNewContext(source + '\nMaintenanceStore');
    const task = {id:'plan',machineId:'m',content:'現在名'};
    const dept = {
        tasks:[task], history:[{taskId:'plan',machineId:'m',taskContent:'旧名'}],
        skillEvaluations:{'佐藤':{'m__旧名':'△'},'田中':{'m__現在名':'✕','m__旧名':'△'}}, archivedTasks:['m__旧名']
    };
    Store.restoreRenamedTaskSkills(dept);
    assert.equal(dept.skillEvaluations['佐藤'][task.skillKey], '△');
    assert.equal(dept.skillEvaluations['田中'][task.skillKey], '✕');
    assert.equal(dept.skillEvaluations['佐藤']['m__旧名'], undefined);
    assert.equal(dept.history[0].taskContent, '旧名');
    assert.deepEqual([...dept.archivedTasks], [task.skillKey]);
    const once = JSON.stringify(dept);
    Store.restoreRenamedTaskSkills(dept);
    assert.equal(JSON.stringify(dept), once);

    const other = {id:'other',machineId:'m',content:'現在名'};
    dept.tasks.push(other);
    dept.history.push({machineId:'m',errorContent:'現在名',isSudden:true});
    dept.skillEvaluations['佐藤']['m__現在名'] = '○';
    Store.preserveTaskSkill(dept, other);
    assert.notEqual(other.skillKey, task.skillKey);
    assert.equal(dept.skillEvaluations['佐藤'][task.skillKey], '△');
    assert.equal(dept.skillEvaluations['佐藤'][other.skillKey], '○');
    assert.equal(dept.skillEvaluations['佐藤']['m__現在名'], '○');
});

test('moving a recurring occurrence preserves earlier dates and linked completion', async () => {
    const task = recurring();
    const history = [{ taskId: task.id, date: '2026-11-03', scheduledDate: '2026-11-01' }];
    const fixture = createApp(task, history);
    const { app } = fixture;
    await app.handleTaskDrop(task.id, '2026-11-08', '2026-11-10');

    assert.deepEqual(dates(app, task, '2026-11-30'), ['2026-11-01', '2026-11-10', '2026-11-17', '2026-11-24']);
    assert.equal(app.isScheduledTaskOccurrenceDone(task, '2026-11-01'), true);
    assert.equal(app.getScheduledTasksForDate('2026-11-08').length, 0);
    assert.equal(app.getScheduledTasksForDate('2026-11-10').length, 1);
    assert.equal(app.getMachineMaintenanceNextDue(task, '2026-11-11'), '2026-11-10');
    assert.equal(fixture.saves, 1);
    assert.equal(task.scheduleHistory[0].untilDate, '2026-11-08');
});

test('existing ID-only skill keys migrate by machine, including zero, without consuming ambiguous reports', () => {
    const source = fs.readFileSync(path.join(__dirname, '..', 'store.js'), 'utf8').split('// Global instance')[0];
    const Store = vm.runInNewContext(source + '\nMaintenanceStore');
    const shared = 'schedule:7';
    const dept = {
        tasks: [{ id: 7, machineId: 0, content: '搬送点検', skillKey: shared },
            { id: '7', machineId: 'B', content: '包装点検', skillKey: shared }],
        history: [{ taskId: '7', machineId: '0', taskContent: '搬送旧名', skillKey: shared },
            { taskId: 7, machineId: 'B', taskContent: '包装旧名', skillKey: shared },
            { taskId: 7, taskContent: '設備未特定', skillKey: shared }],
        skillEvaluations: { '佐藤': { [shared]: '○', 'B__包装旧名': '△' } },
        skillEvaluationHistory: [ { worker: '佐藤', date: '2026-12-01', taskKey: shared, value: '○' },
            { worker: '佐藤', date: '2026-12-01', taskKey: 'B__包装旧名', value: '△' } ],
        archivedTasks: [shared], deletedSkillKeys: []
    };
    Store.restoreRenamedTaskSkills(dept);
    const [a, b] = dept.tasks.map(t => t.skillKey);
    assert.notEqual(a, b);
    assert.deepEqual(dept.history.map(h => h.skillKey), [a, b, shared]);
    assert.deepEqual([a, b, shared].map(key => dept.skillEvaluations['佐藤'][key]), ['○', '△', '○']);
    assert.deepEqual([a, b, shared].map(key => dept.skillEvaluationHistory.find(e => e.taskKey === key).value), ['○', '△', '○']);
    assert.deepEqual([...dept.archivedTasks].sort(), [a, b, shared].sort());
    const once = JSON.stringify(dept);
    Store.restoreRenamedTaskSkills(dept);
    assert.equal(JSON.stringify(dept), once);
});

test('a historical occurrence remains completable but cannot be dragged again', async () => {
    const task = recurring();
    const fixture = createApp(task);
    const { app } = fixture;
    await app.handleTaskDrop(task.id, '2026-11-15', '2026-11-17');
    assert.equal(app.isScheduledTaskOccurrenceDate(task, '2026-11-08'), true);
    assert.equal(app.isTaskScheduleOccurrenceDraggable(task, '2026-11-08'), false);
    assert.equal(app.isTaskScheduleOccurrenceDraggable(task, '2026-11-17'), true);
    const before = JSON.stringify(task);
    await app.handleTaskDrop(task.id, '2026-11-08', '2026-11-10');
    assert.equal(JSON.stringify(task), before);
    assert.equal(fixture.saves, 1);
    assert.equal(app.isScheduledTaskOccurrenceDate(task, '2026-11-17'), true);
    fixture.store.activeData.history.push({ taskId: task.id, date: '2026-11-08', scheduledDate: '2026-11-08' });
    assert.equal(app.isScheduledTaskOccurrenceDone(task, '2026-11-08'), true);
});

test('a completion recorded after the drop check blocks the move before it changes the schedule', async () => {
    const task = recurring();
    const history = [{ taskId: 'different-task', date: '2026-11-15' }];
    const fixture = createApp(task, history);
    const { app, store } = fixture;
    const original = JSON.stringify(task);
    const save = store.runAtomicSaveBatch.bind(store);
    let warning;
    app.showToast = message => { warning = message; };
    store.runAtomicSaveBatch = mutate => {
        history.push({ taskId: task.id, machineId: task.machineId, date: '2026-11-16', scheduledDate: '2026-11-15' });
        return save(mutate);
    };
    await app.handleTaskDrop(task.id, '2026-11-08', '2026-11-15');
    assert.match(warning, /2026-11-15.*完了記録/);
    assert.equal(JSON.stringify(task), original);
    assert.equal(fixture.saves, 0);
    assert.equal(app._calendarMoveFailure, null);
    assert.ok(app.isScheduledTaskOccurrenceDone(task, '2026-11-15'));
    assert.equal(app.isScheduledTaskOccurrenceDone(task, '2026-11-08'), false);
});

test('large move earlier keeps all prior occurrences and merges overlapping days', async () => {
    const task = recurring();
    const { app } = createApp(task);
    await app.handleTaskDrop(task.id, '2026-11-15', '2026-11-03');
    assert.deepEqual(dates(app, task, '2026-11-24'), [
        '2026-11-01', '2026-11-03', '2026-11-08', '2026-11-17', '2026-11-24'
    ]);
    assert.equal(app.getScheduledTasksForDate('2026-11-10').length, 0);
    assert.equal(app.getScheduledTasksForDate('2026-11-08').length, 1);
    assert.equal(app.getScheduledTasksForDate('2026-11-03').length, 1);
    assert.equal(app.isTaskScheduleOccurrenceDraggable(task, '2026-11-03'), false);
    assert.equal(app.isTaskScheduleOccurrenceDraggable(task, '2026-11-17'), true);
    await app.handleTaskDrop(task.id, '2026-11-17', '2026-11-08');
    assert.equal(dates(app, task, '2026-11-24').filter(date => date === '2026-11-08').length, 1);
    assert.equal(app.getScheduledTasksForDate('2026-11-08').length, 1);
});

test('legacy completion without a planned date is loose only for a lone one-off segment', () => {
    const task = {
        id: 'one-off', machineId: 'machine-1', startDate: '2026-11-10', periodDays: 0,
        scheduleEffectiveDate: '2026-11-05',
        scheduleHistory: [{ startDate: '2026-11-01', periodDays: 0, fromDate: '2026-11-01', untilDate: '2026-11-05' }]
    };
    const history = [{ taskId: task.id, date: '2026-11-03' }];
    const { app } = createApp(task, history);
    assert.equal(app.isScheduledTaskOccurrenceDone(task, '2026-11-01'), false);
    assert.equal(app.isScheduledTaskOccurrenceDone(task, '2026-11-10'), false);
    history.push({ taskId: task.id, date: '2026-11-01' });
    assert.equal(app.isScheduledTaskOccurrenceDone(task, '2026-11-01'), true);
    assert.equal(app.isScheduledTaskOccurrenceDone(task, '2026-11-10'), false);

    app._calendarRenderCache = {
        completionByTaskDate: new Set([JSON.stringify([task.id, '2026-11-01'])]),
        legacyCompletionByTask: new Set([task.id])
    };
    assert.equal(app.isScheduledTaskOccurrenceDone(task, '2026-11-10'), false);
    assert.equal(app.isScheduledTaskOccurrenceDone(task, '2026-11-01'), true);
    app._calendarRenderCache = null;

    const mixed = {
        ...task,
        scheduleHistory: [{ startDate: '2026-11-01', periodDays: 7, fromDate: '2026-11-01', untilDate: '2026-11-05' }]
    };
    assert.equal(app.isScheduledTaskOccurrenceDone(mixed, '2026-11-10', [{ taskId: task.id, date: '2026-11-03' }]), false);
    const lone = { id: task.id, machineId: task.machineId, startDate: '2026-11-01', periodDays: 0 };
    assert.equal(app.isScheduledTaskOccurrenceDone(lone, '2026-11-01', [{ taskId: task.id, date: '2026-11-03' }]), true);
});

test('old occurrence type follows its own schedule segment', () => {
    const task = {
        id: 'changing-type', machineId: 'machine-1', startDate: '2026-11-20', periodDays: 7,
        scheduleEffectiveDate: '2026-11-16',
        scheduleHistory: [{ startDate: '2026-11-01', periodDays: 0, fromDate: '2026-11-01', untilDate: '2026-11-16' }]
    };
    const { app } = createApp(task);
    assert.equal(app.getScheduledTaskOccurrencePeriodDays(task, '2026-11-01'), 0);
    assert.equal(app.getScheduledTaskOccurrencePeriodDays(task, '2026-11-20'), 7);
    task.scheduleHistory[0].periodDays = 7;
    task.periodDays = 0;
    assert.equal(app.getScheduledTaskOccurrencePeriodDays(task, '2026-11-08'), 7);
    assert.equal(app.getScheduledTaskOccurrencePeriodDays(task, '2026-11-20'), 0);
});

test('a failed move cannot be retried in another department or after the original occurrence changes', async () => {
    const task = recurring();
    const { app, store } = createApp(task);
    const save = store.runAtomicSaveBatch;
    store.runAtomicSaveBatch = async () => { throw new Error('write failed'); };
    await app.handleTaskDrop(task.id, '2026-11-08', '2026-11-10');
    const failed = app._calendarMoveFailure;
    assert.equal(failed.targetDate, '2026-11-10');
    store.runAtomicSaveBatch = save;
    store.data.currentDepartmentId = 'other';
    await app.saveCalendarTaskMove(failed);
    assert.equal(task.startDate, '2026-11-01');
    store.data.currentDepartmentId = 'main';
    task.periodDays = 1;
    await app.saveCalendarTaskMove(failed);
    assert.equal(app._calendarMoveFailure, null);
    assert.equal(task.startDate, '2026-11-01');
    assert.equal(task.periodDays, 1);
    assert.equal(task.scheduleHistory, undefined);
});

test('multiple moves survive JSON serialization and preserve the completed old cycle', async () => {
    const task = recurring();
    const history = [{ taskId: task.id, date: '2026-11-16', scheduledDate: '2026-11-15' }];
    const { app } = createApp(task, history);
    await app.handleTaskDrop(task.id, '2026-11-22', '2026-11-25');
    await app.handleTaskDrop(task.id, '2026-12-02', '2026-12-05');
    const restored = JSON.parse(JSON.stringify(task));
    assert.deepEqual(Array.from(app.getTaskScheduledDatesBetween(restored, '2026-11-01', '2026-12-20')), [
        '2026-11-01', '2026-11-08', '2026-11-15', '2026-11-25', '2026-12-05', '2026-12-12', '2026-12-19'
    ]);
    assert.equal(app.isScheduledTaskOccurrenceDone(restored, '2026-11-15'), true);
    assert.equal(app.getMachineMaintenanceNextDue(restored, '2026-11-16'), '2026-11-01');
});

test('editing cycle length keeps prior schedule while the new cycle takes effect today', () => {
    const task = recurring();
    const { app } = createApp(task);
    app.updateTaskScheduleFromEditor(task, '2026-11-17', 10);
    assert.deepEqual(dates(app, task, '2026-12-01'), [
        '2026-11-01', '2026-11-08', '2026-11-15', '2026-11-17', '2026-11-27'
    ]);
    assert.equal(task.periodDays, 10);
    assert.equal(task.scheduleEffectiveDate, '2026-11-16');
});

test('adding the first date to an undated weekly plan includes its chosen past start day', () => {
    const task = { ...recurring(), startDate:'' };
    const { app } = createApp(task);
    assert.deepEqual(dates(app, task), []);
    app.updateTaskScheduleFromEditor(task, '2026-11-08', 7);
    assert.deepEqual(dates(app, task), ['2026-11-08','2026-11-15','2026-11-22','2026-11-29']);
});

test('clearing an edited start date retains earlier scheduled history', () => {
    const task = recurring();
    const { app } = createApp(task);
    app.updateTaskScheduleFromEditor(task, '', 0);
    assert.equal(task.startDate, '');
    assert.deepEqual(dates(app, task, '2026-11-30'), ['2026-11-01', '2026-11-08', '2026-11-15']);
    assert.equal(app.getNextTaskScheduledDate(task, '2026-11-16'), '');
});

test('reopening an existing task does not fill its intentionally blank start date', () => {
    class MaintenanceApp {}
    const rows = [];
    const document = {
        getElementById(id) { return id === 'f-tasks-container' ? { appendChild(row) { rows.push(row); } } : null; },
        createElement() { return { style: {}, innerHTML: '', querySelector() { return null; } }; }
    };
    const store = { activeData: { history: [] } };
    const context = vm.createContext({ MaintenanceApp, document, store, Date });
    for (const file of ['app-history.js', 'app-maintenance-forms.js']) {
        vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context, { filename: file });
    }
    const app = new MaintenanceApp();
    app.escapeHtml = value => String(value);
    app.getLocalDateString = () => '2026-11-16';
    app.updateOneOffBadge = () => {};
    app.addTaskRow({ id: 'task-1', content: '点検', startDate: '', periodDays: 0, workers: '佐藤、田中' });
    assert.equal(rows.length, 1);
    assert.match(rows[0].innerHTML, /class="t-start"[^>]*value=""/);
    assert.match(rows[0].innerHTML, /class="t-workers"[^>]*value="佐藤, 田中"/);
});

test('legacy reports and import-undo snapshots recover their one-off type from the original occurrence', function() {
    const source = fs.readFileSync(path.join(__dirname, '..', 'store.js'), 'utf8').split('// Global instance')[0];
    const Store = vm.runInNewContext(source + '\nMaintenanceStore');
    const store = new Store(), d = store.activeData;
    const period = { startDate:'2026-11-01', fromDate:'2026-11-01', untilDate:'2026-11-18', periodDays:7 };
    const single = { startDate:'2026-11-05', fromDate:'2026-11-01', untilDate:'2026-11-15', periodDays:0 };
    d.tasks = [
        {...recurring(), id:'single', periodDays:0},
        {...recurring(), id:'changed', startDate:'2026-11-15', scheduleHistory:[single]},
        {...recurring(), id:'overlap', periodDays:0, startDate:'2026-11-08', scheduleHistory:[period]}
    ];
    const report = (id, taskId, date, overrides = {}) => ({id, machineId:'machine-1', taskId, date, ...overrides});
    d.history = [
        report('late','single','2026-11-06'),
        report('original','changed','2026-11-20',{scheduledDate:'2026-11-05',isSingleMaintenance:false,historyType:'periodic'}),
        report('weekly','changed','2026-11-15'),
        report('unknown','changed','2026-11-12'),
        report('wrong-machine','single','2026-11-01',{machineId:'machine-2'}),
        report('off-cycle','single','2026-11-02',{scheduledDate:'2026-11-02'}),
        report('prior-week','overlap','2026-11-08')
    ];
    const before = structuredClone(d.history[1]);
    const undo = {records:[before],machines:[{references:JSON.stringify([['history',before]])}]};
    d.historyImportLogs = [{undo}];
    store.normalizeData();
    assert.deepEqual(d.history.filter(h => h.isSingleMaintenance).map(h => h.id), ['late','original']);
    assert.equal(d.history[1].historyType,'singleMaintenance');
    assert.deepEqual(d.history.map(h => h.scheduledPeriodDays), [0,0,7,undefined,undefined,undefined,7]);
    assert.equal(JSON.stringify(undo.records[0]),JSON.stringify(d.history[1]));
    assert.equal(JSON.parse(undo.machines[0].references)[0][1].historyType,'singleMaintenance');
    const state = JSON.stringify(d);
    store.normalizeData();
    assert.equal(JSON.stringify(d),state);
});

test('cancelling a historical one-off removes the chosen day from overlapping weekly segments only', () => {
    const due = '2026-11-15';
    const single = { startDate:due, fromDate:due, untilDate:'2026-11-16', periodDays:0 };
    const oldWeekly = { startDate:'2026-11-01', fromDate:'2026-11-01', untilDate:'2026-11-25', periodDays:7 };
    const task = { ...recurring(), scheduleHistory:[single, oldWeekly] };
    const { app } = createApp(task);
    const originalDates = dates(app, task);
    assert.equal(app.isOneOffOccurrence(task, due), true);
    app.removeOneOffScheduleDate(task, due);
    assert.deepEqual(dates(app, task), originalDates.filter(date => date !== due));
    assert.equal(task.startDate, '2026-11-01');
    assert.equal(app.getNextTaskScheduledDate(task, due), '2026-11-22');
});

test('removing a historical one-off keeps an undated replacement plan', () => {
    const due = '2026-11-05';
    const task = { ...recurring(), startDate:'', scheduleHistory:[{startDate:due, fromDate:due, untilDate:'2026-11-10', periodDays:0}] };
    const { app } = createApp(task);
    app.removeOneOffScheduleDate(task, due);
    assert.deepEqual(dates(app,task), []);
    assert.equal(task.startDate, '');
    assert.equal(task.periodDays, 7);
});

test('editing a completed one-off keeps a late legacy report on its original planned date', () => {
    const task = { id:'once', machineId:'machine-1', content:'単発点検', startDate:'2026-11-10', periodDays:0 };
    const report = { id:'history', taskId:'once', machineId:'machine-1', date:'2026-11-12' };
    const { app } = createApp(task, [report]);
    app.updateTaskScheduleFromEditor(task, '2026-11-22', 0);
    assert.equal(report.scheduledDate, '2026-11-10');
    assert.equal(app.isScheduledTaskOccurrenceDone(task, '2026-11-10'), true);
    assert.equal(app.isScheduledTaskOccurrenceDone(task, '2026-11-22'), false);
    app.updateTaskScheduleFromEditor(task, '2026-11-24', 0);
    assert.deepEqual(dates(app, task), ['2026-11-10','2026-11-24']);
    assert.equal(app.getScheduledTasksForDate('2026-11-24').length, 1);
});

test('one-off move and legacy recurring data remain compatible', async () => {
    const oneOff = { id: 'one-off', machineId: 'machine-1', content: '単発', startDate: '2026-11-01', periodDays: 0 };
    const { app } = createApp(oneOff);
    await app.handleTaskDrop(oneOff.id, '2026-11-01', '2026-11-11');
    assert.equal(oneOff.startDate, '2026-11-11');
    assert.equal(oneOff.scheduleHistory, undefined);
    assert.deepEqual(Array.from(app.getTaskScheduledDatesBetween(oneOff, '2026-11-01', '2026-11-30')), ['2026-11-11']);
    const oldTask = recurring();
    assert.deepEqual(Array.from(app.getTaskScheduledDatesBetween(oldTask, '2026-11-01', '2026-11-15')), [
        '2026-11-01', '2026-11-08', '2026-11-15'
    ]);
});

test('telop and cached calendar access use the moved schedule', async () => {
    const task = recurring();
    const { app, store, elements } = createApp(task);
    await app.handleTaskDrop(task.id, '2026-11-15', '2026-11-17');
    store.activeData.history.push(
        { taskId: task.id, date: '2026-11-01' },
        { taskId: task.id, date: '2026-11-08', scheduledDate: '2026-11-08' }
    );
    const telop = { innerHTML: '' };
    elements.set('cal-telop-text', telop);
    elements.set('cal-telop-container', { classList: { add() {}, remove() {} } });
    app.updateTelop();
    assert.match(telop.innerHTML, /未完了の定期メンテナンスはありません/);

    const scheduled = [task];
    app._calendarRenderCache = {
        historyByDate: new Map([['2026-11-01', [
            { taskId: task.id, date: '2026-11-01' },
            { date: '2026-11-01', isManualGuide: true }
        ]]]),
        scheduledByDate: new Map([['2026-11-17', scheduled]]),
        completionByTaskDate: new Set([JSON.stringify([task.id, '2026-11-08'])]),
        legacyCompletionByTask: new Set()
    };
    assert.equal(app.getScheduledTasksForDate('2026-11-17'), scheduled);
    assert.equal(app.getHistoryForDate('2026-11-01').length, 1);
    assert.equal(app.isScheduledTaskOccurrenceDone(task, '2026-11-08'), true);
});

test('monthly stats use indexed history and scheduled dates', () => {
    const task = recurring();
    const { app, store, elements } = createApp(task);
    app.currentDate = new Date(2026, 10, 1);
    const scheduledByDate = new Map();
    for (let day = 1; day <= 30; day++) scheduledByDate.set(`2026-11-${String(day).padStart(2, '0')}`, []);
    scheduledByDate.set('2026-11-17', [task]);
    app._calendarRenderCache = {
        historyByDate: new Map([['2026-11-08', [
            { taskId: task.id, date: '2026-11-08' },
            { date: '2026-11-08', isDokatei: true, workTime: '30' }
        ]]]),
        scheduledByDate
    };
    store.activeData.history = new Proxy([], {
        get(target, property) {
            if (property === 'filter') throw new Error('The full history must not be rescanned');
            return Reflect.get(target, property);
        }
    });
    for (const id of ['remaining', 'done', 'sudden-count', 'dokatei-count', 'dokatei-time']) {
        elements.set(`cal-stat-${id}`, { textContent: '' });
    }
    app.updateCalendarStats();
    assert.equal(elements.get('cal-stat-remaining').textContent, 1);
    assert.equal(elements.get('cal-stat-done').textContent, 1);
    assert.equal(elements.get('cal-stat-sudden-count').textContent, 1);
    assert.equal(elements.get('cal-stat-dokatei-count').textContent, 1);
    assert.equal(elements.get('cal-stat-dokatei-time').textContent, 30);
});
