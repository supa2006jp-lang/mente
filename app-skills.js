(function () {
    if (typeof MaintenanceApp === 'undefined') return;

    const modelKey = value => MaintenanceStore.toHalfWidthLower(String(value ?? ''));
    const normalizeRating = value => value === '◯' || value === '〇' ? '○' : value === '×' ? '✕' : value;

    class MaintenanceAppSkillMethods extends MaintenanceApp {
    // --- Skill Map ---
    getHistorySkillItem(h, findTask) {
        if (h.isManualGuide) {
            const key = h.errorContent ? `${h.machineId}__${h.errorContent}` : `guide:${h.id}`;
            return { key, content: this.getGuideDisplayTitle(h), machineId: h.machineId };
        }
        const plan = this.isPlannedHistory(h);
        const matchingTask = plan ? findTask(h.taskId, h.machineId) : null;
        const content = plan ? (matchingTask?.content || h.taskContent || '定期メンテナンス') : (h.errorContent || h.notes || '突発対応');
        const machineId = h.machineId == null || h.machineId === '' ? matchingTask?.machineId ?? h.machineId : h.machineId;
        const key = (plan && (matchingTask?.skillKey || h.skillKey)) || `${machineId}__${content}`;
        return { key, content, machineId };
    }

    transferEditedHistorySkill(original, updated, dept = store.activeData) {
        if (original.isManualGuide || updated.isManualGuide || this.isPlannedHistory(original) || this.isPlannedHistory(updated)
            || String(original.machineId) !== String(updated.machineId)) return;
        const findTask = MaintenanceStore.scheduledTaskLookup(dept.tasks);
        const keyOf = h => this.getHistorySkillItem(h, findTask).key;
        const from = keyOf(original), to = keyOf(updated);
        if (from === to) return;
        const hasRating = key => Object.values(dept.skillEvaluations || {}).some(row => row && Object.hasOwn(row, key))
            || dept.skillEvaluationHistory?.some(entry => entry.taskKey === key)
            || dept.archivedTasks?.includes(key) || dept.deletedSkillKeys?.includes(key);
        if (!hasRating(from)) return;
        const shared = key => (dept.history || []).some(h => h !== original && keyOf(h) === key)
            || (dept.tasks || []).some(task => (task.skillKey || `${task.machineId}__${task.content}`) === key);
        // A correction must not merge two independently assessed skills or remove a shared rating.
        if (shared(from) || shared(to) || hasRating(to)) return '評価がほかの作業と重なるため、自動で引き継ぎませんでした。スキルマップを確認してください。';
        MaintenanceStore.moveSkillKeys(dept, new Set([from]), to);
    }

    getSkillMapData() {
        const history = store.getHistory({}).filter(h => !h.hideFromSkillMap && (h.isManualGuide || h.isFirstTime !== false));
        const machinesById = new Map(store.getMachines(true).map(machine => [String(machine.id), machine]));
        const findTask = MaintenanceStore.scheduledTaskLookup(store.activeData.tasks);
        const deleted = new Set(store.activeData.deletedSkillKeys || []);

        const skillEvals = store.activeData.skillEvaluations || {};

        const workerTasks = Object.create(null);
        const recordsBySkill = new Map();
        const deletedWorkers = new Set(store.activeData.deletedWorkers || []);
        const getEffectiveVal = (worker, taskKey) => {
            if (deletedWorkers.has(worker)) return '';
            return normalizeRating(skillEvals[worker]?.[taskKey]) || '';
        };
        const taskCategories = {};
        const latestNotesMap = {};
        const taskTypeMap = {}; 
        const firstRespondersMap = {};
        const taskEarliestDateMap = {};

        history.forEach(h => {
            if (h.isManualGuide) return;
            const { key: taskKey, content, machineId } = this.getHistorySkillItem(h, findTask);
            const machine = this.getHistoryMachine(h, machinesById.get(String(machineId)) || null);
            const participants = this.splitWorkerText(h.workers);
            for (const worker of participants) workerTasks[worker] ??= {};
            if (deleted.has(taskKey)) return;
            if (participants.length) {
                if (!recordsBySkill.has(taskKey)) recordsBySkill.set(taskKey, []);
                recordsBySkill.get(taskKey).push(h);
            }
            if (!taskCategories[taskKey]) taskCategories[taskKey] = h.category || 'other';

            let typeColor = '#16a34a';
            if (h.isDokatei) typeColor = '#dc2626';
            else if (this.isPlannedHistory(h)) typeColor = '#1e3a8a';
            if (!taskTypeMap[taskKey] || typeColor !== '#1e3a8a') taskTypeMap[taskKey] = typeColor;

            if (!latestNotesMap[taskKey]) {
                const catLabels = { machine: '機械修理', electric: '電気系', adjust: '調整', parts: '部品交換', clean: '清掃・給油', other: 'その他' };
                const catText = catLabels[h.category] ? `\n[区分: ${catLabels[h.category]}]` : '';
                latestNotesMap[taskKey] = (h.notes || '') + catText;
            }

            participants.forEach(ww => {
                if (!workerTasks[ww][taskKey]) {
                    workerTasks[ww][taskKey] = { label: content, machine: machine?.name || '不明', machineId,
                        model: machine?.model || '', count: 0, lastDate: '', lineNo: h.lineNo || machine?.lineNo };
                }
                const experience = workerTasks[ww][taskKey];
                experience.count++;
                if (!experience.lastDate || h.date > experience.lastDate) experience.lastDate = h.date;
                if (!experience.firstDate || h.date < experience.firstDate) experience.firstDate = h.date;

                if (!taskEarliestDateMap[taskKey] || h.date < taskEarliestDateMap[taskKey]) {
                    taskEarliestDateMap[taskKey] = h.date;
                    firstRespondersMap[taskKey] = new Set([ww]);
                } else if (h.date === taskEarliestDateMap[taskKey]) {
                    if (firstRespondersMap[taskKey]) firstRespondersMap[taskKey].add(ww);
                }
            });
        });

        const ratedWorkers = Object.keys(skillEvals).filter(worker => Object.values(skillEvals[worker] || {}).some(Boolean));
        const coreMembers = store.getShiftNotebookPresetMemberNames({ coreOnly: true });
        const recordedWorkers = [...Object.keys(workerTasks), ...ratedWorkers].sort();
        const workers = [...new Set([...coreMembers, ...recordedWorkers])].filter(name => !store.isWorkerArchived(name));
        const allTaskMap = Object.create(null);
        Object.values(workerTasks).forEach(tasks => {
            Object.entries(tasks).forEach(([tk, info]) => {
                if (!allTaskMap[tk]) {
                    allTaskMap[tk] = { 
                        label: info.label, 
                        machine: info.machine, 
                        machineId: info.machineId,
                        model: info.model,
                        lineNo: info.lineNo,
                        availableSince: taskEarliestDateMap[tk],
                        latestNotes: latestNotesMap[tk] || '-',
                        color: taskTypeMap[tk] || 'var(--text-main)',
                        category: taskCategories[tk] || 'other',
                        isManual: false
                    };
                }
            });
        });

        for (const h of history) {
            if (!h.isManualGuide || !h.guide || store.isGuideArchived(h.id)) continue;
            const { key, content } = this.getHistorySkillItem(h, findTask);
            if (deleted.has(key) || allTaskMap[key]) continue;
            const machine = this.getHistoryMachine(h, machinesById.get(String(h.machineId)) || null);
            allTaskMap[key] = {
                label: content, guideId: h.id, machineId: h.machineId,
                machine: h.machineId === 'COMMON' ? '全般・共通' : machine?.name || '不明',
                model: machine?.model || '', lineNo: h.lineNo || machine?.lineNo,
                machineCategory: h.machineCategory || machine?.category || '', availableSince: h.date || '',
                latestNotes: h.guide.text || '-', category: h.category || 'other', color: '#7c3aed', isManual: false
            };
        }
        const manualSkills = store.activeData.manualSkills || [];
        manualSkills.forEach(ms => {
            const tk = ms.id;
            const timestamp = /^m_(\d+)$/.exec(tk);
            const created = new Date(ms.createdAt || (timestamp ? Number(timestamp[1]) : NaN));
            const catLabels = { machine: '機械修理', electric: '電気系', adjust: '調整', parts: '部品交換', clean: '清掃・給油', other: 'その他' };
            const catText = catLabels[ms.category] ? `\n[区分: ${catLabels[ms.category]}]` : '';
                allTaskMap[tk] = {
                    label: ms.label,
                    availableSince: Number.isFinite(created.getTime()) ? this.getLocalDateString(created) : '',
                    machine: ms.machine,
                    model: ms.model || '-',
                    machineCategory: ms.machineCategory || '',
                    lineNo: ms.lineNo || null,
                    latestNotes: (ms.notes || '-') + catText,
                    color: '#7c3aed',
                    category: ms.category || 'other',
                    isManual: true
                };
        });

        let filteredTaskEntries = Object.entries(allTaskMap).filter(([tk, info]) => !store.isTaskArchived(tk));
        
        if (this.skillRiskFilter) {
            filteredTaskEntries = filteredTaskEntries.filter(([tk]) => !workers.some(w => getEffectiveVal(w, tk) === '○'));
        } else if (this.skillSoloFilter) {
            filteredTaskEntries = filteredTaskEntries.filter(([tk]) => {
                const count = workers.filter(w => getEffectiveVal(w, tk) === '○').length;
                return count === 1;
            });
        }

        if (this.skillModelFilter) {
            const selectedModel = modelKey(this.skillModelFilter);
            filteredTaskEntries = filteredTaskEntries.filter(([, info]) => modelKey(info.model) === selectedModel);
        }

        if (this.skillSearchQuery) {
            filteredTaskEntries = filteredTaskEntries.filter(([, info]) => {
                const terms = MaintenanceStore.toHalfWidthLower(this.skillSearchQuery).split(/[\s　]+/).filter(Boolean);
                const searchStr = `${info.label || ''} ${info.machine || ''} ${info.model || ''} ${info.machineCategory || ''} ${info.latestNotes || ''}`.toLowerCase();
                const normSearch = MaintenanceStore.toHalfWidthLower(searchStr);
                return terms.every(t => normSearch.includes(t));
            });
        }

        const allTaskEntries = filteredTaskEntries.sort((a, b) => {
            if (this.skillSortMode === 'model') {
                return modelKey(a[1].model).localeCompare(modelKey(b[1].model));
            } else {
                const totalA = workers.reduce((s, w) => s + (workerTasks[w]?.[a[0]]?.count || 0), 0);
                const totalB = workers.reduce((s, w) => s + (workerTasks[w]?.[b[0]]?.count || 0), 0);
                return totalB - totalA;
            }
        });

        return { workers, allTaskEntries, skillEvals, workerTasks, recordsBySkill, firstRespondersMap, getEffectiveVal };
    }

    openSkillHistory(taskKey, label) {
        const records = this._lastSkillData?.recordsBySkill.get(taskKey) || [];
        this.openEvidenceRecords(records, `${label} の根拠となる履歴`);
    }

    renderWorkers() {
        const container = document.getElementById('workers-container');
        if (!container) return;
        container.style.cssText = 'display:block; width:100%;';
        this._lastSkillData = this.getSkillMapData();
        const { workers, allTaskEntries, workerTasks, recordsBySkill, firstRespondersMap, getEffectiveVal } = this._lastSkillData;
        if (!workers.length && !allTaskEntries.length) {
            container.innerHTML = '<div style="padding:40px; color:var(--text-light)">作業者がいません。「連絡帳 人名管理」で基幹社員に設定するか、メンテナンス記録に作業者名を入力してください。</div>';
            this.renderSkillStats();
            return;
        }
        const totalTasks = allTaskEntries.length;
        const highlight = value => this.highlightText(this.escapeHtml(value), this.skillSearchQuery);
        const actionArg = value => this.escapeHtml(this.escapeJs(value));
        const selectedModel = modelKey(this.skillModelFilter);

        container.innerHTML = `
            <div style="padding:12px; background:#f0f9ff; border-radius:10px; margin-bottom:16px; font-size:0.82rem; line-height:1.6; color:#0369a1; border:1px solid #bae6fd;">
                <div style="display:flex; align-items:center; gap:8px; font-weight:800; margin-bottom:4px;">
                    <i class="fa-solid fa-circle-info"></i> スキルマップの使い方
                </div>
                <div style="margin-bottom:8px;">
                    ・「連絡帳 人名管理」の基幹社員は、作業実績がなくても設定した順番で表示されます。<br>
                    ・作業履歴があると青い<b>自動○</b>を表示します。手入力の評価が優先されます。<br>
                    ・単独で作業できると確認したら<b>○</b>を押します。習熟率・単独可能の判定には手入力の○を使います。<br>
                    ・同じ評価をもう一度押すと未評価に戻ります。作業履歴は残ります。<br>
                    ・カレンダーで初回の作業を登録すると、スキルに追加されます。<br>
                    ・「全員表示」で列幅を縮めて一覧できます。不要な項目は「除外」で非表示にできます。<br>
                    ・<b>人名や習熟率をクリック</b>すると、その人の得意分野を分析したグラフを表示します。
                </div>
                <div style="font-size:0.75rem; color:var(--text-light); display:flex; gap:12px; align-items:center; flex-wrap:wrap; border-top:1px dashed #bae6fd; padding-top:8px;">
                    <span style="font-weight:900; color:#0369a1;">凡例:</span>
                    <span class="skill-experience">自動○　作業履歴あり</span>
                    <span style="color:#16a34a; font-weight:800; background:#dcfce7; padding:2px 10px; border-radius:99px; border:1px solid #bbf7d0;">○ 手入力・単独で実施可能</span>
                    <span style="color:#b45309; font-weight:800; background:#fef9c3; padding:2px 10px; border-radius:99px; border:1px solid #fef08a;">△ サポートがあれば可</span>
                    <span style="color:#dc2626; font-weight:800; background:#fee2e2; padding:2px 10px; border-radius:99px; border:1px solid #fecaca;">✕ 未習得</span>
                </div>
            </div>
            ${!workers.length ? '<p>基幹社員を登録するか、メンテナンス記録に作業者名を入力すると、評価を設定できます。</p>' : ''}
            <div class="skill-pane" style="--skill-columns:${workers.length || 1}; --grade-width:${this.skillFitAll ? 112 : 126}px; width:100%; overflow:auto; max-height:75vh; border:1px solid var(--border); border-radius:12px; background:#fff; position:relative;">
                <table style="width:100%; border-collapse:separate; border-spacing:0; font-size:${this.skillFitAll ? '0.72rem' : '0.82rem'};">
                    <thead>
                        <tr>
                            <th style="padding:12px 14px; text-align:left; color:#fff; font-weight:800; width:var(--work-width,320px); min-width:var(--work-width,320px); max-width:var(--work-width,320px); position:sticky; left:0; top:0; z-index:100; background:var(--primary); border-bottom:2px solid #1d4ed8; border-right:1px solid #1d4ed8;">作業内容 / 機械</th>
                            <th style="padding:12px 14px; text-align:left; color:#fff; font-weight:800; width:var(--notes-width,350px); min-width:var(--notes-width,350px); max-width:var(--notes-width,350px); position:sticky; left:var(--work-width,320px); top:0; z-index:100; background:var(--primary); border-bottom:2px solid #1d4ed8; border-right:1px solid #1d4ed8;">最新の処置・対応内容</th>
                            <th style="padding:10px 4px; text-align:center; color:#fff; font-weight:800; width:45px; position:sticky; top:0; z-index:90; background:var(--primary); border-bottom:2px solid #1d4ed8; border-right:1px solid #1d4ed8;">除外</th>
                            ${workers.map(w => {
                                const circleCountForWorker = allTaskEntries.filter(([tk]) => getEffectiveVal(w, tk) === '○').length;
                                const pct = totalTasks > 0 ? Math.round((circleCountForWorker / totalTasks) * 100) : 0;
                                const pctColor = pct >= 70 ? '#4ade80' : (pct >= 30 ? '#fde047' : '#fca5a5');
                                return `
                                <th style="padding:10px 4px; text-align:center; color:#fff; font-weight:800; position:sticky; top:0; z-index:80; background:var(--primary); border-bottom:2px solid #1d4ed8; border-right:1px solid #60a5fa33; cursor:pointer;" data-worker="${this.escapeHtml(w)}" onclick="app.openWorkerRadarModal(this.dataset.worker)" title="${this.escapeHtml(w)} さんのスキル特性分析を開く">
                                    <div style="font-size:0.85rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; text-decoration:underline; text-underline-offset:3px;" title="${this.escapeHtml(w)}"><i class="fa-solid fa-chart-pie" style="font-size:0.7rem; opacity:0.8; margin-right:2px;"></i> ${this.escapeHtml(w)}</div>
                                    <div style="font-size:0.75rem; background:rgba(0,0,0,0.1); border-radius:4px; padding:2px 4px; margin-top:4px; font-weight:900; color:${pctColor};">習熟率: ${pct}%</div>
                                </th>`;
                            }).join('')}
                        </tr>
                    </thead>
                    <tbody>
                        ${allTaskEntries.map(([taskKey, info]) => {
                            const isGuide = info.guideId != null;
                            const notes = isGuide ? this.getUnifiedSearchSnippet(info.latestNotes, this.skillSearchQuery, 100) : info.latestNotes;
                            const circleCount = workers.filter(w => getEffectiveVal(w, taskKey) === '○').length;
                            let rowBg = '#ffffff'; 
                            let labelSuffix = '';
                            if ((info.isManual || isGuide) && !workers.some(w => getEffectiveVal(w, taskKey))) {
                                labelSuffix = '<span class="badge">未評価</span>';
                            } else if (circleCount === 0) {
                                rowBg = '#ffcbd1'; // Denser Rose/Red
                                labelSuffix = ' <span style="color:#e11d48; font-size:0.6rem; border:1px solid #e11d48; padding:0 2px; border-radius:2px; font-weight:900; background:#fff; white-space:nowrap;"><i class="fa-solid fa-triangle-exclamation"></i> リスク</span>';
                            } else if (circleCount === 1) {
                                rowBg = '#ffe4b3'; // Denser Orange
                                labelSuffix = ' <span style="color:#ea580c; font-size:0.6rem; border:1px solid #ea580c; padding:0 2px; border-radius:2px; font-weight:900; background:#fff; white-space:nowrap;"><i class="fa-solid fa-user-shield"></i> 属人化</span>';
                            }
                            return `
                            <tr style="background:${rowBg}; border-bottom:1px solid var(--border); transition: background 0.2s;">
                                <td style="padding:8px 14px; vertical-align:middle; position:sticky; left:0; z-index:50; background:inherit; border-right:1px solid var(--border); width:var(--work-width,320px); min-width:var(--work-width,320px); max-width:var(--work-width,320px);">
                                    <div style="font-weight:700; font-size:0.82rem; color:${info.color}; display:flex; flex-wrap:wrap; align-items:center; gap:4px;">
                                        ${isGuide ? `<button type="button" class="history-inline-action" data-guide-id="${this.escapeHtml(info.guideId)}" onclick="app.openGuideModal(this.dataset.guideId)" title="手順書の全文を開く">${highlight(info.label)}</button>` :
                                            recordsBySkill.has(taskKey) ? `<button type="button" class="history-inline-action" data-skill-key="${this.escapeHtml(taskKey)}" onclick="app.openSkillHistory(this.dataset.skillKey, this.textContent)">${highlight(info.label)}</button>` :
                                            `<span>${highlight(info.label)}</span>`}
                                        ${labelSuffix}
                                    </div>
                                    <div style="font-size:0.7rem; color:var(--text-light); overflow-wrap:anywhere; margin-top:2px;">
                                        ${this.getLineBadge(info.lineNo)}${highlight(info.machine)} [<span style="color:#ea580c; font-weight:700; cursor:pointer; text-decoration:underline; ${selectedModel && selectedModel === modelKey(info.model) ? 'background:#ffedd5; padding:0 4px; border-radius:4px; outline:1px solid #ea580c;' : ''}" onclick="app.toggleSkillModelFilter('${actionArg(info.model || '')}')" title="型式フィルタ">${highlight(info.model || '-')}</span>]
                                    </div>
                                </td>
                                <td style="padding:8px 14px; vertical-align:middle; position:sticky; left:var(--work-width,320px); z-index:50; background:inherit; border-right:1px solid var(--border); width:var(--notes-width,350px); min-width:var(--notes-width,350px); max-width:var(--notes-width,350px);">
                                    <div ${isGuide ? 'class="skill-guide-preview"' : ''} style="font-size:0.75rem; color:${info.isManual ? '#7c3aed' : 'var(--text-main)'}; font-weight:${info.isManual ? '700' : '400'}; line-height:1.3; white-space:pre-wrap; word-break:break-all;">${highlight(notes)}</div>
                                </td>
                                <td style="padding:8px 4px; text-align:center; vertical-align:middle; border-right:1px solid var(--border);">
                                    <button class="secondary-btn" style="padding:2px 4px; font-size:0.6rem; color:var(--text-light); border-radius:4px;" onclick="app.archiveSkillTask('${actionArg(taskKey)}', '${actionArg(`${info.label} [${info.machine}]`)}', ${!!info.isManual})">
                                        <i class="fa-solid fa-eye-slash"></i>
                                    </button>
                                </td>
                                ${workers.map(w => {
                                    const val = getEffectiveVal(w, taskKey);
                                    const experience = workerTasks[w]?.[taskKey];
                                    const auto = !val && experience?.count > 0;
                                    const hint = auto ? '自動○（作業履歴あり）。押すと手入力の単独可能に変更' : '単独可能';
                                    return `
                                        <td style="padding:6px 1px; text-align:center; vertical-align:middle; transition:background.2s; border-right:1px solid #0000000a;">
                                            <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; min-height:45px;">
<div class="skill-toggle-group ${this.skillFitAll ? 'skill-toggle-group-fit' : ''}">
<button type="button" class="skill-chip ${val==='○'?'active':auto?'skill-auto-circle':''}" data-val="○" aria-pressed="${val === '○'}" onclick="app.saveSkillEval('${actionArg(w)}', '${actionArg(taskKey)}', '○')" title="${hint}" aria-label="${this.escapeHtml(w)}：${hint}">○</button>
<button type="button" class="skill-chip ${val==='△'?'active':''}" data-val="△" aria-pressed="${val === '△'}" onclick="app.saveSkillEval('${actionArg(w)}', '${actionArg(taskKey)}', '△')" title="要サポート" aria-label="${this.escapeHtml(w)}：要サポート">△</button>
<button type="button" class="skill-chip ${val==='✕'?'active':''}" data-val="✕" aria-pressed="${val === '✕'}" onclick="app.saveSkillEval('${actionArg(w)}', '${actionArg(taskKey)}', '✕')" title="未習得" aria-label="${this.escapeHtml(w)}：未習得">✕</button>
                                                </div>
                                                ${auto ? `<span class="skill-experience skill-auto-label" title="作業履歴 ${experience.count}件　最終 ${this.escapeHtml(experience.lastDate)}">自動○</span>` : ''}
                                                ${firstRespondersMap[taskKey]?.has(w) ? `<div style="font-size:${this.skillFitAll ? '0.45rem' : '0.55rem'}; color:#0369a1; font-weight:800; background:#e0f2fe; padding:${this.skillFitAll ? '0 1px' : '1px 4px'}; border-radius:2px; white-space:nowrap; border:1px solid #bae6fd; line-height:1; transform:${this.skillFitAll ? 'scale(0.9)' : 'none'};">初回対応者</div>` : ''}
                                            </div>
                                        </td>`;
                                }).join('')}
                            </tr>`;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        `;

        container.innerHTML += `<div id="skill-stats-container" style="margin-top:40px;"></div>`;

        this.renderSkillStats();
    }

    renderSkillStats() {
        const statsContainer = document.getElementById('skill-stats-drawer-content');
        if (!statsContainer) return;
        
        const { workers, allTaskEntries, getEffectiveVal } = this._lastSkillData || {};
        if (!workers) return;

        const totalTasks = allTaskEntries.length;
        const coveredTasks = allTaskEntries.filter(([tk]) => workers.some(w => getEffectiveVal(w, tk) === '○')).length;
        const globalCoverage = totalTasks > 0 ? (coveredTasks / totalTasks * 100).toFixed(1) : 0;
        const riskTasks = allTaskEntries.filter(([tk]) => workers.filter(w => getEffectiveVal(w, tk) === '○').length === 0).length;
        const soloTasks = allTaskEntries.filter(([tk]) => workers.filter(w => getEffectiveVal(w, tk) === '○').length === 1).length;

        const covVal = parseFloat(globalCoverage);
        const covColor = covVal >= 70 ? '#16a34a' : (covVal >= 30 ? '#d97706' : '#dc2626');

        statsContainer.innerHTML = `
            <div style="display:flex; flex-direction:column; gap:24px;">
                <!-- Summary Card -->
                <div class="card" style="padding:24px; text-align:center; background:white; border:4px solid ${covColor}; box-shadow:var(--shadow-lg);">
                    <div style="font-size:0.9rem; font-weight:800; color:var(--text-light); margin-bottom:14px;">全体のスキルカバー率</div>
                    <div style="font-size:4.2rem; font-weight:900; color:${covColor}; line-height:1; letter-spacing:-2px;">${globalCoverage}<span style="font-size:1.8rem; margin-left:4px;">%</span></div>
                    
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-top:24px;">
                        <div style="background:#fff1f2; color:#e11d48; padding:12px; border-radius:12px; border:1px solid #fecdd3;">
                            <div style="font-size:0.65rem; font-weight:800; text-transform:uppercase; margin-bottom:4px;">リスクスキル</div>
                            <div style="font-size:1.4rem; font-weight:950;">${riskTasks}<span style="font-size:0.7rem; margin-left:2px;">件</span></div>
                        </div>
                        <div style="background:#fff7ed; color:#ea580c; padding:12px; border-radius:12px; border:1px solid #ffedd5;">
                            <div style="font-size:0.65rem; font-weight:800; text-transform:uppercase; margin-bottom:4px;">属人化スキル</div>
                            <div style="font-size:1.4rem; font-weight:950;">${soloTasks}<span style="font-size:0.7rem; margin-left:2px;">件</span></div>
                        </div>
                    </div>
                    <div style="margin-top:20px; font-size:0.8rem; color:var(--text-light); font-weight:600;">
                        スキルマップ表示中の ${totalTasks} 項目中 <b>${coveredTasks}</b> 項目をカバー済
                    </div>
                </div>
            </div>
        `;
    }

    async archiveSkillTask(taskKey, label, isManual = false) {
        if (isManual) {
            if (confirm(`手動登録したスキル「${label}」を完全に削除しますか？`)) {
                const key = String(taskKey);
                if (await this.saveDepartmentSkillChange(dept => {
                    dept.manualSkills = (dept.manualSkills || []).filter(ms => String(ms.id) !== key);
                    for (const ratings of Object.values(dept.skillEvaluations || {})) delete ratings[key];
                    if (dept.skillEvaluationHistory) dept.skillEvaluationHistory = dept.skillEvaluationHistory.filter(change => String(change.taskKey) !== key);
                })) this.renderWorkers();
            }
        } else {
            if (confirm(`「${label}」をスキルマップから除外（非表示）しますか？\n（管理画面から復元することも可能です）`)) {
                store.toggleTaskArchive(taskKey);
                this.renderWorkers();
            }
        }
    }

    openAddManualSkillModal() {
        this.openModal('add-skill', 'スキルの強制追加', () => {
            const content = document.getElementById('modal-content');
            content.innerHTML = `
                <div class="form-group">
                    <label>スキル名・内容（紫文字で表示）</label>
                    <input type="text" id="ms-label" placeholder="例: フォークリフト免許、安全管理者研修">
                </div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
                    <div class="form-group">
                        <label>対象機械名（任意）</label>
                        <input type="text" id="ms-machine" placeholder="例: Aコンベア、共通">
                    </div>
                    <div class="form-group">
                        <label>装置区分 (例: 包装機, 充填機)</label>
                        <select id="ms-machine-category" onchange="app.toggleNewCategoryField('ms-')">
                            <option value="">-- 指定なし --</option>
                            ${this.getMachineCategoryOptions()}
                        </select>
                        <input type="text" id="ms-new-category-input" placeholder="新しい装置区分名を入力" style="display:none; margin-top:8px; border:2px solid var(--primary); padding:8px;" onblur="this.value = MaintenanceApp.toFullWidthUpper(this.value)">
                    </div>
                    <div class="form-group">
                        <label>型式（任意）</label>
                        <input type="text" id="ms-model" placeholder="例: M-101">
                    </div>
                    <div class="form-group">
                        <label>ライン番号</label>
                        <select id="ms-line-no">
                            <option value="">-- 指定なし --</option>
                            ${this.generateLineOptionsHTML()}
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label>作業区分</label>
                    <select id="ms-category">
                        <option value="other">その他</option>
                        <option value="machine">機械修理</option>
                        <option value="electric">電気系</option>
                        <option value="adjust">調整</option>
                        <option value="parts">部品交換</option>
                        <option value="clean">清掃・給油</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>処置内容・補足（紫文字で表示）</label>
                    <textarea id="ms-notes" rows="4" placeholder="スキルの詳細な定義や取得条件など"></textarea>
                </div>
            `;
            const footer = document.querySelector('.modal-footer');
            if (footer) {
                footer.innerHTML = `
                    <button class="secondary-btn" onclick="app.closeModal()">キャンセル</button>
                    <button class="primary-btn" onclick="app.saveManualSkill()">強制登録する</button>
                `;
            }
        });
    }

    async saveManualSkill() {
        if (this._savingManualSkill) return;
        const label = document.getElementById('ms-label').value.trim();
        const machine = document.getElementById('ms-machine').value.trim() || '共通';
        const model = document.getElementById('ms-model').value.trim() || '-';
        const lineNo = document.getElementById('ms-line-no').value;
        const category = document.getElementById('ms-category').value;
        const { name: machineCategory, isNew: newCategory } = this.readMachineCategoryInput('ms-');
        const notes = document.getElementById('ms-notes').value.trim();

        if (!label) return alert('スキル名を入力してください');

        const skill = {
            id: 'm_' + Date.now(),
            label,
            machine,
            model,
            machineCategory,
            lineNo,
            notes,
            category,
            isManual: true
        };
        this._savingManualSkill = true;
        try {
            if (!await this.saveDepartmentSkillChange(dept => {
                if (newCategory) store.addMachineCategory(machineCategory);
                (dept.manualSkills ??= []).push(skill);
            })) return;
        } finally { this._savingManualSkill = false; }
        this.closeModal();
        this.renderWorkers();
    }

    async saveDepartmentSkillChange(change) {
        const departmentId = store.data.currentDepartmentId;
        try {
            await store.runAtomicSaveBatch(() => {
                if (departmentId !== store.data.currentDepartmentId) throw new Error('部署を選び直してください。');
                change(store.activeData);
            });
            return departmentId === store.data.currentDepartmentId;
        } catch (error) {
            this.showToast?.(`スキルを保存できませんでした。${error.message}`, 'error');
            return false;
        }
    }

    async saveSkillEval(worker, taskKey, val) {
        if (await this.saveDepartmentSkillChange(dept => {
            if (store.isWorkerDeleted(worker)) throw new Error('この作業者は削除されています。');
            if (dept.deletedSkillKeys?.includes(taskKey)) throw new Error('このスキル項目は削除されています。');
            MaintenanceStore.initializeSkillEvaluationHistory(dept, store.data.settings?.lastSuccessfulSaveAt);
            const evaluations = dept.skillEvaluations || {};
            const ratings = Object.hasOwn(evaluations, worker) ? { ...evaluations[worker] } : {};
            if (normalizeRating(ratings[taskKey]) === normalizeRating(val)) delete ratings[taskKey];
            else ratings[taskKey] = normalizeRating(val);
            dept.skillEvaluations = { ...evaluations, [worker]: ratings };
            MaintenanceStore.recordSkillEvaluation(dept, worker, taskKey, Object.hasOwn(ratings, taskKey) ? ratings[taskKey] : '');
        })) {
            // Repainting the matrix must not send a user grading a later column back to the first person.
            const previous = document.querySelector('#workers-container .skill-pane');
            const x = previous?.scrollLeft, y = previous?.scrollTop;
            this.renderWorkers();
            const pane = document.querySelector('#workers-container .skill-pane');
            if (pane && previous) { pane.scrollLeft = x; pane.scrollTop = y; }
        }
    }

    setSkillSortMode(mode) {
        this.skillSortMode = mode;
        this.renderWorkers();
    }

    toggleSkillModelFilter(model) {
        if (!model) return;
        if (modelKey(this.skillModelFilter) === modelKey(model)) {
            this.skillModelFilter = null;
        } else {
            this.skillModelFilter = model;
        }
        this.renderWorkers();
    }

    openWorkerRadarModal(workerName) {
        this.openModal('worker-radar', `${workerName} さんのスキル特性分析`, () => {
            const content = document.getElementById('modal-content');
            content.innerHTML = `
                <div style="text-align:center; padding:20px;">
                    <div style="width:100%; max-width:460px; margin:0 auto; height:400px; background:#fff; padding:15px; border-radius:16px; border:1px solid #e2e8h0; box-shadow:var(--shadow-sm);">
                        <canvas id="worker-radar-chart"></canvas>
                    </div>
                    <div id="worker-radar-score-list" class="worker-radar-score-list"></div>
                    <div id="worker-radar-breakdown" class="worker-radar-breakdown"></div>
                    <div style="margin-top:24px; font-size:0.85rem; color:var(--text-light); text-align:left; background:#eff6ff; padding:18px; border-radius:12px; border:1px solid #bae6fd;">
                        <p style="font-weight:900; color:var(--primary); margin-bottom:10px; font-size:0.9rem;"><i class="fa-solid fa-circle-info"></i> レーダーチャートの見方</p>
                        各項目のスコアは、その分野（作業区分）の全タスク数に対して、作業員がどれだけ習熟しているかを数値化したものです。<br>
                        <ul style="margin-top:8px; padding-left:20px;">
                            <li><b>○ (単独可能)</b> … 1.0点</li>
                            <li><b>△ (サポート要)</b> … 0.5点</li>
                        </ul>
                        自動○（経験あり）の段階では加点しません。○・△の評価を付けるとグラフに反映されます。
                    </div>
                </div>
            `;
            setTimeout(() => this.renderWorkerRadarChart('worker-radar-chart', workerName), 100);
        });
    }

    renderWorkerRadarChart(canvasId, workerName) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return;

        const { workers, allTaskEntries, skillEvals, workerTasks, getEffectiveVal } = this._lastSkillData || {};
        if (!allTaskEntries) return;

        const catLabels = { 
            machine: '機械修理', 
            electric: '電気系修理', 
            adjust: '調整・設定', 
            parts: '部品交換', 
            clean: '清掃・給油', 
            other: 'その他' 
        };
        const categories = Object.keys(catLabels);
        
        const getPoint = (val) => {
            if (val === '○') return 1.0;
            if (val === '△') return 0.5;
            return 0;
        };
        const getScoreForWorker = (targetWorker, catTasks) => {
            if (!catTasks.length) return { score: 0, points: 0 };
            const points = catTasks.reduce((sum, [tk]) => sum + getPoint(getEffectiveVal(targetWorker, tk)), 0);
            return { score: Math.round((points / catTasks.length) * 100), points };
        };

        const scoreRows = categories.map(cat => {
            const catTasks = allTaskEntries.filter(([tk, info]) => info.category === cat);
            if (catTasks.length === 0) return { cat, score: 0, points: 0, total: 0 };
            const result = getScoreForWorker(workerName, catTasks);
            return { cat, score: result.score, points: result.points, total: catTasks.length };
        });
        const scores = scoreRows.map(row => row.score);
        const teamScores = categories.map(cat => {
            const catTasks = allTaskEntries.filter(([tk, info]) => info.category === cat);
            if (!catTasks.length || !workers?.length) return 0;
            const totalScore = workers.reduce((sum, worker) => sum + getScoreForWorker(worker, catTasks).score, 0);
            return Math.round(totalScore / workers.length);
        });
        const scoreList = document.getElementById('worker-radar-score-list');
        if (scoreList) {
            scoreList.innerHTML = scoreRows.map(row => `
                <div class="${row.total > 0 && row.total < 3 ? 'low-data' : ''}">
                    <span>${catLabels[row.cat]}</span>
                    <b>${row.score}%</b>
                    <small>${row.points}/${row.total}${row.total > 0 && row.total < 3 ? ' / データ少' : ''}</small>
                </div>
            `).join('');
        }
        const breakdown = document.getElementById('worker-radar-breakdown');
        if (breakdown) {
            breakdown.innerHTML = categories.map(cat => {
                const catTasks = allTaskEntries.filter(([tk, info]) => info.category === cat);
                if (!catTasks.length) return '';
                const rows = catTasks.map(([tk, info]) => {
                    const val = getEffectiveVal(workerName, tk);
                    const manual = (skillEvals[workerName] || {})[tk];
                    const source = manual ? '手入力' : (workerTasks?.[workerName]?.[tk]?.count > 0 ? '自動○・経験あり（未評価）' : '未記録');
                    const label = info.label || tk.split('__')[0] || 'タスク';
                    return `
                        <li class="${val === '○' ? 'ok' : (val === '△' ? 'support' : 'none')}">
                            <b>${this.escapeHtml(val || (workerTasks?.[workerName]?.[tk]?.count ? "○" : "未"))}</b>
                            <span>${this.escapeHtml(label)}</span>
                            <em>${source}</em>
                        </li>
                    `;
                }).join('');
                return `
                    <details>
                        <summary>
                            <span>${catLabels[cat]}</span>
                            <b>${scoreRows.find(row => row.cat === cat)?.score || 0}%</b>
                        </summary>
                        <ul>${rows}</ul>
                    </details>
                `;
            }).join('');
        }

        new Chart(ctx, {
            type: 'radar',
            data: {
                labels: categories.map(c => catLabels[c]),
                datasets: [
                    {
                        label: `${workerName} さん`,
                        data: scores,
                        backgroundColor: 'rgba(37, 99, 235, 0.15)',
                        borderColor: 'rgb(37, 99, 235)',
                        borderWidth: 3,
                        pointBackgroundColor: 'rgb(37, 99, 235)',
                        pointBorderColor: '#fff',
                        pointRadius: 4,
                        pointHoverRadius: 6
                    },
                    {
                        label: 'チーム平均',
                        data: teamScores,
                        backgroundColor: 'rgba(100, 116, 139, 0.06)',
                        borderColor: 'rgba(100, 116, 139, 0.75)',
                        borderWidth: 2,
                        borderDash: [6, 4],
                        pointBackgroundColor: 'rgba(100, 116, 139, 0.85)',
                        pointBorderColor: '#fff',
                        pointRadius: 3,
                        pointHoverRadius: 5
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    r: {
                        angleLines: { color: '#e2e8f0' },
                        grid: { color: '#e2e8f0' },
                        min: 0,
                        max: 100,
                        ticks: { stepSize: 20, font: { size: 10, weight: '700' }, backdropColor: 'rgba(255,255,255,0.8)', color: '#475569' },
                        pointLabels: { font: { size: 12, weight: '900' }, color: '#475569' }
                    }
                },
                plugins: {
                    legend: { display: true, position: 'bottom', labels: { boxWidth: 14, font: { size: 11, weight: '700' } } }
                }
            }
        });
    }

    toggleSkillFit() {
        this.skillFitAll = !this.skillFitAll;
        const btn = document.getElementById('btn-skill-fit');
        if (btn) {
            btn.classList.toggle('active', this.skillFitAll);
            btn.innerHTML = this.skillFitAll ? '<i class="fa-solid fa-arrows-left-right"></i> スクロールに戻す' : '<i class="fa-solid fa-arrows-left-right-to-line"></i> 全員表示';
        }
        this.renderWorkers();
    }

    getSkillTrendData(selectedWorker, now = new Date()) {
        const { workers, workerTasks, allTaskEntries, skillEvals } = this._lastSkillData;
        const targetWorkers = selectedWorker ? [selectedWorker] : workers;
        const ratings = new Map(targetWorkers.map(worker => [worker, new Map()]));
        const snapshot = { skillEvaluations: skillEvals, skillEvaluationHistory: store.activeData.skillEvaluationHistory };
        MaintenanceStore.initializeSkillEvaluationHistory(snapshot, store.data.settings?.lastSuccessfulSaveAt);
        const changes = [...(snapshot.skillEvaluationHistory || [])].sort((a, b) => a.date.localeCompare(b.date));
        const firstRating = new Map();
        for (const change of changes) {
            if (!firstRating.has(change.taskKey)) firstRating.set(change.taskKey, change.date);
        }
        const today = this.getLocalDateString(now);
        const dataPoints = [];
        let nextChange = 0;
        for (let offset = 11; offset >= 0; offset--) {
            const monthEnd = new Date(now.getFullYear(), now.getMonth() - offset + 1, 0);
            const asOf = offset === 0 ? today : this.getLocalDateString(monthEnd);
            while (nextChange < changes.length && changes[nextChange].date <= asOf) {
                const { worker, taskKey, value } = changes[nextChange++];
                ratings.get(worker)?.set(taskKey, normalizeRating(value));
            }
            let total = 0, experienced = 0, qualified = 0;
            for (const [key, info] of allTaskEntries) {
                const firstEvaluation = firstRating.get(key);
                if ((info.availableSince || today) > asOf && (!firstEvaluation || firstEvaluation > asOf)) continue;
                total++;
                let hasExperience = false, canWorkAlone = false;
                for (const worker of targetWorkers) {
                    const first = workerTasks[worker]?.[key]?.firstDate;
                    const worked = !!first && first <= asOf;
                    const evaluation = ratings.get(worker).get(key);
                    hasExperience ||= worked;
                    canWorkAlone ||= evaluation === '○';
                    if (hasExperience && canWorkAlone) break;
                }
                if (hasExperience) experienced++;
                if (canWorkAlone) qualified++;
            }
            const rate = count => total ? Number((100 * count / total).toFixed(1)) : null;
            dataPoints.push({ label: `${monthEnd.getMonth() + 1}月`, experience: rate(experienced), qualified: rate(qualified) });
        }
        return dataPoints;
    }

    renderSkillTrendGraph(selectedWorker = null) {
        if (!this._lastSkillData) return;
        const { workers } = this._lastSkillData;
        const dataPoints = this.getSkillTrendData(selectedWorker);

        this.openModal('skill-trend', `スキル習得の成長推移 (${selectedWorker || 'チーム全体'})`, () => {
            const content = document.getElementById('modal-content');
            
            const workerBtns = [null, ...workers].map(w => {
                const label = w || 'チーム全体';
                const isActive = selectedWorker === w;
                const style = isActive 
                    ? 'background:var(--primary); color:white; border-color:var(--primary);' 
                    : 'background:white; color:var(--text-main); border-color:var(--border);';
                return `<button class="secondary-btn" style="padding:4px 12px; font-size:0.75rem; border-radius:99px; ${style}" 
                        data-worker="${this.escapeHtml(w || '')}" onclick="app.renderSkillTrendGraph(this.dataset.worker || null)">${this.escapeHtml(label)}</button>`;
            }).join('');

            content.innerHTML = `
                <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:16px; padding-bottom:16px; border-bottom:1px solid var(--border);">
                    <div style="font-size:0.75rem; font-weight:900; color:var(--text-light); width:100%; margin-bottom:8px;">分析対象の切り替え:</div>
                    ${workerBtns}
                </div>
                <div style="background:var(--primary-light); color:var(--primary); padding:10px; border-radius:8px; margin-bottom:20px; font-size:0.75rem; font-weight:700; line-height:1.4;">
                    <i class="fa-solid fa-circle-info"></i> 各月末（今月は今日）の対象スキルのうち、実施経験がある割合と、単独で作業できる割合です。実施経験率は作業履歴、単独可能率はその時点で「○」の評価が付いたスキルから計算します。
                </div>
                <div style="height:350px; width:100%;">
                    <canvas id="skillTrendChart"></canvas>
                </div>
            `;

            const ctx = document.getElementById('skillTrendChart').getContext('2d');
            new Chart(ctx, {
                type: 'line',
                data: {
                    labels: dataPoints.map(d => d.label),
                    datasets: [
                        { label: '実施経験率', data: dataPoints.map(d => d.experience), borderColor: '#2563eb', pointStyle: 'circle' },
                        { label: '単独可能率', data: dataPoints.map(d => d.qualified), borderColor: '#7c3aed', borderDash: [6, 4], pointStyle: 'triangle' }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: true, labels: { usePointStyle: true } },
                        tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}  ${ctx.parsed.y}%` } },
                        datalabels: { display: false }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            max: 100,
                            ticks: { callback: (v) => v + '%' }
                        }
                    }
                }
            });

            const footer = document.querySelector('.modal-footer');
            if (footer) footer.innerHTML = `<button class="secondary-btn" onclick="app.closeModal()">閉じる</button>`;
        });
    }
    }

    for (const name of Object.getOwnPropertyNames(MaintenanceAppSkillMethods.prototype)) {
        if (name !== 'constructor') {
            MaintenanceApp.prototype[name] = MaintenanceAppSkillMethods.prototype[name];
        }
    }
})();
