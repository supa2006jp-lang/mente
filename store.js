/** 
 * Store.js - Data Management & Persistence
 */
class MaintenanceStore {
    constructor() {
        this.DB_NAME = 'FactoryMaintenanceDB';
        this.primaryDatabase = this.DB_NAME;
        this.databaseChoiceKey = 'maintenance_recovery_databases_v1';
        this.retryDelays = [1000, 3000, 5000];
        this.storageLock = '';
        this.storageEvents = [];
        this.storageAttempts = 0;
        this.storageBaseline = null;
        this.lastKnownGood = null;
        this.lastStorageError = null;
        // Keep the existing database version so browsers that already opened v3 can still load it.
        this.DB_VERSION = 3;
        this.STORE_NAME = 'state';
        this.MEDIA_STORE_NAME = 'media';
        this.DURABLE_IMAGE_REF_PREFIX = 'maintenance-idb-image://';
        this.DURABLE_IMAGE_MEDIA_PREFIX = 'image:';
        this.IMAGE_GC_GRACE_PERIOD_MS = 30 * 24 * 60 * 60 * 1000;
        this.STORAGE_KEY = 'factory_maintenance_next_data_v2'; // Versioning for department support
        this.STORAGE_SELECTION_KEY = 'maintenance_selected_storage_source_v1';
        this.storageWarning = null;
        this.lastSuccessfulSaveAt = null;
        this.startupStateSource = 'default';
        this.startupRepairSource = null;
        this.startupSaveSafe = false;
        this.saveTarget = 'indexeddb';
        this.storageCandidates = {};
        this.malformedStorageReports = [];
        this._malformedPrimary = {};
        this._repairCandidates = {};
        this._malformedBackupWarning = false;
        this._saveRequestedRevision = 0;
        this._savePersistedRevision = 0;
        this._saveQueue = [];
        this._saveQueueRunning = false;
        this._saveConcurrencyReady = false;
        this._saveBases = { indexeddb: 'null', localStorage: null };
        this._saveIdleWaiters = [];
        this._atomicSaveBatch = null;
        this._rejectedSaveDataRefs = new WeakSet();
        this._durableImageRefBySource = new Map();
        this._durableImageInlineFallback = false;
        this.unresolvedDurableImageReferences = [];
        this.data = {
            currentDepartmentId: 'dept_default',
            departments: [
                { id: 'dept_default', name: '初期部署' }
            ],
            deptData: {
                'dept_default': {
                    machines: [],
                    tasks: [],
                    history: [],
                    partsMaster: [], partSuppliers: [], partOrders: [],
                    archivedWorkers: [],
                    archivedTasks: [],
                    archivedParts: [], deletedPartKeys: []
                }
            },
            settings: {
                currentFile: 'latest.json',
                theme: 'light'
            }
        };
        // load() is removed from constructor. It will be called via async init().
    }

    // Helper to get current department data
    get activeData() {
        if (!this.data.currentDepartmentId) this.data.currentDepartmentId = 'dept_default';
        if (!this.data.deptData) this.data.deptData = {};
        if (!this.data.deptData[this.data.currentDepartmentId]) {
            this.data.deptData[this.data.currentDepartmentId] = {
                machines: [], tasks: [], history: [], partsMaster: [], partSuppliers: [], partOrders: [], archivedWorkers: [], archivedTasks: [],
                archivedParts: [], deletedPartKeys: [],
                machineCategories: [], archivedMachineCategories: []
            };
        }
        return this.data.deptData[this.data.currentDepartmentId];
    }

    getActiveSaveBackend() {
        if (this.recoveryFile) return 'file';
        return this.db && this.saveTarget !== 'localStorage' ? 'indexeddb' : 'localStorage';
    }

    static storageArrays = {
        machines: 'machines', tasks: 'tasks', history: 'history', parts: 'partsMaster',
        photos: 'photoManagerLibrary', partOrders: 'partOrders', partSuppliers: 'partSuppliers',
        partStockMovements: 'partStockMovements', localTodos: 'localTodos', localTodoLogs: 'localTodoLogs',
        videos: 'photoManagerVideos', audios: 'photoManagerAudios', skillEvaluationHistory: 'skillEvaluationHistory'
    };

    static storageLabels = {
        machines: '機械', tasks: '周期設定', history: '履歴', parts: '部品', photos: '写真', notebook: '連絡ノート',
        partOrders: '部品発注', partReceipts: '入荷履歴', partStockMovements: '在庫移動', partSuppliers: '仕入先',
        localTodos: 'ToDo', localTodoLogs: 'ToDo履歴', memos: 'カレンダーメモ',
        videos: '動画', audios: '音声', skillEvaluations: '技能評価', skillEvaluationHistory: '技能評価履歴'
    };

    // Keep counts only. In particular, never put names, notes or work logs in the checkpoint.
    static requiredContent = {
        history: { errorContent: '作業内容', taskContent: '予定作業', notes: '処置・備考', workers: '担当者', workTime: '作業時間', date: '作業日' },
        machines: { name: '機械名' }, tasks: { content: '作業内容' }, parts: { name: '部品名' },
        partOrders: { name: '部品名' }, partSuppliers: { name: '仕入先名' }, localTodos: { title: 'タイトル' }
    };

    static hasContent(value) {
        if (Array.isArray(value)) return value.some(MaintenanceStore.hasContent);
        if (typeof value === 'number') return Number.isFinite(value); // A measured zero is valid.
        return typeof value === 'string' ? !!value.trim() : !!value;
    }

    // Keep only compact ID fingerprints, never record bodies or media, in the comparison data.
    static storageId(value) {
        if (typeof value !== 'string' && typeof value !== 'number') return null;
        const id = String(value).trim();
        if (!id) return null;
        let hash = 2166136261;
        for (let i = 0; i < id.length; i++) hash = Math.imul(hash ^ id.charCodeAt(i), 16777619);
        return hash >>> 0;
    }

    getStoredDataSummary(data, source, key = this.STORAGE_KEY) {
        const fields = [
            'machines', 'tasks', 'history', 'manualGuideDrafts', 'partsMaster', 'partSuppliers', 'partOrders', 'partStockMovements',
            'workerCandidates', 'archivedWorkers', 'deletedWorkers', 'archivedTasks', 'deletedSkillKeys', 'archivedParts', 'deletedPartKeys', 'archivedMaintenanceTasks', 'archivedGuides',
            'machineCategories', 'archivedMachineCategories', 'tipsNotes', 'tipsTrash',
            'localTodos', 'localTodoLogs', 'historyImportLogs', 'shiftNotebookGroupPresets',
            'photoManagerLibrary', 'photoManagerVideos', 'photoManagerAudios', 'manualSkills', 'skillEvaluationHistory', 'tips',
            'photoManagerTrash'
        ];
        const departments = data?.deptData && typeof data.deptData === 'object' && !Array.isArray(data.deptData)
            ? Object.entries(data.deptData)
            : [[String(data?.currentDepartmentId || 'dept_default'), data]];
        const names = new Map((Array.isArray(data?.departments) ? data.departments : [])
            .map(row => [String(row?.id), String(row?.name || row?.id || '')]));
        const byDepartment = [];
        const counts = Object.fromEntries(Object.keys(MaintenanceStore.storageLabels).map(key => [key, 0]));
        const compareIds = !!source || !!data?.deptData;
        const total = departments.reduce((sum, [id, department]) => {
            if (!department || typeof department !== 'object') return sum;
            const local = {}, identities = {}, filled = {};
            const track = (name, rows, getId) => {
                local[name] = rows.length;
                if (!compareIds || !rows.length) return;
                const keys = new Set();
                for (const row of rows) {
                    const hash = MaintenanceStore.storageId(getId(row));
                    if (hash !== null) keys.add(hash);
                }
                if (keys.size) identities[name] = [...keys];
            };
            for (const [name, field] of Object.entries(MaintenanceStore.storageArrays)) {
                const rows = Array.isArray(department[field]) ? department[field] : [];
                track(name, rows, row => row?.id);
                if (compareIds && rows.length && MaintenanceStore.requiredContent[name]) {
                    const totals = filled[name] = {};
                    for (const key of Object.keys(MaintenanceStore.requiredContent[name])) {
                        let count = 0;
                        for (const row of rows) if (MaintenanceStore.hasContent(row?.[key])) count++;
                        if (count) totals[key] = count;
                    }
                }
                if (name === 'partStockMovements') {
                    // Receipts are also stock movements. Guard them separately without counting them twice.
                    track('partReceipts', rows.filter(row => row?.source === 'part-order'), row => row.id);
                }
            }
            track('notebook', Object.keys(department.shiftNotebooks || {}), key => key);
            track('memos', Object.keys(department.memos || {}), key => key);
            local.skillEvaluations = Object.values(department.skillEvaluations || {})
                .reduce((count, ratings) => count + Object.keys(ratings || {}).length, 0);
            for (const key of Object.keys(counts)) counts[key] += local[key];
            const records = fields.reduce((count, field) => count + (Array.isArray(department[field]) ? department[field].length : 0), 0);
            const outlook = department.outlookAssist || {};
            const outlookRecords = ['templates', 'recipientSets', 'recipientContacts', 'insertHistory']
                .reduce((count, field) => count + (Array.isArray(outlook[field]) ? outlook[field].length : 0), 0);
            // The ToDo view inserts one synthetic "共通・未設定" row on every
            // fresh ledger. It must not make a blank snapshot exportable.
            const actualWorkers = Array.isArray(department.localTodoWorkers)
                ? department.localTodoWorkers.filter(worker => worker && (worker.id !== 'default'
                    || (worker.name && worker.name !== '共通・未設定'))).length : 0;
            const departmentTotal = records + outlookRecords + actualWorkers
                + Object.keys(outlook.draftsByWorker || {}).length
                + local.notebook
                + local.memos + local.skillEvaluations
                + (department.worktimeMemo ? 1 : 0);
            byDepartment.push({ id, name: names.get(id) || id, counts: local, identities, filled, total: departmentTotal });
            return sum + departmentTotal;
        }, 0);
        const savedAt = data?.settings?.lastSuccessfulSaveAt || null;
        return {
            source,
            key,
            total,
            counts,
            byDepartment,
            saveSequence: this.getSaveSequence(data),
            departments: Array.isArray(data?.departments) ? data.departments.length : departments.length,
            savedAt,
            savedAtMs: Date.parse(savedAt || '') || 0
        };
    }

    readLocalStorageCandidate() {
        if (this.DB_NAME !== this.primaryDatabase) return null;
        let emptyCandidate = null;
        for (const key of [this.STORAGE_KEY, 'factory_maintenance_next_data']) {
            let raw;
            try {
                raw = localStorage.getItem(key);
                if (!this._saveConcurrencyReady && key === this.STORAGE_KEY) this._saveBases.localStorage = raw;
                if (!raw) continue;
                const data = JSON.parse(raw);
                const issues = this.getStoredDataShapeIssues(data);
                if (issues.length) {
                    this.rememberMalformedStoredData('localStorage', key, data, raw, issues);
                    continue;
                }
                const candidate = { data, summary: this.getStoredDataSummary(data, 'localStorage', key) };
                if (candidate.summary.total) return candidate;
                emptyCandidate ||= candidate;
            } catch (error) {
                if (raw === undefined) this._localReadError = error;
                if (raw) this.rememberMalformedStoredData('localStorage', key, null, raw, ['JSONを解析できません']);
                console.error(`Failed to load storage data (${key})`, error);
            }
        }
        return emptyCandidate;
    }

    getStorageSourcePreference() {
        const locations = [];
        try { if (typeof sessionStorage !== 'undefined') locations.push(sessionStorage); } catch (_) {}
        try { locations.push(localStorage); } catch (_) {}
        for (const storage of locations) {
            try {
                const value = JSON.parse(storage.getItem(this.STORAGE_SELECTION_KEY) || 'null');
                if (['indexeddb', 'localStorage'].includes(value?.source)) {
                    return {
                        source: value.source,
                        selectedAtMs: Date.parse(value.selectedAt || '') || 0,
                        alternate: value.alternate || null
                    };
                }
            } catch (_) {}
        }
        return null;
    }

    chooseStartupCandidate(indexedCandidate, localCandidate) {
        if (!indexedCandidate) return localCandidate;
        if (!localCandidate) return indexedCandidate;
        // A timestamp or an old choice cannot turn a blank fallback into the master.
        if (!indexedCandidate.summary.total && localCandidate.summary.total) return localCandidate;
        if (!localCandidate.summary.total && indexedCandidate.summary.total) return indexedCandidate;
        const preference = this.getStorageSourcePreference();
        if (preference?.source) {
            const selected = preference.source === 'indexeddb' ? indexedCandidate : localCandidate;
            const alternate = preference.source === 'indexeddb' ? localCandidate : indexedCandidate;
            if (preference.alternate) {
                const current = alternate.summary;
                const previous = preference.alternate;
                if (current.savedAt === previous.savedAt
                    && current.total === previous.total
                    && current.departments === previous.departments
                    && current.key === previous.key) return selected;
            } else if (alternate.summary.savedAtMs <= preference.selectedAtMs) {
                return selected;
            }
        }
        const indexedTime = indexedCandidate.summary.savedAtMs;
        const localTime = localCandidate.summary.savedAtMs;
        if (localTime > indexedTime) return localCandidate;
        if (indexedTime > localTime) return indexedCandidate;
        return localCandidate.summary.total > indexedCandidate.summary.total ? localCandidate : indexedCandidate;
    }

    applyLoadedCandidate(candidate) {
        // Normalization only touches a working copy. The original candidate remains
        // available in its storage backend until a deliberate save completes.
        this.applyStoredData(this.cloneStoredData(candidate.data));
        this.unresolvedDurableImageReferences = [...this.collectDurableImageReferences(candidate.data)];
        if (this.unresolvedDurableImageReferences.length
            && !String(this.storageWarning?.message || '').includes('画像本体')) {
            const previous = this.storageWarning?.message ? `${this.storageWarning.message} ` : '';
            this.storageWarning = new Error(`${previous}画像本体を復元できませんでした。元の保存データは保持しています。`);
        }
        this.startupStateSource = candidate.summary.source;
        this.startupRepairSource = candidate.repaired ? candidate.summary.source : null;
        this.saveTarget = candidate.summary.source;
        // Background startup writes stay disabled while a local fallback is active.
        // User edits still save to that fallback without touching IndexedDB.
        this.startupSaveSafe = candidate.summary.source === 'indexeddb' && !candidate.repaired;
    }

    async readIndexedDbCandidate() {
        if (!this.db) throw new Error('IndexedDBを開けませんでした。');
        return new Promise((resolve, reject) => {
            try {
                const tx = this.db.transaction(this.STORE_NAME, 'readonly');
                const request = tx.objectStore(this.STORE_NAME).get(this.STORAGE_KEY);
                request.onsuccess = () => {
                    const data = request.result;
                    if (!this.isValidStoredData(data)) return reject(new Error('IndexedDBの保存データを確認できませんでした。'));
                    resolve({ data, summary: this.getStoredDataSummary(data, 'indexeddb') });
                };
                request.onerror = () => reject(request.error || new Error('IndexedDBを読み込めませんでした。'));
                tx.onerror = () => reject(tx.error || new Error('IndexedDBを読み込めませんでした。'));
                tx.onabort = () => reject(tx.error || new Error('IndexedDBの読込が中断されました。'));
            } catch (error) {
                reject(error);
            }
        });
    }

    async selectStorageCandidate(source) {
        if (source !== 'indexeddb' && source !== 'localStorage') throw new Error('保存先を選択できません。');
        const candidate = source === 'indexeddb' ? await this.readIndexedDbCandidate() : this.readLocalStorageCandidate();
        if (!candidate) throw new Error('選択した保存候補を読み込めませんでした。');
        if (!candidate.summary.total) throw new Error('0件の候補には切り替えられません。');
        const alternate = source === 'indexeddb' ? this.readLocalStorageCandidate() : await this.readIndexedDbCandidate().catch(() => null);
        const summary = alternate?.summary;
        const value = JSON.stringify({
            source,
            selectedAt: new Date().toISOString(),
            alternate: summary ? {
                savedAt: summary.savedAt,
                total: summary.total,
                departments: summary.departments,
                key: summary.key
            } : null
        });
        try {
            localStorage.setItem(this.STORAGE_SELECTION_KEY, value);
            if (typeof sessionStorage !== 'undefined') {
                try { sessionStorage.removeItem(this.STORAGE_SELECTION_KEY); } catch (_) {}
            }
        } catch (error) {
            if (typeof sessionStorage === 'undefined') throw error;
            sessionStorage.setItem(this.STORAGE_SELECTION_KEY, value);
        }
        return candidate.summary;
    }

