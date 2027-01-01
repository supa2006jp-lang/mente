(function () {
    if (typeof MaintenanceApp === 'undefined') return;

    class MaintenanceAppRankingGuideMethods extends MaintenanceApp {
    getGuideManagementCardColor() {
        const color = String(localStorage.getItem('guide_management_card_color') || '#ffffff').trim().toLowerCase();
        return /^#[0-9a-f]{6}$/.test(color) ? color : '#ffffff';
    }

    getGuideManagementCardGradientSettings() {
        const color = String(localStorage.getItem('guide_management_card_gradient_color') || '#bfdbfe').trim().toLowerCase();
        const angle = Number(localStorage.getItem('guide_management_card_gradient_angle') || 135);
        const strength = Math.max(10, Math.min(100, Number(localStorage.getItem('guide_management_card_gradient_strength') || 100)));
        return {
            enabled: localStorage.getItem('guide_management_card_gradient_enabled') === '1',
            color: /^#[0-9a-f]{6}$/.test(color) ? color : '#bfdbfe',
            angle: [90, 135, 180, 225].includes(angle) ? angle : 135,
            strength: Number.isFinite(strength) ? strength : 100
        };
    }

    applyGuideManagementCardColor(color = this.getGuideManagementCardColor()) {
        const safeColor = /^#[0-9a-f]{6}$/i.test(String(color)) ? String(color).toLowerCase() : '#ffffff';
        const gradient = this.getGuideManagementCardGradientSettings();
        const container = document.getElementById('guides-container');
        if (container) {
            container.style.setProperty('--guide-management-card-color', safeColor);
            container.style.setProperty('--guide-management-card-gradient-color', gradient.color);
            container.style.setProperty('--guide-management-card-gradient-angle', String(gradient.angle) + 'deg');
            container.style.setProperty('--guide-management-card-gradient-strength', String(gradient.strength) + '%');
            const relativeLuminance = value => {
                const channels = value.match(/[0-9a-f]{2}/gi).map(item => parseInt(item, 16) / 255);
                const linear = channels.map(channel => channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4));
                return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
            };
            const secondaryWeight = gradient.enabled ? gradient.strength / 200 : 0;
            const luminance = relativeLuminance(safeColor) * (1 - secondaryWeight) + relativeLuminance(gradient.color) * secondaryWeight;
            const useLightText = luminance < 0.24;
            container.classList.toggle('guide-card-color-custom', safeColor !== '#ffffff' || gradient.enabled);
            container.classList.toggle('guide-card-gradient-active', gradient.enabled);
            container.classList.toggle('guide-card-color-dark', useLightText);
            container.dataset.cardTextTone = useLightText ? 'light' : 'dark';
        }
        const colorInput = document.getElementById('guide-management-card-color');
        const gradientInput = document.getElementById('guide-management-card-gradient-color');
        const angleInput = document.getElementById('guide-management-card-gradient-angle');
        const strengthInput = document.getElementById('guide-management-card-gradient-strength');
        const strengthValue = document.getElementById('guide-management-card-gradient-strength-value');
        const toggle = document.getElementById('guide-management-card-gradient-toggle');
        if (colorInput) colorInput.value = safeColor;
        if (gradientInput) gradientInput.value = gradient.color;
        if (angleInput) angleInput.value = String(gradient.angle);
        if (strengthInput) strengthInput.value = String(gradient.strength);
        if (strengthValue) strengthValue.textContent = String(gradient.strength) + '%';
        if (toggle) {
            toggle.setAttribute('aria-pressed', gradient.enabled ? 'true' : 'false');
            toggle.closest('.guide-card-color-control')?.classList.toggle('gradient-active', gradient.enabled);
        }
    }

    setGuideManagementCardColor(color) {
        const safeColor = /^#[0-9a-f]{6}$/i.test(String(color)) ? String(color).toLowerCase() : '#ffffff';
        localStorage.setItem('guide_management_card_color', safeColor);
        this.applyGuideManagementCardColor(safeColor);
    }

    setGuideManagementCardGradientColor(color) {
        const safeColor = /^#[0-9a-f]{6}$/i.test(String(color)) ? String(color).toLowerCase() : '#bfdbfe';
        localStorage.setItem('guide_management_card_gradient_color', safeColor);
        this.applyGuideManagementCardColor();
    }

    setGuideManagementCardGradientAngle(angle) {
        const safeAngle = [90, 135, 180, 225].includes(Number(angle)) ? Number(angle) : 135;
        localStorage.setItem('guide_management_card_gradient_angle', String(safeAngle));
        this.applyGuideManagementCardColor();
    }

    setGuideManagementCardGradientStrength(strength) {
        const safeStrength = Math.max(10, Math.min(100, Number(strength) || 100));
        localStorage.setItem('guide_management_card_gradient_strength', String(safeStrength));
        this.applyGuideManagementCardColor();
    }

    toggleGuideManagementCardGradient(force = null) {
        const current = this.getGuideManagementCardGradientSettings().enabled;
        const enabled = typeof force === 'boolean' ? force : !current;
        localStorage.setItem('guide_management_card_gradient_enabled', enabled ? '1' : '0');
        this.applyGuideManagementCardColor();
    }

    resetGuideManagementCardColor() {
        ['guide_management_card_color', 'guide_management_card_gradient_enabled', 'guide_management_card_gradient_color', 'guide_management_card_gradient_angle', 'guide_management_card_gradient_strength'].forEach(key => localStorage.removeItem(key));
        this.applyGuideManagementCardColor('#ffffff');
    }
    // --- Phase 4: Ranking ---
    openRankingMachineHistory(group, period, line, dates) {
        const machineFilter = document.getElementById('hist-filter-machine');
        if (!group.id || ![...machineFilter.options].some(option => option.value === group.id)) {
            this.openEvidenceRecords(group.records, `${group.name}の故障履歴`);
            return;
        }
        this.beginHistoryPreview('ranking', dates || this.getPeriodDateState('ranking'));
        this._viewSearchQueries ||= Object.create(null);
        this._viewSearchQueries.history = '';
        this.switchView('history');
        this.clearHistoryFilters(false);
        if (period === 'custom' || period === 'custom_range') {
            const range = period === 'custom' ? { since: dates.since } : { start: dates.start, end: dates.end };
            this.setPeriodDateState(range, 'history');
            this.updateHistoryPeriodOptions();
        }
        document.getElementById('hist-filter-period').value = period;
        this.rememberPeriodChoice(document.getElementById('hist-filter-period'));
        document.getElementById('hist-filter-type').value = 'suddenBundle';
        machineFilter.value = group.id;
        const lineFilter = document.getElementById('hist-filter-line');
        if (![...lineFilter.options].some(option => option.value === line)) lineFilter.add(new Option(this.getLineLabel(line), line));
        lineFilter.value = line;
        this.renderHistory('');
    }

    renderRanking() {
        const container = document.getElementById('ranking-container');
        if (!container) return;
        container.style.cssText = 'display:block; width:100%;';

        const period = document.getElementById('ranking-filter-period')?.value || 'this_month';
        const lineFilter = document.getElementById('ranking-filter-line')?.value || 'all';
        const faults = store.getHistory({}).filter(h => this.isTroubleHistoryForDetail(h));
        const inPeriod = this.filterHistoryByPeriod(faults, period, 'ranking');
        const machines = store.getMachines(true);
        const history = this.filterWorkTimeRecordsByLine(inPeriod, lineFilter, machines);
        const machinesById = new Map(machines.map(m => [String(m.id), m]));
        const machineGroups = new Map();
        const catMap = Object.create(null);
        const causeWords = Object.create(null);

        for (const h of history) {
            const id = String(h.machineId ?? '');
            const line = String(h.lineNo ?? '') || String(machinesById.get(id)?.lineNo ?? '');
            const key = this.getHistoryEquipmentGroupKey(h);
            if (!machineGroups.has(key)) {
                const machine = this.getHistoryMachine(h, machinesById.get(id) || null);
                machineGroups.set(key, { key, id, name: machine?.name || '機械不明', model: machine?.model || '', lines: new Set(), records: [] });
            }
            const group = machineGroups.get(key);
            if (line) group.lines.add(line);
            group.records.push(h);
            const cat = h.category || 'other';
            catMap[cat] = (catMap[cat] || 0) + 1;
            if (h.cause) {
                h.cause.split(/[\s、。・,]+/).filter(w => w.length >= 2).forEach(w => {
                    causeWords[w] = (causeWords[w] || 0) + 1;
                });
            }
        }

        const metrics = { count: ['故障回数','件'], minutes: ['合計作業時間','分'], cost: ['修理費用','円'] };
        const metric = Object.hasOwn(metrics,this.rankingMetric) ? this.rankingMetric : 'count';
        const [metricName, unit] = metrics[metric];
        const byMachine = [...machineGroups.values()];
        const parts = metric === 'cost' ? MaintenanceStore.indexPartCards(store.activeData.partsMaster || []) : null;
        let unknownTime = 0, missingPrices = 0, estimated = 0;
        for (const group of byMachine) {
            group.value = group.records.length;
            if (metric === 'count') continue;
            let sum = 0, missing = 0, prices = 0, estimates = 0;
            for (const record of group.records) {
                if (metric === 'minutes') {
                    const facts = this.getWorkTimeRecordFacts(record);
                    if (facts.unknownTime) missing++;
                    else sum += facts.minutes;
                } else {
                    const items = (record.replacedParts || []).map(item => this.getHistoryPartCostItem(item, parts));
                    const cost = this.calculateHistoryCost(record, items);
                    sum += cost.total;
                    if (cost.unknownTime) missing++;
                    prices += cost.missingPriceCount;
                    if (cost.laborEstimated) estimates++;
                }
            }
            group.value = missing === group.records.length && !sum ? null : metric === 'cost' ? Math.round(sum) : sum;
            group.note = [missing && `時間未入力 ${missing}件`, prices && `単価不明 ${prices}点`, estimates && `人数推定 ${estimates}件`].filter(Boolean).join(' ／ ');
            unknownTime += missing;
            missingPrices += prices;
            estimated += estimates;
        }
        const ranked = byMachine.sort((a,b) => (b.value ?? -1) - (a.value ?? -1) || b.records.length - a.records.length);
        const explanation = metric === 'minutes' ? '故障ごとの作業時間を合計。複数人の作業も1回分です。'
            : metric === 'cost' ? '修理費用は部品代と作業人数分の人件費の合計です。' : '';
        const gaps = [unknownTime && `時間未入力 ${unknownTime}件`, missingPrices && `単価不明 ${missingPrices}点`,
            estimated && `人数未入力のため1人で推定 ${estimated}件`].filter(Boolean).join(' ／ ');
        const metricLabel = metric === 'count' ? metricName : metricName + '（' + unit + '）';
        const catLabels = { machine: '機械修理', electric: '電気系', adjust: '調整', parts: '部品交換', clean: '清掃・給油', other: 'その他' };
        const catColors  = { machine: '#3b82f6', electric: '#f59e0b', adjust: '#10b981', parts: '#8b5cf6', clean: '#06b6d4', other: '#94a3b8' };
        const topCauses = Object.entries(causeWords).sort((a,b) => b[1]-a[1]).slice(0, 10);

        for (const canvas of container.querySelectorAll('canvas')) Chart.getChart(canvas)?.destroy();
        container.innerHTML = `
            <div style="margin-bottom:24px; display:flex; flex-wrap:wrap; gap:.5rem; justify-content:space-between; align-items:center;">
                <div style="background:linear-gradient(135deg, var(--primary), var(--primary-dark)); color:#fff; padding:8px 20px; border-radius:30px; font-size:0.85rem; font-weight:800; box-shadow:0 4px 15px rgba(37,99,235,0.2);">
                    <i class="fa-solid fa-calendar-check" style="margin-right:8px;"></i>
                    集計期間: ${this.getPeriodLabel(period, 'ranking')} (故障 ${history.length}件)
                </div>
                <button class="secondary-btn" style="padding:8px 16px; font-weight:800;" onclick="app.openTroubleComparisonModal()">
                    <i class="fa-solid fa-magnifying-glass-chart"></i> 期間を比較
                </button>
            </div>

            <div class="fault-ranking-toolbar">
                <div role="group" aria-label="故障ランキングの集計方法">
                    ${Object.entries(metrics).map(([key,[title]]) => `<button type="button" data-rank-by="${key}" aria-pressed="${key === metric}">${title}</button>`).join('')}
                </div>
                ${explanation ? `<p>${explanation}${gaps ? ' ' + gaps + '。' : ''}${unknownTime || missingPrices ? '未入力分は除外し、判明分のみ集計します。' : ''}</p>` : ''}
            </div>
            <div class="ranking-visual-grid">
                <!-- Visual Bar Chart -->
                <div class="ranking-chart-card">
                    <div style="font-size:1rem; font-weight:900; margin-bottom:20px; color:var(--text-main); display:flex; align-items:center; gap:8px;">
                        <i class="fa-solid fa-chart-bar" style="color:var(--primary);"></i> ${metricName} 上位10台
                    </div>
                    <div class="ranking-chart-container">
                        <canvas id="ranking-freq-chart"></canvas>
                    </div>
                </div>

                <!-- Cause Keywords -->
                <div class="card" style="padding:24px;">
                    <div style="font-size:1rem; font-weight:900; margin-bottom:16px; color:var(--text-main); display:flex; align-items:center; gap:8px;">
                        <i class="fa-solid fa-key" style="color:var(--secondary);"></i> 頻出原因キーワード
                    </div>
                    <div style="display:flex; flex-wrap:wrap; gap:10px;">
                        ${topCauses.map(([w, cnt], i) => `
                            <div style="padding:8px 16px; background:${i<3?'var(--secondary-light)':'var(--background)'}; border-radius:12px; border:1.5px solid ${i<3?'var(--secondary)':'var(--border)'}; font-size:${i<3?'1rem':'0.8rem'}; font-weight:800; color:${i<3?'var(--secondary)':'var(--text-main)'};">
                                ${this.escapeHtml(w)} <span style="font-size:0.7em; opacity:0.7;">${cnt}</span>
                            </div>
                        `).join('') || '<div style="color:var(--text-light); padding:20px;">なし</div>'}
                    </div>
                </div>
            </div>

            <div class="fault-ranking-bottom">
                <!-- Machine list -->
                <div class="card" style="padding:24px;">
                    <div style="font-size:1rem; font-weight:900; margin-bottom:16px; color:var(--text-main); display:flex; align-items:center; gap:8px;">
                        <i class="fa-solid fa-fire-flame-curved" style="color:var(--danger);"></i> ${metricName} 上位5台
                    </div>
                    ${ranked.length === 0 ? '<div style="color:var(--text-light); text-align:center; padding:40px;">データなし</div>' : ranked.slice(0, 5).map((m, i) => `
                        <button type="button" class="hover-shadow" data-ranking-machine="${this.escapeHtml(m.id)}" data-ranking-group="${this.escapeHtml(m.key)}" style="display:flex; width:100%; text-align:left; align-items:center; gap:12px; padding:12px; background:${i===0?'#fff1f2':'var(--background)'}; border-radius:16px; margin-bottom:10px; border:${i===0?'2px solid #fecaca':'1px solid var(--border)'};">
                            <div style="font-size:1.8rem; width:40px; text-align:center;">${i===0?'🥇':i===1?'🥈':i===2?'🥉':i+1}</div>
                            <div style="flex:1;">
                                <div style="font-weight:900;">${[...m.lines].sort((a, b) => a.localeCompare(b, 'ja', { numeric: true })).map(line => `<small class="line-filter-badge">${this.escapeHtml(this.getLineLabel(line))}</small> `).join('')}${this.escapeHtml(m.name)}</div>
                                <div style="font-size:0.75rem; color:var(--text-light);">${this.escapeHtml(MaintenanceApp.toHalfWidthLower(m.model))}</div>
                            </div>
                            <div style="text-align:right;">
                                <div style="font-size:1.6rem; font-weight:950; color:var(--danger);">${m.value == null ? '—' : m.value.toLocaleString('ja-JP',{maximumFractionDigits:2})}<span style="font-size:0.8rem;">${unit}</span></div>
                                ${metric !== 'count' ? `<small>故障 ${m.records.length}件</small>` : ''}
                                ${m.note ? `<small class="fault-rank-note">${m.note}</small>` : ''}
                            </div>
                        </button>
                    `).join('')}
                </div>

                <!-- Category Chart -->
                <div class="card" style="padding:24px;">
                    <div style="font-size:1rem; font-weight:900; margin-bottom:20px; color:var(--text-main); display:flex; align-items:center; gap:8px;">
                        <i class="fa-solid fa-chart-pie" style="color:var(--primary);"></i> 故障箇所の内訳
                    </div>
                            <div class="fault-rank-categories">
                        <div style="width:140px; height:140px; justify-self:center;">
                            <canvas id="ranking-cat-pie"></canvas>
                        </div>
                        <div style="font-size:0.8rem;">
                        ${Object.entries(catMap).sort((a,b)=>b[1]-a[1]).map(([cat, cnt]) => `
                            <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
                                <span><i class="fa-solid fa-circle" style="color:${catColors[cat]}; font-size:0.6rem;"></i> ${this.escapeHtml(catLabels[cat] || cat)}</span>
                                <b>${cnt}件</b>
                            </div>
                        `).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;

        for (const button of container.querySelectorAll('[data-rank-by]')) {
            button.onclick = () => {
                this.rankingMetric = button.dataset.rankBy;
                this.renderRanking();
                container.querySelector('[data-rank-by][aria-pressed="true"]')?.focus({ preventScroll:true });
            };
        }
        const dates = this.getPeriodDateState('ranking');
        const openMachine = group => this.openRankingMachineHistory(group, period, lineFilter, dates);
        for (const button of container.querySelectorAll('[data-ranking-machine]')) {
            button.onclick = () => openMachine(machineGroups.get(button.dataset.rankingGroup));
        }
        const freqCtx = container.querySelector('#ranking-freq-chart');
        const catCtx = container.querySelector('#ranking-cat-pie');
        setTimeout(() => {
            if (!freqCtx.isConnected) return;
            if (ranked.length > 0) {
                new Chart(freqCtx, {
                    type: 'bar',
                    data: {
                        labels: ranked.slice(0, 10).map(m => {
                            const label = `${m.name} [${MaintenanceApp.toHalfWidthLower(m.model || '')}]`;
                            const [line] = m.lines;
                            return !m.id && line ? `${label}（${this.getLineLabel(line)}）` : label;
                        }),
                        datasets: [{
                            label: metricLabel,
                            data: ranked.slice(0, 10).map(m => m.value),
                            backgroundColor: ranked.slice(0, 10).map((m, i) => i === 0 ? '#ef4444' : '#60a5fa'),
                            borderRadius: 6
                        }]
                    },
                    options: {
                        indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } },
                        onClick: (_event, items) => { if (items.length) openMachine(ranked[items[0].index]); }
                    }
                });
            }
            if (catCtx) {
                const sortedCats = Object.entries(catMap).sort((a,b)=>b[1]-a[1]);
                new Chart(catCtx, {
                    type: 'doughnut',
                    data: {
                        labels: sortedCats.map(([c]) => catLabels[c] || c),
                        datasets: [{ data: sortedCats.map(([,n]) => n), backgroundColor: sortedCats.map(([c]) => catColors[c] || '#94a3b8') }]
                    },
                    options: { cutout: '70%', plugins: { legend: { display: false } } }
                });
            }
        }, 100);
    }
    
    updateRelatedGuides(machineId) {
        const list = document.getElementById('s-related-guides-list');
        const section = document.getElementById('s-related-guides-section');
        if (!list || !section) return;

        const id = String(machineId ?? '');
        list.replaceChildren();
        if (!id || id === 'NEW_MACHINE') {
            section.style.display = 'none';
            return;
        }

        const machines = store.getMachines(true);
        const machinesById = new Map(machines.map(machine => [String(machine.id), machine]));
        const relatedIds = store.getOtherSameModelMachineIds(machinesById.get(id), machines);
        relatedIds.add(id);
        const owners = this.getScheduledTaskOwners();
        const relevantHistory = store.activeData.history.filter(h =>
            h.guide && !store.isGuideArchived(h.id) && relatedIds.has(this.getHistoryMachineId(h, owners)));

        if (relevantHistory.length === 0) {
            section.style.display = 'none';
            return;
        }

        section.style.display = 'block';
        list.innerHTML = relevantHistory.map(h => `
            <button type="button" class="guide-search-result" data-guide-id="${this.escapeHtml(h.id)}" onclick="app.openSuddenGuideReference(this)">
                <span style="font-size:0.8rem; font-weight:800; color:var(--primary); margin-bottom:4px; display:flex; justify-content:space-between; align-items:center;">
                    <span style="display:flex; align-items:center; gap:4px;">
                        ${this.getLineBadge(String(h.lineNo ?? '') || String(machinesById.get(this.getHistoryMachineId(h, owners))?.lineNo ?? ''))}
                        <span>${this.escapeHtml(this.getGuideDisplayTitle(h))}</span>
                    </span>
                    <span style="font-size:0.65rem; color:var(--text-light); font-weight:400;"><i class="fa-solid fa-clock-rotate-left"></i> ${this.escapeHtml(h.date)}</span>
                </span>
                <span style="font-size:0.75rem; color:var(--text-light); line-height:1.4; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">
                    ${this.escapeHtml(h.guide.text)}
                </span>
                <span style="display:flex; gap:4px; margin-top:6px;">
                    ${this.getGuideTags(h.guide).map(t => `<span class="tag-badge"><i class="fa-solid fa-tag"></i> ${this.escapeHtml(t)}</span>`).join('')}
                </span>
            </button>
        `).join('');
    }

    async openSuddenGuideReference(trigger) {
        if (!trigger?.isConnected || !trigger.closest('#sudden-form') || document.getElementById('sudden-guide-reference')?.open) return;
        const record = store.activeData.history.find(h => String(h.id) === trigger.dataset.guideId);
        if (!record?.guide || store.isGuideArchived(record.id)) return this.showToast?.('対象の手順書が見つかりません。', 'warning');
        const guide = record.guide;
        const machine = this.getHistoryMachine(record);
        const dialog = document.createElement('dialog');
        dialog.id = 'sudden-guide-reference';
        dialog.setAttribute('aria-labelledby', 'sudden-guide-title');
        const e = value => this.escapeHtml(value);
        const meta = [machine?.name, machine?.model, record.date, guide.author].filter(Boolean);
        dialog.innerHTML = `
            <header>
                <h2 id="sudden-guide-title">${e(this.getGuideDisplayTitle(record, guide))}</h2>
                <button type="button" class="secondary-btn" autofocus><i class="fa-solid fa-arrow-left"></i> 対応記録へ戻る</button>
            </header>
            <section class="sudden-guide-body">
                <p class="sudden-guide-meta">${meta.map(e).join(' ／ ')}</p>
                ${record.cause ? `<p><strong>原因</strong><br>${e(record.cause)}</p>` : ''}
                ${record.notes ? `<p><strong>処置内容</strong><br>${e(record.notes)}</p>` : ''}
                <article aria-busy="true">手順書を読み込み中…</article>
            </section>`;
        dialog.querySelector('header button').onclick = () => dialog.close();
        dialog.addEventListener('click', event => {
            const video = event.target.closest('button[data-guide-video]');
            if (video) this.openRegisteredVideoAttachment(video.dataset.guideVideo, dialog);
        });
        dialog.addEventListener('keydown', event => {
            if (event.key === 'Escape' && dialog.querySelector('#registered-video-attachment-viewer')) {
                event.preventDefault();
                event.stopPropagation();
                if (document.fullscreenElement) document.exitFullscreen?.();
                else this.closeRegisteredVideoAttachment();
            }
        });
        dialog.onclose = () => {
            if (dialog.querySelector('#registered-video-attachment-viewer')) this.closeRegisteredVideoAttachment();
            dialog.remove();
            if (trigger.isConnected && trigger.closest('[data-modal-type="sudden"]')) trigger.focus({ preventScroll: true });
        };
        document.body.appendChild(dialog);
        dialog.showModal();
        const article = dialog.querySelector('article');
        const videoButton = photo => `<button type="button" class="secondary-btn" data-guide-video="${e(photo.videoId)}"><i class="fa-solid fa-play"></i> ${e(photo.name || '動画')}</button>`;
        try {
            const [body, photos] = await Promise.all([
                this.renderGuideTextWithPhotoTokens(guide, videoButton, record.id),
                this.renderGuideUnreferencedPhotosHtml(guide, videoButton, record.id)
            ]);
            article.innerHTML = body + (photos ? `<div class="sudden-guide-photos">${photos}</div>` : '');
            if (!article.hasChildNodes()) article.textContent = '手順の本文は未入力です。';
        } catch (error) {
            article.textContent = `${guide.text || ''}\n手順書の表示に失敗しました。${error.message}`;
        } finally {
            article.removeAttribute('aria-busy');
        }
    }

    getGuideTags(guide) {
        const tags = guide?.tags;
        if (typeof tags === 'string') return tags.split(/[,，、\s]+/).filter(Boolean);
        return Array.isArray(tags) ? tags.filter(tag => typeof tag === 'string' && tag.trim()) : [];
    }

    getGuideDisplayTitle(history, guideOverride = null) {
        const guide = guideOverride || history?.guide || {};
        const title = String(guide.title || '').trim();
        return title || this.getHistoryDisplayText(history) || history?.errorContent || history?.notes || '手順書';
    }

    getGuideTitleCandidates(history, machineOverride = null) {
        const machine = machineOverride || (history && this.getHistoryMachine(history));
        const compact = (value, max = 22) => String(value || '')
            .replace(/\(.*?\)/g, ' ')
            .replace(/[【】\[\]（）]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, max);
        const baseTitle = compact(this.getHistoryDisplayText(history), 28);
        const cause = compact(history?.cause, 24);
        const notes = compact(history?.notes, 24);
        const machineName = compact(machine?.name, 18);
        const source = `${baseTitle} ${cause} ${notes}`;
        let suffix = '対応手順';
        if (/交換|取替|取り替/.test(source)) suffix = '交換手順';
        else if (/清掃|掃除|洗浄/.test(source)) suffix = '清掃手順';
        else if (/調整|芯出|位置/.test(source)) suffix = '調整手順';
        else if (/復旧|リセット|再起動|解除/.test(source)) suffix = '復旧手順';
        else if (/点検|確認|測定/.test(source)) suffix = '点検手順';

        const subject = baseTitle || cause || notes || machineName || '作業';
        const raw = [
            `${subject}${/(手順|方法|対応|復旧|交換|調整|点検)$/.test(subject) ? '' : suffix}`,
            machineName && subject ? `${machineName} ${subject}` : '',
            cause ? `${cause}の対処手順` : '',
            notes ? `${notes}手順` : '',
            machineName ? `${machineName} ${suffix}` : ''
        ];
        const seen = new Set();
        return raw
            .map(item => item.replace(/\s+/g, ' ').trim())
            .filter(item => item && !seen.has(item) && seen.add(item))
            .slice(0, 5);
    }

    async setGuideTitle(hId, title, { changeNote = 'タイトル更新', departmentId = store.data.currentDepartmentId } = {}) {
        let item;
        try {
            item = await store.runAtomicSaveBatch(() => {
                if (store.data.currentDepartmentId !== departmentId) throw new Error('元の部署で手順書を開き直してください。');
                const record = (store.activeData.history || []).find(h => String(h.id) === String(hId));
                if (!record || store.isGuideArchived(record.id)) throw new Error('対象の手順書が見つかりません。');
                if (!record.guide || typeof record.guide === 'string') record.guide = { text: record.guide || '', author: '', photos: [] };
                const nextTitle = String(title || '').trim();
                if (record.guide.title !== nextTitle) {
                    record.guide = this.prepareGuideWrite(record, {
                        ...record.guide, title: nextTitle, updatedAt: new Date().toISOString(), changeNote
                    });
                }
                return record;
            });
        } catch (error) {
            this.showToast?.(`手順書のタイトルを保存できませんでした。${error.message}`, 'error');
            return false;
        }
        if (store.data.currentDepartmentId !== departmentId) return true;
        const titleInput = document.getElementById('g-title');
        if (titleInput && document.getElementById('g-h-id')?.value === String(hId)) {
            titleInput.value = item.guide.title || this.getGuideDisplayTitle(item);
        }
        this.renderGuides?.();
        this.renderHistory?.();
        return true;
    }

    editGuideTitleFromCard(hId, event) {
        event?.stopPropagation?.();
        const item = (store.activeData.history || []).find(h => String(h.id) === String(hId));
        if (!item) return;
        const current = this.getGuideDisplayTitle(item);
        const next = prompt('手順書タイトルを入力してください。', current);
        if (next === null) return;
        return this.setGuideTitle(hId, next, { changeNote: 'カード上でタイトル更新' });
    }

    chooseGuideTitleCandidate(hId, event) {
        event?.stopPropagation?.();
        const item = (store.activeData.history || []).find(h => String(h.id) === String(hId));
        if (!item) return;
        const machine = item.machineId === 'COMMON'
            ? { name: '全般・共通', model: '-', category: item.guideCategory || '共通知識' }
            : this.getHistoryMachine(item);
        const candidates = this.getGuideTitleCandidates(item, machine);
        if (!candidates.length) return alert('タイトル候補を作れませんでした。原因・処置・内容を入力すると候補が出しやすくなります。');
        const departmentId = store.data.currentDepartmentId;
        this.openModal('guide-title-candidates', 'タイトル候補から選ぶ', () => {
            document.getElementById('modal-save-btn').remove();
            const body = document.getElementById('modal-content');
            for (const title of candidates) {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'guide-search-result';
                button.textContent = title;
                button.onclick = async () => {
                    if (this._modalSaveInProgress) return;
                    this._modalSaveInProgress = true;
                    const choices = body.querySelectorAll('button');
                    for (const choice of choices) choice.disabled = true;
                    try {
                        const saved = await this.setGuideTitle(hId, title, { changeNote: 'タイトル候補を適用', departmentId });
                        if (saved && body.isConnected && document.getElementById('modal-container').dataset.modalType === 'guide-title-candidates') {
                            this.closeModal();
                            document.querySelector(`[data-guide-title-picker="${CSS.escape(String(hId))}"]`)?.focus({ preventScroll: true });
                        }
                    } finally {
                        this._modalSaveInProgress = false;
                        for (const choice of choices) choice.disabled = false;
                    }
                };
                body.appendChild(button);
            }
        });
    }

    applyGuideTitleCandidate(title) {
        const input = document.getElementById('g-title');
        if (!input) return;
        input.value = String(title || '').trim();
        this.autoSaveGuideDraftFromModal?.();
    }

    renderManualGuideDrafts() {
        const section = document.getElementById('manual-guide-drafts');
        if (!section) return;
        const drafts = store.activeData.manualGuideDrafts || [];
        section.hidden = !drafts.length;
        section.querySelector('summary').textContent = '手順書の下書き（' + drafts.length + '件）';
        const list = section.querySelector('.guide-version-list');
        list.replaceChildren();
        for (const draft of drafts) {
            const row = document.createElement('div');
            row.className = 'guide-version-card';
            const resume = document.createElement('button');
            resume.type = 'button';
            resume.className = 'secondary-btn';
            resume.textContent = this.getGuideDisplayTitle(draft) + ' を編集';
            resume.onclick = () => this.openGuideModal(draft.id);
            const remove = document.createElement('button');
            remove.type = 'button';
            remove.className = 'secondary-btn';
            remove.textContent = '下書きを削除';
            remove.onclick = () => {
                if (!confirm('「' + this.getGuideDisplayTitle(draft) + '」の下書きを削除しますか？')) return;
                const department = store.activeData;
                this.saveHardDelete(() => {
                    if (department !== store.activeData) throw new Error('元の部署を開き直してください。');
                    department.manualGuideDrafts = department.manualGuideDrafts.filter(h => h.id !== draft.id);
                }, () => this.renderManualGuideDrafts());
            };
            row.append(resume, remove);
            list.appendChild(row);
        }
    }

    renderGuides() {
        const container = document.getElementById('guides-container');
        const tagCloud = document.getElementById('guides-tag-cloud');
        if (!container || !tagCloud) return;
        this.applyGuideManagementCardColor();
        this.renderManualGuideDrafts();

        const query = (document.getElementById('global-search')?.value || '').toLowerCase().trim();
        const normQuery = query ? MaintenanceStore.toHalfWidthLower(query) : null;

        const historyWithGuide = store.activeData.history.filter(h => !!h.guide && !store.isGuideArchived(h.id));
        const machines = store.getMachines(true);

        // --- ラインフィルタ選択肢の動的生成 ---
        const guideLineEl = document.getElementById('guides-filter-line');
        const machinesById = new Map(machines.map(machine => [String(machine.id), machine]));
        const owners = this.getScheduledTaskOwners();
        const guideLine = guide => String(guide.lineNo ?? '') || String(machinesById.get(this.getHistoryMachineId(guide, owners))?.lineNo ?? '');
        if (guideLineEl) this.syncLineFilterOptions(guideLineEl, historyWithGuide.map(guideLine), { common: true });
        
        // --- Forced Registration Button ---
        let toolbar = guideLineEl?.closest('.filter-bar') || guideLineEl?.parentElement;
        if (!toolbar) {
            // Fallback: search for any toolbar-like container in the active view
            const notebookBtn = document.getElementById('notebook-search-btn');
            toolbar = notebookBtn?.closest('.view-toolbar') || notebookBtn?.closest('.filter-bar') || notebookBtn?.parentElement;
        }
        
        // Final fallback: try to find the header itself
        if (!toolbar) {
            toolbar = document.querySelector('.view-header') || document.querySelector('.view-toolbar');
        }

        if (toolbar && !document.getElementById('btn-manual-guide')) {
            const btn = document.createElement('button');
            btn.id = 'btn-manual-guide';
            btn.className = 'primary-btn';
            btn.style.padding = '8px 18px';
            btn.style.fontSize = '0.9rem';
            btn.style.borderRadius = '10px';
            btn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
            btn.style.borderColor = '#059669';
            btn.style.color = 'white';
            btn.style.fontWeight = '900';
            btn.style.display = 'inline-flex';
            btn.style.alignItems = 'center';
            btn.style.gap = '8px';
            btn.style.boxShadow = '0 4px 10px rgba(16, 185, 129, 0.25)';
            btn.style.transition = 'all 0.2s ease';
            btn.style.marginLeft = '12px';
            btn.innerHTML = '<i class="fa-solid fa-plus-circle" style="font-size:1.1rem;"></i> 新規登録';
            btn.onclick = () => this.openManualGuideRegistration();
            
            // Mouse hover effects
            btn.onmouseenter = () => { btn.style.transform = 'translateY(-1px)'; btn.style.boxShadow = '0 6px 15px rgba(16, 185, 129, 0.35)'; };
            btn.onmouseleave = () => { btn.style.transform = 'none'; btn.style.boxShadow = '0 4px 10px rgba(16, 185, 129, 0.25)'; };

            // Find a good place to insert (ideally at the end or near other primary actions)
            toolbar.appendChild(btn);
        }

        const guideLineVal = guideLineEl?.value || 'all';

        // Count the documents each tag would show for the selected line and current search.
        const terms = (normQuery || '').split(/[\s　]+/).filter(Boolean);
        const tagFrequency = new Map();
        const filteredResult = [];
        let matchingCount = 0;
        for (const h of historyWithGuide) {
            if (guideLineVal === 'COMMON_ONLY' ? h.machineId !== 'COMMON' :
                guideLineVal !== 'all' && guideLine(h) !== guideLineVal) continue;
            const tags = new Set(this.getGuideTags(h.guide).map(tag => tag.trim()).filter(Boolean));
            if (terms.length) {
                const machine = this.getHistoryMachineFromMap(h, machinesById, owners);
                const queryText = [this.getGuideDisplayTitle(h), h.guide.text, h.guide.author, ...tags,
                    machine?.name, machine?.model, h.cause, h.notes].join(' ');
                const normalized = MaintenanceStore.toHalfWidthLower(queryText.toLowerCase());
                if (!terms.every(term => normalized.includes(term))) continue;
            }
            matchingCount++;
            for (const tag of tags) tagFrequency.set(tag, (tagFrequency.get(tag) || 0) + 1);
            if (!this.guideTagFilter || tags.has(this.guideTagFilter)) filteredResult.push(h);
        }
        if (this.guideTagFilter && !tagFrequency.has(this.guideTagFilter)) tagFrequency.set(this.guideTagFilter, 0);
        const sortedTags = [...tagFrequency].sort((a, b) => b[1] - a[1]);
        tagCloud.innerHTML = `
            <button class="tag-badge ${!this.guideTagFilter ? 'active' : ''}" aria-pressed="${!this.guideTagFilter}" onclick="app.guideTagFilter=null; app.renderGuides()">全て (${matchingCount})</button>
            ${sortedTags.map(([tag, count]) => `
                <button class="tag-badge ${this.guideTagFilter === tag ? 'active' : ''}" aria-pressed="${this.guideTagFilter === tag}" data-guide-tag="${this.escapeHtml(tag)}" onclick="app.guideTagFilter=app.guideTagFilter===this.dataset.guideTag?null:this.dataset.guideTag; app.renderGuides()">
                    ${this.escapeHtml(tag)} <span style="opacity:0.8; margin-left:2px;">(${count})</span>
                </button>
            `).join('')}
        `;

        // 3. Render
        this._guideCoverObserver?.disconnect();
        this._guideCoverObserver = null;
        if (filteredResult.length === 0) {
            container.innerHTML = `
                <div style="grid-column:1/-1; text-align:center; padding:80px 20px; color:var(--text-light); background:rgba(0,0,0,0.02); border-radius:12px; border:2px dashed var(--border); margin:20px 0;">
                    <i class="fa-solid fa-book-open" style="font-size:3rem; opacity:0.2; margin-bottom:15px; display:block;"></i>
                    <div style="font-size:1.1rem; font-weight:800; margin-bottom:8px;">表示できる手順書がありません</div>
                    <div style="font-size:0.85rem; opacity:0.8;">検索条件を変えるか、右上の「新規登録」から新規作成してください。</div>
                </div>
            `;
            this.updateContextualHelp?.('guides');
            return;
        }

        const markedCovers = [];
        container.innerHTML = filteredResult.map(h => {
            const isCommon = h.machineId === 'COMMON';
            const machine = isCommon ? { name: '全般・共通', model: '-', category: h.guideCategory || '共通知識' } : this.getHistoryMachineFromMap(h, machinesById, owners);
            const title = this.getGuideDisplayTitle(h);
            const machinePhoto = machine?.photo;
            const firstPhoto = h.guide?.photos?.[0];
            const cover = firstPhoto && this.getGuidePhotoRenderItem(firstPhoto, h.id, 0);
            const representativePhoto = cover?.src || machinePhoto;
            const coverAttributes = cover?.src && this.guidePhotoHasAnnotations(cover)
                ? `data-guide-marked-cover="${markedCovers.push(cover) - 1}"` : `src="${this.escapeHtml(representativePhoto || '')}"`;
            const manualGuideBadge = h.isManualGuide ? '<span style="background:#ecfdf5; color:#047857; border:1px solid #a7f3d0; padding:1px 6px; border-radius:3px; font-weight:900; font-size:0.65rem;"><i class="fa-solid fa-file-circle-plus"></i> 単独登録</span>' : '';
            const titleCandidates = this.getGuideTitleCandidates(h, machine);
            
            // 共通手順用のスタイル
            const cardStyle = isCommon 
                ? 'display:flex; flex-direction:column; border: 2px solid var(--primary-light); background: linear-gradient(to bottom, #f0f9ff, #ffffff); box-shadow: 0 4px 12px rgba(37,99,235,0.08);' 
                : 'display:flex; flex-direction:column;';

            return `
                <div class="card guide-management-card" style="${cardStyle}">
                    <div style="padding:0px;">
                        <div style="display:flex; gap:12px; margin-bottom:12px; align-items:flex-start;">
                            ${representativePhoto ? `<div class="img-box" style="width:70px; height:70px; border-radius:8px; flex-shrink:0;"><img ${coverAttributes} alt="代表写真"></div>` : 
                             `<div class="img-box" style="width:70px; height:70px; border-radius:8px; flex-shrink:0;"><button type="button" class="machine-photo-placeholder guide" onclick="app.openGuidePhotoChoice('${this.escapeJs(h.id)}', event)" title="画像を選択"><i class="fa-solid ${isCommon ? 'fa-lightbulb' : 'fa-industry'}"></i></button></div>`}
                            <div style="flex:1; min-width:0;">
                                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                                    <span style="font-size:0.65rem; color:var(--text-light); border:1px solid #cbd5e1; padding:2px 6px; border-radius:4px; font-weight:700; background:white;">${h.date}</span>
                                    <span style="font-size:0.65rem; color:var(--primary); font-weight:900;">by ${this.escapeHtml(h.guide.author || '不明')}</span>
                                </div>
                                <div style="display:flex; align-items:flex-start; gap:6px; margin-bottom:2px;">
                                    <h4 style="border:none; padding:0; margin:0; font-size:1rem; cursor:pointer; line-height:1.3; flex:1; min-width:0;" onclick="app.openGuideModal('${this.escapeJs(h.id)}')" title="${this.escapeHtml(title)}">${this.highlightText(title, query)}</h4>
                                    <button type="button" class="secondary-btn" style="padding:3px 6px; font-size:0.7rem; flex-shrink:0;" onclick="app.editGuideTitleFromCard('${this.escapeJs(h.id)}', event)" title="タイトルを編集"><i class="fa-solid fa-pen"></i></button>
                                    ${titleCandidates.length ? `<button type="button" class="secondary-btn" style="padding:3px 6px; font-size:0.7rem; flex-shrink:0;" data-guide-title-picker="${this.escapeHtml(h.id)}" aria-haspopup="dialog" onclick="app.chooseGuideTitleCandidate(this.dataset.guideTitlePicker, event)" title="タイトル候補から選ぶ"><i class="fa-solid fa-wand-magic-sparkles"></i></button>` : ''}
                                </div>
                                    ${this.getLineBadge(guideLine(h))}
                                    ${manualGuideBadge}
                                    ${machine?.category ? `<span style="background:${isCommon ? 'var(--primary)' : '#eff6ff'}; color:${isCommon ? 'white' : '#1e40af'}; border:1px solid #bae6fd; padding:1px 6px; border-radius:3px; font-weight:800; font-size:0.65rem;">${machine.category}</span>` : ''}
                                    ${isCommon ? '<span style="font-size:0.75rem; color:var(--primary); font-weight:800;">[共通ルール]</span>' : (machine?.name || '')} ${!isCommon && machine?.model ? `[${machine.model}]` : ''}
                                </div>
                            </div>
                        </div>
                        
                        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:10px; margin-bottom:12px; background:var(--background); padding:8px; border-radius:8px; border:1px solid var(--border);">
                            <div style="min-width:0;">
                                <div style="font-size:0.6rem; color:var(--text-light); font-weight:800; margin-bottom:2px;">原因</div>
                                <div style="font-size:0.75rem; font-weight:700; color:var(--text-main); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;" title="${h.cause || '-'}">${this.highlightText(h.cause || '-', query)}</div>
                            </div>
                            <div style="min-width:0;">
                                <div style="font-size:0.6rem; color:var(--text-light); font-weight:800; margin-bottom:2px;">処置</div>
                                <div style="font-size:0.75rem; font-weight:700; color:var(--text-main); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;" title="${h.notes || '-'}">${this.highlightText(h.notes || '-', query)}</div>
                            </div>
                        </div>
                        
                        <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:12px;">
                            ${this.getGuideTags(h.guide).map(t => `<span class="tag-badge active"><i class="fa-solid fa-tag" style="font-size:0.6rem;"></i> ${this.highlightText(t, query)}</span>`).join('')}
                        </div>

                        <div style="font-size:0.8rem; color:var(--text-main); line-height:1.5; display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden; margin-bottom:16px;">
                            ${this.highlightText(h.guide.text || '', query)}
                        </div>

                        <div style="display:flex; gap:8px; border-top:1px dashed var(--border); padding-top:12px;">
                            <button class="secondary-btn" style="flex:1; padding:6px; font-size:0.75rem" onclick="app.openGuideModal('${h.id}')">手順書を開く</button>
                            <button class="secondary-btn" style="padding:6px; font-size:0.75rem" onclick="app.printGuide('${h.id}')" title="印刷"><i class="fa-solid fa-print"></i></button>
                            <button class="secondary-btn" style="padding:6px; font-size:0.75rem; color:var(--danger);" onclick="app.archiveGuide('${h.id}', '${title.replace(/'/g, "\\'")}')" title="アーカイブ"><i class="fa-solid fa-box-archive"></i></button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
        if (markedCovers.length) {
            const loadCover = img => this.getGuidePrintablePhotoSrc(markedCovers[Number(img.dataset.guideMarkedCover)])
                .then(src => { if (img.isConnected) img.src = src; })
                .catch(() => { img.alt = '注記付き写真を表示できませんでした'; });
            const images = container.querySelectorAll('img[data-guide-marked-cover]');
            if (typeof IntersectionObserver === 'function') {
                this._guideCoverObserver = new IntersectionObserver((entries, observer) => {
                    for (const { target, isIntersecting } of entries) {
                        if (!isIntersecting) continue;
                        observer.unobserve(target);
                        loadCover(target);
                    }
                });
                images.forEach(img => this._guideCoverObserver.observe(img));
            } else images.forEach(loadCover);
        }
        this.updateContextualHelp?.('guides');
    }
    }

    for (const name of Object.getOwnPropertyNames(MaintenanceAppRankingGuideMethods.prototype)) {
        if (name !== 'constructor') {
            MaintenanceApp.prototype[name] = MaintenanceAppRankingGuideMethods.prototype[name];
        }
    }
})();
