(function () {
    if (typeof MaintenanceApp === 'undefined') return;

    const DAY_MS = 86400000;
    const JAPAN_OFFSET_MS = 9 * 3600000;
    const japanDayNumber = date => Math.floor((date.getTime() + JAPAN_OFFSET_MS) / DAY_MS);

    class MaintenanceAppAnalysisDashboardMethods extends MaintenanceApp {
    getPartManagementCardColor() {
        const color = String(localStorage.getItem('part_management_card_color') || '#ffffff').trim().toLowerCase();
        return /^#[0-9a-f]{6}$/.test(color) ? color : '#ffffff';
    }

    getPartManagementCardGradientSettings() {
        const color = String(localStorage.getItem('part_management_card_gradient_color') || '#bfdbfe').trim().toLowerCase();
        const angle = Number(localStorage.getItem('part_management_card_gradient_angle') || 135);
        const strength = Math.max(10, Math.min(100, Number(localStorage.getItem('part_management_card_gradient_strength') || 100)));
        return {
            enabled: localStorage.getItem('part_management_card_gradient_enabled') === '1',
            color: /^#[0-9a-f]{6}$/.test(color) ? color : '#bfdbfe',
            angle: [90, 135, 180, 225].includes(angle) ? angle : 135,
            strength: Number.isFinite(strength) ? strength : 100
        };
    }

    applyPartManagementCardColor(color = this.getPartManagementCardColor()) {
        const safeColor = /^#[0-9a-f]{6}$/i.test(String(color || '')) ? String(color).toLowerCase() : '#ffffff';
        const gradient = this.getPartManagementCardGradientSettings();
        const container = document.getElementById('analysis-container');
        if (container) {
            container.style.setProperty('--part-management-card-color', safeColor);
            container.style.setProperty('--part-management-card-gradient-color', gradient.color);
            container.style.setProperty('--part-management-card-gradient-angle', String(gradient.angle) + 'deg');
            container.style.setProperty('--part-management-card-gradient-strength', String(gradient.strength) + '%');
            const relativeLuminance = value => {
                const channels = [value.slice(1, 3), value.slice(3, 5), value.slice(5, 7)].map(item => parseInt(item, 16) / 255);
                const linear = channels.map(channel => channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4));
                return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
            };
            const secondaryWeight = gradient.enabled ? gradient.strength / 200 : 0;
            const startTone = relativeLuminance(safeColor);
            const endTone = relativeLuminance(gradient.color);
            const luminance = startTone * (1 - secondaryWeight) + endTone * secondaryWeight;
            const useLightText = luminance < 0.24;
            container.classList.toggle('part-management-card-custom', safeColor !== '#ffffff' || gradient.enabled);
            container.classList.toggle('part-management-card-gradient-active', gradient.enabled);
            container.classList.toggle('part-management-card-dark', useLightText);
            container.classList.toggle('pi-contrast-gradient', gradient.enabled && (startTone < .24) !== (endTone < .24));
            container.dataset.cardTextTone = useLightText ? 'light' : 'dark';
        }
        const colorInput = document.getElementById('part-management-card-color');
        const gradientInput = document.getElementById('part-management-card-gradient-color');
        const angleInput = document.getElementById('part-management-card-gradient-angle');
        const strengthInput = document.getElementById('part-management-card-gradient-strength');
        const strengthValue = document.getElementById('part-management-card-gradient-strength-value');
        const toggle = document.getElementById('part-management-card-gradient-toggle');
        if (colorInput) colorInput.value = safeColor;
        if (gradientInput) gradientInput.value = gradient.color;
        if (angleInput) angleInput.value = String(gradient.angle);
        if (strengthInput) strengthInput.value = String(gradient.strength);
        if (strengthValue) strengthValue.textContent = String(gradient.strength) + '%';
        if (toggle) {
            toggle.setAttribute('aria-pressed', gradient.enabled ? 'true' : 'false');
            toggle.closest('.part-management-card-color-control')?.classList.toggle('gradient-active', gradient.enabled);
        }
    }

    setPartManagementCardColor(color = '') {
        const safeColor = /^#[0-9a-f]{6}$/i.test(String(color || '')) ? String(color).toLowerCase() : '#ffffff';
        localStorage.setItem('part_management_card_color', safeColor);
        this.applyPartManagementCardColor(safeColor);
    }

    setPartManagementCardGradientColor(color = '') {
        const safeColor = /^#[0-9a-f]{6}$/i.test(String(color || '')) ? String(color).toLowerCase() : '#bfdbfe';
        localStorage.setItem('part_management_card_gradient_color', safeColor);
        this.applyPartManagementCardColor();
    }

    setPartManagementCardGradientAngle(angle = 135) {
        const safeAngle = [90, 135, 180, 225].includes(Number(angle)) ? Number(angle) : 135;
        localStorage.setItem('part_management_card_gradient_angle', String(safeAngle));
        this.applyPartManagementCardColor();
    }

    setPartManagementCardGradientStrength(strength = 100) {
        const safeStrength = Math.max(10, Math.min(100, Number(strength) || 100));
        localStorage.setItem('part_management_card_gradient_strength', String(safeStrength));
        this.applyPartManagementCardColor();
    }

    togglePartManagementCardGradient(force = null) {
        const current = this.getPartManagementCardGradientSettings().enabled;
        const enabled = typeof force === 'boolean' ? force : !current;
        localStorage.setItem('part_management_card_gradient_enabled', enabled ? '1' : '0');
        this.applyPartManagementCardColor();
    }

    resetPartManagementCardColor() {
        ['part_management_card_color', 'part_management_card_gradient_enabled', 'part_management_card_gradient_color', 'part_management_card_gradient_angle', 'part_management_card_gradient_strength'].forEach(key => localStorage.removeItem(key));
        this.applyPartManagementCardColor('#ffffff');
    }

    getPartsWithUsage(history, selectedMasters = null, partIndex = null) {
        const groups = new Map();
        for (const master of selectedMasters ?? store.activeData.partsMaster ?? []) {
            const model = master.model || '';
            groups.set(JSON.stringify([master.name, model]), { name: master.name, model, unit: master.unit || '個', master, records: [] });
        }
        if (selectedMasters?.length === 0) return [];
        partIndex ??= MaintenanceStore.indexPartCards(store.activeData.partsMaster || []);

        const identities = new Map();
        for (const record of history) {
            if (!Array.isArray(record.replacedParts)) continue;
            let date;
            for (const original of record.replacedParts) {
                if (!original) continue;
                const { name, model, master } = this.getPartUsageIdentity(original, identities, partIndex);
                const key = JSON.stringify([name, model]);
                let group = groups.get(key);
                if (!group && selectedMasters) continue;
                const part = this.getHistoryPartCostItem(original, partIndex);
                if (!group) {
                    group = { name, model, unit: part.unit || '個', master, records: [] };
                    groups.set(key, group);
                }
                date ??= this.normalizeHistoryImportDate(record.date);
                group.records.push({ date, count: part.count, price: part.price, unit: part.unit, ...(original.stockCondition === 'used' && { stockCondition: 'used' }) });
            }
        }
        return [...groups.values()];
    }

    getPartObservationRange(period = 'all', today = this.getLocalDateString()) {
        // Civil dates, including the first and last day. Never extrapolate from a future entry.
        const [year, month, day] = today.split('-').map(Number);
        const date = (m, d) => new Date(Date.UTC(year, m - 1, d)).toISOString().slice(0, 10);
        let start = '', end = today;
        switch (period) {
            case 'last_30_days':
            case 'prev_30_days': [start, end] = this.rolling30DayRange(period, today); break;
            case 'today': start = today; break;
            case 'yesterday': start = end = date(month, day - 1); break;
            case 'yesterday_today': start = date(month, day - 1); break;
            case 'this_month': start = date(month, 1); break;
            case 'last_month': start = date(month - 1, 1); end = date(month, 0); break;
            case 'last_this_month': start = date(month - 1, 1); break;
            case 'custom': start = this.getPeriodDateState('analysis').since; break;
            case 'custom_range': ({start, end} = this.getPeriodDateState('analysis')); break;
            default: {
                const fy = month < 4 ? year - 1 : year;
                const y = period === 'fiscal_year' ? fy : period === 'last_fiscal_year' ? fy - 1 : /^\d{4}$/.test(period) ? Number(period) : 0;
                if (y) { start = y + '-04-01'; end = (y + 1) + '-03-31'; }
            }
        }
        return { start: start || '', end: end && end < today ? end : today };
    }

    getPartConsumptionByUnit(part, partIndex, range = this.getPartObservationRange()) {
        const cardUnit = this.normalizeImportedPartUnit(part.unit);
        const groups = new Map();
        const groupFor = (unit, used = false) => {
            const key = JSON.stringify([unit, used]);
            if (!groups.has(key)) groups.set(key, { unit, used, future: 0, undated: 0, byDate: new Map(), price: null });
            return groups.get(key);
        };
        groupFor(cardUnit);
        for (const record of part.records) {
            const sourceUnit = this.normalizeImportedPartUnit(record.unit);
            const factor = MaintenanceStore.partUnitFactor(sourceUnit, cardUnit);
            const group = groupFor(factor === null ? sourceUnit : cardUnit, record.stockCondition === 'used');
            const count = record.count * (factor ?? 1);
            if (!(count > 0) || !Number.isFinite(count)) continue;
            if (!record.date || !MaintenanceStore.validOrderDay(record.date)) {
                group.undated = MaintenanceStore.addStockQuantities(group.undated, count);
                continue;
            }
            if (record.date > range.end) {
                group.future = MaintenanceStore.addStockQuantities(group.future, count);
                continue;
            }
            if (record.date < range.start) continue;
            if (group.price === null && record.price != null) group.price = record.price / (factor ?? 1);
            group.byDate.set(record.date, MaintenanceStore.addStockQuantities(group.byDate.get(record.date) || 0, count));
        }
        return [...groups.values()].map(({ unit, used, future, undated, byDate, price }) => {
            const dates = [...byDate.keys()].sort();
            const start = range.start || dates[0], end = range.end;
            const days = start && start <= end ? (Date.parse(end) - Date.parse(start)) / 86400000 + 1 : 0;
            const usedDays = dates.length;
            const quantity = [...byDate.values()].reduce((sum, count) => MaintenanceStore.addStockQuantities(sum, count), 0);
            const dailyRate = days >= 7 && usedDays >= 2 ? quantity / days : null;
            // Reliability measures the coverage of observations. Repeated rows on one date are one use day.
            const spread = usedDays ? (Date.parse(dates[usedDays - 1]) - Date.parse(dates[0])) / 86400000 : 0;
            const confidence = dailyRate === null ? '計測中'
                : days >= 90 && usedDays >= 6 && spread >= 60 ? '高'
                : days >= 30 && usedDays >= 3 && spread >= 14 ? '中' : '低';
            const result = { unit, totalUsed: quantity, future, undated, dailyRate, observation: { start, end, days, usedDays, quantity, confidence } };
            if (used) return { ...result, stockCondition: 'used', price: 0 };
            const standardPrice = this.getHistoryPartPrice({ name: part.name, model: part.model, unit }, partIndex).price;
            return { ...result, price: standardPrice ?? price };
        });
    }

    partStockOutlook(stock, usage, incoming, today = this.getLocalDateString()) {
        // The first usage bucket is always new stock in the card's management unit.
        const { unit, dailyRate: rate, stockCondition } = usage || {};
        if (!Number.isFinite(stock) || stock < 0 || stockCondition === 'used' || !Number.isFinite(rate) || rate <= 0) return null;
        const dates = new Map();
        let skipped = 0;
        for (const order of incoming || []) {
            const factor = MaintenanceStore.partUnitFactor(order.unit, unit);
            for (const { dueDate, quantity } of MaintenanceStore.partDeliveryPlan(order)) {
                if (factor == null || !dueDate || dueDate < today) { skipped++; continue; }
                dates.set(dueDate, (dates.get(dueDate) || 0) + quantity * factor);
            }
        }
        const days = stock / rate;
        let available = stock, risk = '', shortage = 0, runsOut = '';
        for (const date of [...dates.keys()].sort()) {
            const consumed = (Date.parse(date) - Date.parse(today)) / 86400000 * rate;
            if (consumed - available > 1e-9) {
                risk = date;
                shortage = consumed - available;
                runsOut = new Date(Date.parse(today) + Math.floor(available / rate + 1e-9) * 86400000).toISOString().slice(0, 10);
                break;
            }
            available += dates.get(date);
        }
        // A schedule can end before the week does. Only count confirmed,
        // compatible deliveries and keep the first pre-delivery gap separate.
        const coverage = available / rate;
        const week = coverage <= 7 + 1e-9;
        if (week && !risk) runsOut = new Date(Date.parse(today) + Math.floor(coverage + 1e-9) * 86400000).toISOString().slice(0,10);
        return { days, risk, skipped, unit, rate, scheduled: dates.size, shortage, runsOut, week, coverage };
    }

    getDashboardPartRisks(today = this.getLocalDateString(), scope = 'all') {
        const orders = store.getOpenPartOrders().filter(order => !order.detachedPart);
        const incoming = store.getOpenPartOrderIndex(orders);
        const retired = store.getRetiredPartFilter();
        const cards = store.activeData.partsMaster || [];
        const candidates = cards.filter(part => !retired(part.name, part.model));
        if (!candidates.length) return [];
        const partIndex = MaintenanceStore.indexPartCards(cards);
        const history = (store.activeData.history || []).filter(h => !h.isManualGuide && h.replacedParts?.length);
        const range = this.getPartObservationRange('all',today);
        const risks = [];
        for (const part of this.getPartsWithUsage(history,candidates,partIndex)) {
            const { master } = part;
            const stock = MaintenanceStore.partStockBalance(master);
            const [usage] = this.getPartConsumptionByUnit(part,partIndex,range);
            const orders = incoming(master);
            const outlook = this.partStockOutlook(stock,usage,orders,today);
            if (!outlook?.risk && !outlook?.week) continue;
            if (scope === 'week' && !outlook.week || scope === 'arrival' && !outlook.risk) continue;
            const suppliers = orders.filter(o => !outlook.risk || MaintenanceStore.partDeliveryPlan(o).some(d => d.dueDate === outlook.risk))
                .map(o => o.supplier).filter(Boolean);
            const state = outlook.risk ? '入荷前に不足' : !orders.length ? '未発注'
                : orders.some(o => MaintenanceStore.partDeliveryPlan(o).some(d => d.dueDate && d.dueDate < today)) ? '納期超過'
                : orders.some(o => MaintenanceStore.partDeliveryPlan(o).some(d => !d.dueDate)) ? '納期未定'
                : outlook.scheduled ? '入荷後も不足の見込み' : '注文の単位を確認';
            risks.push({ master, stock, ...outlook, state, supplier:[...new Set(suppliers)].join('、') || master.supplier || '',
                observation:usage.observation });
        }
        return risks.sort((a,b) => a.runsOut.localeCompare(b.runsOut) || a.risk.localeCompare(b.risk)
            || a.master.name.localeCompare(b.master.name,'ja'));
    }

    openDashboardPartRisks(scope = 'arrival') {
        const department = store.data.currentDepartmentId;
        const rows = this.getDashboardPartRisks(this.getLocalDateString(),scope);
        const weekly = scope === 'week';
        const fmt = value => value.toLocaleString('ja-JP',value < 0.01 ? {maximumSignificantDigits:2} : {maximumFractionDigits:2});
        this.openModal('part-shortfalls',weekly ? '7日以内の在庫切れ予測' : '入荷前の欠品予測',() => {
            const root = document.getElementById('modal-content');
            root.innerHTML = '<p class="stock-risk-scope">部署全体・本日までの累計で計算します。新品の初回使用日を含めて7日以上の記録があり、使用日が2日以上ある部品が対象です。分納は予定日の朝に入荷すると仮定し、中古・納期超過・予定日未定の分は補充に含めません。不足数は1個・1g単位で切り上げます。</p>';
            if (weekly) root.querySelector('.stock-risk-scope').textContent = '部署全体の新品の使用実績（7日以上・使用日が2日以上）から、あと7日以内に在庫がなくなる部品を推定します。中古・納期未定・納期超過は補充に含めません。入荷前に不足する部品も対象です。同じ部品はこの一覧に1回だけ表示します。';
            if (!rows.length) root.insertAdjacentHTML('beforeend','<p>現在、該当する部品はありません。</p>');
            for (const row of rows) {
                const {master,stock,unit,observation} = row;
                const needed = unit === '個' || unit === 'g' ? Math.ceil(row.shortage - 1e-9) : row.shortage;
                const label = [master.name,master.model].filter(Boolean).join('　');
                const explain = [row.supplier,master.shelf && '棚番 ' + master.shelf].filter(Boolean).join(' ／ ');
                const canOrder = row.state === '未発注';
                const item = document.createElement('article');
                item.className = 'stock-risk-item';
                item.innerHTML = `<div><b>${this.escapeHtml(label)}</b>
                    <small>${this.escapeHtml(explain)}</small></div>
                    <strong>${row.runsOut.replaceAll('-', '/')} 頃に欠品の見込み</strong>
                    <p>${weekly && !row.risk ? row.state + ' ／ ' + (row.coverage < 1 ? (row.coverage === 0 ? '在庫なし' : '残り1日未満') : '残り約' + fmt(row.coverage) + '日')
                        : `${row.risk.replaceAll('-', '/')} の入荷前に約${fmt(needed)}${this.escapeHtml(unit)}不足`}</p>
                    <small>新品 ${stock.toLocaleString('ja-JP',{maximumFractionDigits:10})}${this.escapeHtml(unit)} ／ 1日あたり約${fmt(row.rate)}${this.escapeHtml(unit)}
                        （${observation.days}日間で${observation.usedDays}日使用）</small>
                    <div><button type="button" class="secondary-btn">部品を確認</button>
                    <button type="button" class="primary-btn">${canOrder ? '発注を記録' : '入荷予定を確認'}</button></div>`;
                const open = action => {
                    if (department !== store.data.currentDepartmentId || !item.isConnected || document.getElementById('modal-container')?.dataset.modalType !== 'part-shortfalls') return;
                    if (!this.getDashboardPartRisks(this.getLocalDateString(),scope).some(r => r.master === master && r.risk === row.risk
                        && r.state === row.state && r.stock === stock && r.rate === row.rate && r.coverage === row.coverage)) {
                        this.showToast('在庫または注文が変わりました。更新した予測を確認してください。','warning');
                        return this.openDashboardPartRisks(scope);
                    }
                    this.closeModal();
                    action();
                };
                item.querySelector('.secondary-btn').onclick = () => open(() => this.openPartMasterModal(master.name, master.model || ''));
                item.querySelector('.primary-btn').onclick = () => open(() => canOrder
                    ? this.openPartOrderDialog(master, 'place', null, department)
                    : this.openPartOrderers({
                    bySupplier:true, schedule:true, initialSearch:label, onChange:() => this.renderDashboard()
                }));
                root.append(item);
            }
            root.parentElement.querySelector('.modal-footer').innerHTML = '<button type="button" class="secondary-btn" onclick="app.closeModal()">閉じる</button>';
        });
    }

    partStockOutlookHtml(stock, usage, incoming, today) {
        const forecast = this.partStockOutlook(stock, usage, incoming, today);
        if (!forecast) {
            if (!Number.isFinite(stock) || stock < 0) return '';
            return '<small class="pi-stock-coverage pending">新品の残り日数は計測中（7日以上・使用2日以上で推定）</small>';
        }
        const { days, risk, skipped, unit, rate, scheduled } = forecast;
        const duration = days === 0 ? '0日' : days < 1 ? '1日未満' : '約' + Math.floor(days).toLocaleString('ja-JP') + '日';
        const warning = risk ? `<strong><i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> ${this.escapeHtml(risk.replaceAll('-', '/'))} の入荷前に不足の見込み</strong>` : '';
        const daily = rate.toLocaleString('ja-JP',{maximumSignificantDigits:3});
        return `<details class="pi-stock-coverage${risk ? ' at-risk' : ''}">
            <summary>新品はあと${duration} ${warning}</summary>
            <p>新品の現在庫 ÷ 表示条件での消費量（1日あたり約${daily}${this.escapeHtml(unit)}）。中古・入荷予定は残り日数に含めません。</p>
            ${scheduled ? '<p>不足の判定には、本日以降の分納を各予定日の初めに受け取ると仮定しています。在庫は入荷処理まで増えません。</p>' : ''}
            ${skipped ? `<p>納期超過・予定日未定・単位不一致の計${skipped}件は補充に含めていません。</p>` : ''}
        </details>`;
    }

    getPartEstimateHtml(usage) {
        const entries = usage.filter(entry => entry.totalUsed > 0);
        if (!entries.length) return '';
        const label = entry => (usage.length > 1 ? (entry.stockCondition === 'used' ? '中古 ' : '新品 ') + this.escapeHtml(entry.unit) + '　' : '');
        const badges = entries.map(entry => {
            const { confidence } = entry.observation;
            return `<b data-level="${confidence}">${label(entry)}${confidence === '計測中' ? confidence : '信頼度 ' + confidence}</b>`;
        });
        const lines = entries.map(entry => {
            const { start, end, days, usedDays, quantity } = entry.observation;
            const span = days ? this.escapeHtml(start + ' 〜 ' + end) + '（' + days + '日間）' : '対象日なし';
            return `<p>${label(entry)}${span}<br>使用 ${usedDays}日・計 ${quantity.toLocaleString('ja-JP', {maximumFractionDigits:3})}${this.escapeHtml(entry.unit)}</p>`;
        });
        return `<details class="pi-estimate"><summary>${badges.join(' ')} 算出根拠</summary>
            ${lines.join('')}
            <p>期間内の使用数 ÷ 経過日数 × 365日。累計では最初の使用日から数え、今日より先の記録は除きます。</p>
            <p>7日間以上かつ使用が2日以上で推定を開始します。信頼度は記録の多さと使用日の広がりの目安です。</p>
            <p>中は集計30日以上・使用3日以上・初回から最終使用まで14日以上。高は集計90日以上・使用6日以上・初回から最終使用まで60日以上。その他は低です。</p>
        </details>`;
    }

    getPartConsumptionPaceHtml(usage) {
        const split = usage.some(part => part.stockCondition === 'used');
        return usage.map(({ dailyRate, totalUsed, unit, stockCondition }) => {
            const prefix = split ? (stockCondition === 'used' ? '中古 ' : '未使用 ') : '';
            const label = this.escapeHtml(unit);
            if (dailyRate === null) {
                const status = totalUsed > 0 ? '計測中' : '記録なし';
                return usage.length > 1 ? `${prefix}${label}　${status}` : status;
            }
            const quantity = unit === 'g' ? 1000 : 1;
            return `${prefix}約 ${(quantity / dailyRate).toFixed(1)} 日 / ${quantity}${label}`;
        }).join('<br>');
    }

    findPartCards(value) {
        // Only share a query with the header in its explicit "this view" mode.
        // A lookup on the parts page must not change the all-workspace search.
        if (document.getElementById('search-scope')?.value === 'view') {
            const input = document.getElementById('global-search');
            input.value = value;
            input.dispatchEvent(new Event('input', { bubbles: true }));
        } else {
            this.renderAnalysis(value);
        }
    }

    filterPartCards(state) {
        this.partQuickState = state;
        this.renderAnalysis();
        this.refreshSearchConditionSummary?.();
    }

    clearPartsFinder() {
        this.partQuickState = 'all';
        const input = document.getElementById('parts-find');
        input.value = '';
        this.findPartCards('');
        input.focus();
    }

    partCardQuery(searchQuery) {
        const view = document.getElementById('search-scope')?.value === 'view';
        const shared = document.getElementById('global-search')?.value || '';
        const input = document.getElementById('parts-find');
        if (!input) return searchQuery ?? (view ? shared : '');
        const department = store.data.currentDepartmentId;
        if (this._partSearchDepartment !== department) {
            this._partSearchDepartment = department;
            this.partQuickState = 'all';
            input.value = '';
        }
        if (view) {
            if (input.value !== shared) input.value = shared;
        } else if (input.dataset.scope === 'view') input.value = '';
        input.dataset.scope = view ? 'view' : 'all';
        return searchQuery ?? input.value;
    }

    filterPartsByState(matches, openOrders, retired) {
        const counts = { all: matches.length, need: 0, pending: 0 };
        const state = ['need', 'pending'].includes(this.partQuickState) ? this.partQuickState : 'all';
        // These are temporary groups from getPartsWithUsage, not stored master records.
        const parts = matches.filter(part => {
            part.pending = part.master ? openOrders(part.master) : [];
            part.required = part.master ? store.partOrderForecast(part.master, part.pending, retired)?.required || 0 : 0;
            if (part.required) counts.need++;
            if (part.pending.length) counts.pending++;
            return state === 'all' || (state === 'need' ? part.required > 0 : part.pending.length > 0);
        });
        const finder = document.getElementById('parts-finder');
        if (finder) {
            for (const button of finder.querySelectorAll('[data-parts-state]')) {
                const key = button.dataset.partsState;
                button.setAttribute('aria-pressed', String(state === key));
                button.querySelector('b').textContent = counts[key].toLocaleString('ja-JP');
            }
            document.getElementById('parts-find-clear').hidden = !document.getElementById('parts-find').value && state === 'all';
        }
        return parts;
    }

    renderAnalysis(searchQuery) {
        const container = document.getElementById('analysis-container');
        if (!container) return;
        this.updateAnalysisControls();
        const previousChart = container.querySelector('#cost-ranking-chart');
        if (previousChart) Chart.getChart(previousChart)?.destroy();
        this.applyPartManagementCardColor();
        this.syncLaborRateInputs?.(this.laborRate);

        const query = this.partCardQuery(searchQuery);
        const searchTerms = MaintenanceStore.normalizePartText(query).split(/\s+/).filter(Boolean);
        const count = document.getElementById('analysis-part-search-count');
        const state = this.partQuickState || 'all';
        count.hidden = (!searchTerms.length && state === 'all') || this.analysisMode === 'machines';

        const pFilter = document.getElementById('analysis-filter-period');
        const period = pFilter?.value || 'this_month';
        const lineFilter = document.getElementById('analysis-filter-line')?.value || 'all';
        this.updateViewSubtitle('view-analysis', period);
        this.renderCommonFilterBadgeSlot?.('analysis');

        let history = store.getHistory({}).filter(h => !h.isManualGuide);
        history = this.filterHistoryByPeriod(history, period, this.analysisMode === 'machines' ? 'analysis' : 'partUsage');
        history = this.filterHistoryRecordsByLine(history, lineFilter);

        if (this.analysisMode === 'machines') {
            // Apply Periodic/Sudden filter
            if (this.costFilter === 'periodic') {
                history = history.filter(h => this.isPlannedHistory(h));
            } else if (this.costFilter === 'sudden') {
                history = history.filter(h => !this.isPlannedHistory(h));
            }
            this.renderMachineCostAnalysis(history);
            return;
        }

        const numberFormat = new Intl.NumberFormat('ja-JP', { maximumSignificantDigits: 15 });

        container.innerHTML = '';
        const retired = store.getRetiredPartFilter();
        const partIndex = MaintenanceStore.indexPartCards(store.activeData.partsMaster || []);
        const activeParts = this.getPartsWithUsage(history, null, partIndex).filter(part => !retired(part.name, part.model));
        const openOrders = store.getOpenPartOrderIndex();
        const contactsById = this.getPartSupplierIndex();
        const matches = searchTerms.length ? activeParts.filter(part => MaintenanceStore.matchPartSearchFields(
            part, searchTerms, contactsById.link(part.master).search)) : activeParts;
        const parts = this.filterPartsByState(matches, openOrders, retired);
        count.textContent = count.hidden ? '' : `検索結果 ${parts.length}件 / 全${activeParts.length}件`;
        if (!parts.length) {
            const empty = document.createElement('div');
            empty.className = 'pi-list-empty';
            if (searchTerms.length || state !== 'all') {
                const message = searchTerms.length ? '条件に一致する部品はありません。'
                    : state === 'need' ? '発注が必要な部品はありません。' : '入荷待ちの部品はありません。';
                if (searchTerms.length && state !== 'all' && matches.length) {
                    const label = state === 'need' ? '要発注' : '入荷待ち';
                    empty.innerHTML = '<strong>「' + label + '」の中には見つかりません。ほかの部品に' + matches.length + '件一致します。</strong>'
                        + '<button type="button" class="secondary-btn">検索語を残して「すべて」で見る</button>';
                    empty.querySelector('button').onclick = () => {
                        this.filterPartCards('all');
                        document.getElementById('parts-find').focus();
                    };
                } else {
                    empty.innerHTML = '<strong>' + message + '</strong><button type="button" class="secondary-btn" onclick="app.clearPartsFinder()">絞り込みを解除</button>';
                }
            } else {
                empty.innerHTML = `<i class="fa-solid fa-box-open" aria-hidden="true"></i>
                    <strong>まだ表示する部品がありません</strong>
                    <p>まずは部品名と型番を登録しましょう。手元に一覧表があれば、Excelからまとめて登録できます。</p>
                    <div><button type="button" class="primary-btn" onclick="app.openPartMasterModal('', '')">部品を登録する</button>
                    <button type="button" class="secondary-btn" onclick="app.openPartsCatalogImport()">Excelから取り込む</button></div>`;
            }
            container.append(empty);
            return;
        }

        const aliasCounts = new Map();
        if (parts.some(part => part.master?.seeds?.length)) {
            for (const record of history) {
                if (!Array.isArray(record.replacedParts)) continue;
                const usedKeys = new Set();
                for (const part of record.replacedParts) {
                    if (part?.name) usedKeys.add(MaintenanceStore.partIdentityKey(part.name, part.model));
                }
                for (const key of usedKeys) aliasCounts.set(key, (aliasCounts.get(key) || 0) + 1);
            }
        }

        const forecastDate = this.getLocalDateString();
        const observationRange = this.getPartObservationRange(period,forecastDate);
        const stockTag = (state, icon, label) =>
            `<b class="pi-stock-tag" data-state="${state}"><i class="fa-solid fa-${icon}" aria-hidden="true"></i>${label}</b>`;
        parts
            .sort((a, b) => b.records.length - a.records.length)
            .forEach(part => {
            const master = part.master;
            const aliases = Array.isArray(master?.seeds) ? master.seeds.filter(seed => seed?.name) : [];
            const card = document.createElement('div');
            card.className = 'card pi-part-card' + (searchTerms.length ? ' search-match' : '');
            
            const usage = this.getPartConsumptionByUnit(part, partIndex, observationRange);
            const { price, unit: displayUnit } = usage[0];
            const supplier = master?.supplier || '-';
            const shelf = master?.shelf || '';
            const aliasChips = this.getPartMasterAliasChipsHtml(aliases, aliasCounts);

            let priceDisplay = '価格未設定';
            if (String(master?.priceRaw || '').includes('/') && price !== null) {
                const [amount, weightKg] = master.priceRaw.split('/');
                priceDisplay = `¥${numberFormat.format(price)} / ${this.escapeHtml(displayUnit)} （${this.escapeHtml(weightKg)}kg分 ¥${numberFormat.format(Number(amount))}）`;
            } else if (price !== null) {
                if (displayUnit === '個') {
                    priceDisplay = `¥${numberFormat.format(price)}`;
                } else {
                    priceDisplay = `¥${numberFormat.format(price)} <span style="font-size:0.7rem; font-weight:400; color:var(--text-light);">(1${this.escapeHtml(displayUnit)}の値段)</span>`;
                }
            }

            const split = usage.some(part => part.stockCondition === 'used');
            const perUnit = format => usage.map(item => (split ? item.stockCondition === 'used' ? '中古 ' : '未使用 ' : '') + format(item)).join('<br>');
            const labelUnit = (unit, text) => usage.length > 1 ? `${this.escapeHtml(unit)}　${text}` : text;
            const totalUsed = perUnit(({ totalUsed, unit }) =>
                `${numberFormat.format(totalUsed)} <span style="font-size:0.7rem">${this.escapeHtml(unit)}</span>`);
            const excludedUsage = usage.flatMap(entry => {
                const kind = split ? (entry.stockCondition === 'used' ? '中古 ' : '新品 ') : '';
                const value = n => kind + numberFormat.format(n) + this.escapeHtml(entry.unit);
                return [entry.future && '未来日 ' + value(entry.future), entry.undated && '日付要確認 ' + value(entry.undated)].filter(Boolean);
            });
            const paceDisplay = this.getPartConsumptionPaceHtml(usage);
            const yearlyEst = perUnit(({ dailyRate, unit }) => dailyRate === null ? labelUnit(unit, '計測中...')
                : `${(dailyRate * 365).toLocaleString('ja-JP', { maximumFractionDigits: 3 })} ${this.escapeHtml(unit)}`);
            const yearlyCost = perUnit(({ dailyRate, unit, price, stockCondition }) => stockCondition === 'used' ? '¥0' : labelUnit(unit, dailyRate === null || price === null
                ? '-' : `¥${Math.round(dailyRate * 365 * price).toLocaleString('ja-JP')}`));

            const stock = MaintenanceStore.partStockBalance(master);
            const usedStock = MaintenanceStore.partStockBalance(master, 'used');
            const minStock = MaintenanceStore.inventoryNumber(master?.minStock ?? 0, true);
            const reorderReplacement = store.partReorderReplacement(master, retired);
            const incoming = part.pending;
            const needsMore = incoming.length && part.required;

            const tone = !master ? 'unregistered' : stock == null || stock < 0 ? 'check'
                : part.required ? 'need' : incoming.length ? 'pending' : 'normal';
            // Replenishment and outstanding shipments are independent. A part can match both filters.
            const badges = [];
            if (!master) badges.push(stockTag('history', 'clock-rotate-left', '履歴のみ'));
            else if (tone === 'check') badges.push(stockTag('check', 'circle-exclamation', '在庫を確認'));
            else if (tone === 'normal') badges.push(stock > 0
                ? stockTag('normal', 'circle-check', '在庫あり') : stockTag('empty', 'box-open', '新品なし'));
            if (part.required) badges.push(stockTag('need', 'triangle-exclamation', needsMore ? '追加発注が必要' : '要発注'));
            if (incoming.length) badges.push(incoming.some(order => order.received > 0)
                ? stockTag('partial', 'circle-half-stroke', '一部入荷') : stockTag('pending', 'truck', '入荷待ち'));
            const escapedName = this.escapeHtml(part.name);
            const escapedModel = this.escapeHtml(part.model);
            const numberWithUnit = value => value === null ? '要確認'
                : numberFormat.format(value) + ' <span>' + this.escapeHtml(displayUnit) + '</span>';
            card.dataset.stockState = tone;
            card.innerHTML = `
                <div class="pi-part-top">
                    <div class="img-box">
                        ${master?.photo ? `<img loading="lazy" decoding="async" src="${this.escapeHtml(master.photo)}" alt="">` : `<button type="button" class="machine-photo-placeholder part" data-photo-name="${escapedName}" data-photo-model="${escapedModel}" data-photo-unit="${this.escapeHtml(displayUnit)}" onclick="app.openPartPhotoChoice(this.dataset.photoName, this.dataset.photoModel, event, this.dataset.photoUnit)" title="画像を選択" aria-label="${escapedName}の写真を追加"><i class="fa-solid fa-camera" aria-hidden="true"></i></button>`}
                    </div>
                    <div class="pi-part-identity">
                        <h4 title="${escapedName}">${this.highlightText(escapedName, query)}</h4>
                        <p>${this.highlightText(escapedModel, query) || '型番なし'}</p>
                    </div>
                    <button class="pi-card-edit" type="button" data-part-name="${escapedName}" data-part-model="${escapedModel}" onclick="app.openPartMasterModal(this.dataset.partName, this.dataset.partModel)" title="マスター情報を編集" aria-label="${escapedName} ${escapedModel} の${master ? '部品情報を編集' : '部品を登録'}"><i class="fa-solid fa-pen-to-square" aria-hidden="true"></i> ${master ? '編集' : '登録'}</button>
                </div>
                <div class="pi-card-locator">
                    <span><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${shelf ? '棚番 ' + this.escapeHtml(shelf) : '棚番未設定'}</span>
                    <div class="pi-card-status">${badges.join('')}</div>
                </div>
                ${master ? `<div class="pi-card-stock">
                    <div>
                        <div>新品</div>
                        <strong>${numberWithUnit(stock)}</strong>
                    </div>
                    <div><div>中古</div><strong>${numberWithUnit(usedStock)}</strong></div>
                    ${reorderReplacement ? '<small>発注の目安は新型番で管理</small>'
                        : minStock > 0 ? `<small><span>発注の目安 ${numberWithUnit(minStock)}以下</span> <span>補充目標 ${numberWithUnit(MaintenanceStore.partReorderTarget(master))}</span></small>` : ''}
                </div>` : '<p class="pi-part-history-only">使用履歴から表示しています。部品を登録すると在庫を管理できます。</p>'}
                ${master ? this.partStockOutlookHtml(stock,usage[0],incoming,forecastDate) : ''}
                ${master?.replacedBy ? `<small>代替品　${this.escapeHtml(master.replacedBy.name)} [${this.escapeHtml(master.replacedBy.model)}]</small>` : ''}
                <div class="pi-part-operations"></div>
                <dl class="pi-part-info">
                    <dt>仕入先</dt><dd>${this.escapeHtml(supplier)}</dd>
                    <dt>単価</dt><dd>${priceDisplay}</dd>
                    ${master?.manufacturer ? `<dt>メーカー</dt><dd>${this.escapeHtml(master.manufacturer)}</dd>` : ''}
                    ${master?.useLocation ? `<dt>使用箇所</dt><dd>${this.escapeHtml(master.useLocation)}</dd>` : ''}
                </dl>
                ${aliasChips}
                ${master?.remarks ? `<p class="pi-part-remarks">${this.escapeHtml(master.remarks)}</p>` : ''}
                <div class="pi-part-metrics">
                    <div><div>合計使用数 / 消費ペース</div><div>${totalUsed}</div><div>( ${paceDisplay} )</div></div>
                    <div><div>年間推定消費量</div><div>${yearlyEst}</div></div>
                    <div><div>年間推定コスト</div><div>${yearlyCost}</div></div>
                </div>
                ${excludedUsage.length ? `<p class="pi-excluded-usage">使用実績・消費予測の対象外　${excludedUsage.join(' ／ ')}</p>` : ''}
                ${this.getPartEstimateHtml(usage)}
                <div class="pi-card-bottom">
                    <button type="button" class="pi-archive" data-part-name="${escapedName}" data-part-model="${escapedModel}" onclick="app.archivePart(this.dataset.partName, this.dataset.partModel)" title="アーカイブへ送る" aria-label="${escapedName} ${escapedModel} を一覧から外す（アーカイブ）"><i class="fa-solid fa-box-archive" aria-hidden="true"></i> 一覧から外す</button>
                </div>
            `;
            const link = contactsById.link(master);
            if (link.contact || link.mismatch) this.appendPartSupplierDetails(card.querySelector('.pi-card-bottom'), link, master);
            if (master) this.appendPartOrderAction(card.querySelector('.pi-part-operations'), master, incoming);
            container.appendChild(card);
        });
    }

    getPartMasterAliasChipsHtml(seeds, counts) {
        if (!seeds.length) return '';
        const aliases = [];
        const seen = new Set();
        seeds.forEach(seed => {
            const name = String(seed.name || '').trim();
            const model = String(seed.model || '').trim();
            if (!name) return;
            const key = MaintenanceStore.partIdentityKey(name, model);
            if (seen.has(key)) return;
            seen.add(key);
            const label = `${name}${model ? ` [${model}]` : ''}`.trim();
            aliases.push({ label, count: counts.get(key) || 0 });
        });
        if (!aliases.length) return '';
        const visible = aliases.slice(0, 4);
        const more = aliases.length - visible.length;
        const title = aliases.map(alias => `${alias.label}: ${alias.count}件`).join(' / ');
        return `
            <div class="part-master-alias-strip" title="${this.escapeHtml(title)}">
                <span class="part-master-alias-head"><i class="fa-solid fa-code-merge"></i> 吸収済み</span>
                ${visible.map(alias => `
                    <span class="part-master-alias-chip">
                        ${this.escapeHtml(alias.label)}
                        <b>${alias.count}件</b>
                    </span>
                `).join('')}
                ${more > 0 ? `<span class="part-master-alias-more">+${more}</span>` : ''}
            </div>
        `;
    }

    getTodayActionSummary(now = new Date(), wholeDepartment = false) {
        const todayStr = this.getLocalDateString(now);
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        const throughDate = this.getLocalDateString(yesterday);
        const todos = store.activeData.localTodos || [];
        const pending = todos.filter(todo => this.isPendingKanbanTodo(todo));
        const pendingRequests = pending.filter(todo => todo.isRequest);
        const overdueRegular = pending.filter(todo => !todo.isRequest && this.getKanbanDeadlineStatus(todo, now) === 'overdue')
            .sort((a, b) => this.getKanbanDeadline(a).overdueAt - this.getKanbanDeadline(b).overdueAt
                || this.compareKanbanTodosForBoard(a, b));
        const todayRegular = pending.filter(todo => !todo.isRequest && this.getKanbanDeadlineStatus(todo, now) === 'today')
            .sort((a, b) => this.getKanbanDeadline(a).overdueAt - this.getKanbanDeadline(b).overdueAt
                || this.compareKanbanTodosForBoard(a, b));
        // A purchase has a purchaser but no maintenance line or assignee. Keep these department-wide.
        const arrivals = this.getCalendarDeliveries?.(todayStr) || [];
        const overdueTodos = [], todayTodos = [], undatedTodos = [];
        const deadlines = pendingRequests.map(todo => ({ todo, ...this.getKanbanDeadline(todo) }));
        deadlines.sort((a, b) => (a.date ? a.overdueAt : Infinity) - (b.date ? b.overdueAt : Infinity)
            || this.compareKanbanTodosForBoard(a.todo, b.todo));
        for (const { todo, date, overdueAt } of deadlines) {
            if (!date) undatedTodos.push(todo);
            else if (overdueAt <= now.getTime()) overdueTodos.push(todo);
            else if (date === todayStr) todayTodos.push(todo);
        }
        const cache = this.buildCalendarRenderCache();
        const todayTasks = this.getScheduledTasksForDate(todayStr, cache);
        const overdueTasks = [];
        for (const task of this.getVisibleCalendarTasks()) {
            for (const date of this.getUnfinishedTaskDatesThrough(task, throughDate, undefined, cache)) {
                overdueTasks.push({ task, date });
            }
        }
        overdueTasks.sort((a, b) => a.date.localeCompare(b.date));
        const shiftTarget = this.getCurrentShiftNotebookTarget(now);
        const importantRows = this.getDashboardImportantRows(todayStr, shiftTarget, true);
        const summary = { todayStr, shiftTarget, pending, pendingRequests, todayRegular, arrivals, overdueRegular, overdueTodos, todayTodos, undatedTodos, todayTasks, overdueTasks, importantRows };
        return wholeDepartment ? summary : this.filterTodayPanel(summary);
    }

    // The worker and line dropdowns belong to 今日やること. A narrow or hidden
    // panel must not suppress a department-wide alert or its deadline timer.
    filterTodayPanel(summary) {
        const filters = this.getTodayWorkspaceFilters?.();
        if (!filters || (filters.line === 'all' && filters.worker === 'all')) return summary;
        const included = new Map();
        const matches = item => {
            if (!included.has(item)) included.set(item, this.matchesTodayWorkspaceFilter(item));
            return included.get(item);
        };
        const result = { ...summary };
        for (const key of ['pending', 'pendingRequests', 'todayRegular', 'overdueRegular', 'overdueTodos', 'todayTodos', 'undatedTodos', 'todayTasks']) {
            result[key] = summary[key].filter(matches);
        }
        result.overdueTasks = summary.overdueTasks.filter(item => matches(item.task));
        result.importantRows = this.getDashboardImportantRows(summary.todayStr, summary.shiftTarget);
        return result;
    }

    getDashboardImportantRows(todayStr, shiftTarget, wholeDepartment = false) {
        const importantRows = [];
        const collectDay = (dateStr, shifts, sharedShift) => {
            const day = store.activeData.shiftNotebooks?.[dateStr];
            if (!day) return;
            const shared = Array.isArray(day.sharedRows) ? day.sharedRows : [];
            const notebooks = shifts.map(shift => ({ shift, ...this.getShiftNotebookRowsAndMembers(day[shift]) }));
            const addRows = (rows, members, shift, label, offset) => rows.forEach((row, index) => {
                if (row?.important && (wholeDepartment || this.matchesTodayWorkspaceFilter(row, members))) {
                    importantRows.push({ dateStr, shift, label, row, index: offset + index });
                }
            });
            // The editor puts shared rows first, then the rows for the selected shift.
            addRows(shared, notebooks.flatMap(book => book.members), sharedShift, '共通', 0);
            for (const { shift, rows, members } of notebooks) {
                addRows(rows, members, shift, this.getShiftNotebookLabel(shift).name, shared.length);
            }
        };
        if (shiftTarget.dateStr !== todayStr) collectDay(shiftTarget.dateStr, ['night'], 'night');
        collectDay(todayStr, ['early', 'late', 'night'], shiftTarget.dateStr === todayStr ? shiftTarget.shift : 'early');
        return importantRows;
    }

    getDashboardCardLabels() {
        return {
            today: '今日やること',
            memo: '今日のメモ',
            alerts: '重要アラート',
            flow: '業務の流れ',
            recent: '直近の活動',
            time: 'メンテ時間',
            chart: '時間内訳',
            stock: '部品在庫',
            counter: 'ドカ停ゼロ',
            worst: 'ドカ停ワースト'
        };
    }

    getDashboardHiddenCards() {
        const defaults = this.getDashboardCardDefaultOrder();
        try {
            const saved = JSON.parse(localStorage.getItem(this.backupStatusKey('dashboard_hidden_cards')) || '[]');
            return Array.isArray(saved) ? saved.filter(key => defaults.includes(key)) : [];
        } catch {
            return [];
        }
    }

    saveDashboardHiddenCards(hidden) {
        const defaults = this.getDashboardCardDefaultOrder();
        const clean = [...new Set(hidden || [])].filter(key => defaults.includes(key));
        localStorage.setItem(this.backupStatusKey('dashboard_hidden_cards'), JSON.stringify(clean));
    }

    getDashboardHiddenRestoreState() {
        try {
            return JSON.parse(localStorage.getItem(this.backupStatusKey('dashboard_hidden_card_restore_state')) || '{}') || {};
        } catch {
            return {};
        }
    }

    saveDashboardHiddenRestoreState(state) {
        localStorage.setItem(this.backupStatusKey('dashboard_hidden_card_restore_state'), JSON.stringify(state || {}));
    }

    rememberDashboardHiddenCardState(key) {
        if (!key) return;
        const state = this.getDashboardHiddenRestoreState();
        state[key] = {
            order: this.getDashboardCardOrder(),
            size: this.getDashboardCardSizes()[key],
            height: this.getDashboardCardHeights()[key],
            layout: this.getDashboardCardLayout()[key] || null
        };
        this.saveDashboardHiddenRestoreState(state);
    }

    restoreDashboardHiddenCardState(key) {
        const state = this.getDashboardHiddenRestoreState();
        const saved = state[key];
        if (!saved) return;
        if (Array.isArray(saved.order)) {
            localStorage.setItem(this.backupStatusKey('dashboard_card_order'), JSON.stringify(saved.order));
        }
        if (saved.size) {
            const sizes = this.getDashboardCardSizes();
            sizes[key] = saved.size;
            localStorage.setItem(this.backupStatusKey('dashboard_card_sizes'), JSON.stringify(sizes));
        }
        if (saved.height) {
            const heights = this.getDashboardCardHeights();
            heights[key] = saved.height;
            localStorage.setItem(this.backupStatusKey('dashboard_card_heights'), JSON.stringify(heights));
        }
        const layout = this.getDashboardCardLayout();
        if (saved.layout) {
            layout[key] = saved.layout;
        } else {
            delete layout[key];
        }
        this.saveDashboardCardLayout(layout);
        delete state[key];
        this.saveDashboardHiddenRestoreState(state);
    }

    hideDashboardCard(key) {
        if (!key) return;
        this.rememberDashboardHiddenCardState(key);
        const hidden = this.getDashboardHiddenCards();
        if (!hidden.includes(key)) hidden.push(key);
        this.saveDashboardHiddenCards(hidden);
        this.renderDashboard();
        this.showToast?.('カードを収納しました');
    }

    restoreDashboardCard(key) {
        if (!key) return;
        this.restoreDashboardHiddenCardState(key);
        this.saveDashboardHiddenCards(this.getDashboardHiddenCards().filter(item => item !== key));
        this.renderDashboard();
        this.showToast?.('カードを戻しました');
    }

    restoreAllDashboardCards() {
        const hidden = this.getDashboardHiddenCards();
        hidden.forEach(key => this.restoreDashboardHiddenCardState(key));
        this.saveDashboardHiddenCards([]);
        this.renderDashboard();
        this.showToast?.('収納中カードをすべて戻しました');
    }

    moveDashboardHiddenCard(key, direction) {
        const hidden = this.getDashboardHiddenCards();
        const index = hidden.indexOf(key);
        if (index < 0) return;
        const nextIndex = Math.max(0, Math.min(hidden.length - 1, index + direction));
        if (nextIndex === index) return;
        [hidden[index], hidden[nextIndex]] = [hidden[nextIndex], hidden[index]];
        this.saveDashboardHiddenCards(hidden);
        this.renderDashboard();
    }

    getDashboardHiddenShelfHtml() {
        const hidden = this.getDashboardHiddenCards();
        if (!hidden.length) return '';
        const labels = this.getDashboardCardLabels();
        return `
            <div class="dashboard-hidden-shelf">
                <div><i class="fa-solid fa-box-archive"></i> 収納中</div>
                <div class="dashboard-hidden-list">
                    <button type="button" class="restore-all" onclick="app.restoreAllDashboardCards()" title="収納中カードをすべて戻す">
                        <i class="fa-solid fa-rotate-left"></i>すべて戻す
                    </button>
                    ${hidden.map((key, index) => `
                        <span class="dashboard-hidden-item">
                            <button type="button" class="mini" onclick="app.moveDashboardHiddenCard('${this.escapeJs(key)}', -1)" ${index === 0 ? 'disabled' : ''} title="左へ移動">
                                <i class="fa-solid fa-chevron-left"></i>
                            </button>
                            <button type="button" onclick="app.restoreDashboardCard('${this.escapeJs(key)}')" title="カードを戻す">
                                <i class="fa-solid fa-arrow-rotate-left"></i>${this.escapeHtml(labels[key] || key)}
                            </button>
                            <button type="button" class="mini" onclick="app.moveDashboardHiddenCard('${this.escapeJs(key)}', 1)" ${index === hidden.length - 1 ? 'disabled' : ''} title="右へ移動">
                                <i class="fa-solid fa-chevron-right"></i>
                            </button>
                        </span>
                    `).join('')}
                </div>
            </div>
        `;
    }

    applyDashboardHiddenCards(container) {
        const hidden = this.getDashboardHiddenCards();
        hidden.forEach(key => {
            container.querySelector(`[data-dashboard-card="${CSS.escape(key)}"]`)?.remove();
        });
    }

    getDashboardMemoDates() {
        const saved = Object.entries(store.activeData.memos || {})
            .filter(([, memo]) => String(memo || '').trim())
            .map(([date]) => date);
        return [...new Set([...saved, ...this.getDashboardMemoDrafts().keys()])].sort();
    }

    getDashboardMemoTargetDate(todayStr) {
        const drafts = this.getDashboardMemoDrafts();
        const selected = drafts.recoveredDate || this.dashboardMemoDate || todayStr;
        delete drafts.recoveredDate;
        const memos = store.activeData.memos || {};
        if (selected === todayStr || memos[selected] || this.getDashboardMemoDrafts().has(selected)) return selected;
        return todayStr;
    }

    getNeighborMemoDate(currentDate, direction, todayStr) {
        const dates = [...new Set([...this.getDashboardMemoDates(), todayStr])].sort();
        const candidates = direction < 0
            ? dates.filter(date => date < currentDate)
            : dates.filter(date => date > currentDate);
        if (!candidates.length) return currentDate;
        return direction < 0 ? candidates[candidates.length - 1] : candidates[0];
    }

    moveDashboardMemo(direction) {
        const todayStr = this.formatLocalDate ? this.formatLocalDate(new Date()) : this.getTodayDateString();
        const currentDate = this.getDashboardMemoTargetDate(todayStr);
        this.dashboardMemoDate = this.getNeighborMemoDate(currentDate, direction, todayStr);
        this.renderDashboard();
    }

    showTodayDashboardMemo() {
        this.dashboardMemoDate = this.formatLocalDate ? this.formatLocalDate(new Date()) : this.getTodayDateString();
        this.renderDashboard();
    }

    openDashboardMemoDateInCalendar(dateStr) {
        const [year, month, day] = String(dateStr || '').split('-').map(Number);
        if (!year || !month || !day) return;
        this.currentDate = new Date(year, month - 1, day);
        this.switchView('calendar', { force: true });
        this.renderCalendar();
        setTimeout(() => this.openDayQuickMenu(dateStr), 0);
    }

    dashboardMemoStorageKey(departmentId) {
        return 'maintenance.dashboard.memo.v1:' + JSON.stringify([store.DB_NAME, String(departmentId)]);
    }

    getDashboardMemoDrafts(departmentId = store.data.currentDepartmentId) {
        return this.calendarDrafts(departmentId).map;
    }

    hasUnsavedDashboardMemos() {
        return [...(this._dayMemoDraftCache?.values() || [])].some(({ map }) =>
            [...map.values()].some(row => row.state !== 'recovered' || row.unsaved));
    }

    updateDashboardMemoSaveStatus() {
        const editor = document.getElementById('dashboard-memo-editor');
        const status = document.getElementById('dashboard-memo-save-status');
        const retry = document.getElementById('dashboard-memo-retry');
        if (!editor || !status || !retry) return;
        const { date, departmentId } = editor.dataset;
        const draft = this.getDashboardMemoDrafts(departmentId).get(date);
        const state = draft?.state || (store.activeData.memos?.[date] ? 'saved' : 'empty');
        const labels = { pending: '入力中…', saving: '保存中…', error: '保存に失敗しました', saved: '保存済み', empty: '未入力' };
        clearTimeout(this._dashboardMemoStatusTimer);
        const recovered = state === 'recovered';
        const changed = recovered && (store.data.deptData[departmentId]?.memos?.[date] || '') !== draft.base;
        status.textContent = recovered ? (changed ? '保存済みメモと異なる下書きがあります' : '入力途中のメモを復元しました') : labels[state];
        const hint = document.getElementById('dashboard-memo-hint');
        if (hint) hint.classList.toggle('needs-attention', !!this.getDashboardMemoDrafts(departmentId).unprotected);
        if (hint) hint.textContent = this.getDashboardMemoDrafts(departmentId).unprotected
            ? '一時保存できません。保存を確認してから更新してください。'
            : recovered ? 'カレンダーと共有の下書きです。保存または破棄を選んでください。' : '入力内容は自動保存されます';
        document.getElementById('dashboard-memo-discard').hidden = !recovered;
        const swap = document.getElementById('dashboard-memo-other');
        if (swap) {
            swap.hidden = !recovered || !this.calendarDrafts(departmentId).other.get(date)?.length;
            swap.onclick = () => {
                this.rotateMemoDraft(this.calendarDrafts(departmentId),date);
                this.renderDashboard();
            };
        }
        status.title = draft?.error || '';
        status.dataset.state = state;
        retry.hidden = state !== 'error' && !recovered;
        retry.textContent = recovered ? '下書きを保存' : '再試行';
        status.classList.remove('fade');
        if (state === 'saved' || state === 'empty') {
            this._dashboardMemoStatusTimer = setTimeout(() => status.classList.add('fade'), 1600);
        }
    }

    scheduleDashboardMemoSave(dateStr, value, departmentId = store.data.currentDepartmentId) {
        const drafts = this.getDashboardMemoDrafts(departmentId);
        const previous = drafts.get(dateStr);
        clearTimeout(previous?.timer);
        const base = store.data.deptData[departmentId]?.memos?.[dateStr] || '';
        const recovered = previous?.state === 'recovered';
        const entry = this.calendarDrafts(departmentId);
        const draft = this.writeCalendarDraft(entry, dateStr, value, previous?.state === 'saving' ? base : previous?.base ?? base, recovered ? 'recovered' : 'pending');
        if (!recovered) draft.timer = setTimeout(() => {
            if (entry === this.calendarDrafts(departmentId) && drafts.get(dateStr) === draft) this.saveDashboardMemo(dateStr, value, departmentId);
        }, 500);
        this.updateDashboardMemoSaveStatus();
    }

    saveDashboardMemo(dateStr, value, departmentId = store.data.currentDepartmentId) {
        const drafts = this.getDashboardMemoDrafts(departmentId);
        let draft = drafts.get(dateStr);
        clearTimeout(draft?.timer);
        if (draft?.state === 'recovered') return Promise.resolve(false);
        const memo = value.trim() ? value : '';
        if (!draft && (store.data.deptData[departmentId]?.memos?.[dateStr] || '') === memo) return Promise.resolve(true);
        if (!draft || draft.value !== value) {
            draft = this.writeCalendarDraft(this.calendarDrafts(departmentId), dateStr, value,
                draft?.base ?? store.data.deptData[departmentId]?.memos?.[dateStr] ?? '', 'pending');
        }
        if (draft.promise) return draft.promise;
        draft.state = 'saving';
        draft.error = '';
        this.updateDashboardMemoSaveStatus();
        draft.promise = store.runAtomicSaveBatch(() => {
            if (drafts.get(dateStr) !== draft) return;
            const dept = store.data.deptData[departmentId];
            if (!dept) throw new Error('対象の部署が見つかりません。');
            if ((dept.memos?.[dateStr] || '') !== draft.base && dept.memos?.[dateStr] !== memo) {
                throw Object.assign(new Error('保存済みの内容が変わりました。'), { memoConflict: true });
            }
            dept.memos ??= {};
            if (memo) dept.memos[dateStr] = memo;
            else delete dept.memos[dateStr];
        }).then(() => {
            if (drafts.get(dateStr) === draft) {
                this.writeCalendarDraft(this.calendarDrafts(departmentId), dateStr);
                if (drafts.has(dateStr) && this.currentView === 'dashboard') this.renderDashboard();
            }
            this.updateDashboardMemoSaveStatus();
            if (String(store.data.currentDepartmentId) === String(departmentId)) this.renderCalendar();
            return true;
        }, error => {
            draft.promise = null;
            draft.state = error.memoConflict ? 'recovered' : 'error';
            draft.error = error.message;
            this.updateDashboardMemoSaveStatus();
            return false;
        });
        return draft.promise;
    }

    retryDashboardMemo() {
        const editor = document.getElementById('dashboard-memo-editor');
        const { date, departmentId } = editor.dataset;
        const draft = this.getDashboardMemoDrafts(departmentId).get(date);
        if (draft?.state === 'recovered') {
            const current = store.data.deptData[departmentId]?.memos?.[date] || '';
            if (current !== draft.base && !confirm(`保存済みの内容が変わっています。下書きで上書きしますか？\n\n保存済みのメモ\n${current || '（空欄）'}`)) return false;
            draft.base = current;
            draft.state = 'pending';
        }
        return this.saveDashboardMemo(date, editor.value, departmentId);
    }

    discardDashboardMemoDraft() {
        const { date, departmentId } = document.getElementById('dashboard-memo-editor').dataset;
        const drafts = this.getDashboardMemoDrafts(departmentId);
        if (drafts.get(date)?.state !== 'recovered' || !confirm('復元した下書きを破棄し、保存済みのメモに戻しますか？')) return;
        this.writeCalendarDraft(this.calendarDrafts(departmentId), date);
        this.renderDashboard();
    }

    autoResizeDashboardMemo(textarea = document.getElementById('dashboard-memo-editor')) {
        if (!textarea) return;
        textarea.style.height = 'auto';
        textarea.style.height = `${Math.max(112, textarea.scrollHeight)}px`;
        this.scheduleDashboardCardRowSpans?.();
    }

    getTodayDateString() {
        const date = new Date();
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    }

    getTodayMemoDashboardCardHtml(todayStr) {
        const targetDate = this.getDashboardMemoTargetDate(todayStr);
        this.dashboardMemoDate = targetDate;
        const memo = this.getDashboardMemoDrafts().get(targetDate)?.value ?? store.activeData.memos?.[targetDate] ?? '';
        const displayDate = targetDate.replace(/^(\d{4})-(\d{2})-(\d{2})$/, (_, y, m, d) => `${Number(m)}/${Number(d)}`);
        const fullDate = targetDate.replace(/^(\d{4})-(\d{2})-(\d{2})$/, (_, y, m, d) => `${y}年 ${Number(m)}/${Number(d)}`);
        const prevDate = this.getNeighborMemoDate(targetDate, -1, todayStr);
        const nextDate = this.getNeighborMemoDate(targetDate, 1, todayStr);
        const isToday = targetDate === todayStr;
        const memoDates = this.getDashboardMemoDates();
        const memoIndex = memoDates.indexOf(targetDate);
        const memoCountLabel = memoDates.length
            ? (memoIndex >= 0 ? `${memoIndex + 1} / ${memoDates.length}` : `記入済み ${memoDates.length}件`)
            : '記入済み 0件';
        return `
            <div class="card dashboard-card dashboard-memo-card" data-dashboard-card="memo">
                <div class="dashboard-memo-head">
                    <h4><i class="fa-solid fa-note-sticky"></i> ${isToday ? '今日のメモ' : '記入済みメモ'}</h4>
                    <div class="dashboard-memo-nav">
                        <button type="button" class="icon-btn" onclick="app.moveDashboardMemo(-1)" ${prevDate === targetDate ? 'disabled' : ''} title="前の記入済みメモ">
                            <i class="fa-solid fa-chevron-left"></i>
                        </button>
                        <button type="button" class="secondary-btn" onclick="app.openDashboardMemoDateInCalendar('${this.escapeJs(targetDate)}')" title="この日をカレンダーで開く">
                            ${this.escapeHtml(displayDate)}
                        </button>
                        <button type="button" class="icon-btn today-jump" onclick="app.showTodayDashboardMemo()" ${isToday ? 'disabled' : ''} title="今日のメモへ戻る">
                            <i class="fa-solid fa-calendar-day"></i>
                        </button>
                        <button type="button" class="icon-btn" onclick="app.moveDashboardMemo(1)" ${nextDate === targetDate ? 'disabled' : ''} title="次の記入済みメモ">
                            <i class="fa-solid fa-chevron-right"></i>
                        </button>
                    </div>
                </div>
                <div class="dashboard-memo-meta-row">
                    <div class="dashboard-memo-date">${this.escapeHtml(fullDate)}</div>
                    <div class="dashboard-memo-count">${this.escapeHtml(memoCountLabel)}</div>
                </div>
                <textarea id="dashboard-memo-editor" data-date="${this.escapeHtml(targetDate)}" data-department-id="${this.escapeHtml(String(store.data.currentDepartmentId))}"
                    class="dashboard-memo-body ${memo ? '' : 'empty'}"
                    placeholder="この日のメモを入力"
                    oninput="app.autoResizeDashboardMemo(this); app.scheduleDashboardMemoSave(this.dataset.date, this.value, this.dataset.departmentId)"
                    onblur="app.saveDashboardMemo(this.dataset.date, this.value, this.dataset.departmentId)">${this.escapeHtml(memo)}</textarea>
                <div class="dashboard-memo-foot">
                    <span id="dashboard-memo-hint">入力内容は自動保存されます</span>
                    <span id="dashboard-memo-save-status" class="dashboard-memo-save-status" role="status"></span>
                    <button type="button" id="dashboard-memo-retry" class="secondary-btn" onclick="app.retryDashboardMemo()" hidden>再試行</button>
                    <button type="button" id="dashboard-memo-other" class="secondary-btn" hidden>別の下書き</button>
                    <button type="button" id="dashboard-memo-discard" class="secondary-btn" onclick="app.discardDashboardMemoDraft()" hidden>下書きを破棄</button>
                </div>
            </div>
        `;
    }

    getCurrentShiftNotebookTarget(now = new Date()) {
        const target = new Date(now);
        const hour = now.getHours();
        let shift = 'early';
        if (hour >= 13 && hour <= 20) {
            shift = 'late';
        } else if (hour >= 21) {
            shift = 'night';
        } else if (hour < 5) {
            shift = 'night';
            target.setDate(target.getDate() - 1);
        }
        const dateStr = `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, '0')}-${String(target.getDate()).padStart(2, '0')}`;
        return { dateStr, shift, label: this.getShiftNotebookLabel(shift) };
    }

    scheduleDashboardRefresh(now, pending) {
        clearTimeout(this._dashboardShiftTimer);
        if (this.currentView !== 'dashboard') return;
        const next = new Date(now);
        const hour = [5, 13, 21, 24].find(boundary => boundary > now.getHours());
        next.setHours(hour, 0, 0, 0);
        const nextJapanMidnight = (japanDayNumber(now) + 1) * DAY_MS - JAPAN_OFFSET_MS;
        const refreshAt = Math.min(next.getTime(), nextJapanMidnight, this.getNextKanbanDeadlineChange(now, pending));
        this._dashboardShiftTimer = setTimeout(() => {
            if (this.currentView !== 'dashboard') return;
            const editor = document.getElementById('dashboard-memo-editor');
            const editing = editor && document.activeElement === editor;
            this.renderDashboard();
            const replacement = document.getElementById('dashboard-memo-editor');
            if (editing && replacement?.dataset.date === editor.dataset.date) {
                replacement.focus({ preventScroll: true });
                replacement.setSelectionRange(editor.selectionStart, editor.selectionEnd);
            }
        }, Math.max(0, refreshAt - new Date().getTime()));
    }

    openCurrentShiftNotebookFromDashboard() {
        const target = this.getCurrentShiftNotebookTarget();
        this.switchView('calendar', { force: true });
        this.openShiftNotebookModal(target.dateStr, target.shift);
    }

    updateSidebarCurrentShiftLink() {
        const badge = document.getElementById('sidebar-current-shift-badge');
        if (!badge) return;
        const target = this.getCurrentShiftNotebookTarget();
        badge.textContent = target.label.stamp;
        badge.className = `sidebar-shift-badge ${target.shift}`;
        badge.title = `${target.dateStr} ${target.label.name}`;
    }

    getTodayActionPanelHtml(summary = this.getTodayActionSummary()) {
        const shiftTarget = summary.shiftTarget;
        const requestSection = (id, label, requests, open) => requests.length ? `
            <details id="${id}" class="today-scheduled-list" ${open ? 'open' : ''}>
                <summary>${label} ${requests.length} 件</summary>
            </details>` : '';
        return `
            <div class="today-action-panel" data-dashboard-card="today">
                <div class="today-action-head">
                    <div>
                        <h3><i class="fa-solid fa-sun"></i> 今日やること</h3>
                        <p>${summary.todayStr}</p>
                    </div>
                    <div class="today-action-head-actions">
                        <button type="button" class="today-shift-link" onclick="app.openCurrentShiftNotebookFromDashboard()" title="現在時刻のシフト連絡帳へ">
                            <i class="fa-solid fa-book-open"></i>
                            連絡帳 ${this.escapeHtml(shiftTarget.label.stamp)}
                            <small>${this.escapeHtml(shiftTarget.dateStr)}</small>
                        </button>
                        <button type="button" onclick="app.openKanbanRequestDashboard()">依頼一覧</button>
                    </div>
                </div>
                ${this.getTodayWorkspaceFilterHtml?.() || ''}
                <div class="today-action-stats">
                    <button type="button" data-today-requests="pendingRequests"><span>未完了依頼</span><b>${summary.pendingRequests.length}</b></button>
                    <button type="button" data-today-requests="overdueTodos"><span>期限切れの依頼</span><b>${summary.overdueTodos.length}</b></button>
                    <button type="button" onclick="app.openTodayActionList('today-scheduled-inspections')"><span>今日のメンテ予定</span><b>${summary.todayTasks.length}</b></button>
                    <button type="button" onclick="app.openTodayActionList('today-important-notices')"><span>重要連絡</span><b>${summary.importantRows.length}</b></button>
                </div>
                <details id="today-overdue-inspections" class="today-scheduled-list" ${summary.overdueTasks.length ? 'open' : ''}>
                    <summary>未実施の点検（期限超過） ${summary.overdueTasks.length} 件</summary>
                </details>
                <details id="today-scheduled-inspections" class="today-scheduled-list" open>
                    <summary>今日のメンテ予定 ${summary.todayTasks.length} 件</summary>
                    ${summary.todayTasks.length ? '' : '<p>今日の未完了メンテ予定はありません。</p>'}
                </details>
                <details id="today-important-notices" class="today-scheduled-list" ${summary.importantRows.length ? 'open' : ''}>
                    <summary>重要連絡 ${summary.importantRows.length} 件</summary>
                </details>
                ${requestSection('today-overdue-regular', '期限切れのToDo', summary.overdueRegular, true)}
                ${requestSection('today-due-regular', '本日締切のToDo', summary.todayRegular || [], true)}
                ${requestSection('today-arrivals', '本日入荷予定（部署共通）', summary.arrivals || [], true)}
                ${requestSection('today-due-requests', '本日締切の依頼', summary.todayTodos, true)}
                ${requestSection('today-overdue-requests', '期限切れの依頼', summary.overdueTodos, true)}
                ${requestSection('today-undated-requests', '期限なしの依頼', summary.undatedTodos, false)}
            </div>
        `;
    }

    openDashboardDateIssues() {
        const issues = { future:[], undated:[] };
        this.actualHistoryRecords(store.activeData.history || [], issues);
        this.openEvidenceRecords([...issues.future, ...issues.undated], '実績集計の対象外（未来日・日付要確認）');
    }

    openDashboardTimeHistory(type) {
        const period = this.dashboardPeriod || 'this_month';
        this.beginHistoryPreview('dashboard', this.getPeriodDateState('dashboard'));
        this._viewSearchQueries ||= Object.create(null);
        this._viewSearchQueries.history = '';
        this.switchView('history');
        this.clearHistoryFilters(false);
        this.updateHistoryPeriodOptions();
        document.getElementById('hist-filter-period').value = period;
        document.getElementById('hist-filter-type').value = type;
        this.renderHistory('');
    }

    renderDashboard() {
        const container = document.getElementById('dashboard-widgets');
        if (!container) return;
        this.updateSidebarCurrentShiftLink();

        // Normalize period names used by older dashboard presets before opening their history details.
        const period = ({ this_year:'fiscal_year', last_year:'last_fiscal_year', CUSTOM:'custom_range' })[this.dashboardPeriod]
            || this.dashboardPeriod || 'this_month';
        this.dashboardPeriod = period;
        this.updateViewSubtitle('view-dashboard', period);

        const allHistory = (store.activeData.history || []).filter(h => !h.isManualGuide);
        const dateIssues = { future:[], undated:[] };
        const history = this.filterHistoryByPeriod(allHistory, period, 'dashboard', dateIssues);

        const timeTypes = ['planned', 'sudden', 'nonProductionStop', 'dokatei'];
        const times = Object.fromEntries(timeTypes.map(type => [type, { minutes: 0, count: 0, missing: 0 }]));
        let totalTime = 0, missingTimes = 0;
        for (const record of history) {
            const type = this.getHistoryTypeKey(record);
            const group = times[type === 'periodic' || type === 'singleMaintenance' ? 'planned' : type];
            const facts = this.getWorkTimeRecordFacts(record);
            group.count++;
            if (facts.unknownTime) {
                group.missing++;
                missingTimes++;
            } else {
                group.minutes += facts.minutes;
                totalTime += facts.minutes;
            }
        }
        const metricTime = group => {
            if (!group.count) return '記録なし';
            if (group.count === group.missing) return '未入力';
            return `${group.minutes}<span style="font-size:0.8rem">分</span>`;
        };
        const metricCount = (group, label) => `${group.count}件の${label}${group.missing ? `・時間未入力${group.missing}件` : ''}`;
        let timeSummary = `合計: ${totalTime}分`;
        if (!history.length) timeSummary = '記録なし';
        else if (missingTimes === history.length) timeSummary = `作業時間未入力${missingTimes}件`;
        else if (missingTimes) timeSummary = `入力済みの合計: ${totalTime}分・未入力${missingTimes}件`;
        
        const todayDate = new Date();
        const todayStr = this.getLocalDateString(todayDate);
        const startMonth = todayDate.getMonth() - 3;
        const lastDayOfStartMonth = new Date(todayDate.getFullYear(), startMonth + 1, 0).getDate();
        const startDate = new Date(todayDate.getFullYear(), startMonth, Math.min(todayDate.getDate(), lastDayOfStartMonth));
        const startStr = this.getLocalDateString(startDate);
        const dokateis3M = allHistory.filter(h => h.date >= startStr && h.date <= todayStr && this.getHistoryTypeKey(h) === 'dokatei')
            .sort((a, b) => this.getRecordWorkMinutes(b) - this.getRecordWorkMinutes(a));

        const periodLabel = this.getPeriodLabel(period, 'dashboard');

        const counterDay = japanDayNumber(todayDate);
        if (this.currentView === 'dashboard') this.syncKanbanRecurringTodos(todayDate);
        const yest = new Date(todayDate); yest.setDate(yest.getDate() - 1);
        const yestStr = this.getLocalDateString(yest);
        const recentHistory = store.activeData.history.filter(h => h.date === todayStr || h.date === yestStr);
        recentHistory.sort((a,b) => new Date(b.date) - new Date(a.date));
        const actionSummary = this.getTodayActionSummary(todayDate, true);
        const todayPanel = this.filterTodayPanel(actionSummary);
        const todos = store.activeData.localTodos || [];
        const activeTodos = actionSummary.pending;
        const doneTodos = todos.filter(todo => !todo.archived && !this.isPendingKanbanTodo(todo));
        const fiveSAll = this.fiveSReviewedRows?.(this.collectFiveSNotebookRows('all', false, true),todayDate) || [];
        const fiveSRows = fiveSAll.filter(row => row.dateStr.slice(0,7) === todayStr.slice(0,7));
        const fiveSPendingRows = fiveSRows.filter(row => row.todoStatus.openCount);
        const fiveSAlerts = [['previous','前月以前の未完了ToDo'],['overdue','期限超過'],['reissue','再依頼待ち'],['unrequested','未依頼']]
            .map(([key,label]) => ({key,label,count:fiveSAll.filter(row => row.review[key]).length}))
            .filter(alert => alert.count);
        const lowStockParts = store.getLowStockParts();
        const orders = this.getPartOrderSummary(lowStockParts, todayStr);
        const forecasts = this.getDashboardPartRisks(todayStr);
        const alertItems = [
            ['today-overdue-regular', 'danger', 'fa-list-check', '期限切れのToDo', actionSummary.overdueRegular.length],
            ['today-overdue-requests', 'danger', 'fa-clock', '期限切れの依頼', actionSummary.overdueTodos.length],
            ['today-overdue-inspections', 'danger', 'fa-calendar-days', '未実施の点検', actionSummary.overdueTasks.length],
            ['low', 'warn', 'fa-box-open', '在庫不足', lowStockParts.length],
            ['short', 'danger', 'fa-box-open', '入荷後も不足', orders.short.length],
            ['stock-risk', 'danger', 'fa-triangle-exclamation', '入荷前の欠品予測', forecasts.filter(row => row.risk).length],
            ['stock-week', 'warn', 'fa-hourglass-half', '7日以内の在庫切れ予測', forecasts.filter(row => row.week).length],
            ['overdue', 'danger', 'fa-truck', '部品の納期超過', orders.overdue.length],
            ['dokatei', 'danger', 'fa-bolt', 'ドカ停', times.dokatei.count],
            ['today-important-notices', 'warn', 'fa-star', '重要連絡', actionSummary.importantRows.length]
        ].filter(([, , , , count]) => count > 0);

        container.classList.add('dashboard-shell');
        container.style.display = 'grid';
        container.style.gridTemplateColumns = 'repeat(24, minmax(0, 1fr))';
        container.style.gap = '10px';

        const previousPie = container.querySelector('#dashboard-pie-chart');
        if (previousPie) Chart.getChart(previousPie)?.destroy();
        container.innerHTML = `
            ${this.getDashboardHiddenShelfHtml()}
            ${this.getTodayActionPanelHtml(todayPanel)}
            ${this.getTodayMemoDashboardCardHtml(todayStr)}
            <div class="dashboard-alert-strip" data-dashboard-card="alerts">
                <div>
                    <b><i class="fa-solid fa-bell"></i> 重要アラート${todayPanel !== actionSummary ? '（部署全体）' : ''}</b>
                    <span>${alertItems.length ? '確認が必要な項目があります' : '現在、大きな注意項目はありません'}</span>
                </div>
                <div class="dashboard-alert-items">
                    ${alertItems.length ? alertItems.map(([id, key, icon, label, count]) => `
                        <button type="button" data-dashboard-alert="${id}" class="${key}" title="${label}の一覧を開く">
                            <i class="fa-solid ${icon}" aria-hidden="true"></i>${label} ${count}件
                            <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
                        </button>
                    `).join('') : '<span class="ok"><i class="fa-solid fa-circle-check"></i> 異常なし</span>'}
                </div>
            </div>

            <div class="dashboard-flow-panel" data-dashboard-card="flow">
                <div class="dashboard-flow-head">
                    <h4><i class="fa-solid fa-route"></i> 5S / ToDo / 連絡帳の流れ</h4>
                    <span class="dashboard-period-chip">今日・今月</span>
                </div>
                <div class="dashboard-flow-steps">
                    <button type="button" class="dashboard-flow-step dashboard-clickable" data-dashboard-alert="today-important-notices">
                        <span>連絡帳</span><b>${actionSummary.importantRows.length}</b><small>今日の重要連絡</small>
                    </button>
                    <i class="fa-solid fa-chevron-right"></i>
                    <button type="button" class="dashboard-flow-step dashboard-clickable" data-dashboard-todos="active">
                        <span>ToDo</span><b>${activeTodos.length}</b><small>未完了</small>
                    </button>
                    <i class="fa-solid fa-chevron-right"></i>
                    <button type="button" class="dashboard-flow-step dashboard-clickable" data-dashboard-todos="done">
                        <span>完了</span><b>${doneTodos.length}</b><small>処理済</small>
                    </button>
                    <i class="fa-solid fa-chevron-right"></i>
                    <button type="button" class="dashboard-flow-step dashboard-clickable" data-dashboard-five-s>
                        <span>5S確認</span><b>${fiveSRows.length}</b><small>${fiveSPendingRows.length ? `未完了 ${fiveSPendingRows.length}件` : '今月履歴'}</small>
                    </button>
                </div>
                ${fiveSAlerts.length ? `<div class="dashboard-5s-review" role="group" aria-label="5Sで要確認の記録">
                    <strong>5S 全期間</strong>
                    ${fiveSAlerts.map(({key,label,count}) => `<button type="button" data-five-s-review="${key}">${label} <b>${count}件</b></button>`).join('')}
                </div>` : ''}
            </div>

            <div class="card dashboard-card dashboard-recent-card" data-dashboard-card="recent" style="margin-bottom: 0;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; border-bottom:1px solid var(--border); padding-bottom:6px;">
                    <h4 style="margin:0; color:var(--text-main);"><i class="fa-solid fa-clock-rotate-left" style="color:var(--primary); margin-right:8px;"></i>直近の活動（今日・昨日）</h4>
                    <span class="badge" style="background:var(--primary-light); color:var(--primary);">${recentHistory.length}件</span>
                </div>
                <div class="dashboard-timeline">
                    ${recentHistory.length > 0 ? recentHistory.map(h => {
                        const machine = this.getHistoryMachine(h);
                        const name = machine?.name || (h.machineId === 'COMMON' ? '全般・共通' : '不明');
                        const model = MaintenanceApp.toHalfWidthLower(machine?.model || '');
                        const title = h.isManualGuide ? this.getGuideDisplayTitle(h) : this.getHistoryDisplayText(h);
                        const open = h.isManualGuide ? 'openGuideModal' : 'openMachineLastHistoryInHistoryList';
                        const edit = h.isManualGuide ? 'openGuideModal' : 'openHistoryEditForm';
                        return `<div class="dashboard-timeline-item dashboard-clickable" data-history-id="${this.escapeHtml(h.id)}" onclick="app.${open}(this.dataset.historyId)">
                            <div class="dashboard-timeline-date">${h.date === todayStr ? '今日' : '昨日'}</div>
                            <div class="dashboard-timeline-main">
                                <b>${this.getLineBadge(h.lineNo || machine?.lineNo)} ${this.escapeHtml(name)}${model ? ` [${this.escapeHtml(model)}]` : ''}</b>
                                <span><button type="button" class="history-inline-action">${this.escapeHtml(title)}</button></span>
                                <small><i class="fa-regular fa-clock"></i> ${this.escapeHtml(this.formatHistoryWorkTime(h))} / ${this.escapeHtml(this.splitWorkerText(h.workers).join('、') || '未設定')}</small>
                            </div>
                            <button type="button" class="icon-btn" onclick="event.stopPropagation(); app.${edit}(this.parentElement.dataset.historyId)" title="この記録を編集"><i class="fa-solid fa-pen-to-square"></i></button>
                        </div>`;
                    }).join('') : '<div class="dashboard-empty-compact">昨日から今日のメンテナンス記録はありません</div>'}
                </div>
            </div>

            <div class="dashboard-section dashboard-time-section" data-dashboard-card="time">
                <div class="dashboard-section-head">
                    <h4><i class="fa-solid fa-calculator"></i> メンテ時間 集計</h4>
                    <div class="dashboard-period-control">
                        <span class="dashboard-period-chip">${this.escapeHtml(periodLabel)}</span>
                        <select id="dashboard-filter-period" onchange="app.onPeriodChange(this, () => app.renderDashboard())" 
                                style="font-size:0.75rem; padding:4px 10px; border-radius:99px; border:1px solid var(--border); background:white; font-weight:800; cursor:pointer;">
                            ${this.generatePeriodOptionsHTML(period)}
                        </select>
                    </div>
                </div>
                        ${dateIssues.future.length || dateIssues.undated.length ? `<button type="button" class="secondary-btn report-date-issues" onclick="app.openDashboardDateIssues()"><span>実績対象外（全期間）</span> <span>未来日 ${dateIssues.future.length}件 ／ 日付要確認 ${dateIssues.undated.length}件</span></button>` : ''}
                <div style="display:grid; grid-template-columns: 1fr 1fr; gap:10px;">
                    <div class="card dashboard-metric-card dashboard-clickable" style="padding:10px; border-top:4px solid var(--primary); cursor:pointer;" onclick="app.openDashboardTimeHistory('plannedBundle')">
                        <div style="font-size:0.65rem; font-weight:800; color:var(--text-light); margin-bottom:4px;">定期・単発メンテ 合計</div>
                        <div style="font-size:1.6rem; font-weight:900; color:var(--primary); line-height:1.2;">${metricTime(times.planned)}</div>
                        <div style="font-size:0.65rem; margin-top:4px; opacity:0.8;">${metricCount(times.planned, '実施履歴')}</div>
                    </div>
                    <div class="card dashboard-metric-card dashboard-clickable" style="padding:10px; border-top:4px solid var(--success); cursor:pointer;" onclick="app.openDashboardTimeHistory('sudden')">
                        <div style="font-size:0.65rem; font-weight:800; color:var(--text-light); margin-bottom:4px;">突発故障（生産停止）</div>
                        <div style="font-size:1.6rem; font-weight:900; color:var(--success); line-height:1.2;">${metricTime(times.sudden)}</div>
                        <div style="font-size:0.65rem; margin-top:4px; opacity:0.8;">${metricCount(times.sudden, '停止トラブル')}</div>
                    </div>
                    <div class="card dashboard-metric-card dashboard-clickable" style="padding:10px; border-top:4px solid #f59e0b; cursor:pointer;" onclick="app.openDashboardTimeHistory('nonProductionStop')">
                        <div style="font-size:0.65rem; font-weight:800; color:var(--text-light); margin-bottom:4px;">非生産停止トラブル</div>
                        <div style="font-size:1.6rem; font-weight:900; color:#d97706; line-height:1.2;">${metricTime(times.nonProductionStop)}</div>
                        <div style="font-size:0.65rem; margin-top:4px; opacity:0.8;">${metricCount(times.nonProductionStop, '非停止メンテ')}</div>
                    </div>
                    <div class="card dashboard-metric-card dashboard-clickable" style="padding:10px; border-top:4px solid var(--danger); cursor:pointer;" onclick="app.openDashboardTimeHistory('dokatei')">
                        <div style="font-size:0.65rem; font-weight:800; color:var(--text-light); margin-bottom:4px;">ドカ停（重大）</div>
                        <div style="font-size:1.6rem; font-weight:900; color:var(--danger); line-height:1.2;">${metricTime(times.dokatei)}</div>
                        <div style="font-size:0.65rem; margin-top:4px; opacity:0.8;">${metricCount(times.dokatei, '生産停止')}</div>
                    </div>
                </div>
            </div>

            <div class="card dashboard-card dashboard-chart-card" data-dashboard-card="chart" style="display:flex; flex-direction:column; align-items:center; justify-content:center; min-height: 220px; padding-top: 12px;">
                <div style="width:100%; display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <h4 style="margin:0;">時間・内容内訳 (%)</h4>
                    <div style="display:flex; align-items:center; gap:8px;"><span class="dashboard-period-chip">${this.escapeHtml(periodLabel)}</span><div style="font-size:0.75rem; font-weight:800; color:var(--text-light)">${timeSummary}</div></div>
                </div>
                <div style="width:150px; height:150px; position:relative;">
                    <canvas id="dashboard-pie-chart"></canvas>
                </div>
                <div style="display:flex; gap:10px; margin-top:8px; font-size:0.65rem; font-weight:800;">
                    <span><i class="fa-solid fa-circle" style="color:#2563eb"></i> 定期・単発</span>
                    <span><i class="fa-solid fa-circle" style="color:#10b981"></i> 突発(停止)</span>
                    <span><i class="fa-solid fa-circle" style="color:#f59e0b"></i> 非停止</span>
                    <span><i class="fa-solid fa-circle" style="color:#ef4444"></i> ドカ停</span>
                </div>
            </div>

            <div class="card dashboard-card dashboard-alert-card" data-dashboard-card="stock" style="display:flex; flex-direction:column; border-top: 4px solid var(--primary); padding:12px;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <h4 style="margin:0; border:none; padding-left:0; font-weight:900;"><i class="fa-solid fa-box-open" style="color:var(--primary); margin-right:8px;"></i>部品在庫アラート</h4>
                    <span class="badge" style="background:var(--danger-light); color:var(--danger);">${lowStockParts.length}件</span>
                </div>
                <div class="po-overview" aria-label="部品の発注状況"></div>
                <div style="flex:1; display:flex; flex-direction:column; gap:6px; overflow-y:auto; max-height:180px; padding-right:3px;">
                    ${(() => {
                        if (lowStockParts.length === 0) return '<div class="dashboard-empty-compact"><i class="fa-solid fa-circle-check"></i> 現在、在庫不足はありません</div>';
                        return this.getPartsWithUsage(allHistory, lowStockParts.slice(0, 3)).map(part => {
                            const p = part.master;
                            const pace = this.getPartConsumptionPaceHtml(this.getPartConsumptionByUnit(part));
                            const unitPrice = MaintenanceStore.reportPartPrice({ unit: p.unit || '個' }, p);
                            const priceLabel = unitPrice == null ? '価格未設定' : '¥' + unitPrice.toLocaleString('ja-JP', { maximumSignificantDigits: 15 });
                            const unit = this.escapeHtml(p.unit || '個');
                            return `
                            <div class="hover-shadow dashboard-clickable" style="padding:12px; background:white; border-radius:12px; border:1px solid #fecaca; display:flex; gap:12px; align-items:start; cursor:pointer;" onclick="app.openPartMasterModal('${this.escapeHtml(this.escapeJs(p.name))}', '${this.escapeHtml(this.escapeJs(p.model || ''))}')">
                                <div class="img-box" style="width:44px; height:44px; border-radius:8px; flex-shrink:0; background:#f8fafc;">
                                    ${p.photo ? `<img src="${this.escapeHtml(p.photo)}">` : `<button type="button" class="machine-photo-placeholder part small" onclick="app.openPartPhotoChoice('${this.escapeHtml(this.escapeJs(p.name))}', '${this.escapeHtml(this.escapeJs(p.model || ''))}', event)" title="画像を選択"><i class="fa-solid fa-box"></i></button>`}
                                </div>
                                <div style="min-width:0; flex:1;">
                                    <div style="display:flex; justify-content:space-between; align-items:start; margin-bottom:4px;">
                                        <div style="font-size:0.8rem; font-weight:900; line-height:1.2; flex:1; min-width:0;">
                                            <div style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${this.escapeHtml(p.name)}</div>
                                            <div style="font-size:0.65rem; color:var(--secondary); font-weight:700;">[${this.escapeHtml(p.model || '-')}]</div>
                                        </div>
                                        ${p.shelf ? `<span style="font-size:0.6rem; color:#475569; background:#f1f5f9; padding:2px 6px; border-radius:4px; margin-left:6px; font-weight:800; white-space:nowrap; border:1px solid #e2e8f0;">棚:${this.escapeHtml(p.shelf)}</span>` : ''}
                                    </div>
                                    
                                    <div style="display:flex; justify-content:space-between; align-items:end; margin-bottom:6px; border-bottom:1px dashed #fee2e2; padding-bottom:6px;">
                                        <div style="line-height:1;">
                                            <div style="font-size:0.6rem; color:var(--text-light); margin-bottom:2px;">在庫 / 閾値</div>
                                            <b style="color:var(--danger); font-size:1.1rem;">${this.escapeHtml(p.stock ?? 0)}<small style="font-size:0.65rem; font-weight:800;">${unit}</small></b>
                                            <span style="font-size:0.65rem; color:var(--text-light); font-weight:700;"> / ${this.escapeHtml(p.minStock)}</span>
                                        </div>
                                        <div style="text-align:right;">
                                            <div style="font-size:0.6rem; color:var(--text-light); margin-bottom:2px;">消費サイクル</div>
                                            <div style="font-size:0.75rem; font-weight:900; color:var(--text-main);">${pace}</div>
                                        </div>
                                    </div>

                                    <div style="display:flex; gap:10px; font-size:0.65rem; color:var(--text-light); font-weight:700;">
                                        <span style="display:flex; align-items:center; gap:3px;"><i class="fa-solid fa-tag"></i> ${priceLabel}</span>
                                        <span style="display:flex; align-items:center; gap:3px; max-width:120px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;"><i class="fa-solid fa-truck-fast"></i> ${this.escapeHtml(p.supplier || '未指定')}</span>
                                    </div>
                                </div>
                            </div>
                        `;}).join('') + (lowStockParts.length > 3 ? `<button type="button" class="secondary-btn dashboard-more-btn" onclick="app.openLowStockParts()">他 ${lowStockParts.length - 3}件を見る</button>` : '');
                    })()}
                </div>
            </div>

            <div class="card dashboard-card dashboard-counter-card" data-dashboard-card="counter" style="padding: 12px; background: white; border-top: 4px solid var(--danger); display:flex; flex-direction:column;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <h4 style="margin:0; font-weight:900; color:var(--text-main);">
                        <i class="fa-solid fa-stopwatch" style="color:var(--danger); margin-right:8px;"></i>
                        ドカ停ゼロ 継続日数
                    </h4>
                    <div style="display:flex; align-items:center; gap:8px;">
                        <span style="font-size:0.7rem; color:var(--text-light); font-weight:700;">日数カウント</span>
                        <button class="icon-btn" onclick="app.addDokateiCounter()" title="カウンターを追加" style="color:var(--primary); font-size:1.1rem; border:none; background:none; cursor:pointer;"><i class="fa-solid fa-circle-plus"></i></button>
                    </div>
                </div>
                <div style="flex:1; display:flex; flex-direction:column; gap:8px; overflow-y:auto; max-height:300px; padding-right:3px;">
                    ${(store.activeData.dokateiCounters || []).map((c, i) => {
                        const lastDate = this.parseTaskScheduleDate(c.lastDate);
                        const days = lastDate === null ? '-' : counterDay - lastDate / DAY_MS;
                        const dayColor = days === '-' ? 'var(--text-light)' : (days > 180 ? 'var(--success)' : (days > 30 ? 'var(--primary)' : 'var(--danger)'));
                        return `
                        <div style="position:relative; display:flex; gap:10px; padding:12px 10px 10px 10px; background:var(--background); border-radius:12px; border:1px solid var(--border); align-items:stretch; transition:var(--transition);">
                                <button class="icon-btn" onclick="app.removeDokateiCounter(${i})" title="削除" style="position:absolute; top:4px; left:4px; border:none; background:none; font-size:0.8rem; color:var(--text-light); opacity:0.5; cursor:pointer; z-index:10;"><i class="fa-solid fa-xmark"></i></button>
                                <div style="flex:1; display:flex; flex-direction:column; gap:4px; min-width:0; justify-content:center; padding-left:12px;">
                                    <input type="text" placeholder="場所・ライン名" value="${c.location}" 
                                           onchange="app.updateDokateiCounter(${i}, 'location', this.value)"
                                           style="width:100%; padding:4px 10px; border-radius:6px; border:1px solid var(--border); font-size:0.8rem; font-weight:800; background:white; min-width:0;">
                                    <input type="date" value="${c.lastDate}" 
                                           onchange="app.updateDokateiCounter(${i}, 'lastDate', this.value)"
                                           style="width:100%; padding:4px 8px; border-radius:6px; border:1px solid var(--border); font-size:0.8rem; font-weight:800; background:white;">
                                </div>
                                <div style="min-width:85px; text-align:center; padding:8px 4px; background:white; border-radius:12px; border:3px solid ${dayColor}; display:flex; flex-direction:column; justify-content:center; align-items:center; box-shadow:0 3px 5px rgba(0,0,0,0.06);">
                                    <div style="font-size:2.2rem; font-weight:950; color:${dayColor}; line-height:1;">${days}</div>
                                    <div style="font-size:0.7rem; font-weight:900; color:${dayColor}; line-height:1; margin-top:4px; opacity:0.8;">DAYS</div>
                                </div>
                        </div>
                        `;
                    }).join('')}
                    ${(store.activeData.dokateiCounters || []).length === 0 ? '<div class="dashboard-empty-compact">カウンターなし。右上の＋で追加できます</div>' : ''}
                </div>
            </div>

            <div class="card dashboard-card dashboard-worst-card" data-dashboard-card="worst" style="display:flex; flex-direction:column;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <h4 style="margin:0; border-left:4px solid var(--danger); padding-left:8px;">直近3ヶ月のドカ停ワースト履歴（修理時間順）</h4>
                    <span class="badge badge-dokatei" style="background:#fee2e2; color:#b91c1c;">${dokateis3M.length}件</span>
                </div>
                <div style="flex:1; display:flex; flex-direction:column; gap:7px; overflow-y:auto; max-height:300px; padding-right:3px;">
                    ${dokateis3M.slice(0, 10).map((h, index) => {
                        const m = this.getHistoryMachine(h);
                        const lineInfo = String(h.lineNo ?? '') || String(m?.lineNo ?? '');
                        const lineBadge = this.getLineBadge(lineInfo);
                        const catText = h.machineCategory || m?.category;
                        const categoryBadge = catText ? `<span style="background:var(--primary-light); color:var(--primary); padding:1px 6px; border-radius:3px; font-size:0.6rem; font-weight:900; margin-right:4px;">${this.escapeHtml(catText)}</span>` : '';
                        const resolvedPhotos = this.getResolvedHistoryPhotoSources
                            ? this.getResolvedHistoryPhotoSources(h.photos || [])
                            : (h.photos || []).map(p => typeof p === 'string' ? p : (p?.src || '')).filter(Boolean);
                        const photoIcon = resolvedPhotos.length > 0 ? '<i class="fa-solid fa-camera" style="color:var(--primary); margin-left:5px; font-size:0.7rem;"></i>' : '';
                        const workers = this.escapeHtml(this.splitWorkerText(h.workers).join('、') || '未設定');

                        const recordPhotosHtml = resolvedPhotos.map(src => `<span class="img-box" style="width:60px; height:60px; border-radius:6px; border:1px solid var(--border); box-shadow:0 1px 3px rgba(0,0,0,0.1); flex-shrink:0;"><img src="${this.escapeHtml(src)}" alt="添付画像" style="object-fit:cover; width:100%; height:100%;"></span>`).join('');
                        
                        return `
                        <button type="button" class="dashboard-rank-row dashboard-clickable ${index < 3 ? 'top' : ''}"
                                data-history-id="${this.escapeHtml(h.id)}" onclick="app.openHistoryEditForm(this.dataset.historyId)" style="text-align:left; font:inherit;">
                                <span class="dashboard-rank-no">${index + 1}</span>
                                <span class="img-box" style="width:45px; height:45px; border-radius:10px; flex-shrink:0;">
                                    ${m?.photo ? `<img src="${this.escapeHtml(m.photo)}" alt="">` : '<i class="fa-solid fa-industry" style="font-size:1rem; color:#cbd5e1;"></i>'}
                                </span>
                                <span style="min-width:0; margin-right:15px;">
                                    <span style="display:block; font-size:0.85rem; font-weight:800; color:var(--text-main); line-height:1.3; margin-bottom:2px;">
                                        ${lineBadge}${categoryBadge}${this.escapeHtml(m?.name || '不明')} [${this.escapeHtml(MaintenanceApp.toHalfWidthLower(m?.model || ''))}]
                                    </span>
                                    <span style="display:block; font-size:0.75rem; font-weight:700; color:var(--primary); margin-bottom:4px;">${this.escapeHtml(this.getHistoryDisplayText(h))}${photoIcon}</span>
                                    <span style="display:block; font-size:0.7rem; color:var(--text-light); line-height:1.4; margin-bottom:4px; max-width:400px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                                        ${h.cause ? `原因: ${this.escapeHtml(h.cause)}` : ''} ${h.notes ? `| 処置: ${this.escapeHtml(h.notes)}` : ''}
                                    </span>
                                    <span style="font-size:0.65rem; color:var(--text-light); display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                                        <span style="display:inline-block; background:var(--danger-light); color:var(--danger); padding:1px 6px; border-radius:4px; font-weight:900;">${this.escapeHtml(this.formatHistoryWorkTime(h))}</span>
                                        <span><i class="fa-solid fa-calendar-day"></i> ${this.escapeHtml(h.date)}</span>
                                        <span style="color:var(--primary); font-weight:700;"><i class="fa-solid fa-user-gear"></i> ${workers}</span>
                                    </span>
                                </span>
                                
                                <span style="display:flex; gap:6px; overflow-x:auto; max-width:180px; flex-shrink:0;">
                                    ${recordPhotosHtml}
                                </span>
                                <span style="flex:1"></span>
                                
                                <span style="font-size:1rem; color:var(--border); flex-shrink:0; display:flex; align-items:center;"><i class="fa-solid fa-chevron-right"></i></span>
                        </button>
                        `;
                    }).join('') || '<div class="dashboard-empty-compact">直近3ヶ月の重大故障（ドカ停）記録はありません</div>'}
                </div>
            </div>
        `;
        this.renderPartOrderOverview(container.querySelector('.po-overview'), orders);
        this.applyDashboardHiddenCards(container);
        this.renderTodayActionLists(todayPanel);
        const department = store.data.currentDepartmentId;
        const fiveSLink = container.querySelector('[data-dashboard-five-s]');
        if (fiveSLink) fiveSLink.onclick = () => {
            if (department !== store.data.currentDepartmentId) return;
            this.clearFiveSManagementFilters('this_month', false);
            this.switchView('fiveS');
        };
        for (const link of container.querySelectorAll('[data-five-s-review]')) {
            link.onclick = () => {
                if (department !== store.data.currentDepartmentId) return;
                this.clearFiveSManagementFilters('all', false);
                document.getElementById('fiveS-filter-review').value = link.dataset.fiveSReview;
                this.switchView('fiveS');
            };
        }
        for (const link of container.querySelectorAll('[data-dashboard-alert], [data-dashboard-todos]')) {
            link.onclick = () => {
                if (department !== store.data.currentDepartmentId) return;
                const id = link.dataset.dashboardAlert;
                if (id === 'stock-risk') return this.openDashboardPartRisks();
                if (id === 'stock-week') return this.openDashboardPartRisks('week');
                if (id === 'dokatei') return this.openDashboardTimeHistory(id);
                if (['low', 'short', 'overdue'].includes(id)) return this.openLowStockParts(null, id);
                if (!id) {
                    const done = link.dataset.dashboardTodos === 'done';
                    return this.openDashboardActionList('dashboard-todos', done ? '完了したToDo' : '未完了のToDo',
                        { ...actionSummary, selectedTodos: done ? doneTodos : activeTodos });
                }
                const label = alertItems.find(item => item[0] === id)?.[3] || '今日の重要連絡';
                this.openDashboardActionList(id, label, actionSummary);
            };
        }
        this.setupDashboardCardOrdering();
        // The HTML parser drops a leading newline in a textarea. Restore the exact text.
        const memoEditor = document.getElementById('dashboard-memo-editor');
        if (memoEditor) {
            const { date, departmentId } = memoEditor.dataset;
            memoEditor.value = this.getDashboardMemoDrafts(departmentId).get(date)?.value ?? store.activeData.memos?.[date] ?? '';
        }
        this.autoResizeDashboardMemo();
        this.updateDashboardMemoSaveStatus();
        this.scheduleDashboardRefresh(todayDate, actionSummary.pending);

        const canvas = container.querySelector('#dashboard-pie-chart');
        if (!canvas || totalTime <= 0) return;
        Chart.register(ChartDataLabels);
        new Chart(canvas, {
            type: 'doughnut',
            data: {
                labels: ['定期・単発', '突発(停止)', '非生産停止', 'ドカ停'],
                datasets: [{
                    data: timeTypes.map(type => times[type].minutes),
                    backgroundColor: ['#2563eb', '#10b981', '#f59e0b', '#ef4444'],
                    borderWidth: 0,
                    hoverOffset: 12
                }]
            },
            options: {
                cutout: '70%',
                plugins: {
                    legend: { display: false },
                    datalabels: {
                        color: '#fff',
                        font: { weight: '800', size: 10 },
                        formatter: (val) => {
                            const pct = val / totalTime * 100;
                            return pct > 5 ? Math.round(pct) + '%' : '';
                        },
                        textStrokeColor: 'rgba(0,0,0,0.3)',
                        textStrokeWidth: 1
                    },
                    tooltip: {
                        callbacks: {
                            label: (item) => ` ${item.label}: ${item.raw}分 (${(item.raw/totalTime*100).toFixed(1)}%)`
                        }
                    }
                }
            }
        });
    }

    getDashboardCardDefaultOrder() {
        return ['today', 'memo', 'alerts', 'flow', 'recent', 'time', 'chart', 'stock', 'counter', 'worst'];
    }

    getDashboardCardDefaultSizes() {
        return {
            today: 'l',
            memo: 'm',
            alerts: 'm',
            flow: 'm',
            recent: 'l',
            time: 'm',
            chart: 'm',
            stock: 'm',
            counter: 'm',
            worst: 'xl'
        };
    }

    getDashboardCardDefaultHeights() {
        return {
            today: 'auto',
            memo: 'auto',
            alerts: 'auto',
            flow: 'auto',
            recent: 'auto',
            time: 'auto',
            chart: 'auto',
            stock: 'auto',
            counter: 'auto',
            worst: 'auto'
        };
    }

    getDashboardCardColumnSpan(size) {
        return ({ s: 6, m: 8, l: 12, xl: 16 })[size] || 8;
    }

    getDashboardGridColumns() {
        return 24;
    }

    getDashboardGridRowHeight() {
        return 20;
    }

    getDashboardMaxGridRow() {
        return 48;
    }

    getDashboardCardOrder() {
        const defaults = this.getDashboardCardDefaultOrder();
        let saved = [];
        try {
            saved = JSON.parse(localStorage.getItem(this.backupStatusKey('dashboard_card_order')) || '[]');
        } catch {
            saved = [];
        }
        const clean = [...new Set(Array.isArray(saved) ? saved.filter(key => defaults.includes(key)) : [])];
        return [...clean, ...defaults.filter(key => !clean.includes(key))];
    }

    getDashboardCardSizes() {
        const defaults = this.getDashboardCardDefaultSizes();
        let saved = {};
        try {
            saved = JSON.parse(localStorage.getItem(this.backupStatusKey('dashboard_card_sizes')) || '{}') || {};
        } catch {
            saved = {};
        }
        const allowed = ['s', 'm', 'l', 'xl'];
        return Object.fromEntries(Object.keys(defaults).map(key => {
            const size = allowed.includes(saved[key]) ? saved[key] : defaults[key];
            return [key, size];
        }));
    }

    getDashboardCardHeights() {
        const defaults = this.getDashboardCardDefaultHeights();
        let saved = {};
        try {
            saved = JSON.parse(localStorage.getItem(this.backupStatusKey('dashboard_card_heights')) || '{}') || {};
        } catch {
            saved = {};
        }
        const allowed = ['low', 'auto', 'high'];
        return Object.fromEntries(Object.keys(defaults).map(key => {
            const height = allowed.includes(saved[key]) ? saved[key] : defaults[key];
            return [key, height];
        }));
    }

    isDashboardLayoutEditMode() {
        return localStorage.getItem('dashboard_layout_edit_mode') === 'true';
    }

    toggleDashboardLayoutEditMode() {
        const nextActive = !this.isDashboardLayoutEditMode();
        localStorage.setItem('dashboard_layout_edit_mode', nextActive ? 'true' : 'false');
        if (!nextActive) {
            this.dashboardOpenToolCardKey = null;
            document.querySelectorAll('.dashboard-reorderable.dashboard-tools-open').forEach(card => {
                card.classList.remove('dashboard-tools-open');
            });
        }
        this.renderDashboard();
    }

    resetDashboardLayout() {
        if (!confirm('ダッシュボードの配置・幅・高さを初期状態に戻しますか？')) return;
        localStorage.removeItem(this.backupStatusKey('dashboard_card_layout'));
        localStorage.removeItem(this.backupStatusKey('dashboard_card_sizes'));
        localStorage.removeItem(this.backupStatusKey('dashboard_card_heights'));
        localStorage.removeItem(this.backupStatusKey('dashboard_card_order'));
        localStorage.removeItem(this.backupStatusKey('dashboard_hidden_cards'));
        localStorage.removeItem(this.backupStatusKey('dashboard_hidden_card_restore_state'));
        this.renderDashboard();
        this.showToast?.('ダッシュボード配置を初期化しました');
    }

    updateDashboardLayoutModeButton() {
        const button = document.getElementById('dashboard-layout-mode-btn');
        const resetButton = document.getElementById('dashboard-layout-reset-btn');
        const hint = document.getElementById('dashboard-layout-hint');
        if (!button) return;
        const active = this.isDashboardLayoutEditMode();
        button.classList.toggle('active-toggle', active);
        button.innerHTML = active
            ? '<i class="fa-solid fa-check"></i> 配置編集中'
            : '<i class="fa-solid fa-up-down-left-right"></i> 配置編集';
        button.title = active ? '配置編集を終了' : 'カードの配置・幅・高さを編集';
        if (hint) hint.textContent = active ? 'ドラッグで移動。幅・高さ変更、不要カードの収納ができます' : '';
        if (resetButton) resetButton.hidden = !active;
        if (hint) hint.hidden = !active;
    }

    getDashboardCardLayout() {
        let saved = {};
        try {
            saved = JSON.parse(localStorage.getItem(this.backupStatusKey('dashboard_card_layout')) || '{}') || {};
        } catch {
            saved = {};
        }
        const defaults = this.getDashboardCardDefaultOrder();
        const cleaned = {};
        defaults.forEach(key => {
            const item = saved[key];
            if (!item) return;
            const col = Number(item.col);
            const row = Number(item.row);
            if (!Number.isFinite(col) || !Number.isFinite(row)) return;
            cleaned[key] = {
                col: Math.max(1, Math.min(this.getDashboardGridColumns(), col)),
                row: Math.max(1, Math.min(this.getDashboardMaxGridRow(), row))
            };
        });
        return cleaned;
    }

    saveDashboardCardLayout(layout) {
        localStorage.setItem(this.backupStatusKey('dashboard_card_layout'), JSON.stringify(layout || {}));
    }

    setupDashboardCardOrdering() {
        const container = document.getElementById('dashboard-widgets');
        if (!container) return;
        const order = this.getDashboardCardOrder();
        const sizes = this.getDashboardCardSizes();
        const heights = this.getDashboardCardHeights();
        const layout = this.getDashboardCardLayout();
        const editMode = this.isDashboardLayoutEditMode();
        const cards = Array.from(container.querySelectorAll('[data-dashboard-card]'));
        container.classList.toggle('dashboard-edit-mode', editMode);
        container.ondragover = event => this.handleDashboardContainerDragOver(event);
        container.ondrop = event => this.handleDashboardContainerDrop(event);
        const dashboardView = document.getElementById('view-dashboard');
        if (dashboardView) {
            dashboardView.ondragover = event => this.handleDashboardContainerDragOver(event);
            dashboardView.ondrop = event => this.handleDashboardContainerDrop(event);
        }
        cards.forEach(card => {
            const key = card.dataset.dashboardCard || '';
            card.style.order = String(Math.max(0, order.indexOf(key)));
            card.dataset.dashboardSize = sizes[key] || 'm';
            card.dataset.dashboardHeight = heights[key] || 'auto';
            this.applyDashboardCardGridPlacement(card, key, sizes[key] || 'm', layout[key]);
            card.draggable = false;
            card.title = card.title || '配置編集中はドラッグで移動できます';
            card.classList.add('dashboard-reorderable');
            if (this.dashboardOpenToolCardKey === key) {
                card.classList.add('dashboard-tools-open');
            }
            this.addDashboardCardToolToggle(card, key, sizes[key] || 'm', heights[key] || 'auto');
            card.onpointerdown = event => this.startDashboardCardPointerDrag(event);
            card.addEventListener('click', event => {
                if (this._dashboardSuppressClickUntil && Date.now() < this._dashboardSuppressClickUntil) {
                    event.preventDefault();
                    event.stopImmediatePropagation();
                }
            }, true);
        });
        this.updateDashboardLayoutModeButton();
        this.setupDashboardToolOutsideClose();
        // Wrapping alerts, loading fonts and switching screens can change a card's
        // height after the grid is first drawn. Re-measure the visible cards only.
        if (typeof ResizeObserver === 'function') {
            this._dashboardCardObserver ??= new ResizeObserver(() => this.scheduleDashboardCardRowSpans());
            this._dashboardCardObserver.disconnect();
            cards.forEach(card => this._dashboardCardObserver.observe(card));
        }
        this.scheduleDashboardCardRowSpans();
    }

    applyDashboardCardGridPlacement(card, key, size, placement) {
        const span = this.getDashboardCardColumnSpan(size);
        card.style.gridColumnStart = '';
        card.style.gridColumnEnd = `span ${span}`;
        card.style.gridRowStart = '';
        card.style.gridRowEnd = '';
        if (!placement || !Number.isFinite(Number(placement.col)) || !Number.isFinite(Number(placement.row))) return;
        const maxCol = this.getDashboardGridColumns() + 1 - span;
        const col = Math.max(1, Math.min(maxCol, Number(placement.col)));
        const row = Math.max(1, Math.min(this.getDashboardMaxGridRow(), Number(placement.row)));
        card.style.gridColumnStart = String(col);
        card.style.gridColumnEnd = `span ${span}`;
        card.style.gridRowStart = String(row);
    }

    scheduleDashboardCardRowSpans() {
        if (this._dashboardSpanUpdate) return;
        this._dashboardSpanUpdate = requestAnimationFrame(() => {
            this._dashboardSpanUpdate = null;
            this.updateDashboardCardRowSpans();
        });
    }

    updateDashboardCardRowSpans() {
        const container = document.getElementById('dashboard-widgets');
        if (!container?.clientWidth) return;
        const rowHeight = this.getDashboardGridRowHeight();
        const gap = Number.parseFloat(getComputedStyle(container).rowGap || '10') || 10;
        const cards = Array.from(container.querySelectorAll('[data-dashboard-card]'));
        const spans = cards.map(card => Math.max(4, Math.ceil((card.offsetHeight + gap) / (rowHeight + gap))));
        cards.forEach((card, index) => {
            const end = `span ${spans[index]}`;
            if (card.style.gridRowEnd !== end) card.style.gridRowEnd = end;
        });
    }

    addDashboardCardToolToggle(card, key, currentSize, currentHeight) {
        if (!key || card.querySelector('.dashboard-tool-toggle')) return;
        const labels = this.getDashboardCardLabels();
        const sizeLabels = [
            ['s', '小'],
            ['m', '中'],
            ['l', '大'],
            ['xl', '特大']
        ];
        const heightLabels = [
            ['low', '低め'],
            ['auto', '自動'],
            ['high', '広め']
        ];
        const toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'dashboard-tool-toggle';
        toggle.title = `${labels[key] || 'カード'}の表示設定`;
        toggle.innerHTML = '<i class="fa-solid fa-sliders"></i>';
        toggle.addEventListener('click', event => {
            event.stopPropagation();
            const willOpen = !card.classList.contains('dashboard-tools-open');
            document.querySelectorAll('.dashboard-reorderable.dashboard-tools-open').forEach(other => {
                if (other !== card) other.classList.remove('dashboard-tools-open');
            });
            this.dashboardOpenToolCardKey = willOpen ? key : null;
            card.classList.toggle('dashboard-tools-open');
            if (willOpen) card.classList.add('dashboard-tools-open');
        });
        const panel = document.createElement('div');
        panel.className = 'dashboard-card-tools';
        panel.setAttribute('aria-label', 'カード表示設定');
        panel.innerHTML = `
            <div class="dashboard-card-tool-group dashboard-size-control">
                <span>幅</span>
                ${sizeLabels.map(([size, label]) => (
                    `<button type="button" class="${size === currentSize ? 'active' : ''}" data-size="${size}" title="幅を${label}にする">${label}</button>`
                )).join('')}
            </div>
            <div class="dashboard-card-tool-group dashboard-height-control">
                <span>高</span>
                ${heightLabels.map(([height, label]) => (
                    `<button type="button" class="${height === currentHeight ? 'active' : ''}" data-height="${height}" title="高さを${label}にする">${label}</button>`
                )).join('')}
            </div>
            <button type="button" class="dashboard-hide-control" title="${this.escapeHtml(labels[key] || 'カード')}を収納">
                <i class="fa-solid fa-box-archive"></i>収納
            </button>
            <button type="button" class="dashboard-reset-card-control" title="${this.escapeHtml(labels[key] || 'カード')}の幅と高さを初期状態に戻す">
                <i class="fa-solid fa-rotate-left"></i>初期サイズ
            </button>
        `;
        panel.addEventListener('click', event => {
            event.stopPropagation();
            const sizeButton = event.target.closest('button[data-size]');
            if (sizeButton) {
                this.setDashboardCardSize(key, sizeButton.dataset.size);
                return;
            }
            const heightButton = event.target.closest('button[data-height]');
            if (heightButton) {
                this.setDashboardCardHeight(key, heightButton.dataset.height);
                return;
            }
            if (event.target.closest('.dashboard-hide-control')) {
                this.hideDashboardCard(key);
                return;
            }
            if (event.target.closest('.dashboard-reset-card-control')) {
                this.resetDashboardCardSizeHeight(key);
            }
        });
        card.appendChild(toggle);
        card.appendChild(panel);
    }

    setupDashboardToolOutsideClose() {
        if (this._dashboardToolOutsideCloseHandler) {
            document.removeEventListener('pointerdown', this._dashboardToolOutsideCloseHandler);
        }
        this._dashboardToolOutsideCloseHandler = (event) => {
            if (event.target.closest('.dashboard-tool-toggle, .dashboard-card-tools')) return;
            document.querySelectorAll('.dashboard-reorderable.dashboard-tools-open').forEach(card => {
                card.classList.remove('dashboard-tools-open');
            });
            this.dashboardOpenToolCardKey = null;
        };
        document.addEventListener('pointerdown', this._dashboardToolOutsideCloseHandler);
    }

    setDashboardCardSize(key, size) {
        if (!key || !['s', 'm', 'l', 'xl'].includes(size)) return;
        const sizes = this.getDashboardCardSizes();
        sizes[key] = size;
        localStorage.setItem(this.backupStatusKey('dashboard_card_sizes'), JSON.stringify(sizes));
        this.dashboardOpenToolCardKey = key;
        const layout = this.getDashboardCardLayout();
        if (layout[key]) {
            const span = this.getDashboardCardColumnSpan(size);
            layout[key].col = Math.max(1, Math.min(this.getDashboardGridColumns() + 1 - span, Number(layout[key].col) || 1));
            this.saveDashboardCardLayout(layout);
        }
        this.renderDashboard();
        this.showToast?.('カード幅を保存しました');
    }

    setDashboardCardHeight(key, height) {
        if (!key || !['low', 'auto', 'high'].includes(height)) return;
        const heights = this.getDashboardCardHeights();
        heights[key] = height;
        localStorage.setItem(this.backupStatusKey('dashboard_card_heights'), JSON.stringify(heights));
        this.dashboardOpenToolCardKey = key;
        this.renderDashboard();
        this.showToast?.('カード高さを保存しました');
    }

    resetDashboardCardSizeHeight(key) {
        if (!key) return;
        const defaultSizes = this.getDashboardCardDefaultSizes();
        const defaultHeights = this.getDashboardCardDefaultHeights();
        const sizes = this.getDashboardCardSizes();
        const heights = this.getDashboardCardHeights();
        sizes[key] = defaultSizes[key] || 'm';
        heights[key] = defaultHeights[key] || 'auto';
        localStorage.setItem(this.backupStatusKey('dashboard_card_sizes'), JSON.stringify(sizes));
        localStorage.setItem(this.backupStatusKey('dashboard_card_heights'), JSON.stringify(heights));
        this.dashboardOpenToolCardKey = key;
        this.renderDashboard();
        this.showToast?.('このカードの幅と高さを初期化しました');
    }

    flashDashboardAdjustedCard(key) {
        if (!key) return;
        requestAnimationFrame(() => {
            const card = document.querySelector(`[data-dashboard-card="${CSS.escape(key)}"]`);
            if (!card) return;
            card.classList.remove('dashboard-placement-flash');
            void card.offsetWidth;
            card.classList.add('dashboard-placement-flash');
            setTimeout(() => card.classList.remove('dashboard-placement-flash'), 1400);
        });
    }

    startDashboardCardPointerDrag(event) {
        if (event.button !== 0 || event.target?.closest?.('button, input, select, textarea, a, canvas, .dashboard-tool-toggle, .dashboard-card-tools')) {
            return;
        }
        if (!this.isDashboardLayoutEditMode()) return;
        const card = event.currentTarget;
        const key = card?.dataset?.dashboardCard || '';
        if (!key) return;
        const rect = card.getBoundingClientRect();
        this._dashboardPointerDrag = {
            card,
            key,
            startX: event.clientX,
            startY: event.clientY,
            offsetX: Math.max(0, event.clientX - rect.left),
            offsetY: Math.max(0, event.clientY - rect.top),
            active: false
        };
        this._dashboardPointerMoveHandler = this._dashboardPointerMoveHandler || (moveEvent => this.handleDashboardCardPointerMove(moveEvent));
        this._dashboardPointerUpHandler = this._dashboardPointerUpHandler || (upEvent => this.handleDashboardCardPointerUp(upEvent));
        document.addEventListener('pointermove', this._dashboardPointerMoveHandler);
        document.addEventListener('pointerup', this._dashboardPointerUpHandler, { once: true });
        document.addEventListener('pointercancel', this._dashboardPointerUpHandler, { once: true });
    }

    beginDashboardCardPointerDrag(event) {
        const state = this._dashboardPointerDrag;
        if (!state || state.active) return;
        state.active = true;
        this._draggingDashboardCard = state.key;
        this._dashboardDropHandled = false;
        this._dashboardDragOffset = { x: state.offsetX, y: state.offsetY };
        state.card.classList.add('dragging');
        document.getElementById('dashboard-widgets')?.classList.add('dashboard-drag-active');
        const rect = state.card.getBoundingClientRect();
        const ghost = state.card.cloneNode(true);
        ghost.classList.add('dashboard-drag-ghost');
        ghost.removeAttribute('id');
        ghost.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
        ghost.style.width = `${rect.width}px`;
        ghost.style.height = `${rect.height}px`;
        document.body.appendChild(ghost);
        this._dashboardDragGhost = ghost;
        this.moveDashboardDragGhost(event);
    }

    moveDashboardDragGhost(event) {
        const state = this._dashboardPointerDrag;
        const ghost = this._dashboardDragGhost;
        if (!state || !ghost) return;
        const left = event.clientX - state.offsetX;
        const top = event.clientY - state.offsetY;
        ghost.style.left = `${left}px`;
        ghost.style.top = `${top}px`;
        this.updateDashboardSnapGuide();
        const container = document.getElementById('dashboard-widgets');
        if (container) {
            const containerRect = container.getBoundingClientRect();
            const bottom = top - containerRect.top + container.scrollTop + ghost.offsetHeight + 24;
            if (bottom > container.offsetHeight) {
                container.style.minHeight = `${Math.ceil(bottom)}px`;
            }
        }
    }

    getDashboardGridMetrics() {
        const container = document.getElementById('dashboard-widgets');
        if (!container) return null;
        const rect = container.getBoundingClientRect();
        const gap = Number.parseFloat(getComputedStyle(container).columnGap || '10') || 10;
        const columns = this.getDashboardGridColumns();
        const colWidth = (rect.width - gap * (columns - 1)) / columns;
        return { container, rect, gap, columns, colWidth, rowHeight: this.getDashboardGridRowHeight() };
    }

    ensureDashboardSnapGuide() {
        const container = document.getElementById('dashboard-widgets');
        if (!container) return null;
        let guide = container.querySelector('.dashboard-snap-guide');
        if (!guide) {
            guide = document.createElement('div');
            guide.className = 'dashboard-snap-guide';
            container.appendChild(guide);
        }
        return guide;
    }

    updateDashboardSnapGuide() {
        const state = this._dashboardPointerDrag;
        const ghost = this._dashboardDragGhost;
        const metrics = this.getDashboardGridMetrics();
        const guide = this.ensureDashboardSnapGuide();
        if (!state || !ghost || !metrics || !guide) return;
        const size = this.getDashboardCardSizes()[state.key] || 'm';
        const span = this.getDashboardCardColumnSpan(size);
        const ghostRect = ghost.getBoundingClientRect();
        const localX = ghostRect.left - metrics.rect.left + metrics.container.scrollLeft;
        const localY = ghostRect.top - metrics.rect.top + metrics.container.scrollTop;
        const pos = this.getDashboardGridPositionFromLocalPoint(localX, localY, size);
        if (!pos) return;
        const guideHeight = Math.max(56, ghost.offsetHeight || 80);
        const blocked = this.isDashboardPlacementOverlapping(pos, size, guideHeight, state.key);
        state.blocked = blocked;
        guide.style.display = 'block';
        guide.classList.toggle('blocked', blocked);
        guide.style.left = `${(pos.col - 1) * (metrics.colWidth + metrics.gap)}px`;
        guide.style.top = `${(pos.row - 1) * (metrics.rowHeight + metrics.gap)}px`;
        guide.style.width = `${metrics.colWidth * span + metrics.gap * (span - 1)}px`;
        guide.style.height = `${guideHeight}px`;
    }

    handleDashboardCardPointerMove(event) {
        const state = this._dashboardPointerDrag;
        if (!state) return;
        const distance = Math.hypot(event.clientX - state.startX, event.clientY - state.startY);
        if (!state.active && distance < 2) return;
        if (!state.active) this.beginDashboardCardPointerDrag(event);
        this.moveDashboardDragGhost(event);
        event.preventDefault();
    }

    handleDashboardCardPointerUp(event) {
        document.removeEventListener('pointermove', this._dashboardPointerMoveHandler);
        document.removeEventListener('pointercancel', this._dashboardPointerUpHandler);
        const state = this._dashboardPointerDrag;
        if (!state) return;
        if (state.active) {
            const saved = this.saveDashboardCardPositionFromGhost(state.key);
            this._dashboardSuppressClickUntil = Date.now() + 350;
            this.finishDashboardCardDrag();
            if (saved) {
                const adjusted = this._dashboardPlacementAdjusted;
                this._dashboardPlacementAdjusted = false;
                this.renderDashboard();
                if (adjusted) this.flashDashboardAdjustedCard(state.key);
                this.showToast?.(adjusted ? '重ならない近くの空き位置へ配置しました' : 'カード位置を保存しました');
            } else {
                this.showToast?.('他のカードと重なるため置けません');
            }
            event.preventDefault();
        }
        this._dashboardPointerDrag = null;
    }

    startDashboardCardDrag(event) {
        if (event.target?.closest?.('button, input, select, textarea, a, canvas, .dashboard-tool-toggle, .dashboard-card-tools')) {
            event.preventDefault();
            return;
        }
        const card = event.currentTarget;
        this._draggingDashboardCard = card?.dataset?.dashboardCard || '';
        this._dashboardDropHandled = false;
        const rect = card.getBoundingClientRect();
        this._dashboardDragOffset = {
            x: Math.max(0, event.clientX - rect.left),
            y: Math.max(0, event.clientY - rect.top)
        };
        card?.classList.add('dragging');
        document.getElementById('dashboard-widgets')?.classList.add('dashboard-drag-active');
        if (event.dataTransfer) {
            event.dataTransfer.effectAllowed = 'move';
            event.dataTransfer.setData('text/plain', this._draggingDashboardCard);
            event.dataTransfer.setDragImage(card, this._dashboardDragOffset.x, this._dashboardDragOffset.y);
        }
    }

    handleDashboardCardDragOver(event) {
        if (!this._draggingDashboardCard) return;
        event.preventDefault();
        if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
    }

    handleDashboardCardDragLeave(event) {
        event.currentTarget?.classList.remove('drag-over');
    }

    handleDashboardContainerDragOver(event) {
        if (!this._draggingDashboardCard) return;
        event.preventDefault();
        if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
    }

    getDashboardDropGridPosition(event, size) {
        const container = document.getElementById('dashboard-widgets');
        if (!container) return null;
        const rect = container.getBoundingClientRect();
        const gap = Number.parseFloat(getComputedStyle(container).columnGap || '10') || 10;
        const span = this.getDashboardCardColumnSpan(size);
        const columns = this.getDashboardGridColumns();
        const colWidth = (rect.width - gap * (columns - 1)) / columns;
        const offset = this._dashboardDragOffset || { x: 0, y: 0 };
        const x = Math.max(0, event.clientX - rect.left + container.scrollLeft - offset.x);
        const y = Math.max(0, event.clientY - rect.top + container.scrollTop - offset.y);
        const col = Math.max(1, Math.min(columns + 1 - span, Math.floor(x / (colWidth + gap)) + 1));
        const rowHeight = this.getDashboardGridRowHeight();
        const row = Math.max(1, Math.min(this.getDashboardMaxGridRow(), Math.floor(y / (rowHeight + gap)) + 1));
        return { col, row, span, colWidth, gap };
    }

    getDashboardGridPositionFromLocalPoint(x, y, size) {
        const container = document.getElementById('dashboard-widgets');
        if (!container) return null;
        const gap = Number.parseFloat(getComputedStyle(container).columnGap || '10') || 10;
        const span = this.getDashboardCardColumnSpan(size);
        const columns = this.getDashboardGridColumns();
        const colWidth = (container.getBoundingClientRect().width - gap * (columns - 1)) / columns;
        const col = Math.max(1, Math.min(columns + 1 - span, Math.floor(Math.max(0, x) / (colWidth + gap)) + 1));
        const rowHeight = this.getDashboardGridRowHeight();
        const row = Math.max(1, Math.min(this.getDashboardMaxGridRow(), Math.floor(Math.max(0, y) / (rowHeight + gap)) + 1));
        return { col, row };
    }

    getDashboardPlacementPixelRect(pos, size, height) {
        const metrics = this.getDashboardGridMetrics();
        if (!metrics || !pos) return null;
        const span = this.getDashboardCardColumnSpan(size);
        return {
            left: (pos.col - 1) * (metrics.colWidth + metrics.gap),
            top: (pos.row - 1) * (metrics.rowHeight + metrics.gap),
            width: metrics.colWidth * span + metrics.gap * (span - 1),
            height: Math.max(56, height || 80)
        };
    }

    dashboardRectsOverlap(a, b) {
        const overlapX = Math.max(0, Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left));
        const overlapY = Math.max(0, Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top));
        return overlapX > 8 && overlapY > 8;
    }

    isDashboardPlacementOverlapping(pos, size, height, from) {
        const container = document.getElementById('dashboard-widgets');
        const metrics = this.getDashboardGridMetrics();
        const target = this.getDashboardPlacementPixelRect(pos, size, height);
        if (!container || !metrics || !target) return false;
        return Array.from(container.querySelectorAll('[data-dashboard-card]')).some(card => {
            if (card.dataset.dashboardCard === from) return false;
            const rect = card.getBoundingClientRect();
            const other = {
                left: rect.left - metrics.rect.left + container.scrollLeft,
                top: rect.top - metrics.rect.top + container.scrollTop,
                width: rect.width,
                height: rect.height
            };
            return this.dashboardRectsOverlap(target, other);
        });
    }

    findNearestDashboardOpenPlacement(pos, size, height, from) {
        if (!pos) return null;
        const span = this.getDashboardCardColumnSpan(size);
        const maxCol = this.getDashboardGridColumns() + 1 - span;
        const maxRow = this.getDashboardMaxGridRow();
        const start = {
            col: Math.max(1, Math.min(maxCol, Number(pos.col) || 1)),
            row: Math.max(1, Math.min(maxRow, Number(pos.row) || 1))
        };
        if (!this.isDashboardPlacementOverlapping(start, size, height, from)) {
            return { ...start, adjusted: false };
        }
        const candidates = [];
        for (let row = 1; row <= maxRow; row += 1) {
            for (let col = 1; col <= maxCol; col += 1) {
                const candidate = { col, row };
                if (this.isDashboardPlacementOverlapping(candidate, size, height, from)) continue;
                const dx = col - start.col;
                const dy = row - start.row;
                candidates.push({
                    ...candidate,
                    adjusted: true,
                    score: dx * dx + dy * dy * 1.15 + Math.abs(dx) * 0.08 + Math.abs(dy) * 0.12
                });
            }
        }
        candidates.sort((a, b) => a.score - b.score || a.row - b.row || a.col - b.col);
        return candidates[0] || null;
    }

    saveDashboardCardPositionFromGhost(from) {
        const container = document.getElementById('dashboard-widgets');
        const ghost = this._dashboardDragGhost;
        this._dashboardPlacementAdjusted = false;
        if (!from || !container || !ghost) return false;
        const containerRect = container.getBoundingClientRect();
        const ghostRect = ghost.getBoundingClientRect();
        const size = this.getDashboardCardSizes()[from] || 'm';
        const localX = ghostRect.left - containerRect.left + container.scrollLeft;
        const localY = ghostRect.top - containerRect.top + container.scrollTop;
        const pos = this.getDashboardGridPositionFromLocalPoint(localX, localY, size);
        if (!pos) return false;
        const openPos = this.findNearestDashboardOpenPlacement(pos, size, ghostRect.height, from);
        if (!openPos) return false;
        this._dashboardPlacementAdjusted = !!openPos.adjusted;
        const layout = this.getDashboardCardLayout();
        layout[from] = { col: openPos.col, row: openPos.row };
        this.saveDashboardCardLayout(layout);
        return true;
    }

    saveDashboardCardPositionFromEvent(event, from) {
        const container = document.getElementById('dashboard-widgets');
        this._dashboardPlacementAdjusted = false;
        if (!from || !container || !event || !Number.isFinite(event.clientX) || !Number.isFinite(event.clientY)) return false;
        if (event.clientX <= 0 && event.clientY <= 0) return false;
        const dragging = container.querySelector(`[data-dashboard-card="${from}"]`);
        const size = dragging?.dataset.dashboardSize || this.getDashboardCardSizes()[from] || 'm';
        const pos = this.getDashboardDropGridPosition(event, size);
        if (!pos) return false;
        const openPos = this.findNearestDashboardOpenPlacement(pos, size, dragging?.offsetHeight || 80, from);
        if (!openPos) return false;
        this._dashboardPlacementAdjusted = !!openPos.adjusted;
        const layout = this.getDashboardCardLayout();
        layout[from] = { col: openPos.col, row: openPos.row };
        this.saveDashboardCardLayout(layout);
        return true;
    }

    handleDashboardContainerDrop(event) {
        event.preventDefault();
        const from = this._draggingDashboardCard || event.dataTransfer?.getData('text/plain') || '';
        if (!from) return;
        this._dashboardDropHandled = this.saveDashboardCardPositionFromEvent(event, from);
        this.finishDashboardCardDrag();
        this.renderDashboard();
        const adjusted = this._dashboardPlacementAdjusted;
        this._dashboardPlacementAdjusted = false;
        if (adjusted) this.flashDashboardAdjustedCard(from);
        this.showToast?.(adjusted ? '重ならない近くの空き位置へ配置しました' : 'カード位置を保存しました');
    }

    handleDashboardCardDragEnd(event) {
        const from = this._draggingDashboardCard;
        if (from && !this._dashboardDropHandled && this.saveDashboardCardPositionFromEvent(event, from)) {
            this.finishDashboardCardDrag();
            this.renderDashboard();
            const adjusted = this._dashboardPlacementAdjusted;
            this._dashboardPlacementAdjusted = false;
            if (adjusted) this.flashDashboardAdjustedCard(from);
            this.showToast?.(adjusted ? '重ならない近くの空き位置へ配置しました' : 'カード位置を保存しました');
            return;
        }
        this.finishDashboardCardDrag();
    }

    finishDashboardCardDrag() {
        this._draggingDashboardCard = '';
        this._dashboardDragOffset = null;
        this._dashboardDropHandled = false;
        this._dashboardDragGhost?.remove();
        this._dashboardDragGhost = null;
        document.querySelector('.dashboard-snap-guide')?.remove();
        document.getElementById('dashboard-widgets')?.classList.remove('dashboard-drag-active');
        document.querySelectorAll('.dashboard-reorderable.dragging, .dashboard-reorderable.drag-over').forEach(el => {
            el.classList.remove('dragging', 'drag-over');
        });
    }

    addDokateiCounter() {
        if (!store.activeData.dokateiCounters) store.activeData.dokateiCounters = [];
        store.activeData.dokateiCounters.push({ location: '', lastDate: '' });
        store.save();
        this.renderDashboard();
    }

    removeDokateiCounter(index) {
        if (!store.activeData.dokateiCounters) return;
        if (confirm('このカウンターを削除しますか？')) {
            store.activeData.dokateiCounters.splice(index, 1);
            store.save();
            this.renderDashboard();
        }
    }

    updateDokateiCounter(index, field, value) {
        if (!store.activeData.dokateiCounters) {
            store.activeData.dokateiCounters = [
                { location: '', lastDate: '' },
                { location: '', lastDate: '' }
            ];
        }
        if (store.activeData.dokateiCounters[index]) {
            store.activeData.dokateiCounters[index][field] = value;
            store.save();
            this.renderDashboard();
        }
    }
    }

    for (const name of Object.getOwnPropertyNames(MaintenanceAppAnalysisDashboardMethods.prototype)) {
        if (name !== 'constructor') {
            MaintenanceApp.prototype[name] = MaintenanceAppAnalysisDashboardMethods.prototype[name];
        }
    }
})();
