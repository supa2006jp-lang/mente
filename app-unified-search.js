(function () {
    if (typeof MaintenanceApp === 'undefined') return;
    // Never replace unreadable markers with an empty or incomplete map.
    const failedReads = new WeakSet();
    const legacyOpenedKey = 'unified_search_opened_keys';
    const openedKeyFor = (id = store.data.currentDepartmentId) => store.DB_NAME && store.DB_NAME !== store.primaryDatabase
        ? 'unified_search_opened_ledger:' + JSON.stringify([store.DB_NAME, id]) : legacyOpenedKey + ':' + id;

    function searchText(value) {
        return String(value ?? '').normalize('NFKC').toLowerCase();
    }

    // Source offsets are UTF-16 positions. A match for ガ in ｶﾞ must include both characters.
    let segmenter;
    function searchRanges(raw, terms) {
        if (!raw || !terms.length) return [];
        const text = searchText(raw);
        const hits = [];
        let offsets;
        for (const term of new Set(terms)) {
            if (!term) continue;
            for (let i = text.indexOf(term); i !== -1; i = text.indexOf(term, i + term.length)) {
                if (!offsets && raw.length !== text.length) {
                    offsets = [];
                    const segments = Intl.Segmenter
                        ? (segmenter ??= new Intl.Segmenter('ja')).segment(raw)
                        : raw.matchAll(/.[\u3099\u309a\uff9e\uff9f]*/gsu);
                    for (const piece of segments) {
                        const glyph = piece.segment ?? piece[0];
                        const span = [piece.index, piece.index + glyph.length];
                        for (let j=searchText(glyph).length; j>0; j--) offsets.push(span);
                    }
                }
                hits.push([offsets?.[i]?.[0] ?? i, offsets?.[i + term.length - 1]?.[1] ?? i + term.length]);
            }
        }
        const ranges = [];
        for (const hit of hits.sort((a,b) => a[0] - b[0])) {
            const last = ranges.at(-1);
            if (last && hit[0] < last[1]) last[1] = Math.max(last[1], hit[1]);
            else ranges.push(hit);
        }
        return ranges;
    }

    const collapseKey = () => 'maintenance.search.shared:' + JSON.stringify([store.DB_NAME, store.data.currentDepartmentId]);
    const sharedPreference = new Map();
    function groupSharedRows(value) {
        const key = collapseKey();
        if (value !== undefined) {
            sharedPreference.set(key, value);
            try { localStorage.setItem(key, value ? '1' : '0'); } catch { /* tab only */ }
        }
        if (sharedPreference.has(key)) return sharedPreference.get(key);
        try { return localStorage.getItem(key) === '1'; } catch { return false; }
    }

    const taskResultKey = (machineId, taskId, date) => 'task:' + JSON.stringify([String(machineId ?? ''), String(taskId), date]);

    const japanDateFormat = new Intl.DateTimeFormat('sv-SE', {
        timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit'
    });

    function japanSearchDate(value) {
        if (value == null || value === '') return '';
        // Older date-only and unzoned ISO values already describe Japanese wall time.
        if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}(?:T[\d:.]+)?$/.test(value)) {
            value += value.length === 10 ? 'T00:00:00+09:00' : '+09:00';
        }
        const date = new Date(value);
        return Number.isFinite(date.getTime()) ? japanDateFormat.format(date) : '';
    }

    function migrateOpenedSearchResults() {
        if (store.DB_NAME && store.DB_NAME !== store.primaryDatabase) return;
        const raw = localStorage.getItem(legacyOpenedKey);
        if (raw === null) return;
        const saved = JSON.parse(raw);
        if (!Array.isArray(saved)) return;
        const keys = saved.filter(key => typeof key === 'string');
        const departments = store.data.departments || [];
        const byDepartment = new Map(departments.map(dept => [String(dept.id), []]));
        const subject = key => key.startsWith('task:') ? key.replace(/:\d{4}-\d{2}-\d{2}$/, '') : key;
        const wanted = new Set(keys.map(subject));
        const owners = new Map();
        const claim = (key, id) => {
            if (wanted.has(key)) owners.set(key, owners.has(key) && owners.get(key) !== id ? null : id);
        };
        if (departments.length > 1) {
            for (const id of byDepartment.keys()) {
                const data = store.data.deptData?.[id] || {};
                for (const date of Object.keys(data.memos || {})) claim('memo:' + date, id);
                for (const history of data.history || []) {
                    if (!history.isManualGuide) claim('history:' + history.id, id);
                    if (history.guide) claim('guide:' + history.id, id);
                }
                for (const todo of data.localTodos || []) claim('todo:' + todo.id, id);
                for (const task of data.tasks || []) claim('task:' + task.id, id);
            }
        }
        for (const key of keys) {
            let owner;
            if (key.startsWith('notebook-row:') || key.startsWith('notebook-members:')) {
                try { owner = String(JSON.parse(key.slice(key.indexOf(':') + 1))[0]); } catch (_) { continue; }
            } else {
                owner = departments.length === 1 ? String(departments[0].id) : owners.get(subject(key));
            }
            byDepartment.get(owner)?.push(key);
        }
        for (const [id, matches] of byDepartment) {
            const storageKey = openedKeyFor(id);
            if (matches.length && localStorage.getItem(storageKey) === null) {
                const encoded = JSON.stringify(matches);
                localStorage.setItem(storageKey, encoded);
                if (localStorage.getItem(storageKey) !== encoded) throw new Error('Incomplete search marker migration');
            }
        }
        localStorage.removeItem(legacyOpenedKey);
    }

    // Keep only a short change marker locally. Search terms, excerpts, sort and filters
    // are presentation details, not part of the underlying record.
    function revisionFor(values) {
        const text = JSON.stringify(values);
        let a = 2166136261, b = 5381;
        for (let i = 0; i < text.length; i++) {
            const c = text.charCodeAt(i);
            a = Math.imul(a ^ c, 16777619);
            b = Math.imul(b, 33) ^ c;
        }
        return [text.length, a >>> 0, b >>> 0].map(n => n.toString(36)).join('.');
    }

    function notebookRevision(hit) {
        const row = hit.row;
        if (!row) return revisionFor(hit.members || []);
        // Saving another row can populate html, empty arrays and false flags for legacy text.
        // Compare the row's own content, not defaults or the members of the enclosing shift.
        const body = String(row.text || row.html || row.content || '').replace(/\r\n?/g, '\n');
        const photos = Array.isArray(row.photos) ? row.photos.map(p => [p?.id || '', p?.caption || '']) : [];
        return revisionFor([body, hit.tag || '通常', hit.group || '未設定', !!row.important, !!row.fiveS,
            row.fiveSAssigneeId || '', photos]);
    }

    const extraKinds = {
        order: ['発注', 'fa-cart-shopping', '発注リスト'],
        movement: ['入出庫履歴', 'fa-right-left', '履歴を開く'],
        supplier: ['業者一覧', 'fa-address-book', '業者を確認'],
        machine: ['機械台帳', 'fa-gears', '機械カルテ'],
        fiveS: ['5S管理', 'fa-broom', '5S記録を開く'],
        skill: ['スキルマップ', 'fa-users', '評価を開く']
    };

    class MaintenanceUnifiedSearchMethods extends MaintenanceApp {
    collectShiftNotebookSearchResults(query, period = 'all', onFiveS = null) {
        const terms = this.getSearchTerms(query);
        const range = this.getNotebookSearchDateRange(period);
        const notebooks = store.activeData.shiftNotebooks || {};
        const results = [];

        Object.keys(notebooks).sort().forEach(dateStr => {
            if (range.start && (dateStr < range.start || dateStr > range.end)) return;
            const dayData = notebooks[dateStr] || {};
            ['early', 'late', 'night'].forEach(shift => {
                const notebookData = dayData[shift];
                const hasSharedRows = Array.isArray(dayData.sharedRows) && dayData.sharedRows.length > 0;
                if (!notebookData && !hasSharedRows) return;
                const { rows, members } = this.getShiftNotebookRowsForShift(dayData, shift);
                const label = this.getShiftNotebookLabel(shift);

                rows.forEach((row, index) => {
                    const html = row?.html || '';
                    const plain = String(row?.text ?? '');
                    const text = plain.trim() ? plain : html ? this.stripShiftNoteHtml(html) : String(row?.content || '');
                    const tag = row?.tag || '通常';
                    const group = row?.group || '未設定';
                    const photos = Array.isArray(row?.photos) ? row.photos : [];
                    const photoText = photos.map(photo => this.normalizeShiftNotebookPhoto(photo).caption).filter(Boolean).join(' ');
                    // A shared 5S row belongs to the day, even though the notebook shows it on all three shifts.
                    const shared = index < (dayData.sharedRows?.length || 0);
                    if (onFiveS && row?.fiveS && (!shared || shift === 'early')) {
                        onFiveS({ row, shared, index, dateStr, shift, group, tag, photoText, members: shared ? [] : members,
                            text, shiftName: shared ? '共通' : label.name });
                    }
                    const searchable = `${dateStr} ${label.name} ${label.stamp} ${members.join(' ')} ${tag} ${group} ${text} ${photoText}`;
                    if (!this.matchesSearchTerms(searchable, terms)) return;
                    results.push({
                        row,
                        shared,
                        dateStr,
                        shift,
                        label,
                        members,
                        text,
                        html,
                        tag,
                        group,
                        photos,
                        index,
                        matchLabels: this.getUnifiedSearchMatchLabels({
                            '日付': dateStr,
                            '勤務': label.name,
                            'メンバー': members.join(' '),
                            'タグ': tag,
                            'グループ': group,
                            '本文': text,
                            '写真': photoText
                        }, terms)
                    });
                });

                if (rows.length === 0 && members.length > 0) {
                    const searchable = `${dateStr} ${label.name} ${label.stamp} ${members.join(' ')}`;
                    if (this.matchesSearchTerms(searchable, terms)) {
                        results.push({
                            dateStr,
                            shift,
                            label,
                            members,
                            text: '',
                            tag: '通常',
                            group: '未設定',
                            photos: [],
                            index: 0,
                            matchLabels: this.getUnifiedSearchMatchLabels({
                                '日付': dateStr,
                                '勤務': label.name,
                                'メンバー': members.join(' ')
                            }, terms)
                        });
                    }
                }
            });
        });

        return results.sort((a, b) => b.dateStr.localeCompare(a.dateStr) || a.shift.localeCompare(b.shift) || a.index - b.index);
    }

    getNotebookSearchResultKey(result) {
        const { row, dateStr, shift, departmentId, shared } = result;
        if (!row) return 'notebook-members:' + JSON.stringify([departmentId, dateStr, shift]);
        return row.id ? 'notebook-row:' + JSON.stringify([departmentId, dateStr, shared ? 'shared' : shift, String(row.id)]) : '';
    }

    async openNotebookSearchResult(result, query, period, button) {
        if (this._savingNotebookSearchRowId) return;
        const { departmentId, dateStr, shift, row } = result;
        const findIndex = () => {
            if (departmentId !== store.data.currentDepartmentId) return -1;
            const day = store.activeData.shiftNotebooks?.[dateStr];
            const { rows } = this.getShiftNotebookRowsForShift(day, shift);
            const sharedCount = day?.sharedRows?.length || 0;
            return rows.findIndex((item, index) => (index < sharedCount) === result.shared
                && (result.type !== 'fiveS' || item?.fiveS)
                && (item === row || (row?.id && String(item?.id) === String(row.id))));
        };
        if (row && !row.id) {
            this._savingNotebookSearchRowId = true;
            button.disabled = true;
            try {
                await store.runAtomicSaveBatch(() => {
                    if (findIndex() < 0) throw new Error('連絡帳の行が変更されました。もう一度検索してください。');
                    row.id ||= this.createShiftNotebookRowId();
                });
            } catch (error) {
                if (button.isConnected && departmentId === store.data.currentDepartmentId) {
                    this.openShiftNotebookSearchResults(query, period);
                    this.showToast(error.message || '確認済みの印を保存できませんでした。', 'error');
                }
                return;
            } finally {
                button.disabled = false;
                this._savingNotebookSearchRowId = false;
            }
        }
        if (!button.isConnected || departmentId !== store.data.currentDepartmentId) return;
        const index = row ? findIndex() : null;
        if (index === -1) {
            this.openShiftNotebookSearchResults(query, period);
            this.showToast('連絡帳の行が変更されたため、検索結果を更新しました。');
            return;
        }
        this.markUnifiedSearchResultOpened(this.getNotebookSearchResultKey(result), notebookRevision(result));
        this.rememberUnifiedSearchReturn(query, period);
        this.closeModal();
        this.openShiftNotebookModal(dateStr, shift, index, query);
    }

    matchesNotebookSearchPeriod(dateStr, period = 'all', range = this.getNotebookSearchDateRange(period)) {
        if (!dateStr) return !range.start;
        return (!range.start || dateStr >= range.start) && (!range.end || dateStr <= range.end);
    }

    getSearchTerms(query = '') {
        return searchText(query).split(/[\s　]+/).filter(Boolean);
    }

    matchesSearchTerms(searchable = '', terms = []) {
        const normalized = searchText(searchable);
        return terms.every(term => normalized.includes(term));
    }

    getUnifiedSearchMatchLabels(fields = {}, terms = []) {
        if (!terms.length) return [];
        return Object.entries(fields)
            .filter(([, value]) => value !== undefined && value !== null && this.matchesSearchTerms(String(value), terms))
            .map(([label]) => label)
            .slice(0, 5);
    }

    getUnifiedSearchSnippet(text = '', query = '', maxLength = 180) {
        const raw = String(text || '').replace(/\s+/g, ' ').trim();
        if (!raw) return '';
        const terms = this.getSearchTerms(query);
        const hitIndex = searchRanges(raw, terms)[0]?.[0] ?? 0;
        const start = Math.max(0, hitIndex - 46);
        const snippet = raw.slice(start, start + maxLength);
        return `${start > 0 ? '...' : ''}${snippet}${start + maxLength < raw.length ? '...' : ''}`;
    }

    getUnifiedSearchTargetTypes() {
        const controls = Array.from(document.querySelectorAll('.unified-search-target-check'));
        if (!controls.length) return this.getSavedUnifiedSearchTargetTypes();
        return controls.filter(input => input.checked).map(input => input.value);
    }

    readOpenedSearch() {
        const opened = new Map();
        try {
            const storageKey = openedKeyFor();
            if (localStorage.getItem(storageKey) === null) migrateOpenedSearchResults();
            const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
            if (!Array.isArray(saved)) throw new Error('Invalid search markers');
            let owners;
            for (const entry of saved) {
                const [key, revision] = Array.isArray(entry) ? entry : [entry, ''];
                if (!key || typeof key !== 'string' || typeof revision !== 'string') continue;
                const legacy = /^task:([\s\S]+):(\d{4}-\d{2}-\d{2})$/.exec(key);
                if (!legacy) { opened.set(key, revision); continue; }
                owners ??= this.getScheduledTaskOwners();
                const owner = owners.get(legacy[1]);
                if (owner != null) opened.set(taskResultKey(owner, legacy[1], legacy[2]), revision);
            }
            if (owners) this.saveOpenedSearch(opened);
        } catch {
            failedReads.add(opened);
            this.showToast?.('確認済みの記録を読み込めません。記録を保護するため、更新を停止しました。', 'warning');
        }
        return opened;
    }

    saveOpenedSearch(opened) {
        if (failedReads.has(opened)) return false;
        try {
            const storageKey = openedKeyFor();
            const raw = JSON.stringify(Array.from(opened, ([key, rev]) => rev ? [key, rev] : key));
            localStorage.setItem(storageKey, raw);
            if (localStorage.getItem(storageKey) === raw) return true;
        } catch { /* Report failures to the user and keep the previous result state. */ }
        this.showToast?.('確認済みの記録を保存できませんでした。ブラウザーの保存設定や空き容量を確認してください。', 'warning');
        return false;
    }

    getOpenedUnifiedSearchKeys(results) {
        const opened = this.readOpenedSearch();
        if (results) {
            const revisions = new Map();
            const tips = results.some(hit => hit.type === 'tips')
                ? new Map((store.activeData.tipsNotes || []).map(note => [note?.id, note])) : null;
            let changed = false;
            for (const hit of results) {
                const key = hit.resultKey;
                if (!key) continue;
                let revision = hit.revision;
                if (hit.type === 'fiveS' || hit.type === 'notebook') revision = notebookRevision(hit);
                if (hit.type === 'tips') {
                    const note = tips.get(hit.id);
                    revision = revisionFor([hit.title, hit.updatedAt, note?.body, note?.title, note?.tags]);
                }
                revision ||= revisionFor([hit.date, hit.title, hit.text, hit.sub]);
                revisions.set(key, revision);
                if (!opened.has(key) || opened.get(key) === revision) continue;
                // Existing versions only saved keys. Establish their baseline on first encounter.
                if (!opened.get(key)) opened.set(key, revision);
                else opened.delete(key);
                changed = true;
            }
            this._searchRevisions = { scope: openedKeyFor(), revisions };
            if (changed) this.saveOpenedSearch(opened);
        }
        return new Set(opened.keys());
    }

    markUnifiedSearchResultOpened(key = '', revision = '') {
        if (!key) return;
        const opened = this.readOpenedSearch();
        const lookup = this._searchRevisions;
        if (!revision && lookup?.scope === openedKeyFor()) revision = lookup.revisions.get(String(key)) || '';
        opened.delete(String(key));
        opened.set(String(key), revision);
        if (!this.saveOpenedSearch(opened)) return false;
        document.querySelectorAll(`.notebook-search-result[data-result-key="${CSS.escape(String(key))}"]`).forEach(item => {
            item.classList.add('opened');
            item.querySelector('.unified-search-opened-badge')?.classList.remove('hidden');
        });
        if (document.getElementById('search-unopened-only')?.checked) this.applyUnifiedSearchFilters();
    }

    resetUnifiedSearchOpenedMarks() {
        if (!confirm('この部署の検索結果の「確認済み」表示をリセットしますか？')) return;
        if (!this.saveOpenedSearch(new Map())) return false;
        document.querySelectorAll('.notebook-search-result.opened').forEach(item => item.classList.remove('opened'));
        document.querySelectorAll('.unified-search-opened-badge').forEach(badge => badge.classList.add('hidden'));
        this.applyUnifiedSearchFilters();
    }

    rememberAndOpenUnifiedSearchResult(key = '', query = '', period = 'all', action = '') {
        this.markUnifiedSearchResultOpened(key);
        this.rememberUnifiedSearchReturn(query, period);
        if (action) {
            try {
                Function('app', action)(this);
            } catch (error) {
                console.error('Failed to open search result:', error);
            }
        }
    }

    currentUnifiedSearchDisplay(query, period) {
        return {
            query,
            period,
            orderBasis: this.orderSearchBasis(), guideBasis: this.guideSearchBasis(), todoBasis: this.todoSearchBasis(),
            unopened: !!document.getElementById('search-unopened-only')?.checked,
            types: this.getUnifiedSearchTargetTypes(),
            activeTab: document.querySelector('.notebook-search-tabs button.active')?.dataset.searchTab || 'all',
            sort: document.querySelector('.notebook-search-sort button.active')?.dataset.sortMode || 'type'
        };
    }

    rememberUnifiedSearchReturn(query = '', period = 'all') {
        const list = document.querySelector('.notebook-search-results');
        this._unifiedSearchReturn = {
            ...this.currentUnifiedSearchDisplay(query, period),
            scrollTop: list?.scrollTop || 0
        };
    }

    injectUnifiedSearchReturnButton() {
        const state = this._unifiedSearchReturn;
        const container = document.getElementById('modal-container');
        const footer = document.querySelector('.modal-footer');
        if (!state || !footer || !container || container.dataset.modalType === 'shift-notebook-search') return;
        if (footer.querySelector('.unified-search-return-btn')) return;
        footer.insertAdjacentHTML('afterbegin', `
            <button type="button" class="secondary-btn unified-search-return-btn" onclick="app.reopenUnifiedSearchReturn()">
                <i class="fa-solid fa-arrow-left"></i> 検索結果へ戻る
            </button>
        `);
    }

    reopenUnifiedSearchReturn() {
        const state = this._unifiedSearchReturn;
        if (!state?.query) return;
        if (!this.requestCloseModal()) return;
        this._restoreUnifiedSearchState = { ...state };
        this.openShiftNotebookSearchResults(state.query, state.period || 'all');
    }

    highlightUnifiedSearchText(text = '', query = '') {
        const raw = String(text ?? '');
        let html = '', last = 0;
        for (const [start,end] of searchRanges(raw, this.getSearchTerms(query))) {
            html += this.escapeHtml(raw.slice(last,start)) + '<mark class="notebook-search-mark">'
                + this.escapeHtml(raw.slice(start,end)) + '</mark>';
            last = end;
        }
        return (html + this.escapeHtml(raw.slice(last))).replace(/\n/g, '<br>');
    }

    getUnifiedSearchTaskDates(task, range, requestedDate, today, cache) {
        const isDone = date => this.isScheduledTaskOccurrenceDone(task, date, undefined, cache);
        if (range.end) {
            const start = range.start || this.getTaskScheduleSegments(task).map(segment => segment.startDate).sort()[0];
            return this.getTaskScheduledDatesBetween(task, start, range.end).filter(date => !isDone(date));
        }
        if (requestedDate) {
            return (!range.start || requestedDate >= range.start) && this.isScheduledTaskOccurrenceDate(task, requestedDate) && !isDone(requestedDate)
                ? [requestedDate] : [];
        }
        // An open-ended search shows the last missed occurrence as well as the next one.
        // Walk backwards from each schedule boundary, not through years of daily work.
        let overdue = '';
        const lower = range.start ? this.parseTaskScheduleDate(range.start) : -Infinity;
        const before = this.parseTaskScheduleDate(today);
        if (lower < before) for (const segment of this.getTaskScheduleSegments(task)) {
            const start = this.parseTaskScheduleDate(segment.startDate);
            const first = Math.max(start, lower, this.parseTaskScheduleDate(segment.fromDate));
            const until = segment.untilDate ? Math.min(before, this.parseTaskScheduleDate(segment.untilDate)) : before;
            if (until <= first) continue;
            const step = segment.periodDays > 0 ? segment.periodDays * 86400000 : 0;
            let time = step ? start + Math.floor((until - 86400000 - start) / step) * step : start;
            while (time >= first) {
                const date = new Date(time).toISOString().slice(0, 10);
                if (date <= overdue) break;
                if (!isDone(date)) { overdue = date; break; }
                if (!step) break;
                time -= step;
            }
        }
        const next = this.getNextUnfinishedTaskDate(task, range.start > today ? range.start : today, undefined, cache);
        return [overdue, next].filter(Boolean);
    }

    collectPartSearchResults(query, period) {
        const data = store.activeData;
        const terms = MaintenanceStore.normalizePartText(query).split(/\s+/).filter(Boolean);
        if (!terms.length) return [];
        const parts = new Map();
        for (const master of data.partsMaster || []) {
            if (master?.name) parts.set(MaintenanceStore.partIdentityKey(master.name, master.model), { name: master.name, model: master.model || '', master });
        }
        const identities = new Map();
        const range = this.getNotebookSearchDateRange(period);
        for (const record of data.history || []) {
            if (record.isManualGuide || !Array.isArray(record.replacedParts) || !this.matchesNotebookSearchPeriod(record.date, period, range)) continue;
            for (const usage of record.replacedParts) {
                if (!usage?.name) continue;
                const part = this.getPartUsageIdentity(usage, identities);
                const key = MaintenanceStore.partIdentityKey(part.name, part.model);
                if (!parts.has(key)) parts.set(key, part);
            }
        }
        const retired = store.getRetiredPartFilter();
        const suppliers = this.getPartSupplierIndex();
        const results = [];
        for (const [key, { name, model, master }] of parts) {
            if (retired(name, model)) continue;
            const supplier = suppliers.link(master);
            const hits = MaintenanceStore.matchPartSearchFields({ name, model, master }, terms, supplier.search);
            if (!hits) continue;
            const details = hits.filter(field => field.label !== '部品名' && field.label !== '型番');
            results.push({
                type: 'part', typeLabel: '部品', resultKey: 'part:' + key, name, model,
                revision: revisionFor([name, model, master?.stock, master?.usedStock, master?.price, master?.minStock,
                    master?.unit, master?.supplier, master?.shelf, master?.manufacturer, master?.useLocation, master?.remarks,
                    master?.targetStock, supplier.search, Array.isArray(master?.seeds) ? master.seeds.map(seed => [seed?.name, seed?.model]) : []]),
                departmentId: store.data.currentDepartmentId,
                title: model ? `${name} ［${model}］` : name,
                snippet: (supplier.mismatch ? '【仕入先要確認】' : '') + this.getUnifiedSearchSnippet(details.map(field => field.label + '：' + field.value).join(' / ')
                    || [master?.manufacturer, master?.useLocation, master?.supplier || supplier.contact?.name].filter(Boolean).join(' / '), query),
                matchLabels: hits.map(field => field.label)
            });
        }
        return results;
    }

    movementSearchRecord(line) {
        const { move, type, day, condition, quantity, notes, worker, row, orderNo, order } = line;
        const used = condition === 'used';
        const person = move.source === 'part-order' ? '受取担当者' : '担当者';
        const fields = {
            '入出庫日': day, '区分': type, '在庫': used ? '中古' : '新品（未使用）',
            '部品名': move.partName, '型番': move.partModel, '棚番': row?.shelf,
            [person]: worker, '入出庫メモ': notes, '数量': quantity, '履歴番号': move.id,
            '注文番号': orderNo && orderNo + ' ' + move.sourceId, 'システム発注番号': order?.systemOrderNumber,
            '発注者': order?.orderedBy, '仕入先': order?.supplier, '連絡先': order?.contact
        };
        return { fields, data: {
            id: move.id, source: move, date: day, condition, resultKey: 'movement:' + line.key,
            title: [(used ? '中古' : '新品') + '・' + type, quantity, move.partName, move.partModel].filter(Boolean).join('　'),
            sub: [worker && person + ' ' + worker, order?.systemOrderNumber && 'システム発注番号 ' + order.systemOrderNumber,
                orderNo, order?.supplier, notes].filter(Boolean).join(' / ')
        } };
    }

    skillRatingTerms(query) {
        // A mark may touch a person's name. Keep model numbers such as 10×20 intact.
        return MaintenanceStore.normalizePartText(query).replace(/[◯〇]/g, '○')
            .replace(/自動\s+○/g, '自動○').split(/\s+/).filter(Boolean)
            .flatMap(term => {
                const match = /^(自動○|経験あり|単独可能|未評価|[○△✕×])(.+)$|^(.+?)(自動○|経験あり|単独可能|未評価|[○△✕×])$/.exec(term);
                if (!match || term === '自動○') return [term];
                return match[1] ? [match[1], match[2]] : [match[3], match[4]];
            });
    }

    skillSearchRows(onlyKey, query = '') {
        if (!this.getSkillMapData) return [];
        const { workers, allTaskMap, workerTasks, getEffectiveVal } = this.getSkillMapData({forSearch:true});
        // Match a person's name and grade on the same assessment, before grouping for display.
        const normalize = MaintenanceStore.normalizePartText;
        const words = new Set(this.skillRatingTerms(query));
        const auto = words.has('自動○') || words.has('経験あり');
        const grade = words.has('未評価') ? '未評価' : auto ? '自動○ 経験あり'
            : words.has('○') || words.has('単独可能') ? '○ 単独可能'
            : words.has('△') ? '△' : words.has('✕') || words.has('×') ? '✕' : '';
        const named = new Set(grade ? workers.filter(name => words.has(normalize(name))) : []);
        const rows = [];
        for (const [key,item] of Object.entries(allTaskMap)) {
            if ((onlyKey != null && onlyKey !== key) || store.isTaskArchived(key)) continue;
            const makeGroups = () => ({ '○ 単独可能':[], '△':[], '✕':[], '自動○ 経験あり':[] });
            const assessed = makeGroups();
            const groups = grade ? makeGroups() : assessed;
            if (grade === '未評価') groups['未評価'] = [];
            let matchedNames = 0;
            for (const worker of workers) {
                const val = getEffectiveVal(worker,key);
                const label = val === '○' ? '○ 単独可能' : val || (workerTasks[worker]?.[key]?.count ? '自動○ 経験あり' : '未評価');
                if (Object.hasOwn(assessed, label)) assessed[label].push(worker);
                if (!grade || (named.size && !named.has(worker))) continue;
                if (grade === label || (grade === '未評価' && !val)) {
                    groups[label].push(worker);
                    if (named.has(worker)) matchedNames++;
                }
            }
            if (matchedNames !== named.size) continue;
            const lines = (values, unrated = false) => Object.entries(values).filter(([,names]) => names.length)
                .map(([label,names]) => (unrated && label === '自動○ 経験あり' ? '未評価・' : '') + label + '　' + names.join('、'));
            const ratings = lines(groups, grade === '未評価');
            if (grade && !ratings.length && (workers.length || grade !== '未評価')) continue;
            if (!ratings.length) ratings.push('未評価');
            const line = item.lineNo ? this.getLineLabel(item.lineNo) : '';
            const model = item.model === '-' ? '' : item.model;
            const fields = { '作業名':item.label, '機械名':item.machine, '型式':model, 'ライン':line, '評価':ratings.join(' ／ ').replaceAll('✕','✕×') };
            const data = { id:key, resultKey:'skill:' + key, title:[item.machine,item.label].filter(Boolean).join(' ／ '),
                sub:[line,model].filter(Boolean).join('　'), ratings };
            // Read status and stale-row checks belong to the full skill, not just the matching people.
            const revisionFields = { ...fields, '評価': lines(assessed).join(' ／ ').replaceAll('✕','✕×') };
            rows.push({fields,data,revisionFields});
        }
        return rows;
    }

    openSearchSkill(hit, query, period) {
        const row = this.skillSearchRows(hit.id,query)[0];
        if (!row || revisionFor(row.revisionFields) !== hit.revision) {
            this.openShiftNotebookSearchResults(query,period);
            return this.showToast('評価や項目が変わったため検索結果を更新しました。','warning');
        }
        this.markUnifiedSearchResultOpened(hit.resultKey);
        const list = document.querySelector('.notebook-search-results');
        const saved = {...this.currentUnifiedSearchDisplay(query,period), scrollTop:list?.scrollTop || 0};
        this.closeModal();
        this.skillModelFilter = null;
        this.skillSearchQuery = '';
        this.skillRiskFilter = this.skillSoloFilter = false;
        document.getElementById('skill-search').value = '';
        this.updateSkillFilterButtons?.();
        this.switchView('workers');
        const root = document.getElementById('workers-container');
        const tr = [...root.querySelectorAll('[data-skill-row]')].find(el => el.dataset.skillRow === hit.id);
        if (!tr) return this.showToast('項目を表示できませんでした。もう一度検索してください。','warning');
        const back = document.createElement('button');
        back.type = 'button'; back.className = 'secondary-btn skill-search-back';
        back.textContent = '検索結果に戻る';
        back.onclick = () => {
            if (store.data.currentDepartmentId !== hit.departmentId) return;
            this._restoreUnifiedSearchState = saved;
            this.openShiftNotebookSearchResults(query,period);
        };
        root.querySelector('.skill-review-bar')?.prepend(back);
        tr.tabIndex = -1;
        tr.classList.add('skill-search-match');
        requestAnimationFrame(() => {
            if (!tr.isConnected || this.currentView !== 'workers') return;
            tr.focus({preventScroll:true});
            tr.scrollIntoView({block:'center',inline:'nearest'});
        });
    }

    collectWorkspaceResults(query, period, range, results, orderBasis = 'ordered') {
        const departmentId = store.data.currentDepartmentId;
        const normalize = MaintenanceStore.normalizePartText;
        const terms = normalize(query).split(/\s+/).filter(Boolean);
        if (!terms.length) return null;
        const match = (type, fields, data, tokens = terms, revisionFields = fields) => {
            const entries = Object.entries(fields).filter(([, value]) => value != null && value !== '')
                .map(([key, value]) => [key, value, normalize(value)]);
            const contains = ([key, , value], term) => value.includes(term)
                || (type === 'movement' && (['入出庫', '入出庫履歴'].includes(term) ? key === '区分'
                    : ['受取担当者', '担当者', '履歴番号'].includes(key) && (key + value).includes(term)))
                || (key === 'システム発注番号' && ('システム発注番号' + value).includes(term))
                || (['電話', '携帯', 'FAX'].includes(key) && /^\d{3,}$/.test(term) && value.replace(/\D/g, '').includes(term));
            if (!tokens.every(term => entries.some(entry => contains(entry, term)))) return;
            const hits = entries.filter(entry => tokens.some(term => contains(entry, term)));
            const snippet = (hits.length ? hits : entries).map(([key, value]) => key + '：' + value).join(' / ');
            results.push({ type, typeLabel: extraKinds[type][0], departmentId, ...data,
                revision: revisionFor(type === 'order' ? [
                    data.source.date, data.source.name, data.source.model, data.source.supplier, data.source.contact,
                    data.source.orderedBy, data.source.systemOrderNumber, data.source.quantity, data.source.unit,
                    data.source.received, data.source.cancelledOn, data.source.dueDate, data.source.memo,
                    data.source.deliveryPlan?.map(line => [line.dueDate, line.quantity]), ...(data.receiptStamp ? [data.receiptStamp] : [])
                ] : revisionFields),
                snippet: this.getUnifiedSearchSnippet(snippet, query), matchLabels: hits.slice(0, 6).map(([key]) => key) });
        };
        const skillTerms = this.skillRatingTerms(query);
        for (const {fields,data,revisionFields} of this.skillSearchRows(null,query)) match('skill', fields, data, skillTerms, revisionFields);
        const byDelivery = orderBasis === 'delivery', byReceipt = orderBasis === 'received';
        const receiptIndex = (store.activeData.partOrders || []).some(o=>o?.received > 0) ? store.getPartReceiptIndex() : null;
        const receiptToday = MaintenanceStore.toLocalDateString();
        for (const order of store.activeData.partOrders || []) {
            if (!order?.id) continue;
            // Count an order once. Only dated, outstanding portions belong in the arrival range.
            const arrivals = byDelivery ? MaintenanceStore.partDeliveryPlan(order)
                .filter(row => row.dueDate && this.matchesNotebookSearchPeriod(row.dueDate, period, range)) : [];
            const dated = receiptIndex && order.received > 0 ? MaintenanceStore.datedPartReceipts(order, receiptIndex, receiptToday) : [];
            const receipts = byReceipt ? dated.filter(row => this.matchesNotebookSearchPeriod(row.day, period, range)) : [];
            if (byReceipt ? !receipts.length : byDelivery ? !arrivals.length : !this.matchesNotebookSearchPeriod(order.date, period, range)) continue;
            const receiptLabel = receipts.map(row => row.day + ' ' + row.quantity + (order.unit || '個')).join('、');
            const { label, remaining, overdue } = MaintenanceStore.partOrderStatus(order);
            const number = '#' + String(order.id).replace(/^po-/, '');
            const system = order.systemOrderNumber ? 'システム発注番号 ' + order.systemOrderNumber : '';
            const status = label + (overdue ? '・納期超過' : '');
            const dates = (byDelivery ? arrivals.map(entry => entry.dueDate)
                : order.deliveryPlan ? MaintenanceStore.partDeliveryPlan(order).map(entry => entry.dueDate)
                : [order.dueDate]).filter(Boolean).join(' ');
            match('order', {
                'システム発注番号': order.systemOrderNumber, '注文番号': number + ' ' + order.id, '部品名': order.name, '型番': order.model,
                '発注者': order.orderedBy, '仕入先': order.supplier, '連絡先': order.contact, '発注日': order.date, '入荷予定': dates, '状態': status,
                '実入荷日': receiptLabel
            }, { id: order.id, source: order, resultKey: 'order:' + order.id, date: byReceipt ? receipts.at(-1).day : byDelivery ? arrivals[0].dueDate : order.date,
                ...(dated.length && {receiptStamp:revisionFor(dated)}),
                title: [system || number, order.name, order.model].filter(Boolean).join('　'),
                sub: [byReceipt && '実入荷 ' + receiptLabel, byDelivery && '入荷予定 ' + arrivals.map(row => row.dueDate + ' ' + row.quantity + (order.unit || '個')).join('、'),
                    (byDelivery || byReceipt) && '発注日 ' + order.date, system && number, status,
                    remaining ? (byDelivery ? '未入荷合計 ' : '未入荷 ') + remaining + (order.unit || '') : '',
                    order.supplier, order.orderedBy && '発注者 ' + order.orderedBy].filter(Boolean).join(' / ') });
        }
        for (const line of this.inventorySearchLines((_, day) => this.matchesNotebookSearchPeriod(day, period, range))) {
            const { fields, data } = this.movementSearchRecord(line);
            match('movement', fields, data);
        }
        // Directories are current reference data and have no transaction date, just like the parts master.
        for (const record of store.activeData.partSuppliers || []) {
            if (!record?.name) continue;
            match('supplier', { '業者名': record.name, '担当者': record.contact, '現担当': record.current, '電話': record.phone,
                '携帯': record.mobile, 'メール': record.email, 'FAX': record.fax, '要件': record.purpose, '補足': record.extra },
                { id: record.id, source: record, resultKey: 'supplier:' + JSON.stringify([record.id, record.name, record.contact]),
                    title: [record.name, record.contact].filter(Boolean).join('　'), sub: [record.purpose, record.phone, record.mobile].filter(Boolean).join(' / ') });
        }
        for (const machine of store.getMachines()) {
            if (machine?.id == null) continue;
            const line = machine.lineNo ? this.getLineLabel(machine.lineNo) : '';
            match('machine', { '機械名': machine.name, '設備ID': machine.id, '型式': machine.model, 'ライン': line,
                '装置区分': machine.category, 'メーカー': machine.manufacturer, '設置場所': machine.location, '備考': machine.memo },
                { id: machine.id, source: machine, resultKey: 'machine:' + machine.id, title: machine.name || '名称未設定',
                    sub: [line, machine.model, machine.category].filter(Boolean).join(' / ') });
        }
        return item => {
            const { row, text, dateStr, shiftName, group, tag, members, photoText } = item;
            const name = row.fiveSAssigneeId ? this.getKanbanTodoWorkerName(row.fiveSAssigneeId) : '';
            match('fiveS', { '種別': '5S管理', '日付': dateStr, '勤務': shiftName, 'グループ': group, 'タグ': tag, '本文': text,
                '担当': name, 'メンバー': members.join(' '), '写真': photoText },
                { ...item, date: dateStr, title: [shiftName, group, tag].join(' / '),
                    sub: [name && '担当 ' + name, this.getUnifiedSearchSnippet(text, query, 90)].filter(Boolean).join('　'),
                    resultKey: this.getNotebookSearchResultKey({ ...item, departmentId }) });
        };
    }

    openWorkspaceSearchResult(hit, query, period, button) {
        if (!button.isConnected || store.data.currentDepartmentId !== hit.departmentId) return;
        if (hit.type === 'skill') return this.openSearchSkill(hit,query,period);
        if (hit.type === 'fiveS') return this.openNotebookSearchResult(hit, query, period, button);
        const data = store.activeData;
        if (hit.type === 'movement') {
            const [line] = this.inventorySearchLines(move => move === hit.source);
            if (!line || hit.resultKey !== 'movement:' + line.key || revisionFor(this.movementSearchRecord(line).fields) !== hit.revision) {
                this.openShiftNotebookSearchResults(query, period);
                return this.showToast('入出庫履歴が変わったため検索結果を更新しました。', 'warning');
            }
            this.markUnifiedSearchResultOpened(hit.resultKey);
            // Native dialog leaves the exact results, display preferences and scroll position underneath.
            return this.openPartInventory('log', line.condition, line.move);
        }
        const records = { supplier: data.partSuppliers, order: data.partOrders, machine: store.getMachines() }[hit.type] || [];
        if (!records.includes(hit.source) || hit.id !== hit.source.id) {
            this.openShiftNotebookSearchResults(query, period);
            return this.showToast('対象が変わったため検索結果を更新しました。', 'warning');
        }
        if (hit.type === 'order' && hit.receiptStamp &&
            hit.receiptStamp !== revisionFor(MaintenanceStore.datedPartReceipts(hit.source,store.getPartReceiptIndex()))) {
            this.openShiftNotebookSearchResults(query,period);
            return this.showToast('入荷記録が変わったため検索結果を更新しました。','warning');
        }
        this.markUnifiedSearchResultOpened(hit.resultKey);
        if (hit.type === 'supplier') {
            // This is a native dialog. Keep the result list beneath it, including its scroll position.
            const unique = hit.id && records.filter(r => String(r.id) === String(hit.id)).length === 1;
            return this.openPartSupplierDirectory(unique ? { selectedId: hit.id } : { query: hit.source.name });
        }
        this.rememberUnifiedSearchReturn(query, period);
        this.closeModal();
        if (hit.type === 'order') return this.openLowStockParts(null, '', { query: String(hit.id), orderId: hit.id });
        this.openEquipmentWorkspace(hit.id);
    }

    collectUnifiedSearchResults(query, period = 'all', orderBasis = this.orderSearchBasis(), guideBasis = this.guideSearchBasis(), todoBasis = this.todoSearchBasis()) {
        const terms = this.getSearchTerms(query);
        const historyTerms = this.getHistorySearchTerms(query);
        const results = this.collectPartSearchResults(query, period);
        const range = this.getNotebookSearchDateRange(period);
        for (const hit of this.collectTipsSearchResults(query)) {
            hit.date = japanSearchDate(hit.updatedAt) || japanSearchDate(hit.createdAt);
            if (this.matchesNotebookSearchPeriod(hit.date, period, range)) results.push(hit);
        }
        const machines = store.getMachines(true);
        const machineById = new Map(machines.map(machine => [String(machine.id), machine]));
        const tasks = store.activeData.tasks || [];
        const owners = this.getScheduledTaskOwners();
        const historyMachine = h => this.getHistoryMachine(h, machineById.get(this.getHistoryMachineId(h, owners)) || null, owners);
        const latestGuides = this.getCurrentHistoryGuideIndex(owners);

        const onFiveS = this.collectWorkspaceResults(query, period, range, results, orderBasis);
        const sharedMatches = groupSharedRows() ? new Map() : null;
        this.collectShiftNotebookSearchResults(query, period, onFiveS).forEach(result => {
            const item = { ...result, departmentId: store.data.currentDepartmentId, type: 'notebook', typeLabel: '連絡帳', date: result.dateStr };
            item.resultKey = this.getNotebookSearchResultKey(item);
            if (item.shared && sharedMatches) {
                // Same shared-row position on the same day, even on ledgers without row IDs.
                const key = JSON.stringify([item.dateStr,item.index]);
                const first = sharedMatches.get(key);
                if (first) {
                    first.shifts.push(result);
                    first.matchLabels = [...new Set([...first.matchLabels,...result.matchLabels])];
                    return;
                }
                item.shifts = [result];
                sharedMatches.set(key,item);
            }
            results.push(item);
        });

        Object.entries(store.activeData.memos || {}).forEach(([dateStr, memo]) => {
            if (!this.matchesNotebookSearchPeriod(dateStr, period)) return;
            const text = String(memo || '').trim();
            if (!text) return;
            if (!this.matchesSearchTerms(`${dateStr} メモ ${text}`, terms)) return;
            results.push({
                type: 'memo',
                resultKey: `memo:${dateStr}`,
                typeLabel: 'メモ',
                date: dateStr,
                title: `${dateStr} メモ`,
                text,
                snippet: this.getUnifiedSearchSnippet(text, query),
                matchLabels: this.getUnifiedSearchMatchLabels({
                    '日付': dateStr,
                    'メモ': text
                }, terms),
                openAction: `app.closeModal(); app.openDayQuickMenu('${this.escapeJs(dateStr)}')`
            });
        });

        (store.activeData.history || []).filter(h => !h.isManualGuide).forEach(h => {
            if (!this.matchesNotebookSearchPeriod(h.date || '', period)) return;
            const machine = historyMachine(h);
            const fields = this.getHistorySearchFields(h, machine);
            if (!this.matchesHistorySearch(fields, historyTerms)) return;
            const matchLabels = this.getHistorySearchMatchLabels(h, machine, query, fields);
            const workers = fields['作業者'];
            const typeLabel = this.getHistoryTypeInfo(h).label;
            const title = this.getHistoryDisplayText(h);
            const body = [
                h.errorContent, h.cause, h.notes, h.errorNo, h.category, fields['作業時間'],
                fields['部品'], fields['部品型番']
            ].filter(Boolean).join('\n');
            results.push({
                type: 'history',
                resultKey: `history:${h.id}`, revision: revisionFor([fields, typeLabel, title, body, h.updatedAt]),
                typeLabel,
                date: h.date || '',
                title,
                text: body || title,
                snippet: this.getUnifiedSearchSnippet(matchLabels.map(label => fields[label]).join(' / ') || body || title, query),
                sub: `${machine ? `${machine.name || ''}${machine.model ? ` [${machine.model}]` : ''}` : '対象機械なし'}${workers ? ` / ${workers}` : ''}`,
                historyKind: h.isDokatei ? 'dokatei' : (this.isPlannedHistory(h) ? 'periodic' : (h.isNonProductionStop ? 'nonProductionStop' : 'sudden')),
                hasGuide: this.hasHistoryGuide(h, latestGuides),
                matchLabels,
                openAction: `app.closeModal(); app.openHistoryEditForm('${this.escapeJs(h.id)}')`
            });
        });

        (store.activeData.history || []).filter(h => h.guide && !store.isGuideArchived?.(h.id)).forEach(h => {
            const guide = h.guide || {};
            const work = h.date || '';
            const workLabel = h.isManualGuide ? '登録日' : '作業日';
            const stamp = guide.updatedAt;
            const validStamp = typeof stamp === 'string' && /^\d{4}-\d{2}-\d{2}/.test(stamp)
                ? MaintenanceStore.validOrderDay(stamp.slice(0, 10)) : typeof stamp === 'number' && stamp > 0;
            const updated = validStamp ? japanSearchDate(stamp) : '';
            const workHit = guideBasis !== 'updated' && work && this.matchesNotebookSearchPeriod(work, period, range);
            const updateHit = guideBasis !== 'work' && updated && this.matchesNotebookSearchPeriod(updated, period, range);
            // Undated legacy guides can still be found without a date restriction.
            if (!workHit && !updateHit && (range.start || range.end || guideBasis !== 'either')) return;
            const useUpdate = updateHit && (!workHit || updated >= work);
            const date = useUpdate ? updated : work;
            const dates = [work && workLabel + ' ' + work, updated && '更新日 ' + updated].filter(Boolean).join(' / ');
            const machine = historyMachine(h);
            const title = this.getGuideDisplayTitle?.(h, guide) || this.getHistoryDisplayText(h) || h.errorContent || '手順書';
            const tagList = this.getGuideTags(guide);
            const tags = tagList.join(' ');
            const text = [
                guide.title,
                guide.text,
                guide.author,
                tags,
                h.errorContent,
                h.cause,
                h.notes
            ].filter(Boolean).join('\n');
            const searchable = `${dates} 手順書 ナレッジ ${title} ${text} ${machine?.name || ''} ${machine?.model || ''} ${machine?.lineNo || ''}`;
            if (!this.matchesSearchTerms(searchable, terms)) return;
            results.push({
                type: 'guide',
                resultKey: `guide:${h.id}`, revision: revisionFor([h.date, title, text, guide.updatedAt]),
                typeLabel: '手順書',
                date, dateLabel: date ? (useUpdate ? '更新日' : workLabel) : '',
                title,
                text: guide.text || text || title,
                snippet: this.getUnifiedSearchSnippet(`${guide.title || title}\n${guide.text || ''}\n${guide.author || ''}\n${h.cause || ''}\n${h.notes || ''}`, query),
                sub: [useUpdate ? (work && workLabel + ' ' + work) : (updated && '更新日 ' + updated),
                    machine ? [machine.name, machine.model && `[${machine.model}]`].filter(Boolean).join(' ') : '対象機械なし',
                    tags].filter(Boolean).join(' / '),
                tags: tagList,
                matchLabels: this.getUnifiedSearchMatchLabels({
                    [workLabel]: work, '更新日': updated,
                    '手順書タイトル': guide.title || title,
                    '手順書本文': guide.text,
                    '作成者': guide.author,
                    'タグ': tags,
                    '元履歴': title,
                    '原因': h.cause,
                    '処置': h.notes,
                    '機械': machine?.name,
                    '型式': machine?.model
                }, terms),
                secondaryAction: `app.closeModal(); app.openHistoryEditForm('${this.escapeJs(h.id)}')`,
                secondaryLabel: '元履歴',
                openAction: `app.closeModal(); app.openGuideModal('${this.escapeJs(h.id)}')`
            });
        });

        const today = this.getLocalDateString();
        const requestedDate = terms.find(term => this.parseTaskScheduleDate(term) !== null);
        const calendarCache = tasks.length ? this.buildCalendarRenderCache() : null;
        const activeMachines = new Map(store.getMachines().map(machine => [String(machine.id), machine]));
        for (const task of this.getVisibleCalendarTasks(activeMachines)) {
            const machine = activeMachines.get(String(task.machineId));
            for (const date of this.getUnifiedSearchTaskDates(task, range, requestedDate, today, calendarCache)) {
                const days = this.getScheduledTaskOccurrencePeriodDays(task, date);
                const cycle = days > 0 ? `${days}日周期` : '単発予定';
                const assigned = this.splitWorkerText(task.workers).join('、');
                const representative = !range.end && !requestedDate;
                const status = date < today ? (representative ? '期限切れ・直近の未完了予定' : '期限切れ・未完了予定')
                    : representative ? '次の未完了予定' : '未完了予定';
                const details = [task.content, cycle, machine.name, machine.model, machine.lineNo,
                    assigned && '担当者: ' + assigned, status].filter(Boolean).join(' ');
                if (!this.matchesSearchTerms(`${date} 定期メンテ 予定 ${details}`, terms)) continue;
                results.push({
                    type: 'task',
                    resultKey: taskResultKey(task.machineId, task.id, date), revision: revisionFor([details, task.workers]),
                    typeLabel: '定期メンテ',
                    date,
                    title: task.content || '定期メンテ',
                    text: cycle,
                    snippet: this.getUnifiedSearchSnippet(details, query),
                    sub: [machine.name, machine.model && `[${machine.model}]`,
                        assigned && '担当者: ' + assigned, status].filter(Boolean).join(' '),
                    matchLabels: this.getUnifiedSearchMatchLabels({
                        '日付': date, '定期メンテ': task.content, '周期': cycle, '担当者': assigned, '状態': status,
                        '機械': machine.name, '型式': machine.model
                    }, terms),
                    openAction: `app.closeModal(); app.openCompletionFormFromList('${this.escapeJs(task.id)}', '${this.escapeJs(date)}', '${this.escapeJs(task.machineId)}')`
                });
            }
        }

        const japanToday = japanSearchDate(Date.now());
        const todoRange = this.getNotebookSearchDateRange(period, new Date(japanToday + 'T12:00:00'));
        const now = new Date();
        (store.activeData.localTodos || []).forEach(todo => {
            const deadline = this.getKanbanDeadline(todo);
            const stamp = todo.completedAt;
            const valid = typeof stamp === 'string' && /^\d{4}-\d{2}-\d{2}/.test(stamp)
                ? MaintenanceStore.validOrderDay(stamp.slice(0, 10)) : typeof stamp === 'number' && Number.isFinite(stamp) && stamp > 0;
            const completedDate = valid ? japanSearchDate(stamp) : '';
            const completed = (todo.status === 'done' || (!todo.status && todo.done !== false)) ? completedDate : '';
            // Keep the legacy deadline-first fallback for old presets. Explicit filters require that date to exist.
            const fallback = deadline.date || completedDate || japanSearchDate(todo.updatedAt) || japanSearchDate(todo.createdAt);
            const within = day => !!day && this.matchesNotebookSearchPeriod(day, period, todoRange);
            let date = fallback;
            if (todoBasis === 'deadline') date = deadline.date;
            if (todoBasis === 'completed') date = completed;
            if (todoBasis === 'either') date = within(deadline.date) && (!within(completed) || deadline.date >= completed) ? deadline.date : completed;
            if ((!date && todoBasis !== 'priority') || !this.matchesNotebookSearchPeriod(date, period, todoRange)) return;
            const dateLabel = !date ? '' : date === completed && (todoBasis === 'completed' || date !== deadline.date)
                ? '完了日' : date === deadline.date ? '期限日' : date === japanSearchDate(todo.updatedAt) ? '更新日' : date === japanSearchDate(todo.createdAt) ? '登録日' : '';
            const otherDate = dateLabel === '完了日' && deadline.date ? '期限日 ' + deadline.date
                : dateLabel === '期限日' && completed ? '完了日 ' + completed : '';
            const { names, everyone, needsReissue } = this.getKanbanTodoAssignment(todo);
            const assigned = everyone ? '全員' : names.join(' ');
            const assigneeTerms = everyone && todo.isRequest ? [assigned, ...names].join(' ') : assigned;
            const requester = todo.isRequest && todo.requestedBy ? this.getKanbanTodoWorkerName(todo.requestedBy) : '';
            const status = todo.status || (todo.done ? 'done' : 'todo');
            const overdue = this.getKanbanDeadlineStatus(todo, now) === 'overdue';
            const statusLabel = [todo.archived ? '履歴' : '', needsReissue ? '再依頼待ち' : { todo: '未処理', progress: '処理中', done: '完了' }[status], overdue ? '期限切れ' : '']
                .filter(Boolean).join('・');
            const stateWords = [statusLabel, needsReissue ? '未処理' : { todo: '未着手 TO DO', progress: '進行中 対応中', done: '処理済' }[status],
                overdue ? '期限超過' : '', todo.archived ? 'アーカイブ' : ''].join(' ');
            const typeWords = todo.isRequest ? 'ToDo タスク 依頼 依頼事項' : 'ToDo タスク';
            const comment = String(todo.completionComment || '').trim();
            const searchable = `${fallback} ${typeWords} ${stateWords} ${todo.title || ''} ${todo.description || ''} ${assigneeTerms} ${requester} ${deadline.date} ${deadline.time} ${comment}`
                + (completed ? ' 完了日 ' + completed : '');
            if (!this.matchesSearchTerms(searchable, terms.filter(term => !(term === '未完了' && this.isPendingKanbanTodo(todo))))) return;
            const hasCommentHit = value => {
                const normalized = searchText(value);
                return terms.some(term => normalized.includes(term));
            };
            const commentMatches = comment && hasCommentHit(comment);
            const excerpt = commentMatches
                ? comment.split(/(?<=[。！？!?])|[\r\n]+/u).find(hasCommentHit) || comment
                : `${todo.title || ''}\n${todo.description || ''}\n${statusLabel}\n${assigned}\n${requester}`;
            const matchLabels = this.getUnifiedSearchMatchLabels({
                '日付': fallback,
                '期限日': deadline.date,
                '完了日': completed,
                'タイトル': todo.title,
                '内容': todo.description,
                '担当': assigneeTerms,
                '依頼者': requester,
                '種別': typeWords,
                '状態': stateWords
            }, terms);
            if (commentMatches) matchLabels.unshift('完了コメント');
            results.push({
                type: 'todo',
                resultKey: `todo:${todo.id}`, revision: revisionFor([searchable, todo.priority === 'normal' ? 'medium' : (todo.priority || 'medium')]),
                typeLabel: todo.isRequest ? 'ToDo依頼' : 'ToDo',
                date, dateLabel,
                title: todo.title || '無題のToDo',
                text: todo.description || statusLabel || '詳細なし',
                snippet: this.getUnifiedSearchSnippet(excerpt, query),
                sub: `${statusLabel}${otherDate ? ' / ' + otherDate : ''}${assigned ? ` / ${todo.isRequest ? '依頼先' : '担当'}: ${assigned}` : ''}${requester ? ` / 依頼者: ${requester}` : ''}`,
                matchLabels,
                openAction: `app.closeModal(); app.openKanbanTodoFromSearch('${this.escapeJs(todo.id)}')`
            });
        });

        return results.sort((a, b) => (b.date || '').localeCompare(a.date || '') || a.typeLabel.localeCompare(b.typeLabel, 'ja'));
    }

    collectGuideGapResults(period = 'all') {
        const machines = store.getMachines(true);
        const machineById = new Map(machines.map(machine => [String(machine.id), machine]));
        const latestGuides = this.getCurrentHistoryGuideIndex();
        const getPriority = (history) => {
            const workTime = this.getRecordWorkMinutes(history);
            let score = 0;
            const reasons = [];
            if (history.isDokatei) {
                score += 50;
                reasons.push('ドカ停');
            }
            if (history.isFirstTime === false) {
                score += 35;
                reasons.push('再発');
            }
            if (workTime >= 60) {
                score += 25;
                reasons.push(`${workTime}分`);
            } else if (workTime >= 30) {
                score += 12;
                reasons.push(`${workTime}分`);
            }
            if (history.isNonProductionStop) {
                score += 15;
                reasons.push('非生産停止');
            }
            if (!String(history.cause || '').trim() || !String(history.notes || '').trim()) {
                score -= 8;
            }
            const level = score >= 60 ? 'high' : (score >= 30 ? 'medium' : 'normal');
            const label = level === 'high' ? '高' : (level === 'medium' ? '中' : '通常');
            return { score, level, label, reasons: reasons.length ? reasons : ['通常'] };
        };
        return (store.activeData.history || [])
            .filter(h => !h.isManualGuide)
            .filter(h => this.matchesNotebookSearchPeriod(h.date || '', period))
            .filter(h => !this.isPlannedHistory(h))
            .filter(h => !this.hasHistoryGuide(h, latestGuides))
            .map(h => {
                const machine = this.getHistoryMachine(h, machineById.get(String(h.machineId)) || null);
                const priority = getPriority(h);
                return {
                    id: h.id,
                    date: h.date || '',
                    title: this.getHistoryDisplayText(h),
                    machine: machine ? `${machine.name || ''}${machine.model ? ` [${machine.model}]` : ''}` : '対象機械なし',
                    cause: h.cause || '',
                    notes: h.notes || '',
                    typeLabel: h.isDokatei ? 'ドカ停' : (h.isNonProductionStop ? '非生産停止' : '突発対応'),
                    priority
                };
            })
            .sort((a, b) => (b.priority.score - a.priority.score) || (b.date || '').localeCompare(a.date || ''));
    }

    openGuideGapList(period = 'all') {
        const range = this.getNotebookSearchDateRange(period);
        const rows = this.collectGuideGapResults(period);
        this.openModal('guide-gap-list', `手順書の未整備一覧 / ${range.label} (${rows.length}件)`, () => {
            const content = document.getElementById('modal-content');
            content.innerHTML = rows.length ? `
                <div class="guide-gap-list">
                    ${rows.map(row => `
                        <article class="guide-gap-card">
                            <div class="guide-gap-head">
                                <span>${this.escapeHtml(row.typeLabel)}</span>
                                <b>${this.escapeHtml(row.date || '日付なし')}</b>
                            </div>
                            <div class="guide-gap-priority ${this.escapeHtml(row.priority.level)}">
                                <strong>優先度 ${this.escapeHtml(row.priority.label)}</strong>
                                ${row.priority.reasons.map(reason => `<em>${this.escapeHtml(reason)}</em>`).join('')}
                            </div>
                            <h4>${this.escapeHtml(row.title || '内容なし')}</h4>
                            <div class="guide-gap-machine"><i class="fa-solid fa-industry"></i> ${this.escapeHtml(row.machine)}</div>
                            <div class="guide-gap-detail">
                                <div><strong>原因</strong>${this.escapeHtml(row.cause || '未入力')}</div>
                                <div><strong>処置</strong>${this.escapeHtml(row.notes || '未入力')}</div>
                            </div>
                            <button type="button" class="primary-btn" onclick="app.closeModal(); app.openHistoryEditForm('${this.escapeJs(row.id)}')">
                                <i class="fa-solid fa-pen-to-square"></i> 履歴を開いて手順書作成
                            </button>
                        </article>
                    `).join('')}
                </div>
            ` : `
                <div class="notebook-search-empty">
                    <i class="fa-solid fa-circle-check"></i>
                    <div>この期間の未整備候補はありません。</div>
                </div>
            `;
            const saveBtn = document.getElementById('modal-save-btn');
            if (saveBtn) saveBtn.classList.add('hidden');
        });
    }

    highlightShiftNotebookSearchHtml(html = '', query = '') {
        const sanitized = this.sanitizeShiftNoteHtml(html);
        const container = document.createElement('div');
        container.innerHTML = sanitized;
        this.markNotebookMatches(container, query, 'notebook-search-mark');
        return container.innerHTML;
    }

    markNotebookMatches(container, query, className) {
        // Locate the word once across formatting boundaries, then mark only the text in each node.
        const ranges = searchRanges(container.textContent, this.getSearchTerms(query));
        if (!ranges.length) return;
        const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
        const nodes = [];
        while (walker.nextNode()) nodes.push(walker.currentNode);
        let pos = 0, cursor = 0;
        for (const node of nodes) {
            const value = node.data;
            const start = pos;
            pos += value.length;
            while (ranges[cursor]?.[1] <= start) cursor++;
            if (!ranges[cursor]) break;
            if (ranges[cursor][0] >= pos) continue;
            const fragment = document.createDocumentFragment();
            let last = 0;
            for (let j=cursor; j < ranges.length && ranges[j][0] < pos; j++) {
                const a = Math.max(0,ranges[j][0]-start), b = Math.min(value.length,ranges[j][1]-start);
                if (a > last) fragment.append(value.slice(last,a));
                const mark = document.createElement('mark');
                mark.className = className;
                mark.textContent = value.slice(a,b);
                fragment.append(mark);
                last = b;
            }
            if (last < value.length) fragment.append(value.slice(last));
            node.replaceWith(fragment);
        }
    }

    openShiftNotebookSearchResults(queryText = '', period = 'all') {
        const query = (queryText || '').trim();
        if (!query) {
            alert('検索キーワードを入力してください。');
            return;
        }

        const range = this.getNotebookSearchDateRange(period);
        const basisSelect = document.getElementById('order-search-basis');
        const saved = this._restoreUnifiedSearchState;
        if (basisSelect && saved?.query === query && saved.period === period && saved.orderBasis) {
            basisSelect.value = ['delivery','received'].includes(saved.orderBasis) ? saved.orderBasis : 'ordered';
        }
        const basis = this.orderSearchBasis();
        if (saved?.query === query && saved.period === period && saved.guideBasis) this._guideSearchBasis = saved.guideBasis;
        const guideBasis = this.guideSearchBasis();
        if (saved?.query === query && saved.period === period) this._todoSearchBasis = saved.todoBasis;
        const todoBasis = this.todoSearchBasis();
        const results = this.collectUnifiedSearchResults(query, period, basis, guideBasis, todoBasis);
        const typeCounts = results.reduce((acc, result) => {
            acc[result.type] = (acc[result.type] || 0) + 1;
            return acc;
        }, {});
        const targetTypes = Object.entries(this.unifiedSearchTargets);
        const restoreState = this._restoreUnifiedSearchState;
        const restoredTypes = restoreState?.query === query && restoreState?.period === period && Array.isArray(restoreState.types)
            ? restoreState.types
            : this.getSavedUnifiedSearchTargetTypes();
        const guideGapCount = this.collectGuideGapResults(period).length;
        const openedKeys = this.getOpenedUnifiedSearchKeys(results);
        const icons = {
            history: 'fa-clock-rotate-left', guide: 'fa-book-open', notebook: 'fa-address-book', todo: 'fa-list-check',
            memo: 'fa-note-sticky', task: 'fa-wrench', part: 'fa-box-open', tips: 'fa-note-sticky'
        };
        const classificationCards = [
            { type: 'all', label: 'すべて', icon: 'fa-layer-group', count: results.length },
            ...targetTypes.map(([type, label]) => ({
                type, label, icon: icons[type] || extraKinds[type]?.[1] || 'fa-circle-info', count: typeCounts[type] || 0
            }))
        ];
        this.openModal('shift-notebook-search', `横断検索: ${query} / ${range.label} (${results.length}件)`, () => {
            const modalContainer = document.getElementById('modal-container');
            if (modalContainer) modalContainer.classList.add('shift-notebook-modal', 'shift-notebook-search-modal');
            const content = document.getElementById('modal-content');
            const tipsTerms = this.getTipsSearchTerms(query);
            const resultHtml = results.length === 0 ? `
                <div class="notebook-search-empty">
                    <i class="fa-solid fa-magnifying-glass"></i>
                    <div>該当する情報はありません。</div>
                </div>
            ` : results.map((result, resultIndex) => {
                if (result.type !== 'notebook') {
                    const iconMap = {
                        memo: 'fa-note-sticky',
                        history: result.historyKind === 'periodic' ? 'fa-circle-check' : (result.historyKind === 'dokatei' ? 'fa-triangle-exclamation' : (result.historyKind === 'nonProductionStop' ? 'fa-circle-pause' : 'fa-bolt-lightning')),
                        guide: 'fa-book-open',
                        task: 'fa-wrench',
                        todo: 'fa-list-check',
                        part: 'fa-box-open',
                        tips: 'fa-note-sticky'
                    };
                    const resultKey = result.resultKey || `${result.type}:${result.date || ''}:${result.title || ''}`;
                    const isOpened = openedKeys.has(resultKey);
                    return `
                        <article class="notebook-search-result unified ${this.escapeHtml(result.type)} ${isOpened ? 'opened' : ''}" data-search-type="${this.escapeHtml(result.type)}" data-result-key="${this.escapeHtml(resultKey)}" data-search-date="${this.escapeHtml(result.date || '')}" data-search-title="${this.escapeHtml(result.title || '')}">
                            <div class="notebook-search-meta">
                                <span class="unified-search-type ${this.escapeHtml(result.type)}"><i class="fa-solid ${iconMap[result.type] || extraKinds[result.type]?.[1] || 'fa-circle-info'}"></i> ${this.escapeHtml(result.typeLabel)}</span>
                                <div>
                                    <div class="notebook-search-date">${result.dateLabel ? this.escapeHtml(result.dateLabel) + ' ' : ''}${['part','supplier','machine','skill'].includes(result.type) ? '' : this.escapeHtml(result.date || '日付なし') + ' '}${result.type === 'tips' ? this.highlightTipsText(result.title, tipsTerms) : this.escapeHtml(result.title || '')}</div>
                                    ${result.sub ? `<div class="notebook-search-members">${result.type === 'tips' ? this.highlightTipsText(result.sub, tipsTerms) : this.escapeHtml(result.sub)}</div>` : ''}
                                    ${Array.isArray(result.tags) && result.tags.length ? `<div class="unified-search-tags">${result.tags.map(tag => `<span><i class="fa-solid fa-tag"></i> ${this.escapeHtml(tag)}</span>`).join('')}</div>` : ''}
                                </div>
                                <span class="unified-search-opened-badge ${isOpened ? '' : 'hidden'}"><i class="fa-solid fa-check"></i> 確認済み</span>
                                ${result.hasGuide ? `<span class="unified-search-guide-badge"><i class="fa-solid fa-file-invoice"></i> 手順書あり</span>` : ''}
                                <div class="notebook-search-actions">
                                    ${result.type === 'tips' ? `<button type="button" class="secondary-btn notebook-search-open" data-tips-result="${resultIndex}"><i class="fa-solid fa-book-open"></i> TIPSを開く</button>
                                    <button type="button" class="secondary-btn notebook-search-open" data-tips-edit="${resultIndex}"><i class="fa-solid fa-pen"></i> 編集</button>
                                    <button type="button" class="secondary-btn notebook-search-open" data-tips-circle="${resultIndex}"><i class="fa-solid fa-location-crosshairs"></i> サークルで表示</button>` : ''}
                                    ${extraKinds[result.type] ? `<button type="button" class="secondary-btn notebook-search-open" data-workspace-result="${resultIndex}">${extraKinds[result.type][2]}</button>` : ''}
                                    ${result.type === 'part' ? `<button type="button" class="secondary-btn notebook-search-open" data-part-result="${resultIndex}"><i class="fa-solid fa-arrow-up-right-from-square"></i> 部品を開く</button>` : ''}
                                    ${result.secondaryAction ? `<button type="button" class="secondary-btn notebook-search-open" data-open-result="${resultIndex}" data-secondary><i class="fa-solid fa-clock-rotate-left"></i> ${this.escapeHtml(result.secondaryLabel || '関連')}</button>` : ''}
                                    ${result.openAction ? `<button type="button" class="secondary-btn notebook-search-open" data-open-result="${resultIndex}"><i class="fa-solid fa-arrow-up-right-from-square"></i> 開く</button>` : ''}
                                </div>
                            </div>
                            ${Array.isArray(result.matchLabels) && result.matchLabels.length ? `<div class="unified-search-match-labels">${result.matchLabels.map(label => `<span>${this.escapeHtml(label)}に一致</span>`).join('')}</div>` : ''}
                            <div class="notebook-search-body single">
                                <div class="notebook-search-text">
                                    ${result.type === 'skill' ? result.ratings.map(line => `<div class="skill-result-grade">${this.highlightUnifiedSearchText(line, query)}</div>`).join('') : result.type === 'tips' ? this.highlightTipsText(result.snippet, tipsTerms) : this.highlightUnifiedSearchText(result.snippet || result.text || result.title || '', query)}
                                </div>
                            </div>
                        </article>
                    `;
                }
                const members = result.members.length ? result.members.join(', ') : 'メンバー未登録';
                const photos = result.photos.map(photo => {
                    const photoData = this.normalizeShiftNotebookPhoto(photo);
                    return `
                    <div class="notebook-search-photo-wrap">
                        <div class="notebook-search-photo img-box">
                            <img src="${photoData.src}" alt="">
                        </div>
                        ${photoData.caption ? `<div class="notebook-search-photo-caption">${this.escapeHtml(photoData.caption)}</div>` : ''}
                    </div>
                `;
                }).join('');
                const resultKey = result.resultKey;
                const isOpened = openedKeys.has(resultKey);
                return `
                    <article class="notebook-search-result ${isOpened ? 'opened' : ''}" data-search-type="notebook" data-result-key="${this.escapeHtml(resultKey)}" data-search-date="${this.escapeHtml(result.dateStr || '')}" data-search-title="${this.escapeHtml(result.text || result.group || '')}" style="${this.getShiftNotebookRowGroupStyle(result.group)}">
                        <div class="notebook-search-meta">
                            <span class="unified-search-type notebook"><i class="fa-solid fa-book-open"></i> 連絡帳</span>
                            ${result.shifts ? '<span class="search-shared-badge">貫通表示</span>' :
                        `<span class="shift-notebook-badge ${result.shift}">${result.label.stamp}</span>`}
                            <div>
                                <div class="notebook-search-date">${result.dateStr} ${result.shifts?.length > 1 ? '共通（' + result.shifts.length + '勤務）' : result.label.name}</div>
                                <div class="notebook-search-members"><i class="fa-solid fa-users"></i> ${this.escapeHtml(members)}</div>
                            </div>
                            <span class="unified-search-opened-badge ${isOpened ? '' : 'hidden'}"><i class="fa-solid fa-check"></i> 確認済み</span>
                            ${result.shifts?.length > 1 ? `<label class="search-shift-choice">開く勤務
                            <select aria-label="貫通表示を開く勤務">${result.shifts.map(item => `<option value="${item.shift}">${item.label.name}</option>`).join('')}</select>
                        </label>` : ''}
                        <button type="button" class="secondary-btn notebook-search-open" data-notebook-result="${resultIndex}">
                                <i class="fa-solid fa-pen-to-square"></i> 開く
                            </button>
                        </div>
                        ${Array.isArray(result.matchLabels) && result.matchLabels.length ? `<div class="unified-search-match-labels">${result.matchLabels.map(label => `<span>${this.escapeHtml(label)}に一致</span>`).join('')}</div>` : ''}
                        <div class="notebook-search-body">
                            <div class="notebook-search-text">
                                <span class="shift-note-tag ${this.getShiftNotebookTagClass(result.tag)}">${this.escapeHtml(result.tag || '通常')}</span>
                                <span class="shift-row-group-badge">${this.escapeHtml(result.group || '未設定')}</span>
                                ${result.text ? this.highlightShiftNotebookSearchHtml(result.html || this.shiftNoteTextToHtml(result.text), query) : '<span class="muted">本文なし</span>'}
                            </div>
                            ${photos ? `<div class="notebook-search-photos">${photos}</div>` : ''}
                        </div>
                    </article>
                `;
            }).join('');

            content.innerHTML = `
                <div class="notebook-search-summary">
                    <span><i class="fa-solid fa-magnifying-glass"></i> 検索語: <b>${this.escapeHtml(query)}</b></span>
                    <span><i class="fa-solid fa-calendar-days"></i> 期間: <b>${range.label}</b></span>
                    <span data-hit-count role="status">${results.length}件</span>
                    <div class="notebook-search-sort" role="group" aria-label="検索結果の並び替え">
                        <span>並び替え</span>
                        <button type="button" data-sort-mode="date" onclick="app.sortUnifiedSearchResults('date', this)">日付順</button>
                        <button type="button" data-sort-mode="type" class="active" onclick="app.sortUnifiedSearchResults('type', this)">種類順</button>
                        <label class="search-unopened-toggle"><input type="checkbox" id="search-unopened-only"> 未確認のみ</label>
                        <label class="search-unopened-toggle" title="同じ日の同じ連絡を勤務ごとに繰り返し表示しません"><input type="checkbox" id="search-group-shared"> 貫通表示をまとめる</label>
                        <button type="button" class="unified-search-reset-opened-btn" onclick="app.resetUnifiedSearchOpenedMarks()"><i class="fa-solid fa-rotate-left"></i> 確認済みリセット</button>
                    </div>
                </div>
                <div class="unified-search-options">
                    <details class="unified-search-target-picker">
                        <summary>検索対象 <b data-target-caption></b></summary>
                        <div class="unified-search-targets">
                            ${targetTypes.map(([type, label]) => `
                                <label class="${restoredTypes.includes(type) ? 'active' : ''}">
                                    <input type="checkbox" class="unified-search-target-check" value="${type}" ${restoredTypes.includes(type) ? 'checked' : ''} onchange="app.applyUnifiedSearchFilters()">
                                    ${label}${type === 'tips' ? this.escapeHtml(this.tipsScopeLabel()) : ''}<b>${typeCounts[type] || 0}</b>
                                </label>
                            `).join('')}
                            <small>発注は${basis === 'received' ? '実入荷日（訂正後・日付ありのみ）' : basis === 'delivery' ? '期間内の入荷予定日（未入荷分のみ、予定日未定を除く）' : '発注日'}で絞り込みます。入出庫履歴は入出庫日が対象です。部品マスター・業者一覧・機械台帳・スキルマップは期間にかかわらず検索します。</small>
                        </div>
                    </details>
                    <label class="order-basis-picker">発注の期間
                        <select id="search-results-order-basis">
                            <option value="ordered">発注日</option>
                            <option value="delivery">入荷予定日</option>
                            <option value="received">実入荷日</option>
                        </select>
                        ${basis === 'delivery' ? '<small>未入荷・日付ありのみ</small>' : basis === 'received' ? '<small>期間内の入荷分のみ</small>' : ''}
                    </label>
                    <label class="order-basis-picker guide-basis-picker">手順書の期間
                        <select id="search-results-guide-basis" title="単独で作成した手順書では作業日の代わりに登録日を使います">
                            <option value="either">作業日か更新日</option>
                            <option value="work">作業日のみ</option>
                            <option value="updated">更新日のみ</option>
                        </select>
                        ${guideBasis === 'updated' ? '<small>更新日の記録ありのみ</small>' : ''}
                    </label>
                    <label class="order-basis-picker todo-basis-picker">ToDoの期間
                        <select id="search-results-todo-basis" title="期限日優先では、期限がない場合に完了日・更新日・登録日の順で検索します">
                            <option value="priority">期限日優先</option>
                            <option value="deadline">期限日のみ</option>
                            <option value="completed">完了日のみ</option>
                            <option value="either">期限日か完了日</option>
                        </select>
                    </label>
                    <button type="button" class="secondary-btn unified-search-save-btn" title="検索語・期間・分類・並び順・未確認のみを保存">
                        <i class="fa-solid fa-bookmark" aria-hidden="true"></i> この表示を保存
                    </button>
                    <button type="button" class="secondary-btn unified-search-gap-btn">
                        <i class="fa-solid fa-clipboard-question"></i> 手順書未整備 <b>${guideGapCount}</b>
                    </button>
                </div>
                <div class="unified-search-classification notebook-search-tabs" role="group" aria-label="種類で絞り込む">
                    ${classificationCards.map(card => `
                        <button type="button" class="${card.type} ${card.count ? '' : 'empty'} ${card.type === 'all' ? 'active' : ''}"
                                data-search-tab="${card.type}" aria-pressed="${card.type === 'all'}" onclick="app.filterUnifiedSearchTab('${card.type}', this)">
                            <i class="fa-solid ${card.icon}" aria-hidden="true"></i>
                            <span>${this.escapeHtml(card.label)}</span>
                            <b>${card.count}</b>
                        </button>
                    `).join('')}
                </div>
                <p class="unified-search-excluded" hidden>表示できる結果がありません。「検索対象」を開いて種類を選んでください。</p>
                <div class="notebook-search-results">${resultHtml}</div>
            `;
            const resultList = content.querySelector('.notebook-search-results');
            const saveDisplay = () => this.rememberSearchDisplay(this.currentUnifiedSearchDisplay(query, period));
            resultList.rememberDisplay = saveDisplay;
            content.querySelector('.unified-search-save-btn').onclick = () => {
                const state = saveDisplay();
                const name = prompt('検索条件の名前を入力してください。分類・並び順・未確認のみも保存します。', query.slice(0, 80));
                if (name !== null) this.saveNamedSearch(name, state);
            };
            const unopened = content.querySelector('#search-unopened-only');
            unopened.checked = !!(restoreState?.query === query && restoreState.period === period && restoreState.unopened);
            unopened.onchange = () => {
                this.applyUnifiedSearchFilters();
                content.querySelector('.notebook-search-results').scrollTop = 0;
            };
            const changeBasis = control => {
                this.rememberUnifiedSearchReturn(query, period);
                this._restoreUnifiedSearchState = { ...this._unifiedSearchReturn, scrollTop: 0 };
                this._unifiedSearchReturn = null;
                this.openShiftNotebookSearchResults(query, period);
                this.refreshSearchConditionSummary();
                document.getElementById(control.id)?.focus();
            };
            const groupPicker = content.querySelector('#search-group-shared');
            groupPicker.checked = groupSharedRows();
            groupPicker.onchange = () => {
                groupSharedRows(groupPicker.checked);
                changeBasis(groupPicker);
            };
            const picker = content.querySelector('#search-results-order-basis');
            picker.value = basis;
            picker.onchange = () => {
                basisSelect.value = picker.value;
                changeBasis(picker);
            };
            const guidePicker = content.querySelector('#search-results-guide-basis');
            guidePicker.value = guideBasis;
            guidePicker.onchange = () => {
                this._guideSearchBasis = guidePicker.value;
                changeBasis(guidePicker);
            };
            const todoPicker = content.querySelector('#search-results-todo-basis');
            todoPicker.value = todoBasis;
            todoPicker.onchange = () => {
                this._todoSearchBasis = todoPicker.value;
                changeBasis(todoPicker);
            };
            for (const button of content.querySelectorAll('button[data-notebook-result]')) {
                const result = results[Number(button.dataset.notebookResult)];
                const select = button.closest('article').querySelector('.search-shift-choice select');
                if (select) select.onchange = () => {
                    const choice = result.shifts.find(s => s.shift === select.value);
                    if (!choice) return;
                    result.shift = choice.shift;
                    button.closest('article').querySelector('.notebook-search-members').textContent =
                        choice.members.join(', ') || 'メンバー未登録';
                };
                button.onclick = () => this.openNotebookSearchResult(result, query, period, button);
            }
            content.querySelector('.unified-search-gap-btn').onclick = () => {
                this.rememberUnifiedSearchReturn(query, period);
                this.openGuideGapList(period);
            };
            for (const button of content.querySelectorAll('button[data-open-result]')) {
                const result = results[Number(button.dataset.openResult)];
                const action = button.hasAttribute('data-secondary') ? result.secondaryAction : result.openAction;
                button.onclick = () => this.rememberAndOpenUnifiedSearchResult(button.closest('article').dataset.resultKey, query, period, action);
            }
            for (const button of content.querySelectorAll('button[data-tips-result]')) {
                button.onclick = () => {
                    const visible = [...content.querySelectorAll('article[data-search-type="tips"]:not([hidden]) [data-tips-result]')];
                    this.openTipsLookup(button, visible.map(b => results[Number(b.dataset.tipsResult)]), visible.indexOf(button), { query, period });
                };
            }
            for (const button of content.querySelectorAll('button[data-tips-edit],button[data-tips-circle]')) {
                const { tipsEdit, tipsCircle } = button.dataset;
                const hit = results[Number(tipsEdit ?? tipsCircle)];
                button.onclick = () => this.navigateTipsSearchResult(button, hit, query, period, tipsEdit != null);
            }
            for (const button of content.querySelectorAll('button[data-workspace-result]')) {
                const hit = results[Number(button.dataset.workspaceResult)];
                button.onclick = () => this.openWorkspaceSearchResult(hit, query, period, button);
            }
            for (const button of content.querySelectorAll('button[data-part-result]')) {
                const part = results[Number(button.dataset.partResult)];
                button.onclick = () => {
                    if (part.departmentId !== store.data.currentDepartmentId) return;
                    this.markUnifiedSearchResultOpened(part.resultKey);
                    this.rememberUnifiedSearchReturn(query, period);
                    this.closeModal();
                    this.openPartMasterModal(part.name, part.model);
                };
            }
            const saveBtn = document.getElementById('modal-save-btn');
            if (saveBtn) saveBtn.classList.add('hidden');
            this.applyUnifiedSearchFilters();
            if (restoreState?.query === query && restoreState?.period === period) {
                const tabButton = document.querySelector(`.notebook-search-tabs button[data-search-tab="${this.escapeHtml(restoreState.activeTab || 'all')}"]`);
                if (tabButton) this.filterUnifiedSearchTab(restoreState.activeTab || 'all', tabButton);
                const sortButton = document.querySelector(`.notebook-search-sort button[data-sort-mode="${this.escapeHtml(restoreState.sort || 'date')}"]`);
                if (sortButton) this.sortUnifiedSearchResults(restoreState.sort || 'date', sortButton);
                const list = document.querySelector('.notebook-search-results');
                if (list) list.scrollTop = restoreState.scrollTop || 0;
                this._restoreUnifiedSearchState = null;
            } else {
                this.sortUnifiedSearchResults('type');
            }
        });
    }

    filterUnifiedSearchTab(type = 'all', button = null) {
        document.querySelectorAll('.notebook-search-tabs button').forEach(btn => {
            const active = button ? btn === button : btn.dataset.searchTab === type;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-pressed', String(active));
        });
        this.applyUnifiedSearchFilters();
        const list = document.querySelector('.notebook-search-results');
        if (list) list.scrollTop = 0;
    }

    applyUnifiedSearchFilters() {
        document.querySelector('.notebook-search-results')?.rememberDisplay?.();
        this.saveUnifiedSearchTargetTypes();
        const selectedTypes = new Set(this.getUnifiedSearchTargetTypes());
        const activeTab = document.querySelector('.notebook-search-tabs button.active')?.dataset.searchTab || 'all';
        if (activeTab !== 'all' && !selectedTypes.has(activeTab)) {
            this.filterUnifiedSearchTab('all');
            return;
        }
        const totalTypes = Object.keys(this.unifiedSearchTargets).length;
        const caption = document.querySelector('.unified-search-target-picker [data-target-caption]');
        if (caption) caption.textContent = selectedTypes.size === totalTypes ? `全${totalTypes}種類` : `${selectedTypes.size}/${totalTypes}種類`;
        document.querySelectorAll('.notebook-search-tabs button[data-search-tab]').forEach(btn => {
            btn.hidden = btn.dataset.searchTab !== 'all' && !selectedTypes.has(btn.dataset.searchTab);
        });
        document.querySelectorAll('.unified-search-targets label').forEach(label => {
            const input = label.querySelector('input');
            label.classList.toggle('active', !!input?.checked);
        });
        const unopened = !!document.getElementById('search-unopened-only')?.checked;
        const counts = new Map();
        let matching = 0, visible = 0;
        const items = document.querySelectorAll('.notebook-search-result[data-search-type]');
        items.forEach(item => {
            const type = item.dataset.searchType || '';
            const typeAllowed = selectedTypes.has(type);
            const tabAllowed = activeTab === 'all' || activeTab === type;
            const include = !unopened || !item.classList.contains('opened');
            item.hidden = !typeAllowed || !tabAllowed || !include;
            if (include) counts.set(type, (counts.get(type) || 0) + 1);
            if (typeAllowed && include) matching++;
            if (!item.hidden) visible++;
        });
        document.querySelectorAll('.notebook-search-tabs [data-search-tab]').forEach(tab => {
            const count = tab.querySelector('b');
            if (count && tab.dataset.searchTab !== 'all') count.textContent = counts.get(tab.dataset.searchTab) || 0;
        });
        const allCount = document.querySelector('.notebook-search-tabs [data-search-tab="all"] b');
        if (allCount) allCount.textContent = matching;
        const count = document.querySelector('.notebook-search-summary [data-hit-count]');
        if (count) count.textContent = visible === items.length ? `${visible}件` : `${visible}件 / 全${items.length}件`;
        const hint = document.querySelector('.unified-search-excluded');
        if (hint) {
            hint.hidden = !items.length || visible > 0;
            hint.textContent = unopened && selectedTypes.size
                ? 'この条件の未確認の結果はありません。「未確認のみ」を外すと確認済みの結果も表示します。'
                : '表示できる結果がありません。「検索対象」を開いて種類を選んでください。';
        }
        this.updateUnifiedSearchResultGroupHeaders();
    }

    sortUnifiedSearchResults(mode = 'date', button = null) {
        if (button) {
            document.querySelectorAll('.notebook-search-sort button').forEach(btn => btn.classList.toggle('active', btn === button));
        }
        const list = document.querySelector('.notebook-search-results');
        if (!list) return;
        list.rememberDisplay?.();
        const priority = { history: 1, guide: 2, task: 3, todo: 4, notebook: 5, memo: 6, part: 7, tips: 8, order: 9, movement: 10, supplier: 11, machine: 12, fiveS: 13, skill: 14 };
        const items = Array.from(list.querySelectorAll('.notebook-search-result[data-search-type]'));
        items.sort((a, b) => {
            if (mode === 'type') {
                const typeOrder = (priority[a.dataset.searchType] || 99) - (priority[b.dataset.searchType] || 99);
                if (typeOrder !== 0) return typeOrder;
            }
            const dateOrder = (b.dataset.searchDate || '').localeCompare(a.dataset.searchDate || '');
            if (dateOrder !== 0) return dateOrder;
            return (a.dataset.searchTitle || '').localeCompare(b.dataset.searchTitle || '', 'ja');
        });
        items.forEach(item => list.appendChild(item));
        this.updateUnifiedSearchResultGroupHeaders();
    }

    updateUnifiedSearchResultGroupHeaders() {
        const list = document.querySelector('.notebook-search-results');
        if (!list) return;
        list.querySelectorAll('.unified-search-result-section').forEach(el => el.remove());
        const activeSort = document.querySelector('.notebook-search-sort button.active')?.dataset.sortMode || 'type';
        if (activeSort !== 'type') return;
        const labels = {
            history: ['履歴', 'fa-clock-rotate-left'],
            guide: ['手順書', 'fa-book-open'],
            task: ['定期メンテ', 'fa-wrench'],
            todo: ['ToDo', 'fa-list-check'],
            notebook: ['連絡帳', 'fa-address-book'],
            memo: ['メモ', 'fa-note-sticky'],
            part: ['部品', 'fa-box-open'],
            tips: ['TIPS', 'fa-note-sticky']
        };
        let previousType = '';
        Array.from(list.querySelectorAll('.notebook-search-result[data-search-type]'))
            .filter(item => !item.hidden)
            .forEach(item => {
                const type = item.dataset.searchType || '';
                if (type === previousType) return;
                previousType = type;
                const [label, icon] = labels[type] || extraKinds[type] || [type || 'その他', 'fa-circle-info'];
                const count = Array.from(list.querySelectorAll('.notebook-search-result[data-search-type]'))
                    .filter(row => !row.hidden && row.dataset.searchType === type).length;
                item.insertAdjacentHTML('beforebegin', `
                    <div class="unified-search-result-section ${this.escapeHtml(type)}">
                        <span><i class="fa-solid ${this.escapeHtml(icon)}"></i> ${this.escapeHtml(label)}</span>
                        <b>${count}件</b>
                    </div>
                `);
            });
    }

    }
    for (const name of Object.getOwnPropertyNames(MaintenanceUnifiedSearchMethods.prototype)) {
        if (name !== 'constructor') MaintenanceApp.prototype[name] = MaintenanceUnifiedSearchMethods.prototype[name];
    }
})();
