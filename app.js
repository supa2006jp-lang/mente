/**
 * App.js - Main Controller & Navigation
 */
class MaintenanceApp {
    constructor() {
        this.currentView = 'calendar';
        this._viewSearchQueries = Object.create(null);
        this._commonTopFilterInitialized = new Set();
        this.currentDate = new Date(); // Displayed month in calendar
        this._tempPhotos = []; 
        this.modelFilter = null; // Filter history by machine model
        this.workerFilter = null; // Filter history by worker name
        this.skillSortMode = 'count'; // 'count' or 'model'
        this.skillModelFilter = null; // Filter skill map by machine model
        this.skillSearchQuery = ''; // Filter skill map by text
        this.skillRiskFilter = false; // Show only tasks with no '○'
        this.skillSoloFilter = false; // Show only tasks with exactly one '○'
        this.skillFitAll = false; // Whether to squeeze workers into one screen
        this.showSkillStats = false; // Toggle for skill stats report
        this.machineStatsFilter = ''; // Filter for machine coverage grid
        this.workTimeSearchQuery = ''; // Filter worktime view by text
        this.guideTagFilter = null; // Currently selected tag in guides view
        this.guideLineFilter = 'all'; // Currently selected line in guides view
        this.calLineFilter = 'all'; // Currently selected line in calendar view
        this.calendarCompactMode = localStorage.getItem('calendar_compact_mode') === 'true';
        this.expandedCompactMemos = new Set();
        this.machineSort = 'rank'; // 'rank' or 'cost' or 'name' or 'newest'
        this.analysisMode = 'parts'; // 'parts' or 'machines'
        this.laborRate = MaintenanceStore.parseLaborRate(localStorage.getItem('maintenance_labor_rate')) ?? 3500;
        this.costFilter = 'all'; // 'all', 'periodic', 'sudden'
        this.workTimeDrillDownCategory = null; // Filter worktime by category (Drill-down)
        this.dashboardPeriod = 'yesterday_today'; // Default dashboard view range
        this.excludePeriodicInTrend = false; // Whether to exclude periodic maintenance from trend chart
        this.kanbanOverdueOnly = localStorage.getItem('kanban_overdue_only') === 'true';
        this.kanbanTodoCompactCards = localStorage.getItem('kanban_todo_compact_cards') === 'true';
        this.kanbanTodoPriorityFilter = localStorage.getItem('kanban_todo_priority_filter') || 'all';
        this.tipsDisplayMode = localStorage.getItem('tips_display_mode') || 'group';
        this._shiftNotebookImportantOnly = localStorage.getItem('shift_notebook_important_only') === 'true';
        this._shiftNotebookHideChecked = localStorage.getItem('shift_notebook_hide_checked') === 'true';
        this._shiftNotebookCompactRows = localStorage.getItem('shift_notebook_compact_rows') === 'true';
        this._shiftNotebookRowMenuHiddenParts = this.loadShiftNotebookRowMenuHiddenParts();
        // アクティブ装飾モード: 先に選んだ装飾を、次の行でも継続して使う
        this._activeShiftNoteFormats = this.loadShiftNoteFormats();
        this.init();
        this.ensureImageSourceChoiceListener?.();
        this.initGlobalImageZoom(); // Add global zoom listener
    }

    // --- 共通ヘルパー: 型式が「空・無し・なし・無・空欄・-」等を判定 ---
    static isModelBlank(model) {
        return !MaintenanceStore.machineModelKey(model);
    }

    getLineColors(line) {
        if (String(line) === 'other') return { bg: '#334155', text: '#fff' };
        const palette = [
            { bg: '#64748b', text: '#fff' }, // 0 or unknown (Slate)
            { bg: '#2563eb', text: '#fff' }, // 1 (Blue)
            { bg: '#16a34a', text: '#fff' }, // 2 (Green)
            { bg: '#d97706', text: '#fff' }, // 3 (Amber)
            { bg: '#dc2626', text: '#fff' }, // 4 (Red)
            { bg: '#7c3aed', text: '#fff' }, // 5 (Violet)
            { bg: '#0891b2', text: '#fff' }, // 6 (Cyan)
            { bg: '#db2777', text: '#fff' }, // 7 (Pink)
            { bg: '#4f46e5', text: '#fff' }, // 8 (Indigo)
            { bg: '#059669', text: '#fff' }  // 9 (Emerald)
        ];
        const n = parseInt(line) || 0;
        const index = n % palette.length;
        return palette[index];
    }
    getLineBadge(lineNo) {
        if (!lineNo) return '';
        const colors = this.getLineColors(lineNo);
        const isActive = document.getElementById('hist-filter-line')?.value === String(lineNo);
        return `<span class="line-filter-badge ${isActive ? 'active' : ''}" style="display:inline-flex; align-items:center; justify-content:center; background:${colors.bg}; color:${colors.text}; min-width:32px; padding:2px 8px; border-radius:4px; font-weight:950; font-size:0.75rem; border:1px solid rgba(0,0,0,0.1); box-shadow:0 1px 2px rgba(0,0,0,0.05); margin-right:6px;" title="このラインで抽出" onclick="app.toggleLineFilter?.('${this.escapeJs(lineNo)}', event)">${this.getLineStampLabel(lineNo)}${isActive ? ' <i class="fa-solid fa-filter" style="font-size:0.58rem; margin-left:4px;"></i>' : ''}</span>`;
    }

    getLineLabel(lineNo) {
        if (!lineNo) return '';
        return String(lineNo) === 'other' ? 'その他' : `${lineNo}号ライン`;
    }

    syncLineFilterOptions(select, lines, { selected = select.value, common = false } = {}) {
        const numbers = new Set();
        for (const line of lines) {
            const value = String(line ?? '').trim();
            if (value) numbers.add(value);
        }
        const values = ['all', ...[...numbers].sort((a, b) => a.localeCompare(b, 'ja', { numeric: true }))];
        if (common) values.push('COMMON_ONLY');
        if (select.options.length !== values.length || values.some((value, index) => select.options[index].value !== value)) {
            const options = values.map(value => {
                if (value === 'all') return new Option('全ライン', value);
                if (value !== 'COMMON_ONLY') return new Option(this.getLineLabel(value), value);
                const option = new Option('★ 共通手順のみ', value);
                option.style.fontWeight = '800';
                option.style.color = 'var(--primary)';
                return option;
            });
            select.replaceChildren(...options);
        }
        select.value = values.includes(String(selected)) ? String(selected) : 'all';
        return select.value;
    }

    refreshRecordLineFilters(machines = store.getMachines(true), records = store.activeData.history || []) {
        const historyLines = new Set(machines.map(machine => machine.lineNo));
        const calendarLines = new Set(historyLines);
        for (const record of records) {
            calendarLines.add(record.lineNo);
            if (!record.isManualGuide) historyLines.add(record.lineNo);
        }
        const calendar = document.getElementById('cal-filter-line');
        if (calendar) this.calLineFilter = this.syncLineFilterOptions(calendar, calendarLines, { selected: this.calLineFilter });
        const history = document.getElementById('hist-filter-line');
        if (history) this.syncLineFilterOptions(history, historyLines);
    }

    getLineStampLabel(lineNo) {
        if (!lineNo) return '';
        return String(lineNo) === 'other' ? '他' : this.getLineLabel(lineNo);
    }

    generateLineOptionsHTML(selected = '') {
        const lines = new Set(Array.from({ length: 10 }, (_, i) => String(i + 1)));
        const add = line => {
            const value = String(line ?? '').trim();
            if (value && value !== 'other') lines.add(value);
        };
        for (const machine of store.getMachines(true)) add(machine.lineNo);
        for (const record of store.activeData.history || []) add(record.lineNo);
        add(selected);
        const values = [...lines].sort((a, b) => a.localeCompare(b, 'ja', { numeric: true }));
        values.push('other');
        return values.map(value => `<option value="${this.escapeHtml(value)}"${String(selected).trim() === value ? ' selected' : ''}>${this.escapeHtml(this.getLineLabel(value))}</option>`).join('');
    }

