'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const storeSource = fs.readFileSync(path.join(__dirname, '..', 'store.js'), 'utf8').split('// Global instance')[0];
const MaintenanceStore = vm.runInNewContext(storeSource + '\nMaintenanceStore');

function runtime() {
    class MaintenanceApp {}
    const data = { machines: [{ id: 'm1', name: '機械A', model: 'A', category: '包装', lineNo: '1' }, { id: 'm2', name: '機械B', model: 'B', lineNo: '2' }], history: [], tasks: [], localTodos: [], shiftNotebooks: {}, localTodoWorkers: [{id:'w1',name:'田中'}] };
    const store = Object.assign(Object.create(MaintenanceStore.prototype), { data: { currentDepartmentId: 'test', deptData: { test: data } }, getMachines: () => data.machines,
        getTasks: id => data.tasks.filter(t => t.machineId === id && !t.deleted), isMaintenanceTaskArchived: () => false,
        isGuideArchived: id => (data.archivedGuides || []).includes(id), isTaskArchived: () => false, isWorkerArchived: name => name === '旧担当', getHistory: () => data.history });
    const context = vm.createContext({ MaintenanceApp, MaintenanceStore, store, console });
    for (const file of ['app-history.js','app-csv.js','app-calendar-support.js','app-equipment-workspace.js','app-analysis-dashboard.js','app-worktime.js','app-worktime-evidence.js']) vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'), context);
    const app = new MaintenanceApp(); app.getLocalDateString = () => '2026-11-15'; app.getKanbanTodoWorkerName = id => data.localTodoWorkers.find(w => w.id === id)?.name || '全員'; app.getShiftNotebookLabel = () => ({});
    return { app, data, store };
}
test('equipment workspace excludes guides from work totals and finds the next uncompleted cycle', () => {
    const { app, data } = runtime();
    data.tasks.push({ id:'t1',machineId:'m1',startDate:'2026-11-15',periodDays:7 });
    data.history.push({id:'h1',machineId:'m1',taskId:'t1',date:'2026-11-15',scheduledDate:'2026-11-15',workTime:30,replacedParts:[{name:'ベルト',model:'A',count:2}]}, {id:'guide',machineId:'m1',isManualGuide:true,guide:'手順',workTime:999}, {id:'other',machineId:'m2',workTime:300});
    const result = app.getEquipmentWorkspace('m1');
    assert.equal(result.minutes,30); assert.equal(result.history.length,1); assert.equal(result.guides.length,1); assert.equal(result.parts[0].count,2); assert.equal(result.upcoming[0].date,'2026-11-22');
});
test('today filters match explicit assignees, everyone requests, line and unset values', () => {
    const { app } = runtime();
    Object.assign(app.getTodayWorkspaceFilters(), {line:'1',worker:'田中'});
    assert.equal(app.matchesTodayWorkspaceFilter({machineId:'m1',workers:['田中']}), true);
    assert.equal(app.matchesTodayWorkspaceFilter({machineId:'m1',assignedTo:['all']}), true);
    assert.equal(app.matchesTodayWorkspaceFilter({machineId:'m2',assignedTo:['w1']}), false);
    assert.equal(app.matchesTodayWorkspaceFilter({machineId:'m1'}), false);
    Object.assign(app.getTodayWorkspaceFilters(), {line:'__unset__',worker:'__unset__'});
    assert.equal(app.matchesTodayWorkspaceFilter({}), true);
});
test('evidence totals reconcile multiple workers, archived workers, empty time and filtered groups', () => {
    const { app, data } = runtime();
    const h = [{id:'a',machineId:'m1',workers:['田中','鈴木'],workTime:30}, {id:'b',machineId:'m1',workers:[],workTime:10}, {id:'c',machineId:'m1',workers:['田中'],workTime:''}, {id:'d',machineId:'m1',workers:['旧担当'],workTime:5}];
    let result = app.getWorkTimeEvidence(h,[{name:'田中'},{name:'鈴木'},{name:'旧作業者合計',isArchived:true}],'worker',data.machines);
    assert.equal(result.total,65); assert.equal(result.excludedWorkers.length,1); assert.equal(result.unknownTimes.length,1); assert.equal(result.contributions.get(h[0]),60);
    result = app.getWorkTimeEvidence(h,[{name:'田中'}],'worker',data.machines);
    assert.equal(result.total,30); assert.equal(result.rows.length,2);
    result = app.getWorkTimeEvidence(h,[{name:'包装'}],'category',data.machines);
    assert.equal(result.total,45); assert.equal(result.rows.length,4);
});
test('50,000 records with 500 machines retain correct totals within the performance budget', () => {
    const { app, data } = runtime();
    data.machines = Array.from({length:500},(_,i)=>({id:'m'+i,name:'機械'+i,model:'型式'+i,lineNo:String(i%10),category:'包装'}));
    data.history = Array.from({length:50000},(_,i)=>({id:'h'+i,machineId:'m'+(i%500),date:'2026-11-15',workers:['田中','鈴木'],workTime:30,replacedParts:[{name:'部品',count:1}]}));
    const start = performance.now();
    const card = app.getEquipmentWorkspace('m1');
    const evidence = app.getWorkTimeEvidence(data.history,[{name:'田中'},{name:'鈴木'}],'worker',data.machines);
    assert.equal(card.history.length,100); assert.equal(card.minutes,3000); assert.equal(evidence.total,3000000);
    assert.ok(performance.now()-start < 5000, '50k data derivation exceeds 5 seconds');
});

