(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    // Primary ledgers keep the original keys, including pre-v4 saved selections.
    const ledgerKey = name => store.DB_NAME && store.DB_NAME !== store.primaryDatabase
        ? 'maintenance-search-ledger:' + JSON.stringify([store.DB_NAME, name]) : name;
    const targetKey = 'unified_search_target_types_v4';
    const additions = { order: '発注', supplier: '業者一覧', machine: '機械台帳', fiveS: '5S管理' };
    P.unifiedSearchTargets = Object.freeze({
        history: '履歴', guide: '手順書', notebook: '連絡帳', todo: 'ToDo', memo: 'メモ', task: '定期メンテ', part: '部品', tips: 'TIPS', ...additions
    });
    const allTargets = Object.keys(P.unifiedSearchTargets);
    function readTargets(saved, version = 1) {
        if (!Array.isArray(saved)) return allTargets.slice();
        const types = allTargets.filter(type => saved.includes(type));
        // Only a previous "all" gains new types. Preserve individual choices and intentional empty selections.
        if (version < 2 && !types.length) return allTargets.slice();
        if (version < 4 && allTargets.every(type => type in additions || (version < 3 && type === 'tips')
            || (version < 2 && type === 'part') || types.includes(type))) return allTargets.slice();
        return types;
    }
    P.getSavedUnifiedSearchTargetTypes = function () {
        try {
            for (const [key, version] of [[targetKey, 4], ['unified_search_target_types_v3', 3], ['unified_search_target_types_v2', 2], ['unified_search_target_types', 1]]) {
                const raw = localStorage.getItem(ledgerKey(key));
                if (raw != null) return readTargets(JSON.parse(raw), version);
            }
        } catch (_) { /* use all types if this browser cannot read a saved selection */ }
        return allTargets.slice();
    };
    P.saveUnifiedSearchTargetTypes = function (types = this.getUnifiedSearchTargetTypes()) {
        try { localStorage.setItem(ledgerKey(targetKey), JSON.stringify(types)); } catch (_) {}
    };
    const key = () => ledgerKey('maintenance-search-presets-v1:' + store.data.currentDepartmentId);
    const validView = name => !!document.getElementById('view-' + name);
    P.orderSearchBasis = function () {
        return document.getElementById('order-search-basis')?.value === 'delivery' ? 'delivery' : 'ordered';
    };
    const filterControls = view => [...(document.getElementById('view-' + view)?.querySelectorAll('select[id*="filter"], input[id*="filter"], input[id$="-search"], select[id*="group-by"]') || [])];
    const viewProps = {
        calendar: ['calLineFilter'],
        history: ['customStartDate', 'customEndDate', 'modelFilter', 'workerFilter', 'machineCategoryFilter', 'historyMissingDetailFilter', 'historyRecurrenceFrequencyFilter'],
        worktime: ['customStartDate', 'customEndDate', 'workTimeGroupBy', 'workTimeDrillDownCategory', 'workTimeSearchQuery', 'excludePeriodicInTrend'],
        analysis: ['customStartDate', 'customEndDate', 'analysisMode', 'costDrillDownCategory', 'costFilter', 'partQuickState'],
        ranking: ['customStartDate', 'customEndDate', 'rankingPeriod'],
        dashboard: ['customStartDate', 'customEndDate', 'dashboardPeriod', 'todayWorkspaceFilters'],
        fiveS: ['customStartDate', 'customEndDate'],
        machines: ['machineMaintenanceListMode', 'machineMaintenanceListFilters'],
        workers: ['skillSearchQuery', 'skillModelFilter', 'skillRiskFilter', 'skillSoloFilter'],
        guides: ['guideTagFilter', 'guideLineFilter'],
        todos: ['kanbanTodoWorkerId', 'kanbanOverdueOnly', 'kanbanRequesterOnly', 'kanbanTodoPriorityFilter']
    };
    const clone = value => value == null ? null : JSON.parse(JSON.stringify(value));
    const historyMatch = context => {
        const contentTitle = typeof context?.contentTitle === 'string' ? context.contentTitle : '';
        const equipmentRecordIds = Array.isArray(context?.equipmentRecordIds) ? context.equipmentRecordIds.map(String) : null;
        return contentTitle || equipmentRecordIds ? { contentTitle, equipmentRecordIds } : null;
    };
    P.switchSearchDateContext = function (view) {
        if (view === this.currentView) return;
        this._viewSearchDates ||= Object.create(null);
        this._viewSearchDates[this.currentView] = [this.customStartDate, this.customEndDate];
        [this.customStartDate, this.customEndDate] = this._viewSearchDates[view] || [null, null];
    };
    P.getNamedSearches = function () {
        try { const saved = JSON.parse(localStorage.getItem(key()) || '[]'); return Array.isArray(saved) ? saved.filter(p => p && typeof p.name === 'string' && validView(p.view)).slice(0, 30) : []; }
        catch (_) { return []; }
    };
    P.captureNamedSearch = function (name) {
        const scope = document.getElementById('search-scope')?.value || 'all';
        const fields = {};
        const tips = scope === 'view' && this.currentView === 'tips' ? this.captureTipsSearch() : null;
        if (scope === 'view' && !tips) for (const field of filterControls(this.currentView)) fields[field.id] = field.type === 'checkbox' ? field.checked : field.value;
        const calendar = scope === 'view' && this.currentView === 'calendar'
            ? { span: this.calendarSpan, date: this.getLocalDateString(this.currentDate) } : null;
        return { name: String(name || '').trim().slice(0, 80), view: this.currentView, scope, fields, ...(tips ? { tips } : {}), ...(calendar ? { calendar } : {}),
            ...(scope === 'view' && this.currentView === 'history' ? { historyMatch: historyMatch(this.historyReturnContext) } : {}),
            query: document.getElementById(scope === 'all' ? 'notebook-search' : 'global-search')?.value || '',
            period: document.getElementById('notebook-search-period')?.value || 'all',
            ...(scope === 'all' ? { orderBasis: this.orderSearchBasis() } : {}),
            targetVersion: 4, targets: this.getSavedUnifiedSearchTargetTypes(),
            dates: this.getPeriodDateState(scope === 'all' ? 'all' : this.currentView),
            props: Object.fromEntries((scope === 'view' ? viewProps[this.currentView] || [] : []).map(p => [p, clone(this[p])])) };
    };
    function validSearch(app, preset) {
        // Screen-specific filters can be useful on their own. A global search needs a term.
        if (preset.scope !== 'all' || String(preset.query || '').trim()) return true;
        app.showToast('全体検索にはキーワードが必要です。入力してから保存・更新してください。', 'warning');
        app.setSearchWorkspaceCollapsed(false);
        document.getElementById('notebook-search')?.focus();
        return false;
    }
    P.saveNamedSearch = function (name) {
        const preset = this.captureNamedSearch(name);
        if (!preset.name) { this.showToast('検索条件の名前を入力してください。', 'warning'); return false; }
        if (!validSearch(this, preset)) return false;
        const saved = this.getNamedSearches();
        if (saved.some(p => p.name === preset.name)) { this.showToast('同じ名前があるため保存していません。別の名前を入力してください。', 'warning'); return false; }
        if (saved.length >= 30) { this.showToast('保存できる検索条件は30件です。不要な条件を削除してください。', 'warning'); return false; }
        try { localStorage.setItem(key(), JSON.stringify([...saved, preset])); }
        catch (_) { this.showToast('検索条件を保存できませんでした。端末の空き容量を確認してください。', 'error'); return false; }
        this.refreshNamedSearchOptions(preset.name); this.showToast('この部署の検索条件を保存しました。', 'success'); return true;
    };
    P.applyNamedSearch = async function (name) {
        const preset = this.getNamedSearches().find(p => p.name === name);
        if (!preset) return this.showToast('保存した検索条件を選択してください。', 'warning');
        if (!validSearch(this, preset)) return false;
        const savedAt = key();
        try {
            await window.maintenanceLazyFeatures.loadNotebook(); await window.maintenanceLazyFeatures.loadPhotos();
            if (savedAt !== key()) return;
            const department = store.data.currentDepartmentId;
            const scope = preset.scope === 'all' ? 'all' : 'view';
            if (scope === 'view') {
                this.switchView(preset.view);
                if (this.currentView !== preset.view || (preset.view === 'tips' && !this.restoreTipsSearch(preset))) return;
                if (preset.view === 'analysis') this.partQuickState = 'all';
                if (preset.view === 'history') this.historyReturnContext = historyMatch(preset.historyMatch);
                if (preset.view === 'analysis' && !preset.props?.analysisMode && preset.props?.costDrillDownCategory) {
                    this.analysisMode = 'machines';
                }
                // Apply the same whitelist to older presets, which stored every view's state.
                for (const p of viewProps[preset.view] || []) if (Object.prototype.hasOwnProperty.call(preset.props || {}, p)) this[p] = clone(preset.props[p]);
                if (preset.view === 'dashboard') this._todayWorkspaceDepartment = department;
                if (preset.view === 'calendar' && preset.calendar) {
                    const { span, date } = preset.calendar;
                    if (['month', 'week', 'day'].includes(span)) this.calendarSpan = span;
                    if (typeof date === 'string' && MaintenanceStore.validOrderDay(date)) {
                        this.currentDate = new Date(date + 'T00:00:00');
                    }
                }
            }
            if (preset.dates) {
                this.setPeriodDateState(preset.dates, scope === 'all' ? 'all' : preset.view);
                this.updateHistoryPeriodOptions();
            }
            for (const field of scope === 'view' && preset.view !== 'tips' ? filterControls(preset.view) : []) {
                if (!Object.prototype.hasOwnProperty.call(preset.fields || {}, field.id)) continue;
                const value = preset.fields[field.id];
                if (field.type === 'checkbox') field.checked = !!value;
                else if (field.tagName !== 'SELECT' || [...field.options].some(o => o.value === String(value))) field.value = String(value);
            }
            if (scope === 'view' && preset.view === 'worktime') { this.saveWorkTimePeriodSelection(); this.saveWorkTimeGroupSelection(); this.updateWorkTimeGroupUI(this.workTimeGroupBy); }
            document.getElementById('search-scope').value = scope;
            this.updateSearchScope();
            const input = document.getElementById(preset.scope === 'all' ? 'notebook-search' : 'global-search'); input.value = preset.query || '';
            const period = document.getElementById('notebook-search-period');
            if (preset.scope === 'all') {
                period.value = preset.period || 'all';
                document.getElementById('order-search-basis').value = preset.orderBasis === 'delivery' ? 'delivery' : 'ordered';
                if (Array.isArray(preset.targets) && (preset.targets.length || preset.targetVersion >= 2)) {
                    this.saveUnifiedSearchTargetTypes(readTargets(preset.targets, preset.targetVersion));
                }
                await this.openShiftNotebookSearchResults(input.value, period.value);
            } else if (preset.view !== 'tips') {
                this._viewSearchQueries ||= Object.create(null); this._viewSearchQueries[preset.view] = input.value;
                this.renderView(preset.view);
            }
            this.refreshSearchConditionSummary();
            this.showToast(`「${preset.name}」の検索条件を復元しました。`, 'success');
        } catch (error) { console.warn('Search preset restore failed', error); this.showToast('検索条件を復元できませんでした。もう一度お試しください。', 'error'); }
    };
    P.writeNamedSearches = function (saved, selected = '') {
        try { localStorage.setItem(key(), JSON.stringify(saved)); }
        catch (_) { this.showToast('検索条件を保存できませんでした。端末の空き容量を確認してください。', 'error'); return false; }
        this.refreshNamedSearchOptions(selected);
        return true;
    };
    P.updateNamedSearch = function (name) {
        const saved = this.getNamedSearches(), index = saved.findIndex(p => p.name === name);
        if (index < 0) { this.showToast('更新する検索条件を選択してください。', 'warning'); return false; }
        const next = this.captureNamedSearch(name);
        if (!validSearch(this, next)) return false;
        saved[index] = next;
        if (!this.writeNamedSearches(saved, name)) return false;
        this.showToast('今の検索条件で更新しました。', 'success'); return true;
    };
    P.renameNamedSearch = function (name, newName) {
        const saved = this.getNamedSearches(), index = saved.findIndex(p => p.name === name);
        const nextName = String(newName || '').trim().slice(0, 80);
        if (index < 0 || !nextName) { this.showToast('検索条件を選び、新しい名前を入力してください。', 'warning'); return false; }
        if (saved.some((p, i) => i !== index && p.name === nextName)) { this.showToast('同じ名前があるため変更していません。', 'warning'); return false; }
        saved[index] = { ...saved[index], name: nextName };
        if (!this.writeNamedSearches(saved, nextName)) return false;
        this.showToast('検索条件の名前を変更しました。', 'success'); return true;
    };
    P.deleteNamedSearch = function (name) {
        const saved = this.getNamedSearches(), index = saved.findIndex(p => p.name === name);
        if (index < 0) return false;
        const record = { preset: saved[index], index };
        if (!this.writeNamedSearches(saved.filter((_, i) => i !== index))) return false;
        this._deletedNamedSearches ||= Object.create(null);
        this._deletedNamedSearches[key()] = record;
        this.refreshNamedSearchActions();
        this.showToast('検索条件を削除しました。「削除を取り消す」で戻せます。', 'success'); return true;
    };
    P.undoDeleteNamedSearch = function () {
        const record = this._deletedNamedSearches?.[key()];
        if (!record) return false;
        const saved = this.getNamedSearches();
        if (saved.some(p => p.name === record.preset.name)) { this.showToast('同じ名前の条件があります。名前を変更してから取り消してください。', 'warning'); return false; }
        if (saved.length >= 30) { this.showToast('検索条件が30件あるため復元できません。', 'warning'); return false; }
        saved.splice(Math.min(record.index, saved.length), 0, record.preset);
        if (!this.writeNamedSearches(saved, record.preset.name)) return false;
        delete this._deletedNamedSearches[key()];
        this.refreshNamedSearchActions();
        this.showToast('検索条件の削除を取り消しました。', 'success'); return true;
    };
    P.refreshNamedSearchActions = function () {
        const selected = !!document.getElementById('saved-search-select')?.value;
        for (const id of ['saved-search-apply','saved-search-update','saved-search-rename','saved-search-delete']) {
            const control = document.getElementById(id); if (control) control.disabled = !selected;
        }
        const undo = document.getElementById('saved-search-undo');
        if (undo) undo.hidden = !this._deletedNamedSearches?.[key()];
    };
    P.refreshNamedSearchOptions = function (selected = '') {
        const select = document.getElementById('saved-search-select'); if (!select) return;
        select.replaceChildren(new Option('保存した検索条件', ''));
        for (const preset of this.getNamedSearches()) select.add(new Option(preset.name, preset.name));
        select.value = selected;
        this.refreshNamedSearchActions();
    };
    P.updateSearchScope = function () {
        const scope = document.getElementById('search-scope')?.value || 'all';
        const view = document.querySelector('.search-bar'), all = document.querySelector('.notebook-search-bar');
        if (view) view.hidden = scope === 'all';
        if (all) all.hidden = scope !== 'all';
        if (this.currentView === 'analysis') this.renderAnalysis();
        this.refreshNamedSearchOptions();
        this.refreshSearchConditionSummary();
    };
    P.getSearchConditionSummary = function () {
        const all = document.getElementById('search-scope')?.value === 'all';
        const conditions = [];
        const query = document.getElementById(all ? 'notebook-search' : 'global-search');
        if (query && !query.disabled && query.value.trim()) conditions.push(`検索：${query.value.trim()}`);
        if (!all && this.currentView === 'tips') {
            const tips = this.captureTipsSearch();
            if (tips.owner) conditions.push('表示：' + (tips.owner.slice(6) || '共通') + (tips.shared ? '＋共通' : ''));
            if (tips.query) conditions.push('検索：' + tips.query);
            if (tips.favorites) conditions.push('お気に入りのみ');
            if (tips.sort !== 'createdDesc') conditions.push('並び順：' + document.getElementById('tips-sort-select').selectedOptions[0].textContent);
        }
        const controls = all ? [document.getElementById('notebook-search-period')] : filterControls(this.currentView);
        for (const field of controls) {
            if (!field || field.disabled || /group-by/.test(field.id)
                || (!all && this.currentView === 'tips' && !field.id.startsWith('tips-filter-'))) continue;
            if (field.type === 'checkbox') { if (field.checked) conditions.push(field.closest('label')?.textContent.trim() || field.id); }
            else if (field.value && field.value !== 'all') {
                conditions.push(field.tagName === 'SELECT' ? field.selectedOptions[0]?.textContent || field.value : field.value);
            }
        }
        if (all) {
            if (this.orderSearchBasis() === 'delivery') conditions.push('発注：入荷予定日');
            const targets = this.getSavedUnifiedSearchTargetTypes?.();
            if (targets && targets.length < allTargets.length) conditions.push('検索対象の種類を限定');
        }
        if (!all) {
            const extras = {
                history: [['modelFilter','型式'],['workerFilter','作業者'],['machineCategoryFilter','装置区分'],['historyMissingDetailFilter','未入力項目'],['historyRecurrenceFrequencyFilter','再発頻度']],
                workers: [['skillModelFilter','型式'],['skillRiskFilter','リスク'],['skillSoloFilter','単独対応']],
                worktime: [['workTimeDrillDownCategory','内訳'],['excludePeriodicInTrend','定期除外']],
                guides: [['guideTagFilter','タグ']],
                todos: [['kanbanTodoWorkerId','担当者'],['kanbanOverdueOnly','期限超過'],['kanbanRequesterOnly','自分の依頼'],['kanbanTodoPriorityFilter','優先度']]
            }[this.currentView] || [];
            for (const [key,label] of extras) if (this[key] && this[key] !== 'all') conditions.push(label);
            if (this.currentView === 'machines' && this.machineMaintenanceListMode) {
                for (const [key,label] of [['status','状態'],['kind','メンテ種別'],['line','ライン']]) {
                    const value = this.machineMaintenanceListFilters?.[key];
                    if (value && value !== 'all') conditions.push(`${label}：${value}`);
                }
            }
        }
        return { scope: all ? '全体' : 'この画面', conditions };
    };
    P.refreshSearchConditionSummary = function () {
        const badge = document.getElementById('search-condition-summary'); if (!badge) return;
        const { scope, conditions } = this.getSearchConditionSummary();
        badge.hidden = !document.getElementById('search-workspace-controls')?.hidden || !conditions.length;
        badge.textContent = `${scope}・条件 ${conditions.length} 件`;
        badge.title = conditions.join(' / ');
        badge.setAttribute('aria-label', `${scope}・条件 ${conditions.length} 件：${conditions.join('、')}。検索条件を表示`);
    };
    P.setSearchWorkspaceCollapsed = function (collapsed, persist = true) {
        const bar = document.querySelector('.header-search-workspace');
        const controls = document.getElementById('search-workspace-controls');
        const toggle = document.getElementById('search-workspace-toggle');
        if (!bar || !controls || !toggle) return;
        controls.hidden = !!collapsed;
        bar.classList.toggle('is-collapsed', !!collapsed);
        toggle.textContent = collapsed ? '▸ 検索を表示' : '▾ 検索を隠す';
        toggle.setAttribute('aria-expanded', String(!collapsed));
        if (collapsed) {
            bar.querySelector('.saved-search-controls').open = false;
            if (controls.contains(document.activeElement)) toggle.focus();
        }
        if (persist) {
            try { localStorage.setItem('maintenance-search-panel-collapsed-v1', String(!!collapsed)); } catch (_) {}
        }
        this.refreshSearchConditionSummary();
    };
    P.initializeSearchPresets = function () {
        const search = document.querySelector('.search-bar'); if (!search || document.getElementById('search-scope')) return;
        const group = document.createElement('div'); group.className = 'search-scope-controls workspace-toolbar';
        const label = document.createElement('label'); label.textContent = '検索対象';
        const scope = document.createElement('select');
        scope.id = 'search-scope';
        scope.add(new Option('この画面', 'view'));
        scope.add(new Option('全体', 'all', true, true));
        scope.onchange = () => this.updateSearchScope();
        label.append(scope);
        const details = document.createElement('details'); details.className = 'saved-search-controls';
        const summary = document.createElement('summary'); summary.textContent = '保存条件'; summary.title = '検索条件を保存・呼び出す'; details.append(summary);
        const panel = document.createElement('div'); panel.className = 'workspace-toolbar saved-search-panel';
        const name = document.createElement('input'); name.id = 'saved-search-name'; name.placeholder = '条件の名前'; name.setAttribute('aria-label', '検索条件の名前'); name.maxLength = 80;
        const select = document.createElement('select'); select.id = 'saved-search-select'; select.setAttribute('aria-label', '保存した検索条件');
        const btn = (text, action) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'secondary-btn'; b.textContent = text; b.onclick = action; return b; };
        const action = (id, text, run) => { const b = btn(text, run); b.id = 'saved-search-' + id; return b; };
        select.onchange = () => { name.value = select.value; this.refreshNamedSearchActions(); };
        panel.append(name, btn('新しく保存', () => this.saveNamedSearch(name.value)), select,
            action('apply', '呼び出す', () => this.applyNamedSearch(select.value)),
            action('update', '今の条件で更新', () => this.updateNamedSearch(select.value)),
            action('rename', '名前を変更', () => this.renameNamedSearch(select.value, name.value)),
            action('delete', '削除', () => this.deleteNamedSearch(select.value)),
            action('undo', '削除を取り消す', () => this.undoDeleteNamedSearch()));
        const note = document.createElement('small'); note.textContent = 'この端末の管理帳・部署ごとに保存します。全体検索はキーワードが必要です。カレンダーは「この画面」で表示形式と日付も保存できます。'; panel.append(note);
        details.append(panel); group.append(label);
        const bar = document.createElement('div'); bar.className = 'header-search-workspace';
        document.querySelector('.top-header').after(bar);
        const toggle = btn('検索を隠す', () => this.setSearchWorkspaceCollapsed(!controls.hidden));
        toggle.id = 'search-workspace-toggle'; toggle.setAttribute('aria-controls', 'search-workspace-controls');
        const controls = document.createElement('div'); controls.id = 'search-workspace-controls'; controls.className = 'search-workspace-controls';
        controls.append(group, search);
        for (const item of [document.querySelector('.notebook-search-bar'), document.getElementById('view-filter-clear')]) if (item) controls.append(item);
        const badge = btn('', () => this.setSearchWorkspaceCollapsed(false)); badge.id = 'search-condition-summary'; badge.hidden = true;
        controls.append(details); bar.append(toggle, badge, controls);
        for (const event of ['input', 'change', 'click']) document.addEventListener(event, () => {
            if (this._searchSummaryFrame) cancelAnimationFrame(this._searchSummaryFrame);
            this._searchSummaryFrame = requestAnimationFrame(() => { this._searchSummaryFrame = null; this.refreshSearchConditionSummary(); });
        });
        document.addEventListener('click', event => { if (details.open && !details.contains(event.target)) details.open = false; });
        details.addEventListener('keydown', event => { if (event.key === 'Escape') { details.open = false; summary.focus(); event.stopPropagation(); } });
        let collapsed = false;
        try { collapsed = localStorage.getItem('maintenance-search-panel-collapsed-v1') === 'true'; } catch (_) {}
        this.setSearchWorkspaceCollapsed(collapsed, false);
        this.updateSearchScope();
        this.initializeCompactNavigation();
    };
    P.initializeCompactNavigation = function () {
        const sidebar = document.getElementById('sidebar'), toggle = document.getElementById('sidebar-toggle');
        if (!sidebar || !toggle || sidebar.dataset.compactNavigation) return;
        sidebar.dataset.compactNavigation = '1';
        const media = window.matchMedia('(max-width: 940px)');
        const backdrop = document.createElement('button'); backdrop.type = 'button'; backdrop.className = 'mobile-sidebar-backdrop'; backdrop.hidden = true; backdrop.setAttribute('aria-label', 'メニューを閉じる'); document.body.append(backdrop);
        const setOpen = open => {
            sidebar.classList.toggle('mobile-open', open);
            backdrop.hidden = !open;
            if (media.matches) toggle.setAttribute('aria-expanded', String(open));
            else toggle.removeAttribute('aria-expanded');
        };
        setOpen(false);
        toggle.addEventListener('click', event => { if (media.matches) { event.stopImmediatePropagation(); setOpen(!sidebar.classList.contains('mobile-open')); } }, true);
        sidebar.addEventListener('click', event => {
            if (media.matches && event.target.closest('.nav-btn, .clickable-stat')) setOpen(false);
        });
        sidebar.addEventListener('keydown', event => {
            if (media.matches && ['Enter', ' '].includes(event.key) && event.target.closest('.clickable-stat')) setOpen(false);
        });
        document.addEventListener('keydown', event => { if (event.key === 'Escape') setOpen(false); });
        backdrop.onclick = () => setOpen(false);
        media.addEventListener('change', () => setOpen(false));
    };
})();
