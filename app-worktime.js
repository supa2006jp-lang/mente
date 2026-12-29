(function () {
    if (typeof MaintenanceApp === 'undefined') return;

    class MaintenanceAppWorkTimeMethods extends MaintenanceApp {
    getRecordWorkMinutes(record = {}) {
        const facts = this.getWorkTimeRecordFacts(record);
        return facts.guideOnly ? 0 : facts.minutes;
    }

    getWorkTimeRecordFacts(record = {}) {
        record ||= {};
        const raw = typeof record.workTime === 'number' || typeof record.workTime === 'string' ? String(record.workTime).trim() : '';
        const valid = /^\d+(?:\.\d+)?$/.test(raw) && Number.isFinite(Number(raw));
        const names = (Array.isArray(record.workers) ? record.workers : [record.workers]).flatMap(w => this.splitWorkerText(w));
        const workers = [...new Set(names)];
        return { minutes: valid ? Number(raw) : 0, unknownTime: !valid, workers, duplicateWorkers: names.length > workers.length, guideOnly: !!record.isManualGuide };
    }

    getRecordedMachineCategory(record, machine) {
        return String(record.machineCategory || '').trim() || String(machine?.category || '').trim() || 'その他';
    }

    getWorkTimeGroupLabel(groupBy) {
        return { category: '装置区分', equipment: '機械名', worker: '作業者' }[groupBy];
    }

    getWorkTimeRowLabel(key) {
        return this._workTimeEvidenceContext?.results.find(row => row.key === key)?.name ?? key;
    }

    filterWorkTimeDrillDown(records, machinesById, owners) {
        const selected = this.workTimeDrillDownCategory;
        if (!selected) return records;
        if (this.workTimeGroupBy === 'category') {
            if (!this.matchesWorkTimeGroupQuery(selected, this.workTimeSearchQuery)) return [];
            return records.filter(h => this.getRecordedMachineCategory(h, this.getHistoryMachineFromMap(h, machinesById, owners)) === selected);
        }
        return records.filter(h => this.getWorkTimeHistoryTypeLabel(this.getWorkTimeHistoryTypeKey(h)) === selected);
    }

    getWorkTimeContribution(record, groupBy = this.workTimeGroupBy || 'worker', query = this.workTimeSearchQuery || '') {
        const facts = this.getWorkTimeRecordFacts(record);
        if (facts.guideOnly) return 0;
        if (groupBy === 'category') return facts.minutes;
        return facts.minutes * facts.workers.filter(w => this.matchesWorkTimeGroupQuery(store.isWorkerArchived(w) ? '旧作業者合計' : w, query)).length;
    }

    matchesWorkTimeGroupQuery(name, query) {
        const normalized = MaintenanceStore.toHalfWidthLower(name);
        return MaintenanceStore.toHalfWidthLower(query || '').trim().split(/[\s　]+/).filter(Boolean).every(term => normalized.includes(term));
    }

    getWorkTimePeriodStorageKey() {
        return this.departmentPreferenceKey('worktime_filter_period');
    }

    getWorkTimeGroupStorageKey() {
        return this.departmentPreferenceKey('worktime_group_by');
    }

    queueWorkTimeRestoreNotice() {
        if (this._workTimeRestoreNoticeShown) return;
        this._workTimeRestoreNoticeShown = true;
        this._workTimeRestoreNoticeUntil = Date.now() + 3500;
        setTimeout(() => {
            const chip = document.getElementById('worktime-restore-notice');
            if (chip) chip.remove();
        }, 3600);
    }

    validWorkTimePeriod(period) {
        if (period === 'custom_range' || period === 'custom') {
            const { since, start, end } = this.getPeriodDateState('worktime');
            if (period === 'custom' ? !since : (!start || !end || start > end)) return 'last_this_month';
        }
        return period || 'last_this_month';
    }

    initializeWorkTimePeriodSelect() {
        const periodSelect = document.getElementById('worktime-filter-period');
        if (!periodSelect) return;

        const validValues = Array.from(periodSelect.options).map(opt => opt.value);
        const savedPeriod = this.readPreference(this.getWorkTimePeriodStorageKey());
        const initialPeriod = this.validWorkTimePeriod(validValues.includes(savedPeriod) ? savedPeriod : null);
        if (periodSelect.value !== initialPeriod && validValues.includes(initialPeriod)) {
            periodSelect.value = initialPeriod;
        }
        if (initialPeriod !== savedPeriod && validValues.includes(initialPeriod)) {
            this.writePreference(this.getWorkTimePeriodStorageKey(), initialPeriod);
            if (savedPeriod) this.showToast('前回の集計期間は使えないため、先月と今月を表示します。', 'info');
        }
        if (periodSelect.dataset.worktimePeriodReady !== 'true' && savedPeriod === initialPeriod) {
            this.queueWorkTimeRestoreNotice();
        }
        periodSelect.dataset.worktimePeriodReady = 'true';
    }

    initializeWorkTimeGroupSelection() {
        if (this._workTimeGroupReady) return;
        const savedGroup = this.readPreference(this.getWorkTimeGroupStorageKey());
        const group = ['worker', 'category'].includes(savedGroup) ? savedGroup : (this.workTimeGroupBy || 'worker');
        this.workTimeGroupBy = group;
        this.updateWorkTimeGroupUI(group);
        if (['worker', 'category'].includes(savedGroup)) this.queueWorkTimeRestoreNotice();
        this._workTimeGroupReady = true;
    }

    saveWorkTimePeriodSelection() {
        const period = document.getElementById('worktime-filter-period')?.value;
        if (period) this.writePreference(this.getWorkTimePeriodStorageKey(), this.validWorkTimePeriod(period));
    }

    saveWorkTimeGroupSelection() {
        this.writePreference(this.getWorkTimeGroupStorageKey(), this.workTimeGroupBy || 'worker');
    }

    updateWorkTimeGroupUI(mode) {
        const btnWorker = document.getElementById('btn-worktime-worker');
        const btnCategory = document.getElementById('btn-worktime-category');
        const searchInput = document.getElementById('worktime-search');
        if (btnWorker) btnWorker.classList.toggle('active', mode === 'worker');
        if (btnCategory) btnCategory.classList.toggle('active', mode === 'category');
        if (searchInput) {
            searchInput.placeholder = mode === 'worker' ? '作業員を検索...' : '装置区分を検索...';
        }
    }

    setWorkTimeGroup(mode) {
        this.workTimeGroupBy = mode;
        this.workTimeDrillDownCategory = null;
        this.updateWorkTimeGroupUI(mode);
        this.saveWorkTimeGroupSelection();
        this.renderWorkTime();
    }

    resetWorkTimeFilters() {
        const periodSelect = document.getElementById('worktime-filter-period');
        const lineSelect = document.getElementById('worktime-filter-line');
        const searchInput = document.getElementById('worktime-search');
        if (periodSelect) {
            periodSelect.value = 'last_this_month';
            this.saveWorkTimePeriodSelection();
        }
        if (lineSelect) lineSelect.value = 'all';
        if (searchInput) searchInput.value = '';
        this.workTimeSearchQuery = '';
        this.workTimeDrillDownCategory = null;
        this.excludePeriodicInTrend = false;
        this.writePreference(this.getWorkTimeGroupStorageKey(), 'worker');
        this.setWorkTimeGroup('worker');
    }

    getWorkTimePeriodBadgeLabel(period) {
        const now = new Date();
        const y = now.getFullYear();
        const m = now.getMonth();
        const fmtMonth = (date) => `${date.getFullYear()}年${date.getMonth() + 1}月`;
        const fmtDate = (date) => `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
        const fmtFiscalYear = (fy, suffix = '年度') => `${fy}${suffix}（${fy}/4/1 - ${fy + 1}/3/31）`;
        if (period === 'today') return `${fmtDate(now)}（今日）`;
        if (period === 'yesterday') {
            const d = new Date(y, m, now.getDate() - 1);
            return `${fmtDate(d)}（昨日）`;
        }
        if (period === 'yesterday_today') {
            const d = new Date(y, m, now.getDate() - 1);
            return `${fmtDate(d)} - ${fmtDate(now)}（昨日・今日）`;
        }
        if (period === 'this_month') return `${fmtMonth(now)}（今月）`;
        if (period === 'last_month') return `${fmtMonth(new Date(y, m - 1, 1))}（先月）`;
        if (period === 'last_this_month') return `${fmtMonth(new Date(y, m - 1, 1))} - ${fmtMonth(now)}（先月と今月）`;
        if (period === 'this_year' || period === 'fiscal_year') {
            const fy = m < 3 ? y - 1 : y;
            return fmtFiscalYear(fy, '年度');
        }
        if (period === 'last_year' || period === 'last_fiscal_year') {
            const fy = m < 3 ? y - 2 : y - 1;
            return fmtFiscalYear(fy, '年度');
        }
        if (period === 'last_30_days') return '直近30日';
        if (period === 'prev_30_days') return '前の30日';
        if (period === 'custom') {
            const start = this.getPeriodDateState('worktime').since || '開始日未設定';
            return `${start}以降（指定日以降）`;
        }
        if (period === 'custom_range') {
            const start = this.getPeriodDateState('worktime').start || '開始日未設定';
            const end = this.getPeriodDateState('worktime').end || '終了日未設定';
            return `${start} - ${end}（指定範囲）`;
        }
        if (period === 'CUSTOM') {
            const start = this.customStartDate || '開始日未設定';
            const end = this.customEndDate || '終了日未設定';
            return `${start} - ${end}（カスタム）`;
        }
        const fiscalYear = parseInt(period, 10);
        if (!Number.isNaN(fiscalYear) && String(fiscalYear) === String(period)) {
            return fmtFiscalYear(fiscalYear, '年度');
        }
        return '全期間';
    }

    escapeWorkTimeHtml(value) {
        return String(value ?? '').replace(/[&<>"']/g, ch => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        }[ch]));
    }

    renderWorkTimeConditionBar({ period, lineVal, query, groupBy, isDrilledDown, resultCount, totalMinutes }) {
        const lineText = lineVal === 'all' ? '全ライン' : this.getLineLabel(lineVal);
        const groupText = groupBy === 'category' ? '装置区分別' : '作業者別';
        const searchText = query ? `検索: ${this.escapeWorkTimeHtml(query)}` : '検索なし';
        const detailText = isDrilledDown ? `詳細: ${this.escapeWorkTimeHtml(this.workTimeDrillDownCategory)}` : '詳細なし';
        const periodText = this.escapeWorkTimeHtml(this.getWorkTimePeriodBadgeLabel(period));
        const showRestoreNotice = this._workTimeRestoreNoticeUntil && Date.now() < this._workTimeRestoreNoticeUntil;
        const bar = document.createElement('div');
        bar.className = 'worktime-condition-bar';
        bar.innerHTML = `
            <div class="worktime-condition-main">
                <div class="worktime-period-badge">
                    <i class="fa-regular fa-calendar"></i>
                    <span>集計期間</span>
                    <b>${periodText}</b>
                </div>
                <div class="worktime-condition-chips">
                    <span>${this.escapeWorkTimeHtml(groupText)}</span>
                    <span>${this.escapeWorkTimeHtml(lineText)}</span>
                    <span>${searchText}</span>
                    <span>${detailText}</span>
                    ${showRestoreNotice ? '<span id="worktime-restore-notice" class="worktime-restore-notice"><i class="fa-solid fa-clock-rotate-left"></i> 前回条件を復元</span>' : ''}
                </div>
            </div>
            <div class="worktime-condition-actions">
                <div class="worktime-result-summary">
                    <b>${resultCount.toLocaleString()}</b><span>件</span>
                    <b>${totalMinutes.toLocaleString()}</b><span>分</span>
                </div>
                <button type="button" class="secondary-btn worktime-reset-btn" onclick="app.resetWorkTimeFilters()" title="期間・ライン・検索条件を初期状態に戻します">
                    <i class="fa-solid fa-rotate-left"></i> 条件リセット
                </button>
            </div>
        `;
        return bar;
    }

    getWorkTimeEquipment(record, machinesById, lineFilter, owners) {
        const machine = this.getHistoryMachineFromMap(record, machinesById, owners);
        const id = String(machine?.id ?? record.machineId ?? '');
        const line = lineFilter && lineFilter !== 'all' ? String(lineFilter) : String(machine?.lineNo ?? '') || String(record.lineNo ?? '');
        const name = machine?.name || '不明';
        const model = machine?.model || '';
        return {
            id,
            key: id ? 'id:' + id : JSON.stringify([name, model, line]),
            label: `${name}${model ? ` [${model}]` : ''}（${this.getLineLabel(line) || 'ライン未設定'}）`
        };
    }

    filterWorkTimeRecordsByLine(records, lineVal, machines) {
        return this.filterHistoryRecordsByLine(records, lineVal, machines);
    }

    getWorkTimeMinutes(records) {
        return records.reduce((sum, h) => sum + (h.isManualGuide ? 0 : this.getWorkTimeRecordFacts(h).minutes), 0);
    }

    getWorkTimeChartTooltipEl(chart) {
        const parent = chart.canvas.parentNode;
        parent.style.position = 'relative';
        parent.style.overflow = 'visible';
        let el = parent.querySelector('.worktime-chart-tooltip');
        if (!el) {
            el = document.createElement('div');
            el.className = 'worktime-chart-tooltip';
            parent.appendChild(el);
        }
        return el;
    }

    hideOtherWorkTimeChartTooltips(activeEl) {
        document.querySelectorAll('.worktime-chart-tooltip').forEach(el => {
            if (el !== activeEl) {
                el.style.opacity = 0;
                el.style.pointerEvents = 'none';
                const parent = el.parentNode;
                if (parent?.dataset?.worktimeTooltipReserved === 'true') {
                    parent.style.paddingTop = '';
                    parent.dataset.worktimeTooltipReserved = '';
                }
            }
        });
    }

    renderWorkTimeExternalTooltip(context) {
        const { chart, tooltip } = context;
        const el = this.getWorkTimeChartTooltipEl(chart);
        const isTrendChart = chart.canvas.id === 'worktime-trend-chart';
        const isWorkTimeModalChart = ['chart-total', 'chart-pt', 'chart-st', 'chart-np', 'chart-dt'].includes(chart.canvas.id);
        if (!tooltip || tooltip.opacity === 0) {
            if (!isTrendChart && !isWorkTimeModalChart) {
                el.style.opacity = 0;
                el.style.pointerEvents = 'none';
                const parent = el.parentNode;
                if (parent?.dataset?.worktimeTooltipReserved === 'true') {
                    parent.style.paddingTop = '';
                    parent.dataset.worktimeTooltipReserved = '';
                }
            }
            return;
        }

        this.hideOtherWorkTimeChartTooltips(el);
        this.hideWorkTimeTrendChoiceMenu();

        const labelColors = tooltip.labelColors || [];
        const body = (isTrendChart || isWorkTimeModalChart) && tooltip.dataPoints?.length
            ? tooltip.dataPoints.map((point, itemIndex) => {
                const value = isTrendChart ? point.parsed?.y : point.parsed;
                if (!(value > 0)) return '';
                const color = isTrendChart ? labelColors[itemIndex]?.borderColor || point.dataset.borderColor
                    : labelColors[itemIndex]?.backgroundColor || point.dataset.backgroundColor?.[point.dataIndex];
                const label = isTrendChart ? point.dataset.label : point.label || chart.data.labels[point.dataIndex];
                return `
                    <button type="button" class="worktime-chart-tooltip-line clickable" style="color:${this.escapeWorkTimeHtml(color || '#475569')}"
                        onclick="app.openWorkTimeChartPoint('${chart.canvas.id}', ${point.datasetIndex ?? 0}, ${point.dataIndex})" title="この条件でメンテナンス履歴を表示">
                        <span>${this.escapeWorkTimeHtml(label)}: ${value.toLocaleString()}${isTrendChart ? '' : '分'}</span>
                        <i class="fa-solid fa-book-open worktime-link-icon" aria-hidden="true"></i>
                    </button>
                `;
            }).join('')
            : (tooltip.body || [])
                .map((item, itemIndex) => {
                    const color = labelColors[itemIndex]?.borderColor || labelColors[itemIndex]?.backgroundColor || '#475569';
                    return (item.lines || [])
                        .flatMap(line => String(line).split('\n'))
                        .filter(Boolean)
                        .map(line => `<div class="worktime-chart-tooltip-line" style="color:${this.escapeWorkTimeHtml(color)}">${this.escapeWorkTimeHtml(line)}</div>`)
                        .join('');
                })
                .join('');
        const title = (isTrendChart || isWorkTimeModalChart) && body
            ? ''
            : (tooltip.title || []).map(t => `<div class="worktime-chart-tooltip-title">${this.escapeWorkTimeHtml(t)}</div>`).join('');
        el.innerHTML = `${title}<div class="worktime-chart-tooltip-body">${body}</div>`;

        el.style.opacity = 1;
        el.style.pointerEvents = (isTrendChart || isWorkTimeModalChart) ? 'auto' : 'none';
        el.style.left = '0px';
        el.style.top = '0px';

        const canvasLeft = chart.canvas.offsetLeft;
        const canvasTop = chart.canvas.offsetTop;
        const tooltipWidth = el.offsetWidth || 240;
        const tooltipHeight = el.offsetHeight || 110;
        const targetX = canvasLeft + tooltip.caretX;
        const targetY = canvasTop + tooltip.caretY;

        if (isWorkTimeModalChart) {
            const parent = chart.canvas.parentNode;
            const reserve = Math.min(Math.max(tooltipHeight + 10, 64), 150);
            parent.style.paddingTop = `${reserve}px`;
            parent.style.boxSizing = 'content-box';
            parent.dataset.worktimeTooltipReserved = 'true';
            const parentWidth = parent.clientWidth || chart.canvas.offsetWidth || 280;
            const safeLeft = Math.max(8, Math.min(parentWidth - tooltipWidth - 8, targetX - tooltipWidth / 2));
            el.style.left = `${safeLeft}px`;
            el.style.top = '0px';
            return;
        }

        const left = Math.max(canvasLeft - 8, targetX - tooltipWidth - 86);
        const top = Math.max(canvasTop - 22, targetY - tooltipHeight - 76);

        el.style.left = `${left}px`;
        el.style.top = `${top}px`;
    }

    hideWorkTimeTrendChoiceMenu() {
        const menu = document.querySelector('.worktime-trend-choice-menu');
        if (menu) menu.remove();
    }

    showWorkTimeTrendChoiceMenu(chart, point, choices) {
        this.hideWorkTimeTrendChoiceMenu();
        const parent = chart.canvas.parentNode;
        parent.style.position = 'relative';
        parent.style.overflow = 'visible';

        const menu = document.createElement('div');
        menu.className = 'worktime-trend-choice-menu';
        const month = chart.data.labels[point.index] || '';
        menu.innerHTML = `
            <div class="worktime-trend-choice-title">${this.escapeWorkTimeHtml(month)} の表示先</div>
            <div class="worktime-trend-choice-list"></div>
        `;
        const list = menu.querySelector('.worktime-trend-choice-list');
        choices.forEach(choice => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.innerHTML = `<span style="background:${choice.color}"></span>${this.escapeWorkTimeHtml(choice.label)}<b>${choice.value.toLocaleString()}分</b>`;
            btn.addEventListener('click', () => {
                this.workTimeDrillDownCategory = choice.label;
                this.hideWorkTimeTrendChoiceMenu();
                this.renderWorkTime();
            });
            list.appendChild(btn);
        });
        parent.appendChild(menu);

        const canvasLeft = chart.canvas.offsetLeft;
        const canvasTop = chart.canvas.offsetTop;
        const pointX = canvasLeft + point.element.x;
        const pointY = canvasTop + point.element.y;
        const width = menu.offsetWidth || 210;
        const height = menu.offsetHeight || 120;
        menu.style.left = `${Math.max(canvasLeft - 8, pointX - width - 74)}px`;
        menu.style.top = `${Math.max(canvasTop - 18, pointY - height - 62)}px`;

        setTimeout(() => {
            const close = (ev) => {
                if (!menu.contains(ev.target)) {
                    this.hideWorkTimeTrendChoiceMenu();
                    document.removeEventListener('pointerdown', close);
                }
            };
            document.addEventListener('pointerdown', close);
        }, 0);
    }

    openWorkTimeHistory(label, { worker = null, category = null, machineId = '', type = '', query = '', contentTitle = '', month = '', equipmentRecordIds = null } = {}) {
        const context = this.buildWorkTimeReturnContext(label);
        let period = context.period;
        let dates = this.getPeriodDateState('worktime');
        if (month) {
            // The trend chart shows twelve monthly points independently of the table period.
            const [year, number] = month.split('/').map(Number);
            period = 'custom_range';
            dates = {
                start: MaintenanceStore.toLocalDateString(new Date(year, number - 1, 1)),
                end: MaintenanceStore.toLocalDateString(new Date(year, number, 0))
            };
        }
        this.beginHistoryPreview('worktime', dates);
        this._historyPreview.workTime = context;
        this._viewSearchQueries ||= Object.create(null);
        this._viewSearchQueries.history = query;
        if (document.getElementById('chart-total')) this.closeModal();
        this.switchView('history');
        this.clearHistoryFilters(false);
        if (period === 'custom' || period === 'custom_range') {
            this.setPeriodDateState(period === 'custom' ? { since: dates.since } : { start: dates.start, end: dates.end }, 'history');
            this.updateHistoryPeriodOptions();
        }
        document.getElementById('hist-filter-period').value = period;
        this.rememberPeriodChoice(document.getElementById('hist-filter-period'));
        const line = document.getElementById('hist-filter-line');
        if (![...line.options].some(o => o.value === context.line)) line.add(new Option(this.getLineLabel(context.line), context.line));
        line.value = context.line;
        document.getElementById('hist-filter-machine').value = machineId;
        document.getElementById('hist-filter-type').value = type === 'periodic' ? 'plannedBundle' : type;
        document.getElementById('global-search').value = query;
        this.workerFilter = worker;
        this.machineCategoryFilter = category;
        this.historyReturnContext = { ...context, contentTitle, equipmentRecordIds };
        this.renderCommonFilterBadgeSlot?.('history');
        this.renderHistory(query.toLowerCase());
    }

    openWorkTimeWorkerHistory(workerName) {
        if (workerName && workerName !== '旧作業者合計') this.openWorkTimeHistory(`作業者: ${workerName}`, { worker: workerName });
    }

    openWorkTimeTypeHistory(typeLabel, month = '') {
        const types = { '定期メンテ': 'periodic', '突発対応': 'sudden', '非生産停止': 'nonProductionStop', 'ドカ停': 'dokatei' };
        if (types[typeLabel]) this.openWorkTimeHistory(`種別: ${typeLabel}`, { type: types[typeLabel], month });
    }

    openWorkTimeTroubleHistory(troubleLabel, type = '', month = '') {
        if (troubleLabel) this.openWorkTimeHistory(`内容: ${troubleLabel}`, { type, query: troubleLabel, contentTitle: troubleLabel, month });
    }

    getWorkTimeHistoryTypeKey(history) {
        const key = this.getHistoryTypeKey(history);
        return key === 'singleMaintenance' ? 'periodic' : key;
    }

    getWorkTimeHistoryTypeLabel(typeKey) {
        const labels = {
            periodic: '定期メンテ',
            sudden: '突発対応',
            nonProductionStop: '非生産停止',
            dokatei: 'ドカ停'
        };
        return labels[typeKey] || '内容';
    }

    getWorkTimeCountBadgeHtml(groupKey, groupBy, typeKey, count, color, borderColor, disabled = false) {
        const value = Number(count || 0);
        if (value <= 0 || disabled) {
            return `<span class="worktime-count-badge disabled" style="color:${color}; border-color:${borderColor};">${value}</span>`;
        }
        return `
            <button type="button" class="worktime-count-badge clickable" style="color:${color}; border-color:${borderColor};"
                data-group-key="${this.escapeWorkTimeHtml(groupKey)}" onclick="app.openWorkTimeCountDetails(this.dataset.groupKey, '${groupBy}', '${typeKey}')"
                title="${this.escapeWorkTimeHtml(this.getWorkTimeHistoryTypeLabel(typeKey))}の内容を表示">
                ${value}
            </button>
        `;
    }

    addWorkTimeContentStat(stats, typeKey, content, minutes) {
        if (!stats.contentTypeMap) stats.contentTypeMap = { periodic: {}, sudden: {}, nonProductionStop: {}, dokatei: {} };
        if (!stats.contentTypeMap[typeKey]) stats.contentTypeMap[typeKey] = {};
        const key = content || '内容なし';
        const item = stats.contentTypeMap[typeKey][key] || { count: 0, minutes: 0 };
        item.count++;
        item.minutes += Number(minutes) || 0;
        stats.contentTypeMap[typeKey][key] = item;
    }

    openWorkTimeCountDetails(groupKey, groupBy, typeKey) {
        const records = this.getWorkTimeGroupedRecords(groupKey, groupBy, typeKey);
        const contentMap = {};
        records.forEach(h => {
            const content = this.getHistoryDisplayText(h) || '内容なし';
            if (!contentMap[content]) contentMap[content] = { count: 0, minutes: 0 };
            contentMap[content].count++;
            contentMap[content].minutes += this.getWorkTimeRecordFacts(h).minutes;
        });
        const items = Object.entries(contentMap).sort((a, b) => b[1].count - a[1].count || b[1].minutes - a[1].minutes);
        const typeLabel = this.getWorkTimeHistoryTypeLabel(typeKey);
        const groupLabel = this.getWorkTimeGroupLabel(groupBy);

        this.openModal('worktime-count-details', `${groupLabel}: ${this.getWorkTimeRowLabel(groupKey)} / ${typeLabel}`, () => {
            const content = document.getElementById('modal-content');
            content.innerHTML = items.length ? `
                <div class="worktime-count-detail-list">
                    ${items.map(([label, stat]) => `
                        <button type="button" class="worktime-count-detail-item"
                            data-label="${this.escapeWorkTimeHtml(label)}" data-group-key="${this.escapeWorkTimeHtml(groupKey)}"
                            onclick="app.closeModal(); app.openWorkTimeGroupedTroubleHistory(this.dataset.label, '${typeKey}', this.dataset.groupKey, '${groupBy}')">
                            <span>${this.escapeWorkTimeHtml(label)}</span>
                            <b>${Number(stat.count || 0).toLocaleString()}件</b>
                            <em>${Number(stat.minutes || 0).toLocaleString()}分</em>
                            <i class="fa-solid fa-book-open"></i>
                        </button>
                    `).join('')}
                </div>
            ` : `
                <div class="worktime-count-detail-empty">
                    この条件の内容はありません。
                </div>
            `;
            const saveBtn = document.querySelector('.modal-footer .primary-btn');
            if (saveBtn) saveBtn.classList.add('hidden');
        });
    }

    getWorkTimeGroupedRecords(groupKey, groupBy, typeKey) {
        if (groupBy === 'equipment') {
            const c = this._workTimeEvidenceContext;
            if (c?.groupBy !== groupBy) return [];
            return this.getWorkTimeEvidence(c.history, c.results, groupBy, c.machines, { name: groupKey, type: typeKey }).rows;
        }
        const period = document.getElementById('worktime-filter-period')?.value || 'this_month';
        const lineVal = document.getElementById('worktime-filter-line')?.value || 'all';
        const machines = store.getMachines(true);
        const workTimeMachinesById = new Map(machines.map(m => [String(m.id), m]));
        const owners = this.getScheduledTaskOwners();
        let records = this.filterHistoryByPeriod(store.getHistory({}).filter(h => !h.isManualGuide), period, 'worktime');
        records = this.filterWorkTimeRecordsByLine(records, lineVal, machines);
        records = records.filter(h => this.getWorkTimeHistoryTypeKey(h) === typeKey);
        return records.filter(h => {
            if (groupBy === 'category') {
                const m = this.getHistoryMachineFromMap(h, workTimeMachinesById, owners);
                const cat = this.getRecordedMachineCategory(h, m);
                return cat === groupKey;
            }
            return this.getWorkTimeRecordFacts(h).workers.includes(groupKey);
        });
    }

    openWorkTimeGroupedTroubleHistory(troubleLabel, type, groupKey, groupBy) {
        if (!troubleLabel) return;
        const equipmentRecordIds = groupBy === 'equipment'
            ? this.getWorkTimeGroupedRecords(groupKey, groupBy, type).map(h => String(h.id)) : null;
        this.openWorkTimeHistory(`${this.getWorkTimeRowLabel(groupKey)}: ${troubleLabel}`, {
            type, query: troubleLabel, contentTitle: troubleLabel,
            worker: groupBy === 'worker' ? groupKey : null,
            category: groupBy === 'category' ? groupKey : null, equipmentRecordIds
        });
    }

    openWorkTimeMachineHistory(machineId, month = '') {
        if (machineId != null && machineId !== '') this.openWorkTimeHistory('機械別履歴', { machineId, month });
    }

    openWorkTimeChartPoint(chartId, datasetIndex, index) {
        const chart = Chart.getChart(chartId);
        const series = chart?.data.datasets[datasetIndex];
        const ids = series?.recordIdsByPoint?.[index];
        if (!ids?.length) return;
        const isTrend = chartId === 'worktime-trend-chart';
        const machineId = isTrend ? series.machineId : series.machineIds?.[index];
        const category = series.machineCategory || (this.workTimeGroupBy === 'category' ? this.workTimeDrillDownCategory : null);
        const filter = document.getElementById('hist-filter-machine');
        const canFilterMachine = machineId != null && [...filter.options].some(option => option.value === String(machineId));
        const label = isTrend ? series.label : chart.data.labels[index];
        this.openWorkTimeHistory(canFilterMachine ? '機械別履歴 ' + label : label, {
            machineId: canFilterMachine ? String(machineId) : '', month: isTrend ? chart.data.labels[index] : '',
            type: series.historyType || series.historyTypes?.[index] || '', category, equipmentRecordIds: ids
        });
    }

    openWorkTimeMachineCategoryHistory(category, month = '') {
        if (category) this.openWorkTimeHistory(`装置区分: ${category}`, { category, month });
    }

    buildWorkTimeReturnContext(label) {
        return {
            label,
            period: document.getElementById('worktime-filter-period')?.value || 'this_month',
            line: document.getElementById('worktime-filter-line')?.value || 'all',
            groupBy: this.workTimeGroupBy || 'worker',
            search: document.getElementById('worktime-search')?.value || '',
            drillDown: this.workTimeDrillDownCategory || null,
            scrollY: window.scrollY || document.documentElement.scrollTop || 0
        };
    }

    returnToWorkTimeFromHistory() {
        const preview = this._historyPreview?.source === 'worktime';
        const ctx = (preview && this._historyPreview.workTime) || this.historyReturnContext || {};
        this.switchView('worktime');
        const period = document.getElementById('worktime-filter-period');
        const line = document.getElementById('worktime-filter-line');
        const search = document.getElementById('worktime-search');
        if (period && ctx.period) period.value = ctx.period;
        if (line && ctx.line) line.value = ctx.line;
        if (search) search.value = ctx.search || '';
        this.workTimeSearchQuery = (ctx.search || '').toLowerCase();
        this.workTimeDrillDownCategory = ctx.drillDown || null;
        if (ctx.groupBy) this.workTimeGroupBy = ctx.groupBy;
        if (!preview) this.historyReturnContext = null;
        this.renderWorkTime(this.workTimeSearchQuery);
        setTimeout(() => {
            window.scrollTo({ top: ctx.scrollY || 0, behavior: 'smooth' });
        }, 50);
    }

    renderWorkTimeEmptyState({ period, lineVal, query, groupBy, allHistory, periodHistory, lineHistory, resultCount, machines }) {
        const e = (value) => this.escapeWorkTimeHtml(value);
        const lineText = lineVal === 'all' ? '全ライン' : this.getLineLabel(lineVal);
        const groupText = groupBy === 'category' ? '装置区分別' : '作業者別';
        const selectedCategory = groupBy === 'category' && this.workTimeDrillDownCategory;
        const conditionText = `${this.getWorkTimePeriodBadgeLabel(period)} / ${lineText} / ${selectedCategory || groupText} / ${query ? `検索: ${query}` : '検索なし'}`;
        const missingWorkerCount = lineHistory.filter(h => !this.getWorkTimeRecordFacts(h).workers.length).length;
        let reasonTitle = '現在の条件に一致する集計結果がありません';
        let reasonDetail = '期間・ライン・検索条件のどれかで対象が0件になっています。';

        if (selectedCategory && !allHistory.length) {
            reasonTitle = '選択した装置区分に一致する作業記録がありません';
            reasonDetail = `「${selectedCategory}」の表示条件を確認してください。`;
        } else if (allHistory.length === 0) {
            reasonTitle = 'メンテナンス履歴がまだ登録されていません';
            reasonDetail = '履歴が登録されると、作業時間を自動で集計します。';
        } else if (periodHistory.length === 0) {
            reasonTitle = '指定期間に作業記録がありません';
            reasonDetail = `${this.getWorkTimePeriodBadgeLabel(period)} には履歴が見つかりませんでした。`;
        } else if (lineHistory.length === 0) {
            reasonTitle = '指定ラインに作業記録がありません';
            reasonDetail = `${lineText} に該当する履歴が、この期間にはありません。`;
        } else if (query) {
            reasonTitle = '検索条件に一致する集計結果がありません';
            reasonDetail = groupBy === 'category'
                ? `装置区分名に「${query}」を含む集計結果がありません。`
                : `作業者名に「${query}」を含む集計結果がありません。`;
        } else if (groupBy === 'worker' && missingWorkerCount === lineHistory.length) {
            reasonTitle = '作業者名が未入力のため集計できません';
            reasonDetail = 'この条件の履歴はありますが、作業者名が入っていないため作業者別に表示できません。';
        } else if (resultCount === 0) {
            reasonTitle = '集計対象がありません';
            reasonDetail = '履歴はありますが、現在の表示条件では集計行を作れませんでした。';
        }

        const currentFiscalYear = (typeof this.getFiscalYear === 'function')
            ? this.getFiscalYear(this.getLocalDateString())
            : (new Date().getMonth() < 3 ? new Date().getFullYear() - 1 : new Date().getFullYear());
        const periodOptions = Array.from(new Set([period, 'this_month', String(currentFiscalYear), String(currentFiscalYear - 1), 'all'])).map(pid => {
            const records = this.filterHistoryByPeriod(allHistory, pid, 'worktime');
            const lineRecords = this.filterWorkTimeRecordsByLine(records, lineVal, machines);
            return {
                id: pid,
                label: this.getWorkTimePeriodBadgeLabel(pid),
                count: lineRecords.length,
                minutes: this.getWorkTimeMinutes(lineRecords)
            };
        });
        const alternatives = periodOptions
            .filter(item => item.id !== period || item.count > 0)
            .map(item => `
                <div class="worktime-empty-stat">
                    <span>${e(item.label)}</span>
                    <b>${item.count.toLocaleString()}件</b>
                    <em>${item.minutes.toLocaleString()}分</em>
                </div>
            `).join('');

        const workerHint = groupBy === 'worker' && missingWorkerCount > 0
            ? `<p><i class="fa-solid fa-user-pen"></i> この条件内に作業者未入力の履歴が ${missingWorkerCount.toLocaleString()} 件あります。</p>`
            : '';

        return `
            <tr>
                <td colspan="14" class="worktime-empty-cell">
                    <div class="worktime-empty-state">
                        <div class="worktime-empty-icon"><i class="fa-solid fa-magnifying-glass-chart"></i></div>
                        <div class="worktime-empty-body">
                            <h4>${e(reasonTitle)}</h4>
                            <p>${e(reasonDetail)}</p>
                            <div class="worktime-empty-condition">${e(conditionText)}</div>
                            ${workerHint}
                            <div class="worktime-empty-stats">
                                ${alternatives || '<div class="worktime-empty-stat"><span>全期間</span><b>0件</b><em>0分</em></div>'}
                            </div>
                            <button type="button" class="secondary-btn worktime-reset-btn" onclick="app.resetWorkTimeFilters()">
                                <i class="fa-solid fa-rotate-left"></i> 条件リセット
                            </button>
                        </div>
                    </div>
                </td>
            </tr>
        `;
    }

    renderWorkTime(searchQuery = null) {
        const container = document.getElementById('worktime-container');
        if (!container) return;

        const searchInput = document.getElementById('worktime-search');
        const rawQuery = searchQuery === null ? (searchInput?.value || this.workTimeSearchQuery || '') : searchQuery;
        const q = MaintenanceStore.toHalfWidthLower(rawQuery || '').trim();
        this.workTimeSearchQuery = q;
        this.initializeWorkTimePeriodSelect();
        this.initializeWorkTimeGroupSelection();
        const period = document.getElementById('worktime-filter-period')?.value || 'this_month';
        const lineVal = document.getElementById('worktime-filter-line')?.value || 'all';
        this.updateViewSubtitle('view-worktime', period);
        this.renderCommonFilterBadgeSlot?.('worktime');

        // Populate line filter if empty (except for 'all')
        const lineFilter = document.getElementById('worktime-filter-line');
        if (lineFilter && lineFilter.options.length <= 1) {
            const lines = new Set();
            store.activeData.history.forEach(h => { if(h.lineNo) lines.add(h.lineNo); });
            store.getMachines(true).forEach(m => { if(m.lineNo) lines.add(m.lineNo); });
            Array.from(lines).sort((a,b) => String(a).localeCompare(String(b), undefined, {numeric:true})).forEach(l => {
                const opt = document.createElement('option');
                opt.value = l;
                opt.textContent = this.getLineLabel(l);
                lineFilter.appendChild(opt);
            });
        }

        const isDrilledDown = !!this.workTimeDrillDownCategory;
        const currentGroupBy = this.workTimeGroupBy || 'worker';
        const equipmentDetail = isDrilledDown && currentGroupBy === 'category';
        const tableGroupBy = equipmentDetail ? 'equipment' : currentGroupBy;

        // トレンドグラフの描画
        this.renderWorkTimeTrend();

        const machines = store.getMachines(true);
        const workTimeMachinesById = new Map(machines.map(m => [String(m.id), m]));
        const owners = this.getScheduledTaskOwners();
        const allRecords = store.getHistory({});
        const scopedRecords = this.filterWorkTimeDrillDown(allRecords, workTimeMachinesById, owners);
        const periodRecords = this.filterHistoryByPeriod(scopedRecords, period, 'worktime', { includeGuideEvidence:true });
        const evidenceHistory = this.filterWorkTimeRecordsByLine(periodRecords, lineVal, machines);

        const createWorkTimeStats = name => ({
            name,
            totalTime: 0, pt: 0, st: 0, np: 0, dt: 0, pc: 0, sc: 0, npc: 0, dc: 0,
            knownSudden: 0, knownDokatei: 0, unknownTimes: 0,
            machineTimeMap: new Map(),
            troubleCountMap: {},
            contentTypeMap: { periodic: {}, sudden: {}, nonProductionStop: {}, dokatei: {} }
        });
        const statsMap = Object.create(null);
        const archivedStats = createWorkTimeStats();
        const topMachineList = totals => [...totals.values()].sort((a, b) => b.minutes - a.minutes).slice(0, 3)
            .map(item => `・${this.escapeWorkTimeHtml(item.label)} (${item.minutes}分)`).join('<br>');
        let totalTimeSum = 0;

        evidenceHistory.forEach(h => {
            if (h.isManualGuide) return;
            const facts = this.getWorkTimeRecordFacts(h);
            const time = facts.minutes;
            const isPeriodic = this.isPlannedHistory(h);
            const m = this.getHistoryMachineFromMap(h, workTimeMachinesById, owners);
            
            const equipment = this.getWorkTimeEquipment(h, workTimeMachinesById, lineVal, owners);

            const groupKeys = currentGroupBy === 'worker' ? facts.workers
                : [equipmentDetail ? equipment.key : this.getRecordedMachineCategory(h, m)];

            groupKeys.forEach(k => {
                totalTimeSum += time;
                const isArchived = (currentGroupBy === 'worker' && store.isWorkerArchived(k));
                
                const s = isArchived ? archivedStats : (statsMap[k] ??= createWorkTimeStats(equipmentDetail ? equipment.label : k));
                
                s.totalTime += time;
                if (facts.unknownTime) s.unknownTimes++;
                const typeKey = this.getWorkTimeHistoryTypeKey(h);
                if (isPeriodic) {
                    s.pt += time;
                    s.pc++;
                } else if (h.isDokatei) {
                    s.dt += time;
                    s.dc++;
                    if (!facts.unknownTime) s.knownDokatei++;
                } else if (h.isNonProductionStop) {
                    s.np += time;
                    s.npc++;
                } else {
                    s.st += time;
                    s.sc++;
                    if (!facts.unknownTime) s.knownSudden++;
                }
                if (!s.machineTimeMap.has(equipment.key)) s.machineTimeMap.set(equipment.key, { label: equipment.label, minutes: 0 });
                s.machineTimeMap.get(equipment.key).minutes += time;
                const content = this.getHistoryDisplayText(h);
                s.troubleCountMap[content] = (s.troubleCountMap[content] || 0) + 1;
                this.addWorkTimeContentStat(s, typeKey, content, time);
            });
        });

        const averages = s => ({
            unknownTimes: s.unknownTimes,
            avgSudden: s.knownSudden ? (s.st / s.knownSudden).toFixed(1) : '—',
            avgDokatei: s.knownDokatei ? (s.dt / s.knownDokatei).toFixed(1) : '—'
        });
        let results = Object.entries(statsMap).map(([key, s]) => {
            const pct = totalTimeSum > 0 ? ((s.totalTime / totalTimeSum) * 100).toFixed(1) : 0;
            
            const topMachines = topMachineList(s.machineTimeMap);
            const topTroubles = Object.entries(s.troubleCountMap).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>`・${this.escapeWorkTimeHtml(x[0])} (${x[1]}件)`).join('<br>');

            return { key, name: s.name, totalTime: s.totalTime, pct, pt: s.pt, st: s.st, np: s.np, dt: s.dt, pc: s.pc, sc: s.sc, npc: s.npc, dc: s.dc, ...averages(s), topMachines, topTroubles, contentTypeMap: s.contentTypeMap, isArchived: false };
        });

        if (currentGroupBy === 'worker' && (archivedStats.pc + archivedStats.sc + archivedStats.npc + archivedStats.dc) > 0) {
            const s = archivedStats;
            const pct = totalTimeSum > 0 ? ((s.totalTime / totalTimeSum) * 100).toFixed(1) : 0;
            const topMachines = topMachineList(s.machineTimeMap);
            const topTroubles = Object.entries(s.troubleCountMap).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>`・${x[0]} (${x[1]}件)`).join('<br>');
            results.push({ name: '旧作業者合計', totalTime: s.totalTime, pct, pt: s.pt, st: s.st, np: s.np, dt: s.dt, pc: s.pc, sc: s.sc, npc: s.npc, dc: s.dc, ...averages(s), topMachines, topTroubles, contentTypeMap: s.contentTypeMap, isArchived: true });
        }

        if (q && !equipmentDetail) results = results.filter(r => this.matchesWorkTimeGroupQuery(r.name, q));
        results.sort((a, b) => b.totalTime - a.totalTime);
        const displayedTotalTime = results.reduce((sum, r) => sum + r.totalTime, 0);

        container.innerHTML = '';
        container.appendChild(this.renderWorkTimeConditionBar({
            period,
            lineVal,
            query: q,
            groupBy: currentGroupBy,
            isDrilledDown,
            resultCount: results.length,
            totalMinutes: displayedTotalTime
        }));
        
        if (isDrilledDown) {
            const backLink = document.createElement('div');
            backLink.style.cssText = 'margin-bottom: 15px; font-size: 0.85rem;';
            backLink.innerHTML = `
                <span style="color:var(--text-light); font-weight:700;">表示中: </span>
                <span style="color:var(--primary); font-weight:900; background:var(--primary-light); padding:2px 8px; border-radius:4px;">${this.escapeWorkTimeHtml(this.workTimeDrillDownCategory)}</span>
                <a href="#" onclick="app.workTimeDrillDownCategory=null; app.renderWorkTime(); return false;" style="margin-left:12px; color:var(--text-light); text-decoration:underline;">全体に戻る</a>
            `;
            container.appendChild(backLink);
        }

        const table = document.createElement('table');
        table.className = 'data-table';
        table.style.cssText = 'margin-bottom:0; width:100%;';
        table.innerHTML = `
                <thead>
                    <tr>
                        <th style="background:#f8fafc; color:var(--text-light); font-weight:700;">${this.getWorkTimeGroupLabel(tableGroupBy)}</th>
                        <th style="background:#f8fafc; color:var(--text-light); font-weight:700; text-align:right;">合計時間 <span style="font-size:0.6rem">(分) / 割合</span></th>
                        <th style="background:#f0f9ff; color:#1e40af; font-weight:700; text-align:right;">定期メンテ <span style="font-size:0.6rem">(分)</span></th>
                        <th style="background:#f0f9ff; color:#1e40af; font-weight:700; text-align:center;">件数</th>
                        <th style="background:#f0fdf4; color:#166534; font-weight:700; text-align:right;">突発対応 <span style="font-size:0.6rem">(分)</span></th>
                        <th style="background:#f0fdf4; color:#166534; font-weight:700; text-align:center;">件数</th>
                        <th style="background:#fffbeb; color:#92400e; font-weight:700; text-align:right;">非生産停止 <span style="font-size:0.6rem">(分)</span></th>
                        <th style="background:#fffbeb; color:#92400e; font-weight:700; text-align:center;">件数</th>
                        <th style="background:#fef2f2; color:#b91c1c; font-weight:700; text-align:right;">ドカ停 <span style="font-size:0.6rem">(分)</span></th>
                        <th style="background:#fef2f2; color:#b91c1c; font-weight:700; text-align:center;">件数</th>
                        <th style="background:#f8fafc; color:var(--text-light); font-weight:700; text-align:right;">平均突発 <span style="font-size:0.6rem">(分)</span></th>
                        <th style="background:#f8fafc; color:var(--text-light); font-weight:700; text-align:right;">平均ドカ停 <span style="font-size:0.6rem">(分)</span></th>
                        <th style="background:#f8fafc; color:var(--text-light); font-weight:700;">${currentGroupBy === 'worker' ? '経験機械トップ3' : '主なトラブル内容トップ3'}</th>
                        <th style="background:#f8fafc; color:var(--text-light); font-weight:700; text-align:center;">操作</th>
                    </tr>
                </thead>
                <tbody>
                    ${results.map(r => {
                        const displayName = this.highlightText(this.escapeWorkTimeHtml(r.name), equipmentDetail ? '' : q);
                        const linkIcon = '<i class="fa-solid fa-book-open worktime-link-icon" aria-hidden="true"></i>';
                        const rowKey = r.key ?? r.name;
                        const nameCellHtml = (currentGroupBy === 'worker' && !isDrilledDown && !r.isArchived)
                            ? `<button type="button" class="worktime-worker-link" data-name="${this.escapeWorkTimeHtml(r.name)}" onclick="app.openWorkTimeWorkerHistory(this.dataset.name)" title="${this.escapeWorkTimeHtml(r.name)} さんのメンテナンス履歴をこの期間で表示"><span>${displayName}</span>${linkIcon}</button>`
                            : (currentGroupBy === 'category' && !isDrilledDown)
                                ? `<button type="button" class="worktime-worker-link" data-name="${this.escapeWorkTimeHtml(r.name)}" onclick="app.openWorkTimeMachineCategoryHistory(this.dataset.name)" title="${this.escapeWorkTimeHtml(r.name)} のメンテナンス履歴をこの期間で表示"><span>${displayName}</span>${linkIcon}</button>`
                                : displayName;
                        return `
                        <tr style="${r.isArchived ? 'background: #f8fafc; font-style: italic; opacity: 0.8;' : ''}">
                            <td style="font-weight:700; color:var(--text-main);">${nameCellHtml}</td>
                            <td style="text-align:right; font-weight:900; color:var(--primary); font-size:1rem;">
                                ${this.getWorkTimeEvidenceButton ? this.getWorkTimeEvidenceButton(r, '', r.totalTime.toLocaleString()) : r.totalTime.toLocaleString()} <span style="font-size:0.75rem; color:var(--text-light); font-weight:400; margin-left:4px;">(${r.pct}%)</span>
                            </td>
                            <td style="text-align:right; font-weight:800; color:#1e40af; background:#f0f9ff; font-size:1rem;">${this.getWorkTimeEvidenceButton ? this.getWorkTimeEvidenceButton(r, 'periodic', r.pt.toLocaleString()) : r.pt.toLocaleString()}</td>
                            <td style="text-align:center; background:#f0f9ff;">
                                ${this.getWorkTimeCountBadgeHtml(rowKey, tableGroupBy, 'periodic', r.pc, '#1e40af', '#dbeafe', r.isArchived)}
                            </td>
                            <td style="text-align:right; font-weight:800; color:#166534; background:#f0fdf4; font-size:1rem;">${this.getWorkTimeEvidenceButton ? this.getWorkTimeEvidenceButton(r, 'sudden', r.st.toLocaleString()) : r.st.toLocaleString()}</td>
                            <td style="text-align:center; background:#f0fdf4;">
                                ${this.getWorkTimeCountBadgeHtml(rowKey, tableGroupBy, 'sudden', r.sc, '#166534', '#dcfce7', r.isArchived)}
                            </td>
                            <td style="text-align:right; font-weight:800; color:#92400e; background:#fffbeb; font-size:1rem;">${this.getWorkTimeEvidenceButton ? this.getWorkTimeEvidenceButton(r, 'nonProductionStop', (r.np || 0).toLocaleString()) : (r.np || 0).toLocaleString()}</td>
                            <td style="text-align:center; background:#fffbeb;">
                                ${this.getWorkTimeCountBadgeHtml(rowKey, tableGroupBy, 'nonProductionStop', r.npc || 0, '#92400e', '#fde68a', r.isArchived)}
                            </td>
                            <td style="text-align:right; font-weight:800; color:#b91c1c; background:#fef2f2; font-size:1rem;">${this.getWorkTimeEvidenceButton ? this.getWorkTimeEvidenceButton(r, 'dokatei', r.dt.toLocaleString()) : r.dt.toLocaleString()}</td>
                            <td style="text-align:center; background:#fef2f2;">
                                ${this.getWorkTimeCountBadgeHtml(rowKey, tableGroupBy, 'dokatei', r.dc, '#b91c1c', '#fecaca', r.isArchived)}
                            </td>
                            <td style="text-align:right; font-weight:800; color:var(--text-main); font-size:0.85rem;">${this.getWorkTimeEvidenceButton ? this.getWorkTimeEvidenceButton(r, 'sudden', r.avgSudden, 'average') : r.avgSudden}</td>
                            <td style="text-align:right; font-weight:800; color:var(--danger); font-size:0.85rem;">${this.getWorkTimeEvidenceButton ? this.getWorkTimeEvidenceButton(r, 'dokatei', r.avgDokatei, 'average') : r.avgDokatei}</td>
                            <td style="font-size:0.7rem; color:var(--text-light); line-height:1.4; padding:8px 4px; min-width:180px;">${currentGroupBy === 'worker' ? (r.topMachines || '-') : (r.topTroubles || '-')}</td>
                            <td style="text-align:center;">
                                ${currentGroupBy === 'category' || isDrilledDown ? '-' : (r.isArchived ? '-' : `<button class="secondary-btn" style="padding:2px 8px; font-size:0.7rem;" onclick="app.archiveWorkerFromWorktime('${this.escapeHtml(this.escapeJs(r.name))}')">アーカイブ</button>`)}
                            </td>
                        </tr>
                        `;
                    }).join('') || this.renderWorkTimeEmptyState({
                        period, lineVal, query: q, groupBy: currentGroupBy, resultCount: 0, machines,
                        allHistory: scopedRecords.filter(h => !h.isManualGuide),
                        periodHistory: periodRecords.filter(h => !h.isManualGuide),
                        lineHistory: evidenceHistory.filter(h => !h.isManualGuide)
                    })}
                </tbody>
        `;
        container.appendChild(table);
        this.renderWorkTimeEvidence?.(container, evidenceHistory, results, tableGroupBy, machines);
    }

    renderWorkTimeTrend() {
        const card = document.getElementById('worktime-trend-card');
        const canvas = document.getElementById('worktime-trend-chart');
        if (!card || !canvas) return;
        
        card.style.display = 'block';
        const ctx = canvas.getContext('2d');
        const machines = store.getMachines(true);
        const workTimeMachinesById = new Map(machines.map(m => [String(m.id), m]));
        const owners = this.getScheduledTaskOwners();

        // Register plugin for labels (required for trend chart as well)
        if (typeof ChartDataLabels !== 'undefined') Chart.register(ChartDataLabels);
        
        // 直近12ヶ月の枠組み作成
        const months = [];
        const now = new Date();
        for (let i = 11; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            months.push({ label: `${d.getFullYear()}/${d.getMonth() + 1}`, year: d.getFullYear(), month: d.getMonth() });
        }
        
        let history = this.actualHistoryRecords(store.getHistory({}));
        const lineVal = document.getElementById('worktime-filter-line')?.value || 'all';
        history = this.filterWorkTimeRecordsByLine(history, lineVal, machines);
        if (this.workTimeSearchQuery) {
            const q = MaintenanceStore.toHalfWidthLower(this.workTimeSearchQuery);
            if (this.workTimeGroupBy === 'category') {
                history = history.filter(h => {
                    const m = this.getHistoryMachineFromMap(h, workTimeMachinesById, owners);
                    const cat = this.getRecordedMachineCategory(h, m);
                    return this.matchesWorkTimeGroupQuery(cat, q);
                });
            } else {
                history = history.filter(h => this.getWorkTimeRecordFacts(h).workers.some(w => this.matchesWorkTimeGroupQuery(store.isWorkerArchived(w) ? '旧作業者合計' : w, q)));
            }
        }
        
        if (this.excludePeriodicInTrend) {
            history = history.filter(h => !this.isPlannedHistory(h));
        }

        const isDrilledDownTrend = !!this.workTimeDrillDownCategory;
        const currentGroupBy = this.workTimeGroupBy || 'worker';
        const datasets = [];
        
        const trendTitle = document.getElementById('worktime-trend-title');
        if (trendTitle) {
            trendTitle.style.display = 'flex';
            trendTitle.style.justifyContent = 'space-between';
            trendTitle.style.alignItems = 'center';
            trendTitle.innerHTML = `
                <div style="display:flex; align-items:center; gap:20px;">
                    <div><i class="fa-solid fa-chart-line"></i> ${isDrilledDownTrend ? `<span style="color:var(--primary)">${this.escapeWorkTimeHtml(this.workTimeDrillDownCategory)} 内の</span>機械別 作業時間推移` : '月別作業時間の推移 (過去12ヶ月)'}</div>
                    <label style="display:inline-flex; align-items:center; gap:6px; font-size:0.75rem; color:var(--text-light); font-weight:700; cursor:pointer; background:var(--background); padding:4px 10px; border-radius:12px; border:1px solid var(--border);">
                        <input type="checkbox" id="trend-exclude-periodic" ${this.excludePeriodicInTrend ? 'checked' : ''} onchange="app.excludePeriodicInTrend=this.checked; app.renderWorkTimeTrend()">
                        定期メンテを除外
                    </label>
                </div>
                ${isDrilledDownTrend ? `<button class="secondary-btn" style="padding:4px 10px; font-size:0.7rem; font-weight:800; background:white; color:var(--primary); border-color:var(--primary); border-radius:4px; height:auto; margin-bottom:5px;" onclick="app.workTimeDrillDownCategory=null; app.renderWorkTime();"><i class="fa-solid fa-arrow-left"></i> 全体へ戻る</button>` : ''}
            `;
        }

        const groups = new Map();
        const seriesFor = (key, label, attributes) => {
            if (!groups.has(key)) groups.set(key, {
                label, data: months.map(() => 0), recordIdsByPoint: months.map(() => []), total: 0, ...attributes
            });
            return groups.get(key);
        };
        const typeOverview = currentGroupBy === 'worker' && !isDrilledDownTrend;
        if (typeOverview) {
            for (const [type, borderColor, backgroundColor] of [
                ['periodic', '#3b82f6', 'rgba(59,130,246,0.1)'], ['sudden', '#10b981', 'rgba(16,185,129,0.1)'],
                ['nonProductionStop', '#f59e0b', 'rgba(245,158,11,0.1)'], ['dokatei', '#ef4444', 'rgba(239,68,68,0.1)']
            ]) {
                if (type === 'periodic' && this.excludePeriodicInTrend) continue;
                seriesFor(type, this.getWorkTimeHistoryTypeLabel(type), { historyType: type, borderColor, backgroundColor, fill: true, tension: 0.3 });
            }
        }
        const monthIndices = new Map(months.map((month, index) => [month.year * 12 + month.month, index]));
        for (const record of history) {
            const date = new Date(record.date);
            const index = monthIndices.get(date.getFullYear() * 12 + date.getMonth());
            if (index === undefined) continue;

            let series;
            if (currentGroupBy === 'worker') {
                const type = this.getWorkTimeHistoryTypeKey(record);
                if (typeOverview) {
                    series = groups.get(type);
                } else {
                    if (this.getWorkTimeHistoryTypeLabel(type) !== this.workTimeDrillDownCategory) continue;
                    const title = this.getHistoryDisplayText(record);
                    series = seriesFor(title, title, { historyType: type });
                }
            } else {
                const machine = this.getHistoryMachineFromMap(record, workTimeMachinesById, owners);
                const category = this.getRecordedMachineCategory(record, machine);
                if (isDrilledDownTrend && category !== this.workTimeDrillDownCategory) continue;
                const equipment = isDrilledDownTrend ? this.getWorkTimeEquipment(record, workTimeMachinesById, lineVal, owners) : null;
                series = seriesFor(equipment?.key ?? category, equipment?.label ?? category, { machineId: equipment?.id, machineCategory: category });
            }
            if (!series) continue;
            const minutes = this.getWorkTimeContribution(record);
            series.data[index] += minutes;
            series.total += minutes;
            if (minutes > 0) series.recordIdsByPoint[index].push(String(record.id));
        }
        if (typeOverview) {
            datasets.push(...groups.values());
        } else {
            const colors = currentGroupBy === 'worker' ? ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6']
                : ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
            [...groups.values()].sort((a, b) => b.total - a.total).slice(0, 5).forEach((group, i) => {
                datasets.push({ ...group, borderColor: colors[i], backgroundColor: 'transparent', borderWidth: 2, tension: 0.3 });
            });
            if (currentGroupBy === 'worker' && !datasets.length) {
                setTimeout(() => { this.workTimeDrillDownCategory = null; this.renderWorkTime(); }, 0);
            }
        }
        
        if (this._trendChart) this._trendChart.destroy();

        // 最大値を取得して左右の軸を同期させる
        const allDataValues = datasets.flatMap(d => d.data);
        const peak = Math.max(...allDataValues, 10);
        const yMax = Math.ceil((peak * 1.1) / 20) * 20;
        
        this._trendChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: months.map(m => m.label),
                datasets: datasets
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                onClick: (evt, elements) => {
                    const groupMode = this.workTimeGroupBy || 'worker';
                    this.hideWorkTimeTrendChoiceMenu();

                    // 既にドリルダウン中の場合：再クリックで解除
                    if (this.workTimeDrillDownCategory) {
                        this.workTimeDrillDownCategory = null;
                        this.renderWorkTime();
                        return;
                    }

                    const activePoints = this._trendChart.getElementsAtEventForMode(evt, 'point', { intersect: true }, true);
                    if (activePoints.length > 0) {
                        const point = activePoints[0];
                        const dataIndex = point.index;
                        const clickedValue = this._trendChart.data.datasets[point.datasetIndex]?.data?.[dataIndex];
                        const overlapChoices = this._trendChart.data.datasets
                            .map((ds, dsIndex) => ({
                                label: ds.label,
                                value: ds.data?.[dataIndex] || 0,
                                color: ds.borderColor || ds.backgroundColor || '#2563eb',
                                dsIndex
                            }))
                            .filter(item => item.value > 0 && item.value === clickedValue && this._trendChart.isDatasetVisible(item.dsIndex));

                        if (overlapChoices.length > 1) {
                            this.showWorkTimeTrendChoiceMenu(this._trendChart, point, overlapChoices);
                            return;
                        }

                        const dsIdx = point.datasetIndex;
                        const label = this._trendChart.data.datasets[dsIdx].label;
                        if (label) {
                            this.workTimeDrillDownCategory = label;
                            this.renderWorkTime();
                        }
                    }
                },
                interaction: {
                    mode: 'point',
                    intersect: true
                },
                elements: {
                    point: {
                        radius: 5,
                        hoverRadius: 8,
                        hitRadius: 6,
                        borderWidth: 2
                    }
                },
                scales: {
                    x: { grid: { display: false } },
                    y: { 
                        position: 'left',
                        beginAtZero: true,
                        min: 0,
                        max: yMax,
                        title: { display: true, text: '作業時間 (分)', font: { weight: '800' } }
                    },
                    yR: {
                        position: 'right',
                        beginAtZero: true,
                        min: 0,
                        max: yMax,
                        grid: { display: false },
                        title: { display: true, text: '作業時間 (分)', font: { weight: '800' } }
                    }
                },
                plugins: {
                    legend: { 
                        position: 'top', 
                        labels: { boxWidth: 12, font: { weight: '700', size: 11 }, cursor: 'pointer' },
                        onClick: (e, legendItem, legend) => {
                            const groupMode = this.workTimeGroupBy || 'worker';
                            if (this.workTimeDrillDownCategory) {
                                // 既に詳細表示中の場合、凡例クリックで全体の表示に戻す
                                this.workTimeDrillDownCategory = null;
                            } else {
                                // 全体表示中の場合、選択した項目でドリルダウン
                                this.workTimeDrillDownCategory = legendItem.text;
                            }
                            this.renderWorkTime();
                        }
                    },
                    datalabels: {
                        anchor: 'center',
                        align: 'top',
                        offset: (ctx) => {
                            const lastIdx = ctx.dataset.data.length - 1;
                            if (ctx.dataIndex === lastIdx || ctx.dataIndex === lastIdx - 1) {
                                const val = ctx.dataset.data[ctx.dataIndex];
                                if (val <= 0) return 4;
                                const allValsAtIdx = ctx.chart.data.datasets
                                    .map((ds, i) => ({ val: ds.data[ctx.dataIndex], dsIndex: i }))
                                    .filter(item => item.val > 0)
                                    .sort((a, b) => (a.val - b.val) || (a.dsIndex - b.dsIndex));
                                const rank = allValsAtIdx.findIndex(item => item.dsIndex === ctx.datasetIndex);
                                return 4 + (rank * 12);
                            }
                            return 4;
                        },
                        clip: false,
                        formatter: (val, ctx) => {
                            const lastIdx = ctx.dataset.data.length - 1;
                            if ((ctx.dataIndex === lastIdx || ctx.dataIndex === lastIdx - 1) && val > 0) {
                                return ctx.dataset.label;
                            }
                            return null;
                        },
                        font: { weight: '800', size: 10 },
                        color: (ctx) => ctx.dataset.borderColor,
                        textStrokeColor: 'rgba(255,255,255,0.8)',
                        textStrokeWidth: 2
                    },
                    tooltip: {
                        enabled: false,
                        external: (context) => this.renderWorkTimeExternalTooltip(context),
                        mode: 'point',
                        intersect: true
                    }
                }
            }
        });
    }

    openWorkTimeGraph() {
        const period = document.getElementById('worktime-filter-period')?.value || 'this_month';
        let history = store.getHistory({}).filter(h => !h.isManualGuide);
        history = this.filterHistoryByPeriod(history, period, 'worktime');
        
        const machines = store.getMachines(true);
        const workTimeMachinesById = new Map(machines.map(m => [String(m.id), m]));
        const owners = this.getScheduledTaskOwners();
        const lineVal = document.getElementById('worktime-filter-line')?.value || 'all';
        history = this.filterWorkTimeRecordsByLine(history, lineVal, machines);
        // 人名フィルタが行われている場合、その人を含む履歴のみに絞り込む
        if (this.workTimeSearchQuery) {
            const q = MaintenanceStore.toHalfWidthLower(this.workTimeSearchQuery);
            if (this.workTimeGroupBy === 'category') {
                history = history.filter(h => {
                    const m = this.getHistoryMachineFromMap(h, workTimeMachinesById, owners);
                    const cat = this.getRecordedMachineCategory(h, m);
                    return this.matchesWorkTimeGroupQuery(cat, q);
                });
            } else {
                history = history.filter(h => this.getWorkTimeRecordFacts(h).workers.some(w => this.matchesWorkTimeGroupQuery(store.isWorkerArchived(w) ? '旧作業者合計' : w, q)));
            }
        }

        const isCatMode = this.workTimeGroupBy === 'category';
        const selectedGroup = this.workTimeDrillDownCategory;
        const isDrilledDown = !!selectedGroup;
        history = this.filterWorkTimeDrillDown(history, workTimeMachinesById, owners);

        const ptData = history.filter(h => this.isPlannedHistory(h));
        const stData = history.filter(h => this.getHistoryTypeKey(h) === 'sudden');
        const npData = history.filter(h => this.getHistoryTypeKey(h) === 'nonProductionStop');
        const dtData = history.filter(h => this.getHistoryTypeKey(h) === 'dokatei');

        const ptTime = ptData.reduce((sum, h) => sum + (this.getWorkTimeContribution(h)), 0);
        const stTime = stData.reduce((sum, h) => sum + (this.getWorkTimeContribution(h)), 0);
        const npTime = npData.reduce((sum, h) => sum + (this.getWorkTimeContribution(h)), 0);
        const dtTime = dtData.reduce((sum, h) => sum + (this.getWorkTimeContribution(h)), 0);
        const total = ptTime + stTime + npTime + dtTime;

        if (total === 0) return alert('この期間のデータがありません');

        const getBreakdown = list => {
            const groups = new Map();
            for (const h of list) {
                const minutes = this.getWorkTimeContribution(h);
                if (!(minutes > 0)) continue;
                const machine = this.getHistoryMachineFromMap(h, workTimeMachinesById, owners);
                const content = this.getHistoryDisplayText(h);
                const equipment = isDrilledDown ? this.getWorkTimeEquipment(h, workTimeMachinesById, lineVal, owners) : null;
                const category = this.getRecordedMachineCategory(h, machine);
                const label = equipment?.label ?? (isCatMode ? category
                    : `${h.date} [${machine?.name || '不明'}] ${content.length > 20 ? content.substring(0, 20) + '...' : content}`);
                const key = equipment?.key ?? (isCatMode ? category : JSON.stringify([h.date, String(machine?.id ?? h.machineId ?? ''), machine?.name, content]));
                if (!groups.has(key)) groups.set(key, {
                    label, machineId: equipment?.id, recordIds: [],
                    time: 0, workers: new Set(), troubles: new Map()
                });
                const group = groups.get(key);
                group.time += minutes;
                group.recordIds.push(String(h.id));
                this.splitWorkerText(h.workers).forEach(worker => group.workers.add(worker));
                group.troubles.set(content, (group.troubles.get(content) || 0) + minutes);
            }
            const ranked = [...groups.values()].sort((a, b) => b.time - a.time);
            const remaining = ranked.splice(15);
            if (remaining.length) {
                const troubles = new Map();
                for (const group of remaining) {
                    for (const [content, minutes] of group.troubles) troubles.set(content, (troubles.get(content) || 0) + minutes);
                }
                ranked.push({
                    label: `その他（残り${remaining.length}項目）`, isRemainder: true,
                    time: remaining.reduce((sum, group) => sum + group.time, 0),
                    recordIds: remaining.flatMap(group => group.recordIds),
                    workers: new Set(remaining.flatMap(group => [...group.workers])), troubles
                });
            }
            return ranked.map(({ workers, troubles, ...group }) => ({
                ...group, workers: [...workers].filter(Boolean).sort().join('、'),
                topTroubles: [...troubles].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([name]) => name).join(' / ')
            }));
        };

        const ptBreakdown = getBreakdown(ptData);
        const stBreakdown = getBreakdown(stData);
        const npBreakdown = getBreakdown(npData);
        const dtBreakdown = getBreakdown(dtData);

        const periodDisplay = this.getWorkTimePeriodBadgeLabel(period);

        this._currentGraphData = {
            total: { ptTime, stTime, npTime, dtTime },
            equipmentBreakdown: isDrilledDown,
            pt: ptBreakdown,
            st: stBreakdown,
            np: npBreakdown,
            dt: dtBreakdown,
            period: periodDisplay
        };

        this.openModal('worktime-chart-grid', `${isDrilledDown ? `${this.workTimeDrillDownCategory} 内の機器別集計` : '作業時間・内容の内訳'}（${periodDisplay}）`, () => {
            const body = document.getElementById('modal-content');
            document.getElementById('modal-container').style.maxWidth = '950px';

            body.innerHTML = `
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:30px; padding:10px;">
                    <!-- 1. Total Composition -->
                    <div style="background:var(--background); padding:16px; border-radius:12px; border:1px solid var(--border);">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                            <div style="font-weight:900; font-size:0.9rem; color:var(--text-main);"><i class="fa-solid fa-chart-pie"></i> 全体構成</div>
                            <div style="font-size:0.8rem; font-weight:900; color:var(--text-light); background:#f1f5f9; padding:2px 10px; border-radius:99px;">合計 ${total} 分</div>
                        </div>
                        <div style="height:220px;"><canvas id="chart-total"></canvas></div>
                    </div>
                    <!-- 2. Periodic Details -->
                    <div style="background:var(--background); padding:16px; border-radius:12px; border:1px solid var(--border);">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                            <div style="font-weight:900; font-size:0.9rem; color:#1e40af;"><i class="fa-solid fa-calendar-check"></i> 定期メンテ 内訳</div>
                            <div style="font-size:0.8rem; font-weight:900; color:#1e40af; background:#eff6ff; padding:2px 10px; border-radius:99px;">合計 ${ptTime} 分</div>
                        </div>
                        <div style="height:220px;"><canvas id="chart-pt"></canvas></div>
                    </div>
                    <!-- 3. Sudden Response Details -->
                     <div style="background:var(--background); padding:16px; border-radius:12px; border:1px solid var(--border);">
                         <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                             <div style="font-weight:900; font-size:0.9rem; color:#166534;"><i class="fa-solid fa-bolt"></i> 突発対応 内訳</div>
                             <div style="font-size:0.8rem; font-weight:900; color:#166534; background:#f0fdf4; padding:2px 10px; border-radius:99px;">合計 ${stTime} 分</div>
                         </div>
                         <div style="height:220px;"><canvas id="chart-st"></canvas></div>
                     </div>
                     <!-- 4. Non-production-stop Details -->
                     <div style="background:var(--background); padding:16px; border-radius:12px; border:1px solid var(--border);">
                         <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                             <div style="font-weight:900; font-size:0.9rem; color:#92400e;"><i class="fa-solid fa-circle-pause"></i> 非生産停止 内訳</div>
                             <div style="font-size:0.8rem; font-weight:900; color:#92400e; background:#fffbeb; padding:2px 10px; border-radius:99px;">合計 ${npTime} 分</div>
                         </div>
                         <div style="height:220px;"><canvas id="chart-np"></canvas></div>
                     </div>
                     <!-- 5. Dokatei Details -->
                    <div style="background:var(--background); padding:16px; border-radius:12px; border:1px solid var(--border);">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                            <div style="font-weight:900; font-size:0.9rem; color:#b91c1c;"><i class="fa-solid fa-triangle-exclamation"></i> ドカ停 原因内訳</div>
                            <div style="font-size:0.8rem; font-weight:900; color:#b91c1c; background:#fef2f2; padding:2px 10px; border-radius:99px;">合計 ${dtTime} 分</div>
                        </div>
                        <div style="height:220px;"><canvas id="chart-dt"></canvas></div>
                    </div>
                </div>
                <div style="margin-top:20px; padding:12px; background:#f8fafc; border-radius:8px; font-size:0.8rem; color:var(--text-light); line-height:1.6;">
                    <i class="fa-solid fa-info-circle" style="color:var(--primary);"></i> 各項目にマウスを合わせると、作業者名を含む詳細内訳が見れます。パーセンテージは常に表示されます。
                </div>
            `;

            const commonOptions = {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    mode: 'nearest',
                    intersect: true
                },
                onClick: (_event, elements, chart) => {
                    const point = elements[0];
                    if (point) this.openWorkTimeChartPoint(chart.canvas.id, point.datasetIndex, point.index);
                },
                plugins: {
                    legend: { display: false },
                    datalabels: {
                        color: '#fff',
                        font: { weight: '800', size: 11 },
                        formatter: (val, ctx) => {
                            const totalTime = ctx.dataset.totalMinutes ?? ctx.dataset.data.reduce((a,b)=>a+b,0);
                            const pct = ((val / totalTime) * 100).toFixed(1);
                            if (pct < 4) return ''; // 面積が小さい場合は非表示

                            // 全体構成グラフはパーセンテージのみ（今のまま）
                            if (ctx.chart.canvas.id === 'chart-total') return `${pct}%`;
                            
                            const label = ctx.chart.data.labels[ctx.dataIndex];
                            if (isCatMode || isDrilledDown || ctx.dataIndex === ctx.dataset.remainderIndex) {
                                // 装置区分別：区分名 ＋ ％
                                const shortLabel = label.length > 8 ? label.substring(0, 8) + '..' : label;
                                return `${shortLabel}\n${pct}%`;
                            } else {
                                // 作業者別： 日付 (MM/DD) ＋ ％
                                // labelは "YYYY-MM-DD [機械] 内容..." という形式を想定
                                const datePart = label.substring(5, 10).replace('-', '/'); // "MM/DD"
                                return `${datePart}\n(${pct}%)`;
                            }
                        },
                        textStrokeColor: 'rgba(0,0,0,0.5)',
                        textStrokeWidth: 1,
                    },
                    tooltip: {
                        enabled: false,
                        external: (context) => this.renderWorkTimeExternalTooltip(context),
                        titleFont: { size: 13, weight: '800' },
                        bodyFont: { size: 12 },
                        backgroundColor: 'rgba(255, 255, 255, 0.96)',
                        titleColor: '#1e293b',
                        bodyColor: '#475569',
                        borderColor: '#e2e8f0',
                        borderWidth: 1,
                        displayColors: false,
                        callbacks: {
                            label: (ctx) => `時間: ${ctx.parsed} 分`,
                        }
                    }
                }
            };

            // Register plugin for labels
            Chart.register(ChartDataLabels);

            // 1. Total Chart
            this._charts = {};
            this._charts.total = new Chart(document.getElementById('chart-total'), {
                type: 'doughnut',
                data: {
                    labels: ['定期メンテ', '突発対応', '非生産停止', 'ドカ停'],
                    datasets: [{
                        data: [ptTime, stTime, npTime, dtTime],
                        historyTypes: ['periodic', 'sudden', 'nonProductionStop', 'dokatei'],
                        recordIdsByPoint: [ptBreakdown, stBreakdown, npBreakdown, dtBreakdown].map(items => items.flatMap(item => item.recordIds)),
                        backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'],
                        borderWidth: 1
                    }]
                },
                options: { 
                    ...commonOptions, 
                    plugins: { 
                        ...commonOptions.plugins, 
                        legend: { display: true, position: 'right', labels: { boxWidth: 12, font: { size: 11, weight: '700' } } } 
                    } 
                }
            });

            // Helper to build breakdown Tooltip
            const createBreakdownTooltip = (breakdownArray) => ({
                ...commonOptions.plugins.tooltip,
                callbacks: {
                    label: (ctx) => `時間: ${ctx.parsed} 分 (${((ctx.parsed / ctx.dataset.totalMinutes) * 100).toFixed(1)}%)`,
                    afterBody: (ctx) => {
                        const item = breakdownArray[ctx[0].dataIndex];
                        if (isCatMode) {
                            return `\n主な内容:\n・${(item.topTroubles || '-').split(' / ').join('\n・')}`;
                        } else {
                            return `\n担当者: ${item.workers || '-'}`;
                        }
                    }
                }
            });

            for (const [key, items, historyType, totalMinutes, hue, lightness] of [
                ['pt', ptBreakdown, 'periodic', ptTime, 217, 45],
                ['st', stBreakdown, 'sudden', stTime, 142, 35],
                ['np', npBreakdown, 'nonProductionStop', npTime, 38, 45],
                ['dt', dtBreakdown, 'dokatei', dtTime, 0, 45]
            ]) {
                this._charts[key] = new Chart(document.getElementById(`chart-${key}`), {
                    type: 'pie',
                    data: {
                        labels: items.map(item => item.label),
                        datasets: [{
                            data: items.map(item => item.time), totalMinutes, historyType,
                            machineIds: isDrilledDown ? items.map(item => item.machineId) : [],
                            recordIdsByPoint: items.map(item => item.recordIds),
                            remainderIndex: items.findIndex(item => item.isRemainder),
                            backgroundColor: items.map((item, i) => item.isRemainder ? '#64748b' : `hsl(${hue}, 80%, ${Math.min(75, lightness + i * 3)}%)`),
                            borderWidth: 1
                        }]
                    },
                    options: { ...commonOptions, plugins: { ...commonOptions.plugins, tooltip: createBreakdownTooltip(items) } }
                });
            }

            // Override footer to add PRINT button
            const footer = document.querySelector('.modal-footer');
            if (footer) {
                footer.innerHTML = `
                    <button class="secondary-btn" style="margin-right:auto;" onclick="app.printWorkTimeGraph()">
                        <i class="fa-solid fa-print"></i> 印刷する
                    </button>
                    ${isDrilledDown ? `
                        <button class="secondary-btn" style="margin-right:12px;" onclick="app.workTimeDrillDownCategory=null; app.renderWorkTime(); app.openWorkTimeGraph();">
                            <i class="fa-solid fa-arrow-left"></i> 全体に戻る
                        </button>
                    ` : ''}
                    <button class="primary-btn" onclick="app.closeModal()">閉じる</button>
                `;
            }
        });
    }

    printWorkTimeGraph() {
        if (!this._currentGraphData) return;
        const d = this._currentGraphData;
        const isCatMode = this.workTimeGroupBy === 'category';

        // Capture Charts as Images
        const imgTotal = this._charts.total.toBase64Image();
        const imgPt = this._charts.pt.toBase64Image();
        const imgSt = this._charts.st.toBase64Image();
        const imgNp = this._charts.np?.toBase64Image();
        const imgDt = this._charts.dt.toBase64Image();

        const buildTable = (title, list, color, totalCategoryTime) => {
            return `
                <div style="margin-top:24px;">
                    <div style="display:flex; justify-content:space-between; align-items:flex-end; border-bottom:2px solid ${color}; padding-bottom:5px; margin-bottom:8px;">
                        <h3 style="margin:0; font-size:1rem; color:${color};">${title}</h3>
                        <div style="font-weight:900; font-size:0.9rem; color:${color};">合計 ${totalCategoryTime} 分</div>
                    </div>
                    <table style="width:100%; border-collapse:collapse; font-size:0.8rem;">
                        <thead>
                            <tr style="background:#f8fafc; text-align:left;">
                                <th style="border:1px solid #e2e8f0; padding:8px;">${d.equipmentBreakdown ? '機械名・ライン' : (isCatMode ? '装置区分名' : '項目 (対象機械 / 内容)')}</th>
                                <th style="border:1px solid #e2e8f0; padding:8px; text-align:right;">時間</th>
                                <th style="border:1px solid #e2e8f0; padding:8px; text-align:right;">％</th>
                                <th style="border:1px solid #e2e8f0; padding:8px;">${isCatMode ? 'トラブル内容 (上位3件)' : '担当者'}</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${list.map(x => `
                                <tr>
                                    <td style="border:1px solid #e2e8f0; padding:8px;">${this.escapeWorkTimeHtml(x.label)}</td>
                                    <td style="border:1px solid #e2e8f0; padding:8px; text-align:right; font-weight:700;">${x.time}分</td>
                                    <td style="border:1px solid #e2e8f0; padding:8px; text-align:right;">${((x.time/totalCategoryTime)*100).toFixed(1)}%</td>
                                    <td style="border:1px solid #e2e8f0; padding:8px;">${isCatMode ? (x.topTroubles || '-') : (x.workers || '-')}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `;
        };

        const printWin = window.open('', '_blank');
        const overallTotal = d.total.ptTime + d.total.stTime + (d.total.npTime || 0) + d.total.dtTime;
        
        printWin.document.write(`
            <html>
                <head>
                    <title>作業時間分析レポート - ${this.escapeWorkTimeHtml(d.period)}</title>
                    <style>
                        body { font-family: "Noto Sans JP", sans-serif; padding: 40px; color: #1e293b; line-height: 1.5; }
                        h1 { font-size: 1.6rem; border-bottom: 3px solid #1e293b; padding-bottom: 10px; margin-bottom: 15px; }
                        .period-badge { display: inline-block; background: #f1f5f9; padding: 6px 16px; border-radius: 99px; font-size: 0.9rem; font-weight: 800; border: 1px solid #e2e8f0; }
                        .overall-total { float: right; font-size: 1.2rem; font-weight: 900; color: #1e293b; }
                        .chart-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 25px; margin-top: 30px; }
                        .chart-item { border: 1px solid #e2e8f0; border-radius: 12px; padding: 15px; text-align: center; background: #fff; }
                        .chart-item img { max-width: 100%; height: auto; max-height: 220px; }
                        .chart-title { font-size: 0.85rem; font-weight: 800; margin-bottom: 10px; color: #64748b; display: flex; justify-content: space-between; }
                        @media print { .no-print { display:none; } @page { margin: 1.5cm; } }
                    </style>
                </head>
                <body>
                    <div class="no-print" style="margin-bottom:30px;">
                        <button onclick="window.print()" style="padding:12px 24px; cursor:pointer; font-weight:800; background:#1e293b; color:white; border:none; border-radius:8px;">印刷を実行する</button>
                    </div>
                    <div class="overall-total">総作業時間: ${overallTotal} 分</div>
                    <h1>作業時間・内容の内訳レポート</h1>
                    <div class="period-badge">集計期間: ${this.escapeWorkTimeHtml(d.period)}</div>

                    <div class="chart-grid">
                        <div class="chart-item">
                            <div class="chart-title"><span>全体構成</span> <span>合計 ${overallTotal}分</span></div>
                            <img src="${imgTotal}">
                        </div>
                        <div class="chart-item">
                            <div class="chart-title"><span style="color:#1e40af;">定期メンテ内訳</span> <span style="color:#1e40af;">合計 ${d.total.ptTime}分</span></div>
                            <img src="${imgPt}">
                        </div>
                        <div class="chart-item">
                            <div class="chart-title"><span style="color:#166534;">突発対応内訳</span> <span style="color:#166534;">合計 ${d.total.stTime}分</span></div>
                            <img src="${imgSt}">
                        </div>
                        <div class="chart-item">
                            <div class="chart-title"><span style="color:#92400e;">非生産停止内訳</span> <span style="color:#92400e;">合計 ${d.total.npTime || 0}分</span></div>
                            <img src="${imgNp || ''}">
                        </div>
                        <div class="chart-item">
                            <div class="chart-title"><span style="color:#b91c1c;">ドカ停原因内訳</span> <span style="color:#b91c1c;">合計 ${d.total.dtTime}分</span></div>
                            <img src="${imgDt}">
                        </div>
                    </div>

                    ${buildTable('定期メンテナンス 詳細内訳', d.pt, '#1e40af', d.total.ptTime)}
                    ${buildTable('突発不具合対応 詳細内訳', d.st, '#166534', d.total.stTime)}
                    ${buildTable('非生産停止トラブル 詳細内訳', d.np || [], '#92400e', d.total.npTime || 0)}
                    ${buildTable('ドカ停（重大故障）詳細内訳', d.dt, '#b91c1c', d.total.dtTime)}

                    <div style="margin-top:40px; padding-top:20px; border-top:1px solid #e2e8f0; font-size:0.75rem; color:#94a3b8; text-align:right;">
                        出力日時: ${new Date().toLocaleString()} | 工場保全管理システム Maintenance Next
                    </div>
                </body>
            </html>
        `);
        printWin.document.close();
    }
    }

    for (const name of Object.getOwnPropertyNames(MaintenanceAppWorkTimeMethods.prototype)) {
        if (name !== 'constructor') {
            MaintenanceApp.prototype[name] = MaintenanceAppWorkTimeMethods.prototype[name];
        }
    }
})();