test('duplicate workers, invalid times and guide-only entries cannot inflate or subtract from totals', () => {
    const { app, data } = runtime();
    const records = [
        { id:'duplicate', machineId:'m1', workTime:30, workers:['田中', ' 田中 ', '鈴木'] },
        ...[-10, '30minutes', '', 'Infinity', null].map((workTime,i)=>({id:'bad'+i,machineId:'m1',workTime,workers:['田中']})),
        { id:'zero',machineId:'m1',workTime:0,workers:['田中'] },
        { id:'guide',machineId:'m1',isManualGuide:true,workTime:999,workers:['田中'] },
        { id:'actual-with-guide',machineId:'m1',guide:'手順',workTime:15,workers:['鈴木'] }
    ];
    const original = JSON.stringify(records);
    const evidence = app.getWorkTimeEvidence(records,[{name:'田中'},{name:'鈴木'}],'worker',data.machines);
    assert.equal(evidence.total,75); assert.equal(evidence.count,9);
    assert.equal(evidence.duplicateWorkers.length,1); assert.equal(evidence.unknownTimes.length,5); assert.equal(evidence.guideOnly.length,1);
    assert.equal(app.getWorkTimeMinutes(records),45);
    assert.equal(records.reduce((n,h)=>n+app.getWorkTimeContribution(h,'worker','田中'),0),30);
    assert.equal(records.reduce((n,h)=>n+app.getWorkTimeContribution(h,'category'),0),45);
    data.history=records;
    const unknown = app.getEquipmentWorkspace('m1');
    assert.equal(unknown.minutes,0);
    assert.equal(unknown.timeRecords.undated.length,8);
    // Keep the duplicate/time case independent of the date eligibility rule.
    data.history=records.map(record=>({...record,date:'2026-11-15'}));
    assert.equal(app.getEquipmentWorkspace('m1').minutes,45);
    assert.equal(app.getEquipmentWorkspace('m1').unknownTime,5);
    assert.equal(JSON.stringify(records), original, 'derivation must not edit legacy records');
});