    readSafetySetting(key, fallback = null) {
        try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; }
        catch (_) { return fallback; }
    }

    getDatabaseChoice() {
        const choice = this.readSafetySetting(this.databaseChoiceKey, {});
        const valid = name => name === this.primaryDatabase || /^FactoryMaintenanceDB_recovery_[a-zA-Z0-9_-]+$/.test(name);
        const active = valid(choice.active) ? choice.active : this.primaryDatabase;
        const entries = Array.isArray(choice.entries) ? choice.entries.filter(row => row && valid(row.name)) : [];
        return { active, entries };
    }

    get checkpointKey() { return 'maintenance_last_good_v1:' + this.DB_NAME; }

    get protectedReceiptKey() { return 'maintenance_protected_copies_v1:' + this.DB_NAME; }

    readProtectedReceipts() {
        const rows = this.readSafetySetting(this.protectedReceiptKey, []);
        return Array.isArray(rows) ? rows.filter(row => typeof row?.id === 'string' && row.id
            && /^[a-f0-9]{64}$/.test(row.hash) && Number.isSafeInteger(row.total) && row.total > 0
            && Number.isFinite(Date.parse(row.at))) : [];
    }

    static countsOnlySummary(summary) {
        return { ...summary, countsOnly: true, byDepartment: summary.byDepartment.map(({ identities, ...row }) => row) };
    }

    readCheckpoint() {
        const saved = this.readSafetySetting(this.checkpointKey);
        // When localStorage was full, the same tab can still guard a reload.
        try {
            const tab = JSON.parse(sessionStorage.getItem(this.checkpointKey) || 'null');
            if (tab?.total && (!saved?.total || tab.saveSequence > (saved.saveSequence || 0)
                || (tab.saveSequence === (saved.saveSequence || 0) && (tab.savedAtMs > saved.savedAtMs
                    || (saved.countsOnly && tab.savedAtMs === saved.savedAtMs && tab.total === saved.total))))) return tab;
        } catch (_) { /* session storage may be unavailable */ }
        return saved;
    }

    recordStorageEvent(phase, error = null, extra = {}) {
        const entry = {
            at: new Date().toISOString(), phase, attempt: this.storageAttempts,
            source: this.startupStateSource, database: this.DB_NAME,
            reason: error ? [error.name, error.message || String(error)].filter(Boolean).join(' / ').slice(0, 600) : '',
            previous: this.lastKnownGood?.total ?? null, current: this.storageBaseline?.total ?? null,
            ...extra
        };
        const key = 'maintenance_storage_events_v1';
        const save = () => {
            try { localStorage.setItem(key, JSON.stringify(this.storageEvents)); } catch (_) {}
        };
        this.storageEvents = [entry, ...this.storageEvents].slice(0, 30);
        save();
        try {
            if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
                navigator.storage.estimate().then(value => {
                    entry.usage = value.usage;
                    entry.quota = value.quota;
                    if (this.storageEvents.includes(entry)) save();
                }).catch(() => {});
            }
        } catch (_) {}
    }

    rememberGoodState(summary) {
        const prior = this.recoveryFile ? this.storageBaseline : this.lastKnownGood;
        // Only a committed write or an explicitly reviewed startup may lower a flagged peak.
        summary.highWater = this.countReference(summary, prior?.highWater, true);
        this.storageBaseline = summary;
        if (!summary.total || this.recoveryFile) return;
        this.lastKnownGood = summary;
        const value = JSON.stringify(summary);
        try {
            localStorage.setItem(this.checkpointKey, value);
            this.checkpointWarning = '';
            try { sessionStorage.removeItem(this.checkpointKey); } catch (_) {}
        } catch (_) {
            // A long ID list must not displace the durable count and rollback checks.
            let countsSaved = false;
            try {
                localStorage.setItem(this.checkpointKey, JSON.stringify(MaintenanceStore.countsOnlySummary(summary)));
                countsSaved = true;
            } catch (_) {}
            this.checkpointWarning = countsSaved
                ? '保存容量が不足しています。次回は件数と保存日時・更新番号だけを照合できます。完全バックアップしてください。'
                : '次回の比較基準を保存できませんでした。正常な内容を完全バックアップしてください。';
            try {
                sessionStorage.setItem(this.checkpointKey, value);
                this.checkpointWarning = countsSaved
                    ? '保存容量が不足しています。記録IDの照合はこのタブだけで有効です。閉じる前に完全バックアップしてください。'
                    : '比較基準はこのタブだけに保存されました。閉じる前に完全バックアップしてください。';
            } catch (_) {}
        }
    }

    getSaveSequence(data) {
        const n = data?.settings?.saveSequence;
        return Number.isSafeInteger(n) && n > 0 ? n : 0;
    }

    getStorageRollback(previous, current) {
        if (!previous?.total || !current?.total) return '';
        const reasons = [];
        const savedAt = Date.parse(previous.savedAt || '');
        if (Number.isFinite(savedAt) && (!current.savedAtMs || current.savedAtMs < savedAt)) {
            reasons.push(current.savedAtMs ? '保存日時が前回より古くなっています。' : '前回記録されていた保存日時がありません。');
        }
        if (previous.saveSequence > 0 && current.saveSequence < previous.saveSequence) {
            reasons.push(`更新番号が ${previous.saveSequence} → ${current.saveSequence || '記録なし'} に戻っています。`);
        }
        return reasons.join(' ');
    }

    // A compact high-water mark per ledger and department. The reference has
    // no IDs of individual records and is also safe to keep with a folder target.
    countReference(summary, previous, reviewed = false) {
        const prior = new Map((Array.isArray(previous) ? previous : []).filter(row => row?.counts).map(row => [row.id, row.counts]));
        const next = [];
        for (const dept of [...(summary?.byDepartment || []), { id: null, total: summary?.total }]) {
            const counts = {};
            const high = prior.get(dept.id);
            prior.delete(dept.id);
            for (const [key, n] of Object.entries({ ...dept.counts, total: dept.total })) {
                const peak = high?.[key] || 0;
                const value = reviewed && n <= peak / 2 ? n : Math.max(n, peak);
                if (value >= (key === 'total' ? 6 : 5)) counts[key] = value;
            }
            if (Object.keys(counts).length) next.push({ id: dept.id, counts });
        }
        // An older backup can predate the creation of a department.
        if (!reviewed) for (const [id, counts] of prior) next.push({ id, counts });
        return next;
    }

    getCumulativeDrop(reference, current) {
        if (!Array.isArray(reference) || !reference.length) return '';
        const now = new Map((current?.byDepartment || []).map(row => [row.id, row]));
        const changes = [];
        for (const row of reference) {
            if (!row?.counts) continue;
            const dept = row.id === null ? current : now.get(row.id);
            if (!dept) continue; // Missing departments are reported by getDepartmentDrop.
            for (const [key, peak] of Object.entries(row.counts || {})) {
                const value = key === 'total' ? dept.total : dept.counts?.[key];
                if (value > peak / 2 || !Number.isFinite(value)) continue;
                const label = key === 'total' ? '全記録' : MaintenanceStore.storageLabels[key];
                changes.push(`${row.id === null ? '全部署' : '「' + dept.name + '」'} ${label} 過去の基準 ${peak} → ${value}件`);
            }
        }
        return changes.join(' / ');
    }

    getContentLoss(previous, current) {
        const now = new Map((current?.byDepartment || []).map(row => [row.id, row]));
        const changes = [];
        for (const before of previous?.byDepartment || []) {
            const after = now.get(before.id);
            if (!after?.filled || !before.filled) continue;
            for (const [key, fields] of Object.entries(MaintenanceStore.requiredContent)) {
                if (!after.counts[key] || !before.filled[key]) continue;
                const removed = Math.max(0, before.counts[key] - after.counts[key]);
                const lost = [], small = [];
                for (const [field, label] of Object.entries(fields)) {
                    const a = before.filled[key][field] || 0, b = after.filled[key]?.[field] || 0;
                    // Deleted rows can account for at most one value per field each.
                    if (a >= 5 && (a - b - removed) * 2 >= a) lost.push(`${label} ${a} → ${b}件`);
                    else if (a >= 2 && !b && !removed) small.push(`${label} ${a} → 0件`);
                }
                if (small.length >= 2) {
                    const ids = new Set(after.identities?.[key] || []);
                    if (before.identities?.[key]?.some(id => ids.has(id))) lost.push(...small);
                }
                if (lost.length) changes.push(`「${after.name}」 ${MaintenanceStore.storageLabels[key]}の入力済み項目　${lost.join('、')}`);
            }
        }
        return changes.join(' / ');
    }

    getDepartmentDrop(previous, current, mode = 'all') {
        if (!Array.isArray(previous?.byDepartment) || !Array.isArray(current?.byDepartment)) return '';
        const protectCopy = mode === 'backup', smallOnly = mode === 'small', replacementsOnly = mode === 'replacement' || smallOnly;
        const now = new Map(current.byDepartment.map(row => [row.id, row]));
        const changes = [];
        for (const before of previous.byDepartment) {
            if (!before?.total) continue;
            const after = now.get(before.id);
            const name = `「${after?.name || before.name || before.id}」`;
            if (!after?.total) {
                if (!replacementsOnly) changes.push(`${name} 全記録 ${before.total} → 0件`);
                continue;
            }
            const categories = [];
            for (const [key, label] of Object.entries(MaintenanceStore.storageLabels)) {
                const a = before.counts?.[key], b = after.counts[key];
                if (!replacementsOnly && a > 0 && (b === 0 || (!protectCopy && a >= 5 && b <= a / 2))) {
                    categories.push(`${label} ${a} → ${b}件`);
                    continue;
                }
                const prior = before.identities?.[key];
                if (!Array.isArray(prior) || !prior.length || !b || (prior.length < 5) !== smallOnly) continue;
                const nowIds = new Set(after.identities?.[key] || []);
                const lost = prior.reduce((n, id) => n + (nowIds.has(id) ? 0 : 1), 0);
                if (smallOnly) {
                    if (lost === prior.length && b > a - lost) categories.push(`${label}のIDが全件入れ替わっています（${a} → ${b}件）`);
                    continue;
                }
                if (lost * 2 < prior.length) continue;
                // Ordinary deletions retain the existing confirmation path. Replacing
                // records or stripping their IDs must not be hidden by a steady total.
                if (!replacementsOnly || b > a - lost) {
                    categories.push(`${label}のID ${prior.length}件中${lost}件が見つかりません（${a} → ${b}件）`);
                }
            }
            if (categories.length) changes.push(`${name} ${categories.join('、')}`);
            else if (!protectCopy && !replacementsOnly && before.total >= 6 && after.total <= before.total / 2) {
                changes.push(`${name} 全記録 ${before.total} → ${after.total}件`);
            }
        }
        return changes.join(' / ');
    }

    getStorageDrop(previous, current, { includeSmall = true } = {}) {
        if (!previous?.total) return '';
        if (!current.total) return '全部署のデータが0件になっています。';
        const local = this.getContentLoss(previous, current) || this.getDepartmentDrop(previous, current)
            || this.getCumulativeDrop(previous.highWater, current)
            || (includeSmall && this.getDepartmentDrop(previous, current, 'small'));
        if (local) return local;
        const changes = [];
        const check = (label, before, after, min) => {
            if (before >= min && after <= before / 2) changes.push(`${label} ${before} → ${after}${label === '部署' ? '部署' : '件'}`);
        };
        check('全体', previous.total, current.total, 6);
        check('部署', previous.departments, current.departments, 2);
        for (const [key, label] of Object.entries(MaintenanceStore.storageLabels)) {
            check(label, previous.counts?.[key], current.counts?.[key], 5);
        }
        return changes.join('、');
    }

    storageError(text) {
        const error = new Error(text);
        error.code = 'STORAGE_PROTECTED';
        return error;
    }

    assertStorageWritable() {
        if (this.storageLock) throw this.storageError('保存先の確認が終わるまで、編集・保存・上書きを停止しています。');
        if (this._saveConcurrencyReady && !this.recoveryFile && this.getDatabaseChoice().active !== this.DB_NAME) {
            throw this.storageError('別のタブで保存先が変わりました。入力を控えてから開き直してください。');
        }
        if (this._saveConcurrencyReady && !this.recoveryFile && !this.db) {
            throw this.storageError('保存先への接続がありません。代替保存は行いません。');
        }
    }

    assertSafeChange(snapshot) {
        this.assertStorageWritable();
        const next = this.getStoredDataSummary(snapshot, this.getActiveSaveBackend());
        const warning = this.getStorageDrop(this.storageBaseline, next);
        if (!warning) return;
        if (!next.total) {
            this.recordStorageEvent('全件消失を検知・保存を停止', null, { current: 0 });
            throw this.storageError('全件が0件になるため保存を止めました。意図的な初期化は保存状態の詳細から「新しい管理帳を作成」を使ってください。');
        }
        const erased = this.getContentLoss(this.storageBaseline, next);
        if (erased) {
            this.recordStorageEvent('記録の一斉空欄化を検知・保存を停止', new Error(erased), { current: next.total });
            throw this.storageError('記録の内容が一斉に空欄になったため保存を止めました。' + erased
                + ' 保存済みの記録を確認してください。');
        }
        const replaced = this.getDepartmentDrop(this.storageBaseline, next, 'replacement');
        if (replaced) {
            this.recordStorageEvent('記録IDの大量変更を検知・保存を停止', new Error(replaced), { current: next.total });
            throw this.storageError('記録IDが大きく入れ替わったため、保存を止めました。' + replaced
                + ' 意図した入れ替えは、元の管理帳を残して別の管理帳に復元してください。');
        }
        const small = this.getDepartmentDrop(this.storageBaseline, next, 'small');
        const title = small && small === warning ? '記録IDがすべて変わっています。' : '記録が大幅に減っています。';
        const detail = small && small !== warning ? warning + '\n' + small : warning;
        if (typeof confirm !== 'function' || !confirm(`${title}\n${detail}\n\n意図した変更ですか？ 承認すると該当する件数の基準も更新します。キャンセルすると保存しません。`)) {
            if (small) {
                this.recordStorageEvent('少数の記録IDの入れ替わり・保存を停止', new Error(detail), { current: next.total });
                throw this.storageError('記録IDの変更が未確認のため保存を止めました。' + detail);
            }
            this.recordStorageEvent('記録の減少を検知・保存を停止', new Error(warning), { current: next.total });
            throw this.storageError('件数が大幅に減ったため保存を止めました。保存済みの内容は維持しています。' + warning);
        }
    }

    readPrimary(db) {
        return new Promise((resolve, reject) => {
            const tx = db.transaction(this.STORE_NAME, 'readonly');
            const req = tx.objectStore(this.STORE_NAME).get(this.STORAGE_KEY);
            // Success of a request alone does not mean the transaction committed.
            tx.oncomplete = () => resolve(req.result);
            req.onsuccess = () => {};
            req.onerror = () => reject(req.error || new Error('IndexedDBの読み込みに失敗しました。'));
            tx.onerror = tx.onabort = () => reject(tx.error || new Error('IndexedDBの読み込みが中断されました。'));
        });
    }

    openAndReadDatabase(name = this.DB_NAME, createOnly = false) {
        return new Promise((resolve, reject) => {
            let finished = false, db, timer;
            const stopTimer = () => { if (timer != null) clearTimeout(timer); };
            const fail = error => {
                if (finished) return;
                finished = true;
                stopTimer();
                db?.close();
                reject(error || new Error('IndexedDBの接続に失敗しました。'));
            };
            const request = indexedDB.open(name, this.DB_VERSION);
            if (typeof setTimeout === 'function') timer = setTimeout(() => fail(new Error('IndexedDBの応答がありません。')), 15000);
            request.onupgradeneeded = e => {
                if (finished || (createOnly && e.oldVersion !== 0)) { request.transaction.abort(); return; }
                const database = e.target.result;
                for (const key of [this.STORE_NAME, this.MEDIA_STORE_NAME]) {
                    if (!database.objectStoreNames.contains(key)) database.createObjectStore(key);
                }
            };
            request.onerror = () => fail(request.error);
            request.onblocked = () => fail(new Error('別のタブが接続を使用しています。他のメンテ管理帳を閉じてください。'));
            request.onsuccess = async e => {
                db = e.target.result;
                if (finished) { db.close(); return; }
                db.onclose = () => fail(new Error('IndexedDBが読み込み中に切断されました。'));
                db.onversionchange = () => fail(new Error('別のタブが保存領域を更新しています。'));
                try {
                    const raw = await this.readPrimary(db);
                    if (finished) return;
                    if (createOnly && raw != null) throw new Error('復元先に既存のデータがあります。');
                    finished = true;
                    stopTimer();
                    resolve({ db, raw });
                } catch (error) { fail(error); }
            };
        });
    }

    async connectWithRetry(reconnecting = false) {
        let error;
        for (let i = 0; i <= this.retryDelays.length; i++) {
            if (i && typeof setTimeout === 'function') await new Promise(resolve => setTimeout(resolve, this.retryDelays[i - 1]));
            this.storageAttempts = i + 1;
            this.onStorageProgress?.(this);
            try {
                const result = await this.openAndReadDatabase();
                if (i || reconnecting) this.recordStorageEvent('IndexedDBに再接続');
                return result;
            } catch (cause) {
                error = this.lastStorageError = cause;
                this.recordStorageEvent(reconnecting ? '再接続失敗' : '起動時の接続失敗', cause);
                if (['SecurityError', 'VersionError', 'NotAllowedError'].includes(cause.name)) break;
            }
        }
        throw error;
    }

    watchDatabase(db) {
        this.db = db;
        const lost = reason => {
            if (this.db !== db) return;
            db.close();
            if (this.storageLock === 'connecting') this._lostDuringLoad = new Error(reason);
            this.connectionLost(new Error(reason));
        };
        db.onclose = () => lost('IndexedDBとの接続が予期せず切れました。');
        db.onversionchange = () => lost('他のタブから保存領域の変更が要求されました。');
    }

    connectionLost(error) {
        if (this.storageLock || this.recoveryFile) return;
        this.lastStorageError = this.storageWarning = error;
        this.storageLock = 'disconnected';
        this.startupSaveSafe = false;
        this.recordStorageEvent('使用中の接続切断', error);
        this.onStorageProtection?.(this);
    }

    async reconnectDatabase() {
        if (this.reconnecting) return this.reconnecting;
        this.reconnecting = this.resumeAfterDisconnect();
        try { return await this.reconnecting; }
        finally { this.reconnecting = null; }
    }

    matchesSaveBase(raw) {
        return JSON.stringify(raw ?? null) === this._saveBases.indexeddb
            && (this.DB_NAME !== this.primaryDatabase || localStorage.getItem(this.STORAGE_KEY) === this._saveBases.localStorage)
            && this.getDatabaseChoice().active === this.DB_NAME;
    }

    async acceptReviewedState() {
        if (!['drop', 'rollback'].includes(this.storageLock) || !this.storageBaseline?.total || !this.db) {
            throw this.storageError('保存先を確認できません。再接続してください。');
        }
        // A different tab could have saved while the review dialog was open.
        const raw = await this.readPrimary(this.db);
        if (!this.matchesSaveBase(raw) || JSON.stringify(this.readCheckpoint()) !== JSON.stringify(this.lastKnownGood)) {
            throw this.storageError('確認中に保存内容が変わりました。再接続して最新の内容を確認してください。');
        }
        this.rememberGoodState(this.storageBaseline);
        this.storageLock = '';
        this.storageWarning = null;
        this.startupSaveSafe = this.startupStateSource === 'indexeddb';
    }

    async resumeAfterDisconnect() {
        await this.waitForSaveQueueIdle();
        this.db?.close();
        const { db, raw } = await this.connectWithRetry(true);
        try {
            if (!this.matchesSaveBase(raw)) {
                throw new Error('切断中に保存内容が変わりました。入力中の内容は残しています。再読み込み前に控えてください。');
            }
            this.watchDatabase(db);
            this.storageLock = '';
            this.storageWarning = null;
            this.startupSaveSafe = true;
            this.recordStorageEvent('再照合完了・編集再開');
        } catch (error) {
            db.close();
            this.lastStorageError = error;
            this.recordStorageEvent('再照合失敗', error);
            throw error;
        }
    }

    async init() {
        this.storageLock = 'connecting';
        this.DB_NAME = this.getDatabaseChoice().active;
        this.lastKnownGood = this.readCheckpoint();
        const events = this.readSafetySetting('maintenance_storage_events_v1');
        if (Array.isArray(events)) this.storageEvents = events;
        try {
            const { db, raw } = await this.connectWithRetry();
            this.watchDatabase(db);
            await this.loadFromIDB(raw);
            if (this._lostDuringLoad) throw this._lostDuringLoad;
            this.migrateLegacyRecurrenceExclusions();
            this.initializeDepartmentSkills(this.data, this.getOptionalExportData());
            Object.values(this.data.deptData).forEach(MaintenanceStore.restoreRenamedTaskSkills);
            this._saveConcurrencyReady = true;
            this.storageBaseline = this.getStoredDataSummary(this.data, this.getActiveSaveBackend());
            // Loading media is asynchronous. Another tab may have committed in the meantime.
            this.lastKnownGood = this.readCheckpoint() || this.lastKnownGood;
            const other = this.storageCandidates[this.startupStateSource === 'localStorage' ? 'indexeddb' : 'localStorage'];
            const lastProtected = this.readProtectedReceipts()[0];
            const drop = this.getStorageDrop(this.lastKnownGood || (other?.total ? other : lastProtected), this.storageBaseline);
            const rollback = this.getStorageRollback(this.lastKnownGood, this.storageBaseline);
            if (this.startupStateSource === 'default') {
                const previousBackup = this.DB_NAME === this.primaryDatabase
                    ? this.readSafetySetting('maintenance_latest_json_verified_v1') : null;
                this.storageLock = !this.lastKnownGood?.total && !previousBackup?.total && !lastProtected && !this.malformedStorageReports.length
                    && !this._localReadError && this.DB_NAME === this.primaryDatabase ? 'initial' : 'missing';
            } else if (this.unresolvedDurableImageReferences.length || this.startupRepairSource || this._startupImageError) {
                this.storageLock = 'damaged';
            } else if (!this.storageBaseline.total && (!this.data.settings?.initializedByUser || drop)) {
                this.storageLock = 'missing';
            } else if (rollback) {
                this.storageLock = 'rollback';
                this.storageWarning = new Error([rollback, drop].filter(Boolean).join('\n'));
            } else if (drop) {
                this.storageLock = 'drop';
                this.storageWarning = new Error(drop);
            } else {
                this.storageLock = '';
            }
        } catch (error) {
            this.db?.close();
            this.db = null;
            this.storageLock = 'unavailable';
            this.storageWarning = this.lastStorageError = error;
            // A local copy is a recovery candidate only. Never turn an open error
            // into an editable new ledger, even when localStorage looks valid.
            const local = this.readLocalStorageCandidate();
            if (local) this.storageCandidates.localStorage = local.summary;
        }
        if (this.storageLock) {
            this.startupSaveSafe = false;
            if (this.storageLock !== 'initial') this.recordStorageEvent('起動保護', this.storageWarning);
        } else {
            this.rememberGoodState(this.storageBaseline);
            if (this.storageAttempts > 1) this.recordStorageEvent('起動時の再読込完了');
        }
    }

    async startEmptyLedger() {
        if (this.storageLock !== 'initial' || !this.db || this.lastKnownGood?.total) throw this.storageError('新規開始できません。');
        if (await this.readPrimary(this.db) != null || this.readLocalStorageCandidate()) throw this.createSaveConflictError();
        this.storageLock = '';
        this.data.settings.initializedByUser = true;
        try {
            await this.save();
            this.startupStateSource = 'new';
        }
        catch (error) {
            this.storageLock = 'initial';
            throw error;
        }
    }

    async loadFromIDB(raw) {
        this._saveBases.indexeddb = JSON.stringify(raw ?? null);
        const issues = raw == null ? [] : this.getStoredDataShapeIssues(raw);
        const indexed = raw != null && !issues.length
            ? { data: raw, summary: this.getStoredDataSummary(raw, 'indexeddb') } : null;
        if (issues.length) this.rememberMalformedStoredData('indexeddb', this.STORAGE_KEY, raw, null, issues);
        const local = this.readLocalStorageCandidate();
        this.storageCandidates = {
            ...(indexed ? { indexeddb: indexed.summary } : {}),
            ...(local ? { localStorage: local.summary } : {})
        };
        const chosen = this.chooseStartupCandidate(indexed, local)
            || this.chooseStartupCandidate(this._repairCandidates.indexeddb, this._repairCandidates.localStorage);
        if (chosen) {
            let active = chosen;
            if (this.collectDurableImageReferences(chosen.data).size) {
                try { active = { ...chosen, data: await this.hydrateDurableImageReferences(chosen.data) }; }
                catch (error) {
                    this._startupImageError = error;
                    this.storageWarning = new Error(`画像本体を復元できませんでした（${error.message}）。元の保存データを保持しています。`);
                    const alternate = chosen === indexed ? local : indexed;
                    if (alternate?.summary.total && !this.collectDurableImageReferences(alternate.data).size) {
                        active = alternate;
                    }
                }
            }
            this.applyLoadedCandidate(active);
            if (chosen.repaired) this.storageCandidates[chosen.summary.source] = chosen.summary;
            if (chosen === local && indexed && !this._startupImageError) this.startupSaveSafe = true;
        }
        this.normalizeData();
        this.lastSuccessfulSaveAt = this.data.settings?.lastSuccessfulSaveAt || null;
    }

    isValidStoredData(value) {
        return this.getStoredDataShapeIssues(value).length === 0;
    }

    isStoredRecord(value) {
        return !!value && typeof value === 'object' && !Array.isArray(value);
    }

    cloneStoredData(value) {
        return typeof structuredClone === 'function'
            ? structuredClone(value)
            : JSON.parse(JSON.stringify(value));
    }

    getStoredDataShapeIssues(value) {
        if (!this.isStoredRecord(value)) return ['全体がデータ形式ではありません'];
        const issues = [];
        const arrayFields = [
            'machines', 'tasks', 'history', 'manualGuideDrafts', 'partsMaster', 'partSuppliers', 'partOrders', 'partStockMovements',
            'workerCandidates', 'archivedWorkers', 'deletedWorkers', 'archivedTasks', 'deletedSkillKeys', 'archivedParts', 'deletedPartKeys', 'archivedMaintenanceTasks',
            'archivedGuides', 'machineCategories', 'archivedMachineCategories', 'tipsNotes', 'tipsTrash', 'tipsCardOrder',
            'localTodos', 'localTodoWorkers', 'localTodoPastWorkers', 'localTodoLogs', 'historyImportLogs',
            'shiftNotebookGroupPresets', 'shiftNotebookMemberOrder', 'shiftNotebookTags',
            'shiftNotebookRowGroups', 'photoManagerLibrary', 'photoManagerVideos',
            'photoManagerAudios', 'photoManagerTrash', 'manualSkills', 'skillEvaluationHistory'
        ];
        const objectFields = [
            'memos', 'shiftNotebooks', 'shiftNotebookMemberTypes', 'archivedSuggestions',
            'outlookAssist', 'photoManagerNames', 'photoManagerOverlays', 'photoManagerTags', 'skillEvaluations'
        ];
        const checkDepartment = (department, path) => {
            if (!this.isStoredRecord(department)) {
                issues.push(`${path} がデータ形式ではありません`);
                return;
            }
            if (department.laborRateSchedule != null && !MaintenanceStore.validLaborRateSchedule(department.laborRateSchedule)) {
                issues.push(`${path} の人件費単価履歴に無効な日付・重複・並び順または単価があります`);
            }
            for (const field of arrayFields) {
                if (department[field] != null && !Array.isArray(department[field])) issues.push(`${path}.${field} が配列ではありません`);
            }
            for (const field of objectFields) {
                if (department[field] != null && !this.isStoredRecord(department[field])) issues.push(`${path}.${field} がデータ形式ではありません`);
            }
            if (department.worktimeMemo != null && typeof department.worktimeMemo !== 'string') issues.push(`${path}.worktimeMemo が文字列ではありません`);
            if (Array.isArray(department.skillEvaluationHistory) && !department.skillEvaluationHistory.every(MaintenanceStore.isSkillEvaluationChange)) {
                issues.push(`${path}.skillEvaluationHistory の評価日・作業者・項目・評価を確認してください`);
            }
            if (this.isStoredRecord(department.skillEvaluations) && Object.values(department.skillEvaluations).some(ratings => !this.isStoredRecord(ratings))) {
                issues.push(`${path}.skillEvaluations の作業者別評価がデータ形式ではありません`);
            }
            for (const field of ['machines', 'tasks', 'history', 'manualGuideDrafts', 'partsMaster', 'partSuppliers', 'partOrders', 'manualSkills']) {
                if (!Array.isArray(department[field])) continue;
                department[field].forEach((item, index) => {
                    if (!this.isStoredRecord(item)) issues.push(`${path}.${field}[${index}] がデータ形式ではありません`);
                });
            }
            for (const field of ['history', 'manualGuideDrafts']) {
                if (!Array.isArray(department[field])) continue;
                department[field].forEach((item, index) => {
                    if (!this.isStoredRecord(item)) return;
                    const historyPath = `${path}.${field}[${index}]`;
                    if (item.replacedParts != null && !Array.isArray(item.replacedParts)) {
                        issues.push(`${historyPath}.replacedParts（使用部品）が配列ではありません`);
                    } else if (Array.isArray(item.replacedParts)) {
                        item.replacedParts.forEach((part, partIndex) => {
                            if (!this.isStoredRecord(part)) issues.push(`${historyPath}.replacedParts[${partIndex}] がデータ形式ではありません`);
                        });
                    }
                    if (item.photos != null && !Array.isArray(item.photos)) {
                        issues.push(`${historyPath}.photos（写真）が配列ではありません`);
                    }
                });
            }
        };
        const hasLegacyData = ['machines', 'history', 'tasks'].some(key => Array.isArray(value[key]));
        if (!this.isStoredRecord(value.deptData) && !hasLegacyData) issues.push('部署データがありません');
        if (value.departments != null && !Array.isArray(value.departments)) issues.push('部署一覧が配列ではありません');
        if (Array.isArray(value.departments)
            && value.departments.some(department => !this.isStoredRecord(department)
                || !['string', 'number'].includes(typeof department.id) || String(department.id).trim() === '')) {
            issues.push('部署一覧に不正な項目があります');
        }
        if (value.settings != null && !this.isStoredRecord(value.settings)) issues.push('設定がデータ形式ではありません');
        if (value.currentDepartmentId != null
            && !['string', 'number'].includes(typeof value.currentDepartmentId)) {
            issues.push('現在の部署IDが正しくありません');
        }
        if (this.isStoredRecord(value.deptData)) {
            for (const [id, department] of Object.entries(value.deptData)) checkDepartment(department, `部署 ${id}`);
        } else if (hasLegacyData) {
            checkDepartment(value, '旧形式のデータ');
        }
        return issues;
    }

    repairStoredDataCandidate(data, source, key) {
        if (!this.isStoredRecord(data)) return null;
        const repaired = this.cloneStoredData(data);
        const arrays = [
            'machines', 'tasks', 'history', 'manualGuideDrafts', 'partsMaster', 'partSuppliers', 'partOrders', 'partStockMovements',
            'workerCandidates', 'archivedWorkers', 'deletedWorkers', 'archivedTasks', 'deletedSkillKeys', 'archivedParts', 'deletedPartKeys', 'archivedMaintenanceTasks',
            'archivedGuides', 'machineCategories', 'archivedMachineCategories', 'tipsNotes', 'tipsTrash', 'tipsCardOrder',
            'localTodos', 'localTodoWorkers', 'localTodoPastWorkers', 'localTodoLogs', 'historyImportLogs',
            'shiftNotebookGroupPresets', 'shiftNotebookMemberOrder', 'shiftNotebookTags',
            'shiftNotebookRowGroups', 'photoManagerLibrary', 'photoManagerVideos',
            'photoManagerAudios', 'photoManagerTrash', 'manualSkills', 'skillEvaluationHistory'
        ];
        const objects = [
            'memos', 'shiftNotebooks', 'shiftNotebookMemberTypes', 'archivedSuggestions',
            'outlookAssist', 'photoManagerNames', 'photoManagerOverlays', 'photoManagerTags', 'skillEvaluations'
        ];
        const repairDepartment = department => {
            const working = this.isStoredRecord(department) ? department : {};
            for (const field of arrays) {
                if (working[field] != null && !Array.isArray(working[field])) working[field] = [];
            }
            for (const field of objects) {
                if (working[field] != null && !this.isStoredRecord(working[field])) working[field] = {};
            }
            if (working.worktimeMemo != null && typeof working.worktimeMemo !== 'string') delete working.worktimeMemo;
            if (working.skillEvaluationHistory) working.skillEvaluationHistory = working.skillEvaluationHistory.filter(MaintenanceStore.isSkillEvaluationChange);
            if (working.skillEvaluations) {
                working.skillEvaluations = Object.fromEntries(Object.entries(working.skillEvaluations).filter(([, ratings]) => this.isStoredRecord(ratings)));
            }
            for (const field of ['machines', 'tasks', 'history', 'manualGuideDrafts', 'partsMaster', 'partSuppliers', 'partOrders', 'manualSkills']) {
                if (Array.isArray(working[field])) working[field] = working[field].filter(item => this.isStoredRecord(item));
            }
            for (const history of [...(working.history || []), ...(working.manualGuideDrafts || [])]) {
                if (history.replacedParts != null && !Array.isArray(history.replacedParts)) history.replacedParts = [];
                if (Array.isArray(history.replacedParts)) history.replacedParts = history.replacedParts.filter(part => this.isStoredRecord(part));
                if (history.photos != null && !Array.isArray(history.photos)) history.photos = [];
            }
            return working;
        };
        if (this.isStoredRecord(repaired.deptData)) {
            for (const id of Object.keys(repaired.deptData)) repaired.deptData[id] = repairDepartment(repaired.deptData[id]);
        } else if (['machines', 'history', 'tasks'].some(field => Array.isArray(repaired[field]))) {
            repairDepartment(repaired);
        } else {
            return null;
        }
        if (repaired.departments != null && !Array.isArray(repaired.departments)) repaired.departments = [];
        if (Array.isArray(repaired.departments)) {
            repaired.departments = repaired.departments.filter(department => this.isStoredRecord(department)
                && ['string', 'number'].includes(typeof department.id) && String(department.id).trim() !== '');
        }
        if (repaired.settings != null && !this.isStoredRecord(repaired.settings)) repaired.settings = {};
        if (repaired.currentDepartmentId != null
            && !['string', 'number'].includes(typeof repaired.currentDepartmentId)) repaired.currentDepartmentId = '';
        if (this.getStoredDataShapeIssues(repaired).length) return null;
        return { data: repaired, summary: this.getStoredDataSummary(repaired, source, key), repaired: true };
    }

    rememberMalformedStoredData(source, key, data, raw, issues) {
        const report = { source, key, issues: issues.slice(0, 12) };
        this.malformedStorageReports = this.malformedStorageReports.filter(item => item.source !== source || item.key !== key);
        this.malformedStorageReports.push(report);
        this.storageWarning = new Error(`${source === 'indexeddb' ? 'IndexedDB' : 'localStorage'} の保存データに異常があります（${issues[0]}）。原本を保持して読み込みます。`);
        if (key === this.STORAGE_KEY) this._malformedPrimary[source] = { data, raw, preserved: false, backupKey: null };
        const candidate = this.repairStoredDataCandidate(data, source, key);
        if (candidate && (!this._repairCandidates[source] || key === this.STORAGE_KEY)) this._repairCandidates[source] = candidate;
    }

    applyStoredData(parsed) {
        // The old single-department format can exist in either storage backend.
        if (Array.isArray(parsed.machines) || Array.isArray(parsed.history) || Array.isArray(parsed.tasks)) {
            this.data.deptData.dept_default = {
                machines: parsed.machines || [],
                tasks: parsed.tasks || [],
                history: parsed.history || [],
                manualGuideDrafts: parsed.manualGuideDrafts || [],
                partsMaster: parsed.partsMaster || [],
                partSuppliers: parsed.partSuppliers || [],
                partOrders: parsed.partOrders || [],
                partStockMovements: parsed.partStockMovements || [],
                workerCandidates: parsed.workerCandidates || [],
                archivedWorkers: parsed.archivedWorkers || [],
                deletedWorkers: parsed.deletedWorkers || [],
                archivedTasks: parsed.archivedTasks || [],
                deletedSkillKeys: parsed.deletedSkillKeys || []
            };
            if (parsed.settings) this.data.settings = parsed.settings;
        } else {
            this.data = parsed;
        }
    }

    loadLegacy() {
        const candidate = this.readLocalStorageCandidate() || this._repairCandidates.localStorage;
        if (candidate) {
            this.storageCandidates.localStorage = candidate.summary;
            this.applyLoadedCandidate(candidate);
        }
        this.normalizeData();
        this.lastSuccessfulSaveAt = this.data.settings?.lastSuccessfulSaveAt || null;
    }

    static tipsTrashExpiry(entry) {
        return entry.deletedAt + 7 * 24 * 60 * 60 * 1000;
    }

    // Prune only dated TIPS deletions, including inactive departments on save.
    // Do not mutate the live state while preparing a backup or a save snapshot.
    static pruneTipsTrash(dept) {
        if (!Array.isArray(dept?.tipsTrash) || !dept.tipsTrash.length) return;
        const now = Date.now();
        const retained = dept.tipsTrash.filter(entry =>
            !Number.isFinite(entry?.deletedAt) || MaintenanceStore.tipsTrashExpiry(entry) > now);
        if (retained.length === dept.tipsTrash.length) return;
        dept.tipsTrash = retained;
        if (Array.isArray(dept.tipsCardOrder) && Array.isArray(dept.tipsNotes)) {
            const ids = new Set(dept.tipsNotes.map(note => note?.id));
            for (const row of retained) if (!row?.photo) ids.add(row?.note?.id);
            dept.tipsCardOrder = dept.tipsCardOrder.filter(id => ids.has(id));
        }
    }

    normalizeData() {
        // Integrity check for departments
        if (!this.data || typeof this.data !== 'object') this.data = {};
        if (!this.data.deptData || typeof this.data.deptData !== 'object') {
            this.data.deptData = {};
        }
        if (!this.data.departments || this.data.departments.length === 0) {
            this.data.departments = [{ id: 'dept_default', name: '初期部署' }];
        }
        this.data.departments = this.data.departments
            .filter(d => d && d.id)
            .map((d, index) => ({ id: String(d.id), name: d.name || `部署${index + 1}` }))
            .filter((d, index, array) => array.findIndex(item => item.id === d.id) === index);
        if (this.data.departments.length === 0) {
            this.data.departments = [{ id: 'dept_default', name: '初期部署' }];
        }
        Object.keys(this.data.deptData).forEach(id => {
            if (!this.data.departments.some(d => String(d.id) === String(id))) {
                this.data.departments.push({ id: String(id), name: `部署${this.data.departments.length + 1}` });
            }
        });
        this.data.departments.forEach(dept => {
            if (!this.data.deptData[dept.id] || typeof this.data.deptData[dept.id] !== 'object') {
                this.data.deptData[dept.id] = {};
            }
        });
        if (!this.data.currentDepartmentId) {
            this.data.currentDepartmentId = this.data.departments[0].id;
        }
        if (!this.data.departments.some(d => String(d.id) === String(this.data.currentDepartmentId))) {
            this.data.currentDepartmentId = this.data.departments[0].id;
        }
        
        // Fix missing keys in each department
        Object.keys(this.data.deptData || {}).forEach(id => {
            const d = this.data.deptData[id];
            if (!d.machines) d.machines = [];
            if (!d.tasks) d.tasks = [];
            if (!d.history) d.history = [];
            d.manualGuideDrafts ??= [];
            // Earlier versions inserted a history row when the standalone guide editor was opened.
            const unfinishedGuides = d.history.filter(h => h.isManualGuide && !h.guide);
            if (unfinishedGuides.length) {
                const drafts = new Set(d.manualGuideDrafts.map(h => String(h.id)));
                for (const h of unfinishedGuides) {
                    if (!drafts.has(String(h.id))) {
                        d.manualGuideDrafts.push(h);
                        drafts.add(String(h.id));
                    }
                }
                d.history = d.history.filter(h => !h.isManualGuide || h.guide);
            }
            MaintenanceStore.repairRescheduledOneOffs(d);
            if (!d.partsMaster) d.partsMaster = [];
            if (!d.partSuppliers) d.partSuppliers = [];
            if (!Array.isArray(d.partOrders)) d.partOrders = [];
            MaintenanceStore.normalizePartOrders(d);
            if (!Array.isArray(d.partStockMovements)) d.partStockMovements = [];
            d.workerCandidates ??= MaintenanceStore.getRetainedWorkerCandidates(d);
            if (!d.archivedWorkers) d.archivedWorkers = [];
            if (!d.archivedTasks) d.archivedTasks = [];
            if (!d.archivedParts) d.archivedParts = [];
            if (!Array.isArray(d.deletedPartKeys)) d.deletedPartKeys = [];
            if (!d.archivedMaintenanceTasks) d.archivedMaintenanceTasks = [];
            if (!d.archivedGuides) d.archivedGuides = [];
            if (!d.machineCategories) d.machineCategories = [];
            if (!d.archivedMachineCategories) d.archivedMachineCategories = [];
            if (!d.memos) d.memos = {};
            if (!Array.isArray(d.tipsNotes)) d.tipsNotes = [];
            MaintenanceStore.pruneTipsTrash(d);
            if (!d.localTodos) d.localTodos = [];
            if (!d.localTodoWorkers) d.localTodoWorkers = [{ id: 'default', name: '共通・未設定' }];
            if (!d.localTodoLogs) d.localTodoLogs = [];
            if (!d.historyImportLogs) d.historyImportLogs = [];
            if (!d.shiftNotebooks) d.shiftNotebooks = {};
            const historyIds = new Set(d.history.map(record => String(record.id)));
            MaintenanceStore.clearSuddenHistoryLinks(d, id => !historyIds.has(id));
            if (!d.shiftNotebookGroupPresets) d.shiftNotebookGroupPresets = [];
            if (!d.shiftNotebookMemberTypes) d.shiftNotebookMemberTypes = {};
            if (!d.shiftNotebookMemberOrder) d.shiftNotebookMemberOrder = [];
            if (!d.shiftNotebookTags) d.shiftNotebookTags = ['通常', '注意', '至急'];
            if (!d.shiftNotebookRowGroups) d.shiftNotebookRowGroups = ['4号L', '5号L'];
            if (!d.outlookAssist || typeof d.outlookAssist !== 'object') {
                d.outlookAssist = { selectedWorker: '', draftsByWorker: {}, templates: [] };
            }
            if (!d.outlookAssist.draftsByWorker || typeof d.outlookAssist.draftsByWorker !== 'object') d.outlookAssist.draftsByWorker = {};
            if (!Array.isArray(d.outlookAssist.templates)) d.outlookAssist.templates = [];
            if (!Array.isArray(d.outlookAssist.recipientSets)) d.outlookAssist.recipientSets = [];
            if (!Array.isArray(d.outlookAssist.recipientContacts)) d.outlookAssist.recipientContacts = [];
            if (!d.outlookAssist.recipientGroupUpdatedAt || typeof d.outlookAssist.recipientGroupUpdatedAt !== 'object') d.outlookAssist.recipientGroupUpdatedAt = {};
            if (!Array.isArray(d.outlookAssist.insertHistory)) d.outlookAssist.insertHistory = [];
            if (!Array.isArray(d.outlookAssist.subjectPresets)) {
                d.outlookAssist.subjectPresets = ['[見積依頼]', '[注文]', '[発注]', '[確認依頼]', '[報告]'];
            }
            if (!Array.isArray(d.outlookAssist.quickPhrases)) {
                d.outlookAssist.quickPhrases = [
                    { text: 'お世話になっております。', visible: true },
                    { text: 'ご確認お願いいたします。', visible: true },
                    { text: 'ご対応お願いいたします。', visible: true },
                    { text: '以上、よろしくお願いいたします。', visible: true }
                ];
            }
            if (!d.outlookAssist.copyStatus || typeof d.outlookAssist.copyStatus !== 'object') d.outlookAssist.copyStatus = {};
            if (typeof d.outlookAssist.templateFilterCategory !== 'string') d.outlookAssist.templateFilterCategory = 'all';
            if (!d.archivedSuggestions) d.archivedSuggestions = { errorNo: [], content: [], cause: [], notes: [], workers: [], partName: [], partModel: [], partSerial: [] };
            if (!d.dokateiCounters) d.dokateiCounters = [
                { location: '', lastDate: '' },
                { location: '', lastDate: '' },
                { location: '', lastDate: '' }
            ];
        });

        for (const department of Object.values(this.data.deptData)) {
            MaintenanceStore.normalizeDepartmentUnits(department, MaintenanceStore.getScheduledReportRepair(department.tasks));
        }
    }

    migrateLegacyRecurrenceExclusions() {
        if (this.data.settings?.recurrenceExclusionsMigrated) return;
        let legacy;
        try {
            legacy = JSON.parse(localStorage.getItem('recurrence_group_excluded_history_ids'));
        } catch (_) { return; }
        if (!Array.isArray(legacy) || !legacy.length) return;
        const ids = new Set(legacy.map(String));
        const owners = new Map();
        const departments = Object.values(this.data.deptData || {});
        for (const dept of departments) {
            for (const record of dept.history || []) {
                const id = String(record.id);
                if (!ids.has(id)) continue;
                // The old list did not record which department made the exclusion.
                if (!owners.has(id)) owners.set(id, dept);
                else if (owners.get(id) !== dept) owners.set(id, null);
            }
        }
        for (const dept of departments) {
            if (!Array.isArray(dept.recurrenceExcludedHistoryIds)) {
                dept.recurrenceExcludedHistoryIds = [...ids].filter(id => owners.get(id) === dept);
            }
        }
        (this.data.settings ??= {}).recurrenceExclusionsMigrated = true;
    }

    static repairRescheduledOneOffs(department) {
        const tasks = department.tasks.filter(task => Number(task.periodDays || 0) === 0
            && Array.isArray(task.scheduleHistory) && task.scheduleHistory.length);
        if (!tasks.length) return;
        const byTask = new Map();
        for (const record of department.history) {
            if (record.isManualGuide || record.taskId == null) continue;
            const key = String(record.taskId);
            if (!byTask.has(key)) byTask.set(key, []);
            byTask.get(key).push(record);
        }
        for (const task of tasks) {
            const reports = (byTask.get(String(task.id)) || []).filter(record =>
                !record.machineId || !task.machineId || String(record.machineId) === String(task.machineId));
            const dates = new Set([task.startDate, ...task.scheduleHistory.map(segment => segment?.startDate)]);
            // Keep ambiguous old schedules when a late report has no recorded due date.
            if (reports.some(record => !record.scheduledDate && !dates.has(record.date))) continue;
            const completed = new Set(reports.map(record => record.scheduledDate || record.date));
            task.scheduleHistory = task.scheduleHistory.filter((segment, index, segments) => {
                const next = segments[index + 1] || { periodDays: task.periodDays, fromDate: task.scheduleEffectiveDate };
                const replaced = segment && Number(segment.periodDays || 0) === 0 && Number(next.periodDays || 0) === 0
                    && segment.untilDate && segment.untilDate === next.fromDate;
                return !replaced || completed.has(segment.startDate);
            });
        }
    }

    static getScheduledReportRepair(tasks) {
        if (!tasks.length) return null;
        const day = value => {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return NaN;
            const time = Date.parse(value);
            return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value ? time / 86400000 : NaN;
        };
        const findTask = MaintenanceStore.scheduledTaskLookup(tasks);
        const plans = new Map();
        for (const task of tasks) {
            const previous = Array.isArray(task.scheduleHistory) ? task.scheduleHistory : [];
            const current = { startDate: task.startDate, fromDate: task.scheduleEffectiveDate, periodDays: task.periodDays };
            const segments = [...previous, current].filter(Boolean).map(s => ({
                start: day(s.startDate), from: day(s.fromDate || s.startDate), until: s.untilDate == null ? Infinity : day(s.untilDate),
                days: Math.max(0, parseInt(s.periodDays, 10) || 0)
            })).filter(s => Number.isFinite(s.start) && Number.isFinite(s.from) && !Number.isNaN(s.until));
            if (segments.length) plans.set(task, segments);
        }
        return record => {
            if (record?.taskId == null || record.isManualGuide || record.isSudden || record.scheduledPeriodDays != null) return;
            const segments = plans.get(findTask(record.taskId, record.machineId));
            if (!segments) return;
            // A lone one-off can be completed late without an explicit scheduled date.
            const lone = segments.length === 1 && segments[0].days === 0;
            const due = !record.scheduledDate && lone ? segments[0].start : day(record.scheduledDate || record.date);
            const match = segments.find(s => due >= s.start && due >= s.from && due < s.until
                && (s.days === 0 ? due === s.start : (due - s.start) % s.days === 0));
            if (!match) return;
            record.scheduledPeriodDays = record.isSingleMaintenance || record.historyType === 'singleMaintenance' ? 0 : match.days;
            if (record.scheduledPeriodDays === 0) {
                record.isSingleMaintenance = true;
                record.historyType = 'singleMaintenance';
            }
        };
    }

    static parseLaborRate(value) {
        if (value == null || String(value).trim() === '') return null;
        const rate = Number(value);
        return Number.isFinite(rate) && rate >= 0 ? rate : null;
    }

    static validLaborRateSchedule(schedule) {
        const valid = rate => typeof rate === 'number' && Number.isFinite(rate) && rate >= 0 && rate <= Number.MAX_SAFE_INTEGER;
        return valid(schedule?.base) && Array.isArray(schedule.changes)
            && schedule.changes.every((item, i, changes) => MaintenanceStore.validOrderDay(item?.date)
                && valid(item.rate) && (!i || item.date > changes[i - 1].date));
    }

    static laborRateOn(schedule, date) {
        // Changes are sorted, inclusive on their first day. Undated records retain the baseline.
        if (!date) return schedule.base;
        let start = 0, end = schedule.changes.length;
        while (start < end) {
            const mid = Math.floor((start + end) / 2);
            if (schedule.changes[mid].date <= date) start = mid + 1;
            else end = mid;
        }
        return start ? schedule.changes[start - 1].rate : schedule.base;
    }

    async saveLaborRateSchedule({ database, departmentId, expected, schedule }) {
        if (!MaintenanceStore.validLaborRateSchedule(schedule)) throw Error('適用開始日と単価を確認してください。');
        const next = { base: schedule.base, changes: schedule.changes.map(({ date, rate }) => ({ date, rate })) };
        return this.runAtomicSaveBatch(() => {
            if (database !== this.DB_NAME || departmentId !== this.data.currentDepartmentId
                || JSON.stringify(this.activeData.laborRateSchedule ?? null) !== expected) {
                throw Error('管理帳、部署または単価履歴が変わりました。閉じてから開き直してください。');
            }
            this.activeData.laborRateSchedule = next;
        });
    }

    static notebookBucketRows(day, bucket) {
        const value = day?.[bucket];
        return Array.isArray(value) ? value : (Array.isArray(value?.rows) ? value.rows : []);
    }

    static clearSuddenHistoryLinks(department, matches) {
        const links = [];
        for (const [date, day] of Object.entries(department.shiftNotebooks || {})) {
            for (const bucket of ['sharedRows', 'early', 'late', 'night']) {
                for (const row of MaintenanceStore.notebookBucketRows(day, bucket)) {
                    const id = String(row?.suddenHistoryId ?? '');
                    if ((!row?.suddenRegistered && !id) || !matches(id)) continue;
                    links.push({ date, bucket, rowId: row.id, row, historyId: row.suddenHistoryId, registered: row.suddenRegistered });
                    row.suddenHistoryId = '';
                    row.suddenRegistered = false;
                }
            }
        }
        return links;
    }

    static restoreSuddenHistoryLinks(department, links) {
        for (const link of links) {
            const rows = MaintenanceStore.notebookBucketRows(department.shiftNotebooks?.[link.date], link.bucket);
            const row = rows.includes(link.row) ? link.row : rows.find(item => link.rowId != null && link.rowId !== '' && item?.id === link.rowId);
            if (row && !row.suddenHistoryId && !row.suddenRegistered) {
                row.suddenHistoryId = link.historyId;
                row.suddenRegistered = link.registered;
            }
        }
    }

    static parsePartMasterPrice(value, unit = '個') {
        const input = String(value ?? '').normalize('NFKC').trim();
        if (!input) return { raw: '', price: 0 };
        const fields = input.split('/').map(field => field.trim());
        const number = /^(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
        if (fields.length > 2 || fields.some(field => !number.test(field))) return null;
        const [amount, weightKg] = fields.map(field => Number(field.replace(/,/g, '')));
        if (!Number.isFinite(amount) || (fields.length === 2 && (!(weightKg > 0) || !Number.isFinite(weightKg * 1000)))) return null;
        const gramsPerUnit = MaintenanceStore.partUnitFactor(unit, 'g');
        const price = fields.length === 2 && gramsPerUnit !== null ? amount / (weightKg * 1000) * gramsPerUnit : amount;
        return Number.isFinite(price) ? { raw: fields.map(field => field.replace(/,/g, '')).join('/'), price, amount, weightKg } : null;
    }

    static normalizeDepartmentUnits(department, repairReportType = null) {
        const normalize = (item, kind) => {
            if (!item || typeof item !== 'object') return;
            const unit = MaintenanceStore.normalizedPartUnit(item.unit);
            if (item.unit && ['個', 'kg', 'g'].includes(unit)) item.unit = unit;
            if (kind === 'master') {
                for (const field of ['stock', 'usedStock', 'minStock', 'targetStock', 'price']) {
                    if (typeof item[field] !== 'string') continue;
                    const value = MaintenanceStore.inventoryNumber(item[field], field === 'stock' || field === 'minStock');
                    if (value != null) item[field] = value;
                }
            }
            if (kind === 'part' && item.stockCondition === 'used') item.price = 0;
            const kilograms = unit === 'kg';
            const rawPrice = kind === 'master' && MaintenanceStore.parsePartMasterPrice(item.priceRaw, kilograms ? 'g' : item.unit);
            if (rawPrice?.raw) {
                const missingPrice = item.price == null || String(item.price).trim() === '';
                const usedGramPrice = rawPrice.weightKg && Number(item.price) === rawPrice.amount / (rawPrice.weightKg * 1000);
                if (missingPrice || usedGramPrice || (kilograms && rawPrice.weightKg) || rawPrice.raw !== String(item.priceRaw).trim()) {
                    item.price = rawPrice.price;
                }
                item.priceRaw = rawPrice.raw;
            }
            if (!kilograms) return;
            const scale = (key, factor, target = item) => {
                if (target?.[key] == null || String(target[key]).trim() === '') return;
                const value = MaintenanceStore.inventoryNumber(target[key], true);
                if (Number.isFinite(value) && Number.isFinite(value * factor)) {
                    target[key] = factor === 1000 ? MaintenanceStore.scalePartMeasurement(value, factor) : value * factor;
                }
            };
            if (kind === 'movement') ['quantity', 'delta', 'before', 'after', 'correctedQuantity'].forEach(key => scale(key, 1000));
            else if (kind === 'order') {
                ['quantity', 'received', 'receiptOpening'].forEach(key => scale(key, 1000));
                if (Array.isArray(item.deliveryPlan)) item.deliveryPlan.forEach(row => scale('quantity', 1000, row));
                if (Array.isArray(item.deliveryHistory)) for (const change of item.deliveryHistory) {
                    for (const plan of [change?.from, change?.to]) {
                        if (Array.isArray(plan)) plan.forEach(row => scale('quantity', 1000, row));
                    }
                }
            } else {
                (kind === 'master' ? ['stock', 'usedStock', 'minStock', 'targetStock'] : ['count', 'qty']).forEach(key => scale(key, 1000));
                if (!rawPrice?.weightKg) {
                    scale('price', 1 / 1000);
                    if (item.priceRaw != null && String(item.priceRaw).trim() !== '') {
                        scale('priceRaw', 1 / 1000); item.priceRaw = String(item.priceRaw);
                    }
                }
            }
            item.unit = 'g'; // Unit itself is the idempotence marker; new legacy imports are also converted.
        };
        // Apply the same history migrations to live records, import-undo copies and their reference signatures.
        const normalizeReplacements = item => (item?.replacedParts || []).forEach(part => normalize(part, 'part'));
        (department.partsMaster || []).forEach(item => normalize(item, 'master'));
        const capturePrice = MaintenanceStore.historyPriceRecorder(department);
        const record = item => {
            repairReportType?.(item);
            normalizeReplacements(item);
            capturePrice(item);
        };
        (department.history || []).forEach(record);
        (department.partOrders || []).forEach(item => normalize(item, 'order'));
        (department.partStockMovements || []).forEach(item => normalize(item, 'movement'));
        for (const log of department.historyImportLogs || []) {
            const undo = log.undo; if (!undo) continue;
            (undo.records || []).forEach(record);
            if (Array.isArray(undo.corrections)) for (const change of undo.corrections) {
                capturePrice(change?.before);
                capturePrice(change?.after);
            }
            for (const kind of ['machines', 'partsMaster']) for (const change of undo[kind] || []) {
                if (kind === 'partsMaster') { normalize(change.before, 'master'); normalize(change.after, 'master'); }
                if (typeof change.references === 'string') {
                    try {
                        const references = JSON.parse(change.references);
                        if (Array.isArray(references)) {
                            for (const [collection, item] of references) {
                                if (collection === 'stock') normalize(item, 'movement');
                                else {
                                    if (collection === 'history') record(item);
                                    else normalizeReplacements(item);
                                    (item?.parts || []).forEach(part => normalize(part, 'part'));
                                }
                            }
                            change.references = JSON.stringify(references);
                        }
                    } catch { /* Preserve signatures from an unknown legacy format. */ }
                }
            }
        }
    }

    notifySaveStatus(status, backend, detail = {}) {
        window.dispatchEvent(new CustomEvent('maintenance-save-status', {
            detail: { status, backend, ...detail }
        }));
    }

    cloneSaveSnapshot(value = this.data) {
        // The state is JSON-shaped. Reuse immutable strings so a large in-memory
        // image is not copied on every unrelated edit before it is stored by ref.
        const seen = new WeakMap();
        const clone = value => {
            if (!value || typeof value !== 'object') return value;
            if (seen.has(value)) return seen.get(value);
            if (Array.isArray(value)) {
                const result = new Array(value.length);
                seen.set(value, result);
                value.forEach((item, index) => { result[index] = clone(item); });
                return result;
            }
            if (Object.prototype.toString.call(value) !== '[object Object]') {
                return typeof structuredClone === 'function' ? structuredClone(value) : value;
            }
            const result = {};
            seen.set(value, result);
            Object.keys(value).forEach(key => { result[key] = clone(value[key]); });
            return result;
        };
        return clone(value);
    }

    isDurableImageReference(value) {
        return typeof value === 'string' && value.startsWith(this.DURABLE_IMAGE_REF_PREFIX);
    }

    collectDurableImageReferences(value) {
        const refs = new Set();
        const seen = new WeakSet();
        const visit = node => {
            if (this.isDurableImageReference(node)) {
                refs.add(node);
                return;
            }
            if (!node || typeof node !== 'object' || seen.has(node)) return;
            seen.add(node);
            Object.values(node).forEach(visit);
        };
        visit(value);
        return refs;
    }

    assertNoUnresolvedDurableImages(value = this.data) {
        const refs = this.collectDurableImageReferences(value);
        if (refs.size) {
            throw new Error(`画像本体が未復元の参照 ${refs.size}件あります。画像を含む完全なJSONは出力できません。`);
        }
    }

    collectImageDataUrls(value) {
        const sources = new Set();
        const seen = new WeakSet();
        const visit = node => {
            if (this.isImageDataUrl(node)) {
                sources.add(node);
                return;
            }
            if (!node || typeof node !== 'object' || seen.has(node)) return;
            seen.add(node);
            Object.values(node).forEach(visit);
        };
        visit(value);
        return sources;
    }

    mapImageStrings(value, convert) {
        const seen = new WeakSet();
        const visit = node => {
            if (typeof node === 'string') return convert(node);
            if (!node || typeof node !== 'object' || seen.has(node)) return node;
            seen.add(node);
            Object.keys(node).forEach(key => { node[key] = visit(node[key]); });
            return node;
        };
        return visit(value);
    }

    async createDurableImageKey(source) {
        if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
            const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(source));
            return this.DURABLE_IMAGE_MEDIA_PREFIX
                + Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
        }
        const unique = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
        return this.DURABLE_IMAGE_MEDIA_PREFIX + unique;
    }

    imageDataUrlToBlob(source) {
        const match = /^data:([^;,]+);base64,(.*)$/is.exec(source);
        if (!match || typeof atob !== 'function' || typeof Blob === 'undefined') {
            throw new Error('画像本体を別保存用に変換できませんでした。');
        }
        const binary = atob(match[2].replace(/\s/g, ''));
        // Source hashes are also used as photo-management IDs. Preserve any
        // unusual but valid Data URL byte-for-byte across a restart.
        const normalized = typeof btoa === 'function'
            ? `data:${match[1].toLowerCase()};base64,${btoa(binary)}` : '';
        if (normalized !== source) {
            return { blob: new Blob([source], { type: 'text/plain' }), encoding: 'data-url' };
        }
        const bytes = new Uint8Array(binary.length);
        for (let index = 0; index < binary.length; index++) bytes[index] = binary.charCodeAt(index);
        return { blob: new Blob([bytes], { type: match[1] }), encoding: 'image' };
    }

    async prepareDurableImageSnapshot(snapshot, sources) {
        const replacements = new Map();
        const newMedia = new Map();
        let newBytes = 0;
        let skippedInvalid = 0;
        for (const source of sources) {
            let reference = this._durableImageRefBySource.get(source);
            if (!reference) {
                const size = this.estimateDataUrlBytes(source);
                // Convert a bounded amount on each edit so the old inline state
                // and new Blobs do not require a second full copy of storage.
                if (newMedia.size >= 30 || size > 20 * 1024 * 1024
                    || newBytes + size > 20 * 1024 * 1024) continue;
                let imageEntry;
                let key;
                try {
                    imageEntry = this.imageDataUrlToBlob(source);
                    key = await this.createDurableImageKey(source);
                } catch (error) {
                    skippedInvalid++;
                    console.warn('Invalid embedded image remains inline', error);
                    continue;
                }
                reference = this.DURABLE_IMAGE_REF_PREFIX + key;
                newMedia.set(key, imageEntry);
                newBytes += size;
            }
            replacements.set(source, reference);
        }
        const storedSnapshot = this.cloneSaveSnapshot(snapshot);
        this.mapImageStrings(storedSnapshot, value => replacements.get(value) || value);
        return { snapshot: storedSnapshot, newMedia, replacements, skippedInvalid };
    }

    blobToImageDataUrl(blob) {
        return new Promise((resolve, reject) => {
            if (typeof FileReader === 'undefined') return reject(new Error('画像本体を読み込めませんでした。'));
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.onerror = () => reject(reader.error || new Error('画像本体を読み込めませんでした。'));
            reader.readAsDataURL(blob);
        });
    }

    async hydrateDurableImageReferences(value) {
        const working = this.cloneStoredData(value);
        const refs = this.collectDurableImageReferences(working);
        if (!refs.size) return working;
        if (!this.db) throw new Error('画像本体の保存領域を開けませんでした。');
        const blobs = await new Promise((resolve, reject) => {
            try {
                const tx = this.db.transaction(this.MEDIA_STORE_NAME, 'readonly');
                const media = tx.objectStore(this.MEDIA_STORE_NAME);
                const found = new Map();
                let requestError = null;
                for (const reference of refs) {
                    const key = reference.slice(this.DURABLE_IMAGE_REF_PREFIX.length);
                    const request = media.get(key);
                    request.onsuccess = () => {
                        const entry = request.result;
                        if (entry?.blob instanceof Blob) found.set(reference, entry);
                        else requestError ||= new Error(`画像本体が見つかりません（${key}）。`);
                    };
                    request.onerror = () => { requestError ||= request.error || new Error(`画像本体を読み込めません（${key}）。`); };
                }
                tx.onerror = () => { requestError ||= tx.error || new Error('画像本体の読込に失敗しました。'); };
                tx.onabort = () => reject(requestError || tx.error || new Error('画像本体の読込が中断されました。'));
                tx.oncomplete = () => requestError ? reject(requestError) : resolve(found);
            } catch (error) {
                reject(error);
            }
        });
        const hydrated = new Map();
        for (const [reference, entry] of blobs) {
            const source = entry.encoding === 'data-url'
                ? await entry.blob.text() : await this.blobToImageDataUrl(entry.blob);
            if (!this.isImageDataUrl(source)) throw new Error(`画像本体を復元できません（${reference}）。`);
            hydrated.set(reference, source);
        }
        this.mapImageStrings(working, value => hydrated.get(value) || value);
        for (const [reference, source] of hydrated) this._durableImageRefBySource.set(source, reference);
        return working;
    }

    getMalformedBackupKey(source) {
        const original = this._malformedPrimary[source];
        if (!original || original.preserved) return null;
        if (!original.backupKey) {
            original.backupKey = `${this.STORAGE_KEY}_invalid_original_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
        }
        return original.backupKey;
    }

    createSaveConflictError() {
        const error = new Error('別のタブで保存内容が更新されました。このタブからの上書きを止めました。入力を下書きに残してから最新版を開いてください。');
        error.code = 'SAVE_CONFLICT';
        return error;
    }

    acquireLocalWriter() {
        if (this._localWriterLease) return this._localWriterLease;
        this._localWriterLease = new Promise((resolve, reject) => {
            navigator.locks.request(this.DB_NAME + ':local-writer', { ifAvailable: true }, lock => {
                if (!lock) {
                    const error = this.createSaveConflictError();
                    error.message = '別のタブが代替保存先を編集しています。そのタブを閉じてください。入力を下書きに残し、最新版を開いてから保存してください。';
                    reject(error); return;
                }
                return new Promise(release => {
                    this._releaseLocalWriter = release;
                    resolve();
                    // The browser releases this lease automatically when the tab closes.
                });
            }).catch(reject);
        });
        this._localWriterLease.catch(() => { this._localWriterLease = null; });
        return this._localWriterLease;
    }

    writeSaveSnapshot(snapshot, backend) {
        this.assertSafeChange(snapshot);
        if (backend === 'file') return this.recoveryFile.save(snapshot);
        if (backend === 'localStorage') {
            const write = () => {
            this.assertStorageWritable();
            if (this._saveConcurrencyReady && localStorage.getItem(this.STORAGE_KEY) !== this._saveBases.localStorage) {
                throw this.createSaveConflictError();
            }
            const original = this._malformedPrimary.localStorage;
            const backupKey = this.getMalformedBackupKey('localStorage');
            if (backupKey) {
                try {
                    localStorage.setItem(backupKey, original.raw ?? JSON.stringify(original.data));
                    original.preserved = true;
                    this._malformedBackupWarning = false;
                } catch (error) {
                    this._malformedBackupWarning = true;
                    this.storageWarning = new Error('異常な元データを退避できませんでした。保存領域の空き容量を確認してください。');
                    throw this.storageWarning;
                }
            }
            const serialized = JSON.stringify(snapshot);
            localStorage.setItem(this.STORAGE_KEY, serialized);
            this._saveBases.localStorage = serialized;
            return Promise.resolve();
            };
            if (this._saveConcurrencyReady && typeof navigator !== 'undefined') {
                if (!navigator.locks?.request) {
                    return Promise.reject(new Error('この環境では同時保存を保護できません。HTTPSまたはlocalhostで開き直してください。入力内容は保持しています。'));
                }
                return this.acquireLocalWriter().then(write);
            }
            return write();
        }
        const sources = this.collectImageDataUrls(snapshot);
        if (!sources.size) {
            this._durableImageInlineFallback = false;
            return this.writeIndexedDbSnapshot(snapshot);
        }
        if (this.db.objectStoreNames?.contains && !this.db.objectStoreNames.contains(this.MEDIA_STORE_NAME)) {
            // A legacy database without the media store must retain inline images.
            this._durableImageInlineFallback = true;
            this.storageWarning = new Error('画像の別保存領域がないため、画像は従来形式で保存しています。');
            return this.writeIndexedDbSnapshot(snapshot);
        }
        this._durableImageInlineFallback = false;
        return this.prepareDurableImageSnapshot(snapshot, sources).then(async prepared => {
            try {
                await this.writeIndexedDbSnapshot(prepared.snapshot, prepared.newMedia);
                for (const [source, reference] of prepared.replacements) {
                    this._durableImageRefBySource.set(source, reference);
                }
                if (prepared.skippedInvalid) {
                    this._durableImageInlineFallback = true;
                    this.storageWarning = new Error(`形式が正しくない画像 ${prepared.skippedInvalid}件は従来形式で保存しました。`);
                }
            } catch (error) {
                if (!prepared.newMedia.size) throw error;
                if (error.code === 'SAVE_CONFLICT' || this.storageLock || error.name === 'InvalidStateError') throw error;
                // A Blob quota failure must not turn an otherwise writable form
                // into a failed edit. Keep previously committed references,
                // while leaving only new images inline in the retry snapshot.
                this._durableImageInlineFallback = true;
                const fallbackSnapshot = this.cloneSaveSnapshot(snapshot);
                this.mapImageStrings(fallbackSnapshot, value => this._durableImageRefBySource.get(value) || value);
                await this.writeIndexedDbSnapshot(fallbackSnapshot);
                this.storageWarning = new Error(`画像の別保存に失敗したため新しい画像は従来形式で保存しました（${error.message}）。`);
            }
        });
    }

    writeIndexedDbSnapshot(snapshot, newMedia = new Map()) {
        this.assertStorageWritable();
        const original = this._malformedPrimary.indexeddb;
        const backupKey = this.getMalformedBackupKey('indexeddb');
        const write = includeBackup => new Promise((resolve, reject) => {
            try {
                const stores = newMedia.size ? [this.STORE_NAME, this.MEDIA_STORE_NAME] : this.STORE_NAME;
                const tx = this.db.transaction(stores, 'readwrite');
                const os = tx.objectStore(this.STORE_NAME);
                let requestError = null;
                const commit = () => {
                if (newMedia.size) {
                    const media = tx.objectStore(this.MEDIA_STORE_NAME);
                    for (const [key, entry] of newMedia) {
                        const { blob, encoding } = entry;
                        const mediaRequest = media.put({
                            blob,
                            encoding,
                            size: blob.size,
                            type: blob.type,
                            updatedAt: Date.now()
                        }, key);
                        mediaRequest.onerror = () => {
                            requestError ||= mediaRequest.error || new Error('画像本体を保存できませんでした。');
                        };
                    }
                }
                if (includeBackup && backupKey) {
                    const backupRequest = os.put(original.data, backupKey);
                    backupRequest.onerror = () => { requestError ||= backupRequest.error || new Error('元データを退避できませんでした。'); };
                }
                const req = os.put(snapshot, this.STORAGE_KEY);
                // A request can fail before its transaction aborts. Keep the queue
                // blocked until the whole transaction reaches a terminal event.
                req.onerror = () => { requestError = req.error || new Error('保存に失敗しました。'); };
                };
                if (this._saveConcurrencyReady) {
                    const current = os.get(this.STORAGE_KEY);
                    current.onsuccess = () => {
                        if (JSON.stringify(current.result ?? null) !== this._saveBases.indexeddb) {
                            requestError = this.createSaveConflictError();
                            tx.abort();
                        } else commit();
                    };
                    current.onerror = () => { requestError = current.error || new Error('保存前の照合に失敗しました。'); tx.abort(); };
                } else commit();
                tx.onerror = () => { requestError ||= tx.error || new Error('保存に失敗しました。'); };
                tx.onabort = () => reject(requestError || tx.error || new Error('保存が中断されました。'));
                tx.oncomplete = () => {
                    if (requestError) reject(requestError);
                    else {
                        this._saveBases.indexeddb = JSON.stringify(snapshot);
                        if (includeBackup && backupKey) {
                            original.preserved = true;
                            this._malformedBackupWarning = false;
                        }
                        resolve();
                    }
                };
            } catch (error) {
                reject(error);
            }
        });
        if (!backupKey) return write(false);
        return write(true).catch(error => {
            if (error.code === 'SAVE_CONFLICT') throw error;
            this._malformedBackupWarning = true;
            this.storageWarning = this.storageError('元データを退避できないため保存を止めました。空き容量を確認してください。');
            throw this.storageWarning;
        });
    }

    async runSaveQueue() {
        if (this._saveQueueRunning) return;
        this._saveQueueRunning = true;
        try {
            while (this._saveQueue.length) {
                const entry = this._saveQueue.shift();
                if (this._rejectedSaveDataRefs.has(entry.dataRef)) {
                    const error = new Error('失敗した取込データの保存を中止しました。');
                    entry.waiters.forEach(waiter => waiter.reject(error));
                    this.notifySaveStatus('error', entry.backend, { error, revision: entry.revision });
                    continue;
                }
                this.notifySaveStatus('saving', entry.backend, { revision: entry.revision });
                try {
                    if (entry.stagedChange) {
                        entry.stagedChange.validate(entry.dataRef);
                        entry.stagedChange.apply(entry.snapshot);
                        this.assertValidSaveSnapshot(entry.snapshot);
                    }
                    // Allocate at commit time, not when the UI queues or coalesces edits.
                    const saveSequence = Math.max(this.storageBaseline?.saveSequence || 0,
                        this.getSaveSequence(entry.snapshot)) + 1;
                    if (!Number.isSafeInteger(saveSequence)) throw this.storageError('更新番号を確認できないため保存を停止しました。');
                    const savedAt = new Date().toISOString();
                    entry.snapshot.settings = { ...(entry.snapshot.settings || {}), lastSuccessfulSaveAt: savedAt, saveSequence };
                    await this.writeSaveSnapshot(entry.snapshot, entry.backend);
                    this.lastSuccessfulSaveAt = savedAt;
                    if (this.data === entry.dataRef) {
                        if (entry.stagedChange) {
                            entry.stagedChange.apply(this.data);
                            // Queued snapshots were taken before this change became durable.
                            for (const pending of this._saveQueue) {
                                if (pending.dataRef !== entry.dataRef) continue;
                                entry.stagedChange.apply(pending.snapshot);
                            }
                        }
                        this.data.settings = { ...(this.data.settings || {}), lastSuccessfulSaveAt: savedAt, saveSequence };
                    }
                    if (this._durableImageRefBySource.size) {
                        const currentSources = this.collectImageDataUrls(this.data);
                        for (const source of this._durableImageRefBySource.keys()) {
                            if (!currentSources.has(source)) this._durableImageRefBySource.delete(source);
                        }
                    }
                    this.storageCandidates[entry.backend] = this.getStoredDataSummary(entry.snapshot, entry.backend);
                    this.rememberGoodState(this.storageCandidates[entry.backend]);
                    this.unresolvedDurableImageReferences = [...this.collectDurableImageReferences(this.data)];
                    this.startupSaveSafe = !this.storageLock && this.unresolvedDurableImageReferences.length === 0;
                    if (entry.backend === 'indexeddb' && !this._malformedBackupWarning
                        && !this.unresolvedDurableImageReferences.length
                        && !this._durableImageInlineFallback) this.storageWarning = null;
                    this._savePersistedRevision = entry.revision;
                    entry.waiters.forEach(waiter => waiter.resolve());
                    if (!this._saveQueue.length && this._saveRequestedRevision === entry.revision) {
                        this.notifySaveStatus('saved', entry.backend, { savedAt, revision: entry.revision });
                    }
                } catch (error) {
                    console.error('Save failed', error);
                    if (this._saveConcurrencyReady && error.code !== 'STORAGE_PROTECTED') {
                        this.recordStorageEvent('保存失敗', error, { source: entry.backend });
                    }
                    if (entry.backend === 'indexeddb' && (error.name === 'InvalidStateError'
                        || /connection.*(clos|lost|disconnect)|database.*closed|接続.*切/i.test(error.message))) this.connectionLost(error);
                    if (entry.importTransaction) this._rejectedSaveDataRefs.add(entry.dataRef);
                    if (entry.discardQueuedOnFailure) {
                        const remaining = [];
                        for (const pending of this._saveQueue) {
                            if (pending.dataRef === entry.dataRef) {
                                const discarded = new Error('前の保存に失敗したため、待機中の保存を中止しました。');
                                pending.waiters.forEach(waiter => waiter.reject(discarded));
                            } else {
                                remaining.push(pending);
                            }
                        }
                        this._saveQueue = remaining;
                    }
                    entry.waiters.forEach(waiter => waiter.reject(error));
                    this.notifySaveStatus('error', entry.backend, { error, revision: entry.revision });
                }
            }
        } finally {
            this._saveQueueRunning = false;
            if (this._saveQueue.length) this.runSaveQueue();
            else this._saveIdleWaiters.splice(0).forEach(resolve => resolve());
        }
    }

    waitForSaveQueueIdle() {
        if (!this._saveQueueRunning && !this._saveQueue.length) return Promise.resolve();
        return new Promise(resolve => this._saveIdleWaiters.push(resolve));
    }

    restoreSaveSnapshotInPlace(snapshot, dataRef) {
        if (this.data !== dataRef) return false;
        for (const key of Object.keys(dataRef)) delete dataRef[key];
        Object.assign(dataRef, snapshot);
        return true;
    }

    async runAtomicSaveBatch(mutate) {
        this.assertStorageWritable();
        if (typeof mutate !== 'function') throw new TypeError('保存する変更処理がありません。');
        if (this._atomicSaveBatch) throw new Error('別の保存処理が進行中です。');
        // An earlier save must not write an older snapshot after this batch.
        do {
            await this.waitForSaveQueueIdle();
        } while (this._saveQueueRunning || this._saveQueue.length);
        const dataRef = this.data;
        const before = this.cloneSaveSnapshot();
        this._atomicSaveBatch = { dataRef };
        let result;
        try {
            result = mutate();
            if (result && typeof result.then === 'function') {
                throw new Error('一括保存の変更処理は同期処理にしてください。');
            }
        } catch (error) {
            this.restoreSaveSnapshotInPlace(before, dataRef);
            throw error;
        } finally {
            this._atomicSaveBatch = null;
        }
        try {
            await this.save({ discardQueuedOnFailure: true });
            return result;
        } catch (error) {
            this.restoreSaveSnapshotInPlace(before, dataRef);
            throw error;
        }
    }

    hasDepartmentName(name, exceptId = null, departments = this.data.departments) {
        return departments.some(dept => (exceptId == null || String(dept.id) !== String(exceptId)) && String(dept.name ?? '').trim() === name.trim());
    }

    validateDepartmentChange(state, { id, name, type, previousName }) {
        const exists = state.departments.find(dept => String(dept.id) === String(id));
        if (type === 'rename') {
            if (!exists || exists.name !== previousName) throw new Error('部署名が変更されたか、部署が削除されました。一覧を開き直してください。');
            if (!name?.trim()) throw new Error('部署名を入力してください。');
            if (this.hasDepartmentName(name, id, state.departments)) throw new Error('同じ名前の部署が既にあります。');
            return;
        }
        if (!name && !exists) throw new Error('切替先の部署が見つかりません。');
        if (name && exists) throw new Error('部署IDが重複しました。もう一度作成してください。');
        if (name && this.hasDepartmentName(name, null, state.departments)) throw new Error('同じ名前の部署が既にあります。');
    }

    applyDepartmentChange(state, { id, name, type }) {
        if (type === 'rename') {
            const department = state.departments.find(dept => String(dept.id) === String(id));
            if (department) department.name = name;
            return;
        }
        if (name && !state.departments.some(dept => dept.id === id)) {
            state.departments.push({ id, name });
            state.deptData[id] = {
                machines: [], tasks: [], history: [], partsMaster: [], partSuppliers: [], partOrders: [], archivedWorkers: [], archivedTasks: [],
                skillEvaluations: {}, manualSkills: [], worktimeMemo: ''
            };
        }
        state.currentDepartmentId = id;
    }

    assertValidSaveSnapshot(snapshot) {
        const issues = this.getStoredDataShapeIssues(snapshot);
        if (!issues.length) return;
        const details = issues.slice(0, 3).join('、');
        const remaining = issues.length > 3 ? `（ほか${issues.length - 3}件）` : '';
        const error = new Error(`保存データの形式に問題があります: ${details}${remaining}。保存を中止しました。`);
        error.code = 'INVALID_SAVE_SHAPE';
        error.issues = issues;
        throw error;
    }

    save(options = {}) {
        try { this.assertStorageWritable(); } catch (error) { return Promise.reject(error); }
        const department = options.departmentChange;
        const stagedChange = department ? {
            validate: state => this.validateDepartmentChange(state, department),
            apply: state => this.applyDepartmentChange(state, department)
        } : options.stagedChange;
        // Existing synchronous mutators may request saves during a form edit.
        // The caller of runAtomicSaveBatch observes the single final result.
        if (this._atomicSaveBatch) {
            if (stagedChange) return Promise.reject(new Error('保存中です。完了してからもう一度お試しください。'));
            return Promise.resolve();
        }
        const backend = this.getActiveSaveBackend();
        const dataRef = this.data;
        const revision = ++this._saveRequestedRevision;
        let snapshot;
        try {
            if (this._rejectedSaveDataRefs.has(dataRef)) throw new Error('失敗した取込データは保存できません。');
            snapshot = this.cloneSaveSnapshot();
            for (const dept of Object.values(snapshot.deptData || {})) MaintenanceStore.pruneTipsTrash(dept);
            // Apply staged edits in queue order, so later snapshots include earlier committed edits first.
            if (stagedChange) stagedChange.validate(snapshot);
            else this.assertValidSaveSnapshot(snapshot);
        } catch (error) {
            this.notifySaveStatus('error', backend, { error, revision });
            return Promise.reject(error);
        }
        return new Promise((resolve, reject) => {
            const last = this._saveQueue[this._saveQueue.length - 1];
            if (last && last.backend === backend && last.dataRef === dataRef && !last.stagedChange && !stagedChange) {
                last.snapshot = snapshot;
                last.revision = revision;
                last.importTransaction ||= !!options.importTransaction;
                last.discardQueuedOnFailure ||= !!options.discardQueuedOnFailure;
                last.waiters.push({ resolve, reject });
            } else {
                this._saveQueue.push({
                    backend, dataRef, snapshot, revision, stagedChange,
                    importTransaction: !!options.importTransaction,
                    discardQueuedOnFailure: !!options.discardQueuedOnFailure,
                    waiters: [{ resolve, reject }]
                });
            }
            this.runSaveQueue();
        });
    }

    runMediaWriteTransaction(action, failureMessage) {
        return new Promise((resolve, reject) => {
            this.assertStorageWritable();
            let tx;
            let request;
            try {
                tx = this.db.transaction(this.MEDIA_STORE_NAME, 'readwrite');
                tx.oncomplete = () => resolve(true);
                tx.onerror = () => reject(tx.error || request?.error || new Error(failureMessage));
                tx.onabort = () => reject(tx.error || request?.error || new Error(failureMessage));
                request = action(tx.objectStore(this.MEDIA_STORE_NAME));
                request.onerror = () => reject(request.error || new Error(failureMessage));
            } catch (error) {
                reject(error);
            }
        });
    }

    saveMediaBlob(id, blob) {
        if (this.recoveryFile) return Promise.reject(new Error('ファイル復旧中は新しい音声・動画を追加できません。'));
        if (!this.db || !id || !(blob instanceof Blob)) return Promise.reject(new Error('動画保存領域を利用できません。'));
        if (blob.size > 100 * 1024 * 1024) return Promise.reject(new Error('動画は100MBまで保存できます。'));
        return this.runMediaWriteTransaction(mediaStore => mediaStore.put({
                blob,
                size: blob.size,
                type: blob.type || 'video/mp4',
                updatedAt: Date.now()
            }, String(id)), '動画を保存できませんでした。');
    }

    loadMediaBlob(id) {
        if (this.recoveryFile) return Promise.resolve(this.recoveryFile.media.get(String(id)) || null);
        if (!this.db || !id) return Promise.resolve(null);
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction(this.MEDIA_STORE_NAME, 'readonly');
            const request = tx.objectStore(this.MEDIA_STORE_NAME).get(String(id));
            request.onsuccess = () => resolve(request.result?.blob || null);
            request.onerror = () => reject(request.error || new Error('動画を読み込めませんでした。'));
        });
    }

    listMediaEntries(prefix = '') {
        if (this.recoveryFile) return Promise.resolve([...this.recoveryFile.media].filter(([key]) => key.startsWith(prefix))
            .map(([key, blob]) => ({ key, size: blob.size, type: blob.type })));
        if (!this.db) return Promise.resolve([]);
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction(this.MEDIA_STORE_NAME, 'readonly');
            const store = tx.objectStore(this.MEDIA_STORE_NAME);
            const entries = [];
            const request = store.openCursor();
            request.onsuccess = () => {
                const cursor = request.result;
                if (!cursor) {
                    resolve(entries);
                    return;
                }
                const key = String(cursor.key || '');
                if (!prefix || key.startsWith(String(prefix))) {
                    const value = cursor.value || {};
                    entries.push({
                        key,
                        size: Math.max(0, Number(value.size) || Number(value.blob?.size) || 0),
                        type: String(value.type || value.blob?.type || ''),
                        updatedAt: Number(value.updatedAt) || 0
                    });
                }
                cursor.continue();
            };
            request.onerror = () => reject(request.error || new Error('保存メディア一覧を読み込めませんでした。'));
        });
    }

    collectImageGcProtection() {
        const references = new Set();
        const seen = new WeakSet();
        const marker = this.DURABLE_IMAGE_REF_PREFIX.split('//')[0];
        let uncertain = false;
        const visit = value => {
            if (typeof value === 'string') {
                if (value.startsWith(this.DURABLE_IMAGE_REF_PREFIX)) references.add(value);
                else if (value.includes(marker)) uncertain = true;
                return;
            }
            if (!value || typeof value !== 'object' || seen.has(value)) return;
            seen.add(value);
            Object.values(value).forEach(visit);
        };
        visit(this.data);
        for (const original of Object.values(this._malformedPrimary)) {
            visit(original?.data);
            if (typeof original?.raw === 'string' && original.raw.includes(marker)) {
                try { visit(JSON.parse(original.raw)); }
                catch (_) { uncertain = true; }
            }
        }
        for (const candidate of Object.values(this._repairCandidates)) visit(candidate?.data);
        // A localStorage fallback can be a separate valid restore candidate.
        // Inspect its saved records even while IndexedDB is the active backend.
        if (typeof localStorage !== 'undefined') {
            const keys = [this.STORAGE_KEY];
            if (typeof localStorage.key === 'function' && Number.isInteger(localStorage.length)) {
                for (let index = 0; index < localStorage.length; index++) {
                    const key = localStorage.key(index);
                    if (key && key.startsWith(this.STORAGE_KEY) && !keys.includes(key)) keys.push(key);
                }
            }
            for (const key of keys) {
                const raw = localStorage.getItem(key);
                if (!raw || !raw.includes(marker)) continue;
                try { visit(JSON.parse(raw)); }
                catch (_) { uncertain = true; }
            }
        }
        const currentSources = this.collectImageDataUrls(this.data);
        for (const [source, reference] of this._durableImageRefBySource) {
            if (currentSources.has(source)) references.add(reference);
        }
        return { references, uncertain };
    }

    assertSoleAppClientForImageCleanup() {
        const controller = typeof navigator !== 'undefined' && navigator.serviceWorker?.controller;
        if (!controller || typeof MessageChannel === 'undefined') {
            return Promise.reject(new Error('他のタブを確認できません。アプリを再読み込みしてから画像回収を実行してください。'));
        }
        return new Promise((resolve, reject) => {
            const channel = new MessageChannel();
            let finished = false;
            const finish = error => {
                if (finished) return;
                finished = true;
                clearTimeout(timeout);
                channel.port1.close?.();
                error ? reject(error) : resolve();
            };
            const timeout = setTimeout(() => finish(new Error('他のタブを確認できなかったため、画像回収を中止しました。')), 4000);
            channel.port1.onmessage = event => {
                const answer = event.data || {};
                if (answer.type !== 'maintenance-image-gc-clients-v1'
                    || answer.sourceFound !== true || !Number.isInteger(answer.otherCount)
                    || answer.otherCount < 0) {
                    finish(new Error('他のタブを確認できなかったため、画像回収を中止しました。'));
                } else if (answer.otherCount > 0) {
                    finish(new Error('別のタブでアプリが開いています。他のタブを閉じてから画像回収を実行してください。'));
                } else {
                    finish();
                }
            };
            channel.port1.onmessageerror = () => finish(new Error('他のタブを確認できなかったため、画像回収を中止しました。'));
            try {
                controller.postMessage({ type: 'maintenance-image-gc-clients-v1' }, [channel.port2]);
            } catch (error) {
                finish(new Error(`他のタブを確認できませんでした（${error.message}）。`));
            }
        });
    }

    async cleanupUnusedImageBlobs({ dryRun = true } = {}) {
        this.assertStorageWritable();
        if (!this.db || !this.db.objectStoreNames?.contains?.(this.MEDIA_STORE_NAME)) {
            throw new Error('画像の別保存領域を開けませんでした。');
        }
        // The primary record and a new image Blob are saved in one transaction.
        // Finish pending edits before comparing their references with media keys.
        do {
            await this.waitForSaveQueueIdle();
        } while (this._saveQueueRunning || this._saveQueue.length);
        if (!dryRun) await this.assertSoleAppClientForImageCleanup();
        const protection = this.collectImageGcProtection();
        if (protection.uncertain) {
            throw new Error('保存候補の画像参照を確認できないため、画像の回収を中止しました。');
        }
        const now = Date.now();
        const result = {
            dryRun: !!dryRun,
            totalImages: 0,
            unreferencedImages: 0,
            eligibleImages: 0,
            eligibleBytes: 0,
            reclaimedImages: 0,
            reclaimedBytes: 0,
            gracePeriodDays: Math.round(this.IMAGE_GC_GRACE_PERIOD_MS / 86400000)
        };
        return new Promise((resolve, reject) => {
            let transaction;
            let requestError = null;
            const marker = this.DURABLE_IMAGE_REF_PREFIX.split('//')[0];
            const fail = error => {
                requestError ||= error || new Error('画像の参照確認に失敗しました。');
                try { transaction.abort(); } catch (_) {}
            };
            const inspect = value => {
                const seen = new WeakSet();
                const visit = node => {
                    if (typeof node === 'string') {
                        if (node.startsWith(this.DURABLE_IMAGE_REF_PREFIX)) protection.references.add(node);
                        else if (node.includes(marker)) {
                            throw new Error('保存済みデータに解析できない画像参照があります。');
                        }
                        return;
                    }
                    if (!node || typeof node !== 'object' || seen.has(node)) return;
                    seen.add(node);
                    Object.values(node).forEach(visit);
                };
                visit(value);
            };
            try {
                transaction = this.db.transaction([this.STORE_NAME, this.MEDIA_STORE_NAME], dryRun ? 'readonly' : 'readwrite');
                transaction.onerror = () => { requestError ||= transaction.error || new Error('画像の回収に失敗しました。'); };
                transaction.onabort = () => reject(requestError || transaction.error || new Error('画像の回収が中断されました。'));
                transaction.oncomplete = () => requestError ? reject(requestError) : resolve(result);
                const stateRequest = transaction.objectStore(this.STORE_NAME).openCursor();
                stateRequest.onerror = () => fail(stateRequest.error);
                stateRequest.onsuccess = () => {
                    const cursor = stateRequest.result;
                    if (cursor) {
                        try { inspect(cursor.value); }
                        catch (error) { fail(error); return; }
                        cursor.continue();
                        return;
                    }
                    const mediaRequest = transaction.objectStore(this.MEDIA_STORE_NAME).openCursor();
                    mediaRequest.onerror = () => fail(mediaRequest.error);
                    mediaRequest.onsuccess = () => {
                        const mediaCursor = mediaRequest.result;
                        if (!mediaCursor) return;
                        const key = String(mediaCursor.key || '');
                        if (key.startsWith(this.DURABLE_IMAGE_MEDIA_PREFIX)) {
                            result.totalImages++;
                            const reference = this.DURABLE_IMAGE_REF_PREFIX + key;
                            if (!protection.references.has(reference)) {
                                result.unreferencedImages++;
                                const entry = mediaCursor.value || {};
                                const updatedAt = Number(entry.updatedAt) || 0;
                                if (entry.blob instanceof Blob && updatedAt > 0
                                    && now - updatedAt >= this.IMAGE_GC_GRACE_PERIOD_MS) {
                                    const size = Math.max(0, Number(entry.size) || entry.blob.size || 0);
                                    result.eligibleImages++;
                                    result.eligibleBytes += size;
                                    if (!dryRun) {
                                        const deleteRequest = mediaCursor.delete();
                                        deleteRequest.onerror = () => fail(deleteRequest.error);
                                        deleteRequest.onsuccess = () => {
                                            result.reclaimedImages++;
                                            result.reclaimedBytes += size;
                                        };
                                    }
                                }
                            }
                        }
                        mediaCursor.continue();
                    };
                };
            } catch (error) {
                reject(error);
            }
        });
    }

    saveMediaFileHandle(id, handle) {
        if (!this.db || !id || !handle || handle.kind !== 'file') {
            return Promise.reject(new Error('PC動画のリンク情報を保存できません。'));
        }
        return this.runMediaWriteTransaction(mediaStore => mediaStore.put({
                handle,
                kind: 'file-handle',
                updatedAt: Date.now()
            }, String(id)), 'PC動画のリンク情報を保存できません。');
    }

    loadMediaFileHandle(id) {
        if (!this.db || !id) return Promise.resolve(null);
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction(this.MEDIA_STORE_NAME, 'readonly');
            const request = tx.objectStore(this.MEDIA_STORE_NAME).get(String(id));
            request.onsuccess = () => resolve(request.result?.handle || null);
            request.onerror = () => reject(request.error || new Error('PC動画のリンク情報を読み込めません。'));
        });
    }

    deleteMediaBlob(id) {
        if (this.recoveryFile) return Promise.reject(new Error('ファイル復旧中は音声・動画を削除できません。'));
        if (!this.db || !id) return Promise.resolve(false);
        return this.runMediaWriteTransaction(mediaStore => mediaStore.delete(String(id)), '動画を削除できませんでした。');
    }

    // --- Parts Master & Aliases ---
    static normalizePartText(value) {
        const text = String(value ?? '').replace(/　/g, ' ')
            .replace(/[\uFF61-\uFF9F]+/g, kana => kana.normalize('NFKC'));
        return MaintenanceStore.toHalfWidthLower(text);
    }

    static partIdentityKey(name, model) {
        return JSON.stringify([MaintenanceStore.normalizePartText(name), MaintenanceStore.normalizePartText(model)]);
    }

    static partCompanyKey(value) {
        return String(value ?? '').normalize('NFKC').toLowerCase().replace(/\s+/g, '')
            .replace(/^\(株\)|\(株\)$/g, '株式会社').replace(/^\(有\)|\(有\)$/g, '有限会社');
    }

    static partTradeName(key) {
        return key.replace(/^(?:株式会社|有限会社)|(?:株式会社|有限会社)$/g, '') || key;
    }

    // An omitted corporate suffix is safe only if it identifies one legal entity.
    static partCompanyResolver(names) {
        const forms = new Map();
        for (const name of names) {
            const key = MaintenanceStore.partCompanyKey(name), base = MaintenanceStore.partTradeName(key);
            if (base === key) continue;
            if (!forms.has(base)) forms.set(base, new Set());
            forms.get(base).add(key);
        }
        const resolve = name => {
            const key = MaintenanceStore.partCompanyKey(name), choices = forms.get(key);
            return choices?.size === 1 ? choices.values().next().value : key;
        };
        resolve.ambiguous = name => forms.get(MaintenanceStore.partCompanyKey(name))?.size > 1;
        return resolve;
    }

    static partSupplierMismatch(part, vendor, resolve) {
        const a = MaintenanceStore.partCompanyKey(part?.supplier), b = MaintenanceStore.partCompanyKey(vendor?.name);
        if (!b) return String(part?.supplierContactId ?? '') !== '';
        if (!a || a === b) return false;
        if (resolve) return resolve(a) !== resolve(b);
        // Accept an omitted legal form, but not two different full corporate names.
        return a !== MaintenanceStore.partTradeName(b) && b !== MaintenanceStore.partTradeName(a);
    }

    static orderContact(vendor) {
        return { contact: vendor?.contact || '', phone: vendor?.phone || vendor?.mobile || '',
            mobile: vendor?.mobile || '', email: vendor?.email || '', fax: vendor?.fax || '' };
    }

    static matchPartSearchFields({ name, model, master }, terms, supplier) {
        const contact = typeof supplier === 'object' ? supplier : null;
        const company = contact ? contact.name : supplier;
        const linked = MaintenanceStore.partSupplierMismatch(master, contact) ? null : contact;
        const aliases = Array.isArray(master?.seeds) ? master.seeds : [];
        const fields = Object.entries({
            部品名: name, 型番: model, メーカー: master?.manufacturer, 使用箇所: master?.useLocation,
            仕入先: [...new Set([master?.supplier, company].filter(Boolean))].join(' / '),
            担当者: linked?.contact, 電話: linked?.phone, 携帯: linked?.mobile, メール: linked?.email, FAX: linked?.fax,
            棚番: master?.shelf, 備考: master?.remarks,
            別名: aliases.map(seed => [seed?.name, seed?.model].filter(Boolean).join(' ')).join(' / ')
        }).filter(([, value]) => value).map(([label, value]) => ({ label, value, text: MaintenanceStore.normalizePartText(value) }));
        const matches = (field, term) => {
            if (field.text.includes(term)) return true;
            if (field.label === '仕入先') return MaintenanceStore.partCompanyKey(master?.supplier).includes(MaintenanceStore.partCompanyKey(term))
                || MaintenanceStore.partCompanyKey(company).includes(MaintenanceStore.partCompanyKey(term));
            if (!['電話', '携帯', 'FAX'].includes(field.label) || !/^[+\d().‐‑‒–—―ー-]+$/.test(term)) return false;
            const digits = term.replace(/\D/g, '');
            return digits && field.text.replace(/\D/g, '').includes(digits);
        };
        if (!terms.every(term => fields.some(field => matches(field, term)))) return null;
        return fields.filter(field => terms.some(term => matches(field, term)));
    }

    // This index lives for one render or calculation only. Exact physical cards take
    // precedence over normalized spellings and aliases, as in getPartMaster.
    // A blank price is unknown. Zero explicitly recorded on a report or price list is a valid price.
    static confirmedPrice(value) {
        if (typeof value === 'number') return Number.isFinite(value) && value >= 0 ? value : null;
        const raw = typeof value === 'string' ? value.trim() : '';
        return /^\d+(?:\.\d+)?$/.test(raw) && Number.isFinite(Number(raw)) ? Number(raw) : null;
    }

    static reportPartPrice(part, master) {
        if (part?.stockCondition === 'used') return 0;
        if (master?.price === 0 && master.priceRaw === '') return null;
        const price = MaintenanceStore.confirmedPrice(master?.price);
        if (price == null) return null;
        const factor = MaintenanceStore.partUnitFactor(part?.unit || '個', master.unit);
        if (factor == null) return null;
        const result = MaintenanceStore.scalePartMeasurement(price, factor);
        return Number.isFinite(result) ? result : null;
    }

    // Pre-existing reports lack a purchase price. Freeze only a compatible, known fallback.
    // Build the index lazily so departments with all prices set require no lookups.
    static historyPriceRecorder(department) {
        let index;
        return record => {
            if (!Array.isArray(record?.replacedParts)) return;
            for (const part of record.replacedParts) {
                if (!part?.name || (part.price != null && String(part.price).trim() !== '')) continue;
                if (part.stockCondition === 'used') { part.price = 0; continue; }
                index ??= MaintenanceStore.indexPartCards((department.partsMaster || []).filter(p => p?.name));
                const price = MaintenanceStore.reportPartPrice(part, index.lookup(part.name, part.model));
                if (price != null) part.price = price;
            }
        };
    }

    static indexPartCards(items, masterOf = item => item) {
        const exact = new Map(), normalized = new Map(), aliases = new Map(), duplicates = new Set();
        const key = (name, model) => JSON.stringify([name, model || '']);
        const identity = MaintenanceStore.partIdentityKey;
        for (const item of items) {
            const master = masterOf(item);
            const id = key(master.name, master.model);
            if (exact.has(id)) duplicates.add(id);
            else exact.set(id, item);
            const spelling = identity(master.name, master.model);
            if (!normalized.has(spelling)) normalized.set(spelling, item);
            for (const seed of master.seeds || []) {
                if (!seed?.name) continue;
                const alias = identity(seed.name, seed.model);
                if (!aliases.has(alias)) aliases.set(alias, []);
                aliases.get(alias).push(item);
            }
        }
        const lookup = (name, model) => {
            const match = exact.get(key(name, model));
            if (match || !name) return match;
            const id = identity(name, model);
            return normalized.get(id) || aliases.get(id)?.[0];
        };
        const aliasOwner = (id, except) => aliases.get(id)?.find(item => item !== except);
        return { exact, lookup, aliasOwner, duplicates, key };
    }

    getPartMaster(name, model, index) {
        if (index?.lookup) return index.lookup(name, model);
        if (!this.activeData.partsMaster) this.activeData.partsMaster = [];
        const masters = this.activeData.partsMaster;
        const exact = masters.find(m => m.name === name && (m.model || '') === (model || ''));
        if (exact || !name) return exact;
        const normalize = MaintenanceStore.normalizePartText;
        const partName = normalize(name), partModel = normalize(model);
        const matches = part => normalize(part.name) === partName && normalize(part.model) === partModel;
        return masters.find(matches) || masters.find(m => m.seeds?.some(matches));
    }

    getPartUsageMaster(name, model, index) {
        let master = this.getPartMaster(name, model, index);
        const seen = new Set();
        let lastReplacement;
        while (master && !seen.has(master)) {
            seen.add(master);
            const key = MaintenanceStore.partIdentityKey(master.name, master.model);
            const next = master.replacedBy ? this.getPartMaster(master.replacedBy.name, master.replacedBy.model, index)
                : index ? index.aliasOwner(key, master) : this.activeData.partsMaster.find(m => m !== master && m.seeds?.some(seed =>
                    seed?.name && MaintenanceStore.partIdentityKey(seed.name, seed.model) === key));
            if (!next) break;
            if (master.replacedBy) lastReplacement = next;
            if (seen.has(next)) return lastReplacement || master;
            master = next;
        }
        return master;
    }

    // Existing cards, ledger entries and maintenance reports always refer to unused stock.
    static partStockField(condition = 'unused') {
        if (condition === 'used') return 'usedStock';
        if (condition === 'unused') return 'stock';
        throw Error('未使用または中古を指定してください。');
    }

    static stockConditionOf(item) {
        return item?.stockCondition ?? 'unused';
    }

    static partStockBalance(master, condition = 'unused') {
        return MaintenanceStore.inventoryNumber(master?.[MaintenanceStore.partStockField(condition)] ?? 0, condition === 'unused');
    }

    getPartStockMovements(name, model, stockCondition) {
        if (!Array.isArray(this.activeData.partStockMovements)) this.activeData.partStockMovements = [];
        const master = this.getPartMaster(name, model);
        const identities = new Set([MaintenanceStore.partIdentityKey(master?.name ?? name, master?.model ?? model)]);
        for (const seed of master?.seeds || []) {
            if (seed?.name) identities.add(MaintenanceStore.partIdentityKey(seed.name, seed.model));
        }
        const matchesBySpelling = new Map();
        return this.activeData.partStockMovements
            .filter(item => {
                if (item.detachedPart || (stockCondition && MaintenanceStore.stockConditionOf(item) !== stockCondition)) return false;
                const spelling = JSON.stringify([item.partName, item.partModel || '']);
                if (!matchesBySpelling.has(spelling)) {
                    const matches = identities.has(MaintenanceStore.partIdentityKey(item.partName, item.partModel))
                        && (!master || this.getPartMaster(item.partName, item.partModel) === master);
                    matchesBySpelling.set(spelling, matches);
                }
                return matchesBySpelling.get(spelling);
            })
            .sort((left, right) => String(right.occurredAt || right.date || '').localeCompare(String(left.occurredAt || left.date || '')));
    }

    static isHistoryUsageMovement(record, move, includeDetached = false) {
        if ((!includeDetached && move.detachedPart) || String(move.sourceId) !== String(record.id)) return false;
        if (move.source !== 'maintenance' && move.source !== 'maintenance-edit') return false;
        if (!record.importBatchId) return !move.importBatchId;
        // A CSV addition records historical use without issuing stock. Only later edits can change its balance.
        if (move.source !== 'maintenance-edit') return false;
        if (move.importBatchId) return move.importBatchId === record.importBatchId;
        if (record.stockTracking === 'import-batch') return false;
        // Earlier imports and their untagged edits used the same history ID across reimports.
        return !(record.createdAt && move.occurredAt && new Date(move.occurredAt) < new Date(record.createdAt));
    }

    // An old maintenance report can remain on file after its physical stock card has been deleted.
    // A later report edit, CSV undo or deletion must not transfer stock to a namesake.
    static detachedStockKeys(record, department) {
        const keys = new Set(record.detachedStockParts || []);
        for (const move of department.partStockMovements || []) {
            if (move.detachedPart && MaintenanceStore.isHistoryUsageMovement(record, move, true)) {
                keys.add(MaintenanceStore.partIdentityKey(move.partName, move.partModel));
            }
        }
        return keys;
    }

    static partStockMovementDay(movement) {
        if (movement.date) return String(movement.date).slice(0, 10);
        if (!movement.occurredAt) return '';
        if (/^\d{4}-\d{2}-\d{2}$/.test(movement.occurredAt)) return movement.occurredAt;
        const at = new Date(movement.occurredAt);
        return Number.isFinite(at.getTime()) ? MaintenanceStore.toLocalDateString(at) : '';
    }

    static partStockMovementKind(move) {
        if (move.source === 'quick-stock' && move.voidedBy) return 'adjustment';
        if (move.kind === 'transfer' || move.kind === 'adjustment') return move.kind;
        if (move.source === 'alias-balance') return 'adjustment';
        if (move.source === 'substitute') return 'transfer';
        if (move.source === 'alias-merge' || move.source === 'alias-restore') {
            return String(move.reason).includes('（二重登録分の調整）') ? 'adjustment' : 'transfer';
        }
        return 'physical';
    }

    static partStockMovementDelta(move) {
        // Older entries may store the direction and the unsigned quantity alone.
        if (move.delta != null) return MaintenanceStore.inventoryNumber(move.delta, true);
        if (move.type !== 'in' && move.type !== 'out') return null;
        const quantity = MaintenanceStore.inventoryNumber(move.quantity);
        return quantity == null ? null : (move.type === 'out' ? -quantity : quantity);
    }

    static partStockTotalsForDay(movements, day, cardUnit, stockCondition = 'unused') {
        const totals = new Map([[cardUnit, { unit: cardUnit, in: 0, out: 0 }]]);
        for (const move of movements) {
            if (MaintenanceStore.stockConditionOf(move) !== stockCondition || MaintenanceStore.partStockMovementDay(move) !== day) continue;
            const kind = MaintenanceStore.partStockMovementKind(move);
            if (kind === 'adjustment') continue;
            const delta = move.source === 'part-order' ? MaintenanceStore.receiptQuantity(move)
                : MaintenanceStore.partStockMovementDelta(move);
            if (!Number.isFinite(delta) || !delta) continue;
            const amount = Math.abs(delta);
            const sourceUnit = move.unit || cardUnit;
            const factor = MaintenanceStore.partUnitFactor(sourceUnit, cardUnit);
            const unit = factor === null ? sourceUnit : cardUnit;
            if (!totals.has(unit)) totals.set(unit, { unit, in: 0, out: 0 });
            const total = totals.get(unit);
            const inbound = delta > 0;
            const type = kind === 'transfer' ? (inbound ? 'transferIn' : 'transferOut') : (inbound ? 'in' : 'out');
            total[type] = MaintenanceStore.addStockQuantities(total[type] || 0, MaintenanceStore.scalePartMeasurement(amount, factor ?? 1));
        }
        return [...totals.values()];
    }

    recordPartStockMovement(master, delta, before, after, options = {}) {
        const amount = Math.abs(Number(delta) || 0);
        const repair = options.kind === 'adjustment' && options.source === 'stock-repair' && delta == null;
        const countOnly = repair || (!amount && options.kind === 'adjustment'
            && ['stocktake', 'inventory-reversal'].includes(options.source) && delta === 0);
        if (!master || !Number.isFinite(amount) || (!amount && !countOnly)) return null;
        if (!Array.isArray(this.activeData.partStockMovements)) this.activeData.partStockMovements = [];
        const occurredAt = options.occurredAt || new Date().toISOString();
        const used = MaintenanceStore.partStockField(options.stockCondition) === 'usedStock';
        if (used && options.source === 'part-order') throw Error('発注分の入荷は未使用の在庫に記録してください。');
        const movement = {
            id: `stock-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
            partName: master.name || '',
            ...(used && { stockCondition: 'used' }),
            partModel: master.model || '',
            type: countOnly ? 'count' : Number(delta) > 0 ? 'in' : 'out',
            quantity: repair ? null : amount,
            delta: repair ? null : Number(delta),
            before: repair ? null : Number(before) || 0,
            after: Number(after) || 0,
            unit: options.unit || master.unit || '個',
            reason: String(options.reason || (Number(delta) > 0 ? '入庫' : '出庫')).slice(0, 100),
            source: String(options.source || 'manual'),
            ...(options.kind ? { kind: options.kind } : {}),
            sourceId: String(options.sourceId ?? ''),
            date: MaintenanceStore.partStockMovementDay({ date: options.date, occurredAt }),
            occurredAt
        };
        if (movement.source === 'maintenance-edit') {
            const owner = this.activeData.history?.find(record => String(record.id) === movement.sourceId);
            if (owner?.importBatchId) movement.importBatchId = owner.importBatchId;
        }
        this.activeData.partStockMovements.push(movement);
        return movement;
    }

    applyAliasStockMovement(target, alias, mode, restoring, sourceId) {
        for (const stockCondition of ['unused', 'used']) {
            const field = MaintenanceStore.partStockField(stockCondition);
            const quantity = MaintenanceStore.partStockBalance(alias, stockCondition);
            if (quantity == null) throw Error('別名カードの在庫を確認してください。');
            if (!quantity) continue;
            const now = new Date();
            const options = { stockCondition, source: restoring ? 'alias-restore' : 'alias-merge', kind: mode === 'sum' ? 'transfer' : 'adjustment',
                sourceId, date: MaintenanceStore.toLocalDateString(now), occurredAt: now.toISOString() };
            const action = restoring ? '名寄せの取消' : '名寄せ';
            const delta = restoring ? -quantity : quantity;
            if (mode === 'sum') {
                const before = MaintenanceStore.partStockBalance(target, stockCondition);
                if (before == null) throw Error('正式カードの在庫を確認してください。');
                target[field] = MaintenanceStore.addStockQuantities(before, delta);
                this.recordPartStockMovement(target, delta, before, target[field], { ...options, reason: `${action}（${alias.name} の在庫を移動）` });
            }
            const reason = mode === 'sum' ? '正式カードとの在庫移動' : '二重登録分の調整';
            this.recordPartStockMovement(alias, -delta, restoring ? 0 : quantity, restoring ? quantity : 0, { ...options, reason: `${action}（${reason}）` });
        }
    }

    mergePartAliasCards(name, model, choices) {
        const target = this.getPartMaster(name, model);
        const masters = this.activeData.partsMaster;
        const keyOf = part => MaintenanceStore.partIdentityKey(part.name, part.model);
        const seeds = new Set((target.seeds || []).map(keyOf));
        const sourceId = this.generateId();
        const detail = { canonical: { name: target.name, model: target.model }, deletedParts: [], stockModes: [], inheritedAliases: [] };
        const reconcile = part => {
            for (const stockCondition of ['unused', 'used']) {
                const balance = this.getPartStockMovements(part.name, part.model, stockCondition).reduce((sum, move) =>
                    MaintenanceStore.addStockQuantities(sum, MaintenanceStore.stockQuantity(part, MaintenanceStore.partStockMovementDelta(move) ?? 0, move.unit)), 0);
                const stock = MaintenanceStore.partStockBalance(part, stockCondition);
                if (stock == null) throw Error('名寄せするカードの在庫を確認してください。');
                this.recordPartStockMovement(part, MaintenanceStore.addStockQuantities(stock, -balance), balance, stock, {
                    stockCondition, source: 'alias-balance', kind: 'adjustment', sourceId, date: MaintenanceStore.toLocalDateString(), reason: '名寄せ前の帳簿残高を登録'
                });
            }
        };
        reconcile(target);
        for (const choice of choices) {
            // Match the exact physical card selected, even when several older spellings coexist.
            const alias = masters.find(part => part.name === choice.name && (part.model || '') === (choice.model || ''));
            if (!alias || alias === target || !seeds.has(keyOf(alias)) || !['sum', 'duplicate'].includes(choice.mode)
                || Number(alias.stock || 0) !== choice.stock || MaintenanceStore.partStockBalance(alias, 'used') !== (choice.usedStock ?? 0)
                || (alias.unit || '個') !== choice.unit) {
                throw new Error('名寄せ元の在庫が変わりました。部品カードを開き直して残数を確認してください。');
            }
            if ((alias.unit || '個') !== (target.unit || '個')) throw new Error('名寄せするカードの管理単位をそろえてください。');
            this.assertNoPendingPartOrders(alias.name, alias.model);
            reconcile(alias);
            this.applyAliasStockMovement(target, alias, choice.mode, false, sourceId);
            if (target.replacedBy && this.getPartMaster(target.replacedBy.name, target.replacedBy.model) === alias) {
                detail.previousReplacement ??= target.replacedBy;
                if (alias.replacedBy) target.replacedBy = { ...alias.replacedBy };
                else delete target.replacedBy;
                detail.mergedReplacement = target.replacedBy || null;
            }
            detail.deletedParts.push(alias);
            detail.stockModes.push(choice.mode);
            for (const seed of alias.seeds || []) {
                if (seeds.has(keyOf(seed)) || keyOf(seed) === keyOf(target)) continue;
                seeds.add(keyOf(seed));
                target.seeds.push({ ...seed });
                detail.inheritedAliases.push({ ...seed });
            }
            masters.splice(masters.indexOf(alias), 1);
        }
        return detail;
    }

    getPartAliasRestorePlan(detail) {
        const plan = this.partAliasAllocation(detail, 'unused');
        if (detail.deletedParts.some((part, i) => detail.stockModes?.[i] === 'sum' && part.usedStock)) {
            plan.used = this.partAliasAllocation(detail, 'used');
            plan.needsAllocation ||= plan.used.needsAllocation;
        }
        return plan;
    }

    partAliasAllocation(detail, stockCondition) {
        const canonical = detail.canonical;
        const target = this.activeData.partsMaster.find(part => part.name === canonical?.name && (part.model || '') === (canonical?.model || ''));
        const stock = MaintenanceStore.partStockBalance(target, stockCondition);
        const parts = [];
        let remaining = stock;
        for (const [index, part] of detail.deletedParts.entries()) {
            if (detail.stockModes?.[index] !== 'sum') continue;
            if (!target || (target.unit || '個') !== (part.unit || '個') || !Number.isFinite(stock) || stock < 0) {
                throw new Error('正式カードの現在庫と管理単位を確認してください。');
            }
            const original = MaintenanceStore.partStockBalance(part, stockCondition);
            if (!Number.isFinite(original)) throw new Error('統合時の在庫数を確認してください。');
            const maximum = Math.max(0, original);
            const quantity = Math.min(maximum, remaining);
            parts.push({ index, part, original, maximum, quantity });
            remaining = MaintenanceStore.addStockQuantities(remaining, -quantity);
        }
        return { target, stock, parts, needsAllocation: parts.some(item => item.quantity !== item.original) };
    }

    partAliasQuantities({ stock, parts, needsAllocation }, allocation) {
        if (needsAllocation && !allocation) throw new Error('現在庫の範囲で復元する数量を指定してください。');
        if (allocation && (allocation.stock !== stock || !Array.isArray(allocation.quantities) || allocation.quantities.length !== parts.length)) {
            throw new Error('復元対象または現在庫が変わりました。振り分けを確認してください。');
        }
        const quantities = new Map();
        let total = 0;
        for (const [position, item] of parts.entries()) {
            const qty = allocation ? allocation.quantities[position] : item.quantity;
            if (!Number.isFinite(qty) || qty < 0 || qty > item.maximum) {
                throw new Error('復元数量は統合時の数量の範囲で指定してください。');
            }
            if (MaintenanceStore.stockInputStep(item.part.unit) !== 'any' && Number(qty.toFixed(3)) !== qty) {
                throw new Error('復元数量は小数第3位までで指定してください。');
            }
            quantities.set(item.index, qty);
            total = MaintenanceStore.addStockQuantities(total, qty);
        }
        if (parts.length && total > stock) throw new Error('復元数量の合計が現在庫を超えています。');
        return quantities;
    }

    restorePartAliasCards(detail, allocation = null) {
        const plan = this.getPartAliasRestorePlan(detail);
        const { target } = plan;
        const quantities = this.partAliasQuantities(plan, allocation);
        if (plan.used && allocation && !allocation.used) throw Error('中古の復元数量を確認してください。');
        const usedQuantities = plan.used && this.partAliasQuantities(plan.used, allocation?.used);
        const masters = this.activeData.partsMaster;
        const same = (a, b) => a.name === b.name && (a.model || '') === (b.model || '');
        const sourceId = this.generateId();
        let restored = 0;
        for (const [index, alias] of detail.deletedParts.entries()) {
            const mode = detail.stockModes?.[index];
            if (masters.some(part => same(part, alias))) {
                if (mode) throw new Error('同じ部品カードが既に存在します。在庫を確認してください。');
                continue;
            }
            const restoredPart = this.cloneStoredData(alias);
            if (quantities.has(index)) restoredPart.stock = quantities.get(index);
            if (usedQuantities?.has(index)) restoredPart.usedStock = usedQuantities.get(index);
            if (mode) {
                if (!target || (target.unit || '個') !== (alias.unit || '個')) throw new Error('正式カードの在庫と管理単位を確認してください。');
                this.applyAliasStockMovement(target, restoredPart, mode, true, sourceId);
            }
            masters.push(restoredPart);
            restored++;
        }
        if (target && detail.inheritedAliases?.length) {
            target.seeds = (target.seeds || []).filter(seed => !detail.inheritedAliases.some(added => same(added, seed)));
        }
        if (target && detail.previousReplacement && ((!target.replacedBy && !detail.mergedReplacement)
            || (target.replacedBy && detail.mergedReplacement && same(target.replacedBy, detail.mergedReplacement)))) {
            target.replacedBy = { ...detail.previousReplacement };
        }
        return restored;
    }

    getPartSubstituteTargetError(name, model) {
        if (!name || !model || !this.isPartRetired(name, model)) return '';
        const target = this.getPartMaster(name, model);
        if (target) return `「${target.name} [${target.model}]」はアーカイブ済みです。管理画面で部品を復元してから型番を切り替えてください。`;
        return `「${name} [${model}]」は削除済みです。使用する部品カードを登録してから型番を切り替えてください。`;
    }

    setPartSubstitute(name, model, updates, transferQuantity = 0) {
        const source = this.getPartMaster(name, model) || { name, model, stock: 0, unit: '個' };
        const newName = String(updates.name || '').trim();
        const newModel = String(updates.model || '').trim();
        if (!newName || !newModel) throw new Error('新しい部品名と型番を入力してください。');
        const targetError = this.getPartSubstituteTargetError(newName, newModel);
        if (targetError) throw new Error(targetError);
        let target = this.getPartMaster(newName, newModel);
        if (target === source || (MaintenanceStore.toHalfWidthLower(newName) === MaintenanceStore.toHalfWidthLower(String(source.name || ''))
            && MaintenanceStore.toHalfWidthLower(newModel) === MaintenanceStore.toHalfWidthLower(String(source.model || '')))) {
            throw new Error('新しい型番には旧型番と異なる部品を指定してください。');
        }
        const seen = new Set();
        let successor = target;
        while (successor) {
            if (successor === source || seen.has(successor)) throw new Error('代替品の指定が循環しています。型番を確認してください。');
            seen.add(successor);
            const link = successor.replacedBy;
            successor = link && this.getPartMaster(link.name, link.model);
        }
        const unit = source.unit || '個';
        const transfers = [];
        for (const stockCondition of ['unused', 'used']) {
            const field = MaintenanceStore.partStockField(stockCondition);
            const amount = Number(stockCondition === 'used' ? updates.transferUsedQuantity ?? 0 : transferQuantity);
            const before = MaintenanceStore.partStockBalance(source, stockCondition);
            const targetBefore = MaintenanceStore.partStockBalance(target, stockCondition);
            if (!Number.isFinite(amount) || amount < 0 || before == null || amount > Math.max(0, before)) {
                throw new Error('移す数量は旧型番の在庫の範囲で入力してください。');
            }
            if (MaintenanceStore.stockInputStep(unit) !== 'any' && Number(amount.toFixed(3)) !== amount) {
                throw new Error('移す数量は小数第3位までで入力してください。');
            }
            if (targetBefore == null) throw new Error('新型番の在庫数を確認してください。');
            if (!amount) continue;
            if (target && (target.unit || '個') !== unit) throw new Error('在庫を移すには、新旧の管理単位をそろえてください。');
            transfers.push({ stockCondition, field, before, targetBefore, amount });
        }
        if (updates.price != null && (!Number.isFinite(updates.price) || updates.price < 0)) throw new Error('単価は0以上の数値で入力してください。');

        const masters = this.activeData.partsMaster;
        if (!masters.includes(source)) masters.push(source);
        if (!target) {
            target = {
                name: newName, model: newModel, unit, stock: 0, minStock: source.minStock ?? 0,
                ...(source.targetStock != null && { targetStock: source.targetStock }),
                shelf: source.shelf || '', supplier: source.supplier || '', remarks: source.remarks || '',
                ...(source.supplierContactId != null && { supplierContactId: source.supplierContactId }),
                ...(source.manufacturer && { manufacturer: source.manufacturer }),
                ...(source.useLocation && { useLocation: source.useLocation }),
                price: source.price ?? null, priceRaw: source.priceRaw ?? ''
            };
            masters.push(target);
            this.clearPartDeletion(target);
        }
        if (updates.price != null) {
            target.price = updates.price;
            target.priceRaw = String(updates.price);
        }
        const keepSourceAlert = updates.keepSourceAlert ?? source.replacedBy?.keepSourceAlert;
        source.replacedBy = { name: target.name, model: target.model, ...(keepSourceAlert ? { keepSourceAlert: true } : {}) };
        const now = new Date();
        const movement = { source: 'substitute', kind: 'transfer', sourceId: this.generateId(), date: MaintenanceStore.toLocalDateString(now), occurredAt: now.toISOString() };
        for (const { stockCondition, field, before, targetBefore, amount } of transfers) {
            source[field] = MaintenanceStore.addStockQuantities(before, -amount);
            target[field] = MaintenanceStore.addStockQuantities(targetBefore, amount);
            this.recordPartStockMovement(source, -amount, before, source[field], { ...movement, stockCondition, reason: `型番切替（${target.name} [${target.model}] へ）` });
            this.recordPartStockMovement(target, amount, targetBefore, target[field], { ...movement, stockCondition, reason: `型番切替（${source.name} [${source.model}] から）` });
        }
    }

    getRecordedPartUnits(name, model, master = this.getPartMaster(name, model)) {
        const units = new Set();
        if (!name) return units;
        const key = MaintenanceStore.partIdentityKey(name, model);
        const matches = (otherName, otherModel) => master ? this.getPartMaster(otherName, otherModel) === master
            : MaintenanceStore.partIdentityKey(otherName, otherModel) === key;
        for (const move of this.activeData.partStockMovements || []) {
            if (!move.detachedPart && matches(move.partName, move.partModel)) units.add(move.unit || '個');
        }
        for (const record of this.activeData.history || []) {
            for (const part of record.replacedParts || []) {
                if (record.detachedStockParts?.includes(MaintenanceStore.partIdentityKey(part.name, part.model))) continue;
                if (matches(part.name, part.model)) units.add(part.unit || '個');
            }
        }
        return units;
    }

    getPartMasterUnitError(name, model, unit) {
        if (!name || !unit) return '';
        const master = this.getPartMaster(name, model);
        const incompatible = oldUnit => MaintenanceStore.partUnitFactor(oldUnit, unit) === null;
        if (master && !incompatible(master.unit)) return '';
        if (master && this.getOpenPartOrders(master.name, master.model).length) return '未入荷の発注があるため、管理単位を変更できません。';
        const units = this.getRecordedPartUnits(name, model, master);
        const inUse = master ? !!(Number(master.stock) || Number(master.usedStock) || units.size) : [...units].some(incompatible);
        return inUse
            ? `部品「${name}」には在庫または入出庫・使用履歴があります。「${unit}」には換算できないため、管理単位を変更できません。` : '';
    }

    static partMasterInGrams(master) {
        if (!master || MaintenanceStore.partUnitFactor(master.unit, 'g') !== 1000) return master;
        const converted = { ...master };
        MaintenanceStore.normalizeDepartmentUnits({ partsMaster: [converted] });
        return converted;
    }

    updatePartMaster(name, model, updates, isSubstitute = false, transferQuantity = 0) {
        if (!this.activeData.partsMaster) this.activeData.partsMaster = [];
        if (isSubstitute) {
            this.setPartSubstitute(name, model, updates, transferQuantity);
        } else {
            // Normal update (price, supplier, stock, minStock etc)
            updates = { ...MaintenanceStore.partMasterInGrams(updates) };
            for (const field of ['stock', 'usedStock', 'minStock']) {
                if (updates[field] === undefined) continue;
                updates[field] = MaintenanceStore.inventoryNumber(updates[field], field !== 'usedStock');
                if (updates[field] == null) throw Error('「' + name + (field === 'usedStock' ? '」の中古在庫数は0以上の数値で入力してください。' : '」の現在庫・下限数を確認してください。'));
            }
            const unitError = this.getPartMasterUnitError(name, model, updates.unit);
            if (unitError) throw new Error(unitError);
            const target = this.getPartMaster(name, model);
            const goal = updates.targetStock === undefined ? target?.targetStock : updates.targetStock;
            if (goal != null && !(Number.isSafeInteger(Number(goal)) && Number(goal) > Math.max(0, Number(updates.minStock ?? target?.minStock) || 0))) {
                throw Error('「' + name + '」の補充目標は発注アラート閾値を超える正の整数にするか、空欄にしてください。');
            }
            if (target) {
                const idx = this.activeData.partsMaster.indexOf(target);
                const current = updates.unit && MaintenanceStore.partUnitFactor(updates.unit, 'g') === 1
                    ? MaintenanceStore.partMasterInGrams(target) : target;
                const beforeStock = MaintenanceStore.inventoryNumber(current.stock ?? 0, true);
                if (beforeStock == null && updates.stock !== undefined) throw Error('「' + name + '」の現在庫が数値ではありません。元の登録内容を確認してください。');
                const afterStock = updates.stock ?? beforeStock ?? current.stock;
                const beforeUsed = MaintenanceStore.partStockBalance(current, 'used');
                if (beforeUsed == null && updates.usedStock !== undefined) throw Error('「' + name + '」の中古在庫数を確認してください。');
                if (updates.price !== undefined || updates.priceRaw !== undefined || updates.unit && current.unit !== updates.unit) {
                    // A bulk Excel update can touch thousands of cards. Record the old rates once per batch.
                    if (!this._atomicSaveBatch?.pricedDepartments?.has(this.activeData)) {
                        (this.activeData.history || []).forEach(MaintenanceStore.historyPriceRecorder(this.activeData));
                        if (this._atomicSaveBatch) (this._atomicSaveBatch.pricedDepartments ??= new Set()).add(this.activeData);
                    }
                }
                this.activeData.partsMaster[idx] = {
                    ...current,
                    ...updates,
                    stock: afterStock,
                    minStock: updates.minStock ?? current.minStock,
                    unit: updates.unit || current.unit || '個'
                };
                if (updates.usedStock !== undefined && updates.usedStock !== beforeUsed) {
                    const delta = MaintenanceStore.addStockQuantities(updates.usedStock, -beforeUsed);
                    this.recordPartStockMovement(this.activeData.partsMaster[idx], delta, beforeUsed, updates.usedStock, {
                        source: 'manual', stockCondition: 'used', reason: delta > 0 ? '中古在庫を直接変更（入庫）' : '中古在庫を直接変更（出庫）'
                    });
                }
                const stockDelta = MaintenanceStore.addStockQuantities(afterStock, -beforeStock);
                if (updates.stock !== undefined && stockDelta) {
                    this.recordPartStockMovement(this.activeData.partsMaster[idx], stockDelta, beforeStock, afterStock, {
                        source: 'manual',
                        reason: stockDelta > 0 ? '在庫を直接変更（入庫）' : '在庫を直接変更（出庫）'
                    });
                }
            } else {
                const created = { 
                    name, model, 
                    ...updates,
                    stock: updates.stock ?? 0,
                    minStock: updates.minStock ?? 0,
                    unit: updates.unit || '個'
                };
                this.activeData.partsMaster.push(created);
                this.clearPartDeletion(created);
                if (created.usedStock) {
                    this.recordPartStockMovement(created, created.usedStock, 0, created.usedStock, {
                        source: 'manual', stockCondition: 'used', reason: '中古の初期在庫登録（入庫）'
                    });
                }
                if (created.stock) {
                    this.recordPartStockMovement(created, created.stock, 0, created.stock, {
                        source: 'manual',
                        reason: created.stock > 0 ? '初期在庫登録（入庫）' : '初期在庫登録（出庫）'
                    });
                }
            }
        }
        this.save();
    }

    repairPartBalance(name, model, original, actual, stockCondition = 'unused') {
        const field = MaintenanceStore.partStockField(stockCondition);
        const master = this.getPartMaster(name, model);
        if (!master || master[field] !== original || MaintenanceStore.inventoryNumber(original, stockCondition !== 'used') != null
            || MaintenanceStore.inventoryNumber(actual) == null) {
            throw Error('「' + name + '」の在庫が変わったか、現在庫が不正です。最新の在庫を確認してください。');
        }
        const corrected = MaintenanceStore.inventoryNumber(actual);
        this.recordPartStockMovement(master, null, null, corrected, {
            source: 'stock-repair', kind: 'adjustment', stockCondition,
            reason: '在庫数の修正（変更前 ' + (String(original).trim() || '空欄') + '）'
        });
        master[field] = corrected;
    }

    static normalizedPartUnit(unit) {
        const value = String(unit || '個').normalize('NFKC').trim().toLowerCase();
        if (['個', 'コ', 'pcs'].includes(value) || /^個\s*\(pcs\)$/.test(value)) return '個';
        if (value === 'グラム' || /^g\s*\(グラム\)$/.test(value)) return 'g';
        if (value === 'キログラム' || /^kg\s*\(キログラム\)$/.test(value)) return 'kg';
        return value;
    }

    static partUnitFactor(from, to) {
        const source = MaintenanceStore.normalizedPartUnit(from), target = MaintenanceStore.normalizedPartUnit(to);
        if (source === target) return 1;
        if (source === 'kg' && target === 'g') return 1000;
        if (source === 'g' && target === 'kg') return 0.001;
        return null;
    }

    static stockInputStep(unit) {
        return MaintenanceStore.partUnitFactor(unit, 'g') === null ? '0.001' : 'any';
    }

    static scalePartMeasurement(value, factor) {
        if (factor === 1) return value;
        // The only unit conversions are between g and kg. Shift the decimal point before converting to a Number.
        const [digits, exponent = 0] = String(value).split('e');
        return Number(`${digits}e${Number(exponent) + (factor === 1000 ? 3 : -3)}`);
    }

    static addStockQuantities(left, right) {
        const sum = left + right;
        if (!left || !right || !Number.isFinite(sum) || (Number.isInteger(left) && Number.isInteger(right))) return sum;
        // Round only binary addition noise, at the finest decimal place supplied by either operand.
        const decimalPlaces = value => {
            const [digits, exponent = 0] = String(value).split('e');
            return (digits.split('.')[1]?.length || 0) - Number(exponent);
        };
        const places = Math.max(0, decimalPlaces(left), decimalPlaces(right));
        return places <= 100 ? Number(sum.toFixed(places)) : sum;
    }

    static stockQuantity(master, quantity, unit = master.unit) {
        const factor = MaintenanceStore.partUnitFactor(unit, master.unit);
        if (factor === null) {
            throw new Error(`部品「${master.name}」の在庫単位は「${master.unit || '個'}」です。「${unit || '個'}」は換算できません。使用単位を訂正してください。`);
        }
        return MaintenanceStore.scalePartMeasurement(quantity, factor);
    }

    adjustStock(name, model, delta, options = {}) {
        const master = this.getPartMaster(name, model);
        if (options.stockCondition === 'used' && !master && delta) throw Error('「' + name + '」を部品管理に登録して中古在庫を確認してください。');
        if (master) {
            const idx = this.activeData.partsMaster.indexOf(master);
            const field = MaintenanceStore.partStockField(options.stockCondition);
            const currentStock = MaintenanceStore.partStockBalance(master, options.stockCondition);
            const quantity = MaintenanceStore.inventoryNumber(delta, true);
            if (currentStock == null || quantity == null) throw Error('「' + name + '」の現在庫と増減数を確認してください。');
            const safeDelta = MaintenanceStore.stockQuantity(master, quantity, options.unit);
            const result = MaintenanceStore.addStockQuantities(currentStock, safeDelta);
            if (MaintenanceStore.inventoryNumber(result, true) == null || (quantity && result === currentStock)) {
                throw Error('「' + name + '」の在庫数を正確に記録できません。数量を確認してください。');
            }
            if (options.stockCondition === 'used' && result < 0 && safeDelta < 0) {
                throw Error('「' + name + '」の中古在庫が不足しています。中古の残数は ' + currentStock + (master.unit || '個') + ' です。');
            }
            this.activeData.partsMaster[idx][field] = result;
            if (safeDelta) {
                this.recordPartStockMovement(this.activeData.partsMaster[idx], safeDelta, currentStock, result, { ...options, unit: master.unit || options.unit });
            }
            this.save();
            return true;
        }
        return false;
    }

    partReorderReplacement(part, retired) {
        const link = part?.replacedBy;
        if (!link?.name || link.keepSourceAlert) return null;
        const target = this.getPartMaster(link.name, link.model);
        if (!target || target === part || (retired || this.getRetiredPartFilter())(target.name, target.model)) return null;
        return link;
    }

    partOrderSuccessor(part) {
        const retired = this.getRetiredPartFilter(), visited = new Set([part]);
        let current = part;
        while (current?.replacedBy?.name) {
            const next = this.getPartMaster(current.replacedBy.name, current.replacedBy.model);
            if (!next || retired(next.name, next.model)) break;
            if (visited.has(next)) return null;
            visited.add(next);
            current = next;
        }
        return current !== part ? current : null;
    }

    isPartLowStock(part, retired) {
        const min = MaintenanceStore.inventoryNumber(part?.minStock);
        const stock = MaintenanceStore.inventoryNumber(part?.stock ?? 0, true);
        return min > 0 && stock != null && stock <= min && !this.partReorderReplacement(part, retired);
    }

    getLowStockParts() {
        const retired = this.getRetiredPartFilter();
        const remainingRatio = part => Math.max(0, Number(part.stock) || 0) / Number(part.minStock);
        return (this.activeData.partsMaster || [])
            .filter(part => !retired(part.name, part.model) && this.isPartLowStock(part, retired))
            .sort((a, b) => remainingRatio(a) - remainingRatio(b));
    }


    static orderCount(value) {
        if (typeof value === 'string') {
            const text = value.normalize('NFKC').trim();
            if (!/^(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.0+)?$/.test(text)) return NaN;
            value = Number(text.replace(/,/g, ''));
        }
        return Number.isSafeInteger(value) && value >= 0 ? value : NaN;
    }

    static quotationNumber(value) {
        if (value == null) return '';
        if (typeof value !== 'string' || /[\x00-\x1f\x7f]/.test(value) || value.trim().length > 64) {
            throw Error('見積番号は64文字以内の1行で入力してください。');
        }
        return value.trim();
    }

    static checkedQuoteAnswer(source) {
        if (!source || typeof source.id !== 'string' || !/^qr-[a-zA-Z0-9_-]{1,80}$/.test(source.id) ||
            !source.stockCardId || typeof source.stockCardId !== 'string') throw Error('見積回答と部品の組み合わせを確認してください。');
        const {id, stockCardId, quantity, dueDate} = source;
        if (!Number.isSafeInteger(quantity) || quantity <= 0) throw Error('数量は1以上の整数で入力してください。');
        if (dueDate !== '' && !MaintenanceStore.validOrderDay(dueDate)) throw Error('回答納期を確認してください。');
        const validUntil = source.validUntil ?? '';
        if (validUntil !== '' && !MaintenanceStore.validOrderDay(validUntil)) throw Error('見積有効期限を確認してください。');
        const quotationNumber = MaintenanceStore.quotationNumber(source.quotationNumber);
        const unitPrice = MaintenanceStore.orderPricing(source.unitPrice,quantity)?.orderUnitPrice ?? null;
        if (!quotationNumber && unitPrice == null && !dueDate && !validUntil)
            throw Error('単価・回答納期・見積番号・見積有効期限のいずれかを入力してください。');
        return {id, stockCardId, quantity, dueDate, quotationNumber, unitPrice, ...(validUntil ? {validUntil} : {})};
    }

    // The purchasing system may use one reference for several parts. Only id links receipts.
    static partSystemOrderNumber(value) {
        if (value == null) return '';
        if (Number.isSafeInteger(value) && value >= 0) return String(value);
        if (typeof value !== 'string' || /[\x00-\x1f\x7f]/.test(value.trim())) {
            throw Error('システム発注番号は1行の文字列で入力してください。');
        }
        return value.trim();
    }

    // Freeze the purchase price per management unit. Fractional yen (e.g. 円/g) are
    // multiplied before rounding a positive order to the nearest whole yen.
    static orderPricing(value, quantity) {
        if (value == null || (typeof value === 'string' && !value.trim())) return null;
        const orderUnitPrice = MaintenanceStore.inventoryNumber(value);
        if (orderUnitPrice == null || !Number.isSafeInteger(quantity) || quantity < 0)
            throw Error('発注単価は0以上の数値で入力してください。不明なら空欄にします。');
        const [decimal, exponent = 0] = String(orderUnitPrice).split('e');
        const scale = (decimal.split('.')[1]?.length || 0) - Number(exponent);
        const product = BigInt(decimal.replace('.', '')) * BigInt(quantity);
        const factor = 10n ** BigInt(Math.abs(scale));
        const orderAmount = Number(scale > 0 ? (product + factor / 2n) / factor : product * factor);
        if (!Number.isSafeInteger(orderAmount)) throw Error('発注金額が大きすぎます。数量と単価を確認してください。');
        return { orderUnitPrice, orderAmount };
    }

    static orderExpense(order) {
        // Cancellations keep the original amount. Only received units remain in the net spend.
        try {
            const original = MaintenanceStore.orderPricing(order.orderUnitPrice, order.quantity);
            if (!original || original.orderAmount !== order.orderAmount) return null;
            return { ...original, net: order.cancelledOn
                ? MaintenanceStore.orderPricing(original.orderUnitPrice, order.received).orderAmount : original.orderAmount };
        } catch { return null; }
    }

    static orderBalance(order, pricing = MaintenanceStore.orderExpense(order)) {
        const received = Number(order.received || 0);
        const pending = !order.cancelledOn && received < order.quantity;
        if (!pricing) return { receivedAmount:received ? null : 0, outstanding:pending ? null : 0 };
        const receivedAmount = MaintenanceStore.orderPricing(pricing.orderUnitPrice, received).orderAmount;
        return { receivedAmount, outstanding:pending ? pricing.net - receivedAmount : 0 };
    }

    // Allocate each purchase by actual receipt month. Rounding the running
    // quantity, then differencing, leaves no phantom yen after a split delivery.
    static receiptSpend(orders, receiptsFor) {
        const months = new Map();
        const overall = { received:0n, pending:0n, receivedCount:0, pendingCount:0, missingReceived:0, missingPending:0 };
        for (const order of orders) {
            const pricing = MaintenanceStore.orderExpense(order);
            const { receivedAmount, outstanding } = MaintenanceStore.orderBalance(order,pricing);
            const received = Number(order.received || 0);
            if (!order.cancelledOn && order.quantity > received) {
                overall.pendingCount++;
                if (outstanding == null) overall.missingPending++;
                else overall.pending += BigInt(outstanding);
            }
            if (!received) continue;
            overall.receivedCount++;
            if (receivedAmount == null) overall.missingReceived++;
            else overall.received += BigInt(receivedAmount);
            let recorded = 0;
            const split = new Map(), days = new Map();
            for (const move of receiptsFor(order)) {
                const quantity = MaintenanceStore.receiptQuantity(move);
                if (!(quantity > 0)) continue;
                const date = MaintenanceStore.partStockMovementDay(move);
                const bucket = MaintenanceStore.validOrderDay(date) ? date.slice(0,7) : '';
                split.set(bucket, (split.get(bucket) || 0) + quantity);
                if (bucket) {
                    if (!days.has(bucket)) days.set(bucket, new Set());
                    days.get(bucket).add(date);
                }
                recorded += quantity;
            }
            // A legacy opening balance has no evidence for a particular month.
            if (recorded > received) { split.clear(); recorded = 0; }
            if (recorded < received) split.set('', (split.get('') || 0) + received - recorded);
            let cumulative = 0, booked = 0;
            for (const [month, quantity] of [...split].sort(([a],[b]) => a.localeCompare(b))) {
                if (!months.has(month)) months.set(month, { month, count:0, amount:0n, unknown:0, details:new Map() });
                const group = months.get(month);
                group.count++;
                const line = {quantity, dates:[...(days.get(month) || [])].sort(), unitPrice:pricing?.orderUnitPrice ?? null, amount:null};
                group.details.set(order,line);
                if (!pricing) { group.unknown++; continue; }
                cumulative += quantity;
                const total = MaintenanceStore.orderPricing(pricing.orderUnitPrice,cumulative).orderAmount;
                line.amount = total - booked;
                group.amount += BigInt(line.amount);
                booked = total;
            }
        }
        return { ...overall, months:[...months.values()].sort((a,b) => b.month.localeCompare(a.month)) };
    }

    static normalizePartOrders(dept, strict = false) {
        if (!dept) return;
        const orders = Array.isArray(dept.partOrders) ? dept.partOrders : [];
        const ids = new Set();
        for (const order of orders) {
            const quantity = MaintenanceStore.orderCount(order?.quantity);
            const received = MaintenanceStore.orderCount(order?.received === undefined ? 0 : order.received);
            const id = String(order?.id ?? '').trim();
            if (!(quantity > 0 && received <= quantity) || !id || ids.has(id)) {
                if (strict) throw Error('部品発注「' + (order?.name || id || '名称なし') + '」の注文番号、発注数、入荷済数を確認してください。');
                continue;
            }
            ids.add(id);
            order.quantity = quantity;
            order.received = received;
            order.id = id;
            order.model ??= '';
            if (strict && (order.orderUnitPrice != null || order.orderAmount != null) && !MaintenanceStore.orderExpense(order))
                throw Error('部品発注「' + order.name + '」の発注単価・発注金額と数量が一致しません。');
            if (strict && order.orderPriceHistory != null && (!Array.isArray(order.orderPriceHistory)
                || order.orderPriceHistory.some(entry => !entry || typeof entry.changedAt !== 'string'
                    || !Number.isFinite(Date.parse(entry.changedAt))
                    || [entry.from,entry.to].some(v => v !== null && (typeof v !== 'number' || MaintenanceStore.inventoryNumber(v) == null))))) {
                throw Error('部品発注「' + order.name + '」の発注単価の訂正履歴を確認してください。');
            }
            // A past order keeps its name even if the employee has since left the roster.
            if (order.orderedBy != null && typeof order.orderedBy !== 'string') order.orderedBy = '';
            if (order.quotationNumber != null) {
                try { order.quotationNumber = MaintenanceStore.quotationNumber(order.quotationNumber); }
                catch (error) {
                    if (strict) throw Error('部品発注「' + order.name + '」の' + error.message);
                    delete order.quotationNumber;
                }
            }
            if (order.quoteReplyId != null && !/^qr-[a-zA-Z0-9_-]{1,80}$/.test(order.quoteReplyId)) {
                if (strict) throw Error('部品発注「' + order.name + '」の見積回答を確認してください。');
                delete order.quoteReplyId;
            }
            if ('systemOrderNumber' in order) {
                try {
                    const number = MaintenanceStore.partSystemOrderNumber(order.systemOrderNumber);
                    if (number) order.systemOrderNumber = number;
                    else delete order.systemOrderNumber;
                } catch (error) {
                    if (strict) throw Error('部品発注「' + order.name + '」の' + error.message);
                    delete order.systemOrderNumber;
                }
            }
            if (order.deliveryPlan != null) {
                try {
                    MaintenanceStore.setDeliveryPlan(order, order.deliveryPlan);
                } catch (error) {
                    if (strict) throw Error('部品発注「' + order.name + '」の分納予定を確認してください。' + error.message);
                    // Do not discard an unreadable plan in local data. Never use it for a receipt.
                }
            }
            if (strict && order.deliveryHistory != null) {
                try {
                    if (!Array.isArray(order.deliveryHistory)) throw Error();
                    for (const change of order.deliveryHistory) {
                        const total = change.from.reduce((sum, row) => sum + MaintenanceStore.orderCount(row.quantity), 0);
                        if (!(total > 0 && total <= quantity) || typeof change.changedAt !== 'string'
                            || !Number.isFinite(Date.parse(change.changedAt)) || (change.memo != null && typeof change.memo !== 'string')) throw Error();
                        change.from = MaintenanceStore.checkedDeliveryPlan(change.from, order.date, total);
                        change.to = MaintenanceStore.checkedDeliveryPlan(change.to, order.date, total);
                    }
                } catch { throw Error('部品発注「' + order.name + '」の予定日変更履歴を確認してください。'); }
            }
            if (order.ordererHistory != null && (!Array.isArray(order.ordererHistory)
                || order.ordererHistory.some(entry => typeof entry?.from !== 'string' || typeof entry.to !== 'string'
                    || typeof entry.changedAt !== 'string' || !Number.isFinite(Date.parse(entry.changedAt))))) {
                if (strict) throw Error('部品発注「' + order.name + '」の発注者の訂正履歴を確認してください。');
            }
        }
        if (strict) return MaintenanceStore.checkPartReceipts(orders, dept.partStockMovements);
    }

    static validOrderDay(value) {
        return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value))
            && new Date(value).toISOString().slice(0, 10) === value;
    }

    static checkPartReceipts(orders, movements) {
        const byId = new Map(orders.map(o => [o.id, o]));
        const receipts = new Map(), totals = new Map(), corrections = new Map(), ids = new Set();
        const fail = (order, reason) => {
            throw Error('部品「' + (order?.name || '不明') + '」の入荷履歴に不整合があります（注文 '
                + (order?.id || '不明') + '）。' + reason);
        };
        for (const move of Array.isArray(movements) ? movements : []) {
            if (!['part-order', 'part-order-correction'].includes(move?.source)) continue;
            const key = String(move.sourceId ?? '').trim(), order = byId.get(key);
            const id = String(move.id ?? '').trim(), day = MaintenanceStore.partStockMovementDay(move);
            if (!order || !id || ids.has(id) || order.name !== move.partName || order.model !== (move.partModel || '')
                || (order.unit !== move.unit && (!order.unit || !move.unit || MaintenanceStore.partUnitFactor(order.unit, move.unit) !== 1))
                || !!move.detachedPart !== !!order.detachedPart) {
                fail(order || { id: key, name: move.partName }, '注文番号・入荷番号・部品・単位を確認してください。');
            }
            ids.add(id);
            move.id = id;
            move.sourceId = key;
            const original = MaintenanceStore.orderCount(move.quantity);
            if (!(original > 0) || !MaintenanceStore.validOrderDay(day)) fail(order, '日付または数量を確認してください。');
            move.quantity = original;
            if (move.source === 'part-order-correction') {
                const delta = Number(move.delta);
                if (!move.receiptId || move.kind !== 'adjustment' || Math.abs(delta) !== original
                    || move.type !== (delta < 0 ? 'out' : 'in')) fail(order, '訂正の対象と差額を確認してください。');
                const ref = String(move.receiptId);
                if (!corrections.has(ref)) corrections.set(ref, []);
                corrections.get(ref).push(move);
                continue;
            }
            const effective = MaintenanceStore.receiptQuantity(move);
            if (move.noteCorrections != null && (!Array.isArray(move.noteCorrections) || move.noteCorrections.some(entry =>
                typeof entry?.worker !== 'string' || typeof entry.memo !== 'string'
                || typeof entry.changedAt !== 'string' || !Number.isFinite(Date.parse(entry.changedAt))))) {
                fail(order, '受取担当者・入荷メモの訂正履歴を確認してください。');
            }
            if (move.scheduledDueDate != null && move.scheduledDueDate !== '' && !MaintenanceStore.validOrderDay(move.scheduledDueDate)) {
                fail(order, '入荷明細の予定日を確認してください。');
            }
            if (MaintenanceStore.stockConditionOf(move) !== 'unused' || move.type !== 'in' || MaintenanceStore.partStockMovementKind(move) !== 'physical'
                || (move.delta != null && Number(move.delta) !== original) || original > order.quantity
                || !Number.isSafeInteger(effective) || effective > order.quantity || day < order.date) {
                fail(order, '入荷日・入荷数・訂正後の数量を確認してください。');
            }
            if (move.correctedQuantity != null) move.correctedQuantity = effective;
            receipts.set(id, move);
            totals.set(key, (totals.get(key) || 0) + effective);
        }
        for (const [id, changes] of corrections) {
            const receipt = receipts.get(id), order = byId.get(changes[0].sourceId);
            if (!receipt || changes.some(c => c.sourceId !== receipt.sourceId)
                || receipt.quantity + changes.reduce((n, c) => n + Number(c.delta), 0) !== MaintenanceStore.receiptQuantity(receipt)
                || !changes.some(c => c.id === receipt.lastCorrectionId)) fail(order, '訂正履歴と入荷明細が一致しません。');
        }
        for (const [id, receipt] of receipts) {
            if (!corrections.has(id) && (receipt.lastCorrectionId || MaintenanceStore.receiptQuantity(receipt) !== receipt.quantity)) {
                fail(byId.get(receipt.sourceId), '訂正履歴が見つかりません。');
            }
        }
        let legacy = 0;
        for (const order of orders) {
            // Older backups can contain a received balance but no individual receipts.
            // Carry that balance once without inventing a date or an extra stock movement.
            const opening = order.receiptOpening === undefined ? (totals.has(order.id) ? 0 : order.received)
                : MaintenanceStore.orderCount(order.receiptOpening);
            const total = opening + (totals.get(order.id) || 0);
            if (total !== order.received) fail(order, '累計入荷数 ' + order.received + ' と明細の合計 '
                + (Number.isSafeInteger(total) ? total : '不明') + ' が一致しません。');
            order.receiptOpening = opening;
            if (opening) legacy++;
        }
        return legacy;
    }

    static partReorderTarget(part) {
        const threshold = MaintenanceStore.inventoryNumber(part?.minStock) || 0;
        const target = MaintenanceStore.inventoryNumber(part?.targetStock);
        if (Number.isSafeInteger(target) && target > threshold) return target;
        // The alert includes the threshold itself, so replenish above it.
        return threshold ? Math.floor(threshold) + 1 : 0;
    }

    static partReorderGap(part, pending) {
        const stock = MaintenanceStore.inventoryNumber(part.stock ?? 0, true);
        const target = MaintenanceStore.partReorderTarget(part);
        const incoming = pending.reduce((sum, o) => sum + MaintenanceStore.partOrderStatus(o).remaining, 0);
        const projected = stock == null ? null : MaintenanceStore.addStockQuantities(stock, incoming);
        const gap = target > 0 && projected != null ? Math.max(0, MaintenanceStore.addStockQuantities(target, -projected)) : 0;
        return { incoming, projected, target, required: Math.ceil(gap) };
    }

    partOrderForecast(part, pending, retired = this.getRetiredPartFilter()) {
        if (!part || retired(part.name, part.model) || this.partReorderReplacement(part, retired)) return null;
        // Part deliveries can lift stock above the alert level before an explicit target is reached.
        if (!this.isPartLowStock(part, retired) && !(pending.length && MaintenanceStore.inventoryNumber(part.targetStock) > 0)) return null;
        return MaintenanceStore.partReorderGap(part, pending);
    }

    static partOrderBasis(part, pending) {
        return JSON.stringify([part.stockCardId, MaintenanceStore.inventoryNumber(part.stock ?? 0, true),
            MaintenanceStore.inventoryNumber(part.minStock ?? 0, true), part.targetStock,
            pending.map(o => [o.id, o.received, o.quantity, o.date, o.dueDate, o.unit, ...(o.deliveryPlan ? [o.deliveryPlan] : [])])]);
    }

    static inventoryNumber(value, signed = false) {
        if (typeof value === 'number') {
            return Number.isFinite(value) && (signed || value >= 0) && Math.abs(value) <= Number.MAX_SAFE_INTEGER ? value : null;
        }
        if (typeof value !== 'string') return null;
        const text = value.normalize('NFKC').trim();
        if (!/^-?(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(text)) return null;
        const result = Number(text.replace(/,/g, ''));
        if (!Number.isFinite(result) || Math.abs(result) > Number.MAX_SAFE_INTEGER || (!signed && result < 0)
            || (!result && /[1-9]/.test(text.split(/e/i)[0]))) return null;
        return result;
    }

    // Keep physical cards distinct from aliases. Index all movements once, even on large shelves.
    getPartInventory(stockCondition = 'unused') {
        const used = MaintenanceStore.partStockField(stockCondition) === 'usedStock';
        const dept = this.activeData, retired = this.getRetiredPartFilter();
        const byPart = this.getOpenPartOrderIndex();
        const cards = (dept.partsMaster || []).map(master => ({
            master, name: master.name, model: master.model || '', shelf: String(master.shelf ?? '').trim(),
            stockCondition, stock: MaintenanceStore.partStockBalance(master, stockCondition), unit: master.unit || '個',
            unusedStock: MaintenanceStore.partStockBalance(master), usedStock: MaintenanceStore.partStockBalance(master, 'used'),
            price: used ? 0 : master.priceRaw === '' && master.price === 0 ? null : MaintenanceStore.inventoryNumber(master.price),
            pending: used ? [] : byPart(master), retired: retired(master.name, master.model), movementCount: 0
        }));
        const { exact, lookup, duplicates, key } = MaintenanceStore.indexPartCards(cards, row => row.master);
        const rows = cards.filter(row => !row.retired);
        const find = move => move.detachedPart || MaintenanceStore.stockConditionOf(move) !== stockCondition ? null : lookup(move.partName, move.partModel);
        for (const move of dept.partStockMovements || []) {
            const row = find(move);
            if (!row) continue;
            row.movementCount++;
            row.lastMove = move;
            if (move.source === 'stocktake' && !move.voidedBy) row.countedOn = move.date;
        }
        const today = MaintenanceStore.toLocalDateString();
        for (const row of rows) {
            const { master, pending, lastMove } = row;
            row.key = key(row.name, row.model);
            row.duplicate = duplicates.has(row.key);
            row.low = !used && !row.duplicate && this.isPartLowStock(master, retired);
            row.overdue = pending.some(order => MaintenanceStore.partOrderStatus(order, today).overdue);
            row.arrivals = MaintenanceStore.partDeliveryGroups(pending);
            row.incoming = pending.reduce((n, o) => n + MaintenanceStore.partOrderStatus(o).remaining, 0);
            row.forecast = used || row.duplicate ? null : this.partOrderForecast(master, pending, retired);
            row.required = row.forecast?.required || 0;
            row.revision = JSON.stringify([this.data.currentDepartmentId, row.key, row.unit, row.shelf, row.movementCount,
                lastMove?.id, master.replacedBy, used ? ['used', master.stockCardId, row.stock] : MaintenanceStore.partOrderBasis(master, pending)]);
        }
        return { rows, find, exact, stockCondition };
    }

    checkedInventoryRow(index, input) {
        const row = index.exact.get(input.key);
        if (!row || row.retired || row.duplicate || row.stock == null || row.revision !== input.revision) {
            throw Error('「' + (row?.name || input.name || '部品') + '」の在庫・棚番・発注状況または登録内容が変わりました。最新の一覧から確認し直してください。');
        }
        return row;
    }

    savePartStockEntry(input) {
        return this.runAtomicSaveBatch(() => {
            if (input.departmentId !== this.data.currentDepartmentId) throw Error('部署が変わりました。元の部署を開いてください。');
            const field = MaintenanceStore.partStockField(input.stockCondition);
            const row = this.checkedInventoryRow(this.getPartInventory(input.stockCondition), input);
            const { master, name, model, unit, stock, pending } = row;
            const { direction, date, orderId } = input;
            if (orderId && field === 'usedStock') throw Error('中古の入庫には発注を指定できません。');
            const quantity = MaintenanceStore.inventoryNumber(input.quantity);
            if (!['in', 'out'].includes(direction) || !(quantity > 0)) throw Error('数量は0より大きい数値で入力してください。');
            if (!MaintenanceStore.validOrderDay(date) || date > MaintenanceStore.toLocalDateString()) {
                throw Error('入出庫日は本日以前の有効な日付にしてください。');
            }
            const delta = direction === 'in' ? quantity : -quantity;
            const after = MaintenanceStore.addStockQuantities(stock, delta);
            if (direction === 'out' && after < 0) throw Error('現在庫を超える出庫はできません。');
            if (after === stock || Math.abs(after) > Number.MAX_SAFE_INTEGER) throw Error('現在庫と数量を確認してください。');
            let move;
            if (orderId) {
                const order = pending.find(o => o.id === orderId);
                if (!order || direction !== 'in') throw Error('該当する入荷待ちの注文がありません。');
                this.applyPartOrder({ departmentId: input.departmentId, name, model, unit, date, quantity,
                    action: 'receive', orderId, expectedQuantity: order.quantity, expectedReceived: order.received,
                    deliveryDate: input.deliveryDate, expectedPlan: input.expectedPlan, expectedTarget: input.expectedTarget,
                    expectedOrderedBy: input.expectedOrderedBy });
                move = this.activeData.partStockMovements.at(-1);
            } else {
                if (direction === 'in' && pending.length && !input.independent) throw Error('入荷する注文または発注とは別の入庫を選んでください。');
                master[field] = after;
                move = this.recordPartStockMovement(master, delta, stock, after, {
                    source: 'quick-stock', stockCondition: row.stockCondition, date, reason: direction === 'out' ? '手動出庫' : '手動入庫'
                });
            }
            if (input.worker?.trim()) move.worker = input.worker.trim().slice(0, 60);
            if (input.memo?.trim()) move.memo = input.memo.trim().slice(0, 200);
            return move.id;
        });
    }

    savePartStocktake(input) {
        return this.runAtomicSaveBatch(() => {
            // An older save may have kept this transaction queued while the count changed.
            input.assertDraft?.();
            if (input.departmentId !== this.data.currentDepartmentId) throw Error('部署が変わりました。元の部署を開いてください。');
            const index = this.getPartInventory(input.stockCondition), seen = new Set();
            const field = MaintenanceStore.partStockField(index.stockCondition);
            if (!input.entries?.length) throw Error('実棚数を入力してください。');
            const checked = input.entries.map(entry => {
                const row = this.checkedInventoryRow(index, entry);
                if (seen.has(row.key)) throw Error('同じ部品を複数回数えることはできません。');
                seen.add(row.key);
                const actual = MaintenanceStore.inventoryNumber(entry.actual);
                if (actual == null) throw Error('「' + row.name + '」の実棚数を確認してください。');
                if (actual > row.stock && row.pending.length && !input.confirmPending) {
                    throw Error('入荷待ちの部品があります。発注分の入荷を含んでいないか確認してください。');
                }
                return { row, actual, delta: MaintenanceStore.addStockQuantities(actual, -row.stock) };
            });
            const sourceId = 'count-' + this.generateId(), date = MaintenanceStore.toLocalDateString();
            const occurredAt = new Date().toISOString();
            let changed = 0;
            for (const { row, actual, delta } of checked) {
                if (delta) changed++;
                row.master[field] = actual;
                const move = this.recordPartStockMovement(row.master, delta, row.stock, actual, {
                    source: 'stocktake', stockCondition: row.stockCondition, kind: 'adjustment', sourceId, date, occurredAt, reason: delta ? '棚卸差異' : '棚卸確認（差異なし）'
                });
                if (input.worker?.trim()) move.worker = input.worker.trim().slice(0, 60);
                if (input.memo?.trim()) move.memo = input.memo.trim().slice(0, 200);
            }
            return { sourceId, checked: checked.length, changed };
        });
    }

    // Only the most recent independent entry can be reversed. A count is reversed as one complete batch.
    getInventoryReversal(id) {
        const movements = this.activeData.partStockMovements || [];
        const match = movements.filter(m => m.id === id);
        const first = match[0];
        if (!id || match.length !== 1 || !['stocktake', 'quick-stock'].includes(first.source)) throw Error('取消対象の入出庫が見つかりません。');
        const counting = first.source === 'stocktake';
        if (counting && !first.sourceId) throw Error('棚卸の識別情報がありません。');
        const group = counting ? movements.filter(m => m.source === first.source && m.sourceId === first.sourceId) : [first];
        const index = this.getPartInventory(MaintenanceStore.stockConditionOf(first));
        const lines = group.map(move => {
            const row = index.find(move);
            if (move.voidedBy || !row || row.retired || row.duplicate || row.lastMove !== move || row.stock !== move.after
                || row.unit !== move.unit || row.name !== move.partName || row.model !== (move.partModel || '')
                || !Number.isFinite(move.before) || MaintenanceStore.addStockQuantities(move.after, -move.before) !== move.delta) {
                throw Error('その後の入出庫・棚卸や登録変更があるため取り消せません。最新の在庫を確認してください。');
            }
            return { move, row };
        });
        return { counting, lines, revision: JSON.stringify(lines.map(({ move, row }) => [move.id, row.revision, move.before, move.after])) };
    }

    reversePartInventory(input) {
        return this.runAtomicSaveBatch(() => {
            if (input.departmentId !== this.data.currentDepartmentId) throw Error('部署が変わりました。');
            const { counting, lines, revision } = this.getInventoryReversal(input.id);
            if (input.revision !== revision) throw Error('取消対象が変わりました。履歴を開き直してください。');
            const sourceId = 'reversal-' + this.generateId(), occurredAt = new Date().toISOString();
            for (const { move, row } of lines) {
                const reversal = this.recordPartStockMovement(row.master, -move.delta, row.stock, move.before, {
                    source: 'inventory-reversal', stockCondition: row.stockCondition, sourceId, occurredAt, kind: 'adjustment',
                    reason: (counting ? '棚卸' : move.reason) + 'の取消（' + move.date + '分）'
                });
                row.master[MaintenanceStore.partStockField(row.stockCondition)] = move.before;
                move.voidedBy = reversal.id;
                reversal.reversesId = move.id;
            }
            return lines.length;
        });
    }

    // A split plan contains only outstanding units. The order and each receipt keep
    // their own totals. One order can have only one balance per day (including TBD).
    static checkedDeliveryPlan(plan, date, remaining) {
        if (!Array.isArray(plan)) throw Error('入庫予定を確認してください。');
        const days = new Set();
        let total = 0;
        const rows = plan.map(row => {
            const day = row?.dueDate;
            const quantity = MaintenanceStore.orderCount(row?.quantity);
            if (day !== '' && (!MaintenanceStore.validOrderDay(day) || day < date)) {
                throw Error('入荷予定日は発注日以降にしてください。');
            }
            if (days.has(day)) throw Error('同じ予定日や未定の数量は1行にまとめてください。');
            if (!(quantity > 0)) throw Error('分納数は1以上の整数で入力してください。');
            total += quantity;
            days.add(day);
            return { dueDate: day, quantity };
        });
        if (!Number.isSafeInteger(total) || total !== remaining) {
            throw Error('分納予定の合計 ' + total + ' を未入荷数 ' + remaining + ' に合わせてください。');
        }
        return rows.sort((a, b) => (a.dueDate || '~') < (b.dueDate || '~') ? -1 : 1);
    }

    static setDeliveryPlan(order, plan) {
        const rows = MaintenanceStore.checkedDeliveryPlan(plan, order.date, order.quantity - order.received);
        order.deliveryPlan = rows;
        // Older views can still read the first scheduled date.
        if (rows.length) order.dueDate = rows[0].dueDate;
    }

    static partDeliveryPlan(order) {
        if (!order) return [];
        const remaining = Number(order.quantity) - Number(order.received);
        if (order.cancelledOn || order.detachedPart || !(remaining > 0) || !Number.isFinite(remaining)) return [];
        if (order.deliveryPlan != null) {
            try { return MaintenanceStore.checkedDeliveryPlan(order.deliveryPlan, order.date, remaining); }
            catch { return []; }
        }
        return [{ dueDate: MaintenanceStore.validOrderDay(order.dueDate) ? order.dueDate : '', quantity: remaining }];
    }

    static partOrderTargetKey(part, order) {
        return JSON.stringify([part.stockCardId, order.date, order.supplier, order.supplierContactId, order.contact,
            order.phone, order.mobile, order.email, order.fax, order.systemOrderNumber || '']);
    }

    static partDeliveryKey(order) {
        const revision = order.deliveryHistory?.length;
        return JSON.stringify([order.dueDate || '', order.deliveryPlan ?? null, ...(revision ? [revision] : [])]);
    }

    static partDeliveryFilters(today = MaintenanceStore.toLocalDateString()) {
        const [year, month, day] = today.split('-').map(Number);
        const end = MaintenanceStore.toLocalDateString(new Date(year, month - 1, day + 6));
        return {
            dueToday: row => row.dueDate === today,
            dueWeek: row => row.dueDate >= today && row.dueDate <= end,
            undated: row => !row.dueDate
        };
    }

    static partDeliveryOptions(orders) {
        return orders.flatMap(order => {
            const expectedPlan = MaintenanceStore.partDeliveryKey(order);
            return MaintenanceStore.partDeliveryPlan(order).map(({ dueDate, quantity }) => ({
                ...order, expectedPlan, deliveryDate: dueDate, deliveryRemaining: quantity
            }));
        });
    }

    static partDeliveryGroups(orders) {
        const byDay = new Map();
        for (const order of orders) {
            for (const { dueDate, quantity } of MaintenanceStore.partDeliveryPlan(order)) {
                if (!byDay.has(dueDate)) byDay.set(dueDate, { dueDate, quantity: 0, orders: [] });
                const group = byDay.get(dueDate);
                group.quantity += quantity;
                group.orders.push(order);
            }
        }
        return [...byDay.values()].sort((a, b) => (a.dueDate || '~') < (b.dueDate || '~') ? -1 : 1);
    }

    static partOrderStatus(order, today = MaintenanceStore.toLocalDateString()) {
        const outstanding = Number(order.quantity) - Number(order.received);
        const remaining = order.cancelledOn ? 0 : outstanding;
        const label = order.cancelledOn ? (order.received ? '残数取消' : '取消済み')
            : !remaining ? '入荷済み' : order.received ? '一部入荷' : '発注済み';
        const day = order.deliveryPlan ? MaintenanceStore.partDeliveryPlan(order)[0]?.dueDate : order.dueDate;
        return { remaining, label, overdue: remaining > 0 && !!day && day < today };
    }

    getOpenPartOrders(name, model) {
        return (this.activeData.partOrders || []).filter(order =>
            (name == null || (name === order.name && (model || '') === order.model))
            && MaintenanceStore.partOrderStatus(order).remaining > 0);
    }

    getOpenPartOrderIndex(orders = this.getOpenPartOrders()) {
        const key = part => JSON.stringify([part.name, part.model || '']);
        const byPart = new Map();
        for (const order of orders) {
            const id = key(order);
            if (!byPart.has(id)) byPart.set(id, []);
            byPart.get(id).push(order);
        }
        return part => byPart.get(key(part)) || [];
    }

    assertNoPendingPartOrders(name, model) {
        if (this.getOpenPartOrders(name, model).length) {
            throw Error('この部品は入荷待ちです。先に発注リストで入荷または残数の取消を記録してください。');
        }
    }

    static receiptQuantity(move) {
        return MaintenanceStore.orderCount(move.correctedQuantity ?? move.quantity);
    }

    static receiptNotesKey(move) {
        return JSON.stringify([move.worker || '', move.memo || '', move.noteCorrections?.length || 0]);
    }

    // A single-date order can also have been rescheduled since a partial receipt.
    // A correction belongs to its original installment, including an undated one.
    static receiptCorrectionPlan(order, move) {
        const remaining = order.quantity - order.received;
        const plan = order.deliveryPlan != null
            ? MaintenanceStore.checkedDeliveryPlan(order.deliveryPlan, order.date, remaining)
            : remaining ? [{ dueDate: order.dueDate || '', quantity: remaining }] : [];
        const dueDate = move.scheduledDueDate ?? (plan.length === 1 ? plan[0].dueDate : '');
        const row = plan.find(entry => entry.dueDate === dueDate);
        return { plan, dueDate, row, maximum: MaintenanceStore.receiptQuantity(move) + (row?.quantity || 0) };
    }

    // Follow the selected installment back through balance-only changes. A
    // merged delivery can contain different promises. Never assign it a
    // guessed original date, or count an edit made after that receipt.
    static receiptScheduleComparison(order, move, day, dueDate) {
        const unknown = { initialDueDate:'', initialLateDays:null, postponements:null };
        const history = order.deliveryHistory ?? [];
        if (!dueDate || !Array.isArray(history)) return unknown;
        const recorded = Date.parse(move.occurredAt);
        const originalDay = move.dateCorrections?.[0]?.from || day;
        const postponements = [];
        let target = dueDate;
        for (let i = history.length - 1; i >= 0; i--) {
            const change = history[i], time = Date.parse(change?.changedAt);
            if (!Number.isFinite(time)) return unknown;
            if (Number.isFinite(recorded)) {
                if (time > recorded) continue;
            } else {
                const changed = MaintenanceStore.toLocalDateString(new Date(time));
                if (changed > originalDay) continue;
                if (changed === originalDay) return unknown;
            }
            let before, after;
            try {
                const total = change.from.reduce((sum,r) => sum + MaintenanceStore.orderCount(r.quantity),0);
                if (!(total > 0) || total > order.quantity) return unknown;
                before = MaintenanceStore.checkedDeliveryPlan(change.from, order.date, total);
                after = MaintenanceStore.checkedDeliveryPlan(change.to, order.date, total);
            } catch { return unknown; }
            const qty = after.find(r => r.dueDate === target)?.quantity;
            if (!qty) return unknown;
            const retained = before.find(r => r.dueDate === target)?.quantity || 0;
            if (retained >= qty) continue;
            if (retained) return unknown;
            const remaining = new Map(after.map(r => [r.dueDate,r.quantity]));
            const sources = before.filter(r => r.quantity > (remaining.get(r.dueDate) || 0));
            if (sources.length !== 1 || !sources[0].dueDate) return unknown;
            const old = sources[0].dueDate;
            if (old < target) postponements.push(i);
            target = old;
        }
        return { initialDueDate:target, initialLateDays:Math.max(0,(Date.parse(day)-Date.parse(target))/86400000), postponements };
    }

    // The original stock movement owns the effective (possibly corrected) delivery.
    // Untraceable opening balances and correction transactions have no separate receipt day.
    static datedPartReceipts(order, receiptsFor, today = MaintenanceStore.toLocalDateString(), { compareSchedule = false } = {}) {
        const received = Number(order.received || 0);
        if (!(received > 0)) return [];
        let recorded = 0;
        const rows = [];
        for (const move of receiptsFor(order)) {
            const quantity = MaintenanceStore.receiptQuantity(move);
            if (!(quantity > 0)) continue;
            recorded += quantity;
            if (recorded > received) return [];
            const day = MaintenanceStore.partStockMovementDay(move);
            if (!MaintenanceStore.validOrderDay(day) || day > today) continue;
            const ordered = MaintenanceStore.validOrderDay(order.date) && order.date <= day;
            // An explicitly blank original due date must stay unknown, even if the balance was rescheduled.
            const due = move.scheduledDueDate ?? (!order.deliveryHistory?.length && order.deliveryPlan == null ? order.dueDate : '');
            const dueDate = MaintenanceStore.validOrderDay(due) && ordered && due >= order.date ? due : '';
            rows.push({ day, quantity, dueDate,
                ...(compareSchedule && MaintenanceStore.receiptScheduleComparison(order,move,day,dueDate)),
                leadDays:ordered ? (Date.parse(day) - Date.parse(order.date)) / 86400000 : null,
                lateDays:dueDate ? Math.max(0,(Date.parse(day) - Date.parse(dueDate)) / 86400000) : null });
        }
        return rows.sort((a,b) => a.day.localeCompare(b.day));
    }

    getPartReceiptIndex() {
        const index = new Map();
        for (const move of this.activeData.partStockMovements || []) {
            if (move?.source !== 'part-order' || move.type !== 'in' || MaintenanceStore.stockConditionOf(move) !== 'unused'
                || !(MaintenanceStore.receiptQuantity(move) > 0)) continue;
            const key = String(move.sourceId);
            if (!index.has(key)) index.set(key, []);
            index.get(key).push(move);
        }
        return order => (index.get(String(order.id)) || []).filter(move => !!move.detachedPart === !!order.detachedPart
            && move.partName === order.name
            && (move.partModel || '') === (order.model || '') && move.unit === order.unit);
    }

    // Keep the original receipt and later stock transactions. Only its effective
    // quantity counts on the receipt day. Today's adjustment records the audit trail.
    correctPartReceipt(master, order, request) {
        const { quantity, receiptId, expectedReceipt, expectedCorrection, expectedStock, expectedCancelled } = request;
        const receipts = this.getPartReceiptIndex()(order);
        const matches = receipts.filter(move => move.id === receiptId);
        const move = matches[0];
        const before = MaintenanceStore.inventoryNumber(master.stock ?? 0, true);
        if (before == null) throw Error('部品カードで現在庫を確認してください。');
        const day = move && MaintenanceStore.partStockMovementDay(move);
        if (order.detachedPart || move?.detachedPart || (request.expectedReceiptDay !== undefined && day !== request.expectedReceiptDay)
            || !receiptId || matches.length !== 1 || MaintenanceStore.receiptQuantity(move) !== expectedReceipt
            || (move.lastCorrectionId || '') !== expectedCorrection || before !== expectedStock
            || (order.cancelledOn || '') !== expectedCancelled
            || (request.expectedNotes !== undefined && request.expectedNotes !== MaintenanceStore.receiptNotesKey(move))) {
            throw Error('入荷履歴・在庫が変更されました。発注リストを開き直してください。');
        }
        const notes = request.receiptNotes;
        if (notes != null && (request.expectedNotes === undefined || typeof notes.worker !== 'string'
            || typeof notes.memo !== 'string' || notes.worker.length > 60 || notes.memo.length > 200
            || (move.noteCorrections != null && !Array.isArray(move.noteCorrections)))) {
            throw Error('受取担当者と入荷メモを確認してください。');
        }
        const editNotes = notes && (notes.worker.trim() !== (move.worker || '') || notes.memo.trim() !== (move.memo || ''));
        const revisedDay = quantity === 0 ? day : (request.receiptDay ?? day);
        if (!MaintenanceStore.validOrderDay(revisedDay) || revisedDay < order.date || revisedDay > MaintenanceStore.toLocalDateString()) {
            throw Error('入荷日は発注日から本日までの範囲で指定してください。');
        }
        const delta = quantity - expectedReceipt;
        const next = order.received + delta;
        if (!Number.isSafeInteger(quantity) || quantity < 0 || (!delta && day === revisedDay && !editNotes) || next < 0 || next > order.quantity
            || receipts.reduce((sum, entry) => sum + MaintenanceStore.receiptQuantity(entry), 0) > order.received) {
            throw Error('訂正後の入荷数を確認してください。入荷取消は0を指定してください。');
        }
        let correctedPlan;
        if (delta && (order.deliveryPlan != null || (move.scheduledDueDate != null && move.scheduledDueDate !== (order.dueDate || '')))) {
            const { plan, dueDate, row, maximum } = MaintenanceStore.receiptCorrectionPlan(order, move);
            if (quantity > maximum) throw Error('この予定日の未入荷数を超えます。ほかの予定日分は別に入荷してください。');
            if (row) row.quantity -= delta;
            else plan.push({ dueDate, quantity: -delta });
            correctedPlan = MaintenanceStore.checkedDeliveryPlan(plan.filter(entry => entry.quantity > 0), order.date, order.quantity - next);
        }
        const after = MaintenanceStore.addStockQuantities(before, delta);
        if (!Number.isFinite(after) || Math.abs(after) > Number.MAX_SAFE_INTEGER || (delta && after === before) || (delta < 0 && after < 0)) {
            throw Error('訂正できる在庫が不足しています。出庫履歴と現在庫を確認してください。');
        }
        if (day !== revisedDay) {
            const audit = Array.isArray(move.dateCorrections) ? move.dateCorrections : [];
            move.dateCorrections = [...audit, { from: day, to: revisedDay, changedAt: new Date().toISOString() }];
            move.date = revisedDay;
        }
        if (editNotes) {
            (move.noteCorrections ||= []).push({ worker: move.worker || '', memo: move.memo || '', changedAt: new Date().toISOString() });
            move.worker = notes.worker.trim();
            move.memo = notes.memo.trim();
        }
        if (!delta) return order.id;
        const change = this.recordPartStockMovement(master, delta, before, after, {
            source: 'part-order-correction', sourceId: order.id, kind: 'adjustment', unit: order.unit,
            reason: (quantity ? '入荷訂正' : '入荷取消') + '（' + revisedDay + ' 入荷分 ' + expectedReceipt + ' → ' + quantity
                + ' ' + order.unit + '、注文 ' + order.id + '）'
        });
        change.receiptId = move.id;
        move.correctedQuantity = quantity;
        move.lastCorrectionId = change.id;
        master.stock = after;
        order.received = next;
        if (correctedPlan) MaintenanceStore.setDeliveryPlan(order, correctedPlan);
        return order.id;
    }

    getPartOrdererNames() {
        return this.getShiftNotebookPresetMemberNames({ coreOnly: true }).filter(name => !this.isWorkerArchived(name));
    }

    savePartOrder(request) {
        return this.runAtomicSaveBatch(() => this.applyPartOrder(request));
    }

    // Resolve each selected date against the same set of cards and orders before
    // changing any one of them. Incoming stock and date changes share these checks.
    scheduledPartLookup(departmentId) {
        if (departmentId !== this.data.currentDepartmentId) throw Error('部署が変わりました。元の部署で開き直してください。');
        const cards = MaintenanceStore.indexPartCards(this.activeData.partsMaster || []);
        const retired = this.getRetiredPartFilter(), orders = new Map(), seen = new Set();
        for (const order of this.activeData.partOrders || []) {
            orders.set(order.id, orders.has(order.id) ? null : order);
        }
        return ({ orderId, expected, deliveryDate }) => {
            const order = orders.get(orderId);
            if (!orderId || !order || order.detachedPart || order.cancelledOn || !MaintenanceStore.validOrderDay(order.date)) {
                throw Error('注文を特定できません。最新の入荷予定表を確認してください。');
            }
            const { name, model, unit } = order;
            const key = cards.key(name, model);
            const card = cards.exact.get(key);
            const label = name + (model ? ' [' + model + ']' : '');
            const before = card && MaintenanceStore.partStockBalance(card);
            if (!name || !card || cards.duplicates.has(key) || retired(name, model) || (card.unit || '個') !== unit
                || before == null || !expected || expected.cardId !== card.stockCardId || before !== expected.stock
                || JSON.stringify(order) !== expected.order) {
                throw Error(label + ' の注文または在庫が変わりました。入荷予定表を更新してください。');
            }
            const installment = JSON.stringify([orderId, deliveryDate]);
            if (seen.has(installment)) throw Error(label + ' の同じ入荷予定が重複しています。');
            seen.add(installment);
            const plan = MaintenanceStore.partDeliveryPlan(order).find(day => day.dueDate === deliveryDate);
            if (!Number.isSafeInteger(order.quantity) || !Number.isSafeInteger(order.received) || order.received < 0
                || !plan || !Number.isSafeInteger(plan.quantity) || plan.quantity < 1) {
                throw Error(label + ' の未入荷数と入荷予定日を確認してください。');
            }
            return { order, label, key, before, plan };
        };
    }

    // Move only the selected outstanding installments. Several days of an
    // order can converge on one date, which can already contain a balance.
    preparePartReschedules({ departmentId, dueDate, items }) {
        const lookup = this.scheduledPartLookup(departmentId);
        if (!items?.length) throw Error('変更する予定を選択してください。');
        if (dueDate !== '' && !MaintenanceStore.validOrderDay(dueDate)) throw Error('変更後の予定日を確認してください。');
        const groups = new Map();
        for (const item of items) {
            const { order, label, plan } = lookup(item);
            if (dueDate && dueDate < order.date) throw Error(label + ' の発注日以降を予定日にしてください。');
            if (item.deliveryDate === dueDate || item.quantity !== plan.quantity) {
                throw Error(label + ' の予定日と変更する数量を確認してください。');
            }
            if (!groups.has(order)) groups.set(order, new Set());
            groups.get(order).add(item.deliveryDate);
        }
        return Array.from(groups, ([order, days]) => {
            const from = MaintenanceStore.partDeliveryPlan(order);
            const keep = from.filter(row => !days.has(row.dueDate) && row.dueDate !== dueDate);
            const moved = from.filter(row => days.has(row.dueDate)).reduce((n, row) => n + row.quantity, 0);
            const existing = from.find(row => row.dueDate === dueDate)?.quantity || 0;
            const to = MaintenanceStore.checkedDeliveryPlan([...keep, { dueDate, quantity: moved + existing }],
                order.date, order.quantity - order.received);
            return { order, from, to, moved, existing };
        });
    }

    // Called within runAtomicSaveBatch. Revalidate the preview after queued writes.
    applyPartReschedules(request) {
        const changes = this.preparePartReschedules(request);
        const changedAt = new Date().toISOString();
        for (const { order, from, to } of changes) {
            MaintenanceStore.reschedulePart(order, from, to, request.memo, changedAt);
        }
    }

    static reschedulePart(order, from, to, memo, changedAt = new Date().toISOString()) {
        if (order.deliveryHistory != null && !Array.isArray(order.deliveryHistory)) throw Error('予定日変更履歴を確認してください。');
        if (memo != null && (typeof memo !== 'string' || memo.length > 200)) throw Error('変更メモは200文字以内で入力してください。');
        if (JSON.stringify(from) === JSON.stringify(to)) throw Error('予定日または分納数を変更してください。');
        if (order.deliveryPlan != null || to.length > 1) MaintenanceStore.setDeliveryPlan(order, to);
        else order.dueDate = to[0].dueDate;
        if (from.length) {
            (order.deliveryHistory ||= []).push({ changedAt, from, to, ...(memo?.trim() ? { memo: memo.trim() } : {}) });
        }
    }

    preparePartReceipts({ departmentId, date, items }) {
        const lookup = this.scheduledPartLookup(departmentId);
        if (!MaintenanceStore.validOrderDay(date) || date > MaintenanceStore.toLocalDateString()) {
            throw Error('入荷日は本日以前の日付を指定してください。');
        }
        if (!items?.length) throw Error('入荷した部品を選択してください。');
        const balances = new Map();
        return items.map(item => {
            const { deliveryDate, quantity } = item;
            const { order, label, key, before, plan } = lookup(item);
            if (date < order.date) throw Error(label + ' の発注日以降を入荷日にしてください。');
            if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > plan.quantity) {
                throw Error(label + ' の入荷数は予定日ごとの未入荷数以内で入力してください。');
            }
            const stock = balances.get(key) ?? before;
            const after = MaintenanceStore.addStockQuantities(stock, quantity);
            if (MaintenanceStore.inventoryNumber(after, true) == null || after <= stock) {
                throw Error(label + ' の現在庫と入荷数を確認してください。');
            }
            balances.set(key, after);
            return { order, deliveryDate, quantity, stock, after, remaining: plan.quantity - quantity };
        });
    }

    // Called inside runAtomicSaveBatch. The second installment of the same order
    // must use the balance and delivery plan left by the first one.
    applyPartReceipts(request) {
        const rows = this.preparePartReceipts(request);
        const { departmentId, date, worker, memo } = request;
        const ids = new Set((this.activeData.partStockMovements || []).map(move => move.id));
        for (const { order, deliveryDate, quantity, after } of rows) {
            this.applyPartOrder({
                action: 'receive', departmentId, date, worker, memo, deliveryDate, quantity,
                name: order.name, model: order.model, unit: order.unit, orderId: order.id,
                expectedQuantity: order.quantity, expectedReceived: order.received,
                expectedOrderedBy: order.orderedBy || '', expectedPlan: MaintenanceStore.partDeliveryKey(order)
            });
            const move = this.activeData.partStockMovements.at(-1);
            if (!move?.id || ids.has(move.id) || move.sourceId !== order.id || move.after !== after) {
                throw Error('入荷履歴を確認できないため、全件の入荷を中止しました。');
            }
            ids.add(move.id);
        }
    }

    // A receipt entered from the part editor shares its transaction and stock movement.
    applyPartOrder(request) {
        const { departmentId, name, model = '', unit, action, quantity, date, dueDate = '' } = request;
        if (departmentId !== this.data.currentDepartmentId) throw Error('部署が変わりました。元の部署で発注リストを開き直してください。');
        const master = this.getPartMaster(name, model);
        if (!master || master.name !== name || (master.model || '') !== model || (master.unit || '個') !== unit
            || this.isPartRetired(name, model)) throw Error('部品または単位が変更されています。部品一覧を確認してください。');
        // A legacy import can leave two physical cards with the same exact key.
        // Never credit the first matching card or create an order that cannot be received.
        if (this.activeData.partsMaster.filter(part => part.name === name && (part.model || '') === model).length > 1) {
            throw Error('部品名と型番が重複しています。部品カードを確認してから発注・入荷処理をしてください。');
        }
        const today = MaintenanceStore.toLocalDateString();
        const validDay = MaintenanceStore.validOrderDay;
        if (!validDay(date) || date > today) throw Error('日付は本日以前の有効な日付を指定してください。');
        if ((action === 'place' || action === 'receive') && (!Number.isSafeInteger(quantity) || quantity <= 0)) {
            throw Error('数量は1以上の整数で入力してください。');
        }
        const orders = this.activeData.partOrders ||= [];
        const orderedBy = request.orderedBy ?? '';
        if ((action === 'place' || action === 'changeOrderer') && orderedBy !== '' && !this.getPartOrdererNames().includes(orderedBy)) {
            throw Error('選択した発注者は現在の部署の基幹社員に含まれていません。発注者を確認してください。');
        }
        if (action === 'place') {
            const successor = this.partOrderSuccessor(master);
            if (successor && request.confirmOldModel !== MaintenanceStore.partIdentityKey(successor.name, successor.model)) {
                throw Error('切替先の新型番を確認してから旧型番を発注してください。');
            }
            if (dueDate && (!validDay(dueDate) || dueDate < date)) throw Error('入荷予定日は発注日以降にしてください。');
            const pending = this.getOpenPartOrders(name, model);
            if (pending.length && (!request.confirmDuplicate || pending.some(o => !request.knownOrders?.includes(o.id)))) {
                throw Error('未入荷の発注があります。発注リストで重複を確認してください。');
            }
            if (request.expectedBasis && request.expectedBasis !== MaintenanceStore.partOrderBasis(master, pending)) {
                throw Error('在庫・補充目標または入荷待ちが変わりました。発注リストを開き直して数量を確認してください。');
            }
            const directory = this.activeData.partSuppliers || [];
            const links = directory.filter(row => row.id != null && row.id !== ''
                && String(row.id) === String(master.supplierContactId));
            const vendor = links[0];
            const resolve = MaintenanceStore.partCompanyResolver([...directory.map(c => c.name),
                ...this.activeData.partsMaster.map(p => p.supplier)]);
            if (links.length > 1 || MaintenanceStore.partSupplierMismatch(master, vendor, resolve)) {
                throw Error('仕入先と業者一覧の連絡先が一致しません。部品カードで選び直してください。');
            }
            const contact = MaintenanceStore.orderContact(vendor);
            if (request.expectedContact && Object.keys(contact).some(key => request.expectedContact[key] !== contact[key])) {
                throw Error('連絡先が更新されました。発注先を確認し直してください。');
            }
            const supplier = vendor?.name || master.supplier || '';
            if (supplier !== request.supplier || String(master.supplierContactId ?? '') !== request.contactId) {
                throw Error('仕入先が変更されています。発注先を確認してください。');
            }
            const order = { id: 'po-' + this.generateId(), name, model, unit, quantity, received: 0, receiptOpening: 0, date, dueDate,
                orderedBy, supplier, supplierContactId: request.contactId, ...contact };
            const value = request.orderUnitPrice === undefined ? MaintenanceStore.reportPartPrice({unit},master) : request.orderUnitPrice;
            Object.assign(order, MaintenanceStore.orderPricing(value, quantity));
            const number = MaintenanceStore.partSystemOrderNumber(request.systemOrderNumber);
            if (number) order.systemOrderNumber = number;
            if (request.quoteAnswer) {
                const reply = MaintenanceStore.checkedQuoteAnswer(request.quoteAnswer);
                if (master.stockCardId !== reply.stockCardId) throw Error('見積回答の部品が変わりました。');
                if (order.orderUnitPrice == null && request.confirmUnpricedQuote !== true)
                    throw Error('発注単価が未入力です。金額を未確定のまま登録するか確認してください。');
                if (reply.validUntil && date > reply.validUntil && request.confirmedQuoteExpiry !== reply.validUntil)
                    throw Error('見積有効期限を過ぎています。仕入先に条件を確認してから登録してください。');
                if (orders.some(o => o.quoteReplyId === reply.id && (!o.cancelledOn || o.received))) {
                    throw Error('この見積回答はすでに発注に使われています。発注リストで確認してください。');
                }
                order.quoteReplyId = reply.id;
                const ref = MaintenanceStore.quotationNumber(request.quotationNumber);
                if (ref) order.quotationNumber = ref;
            }
            if (request.deliveryPlan != null) MaintenanceStore.setDeliveryPlan(order, request.deliveryPlan);
            if (orders.some(entry => entry.id === order.id)) throw Error('注文番号が重複しました。もう一度登録してください。');
            orders.push(order);
            return order.id;
        }

        const matches = orders.filter(o => o.id === request.orderId);
        const order = matches[0];
        if (order?.detachedPart) throw Error('削除済み部品の発注履歴は変更できません。');
        if (matches.length !== 1 || order.name !== name || order.model !== model || order.unit !== unit
            || order.received !== request.expectedReceived || order.quantity !== request.expectedQuantity
            || !Number.isSafeInteger(order.received) || !Number.isSafeInteger(order.quantity)
            || order.received < 0 || order.received > order.quantity
            || (!['correct', 'changeOrderer', 'changeSystemOrderNumber', 'changeOrderPrice'].includes(action) && (order.cancelledOn || order.received >= order.quantity))) {
            throw Error('発注の内容が変わりました。発注リストを開き直してください。');
        }
        if ((request.expectedTarget !== undefined || action === 'changeSystemOrderNumber' || action === 'changeOrderPrice')
            && request.expectedTarget !== MaintenanceStore.partOrderTargetKey(master, order)) {
            throw Error('部品カード、発注先またはシステム発注番号が変わりました。注文を確認し直してください。');
        }
        if (request.expectedPlan !== undefined && request.expectedPlan !== MaintenanceStore.partDeliveryKey(order)) {
            throw Error('入荷予定日が変わりました。分納数も含め、発注リストを開き直してください。');
        }
        if (action === 'receive' && request.expectedOrderedBy !== undefined && request.expectedOrderedBy !== (order.orderedBy || '')) {
            throw Error('発注者が変わりました。入荷する注文を確認し直してください。');
        }
        if (action === 'changeOrderPrice') {
            if (request.priceSnapshot !== JSON.stringify(order) || request.orderUnitPrice === undefined)
                throw Error('発注内容が変わりました。最新の発注内容で単価を確認してください。');
            const pricing = MaintenanceStore.orderPricing(request.orderUnitPrice, order.quantity);
            const from = MaintenanceStore.orderExpense(order)?.orderUnitPrice ?? null;
            const to = pricing?.orderUnitPrice ?? null;
            if (from === to) throw Error('発注単価が変更されていません。');
            const history = order.orderPriceHistory ?? [];
            if (!Array.isArray(history)) throw Error('発注単価の訂正履歴を確認してください。');
            order.orderPriceHistory = [...history,{from,to,changedAt:new Date().toISOString()}];
            if (pricing) Object.assign(order, pricing);
            else { delete order.orderUnitPrice; delete order.orderAmount; }
            return order.id;
        }
        if (action === 'changeSystemOrderNumber') {
            if (typeof request.systemOrderNumber !== 'string') throw Error('システム発注番号を確認してください。');
            const number = MaintenanceStore.partSystemOrderNumber(request.systemOrderNumber);
            if (number === (order.systemOrderNumber || '')) throw Error('システム発注番号が変更されていません。');
            if (number) order.systemOrderNumber = number;
            else delete order.systemOrderNumber;
            return order.id;
        }
        if (action === 'changeOrderer') {
            const from = order.orderedBy || '', history = order.ordererHistory ?? [];
            if (!Array.isArray(history) || request.expectedOrderedBy !== from || request.expectedOrdererChanges !== history.length) {
                throw Error('発注者が変わりました。発注リストを開き直してください。');
            }
            if (orderedBy === from) throw Error('変更する発注者を選択してください。');
            order.ordererHistory = [...history, { from, to: orderedBy, changedAt: new Date().toISOString() }];
            order.orderedBy = orderedBy;
            return order.id;
        }
        if (action === 'correct') return this.correctPartReceipt(master, order, request);
        if (action === 'reschedule') {
            if (request.expectedDueDate !== (order.dueDate || '')) throw Error('入荷予定日が変わりました。発注リストを開き直してください。');
            if (dueDate && (!validDay(dueDate) || dueDate < order.date)) throw Error('入荷予定日は発注日以降にしてください。');
            if (request.deliveryPlan == null && order.deliveryPlan != null) throw Error('変更後の分納予定を確認してください。');
            const from = MaintenanceStore.partDeliveryPlan(order), remaining = order.quantity - order.received;
            const to = MaintenanceStore.checkedDeliveryPlan(request.deliveryPlan ?? [{ dueDate, quantity: remaining }], order.date, remaining);
            MaintenanceStore.reschedulePart(order, from, to, request.memo);
            return order.id;
        }
        if (date < order.date) throw Error('入荷日は発注日以降にしてください。');
        if (action === 'cancel') {
            order.cancelledOn = date;
            return order.id;
        }
        if (action !== 'receive' || quantity > MaintenanceStore.partOrderStatus(order).remaining) {
            throw Error('入荷数は未入荷数の範囲で入力してください。');
        }
        const plan = MaintenanceStore.partDeliveryPlan(order);
        const day = request.deliveryDate ?? (plan.length === 1 ? plan[0].dueDate : undefined);
        const target = plan.find(entry => entry.dueDate === day);
        if (!target) throw Error('入荷する予定日を選んでください。入荷予定が変わった場合は開き直してください。');
        if (quantity > target.quantity) throw Error('この予定日の未入荷数を超えています。予定日ごとに分けて入庫してください。');
        const stock = MaintenanceStore.inventoryNumber(master.stock ?? 0, true);
        const after = MaintenanceStore.addStockQuantities(stock, quantity);
        if (!Number.isFinite(stock) || Math.abs(after) > Number.MAX_SAFE_INTEGER || after <= stock) throw Error('現在庫と入荷数を確認してください。');
        if (order.receiptOpening === undefined) {
            order.receiptOpening = order.received && !this.getPartReceiptIndex()(order).length ? order.received : 0;
        }
        order.received += quantity;
        if (order.deliveryPlan != null) {
            target.quantity -= quantity;
            MaintenanceStore.setDeliveryPlan(order, plan.filter(entry => entry.quantity > 0));
        }
        this.adjustStock(name, model, quantity, {
            source: 'part-order', sourceId: order.id, date, unit,
            reason: '発注分の入庫（' + order.date + ' 発注・' + MaintenanceStore.partOrderStatus(order).label + '）'
        });
        const move = this.activeData.partStockMovements.at(-1);
        move.scheduledDueDate = day;
        if (request.worker?.trim()) move.worker = request.worker.trim().slice(0, 60);
        if (request.memo?.trim()) move.memo = request.memo.trim().slice(0, 200);
        return order.id;
    }

    // --- ID Generation ---
    generateId() {
        return Math.random().toString(36).substr(2, 9);
    }

    // --- Machines ---
    getMachines(includeDeleted = false) {
        return includeDeleted ? this.activeData.machines : this.activeData.machines.filter(m => !m.deleted);
    }

    static machineModelKey(model) {
        const key = MaintenanceStore.toHalfWidthLower(String(model ?? '').replace(/　/g, ' '));
        return ['空欄', '無し', '無', 'なし', 'ナシ', '-', '?'].includes(key) ? '' : key;
    }

    getOtherSameModelMachineIds(machine, machines = this.getMachines(true)) {
        const model = MaintenanceStore.machineModelKey(machine?.model);
        const ids = new Set();
        if (!model) return ids;
        for (const other of machines) {
            if (String(other.id) !== String(machine.id) && MaintenanceStore.machineModelKey(other.model) === model) {
                ids.add(String(other.id));
            }
        }
        return ids;
    }

    addMachine(name, model, remarks = '', photo = '', category = '', lineNo = '', manufacturer = '') {
        const machine = {
            id: this.generateId(),
            name,
            model,
            remarks,
            photo,
            category,
            lineNo,
            manufacturer,
            deleted: false,
            createdAt: Date.now()
        };
        this.activeData.machines.push(machine);
        this.save();
        return machine;
    }

    hardDeleteMachine(id) {
        const dept = this.activeData;
        const sameId = value => String(value) === String(id);
        const machine = dept.machines.find(m => sameId(m.id));
        if (!machine) return;
        const retiredTasks = (dept.tasks || []).filter(task => sameId(task.machineId));
        const retiredIds = new Set(retiredTasks.map(task => String(task.id)));
        const findTask = MaintenanceStore.scheduledTaskLookup(dept.tasks);
        const ambiguousIds = new Set();
        for (const record of [...dept.history, ...(dept.manualGuideDrafts || [])]) {
            const taskId = String(record.taskId ?? '');
            const task = taskId && retiredIds.has(taskId) ? findTask(record.taskId, record.machineId) : null;
            if (record.machineId == null || record.machineId === '') {
                if (!task) {
                    if (retiredIds.has(taskId)) ambiguousIds.add(taskId);
                    continue;
                }
                record.machineId = machine.id;
            }
            if (!sameId(record.machineId)) continue;
            if (task) {
                record.taskContent ||= task.content || '定期メンテナンス';
                if (task.skillKey) record.skillKey = task.skillKey;
            }
            record.retiredMachineId = machine.id;
            record.machineName = machine.name;
            record.machineModel = machine.model || '';
            record.lineNo ||= machine.lineNo || '';
            record.machineCategory ||= machine.category || '';
        }
        for (const task of retiredTasks) {
            if (this.isMaintenanceTaskArchived(task.id, task)) {
                this.setMaintenanceTaskArchived(task.id, this.getMaintenanceTaskSelection(task.id, machine.id), false);
            }
            if (ambiguousIds.has(String(task.id))) {
                // Keep the former owner in lookups so an unassigned report cannot become another machine's completion.
                task.deleted = true;
                task.scheduleCancelled = true;
            }
        }
        dept.tasks = dept.tasks.filter(task => !sameId(task.machineId) || ambiguousIds.has(String(task.id)));
        dept.machines = dept.machines.filter(m => !sameId(m.id));
        this.save();
    }

    updateMachine(id, updates) {
        const index = this.activeData.machines.findIndex(m => String(m.id) === String(id));
        if (index !== -1) {
            this.activeData.machines[index] = { ...this.activeData.machines[index], ...updates };
            this.save();
        }
    }

    // --- Tasks ---
    getTasks(machineId = null, { includeArchivedMachines = false } = {}) {
        const machineIds = new Set(this.getMachines(includeArchivedMachines).map(machine => String(machine.id)));
        return this.activeData.tasks.filter(task => !task.deleted && machineIds.has(String(task.machineId))
            && (machineId == null || String(task.machineId) === String(machineId))
            && !this.isMaintenanceTaskArchived(task.id, task));
    }

    addTask(machineId, content, periodDays, startDate) {
        const task = {
            id: this.generateId(),
            machineId,
            content,
            periodDays: parseInt(periodDays) || 0,
            startDate: startDate ?? MaintenanceStore.toLocalDateString(),
            deleted: false
        };
        this.activeData.tasks.push(task);
        this.save();
        return task;
    }

    // --- History ---
    getHistory(filters = {}) {
        let history = [...this.activeData.history].sort((a, b) => new Date(b.date) - new Date(a.date));
        
        if (filters.machineId != null && filters.machineId !== '') {
            history = history.filter(h => String(h.machineId ?? '') === String(filters.machineId));
        }
        if (filters.search) {
            const query = filters.search.toLowerCase();
            history = history.filter(h => 
                (h.notes && h.notes.toLowerCase().includes(query)) ||
                (h.errorContent && h.errorContent.toLowerCase().includes(query))
            );
        }
        return history;
    }

    static getRetainedWorkerCandidates(department) {
        if (Array.isArray(department.workerCandidates)) return department.workerCandidates;
        // Older worker-only initialization files assigned worker_1, worker_2, ... in the ToDo roster.
        return [department.localTodoWorkers, department.localTodoPastWorkers]
            .filter(Array.isArray).flat()
            .filter(worker => /^worker_[1-9]\d*$/.test(worker?.id) && typeof worker.name === 'string')
            .map(worker => worker.name);
    }

    // Build the exact edits before asking. Verify the same plan inside the queued transaction.
    static memberRenamePlan(d, from, to) {
        const safe = name => name && name === name.trim() && !/[,，、/／;；\r\n]/.test(name)
            && !Object.hasOwn(Object.prototype, name) && !['prototype', '共通・未設定'].includes(name);
        if (!safe(from) || !safe(to) || from === to) throw Error('1人分の名前を入力してください。区切り文字は使用できません。');
        const exact = (v, name) => typeof v === 'string' && v.trim() === name;
        const presets = d.shiftNotebookGroupPresets || [];
        if (!presets.some(p => p.members?.some(n => exact(n, from)))) throw Error('変更元が見つかりません。人名管理を開き直してください。');
        const duplicate = () => { throw Error('変更先の名前は他の名簿・記録・評価にあります。別の人の記録と混ざらないよう変更を中止しました。'); };
        if ([...(d.deletedWorkers || []), ...(d.archivedWorkers || [])].some(n => exact(n, from)))
            throw Error('変更元は除外または削除された作業者です。作業者の設定を確認してください。');
        const maps = [d.shiftNotebookMemberTypes, d.skillEvaluations, d.outlookAssist?.draftsByWorker,
            d.outlookAssist?.draftPagesByWorker, d.outlookAssist?.draftPageIndexByWorker,
            d.outlookAssist?.insertHistoryByWorker, d.outlookAssist?.dateFormatByWorker].filter(Boolean);
        if (maps.some(m => Object.keys(m).some(k => exact(k, to))) || (d.deletedWorkers || []).includes(to)
            || (d.archivedWorkers || []).includes(to)) duplicate();
        const edits = [], changes = [], counts = new Map();
        const add = (label, ref, fn) => {
            counts.set(label, (counts.get(label) || 0) + 1);
            changes.push([label, ref]);
            edits.push(fn);
        };
        const one = v => {
            if (exact(v,to)) duplicate();
            return exact(v,from) ? to : v;
        };
        const names = v => typeof v === 'string' ? v.split(/([,，、/／;；\r\n]+)/).map(one).join('') : v;
        const field = (label, item, key, multiple = false) => {
            if (!item || item[key] == null) return;
            const value = item[key], convert = multiple ? names : one;
            const next = Array.isArray(value) ? value.map(convert) : convert(value);
            if (Array.isArray(value) ? value.some((v,i) => v !== next[i]) : value !== next) {
                add(label, [item.id,key,value], () => { item[key] = next; });
            }
        };
        for (const p of presets) field('班名簿', p, 'members');
        for (const key of ['workerCandidates','shiftNotebookMemberOrder']) field('人名設定', d, key, true);
        for (const worker of [...(d.localTodoWorkers || []), ...(d.localTodoPastWorkers || [])]) field('ToDo作業者',worker,'name');
        for (const task of d.tasks || []) field('予定',task,'workers',true);
        for (const record of d.history || []) field('作業履歴',record,'workers',true);
        for (const e of d.skillEvaluationHistory || []) field('評価履歴',e,'worker');
        for (const day of Object.values(d.shiftNotebooks || {})) for (const shift of ['early','late','night']) {
            for (const k of ['members','absentMembers']) field('連絡帳',day?.[shift],k);
        }
        for (const k of ['tipsNotes','tipsMapCircleViews','tipsEmptyBranches']) {
            for (const note of d[k] || []) field('TIPS',note,'owner');
        }
        field('Outlook入力補助',d.outlookAssist,'selectedWorker');
        for (const [label, map] of [['社員区分',d.shiftNotebookMemberTypes], ['スキル評価',d.skillEvaluations],
            ['入力補助の下書き',d.outlookAssist?.draftsByWorker],
            ['入力補助のページ',d.outlookAssist?.draftPagesByWorker],
            ['入力補助の表示位置',d.outlookAssist?.draftPageIndexByWorker],
            ['入力補助の差し込み履歴',d.outlookAssist?.insertHistoryByWorker],
            ['入力補助の日付形式',d.outlookAssist?.dateFormatByWorker]]) {
            if (map && Object.hasOwn(map,from)) add(label,map[from],()=>{map[to]=map[from];delete map[from];});
        }
        const flags = d.outlookAssist?.copyStatus || {};
        for (const key of Object.keys(flags)) {
            if (key !== from && !(key.startsWith(from + '::') && /^(?:\d+|page_[\w-]+)$/.test(key.slice(from.length + 2)))) continue;
            const target = to + key.slice(from.length);
            if (Object.hasOwn(flags, target)) duplicate();
            add('入力補助のコピー状況', [key,flags[key]], () => { flags[target] = flags[key]; delete flags[key]; });
        }
        for (const order of d.partOrders || []) {
            if (exact(order.orderedBy,to)) duplicate();
            if (!exact(order.orderedBy,from)) continue;
            add('発注履歴', [order.id,order.orderedBy], () => {
                (order.ordererHistory ||= []).push({from, to, changedAt:new Date().toISOString()});
                order.orderedBy = to;
            });
        }
        for (const move of d.partStockMovements || []) {
            if (exact(move.worker,to)) duplicate();
            if (!exact(move.worker,from)) continue;
            add('入出庫履歴', [move.id,move.worker], () => {
                (move.noteCorrections ||= []).push({worker:move.worker,memo:move.memo || '',changedAt:new Date().toISOString()});
                move.worker = to;
            });
        }
        return { key:JSON.stringify([from,to,changes]), counts, apply() { edits.forEach(change => change()); } };
    }

    getShiftNotebookPresetMemberNames({ raw = false, coreOnly = false } = {}) {
        const department = this.activeData;
        const types = department.shiftNotebookMemberTypes || {};
        const names = new Set();
        for (const preset of department.shiftNotebookGroupPresets || []) {
            if (!Array.isArray(preset?.members)) continue;
            for (const member of preset.members) {
                const name = String(member || '').trim();
                if (name && (!coreOnly || types[name] !== 'support')) names.add(name);
            }
        }
        const list = [...names];
        if (raw) return list.sort((a, b) => a.localeCompare(b, 'ja'));
        const order = Array.isArray(department.shiftNotebookMemberOrder) ? department.shiftNotebookMemberOrder : [];
        const position = name => {
            const index = order.indexOf(name);
            return index < 0 ? order.length : index;
        };
        return list.sort((a, b) => Number(types[a] === 'support') - Number(types[b] === 'support')
            || position(a) - position(b) || a.localeCompare(b, 'ja'));
    }

    getWorkers(department = this.activeData) {
        const workerSet = new Set();
        const deleted = new Set(Array.isArray(department.deletedWorkers) ? department.deletedWorkers : []);
        const addNames = values => {
            for (const value of Array.isArray(values) ? values : [values]) {
                if (typeof value !== 'string') continue;
                for (const worker of value.split(/[,，、/／;；\r\n]+/)) {
                    const name = worker.trim();
                    if (name && !deleted.has(name)) workerSet.add(name);
                }
            }
        };
        addNames(MaintenanceStore.getRetainedWorkerCandidates(department));
        if (Array.isArray(department.history)) department.history.forEach(h => addNames(h?.workers));
        return Array.from(workerSet).sort();
    }

    getLastSuddenCategory() {
        const sudden = this.activeData.history.filter(h => h.isSudden && h.machineCategory).sort((a,b) => new Date(b.date) - new Date(a.date))[0];
        return sudden ? sudden.machineCategory : '';
    }

    addHistoryRecord(record) {
        const rawTime = record.workTime == null ? '' : String(record.workTime).trim();
        if (rawTime && (!/^\d+(?:\.\d+)?$/.test(rawTime) || !Number.isFinite(Number(rawTime)))) {
            throw new Error('作業時間は0以上の数値で入力してください。');
        }
        const newRecord = {
            id: this.generateId(),
            taskId: record.taskId === '' ? null : record.taskId ?? null,
            taskContent: record.taskContent || '', // Fallback for deleted tasks
            machineId: this.activeData.machines?.find(machine => String(machine.id) === String(record.machineId))?.id ?? record.machineId,
            date: record.date || MaintenanceStore.toLocalDateString(),
            scheduledDate: record.scheduledDate || '',
            ...(Number.isInteger(record.scheduledPeriodDays) ? { scheduledPeriodDays: record.scheduledPeriodDays } : {}),
            notes: record.notes || '',
            isSudden: !!record.isSudden,
            errorNo: record.errorNo || '',
            errorContent: record.errorContent || '',
            cause: record.cause || '',
            workers: record.workers || [],
            replacedParts: record.replacedParts || [],
            stockTracking: 'ledger',
            photos: record.photos || [],
            workTime: rawTime ? Number(rawTime) : 0,
            ...(typeof record.workTimeManualOverride === 'boolean' ? { workTimeManualOverride: record.workTimeManualOverride } : {}),
            startTime: record.startTime || '',
            endTime: record.endTime || '',
            isSingleMaintenance: !!record.isSingleMaintenance,
            isDokatei: !!record.isDokatei,
            isNonProductionStop: !!record.isNonProductionStop,
            category: record.category || 'other',
            machineCategory: record.machineCategory || '',
            lineNo: record.lineNo || '', // New: 1-9 line selection
            isFirstTime: record.isFirstTime !== false,
            ...(record.isFirstTime === false && record.recurrenceGroup?.groupId
                ? { recurrenceGroup: { ...record.recurrenceGroup } } : {}),
            vendor: record.vendor || '',
            unitPrice: record.unitPrice || '',
            createdAt: new Date().toISOString()
        };
        MaintenanceStore.historyPriceRecorder(this.activeData)(newRecord);
        this.activeData.history.push(newRecord);
        this.save();
        return newRecord;
    }

    // --- Worker Archive Management ---
    toggleWorkerArchive(name) {
        if (this.isWorkerDeleted(name)) return;
        if (!this.activeData.archivedWorkers) this.activeData.archivedWorkers = [];
        const idx = this.activeData.archivedWorkers.indexOf(name);
        if (idx === -1) {
            this.activeData.archivedWorkers.push(name);
        } else {
            this.activeData.archivedWorkers.splice(idx, 1);
        }
        this.save();
    }

    isWorkerArchived(name) {
        return (this.activeData.archivedWorkers || []).includes(name) || this.isWorkerDeleted(name);
    }

    isWorkerDeleted(name) {
        return (this.activeData.deletedWorkers || []).includes(name);
    }

    hardDeleteWorker(name) {
        const dept = this.activeData;
        dept.deletedWorkers = [...new Set([...(dept.deletedWorkers || []), name])];
        if (dept.workerCandidates) dept.workerCandidates = dept.workerCandidates.filter(worker => worker !== name);
        dept.archivedWorkers = (dept.archivedWorkers || []).filter(w => w !== name);
        if (dept.skillEvaluations) delete dept.skillEvaluations[name];
        if (dept.skillEvaluationHistory) dept.skillEvaluationHistory = dept.skillEvaluationHistory.filter(change => change.worker !== name);
        this.save();
    }

    // --- Task Archive Management (Skill Map) ---
    toggleTaskArchive(taskKey) {
        const archived = this.activeData.archivedTasks ||= [];
        if (this.isTaskArchived(taskKey)) this.activeData.archivedTasks = archived.filter(key => String(key) !== String(taskKey));
        else archived.push(taskKey);
        this.save();
    }

    isTaskArchived(taskKey) {
        return (this.activeData.archivedTasks || []).some(key => String(key) === String(taskKey));
    }

    hardDeleteTask(taskKey) {
        const dept = this.activeData;
        if (dept.manualSkills) dept.manualSkills = dept.manualSkills.filter(item => String(item.id) !== String(taskKey));
        dept.deletedSkillKeys = [...new Set([...(dept.deletedSkillKeys || []), taskKey])];
        dept.archivedTasks = (dept.archivedTasks || []).filter(key => String(key) !== String(taskKey));
        for (const ratings of Object.values(dept.skillEvaluations || {})) delete ratings[taskKey];
        if (dept.skillEvaluationHistory) dept.skillEvaluationHistory = dept.skillEvaluationHistory.filter(change => String(change.taskKey) !== String(taskKey));
        this.save();
    }

    // --- Parts Archive Management ---
    getPartArchiveLookup() {
        const entries = this.activeData.archivedParts || [];
        if (!entries.length) return () => -1;
        const physical = new Set(), spellings = new Map(), archived = new Map();
        const normalize = MaintenanceStore.normalizePartText;
        const key = (name, model) => name + '::' + (model || '');
        for (const part of this.activeData.partsMaster || []) {
            const card = key(part.name, part.model);
            physical.add(card);
            const normalized = normalize(card);
            if (!spellings.has(normalized)) spellings.set(normalized, card);
        }
        // Resolve old spellings only if no exact physical card owns that spelling.
        const owner = card => physical.has(card) ? card : spellings.get(normalize(card)) ?? normalize(card);
        entries.forEach((card, i) => {
            if (typeof card === 'string' && !archived.has(owner(card))) archived.set(owner(card), i);
        });
        return (name, model) => archived.get(owner(key(name, model))) ?? -1;
    }

    getArchivedPartIndex(name, model) {
        return this.getPartArchiveLookup()(name, model);
    }

    togglePartArchive(name, model) {
        if (!this.activeData.archivedParts) this.activeData.archivedParts = [];
        const key = `${name}::${model || ''}`;
        const idx = this.getArchivedPartIndex(name, model);
        if (idx === -1) {
            this.assertNoPendingPartOrders(name, model);
            this.activeData.archivedParts.push(key);
        } else {
            this.activeData.archivedParts.splice(idx, 1);
        }
        this.save();
    }

    isPartArchived(name, model) {
        return this.getArchivedPartIndex(name, model) >= 0;
    }

    getRetiredPartFilter() {
        const data = this.activeData;
        if (!data.archivedParts?.length && !data.deletedPartKeys?.length) return () => false;
        const archiveIndex = this.getPartArchiveLookup();
        const keys = new Set((data.deletedPartKeys || []).map(MaintenanceStore.normalizePartText));
        const retired = (name, model) => archiveIndex(name, model) >= 0
            || keys.has(MaintenanceStore.partIdentityKey(name, model));
        // A distinct physical card takes precedence over an alias with the same name and model.
        for (const master of data.partsMaster || []) {
            if (!master.seeds?.length || !retired(master.name, master.model)) continue;
            for (const alias of master.seeds) {
                if (this.getPartMaster(alias.name, alias.model) === master) keys.add(MaintenanceStore.partIdentityKey(alias.name, alias.model));
            }
        }
        return retired;
    }

    isPartRetired(name, model) {
        return this.getRetiredPartFilter()(name, model);
    }

    clearPartDeletion(part) {
        const data = this.activeData;
        if (!data.deletedPartKeys?.length) return;
        const registered = new Set([part, ...(part.seeds || [])].map(p => MaintenanceStore.partIdentityKey(p.name, p.model)));
        // Backups predating detachedPart can still have a deletion marker before re-registration.
        const removed = new Set(data.deletedPartKeys.map(MaintenanceStore.normalizePartText).filter(key => registered.has(key)));
        if (removed.size) {
            this.detachPartRecords(removed);
            part.stockCardId = this.generateId();
        }
        data.deletedPartKeys = data.deletedPartKeys.filter(key => !registered.has(MaintenanceStore.normalizePartText(key)));
    }

    detachPartRecords(keys, target = null) {
        const data = this.activeData;
        const owns = (name, model) => keys.has(MaintenanceStore.partIdentityKey(name, model))
            && (!target || this.getPartMaster(name, model) === target);
        const orders = (data.partOrders || []).filter(order => owns(order.name, order.model));
        if (orders.some(order => MaintenanceStore.partOrderStatus(order).remaining > 0)) {
            throw Error('未入荷の発注があります。発注リストを確認してください。');
        }
        for (const order of orders) order.detachedPart = true;
        for (const move of data.partStockMovements || []) {
            if (owns(move.partName, move.partModel)) move.detachedPart = true;
        }
        // Legacy reports may have no movement ID. Keep the original usage and costs for reporting.
        for (const record of data.history || []) {
            for (const p of record.replacedParts || []) {
                if (!owns(p.name, p.model)) continue;
                const key = MaintenanceStore.partIdentityKey(p.name, p.model);
                if (!record.detachedStockParts?.includes(key)) (record.detachedStockParts ??= []).push(key);
            }
        }
        for (const log of data.historyImportLogs || []) {
            for (const correction of log.undo?.corrections || []) {
                for (const move of correction.movements || []) {
                    if (owns(move.name, move.model)) move.detachedPart = true;
                }
            }
            for (const change of log.undo?.partsMaster || []) {
                if (change.after && owns(change.after.name, change.after.model)) change.detachedPart = true;
            }
        }
    }

    hardDeletePart(name, model) {
        this.assertNoPendingPartOrders(name, model);
        const data = this.activeData;
        const key = MaintenanceStore.partIdentityKey(name, model);
        const deleted = new Set(data.deletedPartKeys || []);
        const archived = this.getArchivedPartIndex(name, model);
        const masters = data.partsMaster || [];
        const target = masters.find(p => p.name === name && (p.model || '') === (model || ''))
            || masters.find(p => MaintenanceStore.partIdentityKey(p.name, p.model) === key);
        if (target) {
            this.assertNoPendingPartOrders(target.name, target.model);
            // A reused name and model must never reconnect a past receipt to a new card.
            const keys = new Set([key]);
            for (const alias of target.seeds || []) {
                if (this.getPartMaster(alias.name, alias.model) === target) keys.add(MaintenanceStore.partIdentityKey(alias.name, alias.model));
            }
            this.detachPartRecords(keys, target);
            data.partsMaster = masters.filter(p => p !== target);
            const retained = new Set(data.partsMaster.map(p => MaintenanceStore.partIdentityKey(p.name, p.model)));
            for (const identity of keys) if (!retained.has(identity)) deleted.add(identity);
        } else deleted.add(key);
        if (archived >= 0) data.archivedParts.splice(archived, 1);
        data.deletedPartKeys = [...deleted];
        this.save();
    }

    // --- Maintenance Task (Cycle Setting) Archive Management ---
    getMaintenanceTaskSelection(id, machineId) {
        const matches = (this.activeData.tasks || []).filter(t => String(t.id) === String(id));
        const scoped = machineId != null && machineId !== '';
        const targets = scoped ? matches.filter(t => String(t.machineId) === String(machineId)) : matches;
        if (targets.length > 1) throw new Error('対象の周期設定を特定できません。機械と予定を選び直してください。');
        if (scoped && !targets.length) throw new Error('選択した機械の周期設定が見つかりません。');
        return { task: targets[0], matches };
    }

    setMaintenanceTaskArchived(id, { task, matches }, archived) {
        const dept = this.activeData;
        const legacy = dept.archivedMaintenanceTasks || [];
        if (legacy.some(key => String(key) === String(id))) {
            dept.archivedMaintenanceTasks = legacy.filter(key => String(key) !== String(id));
            // A legacy ID-only entry covered every owner. Preserve the other owners.
            for (const other of matches) if (other !== task) other.scheduleArchived = true;
        }
        if (!task) return;
        if (archived && matches.length > 1) task.scheduleArchived = true;
        else {
            delete task.scheduleArchived;
            if (archived) (dept.archivedMaintenanceTasks ||= []).push(task.id);
        }
    }

    toggleMaintenanceTaskArchive(id, machineId) {
        const selection = this.getMaintenanceTaskSelection(id, machineId);
        if (!selection.task) throw new Error('対象の周期設定が見つかりません。');
        this.freezeTaskContentInHistory(id, machineId, selection);
        this.setMaintenanceTaskArchived(id, selection, !this.isMaintenanceTaskArchived(id, selection.task));
        this.save();
    }

    isMaintenanceTaskArchived(id, task) {
        if ((this.activeData.archivedMaintenanceTasks || []).some(value => String(value) === String(id))) return true;
        if (task) return !!task.scheduleArchived;
        return (this.activeData.tasks || []).some(t => t.scheduleArchived && String(t.id) === String(id));
    }

    getArchivedMaintenanceTaskEntries() {
        const legacy = new Map((this.activeData.archivedMaintenanceTasks || []).map(id => [String(id), id]));
        const tasks = this.activeData.tasks || [];
        const entries = tasks.filter(task => task.scheduleArchived || legacy.has(String(task.id))).map(task => ({ id: task.id, task }));
        for (const { id } of entries) legacy.delete(String(id));
        for (const id of legacy.values()) entries.push({ id });
        return entries;
    }

    freezeTaskContentInHistory(id, machineId, { task, matches } = this.getMaintenanceTaskSelection(id, machineId)) {
        if (!task) return;
        (this.activeData.history || []).forEach(h => {
            if (h.taskId == null || String(h.taskId) !== String(id)) return;
            const owner = String(h.machineId ?? '');
            if (owner ? owner !== String(task.machineId) : matches.length !== 1) return;
            if (!h.taskContent) h.taskContent = task.content || '定期メンテナンス';
            if (task.skillKey) h.skillKey = task.skillKey;
        });
    }

    static scheduledTaskLookup(tasks = []) {
        const byId = new Map();
        for (const task of tasks) {
            if (task.id == null || task.id === '') continue;
            const id = String(task.id), owner = String(task.machineId ?? '');
            if (!byId.has(id)) byId.set(id, new Map());
            const owners = byId.get(id);
            if (!owners.has(owner)) owners.set(owner, task);
        }
        return (id, machineId) => {
            const owners = byId.get(String(id ?? ''));
            if (machineId != null && machineId !== '') return owners?.get(String(machineId));
            return owners?.size === 1 ? owners.values().next().value : undefined;
        };
    }

    static preserveTaskSkill(dept, task, findTask = MaintenanceStore.scheduledTaskLookup(dept.tasks)) {
        const legacyKey = `schedule:${encodeURIComponent(task.id)}`;
        if (task.skillKey && task.skillKey !== legacyKey) return;
        const stableKey = `${legacyKey}:${encodeURIComponent(task.machineId ?? '')}`;
        const sameTask = record => findTask(record.taskId, record.machineId) === task;
        const records = (dept.history || []).filter(sameTask);
        const keyFor = title => `${task.machineId}__${title}`;
        const currentKey = keyFor(task.content);
        const sharedKeys = new Set((dept.tasks || [])
            .filter(other => other !== task && !other.skillKey && String(other.machineId) === String(task.machineId))
            .map(other => keyFor(other.content)));
        for (const h of dept.history || []) {
            if (h.skillKey || findTask(h.taskId, h.machineId) || String(h.machineId) !== String(task.machineId)) continue;
            if (h.taskContent) sharedKeys.add(keyFor(h.taskContent));
            sharedKeys.add(keyFor(h.errorContent || h.notes));
        }
        const keys = new Set([currentKey]);
        for (const h of records) {
            if (h.taskContent && !sharedKeys.has(keyFor(h.taskContent))) keys.add(keyFor(h.taskContent));
            h.skillKey = stableKey;
        }
        if (task.skillKey === legacyKey) {
            // Prefer surviving equipment-specific ratings. Keep the old shared data until its last reference migrates.
            keys.add(legacyKey);
            if ((dept.tasks || []).some(other => other !== task && other.skillKey === legacyKey)
                || (dept.history || []).some(h => h.skillKey === legacyKey)) sharedKeys.add(legacyKey);
        }
        MaintenanceStore.moveSkillKeys(dept, keys, stableKey, sharedKeys, task.skillKey === legacyKey ? legacyKey : '');
        task.skillKey = stableKey;
    }

    static moveSkillKeys(dept, keys, stableKey, sharedKeys = new Set(), lastPriorityKey = '') {
        const updatedRatings = { ...dept.skillEvaluations };
        for (const [worker, ratings] of Object.entries(updatedRatings)) {
            const matching = [...keys].filter(key => Object.hasOwn(ratings, key));
            if (!matching.length) continue;
            const next = { ...ratings, [stableKey]: ratings[stableKey] ?? ratings[matching[0]] };
            for (const key of matching) if (!sharedKeys.has(key)) delete next[key];
            updatedRatings[worker] = next;
        }
        if (dept.skillEvaluations) dept.skillEvaluations = updatedRatings;
        if (dept.skillEvaluationHistory?.length) {
            const history = dept.skillEvaluationHistory;
            const retained = history.filter(entry => !keys.has(entry.taskKey) || sharedKeys.has(entry.taskKey));
            const known = new Set(retained.filter(entry => entry.taskKey === stableKey).map(entry => JSON.stringify([entry.worker, entry.date])));
            const changes = lastPriorityKey ? [...history].sort((a, b) => Number(a.taskKey === lastPriorityKey) - Number(b.taskKey === lastPriorityKey)) : history;
            for (const entry of changes) {
                const day = JSON.stringify([entry.worker, entry.date]);
                if (!keys.has(entry.taskKey) || known.has(day)) continue;
                known.add(day);
                retained.push({ ...entry, taskKey: stableKey });
            }
            dept.skillEvaluationHistory = retained;
        }
        for (const field of ['archivedTasks', 'deletedSkillKeys']) {
            if (dept[field]?.some(key => keys.has(key))) {
                dept[field] = [...new Set([...dept[field].filter(key => !keys.has(key) || sharedKeys.has(key)), stableKey])];
            }
        }
    }

    static reconcileLegacySkillOwners(dept, findTask) {
        const savedKeys = new Set([
            ...Object.values(dept.skillEvaluations || {}).flatMap(ratings => Object.keys(ratings || {})),
            ...(dept.skillEvaluationHistory || []).map(entry => entry.taskKey),
            ...(dept.archivedTasks || []), ...(dept.deletedSkillKeys || [])
        ]);
        if (!savedKeys.size) return;
        const targets = new Map();
        const reserved = new Set((dept.manualSkills || []).map(skill => skill.id));
        for (const h of dept.history || []) {
            const task = h.isManualGuide ? null : findTask(h.taskId, h.machineId);
            const explicitKey = task?.skillKey || h.skillKey;
            if (explicitKey) reserved.add(explicitKey);
            const title = task?.content || h.taskContent || (h.taskId != null && h.taskId !== '' ? '定期メンテナンス' : '');
            if (task && task.machineId != null && task.machineId !== '' && (h.machineId == null || h.machineId === '')) {
                const oldKey = `${h.machineId}__${title}`;
                if (!savedKeys.has(oldKey)) continue;
                const newKey = explicitKey || `${task.machineId}__${title}`;
                if (!targets.has(oldKey)) targets.set(oldKey, new Set());
                targets.get(oldKey).add(newKey);
            } else {
                // An independent record can still use the same spelling.
                for (const label of [title, h.errorContent || h.notes || '突発対応']) reserved.add(`${h.machineId}__${label}`);
            }
        }
        const groups = new Map();
        for (const [oldKey, candidates] of targets) {
            if (candidates.size !== 1 || reserved.has(oldKey)) continue;
            const [newKey] = candidates;
            if (newKey === oldKey) continue;
            if (!groups.has(newKey)) groups.set(newKey, new Set());
            groups.get(newKey).add(oldKey);
        }
        for (const [newKey, oldKeys] of groups) MaintenanceStore.moveSkillKeys(dept, oldKeys, newKey);
    }

    static restoreRenamedTaskSkills(dept) {
        const tasks = dept.tasks || [];
        const findTask = MaintenanceStore.scheduledTaskLookup(tasks);
        MaintenanceStore.reconcileLegacySkillOwners(dept, findTask);
        const renamed = new Set(tasks.filter(task => task.skillKey === `schedule:${encodeURIComponent(task.id)}`));
        for (const h of dept.history || []) {
            const task = findTask(h.taskId, h.machineId);
            if (task && !task.skillKey && h.taskContent && h.taskContent !== task.content) renamed.add(task);
        }
        for (const task of renamed) MaintenanceStore.preserveTaskSkill(dept, task, findTask);
    }

    softDeleteMaintenanceTask(id, machineId) {
        const selection = this.getMaintenanceTaskSelection(id, machineId);
        if (!selection.task) throw new Error('対象の周期設定が見つかりません。');
        this.freezeTaskContentInHistory(id, machineId, selection);
        selection.task.deleted = true;
        this.setMaintenanceTaskArchived(id, selection, false);
        this.save();
    }

    hardDeleteMaintenanceTask(id, machineId) {
        const selection = this.getMaintenanceTaskSelection(id, machineId);
        const { task, matches } = selection;
        this.freezeTaskContentInHistory(id, machineId, selection);
        this.setMaintenanceTaskArchived(id, selection, false);
        if (task) {
            const referenced = record => record.taskId != null && String(record.taskId) === String(id);
            const retainOneOff = (parseInt(task.periodDays) || 0) <= 0 &&
                ((this.activeData.history || []).some(referenced) || (this.activeData.manualGuideDrafts || []).some(referenced));
            if (matches.length > 1 || retainOneOff) {
                // Keep ownership and historical one-off dates available to completion lookups.
                task.deleted = true;
                task.scheduleCancelled = true;
            } else {
                this.activeData.tasks = this.activeData.tasks.filter(t => t !== task);
            }
        }
        this.save();
    }

    // --- Guide (Procedure) Archive Management ---
    toggleGuideArchive(id) {
        if (!this.activeData.archivedGuides) this.activeData.archivedGuides = [];
        const idx = this.activeData.archivedGuides.findIndex(key => String(key) === String(id));
        if (idx === -1) {
            this.activeData.archivedGuides.push(id);
        } else {
            this.activeData.archivedGuides.splice(idx, 1);
        }
        this.save();
    }

    isGuideArchived(id) {
        return (this.activeData.archivedGuides || []).some(key => String(key) === String(id));
    }

    hardDeleteGuide(id) {
        if (this.activeData.archivedGuides) {
            this.activeData.archivedGuides = this.activeData.archivedGuides.filter(x => String(x) !== String(id));
        }
        // Guides are stored within history objects
        const hIndex = this.activeData.history.findIndex(h => String(h.id) === String(id));
        if (hIndex !== -1) {
            if (this.activeData.history[hIndex].isManualGuide) {
                this.activeData.history.splice(hIndex, 1);
            } else {
                delete this.activeData.history[hIndex].guide;
            }
        }
        this.save();
    }

    // --- Suggestion Archive Management ---
    toggleArchivedSuggestion(kind, value) {
        if (!this.activeData.archivedSuggestions) {
            this.activeData.archivedSuggestions = { errorNo: [], content: [], cause: [], notes: [], workers: [], partName: [], partModel: [] };
        }
        if (!this.activeData.archivedSuggestions[kind]) {
            this.activeData.archivedSuggestions[kind] = [];
        }
        const idx = this.activeData.archivedSuggestions[kind].indexOf(value);
        if (idx === -1) {
            this.activeData.archivedSuggestions[kind].push(value);
        } else {
            this.activeData.archivedSuggestions[kind].splice(idx, 1);
        }
        this.save();
    }

    // --- Machine Category Archive Management ---
    toggleMachineCategoryArchive(name) {
        if (!this.activeData.archivedMachineCategories) this.activeData.archivedMachineCategories = [];
        if (!this.activeData.machineCategories) this.activeData.machineCategories = [];
        
        const normName = MaintenanceStore.toFullWidthUpper(name);
        const idx = this.activeData.archivedMachineCategories.indexOf(normName);
        
        if (idx !== -1) {
            // Restore
            this.activeData.archivedMachineCategories.splice(idx, 1);
            if (!this.activeData.machineCategories.includes(normName)) {
                this.activeData.machineCategories.push(normName);
                this.activeData.machineCategories.sort();
            }
        } else {
            // Archive
            if (!this.activeData.archivedMachineCategories.includes(normName)) {
                this.activeData.archivedMachineCategories.push(normName);
            }
            this.activeData.machineCategories = this.activeData.machineCategories.filter(c => c !== normName);
        }
        this.save();
    }

    addMachineCategory(name) {
        if (!this.activeData.machineCategories) this.activeData.machineCategories = [];
        const normName = MaintenanceStore.toFullWidthUpper(name);
        if (normName && !this.activeData.machineCategories.includes(normName) && !(this.activeData.archivedMachineCategories || []).includes(normName)) {
            this.activeData.machineCategories.push(normName);
            this.activeData.machineCategories.sort();
            this.save();
            return true;
        }
        return false;
    }

    getMachineCategories() {
        return (this.activeData.machineCategories || []).sort();
    }


    // --- Import / Export ---
    isImageDataUrl(value) {
        return typeof value === 'string' && /^data:image\/[a-z0-9.+-]+;base64,/i.test(value);
    }

    estimateDataUrlBytes(value) {
        if (!this.isImageDataUrl(value)) return 0;
        const base64 = value.slice(value.indexOf(',') + 1).replace(/\s/g, '');
        const padding = base64.endsWith('==') ? 2 : (base64.endsWith('=') ? 1 : 0);
        return Math.max(0, Math.floor(base64.length * 3 / 4) - padding);
    }

    getImageStorageCategory(path = [], key = '') {
        const joined = path.join('.');
        if (joined.includes('photoManagerTrash') || path.includes('tipsTrash')) return 'trash';
        if (joined.includes('imageSourceRecentUsed') || joined.includes('shiftPhotoRecentImageStamps')) return 'recent';
        if (/^original.*src$/i.test(key) || key === 'originalImageSrc') return 'originals';
        if (joined.includes('photoManagerLibrary')) return 'library';
        if (joined.includes('history')) return 'history';
        if (joined.includes('shift') || joined.includes('fiveS') || joined.includes('contact')) return 'notebook';
        return 'other';
    }

    analyzeImageStorage(value = this.data) {
        const categories = {};
        const uniqueSources = new Map();
        let occurrences = 0;
        let embeddedBytes = 0;
        const visit = (node, path = []) => {
            if (!node || typeof node !== 'object') return;
            Object.entries(node).forEach(([key, child]) => {
                const nextPath = [...path, key];
                if (this.isImageDataUrl(child)) {
                    const bytes = this.estimateDataUrlBytes(child);
                    const category = this.getImageStorageCategory(nextPath, key);
                    if (!categories[category]) categories[category] = { count: 0, bytes: 0 };
                    categories[category].count += 1;
                    categories[category].bytes += bytes;
                    occurrences += 1;
                    embeddedBytes += bytes;
                    if (!uniqueSources.has(child)) uniqueSources.set(child, bytes);
                } else if (child && typeof child === 'object') {
                    visit(child, nextPath);
                }
            });
        };
        visit(value);
        const uniqueBytes = Array.from(uniqueSources.values()).reduce((sum, bytes) => sum + bytes, 0);
        return {
            occurrences,
            uniqueCount: uniqueSources.size,
            embeddedBytes,
            uniqueBytes,
            duplicateBytes: Math.max(0, embeddedBytes - uniqueBytes),
            categories
        };
    }

    packImageDataForExport(payload, options = {}) {
        const mode = options.mode === 'light' ? 'light' : 'complete';
        const assets = {};
        const sourceToId = new Map();
        const excluded = { recent: 0, trash: 0, originals: 0 };
        const transientKeys = new Set(['imageSourceRecentUsed', 'shiftPhotoRecentImageStamps']);
        const clone = (node, path = [], parentKey = '') => {
            if (this.isImageDataUrl(node)) {
                let id = sourceToId.get(node);
                if (!id) {
                    id = `img_${sourceToId.size + 1}`;
                    sourceToId.set(node, id);
                    assets[id] = node;
                }
                return `maintenance-image-ref://${id}`;
            }
            if (Array.isArray(node)) return node.map((item, index) => clone(item, [...path, String(index)], parentKey));
            if (!node || typeof node !== 'object') return node;
            const result = {};
            Object.entries(node).forEach(([key, child]) => {
                if (mode === 'light' && transientKeys.has(key)) {
                    excluded.recent += Array.isArray(child) ? child.length : 1;
                    result[key] = [];
                    return;
                }
                if (mode === 'light' && (key === 'photoManagerTrash' || key === 'tipsTrash')) {
                    excluded.trash += Array.isArray(child) ? child.length : 1;
                    result[key] = [];
                    return;
                }
                if (mode === 'light' && key === 'originalImageSrc' && this.isImageDataUrl(child)) {
                    excluded.originals += 1;
                    result[key] = '';
                    return;
                }
                result[key] = clone(child, [...path, key], key);
            });
            return result;
        };
        return { payload: clone(payload), assets, excluded, mode };
    }

    getPackedImageDataIssues(imported) {
        if (!imported || typeof imported !== 'object') return [];
        const assets = imported.imageAssets;
        const issues = [];
        const checkedAssets = new Map();
        if (assets !== undefined && !this.isImportRecord(assets)) {
            issues.push('imageAssets がデータ形式ではありません');
        }
        const visit = (node, path = '') => {
            if (typeof node === 'string' && node.startsWith('maintenance-image-ref://')) {
                const id = node.slice('maintenance-image-ref://'.length);
                const source = this.isImportRecord(assets) && Object.prototype.hasOwnProperty.call(assets, id)
                    ? assets[id] : null;
                if (!checkedAssets.has(id)) {
                    const encoded = this.isImageDataUrl(source) ? source.slice(source.indexOf(',') + 1) : '';
                    checkedAssets.set(id, !!encoded && encoded.length % 4 !== 1 && /^[A-Za-z0-9+/]+={0,2}$/.test(encoded));
                }
                if (!checkedAssets.get(id)) issues.push(`${path || '画像'} の参照 ${id || '(空)'} に有効な画像本体がありません`);
                return;
            }
            if (Array.isArray(node)) {
                node.forEach((item, index) => visit(item, `${path}[${index}]`));
            } else if (node && typeof node === 'object') {
                Object.entries(node).forEach(([key, value]) => {
                    if (key === 'imageAssets') return;
                    visit(value, path ? `${path}.${key}` : key);
                });
            }
        };
        visit(imported);
        return issues;
    }

    hydratePackedImageData(imported) {
        // A rotated legacy backup may have no mainData wrapper. Its checksum
        // belongs to the file, never to the ledger restored from that file.
        if (!imported?.mainData && imported?.backupFormat && imported?.backupIntegrity) {
            delete imported.backupIntegrity;
            delete imported.backupFormat;
        }
        const issues = this.getPackedImageDataIssues(imported);
        if (issues.length) {
            const details = issues.slice(0, 5).join(' / ');
            const rest = issues.length > 5 ? ` / ほか${issues.length - 5}件` : '';
            const error = new Error(`取込画像の参照に異常があります: ${details}${rest}`);
            error.code = 'INVALID_IMPORT_IMAGE_ASSETS';
            error.issues = issues;
            throw error;
        }
        if (!imported || typeof imported !== 'object' || !imported.imageAssets) return imported;
        const assets = imported.imageAssets;
        const hydrate = (node) => {
            if (typeof node === 'string' && node.startsWith('maintenance-image-ref://')) {
                return assets[node.slice('maintenance-image-ref://'.length)] || '';
            }
            if (Array.isArray(node)) return node.map(hydrate);
            if (!node || typeof node !== 'object') return node;
            Object.keys(node).forEach(key => {
                if (key !== 'imageAssets') node[key] = hydrate(node[key]);
            });
            return node;
        };
        const hydrated = hydrate(imported);
        delete hydrated.imageAssets;
        delete hydrated.imageExportMeta;
        return hydrated;
    }

    createOptimizedExport(payload, options = {}) {
        const packed = this.packImageDataForExport(payload, options);
        packed.payload.imageAssets = packed.assets;
        packed.payload.imageExportMeta = {
            format: 'maintenance-image-assets-v1',
            mode: packed.mode,
            createdAt: new Date().toISOString(),
            uniqueImages: Object.keys(packed.assets).length,
            excluded: packed.excluded
        };
        return JSON.stringify(packed.payload, null, 2);
    }

    getRemovableOriginalImageSummary(value = this.data) {
        let count = 0;
        let bytes = 0;
        const unique = new Set();
        const visit = (node) => {
            if (!node || typeof node !== 'object') return;
            if (this.isImageDataUrl(node.originalImageSrc) && this.isImageDataUrl(node.imageSrc)) {
                count += 1;
                if (!unique.has(node.originalImageSrc)) {
                    unique.add(node.originalImageSrc);
                    bytes += this.estimateDataUrlBytes(node.originalImageSrc);
                }
            }
            Object.values(node).forEach(child => {
                if (child && typeof child === 'object') visit(child);
            });
        };
        visit(value);
        return { count, bytes, uniqueCount: unique.size };
    }

    removeStoredOriginalImages(value = this.data) {
        let count = 0;
        const visit = (node) => {
            if (!node || typeof node !== 'object') return;
            if (this.isImageDataUrl(node.originalImageSrc) && this.isImageDataUrl(node.imageSrc)) {
                node.originalImageSrc = '';
                count += 1;
            }
            Object.values(node).forEach(child => {
                if (child && typeof child === 'object') visit(child);
            });
        };
        visit(value);
        if (count) this.save();
        return count;
    }

    getOptionalExportData() {
        const values = {};
        this.lastExportWarnings = [];
        if (this.DB_NAME !== this.primaryDatabase || this.recoveryFile) return values;
        for (const [key, defaultValue, isValid] of [
            ['skillEvaluations', {}, value => this.isStoredRecord(value) && Object.values(value).every(ratings => this.isStoredRecord(ratings))],
            ['manualSkills', [], value => Array.isArray(value) && value.every(item => this.isStoredRecord(item))]
        ]) {
            try {
                const saved = localStorage.getItem(key);
                const value = saved == null ? defaultValue : JSON.parse(saved);
                if (!isValid(value)) throw new Error('保存データの構造が正しくありません。');
                values[key] = value;
            } catch (error) {
                // Keep mainData exportable. Omitting an unreadable field also prevents
                // an import from replacing existing skills with an invented empty value.
                this.lastExportWarnings.push(`${key} を読み込めず、出力から除外しました`);
                console.warn(`Could not include ${key} in JSON export`, error);
            }
        }
        return values;
    }

    getManualSkillMatcher(departments) {
        const machines = departments.flatMap(dept => dept.machines || []);
        const normalize = value => MaintenanceStore.toHalfWidthLower(String(value || ''));
        const machineNames = new Set(machines.map(m => normalize(m.name)));
        const models = new Set(machines.map(m => normalize(m.model)));
        const categories = new Set([...departments.flatMap(dept => dept.machineCategories || []), ...machines.map(m => m.category)].map(normalize));
        const lines = new Set(machines.map(m => String(m.lineNo || '')));
        return skill => {
            const name = normalize(skill.machine), model = normalize(skill.model);
            if (name && name !== '共通') return machineNames.has(name);
            if (model && model !== '-') return models.has(model);
            if (skill.machineCategory) return categories.has(normalize(skill.machineCategory));
            return !skill.lineNo || lines.has(String(skill.lineNo));
        };
    }

    getLegacyDepartmentSkills(dept, legacy, singleDepartment = false, matchesKnownDepartment = null) {
        if (singleDepartment) return legacy;
        const result = {};
        if (legacy.manualSkills) {
            const matches = this.getManualSkillMatcher([dept]);
            // Old manual skills had no department ID. Retain unassignable entries as previously shared skills.
            result.manualSkills = legacy.manualSkills.filter(skill => matches(skill) || (matchesKnownDepartment && !matchesKnownDepartment(skill)));
        }
        if (legacy.skillEvaluations) {
            const machineIds = [...new Set([...(dept.machines || []).map(m => m.id), ...(dept.history || []).map(h => h.machineId),
                ...(dept.tasks || []).map(t => t.machineId)].filter(id => id != null).map(String))];
            const keys = new Set([...(dept.archivedTasks || []), ...(dept.manualSkills || result.manualSkills || []).map(s => s.id),
                ...(dept.tasks || []).map(t => t.skillKey), ...(dept.history || []).map(h => h.skillKey)]);
            const ratings = [];
            for (const [worker, evaluations] of Object.entries(legacy.skillEvaluations)) {
                const entries = Object.entries(evaluations || {}).filter(([key]) =>
                    keys.has(key) || machineIds.some(id => key.startsWith(id + '__')));
                if (entries.length) ratings.push([worker, Object.fromEntries(entries)]);
            }
            result.skillEvaluations = Object.fromEntries(ratings);
        }
        return result;
    }

    static withoutDeletedSkillRatings(evaluations, deletedKeys, deletedWorkers = new Set()) {
        if (!deletedKeys.size && !deletedWorkers.size) return evaluations || {};
        return Object.fromEntries(Object.entries(evaluations || {}).filter(([worker]) => !deletedWorkers.has(worker)).map(([worker, ratings]) => [
            worker, Object.fromEntries(Object.entries(ratings).filter(([key]) => !deletedKeys.has(key)))
        ]));
    }

    static isSkillEvaluationChange(entry) {
        if (typeof entry?.worker !== 'string' || !entry.worker || typeof entry.taskKey !== 'string' || !entry.taskKey
            || typeof entry.value !== 'string' || typeof entry.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(entry.date)) return false;
        if (entry.ratingEdits != null) {
            const grades = ['', '○', '◯', '〇', '△', '×', '✕'];
            if (!Array.isArray(entry.ratingEdits) || !entry.ratingEdits.every(item =>
                typeof item?.at === 'string' && Number.isFinite(Date.parse(item.at))
                && grades.includes(item.before) && grades.includes(item.after)
                && ['rate', 'undo', 'restore'].includes(item.action)
                && ((item.restoreId == null && item.restoreSize == null) ||
                    (item.action === 'restore' && typeof item.restoreId === 'string' && item.restoreId.length > 0
                        && Number.isSafeInteger(item.restoreSize) && item.restoreSize > 1)))) return false;
        }
        const time = Date.parse(entry.date + 'T00:00:00Z');
        return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === entry.date;
    }

    // The graph still reads one end-of-day value. Retain each explicit action
    // separately so a second click on the same day can be inspected and undone.
    static recordSkillEvaluation(dept, worker, taskKey, value, date = MaintenanceStore.toLocalDateString(), edit = null) {
        const history = dept.skillEvaluationHistory ??= [];
        let day = history.find(entry => entry.worker === worker && entry.taskKey === taskKey && entry.date === date);
        if (!day) {
            day = { worker, taskKey, date, value };
            history.push(day);
        }
        day.value = value;
        if (edit) {
            // Preserve the action order across different cells even when a bulk
            // restore or a low-resolution clock gives the edits the same time.
            if (history.at(-1) !== day) {
                history.splice(history.indexOf(day), 1);
                history.push(day);
            }
            (day.ratingEdits ??= []).push({ at: new Date().toISOString(), before: edit.before, after: value, action: edit.action,
                ...(edit.restoreId ? {restoreId:edit.restoreId, restoreSize:edit.restoreSize} : {}) });
        }
    }

    static initializeSkillEvaluationHistory(dept, snapshotTime) {
        const known = new Set((dept.skillEvaluationHistory || []).map(entry => JSON.stringify([entry.worker, entry.taskKey])));
        const snapshot = new Date(snapshotTime || Date.now());
        const date = MaintenanceStore.toLocalDateString(Number.isFinite(snapshot.getTime()) && snapshot <= new Date() ? snapshot : new Date());
        const baseline = [];
        for (const [worker, ratings] of Object.entries(dept.skillEvaluations || {})) {
            for (const [taskKey, value] of Object.entries(ratings)) {
                if (worker && taskKey && typeof value === 'string' && value && !known.has(JSON.stringify([worker, taskKey]))) {
                    baseline.push({ worker, taskKey, date, value });
                }
            }
        }
        if (baseline.length) dept.skillEvaluationHistory = [...(dept.skillEvaluationHistory || []), ...baseline];
    }

    initializeDepartmentSkills(state, legacy, previous = {}) {
        const departments = Object.entries(state.deptData || {});
        let matchesKnownDepartment;
        for (const [id, dept] of departments) {
            if (!dept.skillEvaluations || !dept.manualSkills) {
                if (legacy.manualSkills?.length) matchesKnownDepartment ??= this.getManualSkillMatcher(Object.values(state.deptData));
                const fields = this.getLegacyDepartmentSkills(dept, legacy, departments.length === 1, matchesKnownDepartment);
                dept.skillEvaluations ??= fields.skillEvaluations ?? previous[id]?.skillEvaluations ?? {};
                dept.manualSkills ??= fields.manualSkills ?? previous[id]?.manualSkills ?? [];
            }
            if (dept.deletedSkillKeys?.length || dept.deletedWorkers?.length) {
                dept.skillEvaluations = MaintenanceStore.withoutDeletedSkillRatings(dept.skillEvaluations, new Set(dept.deletedSkillKeys), new Set(dept.deletedWorkers));
                if (dept.skillEvaluationHistory) dept.skillEvaluationHistory = dept.skillEvaluationHistory.filter(change =>
                    !dept.deletedSkillKeys?.includes(change.taskKey) && !dept.deletedWorkers?.includes(change.worker));
            }
            MaintenanceStore.initializeSkillEvaluationHistory(dept, state.settings?.lastSuccessfulSaveAt);
        }
    }

    static preferenceKey(database, id, name) {
        return 'maintenance-pref-v1:' + JSON.stringify([database, String(id), name]);
    }

    getDepartmentBackupData(id, dept) {
        const data = { ...dept };
        MaintenanceStore.pruneTipsTrash(data);
        // Old flat rates lived on this device. Package an explicit rate with its own department,
        // including a deliberate zero, without modifying the open ledger during an export.
        if (!data.laborRateSchedule && !this.recoveryFile) {
            const key = name => MaintenanceStore.preferenceKey(this.DB_NAME, id, name);
            try {
                const name = 'maintenance_labor_rate';
                let raw = localStorage.getItem(key(name));
                if (raw == null && localStorage.getItem('maintenance-pref-original-scope-v1') === key('')) {
                    raw = localStorage.getItem(name);
                }
                const schedule = { base: MaintenanceStore.parseLaborRate(raw), changes: [] };
                if (MaintenanceStore.validLaborRateSchedule(schedule)) data.laborRateSchedule = schedule;
                else if (raw != null) (this.lastExportWarnings ??= []).push('旧設定の人件費単価が無効なため確認してください。');
            } catch {
                (this.lastExportWarnings ??= []).push('旧設定の人件費単価を読み込めませんでした。');
            }
        }
        if (this.DB_NAME !== this.primaryDatabase || this.recoveryFile) return data;
        try {
            data.worktimeMemo = localStorage.getItem(`worktime_memo_${id}`) ?? dept.worktimeMemo ?? '';
        } catch (error) {
            if (dept.worktimeMemo == null) (this.lastExportWarnings ??= []).push('作業時間集計のメモを読み込めませんでした');
        }
        return data;
    }

    getExportPayload() {
        const legacy = this.getOptionalExportData();
        const deptData = Object.fromEntries(Object.entries(this.data.deptData || {}).map(([id, dept]) =>
            [id, this.getDepartmentBackupData(id, dept)]));
        const mainData = { ...this.data, deptData };
        this.initializeDepartmentSkills(mainData, legacy);
        // Older readers use the top-level fields. The department copies retain conflicting ratings independently.
        const manualSkills = new Map((legacy.manualSkills || []).map(skill => [skill.id, skill]));
        const deletedKeys = new Set(Object.values(deptData).flatMap(dept => dept.deletedSkillKeys || []));
        const deletedWorkers = new Set(Object.values(deptData).flatMap(dept => dept.deletedWorkers || []));
        const evaluations = new Map(Object.entries(MaintenanceStore.withoutDeletedSkillRatings(legacy.skillEvaluations, deletedKeys, deletedWorkers)));
        for (const dept of Object.values(deptData)) {
            for (const skill of dept.manualSkills) manualSkills.set(skill.id, skill);
            for (const [worker, values] of Object.entries(dept.skillEvaluations)) {
                evaluations.set(worker, { ...evaluations.get(worker), ...values });
            }
        }
        if (legacy.manualSkills || manualSkills.size) legacy.manualSkills = [...manualSkills.values()];
        if (legacy.skillEvaluations || evaluations.size) legacy.skillEvaluations = Object.fromEntries(evaluations);
        return { mainData, ...legacy };
    }

    exportAsJSON(options = {}) {
        this.assertStorageWritable();
        this.assertNoUnresolvedDurableImages();
        const payload = this.getExportPayload();
        return options.optimizeImages
            ? this.createOptimizedExport(payload, options)
            : JSON.stringify(payload, null, 2);
    }

    isImportRecord(value) {
        return !!value && typeof value === 'object' && !Array.isArray(value);
    }

    getImportedSkillUpdates(imported) {
        const updates = {};
        for (const [key, isValid] of [
            ['skillEvaluations', value => this.isImportRecord(value) && Object.values(value).every(ratings => this.isImportRecord(ratings))],
            ['manualSkills', value => Array.isArray(value) && value.every(item => this.isImportRecord(item))]
        ]) {
            if (!Object.prototype.hasOwnProperty.call(imported, key) || imported[key] == null) continue;
            if (!isValid(imported[key])) throw new Error(`${key} の形式が正しくありません。`);
            updates[key] = JSON.stringify(imported[key]);
        }
        return updates;
    }

    normalizeImportedState(candidate) {
        const previous = this.data;
        try {
            this.data = candidate;
            this.normalizeData();
            return this.data;
        } finally {
            this.data = previous;
        }
    }

    assertImportedStateShape(candidate) {
        if (this.collectDurableImageReferences(candidate).size) {
            throw new Error('取込JSONに画像の内部参照が含まれています。画像本体を含むバックアップJSONを選択してください。');
        }
        const issues = this.getStoredDataShapeIssues(candidate);
        if (!issues.length) {
            for (const dept of Object.values(candidate.deptData || {})) MaintenanceStore.normalizePartOrders(dept, true);
            return;
        }
        const details = issues.slice(0, 5).join(' / ');
        const rest = issues.length > 5 ? ` / ほか${issues.length - 5}件` : '';
        const error = new Error(`取込データの構造に異常があります: ${details}${rest}`);
        error.code = 'INVALID_IMPORT_SHAPE';
        error.issues = issues;
        throw error;
    }

    async commitImportedState(candidate, skillUpdates = {}, options = {}) {
        this.assertStorageWritable();
        // Reject malformed input before normalization can silently change or crash on it.
        this.assertImportedStateShape(candidate);
        // Finish earlier edits before replacing the main state or browser-local fields.
        do {
            await this.waitForSaveQueueIdle();
        } while (this._saveQueueRunning || this._saveQueue.length);
        if (options.expectedDataRef !== undefined
            && (this.data !== options.expectedDataRef
                || this._saveRequestedRevision !== options.expectedRevision)) {
            throw new Error('バックアップ後に現在のデータが変更されました。取込をもう一度開始してください。');
        }
        const previousData = this.data;
        const previousValues = new Map();
        const writtenKeys = [];
        try {
            const normalized = this.normalizeImportedState(candidate);
            this.assertImportedStateShape(normalized);
            const legacy = Object.fromEntries(Object.entries(skillUpdates).map(([key, value]) => [key, JSON.parse(value)]));
            this.initializeDepartmentSkills(normalized, legacy, previousData.deptData);
            Object.values(normalized.deptData).forEach(MaintenanceStore.restoreRenamedTaskSkills);
            const localUpdates = this.DB_NAME === this.primaryDatabase ? { ...skillUpdates } : {};
            for (const id of options.memoDepartmentIds || Object.keys(normalized.deptData)) {
                const memo = normalized.deptData[id]?.worktimeMemo;
                if (typeof memo === 'string' && this.DB_NAME === this.primaryDatabase) localUpdates[`worktime_memo_${id}`] = memo;
            }
            for (const key of Object.keys(localUpdates)) {
                previousValues.set(key, localStorage.getItem(key));
            }
            // These browser-local values roll back with the main data on a failed import.
            for (const [key, value] of Object.entries(localUpdates)) {
                localStorage.setItem(key, value);
                writtenKeys.push(key);
            }
            this.data = normalized;
            await this.save({ importTransaction: true });
        } catch (error) {
            this.data = previousData;
            for (const key of writtenKeys.reverse()) {
                try {
                    const oldValue = previousValues.get(key);
                    if (oldValue == null) localStorage.removeItem(key);
                    else localStorage.setItem(key, oldValue);
                } catch (restoreError) {
                    console.error(`Failed to restore ${key} after import error`, restoreError);
                }
            }
            throw error;
        }
    }

    buildLegacyDepartmentImport(incoming) {
        if (!['machines', 'history', 'tasks'].some(key => Array.isArray(incoming[key]))) return null;
        const candidate = JSON.parse(JSON.stringify(this.data));
        const currentId = candidate.currentDepartmentId || 'dept_default';
        candidate.deptData ||= {};
        const department = candidate.deptData[currentId] ||= {};
        for (const key of ['machines', 'tasks', 'history', 'manualGuideDrafts', 'partsMaster',
            'workerCandidates', 'archivedWorkers', 'deletedWorkers', 'archivedTasks', 'deletedSkillKeys']) {
            department[key] = incoming[key] || [];
        }
        // Replace all part collections from the same snapshot, including legacy files without these fields.
        for (const key of ['partSuppliers', 'partOrders', 'partStockMovements', 'archivedParts', 'deletedPartKeys']) {
            department[key] = incoming[key] ?? [];
        }
        if (incoming.settings) candidate.settings = incoming.settings;
        if (typeof incoming.worktimeMemo === 'string') department.worktimeMemo = incoming.worktimeMemo;
        return candidate;
    }

    async parseImportJson(jsonString) {
        const raw = JSON.parse(jsonString);
        if (raw && ['backupFormat', 'backupIntegrity', 'protectedIntegrity'].some(key => Object.hasOwn(raw, key))) {
            const check = window.maintenanceRecovery?.checkBackupIntegrity;
            if (!check) throw new Error('バックアップの照合機能を読み込めません。ページを開き直してください。');
            await check(jsonString, '', null, raw);
        }
        return this.hydratePackedImageData(raw);
    }

    async importFromJSON(jsonString, options = {}) {
        try {
            const imported = await this.parseImportJson(jsonString);
            if (!this.isImportRecord(imported)) throw new Error('取込データの形式が正しくありません。');
            const wrapped = Object.prototype.hasOwnProperty.call(imported, 'mainData');
            const dataToLoad = wrapped ? imported.mainData : imported;
            if (!this.isImportRecord(dataToLoad)) throw new Error('主データの形式が正しくありません。');
            const skillUpdates = wrapped ? this.getImportedSkillUpdates(imported) : {};

            if (Object.prototype.hasOwnProperty.call(dataToLoad, 'departments')
                || Object.prototype.hasOwnProperty.call(dataToLoad, 'deptData')) {
                await this.commitImportedState(dataToLoad, skillUpdates, options);
                return true;
            }
            const candidate = this.buildLegacyDepartmentImport(dataToLoad);
            if (candidate) {
                const currentId = candidate.currentDepartmentId || 'dept_default';
                await this.commitImportedState(candidate, skillUpdates, { ...options, memoDepartmentIds: [currentId] });
                return true;
            }
            throw new Error('主データの形式が正しくありません。');
        } catch (e) {
            console.error('Import failed', e);
            if (options.throwOnError) throw e;
        }
        return false;
    }

    // --- Single Department Support ---
    exportCurrentDeptAsJSON(options = {}) {
        this.assertStorageWritable();
        this.assertNoUnresolvedDurableImages(this.activeData);
        const deptId = this.data.currentDepartmentId;
        const deptInfo = this.data.departments.find(d => d.id === deptId);
        
        this.lastExportWarnings = [];
        const data = this.getDepartmentBackupData(deptId, this.activeData);
        if (!data.skillEvaluations || !data.manualSkills) {
            const legacy = this.getLegacyDepartmentSkills(data, this.getOptionalExportData(), this.data.departments.length === 1);
            data.skillEvaluations ??= legacy.skillEvaluations;
            data.manualSkills ??= legacy.manualSkills;
        }
        if (data.deletedWorkers?.length || data.deletedSkillKeys?.length) {
            data.skillEvaluations = MaintenanceStore.withoutDeletedSkillRatings(data.skillEvaluations, new Set(data.deletedSkillKeys), new Set(data.deletedWorkers));
        }
        MaintenanceStore.initializeSkillEvaluationHistory(data, this.data.settings?.lastSuccessfulSaveAt);
        const payload = {
            type: 'single_department_backup',
            departmentId: deptId,
            departmentName: deptInfo ? deptInfo.name : '不明な部署',
            timestamp: new Date().toISOString(),
            data,
            skillEvaluations: data.skillEvaluations,
            manualSkills: data.manualSkills
        };
        return options.optimizeImages
            ? this.createOptimizedExport(payload, options)
            : JSON.stringify(payload, null, 2);
    }

    async importToCurrentDeptFromJSON(jsonString) {
        try {
            const imported = await this.parseImportJson(jsonString);
            
            // Validate type
            if (!this.isImportRecord(imported) || imported.type !== 'single_department_backup') {
                return { success: false, message: 'このファイルは個人・単独部署用ではありません。「全データ取込」を使用してください。' };
            }
            if (!this.isImportRecord(imported.data)) {
                return { success: false, message: '部署データの形式が正しくありません。' };
            }
            this.getImportedSkillUpdates(imported);
            const candidate = JSON.parse(JSON.stringify(this.data));
            const deptId = candidate.currentDepartmentId || 'dept_default';
            candidate.deptData ||= {};
            const incoming = Object.fromEntries(
                Object.entries(imported.data).filter(([key]) => !['__proto__', 'prototype', 'constructor'].includes(key))
            );
            candidate.deptData[deptId] = incoming;
            this.assertImportedStateShape(candidate);
            const matchesKnownDepartment = imported.manualSkills?.length ? this.getManualSkillMatcher(Object.values(candidate.deptData)) : null;
            const legacy = this.getLegacyDepartmentSkills(incoming, imported, false, matchesKnownDepartment);
            incoming.manualSkills ??= legacy.manualSkills ?? this.activeData.manualSkills ?? [];
            incoming.skillEvaluations ??= legacy.skillEvaluations ?? this.activeData.skillEvaluations ?? {};
            MaintenanceStore.initializeSkillEvaluationHistory(incoming, imported.timestamp);
            MaintenanceStore.restoreRenamedTaskSkills(incoming);
            await this.commitImportedState(candidate, {}, { memoDepartmentIds: [deptId], expectedDataRef: this.data, expectedRevision: this._saveRequestedRevision });
            return { success: true, departmentName: imported.departmentName };
        } catch (e) {
            console.error('Dept import failed', e);
            return { success: false, message: ['INVALID_IMPORT_SHAPE', 'INVALID_IMPORT_IMAGE_ASSETS'].includes(e.code)
                ? e.message : '部署データの取込に失敗しました。保存先を確認してください。' };
        }
    }


    // Normalization Helpers
    static toLocalDateString(date = new Date()) {
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    }

    static toFullWidth(str) {
        if (!str) return '';
        // Convert to full-width half-width range (!-~)
        return str.replace(/[!-~]/g, s => String.fromCharCode(s.charCodeAt(0) + 0xFEE0));
    }

    static toFullWidthUpper(str) {
        if (!str) return '';
        return this.toFullWidth(str).toUpperCase().trim();
    }

    static toHalfWidthLower(str) {
        if (!str) return '';
        const half = str.replace(/[！-～]/g, s => String.fromCharCode(s.charCodeAt(0) - 0xFEE0));
        return half.toLowerCase().trim();
    }

    static canvasHasTransparency(ctx, width, height) {
        try {
            const data = ctx.getImageData(0, 0, width, height).data;
            for (let i = 3; i < data.length; i += 4) {
                if (data[i] < 255) return true;
            }
        } catch (e) {
            return false;
        }
        return false;
    }

    static resizeImage(file, maxSide = 1000, quality = 0.7) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    let width = img.width;
                    let height = img.height;

                    if (width > height) {
                        if (width > maxSide) {
                            height *= maxSide / width;
                            width = maxSide;
                        }
                    } else {
                        if (height > maxSide) {
                            width *= maxSide / height;
                            height = maxSide;
                        }
                    }

                    canvas.width = Math.max(1, Math.round(width));
                    canvas.height = Math.max(1, Math.round(height));
                    const ctx = canvas.getContext('2d', { willReadFrequently: true });
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    const hasAlpha = MaintenanceStore.canvasHasTransparency(ctx, canvas.width, canvas.height);
                    resolve(hasAlpha ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', quality));
                };
                img.onerror = reject;
                img.src = e.target.result;
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    static readImageAsDataUrl(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (event) => resolve(event.target.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    static rotateImageBase64(base64data, degrees = 90) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                if (degrees === 90 || degrees === 270) {
                    canvas.width = img.height;
                    canvas.height = img.width;
                } else {
                    canvas.width = img.width;
                    canvas.height = img.height;
                }
                const ctx = canvas.getContext('2d', { willReadFrequently: true });
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.translate(canvas.width / 2, canvas.height / 2);
                ctx.rotate(degrees * Math.PI / 180);
                ctx.drawImage(img, -img.width / 2, -img.height / 2);
                const hasAlpha = MaintenanceStore.canvasHasTransparency(ctx, canvas.width, canvas.height);
                resolve(hasAlpha ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.8));
            };
            img.onerror = reject;
            img.src = base64data;
        });
    }
}

// Global instance
const store = new MaintenanceStore();
window.store = store;
