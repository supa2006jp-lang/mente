const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function makeElement() {
    const classes = new Set();
    const element = {
        children: [],
        classList: {
            add(...names) { names.forEach(name => classes.add(name)); },
            remove(...names) { names.forEach(name => classes.delete(name)); },
            contains(name) { return classes.has(name); },
            toggle(name, force) { if (force) classes.add(name); else classes.delete(name); }
        },
        appendChild(child) { this.children.push(child); return child; },
        addEventListener() {},
        setAttribute(key, value) { (this.attributes ||= {})[key] = String(value); },
        getAttribute(key) { return this.attributes?.[key] ?? null; },
        closest() { return null; },
        querySelector(selector) { return selector === '.events-container' ? this.events : makeElement(); },
        querySelectorAll() { return []; },
        set className(value) { this._className = value; classes.clear(); String(value).split(/\s+/).filter(Boolean).forEach(name => classes.add(name)); },
        get className() { return this._className || ''; }
    };
    element.events = { children: [], classList: { add() {} }, appendChild(child) { this.children.push(child); return child; } };
    return element;
}

function makeApp(task) {
    class MaintenanceApp {
        static isModelBlank(value) { return !value; }
        static toHalfWidthLower(value) { return String(value).toLowerCase(); }
    }
    const calendarDays = makeElement();
    const modalContent = { innerHTML: '' };
    const stats = new Map();
    const document = {
        createElement() { return makeElement(); },
        getElementById(id) {
            if (id === 'calendar-days') return calendarDays;
            if (id === 'modal-content') return modalContent;
            if (id.startsWith('cal-stat-')) {
                if (!stats.has(id)) stats.set(id, makeElement());
                return stats.get(id);
            }
            return null;
        },
        querySelector() { return null; }
    };
    const store = {
        activeData: { tasks: [task], history: [], memos: {} },
        getMachines() { return [{ id: 'machine-1', model: 'A', name: '機械' }]; },
        isMaintenanceTaskArchived() { return false; }
    };
    const context = vm.createContext({ MaintenanceApp, document, store, Date, console });
    for (const name of ['app-history.js', 'app-calendar.js', 'app-calendar-support.js', 'app-calendar-details.js']) {
        vm.runInContext(fs.readFileSync(path.join(__dirname, '..', name), 'utf8'), context, { filename: name });
    }
    const app = new MaintenanceApp();
    app.currentDate = new Date(2026, 10, 1);
    app.getCalendarBackgroundMode = () => 'anime';
    app.getLineStampLabel = () => '';
    app.escapeHtml = value => String(value);
    app.escapeJs = value => String(value).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    app.getLocalDateString = () => '2026-11-16';
    app.getLineLabel = line => line + '号ライン';
    return { app, calendarDays, modalContent, store };
}

test('calendar badges block dragging historical dates while retaining completion click', () => {
    const task = { id: 'cycle', machineId: 'machine-1', content: '点検', startDate: '2026-11-17', periodDays: 7,
        scheduleEffectiveDate: '2026-11-17',
        scheduleHistory: [{ startDate: '2026-11-01', periodDays: 7, fromDate: '2026-11-01', untilDate: '2026-11-15' }] };
    const { app, calendarDays } = makeApp(task);
    app.renderCalendar();
    const badgeOn = day => calendarDays.children[day - 1].events.children.find(child => child.classList.contains('event-badge'));
    const oldBadge = badgeOn(8);
    const currentBadge = badgeOn(17);
    assert.equal(oldBadge.draggable, false);
    assert.match(oldBadge.title, /過去の周期の予定は移動できません/);
    assert.equal(typeof oldBadge.onclick, 'function');
    assert.equal(currentBadge.draggable, true);
    assert.equal(typeof currentBadge.ondragstart, 'function');
});

test('calendar and compact view classify old one-off dates by their original segment', () => {
    const task = { id: 'type-change', machineId: 'machine-1', content: '点検', startDate: '2026-11-20', periodDays: 7,
        scheduleEffectiveDate: '2026-11-16',
        scheduleHistory: [{ startDate: '2026-11-01', periodDays: 0, fromDate: '2026-11-01', untilDate: '2026-11-16' }] };
    const { app, calendarDays } = makeApp(task);
    app.renderCalendar();
    const badgeOn = day => calendarDays.children[day - 1].events.children.find(child => child.classList.contains('event-badge'));
    assert.equal(badgeOn(1).classList.contains('one-off-planned'), true);
    assert.equal(badgeOn(20).classList.contains('one-off-planned'), false);

    const oldChips = makeElement();
    const newChips = makeElement();
    const today = new Date(2026, 10, 16);
    app.renderCompactCalendarItems(oldChips, '2026-11-01', [], [task], '', new Date(2026, 10, 1), today);
    app.renderCompactCalendarItems(newChips, '2026-11-20', [], [task], '', new Date(2026, 10, 20), today);
    assert.equal(oldChips.children.some(chip => chip.classList.contains('one-off-planned')), true);
    assert.equal(newChips.children.some(chip => chip.classList.contains('planned')), true);
});