test('equipment overdue dates use scheduled completion dates, legacy one-off completion and schedule history', () => {
    const { app, data } = runtime();
    data.tasks = [
        {id:'cycle',machineId:'m1',startDate:'2026-11-01',periodDays:7},
        {id:'single',machineId:'m1',startDate:'2026-11-02',periodDays:0},
        {id:'changed',machineId:'m1',startDate:'2026-11-13',periodDays:7,scheduleEffectiveDate:'2026-11-10',scheduleHistory:[{startDate:'2026-11-03',fromDate:'2026-11-03',untilDate:'2026-11-10',periodDays:7}]}
    ];
    data.history = [
        {machineId:'m1',taskId:'cycle',date:'2026-11-09',scheduledDate:'2026-11-08',workTime:10},
        {machineId:'m1',taskId:'single',date:'2026-11-04',workTime:10}
    ];
    const chart=app.getEquipmentWorkspace('m1');
    assert.deepEqual(Array.from(chart.overdue,x=>x.task.id+':'+x.date),['cycle:2026-11-01','changed:2026-11-03','changed:2026-11-13']);
    assert.deepEqual(Array.from(chart.upcoming,x=>x.date),['2026-11-15','2026-11-20']);
});

test('today filters recover from an older preset with null state', () => {
    const { app, store } = runtime();
    app._todayWorkspaceDepartment=store.data.currentDepartmentId; app.todayWorkspaceFilters=null;
    assert.equal(app.getTodayWorkspaceFilters().line,'all');
    assert.equal(app.matchesTodayWorkspaceFilter({machineId:'m1'}),true);
});

test('equipment totals separate unverifiable days, retain drill-down and include today once', () => {
    const { app,data }=runtime();
    data.history=['2026-11-14','2026-11-15','2026-11-16','2026-02-30',''].map((date,i)=>({date,id:i,machineId:'m1',workTime:10+i}));
    const result=app.getEquipmentWorkspace('m1');
    assert.equal(result.minutes,21);
    assert.equal(result.history.length,5);
    assert.equal(result.timeRecords.future.length,1);
    assert.equal(result.timeRecords.undated.length,2);
    assert.equal(result.timeRecords.actual.length,2);
});

test('two adjacent local 30-day periods include leap day, cross years, and have no shared or missing days', () => {
    const { app }=runtime();
    for (const today of ['2024-03-01','2026-01-02','2026-12-29']) {
        const days=Array.from({length:61},(_,i)=>new Date(Date.parse(today)-86400000*i).toISOString().slice(0,10));
        const [a,b]=app.rolling30DayRange('last_30_days',today);
        const [c,d]=app.rolling30DayRange('prev_30_days',today);
        assert.deepEqual([a,b,c,d],[days[29],days[0],days[59],days[30]]);
    }
    const now = new Date();
    const records = Array.from({length:61},(_,i)=>{
        const date = new Date(now.getFullYear(),now.getMonth(),now.getDate()-i);
        return {date:MaintenanceStore.toLocalDateString(date)};
    });
    for(const [period,start] of [['last_30_days',0],['prev_30_days',30]]) {
        assert.deepEqual(app.filterHistoryByPeriod(records,period),records.slice(start,start+30));
    }
});

test('Workspace 185: each split in grams reconciles to its priced order for open, closed and corrected receipts', () => {
    const M=MaintenanceStore;
    for (const price of [0,0.005,0.335,1.5,19.9,1492]) {
        const order={name:'試験',unit:'g',quantity:1001,received:991,...M.orderPricing(price,1001)};
        const receipts=[{date:'2026-02-28',quantity:499,correctedQuantity:491},
            {date:'2026-01-01',quantity:498},{date:'2026-01-05',quantity:2}];
        const a=M.receiptSpend([order],()=>receipts);
        const jan=M.orderPricing(price,500).orderAmount, total=M.orderPricing(price,991).orderAmount;
        assert.equal(a.received,BigInt(total));
        assert.equal(a.months.length,2);
        assert.equal(a.months[1].amount,BigInt(jan));
        assert.equal(a.months[0].amount,BigInt(total-jan));
        assert.equal(a.received+a.pending,BigInt(order.orderAmount));
        const c=M.receiptSpend([{...order,cancelledOn:'2026-03-01'}],()=>receipts);
        assert.equal(c.pending,0n);assert.equal(c.pendingCount,0);assert.equal(c.received,a.received);
        const full=M.receiptSpend([{...order,received:order.quantity}],()=>receipts.concat({date:'2026-03-02',quantity:10}));
        assert.equal(full.pending,0n);assert.equal(full.received,BigInt(order.orderAmount));
    }
});