    normalizePeriodDateInput(input) {
        const raw = String(input || '').trim();
        if (!raw) return '';
        const normalized = raw
            .replace(/[年月]/g, '/')
            .replace(/日/g, '')
            .replace(/[.]/g, '/')
            .replace(/-/g, '/')
            .replace(/\s+/g, '');
        let year;
        let month;
        let day;
        let match = normalized.match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})$/);
        if (match) {
            year = Number(match[1]);
            month = Number(match[2]);
            day = Number(match[3]);
        } else {
            match = normalized.match(/^(\d{1,2})\/(\d{1,2})$/);
            if (!match) return '';
            year = new Date().getFullYear();
            month = Number(match[1]);
            day = Number(match[2]);
        }
        const date = new Date(year, month - 1, day);
        if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return '';
        return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }

    onPeriodChange(select, callback) {
        const val = select.value;
        if (val === 'CUSTOM') {
            const start = this.normalizePeriodDateInput(prompt('開始日 (YYYY-MM-DD / M/D)', this.customStartDate || this.getLocalDateString()));
            const end = this.normalizePeriodDateInput(prompt('終了日 (YYYY-MM-DD / M/D)', this.customEndDate || this.getLocalDateString()));
            if (start && end) {
                this.customStartDate = start;
                this.customEndDate = end;
                if (callback) callback();
            } else {
                select.value = 'this_month'; // Fallback
                if (callback) callback();
            }
        } else {
            this.rememberCommonTopFilter(select);
            if (callback) callback();
        }
    }

    rememberCommonTopFilter(select) {
        if (!select?.id) return;
        const periodIds = ['hist-filter-period', 'analysis-filter-period', 'worktime-filter-period', 'ranking-filter-period'];
        const lineIds = ['hist-filter-line', 'analysis-filter-line', 'worktime-filter-line', 'ranking-filter-line'];
        if (periodIds.includes(select.id)) localStorage.setItem('common_filter_period', select.value || '');
        if (lineIds.includes(select.id)) localStorage.setItem('common_filter_line', select.value || 'all');
    }

    applyCommonTopFilters(viewName = this.currentView) {
        this._commonTopFilterInitialized ||= new Set();
        if (this._commonTopFilterInitialized.has(viewName)) return;
        const periodMap = {
            history: 'hist-filter-period',
            analysis: 'analysis-filter-period',
            worktime: 'worktime-filter-period',
            ranking: 'ranking-filter-period'
        };
        const lineMap = {
            history: 'hist-filter-line',
            analysis: 'analysis-filter-line',
            worktime: 'worktime-filter-line',
            ranking: 'ranking-filter-line'
        };
        const applyValue = (id, value) => {
            const el = document.getElementById(id);
            if (!el || !value) return;
            if (Array.from(el.options || []).some(opt => opt.value === value)) el.value = value;
        };
        applyValue(periodMap[viewName], localStorage.getItem('common_filter_period'));
        applyValue(lineMap[viewName], localStorage.getItem('common_filter_line'));
        this._commonTopFilterInitialized.add(viewName);
    }

    onCommonLineFilterChange(select, callback) {
        this.rememberCommonTopFilter(select);
        if (callback) callback();
    }

    getCommonFilterBadgeHtml(viewName = this.currentView) {
        const periodMap = { history: 'hist-filter-period', analysis: 'analysis-filter-period', worktime: 'worktime-filter-period', ranking: 'ranking-filter-period' };
        const lineMap = { history: 'hist-filter-line', analysis: 'analysis-filter-line', worktime: 'worktime-filter-line', ranking: 'ranking-filter-line' };
        const periodEl = document.getElementById(periodMap[viewName]);
        const lineEl = document.getElementById(lineMap[viewName]);
        const period = periodEl?.selectedOptions?.[0]?.textContent || '';
        const line = lineEl?.value && lineEl.value !== 'all' ? this.getLineLabel(lineEl.value) : '全ライン';
        if (!period && line === '全ライン') return '';
        return `<span class="common-filter-badge"><i class="fa-solid fa-filter"></i>${this.escapeHtml(period || '期間指定なし')} / ${this.escapeHtml(line)}</span>`;
    }

    renderCommonFilterBadgeSlot(viewName = this.currentView) {
        const id = `${viewName}-common-filter-badge`;
        const slot = document.getElementById(id);
        if (slot) slot.innerHTML = this.getCommonFilterBadgeHtml(viewName);
    }

    generatePeriodOptionsHTML(current) {
        const periods = [
            { id: 'today', label: '今日' },
            { id: 'yesterday', label: '昨日' },
            { id: 'yesterday_today', label: '昨日と今日' },
            { id: 'this_month', label: '今月分' },
            { id: 'last_month', label: '先月分' },
            { id: 'last_this_month', label: '先月と今月' },
            { id: 'this_year', label: '今期 (4月〜)' },
            { id: 'last_year', label: '前期' },
            { id: 'all', label: '全期間' },
            { id: 'CUSTOM', label: '期間指定...' }
        ];
        return periods.map(p => `<option value="${p.id}" ${p.id === current ? 'selected' : ''}>${p.label}</option>`).join('');
    }

    getPeriodLabel(pId) {
        const labels = { today: '今日', yesterday: '昨日', yesterday_today: '昨日・今日', this_month: '今月', last_month: '先月', last_this_month: '先月と今月', this_year: '今期', last_year: '前期', all: '全期間', CUSTOM: 'カスタム指定' };
        return labels[pId] || pId;
    }

    filterHistoryByPeriod(history, period) {
        const todayVal = new Date();
        const formatDate = (d) => {
            const y = d.getFullYear();
            const m = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            return `${y}-${m}-${day}`;
        };
        const todayStr = formatDate(todayVal);
        const yestVal = new Date(); yestVal.setDate(yestVal.getDate() - 1);
        const yestStr = formatDate(yestVal);

        const curMonthStr = todayStr.substring(0, 7);
        const lastMonthVal = new Date(todayVal.getFullYear(), todayVal.getMonth() - 1, 1);
        const lastMonthStr = formatDate(lastMonthVal).substring(0, 7);

        // Fiscal Year (Starts April)
        const curFY = todayVal.getMonth() < 3 ? todayVal.getFullYear() - 1 : todayVal.getFullYear();
        const startOfCurFY = `${curFY}-04-01`;
        const startOfLastFY = `${curFY - 1}-04-01`;
        const endOfLastFY = `${curFY}-03-31`;

        if (period === 'today') return history.filter(h => h.date === todayStr);
        if (period === 'yesterday') return history.filter(h => h.date === yestStr);
        if (period === 'yesterday_today') return history.filter(h => h.date === todayStr || h.date === yestStr);
        if (period === 'this_month') return history.filter(h => h.date && h.date.startsWith(curMonthStr));
        if (period === 'last_month') return history.filter(h => h.date && h.date.startsWith(lastMonthStr));
        if (period === 'last_this_month') return history.filter(h => h.date && (h.date.startsWith(curMonthStr) || h.date.startsWith(lastMonthStr)));
        if (period === 'this_year') return history.filter(h => h.date && h.date >= startOfCurFY);
        if (period === 'last_year') return history.filter(h => h.date && h.date >= startOfLastFY && h.date <= endOfLastFY);
        if (period === 'CUSTOM') {
            const s = this.customStartDate;
            const e = this.customEndDate;
            if (s && e) return history.filter(h => h.date && h.date >= s && h.date <= e);
        }
        return history;
    }

    init() {
        this.syncLaborRateInputs(this.laborRate);
        this.setupSaveStatusIndicator();
        this.setupNavigation();
        this.setupCalendarControls();
        this.updateDepartmentUI(); // Initialize department label
        this.renderView('calendar');
        
        // Initial setup for other components
        this.setupSideEffects();
        this.updateDataLists(); 
        this.updateHistoryPeriodOptions();
        this.initTrendChartConfig();
        this.restoreSidebarState();
        this.restoreStatsState();
        this.setupShiftNoteFormatMenuClose();
        this.setupDelegatedActions?.();
        this.updateTodoRequestCountBadge();
        this.cleanupExpiredShiftNotebookPhotos?.();
    }

    backupStatusKey(key) {
        return store.DB_NAME && store.DB_NAME !== store.primaryDatabase ? key + ':' + store.DB_NAME : key;
    }

    setupSaveStatusIndicator() {
        try {
            this._lastLatestJsonExport = JSON.parse(localStorage.getItem(this.backupStatusKey('maintenance_latest_json_export_v1')) || 'null');
        } catch (_) {
            this._lastLatestJsonExport = null;
        }
        try {
            this._lastLatestJsonVerified = JSON.parse(localStorage.getItem(this.backupStatusKey('maintenance_latest_json_verified_v1')) || 'null');
        } catch (_) {
            this._lastLatestJsonVerified = null;
        }
        this._saveFailureHistory = this.loadSaveFailureHistory();
        this._persistentStorageState = 'checking';
        this._generationLoading = !!store.db;
        this._backupTargetLoading = !!store.db && !store.recoveryFile;
        this._saveStatusState = store.startupSaveSafe === false && !store.recoveryFile ? 'unverified' : 'saved';
        this.updateSaveStatus(this._saveStatusState);
        window.addEventListener('maintenance-save-status', (event) => {
            const detail = event.detail || {};
            if (detail.status === 'error') this.recordSaveFailure(detail);
            if (detail.status === 'saved' && store.recoveryFile?.target) {
                this.markBackupFilesVerified(store.recoveryFile.target);
            }
            this.updateSaveStatus(detail.status || 'saved', detail);
            if (detail.status === 'saved' || detail.status === 'error') this.refreshBrowserCapacity();
        });
        document.addEventListener('input', (event) => {
            if (event.target?.closest?.('#modal-content')) this.updateSaveStatus('dirty');
        }, true);
        document.addEventListener('change', (event) => {
            if (event.target?.closest?.('#modal-content')) this.updateSaveStatus('dirty');
        }, true);
        const status = document.getElementById('app-save-status');
        status?.addEventListener('click', () => this.toggleSaveStatusDiagnostics());
        status?.addEventListener('keydown', event => {
            if (event.key !== 'Enter' && event.key !== ' ') return;
            event.preventDefault();
            this.toggleSaveStatusDiagnostics();
        });
        document.addEventListener('click', event => {
            if (event.composedPath?.().some(node => node?.classList?.contains?.('header-right'))
                || event.target?.closest?.('.header-right')) return;
            this.closeSaveStatusDiagnostics();
        });
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape') this.closeSaveStatusDiagnostics();
        });
        setTimeout(() => this.refreshSaveStatusAlternateCandidate(), 0);
        this.refreshPersistentStorageStatus();
        this.refreshBrowserCapacity();
        const onReturn = () => {
            if (document.visibilityState !== 'visible') return;
            this.refreshBrowserCapacity();
            this.refreshBackupFiles?.();
        };
        document.addEventListener('visibilitychange', onReturn);
        window.addEventListener('focus', onReturn);
    }

    loadSaveFailureHistory() {
        try {
            const saved = JSON.parse(localStorage.getItem('maintenance_save_failure_history_v1') || '[]');
            if (!Array.isArray(saved)) return [];
            return saved.filter(entry => entry && typeof entry === 'object')
                .slice(0, 8)
                .map(entry => ({
                    at: String(entry.at || ''),
                    backend: ['localStorage', 'file'].includes(entry.backend) ? entry.backend : 'indexeddb',
                    revision: Number.isSafeInteger(entry.revision) ? entry.revision : null,
                    reason: String(entry.reason || '').slice(0, 240)
                }));
        } catch (_) {
            return [];
        }
    }

    recordSaveFailure(detail = {}) {
        const error = detail.error;
        const reason = String(error?.message || error || '保存に失敗しました。')
            .replace(/[\r\n\t]+/g, ' ').slice(0, 240);
        const record = {
            at: new Date().toISOString(),
            backend: ['localStorage', 'file'].includes(detail.backend) ? detail.backend : 'indexeddb',
            revision: Number.isSafeInteger(detail.revision) ? detail.revision : null,
            reason
        };
        this._saveFailureHistory = [record, ...(this._saveFailureHistory || [])].slice(0, 8);
        try {
            localStorage.setItem('maintenance_save_failure_history_v1', JSON.stringify(this._saveFailureHistory));
        } catch (storageError) {
            console.warn('保存失敗履歴を端末に記録できませんでした。', storageError);
        }
    }

    formatSaveFailureHistory() {
        return (this._saveFailureHistory || []).map(entry => {
            const time = new Date(entry.at);
            const at = Number.isFinite(time.getTime()) ? time.toLocaleString('ja-JP') : entry.at;
            const backend = entry.backend === 'file' ? '復旧用ファイル' : entry.backend === 'localStorage' ? 'localStorage' : 'IndexedDB';
            return `${at} / ${backend} / revision ${entry.revision ?? '-'} / ${entry.reason}`;
        }).join('\n');
    }

    async copySaveFailureHistory() {
        const value = this.formatSaveFailureHistory();
        if (!value) return;
        try {
            if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(value);
            } else {
                const input = document.createElement('textarea');
                input.value = value;
                input.setAttribute('readonly', '');
                input.style.position = 'fixed';
                input.style.left = '-9999px';
                document.body.appendChild(input);
                try {
                    input.select();
                    if (!document.execCommand?.('copy')) throw new Error('コピーできませんでした。');
                } finally {
                    input.remove();
                }
            }
            this.showToast?.('保存失敗履歴をコピーしました', 'success');
        } catch (error) {
            alert(`保存失敗履歴をコピーできませんでした。${error?.message || ''}`);
        }
    }

    async downloadMalformedStoredOriginal(source) {
        if (!['indexeddb', 'localStorage'].includes(source)) return;
        const original = store._malformedPrimary?.[source];
        if (!original) return;
        try {
            let data = original.data;
            let unresolvedImages = false;
            if (source === 'indexeddb' && data) {
                try {
                    data = await store.hydrateDurableImageReferences(data);
                } catch (error) {
                    unresolvedImages = true;
                    console.warn('修復前データの画像本体を含められませんでした。', error);
                }
            }
            const raw = typeof original.raw === 'string' ? original.raw : JSON.stringify(data, null, 2);
            if (!raw) throw new Error('元データを読み取れませんでした。');
            const extension = original.data == null ? 'txt' : 'json';
            const blob = new Blob([raw], { type: extension === 'json' ? 'application/json' : 'text/plain' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `maintenance_invalid_original_${source}${unresolvedImages ? '_image_refs_unresolved' : ''}_${new Date().toISOString().replace(/[:.]/g, '-')}.${extension}`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            if (unresolvedImages) alert('修復前の原本を出力しました。画像本体を含められなかったため、このJSONだけでは画像を復元できません。');
        } catch (error) {
            alert(`元データを出力できませんでした。${error?.message || ''}`);
        }
    }

    async refreshPersistentStorageStatus() {
        if (typeof navigator === 'undefined' || typeof navigator.storage?.persisted !== 'function') {
            this._persistentStorageState = 'unsupported';
        } else {
            try {
                this._persistentStorageState = await navigator.storage.persisted() ? 'granted' : 'not-granted';
            } catch (error) {
                console.warn('保存領域の永続化状態を確認できませんでした。', error);
                this._persistentStorageState = 'error';
            }
        }
        const panel = typeof document !== 'undefined' && document.getElementById('app-save-diagnostics');
        if (panel && !panel.hidden) this.renderSaveStatusDiagnostics();
        return this._persistentStorageState;
    }

    async requestPersistentStorage() {
        if (this._persistentStorageRequestInProgress) return;
        if (typeof navigator === 'undefined' || typeof navigator.storage?.persist !== 'function') {
            this._persistentStorageState = 'unsupported';
            this.renderSaveStatusDiagnostics();
            return;
        }
        this._persistentStorageRequestInProgress = true;
        this._persistentStorageState = 'requesting';
        this.renderSaveStatusDiagnostics();
        try {
            const granted = await navigator.storage.persist();
            this._persistentStorageState = granted ? 'granted' : 'not-granted';
        } catch (error) {
            console.warn('保存領域の永続化を要求できませんでした。', error);
            this._persistentStorageState = 'error';
        } finally {
            this._persistentStorageRequestInProgress = false;
            this.renderSaveStatusDiagnostics();
            if (typeof document !== 'undefined') {
                const nextFocus = document.getElementById('app-save-diagnostics')?.querySelector('.app-save-persist-button')
                    || document.getElementById('app-save-status');
                nextFocus?.focus?.();
            }
        }
    }

    getSaveStatusCounts(data = store.data) {
        const fields = [
            'machines', 'tasks', 'history', 'partsMaster', 'partSuppliers', 'partOrders', 'partStockMovements',
            'archivedWorkers', 'deletedWorkers', 'archivedTasks', 'archivedParts', 'deletedPartKeys', 'archivedMaintenanceTasks', 'archivedGuides',
            'machineCategories', 'archivedMachineCategories', 'tipsNotes',
            'localTodos', 'localTodoLogs', 'historyImportLogs', 'shiftNotebookGroupPresets',
            'photoManagerLibrary', 'photoManagerVideos', 'photoManagerAudios'
        ];
        const byDepartment = data?.deptData && typeof data.deptData === 'object'
            ? data.deptData
            : { dept_default: data || {} };
        const countDepartment = entry => {
            const counts = Object.fromEntries(fields.map(key => [key, Array.isArray(entry?.[key]) ? entry[key].length : 0]));
            counts.notebookDays = entry?.shiftNotebooks && typeof entry.shiftNotebooks === 'object'
                ? Object.keys(entry.shiftNotebooks).length : 0;
            counts.memos = entry?.memos && typeof entry.memos === 'object' && !Array.isArray(entry.memos)
                ? Object.keys(entry.memos).length : 0;
            const outlook = entry?.outlookAssist || {};
            counts.outlookRecords = ['templates', 'recipientSets', 'recipientContacts', 'insertHistory']
                .reduce((sum, key) => sum + (Array.isArray(outlook[key]) ? outlook[key].length : 0), 0);
            counts.outlookDrafts = Object.keys(outlook.draftsByWorker || {}).length;
            counts.total = Object.values(counts).reduce((sum, value) => sum + value, 0);
            if (typeof store.getStoredDataSummary === 'function') counts.total = store.getStoredDataSummary(entry).total;
            return counts;
        };
        const entries = Object.entries(byDepartment).map(([id, value]) => ({ id, ...countDepartment(value) }));
        const currentId = String(data?.currentDepartmentId || entries[0]?.id || 'dept_default');
        const current = entries.find(entry => entry.id === currentId) || countDepartment({});
        const total = entries.reduce((sum, entry) => sum + entry.total, 0);
        const departments = Array.isArray(data?.departments) ? data.departments : [];
        const departmentName = departments.find(dept => String(dept?.id) === currentId)?.name || currentId;
        return { total, current: current.total, currentId, departmentName, departments: departments.length || entries.length, entries };
    }

    formatSaveStatusTime(value) {
        const date = value ? new Date(value) : null;
        return date && Number.isFinite(date.getTime())
            ? date.toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })
            : '記録なし';
    }

    async refreshBrowserCapacity() {
        if (this._checkingCapacity) return;
        this._checkingCapacity = true;
        try {
            const estimate = await globalThis.navigator?.storage?.estimate?.();
            const { usage, quota } = estimate || {};
            this._browserCapacity = Number.isFinite(usage) && usage >= 0 && Number.isFinite(quota) && quota > 0
                ? { free: Math.max(0, quota - usage), quota } : null;
        } catch (_) { this._browserCapacity = null; }
        finally { this._checkingCapacity = false; }
        this.refreshStorageOverview();
    }

    getBackupTarget() {
        return store.recoveryFile ? store.recoveryFile.target : this._latestJsonTarget;
    }

    markBackupFilesVerified(target) {
        // saveBackupPair has already read both files back. Keep this evidence in this tab only.
        this._backupFileCheck = { target, latest: 'ok', previous: target.previousHash ? 'ok' : 'uncreated',
            checkedAt: new Date().toISOString() };
        this._backupTargetError = '';
    }

    getBackupFileStatus() {
        const target = this.getBackupTarget();
        const last = !store.recoveryFile && this._lastLatestJsonExport?.kind === 'file' ? this._lastLatestJsonExport : null;
        const checked = target && this._backupFileCheck?.target === target ? this._backupFileCheck : null;
        const busy = !!(target && this._backupCheckInProgress?.target === target);
        const waiting = this._backupTargetLoading || busy ? 'checking' : 'unlinked';
        let latest = checked?.latest || (target || last || this._backupTargetError ? waiting : 'none');
        let previous = checked?.previous || (target || last?.paired ? waiting : 'uncreated');
        if (store.recoveryFile && this._saveStatusState === 'error') latest = 'writeFailed';
        if (latest === 'ok' && !store.recoveryFile) {
            // A successful identical export can cover a later revision than the date in the JSON.
            const covered = target.coveredAt || target.latestAt || last?.latestAt;
            const body = store.lastSuccessfulSaveAt || store.data?.settings?.lastSuccessfulSaveAt;
            const seq = store.data?.settings?.saveSequence || 0;
            const delta = Date.parse(body || '') - Date.parse(covered || '');
            if (delta > 0 || (target.coveredSequence != null && seq > target.coveredSequence)) latest = 'pending';
            else if (delta < 0 || !Number.isFinite(delta)
                || (target.coveredSequence != null && seq < target.coveredSequence)) latest = 'uncertain';
        }
        const states = {
            ok: ['正常', 'ok', '保存時の内容と一致'],
            pending: ['更新待ち', 'pending', '本体に新しい保存があります。全部署の完全バックアップを出力してください。'],
            missing: ['復旧注意', 'bad', '保存先に見つかりません。別の正常なコピーを確保してください。'],
            empty: ['復旧注意', 'bad', 'ファイルが空です。別の正常なコピーを確保してください。'],
            different: ['復旧注意', 'bad', '保存時の内容と一致しません。外部での変更や破損を確認してください。'],
            permission: ['要確認', 'warn', 'フォルダーの読み取り許可が必要です。'],
            unreadable: ['要確認', 'warn', '読み取れません。保存先の接続を確認してください。'],
            unknown: ['要確認', 'warn', '照合記録のないファイルがあります。手動で検証してください。'],
            uncertain: ['要確認', 'warn', '本体と保存時点を比較できません。内容を確認してください。'],
            unlinked: ['要確認', 'warn', '保存先を開けません。ファイルを選んで検証してください。'],
            writeFailed: ['要確認', 'bad', '作業用ファイルの保存に失敗しました。'],
            checking: ['確認中', 'idle', '保存先を確認しています。'],
            none: ['未出力', 'idle', 'フォルダーへの保存記録なし'],
            uncreated: ['未作成', 'idle', '内容が変わった次の出力時に作成']
        };
        const describe = (state, at) => {
            const [label, level, note] = states[state];
            return { state, label, level, note, at };
        };
        return {
            latest: describe(latest, target?.latestAt || last?.latestAt),
            previous: describe(previous, target ? target.previousAt : last?.previousAt),
            checkedAt: checked?.checkedAt, busy, target
        };
    }

    getStorageOverview() {
        const file = store.recoveryFile;
        const locked = !!store.storageLock;
        const normal = !locked && !file && !!store.db;
        const backend = file ? '復旧ファイル' : store.getActiveSaveBackend?.() === 'localStorage'
            ? 'localStorage' : 'IndexedDB';
        const bodyTime = store.lastSuccessfulSaveAt || store.data?.settings?.lastSuccessfulSaveAt;
        const shortTime = value => {
            const d = new Date(value || '');
            if (!Number.isFinite(d.getTime())) return '記録なし';
            return d.toDateString() === new Date().toDateString()
                ? d.toLocaleTimeString('ja-JP', {hour:'2-digit',minute:'2-digit'})
                : `${d.getMonth()+1}/${d.getDate()}`;
        };
        const state = this._saveStatusState;
        const save = { unverified:'未確認', dirty:'未保存', saving:'保存中', error:'失敗' }[state];
        const files = this.getBackupFileStatus();
        const schedule = !file && this._generationSchedule;
        const count = schedule?.entries?.length || 0;
        const generation = file ? '停止中' : this._generationWarning ? '要確認'
            : schedule ? `${count}/${schedule.keep}` : this._generationLoading ? '確認中' : '未設定';
        const space = this._browserCapacity;
        const ratio = space && space.free / space.quota;
        const low = space && ratio <= 0.10;
        const available = space ? `残り${Math.floor(100 * ratio)}%`
            : this._checkingCapacity || space === undefined ? '確認中' : '不明';
        const bytes = n => n < 1024 ** 3 ? `${Math.floor(n / 1024 ** 2)} MB` : `${(n / 1024 ** 3).toFixed(1)} GB`;
        const time = v => this.formatSaveStatusTime(v);
        const rows = [];
        const add = (id, label, value, detail, level, note = '') => rows.push({ id, label, value, detail, level, note });
        const link = locked ? '切断' : file ? '復旧中' : !normal ? '未接続' : backend === 'localStorage' ? '代替'
            : store.checkpointWarning ? '要確認' : '正常';
        add('db', '接続', link, `${link} ・ ${backend}`, locked ? 'bad' : link === '正常' ? 'ok' : 'warn');
        add('body', '本体', save || shortTime(bodyTime),
            `${save || '保存済み'} ・ ${time(bodyTime)}`, state === 'error' ? 'bad' : save ? 'warn' : bodyTime ? 'ok' : 'idle');
        add('quota', '容量', available, space
            ? `ブラウザーの空き 約${bytes(space.free)} / ${bytes(space.quota)}${low ? ' ・ 残りわずか' : ''}`
            : `ブラウザーの空き ${available}`, !space ? 'idle' : ratio <= 0.03 ? 'bad' : low ? 'warn' : 'ok');
        for (const [id, label] of [['latest', '最新'], ['previous', '前回']]) {
            const item = files[id];
            const at = item.at ? ` ・ ${time(item.at)}` : '';
            add(id, label, item.state === 'ok' && item.at ? shortTime(item.at) : item.label,
                `${id}.json ・ ${item.label}${at}`, item.level, item.note);
        }
        add('versions', '世代', generation, schedule
            ? `保存記録 ${count} / ${schedule.keep}世代 ・ ${time(schedule.entries[0]?.at)}` : generation,
            this._generationWarning ? 'warn' : count ? 'ok' : 'idle');
        return rows;
    }

    refreshStorageOverview() {
        if (typeof document === 'undefined' || !document.getElementById) return;
        for (const id of ['protected-copy-status', 'protected-export-status']) {
            const el = document.getElementById(id);
            if (!el) continue;
            const status = window.maintenanceRecovery?.protectedStatus?.();
            if (status) {
                el.textContent = status.text;
                el.classList.toggle('recovery-error', status.warning);
            }
        }
        const header = document.getElementById('app-save-status');
        const panel = document.getElementById('save-overview-details');
        if (!header && !panel) return;
        const rows = this.getStorageOverview();
        for (const target of [header, panel]) {
            if (!target) continue;
            const cells = rows.map(row => {
                const cell = document.createElement('span');
                cell.className = 'save-metric is-' + row.level;
                cell.dataset.metric = row.id;
                const label = document.createElement('span');
                label.textContent = row.label;
                const value = document.createElement('strong');
                value.textContent = target === panel ? row.detail : row.value;
                if (row.note && target === panel && row.level !== 'ok') {
                    const hint = document.createElement('small');
                    hint.className = 'backup-check-hint';
                    hint.textContent = row.note;
                    value.appendChild(hint);
                }
                if (row.note && target === header && row.level === 'ok' && row.value !== '正常') {
                    const badge = document.createElement('small');
                    badge.className = 'backup-check-ok';
                    badge.textContent = '正常';
                    label.appendChild(badge);
                }
                cell.append(label, value);
                cell.title = [row.detail, row.note].filter(Boolean).join('\n');
                return cell;
            });
            target.replaceChildren(...cells);
        }
        if (header) {
            const description = rows.map(row => [row.label, row.detail, row.note].filter(Boolean).join(' ')).join(' / ');
            header.setAttribute('aria-label', '保存状態の詳細を表示　' + description);
            header.title = description + (this._saveStatusHint ? '\n' + this._saveStatusHint : '');
        }
    }

    getLatestJsonVerificationState() {
        const files = this.getBackupFileStatus();
        const issues = ['latest', 'previous'].filter(key => ['bad', 'warn', 'pending'].includes(files[key].level));
        if (issues.length) return { needsAction: true,
            text: issues.map(key => `${key}.json ${files[key].label}`).join(' ・ ') };
        if (files.latest.state === 'checking') return { needsAction: false, text: '保存先を確認しています。' };
        if (this._pairWarning) return { needsAction: true, text: '前回の二重保存を確認してください。' };
        const verifiedAt = Date.parse(this._lastLatestJsonVerified?.at || '');
        // Readback can succeed even if localStorage was full when the export finished.
        if (files.latest.state === 'ok' && (!verifiedAt || store.recoveryFile)) {
            return { needsAction: false, text: `${this.formatSaveStatusTime(files.checkedAt)}に保存先の実ファイルを照合済み` };
        }
        if (!verifiedAt) return { needsAction: true, text: 'バックアップ実ファイルは未検証' };
        const exportAt = Date.parse(this._lastLatestJsonExport?.at || '');
        if (exportAt > verifiedAt) return { needsAction: true, text: this._lastLatestJsonExport?.filename
            ? '別名でダウンロードした完全版は未検証' : '新しい latest.json は未検証' };
        const backupSavedAt = Date.parse(this._lastLatestJsonVerified?.savedAt || '');
        if (!backupSavedAt || Date.now() - backupSavedAt >= 7 * 24 * 60 * 60 * 1000) {
            return { needsAction: true, text: '検証したバックアップの内容が7日以上前' };
        }
        if (Date.now() - verifiedAt >= 7 * 24 * 60 * 60 * 1000) {
            return { needsAction: true, text: 'バックアップ検証から7日以上経過' };
        }
        if (this._lastLatestJsonVerified.scope !== 'all-departments') {
            return { needsAction: true, text: '部署の復元範囲を確認するため、latest.json を再検証してください' };
        }
        return { needsAction: false, text: `${this.formatSaveStatusTime(verifiedAt)}に実ファイルを検証済み` };
    }

    refreshSaveStatusAlternateCandidate() {
        this._saveStatusAlternateCandidate = null;
        if (store.recoveryFile || (store.primaryDatabase && store.DB_NAME !== store.primaryDatabase)) return;
        const activeBackend = store.getActiveSaveBackend?.() || (store.db ? 'indexeddb' : 'localStorage');
        const alternateBackend = activeBackend === 'indexeddb' ? 'localStorage' : 'indexeddb';
        const known = store.storageCandidates?.[alternateBackend];
        if (known) {
            const active = this.getSaveStatusCounts(store.data);
            const activeAt = Date.parse(store.lastSuccessfulSaveAt || store.data?.settings?.lastSuccessfulSaveAt || '') || 0;
            this._saveStatusAlternateCandidate = {
                ...known,
                source: alternateBackend,
                significant: known.total >= active.total + Math.max(5, Math.ceil(active.total * 0.2))
                    || (known.total >= 5 && active.total <= known.total * 0.2)
                    || known.departments > active.departments
                    || known.savedAtMs > activeAt + 1_000
            };
            this.updateSaveStatus(this._saveStatusState || 'saved');
            return;
        }
        if (activeBackend === 'indexeddb') {
            for (const key of [store.STORAGE_KEY, 'factory_maintenance_next_data']) {
                try {
                    const raw = localStorage.getItem(key);
                    if (!raw) continue;
                    const data = JSON.parse(raw);
                    const valid = data && typeof data === 'object' && !Array.isArray(data)
                        && ((data.deptData && typeof data.deptData === 'object' && !Array.isArray(data.deptData))
                            || ['machines', 'history', 'tasks'].some(name => Array.isArray(data[name])));
                    if (valid) {
                        const counts = this.getSaveStatusCounts(data);
                        const savedAt = data.settings?.lastSuccessfulSaveAt || null;
                        const active = this.getSaveStatusCounts(store.data);
                        const activeAt = Date.parse(store.lastSuccessfulSaveAt || store.data?.settings?.lastSuccessfulSaveAt || '') || 0;
                        const alternateAt = Date.parse(savedAt || '') || 0;
                        this._saveStatusAlternateCandidate = {
                            ...counts,
                            source: 'localStorage',
                            savedAt,
                            significant: counts.total >= active.total + Math.max(5, Math.ceil(active.total * 0.2))
                                || counts.departments > active.departments
                                || (alternateAt > activeAt + 1_000)
                        };
                        break;
                    }
                    throw new Error('保存データの構造が正しくありません。');
                } catch (error) {
                    this._saveStatusAlternateCandidate = { error: error?.message || '読み取れませんでした。' };
                }
            }
        }
        this.updateSaveStatus(this._saveStatusState || 'saved');
    }

    closeSaveStatusDiagnostics() {
        const panel = document.getElementById('app-save-diagnostics');
        if (panel) panel.hidden = true;
        document.getElementById('app-save-status')?.setAttribute('aria-expanded', 'false');
    }

    toggleSaveStatusDiagnostics() {
        const panel = document.getElementById('app-save-diagnostics');
        if (!panel) return;
        panel.hidden = !panel.hidden;
        document.getElementById('app-save-status')?.setAttribute('aria-expanded', String(!panel.hidden));
        if (!panel.hidden) {
            this.renderSaveStatusDiagnostics();
            this.refreshBrowserCapacity();
            this.refreshBackupFiles?.();
        }
    }

    renderSaveStatusDiagnostics() {
        const panel = document.getElementById('app-save-diagnostics');
        if (!panel) return;
        panel.replaceChildren();
        const add = (label, value) => {
            const row = document.createElement('div');
            row.className = 'app-save-diagnostics-row';
            const name = document.createElement('span');
            const content = document.createElement('strong');
            name.textContent = label;
            content.textContent = value;
            row.append(name, content);
            panel.appendChild(row);
        };
        const title = document.createElement('strong');
        title.className = 'app-save-diagnostics-title';
        title.textContent = '保存状態の詳細';
        panel.appendChild(title);
        const overview = document.createElement('div');
        overview.id = 'save-overview-details';
        panel.appendChild(overview);
        this.refreshStorageOverview();
        const note = document.createElement('p');
        note.className = 'save-overview-caption';
        note.textContent = '最新・前回の日時は出力時に記録した保存日時です。容量はブラウザーの推定値です。Cドライブの空きはWindowsで確認してください。';
        panel.appendChild(note);
        const files = this.getBackupFileStatus();
        if (files.target?.dir) {
            const button = document.createElement('button');
            const permission = files.latest.state === 'permission' || files.previous.state === 'permission';
            button.type = 'button';
            button.id = 'check-backup-files';
            button.className = 'secondary-btn app-save-backup-verify';
            button.textContent = permission ? '読み取りを許可して再確認' : '保存先の2ファイルを再確認';
            button.addEventListener('click', () => {
                if (!this.refreshBackupFiles(permission)) return;
                button.disabled = true;
                button.textContent = '実ファイルを確認中…';
            });
            const checked = files.checkedAt ? new Date(files.checkedAt).toLocaleString('ja-JP', {
                month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit'
            }) : '確認中';
            add('保存先の確認', (files.target.dir.name || '保存先フォルダー') + ' ・ ' + checked);
            panel.appendChild(button);
        }
        if (this._backupTargetError) add('保存先の確認', this._backupTargetError);
        if (this._pairWarning && !store.recoveryFile) add('二重保存を確認', this._pairWarning);
        if (store.checkpointWarning) add('比較基準の保存', store.checkpointWarning);
        if (this._saveStatusError) add('保存エラー', this._saveStatusError.message);
        const current = this.getSaveStatusCounts(store.data);
        const fallback = (store.getActiveSaveBackend?.() || (store.db ? 'indexeddb' : 'localStorage')) === 'localStorage';
        add('現在の保存先', store.recoveryFile ? '復旧用ファイル' : fallback ? '代替保存（localStorage）'
            : store.DB_NAME !== store.primaryDatabase ? 'IndexedDB（復元用の別領域）' : 'IndexedDB');
        add('起動時の読み込み元', {
            indexeddb: 'IndexedDB',
            new: '新規開始（確認済み）',
            file: '復旧用の別フォルダー',
            localStorage: 'localStorage の候補',
            default: '保存済みデータを確認できず初期状態'
        }[store.startupStateSource] || '不明');
        add('最終成功保存', this.formatSaveStatusTime(store.lastSuccessfulSaveAt || store.data?.settings?.lastSuccessfulSaveAt));
        add('更新番号', String(store.data?.settings?.saveSequence || '次回の保存から記録'));
        if (store.data?.settings?.restoredFromAt) add('復元元の保存日時', this.formatSaveStatusTime(store.data.settings.restoredFromAt));
        add('保存領域の永続化', {
            checking: '確認中',
            requesting: '許可を確認中',
            granted: '許可済み',
            'not-granted': '未許可（通常のブラウザー保存）',
            unsupported: 'このブラウザーでは確認できません',
            error: '状態を確認できませんでした'
        }[this._persistentStorageState] || '確認中');
        if (['not-granted', 'error'].includes(this._persistentStorageState)
            && typeof navigator !== 'undefined' && typeof navigator.storage?.persist === 'function') {
            const requestButton = document.createElement('button');
            requestButton.type = 'button';
            requestButton.className = 'secondary-btn app-save-persist-button';
            requestButton.textContent = '保存領域の永続化を要求';
            requestButton.addEventListener('click', () => this.requestPersistentStorage());
            panel.appendChild(requestButton);
        }
        add('全体の主要データ', `${current.total}件 / ${current.departments}部署`);
        add('表示中の部署', `${current.departmentName} (${current.currentId}) / ${current.current}件`);
        if (store.startupSaveSafe === false && !store.recoveryFile) add('起動時の確認', '自動整理を停止しています。保存先をご確認ください。');
        globalThis.window?.maintenanceRecovery?.setupPanel(this, panel);
        if (store.unresolvedDurableImageReferences?.length) {
            add('復元できない画像', `${store.unresolvedDurableImageReferences.length}件。画像本体の保存領域を確認してください。`);
        }
        add(this._lastLatestJsonExport?.filename || 'latest.json', this._lastLatestJsonExport?.at
            ? `${this.formatSaveStatusTime(this._lastLatestJsonExport.at)}（${this._lastLatestJsonExport.kind === 'file' ? '直接保存' : 'ダウンロード開始'}）`
            : '出力記録なし');
        if (this._lastLatestJsonExport?.kind === 'file' && this._lastLatestJsonExport.paired !== undefined) {
            const backup = this._lastLatestJsonExport;
            add('previous.json', backup.paired
                ? '出力時に前回分を照合済み' + (backup.previousAt ? ' ・ ' + this.formatSaveStatusTime(backup.previousAt) : '')
                : '次回の内容更新時に作成');
        }
        const backupVerification = this.getLatestJsonVerificationState();
        add('復元用バックアップの確認', backupVerification.text);
        if (this._lastLatestJsonVerified?.at) {
            add('検証したファイル', `${this._lastLatestJsonVerified.fileName || 'latest.json'} / 内容の保存日時 ${this.formatSaveStatusTime(this._lastLatestJsonVerified.savedAt)} / ${this._lastLatestJsonVerified.total || 0}件`);
        }
        const verifyBackupButton = document.createElement('button');
        verifyBackupButton.type = 'button';
        verifyBackupButton.className = 'secondary-btn app-save-backup-verify';
        verifyBackupButton.textContent = 'latest.json / previous.json / protected.json を検証';
        verifyBackupButton.addEventListener('click', () => this.chooseLatestJsonBackupForVerification());
        panel.appendChild(verifyBackupButton);
        if (store.db && typeof store.cleanupUnusedImageBlobs === 'function') {
            const cleanupButton = document.createElement('button');
            cleanupButton.type = 'button';
            cleanupButton.className = 'secondary-btn app-save-image-cleanup';
            cleanupButton.textContent = '不要画像の容量を確認・回収';
            cleanupButton.disabled = !!this._imageCleanupInProgress;
            cleanupButton.addEventListener('click', () => this.cleanupUnusedSavedImages());
            panel.appendChild(cleanupButton);
            if (this._lastImageCleanupResult) {
                const result = this._lastImageCleanupResult;
                add('画像容量の回収', `${result.reclaimedImages}件 / ${this.formatSaveStatusBytes(result.reclaimedBytes)}を回収`);
            }
        }
        if (store.storageWarning) add('保存先切替の理由', store.storageWarning.message || String(store.storageWarning));
        for (const report of store.malformedStorageReports || []) {
            const sourceLabel = report.source === 'indexeddb' ? 'IndexedDB' : 'localStorage';
            add(`${sourceLabel} のデータ検査`, (report.issues || []).join(' / ') || '形式に異常があります');
            if (store._repairCandidates?.[report.source]) {
                const activeRepair = store.startupRepairSource === report.source;
                add('作業用の修復候補', activeRepair
                    ? `${sourceLabel} の元データを残し、不正な項目を補ったコピーを使用中`
                    : `${sourceLabel} の元データを残して候補を用意。現在は別の保存候補を使用中`);
            }
            if (store._malformedPrimary?.[report.source] && report.key === store.STORAGE_KEY) {
                const exportButton = document.createElement('button');
                exportButton.type = 'button';
                exportButton.className = 'secondary-btn app-save-malformed-export';
                exportButton.textContent = `${sourceLabel} の修復前データを出力`;
                exportButton.addEventListener('click', () => this.downloadMalformedStoredOriginal(report.source));
                panel.appendChild(exportButton);
            }
        }
        if (this._saveStatusError) add('直近の保存エラー', this._saveStatusError.message || String(this._saveStatusError));
        const failures = this._saveFailureHistory || [];
        const failureTitle = document.createElement('strong');
        failureTitle.className = 'app-save-diagnostics-title app-save-failure-title';
        failureTitle.textContent = `保存失敗履歴（${failures.length}件・最大8件）`;
        panel.appendChild(failureTitle);
        const failureText = document.createElement('pre');
        failureText.className = 'app-save-failure-history';
        failureText.textContent = failures.length ? this.formatSaveFailureHistory() : '記録なし';
        panel.appendChild(failureText);
        if (failures.length) {
            const copyButton = document.createElement('button');
            copyButton.type = 'button';
            copyButton.className = 'secondary-btn app-save-failure-copy';
            copyButton.textContent = '失敗履歴をコピー';
            copyButton.addEventListener('click', () => this.copySaveFailureHistory());
            panel.appendChild(copyButton);
        }
        if (store.recoveryFile || (store.primaryDatabase && store.DB_NAME !== store.primaryDatabase)) return;
        const alternate = this._saveStatusAlternateCandidate;
        const alternateLabel = alternate?.source === 'indexeddb' ? 'IndexedDB' : 'localStorage';
        if (alternate?.error) add(`${alternateLabel} 側`, `確認できません: ${alternate.error}`);
        else if (alternate) {
            add(`${alternateLabel} 側の候補`, `${alternate.total}件 / ${alternate.departments}部署・最終保存 ${this.formatSaveStatusTime(alternate.savedAt)}`);
            if (alternate.total && typeof store.selectStorageCandidate === 'function') {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'secondary-btn';
                button.textContent = `${alternateLabel} 側の内容に切り替える`;
                button.addEventListener('click', () => this.switchSaveStatusCandidate(alternate.source));
                panel.appendChild(button);
            }
        } else if (store.db && !fallback) add('localStorage 側の候補', '記録なし');
        else add('IndexedDB 側', store.db ? '有効な保存候補なし' : '現在開けないため比較できません');
    }

    formatSaveStatusBytes(bytes) {
        const amount = Math.max(0, Number(bytes) || 0);
        if (amount < 1024) return `${amount} B`;
        if (amount < 1024 * 1024) return `${(amount / 1024).toFixed(1)} KB`;
        return `${(amount / 1024 / 1024).toFixed(1)} MB`;
    }

    async cleanupUnusedSavedImages() {
        if (this._imageCleanupInProgress || typeof store.cleanupUnusedImageBlobs !== 'function') return;
        this._imageCleanupInProgress = true;
        this.renderSaveStatusDiagnostics();
        try {
            const preview = await store.cleanupUnusedImageBlobs({ dryRun: true });
            if (!preview.eligibleImages) {
                this.showToast('回収できる不要画像はありません', 'info');
                return;
            }
            const description = `${preview.gracePeriodDays}日以上参照されていない画像 ${preview.eligibleImages}件（${this.formatSaveStatusBytes(preview.eligibleBytes)}）を回収します。続けますか？`;
            if (!confirm(description)) return;
            const result = await store.cleanupUnusedImageBlobs({ dryRun: false });
            this._lastImageCleanupResult = result;
            this.showToast(`${result.reclaimedImages}件の不要画像を回収しました（${this.formatSaveStatusBytes(result.reclaimedBytes)}）`, 'success');
        } catch (error) {
            console.error('Unused image cleanup failed', error);
            this.showToast(`不要画像を回収できませんでした: ${error.message || error}`, 'error');
        } finally {
            this._imageCleanupInProgress = false;
            this.renderSaveStatusDiagnostics();
        }
    }

    async switchSaveStatusCandidate(source) {
        const label = source === 'indexeddb' ? 'IndexedDB' : 'localStorage';
        const message = `${label} 側の保存内容に切り替えます。現在表示中の未保存の入力は破棄されます。保存済みの両候補はそのまま残ります。続けますか？`;
        if (!confirm(message)) return;
        try {
            await store.selectStorageCandidate(source);
            window.location.reload();
        } catch (error) {
            alert(`保存候補を切り替えられませんでした。${error?.message || ''}`);
        }
    }

    updateSaveStatus(status = 'saved', detail = {}) {
        const elements = document.querySelectorAll('.app-save-status');
        if (!elements.length) return;
        this._saveStatusState = status;
        if (status === 'error') this._saveStatusError = detail.error || this._saveStatusError || new Error('保存に失敗しました。');
        else if (status === 'saved') this._saveStatusError = null;
        const states = {
            unverified: { icon: 'fa-circle-question', text: '起動時データ未確認' },
            dirty: { icon: 'fa-circle-exclamation', text: '未保存' },
            saving: { icon: 'fa-spinner fa-spin', text: '保存中' },
            saved: { icon: 'fa-circle-check', text: '保存済み' },
            error: { icon: 'fa-triangle-exclamation', text: '保存失敗' }
        };
        const state = states[status] || states.saved;
        const counts = this.getSaveStatusCounts(store.data);
        const fallback = (store.getActiveSaveBackend?.() || (store.db ? 'indexeddb' : 'localStorage')) === 'localStorage';
        const backend = store.recoveryFile ? '復旧用ファイル' : fallback ? '代替保存 localStorage'
            : store.DB_NAME !== store.primaryDatabase ? 'IndexedDB 復元先' : 'IndexedDB';
        const savedAt = this.formatSaveStatusTime(store.lastSuccessfulSaveAt || store.data?.settings?.lastSuccessfulSaveAt);
        const latestAt = this._lastLatestJsonExport?.filename ? '別名で出力' : this.formatSaveStatusTime(this._lastLatestJsonExport?.at);
        const backupVerification = this.getLatestJsonVerificationState();
        const backupWarning = !!this._generationWarning || (counts.total > 0 && backupVerification.needsAction);
        const errorText = this._saveStatusError?.message || (store.storageWarning?.message || '');
        const candidate = !!this._saveStatusAlternateCandidate?.source;
        const unverified = store.startupSaveSafe === false && !store.recoveryFile;
        const title = `${state.text} / ${backend} / 全体 ${counts.total}件 / ${counts.departmentName} ${counts.current}件\n最終保存 ${savedAt} / latest ${latestAt}\n${backupVerification.text}${errorText ? `\n${errorText}` : ''}${unverified ? '\n起動時に保存済みデータを確認できませんでした。入力は続けられます。' : ''}${candidate ? '\n別保存候補あり（クリックで詳細）' : ''}`;
        this._saveStatusHint = title;
        elements.forEach(el => {
            el.className = `app-save-status ${status}${fallback ? ' local-fallback' : ''}${candidate ? ' alternate-candidate' : ''}${unverified ? ' startup-unverified' : ''}${backupWarning ? ' backup-warning' : ''}${el.classList.contains('modal-save-status') ? ' modal-save-status' : ''}`;
            if (el.id === 'app-save-status') return;
            el.innerHTML = `<span class="app-save-status-main"><i class="fa-solid ${state.icon}"></i><strong>${state.text}</strong><em>${backend}</em>${unverified && status !== 'unverified' ? '<b>起動時データ未確認</b>' : ''}${candidate ? '<b>別保存候補あり</b>' : ''}${backupWarning ? '<b>バックアップ要確認</b>' : ''}</span><small>全体 ${counts.total}件 / 現部署 ${counts.current}件 ・保存 ${savedAt} ・latest ${latestAt}</small>${status === 'error' ? '<small class="app-save-error-reason"></small>' : ''}`;
            if (status === 'error') el.querySelector('.app-save-error-reason').textContent = `保存失敗: ${this._saveStatusError?.message || '保存先を確認してください。'}`;
            el.title = title;
        });
        this.refreshStorageOverview();
        const panel = document.getElementById('app-save-diagnostics');
        if (panel && !panel.hidden) this.renderSaveStatusDiagnostics();
    }

    setupShiftNoteFormatMenuClose() {
        document.addEventListener('click', (e) => {
            if (e.target.closest('.shift-format-menu')) return;
            this.closeShiftNoteFormatMenus({ commit: false });
        });
        document.addEventListener('click', (e) => {
            if (e.target.closest('.shift-responder-menu') || e.target.closest('.shift-row-responder')) return;
            document.querySelectorAll('.shift-responder-menu.open').forEach(el => el.classList.remove('open'));
        });
        document.addEventListener('click', (e) => {
            if (e.target.closest('#shift-row-menu-settings-panel') || e.target.closest('#shift-row-menu-toggle-btn')) return;
            this.closeShiftNotebookRowMenuSettings();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeShiftNoteFormatMenus({ commit: false });
                document.querySelectorAll('.shift-responder-menu.open').forEach(el => el.classList.remove('open'));
                this.closeShiftNotebookRowMenuSettings();
            }
        });
    }

    restoreStatsState() {
        const isCollapsed = localStorage.getItem('sidebar_stats_collapsed') === 'true';
        if (isCollapsed) {
            const container = document.getElementById('sidebar-stats-container');
            const chevron = document.getElementById('sidebar-stats-chevron');
            if (container) container.classList.add('collapsed');
            if (chevron) chevron.style.transform = 'rotate(-90deg)';
        }
    }

    restoreSidebarState() {
        const isCollapsed = localStorage.getItem('sidebar_bottom_collapsed') === 'true';
        if (isCollapsed) {
            const container = document.getElementById('sidebar-bottom-container');
            const chevron = document.getElementById('sidebar-bottom-chevron');
            if (container) container.classList.add('collapsed');
            if (chevron) chevron.style.transform = 'rotate(-90deg)';
        }
    }

    // --- Navigation ---
    setupNavigation() {
        const navBtns = document.querySelectorAll('.nav-btn');
        navBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const viewName = e.currentTarget.dataset.view;
                if (!viewName) return;
                this.switchView(viewName);
            });
        });

        const homeBtn = document.getElementById('sidebar-home');
        if (homeBtn) {
            homeBtn.addEventListener('click', () => {
                this.switchView('calendar');
            });
        }

        const searchIn = document.getElementById('global-search');
        if (searchIn) {
            searchIn.addEventListener('input', (e) => {
                const query = e.target.value.toLowerCase();
                this._viewSearchQueries ||= Object.create(null);
                this._viewSearchQueries[this.currentView] = e.target.value;
                if (this.currentView === 'calendar' && query) {
                    this._viewSearchQueries.history = e.target.value;
                    this.switchView('history');
                }
                this.runGlobalSearchForCurrentView(query);
            });
        }

        const searchClear = document.getElementById('search-clear');
        if (searchClear) {
            searchClear.addEventListener('click', () => {
                if (searchIn) {
                    searchIn.value = '';
                    this._viewSearchQueries ||= Object.create(null);
                    this._viewSearchQueries[this.currentView] = '';
                    this.runGlobalSearchForCurrentView('');
                    searchIn.focus();
                }
            });
        }

        document.getElementById('view-filter-clear')?.addEventListener('click', () => this.clearCurrentViewSearchAndFilters());
        this.updateGlobalSearchForView(this.currentView);
        this.initializeSearchPresets?.();

        const notebookSearch = document.getElementById('notebook-search');
        const notebookSearchBtn = document.getElementById('notebook-search-btn');
        if (notebookSearch) {
            notebookSearch.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') this.openShiftNotebookSearchResults(notebookSearch.value, document.getElementById('notebook-search-period')?.value || 'all');
            });
        }
        if (notebookSearchBtn) {
            notebookSearchBtn.addEventListener('click', () => {
                this.openShiftNotebookSearchResults(notebookSearch ? notebookSearch.value : '', document.getElementById('notebook-search-period')?.value || 'all');
            });
        }

        const sidebarToggle = document.getElementById('sidebar-toggle');
        if (sidebarToggle) {
            sidebarToggle.addEventListener('click', () => {
                document.getElementById('sidebar').classList.toggle('collapsed');
            });
        }

        const hMachineFilter = document.getElementById('hist-filter-machine');
        if (hMachineFilter) hMachineFilter.onchange = () => this.renderHistory();

        const hLineFilter = document.getElementById('hist-filter-line');
        if (hLineFilter) hLineFilter.onchange = () => this.onCommonLineFilterChange(hLineFilter, () => this.renderHistory());

        const hTypeFilter = document.getElementById('hist-filter-type');
        if (hTypeFilter) hTypeFilter.onchange = () => this.renderHistory();

        const hPeriodFilter = document.getElementById('hist-filter-period');
        if (hPeriodFilter) hPeriodFilter.onchange = () => this.onPeriodChange(hPeriodFilter, () => this.renderHistory());

        const aPeriodFilter = document.getElementById('analysis-filter-period');
        if (aPeriodFilter) aPeriodFilter.onchange = () => this.onPeriodChange(aPeriodFilter, () => this.renderAnalysis());

        const dPeriodFilter = document.getElementById('dashboard-filter-period');
        if (dPeriodFilter) dPeriodFilter.onchange = () => this.onPeriodChange(dPeriodFilter, () => this.renderDashboard());

        const rPeriodFilter = document.getElementById('ranking-filter-period');
        if (rPeriodFilter) rPeriodFilter.onchange = () => this.onPeriodChange(rPeriodFilter, () => this.renderRanking());

        const skillSearch = document.getElementById('skill-search');
        if (skillSearch) {
            skillSearch.addEventListener('input', (e) => {
                this.skillSearchQuery = e.target.value.trim().toLowerCase();
                this.renderWorkers();
            });
        }

        const wtPeriodFilter = document.getElementById('worktime-filter-period');
        if (wtPeriodFilter) wtPeriodFilter.onchange = () => this.onPeriodChange(wtPeriodFilter, () => {
            this.saveWorkTimePeriodSelection?.();
            this.renderWorkTime();
        });

        const addMachineBtn = document.getElementById('btn-add-machine');
        if (addMachineBtn) {
            addMachineBtn.addEventListener('click', () => this.openMachineModal());
        }

        const switchDeptBtn = document.getElementById('btn-switch-dept');
        if (switchDeptBtn) {
            switchDeptBtn.addEventListener('click', () => this.openDepartmentModal());
        }
    }

    runGlobalSearchForCurrentView(query = '') {
        if (this.currentView === 'history') this.renderHistory(query);
        else if (this.currentView === 'machines') this.renderMachines(query);
        else if (this.currentView === 'analysis') this.renderAnalysis(query);
        else if (this.currentView === 'workers') {
            this.skillSearchQuery = query;
            this.renderWorkers();
        } else if (this.currentView === 'worktime') this.renderWorkTime(query);
        else if (this.currentView === 'guides') this.renderGuides();
        else if (this.currentView === 'tips') this.renderTips();
    }

    updateGlobalSearchForView(viewName) {
        this.refreshNamedSearchOptions?.();
        const input = document.getElementById('global-search');
        if (!input) return;
        const placeholders = {
            calendar: '履歴を検索（入力で履歴へ移動）',
            history: '履歴を検索',
            machines: '機械を検索',
            analysis: '部品を検索',
            guides: '手順書を検索'
        };
        const enabled = Object.prototype.hasOwnProperty.call(placeholders, viewName);
        const explanation = {
            fiveS: '5Sは画面内の検索欄を使用',
            photos: 'メディア管理は画面内の検索欄を使用',
            workers: 'スキルマップは画面内の検索欄を使用',
            worktime: '作業時間は画面内の検索欄を使用',
            tips: 'TIPSは画面内の検索欄を使用'
        }[viewName] || 'この画面は上部検索の対象外';
        input.disabled = !enabled;
        input.placeholder = enabled ? placeholders[viewName] : explanation;
        input.setAttribute('aria-label', input.placeholder);
        input.value = enabled ? (this._viewSearchQueries?.[viewName] || '') : '';
        const clear = document.getElementById('search-clear');
        if (clear) clear.hidden = !enabled;
        document.querySelector('.search-bar')?.classList.toggle('is-unavailable', !enabled);
        const filterClear = document.getElementById('view-filter-clear');
        if (filterClear) filterClear.hidden = !new Set([
            'calendar', 'history', 'machines', 'fiveS', 'analysis', 'dashboard',
            'ranking', 'workers', 'worktime', 'guides', 'tips'
        ]).has(viewName);
    }

    clearCurrentViewSearchAndFilters() {
        const viewName = this.currentView;
        this._viewSearchQueries ||= Object.create(null);
        this._viewSearchQueries[viewName] = '';
        const search = document.getElementById('global-search');
        if (search) search.value = '';
        const defaults = {
            calendar: { 'cal-filter-line': 'all' },
            history: { 'hist-filter-period': 'last_this_month', 'hist-filter-machine': '', 'hist-filter-line': 'all', 'hist-filter-type': '' },
            fiveS: { 'fiveS-filter-period': 'all', 'fiveS-filter-shift': 'all', 'fiveS-filter-group': '', 'fiveS-filter-query': '' },
            analysis: { 'analysis-filter-period': 'last_this_month', 'analysis-filter-line': 'all' },
            dashboard: { 'dashboard-filter-period': 'this_month' },
            ranking: { 'ranking-filter-period': 'last_this_month', 'ranking-filter-line': 'all' },
            worktime: { 'worktime-filter-period': 'last_this_month', 'worktime-filter-line': 'all', 'worktime-search': '' },
            guides: { 'guides-filter-line': 'all' },
            tips: { 'tips-search-input': '', 'tips-filter-group': '', 'tips-filter-branch': '', 'tips-filter-attachment': 'all', 'tips-sort-select': 'createdDesc' }
        }[viewName] || {};
        for (const [id, value] of Object.entries(defaults)) {
            const control = document.getElementById(id);
            if (control) control.value = value;
        }
        if (viewName === 'fiveS') {
            for (const id of ['fiveS-filter-photos', 'fiveS-filter-pending']) {
                const control = document.getElementById(id);
                if (control) control.checked = false;
            }
        }
        if (viewName === 'history') {
            for (const id of ['hist-filter-parts', 'hist-filter-photos', 'hist-filter-guide']) {
                const control = document.getElementById(id);
                if (control) control.checked = false;
            }
            this.modelFilter = null;
            this.workerFilter = null;
            this.machineCategoryFilter = null;
            this.historyMissingDetailFilter = null;
            this.historyRecurrenceFrequencyFilter = null;
            this.historyReturnContext = null;
            this.customStartDate = null;
            this.customEndDate = null;
        } else if (viewName === 'machines') {
            this.machineMaintenanceListFilters = { status: 'all', kind: 'all', line: 'all' };
        } else if (viewName === 'workers') {
            this.skillModelFilter = null;
            this.skillSearchQuery = '';
            this.skillRiskFilter = false;
            this.skillSoloFilter = false;
            const skillSearch = document.getElementById('skill-search');
            if (skillSearch) skillSearch.value = '';
            this.updateSkillFilterButtons?.();
        } else if (viewName === 'guides') {
            this.guideTagFilter = null;
            this.guideLineFilter = 'all';
        } else if (viewName === 'analysis') {
            this.costDrillDownCategory = null;
            this.costFilter = 'all';
        }
        else if (viewName === 'worktime') {
            this.workTimeDrillDownCategory = null;
            this.workTimeSearchQuery = '';
            this.saveWorkTimePeriodSelection?.();
        } else if (viewName === 'dashboard') this.dashboardPeriod = 'yesterday_today';
        else if (viewName === 'calendar') this.calLineFilter = 'all';
        this.renderView(viewName);
        this.showToast?.('この画面の検索・絞り込みをクリアしました', 'info');
    }

    initTrendChartConfig() {
        const savedHeight = localStorage.getItem('worktimeTrendHeight') || 250;
        this.updateTrendChartHeight(savedHeight, false);
    }

    updateTrendChartHeight(h, save = true) {
        const container = document.getElementById('trend-chart-container');
        const slider = document.getElementById('trend-chart-height-range');
        const label = document.getElementById('trend-chart-height-label');
        if (container) {
            container.style.height = h + 'px';
        }
        const card = document.getElementById('worktime-trend-card');
        if (card) {
            card.style.minHeight = (parseInt(h) + 100) + 'px';
            card.style.height = (parseInt(h) + 100) + 'px';
        }
        if (slider) slider.value = h;
        if (label) label.textContent = h + 'px';
        if (save) localStorage.setItem('worktimeTrendHeight', h);
        
        if (this._trendChart) {
            this._trendChart.resize();
        }
    }

    switchView(viewName, options = {}) {
        if (!viewName) return;
        if (this.currentView === viewName && !options.force) return;
        if (this.currentView === 'todos' && viewName !== 'todos') this._todoBoardOrigin = null;
        const currentSearch = document.getElementById('global-search');
        if (currentSearch && this.currentView && !currentSearch.disabled) {
            this._viewSearchQueries ||= Object.create(null);
            this._viewSearchQueries[this.currentView] = currentSearch.value;
        }
        this.updateSidebarCurrentShiftLink?.();
        
        // Update Nav UI
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.view === viewName);
        });

        // Update View Display
        document.querySelectorAll('.view').forEach(v => {
            v.classList.toggle('active', v.id === `view-${viewName}`);
        });

        // Update Header Title
        const titles = {
            'calendar': 'カレンダー',
            'todos': 'ToDoリスト',
            'machines': 'メンテ・周期設定',
            'history': 'メンテナンス履歴',
            'fiveS': '5S管理',
            'analysis': '部品管理',
            'worktime': '作業時間集計',
            'dashboard': 'ダッシュボード',
            'ranking': '不具合頻度ランキング',
            'workers': 'スキルマップ',
            'outlookAssist': 'outlook入力補助',
            'guides': '手順書',
            'tips': 'TIPS',
            'photos': 'メディア管理'
        };
        const titleEl = document.getElementById('view-title');
        if (titleEl) {
            if (viewName === 'calendar') {
                titleEl.innerHTML = '<img class="calendar-title-logo" src="assets/calendar-title.png?v=20260823" alt="カレンダー">';
            } else if (viewName === 'todos') {
                titleEl.innerHTML = '<img class="todo-list-title-logo" src="assets/todo-list-title.png?v=20260823" alt="ToDoリスト">';
            } else if (viewName === 'machines') {
                titleEl.innerHTML = '<img class="maintenance-cycle-title-logo" src="assets/maintenance-cycle-title.png?v=20260823" alt="メンテ・周期設定">';
            } else if (viewName === 'history') {
                titleEl.innerHTML = '<img class="maintenance-history-title-logo" src="assets/maintenance-history-title.png?v=20260823" alt="メンテナンス履歴">';
            } else if (viewName === 'fiveS') {
                titleEl.innerHTML = '<img class="five-s-title-logo" src="assets/five-s-title.png?v=20260823-2" alt="5S管理">';
            } else if (viewName === 'guides') {
                titleEl.innerHTML = '<img class="guides-header-title-logo" src="assets/guides-header-title.png?v=20260823-2" alt="手順書">';
            } else if (viewName === 'tips') {
                titleEl.innerHTML = '<img class="tips-header-title-logo" src="assets/tips-header-title.png?v=20260823" alt="TIPS">';
            } else if (viewName === 'photos') {
                titleEl.innerHTML = '<img class="media-header-title-logo" src="assets/media-header-title.png?v=20260823" alt="メディア管理">';
            } else if (viewName === 'analysis') {
                titleEl.innerHTML = '<img class="parts-header-title-logo" src="assets/parts-header-title.png?v=20260823" alt="部品管理">';
            } else if (viewName === 'dashboard') {
                titleEl.innerHTML = '<img class="dashboard-header-title-logo" src="assets/dashboard-title.png?v=20260823-2" alt="ダッシュボード">';
            } else if (viewName === 'worktime') {
                titleEl.innerHTML = '<img class="worktime-header-title-logo" src="assets/worktime-header-title.png?v=20260823" alt="作業時間集計">';
            } else if (viewName === 'ranking') {
                titleEl.innerHTML = '<img class="ranking-header-title-logo" src="assets/ranking-header-title.png?v=20260823-2" alt="不具合頻度ランキング">';
            } else if (viewName === 'workers') {
                titleEl.innerHTML = '<img class="skill-map-header-title-logo" src="assets/skill-map-header-title.png?v=20260824" alt="スキルマップ">';
            } else if (viewName === 'outlookAssist') {
                titleEl.innerHTML = '<img class="outlook-assist-title-logo" src="assets/outlook-assist-title.png?v=20260823" alt="Outlook入力補助">';
            } else {
                titleEl.textContent = titles[viewName] || 'メンテナンス';
            }
        }
        const topHeader = document.querySelector('.top-header');
        if (topHeader) topHeader.dataset.viewBg = viewName;

        this.updateViewGuideSlot(viewName);

        this.switchSearchDateContext?.(viewName);
        this.currentView = viewName;
        this.updateGlobalSearchForView(viewName);
        this.renderView(viewName);
        this.updateContextualHelp(viewName);
    }

    updateViewGuideSlot(viewName = this.currentView) {
        const slot = document.getElementById('view-guide-slot');
        if (!slot) return;
        const guides = this.getViewGuideImages(viewName);
        slot.innerHTML = guides.length ? guides.map((guide, index) => `
            <button type="button" class="view-guide-thumb" title="${this.escapeHtml(guide.title)}" data-action="open-view-guide" data-view-name="${this.escapeHtml(viewName)}" data-guide-index="${index}">
                <img src="${this.escapeHtml(guide.src)}" alt="${this.escapeHtml(guide.title)}">
            </button>
        `).join('') : '';
    }

    getViewGuideImages(viewName = this.currentView) {
        const map = {
            calendar: [{ src: 'assets/view-guide-calendar.svg', title: 'カレンダーの使い方' }],
            todos: [{ src: 'assets/view-guide-todos.svg', title: 'ToDoリストの使い方' }],
            dashboard: [{ src: 'assets/view-guide-dashboard.svg', title: 'ダッシュボードの見方' }],
            history: [{ src: 'assets/view-guide-history.svg', title: '履歴・検索の使い方' }],
            guides: [{ src: 'assets/view-guide-history.svg', title: '手順書検索の使い方' }],
            machines: [{ src: 'assets/view-guide-calendar.svg', title: 'メンテ管理の見方' }]
        };
        Object.assign(map, {
            machines: [{ src: 'assets/view-guide-machines.svg', title: 'メンテ・周期設定の使い方' }],
            guides: [{ src: 'assets/view-guide-guides.svg', title: '手順書の使い方' }],
            analysis: [{ src: 'assets/view-guide-analysis.svg', title: '部品管理の見方' }],
            worktime: [{ src: 'assets/view-guide-worktime.svg', title: '作業時間集計の見方' }],
            ranking: [{ src: 'assets/view-guide-ranking.svg', title: '異常頻度ランクの見方' }],
            workers: [{ src: 'assets/view-guide-workers.svg', title: 'スキルマップの見方' }]
        });
        return map[viewName] || [];
    }

    openViewGuideViewer(viewName = this.currentView, index = 0) {
        const images = this.getViewGuideImages(viewName);
        if (!images.length) return;
        const safeIndex = Math.max(0, Math.min(images.length - 1, Number(index) || 0));
        document.getElementById('view-guide-viewer')?.remove();
        document.body.insertAdjacentHTML('beforeend', `
            <div id="view-guide-viewer" class="shift-guide-viewer" data-action="close-view-guide-if-backdrop">
                <div class="shift-guide-viewer-card">
                    <div class="shift-guide-viewer-header">
                        <div>
                            <span>使い方ガイド</span>
                            <p>${this.escapeHtml(images[safeIndex].title)}</p>
                        </div>
                        <button type="button" data-action="close-view-guide" aria-label="閉じる"><i class="fa-solid fa-xmark"></i></button>
                    </div>
                    <div class="shift-guide-viewer-stage">
                        <img src="${this.escapeHtml(images[safeIndex].src)}" alt="${this.escapeHtml(images[safeIndex].title)}">
                    </div>
                </div>
            </div>
        `);
    }

    closeViewGuideViewer() {
        document.getElementById('view-guide-viewer')?.remove();
    }

    updateContextualHelp(viewName = this.currentView) {
        const slot = document.getElementById('contextual-help-slot');
        if (!slot) return;
        const items = this.getContextualHelpItems(viewName);
        const tickerText = items.map(item => item.text).filter(Boolean).join('   /   ');
        const first = items[0] || {};
        slot.innerHTML = tickerText ? `
            <div class="contextual-help-card">
                <span class="contextual-help-label"><i class="fa-solid fa-lightbulb"></i> ヒント</span>
                <div class="contextual-help-ticker ${this.escapeHtml(first.tone || '')}" title="${this.escapeHtml(tickerText)}">
                    ${first.icon ? `<i class="fa-solid ${this.escapeHtml(first.icon)}"></i>` : ''}
                    <span>${this.escapeHtml(tickerText)}</span>
                </div>
            </div>
        ` : '';
    }

    getContextualHelpItems(viewName = this.currentView) {
        const items = [];
        const safeCount = (fn, fallback = 0) => {
            try {
                const value = fn?.();
                return Array.isArray(value) ? value.length : (Number(value) || fallback);
            } catch (_) {
                return fallback;
            }
        };

        if (viewName === 'photos') {
            const visible = this._photoManagerVisibleIds?.length || 0;
            const selected = safeCount(() => this.getSelectedPhotoManagerIds?.());
            const duplicate = safeCount(() => this.getPhotoManagerDuplicateGroups?.());
            const pageOnly = safeCount(() => this.getPhotoManagerPageOnlyItems?.());
            if (selected) items.push({ icon: 'fa-check-double', text: `${selected}件選択中。一括タイトル変更・透過作成・削除が使えます。`, tone: 'active' });
            if (duplicate) items.push({ icon: 'fa-clone', text: `重複画像が${duplicate}組あります。重複整理で容量を軽くできます。`, tone: 'warn' });
            if (pageOnly) items.push({ icon: 'fa-folder-minus', text: `写真管理にない個別ページ写真が${pageOnly}件あります。ページ残り整理で確認できます。`, tone: 'warn' });
            if (!items.length) items.push({ icon: 'fa-file-import', text: visible ? '画像カードをクリックすると編集、チェックを付けると一括操作できます。' : '画像取込やクリップボード登録で写真管理に追加できます。' });
            return items;
        }

        if (viewName === 'guides') {
            const guides = (store.activeData.history || []).filter(h => h.guide && !store.isGuideArchived?.(h.id));
            const untitled = guides.filter(h => !String(h.guide?.title || '').trim()).length;
            const query = (document.getElementById('global-search')?.value || '').trim();
            if (query) items.push({ icon: 'fa-magnifying-glass', text: '検索中です。タグ・本文・原因・処置・タイトルから絞り込めます。', tone: 'active' });
            if (untitled) items.push({ icon: 'fa-pen', text: `タイトル未上書きの手順書が${untitled}件あります。カードのペンで整えられます。`, tone: 'warn' });
            items.push({ icon: 'fa-wand-magic-sparkles', text: 'キラキラボタンで、原因・処置からタイトル候補を自動作成できます。' });
            return items;
        }

        if (viewName === 'history') {
            const guideCount = (store.activeData.history || []).filter(h => h.guide && !store.isGuideArchived?.(h.id)).length;
            items.push({ icon: 'fa-book-open', text: `手順書ありの履歴は${guideCount}件。手順アイコンから作成・編集できます。` });
            items.push({ icon: 'fa-filter', text: '上部の期間・ライン・手順有フィルタで必要な履歴だけに絞れます。' });
            return items;
        }

        if (viewName === 'machines') {
            items.push({ icon: 'fa-image', text: '無画像アイコンから写真管理・ファイル読込を選んで画像を設定できます。' });
            items.push({ icon: 'fa-clock-rotate-left', text: '周期や再発回数の表示から、次に見るべき設備を探せます。' });
            return items;
        }

        if (viewName === 'calendar') {
            items.push({ icon: 'fa-magnifying-glass', text: '上の検索欄に入力すると履歴検索へ切り替わります。' });
            items.push({ icon: 'fa-table-cells-large', text: '表示が詰まる時はコンパクト表示を切り替えられます。' });
            return items;
        }

        if (viewName === 'todos') {
            items.push({ icon: 'fa-user-check', text: '自分の依頼だけ表示したい時は担当・依頼者フィルタを使えます。' });
            items.push({ icon: 'fa-tags', text: 'タグや状態で絞ると、未処理の作業が見つけやすくなります。' });
            return items;
        }

        if (viewName === 'analysis') {
            items.push({ icon: 'fa-filter', text: '期間とラインを絞ると、部品消費の傾向が読みやすくなります。' });
            items.push({ icon: 'fa-yen-sign', text: '価格未設定の部品はコスト予測に反映されないので、部品カードから設定できます。' });
            return items;
        }

        if (viewName === 'worktime') {
            items.push({ icon: 'fa-clock', text: '期間・ライン・作業者で絞ると、負荷の偏りを確認できます。' });
            items.push({ icon: 'fa-chart-line', text: '空表示の時は、上部の条件バーで抽出条件を確認できます。' });
            return items;
        }

        return items;
    }

    toggleSkillStats(force = null) {
        this.showSkillStats = (force === null) ? !this.showSkillStats : force;
        
        const overlay = document.getElementById('skill-drawer-overlay');
        const panel = document.getElementById('skill-drawer-panel');
        if (overlay && panel) {
            if (this.showSkillStats) {
                overlay.classList.add('active');
                panel.classList.add('active');
                this.renderSkillStats();
            } else {
                overlay.classList.remove('active');
                panel.classList.remove('active');
            }
        }
    }

    filterMachineStats(val) {
        this.machineStatsFilter = val;
        // Only re-render the stats report, not the entire worker table
        this.renderSkillStats(); 
    }

    toggleSkillRiskFilter() {
        this.skillRiskFilter = !this.skillRiskFilter;
        if (this.skillRiskFilter) this.skillSoloFilter = false; // Mutual exclusive for clarity
        this.updateSkillFilterButtons();
        this.renderWorkers();
    }

    toggleSkillSoloFilter() {
        this.skillSoloFilter = !this.skillSoloFilter;
        if (this.skillSoloFilter) this.skillRiskFilter = false;
        this.updateSkillFilterButtons();
        this.renderWorkers();
    }

    onSkillSearch(val) {
        this.skillSearchQuery = (val || '').trim().toLowerCase();
        this.renderWorkers();
    }

    onWorkTimeSearch(val) {
        this.renderWorkTime(val);
    }

    updateSkillFilterButtons() {
        const riskBtn = document.getElementById('btn-risk-filter');
        const soloBtn = document.getElementById('btn-solo-filter');
        if (riskBtn) {
            riskBtn.style.background = this.skillRiskFilter ? 'var(--danger)' : 'var(--secondary)';
            riskBtn.style.color = this.skillRiskFilter ? '#fff' : 'var(--text-light)';
            riskBtn.style.borderColor = this.skillRiskFilter ? 'var(--danger)' : 'var(--border)';
        }
        if (soloBtn) {
            soloBtn.style.background = this.skillSoloFilter ? '#ea580c' : 'var(--secondary)';
            soloBtn.style.color = this.skillSoloFilter ? '#fff' : 'var(--text-light)';
            soloBtn.style.borderColor = this.skillSoloFilter ? '#ea580c' : 'var(--border)';
        }
    }
    
    resetSearchAndFilters() {
        const searchIn = document.getElementById('global-search');
        if (searchIn) searchIn.value = '';
        const skillIn = document.getElementById('skill-search');
        if (skillIn) skillIn.value = '';
        
        // Reset History View Filters
        const hPeriod = document.getElementById('hist-filter-period');
        if (hPeriod) hPeriod.value = 'last_this_month';
        const hMachine = document.getElementById('hist-filter-machine');
        if (hMachine) hMachine.value = '';
        const hLine = document.getElementById('hist-filter-line');
        if (hLine) hLine.value = 'all';
        const hType = document.getElementById('hist-filter-type');
        if (hType) hType.value = '';
        const fiveSPeriod = document.getElementById('fiveS-filter-period');
        if (fiveSPeriod) fiveSPeriod.value = 'all';
        const fiveSPhotos = document.getElementById('fiveS-filter-photos');
        if (fiveSPhotos) fiveSPhotos.checked = false;
        const fiveSPending = document.getElementById('fiveS-filter-pending');
        if (fiveSPending) fiveSPending.checked = false;
        const fiveSShift = document.getElementById('fiveS-filter-shift');
        if (fiveSShift) fiveSShift.value = 'all';
        const fiveSGroup = document.getElementById('fiveS-filter-group');
        if (fiveSGroup) fiveSGroup.value = '';
        const fiveSQuery = document.getElementById('fiveS-filter-query');
        if (fiveSQuery) fiveSQuery.value = '';

        // Reset Ranking View Filter
        const rPeriod = document.getElementById('ranking-filter-period');
        if (rPeriod) rPeriod.value = 'last_this_month';

        // Reset Analysis/Dashboard View Filters
        const aPeriod = document.getElementById('analysis-filter-period');
        if (aPeriod) aPeriod.value = 'last_this_month';
        const dPeriod = document.getElementById('dashboard-filter-period');
        if (dPeriod) dPeriod.value = 'this_month';
        const wtPeriod = document.getElementById('worktime-filter-period');
        if (wtPeriod) {
            const savedWorkTimePeriod = localStorage.getItem(this.getWorkTimePeriodStorageKey?.() || 'worktime_filter_period');
            const validWorkTimePeriods = Array.from(wtPeriod.options).map(opt => opt.value);
            wtPeriod.value = validWorkTimePeriods.includes(savedWorkTimePeriod) ? savedWorkTimePeriod : 'last_this_month';
            if (!savedWorkTimePeriod) this.saveWorkTimePeriodSelection?.();
        }

        // Reset Guides View Filters
        const gLine = document.getElementById('guides-filter-line');
        if (gLine) gLine.value = 'all';

        this.modelFilter = null;
        this.workerFilter = null;
        this.machineCategoryFilter = null;
        this.historyReturnContext = null;
        this.skillModelFilter = null;
        this.skillSearchQuery = '';
        this.guideTagFilter = null;
        this.guideLineFilter = 'all';
        this.costDrillDownCategory = null;
        this.workTimeDrillDownCategory = null;
    }

    filterByModel(model) {
        this.modelFilter = model;
        this.switchView('history');
    }

    clearModelFilter() {
        this.modelFilter = null;
        this.renderHistory();
    }

    // --- Rendering ---
    renderView(viewName) {
        this.updateTodoRequestCountBadge();
        this.updateViewGuideSlot(viewName);
        switch (viewName) {
            case 'calendar': this.renderCalendar(); break;
            case 'todos': this.renderKanbanLocalTodos(); break;
            case 'machines': this.renderMachines(); break;
            case 'history': this.renderHistory(); break;
            case 'fiveS': this.renderFiveSManagement(); break;
            case 'analysis': this.renderAnalysis(); break;
            case 'dashboard': this.renderDashboard(); break;
            case 'worktime': this.renderWorkTime(); break;
            case 'ranking': this.renderRanking(); break;
            case 'workers': this.renderWorkers(); break;
            case 'outlookAssist': this.renderOutlookAssist(); break;
            case 'guides': this.renderGuides(); break;
            case 'tips': this.renderTips(); break;
            case 'photos': this.renderPhotoManager(); break;
        }
        this.refreshSearchConditionSummary?.();
        this.updateContextualHelp(viewName);
    }

    hashPhotoManagerSrc(src = '') {
        let hash = 0;
        const text = String(src || '');
        for (let i = 0; i < text.length; i++) {
            hash = ((hash << 5) - hash) + text.charCodeAt(i);
            hash |= 0;
        }
        return Math.abs(hash).toString(36);
    }

    escapeHtml(value) {
        return String(value ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        if (!container || !message) return;
        const normalizedType = ['success', 'error', 'warning', 'info'].includes(type) ? type : 'info';
        const iconMap = {
            success: 'fa-circle-check',
            error: 'fa-circle-exclamation',
            warning: 'fa-triangle-exclamation',
            info: 'fa-circle-info'
        };
        const toast = document.createElement('div');
        toast.className = `app-toast app-toast-${normalizedType}`;
        toast.setAttribute('role', normalizedType === 'error' ? 'alert' : 'status');
        toast.innerHTML = `<i class="fa-solid ${iconMap[normalizedType]}"></i><span>${this.escapeHtml(message)}</span>`;
        container.appendChild(toast);
        requestAnimationFrame(() => toast.classList.add('visible'));
        window.setTimeout(() => {
            toast.classList.remove('visible');
            window.setTimeout(() => toast.remove(), 220);
        }, 4200);
    }

    escapeJs(value) {
        return String(value ?? '')
            .replace(/\\/g, '\\\\')
            .replace(/'/g, "\\'")
            .replace(/\r/g, '\\r')
            .replace(/\n/g, '\\n');
    }

    static toFullWidthUpper(str) {
        if (!str) return '';
        return str.replace(/[A-Za-z0-9]/g, s => String.fromCharCode(s.charCodeAt(0) + 0xFEE0)).toUpperCase();
    }

    static toFullWidth(str) {
        if (!str) return '';
        return str.replace(/[A-Za-z0-9]/g, s => String.fromCharCode(s.charCodeAt(0) + 0xFEE0));
    }

    static toHalfWidthLower(str) {
        if (!str) return '';
        return str.replace(/[Ａ-Ｚａ-ｚ０-９]/g, s => String.fromCharCode(s.charCodeAt(0) - 0xFEE0)).toLowerCase();
    }

}







