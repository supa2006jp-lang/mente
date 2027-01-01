(function () {
    if (typeof MaintenanceApp === 'undefined') return;

    class MaintenanceAppMachineMethods extends MaintenanceApp {
    // --- Machines Implementation ---
    getMachineManagementCardColor() {
        const color = String(localStorage.getItem('machine_management_card_color') || '#ffffff').trim().toLowerCase();
        return /^#[0-9a-f]{6}$/.test(color) ? color : '#ffffff';
    }

    getMachineManagementCardGradientSettings() {
        const color = String(localStorage.getItem('machine_management_card_gradient_color') || '#bfdbfe').trim().toLowerCase();
        const angle = Number(localStorage.getItem('machine_management_card_gradient_angle') || 135);
        const strength = Math.max(10, Math.min(100, Number(localStorage.getItem('machine_management_card_gradient_strength') || 100)));
        return {
            enabled: localStorage.getItem('machine_management_card_gradient_enabled') === '1',
            color: /^#[0-9a-f]{6}$/.test(color) ? color : '#bfdbfe',
            angle: [90, 135, 180, 225].includes(angle) ? angle : 135,
            strength: Number.isFinite(strength) ? strength : 100
        };
    }

    applyMachineManagementCardColor(color = this.getMachineManagementCardColor()) {
        const safeColor = /^#[0-9a-f]{6}$/i.test(String(color)) ? String(color).toLowerCase() : '#ffffff';
        const gradient = this.getMachineManagementCardGradientSettings();
        const container = document.getElementById('machines-list');
        if (container) {
            container.style.setProperty('--machine-management-card-color', safeColor);
            container.style.setProperty('--machine-management-card-gradient-color', gradient.color);
            container.style.setProperty('--machine-management-card-gradient-angle', String(gradient.angle) + 'deg');
            container.style.setProperty('--machine-management-card-gradient-strength', String(gradient.strength) + '%');
            const relativeLuminance = value => {
                const channels = value.match(/[0-9a-f]{2}/gi).map(item => parseInt(item, 16) / 255);
                const linear = channels.map(channel => channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4));
                return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
            };
            const secondaryWeight = gradient.enabled ? gradient.strength / 200 : 0;
            const luminance = relativeLuminance(safeColor) * (1 - secondaryWeight) + relativeLuminance(gradient.color) * secondaryWeight;
            const useLightText = luminance < 0.24;
            container.classList.toggle('machine-card-color-custom', safeColor !== '#ffffff' || gradient.enabled);
            container.classList.toggle('machine-card-gradient-active', gradient.enabled);
            container.classList.toggle('machine-card-color-dark', useLightText);
            container.dataset.cardTextTone = useLightText ? 'light' : 'dark';
        }
        const colorInput = document.getElementById('machine-management-card-color');
        const gradientInput = document.getElementById('machine-management-card-gradient-color');
        const angleInput = document.getElementById('machine-management-card-gradient-angle');
        const strengthInput = document.getElementById('machine-management-card-gradient-strength');
        const strengthValue = document.getElementById('machine-management-card-gradient-strength-value');
        const toggle = document.getElementById('machine-management-card-gradient-toggle');
        if (colorInput) colorInput.value = safeColor;
        if (gradientInput) gradientInput.value = gradient.color;
        if (angleInput) angleInput.value = String(gradient.angle);
        if (strengthInput) strengthInput.value = String(gradient.strength);
        if (strengthValue) strengthValue.textContent = String(gradient.strength) + '%';
        if (toggle) {
            toggle.setAttribute('aria-pressed', gradient.enabled ? 'true' : 'false');
            toggle.closest('.machine-card-color-control')?.classList.toggle('gradient-active', gradient.enabled);
        }
    }

    setMachineManagementCardColor(color) {
        const safeColor = /^#[0-9a-f]{6}$/i.test(String(color)) ? String(color).toLowerCase() : '#ffffff';
        localStorage.setItem('machine_management_card_color', safeColor);
        this.applyMachineManagementCardColor(safeColor);
    }

    setMachineManagementCardGradientColor(color) {
        const safeColor = /^#[0-9a-f]{6}$/i.test(String(color)) ? String(color).toLowerCase() : '#bfdbfe';
        localStorage.setItem('machine_management_card_gradient_color', safeColor);
        this.applyMachineManagementCardColor();
    }

    setMachineManagementCardGradientAngle(angle) {
        const safeAngle = [90, 135, 180, 225].includes(Number(angle)) ? Number(angle) : 135;
        localStorage.setItem('machine_management_card_gradient_angle', String(safeAngle));
        this.applyMachineManagementCardColor();
    }

    setMachineManagementCardGradientStrength(strength) {
        const safeStrength = Math.max(10, Math.min(100, Number(strength) || 100));
        localStorage.setItem('machine_management_card_gradient_strength', String(safeStrength));
        this.applyMachineManagementCardColor();
    }

    toggleMachineManagementCardGradient(force = null) {
        const current = this.getMachineManagementCardGradientSettings().enabled;
        const enabled = typeof force === 'boolean' ? force : !current;
        localStorage.setItem('machine_management_card_gradient_enabled', enabled ? '1' : '0');
        this.applyMachineManagementCardColor();
    }

    resetMachineManagementCardColor() {
        ['machine_management_card_color', 'machine_management_card_gradient_enabled', 'machine_management_card_gradient_color', 'machine_management_card_gradient_angle', 'machine_management_card_gradient_strength'].forEach(key => localStorage.removeItem(key));
        this.applyMachineManagementCardColor('#ffffff');
    }


    renderMachines(searchQuery = '') {
        const container = document.getElementById('machines-list');
        if (!container) return;
        if (typeof this.machineMaintenanceListMode === 'undefined') {
            this.machineMaintenanceListMode = localStorage.getItem('machine_maintenance_list_mode') === '1';
        }
        if (this.machineMaintenanceListMode) {
            this.renderMachineMaintenanceList(searchQuery);
            this.applyMachineManagementCardColor();
            return;
        }
        this.updateMachineMaintenanceListButton();
        container.className = 'grid-list';
        this.applyMachineManagementCardColor();
        
        const qInput = document.getElementById('global-search');
        const query = (searchQuery || (qInput ? qInput.value : '')).toLowerCase().trim();

        let machines = store.getMachines();
        
        if (machines.length === 0) {
            container.innerHTML = `
                <div class="empty-state machine-empty-state">
                    <i class="fa-solid fa-gears" aria-hidden="true"></i>
                    <h4>まだ機械が登録されていません</h4>
                    <p>機械と点検周期を登録すると、カレンダーに点検予定が自動で表示されます。</p>
                    <button type="button" class="primary-btn" onclick="document.getElementById('btn-add-machine')?.click()"><i class="fa-solid fa-plus" aria-hidden="true"></i> 最初の機械を登録</button>
                </div>
            `;
            return;
        }

        container.innerHTML = '';
        
        const normQuery = query ? MaintenanceStore.toHalfWidthLower(query) : null;

        // --- Ranking calculation ---
        const allHistory = store.getHistory({}).filter(h => !h.isManualGuide);
        const historyByMachine = new Map();
        const machinesById = new Map(store.getMachines(true).map(machine => [String(machine.id), machine]));
        const troubleCountMap = Object.create(null);
        const recurrenceCountMap = Object.create(null);
        const recurrenceCountThisYearMap = Object.create(null);
        const machineCostMap = Object.create(null);
        const currentYearStr = new Date().getFullYear().toString();
        
        allHistory.forEach(h => {
             if (h.machineId != null && h.machineId !== '') {
                 const key = String(h.machineId);
                 if (!historyByMachine.has(key)) historyByMachine.set(key, []);
                 historyByMachine.get(key).push(h);
                 const cost = this.calculateHistoryCost(h);
                 if (!machineCostMap[h.machineId]) machineCostMap[h.machineId] = { total: 0, labor: 0, parts: 0 };
                 machineCostMap[h.machineId].total += cost.total || 0;
                 machineCostMap[h.machineId].labor += cost.labor || 0;
                 machineCostMap[h.machineId].parts += cost.parts || 0;
                 if (cost.laborEstimated) machineCostMap[h.machineId].estimated = true;
                 if (this.isPlannedHistory(h)) return;
                 troubleCountMap[key] = (troubleCountMap[key] || 0) + 1;
                 if (h.isFirstTime === false) {
                     recurrenceCountMap[key] = (recurrenceCountMap[key] || 0) + 1;
                     if (h.date && h.date.startsWith(currentYearStr)) {
                         recurrenceCountThisYearMap[key] = (recurrenceCountThisYearMap[key] || 0) + 1;
                     }
                 }
             }
        });
        
        // Sorting by ranking (Default to trouble rank)
        if (this.machineSort === 'name') {
            machines.sort((a, b) => (a.name || '').localeCompare(b.name || '', 'ja'));
        } else if (this.machineSort === 'newest') {
            machines.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        } else if (this.machineSort === 'cost') {
            machines.sort((a, b) => (machineCostMap[b.id]?.total || 0) - (machineCostMap[a.id]?.total || 0));
        } else {
            // Default: Rank
            machines.sort((a, b) => (troubleCountMap[b.id] || 0) - (troubleCountMap[a.id] || 0));
        }
        
        // Machine Rank Reference List
        const rankBasis = store.getMachines(true).map(m => ({
            id: m.id,
            count: troubleCountMap[m.id] || 0
        })).sort((a,b) => b.count - a.count);

        const recurrenceRankBasis = store.getMachines(true).map(m => ({
            id: m.id,
            count: recurrenceCountMap[m.id] || 0
        })).sort((a,b) => b.count - a.count);

        const costRankBasis = store.getMachines(true).map(m => ({
            id: m.id,
            total: machineCostMap[m.id]?.total || 0
        })).sort((a,b) => b.total - a.total);

        machines.forEach(m => {
            const mId = m.id;
            const mTasks = store.getTasks(mId) || [];
            const machineHistory = historyByMachine.get(String(mId)) || [];
            const mHistory = machineHistory
                .filter(h => !this.isPlannedHistory(h))
                .sort((a, b) => this.compareMachineHistoryDateDesc(a, b));
            const maintenanceHistory = machineHistory
                .filter(h => this.isPlannedHistory(h))
                .sort((a, b) => this.compareMachineHistoryDateDesc(a, b));
            const troubleCount = mHistory.length;
            const rank = rankBasis.findIndex(x => x.id === mId) + 1;
            const lastTrouble = mHistory[0] || null;
            const lastMaintenance = maintenanceHistory[0] || null;
            const lastTroubleText = this.getMachineHistoryShortDateText(lastTrouble);
            const lastMaintenanceText = this.getMachineHistoryShortDateText(lastMaintenance);
            const lastMaintenanceTone = this.getMachineLastMaintenanceTone(lastMaintenance);
            const machineCost = machineCostMap[mId] || { total: 0, labor: 0, parts: 0 };
            const machineCostTotalText = typeof this.formatCurrency === 'function' ? this.formatCurrency(machineCost.total) : `${Math.round(machineCost.total || 0).toLocaleString()}円`;
            const machineCostLaborText = typeof this.formatCurrency === 'function' ? this.formatCurrency(machineCost.labor) : `${Math.round(machineCost.labor || 0).toLocaleString()}円`;
            const machineCostPartsText = typeof this.formatCurrency === 'function' ? this.formatCurrency(machineCost.parts) : `${Math.round(machineCost.parts || 0).toLocaleString()}円`;
            const costRank = costRankBasis.findIndex(x => x.id === mId) + 1;
            
            const recurrenceCount = recurrenceCountMap[mId] || 0;
            const recurrenceCountThisYear = recurrenceCountThisYearMap[mId] || 0;
            const recurrenceRank = recurrenceRankBasis.findIndex(x => x.id === mId) + 1;

            // Search Match Logic
            let isMatch = true;
            let showHighlight = false;
            if (normQuery) {
                const terms = normQuery.split(/[\s　]+/).filter(Boolean);
                const searchStr = (m.name || '') + ' ' + (m.model || '') + ' ' + (m.remarks || '');
                const normSearch = MaintenanceStore.toHalfWidthLower(searchStr);
                isMatch = terms.every(t => normSearch.includes(t));
                if (!isMatch) return; // Skip rendering for non-matches
                showHighlight = true;
            }

            const card = document.createElement('div');
            card.className = 'machine-card' + (showHighlight ? ' search-match' : '');
            
            // Recent troubles safely
            const troublesHTML = mHistory.slice(0, 3).map(h => {
                const date = h.date || '-';
                const body = h.errorContent || h.notes || '内容なし';
                
                let photosHtml = '';
                const photoSources = this.getResolvedHistoryPhotoSources
                    ? this.getResolvedHistoryPhotoSources(h.photos || [])
                    : (h.photos || []).map(p => typeof p === 'string' ? p : (p?.src || '')).filter(Boolean);
                if (photoSources.length > 0) {
                    photosHtml = `<span style="display:flex; gap:4px; margin-left:8px; flex-shrink:0;">${photoSources.slice(0, 3).map(src => `<span class="img-box" style="width:40px; height:30px; border-radius:4px; border:1px solid var(--border);"><img src="${this.escapeHtml(src)}" alt="" style="width:100%; height:100%; object-fit:cover;"></span>`).join('')}</span>`;
                }
                
                return `
                    <button type="button" class="recent-trouble-item hover-shadow" style="width:100%; text-align:left; font-family:inherit; flex-direction:row; align-items:center; justify-content:space-between;" data-history-id="${this.escapeHtml(h.id)}" onclick="app.openMachineLastHistoryInHistoryList(this.dataset.historyId)">
                        <span style="display:flex; flex-direction:column; min-width:0; flex:1;">
                            <span class="date">${this.escapeHtml(date)}</span>
                            <span class="content" style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${this.escapeHtml(body)}</span>
                        </span>
                        ${photosHtml}
                    </button>
                `;
            }).join('') || '<div style="font-size:0.7rem; color:var(--text-light); padding:10px;">トラブル履歴なし</div>';

            // MTBF calculation
            let mtbf = '記録なし';
            if (troubleCount >= 2) {
                const dates = mHistory.map(h => new Date(h.date).getTime()).sort((a,b) => a - b);
                const first = dates[0];
                const last = dates[dates.length-1];
                if (first && last) {
                    const days = (last - first) / (1000 * 60 * 60 * 24);
                    mtbf = (days / (troubleCount - 1)).toFixed(1) + ' 日/回';
                }
            } else if (troubleCount === 1) {
                mtbf = '計算不可';
            }

            // Find history with guides for the SAME model
            const normModel = MaintenanceApp.toHalfWidthLower(m.model || '');
            const modelGuides = store.activeData.history.filter(h => {
                if (!h.guide || store.isGuideArchived(h.id)) return false;
                if (String(h.machineId ?? '') === String(mId)) return true;
                const mach = machinesById.get(String(h.machineId));
                return !MaintenanceApp.isModelBlank(normModel) && mach && MaintenanceApp.toHalfWidthLower(mach.model || '') === normModel;
            }).sort((a,b) => new Date(b.date) - new Date(a.date));

            // Normalization for name display
            const normName = MaintenanceApp.toFullWidthUpper(m.name || '');

            card.innerHTML = `
                <div class="card-header machine-card-header">
                    <div class="img-box machine-photo-thumb" style="width:64px; height:64px; border-radius:0; border:1px solid var(--border);">
                        ${m.photo ? `<img src="${m.photo}" style="object-fit:contain; border-radius:0;">` : `<button type="button" class="machine-photo-placeholder" onclick="app.openMachinePhotoChoice('${this.escapeJs(mId)}', event)" title="画像を選択"><i class="fa-solid fa-industry"></i></button>`}
                    </div>
                    <div class="machine-card-main">
                        <h4 style="margin:0">${this.highlightText(normName, query)}</h4>
                        <div style="display:flex; align-items:center; flex-wrap:wrap; gap:6px; margin-top:4px;">
                            ${m.lineNo ? this.getLineBadge(m.lineNo) : ''}
                            ${m.category ? `<span style="display:inline-flex; align-items:center; justify-content:center; background:#eff6ff; color:#1e40af; border:1px solid #bae6fd; padding:1px 8px; border-radius:4px; font-weight:800; font-size:0.7rem;">${m.category}</span>` : ''}
                            <span class="model-clickable" style="font-size:0.75rem; color:var(--secondary); font-weight:800; cursor:pointer; margin-left:4px;" onclick="app.filterByModel('${normModel}')">
                                [${this.highlightText(MaintenanceApp.isModelBlank(m.model) ? '型式未登録' : normModel, query)}]
                            </span>
                            ${m.manufacturer ? `<span style="font-size:0.7rem; color:var(--text-light); margin-left:8px;"><i class="fa-solid fa-industry" style="font-size:0.6rem; margin-right:2px;"></i> ${m.manufacturer}</span>` : ''}
                            ${recurrenceCount > 0 ? `<span class="machine-recurrence-badge"><i class="fa-solid fa-redo"></i>トラブル再発:累計${recurrenceCount}回/今年${recurrenceCountThisYear}回(第${recurrenceRank}位)</span>` : ''}
                            ${modelGuides.length > 0 ? `
                                <div class="card-inline-guides" style="display:inline-flex; gap:4px; margin-left:4px;">
                                    ${modelGuides.slice(0, 5).map(g => `
                                        <div class="guide-badge-balloon" style="padding:2px 4px; background:#f0f9ff; border-radius:4px; border:1px solid #bae6fd;" onclick="event.stopPropagation(); app.openGuideModal('${g.id}')">
                                            <i class="fa-solid fa-file-invoice" style="font-size:0.75rem; color:#0369a1;"></i>
                                            <span class="balloon-content" style="font-size:0.7rem; width:200px;">
                                                <div style="font-weight:800; color:var(--primary); margin-bottom:2px;">${g.date}</div>
                                                ${this.getHistoryDisplayText(g)}
                                            </span>
                                        </div>
                                    `).join('')}
                                    ${modelGuides.length > 5 ? `<span style="font-size:0.6rem; color:var(--text-light); opacity:0.6;">+${modelGuides.length - 5}</span>` : ''}
                                </div>
                            ` : ''}
                        </div>
                        <button type="button" class="secondary-btn machine-card-chart-link" data-machine-id="${this.escapeHtml(m.id)}" onclick="app.openEquipmentWorkspace(this.dataset.machineId)"><i class="fa-solid fa-book-medical" aria-hidden="true"></i> 機械カルテ</button>
                    </div>
                    <div class="machine-last-history-info">
                            <div class="machine-last-history-row trouble">
                                <span class="label"><i class="fa-solid fa-triangle-exclamation"></i> 最終トラブル</span>
                                ${this.getMachineLastHistoryValueHtml(lastTrouble, lastTroubleText, 'このトラブル履歴を表示')}
                            </div>
                            <div class="machine-last-history-row maintenance ${lastMaintenanceTone}">
                                <span class="label"><i class="fa-solid fa-screwdriver-wrench"></i> 最終メンテ日</span>
                                ${this.getMachineLastHistoryValueHtml(lastMaintenance, lastMaintenanceText, 'このメンテ履歴を表示', '定期メンテの完了記録がまだありません')}
                            </div>
                    </div>
                    <div class="actions machine-card-actions">
                        <button class="icon-btn edit-btn" title="編集"><i class="fa-solid fa-pen"></i></button>
                        <button class="icon-btn delete-btn" style="color:var(--danger)" title="削除"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </div>
                <div class="card-body">
                    <p class="remarks" style="font-size:0.8rem; margin:8px 0 12px 0;">${this.highlightText(m.remarks || '備考なし', query)}</p>
                    
                    <div class="machine-trouble-info" style="margin-bottom:12px;">
                        <div class="trouble-stat-row machine-total-cost-row" title="人件費: ${this.escapeHtml(machineCostLaborText)} / 部品交換費: ${this.escapeHtml(machineCostPartsText)}">
                            <span class="label"><i class="fa-solid fa-yen-sign"></i> トータルコスト</span>
                            <span class="value">${this.escapeHtml(machineCostTotalText)}${machineCost.total > 0 ? ` <small>第${costRank}位</small>` : ''}${machineCost.estimated ? '<small class="labor-estimate">人数未確定・概算含む</small>' : ''}</span>
                        </div>
                        <div class="trouble-stat-row">
                            <span class="label"><i class="fa-solid fa-ranking-star"></i> 不具合頻度順位</span>
                            <span class="value">${troubleCount > 0 ? `第 ${rank} 位 (${troubleCount}回)` : '記録なし'}</span>
                        </div>
                        <div class="trouble-stat-row">
                            <span class="label"><i class="fa-solid fa-arrows-left-right"></i> 平均故障間隔 (MTBF)</span>
                            <span class="value">${mtbf}</span>
                        </div>
                    </div>

                    <div class="card-recent-troubles" style="margin-bottom:12px;">
                        <div style="font-size:0.65rem; color:var(--text-light); border-bottom:1px solid var(--border); margin-bottom:4px; padding-bottom:2px; font-weight:700;">直近トラブル (3件)</div>
                        ${troublesHTML}
                    </div>

                    <div class="task-summary">
                        ${mTasks.filter(t => !store.isMaintenanceTaskArchived(t.id, t)).map(t => `<span class="task-pill"><i class="fa-solid fa-screwdriver-wrench"></i> ${t.content}</span>`).join('')}
                    </div>
                </div>
            `;
            
            card.querySelector('.edit-btn').onclick = () => this.editMachine(mId);
            card.querySelector('.delete-btn').onclick = () => this.deleteMachine(mId);
            container.appendChild(card);
        });
        this.syncMachineCardHeaderHeights(container);
    }

    syncMachineCardHeaderHeights(container = document.getElementById('machines-list')) {
        if (!container) return;
        cancelAnimationFrame(this._machineCardHeaderHeightFrame || 0);
        this._machineCardHeaderHeightFrame = requestAnimationFrame(() => {
            const headers = Array.from(container.querySelectorAll('.machine-card-header'));
            headers.forEach(header => { header.style.height = ''; });
            const maxHeight = Math.ceil(Math.max(0, ...headers.map(header => header.getBoundingClientRect().height)));
            if (maxHeight > 0) headers.forEach(header => { header.style.height = `${maxHeight}px`; });
        });
        if (!this._machineCardHeaderResizeBound) {
            this._machineCardHeaderResizeBound = true;
            window.addEventListener('resize', () => this.syncMachineCardHeaderHeights());
        }
    }

    getMachineHistorySortKey(history) {
        const date = this.normalizeHistoryImportDate(history.date);
        if (!date) return '';
        const time = String(history.startTime || history.endTime || '').normalize('NFKC').trim().replace(/^(\d):/, '0$1:');
        return `${date} ${time}`;
    }

    compareMachineHistoryDateDesc(a = {}, b = {}) {
        return this.getMachineHistorySortKey(b).localeCompare(this.getMachineHistorySortKey(a));
    }

    getMachineHistoryDateTimeText(history = null) {
        if (!history?.date) return '記録なし';
        const time = history.startTime || history.endTime || '';
        return time ? `${history.date} ${time}` : history.date;
    }

    getMachineHistoryShortDateText(history = null) {
        if (!history?.date) return '無';
        const match = String(history.date).match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
        return match ? `${Number(match[2])}/${Number(match[3])}` : String(history.date);
    }

    getMachineHistoryElapsedDays(history = null) {
        if (!history?.date) return null;
        const target = new Date(`${history.date}T00:00:00`);
        if (Number.isNaN(target.getTime())) return null;
        const today = new Date(`${this.getLocalDateString()}T00:00:00`);
        const diff = Math.floor((today.getTime() - target.getTime()) / (1000 * 60 * 60 * 24));
        return diff >= 0 ? diff : null;
    }

    getMachineHistoryDateTimeWithElapsedText(history = null, text = '') {
        const baseText = text || this.getMachineHistoryDateTimeText(history);
        const days = this.getMachineHistoryElapsedDays(history);
        if (days === null) return baseText;
        if (days === 0) return `${baseText}（今日）`;
        return `${baseText}（${days}日前）`;
    }

    getMachineLastMaintenanceTone(history = null) {
        const days = this.getMachineHistoryElapsedDays(history);
        if (days === null) return 'missing';
        if (days >= 180) return 'danger-old';
        if (days >= 90) return 'warning-old';
        return '';
    }

    getMachineLastHistoryValueHtml(history = null, text = '', linkTitle = 'この履歴を表示', emptyTitle = '記録がありません') {
        const hasHistory = history?.id != null && history.id !== '';
        const displayText = text || (hasHistory ? this.getMachineHistoryShortDateText(history) : '無');
        const safeText = this.escapeHtml(displayText);
        if (!hasHistory) return `<span class="value muted" title="${this.escapeHtml(emptyTitle)}">${safeText}</span>`;
        return `<button type="button" class="value machine-last-history-link" onclick="event.stopPropagation(); app.openMachineLastHistoryInHistoryList('${this.escapeJs(history.id)}')" title="${this.escapeHtml(linkTitle)}">${safeText}</button>`;
    }

    openMachineLastHistoryInHistoryList(historyId) {
        const history = (store.activeData.history || []).find(h => String(h.id) === String(historyId));
        if (!history) return;

        const globalSearch = document.getElementById('global-search');
        const machineFilter = document.getElementById('hist-filter-machine');
        const lineFilter = document.getElementById('hist-filter-line');
        const typeFilter = document.getElementById('hist-filter-type');
        const periodFilter = document.getElementById('hist-filter-period');
        const partsFilter = document.getElementById('hist-filter-parts');
        const photosFilter = document.getElementById('hist-filter-photos');
        const guideFilter = document.getElementById('hist-filter-guide');

        this._viewSearchQueries.history = '';
        if (this.currentView === 'history' && globalSearch) globalSearch.value = '';
        if (machineFilter) {
            const hasOption = Array.from(machineFilter.options || []).some(option => String(option.value) === String(history.machineId));
            if (!hasOption && history.machineId != null && history.machineId !== '') {
                const machine = this.getHistoryMachine(history);
                const option = document.createElement('option');
                option.value = history.machineId;
                option.textContent = machine?.name || history.machineId;
                machineFilter.appendChild(option);
            }
            machineFilter.value = history.machineId ?? '';
        }
        if (lineFilter) lineFilter.value = 'all';
        if (typeFilter) typeFilter.value = '';
        if (periodFilter) periodFilter.value = 'all';
        if (partsFilter) partsFilter.checked = false;
        if (photosFilter) photosFilter.checked = false;
        if (guideFilter) guideFilter.checked = false;

        this.modelFilter = null;
        this.workerFilter = null;
        this.machineCategoryFilter = null;
        this.historyMissingDetailFilter = null;
        this.historyReturnContext = null;
        this.historyRecurrenceFrequencyFilter = {
            ids: [String(history.id)],
            label: `${history.date || '日付なし'} ${this.getHistoryDisplayText(history)}`,
            kind: 'single'
        };
        this.pendingHistoryHighlightId = String(history.id);

        this.switchView('history', { force: true });
    }

    toggleMachineMaintenanceListMode() {
        this.machineMaintenanceListMode = !this.machineMaintenanceListMode;
        localStorage.setItem('machine_maintenance_list_mode', this.machineMaintenanceListMode ? '1' : '0');
        this.renderMachines();
    }

    updateMachineMaintenanceListButton() {
        const btn = document.getElementById('btn-machine-maintenance-list');
        if (!btn) return;
        const listMode = !!this.machineMaintenanceListMode;
        btn.classList.toggle('active-toggle', listMode);
        btn.innerHTML = listMode
            ? '<i class="fa-solid fa-table-cells-large"></i> 装置看板表示'
            : '<i class="fa-solid fa-list-ul"></i> 定期（単発含む）メンテリスト表示';
        btn.title = listMode ? '装置の看板表示へ戻す' : '定期メンテ項目を一覧で表示';
    }

    getMachineMaintenanceNextDue(task, todayStr = this.getLocalDateString(), cache) {
        const segments = this.getTaskScheduleSegments(task);
        if (!segments.length || this.parseTaskScheduleDate(todayStr) === null) return '';
        // Start with the oldest segment so outstanding past work still comes first.
        const earliest = segments.map(segment => segment.startDate).sort()[0];
        const next = this.getNextUnfinishedTaskDate(task, earliest, undefined, cache);
        return next || (task.startDate ? '完了済み' : '');
    }

    setMachineMaintenanceListFilter(key, value) {
        this.machineMaintenanceListFilters = {
            ...(this.machineMaintenanceListFilters || {}),
            [key]: value
        };
        this.renderMachines();
    }

    openRemainingMaintenanceList() {
        this.openCalendarMaintenanceList('calendarRemaining');
    }

    openCompletedMaintenanceList() {
        this.openCalendarMaintenanceList('calendarCompleted');
    }

    openCalendarMaintenanceList(status) {
        this.machineMaintenanceListMode = true;
        localStorage.setItem('machine_maintenance_list_mode', '1');
        this.machineSort = 'rank';
        const sortSelect = document.getElementById('machine-sort-select');
        if (sortSelect) sortSelect.value = 'rank';
        this.machineMaintenanceListFilters = {
            status,
            kind: 'all',
            line: this.calLineFilter || 'all'
        };
        this._viewSearchQueries ||= Object.create(null);
        this._viewSearchQueries.machines = '';
        if (this.currentView === 'machines') {
            this.updateGlobalSearchForView('machines');
            this.renderMachines();
        } else this.switchView('machines');
    }

    getCompletedMaintenanceReportRows(query, filters, machineMap, year, month, range) {
        const start = this.getLocalDateString(range?.start || new Date(year, month, 1));
        const end = this.getLocalDateString(range?.end || new Date(year, month + 1, 0));
        const owners = this.getScheduledTaskOwners();
        const findTask = MaintenanceStore.scheduledTaskLookup(store.activeData.tasks || []);
        return (store.activeData.history || [])
            .filter(h => !h.isManualGuide && h.date >= start && h.date <= end && this.isPlannedHistory(h))
            .sort((a, b) => b.date.localeCompare(a.date) || String(b.scheduledDate || '').localeCompare(String(a.scheduledDate || '')))
            .flatMap(record => {
                const machine = this.getHistoryMachineFromMap(record, machineMap, owners);
                const line = String(record.lineNo ?? '').trim() || String(machine?.lineNo ?? '').trim();
                if (filters.line !== 'all' && String(line) !== String(filters.line)) return [];
                const task = findTask(record.taskId, record.machineId);
                const scheduled = this.getHistoryScheduledDate(record, task);
                const oneOff = this.getHistoryTypeKey(record) === 'singleMaintenance';
                if (filters.kind === 'periodic' && oneOff || filters.kind === 'oneOff' && !oneOff) return [];
                const title = this.getHistoryDisplayText(record);
                const workers = this.splitWorkerText(record.workers).join('、');
                const machineLabel = [machine?.name, machine?.model].filter(Boolean).join(' / ') || '対象機械なし';
                const category = this.getRecordedMachineCategory(record, machine);
                const details = [record.date, scheduled, title, workers, machineLabel, line, category, record.notes].join(' ');
                if (query && !MaintenanceStore.toHalfWidthLower(details).includes(query)) return [];
                return [`<tr>
                    <td>${this.escapeHtml(record.date)}</td>
                    <td>${this.escapeHtml(scheduled || '—')}</td>
                    <td><b>${this.escapeHtml(machineLabel)}</b>${line ? `<br><small>${this.escapeHtml(this.getLineLabel(line))}</small>` : ''}</td>
                    <td class="maintenance-list-task">${this.escapeHtml(title)}</td>
                    <td>${oneOff ? '単発' : '定期'}</td>
                    <td>${this.escapeHtml(workers || '未入力')}</td>
                    <td class="maintenance-list-actions"><button type="button" class="secondary-btn"
                        data-history-id="${this.escapeHtml(record.id)}" onclick="app.openHistoryEditForm(this.dataset.historyId)">報告を開く</button></td>
                </tr>`];
            });
    }

    getMachineMaintenancePlanRows(query, listFilters, machineMap, viewYear, viewMonth, range) {
        const histories = store.activeData.history || [];
        const todayStr = this.getLocalDateString();
        const showOccurrences = listFilters.status === 'calendarRemaining';
        const datesByTask = new Map();
        const cache = this.buildCalendarRenderCache();
        if (showOccurrences) {
            const first = range?.start || new Date(viewYear, viewMonth, 1);
            this.indexCalendarScheduledTasks(first.getFullYear(), first.getMonth(), cache);
            if (range && first.getMonth() !== range.end.getMonth()) {
                this.indexCalendarScheduledTasks(range.end.getFullYear(), range.end.getMonth(), cache);
            }
            const start = this.getLocalDateString(first), end = range ? this.getLocalDateString(range.end) : '';
            for (const [date, tasks] of cache.scheduledByDate) {
                if (range && (date < start || date > end)) continue;
                for (const task of tasks) {
                    if (!datesByTask.has(task)) datesByTask.set(task, []);
                    datesByTask.get(task).push(date);
                }
            }
        }

        let rows = (store.activeData.tasks || [])
            .filter(t => this.isCalendarTaskVisible(t, machineMap.get(String(t.machineId)) || null))
            .flatMap(task => {
                const dates = showOccurrences ? datesByTask.get(task) : [this.getMachineMaintenanceNextDue(task, todayStr, cache)];
                if (!dates?.length) return [];
                const machine = machineMap.get(String(task.machineId));
                const taskHistory = histories
                    .filter(h => h.taskId != null && h.taskId !== '' && String(h.taskId) === String(task.id) && this.matchesScheduledTaskMachine(task, h.machineId))
                    .sort((a, b) => new Date(b.date || '') - new Date(a.date || ''));
                const latest = taskHistory[0];
                return dates.map(nextDue => ({
                    task, machine, latest, nextDue, doneCount: taskHistory.length,
                    periodDays: nextDue && nextDue !== '完了済み' ? this.getScheduledTaskOccurrencePeriodDays(task, nextDue) : parseInt(task.periodDays) || 0
                }));
            });

        rows = rows.filter(row => {
            const periodDays = row.periodDays;
            const isDoneOneOff = periodDays <= 0 && row.nextDue === '完了済み';
            const isOverdue = row.nextDue && row.nextDue !== '完了済み' && row.nextDue < todayStr;
            const lineNo = showOccurrences
                ? String(row.task.lineNo ?? '').trim() || String(row.machine?.lineNo ?? '').trim()
                : row.machine?.lineNo || '';
            if (listFilters.status === 'overdue' && !isOverdue) return false;
            if (listFilters.status === 'active' && isDoneOneOff) return false;
            if (listFilters.kind === 'periodic' && periodDays <= 0) return false;
            if (listFilters.kind === 'oneOff' && periodDays > 0) return false;
            if (listFilters.line !== 'all' && String(lineNo) !== String(listFilters.line)) return false;
            return true;
        });

        if (query) {
            rows = rows.filter(row => {
                const m = row.machine || {};
                const text = [
                    row.task.content,
                    row.task.periodDays,
                    row.task.startDate,
                    row.nextDue,
                    m.name,
                    m.model,
                    m.lineNo,
                    m.category,
                    m.manufacturer
                ].join(' ');
                return MaintenanceStore.toHalfWidthLower(text).includes(query);
            });
        }

        const sortMode = this.machineSort || document.getElementById('machine-sort-select')?.value || 'rank';
        rows.sort((a, b) => {
            if (sortMode === 'name') {
                return `${a.machine?.name || ''} ${a.task.content || ''}`.localeCompare(`${b.machine?.name || ''} ${b.task.content || ''}`, 'ja');
            }
            if (sortMode === 'newest') {
                return (b.task.createdAt || b.machine?.createdAt || 0) - (a.task.createdAt || a.machine?.createdAt || 0);
            }
            return String(a.nextDue || '9999-99-99').localeCompare(String(b.nextDue || '9999-99-99'));
        });

        return rows.map(row => {
            const task = row.task;
            const machine = row.machine;
            const lineNo = (showOccurrences && String(task.lineNo ?? '').trim()) || machine?.lineNo;
            const periodDays = row.periodDays;
            const periodLabel = periodDays > 0 ? `${periodDays}日毎` : '単発';
            const nextDueClass = row.nextDue && row.nextDue !== '完了済み' && row.nextDue < todayStr ? ' overdue' : '';
            const completionDisabled = !row.nextDue || row.nextDue === '完了済み';
            const completionDate = completionDisabled ? '' : row.nextDue;
            const machineLabel = machine ? `${machine.name || ''}${machine.model ? ` [${machine.model}]` : ''}` : '対象機械なし';
            return `
                <tr>
                    <td>
                        <div class="maintenance-list-machine">
                            ${machine?.photo ? `<img src="${machine.photo}" alt="">` : (machine ? `<button type="button" class="machine-photo-placeholder small" onclick="app.openMachinePhotoChoice('${this.escapeJs(machine.id)}', event)" title="画像を選択"><i class="fa-solid fa-industry"></i></button>` : '<span><i class="fa-solid fa-industry"></i></span>')}
                            <div>
                                <b>${this.escapeHtml(machineLabel)}</b>
                                <small>${lineNo ? this.escapeHtml(this.getLineLabel(lineNo)) : 'ライン未設定'}${machine?.category ? ` / ${this.escapeHtml(machine.category)}` : ''}</small>
                            </div>
                        </div>
                    </td>
                    <td>
                        <div class="maintenance-list-task">${this.escapeHtml(task.content || '内容なし')}</div>
                    </td>
                    <td><span class="maintenance-period-pill ${periodDays <= 0 ? 'one-off' : ''}">${this.escapeHtml(periodLabel)}</span></td>
                    <td>${this.escapeHtml(task.startDate || '日程未定')}</td>
                    <td><span class="maintenance-next-due${nextDueClass}">${this.escapeHtml(row.nextDue || '日程未定')}</span></td>
                    <td>${this.escapeHtml(row.latest?.date || '-')}</td>
                    <td style="text-align:center;">${row.doneCount}</td>
                    <td class="maintenance-list-actions">
                        <button type="button" class="secondary-btn" data-machine-id="${this.escapeHtml(task.machineId)}" onclick="app.openEquipmentWorkspace(this.dataset.machineId)">機械カルテ</button>
                        <button type="button" class="primary-btn" ${completionDisabled ? 'disabled' : ''} onclick="app.openCompletionFormFromList('${this.escapeJs(task.id)}', '${this.escapeJs(completionDate)}', '${this.escapeHtml(this.escapeJs(task.machineId))}')">
                            <i class="fa-solid fa-circle-check"></i> 完了
                        </button>
                        <button type="button" class="secondary-btn" onclick="app.editMachine('${this.escapeJs(task.machineId)}')">
                            <i class="fa-solid fa-pen"></i> 編集
                        </button>
                    </td>
                </tr>
            `;
        });
    }

    renderMachineMaintenanceList(searchQuery = '') {
        const container = document.getElementById('machines-list');
        if (!container) return;
        this.updateMachineMaintenanceListButton();
        container.className = 'machine-maintenance-list-wrap';

        const qInput = document.getElementById('global-search');
        const query = MaintenanceStore.toHalfWidthLower(searchQuery || (qInput ? qInput.value : '') || '').trim();
        const machines = store.getMachines(true);
        const machineMap = new Map(machines.map(m => [String(m.id), m]));
        const listFilters = {
            status: 'all',
            kind: 'all',
            line: 'all',
            ...(this.machineMaintenanceListFilters || {})
        };
        const viewYear = this.currentDate?.getFullYear?.() || new Date().getFullYear();
        const viewMonth = this.currentDate?.getMonth?.() ?? new Date().getMonth();
        const completed = listFilters.status === 'calendarCompleted';
        const range = completed || listFilters.status === 'calendarRemaining' ? this.calendarSpanRange() : null;
        const tableRows = completed
            ? this.getCompletedMaintenanceReportRows(query, listFilters, machineMap, viewYear, viewMonth, range)
            : this.getMachineMaintenancePlanRows(query, listFilters, machineMap, viewYear, viewMonth, range);
        const headings = completed ? ['実施日', '予定日', '装置', 'メンテ内容', '種別', '作業者', '操作']
            : ['装置', 'メンテ内容', '周期', '開始日', listFilters.status === 'calendarRemaining' ? '予定日' : '次回予定', '直近実績', '実績', '操作'];
        const lines = machines.map(m => m.lineNo);
        if (listFilters.status === 'calendarRemaining') {
            for (const task of store.activeData.tasks || []) if (task?.lineNo && !task.scheduleCancelled) lines.push(task.lineNo);
        }
        if (listFilters.line !== 'all' && (completed || listFilters.status === 'calendarRemaining')) lines.push(listFilters.line);
        if (completed) {
            for (const record of store.activeData.history || []) if (record.lineNo && this.isPlannedHistory(record)) lines.push(record.lineNo);
        }
        const lineOptions = Array.from(new Set(lines.map(line => String(line ?? '').trim()).filter(Boolean)))
            .sort((a, b) => String(a).localeCompare(String(b), undefined, { numeric: true }))
            .map(line => `<option value="${this.escapeHtml(line)}" ${String(listFilters.line) === String(line) ? 'selected' : ''}>${this.escapeHtml(this.getLineLabel(line))}</option>`)
            .join('');

        container.innerHTML = `
            <div class="machine-maintenance-list-head">
                <div>
                    <b>${range ? range.caption + (completed ? 'の完了報告' : 'の残り') : 'メンテリスト'}</b>
                    <span>${tableRows.length}件</span>
                </div>
                ${completed ? '' : '<small>完了ボタンでメンテナンス完了報告を開きます。</small>'}
            </div>
            <div class="machine-maintenance-filter-bar">
                <select onchange="app.setMachineMaintenanceListFilter('status', this.value)" title="状態で絞り込み">
                    <option value="all" ${listFilters.status === 'all' ? 'selected' : ''}>全状態</option>
                    <option value="calendarRemaining" ${listFilters.status === 'calendarRemaining' ? 'selected' : ''}>表示期間の残り</option>
                    <option value="calendarCompleted" ${listFilters.status === 'calendarCompleted' ? 'selected' : ''}>表示期間の完了</option>
                    <option value="overdue" ${listFilters.status === 'overdue' ? 'selected' : ''}>期限切れのみ</option>
                    <option value="active" ${listFilters.status === 'active' ? 'selected' : ''}>未完了のみ</option>
                </select>
                <select onchange="app.setMachineMaintenanceListFilter('kind', this.value)" title="メンテ種別で絞り込み">
                    <option value="all" ${listFilters.kind === 'all' ? 'selected' : ''}>全種別</option>
                    <option value="periodic" ${listFilters.kind === 'periodic' ? 'selected' : ''}>周期ありのみ</option>
                    <option value="oneOff" ${listFilters.kind === 'oneOff' ? 'selected' : ''}>単発のみ</option>
                </select>
                <select onchange="app.setMachineMaintenanceListFilter('line', this.value)" title="ラインで絞り込み">
                    <option value="all" ${listFilters.line === 'all' ? 'selected' : ''}>全ライン</option>
                    ${lineOptions}
                </select>
                <button type="button" class="secondary-btn" onclick="app.machineMaintenanceListFilters={status:'all',kind:'all',line:'all'}; app.renderMachines();">
                    <i class="fa-solid fa-filter-circle-xmark"></i> 解除
                </button>
            </div>
            <table class="data-table machine-maintenance-table">
                <thead>
                    <tr>
                        ${headings.map(label => `<th>${label}</th>`).join('')}
                    </tr>
                </thead>
                <tbody>
                    ${tableRows.join('') || `<tr><td colspan="${headings.length}" style="text-align:center; padding:36px; color:var(--text-light);">${completed ? '該当する完了報告はありません' : '表示できるメンテ項目はありません'}</td></tr>`}
                </tbody>
            </table>
        `;
    }

    openMachinePhotoChoice(machineId, event = null) {
        event?.preventDefault?.();
        event?.stopPropagation?.();
        const machine = store.getMachines(true).find(item => String(item.id) === String(machineId));
        if (!machine) return;
        this.openQuickPhotoChoice({ type: 'machine', id: String(machineId) });
    }

    openGuidePhotoChoice(historyId, event = null) {
        event?.preventDefault?.();
        event?.stopPropagation?.();
        const history = (store.activeData.history || []).find(item => String(item.id) === String(historyId));
        if (!history) return;
        this.openQuickPhotoChoice({ type: 'guide', id: String(historyId) });
    }

    openPartPhotoChoice(name = '', model = '', event = null, unit = '') {
        event?.preventDefault?.();
        event?.stopPropagation?.();
        this.openQuickPhotoChoice({ type: 'part', name, model: model || '', unit, departmentId: store.data.currentDepartmentId });
    }

    openQuickPhotoChoice(target = {}) {
        target.departmentId ??= store.data.currentDepartmentId;
        const hasPicker = typeof this.openImageSourceChoice === 'function';
        document.getElementById('machine-photo-quick-input')?.remove();
        const input = document.createElement('input');
        input.type = 'file';
        input.id = 'machine-photo-quick-input';
        input.accept = 'image/*';
        input.hidden = true;
        document.body.appendChild(input);
        input._quickPhotoTarget = target;
        input._machinePhotoTargetId = target.type === 'machine' ? String(target.id) : '';
        input.onchange = async (changeEvent) => {
            const file = changeEvent.target.files?.[0];
            changeEvent.target.value = '';
            if (!file || !/^image\//i.test(file.type || '')) return;
            const attach = async () => {
                const src = typeof this.readPhotoManagerFileAsDataUrl === 'function'
                    ? await this.readPhotoManagerFileAsDataUrl(file)
                    : await new Promise((resolve, reject) => {
                        const reader = new FileReader();
                        reader.onload = () => resolve(String(reader.result || ''));
                        reader.onerror = () => reject(reader.error || new Error('画像を読み込めませんでした'));
                        reader.readAsDataURL(file);
                    });
                if (!input.isConnected || (hasPicker && target.type !== 'part' && this._imageSourceChoiceInput !== input)) return false;
                const saved = await this.applyQuickPhotoFromSource(target, src);
                if (saved && target.type !== 'part' && this._imageSourceChoiceInput === input) this.closeImageSourceChoice();
                return saved;
            };
            if (hasPicker && this.saveQuickPhotoChoice && target.type !== 'part') return this.saveQuickPhotoChoice(input, attach, file.name);
            try { return await attach(); }
            catch (error) { this.showToast?.(`画像を読み込めませんでした。${error.message}`, 'error'); }
        };
        if (hasPicker) {
            this.openImageSourceChoice(input);
        } else {
            input.click();
        }
    }

    applyQuickPhotoFromSource(target = {}, src = '', recentItem = null) {
        if (target?.type === 'machine') {
            return this.applyMachinePhotoFromSource(target.id, src, target.departmentId, recentItem);
        }
        if (target?.type === 'guide') {
            return this.applyGuidePhotoFromSource(target.id, src, target.departmentId, recentItem);
        }
        if (target?.type === 'part') {
            return this.applyPartPhotoFromSource(target.name, target.model || '', src, target.unit, target.departmentId);
        }
    }

    async applyMachinePhotoFromSource(machineId, src, departmentId = store.data.currentDepartmentId, recentItem = null) {
        if (!/^data:image\//i.test(src || '')) return false;
        try {
            await store.runAtomicSaveBatch(() => {
                if (departmentId !== store.data.currentDepartmentId) throw new Error('機械を選んだ部署を開き直してください。');
                const machine = store.getMachines(true).find(item => String(item.id) === String(machineId));
                if (!machine) throw new Error('対象の機械が見つかりません。');
                machine.photo = src;
                if (recentItem) this.rememberImageSourceChoiceUse([recentItem]);
            });
        } catch (error) {
            this.showToast?.(`機械写真を保存できませんでした。${error.message}`, 'error');
            return false;
        }
        this.renderMachines?.();
        this.renderHistory?.();
        this.renderMaintenanceList?.();
        this.renderDashboard?.();
        this.renderPhotoManager?.();
        this.showPhotoManagerNotice?.('機械写真を設定しました。');
        return true;
    }

    async applyGuidePhotoFromSource(historyId, src, departmentId = store.data.currentDepartmentId, recentItem = null) {
        if (!/^data:image\//i.test(src || '') && !(recentItem?.src === src && src?.startsWith('blob:'))) return false;
        try {
            const source = recentItem?.src === src ? recentItem : { src };
            const prepared = await this.prepareGuidePhotoFromManagerItem(source);
            await store.runAtomicSaveBatch(() => {
                if (departmentId !== store.data.currentDepartmentId) throw new Error('手順書を選んだ部署を開き直してください。');
                const history = (store.activeData.history || []).find(item => String(item.id) === String(historyId));
                if (!history) throw new Error('対象の手順書が見つかりません。');
                if (!history.guide || typeof history.guide !== 'object') history.guide = {};
                const guide = history.guide;
                const current = Array.isArray(guide.photos) ? guide.photos : [];
                if (recentItem) this.rememberImageSourceChoiceUse([recentItem]);
                if (this.getGuidePhotoSrc(current[0]) === prepared.photo.src) {
                    if (!recentItem && !this.guidePhotoHasAnnotations(source)) return;
                    const cover = this.getGuidePhotoRenderItem(current[0], historyId, 0);
                    const candidate = { ...prepared.photo, managerMarks: prepared.managerMarks, managerGlobalMarks: prepared.managerGlobalMarks };
                    if (['marks', 'globalMarks', 'managerMarks', 'managerGlobalMarks'].every(key =>
                        JSON.stringify(cover[key] || []) === JSON.stringify(candidate[key] || []))) return;
                }
                this.spliceGuidePhotos(guide, 0, 0, this.createGuidePhotoAttachment(prepared, store.activeData, historyId));
            });
        } catch (error) {
            this.showToast?.(`手順書の代表画像を保存できませんでした。${error.message}`, 'error');
            return false;
        }
        this.renderGuides?.();
        this.renderPhotoManager?.();
        this.showPhotoManagerNotice?.('手順書の代表画像を設定しました。');
        return true;
    }

    async applyPartPhotoFromSource(name = '', model = '', src = '', unit = '', departmentId = store.data.currentDepartmentId) {
        if (!name || !/^data:image\//i.test(src || '')) return false;
        try {
            await store.runAtomicSaveBatch(() => {
                if (departmentId !== store.data.currentDepartmentId) throw new Error('部品を選んだ部署を開き直してください。');
                const master = store.getPartMaster(name, model);
                if (master) {
                    master.photo = src;
                    return;
                }
                if (!unit) {
                    const key = MaintenanceStore.partIdentityKey(name, model);
                    for (const record of store.getHistory()) {
                        if (record.isManualGuide) continue;
                        const used = record.replacedParts?.find(p => p && MaintenanceStore.partIdentityKey(p.name, p.model) === key);
                        if (used) { unit = used.unit; break; }
                    }
                }
                const stockUnit = this.normalizeImportedPartUnit(this.normalizeHistoryPartMeasurement({ unit }).unit);
                store.activeData.partsMaster.push({ name, model, unit: stockUnit, price: null, priceRaw: '', stock: 0, minStock: 0, photo: src });
            });
        } catch (error) {
            this.showToast(`部品画像を保存できませんでした。${error.message}`, 'error');
            return false;
        }
        this.renderAnalysis?.();
        this.renderPhotoManager?.();
        this.showPhotoManagerNotice?.('部品画像を設定しました。');
        return true;
    }
    }

    for (const name of Object.getOwnPropertyNames(MaintenanceAppMachineMethods.prototype)) {
        if (name !== 'constructor') {
            MaintenanceApp.prototype[name] = MaintenanceAppMachineMethods.prototype[name];
        }
    }
})();