test('Workspace 185: unknown dates and prices stay identifiable and cannot duplicate or inflate monthly amounts',()=>{
    const M=MaintenanceStore;
    const sample={quantity:5,received:3,...M.orderPricing(100,5)};
    const rows=[sample,{quantity:5,received:2},{quantity:5,received:0,cancelledOn:'2026-01-01'}];
    const spend=M.receiptSpend(rows,o=>o===sample?[{date:'2026-03-15',quantity:1}]:[]);
    assert.deepEqual([spend.received,spend.missingReceived,spend.pending,spend.missingPending],[300n,1,200n,1]);
    assert.deepEqual(Array.from(spend.months,b=>[b.month,b.amount,b.unknown]),[['2026-03',100n,0],['',200n,1]]);
    const conflict=M.receiptSpend([sample],()=>[{date:'2026-03-01',quantity:5}]);
    assert.equal(conflict.months[0].month,'');assert.equal(conflict.months[0].amount,300n);
});

test('Workspace 185: historical grades accept daily data and retain ordered actions after same-day updates',()=>{
    const M=MaintenanceStore,d={};
    M.recordSkillEvaluation(d,'社員','a','△','2026-03-01');
    M.recordSkillEvaluation(d,'社員','b','○','2026-03-01',{before:'',action:'restore'});
    M.recordSkillEvaluation(d,'社員','a','○','2026-03-01',{before:'△',action:'rate'});
    M.recordSkillEvaluation(d,'社員','a','△','2026-03-01',{before:'○',action:'undo'});
    assert.equal(d.skillEvaluationHistory.length,2);
    const item=d.skillEvaluationHistory.at(-1);
    assert.deepEqual(Array.from(item.ratingEdits,e=>[e.action,e.before,e.after]),[['rate','△','○'],['undo','○','△']]);
    assert.ok(M.isSkillEvaluationChange(item));
    assert.ok(!M.isSkillEvaluationChange({...item,ratingEdits:[{...item.ratingEdits[0],at:'invalid'}]}));
});

test('Workspace 188: receipt evidence respects leap days, same-day arrivals, cancelled balances, corrections and reschedules',()=>{
    const order={date:'2024-02-28',dueDate:'2024-03-01',quantity:10,received:7,cancelledOn:'2024-03-10',deliveryHistory:[{}]};
    const receipts=[
        {date:'2024-03-02',quantity:5,correctedQuantity:1,scheduledDueDate:'2024-03-01'},
        {date:'2024-02-29',quantity:1,scheduledDueDate:''},
        {date:'2024-02-28',quantity:1,scheduledDueDate:'2024-02-28'},
        {date:'2024-03-01',quantity:1},
        {date:'2024-03-03',quantity:3,correctedQuantity:0},
        {date:'2024-02-31',quantity:1},
        {date:'2099-01-01',quantity:1}
    ];
    const rows = MaintenanceStore.datedPartReceipts(order,()=>receipts,'2026-11-15');
    assert.deepEqual(Array.from(rows,r=>[r.day,r.quantity,r.leadDays,r.lateDays]),[
        ['2024-02-28',1,0,0],['2024-02-29',1,1,null],['2024-03-01',1,2,null],['2024-03-02',1,3,1]]);
    assert.equal(MaintenanceStore.datedPartReceipts({...order,received:2},()=>receipts).length,0);
    assert.equal(receipts[0].quantity,5);
});

