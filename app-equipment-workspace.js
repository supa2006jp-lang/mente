(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const node = (tag, text, parent) => { const n = document.createElement(tag); if (text != null) n.textContent = text; parent?.append(n); return n; };
    const button = (parent, text, action) => { const b = node('button', text, parent); b.type = 'button'; b.className = 'secondary-btn'; b.onclick = action; return b; };

    P.getEquipmentWorkspace = function (machineId) {
        const machines = store.getMachines(true);
        const machine = machines.find(m => String(m.id) === String(machineId));
        if (!machine) return null;
        const relatedIds = store.getOtherSameModelMachineIds(machine, machines);
        relatedIds.add(String(machine.id));
        const machineByTask = this.getScheduledTaskOwners();
        const history = [], guides = [];
        const byTask = new Map();
        let minutes = 0, unknownTime = 0;
        for (const record of store.activeData.history || []) {
            const owner = record.machineId == null || record.machineId === ''
                ? machineByTask.get(String(record.taskId ?? '')) : String(record.machineId);
            if (record.guide && !store.isGuideArchived(record.id) && relatedIds.has(owner)) guides.push(record);
            if (record.isManualGuide || owner !== String(machine.id)) continue;
            if (record.taskId != null && record.taskId !== '') {
                const id = String(record.taskId);
                if (!byTask.has(id)) byTask.set(id, []);
                byTask.get(id).push(record);
            }
            history.push(record);
        }
        const newest = (a, b) => String(b.date || '').localeCompare(String(a.date || ''));
        history.sort(newest); guides.sort(newest);
        const today = this.getLocalDateString();
        const yesterday = new Date(this.parseTaskScheduleDate(today) - 86400000).toISOString().slice(0, 10);
        const overdue = [];
        const upcoming = [];
        for (const task of this.getVisibleCalendarTasks(new Map([[String(machine.id), machine]]))) {
            const taskHistory = byTask.get(String(task.id)) || [];
            for (const date of this.getUnfinishedTaskDatesThrough(task, yesterday, taskHistory)) overdue.push({ task, date });
            const date = this.getNextUnfinishedTaskDate(task, today, taskHistory);
            if (date) upcoming.push({ task, date });
        }
        upcoming.sort((a, b) => a.date.localeCompare(b.date));
        overdue.sort((a, b) => a.date.localeCompare(b.date));
        const groups = { actual: [], future: [], undated: [] };
        for (const h of history) {
            const { group } = this.historyDayForTotals(h.date, today);
            groups[group].push(h);
            if (group !== 'actual') continue;
            const facts = this.getWorkTimeRecordFacts(h);
            if (facts.unknownTime) unknownTime++;
            minutes += facts.minutes;
        }
        return { machine, history, guides, parts: this.getEquipmentUsedParts(groups.actual),
            excludedParts: { future: this.getEquipmentUsedParts(groups.future), undated: this.getEquipmentUsedParts(groups.undated) },
            timeRecords: groups, minutes, unknownTime, upcoming, overdue };
    };

    P.getEquipmentUsedParts = function (history) {
        const totals = new Map();
        const identities = new Map();
        for (const record of history) {
            for (const original of record.replacedParts || []) {
                if (!original) continue;
                const part = this.getHistoryPartUsage(original);
                if (part.count <= 0) continue;
                const { name, model, master } = this.getPartUsageIdentity(original, identities);
                const sourceUnit = this.normalizeImportedPartUnit(part.unit);
                const masterUnit = this.normalizeImportedPartUnit(master?.unit || sourceUnit);
                const factor = MaintenanceStore.partUnitFactor(sourceUnit, masterUnit);
                const unit = factor === null ? sourceUnit : masterUnit;
                const count = MaintenanceStore.scalePartMeasurement(part.count, factor ?? 1);
                const key = JSON.stringify([name, model, unit, MaintenanceStore.stockConditionOf(original)]);
                if (!totals.has(key)) totals.set(key, { name: name || '名称未設定', model, unit, ...(original.stockCondition === 'used' && { stockCondition: 'used' }), count: 0, sources: new Map(), records: new Set() });
                const total = totals.get(key);
                total.count = MaintenanceStore.addStockQuantities(total.count, count);
                total.records.add(record);
                const source = { name: original.name || '名称未設定', model: original.model || '' };
                const sourceKey = JSON.stringify([source.name, source.model]);
                if (!total.sources.has(sourceKey)) total.sources.set(sourceKey, { ...source, count: 0 });
                const sourceTotal = total.sources.get(sourceKey);
                sourceTotal.count = MaintenanceStore.addStockQuantities(sourceTotal.count, count);
            }
        }
        return Array.from(totals.values(), total => ({ ...total, sources: [...total.sources.values()] }));
    };

    P.createEquipmentSection = function (root, key, title, count, initiallyOpen = false) {
        const storageKey = 'maintenance-equipment-sections-v1:' + store.data.currentDepartmentId;
        let states = {};
        try { states = JSON.parse(localStorage.getItem(storageKey) || '{}') || {}; } catch (_) {}
        const section = node('section', null, root);
        section.className = 'equipment-section' + (key === 'overdue' ? ' equipment-overdue' : '');
        const details = node('details', null, section); details.dataset.equipmentSection = key;
        details.dataset.itemCount = String(count);
        const summary = node('summary', null, details);
        node('h3', `${title} ${count} 件`, summary);
        details.open = count > 0 && (typeof states[key] === 'boolean' ? states[key] : initiallyOpen);
        if (count > 0) details.addEventListener('toggle', () => {
            try {
                const saved = JSON.parse(localStorage.getItem(storageKey) || '{}') || {};
                saved[key] = details.open; localStorage.setItem(storageKey, JSON.stringify(saved));
            } catch (_) {}
        });
        return node('div', null, details);
    };

    P.groupEquipmentOverdue = function (overdue) {
        const groups = new Map();
        for (const { task, date } of overdue) {
            const key = String(task.id);
            if (!groups.has(key)) groups.set(key, { task, dates: [] });
            groups.get(key).dates.push(date);
        }
        for (const group of groups.values()) group.dates.sort();
        return [...groups.values()].sort((a, b) => a.dates[0].localeCompare(b.dates[0]));
    };

    P.captureEquipmentWorkspaceState = function (root) {
        const overdue = root.querySelector('.equipment-overdue-rows');
        return {
            groupsShown: Number(overdue?.dataset.shown || 50),
            overdueScrollTop: overdue?.scrollTop || 0,
            sections: Object.fromEntries([...root.querySelectorAll('[data-equipment-section]')].map(d => [d.dataset.equipmentSection, d.open])),
            groups: Object.fromEntries([...root.querySelectorAll('.equipment-overdue-group')].map(d => [d.dataset.taskId, { open: d.open, shown: Number(d.dataset.shown || 50) }]))
        };
    };

    P.openEquipmentWorkspace = function (machineId, scrollTop = 0, workspaceState = null) {
        const data = this.getEquipmentWorkspace(machineId);
        if (!data) return this.showToast('対象の機械が見つかりません。', 'warning');
        this.openModal('equipment-workspace', '機械カルテ', () => {
            const root = document.getElementById('modal-content'); root.classList.add('workspace-content');
            root.dataset.equipmentId = machineId;
            node('h2', data.machine.name, root);
            node('p', `${this.getLineLabel(data.machine.lineNo || '')} / ${data.machine.model || '型式未登録'} / ${data.machine.category || '区分未設定'}`, root);
            const stats = node('div', null, root); stats.className = 'workspace-stats';
            button(stats, `対応履歴 ${data.history.length} 件`, () => this.openEquipmentChild(() => this.openEvidenceRecords(data.history, `${data.machine.name} の対応履歴`)));
            button(stats, `作業時間 ${data.minutes.toLocaleString()} 分`, () => this.openEquipmentChild(() => this.openEvidenceRecords(data.timeRecords.actual, `${data.machine.name} の作業時間（本日まで）`)));
            node('p', `作業時間は本日までの ${data.timeRecords.actual.length} 件を対象に、1記録を1回加算します。時間未入力・不正値 ${data.unknownTime} 件。`, root);
            for (const [key, label] of [['future', '未来日'], ['undated', '日付要確認']]) {
                const group = data.timeRecords[key];
                if (!group.length) continue;
                const known = group.map(h => this.getWorkTimeRecordFacts(h)).filter(f => !f.unknownTime);
                const total = known.reduce((n, f) => n + f.minutes, 0);
                const duration = known.length ? `${total.toLocaleString()}分${known.length < group.length ? '（入力済み分）' : ''}` : '時間未入力';
                const name = `${label}・作業時間の対象外 ${group.length}件　${duration}`;
                const open = button(stats, name, () => this.openEquipmentChild(() => this.openEvidenceRecords(group, name)));
                open.classList.add('equipment-time-excluded');
            }
            const overdue = this.createEquipmentSection(root, 'overdue', '期限を過ぎた未完了予定', data.overdue.length, true);
            const overdueRows = node('div', null, overdue); overdueRows.className = 'equipment-overdue-rows';
            const overdueGroups = this.groupEquipmentOverdue(data.overdue);
            let shown = 0;
            const more = button(overdue, '続きを表示', () => appendOverdue());
            const appendOverdue = () => {
                for (const { task, dates } of overdueGroups.slice(shown, shown + 50)) {
                    const group = node('details', null, overdueRows); group.className = 'equipment-overdue-group';
                    group.dataset.taskId = String(task.id);
                    const restored = workspaceState?.groups?.[String(task.id)];
                    group.open = !!restored?.open;
                    const summary = node('summary', null, group);
                    node('strong', task.content || 'メンテナンス', summary);
                    node('span', `未完了 ${dates.length} 回・最も古い期限 ${dates[0]}`, summary);
                    const rows = node('div', null, group);
                    let dateCount = 0;
                    const moreDates = button(group, '続きを表示', () => appendDates());
                    const appendDates = () => {
                        for (const date of dates.slice(dateCount, dateCount + 50)) {
                            const row = node('div', null, rows); row.className = 'workspace-row';
                            const days = Math.round((this.parseTaskScheduleDate(todayForDisplay) - this.parseTaskScheduleDate(date)) / 86400000);
                            node('span', `${date}（${days}日超過）`, row);
                            button(row, '完了を記録', () => this.openEquipmentChild(() => this.openCompletionFormFromList(task.id, date, task.machineId)));
                        }
                        dateCount = Math.min(dateCount + 50, dates.length);
                        group.dataset.shown = String(dateCount);
                        moreDates.hidden = dateCount >= dates.length;
                        moreDates.textContent = `続きを表示（残り ${dates.length - dateCount} 回）`;
                    };
                    appendDates();
                    while (dateCount < Math.min(restored?.shown || 50, dates.length)) appendDates();
                }
                shown = Math.min(shown + 50, overdueGroups.length); more.hidden = shown >= overdueGroups.length;
                overdueRows.dataset.shown = String(shown);
                more.textContent = `続きを表示（残り ${overdueGroups.length - shown} 項目）`;
            };
            const todayForDisplay = this.getLocalDateString(); appendOverdue();
            while (shown < Math.min(workspaceState?.groupsShown || 50, overdueGroups.length)) appendOverdue();
            const next = this.createEquipmentSection(root, 'upcoming', '次回のメンテ予定', data.upcoming.length, true);
            for (const { task, date } of data.upcoming) {
                const row = node('div', null, next); row.className = 'workspace-row';
                node('span', `${date}　${task.content || 'メンテナンス'}`, row);
                button(row, '完了を記録', () => this.openEquipmentChild(() => this.openCompletionFormFromList(task.id, date, task.machineId)));
            }
            const history = this.createEquipmentSection(root, 'history', '最近の対応', data.history.length);
            if (data.history.length) this.appendEvidenceRows(history, data.history.slice(0, 10), { equipment: true });
            const guides = this.createEquipmentSection(root, 'guides', '関連手順書（同じ型式を含む）', data.guides.length);
            for (const record of data.guides.slice(0, 10)) button(guides, `${record.date || ''} ${this.getHistoryDisplayText(record) || '手順書'}`, () => this.openEquipmentChild(() => this.openGuideModal(record.id)));
            if (data.guides.length > 10) button(guides, 'すべての関連手順書', () => this.openEquipmentChild(() => this.openEvidenceRecords(data.guides, '関連手順書', { guides: true })));
            const parts = this.createEquipmentSection(root, 'parts', '使用部品（種類・対応履歴の累計）', data.parts.length);
            const quantity = new Intl.NumberFormat('ja-JP', { maximumSignificantDigits: 15 });
            for (const part of data.parts) {
                const label = `${part.stockCondition === 'used' ? '【中古】' : ''}${part.name} ${part.model}　${quantity.format(part.count)} ${part.unit}`;
                const hasAlias = part.sources.some(source => source.name !== part.name || source.model !== part.model);
                if (hasAlias) {
                    const breakdown = node('details', null, parts);
                    node('summary', label + '（登録名別の内訳）', breakdown);
                    for (const source of part.sources) node('p', `${source.name} ${source.model}　${quantity.format(source.count)} ${part.unit}`, breakdown);
                } else {
                    node('p', label, parts);
                }
            }
            for (const [reason, caption] of [['future', '未来日'], ['undated', '日付要確認']]) {
                const excluded = data.excludedParts[reason];
                if (!excluded.length) continue;
                const evidence = [...new Set(excluded.flatMap(p => [...p.records]))];
                const title = caption + 'の使用部品（累計の対象外）';
                const box = node('div', null, parts.parentElement.parentElement);
                box.className = 'equipment-part-excluded';
                button(box, caption + '・累計の対象外 ' + evidence.length + '件', () =>
                    this.openEquipmentChild(() => this.openEvidenceRecords(evidence, title)));
                node('small', excluded.map(p => (p.stockCondition === 'used' ? '中古 ' : '新品 ') +
                    [p.name,p.model].filter(Boolean).join(' ') + '　' + quantity.format(p.count) + p.unit).join(' ／ '), box);
            }
            for (const section of root.querySelectorAll('[data-equipment-section]')) {
                const restored = workspaceState?.sections?.[section.dataset.equipmentSection];
                if (typeof restored === 'boolean' && Number(section.dataset.itemCount) > 0) section.open = restored;
            }
        });
        document.getElementById('modal-save-btn').hidden = true;
        document.querySelector('#modal-container .modal-footer [onclick="app.requestCloseModal()"]').textContent = '閉じる';
        requestAnimationFrame(() => {
            const root = document.getElementById('modal-content');
            if (root?.dataset.equipmentId === machineId) {
                const overdue = root.querySelector('.equipment-overdue-rows');
                if (overdue) overdue.scrollTop = workspaceState?.overdueScrollTop || 0;
                root.scrollTop = scrollTop;
            }
        });
    };

    P.openEquipmentChild = function (action) {
        const root = document.getElementById('modal-content');
        const context = root?.dataset.equipmentId
            ? { machineId: root.dataset.equipmentId, department: store.data.currentDepartmentId, scrollTop: root.scrollTop, workspaceState: this.captureEquipmentWorkspaceState(root) }
            : this._equipmentReturnContext;
        this._pendingEquipmentReturn = context;
        return action();
    };
    P.prepareEquipmentModal = function () {
        const context = this._pendingEquipmentReturn;
        this._equipmentReturnContext = context?.department === store.data.currentDepartmentId ? context : null;
        this._pendingEquipmentReturn = null;
    };
    P.injectEquipmentReturnButton = function () {
        if (!this._equipmentReturnContext) return;
        const footer = document.querySelector('#modal-container .modal-footer');
        const back = button(footer, '機械カルテへ戻る', () => {
            const context = this._equipmentReturnContext;
            if (!context || !this.requestCloseModal()) return;
            this.restoreEquipmentWorkspace(context);
        });
        back.classList.add('equipment-return-button'); footer.prepend(back);
    };
    P.restoreEquipmentWorkspace = function (context) {
        if (context?.department === store.data.currentDepartmentId) this.openEquipmentWorkspace(context.machineId, context.scrollTop, context.workspaceState);
    };
    P.onEquipmentModalClosed = function (type, saved) {
        const context = this._equipmentReturnContext;
        this._equipmentReturnContext = null; this._pendingEquipmentReturn = null;
        if (context && saved && ['edit-history', 'complete'].includes(type)) {
            setTimeout(() => {
                if (document.getElementById('modal-overlay')?.classList.contains('hidden')) this.restoreEquipmentWorkspace(context);
            }, 0);
        }
    };

    P.appendEvidenceRows = function (parent, records, options = {}) {
        if (!records.length) node('p', '対象の記録はありません。', parent);
        for (const record of records) {
            const row = node('div', null, parent); row.className = 'workspace-row';
            const text = node('div', null, row);
            node('b', `${record.date || '日付未設定'}　${this.getHistoryDisplayText(record) || '内容未設定'}`, text);
            const facts = this.getWorkTimeRecordFacts(record);
            node('small', `${facts.workers.join('、') || '作業者未設定'} / ${facts.unknownTime ? `時間未入力・不正値（登録値：${record.workTime ?? 'なし'}）` : `${facts.minutes} 分`}${options.contribution ? ` / 集計への加算 ${options.contribution(record)} 分` : ''}`, text);
            button(row, options.guides ? '手順書' : '記録を開く', () => {
                const action = () => options.guides ? this.openGuideModal(record.id) : this.openHistoryEditForm(record.id);
                return options.equipment || this._equipmentReturnContext ? this.openEquipmentChild(action) : action();
            });
        }
    };
    P.openEvidenceRecords = function (records, title, options = {}, page = 0) {
        const pageSize = 50, pages = Math.max(1, Math.ceil(records.length / pageSize));
        page = Math.max(0, Math.min(pages - 1, page));
        this.openModal('evidence-records', title, () => {
            const root = document.getElementById('modal-content'); root.classList.add('workspace-content');
            if (options.description) node('p', options.description, root);
            const nav = node('div', null, root); nav.className = 'workspace-toolbar';
            const go = page => this._equipmentReturnContext ? this.openEquipmentChild(() => this.openEvidenceRecords(records, title, options, page)) : this.openEvidenceRecords(records, title, options, page);
            button(nav, '前へ', () => go(page - 1)).disabled = page === 0;
            node('span', `${page + 1} / ${pages} ページ・全 ${records.length} 件`, nav);
            button(nav, '次へ', () => go(page + 1)).disabled = page + 1 === pages;
            this.appendEvidenceRows(root, records.slice(page * pageSize, (page + 1) * pageSize), options);
        });
        document.getElementById('modal-save-btn').hidden = true;
        document.querySelector('#modal-container .modal-footer [onclick="app.requestCloseModal()"]').textContent = '閉じる';
    };

    P.getTodayWorkspaceFilters = function () {
        if (this._todayWorkspaceDepartment !== store.data.currentDepartmentId || !this.todayWorkspaceFilters || typeof this.todayWorkspaceFilters !== 'object') {
            this._todayWorkspaceDepartment = store.data.currentDepartmentId;
            this.todayWorkspaceFilters = { line: 'all', worker: 'all' };
        }
        return this.todayWorkspaceFilters;
    };
    P.matchesTodayWorkspaceFilter = function (item, members = []) {
        const filters = this.getTodayWorkspaceFilters();
        const machineId = String(item.machineId ?? '');
        const machine = machineId ? (store.activeData.machines || []).find(m => String(m.id) === machineId) : null;
        const line = String(item.lineNo ?? '') || String(machine?.lineNo ?? '') || String(item.source?.lineNo ?? '');
        const assigned = item.isRequest ? this.getKanbanRequestRecipients(item).active : (Array.isArray(item.assignedTo) ? item.assignedTo : []);
        const workers = assigned.map(id => this.getKanbanTodoWorkerName(id)).filter(Boolean);
        if (!item.isRequest) workers.push(...this.splitWorkerText(item.workers), ...members.filter(Boolean));
        return (filters.line === 'all' || (filters.line === '__unset__' ? !line : line === filters.line))
            && (filters.worker === 'all' || (filters.worker === '__unset__' ? !workers.length : assigned.includes('all') || workers.includes(filters.worker)));
    };
    P.setTodayWorkspaceFilter = function (name, value) {
        if (!['line', 'worker'].includes(name)) return;
        this.getTodayWorkspaceFilters()[name] = value;
        this.renderDashboard();
    };
    P.getTodayWorkspaceFilterHtml = function () {
        const filters = this.getTodayWorkspaceFilters();
        const lines = [...new Set((store.activeData.machines || []).map(m => String(m.lineNo ?? '')).filter(Boolean))].sort();
        const taskWorkers = (store.activeData.tasks || []).flatMap(task => this.splitWorkerText(task.workers));
        const workers = [...new Set([...(store.activeData.localTodoWorkers || []).map(w => w.name), ...taskWorkers, ...store.getWorkers()])].filter(name => !store.isWorkerDeleted(name)).sort();
        const select = (key, label, values) => `<label>${label}<select id="today-filter-${key}" onchange="app.setTodayWorkspaceFilter('${key}',this.value)">${[['all', 'すべて'], ['__unset__', '未設定'], ...values.map(v => [v, v])].map(([value, text]) => `<option value="${esc(value)}" ${filters[key] === value ? 'selected' : ''}>${esc(text)}</option>`).join('')}</select></label>`;
        return `<div class="workspace-toolbar today-workspace-filters">${select('line', 'ライン', lines)}${select('worker', '担当者', workers)}<small>担当・ラインがない予定や連絡は「未設定」で確認できます。</small></div>`;
    };
    // Keep the dashboard's exact selection, independently of board filters and hidden cards.
    P.openDashboardActionList = function (id, title, summary) {
        this.openKanbanPanel(title, '<div class="dashboard-action-results"></div>', 'dashboard-action-panel');
        const panel = document.querySelector('#kt-panel-overlay .dashboard-action-results');
        panel.dataset.section = id;
        this.renderTodayActionLists(summary, panel);
        const close = panel.parentElement.querySelector('.kt-modal-header button');
        close.setAttribute('aria-label', '閉じる');
        (panel.querySelector('.today-action-item') || close).focus();
    };

    P.renderTodayActionLists = function (summary, panel = null) {
        const department = store.data.currentDepartmentId;
        const open = fn => () => {
            if (panel && this.closeKanbanTodoModal() === false) return;
            if (department === store.data.currentDepartmentId) fn();
        };
        for (const stat of (panel || document).querySelectorAll('.today-action-stats [data-today-requests]')) {
            const requests = summary[stat.dataset.todayRequests];
            stat.onclick = () => this.openPendingTodoRequestPanel(requests, stat.querySelector('span').textContent);
        }
        const machines = new Map(store.getMachines(true).map(machine => [String(machine.id), machine.name]));
        const populate = (id, items, addRow) => {
            const section = panel ? (id === panel.dataset.section ? panel : null) : document.getElementById(id);
            if (!section) return;
            if (panel) node('p', items.length ? `対象 ${items.length}件` : '該当する項目はありません。', section);
            else section.addEventListener('toggle', () => this.scheduleDashboardCardRowSpans());
            if (!items.length) return;
            const list = node('div', null, section);
            list.className = 'today-action-list';
            const more = button(section, '続きを表示', () => append(true));
            let shown = 0;
            const append = (focusNew = false) => {
                const batch = document.createDocumentFragment();
                for (const item of items.slice(shown, shown + 50)) addRow(batch, item);
                const first = batch.firstElementChild;
                list.append(batch);
                shown = list.childElementCount;
                more.hidden = shown >= items.length;
                more.textContent = `続きを表示（残り ${items.length - shown} 件）`;
                if (focusNew) {
                    first?.focus();
                    this.scheduleDashboardCardRowSpans();
                }
            };
            append();
        };
        const addTask = (list, task, date, overdue) => {
            const row = button(list, null, open(() => this.openCompletionFormFromList(task.id, date, task.machineId)));
            row.className = 'today-action-item' + (overdue ? ' danger' : '');
            row.dataset.taskId = task.id;
            row.dataset.scheduledDate = date;
            if (overdue) node('small', '予定日 ' + date, row);
            node('span', `${machines.get(String(task.machineId)) || '機械名未設定'} / ${task.content || 'メンテナンス'}`, row);
            node('b', '完了を記録', row);
        };
        populate('today-overdue-inspections', summary.overdueTasks, (list, { task, date }) => addTask(list, task, date, true));
        populate('today-scheduled-inspections', summary.todayTasks, (list, task) => addTask(list, task, summary.todayStr, false));
        const addRequest = (list, todo, overdue = false, listKind = '') => {
            const row = button(list, null, open(() => {
                if (listKind === 'today') this.openDeadlineTodo({ todo, date: summary.todayStr }, 'dashboard');
                else if (todo.isRequest && !panel) this.openPendingTodoRequest(todo.id);
                else this.openKanbanTodoFromSearch(todo.id);
            }));
            row.dataset.todoId = todo.id;
            if (panel || listKind === 'today') {
                const state = !this.isPendingKanbanTodo(todo) ? '完了'
                    : todo.isRequest && this.getKanbanRequestRecipients(todo).needsReissue ? '再依頼待ち'
                    : todo.status === 'progress' ? '進行中' : '未着手';
                const assignee = this.getKanbanTodoAssigneeLabel(todo, 3) || '担当未設定';
                node('small', [todo.isRequest ? '依頼' : 'ToDo', state, assignee].join(' ／ '), row);
            }
            row.className = 'today-action-item' + (overdue ? ' danger' : '');
            const { date, time } = this.getKanbanDeadline(todo);
            if (date) node('b', [date, time].filter(Boolean).join(' '), row);
            node('span', todo.title || '無題', row);
        };
        populate('dashboard-todos', summary.selectedTodos || [], (list, todo) =>
            addRequest(list, todo, this.getKanbanDeadlineStatus(todo) === 'overdue'));
        populate('today-overdue-regular', summary.overdueRegular || [], (list, todo) => addRequest(list, todo, true));
        populate('today-overdue-requests', summary.overdueTodos, (list, todo) => addRequest(list, todo, true));
        populate('today-due-regular', summary.todayRegular || [], (list, todo) => addRequest(list, todo, false, 'today'));
        populate('today-arrivals', summary.arrivals || [], (list, { order, dueDate, remaining }) => {
            const row = node('article', null, list);
            row.className = 'today-arrival';
            row.dataset.orderId = order.id;
            const title = node('div', null, row);
            node('strong', [order.name, order.model].filter(Boolean).join('　'), title);
            node('b', '本日分 ' + Number(remaining).toLocaleString('ja-JP', { maximumFractionDigits: 3 }) + (order.unit || '個'), title);
            node('small', [order.supplier, order.systemOrderNumber ? 'システム発注番号 ' + order.systemOrderNumber : '#' + order.id,
                order.orderedBy && '発注者 ' + order.orderedBy].filter(Boolean).join(' ／ '), row);
            this.appendCalendarDeliveryActions(row, order, dueDate, department, message => {
                if (this.currentView === 'dashboard' && department === store.data.currentDepartmentId) this.renderDashboard();
                this.showToast(message, 'success');
            });
        });
        populate('today-due-requests', summary.todayTodos, addRequest);
        populate('today-undated-requests', summary.undatedTodos, addRequest);
        populate('today-important-notices', summary.importantRows, (list, item) => {
            const row = button(list, null, open(() => {
                const day = store.activeData.shiftNotebooks?.[item.dateStr];
                const { rows } = this.getShiftNotebookRowsForShift(day, item.shift);
                const index = rows[item.index] === item.row ? item.index
                    : rows.findIndex(r => r === item.row || (r?.id && r.id === item.row.id));
                if (!rows[index]?.important) {
                    this.renderDashboard();
                    this.showToast('重要連絡の一覧を更新しました。');
                    return;
                }
                this.openShiftNotebookModal(item.dateStr, item.shift, index);
            }));
            row.className = 'today-action-item important';
            node('b', `${item.dateStr} ${item.label}`, row);
            node('span', item.row.text || '本文なし', row);
        });
    };

    P.openTodayActionList = function (id) {
        const section = document.getElementById(id);
        if (section) {
            section.open = true;
            section.querySelector('summary').focus();
        }
    };
})();
