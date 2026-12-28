(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const hasMachine = record => record.machineId != null && record.machineId !== '';
    const text = value => MaintenanceStore.toHalfWidthLower(String(value ?? '')).trim();
    const node = (tag, value, parent) => { const el = document.createElement(tag); if (value != null) el.textContent = value; parent?.append(el); return el; };

    P.normalizeHistoryImportDate = function (value) {
        const raw = String(value ?? '').normalize('NFKC').trim();
        const match = raw.match(/^(\d{4})(?:[-/.]|年)(\d{1,2})(?:[-/.]|月)(\d{1,2})日?$/);
        if (!match) return '';
        const [year, month, day] = match.slice(1).map(Number);
        if (year < 1000 || year > 9999) return '';
        const date = new Date(Date.UTC(year, month - 1, day));
        if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return '';
        return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    };
    P.getHistoryImportMachineCandidates = function (name, model, lineNo, machines, ambiguousLines) {
        const matches = machines.filter(m => !m.deleted && text(m.name) === text(name) && (!model || text(m.model) === text(model)));
        if (!lineNo) return matches;
        if (ambiguousLines) return matches.filter(m => ambiguousLines.has(String(m.lineNo ?? '')));
        const exact = matches.filter(m => String(m.lineNo ?? '') === lineNo);
        if (exact.length) return exact;
        // A new numbered line identifies a separate installation. An unfamiliar alphanumeric label needs a choice.
        return /^(?:\d+|other)$/.test(lineNo) ? matches.filter(m => !m.lineNo) : matches;
    };
    P.setHistoryImportTarget = function (entry, id) {
        const machine = [...entry.candidates, entry.provisional].find(m => String(m.id) === String(id));
        if (entry.legacyUpdateId && String(entry.record.machineId) !== String(machine?.id ?? '')) {
            entry.legacyUpdateId = '';
            entry.decision = null;
        }
        entry.record.machineId = machine?.id ?? '';
        if (entry.ambiguousLines?.has(String(machine?.lineNo ?? ''))) entry.record.lineNo = String(machine.lineNo);
        else entry.record.lineNo = entry.hasRecordedLine ? entry.lineNo : entry.lineNo || machine?.lineNo || '';
        entry.record.machineCategory = entry.recordedMachineCategory || machine?.category || '';
    };
    P.applyHistoryImportTargetToMatching = function (plan, entry) {
        if (!hasMachine(entry.record)) return 0;
        const key = e => JSON.stringify([text(e.machineName), text(e.provisional.model), String(e.lineNo || ''), e.equipmentDepartment, e.equipmentId]);
        let count = 0;
        for (const other of plan.entries) {
            if (other === entry || key(other) !== key(entry)) continue;
            if (![...other.candidates, other.provisional].some(m => m.id === entry.record.machineId)) continue;
            this.setHistoryImportTarget(other, entry.record.machineId);
            count++;
        }
        return count;
    };
    P.getHistoryImportKey = function (record, withDuration = true) {
        const values = [this.normalizeHistoryImportDate(record.date) || text(record.date), String(record.machineId ?? ''), text(this.getHistoryDisplayText(record))];
        if (withDuration) values.push(record.workTime == null || String(record.workTime).trim() === '' ? 'missing' : String(Number(record.workTime)));
        return JSON.stringify(values);
    };
    const describeParts = parts => (parts || []).map(p => `${p.stockCondition === 'used' ? '【中古】' : ''}${p.name || ''} [${p.model || ''}] ${p.count ?? p.qty ?? 0}${p.unit || '個'} @${p.price == null || String(p.price).trim() === '' ? '未入力' : p.price}`).sort().join(' / ');
    P.getHistoryImportPartSignature = parts => JSON.stringify((parts || []).map(part => JSON.stringify([
        part.name || '', part.model || '', Number(part.count ?? part.qty ?? 0), part.unit || '個',
        part.stockCondition === 'used' ? 0 : part.price == null || String(part.price).trim() === '' ? null : Number(part.price),
        part.stockCondition || 'unused'
    ])).sort());
    P.getHistoryImportDetails = function (record) {
        return {
            '作業日': record.date || '', '設備ID': String(record.machineId ?? ''),
            '作業内容': this.getHistoryDisplayText(record),
            '作業時間': record.workTime == null || String(record.workTime).trim() === '' ? '未入力' : `${record.workTime}分`,
            '開始時刻': record.startTime || '', '終了時刻': record.endTime || '',
            '作業者': this.splitWorkerText(record.workers).sort().join('、'),
            '部品': describeParts(record.replacedParts), '原因': record.cause || '', '処置': record.notes || '', 'エラー': record.errorNo || '',
            '作業区分': record.category || '', 'ライン': String(record.lineNo || ''), '装置区分': record.machineCategory || '',
            '対応種別': this.getHistoryTypeInfo(record).label,
            '初回・再発': record.isFirstTime === false ? '再発' : '初回', '予定ID': String(record.taskId ?? ''), '予定日': record.scheduledDate || '',
            '写真': String((record.photos || []).length), '手順書': record.guide || ''
        };
    };
    P.getHistoryImportUpdate = function (entry, columns, findTask = MaintenanceStore.scheduledTaskLookup(store.activeData.tasks)) {
        const { record, original } = entry;
        const updated = { ...original, date: record.date };
        const originalMachineId = String(original.machineId ?? '') || String(findTask(original.taskId)?.machineId ?? '');
        const sameMachine = originalMachineId === String(record.machineId ?? '');
        if (!sameMachine) {
            updated.machineId = record.machineId;
            updated.machineName = entry.machineName;
            updated.machineModel = entry.provisional.model;
            delete updated.retiredMachineId;
        }
        for (const key of ['cause', 'notes', 'errorNo', 'startTime', 'endTime']) {
            if (columns.has(key) && String(original[key] ?? '') !== String(record[key] ?? '')) updated[key] = record[key];
        }
        const minutes = value => value == null || String(value).trim() === '' ? null : Number(value);
        if (columns.has('time') && minutes(original.workTime) !== minutes(record.workTime)) updated.workTime = record.workTime;
        if (columns.has('workers') && JSON.stringify(this.splitWorkerText(original.workers)) !== JSON.stringify(record.workers)) updated.workers = record.workers;
        if (columns.has('category') && this.getCategoryLabel(original.category) !== this.getCategoryLabel(record.category)) updated.category = record.category;
        if (columns.has('occurrence') && (original.isFirstTime === false) !== (record.isFirstTime === false)) updated.isFirstTime = record.isFirstTime;
        const machine = sameMachine ? entry.candidates.find(m => String(m.id) === originalMachineId) : null;
        const oldCategory = String(original.machineCategory || '').trim() || machine?.category || '';
        if (columns.has('machineCategory') && (!sameMachine || oldCategory !== record.machineCategory)) updated.machineCategory = record.machineCategory;
        const oldLine = String(original.lineNo ?? machine?.lineNo ?? '');
        if ((columns.has('line') || columns.has('recordedLine')) && (!sameMachine || oldLine !== String(record.lineNo))) updated.lineNo = record.lineNo;
        const typeChanged = columns.has('type') && this.getHistoryTypeKey(original) !== this.getHistoryTypeKey(record);
        if (typeChanged) {
            for (const key of ['historyType','isSingleMaintenance','isSudden','isDokatei','isNonProductionStop']) updated[key] = record[key];
        }
        const planned = this.isPlannedHistory(typeChanged ? record : original);
        const title = this.getHistoryDisplayText(record);
        if (typeChanged || title !== this.getHistoryDisplayText(original)) {
            if (planned) updated.taskContent = title;
            if (!planned || original.errorContent) updated.errorContent = title;
        }
        if (!sameMachine || (original.isFirstTime === false && updated.isFirstTime === true)) delete updated.recurrenceGroup;
        const originalTaskId = String(original.taskId ?? '');
        if (!sameMachine || (typeChanged && !planned) || (planned && columns.has('taskId'))) {
            const sameLink = planned && sameMachine && originalTaskId && entry.schedule?.taskId === originalTaskId &&
                (record.taskId == null || String(record.taskId) === originalTaskId) &&
                entry.schedule.date === entry.originalDue;
            if (!sameLink) {
                for (const key of ['taskId','scheduledDate','scheduledPeriodDays','skillKey']) delete updated[key];
                if (planned && record.taskId != null) {
                    updated.taskId = record.taskId;
                    updated.scheduledDate = record.scheduledDate;
                    updated.scheduledPeriodDays = record.scheduledPeriodDays;
                }
            } else if (entry.schedule.periodDays != null && record.scheduledPeriodDays != null) updated.scheduledPeriodDays = record.scheduledPeriodDays;
        }
        // Removing the only link to the equipment must preserve the selected owner.
        if (sameMachine && !hasMachine(original) && originalMachineId && String(updated.taskId ?? '') !== originalTaskId) {
            updated.machineId = record.machineId;
        }
        // Older reports inferred the scheduled date from the work date. Keep that occurrence when correcting the work date.
        if (!updated.scheduledDate && entry.originalDue && updated.date !== original.date && String(updated.taskId ?? '') === originalTaskId) {
            updated.scheduledDate = entry.originalDue;
        }
        if (['parts','partsData','partName'].some(key => columns.has(key)) && this.getHistoryImportPartSignature(record.replacedParts) !== this.getHistoryImportPartSignature(original.replacedParts)) {
            updated.replacedParts = record.replacedParts;
        }
        const durationChanged = updated.workTime !== original.workTime || updated.startTime !== original.startTime || updated.endTime !== original.endTime;
        if (durationChanged) {
            const calculated = this.calculateMinutesBetweenTimes(updated.startTime, updated.endTime);
            if (columns.has('time')) {
                updated.workTimeManualOverride = this.isManualWorkTime(updated.workTime, calculated);
            } else {
                const previousMinutes = this.calculateMinutesBetweenTimes(original.startTime, original.endTime);
                updated.workTimeManualOverride = this.isManualWorkTime(original.workTime, previousMinutes, original.workTimeManualOverride);
                if (!updated.workTimeManualOverride) updated.workTime = calculated;
            }
        }
        return updated;
    };
    P.resolveHistoryImportSchedule = function (entry, findTask) {
        const { schedule, record } = entry;
        if (!schedule) return;
        // Reassessing a different machine must start from the type in the file.
        entry.sourceType ??= record.historyType || this.getHistoryTypeKey(record);
        record.historyType = entry.sourceType;
        record.isSingleMaintenance = entry.sourceType === 'singleMaintenance';
        delete record.taskId;
        delete record.scheduledDate;
        delete record.scheduledPeriodDays;
        entry.scheduleNotice = '';
        if (!hasMachine(record)) return;
        const task = findTask(schedule.taskId, record.machineId);
        if ((schedule.department && schedule.department !== String(store.data.currentDepartmentId)) ||
            (schedule.machineId && schedule.machineId !== String(record.machineId)) ||
            !task || String(task.machineId) !== String(record.machineId) || !this.isPlannedHistory(record) ||
            !this.isScheduledTaskOccurrenceDate(task, schedule.date)) {
            entry.scheduleNotice = '部署・機械・予定ID・予定日の組み合わせが一致しないため、この行は履歴のみ取り込みます。';
            return;
        }
        record.taskId = task.id;
        record.scheduledDate = schedule.date;
        const hasRecordedPeriod = Number.isSafeInteger(schedule.periodDays) && schedule.periodDays >= 0
            && (schedule.periodDays === 0) === (entry.sourceType === 'singleMaintenance');
        record.scheduledPeriodDays = hasRecordedPeriod ? schedule.periodDays : this.getScheduledTaskOccurrencePeriodDays(task, schedule.date);
        record.isSingleMaintenance = record.scheduledPeriodDays === 0;
        record.historyType = record.isSingleMaintenance ? 'singleMaintenance' : 'periodic';
    };
    P.assessHistoryImportPlan = function (plan) {
        const buckets = new Map();
        const completions = new Map();
        const originals = new Map();
        const chosenSources = new Map();
        const legacyCandidates = new Map();
        const findTask = MaintenanceStore.scheduledTaskLookup(store.activeData.tasks);
        const occurrenceKey = record => {
            if (record.taskId == null || record.taskId === '' || record.isManualGuide) return '';
            const task = findTask(record.taskId, record.machineId);
            if (!task || !this.matchesScheduledTaskMachine(task, record.machineId)) return '';
            const date = this.getHistoryScheduledDate(record, task);
            return date ? JSON.stringify([String(task.machineId ?? ''), String(task.id), date]) : '';
        };
        const add = (record, label, occurrence) => {
            const key = this.getHistoryImportKey(record);
            if (!buckets.has(key)) buckets.set(key, []);
            const item = { record, label, occurrence };
            buckets.get(key).push(item);
            if (occurrence && !completions.has(occurrence)) completions.set(occurrence, item);
        };
        for (const record of store.activeData.history || []) {
            originals.set(String(record.id), record);
            add(record, '既存履歴', occurrenceKey(record));
            if (plan.legacyReport && !record.isManualGuide) {
                const key = this.getHistoryImportKey(record, false);
                if (!legacyCandidates.has(key)) legacyCandidates.set(key, []);
                legacyCandidates.get(key).push(record);
            }
        }
        for (const entry of plan.entries) {
            const record = entry.record;
            if (entry.partsConflict) {
                const useDisplay = entry.partsChoice === 'display' && !entry.partsConflict.error;
                entry.partsUnresolved = !useDisplay && entry.partsChoice !== 'structured';
                record.replacedParts = useDisplay ? entry.partsConflict.display : entry.partsConflict.structured;
            }
            const compatibleClocks = other => (!record.startTime || !other.startTime || record.startTime === other.startTime)
                && (!record.endTime || !other.endTime || record.endTime === other.endTime);
            entry.legacyMatches = plan.legacyReport && (!entry.equipmentDepartment || entry.equipmentDepartment === String(plan.department))
                ? (legacyCandidates.get(this.getHistoryImportKey(record, false)) || []).filter(other => compatibleClocks(other)
                    && (this.getHistoryImportKey(record) !== this.getHistoryImportKey(other) || entry.partsConflict)) : [];
            const source = entry.sourceId ? originals.get(entry.sourceId) : entry.legacyMatches.find(other => String(other.id) === entry.legacyUpdateId);
            const sourceKey = source ? String(source.id) : entry.sourceId;
            entry.original = source && !source.isManualGuide ? source : null;
            entry.originalDue = entry.original?.taskId != null ? this.getHistoryScheduledDate(entry.original, findTask(entry.original.taskId, entry.original.machineId)) : '';
            entry.updateError = source?.isManualGuide ? 'この履歴IDは手順書で使われています。元の履歴を確認してください。' : '';
            if (sourceKey && chosenSources.has(sourceKey)) entry.updateError = `同じ履歴IDは${chosenSources.get(sourceKey)}行目で選択済みです。更新する行を1件選んでください。`;
            this.resolveHistoryImportSchedule(entry, findTask);
            entry.updatedRecord = entry.original ? this.getHistoryImportUpdate(entry, plan.columns, findTask) : null;
            const occurrence = occurrenceKey(entry.updatedRecord || record);
            const similar = hasMachine(record) ? buckets.get(this.getHistoryImportKey(record)) || [] : [];
            entry.duplicates = similar.filter(item => (!occurrence || !item.occurrence || occurrence === item.occurrence) && compatibleClocks(item.record));
            for (const candidate of entry.legacyMatches) {
                if (!entry.duplicates.some(item => item.record === candidate)) entry.duplicates.push({ record: candidate,
                    label: this.getHistoryImportKey(record) === this.getHistoryImportKey(candidate) ? '部品訂正の候補' : '作業時間が異なる既存履歴' });
            }
            const completed = completions.get(occurrence);
            if (entry.original) {
                if (!entry.duplicates.some(item => item.record === entry.original)) entry.duplicates.unshift({ record: entry.original, label: '元の履歴' });
                if (completed && completed.record !== entry.original && occurrence !== occurrenceKey(entry.original)) {
                    entry.updateError = '変更先の予定には別の完了履歴があります。予定日を確認してください。';
                } else if (completed?.record === entry.original) {
                    entry.scheduleNotice = `${entry.originalDue} の予定は既存履歴で完了済みです。更新後もこの履歴を完了記録にします。`;
                } else if (entry.scheduleNotice && this.isPlannedHistory(entry.updatedRecord) && entry.schedule?.taskId && entry.updatedRecord.taskId == null) {
                    entry.updateError = '予定との対応を確認できません。訂正する予定IDと予定日を確認してください。';
                }
            } else if (completed) {
                if (!entry.duplicates.includes(completed)) entry.duplicates.push(completed);
                entry.scheduleNotice = `${record.scheduledDate} の予定は${completed.label}で完了済みです。この行を追加する場合は履歴のみ取り込みます。`;
                delete record.taskId;
                delete record.scheduledDate;
                delete record.scheduledPeriodDays;
            }
            entry.selected = !entry.updateError && (entry.decision === null ? entry.duplicates.length === 0 : entry.decision);
            if (entry.selected && hasMachine(record)) {
                if (sourceKey) chosenSources.set(sourceKey, entry.sourceRow);
                add(entry.updatedRecord || record, `${entry.sourceRow}行目`, completed ? '' : occurrence);
            }
        }
        return plan.entries;
    };
    P.getHistoryImportSnapshot = function () {
        return JSON.stringify([store.activeData.machines, store.activeData.history, store.activeData.partsMaster, store.activeData.tasks]);
    };
    P.commitHistoryImportPlan = async function (plan) {
        if (plan.saving) return false;
        plan.error = '';
        if (plan.department !== store.data?.currentDepartmentId || plan.snapshot !== this.getHistoryImportSnapshot()) {
            plan.error = '確認中にデータが変わりました。ファイルを読み込み直して再確認してください。';
            this.showToast?.(plan.error, 'warning'); return false;
        }
        this.assessHistoryImportPlan(plan);
        const selected = plan.entries.filter(e => e.selected);
        if (!selected.length || selected.some(e => !hasMachine(e.record) || e.partsUnresolved)) return false;
        const chosen = selected.filter(entry => {
            if (!entry.original) return true;
            const fields = Object.keys({ ...entry.original, ...entry.updatedRecord });
            return fields.some(key => entry.original[key] !== entry.updatedRecord[key]);
        });
        const unchanged = selected.length - chosen.length;
        if (!chosen.length) {
            plan.dialog?.close(); this.closeModal();
            this.showToast?.(`選択した${unchanged}件は元の履歴と一致しています。変更はありません。`, 'info');
            return true;
        }
        const additions = chosen.filter(e => !e.original).map(e => e.record);
        const corrections = chosen.filter(e => e.original);
        const records = chosen.map(e => e.updatedRecord || e.record), ids = new Set(records.map(r => r.machineId));
        const machinesToAdd = plan.newMachines.filter(m => ids.has(m.id));
        const lineAssignments = new Map();
        for (const e of chosen) {
            const machine = e.candidates.find(m => m.id === e.record.machineId);
            if (machine && !machine.lineNo && e.lineNo && !e.hasRecordedLine) {
                if (lineAssignments.has(machine.id) && lineAssignments.get(machine.id) !== e.lineNo) {
                    plan.error = '同じ機械に異なるラインが指定されています。取り込み先を見直してください。';
                    this.showToast?.(plan.error, 'warning'); return false;
                }
                lineAssignments.set(machine.id, e.lineNo);
            }
        }
        plan.saving = true;
        try {
            const parts = additions.flatMap(r => r.replacedParts || []);
            const unverifiedStock = new Set();
            await store.runAtomicSaveBatch(() => {
                if (plan.department !== store.data?.currentDepartmentId || plan.snapshot !== this.getHistoryImportSnapshot()) throw Error('確認中にデータが変わりました。読み込み直してください。');
                const before = JSON.parse(JSON.stringify(store.activeData));
                const batchId = store.generateId();
                store.activeData.machines.push(...machinesToAdd);
                for (const [id, line] of lineAssignments) {
                    const machine = store.activeData.machines.find(m => m.id === id);
                    if (machine && !machine.lineNo) machine.lineNo = line;
                }
                const indices = new Map(store.activeData.history.map((r, i) => [String(r.id), i]));
                const movementStart = store.activeData.partStockMovements?.length || 0;
                for (const entry of corrections) {
                    const index = indices.get(String(entry.original.id));
                    const current = store.activeData.history[index];
                    const updated = entry.updatedRecord;
                    if (updated.replacedParts !== entry.original.replacedParts) {
                        this.assertPartUsageAvailable(updated.replacedParts, current.id);
                        for (const name of this.applyEditedHistoryStock(current, updated.replacedParts, updated.date)) unverifiedStock.add(name);
                        if (current.stockLedgerParts) updated.stockLedgerParts = current.stockLedgerParts;
                    }
                    store.activeData.history[index] = updated;
                }
                if (store.activeData.partStockMovements?.length > movementStart) this.confirmMaintenanceStockIssues(movementStart);
                additions.forEach(record => { record.importBatchId = batchId; record.stockTracking = 'import-batch'; });
                store.activeData.history.push(...additions);
                const master = this.upsertImportedPartMasters(parts);
                const capturePrice = MaintenanceStore.historyPriceRecorder(store.activeData);
                additions.forEach(capturePrice);
                corrections.forEach(entry => capturePrice(entry.updatedRecord));
                this.appendHistoryImportLog({ id: batchId, undo: this.captureHistoryImportUndo(before, additions, corrections.map(e => e.updatedRecord)), fileName: plan.fileName, totalRows: plan.totalRows, added: additions.length, updated: corrections.length,
                    duplicates: unchanged + plan.entries.filter(e => !e.selected && e.duplicates.length).length,
                    skipped: plan.skipped + plan.entries.filter(e => !e.selected && !e.duplicates.length).length,
                    addedMachines: machinesToAdd.length, addedPartMasters: master.added, updatedPartMasters: master.updated,
                    firstTime: records.filter(r => r.isFirstTime !== false).length, recurrence: records.filter(r => r.isFirstTime === false).length });
            });
            plan.dialog?.close(); this.closeModal();
            const summary = corrections.length ? `履歴を${corrections.length}件更新しました。${additions.length ? `新規追加 ${additions.length}件。` : ''}` : `${records.length}件の履歴をインポートしました。`;
            if (unverifiedStock.size) this.showToast?.(`${summary}「${[...unverifiedStock].join('、')}」には元の出庫記録がないため、現在庫を実数と照合してください。`, 'warning');
            else this.showToast?.(summary, 'success');
            this.updateDataLists(); this.updateHistoryPeriodOptions();
            requestAnimationFrame(() => { this.switchView('history'); this.renderHistory(); this.renderCalendar(); });
            return true;
        } catch (error) {
            if (error.code === 'STOCK_ISSUE_CANCELLED') {
                plan.error = '取り込みを中止しました。部品の使用数量を確認してください。';
                return false;
            }
            console.error('History import failed', error);
            plan.error = '保存できませんでした。選択内容は残っています。';
            alert(`取り込みに失敗しました。変更は保存されていません。\n${error.message || error}`); return false;
        } finally { plan.saving = false; }
    };
    P.openHistoryImportReview = function (plan) {
        const dialog = node('dialog', null, document.body); dialog.className = 'history-import-review'; plan.dialog = dialog;
        node('h3', '取り込み先と重複候補を確認', dialog);
        node('p', '取り込む行を選んでください。元の履歴IDに一致する行は、選択するとその履歴を更新します。旧CSVで作業時間や部品の訂正候補がある場合は、更新する履歴を選べます。', dialog);
        const summary = node('p', null, dialog); summary.setAttribute('role', 'status');
        const error = node('p', null, dialog); error.setAttribute('role', 'alert'); error.className = 'history-import-review-error';
        const filterLabel = node('label', '表示する行', dialog); filterLabel.className = 'history-import-review-filter';
        const filter = node('select', null, filterLabel); filter.setAttribute('aria-label', '確認する行の絞り込み');
        for (const [value, title] of [['all','すべて'],['unresolved','取り込み先未選択'],['duplicates','重複候補'],['selected','取込対象']]) filter.add(new Option(title, value));
        const notice = node('p', '', dialog); notice.setAttribute('role', 'status'); notice.className = 'history-import-bulk-status';
        const list = node('div', null, dialog); list.className = 'history-import-review-list';
        const footer = node('div', null, dialog); footer.className = 'history-import-review-actions';
        const button = (label, action) => { const b = node('button', label, footer); b.type = 'button'; b.className = 'secondary-btn'; b.onclick = action; return b; };
        let page = 0;
        const expanded = new Map();
        filter.onchange = () => { page = 0; render(); list.scrollTop = 0; };
        const previous = button('前へ', () => { page--; render(); list.scrollTop = 0; });
        const next = button('次へ', () => { page++; render(); list.scrollTop = 0; });
        button('キャンセル', () => { if (!plan.saving) dialog.close(); });
        const save = button('選択した行を取り込む', async () => {
            if (plan.saving) return;
            const controls = [...dialog.querySelectorAll('button,input,select')]; controls.forEach(c => c.disabled = true);
            const success = await this.commitHistoryImportPlan(plan);
            if (!success && dialog.isConnected) { controls.forEach(c => c.disabled = false); render(); }
        }); save.className = 'primary-btn'; save.id = 'history-import-review-save';
        const render = () => {
            const scrollTop = list.scrollTop;
            const focused = list.contains(document.activeElement) ? document.activeElement : null;
            const focusRow = focused?.closest('[data-import-row]')?.dataset.importRow, focusKind = focused?.dataset.importControl;
            for (const detail of list.querySelectorAll('details')) expanded.set(detail.closest('[data-import-row]').dataset.importRow, detail.open);
            this.assessHistoryImportPlan(plan);
            error.textContent = plan.error || ''; error.hidden = !plan.error;
            const selected = plan.entries.filter(e => e.selected), unresolved = selected.filter(e => !hasMachine(e.record));
            const unresolvedParts = selected.filter(e => e.partsUnresolved).length;
            const visible = plan.entries.filter(e => filter.value === 'unresolved' ? !hasMachine(e.record) : filter.value === 'duplicates' ? e.duplicates.length : filter.value === 'selected' ? e.selected : true);
            const pages = Math.max(1, Math.ceil(visible.length / 50));
            page = Math.min(page, pages - 1);
            summary.textContent = `取込 ${selected.length} / ${plan.entries.length} 件・取り込み先未選択 ${unresolved.length} 件${unresolvedParts ? `・部品の採用列未選択 ${unresolvedParts} 件` : ''}・表示 ${visible.length} 件（${page + 1}/${pages}ページ）`;
            previous.disabled = page === 0; next.disabled = page >= pages - 1; save.disabled = !selected.length || !!unresolved.length || !!unresolvedParts;
            list.replaceChildren();
            for (const [index, entry] of visible.entries()) {
                if (index < page * 50 || index >= (page + 1) * 50) continue;
                const row = node('section', null, list); row.dataset.importRow = String(entry.sourceRow);
                const label = node('label', null, row); const check = node('input', null, label); check.type = 'checkbox'; check.checked = entry.selected;
                check.dataset.importControl = 'include';
                check.disabled = !!entry.updateError;
                node('strong', `${entry.sourceRow}行目${entry.original ? 'で元の履歴を更新' : 'を取り込む'}：${entry.record.date} / ${entry.machineName} / ${entry.record.workTime == null ? '時間未入力' : entry.record.workTime + '分'}`, label);
                check.onchange = () => { entry.decision = check.checked; render(); };
                node('p', this.getHistoryDisplayText(entry.record), row);
                if (entry.updateError) node('p', entry.updateError, row);
                if (entry.partsConflict) {
                    const conflict = entry.partsConflict;
                    node('b', '交換部品の2列で内容が異なります', row);
                    node('p', `交換部品：${conflict.raw || '使用なし'}`, row);
                    node('p', `交換部品データ：${this.formatHistoryCsvParts(conflict.structured) || '使用なし'}`, row);
                    if (conflict.error) node('p', `交換部品欄を読み取れません。${conflict.error}`, row);
                    const partsLabel = node('label', '採用する部品の列', row);
                    const choice = node('select', null, partsLabel); choice.dataset.importControl = 'parts-source';
                    choice.add(new Option('選択してください', ''));
                    const displayOption = new Option('交換部品を採用', 'display'); displayOption.disabled = !!conflict.error;
                    choice.add(displayOption); choice.add(new Option('交換部品データを採用', 'structured'));
                    choice.value = entry.partsChoice || '';
                    choice.onchange = () => { entry.partsChoice = choice.value; render(); };
                }
                if (entry.legacyMatches.length) {
                    const label = node('label', '履歴IDのない旧CSVの取込方法', row);
                    const action = node('select', null, label); action.dataset.importControl = 'legacy-update';
                    action.add(new Option('別の履歴として追加', ''));
                    for (const other of entry.legacyMatches) action.add(new Option(`${other.workTime ?? '未入力'}分 / ${this.splitWorkerText(other.workers).join('、') || '作業者未入力'}（ID ${other.id}）を更新`, other.id));
                    action.value = entry.original ? String(entry.original.id) : '';
                    action.onchange = () => { entry.legacyUpdateId = action.value; entry.decision = !!action.value; render(); };
                }
                if (entry.equipmentId && !hasMachine(entry.record)) {
                    node('p', `元の設備ID「${entry.equipmentId}」を照合できません。取り込み先を選んでください。`, row);
                } else if (!hasMachine(entry.record) && entry.ambiguousLines) {
                    node('p', `「${entry.lineNo}」に該当するラインが複数あります。取り込み先を選んでください。`, row);
                } else if (entry.lineNo && !hasMachine(entry.record) && !entry.candidates.some(m => String(m.lineNo ?? '') === entry.lineNo)) {
                    node('p', `ライン「${entry.lineNo}」に一致する機械がありません。取り込み先を選んでください。履歴には「${entry.lineNo}」を記録します。`, row);
                }
                if (entry.scheduleNotice) node('p', entry.scheduleNotice, row);
                else if (entry.record.scheduledDate) node('p', `完了にする予定日　${entry.record.scheduledDate}`, row);
                const targetLabel = node('label', '取り込み先', row); const select = node('select', null, targetLabel); select.setAttribute('aria-label', `${entry.sourceRow}行目の取り込み先`);
                select.dataset.importControl = 'target';
                select.add(new Option('機械を選択してください', ''));
                for (const [i, machine] of entry.candidates.entries()) select.add(new Option(`${entry.candidates.length > 1 ? `候補${i + 1}：` : ''}${machine.name} [${machine.model || '型式未登録'}] / ${machine.lineNo ? machine.lineNo + 'ライン' : 'ライン未設定'}${machine.category ? ' / ' + machine.category : ''}${machine.remarks ? ' / ' + machine.remarks.slice(0, 40) : ''}`, machine.id));
                select.add(new Option(`新規登録：${entry.provisional.name} [${entry.provisional.model || '型式未登録'}] / ${entry.lineNo || 'ライン未設定'}`, entry.provisional.id));
                select.value = entry.record.machineId;
                select.onchange = () => { this.setHistoryImportTarget(entry, select.value); render(); };
                const bulk = node('button', '同じ機械名・型式・ラインの行にも適用', row); bulk.type = 'button'; bulk.className = 'secondary-btn history-import-bulk-target'; bulk.dataset.importControl = 'bulk'; bulk.disabled = !hasMachine(entry.record);
                bulk.onclick = () => { const count = this.applyHistoryImportTargetToMatching(plan, entry); notice.textContent = `同じ入力の${count}行に取り込み先を適用しました。重複候補も再判定しました。`; render(); };
                if (entry.duplicates.length) {
                    const details = node('details', null, row); details.open = expanded.get(String(entry.sourceRow)) ?? true;
                    node('summary', `重複候補 ${entry.duplicates.length} 件の差分`, details);
                    const incoming = this.getHistoryImportDetails(entry.updatedRecord || entry.record);
                    for (const duplicate of entry.duplicates) {
                        const before = this.getHistoryImportDetails(duplicate.record);
                        const differences = Object.keys(incoming).filter(key => (!entry.partsUnresolved || key !== '部品') && incoming[key] !== before[key]);
                        node('b', `${duplicate.label}との比較`, details);
                        if (entry.partsUnresolved) node('p', '部品の差分は採用する列を選ぶと表示されます。', details);
                        else if (!differences.length) node('p', '比較した項目は一致しています。', details);
                        for (const key of differences) node('p', `${key}：${before[key] || '未入力'} → ${incoming[key] || '未入力'}`, details);
                    }
                }
            }
            if (!visible.length) node('p', '該当する行はありません。', list);
            if (focusRow && focusKind) {
                const row = [...list.querySelectorAll('[data-import-row]')].find(r => r.dataset.importRow === focusRow);
                const control = [...(row?.querySelectorAll('[data-import-control]') || [])].find(c => c.dataset.importControl === focusKind);
                (control || filter).focus({ preventScroll: true });
            }
            list.scrollTop = scrollTop;
        };
        dialog.addEventListener('cancel', event => { if (plan.saving) event.preventDefault(); });
        dialog.addEventListener('close', () => dialog.remove(), { once: true });
        render(); dialog.showModal();
    };
})();