test('Workspace 188: only unambiguous old receipts inherit an original due date and unrelated ledger rows cannot count',()=>{
    const {store,data}=runtime();
    const order={id:'o',name:'調整ネジ',model:'B',unit:'個',date:'2024-03-01',dueDate:'2024-03-04',received:3,quantity:5};
    const move={source:'part-order',sourceId:'o',partName:order.name,partModel:order.model,unit:order.unit,
        quantity:3,occurredAt:'2024-03-05',type:'in'};
    data.partStockMovements=[move,{...move,stockCondition:'used'},{...move,unit:'g'},{...move,partModel:'Z'},
        {...move,detachedPart:true},{...move,type:'out'},{...move,source:'part-order-correction'},{...move,sourceId:'other'}];
    const receipts=store.getPartReceiptIndex();
    const actual=changes=>MaintenanceStore.datedPartReceipts({...order,...changes},receipts,'2024-04-01');
    assert.equal(actual({}).length,1);
    assert.equal(actual({})[0].lateDays,1);
    for (const changes of [{deliveryHistory:[{}]},{deliveryPlan:[{dueDate:'2024-03-04',quantity:2}]},{date:'2024-03-06'}])
        assert.equal(actual(changes)[0].lateDays,null);
    assert.equal(actual({date:'2024-03-06'})[0].leadDays,null);
});

test('Workspace 188: seven-day risk includes a pre-delivery gap, counts usable arrivals once and excludes later gaps',()=>{
    const {app}=runtime(), usage={unit:'個',dailyRate:2};
    const lot=(day,quantity)=>({quantity,unit:'個',dueDate:'2026-11-'+day,received:0});
    const calc=(stock,...orders)=>app.partStockOutlook(stock,usage,orders,'2026-11-15');
    const onTime=calc(6,lot(18,12)), soon=calc(6,lot(18,8),lot(23,3)), later=calc(16,lot(24,4));
    assert.deepEqual([onTime.week,onTime.risk,onTime.coverage],[false,'',9]);
    assert.deepEqual([soon.week,soon.runsOut,soon.shortage,soon.risk],[true,'2026-11-22',2,'2026-11-23']);
    assert.deepEqual([later.week,later.runsOut,later.risk],[false,'2026-11-23','2026-11-24']);
    assert.equal(calc(3,{...lot(15,100),unit:'kg'}).week,true);
});

test('Workspace 189: compare original and rescheduled deliveries per receipt without guessing pooled lots',()=>{
    const order={id:'order',date:'2024-02-01',quantity:10,received:7,dueDate:'2024-03-10'};
    const plan=(dueDate,quantity=10)=>({dueDate,quantity});
    const first='2024-02-28',second='2024-03-02',last='2024-03-05',day='2024-03-03';
    const change=(from,to,n)=>({from,to,changedAt:'2024-02-'+n+'T03:00:00Z'});
    const check=(history,due=last,at='2024-03-04T03:00:00Z')=>{
        const move={scheduledDueDate:due,occurredAt:at};
        const r=MaintenanceStore.receiptScheduleComparison({...order,deliveryHistory:history},move,day,due);
        return [r.initialDueDate,r.initialLateDays,r.postponements?.length??null];
    };
    const one=change([plan(first)],[plan(second)],10);
    const two=change([plan(second,8)],[plan(last,8)],15);
    assert.deepEqual(check([one,two]),[first,4,2]);
    assert.deepEqual(check([one,two],second,'2024-02-13T00:00:00Z'),[first,4,1]);
    assert.deepEqual(check([],second),[second,1,0]);
    assert.deepEqual(check([change([plan(last)],[plan(second)],11)],second),[last,0,0]);
    assert.deepEqual(check([change([plan(first)],[plan(second,6),plan(last,4)],13)]),[first,4,1]);
    assert.deepEqual(check([change([plan(first,4),plan(second,6)],[plan(last)],12)]),['',null,null]);
    assert.deepEqual(check([change([plan(first,4),plan(second,6)],[plan(last,4),plan(second,6)],12)],second),[second,1,0]);
    assert.deepEqual(check([change([plan('')],[plan(last)],10)]),['',null,null]);
    assert.deepEqual(check([{}]),['',null,null]);
    assert.deepEqual(check([],''),['',null,null]);
});
