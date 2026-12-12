(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const clone = value => JSON.parse(JSON.stringify(value));
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const applyFields = (target, fields, values) => {
        for (const key of fields) {
            if (Object.prototype.hasOwnProperty.call(values, key)) target[key] = clone(values[key]);
            else delete target[key];
        }
        return target;
    };
    const partKey = part => JSON.stringify([part.name || '', part.model || '']);
    const node = (tag, value, parent) => { const el = document.createElement(tag); if (value != null) el.textContent = value; parent?.append(el); return el; };

    P.getImportReferenceSignature = function (data, kind, item) {
        const matches = record => record != null && (kind === 'machines' ? String(typeof record === 'string' ? record : record.machineId) === String(item.id)
            : [...(Array.isArray(record.replacedParts) ? record.replacedParts : []), ...(Array.isArray(record.parts) ? record.parts : [])].some(p => partKey(p) === partKey(item)));
        const collections = Object.keys(data).filter(key => Array.isArray(data[key]) && !['machines', 'partsMaster', 'historyImportLogs', 'partStockMovements'].includes(key));
        const refs = collections.flatMap(key => data[key].filter(matches).map(r => [key, r]));
        if (kind === 'partsMaster') refs.push(...(data.partStockMovements || []).filter(m => partKey({ name: m.partName, model: m.partModel }) === partKey(item)).map(m => ['stock', m]));
        return JSON.stringify(refs.sort((a, b) => String(a[1].id).localeCompare(String(b[1].id))));
    };
    P.captureHistoryImportUndo = function (before, records, updated = []) {
        const changes = {};
        for (const kind of ['machines', 'partsMaster']) {
            const key = kind === 'machines' ? item => item.id : partKey;
            const previous = new Map((before[kind] || []).map(item => [key(item), item]));
            changes[kind] = (store.activeData[kind] || []).flatMap(after => {
                const prior = previous.get(key(after)) || null;
                return same(prior, after) ? [] : [{ before: prior, after, references: this.getImportReferenceSignature(before, kind, after) }];
            });
        }
        const originals = new Map((before.history || []).map(record => [record.id, record]));
        const corrections = updated.map(record => {
            const original = originals.get(record.id);
            const fields = [...new Set([...Object.keys(original), ...Object.keys(record)])].filter(key => !same(original[key], record[key]));
            const pick = item => Object.fromEntries(fields.filter(key => item[key] !== undefined).map(key => [key, item[key]]));
            return { id: record.id, recordImportBatchId: record.importBatchId ?? null, fields, before: pick(original), after: pick(record), movements: [] };
        });
        const byId = new Map(corrections.map(item => [String(item.id), item]));
        for (const move of (store.activeData.partStockMovements || []).slice((before.partStockMovements || []).length)) {
            if (move.source === 'maintenance-edit') byId.get(String(move.sourceId))?.movements.push({
                name: move.partName, model: move.partModel, delta: move.delta, unit: move.unit,
                ...(move.stockCondition === 'used' && { stockCondition: 'used' })
            });
        }
        return clone({ version: 1, records, corrections, ...changes });
    };
    P.getHistoryImportUndoEntries = function (log) {
        const current = new Map((store.activeData.history || []).map(record => [record.id, record]));
        const cancelled = new Set(log?.cancelledRecordIds || []);
        const additions = (log?.undo?.records || []).flatMap(before => {
            const record = current.get(before.id);
            return record && record.importBatchId === before.importBatchId && !cancelled.has(record.id)
                ? [{ before, record, changed: !same(before, record) }] : [];
        });
        for (const correction of log?.undo?.corrections || []) {
            const record = current.get(correction.id);
            if (!record || cancelled.has(record.id)) continue;
            if (Object.hasOwn(correction, 'recordImportBatchId')) {
                if ((record.importBatchId ?? null) !== correction.recordImportBatchId) continue;
            } else if (record.importBatchId && record.createdAt && log.at && new Date(record.createdAt) > new Date(log.at)) {
                continue;
            }
            const changed = correction.fields.some(key => !same(correction.after[key], record[key]));
            const before = applyFields({ ...record }, correction.fields, correction.after);
            additions.push({ before, record, changed, correction });
        }
        return additions;
    };
    P.createHistoryImportUndoPlan = function (id) {
        const log = this.getHistoryImportLogs().find(item => item.id === id);
        if (log?.undo?.version !== 1) throw Error('この取り込みには取消用の記録がありません。');
        return { id, log: clone(log), entries: clone(this.getHistoryImportUndoEntries(log)), department: store.data.currentDepartmentId,
            snapshot: JSON.stringify(store.activeData), selected: new Set(this.getHistoryImportUndoEntries(log).filter(e => !e.changed).map(e => e.record.id)) };
    };
    P.getHistoryImportUndoStock = function (selected, batchId) {
        const additions = selected.filter(entry => !entry.correction).map(entry => entry.record);
        const changes = this.getHistoryStockReversalParts(additions, store.activeData).map(part => ({
            ...part, source: 'import-undo', sourceId: batchId, reason: '取込取消（履歴に伴う在庫変更を戻す）'
        }));
        for (const { correction } of selected) {
            for (const move of correction?.movements || []) {
                if (move.detachedPart) continue;
                changes.push({ ...move, delta: -move.delta, source: 'maintenance-edit', sourceId: correction.id, reason: 'CSV訂正の取消（使用数を戻す）' });
            }
        }
        const balances = new Map();
        for (const { name, model, delta, unit, stockCondition = 'unused' } of changes) {
            const master = store.getPartMaster(name, model);
            if (!master) throw Error(`部品「${name}」の在庫を確認できません。`);
            const key = JSON.stringify([master.name, master.model || '', stockCondition]);
            if (!balances.has(key)) {
                const before = MaintenanceStore.partStockBalance(master, stockCondition);
                if (before == null) throw Error('「' + master.name + '」の現在庫を部品カードで確認してください。');
                balances.set(key, { ...(stockCondition === 'used' && { stockCondition }), partName: master.name, partModel: master.model || '', unit: master.unit || '個', before, after: before });
            }
            const balance = balances.get(key);
            balance.after = MaintenanceStore.addStockQuantities(balance.after, MaintenanceStore.stockQuantity(master, delta, unit));
        }
        return { changes, balances: [...balances.values()].filter(move => move.before !== move.after) };
    };
    P.commitHistoryImportUndo = async function (plan) {
        if (plan.saving || !plan.selected.size) return false;
        const validate = () => {
            if (plan.department !== store.data.currentDepartmentId || plan.snapshot !== JSON.stringify(store.activeData)) throw Error('確認中にデータが変わりました。取消画面を開き直して再確認してください。');
        };
        plan.saving = true; plan.error = '';
        try {
            validate();
            const selected = plan.entries.filter(e => plan.selected.has(e.record.id) && !(e.correction && e.changed));
            if (!selected.length) return false;
            const ids = new Set(selected.filter(e => !e.correction).map(e => e.record.id));
            const restored = { machines: 0, partsMaster: 0 };
            await store.runAtomicSaveBatch(() => {
                validate(); // Recheck after any earlier queued save has finished.
                const data = store.activeData;
                const { changes, balances } = this.getHistoryImportUndoStock(selected, plan.id);
                this.confirmMaintenanceStockBalances(balances, 'この在庫数でCSVの取り込みを取り消しますか？');
                // Return used quantities before issuing any that are needed by another correction in this batch.
                for (const { name, model, delta, ...options } of changes.sort((a, b) =>
                    Number(b.stockCondition === 'used' && b.delta > 0) - Number(a.stockCondition === 'used' && a.delta > 0))) {
                    if (!store.adjustStock(name, model, delta, options)) throw Error(`部品「${name}」の在庫を確認できません。`);
                }
                data.history = data.history.filter(record => !ids.has(record.id));
                const removedIds = new Set([...ids].map(String));
                MaintenanceStore.clearSuddenHistoryLinks(data, id => removedIds.has(id));
                const current = new Map(data.history.map(record => [record.id, record]));
                const restoredLinks = [];
                for (const { correction } of selected) {
                    if (!correction) continue;
                    const record = current.get(correction.id);
                    const previous = { ...record };
                    applyFields(record, correction.fields, correction.before);
                    if (record.taskId == null || record.taskId === '' || !correction.fields.some(key => ['taskId', 'machineId', 'date', 'scheduledDate'].includes(key))) continue;
                    const task = this.findScheduledTask(record.taskId, record.machineId);
                    const due = this.getHistoryScheduledDate(record, task);
                    if (String(previous.taskId ?? '') !== String(record.taskId) || String(previous.machineId ?? '') !== String(record.machineId ?? '') || this.getHistoryScheduledDate(previous, task) !== due) {
                        restoredLinks.push({ record, task, due });
                    }
                }
                for (const { record, task, due } of restoredLinks) {
                    if (!task || !this.matchesScheduledTaskMachine(task, record.machineId) || !due || !this.isScheduledTaskOccurrenceDate(task, due)) {
                        throw Error('取込前の予定が変更されているため、元の完了記録を復元できません。');
                    }
                    if (this.findScheduledTaskCompletion(task, due, data.history, record.id)) throw Error(`${due} の予定には別の完了記録があるため、この訂正を取り消せません。`);
                }
                const openOrders = data.partOrders?.length ? store.getOpenPartOrderIndex() : null;
                const replacementTargets = new Set((data.partsMaster || [])
                    .filter(part => part.replacedBy)
                    .map(({ replacedBy }) => store.getPartMaster(replacedBy.name, replacedBy.model)));
                for (const kind of ['machines', 'partsMaster']) {
                    const key = kind === 'machines' ? item => item.id : partKey;
                    for (const change of plan.log.undo[kind] || []) {
                        if (change.detachedPart) continue;
                        const index = data[kind].findIndex(item => key(item) === key(change.after));
                        if (index < 0 || !same(data[kind][index], change.after)) continue;
                        if (kind === 'partsMaster') {
                            const part = data[kind][index];
                            if ((!change.before && replacementTargets.has(part)) || openOrders?.(part).length) continue;
                        }
                        if (this.getImportReferenceSignature(data, kind, change.after) !== change.references) continue;
                        if (change.before) data[kind][index] = clone(change.before); else data[kind].splice(index, 1);
                        restored[kind]++;
                    }
                }
                const log = data.historyImportLogs.find(item => item.id === plan.id);
                log.cancelledRecordIds = [...new Set([...(log.cancelledRecordIds || []), ...selected.map(e => e.record.id)])];
                log.lastCancelledAt = new Date().toISOString();
            });
            plan.result = { removed: ids.size, ...restored }; plan.dialog?.close();
            this.showToast?.(`${selected.length}件の取り込みを取り消しました。`, 'success');
            this.updateDataLists(); this.updateHistoryPeriodOptions(); this.renderHistory(); this.renderCalendar();
            this.openHistoryImportModal?.(); return true;
        } catch (error) { plan.error = error.message || String(error); return false; }
        finally { plan.saving = false; }
    };
    P.openHistoryImportUndo = function (id) {
        let plan; try { plan = this.createHistoryImportUndoPlan(id); } catch (error) { this.showToast?.(error.message, 'warning'); return; }
        const dialog = node('dialog', null, document.body); dialog.className = 'history-import-review history-import-undo'; plan.dialog = dialog;
        node('h3', '取り込みを取り消す', dialog); node('p', plan.log.fileName, dialog);
        node('p', '編集済みの記録は最初は選択していません。差分を確認して選んでください。関連マスターは、変更や追加の利用がなければ取込前に戻します。在庫は取込後の編集による増減だけ戻します。', dialog);
        const status = node('p', null, dialog); status.setAttribute('role', 'status');
        const stockPreview = node('div', null, dialog); stockPreview.setAttribute('aria-live', 'polite');
        const error = node('p', null, dialog); error.className = 'history-import-review-error'; error.setAttribute('role', 'alert');
        const list = node('div', null, dialog); list.className = 'history-import-review-list';
        const footer = node('div', null, dialog); footer.className = 'history-import-review-actions'; let page = 0;
        const button = (title, action) => { const b = node('button', title, footer); b.type = 'button'; b.className = 'secondary-btn'; b.onclick = action; return b; };
        const previous = button('前へ', () => { page--; render(); }), next = button('次へ', () => { page++; render(); });
        button('閉じる', () => { if (!plan.saving) dialog.close(); });
        const save = button('選択した記録を取り消す', async () => {
            if (plan.saving) return;
            const controls = [...dialog.querySelectorAll('button,input')]; controls.forEach(c => c.disabled = true);
            if (!await this.commitHistoryImportUndo(plan)) { controls.forEach(c => c.disabled = false); render(); }
        }); save.className = 'danger-btn'; save.id = 'history-import-undo-save';
        const summary = () => {
            status.textContent = `対象 ${plan.entries.length}件・編集済み ${plan.entries.filter(e => e.changed).length}件・選択 ${plan.selected.size}件（${page + 1}/${Math.max(1, Math.ceil(plan.entries.length / 50))}ページ）`;
            save.disabled = !plan.selected.size; error.textContent = plan.error || ''; error.hidden = !plan.error;
            stockPreview.replaceChildren();
            try {
                const { balances } = this.getHistoryImportUndoStock(plan.entries.filter(e => plan.selected.has(e.record.id) && !(e.correction && e.changed)), plan.id);
                for (const { partName, partModel, before, after, unit, stockCondition } of balances) {
                    const shortage = after < 0 && after < before ? `（不足 ${-after}${unit}）` : '';
                    node('p', `${partName}${partModel ? ' [' + partModel + ']' : ''}　${stockCondition === 'used' ? '中古在庫' : '現在庫'} ${before}${unit} → 取消後 ${after}${unit}${shortage}`, stockPreview);
                }
            } catch (stockError) {
                error.textContent = stockError.message; error.hidden = false; save.disabled = true;
            }
        };
        const render = () => {
            list.replaceChildren(); previous.disabled = page === 0; next.disabled = (page + 1) * 50 >= plan.entries.length;
            for (const e of plan.entries.slice(page * 50, page * 50 + 50)) {
                const section = node('section', null, list), label = node('label', null, section), check = node('input', null, label);
                check.type = 'checkbox'; check.checked = plan.selected.has(e.record.id); check.dataset.undoRecord = e.record.id;
                check.disabled = !!(e.correction && e.changed);
                node('strong', `${e.record.date} / ${this.getHistoryDisplayText(e.record)}${e.changed ? '（編集済み）' : ''}`, label);
                if (e.correction) node('p', e.changed ? '訂正した項目が再編集されています。現在の履歴で内容を確認してください。' : 'CSVで訂正した項目を取込前の値に戻します。', section);
                check.onchange = () => { if (check.checked) plan.selected.add(e.record.id); else plan.selected.delete(e.record.id); summary(); };
                if (e.changed) {
                    const details = node('details', null, section); details.open = true; node('summary', '取込時からの変更', details);
                    const describe = record => ({ '日付': record.date, '機械': store.activeData.machines.find(m => m.id === record.machineId)?.name || record.machineId, ...this.getHistoryImportDetails(record) });
                    const before = describe(e.before), after = describe(e.record); let shown = 0;
                    for (const key of Object.keys(before)) if (before[key] !== after[key]) { node('p', `${key}：${before[key] || '未入力'} → ${after[key] || '未入力'}`, details); shown++; }
                    if (!shown) node('p', '写真・付帯情報などの変更があります。元の履歴も確認してください。', details);
                }
            }
            if (!plan.entries.length) node('p', '取消対象の記録はありません。', list);
            summary(); list.scrollTop = 0;
        };
        dialog.addEventListener('cancel', event => { if (plan.saving) event.preventDefault(); });
        dialog.addEventListener('close', () => dialog.remove(), { once: true }); render(); dialog.showModal();
    };
})();
