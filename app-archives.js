(function () {
    if (typeof MaintenanceApp === 'undefined') return;

    const pendingOperationKey = 'maintenance_pending_admin_operation';

    function hasLogTarget(data, target) {
        const records = target.view === 'machine' ? data?.machines : data?.history;
        return records?.some(item => String(item.id) === String(target.id) && (target.view !== 'guide' || !!item.guide));
    }

    class MaintenanceAppArchiveMethods extends MaintenanceApp {
    archiveWorkerFromWorktime(name) {
        if (confirm(`${name}さんをアーカイブしますか？\n（スキルマップに表示されなくなります。過去の作業実績は「旧作業者合計」に含まれます）`)) {
            store.toggleWorkerArchive(name);
            this.renderWorkTime();
        }
    }

    openWorkerMaintenance() {
        this.renderWorkerMaintenanceModal();
    }

    createEmptyDepartmentData() {
        return {
            machines: [],
            tasks: [],
            history: [],
            partsMaster: [],
            workerCandidates: [],
            archivedWorkers: [],
            archivedTasks: [],
            archivedParts: [],
            deletedPartKeys: [],
            skillEvaluations: {},
            manualSkills: [],
            worktimeMemo: '',
            archivedMaintenanceTasks: [],
            archivedGuides: [],
            machineCategories: [],
            archivedMachineCategories: [],
            memos: {},
            localTodos: [],
            localTodoWorkers: [{ id: 'default', name: '共通・未設定' }],
            localTodoLogs: [],
            historyImportLogs: [],
            shiftNotebooks: {},
            shiftNotebookGroupPresets: [],
            shiftNotebookMemberTypes: {},
            shiftNotebookMemberOrder: [],
            shiftNotebookTags: ['通常', '注意', '至急'],
            shiftNotebookRowGroups: ['4号L', '5号L'],
            archivedSuggestions: { errorNo: [], content: [], cause: [], notes: [], workers: [], partName: [], partModel: [], partSerial: [] },
            dokateiCounters: [
                { location: '', lastDate: '' },
                { location: '', lastDate: '' },
                { location: '', lastDate: '' }
            ]
        };
    }

    getInitialDataModeInfo(mode = 'empty') {
        const labels = {
            empty: '完全初期化',
            keep_current_dept: '現在の部署だけ残す',
            keep_machines: '機械マスタだけ残す',
            keep_categories: '装置区分だけ残す',
            keep_workers: '作業者候補だけ残す'
        };
        return { key: mode, label: labels[mode] || labels.empty };
    }

    getCurrentWorkerNames() {
        return store.getWorkers().sort((a, b) => a.localeCompare(b, 'ja'));
    }

    createInitialDepartmentData(mode = 'empty') {
        const data = this.createEmptyDepartmentData();
        const active = store.activeData || {};
        if (mode === 'keep_current_dept') {
            return JSON.parse(JSON.stringify(store.getDepartmentBackupData(store.data.currentDepartmentId, active)));
        }
        if (mode === 'keep_machines') {
            data.machines = JSON.parse(JSON.stringify(active.machines || []));
            data.machineCategories = [...new Set([
                ...(active.machineCategories || []),
                ...(data.machines || []).map(m => m.category).filter(Boolean)
            ])].sort((a, b) => a.localeCompare(b, 'ja'));
        } else if (mode === 'keep_categories') {
            data.machineCategories = [...(active.machineCategories || [])];
        } else if (mode === 'keep_workers') {
            data.workerCandidates = this.getCurrentWorkerNames();
            if (data.workerCandidates.length) {
                data.localTodoWorkers = data.workerCandidates.map((name, index) => ({ id: `worker_${index + 1}`, name }));
            }
        }
        return data;
    }

    getCurrentDeptSkillExportData() {
        const { skillEvaluations = {}, manualSkills = [] } = store.activeData;
        return { skillEvaluations, manualSkills };
    }

    getBrokenDataReport() {
        const active = store.activeData || {};
        const tasks = active.tasks || [];
        const histories = active.history || [];
        const machines = active.machines || [];
        const taskIds = new Set(tasks.map(t => String(t.id)));
        const historyIds = new Set(histories.map(h => String(h.id)));
        const machineIds = new Set(machines.map(m => String(m.id ?? '')).filter(Boolean));
        const owners = this.getScheduledTaskOwners();

        const skillKeys = new Set();
        const findTask = MaintenanceStore.scheduledTaskLookup(tasks);
        histories.filter(h => (h.isManualGuide || h.isFirstTime !== false) && !h.hideFromSkillMap).forEach(h => {
            skillKeys.add(String(this.getHistorySkillItem(h, findTask).key));
        });
        const manualSkills = active.manualSkills || [];
        for (const skill of manualSkills) {
            if (skill?.id != null && skill.id !== '') skillKeys.add(String(skill.id));
        }

        return {
            archivedMaintenanceTasks: (active.archivedMaintenanceTasks || []).filter(id => !taskIds.has(String(id))),
            archivedGuides: (active.archivedGuides || []).filter(id => !historyIds.has(String(id))),
            archivedTasks: (active.archivedTasks || []).filter(key => !skillKeys.has(String(key))),
            missingMachineHistories: histories.filter(h => !h.isManualGuide && (String(h.machineId ?? '') || String(h.taskId ?? ''))
                && this.isMissingHistoryMachine(h, machineIds.has(this.getHistoryMachineId(h, owners)))).map(h => h.id)
        };
    }

    getBrokenDataDetailRows(report = this.getBrokenDataReport()) {
        const active = store.activeData || {};
        const histories = active.history || [];
        const machines = store.getMachines(true);
        const rows = [];
        const addRows = (type, label, ids) => {
            (ids || []).forEach(id => {
                let title = String(id);
                let action = '';
                if (type === 'missingMachineHistories') {
                    const h = histories.find(item => String(item.id) === String(id));
                    const machineId = h && this.getHistoryMachineId(h);
                    const machineName = machines.find(m => String(m.id) === machineId)?.name || (machineId ? `機械ID: ${machineId}` : '機械不明');
                    title = h ? `${h.date || '日付なし'} / ${machineName} / ${this.getHistoryDisplayText(h) || h.errorContent || h.notes || '内容なし'}` : `履歴ID: ${id}`;
                    action = h ? `<button class="secondary-btn" onclick="app.closeModal(); app.openHistoryEditForm('${this.escapeJs(id)}')">履歴を開く</button>` : '';
                } else {
                    action = `<button class="danger-btn" onclick="app.cleanupBrokenDataReferences()">参照を自動修復</button>`;
                }
                rows.push({ type, label, id, title, action });
            });
        };
        addRows('archivedMaintenanceTasks', '周期設定参照', report.archivedMaintenanceTasks);
        addRows('archivedGuides', '手順書参照', report.archivedGuides);
        addRows('archivedTasks', 'スキル除外参照', report.archivedTasks);
        addRows('missingMachineHistories', '機械不明履歴', report.missingMachineHistories);
        return rows;
    }

    getBrokenDataCount(report = this.getBrokenDataReport()) {
        return Object.values(report).reduce((sum, list) => sum + (Array.isArray(list) ? list.length : 0), 0);
    }

    downloadJsonText(filename, jsonText, toastMessage = '') {
        const blob = new Blob([jsonText], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        try { a.click(); }
        catch (error) {
            URL.revokeObjectURL(url);
            throw error;
        }
        setTimeout(() => URL.revokeObjectURL(url), 5000);
        if (toastMessage) this.showToast?.(toastMessage, 'success');
    }

    beginVerifiedSafetyBackup(filename) {
        if (typeof window.showSaveFilePicker !== 'function') return { kind: 'download' };
        let picker;
        try {
            // The picker must open in the button's user gesture, before backup creation awaits.
            picker = window.showSaveFilePicker({
                id: 'maintenance-safety-backup',
                suggestedName: filename,
                types: [{ description: 'JSON ファイル', accept: { 'application/json': ['.json'] } }]
            });
        } catch (error) {
            picker = Promise.reject(error);
        }
        // Handle a picker rejection even if the user cancels a later confirmation.
        return { kind: 'file', outcome: Promise.resolve(picker).then(handle => ({ handle }), error => ({ error })) };
    }

    async confirmDownloadedSafetyBackup(filename, jsonText, initialDownloadError = null) {
        const explanation = `${filename} を保存した場所から選び直してください。ファイルの内容を照合してから続行します。`;
        const dialog = document.createElement?.('dialog');
        if (!dialog || !document.body?.appendChild) {
            throw new Error('保存したバックアップJSONを照合する画面を開けませんでした。');
        }
        const nativeDialog = typeof dialog.showModal === 'function';
        if (!nativeDialog) dialog.setAttribute('open', '');
        const backdrop = nativeDialog ? null : document.createElement('div');
        const expected = new Blob([jsonText], { type: 'application/json' });
        const previousFocus = document.activeElement;
        return new Promise(resolve => {
            let settled = false;
            const finish = result => {
                if (settled) return;
                settled = true;
                if (nativeDialog) dialog.close();
                dialog.remove();
                backdrop?.remove();
                if (previousFocus?.isConnected !== false) previousFocus?.focus?.();
                resolve(result);
            };
            const title = document.createElement('h3');
            title.textContent = 'バックアップの保存確認';
            title.id = 'safety-backup-confirm-title';
            const message = document.createElement('p');
            message.textContent = explanation;
            const downloadAgain = document.createElement('button');
            downloadAgain.type = 'button';
            downloadAgain.className = 'secondary-btn';
            downloadAgain.textContent = initialDownloadError ? 'バックアップをダウンロード' : 'バックアップを再ダウンロード';
            downloadAgain.addEventListener('click', () => {
                try {
                    this.downloadJsonText(filename, jsonText);
                    status.textContent = 'ダウンロードしたファイルを保存先から選び直してください。';
                    downloadAgain.textContent = 'バックアップを再ダウンロード';
                } catch (error) {
                    status.textContent = `ダウンロードできませんでした。${error.message || 'ブラウザー設定を確認してください。'}`;
                }
            });
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '.json,application/json';
            input.setAttribute('aria-label', '保存したバックアップJSONを選択');
            const status = document.createElement('p');
            status.setAttribute('role', 'status');
            status.textContent = initialDownloadError
                ? `ダウンロードを開始できませんでした。上のボタンから再試行してください。${initialDownloadError.message || ''}`
                : '保存したファイルを選択してください。確認が終わるまで現在のデータは変更しません。';
            const cancel = document.createElement('button');
            cancel.type = 'button';
            cancel.className = 'secondary-btn';
            cancel.textContent = '中止';
            cancel.addEventListener('click', () => finish(null));
            input.addEventListener('change', async () => {
                const file = input.files?.[0];
                if (!file) return;
                input.disabled = true;
                status.textContent = '保存したファイルを照合中…';
                try {
                    if (file.size !== expected.size) throw new Error('ファイルの容量がバックアップと一致しません。');
                    for (let offset = 0; offset < expected.size; offset += 1024 * 1024) {
                        const end = Math.min(expected.size, offset + 1024 * 1024);
                        const [actualBytes, expectedBytes] = await Promise.all([
                            file.slice(offset, end).arrayBuffer(), expected.slice(offset, end).arrayBuffer()
                        ]);
                        const actual = new Uint8Array(actualBytes);
                        const wanted = new Uint8Array(expectedBytes);
                        if (actual.length !== wanted.length || actual.some((byte, index) => byte !== wanted[index])) {
                            throw new Error('ファイルの内容がバックアップと一致しません。');
                        }
                    }
                    finish({ filename: file.name || filename, method: 'verified-download' });
                } catch (error) {
                    status.textContent = `${error.message} 保存したバックアップJSONを選び直してください。`;
                    input.disabled = false;
                    input.value = '';
                }
            });
            dialog.className = 'safety-backup-confirm-dialog';
            dialog.style.cssText = `max-width:min(540px,calc(100vw - 32px));border:1px solid var(--border,#cbd5e1);border-radius:12px;padding:24px;background:var(--background,#fff);color:var(--text-primary,#111827);box-shadow:0 16px 48px rgba(0,0,0,.3);${nativeDialog ? '' : 'position:fixed;z-index:99999;top:50%;left:50%;transform:translate(-50%,-50%);'}`;
            dialog.setAttribute('role', 'dialog');
            dialog.setAttribute('aria-modal', 'true');
            dialog.setAttribute('aria-labelledby', title.id);
            dialog.addEventListener('cancel', event => { event.preventDefault(); finish(null); });
            dialog.addEventListener('keydown', event => {
                if (event.key === 'Escape') { event.preventDefault(); finish(null); }
                if (!nativeDialog && event.key === 'Tab') {
                    if (event.shiftKey && document.activeElement === downloadAgain) { event.preventDefault(); cancel.focus(); }
                    else if (!event.shiftKey && document.activeElement === cancel) { event.preventDefault(); downloadAgain.focus(); }
                }
            });
            dialog.append(title, message, downloadAgain, input, status, cancel);
            if (backdrop) {
                backdrop.style.cssText = 'position:fixed;inset:0;z-index:99998;background:rgba(0,0,0,.55);';
                document.body.appendChild(backdrop);
            }
            document.body.appendChild(dialog);
            if (nativeDialog) dialog.showModal();
            (initialDownloadError ? downloadAgain : input).focus();
        });
    }

    async saveVerifiedSafetyBackup(filename, jsonText, request, toastMessage = '') {
        store.assertStorageWritable?.();
        if (!request) throw new Error('バックアップの保存先を確認できません。');
        if (request.kind === 'file') {
            const { handle, error } = await request.outcome;
            if (error?.name === 'AbortError') return null;
            if (handle) {
                if (/^(?:latest|previous|protected)(?:-[\d_-]+[a-f\d]*)?(?: \(\d+\))?\.json$/i.test(handle.name)) {
                    throw new Error('latest.json、previous.json、protected.json は上書きできません。退避用に別のファイル名を選択してください。');
                }
                store.assertStorageWritable?.();
                let writable;
                try {
                    writable = await handle.createWritable();
                    await writable.write(new Blob([jsonText], { type: 'application/json' }));
                    await writable.close();
                    if (toastMessage) this.showToast?.(toastMessage, 'success');
                    return { filename: handle.name || filename, method: 'file' };
                } catch (writeError) {
                    try { await writable?.abort?.(); } catch (_) {}
                    throw writeError;
                }
            }
            if (error) console.warn('直接保存を利用できず、ダウンロードで保存確認します。', error);
        }
        let downloadError = null;
        try { this.downloadJsonText(filename, jsonText); }
        catch (error) { downloadError = error; }
        const verified = await this.confirmDownloadedSafetyBackup(filename, jsonText, downloadError);
        if (verified && toastMessage) this.showToast?.(toastMessage, 'success');
        return verified;
    }

    assertSafetyBackupSourceUnchanged(dataRef, saveRevision) {
        if (store.data !== dataRef || store._saveRequestedRevision !== saveRevision) {
            throw new Error('バックアップ中に現在のデータが変更されました。もう一度バックアップしてから実行してください。');
        }
    }

    getAdminDataCounts(data = store.activeData || {}) {
        const skillEvaluations = data.skillEvaluations || {};
        const manualSkills = data.manualSkills || [];
        const skillEvaluationCount = Object.values(skillEvaluations || {}).reduce((sum, evals) => sum + Object.keys(evals || {}).length, 0);
        return {
            machines: (data.machines || []).length,
            tasks: (data.tasks || []).length,
            history: (data.history || []).length,
            parts: (data.partsMaster || []).length,
            memos: Object.keys(data.memos || {}).length,
            skillEvaluations: skillEvaluationCount,
            manualSkills: manualSkills.length
        };
    }

    getAdminBackupLogKey() {
        return 'maintenance_admin_backup_logs_global';
    }

    getAdminOperationLogKey() {
        return 'maintenance_admin_operation_logs_global';
    }

    getAdminOperationLogs() {
        try {
            const logs = JSON.parse(localStorage.getItem(this.getAdminOperationLogKey()) || '[]');
            return Array.isArray(logs) ? logs.filter(log => log && typeof log === 'object') : [];
        } catch (e) {
            return [];
        }
    }

    saveAdminOperationLogs(logs) {
        localStorage.setItem(this.getAdminOperationLogKey(), JSON.stringify((logs || []).slice(0, 80)));
    }

    recordAdminOperationLog(type, title, detail = '', target = {}, departmentId = store.data.currentDepartmentId) {
        const logs = this.getAdminOperationLogs();
        logs.unshift({
            id: `op_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            at: new Date().toISOString(),
            departmentId,
            departmentName: store.data.departments.find(d => String(d.id) === String(departmentId))?.name || '',
            type,
            title,
            detail,
            target
        });
        this.saveAdminOperationLogs(logs);
    }

    getAdminOperationLogDepartment(log) {
        const departments = store.data.departments;
        if (log.departmentId != null) return departments.find(d => String(d.id) === String(log.departmentId));
        const target = log.target || {};
        if (target.id != null && ['guide', 'history', 'machine'].includes(target.view)) {
            const owners = departments.filter(d => hasLogTarget(store.data.deptData[d.id], target));
            return owners.length === 1 ? owners[0] : null;
        }
        return departments.length === 1 ? departments[0] : null;
    }

    clearAdminOperationLogs() {
        if (!confirm('操作ログの表示だけを消去しますか？\n保存済みデータやバックアップJSONは削除されません。')) return;
        this.saveAdminOperationLogs([]);
        this.renderWorkerMaintenanceModal();
    }

    requireDangerConfirm(title, detail = '', keyword = '実行') {
        const ok = confirm(`${title}\n\n${detail}\n\nこの操作は影響が大きい可能性があります。続行しますか？`);
        if (!ok) return false;
        const typed = prompt(`確認のため「${keyword}」と入力してください。`);
        return typed === keyword;
    }

    getAdminBackupLogs() {
        try {
            return JSON.parse(localStorage.getItem(this.getAdminBackupLogKey()) || '[]');
        } catch (e) {
            return [];
        }
    }

    saveAdminBackupLogs(logs) {
        localStorage.setItem(this.getAdminBackupLogKey(), JSON.stringify((logs || []).slice(0, 20)));
    }

    recordAdminBackupLog(type, filename, counts = this.getAdminDataCounts()) {
        const labels = {
            manual: '手動バックアップ',
            repair: '修復前バックアップ',
            import: '取込前バックアップ'
        };
        const logs = this.getAdminBackupLogs();
        logs.unshift({
            id: `backup_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            at: new Date().toISOString(),
            type,
            label: labels[type] || 'バックアップ',
            filename,
            counts
        });
        this.saveAdminBackupLogs(logs);
    }

    formatAdminBackupTime(iso) {
        const d = new Date(iso);
        if (isNaN(d.getTime())) return iso || '-';
        return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    }

    renderAdminBackupLogPanel() {
        const logs = this.getAdminBackupLogs();
        return `
            <div class="admin-backup-panel ${logs.length ? '' : 'empty'}">
                <div class="admin-backup-head">
                    <div>
                        <b><i class="fa-solid fa-clock-rotate-left"></i> バックアップ履歴</b>
                        <span>この部署で出力した手動・取込前・修復前バックアップを記録します。</span>
                    </div>
                    ${logs.length ? `<button class="secondary-btn" onclick="app.clearAdminBackupLogs()">履歴を消去</button>` : ''}
                </div>
                <div class="admin-backup-list">
                    ${logs.length === 0 ? '<p>まだバックアップ履歴はありません。</p>' : logs.slice(0, 6).map(log => `
                        <div class="admin-backup-item">
                            <i class="fa-solid ${log.type === 'repair' ? 'fa-screwdriver-wrench' : (log.type === 'import' ? 'fa-upload' : 'fa-shield')}"></i>
                            <div>
                                <b>${this.escapeHtml(log.label)}</b>
                                <span>${this.escapeHtml(this.formatAdminBackupTime(log.at))} / ${this.escapeHtml(log.filename || '-')}</span>
                                <small>機械 ${log.counts?.machines || 0} / 履歴 ${log.counts?.history || 0} / 周期 ${log.counts?.tasks || 0} / スキル ${log.counts?.skillEvaluations || 0}</small>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    renderAdminOperationLogPanel() {
        const logs = this.getAdminOperationLogs();
        return `
            <div class="admin-operation-panel ${logs.length ? '' : 'empty'}">
                <div class="admin-backup-head">
                    <div>
                        <b><i class="fa-solid fa-clipboard-list"></i> 操作ログ</b>
                        <span>アーカイブ復元・参照修復・完全削除など、管理画面で実行した操作を残します。</span>
                    </div>
                    ${logs.length ? `<button class="secondary-btn" onclick="app.clearAdminOperationLogs()">ログを消去</button>` : ''}
                </div>
                <div class="admin-operation-list">
                    ${logs.length === 0 ? '<p>まだ操作ログはありません。</p>' : logs.slice(0, 10).map(log => {
                        const department = this.getAdminOperationLogDepartment(log);
                        const isBackup = log.target?.tab === 'backup';
                        const canOpen = isBackup || !!department;
                        const label = isBackup ? '全体' : department?.name || (log.departmentId != null
                            ? `${log.departmentName || '操作元の部署'}（削除済み）` : '操作元の部署を特定できません');
                        return `
                        <button type="button" class="admin-operation-item ${this.escapeHtml(log.type || '')}" data-log-id="${this.escapeHtml(log.id)}" onclick="app.openAdminOperationLogTarget(this.dataset.logId)" ${canOpen ? '' : 'disabled'}>
                            <i class="fa-solid ${log.type === 'delete' ? 'fa-trash-can' : (log.type === 'repair' ? 'fa-broom' : (log.type === 'archive' ? 'fa-box-archive' : 'fa-arrow-rotate-left'))}"></i>
                            <div>
                                <b>${this.escapeHtml(log.title || '-')}</b>
                                <span>${this.escapeHtml(label)} / ${this.escapeHtml(this.formatAdminBackupTime(log.at))}${log.detail ? ` / ${this.escapeHtml(log.detail)}` : ''}</span>
                            </div>
                            ${canOpen ? '<small><i class="fa-solid fa-arrow-up-right-from-square"></i></small>' : ''}
                        </button>`;
                    }).join('')}
                </div>
            </div>
        `;
    }

    findAdminOperationLog(id) {
        return this.getAdminOperationLogs().find(log => String(log.id) === String(id));
    }

    findHistoryByLogDetail(detail = '') {
        const needle = MaintenanceStore.toHalfWidthLower(detail);
        if (!needle) return null;
        return (store.activeData.history || []).find(h => {
            const machine = store.getMachines(true).find(m => String(m.id) === String(h.machineId));
            const text = `${h.id || ''} ${h.date || ''} ${machine?.name || ''} ${this.getHistoryDisplayText(h) || ''} ${h.errorContent || ''} ${h.notes || ''}`;
            return MaintenanceStore.toHalfWidthLower(text).includes(needle);
        });
    }

    findMachineByLogDetail(detail = '') {
        const needle = MaintenanceStore.toHalfWidthLower(detail);
        if (!needle) return null;
        return store.getMachines(true).find(m => {
            const text = `${m.id || ''} ${m.name || ''} ${m.model || ''} ${m.category || ''}`;
            return MaintenanceStore.toHalfWidthLower(text).includes(needle);
        });
    }

    resumeAdminOperationLog() {
        let pending;
        try {
            pending = JSON.parse(sessionStorage.getItem(pendingOperationKey) || 'null');
            if (pending) sessionStorage.removeItem(pendingOperationKey);
        } catch (_) { return; }
        if (!pending || String(pending.departmentId) !== String(store.data.currentDepartmentId)) return;
        const log = this.findAdminOperationLog(pending.id);
        if (log && String(this.getAdminOperationLogDepartment(log)?.id) === String(pending.departmentId)) {
            return this.openAdminOperationLogTarget(log.id);
        }
    }

    async openAdminOperationLogTarget(id) {
        if (this._modalSaveInProgress || this._departmentDeleteInProgress) return;
        const log = this.findAdminOperationLog(id);
        if (!log) return;
        const target = log.target || {};
        if (target.tab !== 'backup') {
            const department = this.getAdminOperationLogDepartment(log);
            if (!department) return this.showToast('操作元の部署を特定できません。', 'warning');
            if (target.view && target.id != null && !hasLogTarget(store.data.deptData[department.id], target)) {
                return this.showToast('操作元の部署に対象の記録が見つかりません。', 'warning');
            }
            if (String(department.id) !== String(store.data.currentDepartmentId)) {
                this._modalSaveInProgress = true;
                try {
                    sessionStorage.setItem(pendingOperationKey, JSON.stringify({ id: log.id, departmentId: department.id }));
                    await this.persistDepartmentSelection(department.id);
                } catch (error) {
                    try { sessionStorage.removeItem(pendingOperationKey); } catch (_) {}
                    this._modalSaveInProgress = false;
                    return this.showToast(`操作元の部署を開けませんでした。${error.message} もう一度お試しください。`, 'error');
                }
                location.reload();
                return;
            }
        }
        if (target.view === 'history' && target.id != null) {
            this.closeModal();
            this.switchView('history');
            return this.openHistoryEditForm(target.id);
        }
        if (target.view === 'guide' && target.id != null) {
            this.closeModal();
            return this.openGuideModal(target.id);
        }
        if (target.view === 'machine' && target.id != null) {
            this.closeModal();
            return this.openMachineModal(target.id);
        }
        if (document.getElementById('modal-container')?.dataset.modalType !== 'workers-maint') this.openWorkerMaintenance();
        if (target.tab) {
            this.setAdminManagementTab(target.tab);
            const search = document.getElementById('admin-management-search');
            if (search && target.search) {
                search.value = target.search;
                this.filterAdminManagementList(target.search);
            }
            return;
        }
        const history = this.findHistoryByLogDetail(log.detail);
        if (history) {
            this.closeModal();
            this.switchView('history');
            return this.openHistoryEditForm(history.id);
        }
        const machine = this.findMachineByLogDetail(log.detail);
        if (machine) {
            this.closeModal();
            return this.openMachineModal(machine.id);
        }
        this.setAdminManagementTab(log.title?.includes('サジェスト') ? 'suggest' : (log.title?.includes('バックアップ') ? 'backup' : 'archive'));
        const search = document.getElementById('admin-management-search');
        if (search && log.detail) {
            search.value = log.detail;
            this.filterAdminManagementList(log.detail);
        }
    }

    clearAdminBackupLogs() {
        if (!confirm('バックアップ履歴の表示だけを消去しますか？\n出力済みJSONファイルは削除されません。')) return;
        this.saveAdminBackupLogs([]);
        this.renderWorkerMaintenanceModal();
    }

    getAdminSafetySummary(brokenReport = this.getBrokenDataReport()) {
        const brokenTotal = this.getBrokenDataCount(brokenReport);
        const autoFixCount = brokenReport.archivedMaintenanceTasks.length + brokenReport.archivedGuides.length + brokenReport.archivedTasks.length;
        const qualityChecks = typeof this.getHistoryQualityChecks === 'function' ? this.getHistoryQualityChecks() : [];
        const qualityDanger = qualityChecks
            .filter(check => check.severity === 'danger')
            .reduce((sum, check) => sum + (check.groups ? check.groups.length : check.items.length), 0);
        const qualityWarning = qualityChecks
            .filter(check => check.severity === 'warning')
            .reduce((sum, check) => sum + (check.groups ? check.groups.length : check.items.length), 0);
        const backupCount = this.getAdminBackupLogs().length;
        const tasks = [];
        if (autoFixCount > 0) tasks.push({ level: 'danger', icon: 'fa-broom', text: `自動修復できる壊れた参照が ${autoFixCount}件あります`, action: 'app.cleanupBrokenDataReferences()', label: '自動修復' });
        if (brokenReport.missingMachineHistories.length > 0) tasks.push({ level: 'danger', icon: 'fa-industry', text: `機械が見つからない履歴が ${brokenReport.missingMachineHistories.length}件あります`, action: "app.closeModal(); app.switchView('history'); app.openHistoryQualityCheck?.();", label: '品質チェック' });
        if (qualityDanger > 0) tasks.push({ level: 'danger', icon: 'fa-triangle-exclamation', text: `集計に影響しやすい品質問題が ${qualityDanger}件あります`, action: "app.closeModal(); app.switchView('history'); app.openHistoryQualityCheck?.();", label: '確認' });
        if (qualityWarning > 0) tasks.push({ level: 'warning', icon: 'fa-circle-exclamation', text: `未設定などの注意項目が ${qualityWarning}件あります`, action: "app.closeModal(); app.switchView('history'); app.openHistoryQualityCheck?.();", label: '確認' });
        if (backupCount === 0) tasks.push({ level: 'warning', icon: 'fa-shield', text: 'バックアップ履歴がまだありません', action: "app.setAdminManagementTab('backup')", label: 'バックアップタブ' });
        if (tasks.length === 0) tasks.push({ level: 'ok', icon: 'fa-circle-check', text: '目立つ問題はありません', action: '', label: '' });
        const level = brokenTotal || qualityDanger ? 'danger' : (qualityWarning || backupCount === 0 ? 'warning' : 'ok');
        const labels = {
            danger: { text: '要修復', icon: 'fa-triangle-exclamation' },
            warning: { text: '注意', icon: 'fa-circle-exclamation' },
            ok: { text: '正常', icon: 'fa-circle-check' }
        };
        const details = [
            { key: 'autoFix', label: '自動修復できる参照', count: autoFixCount, level: autoFixCount ? 'danger' : 'ok', action: autoFixCount ? 'app.cleanupBrokenDataReferences()' : '', button: autoFixCount ? '自動修復' : '' },
            { key: 'broken', label: '壊れた参照合計', count: brokenTotal, level: brokenTotal ? 'danger' : 'ok', action: brokenTotal ? 'app.openBrokenDataDetailModal()' : '', button: brokenTotal ? '詳細' : '' },
            { key: 'qualityDanger', label: '重大品質問題', count: qualityDanger, level: qualityDanger ? 'danger' : 'ok', action: qualityDanger ? "app.closeModal(); app.switchView('history'); app.openHistoryQualityCheck?.();" : '', button: qualityDanger ? '品質チェック' : '' },
            { key: 'qualityWarning', label: '注意項目', count: qualityWarning, level: qualityWarning ? 'warning' : 'ok', action: qualityWarning ? "app.closeModal(); app.switchView('history'); app.openHistoryQualityCheck?.();" : '', button: qualityWarning ? '確認' : '' },
            { key: 'backup', label: 'バックアップ履歴', count: backupCount, level: backupCount ? 'ok' : 'warning', action: backupCount ? "app.setAdminManagementTab('backup')" : 'app.exportAdminBackupJson()', button: backupCount ? '履歴' : '作成' }
        ];
        return { level, label: labels[level], tasks, details, brokenTotal, qualityDanger, qualityWarning, backupCount };
    }

    renderAdminSafetyPanel(summary) {
        return `
            <div class="admin-safety-panel ${summary.level}">
                <div class="admin-safety-status">
                    <i class="fa-solid ${summary.label.icon}"></i>
                    <div>
                        <b>安全度: ${summary.label.text}</b>
                        <span>壊れた参照 ${summary.brokenTotal}件 / 重大品質 ${summary.qualityDanger}件 / 注意 ${summary.qualityWarning}件 / バックアップ履歴 ${summary.backupCount}件</span>
                        <button type="button" class="admin-safety-detail-btn" onclick="app.toggleAdminSafetyDetails(this)">
                            <i class="fa-solid fa-chevron-down"></i> 詳細
                        </button>
                    </div>
                </div>
                <div class="admin-next-actions">
                    <b><i class="fa-solid fa-list-check"></i> 次にやること</b>
                    ${summary.tasks.slice(0, 4).map(task => `
                        <div class="admin-next-action ${task.level}">
                            <span><i class="fa-solid ${task.icon}"></i> ${this.escapeHtml(task.text)}</span>
                            ${task.action ? `<button class="secondary-btn" onclick="${task.action}">${this.escapeHtml(task.label)}</button>` : ''}
                        </div>
                    `).join('')}
                </div>
                <div class="admin-safety-details" hidden>
                    ${summary.details.map(item => `
                        <div class="admin-safety-detail-row ${item.level}">
                            <span>${this.escapeHtml(item.label)}</span>
                            <b>${item.count}</b>
                            ${item.action ? `<button type="button" class="secondary-btn" onclick="${item.action}">${this.escapeHtml(item.button)}</button>` : '<em>OK</em>'}
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    toggleAdminSafetyDetails(button) {
        const panel = button?.closest('.admin-safety-panel');
        const details = panel?.querySelector('.admin-safety-details');
        if (!details) return;
        const nextHidden = !details.hidden;
        details.hidden = nextHidden;
        button.classList.toggle('open', !nextHidden);
        button.innerHTML = `<i class="fa-solid ${nextHidden ? 'fa-chevron-down' : 'fa-chevron-up'}"></i> 詳細`;
    }

    getAdminManagementTabCounts(brokenReport = this.getBrokenDataReport()) {
        const active = store.activeData || {};
        const archivedSuggestionCount = Object.values(active.archivedSuggestions || {}).reduce((sum, list) => sum + (Array.isArray(list) ? list.length : 0), 0);
        const restorable = (items, missing) => {
            const ids = new Set((items || []).map(String));
            for (const id of missing || []) ids.delete(String(id));
            return ids.size;
        };
        const archiveCount =
            restorable(active.archivedWorkers, active.deletedWorkers)
            + (active.machines || []).filter(m => m.deleted).length
            + restorable(active.archivedMachineCategories)
            + restorable(active.archivedTasks, brokenReport.archivedTasks)
            + restorable(active.archivedParts)
            + store.getArchivedMaintenanceTaskEntries().filter(entry => entry.task).length
            + restorable(active.archivedGuides, brokenReport.archivedGuides);
        const qualityChecks = typeof this.getHistoryQualityChecks === 'function' ? this.getHistoryQualityChecks() : [];
        const qualityCount = qualityChecks.reduce((sum, check) => sum + (check.groups ? check.groups.length : check.items.length), 0);
        return {
            safety: this.getBrokenDataCount(brokenReport) + qualityCount,
            backup: this.getAdminBackupLogs().length,
            archive: archiveCount,
            suggest: archivedSuggestionCount,
            log: this.getAdminOperationLogs().length
        };
    }

    getInitialDataPreview(mode = 'empty') {
        const modeInfo = this.getInitialDataModeInfo(mode);
        const currentDeptId = store.data.currentDepartmentId || 'dept_default';
        const currentDept = store.data.departments.find(d => d.id === currentDeptId);
        const deptName = currentDept?.name || '初期部署';
        const initialDeptData = this.createInitialDepartmentData(mode);
        const skillExport = mode === 'keep_current_dept'
            ? this.getCurrentDeptSkillExportData()
            : { skillEvaluations: {}, manualSkills: [] };
        const skillEvalCount = Object.values(skillExport.skillEvaluations || {}).reduce((sum, evals) => sum + Object.keys(evals || {}).length, 0);
        return {
            mode,
            modeInfo,
            deptName,
            currentDeptId,
            exportDeptId: mode === 'keep_current_dept' ? currentDeptId : 'dept_default',
            initialDeptData,
            skillExport,
            counts: {
                machines: (initialDeptData.machines || []).length,
                tasks: (initialDeptData.tasks || []).length,
                history: (initialDeptData.history || []).length,
                parts: (initialDeptData.partsMaster || []).length,
                categories: (initialDeptData.machineCategories || []).length,
                workers: store.getWorkers(initialDeptData).length,
                memos: Object.keys(initialDeptData.memos || {}).length,
                todos: (initialDeptData.localTodos || []).length,
                skillEvaluations: skillEvalCount,
                manualSkills: (skillExport.manualSkills || []).length
            }
        };
    }

    renderAdminPreviewStats(counts) {
        const labels = [
            ['machines', '機械'], ['tasks', '周期設定'], ['history', '履歴'], ['parts', '部品'],
            ['categories', '装置区分'], ['workers', '作業者候補'], ['memos', 'メモ'], ['todos', 'ToDo'],
            ['skillEvaluations', 'スキル評価'], ['manualSkills', '手動スキル']
        ];
        return labels.map(([key, label]) => `
            <div class="admin-preview-stat">
                <span>${label}</span>
                <b>${counts[key] || 0}</b>
            </div>
        `).join('');
    }

    buildInitialDataPayload(preview) {
        return {
            type: 'maintenance_initialization_json',
            initializationMode: preview.modeInfo.key,
            initializationModeLabel: preview.modeInfo.label,
            createdAt: new Date().toISOString(),
            note: 'このJSONを通常の「取込」で読み込むと、選択した初期化状態に置き換えできます。',
            mainData: {
                currentDepartmentId: preview.exportDeptId,
                departments: [{ id: preview.exportDeptId, name: preview.deptName }],
                deptData: {
                    [preview.exportDeptId]: preview.initialDeptData
                },
                settings: {
                    currentFile: 'latest.json',
                    theme: store.data.settings?.theme || 'light'
                }
            },
            skillEvaluations: preview.skillExport.skillEvaluations,
            manualSkills: preview.skillExport.manualSkills
        };
    }

    openInitialDataExportPreview() {
        const mode = document.getElementById('initial-json-mode')?.value || 'empty';
        const preview = this.getInitialDataPreview(mode);
        this.pendingInitialDataPreview = preview;
        this.openModal('initial-json-preview', '初期化用JSONの事前確認', () => {
            const content = document.getElementById('modal-content');
            content.innerHTML = `
                <div class="admin-preview-modal">
                    <div class="admin-preview-alert">
                        <i class="fa-solid fa-file-circle-plus"></i>
                        <div>
                            <b>${this.escapeHtml(preview.modeInfo.label)}</b>
                            <span>部署名: ${this.escapeHtml(preview.deptName)} / このボタンでは現在データは消えません。</span>
                        </div>
                    </div>
                    <div class="admin-preview-stats">
                        ${this.renderAdminPreviewStats(preview.counts)}
                    </div>
                    <div class="admin-preview-note">
                        <b>出力される内容</b>
                        <p>${preview.mode === 'keep_current_dept'
                            ? '現在の部署のデータとスキル評価、部署で使用しているブラウザー保存の動画・音声を含みます。'
                            : '選択した初期状態だけを含むJSONを作ります。スキル評価と手動スキルは空になります。'}</p>
                    </div>
                </div>
            `;
            const footer = document.querySelector('.modal-footer');
            if (footer) {
                footer.innerHTML = `
                    <button class="secondary-btn" onclick="app.closeModal()">キャンセル</button>
                    <button id="initial-data-export-confirm" class="primary-btn" onclick="app.confirmInitialDataExport()"><i class="fa-solid fa-download"></i> この内容で出力</button>
                `;
            }
        });
    }

    async confirmInitialDataExport() {
        if (this._initialDataExportInProgress) return;
        const preview = this.pendingInitialDataPreview || this.getInitialDataPreview(document.getElementById('initial-json-mode')?.value || 'empty');
        const button = document.getElementById('initial-data-export-confirm');
        this._initialDataExportInProgress = true;
        if (button) button.disabled = true;
        try {
            const payload = this.buildInitialDataPayload(preview);
            store.assertNoUnresolvedDurableImages?.(payload);
            const json = preview.mode === 'keep_current_dept'
                ? await this.buildCompleteBackupJson(payload, { referencedOnly: true })
                : JSON.stringify(payload, null, 2);
            if (button && !button.isConnected) return;
            this.downloadJsonText(
                `maintenance_initial_${preview.modeInfo.key}_${this.getLocalDateString()}.json`,
                json,
                '初期化用JSONを出力しました'
            );
            this.pendingInitialDataPreview = null;
            this.closeModal();
        } catch (error) {
            alert(`初期化用JSONを出力できませんでした。${error?.message || 'メディアの保存状態を確認してください。'}`);
        } finally {
            if (button) button.disabled = false;
            this._initialDataExportInProgress = false;
        }
    }

    async cleanupBrokenDataReferences() {
        if (this._repairBackupInProgress) return;
        const report = this.getBrokenDataReport();
        const cleanupCount = report.archivedMaintenanceTasks.length + report.archivedGuides.length + report.archivedTasks.length;
        if (cleanupCount <= 0) {
            alert('自動修復できる壊れた参照はありません。');
            return;
        }
        const ok = this.requireDangerConfirm(
            '壊れた参照を削除します。',
            `周期設定の参照: ${report.archivedMaintenanceTasks.length}件\n` +
            `手順書の参照: ${report.archivedGuides.length}件\n` +
            `スキル除外の参照: ${report.archivedTasks.length}件\n` +
            `機械が見つからない履歴 ${report.missingMachineHistories.length}件は自動削除せず、品質チェックで確認してください。`
        );
        if (!ok) return;
        this._repairBackupInProgress = true;
        try {
            const backupDataRef = store.data;
            const backupSaveRevision = store._saveRequestedRevision;
            const backupFilename = `maintenance_before_repair_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
            const saveRequest = this.beginVerifiedSafetyBackup(backupFilename);
            const backupJson = await this.buildCompleteBackupJson(
                store.exportAsJSON({ optimizeImages: true, mode: 'complete' })
            );
            const saved = await this.saveVerifiedSafetyBackup(
                backupFilename, backupJson, saveRequest, '修復前バックアップを保存しました'
            );
            if (!saved) return;
            this.assertSafetyBackupSourceUnchanged(backupDataRef, backupSaveRevision);
            const latestReport = this.getBrokenDataReport();
            for (const key of ['archivedMaintenanceTasks', 'archivedGuides', 'archivedTasks']) {
                if (JSON.stringify(latestReport[key]) !== JSON.stringify(report[key])) {
                    throw new Error('バックアップ中に修復対象が変更されました。もう一度確認してください。');
                }
            }
            this.recordAdminBackupLog('repair', saved.filename);
            const active = store.activeData;
            const previous = {
                archivedMaintenanceTasks: [...(active.archivedMaintenanceTasks || [])],
                archivedGuides: [...(active.archivedGuides || [])],
                archivedTasks: [...(active.archivedTasks || [])]
            };
            active.archivedMaintenanceTasks = (active.archivedMaintenanceTasks || []).filter(id => !report.archivedMaintenanceTasks.includes(id));
            active.archivedGuides = (active.archivedGuides || []).filter(id => !report.archivedGuides.includes(id));
            active.archivedTasks = (active.archivedTasks || []).filter(key => !report.archivedTasks.includes(key));
            try { await store.save({ discardQueuedOnFailure: true }); }
            catch (error) {
                for (const key of Object.keys(previous)) {
                    const current = active[key] || (active[key] = []);
                    const requiredCounts = new Map();
                    previous[key].forEach((id, index) => {
                        if (!report[key].includes(id)) return;
                        const required = (requiredCounts.get(id) || 0) + 1;
                        requiredCounts.set(id, required);
                        if (current.filter(value => value === id).length < required) {
                            current.splice(Math.min(index, current.length), 0, id);
                        }
                    });
                }
                throw error;
            }
            try {
                this.recordAdminOperationLog('repair', '壊れた参照を自動修復', `${cleanupCount}件`, { tab: 'safety' });
                this.renderWorkerMaintenanceModal();
                this.renderWorkers?.();
                this.showToast?.(`${cleanupCount}件の壊れた参照を修復しました`, 'success');
            } catch (displayError) {
                console.warn('修復後のログまたは画面更新に失敗しました。', displayError);
                alert(`${cleanupCount}件の参照を修復しました。表示に反映されない場合は画面を再読み込みしてください。`);
            }
        } catch (error) {
            console.error('修復前バックアップを作成できませんでした。', error);
            alert(`修復を実行できませんでした。${error?.message || 'バックアップを確認してください。'}`);
        } finally {
            this._repairBackupInProgress = false;
        }
    }

    openBrokenDataDetailModal() {
        const report = this.getBrokenDataReport();
        const rows = this.getBrokenDataDetailRows(report);
        this.openModal('admin-broken-data-detail', '壊れたデータの詳細', () => {
            const content = document.getElementById('modal-content');
            content.innerHTML = `
                <div class="admin-broken-detail">
                    <div class="admin-preview-alert ${rows.length ? 'danger' : 'ok'}">
                        <i class="fa-solid ${rows.length ? 'fa-triangle-exclamation' : 'fa-circle-check'}"></i>
                        <div>
                            <b>${rows.length ? `${rows.length}件の確認項目があります` : '壊れたデータは見つかりません'}</b>
                            <span>自動修復は削除済みデータへの参照だけを消します。機械不明履歴は履歴編集で確認してください。</span>
                        </div>
                    </div>
                    <div class="admin-broken-table">
                        ${rows.length === 0 ? '<p>詳細表示する項目はありません。</p>' : rows.map(row => `
                            <div class="admin-broken-row">
                                <span>${this.escapeHtml(row.label)}</span>
                                <b>${this.escapeHtml(row.title)}</b>
                                <small>ID: ${this.escapeHtml(row.id)}</small>
                                <div>${row.action}</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
            const footer = document.querySelector('.modal-footer');
            if (footer) {
                footer.innerHTML = `
                    <button class="secondary-btn" onclick="app.renderWorkerMaintenanceModal()">管理画面へ戻る</button>
                    <button class="primary-btn" onclick="app.closeModal(); app.switchView('history'); app.openHistoryQualityCheck?.();">
                        <i class="fa-solid fa-shield-halved"></i> 品質チェックを開く
                    </button>
                `;
            }
        });
    }

    exportInitialDataJson() {
        this.openInitialDataExportPreview();
    }

    async exportAdminBackupJson() {
        if (this._adminBackupInProgress) return;
        this._adminBackupInProgress = true;
        try {
            const data = await this.buildCompleteBackupJson(
                store.exportAsJSON({ optimizeImages: true, mode: 'complete' })
            );
            const filename = `maintenance_admin_backup_${this.getLocalDateString()}.json`;
            this.downloadJsonText(filename, data, '現在データのバックアップを出力しました');
            this.recordAdminBackupLog('manual', filename);
            if (document.querySelector('.admin-backup-panel')) this.renderWorkerMaintenanceModal();
        } catch (error) {
            console.error('管理バックアップを作成できませんでした。', error);
            alert(`バックアップを出力できませんでした。${error?.message || '保存先を確認してください。'}`);
        } finally {
            this._adminBackupInProgress = false;
        }
    }

    renderWorkerMaintenanceModal() {
        const coreMembers = store.getShiftNotebookPresetMemberNames({ coreOnly: true });
        const allWorkers = [...new Set([...store.getWorkers(), ...coreMembers, ...(store.activeData.archivedWorkers || [])])]
            .filter(name => !store.isWorkerDeleted(name)).sort((a, b) => a.localeCompare(b, 'ja'));

        this.openModal('workers-maint', '管理画面', () => {
            const body = document.getElementById('modal-content');
            if (!body) return;
            const brokenReport = this.getBrokenDataReport();
            const archivedMaintenance = store.getArchivedMaintenanceTaskEntries();
            const autoFixCount = brokenReport.archivedMaintenanceTasks.length + brokenReport.archivedGuides.length + brokenReport.archivedTasks.length;
            const brokenTotal = this.getBrokenDataCount(brokenReport);
            const safetySummary = this.getAdminSafetySummary(brokenReport);

            body.innerHTML = `
                <div style="padding: 10px;">
                    ${this.renderAdminSafetyPanel(safetySummary)}
                    <div class="admin-init-export-panel">
                        <div>
                            <b><i class="fa-solid fa-file-circle-plus"></i> 初期化用JSON</b>
                            <span>通常の「取込」で読み込むと、選んだ初期状態に戻せるJSONを出力します。現在のデータはこのボタンでは消えません。</span>
                        </div>
                        <div class="admin-init-export-actions">
                            <select id="initial-json-mode" title="初期化用JSONの種類">
                                <option value="empty">完全初期化</option>
                                <option value="keep_current_dept">現在の部署だけ残す</option>
                                <option value="keep_machines">機械マスタだけ残す</option>
                                <option value="keep_categories">装置区分だけ残す</option>
                                <option value="keep_workers">作業者候補だけ残す</option>
                            </select>
                            <button class="secondary-btn" onclick="app.exportAdminBackupJson()">
                                <i class="fa-solid fa-shield"></i> 現在データをバックアップ
                            </button>
                            <button class="secondary-btn" onclick="app.exportInitialDataJson()">
                                <i class="fa-solid fa-magnifying-glass"></i> 内容確認して出力
                            </button>
                        </div>
                    </div>
                    <div class="admin-repair-panel ${brokenTotal ? 'has-issues' : 'ok'}">
                        <div>
                            <b><i class="fa-solid fa-screwdriver-wrench"></i> 壊れたデータ修復</b>
                            <span>
                                周期設定参照 ${brokenReport.archivedMaintenanceTasks.length}件 / 手順書参照 ${brokenReport.archivedGuides.length}件 / スキル除外参照 ${brokenReport.archivedTasks.length}件 / 機械不明履歴 ${brokenReport.missingMachineHistories.length}件
                            </span>
                        </div>
                        <div class="admin-repair-actions">
                            <button class="secondary-btn" onclick="app.cleanupBrokenDataReferences()" ${autoFixCount ? '' : 'disabled'}>
                                <i class="fa-solid fa-broom"></i> 参照を自動修復
                            </button>
                            <button class="secondary-btn" onclick="app.openBrokenDataDetailModal()" ${brokenTotal ? '' : 'disabled'}>
                                <i class="fa-solid fa-list-ul"></i> 詳細
                            </button>
                            <button class="secondary-btn" onclick="app.closeModal(); app.switchView('history'); app.openHistoryQualityCheck?.();">
                                <i class="fa-solid fa-shield-halved"></i> 品質チェック
                            </button>
                        </div>
                    </div>
                    ${this.renderAdminBackupLogPanel()}
                    ${this.renderAdminOperationLogPanel()}
                    <p style="font-size:0.85rem; color:var(--text-light); margin-bottom:16px;">
                        退職などでスキルマップから除外したい人を「アーカイブ」へ送ります。<br>
                        アーカイブへ送っても、過去のメンテナンス記録から名前が消えることはありません。
                    </p>
                    </div>

                    <div style="max-height: 300px; overflow-y: auto; border:1px solid var(--border); border-radius:8px;">
                        <table class="data-table" style="margin-bottom:0; width:100%;">
                            <thead>
                                <tr style="position: sticky; top: 0; background: var(--surface); z-index: 1;">
                                    <th style="padding:10px; border-bottom:1px solid var(--border);">作業員名</th>
                                    <th style="padding:10px; border-bottom:1px solid var(--border);">状態</th>
                                    <th style="padding:10px; border-bottom:1px solid var(--border);">操作</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${allWorkers.map(w => {
                                    const isArchived = store.isWorkerArchived(w);
                                    const workerArg = this.escapeHtml(this.escapeJs(w));
                                    return `
                                            <tr>
                                                <td style="font-weight:700;">${this.escapeHtml(w)}</td>
                                                <td>
                                                    ${isArchived 
                                                        ? '<span style="color:var(--text-light); font-size:0.75rem;"><i class="fa-solid fa-box-archive"></i> アーカイブ済</span>' 
                                                        : '<span style="color:var(--success); font-size:0.75rem;"><i class="fa-solid fa-circle-check"></i> 有効</span>'}
                                                </td>
                                                <td style="display:flex; gap:6px;">
                                                    <button class="${isArchived ? 'secondary-btn' : 'danger-btn'}" style="padding:4px 10px; font-size:0.75rem;" onclick="app.toggleWorkerArchive('${workerArg}')">
                                                        ${isArchived ? '復元' : 'アーカイブ'}
                                                    </button>
                                                    ${isArchived ? `
                                                        <button class="icon-btn" style="color:var(--danger); padding:4px;" title="完全削除" onclick="app.hardDeleteWorker('${workerArg}')">
                                                            <i class="fa-solid fa-trash-can"></i>
                                                        </button>
                                                    ` : ''}
                                                </td>
                                            </tr>
                                    `;
                                }).join('')}
                            </tbody>
                        </table>
                    </div>

                    <div style="margin-top:24px;">
                        <h4 style="font-size:0.9rem; margin-bottom:12px; color:var(--text-light);"><i class="fa-solid fa-industry"></i> アーカイブ済みの装置本体</h4>
                        <div style="max-height: 250px; overflow-y: auto; border:1px solid var(--border); border-radius:8px;">
                            <table class="data-table" style="margin-bottom:0; width:100%;">
                                <thead>
                                    <tr style="position: sticky; top: 0; background: var(--surface); z-index: 1;">
                                        <th style="padding:10px; border-bottom:1px solid var(--border);">機械名 / 型式</th>
                                        <th style="padding:10px; border-bottom:1px solid var(--border);">操作</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${(() => {
                                        const deletedMachines = store.activeData.machines.filter(m => m.deleted);
                                        if (deletedMachines.length === 0) return '<tr><td colspan="2" style="text-align:center; padding:20px; color:var(--text-light);">アーカイブされた装置はありません</td></tr>';
                                        
                                        return deletedMachines.map(m => `
                                            <tr>
                                                <td style="font-size:0.8rem; font-weight:700;">${m.name} <span style="font-weight:400; color:var(--text-light);">[${m.model || '-'}]</span></td>
                                                <td style="display:flex; gap:6px;">
                                                    <button class="secondary-btn" style="padding:4px 10px; font-size:0.75rem;" data-restore-machine="${this.escapeHtml(m.id)}" onclick="app.restoreMachine(this.dataset.restoreMachine, this)">
                                                        復元
                                                    </button>
                                                    <button class="icon-btn" style="color:var(--danger); padding:4px;" title="完全削除" onclick="app.hardDeleteMachine('${m.id}', '${m.name.replace(/'/g, "\\'")}')">
                                                        <i class="fa-solid fa-trash-can"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        `).join('');
                                    })()}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div style="margin-top:24px;">
                        <h4 style="font-size:0.9rem; margin-bottom:12px; color:var(--text-light);"><i class="fa-solid fa-industry"></i> 装置区分（プルダウン項目）の管理</h4>
                        <div style="max-height: 250px; overflow-y: auto; border:1px solid var(--border); border-radius:8px;">
                            <table class="data-table" style="margin-bottom:0; width:100%;">
                                <thead>
                                    <tr style="position: sticky; top: 0; background: var(--surface); z-index: 1;">
                                        <th style="padding:10px; border-bottom:1px solid var(--border);">操作</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td colspan="3" style="padding:12px; background:var(--background);">
                                            <div style="display:flex; gap:8px;">
                                                <input type="text" id="new-cat-name" placeholder="新しい装置区分を入力" style="flex:1; padding:8px;" onkeydown="if(event.key==='Enter') app.addMachineCategoryAction()">
                                                <button class="primary-btn" style="padding:8px 16px;" onclick="app.addMachineCategoryAction()"><i class="fa-solid fa-plus"></i> 追加</button>
                                            </div>
                                        </td>
                                    </tr>
                                    ${(() => {
                                        const activeCats = store.activeData.machineCategories || [];
                                        const archCats = store.activeData.archivedMachineCategories || [];
                                        const all = [...activeCats.map(c => ({ name: c, archived: false })), ...archCats.map(c => ({ name: c, archived: true }))];
                                        all.sort((a,b) => a.name.localeCompare(b.name, 'ja'));
                                        
                                        if (all.length === 0) return '<tr><td colspan="3" style="text-align:center; padding:20px; color:var(--text-light);">登録されている装置区分はありません</td></tr>';
                                        
                                        return all.map(c => `
                                            <tr>
                                                <td style="font-weight:700;">${c.name}</td>
                                                <td>
                                                    ${c.archived 
                                                        ? '<span style="color:var(--text-light); font-size:0.75rem;"><i class="fa-solid fa-box-archive"></i> アーカイブ済</span>' 
                                                        : '<span style="color:var(--success); font-size:0.75rem;"><i class="fa-solid fa-circle-check"></i> 有効</span>'}
                                                </td>
                                                <td style="display:flex; gap:6px;">
                                                    <button class="${c.archived ? 'secondary-btn' : 'danger-btn'}" style="padding:4px 10px; font-size:0.75rem;" onclick="app.toggleMachineCategoryArchive('${c.name.replace(/'/g, "\\'")}', ${c.archived})">
                                                        ${c.archived ? '復元' : 'アーカイブ'}
                                                    </button>
                                                    ${c.archived ? `
                                                        <button class="icon-btn" style="color:var(--danger); padding:4px;" title="完全削除" onclick="app.hardDeleteMachineCategory('${c.name.replace(/'/g, "\\'")}')">
                                                            <i class="fa-solid fa-trash-can"></i>
                                                        </button>
                                                    ` : ''}
                                                </td>
                                            </tr>
                                        `).join('');
                                    })()}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div style="margin-top:24px;">
                        <h4 style="font-size:0.9rem; margin-bottom:12px; color:var(--text-light);"><i class="fa-solid fa-eye-slash"></i> スキルマップから除外中の項目</h4>
                        <div style="max-height: 250px; overflow-y: auto; border:1px solid var(--border); border-radius:8px;">
                            <table class="data-table" style="margin-bottom:0; width:100%;">
                                <thead>
                                    <tr style="position: sticky; top: 0; background: var(--surface); z-index: 1;">
                                        <th style="padding:10px; border-bottom:1px solid var(--border);">除外中の項目 (作業内容)</th>
                                        <th style="padding:10px; border-bottom:1px solid var(--border);">操作</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${(store.activeData.archivedTasks || []).length === 0 ? '<tr><td colspan="2" style="text-align:center; padding:20px; color:var(--text-light);">除外中の項目はありません</td></tr>' : store.activeData.archivedTasks.map(tk => {
                                        const label = this.getArchivedSkillLabel(tk);
                                        return `
                                            <tr>
                                                <td style="font-size:0.8rem; font-weight:700;">${this.escapeHtml(label)}</td>
                                                <td style="display:flex; gap:6px;">
                                                    <button class="secondary-btn" style="padding:4px 10px; font-size:0.75rem;" onclick="app.toggleTaskArchive('${this.escapeHtml(this.escapeJs(tk))}')">
                                                        復元
                                                    </button>
                                                    <button class="icon-btn" style="color:var(--danger); padding:4px;" title="完全削除" onclick="app.hardDeleteTask('${this.escapeHtml(this.escapeJs(tk))}', '${this.escapeHtml(this.escapeJs(label))}')">
                                                        <i class="fa-solid fa-trash-can"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        `;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div style="margin-top:24px;">
                        <h4 style="font-size:0.9rem; margin-bottom:12px; color:var(--text-light);"><i class="fa-solid fa-box-archive"></i> アーカイブ済みの部品マスター</h4>
                        <div style="max-height: 250px; overflow-y: auto; border:1px solid var(--border); border-radius:8px;">
                            <table class="data-table" style="margin-bottom:0; width:100%;">
                                <thead>
                                    <tr style="position: sticky; top: 0; background: var(--surface); z-index: 1;">
                                        <th style="padding:10px; border-bottom:1px solid var(--border);">部品名 / 型式</th>
                                        <th style="padding:10px; border-bottom:1px solid var(--border);">操作</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${(store.activeData.archivedParts || []).length === 0 ? '<tr><td colspan="2" style="text-align:center; padding:20px; color:var(--text-light);">アーカイブされた部品はありません</td></tr>' : store.activeData.archivedParts.map(key => {
                                        const master = (store.activeData.partsMaster || []).find(p => `${p.name}::${p.model || ''}` === key);
                                        const split = key.indexOf('::');
                                        const name = master?.name ?? (split < 0 ? key : key.slice(0, split));
                                        const model = master?.model ?? (split < 0 ? '' : key.slice(split + 2));
                                        return `
                                            <tr data-name="${this.escapeHtml(name)}" data-model="${this.escapeHtml(model)}">
                                                <td style="font-size:0.8rem; font-weight:700;">${this.escapeHtml(name)} <span style="font-weight:400; color:var(--text-light);">[${this.escapeHtml(model || '-')}]</span></td>
                                                <td style="display:flex; gap:6px;">
                                                    <button class="secondary-btn" style="padding:4px 10px; font-size:0.75rem;" onclick="app.togglePartArchive(this.closest('tr').dataset.name, this.closest('tr').dataset.model)">
                                                        復元
                                                    </button>
                                                    <button class="icon-btn" style="color:var(--danger); padding:4px;" title="完全削除" onclick="app.hardDeletePart(this.closest('tr').dataset.name, this.closest('tr').dataset.model)">
                                                        <i class="fa-solid fa-trash-can"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        `;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div style="margin-top:24px;">
                        <h4 style="font-size:0.9rem; margin-bottom:12px; color:var(--text-light);"><i class="fa-solid fa-box-archive"></i> アーカイブ済みのメンテナンス周期設定</h4>
                        <div style="max-height: 250px; overflow-y: auto; border:1px solid var(--border); border-radius:8px;">
                            <table class="data-table" style="margin-bottom:0; width:100%;">
                                <thead>
                                    <tr style="position: sticky; top: 0; background: var(--surface); z-index: 1;">
                                        <th style="padding:10px; border-bottom:1px solid var(--border);">機械名 / 内容</th>
                                        <th style="padding:10px; border-bottom:1px solid var(--border);">操作</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${archivedMaintenance.length === 0 ? '<tr><td colspan="2" style="text-align:center; padding:20px; color:var(--text-light);">アーカイブされた周期設定はありません</td></tr>' : archivedMaintenance.map(({ id, task }) => {
                                        const machine = task ? store.getMachines(true).find(m => String(m.id) === String(task.machineId)) : null;
                                        const label = task ? `${machine ? machine.name : '不明な機械'} / ${task.content}` : `データ消失 (ID: ${id})`;
                                        const safeId = this.escapeHtml(this.escapeJs(id));
                                        const owner = this.escapeHtml(this.escapeJs(task?.machineId ?? ''));
                                        const safeLabel = this.escapeHtml(this.escapeJs(label));
                                        return `
                                            <tr>
                                                <td style="font-size:0.8rem; font-weight:700; ${task ? '' : 'color:var(--danger);'}">${this.escapeHtml(label)}</td>
                                                <td style="display:flex; gap:6px;">
                                                    ${task ? `
                                                        <button class="secondary-btn" style="padding:4px 10px; font-size:0.75rem;" onclick="app.toggleMaintenanceTaskArchive('${safeId}', '${owner}')">
                                                            復元
                                                        </button>
                                                    ` : ''}
                                                    <button class="${task ? 'icon-btn' : 'danger-btn'}" style="color:var(--danger); ${task ? 'padding:4px;' : 'padding:4px 10px;'} font-size:0.75rem;" title="${task ? '完全削除' : '壊れた参照を削除'}" onclick="app.hardDeleteMaintenanceTask('${safeId}', '${safeLabel}', undefined, '${owner}')">
                                                        ${task ? '' : '参照削除 '}
                                                        <i class="fa-solid fa-trash-can"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        `;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div style="margin-top:24px;">
                        <h4 style="font-size:0.9rem; margin-bottom:12px; color:var(--text-light);"><i class="fa-solid fa-file-circle-plus"></i> 単独登録手順書</h4>
                        <div style="max-height: 250px; overflow-y: auto; border:1px solid var(--border); border-radius:8px;">
                            <table class="data-table" style="margin-bottom:0; width:100%;">
                                <thead>
                                    <tr style="position: sticky; top: 0; background: var(--surface); z-index: 1;">
                                        <th style="padding:10px; border-bottom:1px solid var(--border);">機械名 / 内容</th>
                                        <th style="padding:10px; border-bottom:1px solid var(--border);">状態</th>
                                        <th style="padding:10px; border-bottom:1px solid var(--border);">操作</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${(() => {
                                        const manualGuides = store.activeData.history.filter(h => h.isManualGuide);
                                        if (manualGuides.length === 0) return '<tr><td colspan="3" style="text-align:center; padding:20px; color:var(--text-light);">単独登録された手順書はありません</td></tr>';

                                        return manualGuides.map(h => {
                                            const isCommon = h.machineId === 'COMMON';
                                            const machine = isCommon ? null : store.getMachines(true).find(m => m.id === h.machineId);
                                            const machineLabel = isCommon ? '全般・共通' : (machine ? machine.name : '不明な機械');
                                            const title = this.getHistoryDisplayText(h);
                                            const statusLabel = store.isGuideArchived(h.id)
                                                ? '<span style="color:var(--text-light); font-size:0.75rem;"><i class="fa-solid fa-box-archive"></i> アーカイブ中</span>'
                                                : '<span style="color:var(--success); font-size:0.75rem;"><i class="fa-solid fa-circle-check"></i> 表示中</span>';

                                            return `
                                                <tr>
                                                    <td style="font-size:0.8rem; font-weight:700;">
                                                        ${this.escapeHtml(machineLabel)} / ${this.escapeHtml(title)}
                                                        ${h.guideCategory ? `<span style="margin-left:6px; background:#ecfdf5; color:#047857; border:1px solid #a7f3d0; padding:1px 6px; border-radius:3px; font-size:0.65rem; font-weight:900;">${this.escapeHtml(h.guideCategory)}</span>` : ''}
                                                    </td>
                                                    <td>${statusLabel}</td>
                                                    <td style="display:flex; gap:6px;">
                                                        ${h.guide ? `<button class="secondary-btn" style="padding:4px 10px; font-size:0.75rem;" onclick="app.openGuideModal('${h.id}')">開く</button>` : ''}
                                                        <button class="secondary-btn" style="padding:4px 10px; font-size:0.75rem;" onclick="app.toggleGuideArchive('${h.id}')">
                                                            ${store.isGuideArchived(h.id) ? '復元' : 'アーカイブ'}
                                                        </button>
                                                        <button class="icon-btn" style="color:var(--danger); padding:4px;" title="完全削除" onclick="app.hardDeleteGuide('${h.id}', '${title.replace(/'/g, "\\'")}')">
                                                            <i class="fa-solid fa-trash-can"></i>
                                                        </button>
                                                    </td>
                                                </tr>
                                            `;
                                        }).join('');
                                    })()}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div style="margin-top:24px;">
                        <h4 style="font-size:0.9rem; margin-bottom:12px; color:var(--text-light);"><i class="fa-solid fa-box-archive"></i> アーカイブ済みの手順書</h4>
                        <div style="max-height: 250px; overflow-y: auto; border:1px solid var(--border); border-radius:8px;">
                            <table class="data-table" style="margin-bottom:0; width:100%;">
                                <thead>
                                    <tr style="position: sticky; top: 0; background: var(--surface); z-index: 1;">
                                        <th style="padding:10px; border-bottom:1px solid var(--border);">機械名 / 内容</th>
                                        <th style="padding:10px; border-bottom:1px solid var(--border);">操作</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${(store.activeData.archivedGuides || []).length === 0 ? '<tr><td colspan="2" style="text-align:center; padding:20px; color:var(--text-light);">アーカイブされた手順書はありません</td></tr>' : store.activeData.archivedGuides.map(id => {
                                        const history = store.activeData.history.find(h => h.id === id);
                                        const machine = history ? store.getMachines(true).find(m => m.id === history.machineId) : null;
                                        const title = history ? this.getHistoryDisplayText(history) : `<span style="color:var(--danger);">データ消失 (ID: ${id})</span>`;
                                        const label = history ? `${machine ? machine.name : '不明な機械'} / ${title}` : title;
                                        return `
                                            <tr>
                                                <td style="font-size:0.8rem; font-weight:700;">${label}</td>
                                                <td style="display:flex; gap:6px;">
                                                    <button class="secondary-btn" style="padding:4px 10px; font-size:0.75rem;" onclick="app.toggleGuideArchive('${id}')">
                                                        復元
                                                    </button>
                                                    <button class="icon-btn" style="color:var(--danger); padding:4px;" title="完全削除" onclick="app.hardDeleteGuide('${id}', '${(title || '').replace(/'/g, "\\'")}')">
                                                        <i class="fa-solid fa-trash-can"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        `;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div style="margin-top:24px;">
                        <h4 style="font-size:0.9rem; margin-bottom:12px; color:var(--text-light);"><i class="fa-solid fa-eye-slash"></i> 非表示にしたサジェスト項目（自動補完）</h4>
                        <div style="max-height: 250px; overflow-y: auto; border:1px solid var(--border); border-radius:8px;">
                            <table class="data-table" style="margin-bottom:0; width:100%;">
                                <thead>
                                    <tr style="position: sticky; top: 0; background: var(--surface); z-index: 1;">
                                        <th style="padding:10px; border-bottom:1px solid var(--border);">種別</th>
                                        <th style="padding:10px; border-bottom:1px solid var(--border);">内容</th>
                                        <th style="padding:10px; border-bottom:1px solid var(--border);">操作</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${(() => {
                                        const arch = store.activeData.archivedSuggestions || {};
                                        const kinds = { workers: '作業者', cause: '原因', notes: '処置', content: '症状', partName: '部品名' };
                                        const rows = [];
                                        Object.keys(kinds).forEach(k => {
                                            (arch[k] || []).forEach(val => {
                                                rows.push({ kind: k, kindLabel: kinds[k], value: val });
                                            });
                                        });
                                        
                                        if (rows.length === 0) return '<tr><td colspan="3" style="text-align:center; padding:20px; color:var(--text-light);">非表示に設定されたサジェストはありません</td></tr>';
                                        
                                        return rows.map(r => `
                                            <tr>
                                                <td style="font-size:0.75rem; color:var(--text-light);">${r.kindLabel}</td>
                                                <td style="font-size:0.8rem; font-weight:700;">${r.value}</td>
                                                <td style="display:flex; gap:6px;">
                                                    <button class="secondary-btn" style="padding:4px 10px; font-size:0.75rem;" onclick="app.toggleArchivedSuggestion('${r.kind}', '${r.value.replace(/'/g, "\\'")}')">
                                                        表示に戻す
                                                    </button>
                                                    <button class="icon-btn" style="color:var(--danger); padding:4px;" title="完全削除" onclick="app.hardDeleteSuggestion('${r.kind}', '${r.value.replace(/'/g, "\\'")}')">
                                                        <i class="fa-solid fa-trash-can"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        `).join('');
                                    })()}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            `;
            
            // Custom footer for this modal (override default)
            const footer = document.querySelector('.modal-footer');
            if (footer) {
                footer.innerHTML = `<button class="primary-btn" onclick="app.closeModal()">閉じる</button>`;
            }
            this.enhanceWorkerMaintenanceModal();
        });
    }

    enhanceWorkerMaintenanceModal() {
        const body = document.getElementById('modal-content');
        if (!body || body.querySelector('.admin-toolbar')) return;
        const top = body.firstElementChild;
        if (top) {
            top.querySelector('.admin-safety-panel')?.setAttribute('data-admin-tab', 'safety');
            top.querySelector('.admin-repair-panel')?.setAttribute('data-admin-tab', 'safety');
            top.querySelector('.admin-init-export-panel')?.setAttribute('data-admin-tab', 'backup');
            top.querySelector('.admin-backup-panel')?.setAttribute('data-admin-tab', 'backup');
            top.querySelector('.admin-operation-panel')?.setAttribute('data-admin-tab', 'log');
        }
        const counts = this.getAdminManagementTabCounts();
        const density = localStorage.getItem('admin_management_density') || 'standard';
        body.classList.toggle('admin-density-compact', density === 'compact');
        Array.from(body.children).forEach((section, index) => {
            if (index === 0) return;
            const text = section.textContent || '';
            const tab = text.includes('サジェスト') ? 'suggest' : 'archive';
            section.setAttribute('data-admin-tab', tab);
            section.setAttribute('data-admin-search-area', '1');
        });
        const toolbar = document.createElement('div');
        toolbar.className = 'admin-toolbar';
        toolbar.innerHTML = `
            <div class="admin-tabs">
                <button type="button" data-admin-tab-btn="safety" onclick="app.setAdminManagementTab('safety')"><i class="fa-solid fa-shield-halved"></i> 安全チェック <em>${counts.safety}</em></button>
                <button type="button" data-admin-tab-btn="backup" onclick="app.setAdminManagementTab('backup')"><i class="fa-solid fa-clock-rotate-left"></i> バックアップ <em>${counts.backup}</em></button>
                <button type="button" data-admin-tab-btn="archive" onclick="app.setAdminManagementTab('archive')"><i class="fa-solid fa-box-archive"></i> アーカイブ <em>${counts.archive}</em></button>
                <button type="button" data-admin-tab-btn="suggest" onclick="app.setAdminManagementTab('suggest')"><i class="fa-solid fa-eye-slash"></i> サジェスト <em>${counts.suggest}</em></button>
                <button type="button" data-admin-tab-btn="log" onclick="app.setAdminManagementTab('log')"><i class="fa-solid fa-clipboard-list"></i> 操作ログ <em>${counts.log}</em></button>
            </div>
            <div class="admin-toolbar-right">
                <button type="button" class="admin-density-toggle" onclick="app.toggleAdminManagementDensity()" title="表示密度を切替">
                    <i class="fa-solid fa-table-list"></i> <span id="admin-density-label">${density === 'compact' ? 'コンパクト' : '標準'}</span>
                </button>
                <div class="admin-search">
                    <i class="fa-solid fa-magnifying-glass"></i>
                    <input type="search" id="admin-management-search" placeholder="管理画面内を検索" oninput="app.filterAdminManagementList(this.value)">
                </div>
            </div>
        `;
        body.insertBefore(toolbar, body.children[1] || null);
        const empty = document.createElement('div');
        empty.className = 'admin-search-empty';
        empty.hidden = true;
        empty.innerHTML = '<i class="fa-solid fa-magnifying-glass"></i><b>該当する項目はありません</b><span>検索語を変えるか、別のタブを確認してください。</span>';
        body.insertBefore(empty, toolbar.nextSibling);
        this.setAdminManagementTab(this.adminManagementTab || 'safety');
    }

    toggleAdminManagementDensity() {
        const next = localStorage.getItem('admin_management_density') === 'compact' ? 'standard' : 'compact';
        localStorage.setItem('admin_management_density', next);
        const body = document.getElementById('modal-content');
        body?.classList.toggle('admin-density-compact', next === 'compact');
        const label = document.getElementById('admin-density-label');
        if (label) label.textContent = next === 'compact' ? 'コンパクト' : '標準';
    }

    setAdminManagementTab(tab = 'safety') {
        this.adminManagementTab = tab;
        const body = document.getElementById('modal-content');
        if (!body) return;
        body.querySelectorAll('[data-admin-tab]').forEach(el => {
            el.hidden = el.dataset.adminTab !== tab;
        });
        body.querySelectorAll('[data-admin-tab-btn]').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.adminTabBtn === tab);
        });
        const search = document.getElementById('admin-management-search');
        if (search) {
            const searchable = ['archive', 'suggest'].includes(tab);
            search.disabled = !searchable;
            search.placeholder = searchable ? '管理画面内を検索' : 'このタブでは検索は不要です';
            if (!searchable) search.value = '';
        }
        this.filterAdminManagementList(search?.value || '');
    }

    filterAdminManagementList(query = '') {
        const q = MaintenanceStore.toHalfWidthLower(String(query || ''));
        const body = document.getElementById('modal-content');
        if (!body) return;
        let visibleSections = 0;
        body.querySelectorAll('[data-admin-search-area]').forEach(section => {
            if (section.dataset.adminTab !== this.adminManagementTab) {
                section.hidden = true;
                return;
            }
            let visibleRows = 0;
            section.querySelectorAll('tbody tr').forEach(row => {
                const match = !q || MaintenanceStore.toHalfWidthLower(row.textContent || '').includes(q);
                row.hidden = !match;
                if (match) visibleRows++;
            });
            section.hidden = q ? visibleRows === 0 : false;
            if (!section.hidden) visibleSections++;
        });
        const empty = body.querySelector('.admin-search-empty');
        if (empty) empty.hidden = !(q && ['archive', 'suggest'].includes(this.adminManagementTab) && visibleSections === 0);
    }

    toggleWorkerArchive(name) {
        if (store.isWorkerDeleted(name)) return;
        const wasArchived = store.isWorkerArchived(name);
        store.toggleWorkerArchive(name);
        this.recordAdminOperationLog(wasArchived ? 'restore' : 'archive', wasArchived ? '作業者を復元' : '作業者をアーカイブ', name, { tab: 'archive', search: name });
        this.renderWorkerMaintenanceModal();
        this.renderWorkers();
    }

    getArchivedSkillLabel(key) {
        const dept = store.activeData;
        const id = String(key);
        return (dept.tasks || []).find(task => task.skillKey != null && String(task.skillKey) === id)?.content
            || (dept.history || []).find(h => h.skillKey != null && String(h.skillKey) === id)?.taskContent
            || (dept.manualSkills || []).find(skill => String(skill.id) === id)?.label
            || id.split('__').slice(1).join('__') || id;
    }

    toggleTaskArchive(tk) {
        const wasArchived = store.isTaskArchived(tk);
        store.toggleTaskArchive(tk);
        const label = this.getArchivedSkillLabel(tk);
        this.recordAdminOperationLog(wasArchived ? 'restore' : 'archive', wasArchived ? 'スキル項目を復元' : 'スキル項目をアーカイブ', label, { tab: 'archive', search: label });
        this.renderWorkerMaintenanceModal();
        this.renderWorkers();
    }

    async toggleArchivedSuggestion(kind, value) {
        if (!await this.setSuggestionHidden(kind, value, false)) return;
        this.recordAdminOperationLog('restore', 'サジェストを表示に戻す', value, { tab: 'suggest', search: value });
        this.renderWorkerMaintenanceModal();
    }

    archivePart(name, model) {
        try { store.assertNoPendingPartOrders(name, model); }
        catch (error) { this.showToast(error.message, 'error'); return; }
        const target = store.getPartMaster(name, model);
        const retired = store.getRetiredPartFilter();
        const previous = (store.activeData.partsMaster || []).filter(part => {
            if (retired(part.name, part.model)) return false;
            const link = store.partReorderReplacement(part, retired);
            return link && store.getPartMaster(link.name, link.model) === target;
        });
        const notice = previous.length ? '\n旧型番 ' + previous.map(p => p.name + ' [' + (p.model || '—') + ']').join('、')
            + ' の発注アラートを再開します。復元すると再び新型番で管理します。' : '';
        if (confirm(`部品「${name} [${model}]」をアーカイブしますか？\n新規作業の候補と部品一覧から外れます。過去の使用履歴は参照でき、管理画面から復元できます。${notice}`)) {
            store.togglePartArchive(name, model);
            this.updateDataLists();
            this.recordAdminOperationLog('archive', '部品をアーカイブ', `${name} [${model || '-'}]`, { tab: 'archive', search: name });
            this.renderAnalysis();
        }
    }

    archiveGuide(id, title) {
        if (confirm(`手順書「${title}」をアーカイブしますか？\n（手順書一覧から非表示になります。管理画面から復元可能です）`)) {
            store.toggleGuideArchive(id);
            this.recordAdminOperationLog('archive', '手順書をアーカイブ', title, { tab: 'archive', search: title });
            this.renderGuides();
        }
    }

    archiveMaintenanceTask(id, content, machineId) {
        if (confirm(`周期設定「${content}」をアーカイブしますか？\n（メイン画面やカレンダーから非表示になります。管理画面から復元可能です）`)) {
            store.toggleMaintenanceTaskArchive(id, machineId);
            this.recordAdminOperationLog('archive', '周期設定をアーカイブ', content, { tab: 'archive', search: content });
            this.closeModal(); // Close Machine Edit Modal
            this.renderMachines();
            this.renderCalendar();
            if (this.currentView === 'dashboard') this.renderDashboard();
        }
    }

    deleteMaintenanceTaskFromMachineModal(id, content, btn, machineId) {
        if (!confirm(`周期設定「${content}」を削除しますか？\nアーカイブには送らず、メンテ設定画面から削除します。\n完了済みのカレンダー履歴は残ります。周期0日の未完了予定はカレンダーに残ります。`)) return;

        const form = btn?.closest('#machine-form');
        const departmentId = String(form?.dataset.departmentId ?? store.data.currentDepartmentId);
        const owner = machineId ?? form?.querySelector('#f-machine-id')?.value;
        return this.commitFormEdit(document.getElementById('modal-container'), () => {
            if (departmentId !== String(store.data.currentDepartmentId)) throw new Error('元の部署で機械を開き直してください。');
            store.softDeleteMaintenanceTask(id, owner);
        }, () => {
            btn?.closest('.task-row')?.remove();
            this.recordAdminOperationLog('delete', '周期設定を削除', content, { tab: 'archive', search: content });
            this.updateDataLists();
            this.renderMachines();
            this.renderCalendar();
        });
    }

    toggleMaintenanceTaskArchive(id, machineId) {
        const { task } = store.getMaintenanceTaskSelection(id, machineId);
        const wasArchived = store.isMaintenanceTaskArchived(id, task);
        store.toggleMaintenanceTaskArchive(id, machineId);
        this.recordAdminOperationLog(wasArchived ? 'restore' : 'archive', wasArchived ? '周期設定を復元' : '周期設定をアーカイブ', task?.content || id, { tab: 'archive', search: task?.content || id });
        this.renderWorkerMaintenanceModal();
        this.renderMachines();
        this.renderCalendar();
        if (this.currentView === 'dashboard') this.renderDashboard();
    }

    toggleGuideArchive(id) {
        const h = store.activeData.history.find(item => String(item.id) === String(id));
        const wasArchived = (store.activeData.archivedGuides || []).map(String).includes(String(id));
        store.toggleGuideArchive(id);
        this.recordAdminOperationLog(wasArchived ? 'restore' : 'archive', wasArchived ? '手順書を復元' : '手順書をアーカイブ', h ? this.getHistoryDisplayText(h) : id, h ? { view: 'guide', id } : { tab: 'archive', search: id });
        this.renderWorkerMaintenanceModal();
        this.renderGuides();
    }

    togglePartArchive(name, model) {
        const wasArchived = store.isPartArchived(name, model);
        store.togglePartArchive(name, model);
        this.updateDataLists();
        this.recordAdminOperationLog(wasArchived ? 'restore' : 'archive', wasArchived ? '部品を復元' : '部品をアーカイブ', `${name} [${model || '-'}]`, { tab: 'archive', search: name });
        this.renderWorkerMaintenanceModal();
        this.renderAnalysis();
    }

    toggleMachineCategoryArchive(name) {
        const wasArchived = (store.activeData.archivedMachineCategories || []).includes(name);
        store.toggleMachineCategoryArchive(name);
        this.recordAdminOperationLog(wasArchived ? 'restore' : 'archive', wasArchived ? '装置区分を復元' : '装置区分をアーカイブ', name, { tab: 'archive', search: name });
        this.renderWorkerMaintenanceModal(); 
    }

    addMachineCategoryAction() {
        const input = document.getElementById('new-cat-name');
        if (!input || !input.value.trim()) return;
        
        if (store.addMachineCategory(input.value)) {
            this.recordAdminOperationLog('restore', '装置区分を追加', input.value.trim(), { tab: 'archive', search: input.value.trim() });
            input.value = '';
            this.renderWorkerMaintenanceModal();
            this.updateDataLists();
        } else {
            alert('その区分は既に登録されているか、アーカイブされています。');
        }
    }
    }

    for (const name of Object.getOwnPropertyNames(MaintenanceAppArchiveMethods.prototype)) {
        if (name !== 'constructor') {
            MaintenanceApp.prototype[name] = MaintenanceAppArchiveMethods.prototype[name];
        }
    }
})();