test('calendar detail actions render as keyboard-activatable buttons', () => {
    const task = { id: 'planned', machineId: 'machine-1', content: '予定', periodDays: 7 };
    const history = { id: 'history-1', machineId: 'machine-1', content: '完了記録', workers: [] };
    const { app, modalContent } = makeApp(task);
    app.getHistoryForDate = () => [history];
    app.getScheduledTasksForDate = () => [task];
    app.matchesCalendarLineFilter = () => true;
    app.getHistoryDisplayText = item => item.content;
    app.getScheduledTaskOccurrencePeriodDays = () => 7;
    app.openModal = (_type, _title, render) => render();

    app.openCalendarDayDetails('2026-11-16');
    assert.equal((modalContent.innerHTML.match(/<button type="button" class="compact-detail-card /g) || []).length, 2);
    assert.equal((modalContent.innerHTML.match(/<\/button>/g) || []).length, 2);
    assert.doesNotMatch(modalContent.innerHTML, /<div class="compact-detail-card [^"]+" onclick=/);

    app.openCompactCalendarDetails('2026-11-16', 'sudden');
    assert.match(modalContent.innerHTML, /<button type="button" class="compact-detail-card sudden"/);
    app.openCompactCalendarDetails('2026-11-16', 'planned');
    assert.match(modalContent.innerHTML, /<button type="button" class="compact-detail-card planned"/);
});

test('calendar overflow counts real records and written memos, never the empty memo control or delivery badge', () => {
    const {app} = makeApp({id:'t',machineId:'machine-1'});
    const fake = cls => ({ classList:{contains:name=>cls.split(' ').includes(name),add(){}} });
    for (const state of ['empty-memo','has-memo']) {
        const list = ['event-badge','event-badge','calendar-delivery','calendar-day-memo '+state];
        if (state === 'empty-memo') list.unshift('event-badge');
        const items = list.map(fake);
        app.applyCalendarDayOverflow({children:items, appendChild:()=>assert.fail('unexpected overflow')}, '2026-11-20');
    }
});

test('calendar overdue dates use the selected line, a recording-time override and the original scheduled dates', () => {
    const task = {id:'t',machineId:'machine-1',lineNo:'2',content:'周期確認',startDate:'2026-11-01',periodDays:7};
    const {app} = makeApp(task);
    const dates = () => app.getCalendarOverdueGroups(app.buildCalendarRenderCache()).flatMap(group=>group.dates);
    app.calLineFilter='1';
    assert.equal(dates().length,0);
    app.calLineFilter='2';
    assert.deepEqual(Array.from(dates()),['2026-11-01','2026-11-08','2026-11-15']);
    app.calLineFilter='all';
    assert.equal(dates().length,3);
    task.scheduleCancelled=true;
    assert.equal(dates().length,0);
});

test('calendar line checks keep snapshots and tolerate padded spreadsheet values', () => {
    const {app} = makeApp({id:'t',machineId:'machine-1'});
    app.calLineFilter='2';
    assert.equal(app.matchesCalendarLineFilter({lineNo:' 2 '},{lineNo:'1'}),true);
    assert.equal(app.matchesCalendarLineFilter({lineNo:1},{lineNo:'2'}),false);
    assert.equal(app.matchesCalendarLineFilter({lineNo:'   '},{lineNo:' 2 '}),true);
    app.calLineFilter='all';
    assert.equal(app.matchesCalendarLineFilter({}),true);
});

test('agenda includes open days once, separates recorded lines and ignores guides, cancelled work and blank notes', () => {
    const {app,store} = makeApp({id:'p',machineId:'machine-1',lineNo:'2',startDate:'2026-11-02',periodDays:7,content:'給油'});
    store.activeData.tasks.push({id:'c',machineId:'machine-1',lineNo:'2',startDate:'2026-11-04',periodDays:0,scheduleCancelled:true});
    store.activeData.history = [
        {id:'done',machineId:'machine-1',taskId:'p',lineNo:'2',date:'2026-11-11',scheduledDate:'2026-11-09',taskContent:'給油'},
        {id:'old',machineId:'machine-1',lineNo:' 5 ',date:'2026-11-02',errorContent:'旧ライン'},
        {id:'guide',lineNo:'2',isManualGuide:true,date:'2026-11-28'}
    ];
    store.activeData.memos = {'2026-11-01':'　 ','2026-11-02':'引き継ぎ'};
    const before = JSON.stringify(store.activeData);
    const items = () => Array.from(app.getCalendarAgendaDays(2026,10), d => [d.date,Array.from(d.entries,e=>e.kind)]);
    app.calLineFilter = '2';
    assert.deepEqual(items(),[['2026-11-02',['plan','memo']],['2026-11-11',['history']],['2026-11-16',['plan']],['2026-11-23',['plan']],['2026-11-30',['plan']]]);
    const plans = app.getCalendarAgendaDays(2026,10).flatMap(d=>d.entries).filter(e=>e.kind==='plan');
    assert.deepEqual(Array.from(plans,p=>p.late),[true,false,false,false]);
    app.calLineFilter = '5';
    assert.deepEqual(items(),[['2026-11-02',['history','memo']]]);
    assert.equal(JSON.stringify(store.activeData),before);
});

test('date labels, adjacent days and historical equipment lines are unambiguous across years', () => {
    const {app}=makeApp({id:'x'});
    assert.equal(app.calendarDayLabel('2024-02-29'),'2024年2月29日（木）');
    assert.equal(app.getCalendarMemoNeighborInfo('2024-02-29',1).dateStr,'2024-03-01');
    assert.equal(app.getCalendarMemoNeighborInfo('2024-01-01',-1).dateStr,'2023-12-31');
    assert.equal(app.getCalendarMemoNeighborInfo('1000-01-01',-1).dateStr,'');
    assert.equal(app.getCalendarMemoNeighborInfo('9999-12-31',1).dateStr,'');
    const current = {name:'搬送機',model:'CV-2',lineNo:'5'};
    assert.equal(app.calendarEquipmentLabel({lineNo:' 2 '},current),'2号ライン ／ 搬送機 [CV-2]');
    assert.equal(app.calendarEquipmentLabel({lineNo:'　'},current),'5号ライン ／ 搬送機 [CV-2]');
});

test('an outstanding plan stays ahead of finished work and the memo has a date-specific button label', () => {
    const {app,store,calendarDays}=makeApp({id:'a',machineId:'machine-1',startDate:'2026-11-03',periodDays:0,content:'週末点検'});
    store.activeData.history=[1,2,3].map(id=>({id,machineId:'machine-1',date:'2026-11-03',errorContent:'修理'+id}));
    store.activeData.memos={'2026-11-03':'申し送り'};
    app.renderCalendar();
    const items=calendarDays.children[2].events.children;
    assert.equal(items[0].classList.contains('one-off-planned'),true);
    assert.equal(items[0].classList.contains('calendar-day-overflow-hidden'),false);
    assert.equal(items[3].classList.contains('calendar-day-overflow-hidden'),true);
    assert.equal(items.at(-1).textContent,'+2件');
    assert.equal(items[4].getAttribute('aria-label'),'2026年11月3日（火）のメモを編集');
});

test('monthly search compares dates exactly and accepts Japanese input, display numbers and status text', () => {
    const {app} = makeApp({id:'t'});
    const date = '2024-02-19';
    const order = {id:'po-TR-19', name:'ポンプ用パッキン', model:'AB-5', orderedBy:'担当Ａ', supplier:'試験商会', unit:'個'};
    const [part, memo] = app.calendarAgendaEntries(date, [], [{order, remaining:3, overdue:true}], [], '交換予定');
    assert.equal(part.info, '試験商会 ／ 担当Ａ ／ #TR-19');
    for (const text of ['2024/02/19', '２０２４／２／１９', '2/19', '02月19日', '２月１９日', '2024-2-19', '2024年2月19日']) {
        assert.ok(app.calendarAgendaFilter(text)(part, date), text);
    }
    for (const text of ['2/1','2/9','2月1日','2023/2/19','2024/2/190','02月09日']) {
        assert.equal(app.calendarAgendaFilter(text)(part, date), false, text);
    }
    assert.equal(app.calendarAgendaFilter('＃ｔｒ－１９　担当a ３個 納期超過')(part,date),true);
    assert.equal(app.calendarAgendaFilter('2/19 交換')(part,date),false);
    assert.equal(app.calendarAgendaFilter('2/19 交換')(memo,date),true);
    assert.equal(app.calendarAgendaIncludes(part,'late'),true);
    assert.equal(app.calendarAgendaIncludes(memo,'late'),false);
});

test('the overdue view groups only uncompleted work and remaining deliveries before today', () => {
    const {app} = makeApp({id:'t'});
    const get = date => {
        const order = {id:'po-42',name:'シール'};
        const entries = app.calendarAgendaEntries(date, [{id:'t1',content:'給油',startDate:date,periodDays:0}],
            [{order,remaining:1,overdue:date<'2026-01-01'}], [{id:'h',errorContent:'修理',date}], 'メモ', () => null, '2026-01-01');
        return Array.from(entries.filter(entry=>app.calendarAgendaIncludes(entry,'late')),entry=>entry.kind);
    };
    assert.deepEqual(get('2025-12-31'),['plan','delivery']);
    assert.deepEqual(get('2026-01-01'),[]);
    assert.deepEqual(get('2026-01-02'),[]);
});

test('deadline search preserves maintenance scope, order identity, date precision and existing completions', () => {
    const task = { id:'same', machineId:'machine-1', lineNo:'2', content:'送り点検', startDate:'2026-11-01', periodDays:7 };
    const {app,store} = makeApp(task);
    store.activeData.tasks.push({...task, machineId:'machine-2', lineNo:'5', content:'別ライン'});
    store.getMachines = () => [{id:'machine-1',name:'搬送機',model:'CV-12'}, {id:'machine-2',name:'別設備',lineNo:'5'}];
    store.activeData.history.push({taskId:'same',machineId:'machine-1',scheduledDate:'2026-11-08',date:'2026-11-09'});
    const order = {id:'po-PK-7',name:'パッキン',model:'3/4',unit:'個',orderedBy:'担当甲',supplier:'仕入先'};
    app.indexCalendarDeliveries = () => new Map(['2026-10-28','2026-11-10','2026-11-16'].map(dueDate =>
        [dueDate,[{order,dueDate,remaining:3,overdue:dueDate<'2026-11-16'}]]));
    app.calLineFilter='2';
    const rows=app.getCalendarOverdueRows();
    const results = query => {
        const test=app.calendarAgendaFilter(query);
        return Array.from(rows.filter(row=>test(app.calendarOverdueEntry(row),row.date)),row=>row.date);
    };
    assert.deepEqual(results(''), ['2026-10-28','2026-11-01','2026-11-10','2026-11-15']);
    assert.deepEqual(results('ＣＶ－１２　送り　１１／１'), ['2026-11-01']);
    assert.deepEqual(results('仕入先　＃ｐｋ－７　担当甲　３／４'), ['2026-10-28','2026-11-10']);
    assert.deepEqual(results('11/1 担当甲'), []);
    app.calLineFilter='5';
    assert.equal(app.getCalendarOverdueRows().length,5);
    assert.equal(JSON.stringify(order).includes('entry'),false);
});

test('a cross-month move reports affected cycles and completion links before it writes anything', () => {
    const task={id:'weekly',machineId:'machine-1',content:'点検',startDate:'2026-12-01',periodDays:7};
    const {app,store}=makeApp(task);
    const history={id:'r',taskId:task.id,machineId:task.machineId,date:'2026-12-17',scheduledDate:'2026-12-15'};
    store.activeData.history.push(history);
    store.data={currentDepartmentId:'a'};
    const before=JSON.stringify(store.activeData);
    const preview=target=>app.calendarMoveProposal(task,'2026-12-08',target);
    for(const bad of ['2026-12-08','2026-12-01','2026-12-15','2027-02-29','9999-12-31','']) assert.ok(preview(bad).error,bad);
    const proposal=preview('2027-01-01');
    assert.match(proposal.confirmText,/2026-12-08 → 2027-01-01/);
    assert.match(proposal.confirmText,/3回分/);
    assert.match(proposal.confirmText,/2026-12-15 → 2027-01-08/);
    assert.equal(proposal.move.machineId,task.machineId);
    assert.equal(proposal.move.department,'a');
    assert.equal(JSON.stringify(store.activeData),before);
});

test('the date picker rechecks the task before saving, including same id renames and newly completed occurrences', async () => {
    const task={id:'m',machineId:'machine-1',content:'伝動点検',startDate:'2024-02-29',periodDays:0};
    const {app,store}=makeApp(task);
    store.data={currentDepartmentId:'d'};
    app.renderCalendar=()=>{};
    store.runAtomicSaveBatch=async cb=>cb();
    const move=app.calendarMoveProposal(task,task.startDate,'2024-03-01').move;
    store.data.currentDepartmentId='changed';
    assert.ok((await app.saveCalendarTaskMove(move,true)).error);
    store.data.currentDepartmentId='d';
    task.content='別の点検';
    assert.ok((await app.saveCalendarTaskMove(move,true)).error);
    task.content=move.content;
    store.activeData.history.push({taskId:'m',machineId:'machine-1',date:'2024-03-01',scheduledDate:'2024-02-29'});
    assert.ok((await app.saveCalendarTaskMove(move,true)).error);
    assert.equal(task.startDate,'2024-02-29');
    assert.ok(!app._calendarMoveFailure);
});
