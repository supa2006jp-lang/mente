(function () {
    if (typeof MaintenanceApp === 'undefined') return;

    class MaintenanceAppMaintenanceFormMethods extends MaintenanceApp {
    // --- Modal Logic ---
    openMachineModal(id = null) {
        const machine = id != null ? store.getMachines(true).find(m => String(m.id) === String(id)) : null;
        const tasks = machine ? store.getTasks(machine.id, { includeArchivedMachines: true }) : [];

        let usedPartsHTML = '';
        let troubleStampsHTML = '';
        if (machine) {
            const troubleHistory = (store.activeData.history || [])
                .filter(h => String(h.machineId) === String(id) && this.isTroubleHistoryForDetail(h))
                .sort((a, b) => new Date(b.date || '') - new Date(a.date || ''));
            if (troubleHistory.length > 0) {
                const counts = troubleHistory.reduce((acc, h) => {
                    const type = this.getMachineTroubleTypeInfo(h).key;
                    acc[type] = (acc[type] || 0) + 1;
                    return acc;
                }, {});
                const latest = troubleHistory[0];
                troubleStampsHTML = `
                    <div class="machine-trouble-stamps-panel">
                        <div class="machine-trouble-stamps-head">
                            <span><i class="fa-solid fa-triangle-exclamation"></i> 過去のトラブル</span>
                            <small>最新: ${this.escapeHtml(latest.date || '日付なし')}</small>
                        </div>
                        <div class="machine-trouble-stamps">
                            ${this.getMachineTroubleStampButtonHtml(id, 'all', '全て', troubleHistory.length, 'fa-list')}
                            ${this.getMachineTroubleStampButtonHtml(id, 'sudden', '突発', counts.sudden || 0, 'fa-bolt-lightning')}
                            ${this.getMachineTroubleStampButtonHtml(id, 'dokatei', 'ドカ停', counts.dokatei || 0, 'fa-triangle-exclamation')}
                            ${this.getMachineTroubleStampButtonHtml(id, 'nonProductionStop', '非生産停止', counts.nonProductionStop || 0, 'fa-circle-pause')}
                        </div>
                    </div>
                `;
            }
            const pArray = this.collectMachineUsedParts(id);
            const referenceParts = this.collectSameModelUsedParts(id, machine, pArray);
            usedPartsHTML = `
                <div class="machine-used-parts-panel">
                    <div class="machine-used-parts-head">
                        <span><i class="fa-solid fa-box-open"></i> 過去の使用部品</span>
                        <small>${pArray.length > 0 ? `${pArray.length}種類` : '記録なし'}</small>
                    </div>
                    ${pArray.length > 0 ? `
                        <div class="machine-used-parts-list">
                            ${pArray.map(p => `
                                <button type="button" class="machine-used-part-card ${p.stockStatus}" onclick="app.openMachinePartHistoryPanel('${this.escapeJs(id)}', '${this.escapeJs(p.name)}', '${this.escapeJs(p.model)}')" title="この部品の使用履歴一覧を開く">
                                    <span class="machine-used-part-name">${this.escapeHtml(p.name || '部品名なし')}</span>
                                    ${p.model ? `<span class="machine-used-part-model">${this.escapeHtml(p.model)}</span>` : ''}
                                    <span class="machine-used-part-meta">
                                        累計 ${this.escapeHtml(p.quantityText)} / 最終使用 ${this.escapeHtml(p.latestDate || '-')}
                                    </span>
                                    ${p.breakdown ? `<span class="machine-used-part-meta">登録名別: ${this.escapeHtml(p.breakdown)}</span>` : ''}
                                    <span class="machine-used-part-pace">${this.escapeHtml(p.paceText)}</span>
                                    ${this.getMachineUsedPartStockHtml(p)}
                                </button>
                            `).join('')}
                        </div>
                    ` : `
                        <div class="machine-used-parts-empty">
                            この機械で使用した部品はまだ記録されていません。
                        </div>
                    `}
                    ${referenceParts.length > 0 ? `
                        <div class="machine-used-parts-reference">
                            <div class="machine-used-parts-reference-title">
                                <i class="fa-solid fa-layer-group"></i> 同じ型式の機械で使われた部品
                            </div>
                            <div class="machine-used-parts-list reference">
                                ${referenceParts.map(p => `
                                    <button type="button" class="machine-used-part-card reference ${p.stockStatus}" onclick="app.openMachinePartHistoryPanel('__same_model__:${this.escapeJs(id)}', '${this.escapeJs(p.name)}', '${this.escapeJs(p.model)}')" title="同型機での使用履歴一覧を開く">
                                        <span class="machine-used-part-name">${this.escapeHtml(p.name || '部品名なし')}</span>
                                        ${p.model ? `<span class="machine-used-part-model">${this.escapeHtml(p.model)}</span>` : ''}
                                        <span class="machine-used-part-meta">
                                            同型機累計 ${this.escapeHtml(p.quantityText)} / 最終使用 ${this.escapeHtml(p.latestDate || '-')}
                                        </span>
                                        ${p.breakdown ? `<span class="machine-used-part-meta">登録名別: ${this.escapeHtml(p.breakdown)}</span>` : ''}
                                        <span class="machine-used-part-pace">${this.escapeHtml(p.paceText)}</span>
                                        ${this.getMachineUsedPartStockHtml(p)}
                                    </button>
                                `).join('')}
                            </div>
                        </div>
                    ` : ''}
                </div>
            `;
        }

        this.openModal('machine', machine ? '機械の編集' : '新規機械登録', () => {
            this._maintenanceTaskTemplates = this.collectMaintenanceTaskTemplates(machine);
            const content = document.getElementById('modal-content');
            content.innerHTML = `
                <form id="machine-form">
                    <input type="hidden" id="f-machine-id" value="${this.escapeHtml(id ?? '')}">
                    <div class="form-group">
                        <label for="f-machine-name">機械名・部品名 <span style="color:var(--danger)">*</span></label>
                        <input type="text" id="f-machine-name" placeholder="例: メインコンベア" value="${machine ? machine.name : ''}" list="list-m-names" required>
                    </div>
                    <div class="form-group">
                        <label for="f-machine-model">型式 <span style="color:var(--danger)">*</span></label>
                        <input type="text" id="f-machine-model" placeholder="例: MC-100" value="${machine ? machine.model : ''}" list="list-m-models" required>
                    </div>
                    <div class="form-group">
                        <label for="f-machine-manufacturer">製造元 (メーカー) <span style="font-size:0.7rem; font-weight:normal; color:var(--text-light);">※任意</span></label>
                        <input type="text" id="f-machine-manufacturer" placeholder="例: 〇〇精機" value="${machine && machine.manufacturer ? machine.manufacturer : ''}">
                    </div>
                    <div class="form-group">
                        <label for="f-machine-line-no">所属ライン番号 <span style="color:var(--danger)">*</span></label>
                        <select id="f-machine-line-no" required style="height:44px; font-weight:700;">
                            <option value="">-- ラインを選択 --</option>
                            ${this.generateLineOptionsHTML(machine?.lineNo || '')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="f-machine-category">装置区分 (例: 包装機, 充填機) <span style="color:var(--danger)">*</span></label>
                        <select id="f-machine-category" onchange="app.toggleNewCategoryField('f-')" required style="height:44px;">
                            <option value="">-- 選択してください --</option>
                            ${this.getMachineCategoryOptions(machine ? machine.category : '')}
                        </select>
                        <input type="text" id="f-new-category-input" placeholder="新しい装置区分名を入力" style="display:none; margin-top:8px; border:2px solid var(--primary); padding:8px;" onblur="this.value = MaintenanceApp.toFullWidthUpper(this.value)">
                    </div>
                    <div class="form-group">
                        <label for="f-machine-remarks">備考</label>
                        <textarea id="f-machine-remarks" rows="2" placeholder="設置場所など">${machine ? machine.remarks : ''}</textarea>
                    </div>
                    ${troubleStampsHTML}

                    <div class="form-group" style="margin-top:16px;">
                        <label for="f-machine-photo">機械の写真 (プロフィール用)</label>
                        <div style="display:flex; gap:16px; align-items:center;">
                            <div id="f-machine-photo-preview" class="img-box" style="width:100px; height:100px; border-radius:12px; border:2px dashed var(--border);">
                                ${machine && machine.photo ? `<img src="${machine.photo}">` : '<i class="fa-solid fa-camera" style="font-size:1.5rem; color:#cbd5e1;"></i>'}
                            </div>
                            <div style="flex:1">
                                <input type="file" id="f-machine-photo" accept="image/*" style="font-size:0.8rem;">
                                <input type="hidden" id="f-machine-photo-base64" value="${machine ? machine.photo || '' : ''}">
                                <div class="profile-photo-actions" style="display:flex; flex-wrap:wrap; gap:6px; margin-top:4px; margin-bottom:4px;">
                                    <button type="button" class="secondary-btn f-rotate-btn" style="padding:2px 8px; font-size:0.7rem; display:${machine && machine.photo ? 'inline-block' : 'none'};" onclick="app.rotateSinglePhotoField('f-machine-photo-base64', 'f-machine-photo-preview')"><i class="fa-solid fa-rotate-right"></i> 向きを修正</button>
                                    <button type="button" class="secondary-btn f-delete-photo-btn" style="padding:2px 8px; font-size:0.7rem; color:var(--danger); border-color:#fecaca; display:${machine && machine.photo ? 'inline-block' : 'none'};" onclick="app.clearSinglePhotoField('f-machine-photo-base64', 'f-machine-photo-preview', 'f-machine-photo')"><i class="fa-solid fa-trash"></i> 画像削除</button>
                                </div>
                                <p style="font-size:0.65rem; color:var(--text-light); margin-top:6px; line-height:1.4;">
                                    ※設定すると一覧やダッシュボードに表示されます。<br>
                                    ※大きな画像は自動でリサイズされます。
                                </p>
                            </div>
                        </div>
                    </div>

                    <div style="margin-top: 24px; border-top: 2px solid #94a3b8; padding-top: 16px;">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                            <div style="font-size:0.85rem; font-weight:700;">メンテナンス項目</div>
                            <div class="maintenance-task-header-actions">
                                <input type="search" id="maintenance-task-template-search" class="maintenance-task-template-search" placeholder="テンプレート検索" oninput="app.filterMaintenanceTaskTemplates(this.value)" ${this._maintenanceTaskTemplates.length ? '' : 'disabled'}>
                                <select id="maintenance-task-template-select" class="maintenance-task-template-select" ${this._maintenanceTaskTemplates.length ? '' : 'disabled'}>
                                    <option value="">過去の項目から追加</option>
                                    ${this._maintenanceTaskTemplates.map((template, index) => `<option value="${index}">${this.escapeHtml(template.label)}</option>`).join('')}
                                </select>
                                <button type="button" class="secondary-btn" style="padding:4px 10px; font-size:0.75rem;" onclick="app.addTaskFromMaintenanceTemplate()" ${this._maintenanceTaskTemplates.length ? '' : 'disabled'}><i class="fa-solid fa-wand-magic-sparkles"></i> 反映</button>
                                <button type="button" class="secondary-btn" style="padding:4px 10px; font-size:0.75rem;" onclick="app.addTaskRow()"><i class="fa-solid fa-plus"></i> 追加</button>
                            </div>
                        </div>
                        <div id="f-tasks-container" style="display:flex; flex-direction:column; gap:10px;"></div>
                    </div>
                    ${usedPartsHTML}
                </form>
            `;

            const form = document.getElementById('machine-form');
            if (machine) this.insertRelatedTips?.(form, 'machine', machine.id);
            form.dataset.departmentId = store.data.currentDepartmentId;
            form.initialTaskIds = new Set(tasks.map(task => String(task.id)));
            // Add existing tasks or one empty row
            if (tasks.length > 0) {
                tasks.forEach(t => this.addTaskRow(t));
            } else {
                this.addTaskRow();
            }
        });
    }

    addTaskRow(task = null) {
        const container = document.getElementById('f-tasks-container');
        if (!container) return;

        let partsInfoHTML = '';
        const hasTaskId = task?.id != null && task.id !== '';
        if (hasTaskId) {
            const tHistory = this.getCompletionHistory(task).filter(h => h.replacedParts?.length);
            const partMap = {};
            tHistory.forEach(h => {
                h.replacedParts.forEach(original => {
                    const p = this.getHistoryPartUsage(original);
                    if (p.count <= 0) return;
                    const key = `${p.name}___${p.model}`;
                    if (!partMap[key]) {
                        partMap[key] = { name: p.name, model: p.model, count: 0, latestDate: h.date };
                    }
                    partMap[key].count += p.count;
                    if (new Date(h.date) > new Date(partMap[key].latestDate)) {
                        partMap[key].latestDate = h.date;
                    }
                });
            });
            const pArray = Object.values(partMap).sort((a,b) => new Date(b.latestDate) - new Date(a.latestDate));
            if (pArray.length > 0) {
                partsInfoHTML = `
                    <div style="font-size:0.65rem; color:var(--text-light); margin-top:2px; display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
                        <i class="fa-solid fa-link" style="color:var(--text-light)"></i> 定期交換部品の実績:
                        ${pArray.map(p => `<span style="background:#e0f2fe; color:#0369a1; padding:2px 6px; border-radius:4px; font-weight:700; border:1px solid #bae6fd;">${p.name}${p.model ? `[${p.model}]` : ''}</span>`).join('')}
                    </div>
                `;
            }
        }

        const div = document.createElement('div');
        div.className = 'task-row';
        div.style.display = 'flex';
        div.style.flexDirection = 'column';
        div.style.gap = '4px';
        div.style.marginBottom = '12px';
        div.style.paddingBottom = '8px';
        div.style.borderBottom = '1px dashed #e2e8f0';

        div.innerHTML = `
            <div style="display:flex; gap:8px; align-items:center; width:100%;">
                <input type="hidden" class="t-id" value="${this.escapeHtml(task?.id ?? '')}">
                <input type="text" class="t-content" style="flex:2" aria-label="点検予定の作業内容" placeholder="作業内容（予定の登録時は必須）" value="${task ? this.escapeHtml(task.content || '') : ''}" oninput="app.updateTaskCyclePreview(this)">
                <div style="flex:1; display:flex; align-items:center; gap:4px;">
                    <input type="number" class="t-period" style="width:70px" min="0" placeholder="周期" value="${task ? task.periodDays : ''}" oninput="app.updateOneOffBadge(this)">
                    <span style="font-size:0.7rem; color:var(--text-light); white-space:nowrap;">日毎</span>
                    <span class="one-off-badge ${task && (parseInt(task.periodDays) || 0) === 0 ? '' : 'hidden'}">1回きり</span>
                </div>
                <input type="date" class="t-start" style="flex:1" value="${task?.startDate || ''}" onchange="app.updateTaskCyclePreview(this)">
                <div style="display:flex; gap:4px;">
                    ${hasTaskId
                        ? `
                            <button type="button" class="secondary-btn" title="アーカイブ" data-task-action="archive" style="font-size:1rem; color:var(--text-light);"><i class="fa-solid fa-box-archive"></i></button>
                            <button type="button" class="secondary-btn" title="削除" data-task-action="delete" style="font-size:1rem; color:var(--danger);"><i class="fa-solid fa-trash-can"></i></button>
                        ` 
                        : `<button type="button" class="close-btn" style="font-size:1rem" onclick="this.parentElement.parentElement.parentElement.remove()"><i class="fa-solid fa-trash-can"></i></button>`}
                </div>
            </div>
            ${partsInfoHTML}
            <label class="task-assignee-field">予定の担当者（任意・カンマ区切り）
                <input type="text" class="t-workers" list="list-workers" value="${this.escapeHtml(this.splitWorkerText(task?.workers).join(', '))}" placeholder="例: 田中, 鈴木" oninput="app.updateTaskCyclePreview(this)">
            </label>
            <details class="task-skill-picks" hidden><summary>担当候補</summary><div></div></details>
            <div class="task-cycle-tools">
                <span>周期候補</span>
                ${[0, 7, 14, 30, 60, 90, 180].map(days => `<button type="button" onclick="app.setTaskPeriod(this, ${days})">${days === 0 ? '単発' : `${days}日`}</button>`).join('')}
            </div>
            <div class="task-cycle-preview muted">
                開始日と周期を入れると次回予定を確認できます
            </div>
            <small class="task-cycle-retained" role="status" hidden></small>
            <div class="task-cycle-warning" hidden>
                <i class="fa-solid fa-triangle-exclamation"></i> <span></span>
            </div>
        `;
        container.appendChild(div);
        div.querySelector('[data-task-action="archive"]')?.addEventListener('click', () => this.archiveMaintenanceTask(task.id, task.content || '', task.machineId));
        div.querySelector('[data-task-action="delete"]')?.addEventListener('click', e => this.deleteMaintenanceTaskFromMachineModal(task.id, task.content || '', e.currentTarget, task.machineId));
        this.updateOneOffBadge(div.querySelector('.t-period'));
        return div;
    }

    getMachineTroubleTypeInfo(history) {
        if (history?.isDokatei) return { key: 'dokatei', label: 'ドカ停', icon: 'fa-triangle-exclamation' };
        if (history?.isNonProductionStop) return { key: 'nonProductionStop', label: '非生産停止', icon: 'fa-circle-pause' };
        return { key: 'sudden', label: '突発', icon: 'fa-bolt-lightning' };
    }

    getMachineTroubleStampButtonHtml(machineId, type, label, count, icon) {
        if (!count) return '';
        return `
            <button type="button" class="machine-trouble-stamp ${this.escapeHtml(type)}" onclick="app.openMachineTroubleHistoryPanel('${this.escapeJs(machineId)}', '${this.escapeJs(type)}')">
                <i class="fa-solid ${icon}"></i>
                <span>${this.escapeHtml(label)}</span>
                <b>${count}</b>
            </button>
        `;
    }

    openMachineTroubleHistoryPanel(machineId, type = 'all') {
        const machine = store.getMachines(true).find(m => String(m.id) === String(machineId));
        const histories = (store.activeData.history || [])
            .filter(h => String(h.machineId) === String(machineId) && this.isTroubleHistoryForDetail(h))
            .filter(h => type === 'all' || this.getMachineTroubleTypeInfo(h).key === type)
            .sort((a, b) => new Date(b.date || '') - new Date(a.date || ''));
        const titleMap = {
            all: '過去のトラブル',
            sudden: '突発トラブル',
            dokatei: 'ドカ停',
            nonProductionStop: '非生産停止'
        };

        this.openModal('machine-trouble-history', `${machine?.name || '機械'} ${titleMap[type] || '過去のトラブル'} ${histories.length}件`, () => {
            const content = document.getElementById('modal-content');
            content.innerHTML = histories.length ? `
                <div class="machine-trouble-history-list">
                    ${histories.map(h => {
                        const typeInfo = this.getMachineTroubleTypeInfo(h);
                        const workers = Array.isArray(h.workers) ? h.workers.join(', ') : (h.workers || '');
                        return `
                            <article class="machine-trouble-history-card ${typeInfo.key}">
                                <div class="machine-trouble-history-top">
                                    <span class="machine-trouble-type"><i class="fa-solid ${typeInfo.icon}"></i> ${this.escapeHtml(typeInfo.label)}</span>
                                    <span class="machine-trouble-date">${this.escapeHtml(h.date || '日付なし')}</span>
                                </div>
                                <div class="machine-trouble-title">${this.escapeHtml(h.errorContent || h.notes || '内容なし')}</div>
                                <div class="machine-trouble-detail-grid">
                                    <div><span>原因</span><b>${this.escapeHtml(h.cause || '未入力')}</b></div>
                                    <div><span>処置</span><b>${this.escapeHtml(h.notes || '未入力')}</b></div>
                                </div>
                                <div class="machine-trouble-history-meta">
                                    ${h.errorNo ? `<span>異常No: ${this.escapeHtml(h.errorNo)}</span>` : ''}
                                    ${h.workTime ? `<span>作業時間: ${this.escapeHtml(h.workTime)}分</span>` : ''}
                                    ${workers ? `<span>作業者: ${this.escapeHtml(workers)}</span>` : ''}
                                </div>
                                <button type="button" class="secondary-btn machine-trouble-open-btn" onclick="app.closeModal(); app.openHistoryEditForm('${this.escapeJs(h.id)}')">
                                    <i class="fa-solid fa-arrow-up-right-from-square"></i> 履歴を開く
                                </button>
                            </article>
                        `;
                    }).join('')}
                </div>
            ` : '<p style="font-size:0.85rem; padding:12px; background:var(--background); border-radius:8px;">表示できるトラブル履歴はありません。</p>';
            const saveBtn = document.querySelector('.modal-footer .primary-btn');
            if (saveBtn) saveBtn.classList.add('hidden');
        });
    }

    getMachinePartHistories(machineIds, owners = this.getScheduledTaskOwners()) {
        return (store.activeData.history || [])
            .filter(h => !h.isManualGuide && h.replacedParts?.length &&
                machineIds.has(this.getHistoryMachineId(h, owners)))
            .sort((a, b) => new Date(b.date || '') - new Date(a.date || ''));
    }

    collectMachineUsedParts(machineId, options = {}) {
        const histories = this.getMachinePartHistories(new Set([String(machineId)]));
        return this.collectUsedPartsFromHistories(histories, options.excludeKeys || new Set());
    }

    collectSameModelUsedParts(machineId, machine, ownParts) {
        const sameModelMachineIds = store.getOtherSameModelMachineIds(machine);
        if (!sameModelMachineIds.size) return [];
        const ownKeys = new Set((ownParts || this.collectMachineUsedParts(machineId)).map(p => JSON.stringify([p.name, p.model])));
        const histories = this.getMachinePartHistories(sameModelMachineIds);
        return this.collectUsedPartsFromHistories(histories, ownKeys).slice(0, 12);
    }

    collectUsedPartsFromHistories(histories, excludeKeys = new Set()) {
        const partMap = new Map();
        const numberFormat = new Intl.NumberFormat('ja-JP', { maximumSignificantDigits: 15 });
        for (const group of this.getEquipmentUsedParts(histories)) {
            const key = JSON.stringify([group.name, group.model]);
            if (excludeKeys.has(key)) continue;
            if (!partMap.has(key)) partMap.set(key, []);
            partMap.get(key).push(group);
        }
        return [...partMap.values()].map(groups => {
            const { name, model } = groups[0];
            const master = store.getPartMaster(name, model);
            const stock = MaintenanceStore.inventoryNumber(master?.stock, true);
            groups.sort((a, b) => Number(b.unit === '個') - Number(a.unit === '個') || a.unit.localeCompare(b.unit, 'ja'));
            const records = new Set(groups.flatMap(group => [...group.records]));
            let latest;
            for (const record of records) if (!latest || (record.date || '') > (latest.date || '')) latest = record;
            const hasAliases = groups.some(group => group.sources.some(source => source.name !== name || source.model !== model));
            const breakdown = hasAliases ? groups.flatMap(({ sources, unit, stockCondition }) => sources.map(source =>
                `${stockCondition === 'used' ? '中古 ' : ''}${source.name}${source.model ? ` [${source.model}]` : ''} ${numberFormat.format(source.count)}${unit}`)).join('、') : '';
            return {
                name, model, master, latestDate: latest?.date, latestHistoryId: latest?.id, breakdown,
                quantityText: groups.map(({ unit, count, stockCondition }) => `${stockCondition === 'used' ? '中古 ' : ''}${numberFormat.format(count)}${unit}`).join('・'),
                paceText: this.getUsedPartPaceText([...records].map(record => record.date)),
                stock: Number.isFinite(stock) ? stock : null,
                minStock: Number(master?.minStock) || 0,
                price: this.getHistoryPartPrice({ name, model }).price,
                supplier: master?.supplier || '',
                stockStatus: store.isPartLowStock(master) ? 'low-stock' : (master ? 'has-master' : 'no-master')
            };
        }).sort((a, b) => String(b.latestDate || '').localeCompare(String(a.latestDate || '')));
    }

    getUsedPartPaceText(dateStrings = []) {
        const dates = dateStrings
            .map(dateStr => new Date(`${dateStr}T00:00:00`))
            .filter(date => !Number.isNaN(date.getTime()))
            .sort((a, b) => a - b);
        if (dates.length === 0) return '使用ペース: 記録なし';

        const latest = dates[dates.length - 1];
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
        sixMonthsAgo.setHours(0, 0, 0, 0);
        const recentCount = dates.filter(date => date >= sixMonthsAgo).length;

        const daysSinceLatest = Math.max(0, Math.round((new Date().setHours(0, 0, 0, 0) - latest.getTime()) / (1000 * 60 * 60 * 24)));
        let pace = '平均: 計算不可';
        if (dates.length >= 2) {
            const days = Math.round((latest - dates[0]) / 86400000);
            const average = days / (dates.length - 1);
            pace = average < 1 ? '平均1日未満' : `平均${Math.round(average)}日ごと`;
        }
        return `過去6か月 ${recentCount}回 / ${pace} / 最終から${daysSinceLatest}日`;
    }

    getMachineUsedPartStockHtml(part) {
        if (!part.master) {
            return '<span class="machine-used-part-stock no-master">部品マスター未登録</span>';
        }
        const unit = this.escapeHtml(part.master.unit || part.unit || '個');
        const stockText = part.stock === null ? '未入力' : `${this.escapeHtml(part.stock)}${unit}`;
        const priceText = part.price != null ? ` / 単価 ${this.escapeHtml(part.price)}円` : ' / 単価未入力';
        const supplierText = part.supplier ? ` / ${this.escapeHtml(part.supplier)}` : '';
        const alertText = store.partReorderReplacement(part.master) ? ' / 発注は新型番で管理'
            : part.minStock > 0 ? ` / 発注目安 ${this.escapeHtml(part.minStock)}${unit}` : '';
        return `
            <span class="machine-used-part-stock ${part.stockStatus}">
                未使用在庫 ${stockText} ／ 中古 ${this.escapeHtml(String(part.master.usedStock ?? 0))}${unit}${priceText}${supplierText}${alertText}
            </span>
        `;
    }

    openMachinePartHistoryPanel(machineId, partName, partModel = '') {
        let targetMachineIds = new Set([String(machineId)]);
        let titlePrefix = '';
        if (String(machineId).startsWith('__same_model__:')) {
            const baseId = String(machineId).replace('__same_model__:', '');
            const machines = store.getMachines(true);
            const baseMachine = machines.find(m => String(m.id) === baseId);
            targetMachineIds = store.getOtherSameModelMachineIds(baseMachine, machines);
            titlePrefix = '同型機 ';
        }
        const machineById = new Map(store.getMachines(true).map(m => [String(m.id), m]));
        const owners = this.getScheduledTaskOwners();
        const rows = [], identities = new Map();
        const { name, model, master } = this.getPartUsageIdentity({ name: partName, model: partModel }, identities);
        for (const h of this.getMachinePartHistories(targetMachineIds, owners)) {
            for (const original of h.replacedParts) {
                if (!original) continue;
                const identity = this.getPartUsageIdentity(original, identities);
                if (identity.name === name && identity.model === model) rows.push({ h, p: this.getHistoryPartUsage(original) });
            }
        }
        const usedRecords = new Set(rows.filter(row => row.p.count > 0).map(row => row.h));
        const paceText = this.getUsedPartPaceText([...usedRecords].map(record => record.date));

        this.openModal('machine-part-history', `${titlePrefix}${partName || '部品'} 使用履歴 ${usedRecords.size}件`, () => {
            const content = document.getElementById('modal-content');
            const unit = master?.unit || rows[0]?.p?.unit || '個';
            const masterHtml = master ? `
                <div class="machine-part-master-summary ${store.isPartLowStock(master) ? 'low-stock' : ''}">
                    <span><i class="fa-solid fa-boxes-stacked"></i> 未使用在庫: ${this.escapeHtml(master.stock ?? '未入力')}${this.escapeHtml(unit)} ／ 中古: ${this.escapeHtml(String(master.usedStock ?? 0))}${this.escapeHtml(unit)}</span>
                    ${master.price ? `<span>単価: ${this.escapeHtml(master.price)}円</span>` : ''}
                    ${master.supplier ? `<span>仕入先: ${this.escapeHtml(master.supplier)}</span>` : ''}
                    ${store.partReorderReplacement(master) ? '<span>発注は新型番で管理</span>' : master.minStock ? `<span>発注目安: ${this.escapeHtml(master.minStock)}${this.escapeHtml(unit)}</span>` : ''}
                    ${master.shelf ? `<span>棚番: ${this.escapeHtml(master.shelf)}</span>` : ''}
                </div>
            ` : '<div class="machine-part-master-summary no-master"><i class="fa-solid fa-circle-info"></i> 部品マスター未登録です。</div>';
            content.innerHTML = `
                ${masterHtml}
                <div class="machine-part-pace-summary">
                    <i class="fa-solid fa-chart-line"></i> ${this.escapeHtml(paceText)}
                </div>
                ${rows.length ? `
                    <div class="machine-part-history-list">
                        ${rows.map(({ h, p }) => {
                            const machine = this.getHistoryMachine(h, machineById.get(this.getHistoryMachineId(h, owners)) || null);
                            return `
                                <article class="machine-part-history-card">
                                    <div class="machine-part-history-top">
                                        <span>${this.escapeHtml(h.date || '日付なし')}</span>
                                        <span>${this.escapeHtml(machine?.name || '機械名なし')}${machine?.model ? ` [${this.escapeHtml(machine.model)}]` : ''}</span>
                                    </div>
                                    <div class="machine-part-history-title">${this.escapeHtml(this.getHistoryDisplayText(h))}</div>
                                    <div class="machine-part-history-meta">
                                        <span>${p.stockCondition === 'used' ? '中古 ' : ''}使用数: ${this.escapeHtml(p.count)}${this.escapeHtml(this.normalizeImportedPartUnit(p.unit))}${p.count === 0 ? '（使用実績の集計対象外）' : ''}</span>
                                        ${p.name !== name || (p.model || '') !== model ? `<span>登録名: ${this.escapeHtml(p.name)} ${this.escapeHtml(p.model || '')}</span>` : ''}
                                        ${h.workTime ? `<span>作業時間: ${this.escapeHtml(h.workTime)}分</span>` : ''}
                                    </div>
                                    ${h.cause || h.notes ? `
                                        <div class="machine-part-history-detail">
                                            ${h.cause ? `<div><b>原因</b>${this.escapeHtml(h.cause)}</div>` : ''}
                                            ${h.notes ? `<div><b>処置</b>${this.escapeHtml(h.notes)}</div>` : ''}
                                        </div>
                                    ` : ''}
                                    <button type="button" class="secondary-btn machine-trouble-open-btn" onclick="app.closeModal(); app.openHistoryEditForm('${this.escapeJs(h.id)}')">
                                        <i class="fa-solid fa-arrow-up-right-from-square"></i> 履歴を開く
                                    </button>
                                </article>
                            `;
                        }).join('')}
                    </div>
                ` : '<p style="font-size:0.85rem; padding:12px; background:var(--background); border-radius:8px;">この部品の使用履歴はありません。</p>'}
            `;
            const saveBtn = document.querySelector('.modal-footer .primary-btn');
            if (saveBtn) saveBtn.classList.add('hidden');
        });
    }

    updateOneOffBadge(input) {
        const row = input?.closest('.task-row');
        const badge = row?.querySelector('.one-off-badge');
        if (badge) badge.classList.toggle('hidden', (parseInt(input.value) || 0) !== 0);
        this.updateTaskCyclePreview(row);
    }

    collectMaintenanceTaskTemplates(machine = null) {
        const machines = store.getMachines(true);
        const machineById = new Map(machines.map(m => [String(m.id), m]));
        const seen = new Set();
        const templates = [];
        (store.activeData.tasks || []).forEach(task => {
            if (!task || task.deleted || !task.content) return;
            if (store.isMaintenanceTaskArchived(task.id, task)) return;
            const sourceMachine = machineById.get(String(task.machineId));
            if (machine?.category && sourceMachine?.category && sourceMachine.category !== machine.category) return;
            const periodDays = parseInt(task.periodDays) || 0;
            const key = `${task.content}__${periodDays}`;
            if (seen.has(key)) return;
            seen.add(key);
            const source = sourceMachine ? ` / ${sourceMachine.name || '設備名なし'}` : '';
            templates.push({
                content: task.content,
                periodDays,
                label: `${task.content}（${periodDays > 0 ? `${periodDays}日周期` : '単発'}${source}）`
            });
        });
        return templates.slice(0, 30);
    }

    addTaskFromMaintenanceTemplate() {
        const select = document.getElementById('maintenance-task-template-select');
        const index = parseInt(select?.value, 10);
        const template = this._maintenanceTaskTemplates?.[index];
        if (!template) return;
        const row = this.addTaskRow(template);
        row?.classList.add('task-row-template-added');
        setTimeout(() => row?.classList.remove('task-row-template-added'), 1600);
        select.value = '';
    }

    filterMaintenanceTaskTemplates(query = '') {
        const select = document.getElementById('maintenance-task-template-select');
        if (!select) return;
        const normalizedQuery = MaintenanceApp.toHalfWidthLower(query || '').trim();
        const options = ['<option value="">過去の項目から追加</option>'];
        (this._maintenanceTaskTemplates || []).forEach((template, index) => {
            const searchable = MaintenanceApp.toHalfWidthLower(`${template.label || ''} ${template.content || ''} ${template.periodDays || ''}`);
            if (normalizedQuery && !searchable.includes(normalizedQuery)) return;
            options.push(`<option value="${index}">${this.escapeHtml(template.label)}</option>`);
        });
        select.innerHTML = options.join('');
    }

    setTaskPeriod(button, days) {
        const row = button?.closest('.task-row');
        const input = row?.querySelector('.t-period');
        if (!input) return;
        input.value = String(days);
        this.updateOneOffBadge(input);
    }

    updateTaskCyclePreview(rowOrInput) {
        const row = rowOrInput?.closest?.('.task-row') || rowOrInput;
        if (!row) return;
        const periodInput = row.querySelector('.t-period');
        const startInput = row.querySelector('.t-start');
        const contentInput = row.querySelector('.t-content');
        const preview = row.querySelector('.task-cycle-preview');
        if (!periodInput || !startInput || !preview) return;

        const hasContent = !!contentInput?.value.trim();
        const workers = row.querySelector('.t-workers');
        const scheduleFields = [periodInput, startInput, workers];
        const existing = !!row.querySelector('.t-id').value;
        const needsContent = existing
            ? !!contentInput.defaultValue.trim() || scheduleFields.some(field => field.value !== field.defaultValue)
            : scheduleFields.some(field => field.value.trim());
        const missingContent = !hasContent && needsContent;
        const contentMessage = existing ? '作業内容を入力してください。予定を削除するには「削除」を押してください。'
            : 'この点検予定の作業内容を入力してください。';
        contentInput.setCustomValidity(missingContent ? contentMessage : '');
        const missingCycle = hasContent && (!periodInput.value.trim() || !startInput.value);
        row.classList.toggle('task-row-cycle-warning', missingContent || missingCycle);
        const warning = row.querySelector('.task-cycle-warning');
        if (warning) {
            warning.hidden = !missingContent && !missingCycle;
            if (missingContent) warning.querySelector('span').textContent = contentMessage;
            else if (missingCycle) warning.querySelector('span').textContent = startInput.value
                ? '周期が空欄のため、指定日に1回だけ予定します。' : '開始日を登録するとカレンダーに表示されます。';
        }

        const periodDays = parseInt(periodInput.value) || 0;
        const startDate = startInput.value;
        const task = existing && this.findScheduledTask(row.querySelector('.t-id').value, document.getElementById('f-machine-id')?.value);
        this.renderTaskSkillCandidates(row, task);
        const changed = startDate !== startInput.defaultValue || periodInput.value !== periodInput.defaultValue;
        const change = task && changed ? this.planTaskScheduleEdit(task, startDate, periodDays) : null;
        const retained = row.querySelector('.task-cycle-retained');
        if (retained) {
            const dates = change?.dates || [];
            retained.hidden = dates.length === 0;
            retained.textContent = dates.length ? `完了済みの予定は元の日付（${dates.join('、')}）に残します。` : '';
        }
        if (!startDate) {
            preview.textContent = hasContent ? '日程未定' : '開始日を入れると予定日を確認できます';
            preview.className = 'task-cycle-preview muted';
            return;
        }
        if (task) {
            const projected = change ? { ...task, ...change.schedule } : task;
            let history = store.activeData.history || [];
            if (change?.legacyLinks.length) {
                const links = new Map(change.legacyLinks.map(({ record, date }) => [record, date]));
                history = history.map(record => links.has(record) ? { ...record, scheduledDate: links.get(record) } : record);
            }
            const next = this.getNextUnfinishedTaskDate(projected, this.getLocalDateString(), history, null);
            const following = next && this.getNextUnfinishedTaskDate(projected, this.addDaysForMaintenancePreview(next, 1), history, null);
            preview.textContent = next ? `次回予定: ${this.formatMaintenancePreviewDate(next)}`
                + (following ? ` / その次: ${this.formatMaintenancePreviewDate(following)}` : '') : '本日以降の未完了予定はありません';
            preview.className = 'task-cycle-preview ' + (periodDays > 0 ? 'periodic' : 'one-off');
            return;
        }
        if (periodDays <= 0) {
            preview.innerHTML = `<i class="fa-solid fa-circle-info"></i> 初回予定: ${this.formatMaintenancePreviewDate(startDate)}（単発予定）`;
            preview.className = 'task-cycle-preview one-off';
            return;
        }

        const next = this.addDaysForMaintenancePreview(startDate, periodDays);
        preview.innerHTML = `<i class="fa-regular fa-calendar-check"></i> 初回予定: ${this.formatMaintenancePreviewDate(startDate)} / 次回予定: ${this.formatMaintenancePreviewDate(next)}（${periodDays}日周期）`;
        preview.className = 'task-cycle-preview periodic';
    }

    addDaysForMaintenancePreview(dateStr, days) {
        const date = new Date(`${dateStr}T00:00:00`);
        date.setDate(date.getDate() + days);
        return this.getLocalDateString(date);
    }

    formatMaintenancePreviewDate(dateStr) {
        if (!dateStr) return '';
        const [year, month, day] = dateStr.split('-');
        return `${year}/${month}/${day}`;
    }

    getLocalDateString(date = new Date()) {
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    }

    openSuddenRecordModal(defaultDate = null, prefill = null) {
        this._pendingShiftSuddenRegistration = prefill?.shiftSource ? { ...prefill.shiftSource, content: prefill.content || '' } : null;
        const machines = store.getMachines();
        const dateVal = defaultDate || this.getLocalDateString();
        const lastMachineCategory = store.getLastSuddenCategory();
        
        this.openModal('sudden', '突発対応の詳細記録', () => {
            const content = document.getElementById('modal-content');
            content.innerHTML = `
                <form id="sudden-form">
                    <div class="single-maintenance-toggle-panel">
                        <label>
                            <input type="checkbox" id="s-is-single-maintenance" style="width:auto;" onchange="app.toggleSuddenSingleMaintenanceMode()">
                            <span><i class="fa-solid fa-screwdriver-wrench"></i> 単発メンテ登録</span>
                        </label>
                        <small>チェックすると、突発トラブルではなく1回きりのメンテ完了記録として保存します。</small>
                    </div>
                    <div class="form-group" style="background:#f1f5f9; padding:12px; border-radius:8px; border:1px solid #cbd5e1; margin-bottom:15px;">
                        <label for="s-line-no" style="font-weight:900; color:#475569;"><i class="fa-solid fa-list-ol"></i> 対応ライン番号 <span style="color:var(--danger)">*</span></label>
                        <select id="s-line-no" required style="height:44px; font-weight:900; color:var(--text-main); font-size:1rem; border:2.5px solid var(--border-dark);">
                            <option value="">-- ラインを選択してください --</option>
                            ${this.generateLineOptionsHTML()}
                        </select>
                    </div>

                    <div class="form-group">
                        <div class="form-group-label">対象の機械 <span style="color:var(--danger)">*</span></div>
                        <div style="font-size:0.7rem; color:var(--primary); font-weight:800; margin-bottom:8px;">
                            <i class="fa-solid fa-circle-info"></i> 対象機械本体を選択すると対応ラインと装置区分が自動入力されます。
                        </div>
                        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:12px; margin-bottom:10px;">
                            <div class="form-group" style="margin-bottom:0">
                                <label for="s-machine-category">装置区分 (例: 包装機, 充填機) <span style="color:var(--danger)">*</span></label>
                                <select id="s-machine-category" data-machine-default="${this.escapeHtml(lastMachineCategory || '')}" onchange="app.toggleNewCategoryField('s-')" required style="height:44px;">
                                    <option value="">-- 選択してください --</option>
                                    ${this.getMachineCategoryOptions(lastMachineCategory || '')}
                                </select>
                                <input type="text" id="s-new-category-input" placeholder="新しい装置区分名を入力" style="display:none; margin-top:8px; border:2px solid var(--primary); padding:8px;" onblur="this.value = MaintenanceApp.toFullWidthUpper(this.value)">
                            </div>
                            <div class="form-group" style="margin-bottom:0">
                                <label style="font-size:0.75rem" for="s-machine-id">対象機械本体</label>
                                <select id="s-machine-id" onchange="app.onSuddenMachineChange(this.value)" required style="height:44px; font-weight:700; border:2px solid var(--primary);">
                                    <option value="">-- 選択してください --</option>
                                    ${machines.sort((a,b) => {
                                        const la = a.lineNo || '99';
                                        const lb = b.lineNo || '99';
                                        return String(la).localeCompare(String(lb), undefined, {numeric: true});
                                    }).map(m => `<option value="${m.id}">[${m.lineNo ? this.getLineLabel(m.lineNo) : '未設定'}] ${m.name} [${m.model}]</option>`).join('')}
                                    <option value="NEW_MACHINE">+ 新しい機械として登録する</option>
                                </select>
                            </div>
                        </div>
                        <div id="s-new-machine-fields" style="display:none; grid-template-columns: 1fr 1fr; gap:12px; margin-top:10px; padding:12px; background:var(--background); border-radius:var(--radius-sm);">
                            <div class="form-group" style="margin-bottom:0">
                                <label style="font-size:0.75rem" for="s-new-name">新規機械名</label>
                                <input type="text" id="s-new-name" placeholder="例: 新規プレス機" list="list-m-names">
                            </div>
                            <div class="form-group" style="margin-bottom:0">
                                <label style="font-size:0.75rem" for="s-new-model">新規型式</label>
                                <input type="text" id="s-new-model" placeholder="例: NP-500" list="list-m-models">
                            </div>
                        </div>
                    </div>

                    <!-- Search Guides & Copy Last Record -->
                    <div style="display:flex; flex-direction:column; gap:12px; margin-bottom:20px;">
                        <div id="s-related-guides-section" style="display:none; border-bottom:1px dashed var(--border); padding-bottom:12px;">
                            <div style="font-size:0.8rem; font-weight:800; color:var(--primary); display:flex; align-items:center; gap:6px;">
                                <i class="fa-solid fa-lightbulb"></i> 関連する手順書・ナレッジ
                            </div>
                            <div id="s-related-guides-list" style="margin-top:8px; display:flex; flex-direction:column; gap:8px; max-height:200px; overflow-y:auto; padding:4px;"></div>
                        </div>

                        <div id="s-copy-last-section" style="display:none;">
                            <button type="button" id="btn-s-copy-last" class="secondary-btn" style="width:100%; padding:10px; font-weight:800; background:var(--primary-light); color:var(--primary); border:1.5px solid var(--primary); display:flex; align-items:center; justify-content:center; gap:8px;" onclick="app.copyLastSuddenRecord()">
                                <i class="fa-solid fa-clone"></i> この機械の前回の記録から選択
                            </button>
                            <div style="font-size:0.65rem; color:var(--text-light); text-align:center; margin-top:4px;">※取り込む項目を選び、空欄に反映します</div>
                        </div>
                        <div id="s-history-assist-panel"></div>
                    </div>

                    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:16px;">
                        <div class="form-group">
                            <label for="s-date">発生日 <span style="color:var(--danger)">*</span></label>
                            <input type="date" id="s-date" value="${dateVal}" required>
                        </div>
                        <div class="form-group" style="display:flex; align-items:flex-end;">
                            <label style="display:flex; align-items:center; gap:8px; cursor:pointer; background:var(--danger-light); padding:10px 16px; border-radius:var(--radius-md); border:1px solid #fca5a5; width:100%;">
                                <input type="checkbox" id="s-is-dokatei" style="width: auto;" onchange="const np=document.getElementById('s-is-non-production-stop'); if(this.checked && np) np.checked=false;">
                                <span style="font-weight:800; color:var(--danger); font-size:0.85rem;">ドカ停</span>
                            </label>
                        </div>
                    </div>

                    <div class="form-group">
                        <label style="display:flex; align-items:center; gap:8px; cursor:pointer; background:#fffbeb; padding:10px 16px; border-radius:var(--radius-md); border:1px solid #fde68a;">
                            <input type="checkbox" id="s-is-non-production-stop" style="width:auto;" onchange="const d=document.getElementById('s-is-dokatei'); if(this.checked && d) d.checked=false;">
                            <span style="font-weight:800; color:#b45309; font-size:0.85rem;">非生産停止トラブル（生産は止まっていない突発メンテ）</span>
                        </label>
                    </div>

                    <div class="form-group">
                        <label for="s-error-no">エラー番号</label>
                        <input type="text" id="s-error-no" placeholder="例: E-01" list="s-list-model-error-nos">
                        <div id="s-error-no-suggestions" class="suggestion-area"></div>
                    </div>

                    <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:16px;">
                        <div class="form-group">
                            <label for="s-work-time">作業時間 (分) <span style="color:var(--danger)">*</span></label>
                            <input type="number" id="s-work-time" placeholder="例: 30" required min="0" step="any">
                        </div>
                        <div class="form-group">
                            <label for="s-start-time">開始時間 <span style="font-size:0.7rem; color:var(--text-light); font-weight:400;">任意</span></label>
                            <input type="time" id="s-start-time">
                        </div>
                        <div class="form-group">
                            <label for="s-end-time">終了時間 <span style="font-size:0.7rem; color:var(--text-light); font-weight:400;">任意</span></label>
                            <input type="time" id="s-end-time">
                        </div>
                    </div>
                    <div id="s-time-status" class="maintenance-time-status"></div>

                    <div class="form-group">
                        <div id="s-occurrence-label" class="form-group-label">対応種別 <span style="font-size:0.7rem; color:var(--text-light); font-weight:400;">※「初回」のみスキルマップの集計対象になります</span></div>
                        <div role="group" onchange="app.updateHistorySmartAssist('s-')" aria-labelledby="s-occurrence-label" style="display:flex; gap:16px; background:var(--background); padding:10px; border-radius:8px; border:1px solid var(--border);">
                            <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
                                <input type="radio" name="s-occurrence" value="first" checked style="width:auto;"> <span style="font-weight:800; color:var(--primary);">初回対応 (技術習得)</span>
                            </label>
                            <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
                                <input type="radio" name="s-occurrence" value="recurrence" style="width:auto;"> <span style="font-weight:800; color:var(--text-light);">再発・繰り返し</span>
                            </label>
                        </div>
                        ${this.getRecurrencePickerHtml('s-')}
                    </div>

                    <div class="form-group">
                        <label id="s-content-label" for="s-content">症状・故障内容 <span style="color:var(--danger)">*</span></label>
                        <textarea id="s-content" class="sudden-detail-textarea" rows="6" placeholder="どのような異常が発生したか記入してください" required oninput="app.updateHistorySmartAssist('s-', false)"></textarea>
                        <div id="s-content-suggestions" class="suggestion-area"></div>
                    </div>

                    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:16px;">
                        <div class="form-group">
                            <label for="s-cause">原因</label>
                            <textarea id="s-cause" class="sudden-detail-textarea" rows="9" placeholder="故障の根本原因" list="s-list-model-causes"></textarea>
                            <div id="s-cause-suggestions" class="suggestion-area"></div>
                        </div>
                        <div class="form-group">
                            <label for="s-notes">処置・対応内容</label>
                            <textarea id="s-notes" class="sudden-detail-textarea" rows="9" placeholder="どのような修理・処置を行ったか" list="s-list-model-treatments"></textarea>
                            <div id="s-notes-suggestions" class="suggestion-area"></div>
                        </div>
                    </div>
                    <datalist id="s-list-model-error-nos"></datalist>
                    <datalist id="s-list-model-contents"></datalist>
                    <datalist id="s-list-model-causes"></datalist>
                    <datalist id="s-list-model-treatments"></datalist>

                    <div class="form-group">
                        <label for="s-workers">作業者 (カンマ・読点で複数登録) <span style="color:var(--danger)">*</span></label>
                        <input type="text" id="s-workers" placeholder="例: 田中, 鈴木" list="list-workers" style="border:2px solid var(--primary);" required>
                        <div data-worker-input="s-workers" style="display:flex; flex-wrap:wrap; gap:6px; margin-top:8px;">
                            ${this.getWorkerSuggestionButtonsHtml()}
                        </div>
                    </div>

                    <div class="form-group">
                        <label for="s-category">対応区分 (集計用セレクト) <span style="color:var(--danger)">*</span></label>
                        <select id="s-category" required>
                            <option value="">-- 選択してください --</option>
                            <option value="machine">機械修理</option>
                            <option value="electric">電気系修理</option>
                            <option value="adjust">調整・設定変更</option>
                            <option value="parts">部品交換</option>
                            <option value="clean">清掃・給油</option>
                            <option value="other">その他</option>
                        </select>
                    </div>

                    ${this.getHistoryAttachmentFields('s')}

                    <div style="margin-top: 24px; border-top: 2px solid #94a3b8; padding-top: 16px;">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                            <div style="font-size:0.85rem; font-weight:700;">交換部品・資材</div>
                            <button type="button" class="secondary-btn" style="padding:4px 10px; font-size:0.75rem;" onclick="app.addPartRow(null, true)"><i class="fa-solid fa-plus"></i> 追加</button>
                        </div>
                        <div id="s-parts-container" style="display:flex; flex-direction:column; gap:8px;"></div>
                    </div>
                </form>
            `;
            this.setupAutoResizeTextareas('#sudden-form .sudden-detail-textarea');
            this.setupSuddenTimeAutoCalc();
            this.toggleSuddenSingleMaintenanceMode();
            if (prefill?.content) {
                const content = document.getElementById('s-content');
                if (content) {
                    content.value = prefill.content;
                    this.autoResizeTextarea(content);
                    content.dispatchEvent(new Event('input', { bubbles: true }));
                }
            }
            this.applySuddenRecordWideLayout('s');
        });
    }

    toggleSuddenSingleMaintenanceMode() {
        const enabled = !!document.getElementById('s-is-single-maintenance')?.checked;
        const mutedIds = ['s-is-dokatei', 's-is-non-production-stop', 's-error-no'];
        const mutedGroups = mutedIds.map(id => document.getElementById(id)?.closest('.form-group')).filter(Boolean);
        const occurrenceGroup = document.querySelector('input[name="s-occurrence"]')?.closest('.form-group');
        const causeGroup = document.getElementById('s-cause')?.closest('.form-group');
        if (occurrenceGroup) mutedGroups.push(occurrenceGroup);
        if (causeGroup) mutedGroups.push(causeGroup);

        mutedGroups.forEach(group => {
            group.classList.toggle('single-maintenance-muted', enabled);
            group.querySelectorAll('input, textarea, select, button').forEach(control => {
                if (control.id === 's-is-single-maintenance') return;
                control.disabled = enabled;
            });
        });

        const contentLabel = document.getElementById('s-content-label');
        const content = document.getElementById('s-content');
        if (contentLabel) {
            contentLabel.innerHTML = enabled
                ? 'メンテ内容 <span style="color:var(--danger)">*</span>'
                : '症状・故障内容 <span style="color:var(--danger)">*</span>';
        }
        if (content) {
            content.placeholder = enabled
                ? '実施した単発メンテ内容を記入してください'
                : 'どのような異常が発生したか記入してください';
        }
        this.updateHistorySmartAssist('s-');
    }

    applySuddenRecordWideLayout(prefix = 's') {
        const formId = prefix === 'e' ? 'edit-history-form' : 'sudden-form';
        const startFieldId = prefix === 'e' ? 'e-symptom' : 's-content';
        const form = document.getElementById(formId);
        const startGroup = document.getElementById(startFieldId)?.closest('.form-group');
        if (!form || !startGroup || form.querySelector('.sudden-record-wide-layout')) return;

        const layout = document.createElement('div');
        layout.className = 'sudden-record-wide-layout';
        const left = document.createElement('div');
        left.className = 'sudden-record-wide-column sudden-record-wide-left';
        const right = document.createElement('div');
        right.className = 'sudden-record-wide-column sudden-record-wide-right';
        layout.append(left, right);

        const children = Array.from(form.children);
        let isRightSide = false;
        children.forEach(child => {
            if (child === startGroup) isRightSide = true;
            (isRightSide ? right : left).appendChild(child);
        });
        form.appendChild(layout);
        requestAnimationFrame(() => {
            form.querySelectorAll('.sudden-detail-textarea').forEach(textarea => this.autoResizeTextarea(textarea));
        });
    }

    autoResizeTextarea(textarea) {
        if (!textarea) return;
        if (!textarea.dataset.minHeight) {
            textarea.dataset.minHeight = String(textarea.offsetHeight || textarea.scrollHeight || 0);
        }
        const minHeight = Number(textarea.dataset.minHeight) || 0;
        textarea.style.height = 'auto';
        textarea.style.height = `${Math.max(minHeight, textarea.scrollHeight)}px`;
    }

    setupAutoResizeTextareas(selector) {
        document.querySelectorAll(selector).forEach(textarea => {
            textarea.style.overflowY = 'hidden';
            textarea.dataset.minHeight = String(textarea.offsetHeight || textarea.scrollHeight || 0);
            textarea.addEventListener('input', () => this.autoResizeTextarea(textarea));
            requestAnimationFrame(() => this.autoResizeTextarea(textarea));
        });
    }

    toggleNewMachineFields(value) {
        const fields = document.getElementById('s-new-machine-fields');
        if (value === 'NEW_MACHINE') {
            fields.style.display = 'grid';
            document.getElementById('s-new-name').required = true;
            document.getElementById('s-new-model').required = true;
        } else {
            fields.style.display = 'none';
            document.getElementById('s-new-name').required = false;
            document.getElementById('s-new-model').required = false;
        }
    }

    getWorkerInputSuggestions() {
        const hidden = new Set(store.activeData.archivedSuggestions?.workers || []);
        return store.getWorkers().filter(name => !hidden.has(name));
    }

    getWorkerSuggestionButtonsHtml(names = this.getWorkerInputSuggestions()) {
        return names.map(w => `
            <div class="suggestion-badge" data-worker="${this.escapeHtml(w)}" style="background:#f8fafc; color:#0369a1; border:1px solid #cbd5e1; font-weight:700; display:inline-flex; align-items:stretch; padding:0; overflow:hidden;">
                <button type="button" style="background:none; border:none; padding:4px 8px; font-size:inherit; color:inherit; cursor:pointer; font-weight:inherit;" onclick="app.addWorkerToInput(this.parentElement.dataset.worker, this.closest('[data-worker-input]').dataset.workerInput)">
                    <i class="fa-solid fa-user-plus" style="margin-right:2px; font-size:0.65rem;"></i> ${this.escapeHtml(w)}
                </button>
                <button type="button" style="background:none; border:none; border-left:1px solid #cbd5e1; padding:0 6px; color:#94a3b8; cursor:pointer;" onclick="app.removeSuggestion('workers', this.parentElement.dataset.worker, this.parentElement)" title="今後サジェストしない">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>
        `).join('');
    }

    updateWorkerSuggestionList() {
        const names = this.getWorkerInputSuggestions();
        const list = document.getElementById('list-workers');
        if (list) list.innerHTML = names.map(name => `<option value="${this.escapeHtml(name)}">`).join('');
        for (const group of document.querySelectorAll('[data-worker-input]')) group.innerHTML = this.getWorkerSuggestionButtonsHtml(names);
    }

    async setSuggestionHidden(kind, value, hidden) {
        const department = store.data.currentDepartmentId;
        try {
            await store.runAtomicSaveBatch(() => {
                if (store.data.currentDepartmentId !== department) throw new Error('操作した部署を開き直してください。');
                if ((store.activeData.archivedSuggestions?.[kind] || []).includes(value) !== hidden) {
                    store.toggleArchivedSuggestion(kind, value);
                }
                if (kind === 'workers') this.updateWorkerSuggestionList();
            });
        } catch (error) {
            if (kind === 'workers' && store.data.currentDepartmentId === department) this.updateWorkerSuggestionList();
            this.showToast(`候補の表示設定を保存できませんでした。${error.message}`, 'error');
            return false;
        }
        if (store.data.currentDepartmentId !== department) return false;
        return true;
    }

    async removeSuggestion(kind, value, btnElement) {
        if (await this.setSuggestionHidden(kind, value, true)) btnElement?.remove();
    }

    addWorkerToInput(workerName, inputId) {
        const inp = document.getElementById(inputId);
        if (!inp) return;
        let current = this.splitWorkerText(inp.value);
        if (!current.includes(workerName)) {
            current.push(workerName);
        }
        inp.value = current.join(', ');
        inp.focus();
    }

    getPastMachineRecords(machineId, date, currentId = '') {
        const id = String(machineId ?? '');
        if (!id || id === 'NEW_MACHINE' || !date) return [];
        const owners = this.getScheduledTaskOwners();
        return (store.activeData.history || []).filter(h => !h.isManualGuide && h.date && h.date <= date
            && String(h.id) !== String(currentId) && this.getHistoryMachineId(h, owners) === id)
            .sort((a, b) => this.compareMachineHistoryDateDesc(a, b) || String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    }

    copyLastSuddenRecord(isEdit = false) {
        const prefix = isEdit ? 'e-' : 's-';
        const machineId = document.getElementById(`${prefix}machine-id`)?.value;
        const currentId = isEdit ? document.getElementById('e-h-id')?.value : '';
        const history = this.getPastMachineRecords(machineId, document.getElementById(prefix + 'date')?.value, currentId);
        this.showRecordReuseChoice(history.find(h => h.isSudden) || history[0], prefix);
    }

    markHistoryAssistCopiedField(field) {
        if (!field) return;
        field.classList.add('history-assist-copied-value');
        field.dataset.historyAssistCopied = 'true';
    }

    getRecurrenceExcludedIds() {
        const ids = store.activeData.recurrenceExcludedHistoryIds;
        return new Set(Array.isArray(ids) ? ids.map(String) : []);
    }

    async setRecurrenceHistoryExcluded(historyId, exclude, prefix = '') {
        const department = store.activeData;
        const id = String(historyId);
        try {
            await store.runAtomicSaveBatch(() => {
                if (store.activeData !== department || !department.history.some(h => String(h.id) === id)) {
                    throw new Error('元の部署で対象の履歴を開き直してください。');
                }
                const excluded = this.getRecurrenceExcludedIds();
                if (exclude) excluded.add(id);
                else excluded.delete(id);
                department.recurrenceExcludedHistoryIds = [...excluded];
            });
        } catch (error) {
            this.showToast?.(`再発履歴の除外設定を保存できませんでした。${error.message}`, 'error');
            return;
        }
        if (store.activeData !== department) return;
        if (this.currentView === 'history') this.renderHistory();
        const modalType = document.getElementById('modal-container')?.dataset.modalType;
        if (modalType === 'recurrence-groups') this.openRecurrenceGroupsModal();
        else if (prefix && (modalType === 'sudden' || modalType === 'edit-history')) this.updateHistorySmartAssist(prefix, prefix === 'e-');
    }

    getRecurrenceExclusionsHtml(prefix = '', machineId = '') {
        const excluded = this.getRecurrenceExcludedIds();
        if (!excluded.size) return '';
        const rows = store.activeData.history.filter(h => excluded.has(String(h.id)) && (!prefix || String(h.machineId) === machineId));
        if (!rows.length) return '';
        return `<details class="history-recurrence-details" data-recurrence-exclusions>
            <summary>除外した履歴（${rows.length}件）</summary>
            ${rows.map(h => `<div class="history-recurrence-evidence">
                <span>${this.escapeHtml([h.date, this.getHistoryMachine(h)?.name, this.getHistoryDisplayText(h)].filter(Boolean).join('　'))}</span>
                <button type="button" class="secondary-btn" data-history-id="${this.escapeHtml(h.id)}" data-prefix="${this.escapeHtml(prefix)}"
                    onclick="app.setRecurrenceHistoryExcluded(this.dataset.historyId, false, this.dataset.prefix)">除外を取り消す</button>
            </div>`).join('')}
        </details>`;
    }

    getRecurrenceGroupId(machineId = '', title = '') {
        const normalizedTitle = MaintenanceApp.toHalfWidthLower(String(title || '')).replace(/\s+/g, '_').replace(/[^\wぁ-んァ-ン一-龥ー#-]/g, '').slice(0, 48);
        return `rec:${machineId || 'unknown'}:${normalizedTitle || 'untitled'}`;
    }

    getHistoryAssistCandidates(machineId, symptomText = '', currentId = '', asOf = null) {
        machineId = String(machineId ?? '');
        if (!machineId || machineId === 'NEW_MACHINE') return { candidates: [], recurrence: null, recurrenceGroups: [] };
        const machines = store.getMachines(true);
        const machine = machines.find(m => String(m.id) === String(machineId));
        const excludedIds = this.getRecurrenceExcludedIds();
        const model = MaintenanceStore.machineModelKey(machine?.model);
        const normalize = (value = '') => MaintenanceApp.toHalfWidthLower(String(value || '')).replace(/\s+/g, ' ').trim();
        const symptom = normalize(symptomText);
        const terms = symptom.split(/[、。・,.\s\[\]（）()]+/).filter(word => word.length >= 2);
        const troubleHistory = (store.activeData.history || [])
            .filter(h => String(h.id) !== String(currentId))
            .filter(h => asOf === null || (h.date && h.date <= asOf))
            .filter(h => !excludedIds.has(String(h.id)))
            .filter(h => model || String(h.machineId) === machineId)
            .filter(h => !h.isManualGuide)
            .filter(h => !this.isPlannedHistory(h) || h.recurrenceGroup?.groupId)
            .map(h => {
                const m = machines.find(mm => String(mm.id) === String(h.machineId));
                const text = normalize(`${this.getHistoryDisplayText(h)} ${h.errorContent || ''} ${h.cause || ''} ${h.notes || ''} ${h.errorNo || ''}`);
                const sameMachine = String(h.machineId) === String(machineId);
                const sameModel = model && MaintenanceStore.machineModelKey(m?.model) === model;
                let score = sameMachine ? 45 : (sameModel ? 24 : 0);
                if (symptom && normalize(this.getHistoryDisplayText(h)) === symptom) score += 50;
                if (symptom && text.includes(symptom)) score += 28;
                const hitCount = terms.filter(term => text.includes(term)).length;
                score += hitCount * 10;
                if (h.isFirstTime === false) score += 8;
                if (h.guide && !store.isGuideArchived?.(h.id)) score += 6;
                if (h.date) {
                    const days = (Date.now() - new Date(h.date).getTime()) / 86400000;
                    if (Number.isFinite(days) && days <= 90) score += 6;
                }
                return { history: h, machine: m, score, sameMachine, sameModel, hitCount };
            })
            .filter(item => item.score > 0)
            .sort((a, b) => b.score - a.score || (b.history.date || '').localeCompare(a.history.date || ''));


        const countByValue = (list) => list.reduce((acc, value) => {
            const key = String(value || '').trim();
            if (key) acc[key] = (acc[key] || 0) + 1;
            return acc;
        }, {});
        const mostFrequent = (list, fallback = '') => {
            const counts = countByValue(list);
            const top = Object.entries(counts).sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0]), 'ja'))[0];
            return top ? { value: top[0], count: top[1], total: list.filter(Boolean).length } : { value: fallback, count: fallback ? 1 : 0, total: fallback ? 1 : 0 };
        };
        const groupKeyFor = (history) => {
            const title = normalize(this.getHistoryDisplayText(history) || history.errorContent || '');
            if (!title) return normalize(`${history.cause || ''} ${history.notes || ''}`).slice(0, 36);
            return title.replace(/[0-9０-９]+/g, '#').slice(0, 44);
        };
        const byTitle = new Map();
        const groupsById = new Map();
        const addItems = (id, title, items) => {
            if (!groupsById.has(id)) groupsById.set(id, { id, title, items: [] });
            const group = groupsById.get(id);
            for (const item of items) group.items.push(item);
        };
        for (const item of troubleHistory) {
            if (!item.sameMachine) continue;
            const link = item.history.recurrenceGroup;
            if (link?.groupId) {
                addItems(link.groupId, link.title || this.getHistoryDisplayText(item.history), [item]);
            } else {
                const key = groupKeyFor(item.history);
                if (!key) continue;
                if (!byTitle.has(key)) byTitle.set(key, []);
                byTitle.get(key).push(item);
            }
        }
        for (const items of byTitle.values()) {
            const titles = items.map(item => this.getHistoryDisplayText(item.history) || item.history.errorContent || '');
            const title = mostFrequent(titles).value;
            const id = this.getRecurrenceGroupId(machineId, title);
            addItems(id, title, items);
        }
        const groups = Array.from(groupsById.values())
            .filter(group => group.items.length >= 2 || group.items.some(item => item.history.recurrenceGroup?.groupId))
            .map(({ id, title, items: group }) => {
                const sorted = group.slice().sort((a, b) => (b.history.date || '').localeCompare(a.history.date || ''));
                const titles = group.map(item => this.getHistoryDisplayText(item.history) || item.history.errorContent || '').filter(Boolean);
                const notes = group.map(item => item.history.notes || '').filter(Boolean);
                const causes = group.map(item => item.history.cause || '').filter(Boolean);
                const avgScore = Math.round(group.reduce((sum, item) => sum + item.score, 0) / group.length);
                const strength = avgScore >= 90 ? 'strong' : (avgScore >= 65 ? 'medium' : 'weak');
                const strengthLabel = strength === 'strong' ? '強一致' : (strength === 'medium' ? '中一致' : '弱一致');
                return {
                    id,
                    items: sorted,
                    count: group.length,
                    latest: sorted[0],
                    first: sorted[sorted.length - 1],
                    totalTime: group.reduce((sum, item) => sum + (this.getRecordWorkMinutes(item.history)), 0),
                    avgScore,
                    strength,
                    strengthLabel,
                    title,
                    titleStat: mostFrequent(titles, this.getHistoryDisplayText(sorted[0]?.history) || ''),
                    mostTreatment: mostFrequent(notes, sorted[0]?.history?.notes || ''),
                    mostCause: mostFrequent(causes, sorted[0]?.history?.cause || ''),
                    mostWorkTime: mostFrequent(group.map(item => item.history.workTime || '').filter(Boolean), sorted[0]?.history?.workTime || ''),
                    mostCategory: mostFrequent(group.map(item => item.history.category || '').filter(Boolean), sorted[0]?.history?.category || ''),
                    mostWorkers: mostFrequent(group.map(item => Array.isArray(item.history.workers) ? item.history.workers.join(', ') : '').filter(Boolean), Array.isArray(sorted[0]?.history?.workers) ? sorted[0].history.workers.join(', ') : '')
                };
            })
            .sort((a, b) => b.count - a.count || b.totalTime - a.totalTime || (b.latest?.history?.date || '').localeCompare(a.latest?.history?.date || ''));
        const matches = groups.filter(group => !symptom || normalize(group.title).includes(symptom)
            || terms.some(term => normalize(group.title).includes(term))
            || group.items.some(item => item.hitCount > 0 || normalize(item.history.errorContent).includes(symptom)));
        const recurrence = matches.length ? { ...matches[0], groups: matches } : null;
        return { candidates: troubleHistory.slice(0, 5), recurrence, recurrenceGroups: groups };
    }

    getHistoryAssistHtml(prefix, machineId, { candidates, recurrence }, currentId = '') {
        if (!machineId || machineId === 'NEW_MACHINE') return '';
        const hideRecurrence = prefix === 's-' && !!document.getElementById('s-is-single-maintenance')?.checked;
        const visibleRecurrence = hideRecurrence ? null : recurrence;
        if (!candidates.length && !visibleRecurrence) return '';
        const assistCollapsed = this.historyAssistCandidateCollapsed?.[prefix] !== false;
        const recurrenceCollapsed = this.historyRecurrenceCollapsed?.[prefix] !== false;
        const latest = visibleRecurrence?.latest?.history;
        const latestTreatment = latest?.notes || '';
        const latestCause = latest?.cause || '';
        const mostTreatment = visibleRecurrence?.mostTreatment?.value || '';
        const mostCause = visibleRecurrence?.mostCause?.value || '';
        const mostWorkTime = visibleRecurrence?.mostWorkTime?.value || '';
        const mostCategory = visibleRecurrence?.mostCategory?.value || '';
        const mostWorkers = visibleRecurrence?.mostWorkers?.value || '';
        const recurrenceTitle = visibleRecurrence ? (visibleRecurrence.title || this.getHistoryDisplayText(latest) || '内容なし') : '';
        return `
            <div class="history-assist-panel">
                ${visibleRecurrence ? `
                    <div class="history-recurrence-card ${visibleRecurrence.count >= 3 ? 'strong' : ''} ${recurrenceCollapsed ? 'is-collapsed' : ''}">
                        <div class="history-assist-head">
                            <span class="history-recurrence-head-main">
                                <span><i class="fa-solid fa-repeat"></i> 再発管理（最多内容）</span>
                                <span class="history-recurrence-head-summary" title="${this.escapeHtml(recurrenceTitle)}">
                                    <em class="${this.escapeHtml(visibleRecurrence.strength)}">${this.escapeHtml(visibleRecurrence.strengthLabel)} / ${visibleRecurrence.avgScore}点</em>
                                    <em class="latest">前回 ${this.escapeHtml(latest?.date || '-')}</em>
                                    <span>最多内容: ${this.escapeHtml(recurrenceTitle)}</span>
                                </span>
                            </span>
                            <div class="history-assist-head-actions">
                                <b>${visibleRecurrence.count}件 / 合計 ${visibleRecurrence.totalTime}分</b>
                                <button type="button" class="history-assist-toggle-btn history-recurrence-toggle-btn" data-history-recurrence-toggle aria-expanded="${recurrenceCollapsed ? 'false' : 'true'}" onclick="app.toggleHistoryRecurrenceCard('${this.escapeJs(prefix)}', event)">
                                    <i class="fa-solid fa-chevron-${recurrenceCollapsed ? 'down' : 'up'}"></i> ${recurrenceCollapsed ? '開く' : '閉じる'}
                                </button>
                            </div>
                        </div>

                        <div class="history-recurrence-collapsible">
                            <div class="history-recurrence-meta">
                                <span class="${this.escapeHtml(visibleRecurrence.strength)}">${this.escapeHtml(visibleRecurrence.strengthLabel)} / ${visibleRecurrence.avgScore}点</span>
                                <span>最多内容 ${visibleRecurrence.titleStat?.count || visibleRecurrence.count}/${visibleRecurrence.titleStat?.total || visibleRecurrence.count}件</span>
                                <span>最多原因 ${visibleRecurrence.mostCause?.count || 0}/${visibleRecurrence.mostCause?.total || visibleRecurrence.count}件</span>
                                <span>最多処置 ${visibleRecurrence.mostTreatment?.count || 0}/${visibleRecurrence.mostTreatment?.total || visibleRecurrence.count}件</span>
                            </div>
                            <div class="history-recurrence-title">
                                <strong>一番多い内容</strong>
                                ${this.escapeHtml(recurrenceTitle)}
                                ${visibleRecurrence.groups?.length > 1 ? `<small>他 ${visibleRecurrence.groups.length - 1}グループあり</small>` : ''}
                            </div>
                            <div class="history-recurrence-body">
                                <div>
                                    <strong>前回履歴</strong>
                                    ${this.escapeHtml(latest?.date || '-')} ${this.escapeHtml(this.getHistoryDisplayText(latest) || '内容なし')}
                                </div>
                                <div>
                                    <strong>前回処置</strong>
                                    ${this.escapeHtml(latestTreatment || '未入力')}
                                </div>
                                <div>
                                    <strong>最多原因</strong>
                                    ${this.escapeHtml(mostCause || '未入力')}
                                </div>
                                <div>
                                    <strong>最多処置</strong>
                                    ${this.escapeHtml(mostTreatment || '未入力')}
                                </div>
                            </div>
                            <details class="history-recurrence-details">
                                <summary><i class="fa-solid fa-list-ul"></i> この再発グループの内訳を見る</summary>
                                <div class="history-recurrence-list">
                                    ${visibleRecurrence.items.map(item => {
                                        const h = item.history;
                                        return `
                                            <button type="button" onclick="app.openHistoryEditForm('${this.escapeJs(h.id)}')">
                                                <b>${this.escapeHtml(h.date || '日付なし')} ${this.escapeHtml(this.getHistoryDisplayText(h) || '内容なし')}</b>
                                                <small>${this.getRecordWorkMinutes(h)}分 / ${item.score}点 / ${this.escapeHtml(h.notes || '処置未入力')}</small>
                                            </button>
                                            <button type="button" class="exclude" data-history-id="${this.escapeHtml(h.id)}" data-prefix="${this.escapeHtml(prefix)}" onclick="app.setRecurrenceHistoryExcluded(this.dataset.historyId, true, this.dataset.prefix)">
                                                <i class="fa-solid fa-ban"></i> これは違う
                                            </button>
                                        `;
                                    }).join('')}
                                </div>
                            </details>
                            <div class="history-assist-actions">
                                <button type="button" class="secondary-btn" onclick="app.applyHistoryAssistCandidate('${this.escapeJs(latest?.id || '')}', '${this.escapeJs(prefix)}', 'recurrence')">
                                    <i class="fa-solid fa-clock-rotate-left"></i> 前回から項目を選ぶ
                                </button>
                                <button type="button" class="secondary-btn" onclick="app.applyHistoryAssistText('${this.escapeJs(mostCause)}', '${this.escapeJs(mostTreatment)}', '${this.escapeJs(prefix)}', 'most', { content: '${this.escapeJs(visibleRecurrence.title || '')}', workTime: '${this.escapeJs(mostWorkTime)}', category: '${this.escapeJs(mostCategory)}', workers: '${this.escapeJs(mostWorkers)}' })">
                                    <i class="fa-solid fa-ranking-star"></i> 最多候補から選ぶ
                                </button>
                                <button type="button" class="secondary-btn" onclick="app.openHistoryEditForm('${this.escapeJs(latest?.id || '')}')">
                                    <i class="fa-solid fa-clock-rotate-left"></i> 前回を開く
                                </button>
                            </div>
                        </div>
                    </div>
                ` : ''}
                ${candidates.length ? `
                    <div class="history-assist-candidates ${assistCollapsed ? 'is-collapsed' : ''}">
                        <div class="history-assist-head">
                            <span><i class="fa-solid fa-wand-magic-sparkles"></i> 似た過去履歴から入力候補</span>
                            <div class="history-assist-head-actions">
                                <b>${candidates.length}件</b>
                                <button type="button" class="history-assist-toggle-btn" data-history-assist-toggle aria-expanded="${assistCollapsed ? 'false' : 'true'}" onclick="app.toggleHistoryAssistCandidates('${this.escapeJs(prefix)}', event)">
                                    <i class="fa-solid fa-chevron-${assistCollapsed ? 'down' : 'up'}"></i> ${assistCollapsed ? '開く' : '閉じる'}
                                </button>
                            </div>
                        </div>
                        <div class="history-assist-candidate-list">
                            ${candidates.map(item => {
                                const h = item.history;
                                return `
                                    <article class="history-assist-candidate">
                                        <div class="history-assist-candidate-main">
                                            <b>${this.escapeHtml(h.date || '日付なし')} ${this.escapeHtml(this.getHistoryDisplayText(h) || '内容なし')}</b>
                                            <small>${this.escapeHtml(item.machine?.name || '機械不明')}${item.machine?.model ? ` [${this.escapeHtml(item.machine.model)}]` : ''} / ${this.getRecordWorkMinutes(h)}分</small>
                                            <div><span>原因</span>${this.escapeHtml(h.cause || '未入力')}</div>
                                            <div><span>処置</span>${this.escapeHtml(h.notes || '未入力')}</div>
                                        </div>
                                        <div class="history-assist-actions vertical">
                                            <button type="button" class="secondary-btn" onclick="app.applyHistoryAssistCandidate('${this.escapeJs(h.id)}', '${this.escapeJs(prefix)}', 'detail')">原因・処置</button>
                                            <button type="button" class="secondary-btn" onclick="app.applyHistoryAssistCandidate('${this.escapeJs(h.id)}', '${this.escapeJs(prefix)}', 'full')">項目を選択</button>
                                        </div>
                                    </article>
                                `;
                            }).join('')}
                        </div>
                    </div>
                ` : ''}
            </div>
        `;
    }

    toggleHistoryRecurrenceCard(prefix = 's-', event = null) {
        event?.preventDefault?.();
        event?.stopPropagation?.();
        const panel = document.getElementById(`${prefix}history-assist-panel`);
        const section = panel?.querySelector('.history-recurrence-card');
        if (!section) return;
        const nextCollapsed = !section.classList.contains('is-collapsed');
        this.historyRecurrenceCollapsed = this.historyRecurrenceCollapsed || {};
        this.historyRecurrenceCollapsed[prefix] = nextCollapsed;
        section.classList.toggle('is-collapsed', nextCollapsed);
        const toggleButton = section.querySelector('[data-history-recurrence-toggle]');
        if (toggleButton) {
            toggleButton.setAttribute('aria-expanded', String(!nextCollapsed));
            toggleButton.innerHTML = `<i class="fa-solid fa-chevron-${nextCollapsed ? 'down' : 'up'}"></i> ${nextCollapsed ? '開く' : '閉じる'}`;
        }
    }

    toggleHistoryAssistCandidates(prefix = 's-', event = null) {
        event?.preventDefault?.();
        event?.stopPropagation?.();
        const panel = document.getElementById(`${prefix}history-assist-panel`);
        const section = panel?.querySelector('.history-assist-candidates');
        if (!section) return;
        const nextCollapsed = !section.classList.contains('is-collapsed');
        this.historyAssistCandidateCollapsed = this.historyAssistCandidateCollapsed || {};
        this.historyAssistCandidateCollapsed[prefix] = nextCollapsed;
        section.classList.toggle('is-collapsed', nextCollapsed);
        const toggleButton = section.querySelector('[data-history-assist-toggle]');
        if (toggleButton) {
            toggleButton.setAttribute('aria-expanded', String(!nextCollapsed));
            toggleButton.innerHTML = `<i class="fa-solid fa-chevron-${nextCollapsed ? 'down' : 'up'}"></i> ${nextCollapsed ? '開く' : '閉じる'}`;
        }
    }

    updateHistorySmartAssist(prefix = 's-', isEdit = false, currentId = '') {
        const panel = document.getElementById(`${prefix}history-assist-panel`);
        if (!panel) return;
        if (isEdit && !currentId) currentId = document.getElementById('e-h-id')?.value || '';
        const machineId = document.getElementById(`${prefix}machine-id`)?.value || '';
        const symptom = (document.getElementById(`${prefix}content`) || document.getElementById(`${prefix}symptom`))?.value || '';
        const result = this.getHistoryAssistCandidates(machineId, symptom, currentId, document.getElementById(prefix + 'date')?.value ?? null);
        const exclusionsOpen = panel.querySelector('[data-recurrence-exclusions]')?.open;
        panel.innerHTML = this.getHistoryAssistHtml(prefix, machineId, result, currentId) + this.getRecurrenceExclusionsHtml(prefix, machineId);
        const exclusions = panel.querySelector('[data-recurrence-exclusions]');
        if (exclusions && exclusionsOpen) exclusions.open = true;
        this.updateRecurrencePicker(prefix, machineId, currentId, result);
    }

    getRecurrencePickerHtml(prefix) {
        return `<div hidden>
            <label for="${prefix}recurrence-link">関連付ける再発グループ</label>
            <select id="${prefix}recurrence-link" onchange="this.dataset.chosen = 'true'"></select>
        </div>`;
    }

    updateRecurrencePicker(prefix, machineId, currentId, { recurrence, recurrenceGroups }) {
        const select = document.getElementById(`${prefix}recurrence-link`);
        if (!select) return;
        const radio = document.querySelector(`input[name="${prefix}occurrence"][value="recurrence"]`);
        select.parentElement.hidden = !radio?.checked || radio.disabled;
        if (select.dataset.machineId !== machineId) delete select.dataset.chosen;
        select.dataset.machineId = machineId;
        if (select.parentElement.hidden) return;
        const record = currentId && store.activeData.history.find(h => String(h.id) === String(currentId));
        const saved = record && String(record.machineId) === machineId ? record.recurrenceGroup : null;
        const titles = new Map(recurrenceGroups.map(group => [group.id, group.title]));
        if (saved?.groupId) titles.set(saved.groupId, saved.title || this.getHistoryDisplayText(record));
        const selected = select.dataset.chosen ? select.value : saved?.groupId ?? recurrence?.id ?? '';
        select.replaceChildren(new Option('今回の症状名でまとめる', ''),
            ...Array.from(titles, ([id, title]) => new Option(title, id)));
        select.value = titles.has(selected) ? selected : '';
    }

    applyHistoryAssistCandidate(historyId = '', prefix = 's-', mode = 'detail') {
        const source = (store.activeData.history || []).find(h => String(h.id) === String(historyId));
        if (source) this.showRecordReuseChoice(source, prefix, mode);
    }

    applyHistoryAssistText(cause = '', notes = '', prefix = 's-', mode = 'most', extras = {}) {
        this.showRecordReuseChoice({ errorContent: extras?.content, cause, notes,
            workTime: extras?.workTime, category: extras?.category,
            workers: this.splitWorkerText(extras?.workers)
        }, prefix, extras?.content ? 'full' : 'detail');
    }

    showHistoryAssistAppliedNotice(prefix = 's-', labels = []) {
        const panel = document.getElementById(`${prefix}history-assist-panel`);
        if (!panel || !labels.length) return;
        let notice = panel.querySelector('.history-assist-applied-notice');
        if (!notice) {
            notice = document.createElement('div');
            notice.className = 'history-assist-applied-notice';
            panel.prepend(notice);
        }
        notice.innerHTML = `<i class="fa-solid fa-circle-check"></i> ${this.escapeHtml(labels.join('・'))}を反映しました`;
        notice.classList.add('show');
        clearTimeout(this._historyAssistNoticeTimer);
        this._historyAssistNoticeTimer = setTimeout(() => notice?.classList.remove('show'), 2600);
    }

    getCurrentRecurrenceMeta(prefix = 's-', machineId = document.getElementById(`${prefix}machine-id`)?.value || '') {
        const radio = document.querySelector(`input[name="${prefix}occurrence"][value="recurrence"]`);
        if (!radio?.checked) return null;
        const select = document.getElementById(`${prefix}recurrence-link`);
        const symptom = (document.getElementById(`${prefix}content`) || document.getElementById(`${prefix}symptom`))?.value.trim();
        const title = (select?.value && select.selectedOptions[0]?.textContent) || symptom || '再発グループ';
        const groupId = select?.value || this.getRecurrenceGroupId(machineId, title);
        const editId = prefix === 'e-' && document.getElementById('e-h-id')?.value;
        const record = editId && store.activeData.history.find(h => String(h.id) === editId);
        if (record?.recurrenceGroup?.groupId === groupId && String(record.machineId) === String(machineId)) return record.recurrenceGroup;
        return { groupId, title, linkedAt: new Date().toISOString() };
    }

    collectRecurrenceGroupSummaries() {
        const machineIds = new Set(store.getMachines(true).map(m => String(m.id)));
        for (const record of store.activeData.history || []) {
            if (record.recurrenceGroup?.groupId && record.machineId != null) machineIds.add(String(record.machineId));
        }
        const groups = Array.from(machineIds).flatMap(machineId => this.getHistoryAssistCandidates(machineId).recurrenceGroups);
        return groups.map(group => {
            const histories = group.items.map(item => item.history);
            const latest = group.latest.history;
            const firstDate = group.first.history.date || '';
            const latestDate = latest.date || '';
            const firstMs = firstDate ? new Date(firstDate).getTime() : NaN;
            const latestMs = latestDate ? new Date(latestDate).getTime() : NaN;
            const spanDays = Number.isFinite(firstMs) && Number.isFinite(latestMs) ? Math.max(0, Math.round((latestMs - firstMs) / 86400000)) : 0;
            const avgIntervalDays = histories.length >= 2 ? Math.max(1, Math.round(spanDays / (histories.length - 1))) : null;
            const monthlyRate = spanDays > 0 ? (histories.length / Math.max(1, spanDays / 30)) : histories.length;
            const frequencyLabel = histories.length >= 2
                ? `約${avgIntervalDays}日に1回`
                : '単発';
            return {
                id: group.id,
                title: group.title || this.getHistoryDisplayText(latest) || '再発グループ',
                machineId: latest.machineId,
                hasExplicitLinks: histories.some(h => h.recurrenceGroup?.groupId),
                count: histories.length,
                firstDate,
                latestDate: latestDate || '',
                spanDays,
                avgIntervalDays,
                recent90Count: this.countRecentRecurrences(histories),
                monthlyRate,
                frequencyLabel,
                latestId: latest?.id || '',
                latestTreatment: latest?.notes || '',
                totalTime: group.totalTime,
                hasGuide: histories.some(h => h.guide && !store.isGuideArchived?.(h.id)),
                histories
            };
        }).sort((a, b) => b.count - a.count || (b.latestDate || '').localeCompare(a.latestDate || ''));
    }

    openRecurrenceGroupsModal() {
        const groups = this.collectRecurrenceGroupSummaries();
        this.openModal('recurrence-groups', `再発グループ一覧 (${groups.length}件)`, () => {
            const content = document.getElementById('modal-content');
            content.innerHTML = groups.length ? `
                <div class="recurrence-group-list">
                    ${groups.map(group => {
                        const machine = store.getMachines(true).find(m => String(m.id) === String(group.machineId));
                        return `
                            <article class="recurrence-group-card">
                                <div class="recurrence-group-head">
                                    <h4>${this.escapeHtml(group.title)}</h4>
                                    <span>${group.count}件</span>
                                </div>
                                <div class="recurrence-group-meta">
                                    <span><i class="fa-solid fa-industry"></i> ${this.escapeHtml(machine?.name || '機械不明')}</span>
                                    <span><i class="fa-regular fa-calendar"></i> 最新 ${this.escapeHtml(group.latestDate || '-')}</span>
                                    <span class="frequency"><i class="fa-solid fa-chart-line"></i> ${this.escapeHtml(group.frequencyLabel)} / 直近90日 ${group.recent90Count}件</span>
                                    <span><i class="fa-regular fa-clock"></i> 合計 ${group.totalTime}分</span>
                                    <span class="${group.hasGuide ? 'has-guide' : 'no-guide'}"><i class="fa-solid fa-file-invoice"></i> ${group.hasGuide ? '手順書あり' : '手順書なし'}</span>
                                </div>
                                <div class="recurrence-group-frequency">
                                    <strong>発生頻度</strong>
                                    <b>${this.escapeHtml(group.frequencyLabel)}</b>
                                    <small>${group.count}件${group.firstDate && group.latestDate ? ` / ${this.escapeHtml(group.firstDate)} - ${this.escapeHtml(group.latestDate)}` : ''}${group.count >= 2 ? ` / 月換算 ${group.monthlyRate.toFixed(1)}件` : ''}</small>
                                </div>
                                <div class="recurrence-group-treatment">
                                    <strong>前回処置</strong>
                                    ${this.escapeHtml(group.latestTreatment || '未入力')}
                                </div>
                                <div class="recurrence-group-actions">
                                    <button type="button" class="secondary-btn" onclick="app.closeModal(); app.openHistoryEditForm('${this.escapeJs(group.latestId)}')">
                                        <i class="fa-solid fa-clock-rotate-left"></i> 最新履歴
                                    </button>
                                    <button type="button" class="secondary-btn" onclick="app.closeModal(); app.switchView('history'); document.getElementById('hist-filter-machine').value='${this.escapeJs(group.machineId)}'; app.renderHistory();">
                                        <i class="fa-solid fa-filter"></i> この機械で絞る
                                    </button>
                                </div>
                            </article>
                        `;
                    }).join('')}
                </div>
            ` : `
                <div class="notebook-search-empty">
                    <i class="fa-solid fa-repeat"></i>
                    <div>再発グループはまだありません。</div>
                </div>
            `;
            content.insertAdjacentHTML('beforeend', this.getRecurrenceExclusionsHtml());
            document.getElementById('modal-save-btn')?.classList.add('hidden');
        });
    }

    onSuddenMachineChange(mId, isEdit = false, keepHistoryFields = false) {
        mId = String(mId ?? '');
        if (isEdit) this.updateHistoryScheduleChoices();
        else this.toggleNewMachineFields(mId);
        this.updateRelatedGuides(mId); // Update Related Guides Qucik Access
        const prefix = isEdit ? 'e-' : 's-';
        const currentId = isEdit ? (document.getElementById('e-h-id')?.value || '') : '';
        const history = store.activeData.history || [];
        const machines = store.getMachines(true);
        const hasSelection = mId !== '' && mId !== 'NEW_MACHINE';
        const machine = hasSelection ? machines.find(m => String(m.id) === mId) : null;
        const past = this.getPastMachineRecords(mId, document.getElementById(prefix + 'date')?.value, currentId);

        // Show/Hide "Copy Last Record" button
        const copySection = document.getElementById(`${prefix}copy-last-section`);
        if (copySection) {
            copySection.style.display = past.length ? 'block' : 'none';
        }

        // Auto-inherit machine category: Prioritize Master, then fallback to last record
        const inheritCat = machine?.category || (machine && past.find(h => h.machineCategory)?.machineCategory);
        
        const catSelect = document.getElementById(`${prefix}machine-category`);
        if (isEdit && catSelect) {
            const original = history.find(record => String(record.id) === currentId);
            const keepUnclassified = !!original && this.getHistoryMachineId(original) === mId && !original.machineCategory && !inheritCat;
            catSelect.required = !keepUnclassified;
            catSelect.options[0].textContent = keepUnclassified ? '未分類（記録時のまま）' : '-- 選択してください --';
            const marker = document.getElementById('e-machine-category-required');
            if (marker) marker.hidden = keepUnclassified;
        }
        const setDefault = (field, value) => {
            if (!field) return;
            const next = String(value ?? '');
            if (keepHistoryFields && field.value) {
                field.dataset.machineDefault = field.value;
            } else if (next || field.dataset.machineDefault === field.value) {
                field.value = next;
                field.dataset.machineDefault = field.value;
            }
        };
        if (inheritCat && catSelect && ![...catSelect.options].some(option => option.value === inheritCat)) {
            catSelect.add(new Option(inheritCat, inheritCat));
        }
        setDefault(catSelect, inheritCat);
        setDefault(document.getElementById(prefix + 'line-no'), machine?.lineNo);
        this.toggleNewCategoryField(prefix);
        this.updateMachineHistorySuggestions(mId, isEdit);
    }

    updateMachineHistorySuggestions(mId, isEdit = false) {
        const prefix = isEdit ? 'e-' : 's-';
        const currentId = isEdit ? document.getElementById('e-h-id')?.value : null;
        const date = document.getElementById(prefix + 'date')?.value;
        const machines = store.getMachines(true);
        const machine = machines.find(m => String(m.id) === mId);
        const relatedIds = store.getOtherSameModelMachineIds(machine, machines);
        if (mId && mId !== 'NEW_MACHINE') relatedIds.add(mId);
        const owners = this.getScheduledTaskOwners();
        const modelHistory = (store.activeData.history || []).filter(h => !h.isManualGuide && h.date && h.date <= date
            && String(h.id) !== currentId && relatedIds.has(this.getHistoryMachineId(h, owners)));
        const scopeLabel = MaintenanceStore.machineModelKey(machine?.model) ? '同一型式' : 'この設備';

        const getUnique = (list, kind) => {
            const archived = (store.activeData.archivedSuggestions && store.activeData.archivedSuggestions[kind]) || [];
            return [...new Set(list)].filter(v => v !== undefined && v !== null && v !== '' && !archived.includes(v)).sort();
        };
        const countValues = (list) => list.reduce((acc, value) => {
            if (value !== undefined && value !== null && value !== '') acc[value] = (acc[value] || 0) + 1;
            return acc;
        }, {});

        const errorNos = getUnique(modelHistory.map(h => h.errorNo), 'errorNo');
        const contents = getUnique(modelHistory.map(h => h.errorContent), 'content');
        const causes = getUnique(modelHistory.map(h => h.cause), 'cause');
        const treatments = getUnique(modelHistory.map(h => h.notes), 'notes');

        const inject = (id, vals, targetId, counts = {}) => {
            const el = document.getElementById(id);
            if (!el) return;
            if (vals.length === 0) {
                el.innerHTML = '';
                return;
            }
            const rankedVals = vals.slice().sort((a, b) => (counts[b] || 0) - (counts[a] || 0) || String(a).localeCompare(String(b), 'ja'));
            if (id.includes('suggestions')) {
                // Badge style
                const kind = targetId.replace(/^[se]-/, '').replace(/-([a-z])/g, g => g[1].toUpperCase()); // e.g. "error-no" -> "errorNo"
                el.innerHTML = `
                    <div style="font-size:0.65rem; color:var(--text-light); margin:6px 0 4px 0; font-weight:700;">
                        <i class="fa-solid fa-clock-rotate-left"></i> 過去の記録（${scopeLabel}）
                    </div>
                    <div style="display:flex; flex-wrap:wrap; gap:4px;">
                        ${rankedVals.slice(0, 10).map(v => `
                            <div class="suggestion-badge" data-value="${this.escapeHtml(v)}" style="display:inline-flex; align-items:stretch; padding:0; overflow:hidden;">
                                <button type="button" style="background:none; border:none; padding:4px 8px; font-size:inherit; color:inherit; cursor:pointer;" onclick="const t=document.getElementById('${targetId}'); t.value=this.parentElement.dataset.value; app.markHistoryAssistCopiedField(t); app.autoResizeTextarea(t); t.dispatchEvent(new Event('input', { bubbles: true })); t.focus();">
                                    ${this.escapeHtml(v)}
                                    ${counts[v] ? `<span class="suggestion-count">過去${counts[v]}件</span>` : ''}
                                </button>
                                <button type="button" style="background:none; border:none; border-left:1px solid rgba(0,0,0,0.1); padding:0 6px; color:#94a3b8; cursor:pointer;" onclick="app.removeSuggestion('${kind}', this.parentElement.dataset.value, this.parentElement)" title="今後サジェストしない">
                                    <i class="fa-solid fa-xmark"></i>
                                </button>
                            </div>
                        `).join('')}
                    </div>
                `;
            } else {
                // Datalist style
                el.innerHTML = rankedVals.map(v => `<option value="${this.escapeHtml(v)}"></option>`).join('');
            }
        };

        const symptomTargetId = isEdit ? `${prefix}symptom` : `${prefix}content`;
        const normalizeText = (value = '') => MaintenanceApp.toHalfWidthLower(String(value || '')).replace(/\s+/g, ' ').trim();
        const keywordHit = (source, query) => {
            const normalizedSource = normalizeText(source);
            const normalizedQuery = normalizeText(query);
            if (!normalizedQuery) return true;
            if (normalizedSource.includes(normalizedQuery)) return true;
            return normalizedQuery
                .split(/[、。・,.\s]+/)
                .filter(word => word.length >= 2)
                .some(word => normalizedSource.includes(word));
        };
        const refreshLinkedSuggestions = () => {
            const symptomValue = document.getElementById(symptomTargetId)?.value || '';
            const causeValue = document.getElementById(`${prefix}cause`)?.value || '';
            this.updateHistorySmartAssist(prefix, isEdit, currentId);
            const symptomMatchedHistory = modelHistory.filter(h => keywordHit(h.errorContent, symptomValue) || keywordHit(`${h.cause || ''} ${h.notes || ''}`, symptomValue));
            const causeSource = symptomValue.trim() ? symptomMatchedHistory : modelHistory;
            const treatmentSource = (causeValue.trim()
                ? causeSource.filter(h => keywordHit(h.cause, causeValue) || keywordHit(h.notes, causeValue))
                : causeSource);
            inject(`${prefix}cause-suggestions`, getUnique(causeSource.map(h => h.cause), 'cause'), `${prefix}cause`, countValues(causeSource.map(h => h.cause)));
            inject(`${prefix}notes-suggestions`, getUnique(treatmentSource.map(h => h.notes), 'notes'), `${prefix}notes`, countValues(treatmentSource.map(h => h.notes)));
            inject(`${prefix}list-model-causes`, getUnique(causeSource.map(h => h.cause), 'cause'), undefined, countValues(causeSource.map(h => h.cause)));
            inject(`${prefix}list-model-treatments`, getUnique(treatmentSource.map(h => h.notes), 'notes'), undefined, countValues(treatmentSource.map(h => h.notes)));
        };

        inject(`${prefix}error-no-suggestions`, errorNos, `${prefix}error-no`, countValues(modelHistory.map(h => h.errorNo)));
        inject(`${prefix}content-suggestions`, contents, symptomTargetId, countValues(modelHistory.map(h => h.errorContent)));
        inject(`${prefix}cause-suggestions`, causes, `${prefix}cause`, countValues(modelHistory.map(h => h.cause)));
        inject(`${prefix}notes-suggestions`, treatments, `${prefix}notes`, countValues(modelHistory.map(h => h.notes)));

        // Also update datalists
        inject(`${prefix}list-model-error-nos`, errorNos, undefined, countValues(modelHistory.map(h => h.errorNo)));
        inject(`${prefix}list-model-contents`, contents, undefined, countValues(modelHistory.map(h => h.errorContent)));
        inject(`${prefix}list-model-causes`, causes, undefined, countValues(modelHistory.map(h => h.cause)));
        inject(`${prefix}list-model-treatments`, treatments, undefined, countValues(modelHistory.map(h => h.notes)));

        [document.getElementById(symptomTargetId), document.getElementById(`${prefix}cause`)].forEach(input => {
            if (!input) return;
            input.oninput = () => {
                this.autoResizeTextarea(input);
                refreshLinkedSuggestions();
            };
        });
        refreshLinkedSuggestions();
    }



    updateHistoryScheduleChoices() {
        const select = document.getElementById('e-task-id');
        if (!select) return;
        const record = store.activeData.history.find(h => String(h.id) === document.getElementById('e-h-id').value);
        if (!record) { select.replaceChildren(); return; }
        const machineId = document.getElementById('e-machine-id').value;
        const tasks = store.activeData.tasks || [];
        const original = this.findScheduledTask(record.taskId, record.machineId);
        const hasTask = record.taskId != null && record.taskId !== '';
        const keepOriginal = hasTask && String(record.machineId ?? '') === machineId && this.matchesScheduledTaskMachine(original, machineId);
        select.replaceChildren();
        const prompt = new Option('完了にする予定を選択してください', '');
        prompt.disabled = true;
        select.add(prompt);
        const separate = new Option('予定に結び付けずに記録', 'unlinked');
        separate.dataset.unlinked = 'true';
        select.add(separate);
        if (keepOriginal && !original) select.add(new Option(`${record.taskContent || '元の予定'}（登録解除済み）`, record.taskId));
        for (const task of tasks) {
            if (!(keepOriginal && task === original) && (String(task.machineId) !== machineId
                || !this.isCalendarTaskVisible(task) || !this.getTaskScheduleSegments(task).length)) continue;
            const cycle = Number(task.periodDays) > 0 ? `${task.periodDays}日ごと` : '単発';
            const option = new Option(`${task.content || '点検'}（${task.startDate || '日付未設定'}・${cycle}）`, task.id);
            select.add(option);
            if (keepOriginal && task === original) option.selected = true;
        }
        if (keepOriginal && !original) select.selectedIndex = 2;
        else if (!keepOriginal) select.selectedIndex = hasTask ? 0 : 1;
        const dateField = document.getElementById('e-scheduled-date');
        dateField.value = this.getHistoryScheduledDate(record, original);
        this.updateHistoryScheduleFields();
    }

    updateHistoryScheduleFields() {
        const select = document.getElementById('e-task-id');
        if (!select) return;
        const stop = document.getElementById('e-is-dokatei').checked || document.getElementById('e-is-non-production-stop').checked;
        const notice = document.getElementById('e-stop-schedule-notice');
        notice.hidden = !stop;
        document.getElementById('e-schedule-link').hidden = stop;
        select.disabled = stop;
        const linked = !!select.value && !select.selectedOptions[0]?.dataset.unlinked;
        const input = document.getElementById('e-scheduled-date');
        const original = store.activeData.history.find(h => String(h.id) === document.getElementById('e-h-id').value);
        if (stop) {
            notice.textContent = this.getStopScheduleNotice(original);
            input.disabled = true;
            return;
        }
        const task = this.findScheduledTask(select.value, document.getElementById('e-machine-id').value);
        const sameTask = linked && String(original.taskId) === select.value && this.matchesScheduledTaskMachine(task, original.machineId);
        document.getElementById('e-scheduled-date-fields').hidden = !linked;
        input.disabled = !linked || !task;
        input.required = !input.disabled && (!sameTask || !!original.scheduledDate);
        if (linked && task && !sameTask && !this.isScheduledTaskOccurrenceDate(task, input.value)) {
            input.value = this.getHistoryScheduledDate({ date: document.getElementById('e-date').value }, task);
        }
        this.updateScheduledCompletionNotice();
    }

    getEditedHistorySchedule(record, machineId, taskId, plannedDate, workDate) {
        if (taskId == null || taskId === '') return { taskId: undefined, scheduledDate: undefined,
            ...(record.scheduledPeriodDays != null ? { scheduledPeriodDays: undefined } : {}), ...(record.skillKey ? { skillKey: undefined } : {}) };
        const task = this.findScheduledTask(taskId, machineId);
        const previousMachine = String(record.machineId ?? '');
        const sameTask = String(record.taskId) === String(taskId) && this.matchesScheduledTaskMachine(task, record.machineId)
            && this.matchesScheduledTaskMachine(task, machineId) && (!previousMachine || !String(machineId ?? '') || previousMachine === String(machineId));
        if (!sameTask && (!task || String(task.machineId) !== machineId || !this.isCalendarTaskVisible(task))) {
            throw new Error('選択した機械の点検予定を選び直してください。');
        }
        if (!task) {
            if (plannedDate && plannedDate !== record.scheduledDate) throw new Error('対象の予定が変更されました。予定を選び直してください。');
            return { taskId: record.taskId, scheduledDate: record.scheduledDate };
        }
        if (!plannedDate && (!sameTask || record.scheduledDate)) throw new Error('対象の予定日を入力してください。');
        if (plannedDate && (!sameTask || plannedDate !== record.scheduledDate) && !this.isScheduledTaskOccurrenceDate(task, plannedDate)) {
            throw new Error('対象の予定日を、このメンテナンスの周期に該当する日付で指定してください。');
        }
        const schedule = { taskId: task.id, scheduledDate: plannedDate || undefined };
        const due = plannedDate || workDate;
        if (this.isScheduledTaskOccurrenceDate(task, due)) {
            this.assertScheduledCompletionAvailable(task, due, record);
            if (!sameTask || (plannedDate && plannedDate !== this.getHistoryScheduledDate(record, task))) {
                schedule.scheduledPeriodDays = this.getScheduledTaskOccurrencePeriodDays(task, due);
                schedule.isSingleMaintenance = schedule.scheduledPeriodDays === 0;
                schedule.historyType = schedule.isSingleMaintenance ? 'singleMaintenance' : 'periodic';
            }
        }
        if (!sameTask) {
            schedule.taskContent = task.content;
            if (task.skillKey || record.skillKey) schedule.skillKey = task.skillKey;
        }
        return schedule;
    }

    getConflictingScheduledCompletion(task, scheduledDate, original) {
        if (original && this.findScheduledTaskCompletion(task, scheduledDate, [original])) return;
        return this.findScheduledTaskCompletion(task, scheduledDate, undefined, original?.id);
    }

    assertScheduledCompletionAvailable(task, scheduledDate, original) {
        const record = this.getConflictingScheduledCompletion(task, scheduledDate, original);
        if (!record) return;
        const error = new Error(`${scheduledDate} の点検は登録済みです。`);
        error.code = 'DUPLICATE_SCHEDULED_COMPLETION';
        error.record = record;
        error.scheduledDate = scheduledDate;
        throw error;
    }

    updateScheduledCompletionNotice() {
        const editing = document.getElementById('e-h-id');
        const original = editing && store.activeData.history.find(h => String(h.id) === editing.value);
        const select = editing && document.getElementById('e-task-id');
        const taskId = select ? (select.selectedOptions[0]?.dataset.unlinked ? null : select.value)
            : editing ? original?.taskId : document.getElementById('c-task-id')?.value;
        const task = this.findScheduledTask(taskId, document.getElementById(editing ? 'e-machine-id' : 'c-machine-id')?.value);
        const date = document.getElementById(editing ? 'e-scheduled-date' : 'c-scheduled-date')?.value;
        const record = this.getConflictingScheduledCompletion(task, date, original);
        this.renderScheduledCompletionNotice(record, date);
        const note = document.getElementById('c-one-off-note');
        if (note) {
            const single = this.isOneOffOccurrence(task, date);
            note.classList.toggle('hidden', !single);
            const cancel = document.getElementById('c-delete-occurrence') || document.getElementById('c-cancel-detached-task');
            if (cancel) {
                cancel.disabled = !single || !!record;
                cancel.classList.toggle('hidden', cancel.disabled);
            }
        }
    }

    renderScheduledCompletionNotice(record, date, scroll = false) {
        const notice = document.getElementById('scheduled-completion-notice');
        if (!notice) return;
        notice.hidden = !record;
        if (notice.hidden) return;
        const canOpenRecord = record.id != null && record.id !== '';
        notice.querySelector('span').textContent = `${date} の点検は登録済みです。` +
            (canOpenRecord ? '追記や修正は登録済みの記録から行えます。' : '履歴一覧で記録を確認できます。');
        const button = notice.querySelector('button');
        button.textContent = canOpenRecord ? '登録済みの記録を開く' : '履歴一覧を開く';
        button.onclick = () => {
            const equipmentContext = this._equipmentReturnContext;
            if (!this.requestCloseModal()) return;
            if (!canOpenRecord) return this.switchView('history');
            this._pendingEquipmentReturn = equipmentContext;
            this.openHistoryEditForm(record.id);
        };
        if (scroll) notice.scrollIntoView({ block: 'nearest' });
    }

    getCompletionHistory(task) {
        if (task?.id == null || task.id === '' || task.machineId == null || task.machineId === '') return [];
        const owners = this.getScheduledTaskOwners();
        const machineId = String(task.machineId);
        return (store.activeData.history || []).filter(record => !record.isSudden && !record.isManualGuide
            && record.taskId != null && String(record.taskId) === String(task.id)
            && this.getHistoryMachineId(record, owners) === machineId)
            .sort((a, b) => String(b.date || '').localeCompare(String(a.date || ''))
                || String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    }

    bindCompletionHistoryFields(task) {
        const taskHistory = this.getCompletionHistory(task);
        const dateField = document.getElementById('c-date');
        if (!dateField) return;
        const form = dateField.form;
        const scheduledField = form.querySelector('#c-scheduled-date');
        const occurrence = form.elements.namedItem('c-occurrence');
        const previousParts = form.querySelector('#c-previous-parts');
        let lastParts = [];

        const refresh = () => {
            const date = dateField.value;
            if (date && dateField.dataset.occurrenceManual !== 'true') {
                const doneBefore = taskHistory.some(record => {
                    if (record.date !== date) return record.date && record.date < date;
                    const priorDue = this.getHistoryScheduledDate(record, task);
                    if (!priorDue || !scheduledField.value || priorDue === scheduledField.value) return false;
                    // Existing same-day entries precede this report. Legacy rows without an entry time use schedule order.
                    return !!record.createdAt || priorDue < scheduledField.value;
                });
                occurrence.value = doneBefore ? 'recurrence' : 'first';
            }
            const previous = taskHistory.find(record => record.date && record.date <= date);
            lastParts = (previous?.replacedParts || []).filter(part => part?.name && !store.isPartRetired(part.name, part.model))
                .map(part => this.normalizeHistoryPartMeasurement(part));
            previousParts.classList.toggle('hidden', !lastParts.length);
            previousParts.innerHTML = lastParts.length ? `
                <span>前回（${this.escapeHtml(previous.date)}）の使用部品</span>
                ${lastParts.map((part, index) => {
                    const name = this.escapeHtml(part.name) + (part.model ? ' [' + this.escapeHtml(part.model) + ']' : '');
                    const recorded = this.getHistoryPartPrice(part);
                    const current = this.getHistoryPartPrice({ name: part.name, model: part.model, unit: part.unit }).price;
                    const button = (source, label) => `<button type="button" class="secondary-btn" data-part-index="${index}" data-price-source="${source}">${name} ${label}</button>`;
                    if (part.stockCondition === 'used') return button('', '中古（0円）を追加');
                    if (recorded.source === 'record' && current !== null && current !== recorded.price) {
                        return button('master', `現在の単価 ${current}円で追加`) + button('previous', `前回の単価 ${recorded.price}円で追加`);
                    }
                    return button('', 'を追加');
                }).join('')}
            ` : '';
        };
        const rememberChoice = event => {
            if (event.target.name === 'c-occurrence') dateField.dataset.occurrenceManual = 'true';
        };
        form.addEventListener('click', rememberChoice);
        form.addEventListener('change', rememberChoice);
        dateField.addEventListener('input', refresh);
        dateField.addEventListener('change', refresh);
        scheduledField.addEventListener('input', refresh);
        scheduledField.addEventListener('change', refresh);
        previousParts.addEventListener('click', event => {
            const choice = event.target.closest('button[data-part-index]');
            if (!choice) return;
            const part = lastParts[Number(choice.dataset.partIndex)];
            const rows = form.querySelector('#s-parts-container');
            const identity = MaintenanceStore.partIdentityKey(part.name, part.model);
            const existing = [...rows.querySelectorAll('.part-row')].find(row =>
                MaintenanceStore.partIdentityKey(row.querySelector('.p-name').value, row.querySelector('.p-model').value) === identity
                && row.querySelector('.p-stock-condition').value === MaintenanceStore.stockConditionOf(part));
            const source = choice.dataset.priceSource;
            if (!existing) {
                const selected = { ...part };
                if (source === 'master') { selected.price = null; selected.priceMode = 'master'; }
                if (source === 'previous') selected.priceMode = 'manual';
                this.addPartRow(selected, true);
            } else if (source === 'master') {
                existing.querySelector('.part-use-master-price').click();
            } else if (source === 'previous') {
                const factor = MaintenanceStore.partUnitFactor(existing.querySelector('.p-unit').value, part.unit);
                if (factor === null) return alert('この部品の入力単位を前回と同じ単位に戻してから、前回の単価を選んでください。');
                const price = existing.querySelector('.p-price');
                price.value = Number(part.price) * factor;
                price.dispatchEvent(new Event('input', { bubbles: true }));
            }
            (existing || rows.lastElementChild)?.querySelector('.p-count')?.focus();
        });
        refresh();
    }

    openCompletionFormFromList(taskId, scheduledDate, machineId) {
        const today = this.getLocalDateString();
        return this.openCompletionForm(taskId, scheduledDate, scheduledDate < today ? today : scheduledDate, machineId);
    }

    openCompletionForm(taskId, dateStr, workDate = '', machineId) {
        const departmentId = store.data?.currentDepartmentId;
        const task = this.findScheduledTask(taskId, machineId);
        const machine = task && store.getMachines(true).find(m => String(m.id) === String(task.machineId));
        if (machine?.deleted) return alert('この装置はアーカイブ済みです。復元してから完了報告を登録してください。');
        if (!task || !this.isCalendarTaskVisible(task, machine || null)) return alert('対象の予定が見つかりません。');
        if (!task.startDate && !this.getTaskScheduleSegments(task).length) return alert('日程未定の点検です。機械の編集で開始日を登録してください。');
        const plannedDate = dateStr || task.startDate || this.getLocalDateString();

        // Older equipment cards can get a default category from their history.
        const lastMachineCategoryRecord = store.activeData.history
            .filter(h => String(h.machineId) === String(task.machineId) && h.machineCategory)
            .sort((a,b) => new Date(b.date) - new Date(a.date))[0];
        const lastMachineCategory = lastMachineCategoryRecord ? lastMachineCategoryRecord.machineCategory : '';

        this.openModal('complete', `メンテナンス完了報告`, () => {
            const content = document.getElementById('modal-content');
            content.innerHTML = `
                <form id="complete-form">
                    <input type="hidden" id="c-task-id" value="${this.escapeHtml(taskId)}">
                    <input type="hidden" id="c-machine-id" value="${this.escapeHtml(task.machineId)}">

                    <div class="form-group" style="background:#f1f5f9; padding:12px; border-radius:8px; border:1px solid #cbd5e1; margin-bottom:15px;">
                        <label for="c-line-no" style="font-weight:900; color:#475569;"><i class="fa-solid fa-list-ol"></i> 実施ライン番号 <span style="color:var(--danger)">*</span></label>
                        <select id="c-line-no" required style="height:44px; font-weight:900; color:var(--primary); font-size:1rem; border:2px solid var(--primary);">
                            <option value="">-- ラインを選択してください --</option>
                            ${this.generateLineOptionsHTML(String(task.lineNo ?? '').trim() || machine?.lineNo || '')}
                        </select>
                    </div>

                    <div style="padding:12px; background:var(--primary-light); border-radius:8px; margin-bottom:20px;">
                        <div style="font-size:0.75rem; color:var(--primary); font-weight:800;">対象</div>
                        <div style="font-weight:900; font-size:1.1rem; overflow-wrap:anywhere;">${this.escapeHtml(this.calendarEquipmentLabel?.(task, machine) || machine?.name)}</div>
                        <div style="font-weight:700; color:var(--text-light); overflow-wrap:anywhere;">${this.escapeHtml(task.content)}</div>
                    </div>
                    <div class="form-group">
                        <label for="c-scheduled-date">対象の予定日 <span style="color:var(--danger)">*</span></label>
                        <input type="date" id="c-scheduled-date" value="${this.escapeHtml(plannedDate)}" required onchange="app.updateScheduledCompletionNotice()">
                        <small>実施日を変更しても、この予定日を完了として記録します。</small>
                        <div id="scheduled-completion-notice" class="schedule-feedback" role="status" hidden>
                            <span></span> <button type="button" class="secondary-btn">登録済みの記録を開く</button>
                        </div>
                    </div>
                    <div id="c-one-off-note" class="one-off-completion-note hidden">
                        <i class="fa-solid fa-calendar-check"></i>
                        <span>この予定は単発です。完了後は未完了予定としてカレンダーに再表示されません。</span>
                    </div>

                    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:16px;">
                        <div class="form-group">
                            <label for="c-date">実施日 <span style="color:var(--danger)">*</span></label>
                            <input type="date" id="c-date" value="${this.escapeHtml(workDate || plannedDate)}" required>
                        </div>
                        <div class="form-group">
                            <label for="c-work-time">作業時間 (分) <span style="color:var(--danger)">*</span></label>
                            <input type="number" id="c-work-time" placeholder="例: 30" required min="0" step="any">
                        </div>
                    </div>

                    <div class="form-group">
                        <label for="c-machine-category">装置区分 (例: 包装機, 充填機) <span style="color:var(--danger)">*</span></label>
                        <select id="c-machine-category" onchange="app.toggleNewCategoryField('c-')" required style="height:44px;">
                            <option value="">-- 選択してください --</option>
                            ${this.getMachineCategoryOptions(machine?.category || lastMachineCategory || '')}
                        </select>
                        <input type="text" id="c-new-category-input" placeholder="新しい装置区分名を入力" style="display:none; margin-top:8px; border:2px solid var(--primary); padding:8px;" onblur="this.value = MaintenanceApp.toFullWidthUpper(this.value)">
                        <label><input type="checkbox" id="c-update-machine" style="width:auto"> 実施ラインと装置区分を機械台帳にも反映する</label>
                    </div>

                    <div class="form-group">
                        <label for="c-category">対応区分 (集計用セレクト) <span style="color:var(--danger)">*</span></label>
                        <select id="c-category" required>
                            <option value="">-- 選択してください --</option>
                            <option value="machine">機械修理</option>
                            <option value="electric">電気系修理</option>
                            <option value="adjust">調整・設定変更</option>
                            <option value="parts">部品交換</option>
                            <option value="clean">清掃・給油</option>
                            <option value="other">その他</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label for="c-notes">作業報告・備考</label>
                        <textarea id="c-notes" rows="2" placeholder="特記事項があれば記入"></textarea>
                    </div>

                    <div class="form-group">
                        <label for="c-workers">作業者 (カンマ・読点区切り) <span style="color:var(--danger)">*</span></label>
                        <input type="text" id="c-workers" value="${this.escapeHtml(this.splitWorkerText(task.workers).join(', '))}" placeholder="例: 田中, 鈴木" list="list-workers" style="border:2px solid var(--primary);" required>
                    </div>

                    <div class="form-group">
                        <div id="c-occurrence-label" class="form-group-label">対応種別 <span style="font-size:0.7rem; color:var(--text-light); font-weight:400;">※「初回」のみスキルマップの集計対象になります</span></div>
                        <div role="group" aria-labelledby="c-occurrence-label" style="display:flex; gap:16px; background:var(--background); padding:10px; border-radius:8px; border:1px solid var(--border);">
                            <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
                                <input type="radio" name="c-occurrence" value="first" checked style="width:auto;"> <span style="font-weight:800; color:var(--primary);">初回対応 (技術習得)</span>
                            </label>
                            <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
                                <input type="radio" name="c-occurrence" value="recurrence" style="width:auto;"> <span style="font-weight:800; color:var(--text-light);">再発・繰り返し</span>
                            </label>
                        </div>
                    </div>

                     <div style="margin-top: 24px; border-top: 2px solid #94a3b8; padding-top: 16px;">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                            <div style="font-size:0.85rem; font-weight:700;">使用部品・グリス等</div>
                            <button type="button" class="secondary-btn" style="padding:4px 10px; font-size:0.75rem;" onclick="app.addPartRow(null, true)"><i class="fa-solid fa-plus"></i> 追加</button>
                        </div>
                        <div id="s-parts-container" style="display:flex; flex-direction:column; gap:8px;"></div>
                        <div id="c-previous-parts" class="workspace-toolbar hidden"></div>
                    </div>
                    ${this.getHistoryAttachmentFields('c')}
                </form>
            `;

            this.bindCompletionHistoryFields(task);

            const footer = document.querySelector('.modal-footer');
            if (footer && this.getTaskScheduleSegments(task).some(segment => segment.periodDays <= 0)) {
                const cancel = document.createElement('button');
                cancel.type = 'button';
                cancel.id = task.deleted ? 'c-cancel-detached-task' : 'c-delete-occurrence';
                cancel.className = 'danger-btn hidden';
                cancel.style.marginRight = 'auto';
                cancel.textContent = task.deleted ? '残っている予定を取り消す' : 'この予定を削除';
                cancel.onclick = () => this.deleteOneOffMaintenanceFromCompletion(task.id, document.getElementById('c-scheduled-date').value, departmentId, task.machineId);
                footer.prepend(cancel);
            }
            this.updateScheduledCompletionNotice();
        });
    }

    async deleteOneOffMaintenanceFromCompletion(taskId, date, departmentId = store.data?.currentDepartmentId, machineId) {
        if (this._oneOffDeleteInProgress || departmentId !== store.data?.currentDepartmentId) return;
        const task = this.findScheduledTask(taskId, machineId);
        if (!task || !this.isOneOffOccurrence(task, date)) return;
        if (!confirm(`${date} の単発予定「${task.content}」を取り消しますか？`)) return;

        const version = this._modalSnapshotVersion;
        this._oneOffDeleteInProgress = true;
        try {
            await store.runAtomicSaveBatch(() => {
                const current = this.findScheduledTask(taskId, task.machineId);
                if (departmentId !== store.data?.currentDepartmentId || this._modalSnapshotVersion !== version || !current
                    || !this.isCalendarTaskVisible(current) || !this.isOneOffOccurrence(current, date) || this.findScheduledTaskCompletion(current, date)) {
                    throw new Error('対象の予定が変更されたか、すでに完了しています。カレンダーで確認してください。');
                }
                if (current.startDate === date && Number(current.periodDays || 0) <= 0 && this.isLoneOneOffOccurrence(current, date)) {
                    store.hardDeleteMaintenanceTask(current.id, current.machineId);
                } else {
                    this.removeOneOffScheduleDate(current, date);
                }
            });
            if (this._modalSnapshotVersion === version) {
                this.finishEditDraft?.(document.getElementById('modal-container'));
                this.closeModal();
            }
            this.renderCalendar();
            this.renderMachines();
            if (this.currentView === 'dashboard') this.renderDashboard();
        } catch (error) {
            console.error('One-off maintenance delete error:', error);
            alert('予定の削除を保存できませんでした: ' + error.message);
        } finally {
            this._oneOffDeleteInProgress = false;
        }
    }

    openModal(type, title, renderFn) {
        if (this._tipsLookup) this.closeTipsNotePreview();
        document.getElementById('tips-related-new')?.close();
        document.getElementById('sudden-guide-reference')?.close();
        const overlay = document.getElementById('modal-overlay');
        const container = document.getElementById('modal-container');
        if (!overlay || !container) return;
        if (type !== 'shift-notebook' && container.dataset.modalType === 'shift-notebook') this.finishShiftNotebookEditing();
        this.prepareEquipmentModal?.();
        this.endEditDraft?.(container, { keepSnapshot: true });
        if (overlay.classList.contains('hidden') || !this._modalReturnFocus) {
            this._modalReturnFocus = document.activeElement;
        }
        container.dataset.modalType = type;
        container.className = 'modal-container';
        container.setAttribute('role', 'dialog');
        container.setAttribute('aria-modal', 'true');
        container.setAttribute('aria-labelledby', 'modal-title');
        container.tabIndex = -1;
        
        container.innerHTML = `
            <div class="modal-header">
                <h3 id="modal-title"></h3>
                <button type="button" class="close-btn" aria-label="閉じる" onclick="app.requestCloseModal()"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="modal-body" id="modal-content"></div>
            <div class="modal-footer">
                <button type="button" class="secondary-btn" onclick="app.requestCloseModal()">キャンセル</button>
                <button class="primary-btn" id="modal-save-btn">保存する</button>
            </div>
        `;
        container.querySelector('#modal-title').textContent = String(title || '');
        
        if (renderFn) renderFn();
        this.organizeMaintenanceForm?.(type);
        this.injectUnifiedSearchReturnButton?.();
        this.injectEquipmentReturnButton?.();

        const saveBtn = document.getElementById('modal-save-btn');
        if (saveBtn) saveBtn.onclick = () => this.saveModalData(type);
        
        // Photo listener for modals
        if (['sudden', 'edit-history', 'complete'].includes(type)) {
            this.setupHistoryPhotoInput(type);
        } else if (type === 'machine' || type === 'part-master') {
            const isPart = (type === 'part-master');
            const photoInput = document.getElementById(isPart ? 'pm-photo' : 'f-machine-photo');
            const photoHidden = document.getElementById(isPart ? 'pm-photo-base64' : 'f-machine-photo-base64');
            const preview = document.getElementById(isPart ? 'pm-photo-preview' : 'f-machine-photo-preview');
            if (photoInput && photoHidden && preview) {
                this.bindProfilePhotoField(photoInput, photoHidden, preview);
            }
        }

        overlay.classList.remove('hidden');
        if (!this._modalKeyboardHandler) {
            this._modalKeyboardHandler = event => {
                if (overlay.classList.contains('hidden') || event.defaultPrevented) return;
                if (event.key === 'Escape') {
                    if (event.target?.closest?.('.shift-format-menu.open, .shift-color-menu.open, .shift-responder-menu.open, #shift-row-menu-settings-panel:not([hidden])')) return;
                    event.preventDefault();
                    event.stopPropagation();
                    this.requestCloseModal();
                    return;
                }
                if (event.key !== 'Tab') return;
                const focusable = Array.from(container.querySelectorAll(
                    'a[href], details > summary, button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
                )).filter(element => element.getClientRects().length > 0 && !element.closest('[hidden]'));
                if (!focusable.length) {
                    event.preventDefault();
                    container.focus();
                    return;
                }
                const first = focusable[0];
                const last = focusable[focusable.length - 1];
                const active = document.activeElement;
                if (event.shiftKey && (active === container || active === first || !container.contains(active))) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && (active === container || active === last || !container.contains(active))) {
                    event.preventDefault();
                    first.focus();
                }
            };
            container.addEventListener('keydown', this._modalKeyboardHandler);
        }
        container.focus();
        const snapshotVersion = (this._modalSnapshotVersion || 0) + 1;
        this._modalSnapshotVersion = snapshotVersion;
        this._modalInitialState = null;
        // Some callers finish adding form fields immediately after openModal returns.
        Promise.resolve().then(() => {
            if (this._modalSnapshotVersion !== snapshotVersion || overlay.classList.contains('hidden')) return;
            this._modalInitialState = this.captureModalEditableState(type, container);
            this.startEditDraft?.(container, type);
        });
    }

    bindProfilePhotoField(input, hidden, preview) {
        const form = input.form;
        const status = document.createElement('small');
        status.setAttribute('role', 'status');
        const discard = document.createElement('button');
        discard.type = 'button'; discard.className = 'secondary-btn'; discard.textContent = '写真の選択を取り消す';
        discard.hidden = true;
        input.after(status, discard);
        const rotate = input.parentElement.querySelector('.f-rotate-btn');
        const remove = input.parentElement.querySelector('.f-delete-photo-btn');
        input.cancelPhotoRead = () => {
            delete form.pendingProfilePhoto;
            input.setCustomValidity('');
            input.value = '';
            status.textContent = '';
            discard.hidden = true;
            rotate.disabled = false;
        };
        discard.onclick = input.cancelPhotoRead;
        hidden.readPhoto = read => {
            const version = this._modalSnapshotVersion;
            const current = () => form.pendingProfilePhoto === pending && this._modalSnapshotVersion === version;
            input.setCustomValidity('');
            status.textContent = '写真を読み込んでいます…'; discard.hidden = true; rotate.disabled = true;
            const pending = Promise.resolve().then(read).then(src => {
                if (!current()) return;
                hidden.value = src;
                preview.innerHTML = `<img src="${this.escapeHtml(src)}" style="width:100%; height:100%; object-fit:cover;">`;
                rotate.style.display = remove.style.display = 'inline-block';
                status.textContent = '';
                hidden.dispatchEvent(new Event('input', { bubbles: true }));
            }).catch(() => {
                if (!current()) return;
                status.textContent = '写真を読み込めませんでした。選び直すか、写真の選択を取り消してください。';
                input.setCustomValidity(status.textContent);
                discard.hidden = false;
            }).finally(() => {
                if (form.pendingProfilePhoto !== pending) return;
                delete form.pendingProfilePhoto;
                rotate.disabled = false;
            });
            form.pendingProfilePhoto = pending;
            return pending;
        };
        input.applyProfilePhoto = src => hidden.readPhoto(() => src);
        input.addEventListener('change', () => {
            const file = input.files[0];
            if (file) hidden.readPhoto(() => MaintenanceStore.resizeImage(file, 400));
        });
    }

    getHistoryAttachmentFields(prefix) {
        return `<div class="form-group">
            <label for="${prefix}-photos">添付資料 (写真・登録動画)</label>
            <div class="attachment-input-actions">
                <input type="file" id="${prefix}-photos" accept="image/*" multiple>
                <button type="button" class="secondary-btn registered-video-attach-btn" onclick="app.openRegisteredVideoAttachmentPicker('history', '${prefix}-photo-previews')"><i class="fa-solid fa-video"></i> 登録動画</button>
            </div>
            <div id="${prefix}-photo-previews" style="display:flex; flex-wrap:wrap; gap:8px;"></div>
        </div>`;
    }

    setupHistoryPhotoInput(type) {
        const prefix = { sudden: 's', 'edit-history': 'e', complete: 'c' }[type];
        const photoInput = document.getElementById(prefix + '-photos');
        const preview = document.getElementById(prefix + '-photo-previews');
        if (!photoInput || !preview || photoInput.dataset.historyPhotoReady === '1') return;

        if (type !== 'edit-history') {
            this._tempPhotos = [];
            preview.innerHTML = '';
        }

        photoInput.dataset.historyPhotoReady = '1';
        photoInput.addEventListener('change', async (event) => {
            const files = Array.from(event.target.files || []).filter(file => file.type?.startsWith('image/'));
            if (!files.length || photoInput.pendingHistoryPhotos) return;
            const version = this._modalSnapshotVersion;
            const department = store.activeData;
            const isCurrent = () => this._modalSnapshotVersion === version && store.activeData === department;
            const saveButton = document.getElementById('modal-save-btn');
            const saveLabel = saveButton?.textContent;
            photoInput.disabled = true;
            if (saveButton) saveButton.textContent = '写真の読み込み後に保存';

            const pending = this.attachHistoryPhotoFiles(files, preview, isCurrent).catch(error => {
                console.error('History photo attach failed', error);
                if (isCurrent()) alert('写真を添付できませんでした。入力内容を確認し、写真を選び直してください。');
                return false;
            });
            photoInput.pendingHistoryPhotos = pending;
            try {
                await pending;
            } finally {
                delete photoInput.pendingHistoryPhotos;
                photoInput.disabled = false;
                event.target.value = '';
                if (saveButton) saveButton.textContent = saveLabel;
            }
        });
    }

    async attachHistoryPhotoFiles(files, preview, isCurrent) {
        if (typeof this.collectPhotoManagerItems !== 'function') await window.maintenanceLazyFeatures?.loadPhotos?.();
        if (typeof this.collectPhotoManagerItems !== 'function' || typeof this.addPhotoManagerLibraryImage !== 'function') {
            throw new Error('写真管理を読み込めませんでした。');
        }
        const images = [];
        for (const file of files) {
            if (!isCurrent()) return false;
            images.push({ name: file.name, src: await MaintenanceStore.readImageAsDataUrl(file) });
        }
        if (!isCurrent()) return false;
        const photos = images.map(({ name, src }) => {
            const item = this.collectPhotoManagerItems().find(photo => photo?.src === src)
                || this.addPhotoManagerLibraryImage(src, name || '突発対応添付');
            return item ? this.createHistoryPhotoReference(item) : src;
        });
        await store.save();
        if (!isCurrent()) return false;
        for (const photo of photos) {
            this._tempPhotos.push(photo);
            this.appendHistoryPhotoPreview(preview, photo, 80);
        }
        preview.dispatchEvent?.(new Event('input', { bubbles: true }));
        return true;
    }

    createPhotoPreviewElement(base64, onRemove, onRotate, size = 80) {
        const div = document.createElement('div');
        div.style.position = 'relative';
        div.style.display = 'inline-block';
        div.innerHTML = `
            <div class="img-box" style="display:inline-flex; align-items:center; justify-content:center; min-width:${size}px; max-width:${Math.round(size * 2.2)}px; max-height:${size}px; border-radius:4px; overflow:hidden; background:#f8fafc; border:1px solid #e2e8f0;">
                <img src="${base64}" style="display:block; width:auto; height:auto; max-width:${Math.round(size * 2.2)}px; max-height:${size}px; object-fit:contain;">
            </div>
            <button type="button" class="rotate-btn" style="position:absolute; bottom:0; right:0; background:rgba(0,0,0,0.6); color:white; border:none; padding:2px 4px; font-size:12px; cursor:pointer; border-radius:2px;" title="回転"><i class="fa-solid fa-rotate-right"></i></button>
            <button type="button" class="close-btn" style="position:absolute; top:-5px; right:-5px; background:white; padding:2px; font-size:12px; z-index:1000; cursor:pointer;" title="削除">×</button>
        `;
        
        let currentBase64 = base64;
        div.querySelector('.rotate-btn').onclick = (e) => {
            e.stopPropagation();
            const rotate = async () => {
                if (!div.isConnected) return true;
                const img = div.querySelector('img');
                const rotated = await MaintenanceStore.rotateImageBase64(currentBase64, 90);
                if (!div.isConnected) return true;
                const oldSrc = currentBase64;
                currentBase64 = rotated;
                img.src = rotated;
                if (onRotate) onRotate(oldSrc, rotated);
                return true;
            };
            const pending = (div.pendingPhotoRotation || Promise.resolve(true)).then(ok => ok && rotate()).catch(error => {
                console.error('Rotate failed', error);
                if (div.isConnected) this.showToast?.('写真を回転できませんでした。もう一度お試しください。', 'error');
                return false;
            });
            div.pendingPhotoRotation = pending;
            return pending.finally(() => {
                if (div.pendingPhotoRotation === pending) delete div.pendingPhotoRotation;
            });
        };

        div.querySelector('.close-btn').onclick = (e) => {
            e.stopPropagation();
            if (onRemove) onRemove(currentBase64);
            div.remove();
        };

        return div;
    }

    getPhotoManagerItemById(id = '') {
        const targetId = String(id || '');
        if (!targetId || typeof this.collectPhotoManagerItems !== 'function') return null;
        return this.collectPhotoManagerItems().find(item => String(item.id || '') === targetId) || null;
    }

    createHistoryPhotoReference(item = {}) {
        const libraryRef = this.createPhotoManagerImageReference?.(item);
        if (libraryRef) return libraryRef;
        if (!item?.id) return null;
        return {
            source: 'photoManager',
            id: item.id,
            name: this.getPhotoManagerName?.(item) || item.defaultName || item.title || item.name || ''
        };
    }

    getHistoryPhotoSrc(photo) {
        if (!photo) return '';
        if (typeof photo === 'string') return photo;
        if (photo.src) return photo.src;
        const id = photo.id || photo.photoManagerId;
        if (photo.source === 'photoManager' || photo.photoManagerId) {
            return this.getPhotoManagerLibraryReferenceById?.(id)?.photo?.src
                || this.getPhotoManagerItemById(id)?.src
                || '';
        }
        return '';
    }

    getResolvedHistoryPhotoSources(photos = []) {
        return (photos || [])
            .map(photo => this.getHistoryPhotoSrc?.(photo) || '')
            .filter(Boolean);
    }

    getHistoryPhotosForSave() {
        return (this._tempPhotos || []).filter(photo => {
            if (typeof photo === 'string') return !!photo;
            if (!photo || typeof photo !== 'object') return false;
            if (photo.source === 'photoManagerVideo' && photo.videoId) return true;
            if (photo.source === 'photoManager' && photo.id) return true;
            if (photo.photoManagerId) return true;
            return !!photo.src;
        });
    }

    appendHistoryPhotoPreview(preview, photo, size = 80, index = this._tempPhotos.length - 1) {
        if (!preview) return;
        const photos = this._tempPhotos;
        let div;
        const notify = () => preview.dispatchEvent(new Event('input', { bubbles: true }));
        const remove = () => {
            if (photos !== this._tempPhotos) return;
            const at = Number(div.dataset.historyPhotoIndex);
            photos.splice(at, 1);
            for (const other of preview.querySelectorAll('[data-history-photo-index]')) {
                const position = Number(other.dataset.historyPhotoIndex);
                if (position > at) other.dataset.historyPhotoIndex = String(position - 1);
            }
            notify();
        };
        if (photo?.source === 'photoManagerVideo' && photo?.videoId) {
            div = this.createRegisteredVideoAttachmentPreview?.(photo, remove, size);
        } else {
            const src = this.getHistoryPhotoSrc(photo);
            if (!src) return;
            div = this.createPhotoPreviewElement(src, remove, (_oldSrc, newSrc) => {
                if (photos !== this._tempPhotos) return;
                const at = Number(div.dataset.historyPhotoIndex);
                const current = photos[at];
                if (typeof current === 'string') {
                    photos[at] = newSrc;
                } else {
                    const local = { ...current, src: newSrc };
                    if (current.source === 'photoManager' || current.photoManagerId) {
                        delete local.source;
                        delete local.id;
                        delete local.photoManagerId;
                    }
                    photos[at] = local;
                }
                notify();
            }, size);
        }
        if (div) {
            div.dataset.historyPhotoIndex = String(index);
            preview.appendChild(div);
        }
    }

    normalizeGuidePhoto(photo) {
        if (typeof photo === 'string') return { src: photo, marks: [], printSize: 72 };
        if (photo?.source === 'photoManagerVideo' || String(photo?.videoId ?? '')) {
            const videoId = String(photo.videoId ?? '') || String(photo.id ?? '');
            const video = this.getPhotoManagerVideo ? this.getPhotoManagerVideo(videoId)
                : store.activeData.photoManagerVideos?.find(item => String(item.id) === videoId);
            return {
                src: '',
                source: 'photoManagerVideo',
                videoId,
                name: photo?.name || video?.name || video?.fileName || '動画',
                thumbnailUrl: video?.thumbnailUrl || photo?.thumbnailUrl || '',
                marks: [],
                printSize: 72
            };
        }
        return {
            src: photo?.src || photo?.url || photo?.data || '',
            marks: Array.isArray(photo?.marks) ? photo.marks : [],
            ...(photo?.attachmentKey ? { attachmentKey: photo.attachmentKey } : {}),
            ...(photo?.globalMarks?.length ? { globalMarks: photo.globalMarks } : {}),
            printSize: Math.max(20, Math.min(100, Number(photo?.printSize) || 72))
        };
    }

    getGuidePhotoSrc(photo) {
        return this.normalizeGuidePhoto(photo).src;
    }

    getGuidePhotoAttachmentKey(photo, index) {
        // Existing photo-manager annotations use the original slot and source hash.
        return photo?.attachmentKey || `${index}|${this.hashPhotoManagerSrc(this.getGuidePhotoSrc(photo))}`;
    }

    getGuidePhotoManagerId(recordId, photo, index) {
        return `guide|${String(recordId).replaceAll('|', '_')}|${this.getGuidePhotoAttachmentKey(photo, index)}`;
    }

    getGuidePhotoRenderItem(photo, recordId, index, department = store.activeData) {
        const normalized = this.normalizeGuidePhoto(photo);
        const id = recordId != null && normalized.src ? this.getGuidePhotoManagerId(recordId, normalized, index) : '';
        return {
            ...normalized, source: 'guide',
            managerMarks: department.photoManagerOverlays?.[id] || [],
            managerGlobalMarks: department.photoManagerEditorGlobals?.[id] || []
        };
    }

    guidePhotoHasAnnotations(item) {
        return !!(item.marks?.length || item.globalMarks?.length || item.managerMarks?.length || item.managerGlobalMarks?.length);
    }

    spliceGuidePhotos(guide, index, deleteCount, ...added) {
        const photos = guide.photos || [];
        const previousCount = photos.length;
        // Pin legacy identities before their slots move, including duplicate images.
        const next = photos.map((photo, i) => {
            if (i < index || photo?.attachmentKey || !this.getGuidePhotoSrc(photo)) return photo;
            return { ...(typeof photo === 'string' ? { src: photo } : photo), attachmentKey: this.getGuidePhotoAttachmentKey(photo, i) };
        });
        next.splice(index, deleteCount, ...added);
        guide.photos = next;
        if (added.length || (deleteCount && index < previousCount)) guide.updatedAt = new Date().toISOString();
        const renumber = (token, digits) => {
            const number = Number(digits);
            if (number <= index || number > previousCount) return token;
            if (number <= index + deleteCount) return '（写真削除済み）';
            return `[[写真${number - deleteCount + added.length}]]`;
        };
        const tokens = /\[\[写真(\d+)\]\]/g;
        if (typeof guide.text === 'string') guide.text = guide.text.replace(tokens, renumber);
        if (typeof guide.html === 'string') guide.html = this.joinGuidePhotoTokenMarkup(guide.html).replace(tokens, renumber);
    }

    getGuideImageCompressionPreset() {
        const saved = localStorage.getItem('guide_image_compression_preset') || 'standard';
        return ['light', 'standard', 'high'].includes(saved) ? saved : 'standard';
    }

    getGuideImageCompressionPresetOptions() {
        return {
            light: { key: 'light', label: '軽量', maxEdge: 1280, quality: 0.78 },
            standard: { key: 'standard', label: '標準', maxEdge: 1600, quality: 0.82 },
            high: { key: 'high', label: '高画質', maxEdge: 2000, quality: 0.88 }
        };
    }

    setGuideImageCompressionPreset(preset = 'standard') {
        const options = this.getGuideImageCompressionPresetOptions();
        const key = options[preset] ? preset : 'standard';
        localStorage.setItem('guide_image_compression_preset', key);
        this.updateGuideImageCompressionPresetControls?.();
    }

    getGuideImageCompressionOptions() {
        const presets = this.getGuideImageCompressionPresetOptions();
        return presets[this.getGuideImageCompressionPreset()] || presets.standard;
    }

    estimateGuideImageDataUrlBytes(src = '') {
        return store.estimateDataUrlBytes?.(src) || Math.round(String(src || '').length * 0.75);
    }

    async compressGuideImageDataUrl(src = '', options = this.getGuideImageCompressionOptions()) {
        if (!store.isImageDataUrl?.(src)) return { src, changed: false, beforeBytes: 0, afterBytes: 0 };
        const beforeBytes = this.estimateGuideImageDataUrlBytes(src);
        const img = new Image();
        const loaded = new Promise(resolve => {
            img.onload = () => resolve(true);
            img.onerror = () => resolve(false);
        });
        img.src = src;
        if (!await loaded) return { src, changed: false, beforeBytes, afterBytes: beforeBytes };
        const width = img.naturalWidth || img.width || 1;
        const height = img.naturalHeight || img.height || 1;
        const maxEdge = Math.max(320, Number(options.maxEdge) || 1600);
        const scale = Math.min(1, maxEdge / Math.max(width, height));
        const nextWidth = Math.max(1, Math.round(width * scale));
        const nextHeight = Math.max(1, Math.round(height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = nextWidth;
        canvas.height = nextHeight;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const hasAlpha = MaintenanceStore.canvasHasTransparency?.(ctx, canvas.width, canvas.height);
        const compressed = hasAlpha
            ? canvas.toDataURL('image/png')
            : canvas.toDataURL('image/jpeg', Math.max(0.5, Math.min(0.95, Number(options.quality) || 0.82)));
        const afterBytes = this.estimateGuideImageDataUrlBytes(compressed);
        if (afterBytes >= beforeBytes && scale >= 1) return { src, changed: false, beforeBytes, afterBytes: beforeBytes };
        return { src: afterBytes < beforeBytes ? compressed : src, changed: afterBytes < beforeBytes, beforeBytes, afterBytes: Math.min(afterBytes, beforeBytes) };
    }

    async prepareGuidePhotoFromFile(file) {
        const src = await MaintenanceStore.readImageAsDataUrl(file);
        const result = await this.compressGuideImageDataUrl(src);
        return {
            photo: { src: result.src, marks: [], printSize: 72 },
            beforeBytes: result.beforeBytes,
            afterBytes: result.afterBytes,
            changed: result.changed
        };
    }

    async prepareGuidePhotoFromManagerItem(item) {
        const result = item.src.startsWith('blob:')
            ? await this.prepareGuidePhotoFromFile(await (await fetch(item.src)).blob())
            : { photo: this.normalizeGuidePhoto(item.src) };
        if (!this.guidePhotoHasAnnotations(item)) return result;

        // Blank compositions already have their own drawing in the saved image.
        // Copy only the separate annotation layers that the photo manager would render.
        const copyLayer = marks => {
            if (!marks?.length) return [];
            const copied = store.cloneStoredData(this.expandShiftPhotoCompareMarkImageRefs(marks));
            if (item.source !== 'guide') {
                for (const mark of copied) {
                    if (!(Number(mark.wrapWidth) > 0)) mark.wrapWidth = 1000;
                    if (!(Number(mark.wrapHeight) > 0)) mark.wrapHeight = 840;
                }
            }
            return copied;
        };
        const nativeMarks = copyLayer(item.marks);
        result.managerMarks = copyLayer(item.managerMarks);
        if (item.source === 'library') result.managerMarks = nativeMarks.concat(result.managerMarks);
        else result.photo.marks = nativeMarks;
        result.managerGlobalMarks = copyLayer(item.managerGlobalMarks);
        if (item.globalMarks?.length) {
            if (item.source === 'shift') {
                await window.maintenanceLazyFeatures?.loadNotebook?.();
                const img = await this.loadPhotoManagerImage(item.src);
                const marks = store.cloneStoredData(this.expandShiftPhotoCompareMarkImageRefs(item.globalMarks));
                result.photo.globalMarks = marks.flatMap(mark => {
                    const geometry = this.getPhotoManagerMarkGeometry(mark, img, item, true);
                    if (!geometry) return [];
                    const { layer, image } = geometry;
                    // Preserve the selected photo's rectangle within its original notebook grid.
                    mark.wrapWidth = layer.width;
                    mark.wrapHeight = layer.height;
                    mark.photoFrames = [{ index: 0, x: (image.left - layer.left) / layer.width, y: (image.top - layer.top) / layer.height,
                        width: image.width / layer.width, height: image.height / layer.height }];
                    for (const key of ['anchorPhotoIndex', 'mosaicPhotoIndex']) if (Number.isInteger(mark[key])) mark[key] = 0;
                    return [mark];
                });
            } else result.photo.globalMarks = copyLayer(item.globalMarks);
        }
        return result;
    }

    createGuidePhotoAttachment(prepared, department, recordId) {
        const photo = { ...prepared.photo, attachmentKey: store.generateId() };
        const id = this.getGuidePhotoManagerId(recordId, photo);
        // Keep photo-manager edits editable on this guide, independently of the source.
        if (prepared.managerMarks?.length) (department.photoManagerOverlays ||= {})[id] = prepared.managerMarks;
        if (prepared.managerGlobalMarks?.length) (department.photoManagerEditorGlobals ||= {})[id] = prepared.managerGlobalMarks;
        return photo;
    }

    async attachGuidePhotos(input, libraryItems = null) {
        const field = input.closest('#modal-container[data-modal-type="guide"]')?.querySelector('#g-h-id');
        const sources = libraryItems || Array.from(input.files || []);
        if (!field || !sources.length || input.disabled) return false;
        const departmentId = field.dataset.department;
        if (departmentId !== String(store.data.currentDepartmentId)) return false;
        const department = store.activeData;
        const records = field.dataset.draft === 'true' ? department.manualGuideDrafts : department.history;
        const record = records?.find(item => String(item.id) === field.value);
        if (!record) return false;
        const originalGuide = record.guide;
        const selectedGuide = this.getGuideDraftFromModal(record, field);
        const openField = () => {
            const current = document.querySelector('#modal-container[data-modal-type="guide"] #g-h-id');
            return current?.value === field.value && current.dataset.department === departmentId
                && String(store.data.currentDepartmentId) === departmentId ? current : null;
        };
        input.disabled = true;
        try {
            const results = [];
            for (const source of sources) {
                results.push(libraryItems ? await this.prepareGuidePhotoFromManagerItem(source) : await this.prepareGuidePhotoFromFile(source));
            }
            await store.runAtomicSaveBatch(() => {
                if (store.data.deptData[departmentId] !== department
                    || (!department.history?.includes(record) && !department.manualGuideDrafts?.includes(record))
                    || (originalGuide && !record.guide)) throw new Error('選択した手順書が変更または削除されました。');
                const current = openField();
                let latest = record.guide === originalGuide ? selectedGuide : record.guide;
                if (current) latest = this.getGuideDraftFromModal(record, current);
                record.guide = {
                    ...latest, updatedAt: new Date().toISOString(),
                    photos: [...(latest.photos || []), ...results.map(result => this.createGuidePhotoAttachment(result, department, record.id))]
                };
                if (current) this._tempPhotos = record.guide.photos.slice();
            });
            if (openField()) this.renderGuidePhotoPreviews();
            this.showGuideImageCompressionNotice(results);
            if (store.activeData === department) {
                this.renderHistory?.();
                this.renderGuides?.();
            }
            return true;
        } catch (error) {
            const current = openField();
            if (current) {
                const latest = (current.dataset.draft === 'true' ? store.activeData.manualGuideDrafts : store.activeData.history)
                    ?.find(item => String(item.id) === field.value);
                this._tempPhotos = [...(latest?.guide?.photos || selectedGuide.photos)];
                this.renderGuidePhotoPreviews();
            }
            this.showToast(`手順書「${selectedGuide.title}」に写真を保存できませんでした。${error.message}`, 'error');
            return false;
        } finally {
            input.value = '';
            input.disabled = false;
        }
    }

    showGuideImageCompressionNotice(results = []) {
        const savedBytes = results.reduce((sum, result) => sum + Math.max(0, (result.beforeBytes || 0) - (result.afterBytes || 0)), 0);
        if (savedBytes > 0) {
            this.showToast?.(`手順書画像を約${this.formatExportBytes?.(savedBytes) || savedBytes + 'B'}軽量化しました`, 'success');
        }
    }

    getGuideImageCompressionPresetHtml() {
        const active = this.getGuideImageCompressionPreset();
        const presets = Object.values(this.getGuideImageCompressionPresetOptions());
        return `
            <div class="guide-compress-preset" data-guide-compress-preset>
                ${presets.map(preset => `
                    <button type="button" class="${active === preset.key ? 'active' : ''}" onclick="app.setGuideImageCompressionPreset('${preset.key}')">
                        <b>${this.escapeHtml(preset.label)}</b>
                        <span>長辺${preset.maxEdge}px</span>
                    </button>
                `).join('')}
            </div>
        `;
    }

    updateGuideImageCompressionPresetControls() {
        const active = this.getGuideImageCompressionPreset();
        document.querySelectorAll('[data-guide-compress-preset] button').forEach(button => {
            button.classList.toggle('active', button.getAttribute('onclick')?.includes(`'${active}'`));
        });
    }

    rotateGuidePhotoMarks(marks, size) {
        const present = value => value != null && value !== '' && Number.isFinite(Number(value));
        const turnAngle = angle => ((Number(angle) || 0) + 90) % 360;
        const turnPoint = point => ({ ...point, x: 100 - Number(point.y), y: Number(point.x) });
        return marks.map(mark => {
            const next = {
                ...mark, wrapWidth: Number(mark.wrapHeight) || size.height, wrapHeight: Number(mark.wrapWidth) || size.width,
                x: 100 - (Number(mark.y) || 0), y: Number(mark.x) || 0
            };
            // Paths store their orientation in their vertices. Other marks rotate around their anchor.
            if (!this.isShiftPhotoComparePointPathMode(mark.mode)) next.angle = turnAngle(mark.angle);
            for (const [x, y] of [['imageX', 'imageY'], ['animationEndX', 'animationEndY'],
                ['animationEndImageX', 'animationEndImageY'], ['regionCommentAnchorX', 'regionCommentAnchorY']]) {
                if (present(mark[x]) && present(mark[y])) {
                    next[x] = 100 - Number(mark[y]);
                    next[y] = Number(mark[x]);
                }
            }
            if (present(mark.animationEndAngle)) next.animationEndAngle = turnAngle(mark.animationEndAngle);
            if (Number(mark.imageDisplayWidth) > 0) {
                next.imageDisplayWidth = Number(mark.imageDisplayHeight) || mark.imageDisplayWidth * size.height / size.width;
                next.imageDisplayHeight = Number(mark.imageDisplayWidth);
            }
            for (const field of ['points', 'freehandSourcePoints', 'imagePoints']) {
                if (Array.isArray(mark[field])) next[field] = mark[field].map(turnPoint);
            }
            if (Array.isArray(mark.polylineRegionFills)) next.polylineRegionFills = mark.polylineRegionFills.map(fill =>
                present(fill.centerX) && present(fill.centerY) ? { ...fill, centerX: 100 - fill.centerY, centerY: fill.centerX } : fill);
            if (Array.isArray(mark.photoFrames)) next.photoFrames = mark.photoFrames.map(frame => ({
                ...frame, x: 1 - frame.y - frame.height, y: frame.x, width: frame.height, height: frame.width
            }));
            return next;
        });
    }

    async editGuidePhotoAttachment(field, index, photo, rotate = false) {
        if (!field) return false;
        const key = this.getGuidePhotoAttachmentKey(photo, index);
        let previous, editor;
        const isCurrent = () => field.isConnected && field.dataset.department === String(store.data.currentDepartmentId)
            && field === document.querySelector('#modal-container[data-modal-type="guide"] #g-h-id');
        try {
            let compressed, size;
            if (rotate) {
                const [rotated, originalSize] = await Promise.all([
                    MaintenanceStore.rotateImageBase64(photo.src, 90), this.getImageNaturalSize(photo.src)
                ]);
                compressed = await this.compressGuideImageDataUrl(rotated);
                size = originalSize;
            }
            await store.runAtomicSaveBatch(() => {
                const records = field.dataset.draft === 'true' ? store.activeData.manualGuideDrafts : store.activeData.history;
                const record = records?.find(row => String(row.id) === field.value);
                const current = this._tempPhotos?.[index];
                if (!isCurrent() || !record || !current || current.src !== photo.src || current.videoId !== photo.videoId
                    || this.getGuidePhotoAttachmentKey(current, index) !== key) throw new Error('選択した写真が変わりました。');
                const guide = this.getGuideDraftFromModal(record, field);
                editor = document.getElementById('g-text');
                previous = { photos: this._tempPhotos, html: editor.innerHTML };
                if (rotate) {
                    const id = this.getGuidePhotoManagerId(record.id, current, index);
                    const rotatedPhoto = { ...current, src: compressed.src, attachmentKey: key, marks: this.rotateGuidePhotoMarks(current.marks, size) };
                    if (current.globalMarks?.length) rotatedPhoto.globalMarks = this.rotateGuidePhotoMarks(current.globalMarks, size);
                    for (const layers of [store.activeData.photoManagerOverlays, store.activeData.photoManagerEditorGlobals]) {
                        if (layers?.[id]?.length) layers[id] = this.rotateGuidePhotoMarks(layers[id], size);
                    }
                    guide.photos[index] = rotatedPhoto;
                } else {
                    this.spliceGuidePhotos(guide, index, 1);
                    editor.innerHTML = guide.html;
                    this._guideEditorRange = null;
                }
                record.guide = guide;
                this._tempPhotos = guide.photos.slice();
                this.renderGuidePhotoPreviews();
            });
            if (compressed) this.showGuideImageCompressionNotice([compressed]);
            if (isCurrent()) {
                if (field.dataset.draft === 'true') this.renderManualGuideDrafts();
                else { this.renderHistory?.(); this.renderGuides?.(); }
            }
            return true;
        } catch (error) {
            if (isCurrent()) {
                if (previous) {
                    this._tempPhotos = previous.photos;
                    editor.innerHTML = previous.html;
                    this.renderGuidePhotoPreviews();
                }
                this.showToast?.(`写真の${rotate ? '回転' : '削除'}を保存できませんでした。${error.message}`, 'error');
            }
            return false;
        }
    }

    async renderGuidePhotoPreviews() {
        const previewContainer = document.getElementById('g-photo-previews');
        if (!previewContainer) return;
        this._tempPhotos = (this._tempPhotos || []).map(photo => this.normalizeGuidePhoto(photo)).filter(photo => photo.src || photo.videoId);
        previewContainer.innerHTML = '';
        if (this._tempPhotos.length > 1) {
            const alignPanel = document.createElement('label');
            alignPanel.className = 'guide-photo-align-height';
            alignPanel.innerHTML = `
                <input type="checkbox" ${this._guidePhotoHeightsAligned ? 'checked' : ''} onchange="app.alignGuidePhotoPrintHeights(this.checked)">
                <span>高さをそろえる</span>
            `;
            previewContainer.appendChild(alignPanel);
        }
        const field = document.getElementById('g-h-id');
        this._tempPhotos.forEach((photo, index) => {
            if (photo.source === 'photoManagerVideo' && photo.videoId) {
                const videoDiv = this.createRegisteredVideoAttachmentPreview?.(photo, () => this.editGuidePhotoAttachment(field, index, photo), 100);
                if (videoDiv) {
                    videoDiv.classList.add('guide-photo-item', 'guide-video-item');
                    videoDiv.dataset.guidePhotoIndex = String(index);
                    previewContainer.appendChild(videoDiv);
                }
                return;
            }
            const div = document.createElement('div');
            const renderItem = this.getGuidePhotoRenderItem(photo, field?.value, index);
            const annotated = this.guidePhotoHasAnnotations(renderItem);
            div.className = `guide-photo-item${annotated ? ' has-photo-marks' : ''}`;
            div.dataset.guidePhotoIndex = String(index);
            div.dataset.shiftPhotoMarks = JSON.stringify(photo.marks || []);
            div.style.position = 'relative';
            div.style.display = 'inline-block';
            div.innerHTML = `
                <div class="img-box" style="width:100px; height:100px; border-radius:4px; overflow:hidden;" title="クリックして記号編集">
                    <img ${annotated ? '' : `src="${this.escapeHtml(photo.src)}"`} alt="写真${index + 1}" style="width:100%; height:100%; object-fit:contain; background:#f8fafc;">
                    <span class="shift-photo-mark-badge"><i class="fa-solid fa-pen"></i></span>
                </div>
                <label class="guide-photo-size-control">
                    <span>印刷</span>
                    <input type="number" min="20" max="100" step="5" value="${photo.printSize}">
                    <b>%</b>
                </label>
                <small class="guide-photo-byte-size">${this.formatExportBytes?.(this.estimateGuideImageDataUrlBytes(photo.src)) || this.estimateGuideImageDataUrlBytes(photo.src) + 'B'}</small>
                <button type="button" class="guide-photo-insert-btn" title="本文に [[写真${index + 1}]] を挿入">[[写真${index + 1}]]</button>
                <button type="button" class="rotate-btn" style="position:absolute; bottom:0; right:0; background:rgba(0,0,0,0.6); color:white; border:none; padding:2px 4px; font-size:12px; cursor:pointer; border-radius:2px;" title="回転"><i class="fa-solid fa-rotate-right"></i></button>
                <button type="button" class="close-btn" style="position:absolute; top:-5px; right:-5px; background:white; padding:2px; font-size:12px; z-index:1000; cursor:pointer;" title="削除">×</button>
            `;
            const previewImg = div.querySelector('.img-box img');
            if (annotated) {
                this.getGuidePrintablePhotoSrc(renderItem).then(src => { previewImg.src = src; })
                    .catch(() => { previewImg.alt = '注記付き写真を表示できませんでした'; });
            }
            div.querySelector('.guide-photo-size-control input').oninput = (e) => {
                this._guidePhotoHeightsAligned = false;
                const alignInput = document.querySelector('.guide-photo-align-height input');
                if (alignInput) alignInput.checked = false;
                const current = this.normalizeGuidePhoto(this._tempPhotos[index]);
                current.printSize = Math.max(20, Math.min(100, Number(e.target.value) || 72));
                this._tempPhotos[index] = current;
                this.autoSaveGuideDraftFromModal();
                this.updateGuidePageBreakGuides();
            };
            div.querySelector('.guide-photo-insert-btn').onclick = (e) => {
                e.stopPropagation();
                this.insertGuidePhotoToken(index + 1);
            };
            div.querySelector('.rotate-btn').onclick = e => {
                e.stopPropagation();
                e.currentTarget.disabled = true;
                this.editGuidePhotoAttachment(field, index, photo, true).finally(() => { div.querySelector('.rotate-btn').disabled = false; });
            };
            div.querySelector('.close-btn').onclick = e => {
                e.stopPropagation();
                this.editGuidePhotoAttachment(field, index, photo);
            };
            previewContainer.appendChild(div);
        });
        this.updateGuidePageBreakGuides();
    }

    insertGuidePhotoToken(photoNumber) {
        const editor = document.getElementById('g-text');
        if (!editor) return;
        const number = Math.max(1, Number(photoNumber) || 1);
        const token = `[[写真${number}]]`;
        this.restoreGuideEditorSelection();
        document.execCommand('insertText', false, token);
        editor.focus();
        editor.dispatchEvent(new Event('input', { bubbles: true }));
    }

    applyGuideTextInlineFormat(kind) {
        const editor = document.getElementById('g-text');
        if (!editor) return;
        this.restoreGuideEditorSelection();
        const selection = window.getSelection();
        if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
            editor.focus();
            return;
        }
        if (kind === 'bold') {
            document.execCommand('bold');
        } else if (kind === 'color') {
            const color = this.getGuideFontColor({ fontColor: document.getElementById('g-font-color')?.value });
            document.execCommand('foreColor', false, color);
        } else if (kind === 'font') {
            const font = this.getGuideFontKey({ fontFamily: document.getElementById('g-font-family')?.value });
            document.execCommand('fontName', false, this.getGuideFontFamilyCss({ fontFamily: font }));
        } else {
            return;
        }
        editor.focus();
        this.rememberGuideEditorSelection();
        editor.dispatchEvent(new Event('input', { bubbles: true }));
        this.autoSaveGuideDraftFromModal();
    }

    rememberGuideEditorSelection() {
        const editor = document.getElementById('g-text');
        const selection = window.getSelection();
        if (!editor || !selection || selection.rangeCount === 0) return;
        const range = selection.getRangeAt(0);
        if (editor.contains(range.commonAncestorContainer)) this._guideEditorRange = range.cloneRange();
    }

    restoreGuideEditorSelection() {
        const editor = document.getElementById('g-text');
        if (!editor || !this._guideEditorRange) {
            editor?.focus();
            return;
        }
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(this._guideEditorRange);
    }

    async alignGuidePhotoPrintHeights(enabled = true) {
        this._guidePhotoHeightsAligned = !!enabled;
        if (!enabled) {
            this.renderGuidePhotoPreviews();
            return;
        }
        const field = document.getElementById('g-h-id');
        const source = this._tempPhotos;
        const attachments = (source || []).map(photo => this.normalizeGuidePhoto(photo)).filter(photo => photo.src || photo.videoId);
        const photos = attachments.filter(photo => photo.src);
        if (photos.length < 2) return;
        const sizes = await Promise.all(photos.map(photo => this.getImageNaturalSize(photo.src)));
        if (!field?.closest('#modal-container[data-modal-type="guide"]') || source !== this._tempPhotos || !this._guidePhotoHeightsAligned) return;
        const renderedHeights = photos.map((photo, index) => {
            const size = sizes[index];
            const printSize = Math.max(20, Math.min(100, Number(photo.printSize) || 72));
            return size.height > 0 ? printSize * size.height / Math.max(1, size.width) : printSize;
        });
        const targetHeight = Math.min(...renderedHeights.filter(value => Number.isFinite(value) && value > 0));
        if (!Number.isFinite(targetHeight) || targetHeight <= 0) return;
        let imageIndex = 0;
        this._tempPhotos = attachments.map(photo => {
            if (!photo.src) return photo;
            const size = sizes[imageIndex++];
            const nextSize = size.height > 0 ? targetHeight * Math.max(1, size.width) / size.height : Number(photo.printSize) || 72;
            return {
                ...photo,
                printSize: Math.max(20, Math.min(100, Math.round(nextSize)))
            };
        });
        this.autoSaveGuideDraftFromModal();
        this.renderGuidePhotoPreviews();
    }

    previousGuideSnapshot(record) {
        const guide = record.guide;
        const snapshot = this.normalizeGuideRevision(guide);
        // A rotated attachment can keep its ID while its image and annotations change.
        snapshot.layers = snapshot.photos.map((photo, i) => {
            if (!photo.src) return null;
            const { managerMarks, managerGlobalMarks } = this.getGuidePhotoRenderItem(photo, record.id, i);
            return { managerMarks, managerGlobalMarks };
        });
        return structuredClone(snapshot);
    }

    prepareGuideWrite(record, next, { draft = false, auto = false, explicitNote = false } = {}) {
        const old = record.guide;
        if (draft || !old || typeof old !== 'object') {
            return { ...next, version: 'v1.0', revisions: [], ...(auto && !draft ? { revisionPending: true } : {}) };
        }
        const revisions = old.revisionPending ? (old.revisions || []).slice(-1) : [this.previousGuideSnapshot(record)];
        if (auto) {
            return { ...next, revisionPending: true, version: old.version || 'v1.0', revisions };
        }
        const { revisionPending, pendingChangeNote, ...body } = next;
        // Clicking Save on an unchanged document must not consume its single undo slot.
        if (!old.revisionPending && !explicitNote) {
            const lhs = this.normalizeGuideRevision(old);
            const rhs = this.normalizeGuideRevision(body);
            const fields = ['title', 'text', 'html', 'author', 'tags', 'fontSize', 'photos'];
            if (fields.every(k => JSON.stringify(lhs[k]) === JSON.stringify(rhs[k]))) return old;
        }
        return { ...body, version: `v${this.getNextGuideVersion(old).toFixed(1)}`, revisions };
    }

    getGuideDraftFromModal(record, field) {
        const draft = field.dataset.draft === 'true';
        const oldGuide = record.guide || {};
        const html = this.getGuideEditorHtml();
        const text = this.getGuideTextFromRichHtml(html);
        const titleInput = document.getElementById('g-title')?.value;
        const title = titleInput !== undefined ? titleInput.trim() : (oldGuide.title || '');
        const author = document.getElementById('g-author')?.value ?? oldGuide.author ?? '';
        const fontSize = this.getGuideFontSize({ fontSize: document.getElementById('g-font-size')?.value ?? oldGuide.fontSize });
        const tagsInput = document.getElementById('g-tags')?.value;
        const tags = tagsInput !== undefined
            ? tagsInput.split(/[,，、\s]+/).map(tag => tag.trim()).filter(Boolean)
            : (Array.isArray(oldGuide.tags) ? oldGuide.tags : []);
        const changeNote = document.getElementById('g-change-note')?.value || '';
        return this.prepareGuideWrite(record, {
            ...oldGuide,
            title,
            text,
            html,
            author,
            tags,
            fontSize,
            photos: (this._tempPhotos || []).map(photo => this.normalizeGuidePhoto(photo)).filter(photo => photo.src || photo.videoId),
            version: oldGuide.version || 'v1.0',
            updatedAt: new Date().toISOString(),
            changeNote: draft ? changeNote : oldGuide.changeNote || '自動保存',
            ...(!draft ? { pendingChangeNote: changeNote } : {})
        }, { draft, auto: true });
    }

    autoSaveGuideDraftFromModal() {
        const field = document.querySelector('#modal-container[data-modal-type="guide"] #g-h-id');
        if (!field || this._modalSaveInProgress || field.dataset.department !== String(store.data.currentDepartmentId)) return;
        const draft = field.dataset.draft === 'true';
        const records = draft ? store.activeData.manualGuideDrafts : store.activeData.history;
        const record = records?.find(item => String(item.id) === field.value);
        if (!record) return;
        record.guide = this.getGuideDraftFromModal(record, field);
        const saved = store.save();
        saved.catch(() => {});
        if (draft) this.renderManualGuideDrafts();
        else {
            this.renderHistory?.();
            this.renderGuides?.();
        }
        return saved;
    }

    getImageNaturalSize(src) {
        return new Promise(resolve => {
            const img = new Image();
            img.onload = () => resolve({ width: img.naturalWidth || img.width || 1, height: img.naturalHeight || img.height || 1 });
            img.onerror = () => resolve({ width: 1, height: 1 });
            img.src = src;
        });
    }

    getGuidePhotoNaturalSizeSync(src) {
        if (!src) return { width: 1, height: 1 };
        if (!this._guidePhotoSizeCache) this._guidePhotoSizeCache = new Map();
        const cached = this._guidePhotoSizeCache.get(src);
        if (cached) return cached;
        const pendingSize = { width: 1, height: 1, pending: true };
        this._guidePhotoSizeCache.set(src, pendingSize);
        const img = new Image();
        img.onload = () => {
            this._guidePhotoSizeCache.set(src, {
                width: img.naturalWidth || img.width || 1,
                height: img.naturalHeight || img.height || 1
            });
            this.updateGuidePageBreakGuides();
        };
        img.onerror = () => {
            this._guidePhotoSizeCache.set(src, { width: 1, height: 1 });
        };
        img.src = src;
        return pendingSize;
    }

    async rotateSinglePhotoField(hiddenInputId, previewContainerId) {
        const hiddenInput = document.getElementById(hiddenInputId);
        const preview = document.getElementById(previewContainerId);
        if (!hiddenInput || !hiddenInput.value) return;
        if (hiddenInput.readPhoto) return hiddenInput.readPhoto(() => MaintenanceStore.rotateImageBase64(hiddenInput.value, 90));
        
        try {
            const rotated = await MaintenanceStore.rotateImageBase64(hiddenInput.value, 90);
            hiddenInput.value = rotated;
            preview.innerHTML = `<img src="${rotated}" style="width:100%; height:100%; object-fit:cover;">`;
        } catch(err) {
            console.error('Rotate failed', err);
        }
    }

    clearSinglePhotoField(hiddenInputId, previewContainerId, fileInputId = '') {
        const hiddenInput = document.getElementById(hiddenInputId);
        const preview = document.getElementById(previewContainerId);
        const fileInput = fileInputId ? document.getElementById(fileInputId) : null;
        if (!hiddenInput || !preview) return;
        if (hiddenInput.value && !confirm('登録画像を削除しますか？\n保存するまでは確定されません。')) return;

        fileInput?.cancelPhotoRead?.();
        hiddenInput.value = '';
        if (fileInput) fileInput.value = '';
        preview.innerHTML = '<i class="fa-solid fa-camera" style="font-size:1.5rem; color:#cbd5e1;"></i>';
        const actionRoot = fileInput?.parentElement || preview.parentElement;
        actionRoot?.querySelector('.f-rotate-btn')?.style?.setProperty('display', 'none');
        actionRoot?.querySelector('.f-delete-photo-btn')?.style?.setProperty('display', 'none');
    }

    initGlobalImageZoom() {
        const preview = document.getElementById('global-image-preview');
        const img = document.getElementById('global-image-target');
        if (!preview || !img) return;
        this.imagePreviewLocked = false;
        this.currentGlobalPreviewBox = null;
        const storageKey = 'maintenanceGlobalImagePreviewSize';
        const clampPreviewSize = (value) => Math.min(1200, Math.max(120, Number(value) || 320));
        const getPreviewSize = () => clampPreviewSize(localStorage.getItem(storageKey));
        const setPreviewSize = (value) => {
            const size = clampPreviewSize(value);
            localStorage.setItem(storageKey, String(size));
            return size;
        };

        const showPreview = (imgBox) => {
            if (!imgBox) return;
            const targetImg = imgBox.querySelector('img');
            if (!targetImg || !targetImg.src) return;
            const rect = targetImg.getBoundingClientRect();
            const naturalW = targetImg.naturalWidth || rect.width || 1;
            const naturalH = targetImg.naturalHeight || rect.height || 1;
            img.src = targetImg.src;
            this.currentGlobalPreviewBox = imgBox;

            preview.style.left = rect.left + 'px';
            preview.style.top = rect.top + 'px';
            preview.style.width = rect.width + 'px';
            preview.style.height = rect.height + 'px';
            preview.style.transform = 'none';

            const isShiftNotebookPhoto = !!imgBox.closest('.shift-photo-previews') || !!imgBox.closest('.guide-photo-previews') || !!imgBox.closest('.notebook-search-photos') || !!imgBox.closest('.shift-fullscreen-photos-wrapper');
            if (isShiftNotebookPhoto) {
                preview.classList.add('contain-mode');
            } else {
                preview.classList.remove('contain-mode');
            }
            const targetMax = getPreviewSize();
            const margin = 20;
            const winW = window.innerWidth;
            const winH = window.innerHeight;
            const maxW = Math.max(120, Math.min(targetMax, winW - margin * 2));
            const maxH = Math.max(120, Math.min(targetMax, winH - margin * 2));
            const fitScale = Math.min(maxW / naturalW, maxH / naturalH);
            const zoomedW = Math.max(90, Math.round(naturalW * fitScale));
            const zoomedH = Math.max(60, Math.round(naturalH * fitScale));

            let centerX = rect.left + rect.width / 2;
            let centerY = rect.top + rect.height / 2;

            if (centerX - zoomedW / 2 < margin) centerX = zoomedW / 2 + margin;
            if (centerX + zoomedW / 2 > winW - margin) centerX = winW - zoomedW / 2 - margin;
            if (centerY - zoomedH / 2 < margin) centerY = zoomedH / 2 + margin;
            if (centerY + zoomedH / 2 > winH - margin) centerY = winH - zoomedH / 2 - margin;

            preview.classList.remove('hidden');
            requestAnimationFrame(() => {
                preview.style.left = (centerX - zoomedW / 2) + 'px';
                preview.style.top = (centerY - zoomedH / 2) + 'px';
                preview.style.width = zoomedW + 'px';
                preview.style.height = zoomedH + 'px';
                preview.style.transform = 'none';
            });
        };

        const hidePreview = () => {
            preview.classList.add('hidden');
            preview.classList.remove('locked');
            preview.style.transform = 'none';
            this.imagePreviewLocked = false;
            this.currentGlobalPreviewBox = null;
        };

        document.addEventListener('wheel', (e) => {
            if (preview.classList.contains('hidden') || !this.currentGlobalPreviewBox) return;
            e.preventDefault();
            const delta = e.deltaY < 0 ? 60 : -60;
            setPreviewSize(getPreviewSize() + delta);
            showPreview(this.currentGlobalPreviewBox);
        }, { passive: false });

        document.addEventListener('mouseover', (e) => {
            if (this.imagePreviewLocked) return;
            const imgBox = e.target.closest('.img-box');
            if (!imgBox) return;
            showPreview(imgBox);
        });

        document.addEventListener('mouseout', (e) => {
            if (this.imagePreviewLocked) return;
            const imgBox = e.target.closest('.img-box');
            if (imgBox && !e.relatedTarget?.closest('.img-box')) {
                hidePreview();
            }
        });

        document.addEventListener('click', (e) => {
            if (e.target.closest('#global-image-preview-close')) {
                e.stopPropagation();
                hidePreview();
                return;
            }
            const imgBox = e.target.closest('.img-box');
            if (imgBox) {
                e.stopPropagation();
                showPreview(imgBox);
                this.imagePreviewLocked = true;
                preview.classList.add('locked');
                return;
            }
            if (this.imagePreviewLocked) hidePreview();
        });
    }

    resizeImage(file, maxWidth = 800, quality = 0.7) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = (event) => {
                const img = new Image();
                img.src = event.target.result;
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    let width = img.width;
                    let height = img.height;

                    if (width > maxWidth) {
                        height = Math.round((height * maxWidth) / width);
                        width = maxWidth;
                    }

                    canvas.width = Math.max(1, Math.round(width));
                    canvas.height = Math.max(1, Math.round(height));
                    const ctx = canvas.getContext('2d', { willReadFrequently: true });
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    const hasAlpha = MaintenanceStore.canvasHasTransparency?.(ctx, canvas.width, canvas.height);
                    resolve(hasAlpha ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', quality));
                };
            };
        });
    }

    // Normalization helpers
    static toFullWidth(str) {
        if (!str) return '';
        return str.replace(/[!-~]/g, s => String.fromCharCode(s.charCodeAt(0) + 0xFEE0));
    }

    static toFullWidthUpper(str) {
        if (!str) return '';
        return this.toFullWidth(str).toUpperCase();
    }

    static toHalfWidthLower(str) {
        if (!str) return '';
        // Convert full-width space to half-width space first
        const s = str.replace(/　/g, ' ');
        const half = s.replace(/[！-～]/g, s => String.fromCharCode(s.charCodeAt(0) - 0xFEE0));
        return half.toLowerCase().trim();
    }

    confirmPartEditorExit(proceed, allowSave = true, nextAction = '', canDiscard = null) {
        if (this._modalSaveInProgress || document.getElementById('part-leave-confirm')) return true;
        if (canDiscard && !canDiscard()) return true;
        const form = document.querySelector('#modal-container[data-modal-type="part-master"] #part-master-form');
        if (!form || (!this.hasModalUnsavedChanges({ ignorePartIdentity: !allowSave }) && !form.pendingProfilePhoto)) return false;
        const prompt = document.createElement('dialog');
        prompt.className = 'part-catalog-dialog';
        prompt.id = 'part-leave-confirm';
        prompt.setAttribute('aria-labelledby', 'part-leave-title');
        prompt.innerHTML = `
            <h2 id="part-leave-title">未保存の部品情報があります</h2>
            <p>${nextAction ? '変更を保存してから「' + this.escapeHtml(nextAction) + '」を開きますか？'
                : allowSave ? '変更を保存してから代替品を設定しますか？' : '入力内容を破棄して登録済みの部品を開きますか？'}</p>
            ${nextAction && ['pm-stock', 'pm-used-stock'].some(id => {
                const field = form.querySelector('#' + id);
                return field && field.value !== field.dataset.originalStock;
            }) ? '<p>在庫数を直接変更した分は保存時に反映されます。同じ増減を重ねて登録しないでください。</p>' : ''}
            <div class="part-supplier-actions">
                <button type="button" class="secondary-btn" data-back>編集に戻る</button>
                ${nextAction ? '' : '<button type="button" class="secondary-btn" data-discard>変更を破棄して進む</button>'}
                ${allowSave ? '<button type="button" class="primary-btn" data-save>保存して進む</button>' : ''}
            </div>`;
        const version = this._modalSnapshotVersion;
        prompt.onclose = async () => {
            prompt.remove();
            if (version !== this._modalSnapshotVersion || !form.isConnected) return;
            if (prompt.returnValue === 'save') {
                if (!await this.saveModalData('part-master')) return;
            } else if (prompt.returnValue === 'discard') {
                if (canDiscard && !canDiscard()) return;
                this.closeModal();
            } else return;
            proceed();
        };
        prompt.querySelector('[data-back]').onclick = () => prompt.close();
        if (!nextAction) prompt.querySelector('[data-discard]').onclick = () => prompt.close('discard');
        if (allowSave) prompt.querySelector('[data-save]').onclick = () => prompt.close('save');
        document.body.append(prompt);
        prompt.showModal();
        return true;
    }

    openSubstituteModal(oldName, oldModel) {
        if (this.confirmPartEditorExit(() => this.openSubstituteModal(oldName, oldModel))) return;
        const source = store.getPartMaster(oldName, oldModel);
        const e = value => this.escapeHtml(String(value ?? ''));
        const stock = Number(source?.stock) || 0;
        const usedStock = MaintenanceStore.partStockBalance(source, 'used');
        const unit = source?.unit || '個';
        this.openModal('substitute', '代替品（型番切替）の設定', () => {
            const content = document.getElementById('modal-content');
            content.innerHTML = `
                <form id="substitute-form">
                    <input type="hidden" id="sub-old-name" value="${e(source?.name || oldName)}">
                    <input type="hidden" id="sub-old-model" value="${e(source?.model ?? oldModel)}">
                    <div style="padding:12px; background:var(--danger-light); border-radius:8px; margin-bottom:20px;">
                        <div style="font-size:0.75rem; color:var(--danger); font-weight:800;">現在の名称・型式 (旧品扱いになります)</div>
                        <div style="font-weight:900;">${e(oldName)} [${e(oldModel)}]　未使用在庫 ${e(stock)} ${e(unit)} ／ 中古在庫 ${e(usedStock ?? '要確認')} ${e(unit)}</div>
                    </div>
                    <div class="form-group">
                        <label for="sub-new-name">新しい部品名 (最新名称) <span style="color:var(--danger)">*</span></label>
                        <input type="text" id="sub-new-name" value="${e(source?.replacedBy?.name || oldName)}" required>
                    </div>
                    <div class="form-group">
                        <label for="sub-new-model">新しい型式 (最新型番) <span style="color:var(--danger)">*</span></label>
                        <input type="text" id="sub-new-model" value="${e(source?.replacedBy?.model)}" placeholder="例: NP-501-A" aria-describedby="sub-target-status" required>
                        <small id="sub-target-status" role="status" style="color:var(--danger)"></small>
                    </div>
                    <div class="form-group">
                        <label for="sub-new-price">新しい標準単価</label>
                        <input type="number" id="sub-new-price" min="0" step="any" placeholder="価格に変更がなければ空欄">
                    </div>
                    <div class="form-group">
                        <label for="sub-transfer-quantity">新型番へ移す未使用在庫数（${e(unit)}）</label>
                        <input type="number" id="sub-transfer-quantity" min="0" max="${Math.max(0, stock)}" step="${MaintenanceStore.stockInputStep(unit)}" value="0" required>
                    </div>
                    <div class="form-group">
                        <label for="sub-transfer-used-quantity">新型番へ移す中古在庫数（${e(unit)}）</label>
                        <input type="number" id="sub-transfer-used-quantity" min="0" max="${usedStock ?? 0}" step="${MaintenanceStore.stockInputStep(unit)}" value="0" required>
                        <small>残りは旧型番の在庫として保管します。</small>
                    </div>
                    <div class="form-group">
                        <label><input type="checkbox" id="sub-keep-source-alert" style="width:auto;" ${source?.replacedBy?.keepSourceAlert ? 'checked' : ''}> 旧型番も発注アラートの対象にする</label>
                        <small>新規の型番には旧型番の発注目安を引き継ぎます。登録済みの型番では、その型番の設定を使います。</small>
                    </div>
                    <p style="font-size:0.75rem; color:var(--text-light); line-height:1.4;">
                        使用実績は新型番にまとめて集計します。入出庫履歴は型番ごとに確認できます。
                    </p>
                </form>
            `;
            const nameField = document.getElementById('sub-new-name');
            const modelField = document.getElementById('sub-new-model');
            const validateTarget = () => {
                const message = store.getPartSubstituteTargetError(nameField.value.trim(), modelField.value.trim());
                modelField.setCustomValidity(message);
                document.getElementById('sub-target-status').textContent = message;
            };
            nameField.addEventListener('input', validateTarget);
            modelField.addEventListener('input', validateTarget);
            validateTarget();
        });
    }

    openPartMasterModal(name, model) {
        const isNew = !name;
        const storedMaster = isNew ? null : store.getPartMaster(name, model);
        const master = MaintenanceStore.partMasterInGrams(storedMaster);
        const displayedStock = MaintenanceStore.partStockBalance(master);
        const displayedUsed = MaintenanceStore.partStockBalance(master, 'used');
        const displayedMinimum = MaintenanceStore.inventoryNumber(master?.minStock ?? 0, true);
        const displayedPrice = master?.priceRaw || (master?.price === 0 && master.priceRaw === '' ? '' : master?.price ?? '');
        
        // Calculate Yearly Costs & Individual Records (only for editing)
        const canonName = isNew ? '' : (master ? master.name : name);
        const canonModel = isNew ? '' : (master ? master.model : model);
        const yearlyCosts = {};
        const usageHistory = [];
        const quantityFormat = new Intl.NumberFormat('ja-JP', { maximumSignificantDigits: 15 });
        
        if (!isNew) {
            const partKey = MaintenanceStore.partIdentityKey(canonName, canonModel);
            const physicalCard = storedMaster && store.getPartUsageMaster(canonName, canonModel) !== storedMaster;
            store.activeData.history.forEach(h => {
                (h.replacedParts || []).forEach(p => {
                    const pMaster = physicalCard ? store.getPartMaster(p.name, p.model) : store.getPartUsageMaster(p.name, p.model);
                    const isMatch = pMaster ? pMaster === storedMaster : MaintenanceStore.partIdentityKey(p.name, p.model) === partKey;
                    
                    if (isMatch) {
                        const usage = this.getHistoryPartCostItem(p);
                        const fy = this.getFiscalYear(h.date);
                        if (fy) {
                            const year = yearlyCosts[fy] ??= { total: 0, hasPricedUsage: false, missingPrices: 0 };
                            year.total += usage.cost;
                            if (usage.count > 0) {
                                if (usage.price === null) year.missingPrices++;
                                else year.hasPricedUsage = true;
                            }
                        }
                        const m = this.getHistoryMachine(h);
                        usageHistory.push({
                            date: h.date,
                            machineName: m ? m.name : '不明',
                            machineModel: m ? m.model : '-',
                            count: usage.count, used: p.stockCondition === 'used',
                            unit: this.normalizeImportedPartUnit(usage.unit)
                        });
                    }
                });
            });
            // Sort history by date desc
            usageHistory.sort((a,b) => new Date(b.date) - new Date(a.date));
        }
        const stockMovements = isNew ? [] : store.getPartStockMovements(canonName, canonModel);
        const stockDay = this.getLocalDateString();
        const dailyStock = condition => MaintenanceStore.partStockTotalsForDay(stockMovements, stockDay, master?.unit || '個', condition)
            .map(total => {
                const unit = this.escapeHtml(total.unit);
                const physical = `入庫 ${total.in} ${unit} ／ 出庫 ${total.out} ${unit}`;
                const transfers = [total.transferIn && `移入 ${total.transferIn} ${unit}`, total.transferOut && `移出 ${total.transferOut} ${unit}`].filter(Boolean);
                return physical + (transfers.length ? `　カード間移動（${transfers.join(' ／ ')}）` : '');
            }).join('　');

        this.openModal('part-master', storedMaster ? '部品情報を編集' : '新規部品の登録', () => {
            const content = document.getElementById('modal-content');
            content.innerHTML = `
                <form id="part-master-form" data-registration="${storedMaster ? 'edit' : 'create'}" data-department-id="${this.escapeHtml(store.data.currentDepartmentId)}">
                    <section class="pm-block" aria-label="基本情報">
                        <h4>基本情報</h4>
                        ${isNew ? `
                            <div class="pm-fields pm-names">
                                <div class="form-group">
                                    <label for="pm-name">部品名 <span class="pm-required">必須</span></label>
                                    <input type="text" id="pm-name" placeholder="例: ベアリング" pattern=".*\\S.*" required>
                                </div>
                                <div class="form-group">
                                    <label for="pm-model">型番・規格 <span class="pm-required">必須</span></label>
                                    <input type="text" id="pm-model" placeholder="例: 6204ZZ" pattern=".*\\S.*" required>
                                </div>
                            </div>
                        ` : `
                            <input type="hidden" id="pm-name" value="${this.escapeHtml(canonName)}">
                            <input type="hidden" id="pm-model" value="${this.escapeHtml(canonModel)}">
                            <div class="pm-identity">
                                <div>
                                    <div style="font-size:0.75rem; color:var(--primary); font-weight:800;">現在の名称</div>
                                    <div style="font-weight:900; font-size:1.1rem;">${this.escapeHtml(canonName)}</div>
                                    <div style="font-weight:700; color:var(--text-light);">${this.escapeHtml(canonModel)}</div>
                                </div>
                                <button type="button" class="secondary-btn" style="padding:4px 10px; font-size:0.7rem;" onclick="app.openSubstituteModal('${this.escapeHtml(this.escapeJs(name))}', '${this.escapeHtml(this.escapeJs(model))}')">
                                    <i class="fa-solid fa-shuffle"></i> 代替品設定
                                </button>
                                ${storedMaster ? '<div class="pm-transactions" role="group" aria-label="この部品の発注と入出庫"></div>' : ''}
                            </div>
                        `}

                        ${!storedMaster ? `<div id="pm-existing-part" hidden>
                            <p role="status"></p><button type="button" class="secondary-btn">登録済みの部品を開く</button>
                        </div>` : ''}
                        <div class="pm-fields">
                            <div class="form-group">
                                 <label for="pm-unit">管理単位</label>
                                 <select id="pm-unit" aria-describedby="pm-unit-hint" data-original-unit="${this.escapeHtml(storedMaster ? storedMaster.unit || '個' : '')}">
                                     <option value="個" ${MaintenanceStore.partUnitFactor(master?.unit, '個') === 1 ? 'selected' : ''}>個 (pcs)</option>
                                     <option value="g" ${MaintenanceStore.partUnitFactor(master?.unit, 'g') === 1 ? 'selected' : ''}>g (グラム)</option>
                                     ${master?.unit && MaintenanceStore.partUnitFactor(master.unit, '個') === null && MaintenanceStore.partUnitFactor(master.unit, 'g') === null
                                         ? `<option selected value="${this.escapeHtml(master.unit)}">${this.escapeHtml(master.unit)}</option>` : ''}
                                 </select>
                                 <small id="pm-unit-hint" role="status"></small>
                            </div>
                            <div class="form-group">
                                <label for="pm-shelf">棚番（任意）</label>
                                <input type="text" id="pm-shelf" value="${this.escapeHtml(master?.shelf || '')}" placeholder="例: A-1-2">
                            </div>
                        </div>
                    </section>
                    <section class="pm-block pm-on-hand" aria-label="現在の在庫">
                        <h4>現在の在庫 <small>${storedMaster ? '在庫数を変えると、差分を本日の入出庫として記録します。' : '在庫がなければ 0 のまま登録できます。'}</small></h4>
                        <div class="pm-fields">
                            <div class="form-group">
                                <label for="pm-stock"><i class="fa-solid fa-boxes-stacked"></i> 新品在庫数</label>
                                <input type="number" id="pm-stock" value="${displayedStock ?? ''}" data-original-stock="${displayedStock ?? ''}" ${displayedStock == null ? 'min="0"' : ''} step="1" required placeholder="在庫なしは0">
                                ${displayedStock == null ? `<label class="pi-repair">
                                    <input type="checkbox" id="pm-stock-repair" required>
                                    <span>以前の在庫「${this.escapeHtml(String(master.stock).trim() || '空欄')}」を読み取れません。実数を確認し、入出庫に含めず帳簿を修正します。未入荷数は変わりません。</span>
                                </label>` : ''}
                            </div>
                            <div class="form-group">
                                <label for="pm-used-stock"><i class="fa-solid fa-recycle"></i> 中古在庫数</label>
                                <input type="number" id="pm-used-stock" value="${displayedUsed ?? ''}" data-original-stock="${displayedUsed ?? ''}" step="1" required placeholder="在庫なしは0" aria-describedby="pm-used-hint">
                                <small id="pm-used-hint">中古は使用時に0円で計算し、発注判定から除きます。</small>
                                ${displayedUsed == null ? `<label class="pi-repair">
                                    <input type="checkbox" id="pm-used-stock-repair" required>
                                    <span>中古在庫「${this.escapeHtml(String(master.usedStock).trim() || '空欄')}」を読み取れません。実数を確認し、入出庫に含めず帳簿を修正します。</span>
                                </label>` : ''}
                            </div>
                        </div>
                    </section>
                    <section class="pm-block pm-order-levels" aria-label="発注の目安">
                        <h4>発注の目安 <small>在庫不足のお知らせが不要なときは下限数を 0 にします。</small></h4>
                        <div class="pm-fields">
                            <div class="form-group">
                                <label for="pm-min-stock"><i class="fa-solid fa-bell"></i> 新品の下限数</label>
                                <input type="number" id="pm-min-stock" value="${displayedMinimum ?? ''}" step="0.001" required placeholder="0以下で無効">
                                <small>${store.partReorderReplacement(storedMaster) ? '発注アラートは新型番で管理しています。' : '新品がこの数以下になるとお知らせします。'}</small>
                            </div>
                            <div class="form-group">
                                <label for="pm-target-stock">補充目標（任意）</label>
                                <input type="number" id="pm-target-stock" value="${this.escapeHtml(String(master?.targetStock ?? ''))}" step="1" min="1" max="9007199254740991" placeholder="自動" aria-describedby="pm-target-hint">
                                <small id="pm-target-hint"></small>
                            </div>
                        </div>
                        <div id="pm-order-preview" role="status" hidden><strong></strong><span></span></div>
                    </section>
                    <h4 class="pm-more-label">必要に応じて入力</h4>
                    <details class="pm-extra" id="pm-purchase" ${storedMaster ? 'open' : ''}>
                        <summary>単価・仕入先・業者の連絡先</summary>
                        <div class="pm-extra-body">
                            <div class="pm-fields">
                                <div class="form-group">
                                    <label for="pm-price-raw">標準単価（円）</label>
                                    <input type="text" id="pm-price-raw" value="${this.escapeHtml(String(displayedPrice))}" aria-describedby="pm-price-hint" placeholder="例: 1,500 または 15,000/20" oninput="app.calcPartMasterPrice(this.value)" style="font-family:monospace;">
                                    <div id="pm-price-hint" style="font-size:0.7rem; color:var(--primary); font-weight:700; min-height:1.2em;"></div>
                                    <small>金額/重量(kg) で入力すると、g 管理では 1 g あたりの単価に換算します。</small>
                                    <input type="hidden" id="pm-price" value="${this.escapeHtml(String(master?.price || ''))}">
                                </div>
                                <div class="form-group">
                                    <label for="pm-supplier">主要仕入先</label>
                                    <input type="text" id="pm-supplier" value="${this.escapeHtml(master?.supplier || '')}" placeholder="例: 〇〇商事">
                                </div>
                            </div>
                            <div class="form-group">
                                <label for="pm-supplier-filter">業者一覧を検索</label>
                                <input type="search" id="pm-supplier-filter" placeholder="業者名・担当者・電話・メール" autocomplete="off">
                                <label for="pm-supplier-contact">業者一覧から連絡先を挿入</label>
                                <select id="pm-supplier-contact"><option value="">選択なし（仕入先名を直接入力）</option></select>
                                <div id="pm-supplier-hint" aria-live="polite"></div>
                                <div id="pm-contact-details"></div>
                            </div>
                        </div>
                    </details>
                    <details class="pm-extra" id="pm-description">
                        <summary>メーカー・使用箇所・備考</summary>
                        <div class="pm-extra-body">
                            <div class="part-catalog-fields pm-fields">
                                <div class="form-group">
                                    <label for="pm-manufacturer">メーカー</label>
                                    <input type="text" id="pm-manufacturer" value="${this.escapeHtml(master?.manufacturer || '')}">
                                </div>
                                <div class="form-group">
                                    <label for="pm-use-location">使用箇所</label>
                                    <input type="text" id="pm-use-location" value="${this.escapeHtml(master?.useLocation || '')}">
                                </div>
                            </div>
                            <div class="form-group">
                                <label for="pm-remarks">備考・管理メモ</label>
                                <textarea id="pm-remarks" rows="2" placeholder="図面番号や保管場所など">${this.escapeHtml(master?.remarks || '')}</textarea>
                            </div>
                        </div>
                    </details>
                    <details class="pm-extra" id="pm-image">
                        <summary>部品の写真${master?.photo ? '（登録済み）' : ''}</summary>
                        <div class="form-group pm-extra-body">
                            <label for="pm-photo">写真を選択</label>
                            <div class="pm-photo-tools">
                                <div id="pm-photo-preview" class="img-box">
                                    ${master?.photo ? `<img src="${this.escapeHtml(master.photo)}" alt="登録済みの写真">` : '<i class="fa-solid fa-camera" aria-hidden="true"></i>'}
                                </div>
                                <div>
                                    <input type="file" id="pm-photo" accept="image/*">
                                    <input type="hidden" id="pm-photo-base64" value="${this.escapeHtml(master?.photo || '')}">
                                    <div class="profile-photo-actions">
                                        <button type="button" class="secondary-btn f-rotate-btn" style="display:${master && master.photo ? 'inline-block' : 'none'};" onclick="app.rotateSinglePhotoField('pm-photo-base64', 'pm-photo-preview')"><i class="fa-solid fa-rotate-right"></i> 向きを修正</button>
                                        <button type="button" class="secondary-btn f-delete-photo-btn" style="display:${master && master.photo ? 'inline-block' : 'none'};" onclick="app.clearSinglePhotoField('pm-photo-base64', 'pm-photo-preview', 'pm-photo')"><i class="fa-solid fa-trash"></i> 画像削除</button>
                                    </div>
                                    <small>部品の全体やラベルが写っていると、現物と照合しやすくなります。</small>
                                </div>
                            </div>
                        </div>
                    </details>
                    <details class="pm-extra" id="pm-aliases">
                        <summary>別名・旧型番をまとめる${master?.seeds?.length ? `（${master.seeds.length}件）` : ''}</summary>
                        <div class="pm-extra-body">
                            <div class="form-group">
                                <label for="pm-seeds" style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                                    別名
                                    <span style="font-size:0.65rem; color:var(--text-light); font-weight:400;">1行に1つ。例: ベルト x1 個 @1200 / ﾍﾞﾙﾄ / 旧型番</span>
                                </label>
                                <div class="part-alias-help">
                                    履歴やCSVで表記ゆれした部品名を、この正式な部品としてまとめる設定です。登録した別名はコスト集計・使用履歴・部品検索で同じ部品として扱われます。
                                </div>
                                <div id="pm-alias-chips" class="part-alias-chips">
                                    ${(master?.seeds || []).map(seed => {
                                        const label = `${seed.name || ''}${seed.model ? ` [${seed.model}]` : ''}`.trim();
                                        return label ? `<button type="button" onclick="app.removePartAliasLine('${this.escapeJs(label)}')" title="この別名を解除">${this.escapeHtml(label)} <i class="fa-solid fa-xmark"></i></button>` : '';
                                    }).join('') || '<span>登録済みの別名はありません</span>'}
                                </div>
                                <div id="pm-alias-candidates" class="part-alias-candidates">
                                    ${this.renderPartAliasCandidates(name, model)}
                                </div>
                                <textarea id="pm-seeds" rows="3" placeholder="この部品として扱いたい表記ゆれを入力" oninput="app.updatePartAliasPreview()">${this.escapeHtml((master?.seeds || []).map(seed => `${seed.name || ''}${seed.model ? ` [${seed.model}]` : ''}`).join('\n'))}</textarea>
                                <div id="pm-alias-preview" class="part-alias-preview"></div>
                                <div id="pm-alias-stock-options"></div>
                                <p id="pm-alias-stock-total" aria-live="polite" hidden></p>
                            </div>
                        </div>
                    </details>
                    ${!isNew ? `
                    <div class="pm-history">
                        <div>
                            <div style="font-size:0.85rem; font-weight:700; display:block; margin-bottom:8px;">年度別消費金額</div>
                            <div style="background:var(--background); border-radius:8px; padding:12px; max-height:220px; overflow-y:auto;">
                                ${Object.keys(yearlyCosts).length === 0 ? '<div style="font-size:0.75rem; color:var(--text-light)">実績なし</div>' : `
                                    <table style="width:100%; font-size:0.75rem; border-collapse:collapse;">
                                        ${Object.entries(yearlyCosts).sort(([a], [b]) => b - a).map(([fy, year]) => {
                                            let amount = this.formatCurrency(year.total);
                                            if (year.missingPrices) amount = year.hasPricedUsage ? `判明分 ${amount}` : '未確定';
                                            return `
                                                <tr style="border-bottom:1px solid #e2e8f0;">
                                                    <td style="padding:4px 0; color:var(--text-light);">${fy}年度</td>
                                                    <td style="padding:4px 0; text-align:right; font-weight:800;">${amount}${year.missingPrices ? `<br><small>単価未設定 ${year.missingPrices}件</small>` : ''}</td>
                                                </tr>`;
                                        }).join('')}
                                    </table>
                                `}
                            </div>
                        </div>
                        <div>
                            <div style="font-size:0.85rem; font-weight:700; display:block; margin-bottom:8px;">使用履歴 (直近20件)</div>
                            <div style="background:var(--background); border-radius:8px; padding:12px; max-height:220px; overflow-y:auto;">
                                ${usageHistory.length === 0 ? '<div style="font-size:0.75rem; color:var(--text-light)">履歴なし</div>' : `
                                    <table style="width:100%; font-size:0.75rem; border-collapse:collapse;">
                                        <thead>
                                            <tr style="border-bottom:2px solid #cbd5e1; text-align:left;">
                                                <th style="padding:4px 0;">日付</th>
                                                <th style="padding:4px 0;">対象機械 (名称/型式)</th>
                                                <th style="padding:4px 0; text-align:right;">数量</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            ${usageHistory.slice(0, 20).map(u => `
                                                <tr style="border-bottom:1px solid #e2e8f0;">
                                                    <td style="padding:4px 0; white-space:nowrap;">${u.date}</td>
                                                    <td style="padding:4px 0;">
                                                        <div style="color:var(--text-main); font-weight:700;">${u.machineName}</div>
                                                        <div style="font-size:0.65rem; color:var(--text-light);">${u.machineModel}</div>
                                                    </td>
                                                    <td style="padding:4px 0; text-align:right;">${u.used ? '中古 ' : ''}${quantityFormat.format(u.count)} <span style="font-size:0.6rem;">${this.escapeHtml(u.unit)}</span></td>
                                                </tr>
                                            `).join('')}
                                        </tbody>
                                    </table>
                                `}
                            </div>
                        </div>
                    </div>
                        <section class="part-stock-ledger">
                            <header>
                                <div><i class="fa-solid fa-arrow-right-arrow-left"></i><span>入出庫履歴</span><b>${stockMovements.length}件</b></div>
                                <small class="part-stock-day-totals">本日（${this.escapeHtml(stockDay)}）　未使用　${dailyStock('unused')}<br>中古　${dailyStock('used')}</small>
                            </header>
                            ${stockMovements.length ? `
                                <div class="part-stock-ledger-table-wrap" tabindex="0" role="region" aria-label="入出庫履歴の明細">
                                    <table>
                                        <thead><tr><th>日時</th><th>区分</th><th>数量</th><th>在庫</th><th>理由</th></tr></thead>
                                        <tbody id="pm-stock-movements"></tbody>
                                    </table>
                                </div>
                                ${stockMovements.length > 50 ? `
                                    <p role="status" aria-live="polite" class="part-stock-ledger-count"></p>
                                    <button type="button" class="secondary-btn" aria-controls="pm-stock-movements">さらに表示</button>` : ''}
                            ` : '<div class="part-stock-ledger-empty"><i class="fa-solid fa-box-open"></i>入出庫履歴はまだありません</div>'}
                        </section>
                    ` : ''}
                </form>
            `;
            if (stockMovements.length) {
                const ledger = content.querySelector('.part-stock-ledger');
                const viewport = ledger.querySelector('.part-stock-ledger-table-wrap');
                const rows = ledger.querySelector('tbody');
                const more = ledger.querySelector('button');
                const count = ledger.querySelector('[role="status"]');
                let shown = 0;
                const appendMovements = () => {
                    const page = stockMovements.slice(shown, shown + 50);
                    rows.insertAdjacentHTML('beforeend', page.map(movement => {
                        const timestamp = movement.occurredAt && new Date(movement.occurredAt);
                        const date = timestamp && (!movement.date || (movement.source === 'manual' && movement.date === this.getLocalDateString(timestamp)))
                            ? timestamp.toLocaleString('ja-JP') : movement.date || '-';
                        const delta = MaintenanceStore.partStockMovementDelta(movement);
                        const inbound = delta > 0;
                        const kind = MaintenanceStore.partStockMovementKind(movement);
                        const type = kind === 'physical' ? (inbound ? 'in' : 'out') : kind;
                        const label = movement.voidedBy ? '取消済み' : movement.source === 'stocktake' ? '棚卸'
                            : kind === 'transfer' ? 'カード間移動' : kind === 'adjustment' ? '帳簿調整' : inbound ? '入庫' : '出庫';
                        const icon = kind === 'transfer' ? 'fa-arrow-right-arrow-left' : kind === 'adjustment' ? 'fa-equals' : inbound ? 'fa-arrow-down' : 'fa-arrow-up';
                        return `<tr>
                            <td>${this.escapeHtml(date)}<br><small class="pi-condition-tag">${movement.stockCondition === 'used' ? '中古' : '未使用'}</small></td>
                            <td><span class="part-stock-movement-type ${type}"><i class="fa-solid ${icon}"></i>${label}</span></td>
                            <td class="part-stock-movement-quantity ${type}">${delta == null ? '—' : (delta === 0 ? '±' : inbound ? '+' : '-') + this.escapeHtml(String(Math.abs(delta))) + this.escapeHtml(movement.unit || master?.unit || '個')}</td>
                            <td>${this.escapeHtml(String(movement.before ?? '—'))} → <b>${this.escapeHtml(String(movement.after ?? '—'))}</b></td>
                            <td>${this.escapeHtml([movement.reason || label, movement.worker, movement.memo].filter(Boolean).join('　'))}${movement.source === 'part-order' && movement.correctedQuantity != null
                                ? '<br><strong>' + (movement.correctedQuantity ? '訂正後 ' + this.escapeHtml(String(movement.correctedQuantity)) + this.escapeHtml(movement.unit) : '入荷取消済み') + '</strong>' : ''}${movement.source === 'part-order' && Array.isArray(movement.dateCorrections)
                                ? movement.dateCorrections.map(c => '<br>入荷日訂正　' + this.escapeHtml(c?.from || '') + ' → ' + this.escapeHtml(c?.to || '')).join('') : ''}</td>
                        </tr>`;
                    }).join(''));
                    if (shown && page.length) {
                        const headerBottom = ledger.querySelector('th').getBoundingClientRect().bottom;
                        viewport.scrollTop += rows.rows[shown].getBoundingClientRect().top - headerBottom;
                    }
                    shown += page.length;
                    if (more) {
                        if (shown === stockMovements.length && document.activeElement === more) viewport.focus({ preventScroll: true });
                        more.hidden = shown === stockMovements.length;
                        count.textContent = `全${stockMovements.length}件中 ${shown}件を表示`;
                    }
                };
                more?.addEventListener('click', appendMovements);
                appendMovements();
            }
            document.getElementById('modal-save-btn').textContent = storedMaster ? '変更を保存' : '部品を登録';
            content.querySelector('#part-master-form').addEventListener('invalid', event => {
                const section = event.target.closest('details');
                if (section) section.open = true;
            }, true);
            if (storedMaster) this.insertRelatedTips?.(content.querySelector('.pm-block .pm-fields'),
                'part', MaintenanceStore.partIdentityKey(canonName, canonModel));
            this.setupPartSupplierSelect(master);
            const stockInput = document.getElementById('pm-stock');
            if (displayedStock != null) this.setupPartStockReceipt(storedMaster, stockInput);
            const minimum = document.getElementById('pm-min-stock'), target = document.getElementById('pm-target-stock');
            target.syncTarget = () => {
                const automatic = MaintenanceStore.partReorderTarget({ minStock: minimum.value });
                target.placeholder = automatic ? '自動（' + automatic + '）' : '未設定';
                target.setCustomValidity(target.value && target.valueAsNumber <= Number(minimum.value)
                    ? '下限数より大きい数量を指定してください。' : '');
                document.getElementById('pm-target-hint').textContent = !target.value && automatic
                    ? '空欄なら ' + automatic + ' を目標にします。' : '入荷後に確保したい新品の数です。';
            };
            minimum.addEventListener('input', target.syncTarget);
            target.addEventListener('input', target.syncTarget);
            target.syncTarget();
            const usedInput = document.getElementById('pm-used-stock');
            usedInput.validateBalance = () => {
                usedInput.setCustomValidity(usedInput.valueAsNumber < 0 ? '中古在庫数は0以上で入力してください。' : '');
                if (usedInput.step === '1') usedInput.defaultValue = usedInput.value;
            };
            for (const input of [stockInput, usedInput]) input.addEventListener('input', () => {
                if (input.step === '1') input.defaultValue = input.value;
                if (input === usedInput) input.validateBalance();
                this.updatePartAliasStockTotal();
            });
            const field = document.getElementById('pm-unit');
            const nameField = document.getElementById('pm-name');
            const modelField = document.getElementById('pm-model');
            let unitConflict = '';
            const refreshUnitDetails = () => {
                const step = MaintenanceStore.stockInputStep(field.value);
                const wholeStep = ['個', 'g'].some(unit => MaintenanceStore.partUnitFactor(field.value, unit) === 1);
                stockInput.step = usedInput.step = wholeStep ? '1' : step;
                document.getElementById('pm-min-stock').step = step;
                const error = unitConflict || store.getPartMasterUnitError(nameField.value, modelField.value, field.value);
                field.setCustomValidity(error);
                document.getElementById('pm-unit-hint').textContent = error;
                this.calcPartMasterPrice(document.getElementById('pm-price-raw').value);
                this.updatePartAliasPreview();
            };
            let lastIdentity;
            let inferredUnit;
            const refreshRecordedUnits = () => {
                const key = MaintenanceStore.partIdentityKey(nameField.value, modelField.value);
                if (storedMaster || key === lastIdentity) return;
                lastIdentity = key;
                const recorded = [];
                for (const raw of store.getRecordedPartUnits(nameField.value, modelField.value)) {
                    if (recorded.some(unit => MaintenanceStore.partUnitFactor(unit, raw) !== null)) continue;
                    recorded.push(this.getMaintenancePartUnit(raw));
                }
                const fallback = field.value !== inferredUnit && field.value === 'g' ? 'g' : '個';
                field.replaceChildren(new Option('個 (pcs)', '個'), new Option('g (グラム)', 'g'));
                for (const unit of recorded) {
                    if (unit !== '個' && unit !== 'g') field.add(new Option(unit, unit));
                }
                unitConflict = recorded.length > 1
                    ? `履歴に換算できない単位（${recorded.join('・')}）が混在しています。登録前に入出庫・使用履歴の単位を確認してください。` : '';
                if (unitConflict) field.prepend(new Option('履歴の単位を確認してください', ''));
                inferredUnit = unitConflict ? '' : recorded[0];
                field.value = inferredUnit ?? fallback;
            };
            const onIdentityChange = () => { refreshRecordedUnits(); refreshUnitDetails(); };
            for (const input of [nameField, modelField]) {
                input.addEventListener('input', onIdentityChange);
                input.addEventListener('change', onIdentityChange);
            }
            field.addEventListener('change', () => {
                inferredUnit = undefined;
                refreshUnitDetails();
            });
            const notice = document.getElementById('pm-existing-part');
            if (notice) this.setupPartRegistrationHints(notice, nameField, modelField);
            onIdentityChange();
            if (storedMaster) {
                const form = document.getElementById('part-master-form');
                form.wasRetired = store.isPartRetired(master.name, master.model);
                form.partBase = { ...master, seeds: (master.seeds || []).map(s => ({ ...s })) };
                form.initialPartFields = Object.fromEntries([...form.elements].filter(e => e.id).map(e => [e.id, e.value]));
                this.setupPartMasterTransactions(form);
            }
            this.setupPartReorderPreview(master, quantityFormat);
        });
    }

    // Merge edits to independent fields, but never silently overwrite a concurrent change
    // to the same information. Price and contact details each belong to a single choice.
    reconcilePartEditor(form, current, updates, mergingAliases) {
        const base = form?.partBase;
        if (!base || !current) return;
        if (base.stockCardId !== current.stockCardId || (base.unit || '個') !== (current.unit || '個')
            || form.wasRetired !== store.isPartRetired(current.name, current.model)) {
            throw Error('部品の登録状態または管理単位が変わりました。部品カードを開き直してください。');
        }
        const groups = [
            ['単価', ['price', 'priceRaw'], ['price-raw']],
            ['仕入先', ['supplier', 'supplierContactId'], ['supplier', 'supplier-contact']],
            ['発注設定', ['minStock', 'targetStock'], ['min-stock', 'target-stock']],
            ['別名', ['seeds'], ['seeds']], ['写真', ['photo'], ['photo-base64']],
            ['棚番', ['shelf'], ['shelf']], ['メーカー', ['manufacturer'], ['manufacturer']],
            ['使用箇所', ['useLocation'], ['use-location']], ['備考', ['remarks'], ['remarks']]
        ];
        const same = (a, b, key) => key === 'seeds'
            ? JSON.stringify(a.seeds || []) === JSON.stringify(b.seeds || []) : a[key] === b[key];
        for (const [label, keys, inputs] of groups) {
            if (keys.every(key => same(base, current, key)) || keys.every(key => same(updates, current, key))) continue;
            const changedHere = inputs.some(id => form.initialPartFields['pm-' + id] !== document.getElementById('pm-' + id)?.value);
            if (changedHere || (keys[0] === 'seeds' && mergingAliases) || (current.unit || '個') !== updates.unit) {
                throw Error('編集中に「' + label + '」が更新されました。最新の内容を確認するため部品カードを開き直してください。');
            }
            for (const key of keys) delete updates[key];
        }
    }

    setupPartReorderPreview(master, quantityFormat) {
        const S = MaintenanceStore;
        const form = document.getElementById('part-master-form');
        const field = key => form.querySelector('#pm-' + key);
        const stock = field('stock'), min = field('min-stock'), target = field('target-stock');
        const unit = field('unit'), receipt = field('receipt-order');
        const box = field('order-preview');
        const pending = master ? store.getOpenPartOrders(master.name, master.model).map(order => ({ ...order })) : [];
        const show = (state, title, detail = '') => {
            box.hidden = !title;
            box.dataset.state = state;
            box.querySelector('strong').textContent = title;
            box.querySelector('span').textContent = detail;
        };
        const update = () => {
            if (form.dataset.departmentId !== String(store.data.currentDepartmentId) || form.wasRetired
                || (master && store.partReorderReplacement(master)) || field('existing-part')?.hidden === false) {
                return show('', '');
            }
            if (!target.validity.valid) return show('error', target.validity.customError
                ? '補充目標は下限数より大きくしてください。' : '補充目標は1以上の整数で入力してください。');
            if (!stock.validity.valid || !min.validity.valid || !unit.validity.valid
                || S.inventoryNumber(stock.valueAsNumber, true) == null || S.inventoryNumber(min.valueAsNumber, true) == null) return show('', '');
            const minStock = min.valueAsNumber;
            const targetStock = target.valueAsNumber || null;
            if (!(minStock > 0) && !targetStock) return show('', '');
            if (receipt?.required && !receipt.value) {
                return show('help', '入荷待ちの注文を確認してください。', '入荷した注文か「発注とは別の入庫」を選ぶと、発注の目安が表示されます。');
            }
            if (receipt?.required && !receipt.validity.valid) return show('error', receipt.validationMessage);
            if (pending.some(order => order.unit !== unit.value)) return show('', '');

            // Preview the same stock and outstanding quantities that saving the form would leave.
            let balance = stock.valueAsNumber;
            for (const select of form.querySelectorAll('#pm-alias-stock-options select')) {
                if (select.value === 'sum') balance = S.addStockQuantities(balance, Number(select.dataset.stock));
            }
            const part = { name: field('name').value.trim(), model: field('model').value.trim(), stock: balance, minStock, targetStock };
            const arrival = stock.readReceipt?.();
            const remaining = [];
            for (const order of pending) {
                if (!arrival || order.id !== arrival.orderId) remaining.push(order);
                else if (arrival.quantity < S.partOrderStatus(order).remaining) {
                    remaining.push({ ...order, received: Number(order.received) + arrival.quantity });
                }
            }
            const amount = value => quantityFormat.format(value) + ' ' + unit.value;
            const forecast = store.partOrderForecast(part, remaining);
            if (!forecast) {
                if (!(minStock > 0)) return show('help', '下限数が0以下のため、在庫不足のお知らせは出ません。');
                return show('good', '今は発注不要', '新品 ' + amount(balance) + '。' + amount(minStock) + '以下になるとお知らせします。');
            }
            const { required, incoming, projected, target: goal } = forecast;
            const details = '新品 ' + amount(balance) + (incoming ? ' ＋ 未入荷 ' + amount(incoming) + ' ＝ ' + amount(projected) : '')
                + ' ／ 補充目標 ' + amount(goal);
            const text = required ? (incoming ? '追加発注の目安 ' : '発注の目安 ') + amount(required)
                : balance >= goal ? '補充目標に達しています' : '入荷待ちで目標に届きます';
            show(required ? 'need' : 'good', text, details);
        };
        for (const control of [stock, min, target, unit, receipt, field('name'), field('model'), field('seeds')]) {
            control?.addEventListener('input', update);
            control?.addEventListener('change', update);
        }
        field('alias-stock-options').addEventListener('change', update);
        update();
    }

    setupPartRegistrationHints(notice, nameField, modelField) {
        const form = notice.closest('form');
        const departmentId = store.data.currentDepartmentId;
        const panel = document.createElement('details');
        panel.className = 'pm-similar';
        const summary = document.createElement('summary');
        const list = document.createElement('div');
        panel.append(summary, list);
        notice.after(panel);

        // Suggestions only. The store's exact name, model and alias checks still decide duplicates.
        const normalize = value => MaintenanceStore.normalizePartText(value).replace(/\s+/g, '').replace(/[‐‑–−]/g, '-');
        const keys = item => [normalize(item.name), normalize(item.model)];
        const retired = store.getRetiredPartFilter();
        const candidates = (store.activeData.partsMaster || []).filter(p => !retired(p.name, p.model)).map(part => ({
            part: { name: part.name, model: part.model, shelf: part.shelf, supplier: part.supplier, stockCardId: part.stockCardId },
            keys: [keys(part), ...(part.seeds || []).filter(seed => seed?.name).map(keys)]
        }));
        const open = (part, suggested = false) => {
            const { name, stockCardId } = part;
            const model = part.model || '';
            const available = () => {
                const active = departmentId === store.data.currentDepartmentId;
                const cards = active && MaintenanceStore.indexPartCards(store.activeData.partsMaster || []);
                const key = active && cards.key(name, model);
                const current = active && cards.exact.get(key);
                if (!current || current.stockCardId !== stockCardId || cards.duplicates.has(key)
                    || (suggested && store.isPartRetired(name, model))) {
                    this.showToast('部署または部品が変わりました。部品一覧から選び直してください。', 'error');
                    return false;
                }
                return true;
            };
            const show = () => this.openPartMasterModal(name, model);
            if (form.isConnected && !this.confirmPartEditorExit(show, false, '', available)) show();
        };
        const update = () => {
            panel.hidden = true;
            list.replaceChildren();
            if (departmentId !== store.data.currentDepartmentId || this.checkPartRegistration()) return;
            const name = normalize(nameField.value), model = normalize(modelField.value);
            if (!name && !model) return;

            const matches = [];
            for (const item of candidates) {
                let rank = 0;
                for (const [n, m] of item.keys) {
                    rank = Math.max(rank, (name && n === name ? 1 : 0) + (model && m === model ? 2 : 0));
                }
                if (rank) matches.push({ part: item.part, rank });
            }
            if (!matches.length) return;
            matches.sort((a, b) => b.rank - a.rank);
            summary.textContent = '登録済みの候補 ' + matches.length + '件　重複しないか確認';
            const note = document.createElement('small');
            note.textContent = '部品名または型番が一致します。別の部品なら、このまま登録できます。';
            list.append(note);
            let shown = 0;
            const more = () => {
                for (const { part } of matches.slice(shown, shown + 5)) {
                    const button = document.createElement('button');
                    button.type = 'button';
                    const text = document.createElement('span');
                    text.textContent = [part.name, part.model && '[' + part.model + ']'].filter(Boolean).join(' ');
                    const info = document.createElement('small');
                    info.textContent = [part.shelf && '棚 ' + part.shelf, part.supplier].filter(Boolean).join('　');
                    text.append(info);
                    button.append(text, '開く');
                    button.onclick = () => open(part, true);
                    list.append(button);
                    shown++;
                }
                if (shown < matches.length) {
                    const next = document.createElement('button');
                    next.type = 'button';
                    next.textContent = 'さらに表示（残り' + (matches.length - shown) + '件）';
                    next.onclick = () => {
                        const previous = next.previousElementSibling;
                        next.remove();
                        more();
                        previous.nextElementSibling.focus();
                    };
                    list.append(next);
                }
            };
            more();
            panel.hidden = false;
        };
        for (const field of [nameField, modelField]) field.addEventListener('input', update);
        notice.querySelector('button').onclick = () => {
            if (departmentId !== store.data.currentDepartmentId) {
                this.showToast('部署が変わりました。部品一覧から選び直してください。', 'error');
                return;
            }
            const existing = this.checkPartRegistration();
            if (existing) open(existing);
        };
        update();
    }

    checkPartRegistration() {
        const notice = document.getElementById('pm-existing-part');
        if (!notice) return null;
        const existing = store.getPartMaster(document.getElementById('pm-name').value.trim(), document.getElementById('pm-model').value.trim());
        notice.hidden = !existing;
        notice.querySelector('p').textContent = existing
            ? `${existing.name}${existing.model ? ' [' + existing.model + ']' : ''} は登録済みです。` : '';
        return existing;
    }

    renderPartAliasCandidates(name, model = '') {
        if (!name) return '<span class="part-alias-empty">正式名を保存後に候補を表示します</span>';
        const currentKey = `${name}___${model || ''}`;
        const norm = (value) => MaintenanceStore.toHalfWidthLower(String(value || '').replace(/\s+/g, '').replace(/[×ｘX]/g, 'x'));
        const target = norm(name);
        const candidates = new Map();
        const add = (partName, partModel = '', source = '') => {
            const label = `${partName || ''}${partModel ? ` [${partModel}]` : ''}`.trim();
            if (!label || `${partName}___${partModel || ''}` === currentKey) return;
            const score = norm(partName) === target || norm(partName).includes(target) || target.includes(norm(partName));
            if (!score) return;
            candidates.set(label, { name: partName, model: partModel || '', source });
        };
        (store.activeData.partsMaster || []).forEach(part => add(part.name, part.model || '', '部品マスター'));
        (store.activeData.history || []).forEach(h => (h.replacedParts || []).forEach(part => add(part.name, part.model || '', '履歴')));
        const list = Array.from(candidates.values()).slice(0, 8);
        if (!list.length) return '<span class="part-alias-empty">近い表記は見つかりません</span>';
        return `
            <b><i class="fa-solid fa-wand-magic-sparkles"></i> 候補</b>
            <div>
                ${list.map(item => {
                    const label = `${item.name}${item.model ? ` [${item.model}]` : ''}`;
                    return `<button type="button" onclick="app.addPartAliasLine('${this.escapeJs(label)}')" title="${this.escapeHtml(item.source)}から候補">${this.escapeHtml(label)}</button>`;
                }).join('')}
            </div>
        `;
    }

    getPartAliasLines() {
        return (document.getElementById('pm-seeds')?.value || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    }

    setPartAliasLines(lines = []) {
        const unique = [...new Set(lines.map(s => String(s || '').trim()).filter(Boolean))];
        const textarea = document.getElementById('pm-seeds');
        if (!textarea) return;
        textarea.value = unique.join('\n');
        textarea.dispatchEvent(new Event('input', { bubbles: true }));
    }

    addPartAliasLine(label) {
        this.setPartAliasLines([...this.getPartAliasLines(), label]);
    }

    removePartAliasLine(label) {
        this.setPartAliasLines(this.getPartAliasLines().filter(line => line !== label));
    }

    updatePartAliasPreview() {
        const preview = document.getElementById('pm-alias-preview');
        const chips = document.getElementById('pm-alias-chips');
        if (!preview) return;
        const lines = this.getPartAliasLines();
        if (chips) {
            chips.innerHTML = lines.length
                ? lines.map(line => `<button type="button" onclick="app.removePartAliasLine('${this.escapeJs(line)}')" title="この別名を解除">${this.escapeHtml(line)} <i class="fa-solid fa-xmark"></i></button>`).join('')
                : '<span>登録済みの別名はありません</span>';
        }
        const aliases = lines.map(line => this.parsePartAliasLine(line)).filter(Boolean);
        const aliasKeys = new Set(aliases.map(alias => MaintenanceStore.partIdentityKey(alias.name, alias.model)));
        const hits = (store.activeData.history || []).filter(h => !h.isManualGuide && Array.isArray(h.replacedParts)
            && h.replacedParts.some(part => part?.name && aliasKeys.has(MaintenanceStore.partIdentityKey(part.name, part.model)))).length;
        preview.innerHTML = aliases.length
            ? `<i class="fa-solid fa-code-merge"></i> 保存すると ${aliases.length}件の別名を登録し、該当履歴 ${hits}件を同じ部品として集計します。`
            : '<i class="fa-solid fa-circle-info"></i> 別名を追加すると、保存前に影響件数を表示します。';
        const group = document.getElementById('pm-alias-stock-options');
        if (!group) return;
        const modes = new Map([...group.querySelectorAll('select')].map(select =>
            [JSON.stringify([select.dataset.name, select.dataset.model]), select.value]));
        const unitField = document.getElementById('pm-unit');
        const unit = unitField.value;
        const candidates = this.getPartAliasMasterDeletionCandidates(aliases, document.getElementById('pm-name').value, document.getElementById('pm-model').value);
        group.replaceChildren();
        for (const part of candidates) {
            const label = document.createElement('label');
            label.textContent = `${part.name} [${part.model || ''}]　別名カードの未使用 ${part.stock || 0} ／ 中古 ${part.usedStock || 0} ${part.unit || '個'}`;
            const select = document.createElement('select');
            Object.assign(select.dataset, { name: part.name, model: part.model || '', stock: String(part.stock || 0), usedStock: String(part.usedStock || 0), unit: part.unit || '個' });
            select.add(new Option('カードを分けて在庫を保管', 'keep'));
            if (unit === select.dataset.unit && (!unitField.dataset.originalUnit || unitField.dataset.originalUnit === unit)) {
                select.add(new Option('別々の在庫として合算し、正式カードにまとめる', 'sum'));
                select.add(new Option('同じ在庫の二重登録として別名カードの残数を除く', 'duplicate'));
                select.value = modes.get(JSON.stringify([part.name, part.model || ''])) || 'keep';
            } else {
                label.append('（統合には同じ管理単位が必要です）');
            }
            select.addEventListener('change', () => this.updatePartAliasStockTotal());
            label.append(select);
            group.append(label);
        }
        this.updatePartAliasStockTotal();
    }

    updatePartAliasStockTotal() {
        const total = document.getElementById('pm-alias-stock-total');
        const choices = document.querySelectorAll('#pm-alias-stock-options select');
        total.hidden = !choices.length;
        if (total.hidden) return;
        const base = Number(document.getElementById('pm-stock').value || 0);
        let merged = base, used = Number(document.getElementById('pm-used-stock')?.value || 0);
        for (const select of choices) if (select.value === 'sum') {
            merged = MaintenanceStore.addStockQuantities(merged, Number(select.dataset.stock));
            used = MaintenanceStore.addStockQuantities(used, Number(select.dataset.usedStock));
        }
        const unit = document.getElementById('pm-unit').value;
        total.textContent = `正式カードの未使用 ${base} ${unit}　保存後の在庫 ${merged} ${unit}（未使用） ／ ${used} ${unit}（中古）`;
    }

    parsePartAliasLine(line) {
        const text = String(line || '').trim();
        if (!text) return null;
        const bracket = text.match(/^(.*?)\s*\[(.*?)\]\s*$/);
        if (bracket) return { name: bracket[1].trim(), model: bracket[2].trim(), label: text };
        const parsed = this.parseHistoryPartsText?.(text)?.[0] || {};
        return { name: parsed.name || text, model: parsed.model || '', label: text };
    }

    getPartAliasMasterDeletionCandidates(seeds = [], canonicalName = '', canonicalModel = '') {
        const canonical = store.getPartMaster(canonicalName, canonicalModel);
        const candidates = new Set();
        for (const seed of seeds || []) {
            if (!seed?.name) continue;
            const part = store.getPartMaster(seed.name, seed.model);
            if (part && part !== canonical && MaintenanceStore.partIdentityKey(part.name, part.model) === MaintenanceStore.partIdentityKey(seed.name, seed.model)) {
                candidates.add(part);
            }
        }
        return [...candidates];
    }

    getMaintenancePartUnit(unit) {
        if (MaintenanceStore.partUnitFactor(unit, '個') === 1) return '個';
        if (MaintenanceStore.partUnitFactor(unit, 'g') !== null) return 'g';
        return String(unit).trim();
    }

    addPartRow(p = null, hidePrice = false, { historical = false } = {}) {
        p = this.normalizeHistoryPartMeasurement(p);
        const container = document.getElementById('s-parts-container');
        if (!container) return;
        
        const name = p?.name || '';
        const model = p?.model || '';
        const count = p?.count ?? p?.qty ?? '';
        const unit = p?.unit || '個';
        const price = p?.price == null || String(p.price).trim() === '' ? '' : p.price;
        const e = (value) => this.escapeHtml(value ?? '');

        const row = document.createElement('div');
        row.className = 'part-row';
        row.style = 'display:grid; grid-template-columns: 2fr 2fr 1fr 1.5fr ' + (hidePrice ? '' : '1fr ') + 'auto; gap:8px; margin-bottom:8px;';
        
        // A legacy estimate becomes a fixed unit price when the report is saved.
        const defaultMode = historical && price === '' ? 'reference' : 'master';
        row.dataset.priceMode = p?.priceMode || ((p?.useMasterPrice ?? (price === '')) ? defaultMode : 'manual');

        row.innerHTML = `
            <div class="part-master-replace-bar">
                <div class="part-master-replace-search">
                    <i class="fa-solid fa-magnifying-glass"></i>
                    <input type="search" class="p-master-search" placeholder="部品名・型番" aria-label="登録済み部品を検索して正式名に訂正" oninput="app.renderPartMasterSearchResults(this)">
                </div>
                <button type="button" class="secondary-btn part-master-replace-btn" onclick="app.applyPartMasterSelectionToRow(this.closest('.part-row').querySelector('.p-master-search'))">
                    <i class="fa-solid fa-magnifying-glass"></i> 検索
                </button>
                <div class="part-master-replace-results"></div>
            </div>
            <input type="text" class="p-name" aria-label="部品名" placeholder="部品名" value="${e(name)}" list="list-part-names">
            <input type="text" class="p-model" placeholder="型番" value="${e(model)}" list="list-part-models">
            <input type="number" class="p-count" aria-label="数量" placeholder="数量" value="${e(count)}" min="0" step="any">
            <select class="p-unit" aria-label="使用単位"></select>
            ${hidePrice 
                ? `<input type="hidden" class="p-price" value="${e(price)}">` 
                : `<input type="number" class="p-price" placeholder="単価（空欄は補完）" min="0" step="any" value="${e(price)}">`}
            <button type="button" class="close-btn" onclick="this.parentElement.remove()"><i class="fa-solid fa-xmark"></i></button>
            <div class="part-stock-choice">
                <label>在庫区分
                    <select class="p-stock-condition" aria-label="在庫区分">
                        <option value="unused">未使用</option>
                        <option value="used" ${p?.stockCondition === 'used' ? 'selected' : ''}>中古（0円）</option>
                    </select>
                </label>
                <small class="p-stock-balances" role="status"></small>
            </div>
            <small class="part-unit-notice" role="status" style="grid-column:1 / -1;" hidden></small>
            <small class="part-row-error" role="status" style="grid-column:1 / -1; color:var(--danger);" hidden></small>
        `;

        const nameIn = row.querySelector('.p-name');
        const modelIn = row.querySelector('.p-model');
        const unitIn = row.querySelector('.p-unit');
        const countIn = row.querySelector('.p-count');
        const priceInput = row.querySelector('.p-price');
        const unitNotice = row.querySelector('.part-unit-notice');
        const condition = row.querySelector('.p-stock-condition');
        const balances = row.querySelector('.p-stock-balances');
        const used = () => condition.value === 'used';
        const updateBalances = () => {
            const master = store.getPartMaster(nameIn.value, modelIn.value);
            row.dataset.stockCondition = condition.value;
            if (!master) {
                balances.textContent = used() ? '中古の出庫には部品マスターへの登録が必要です。' : '';
                return;
            }
            const quantity = c => {
                const n = MaintenanceStore.partStockBalance(master, c);
                return n == null ? '要確認' : n + (master.unit || '個');
            };
            balances.textContent = '現在庫　未使用 ' + quantity('unused') + ' ／ 中古 ' + quantity('used');
        };
        const unitPriceKey = () => JSON.stringify([nameIn.value, modelIn.value, unitIn.value]);
        let unusedPrice;
        if (row.dataset.priceMode === 'review') {
            unitNotice.textContent = '単位変更後の数量と今回の単価を確認してください。';
            unitNotice.hidden = false;
        }
        let previousUnit;
        const checkUnitChange = () => {
            const next = unitIn.value;
            const master = store.getPartMaster(nameIn.value, modelIn.value);
            // A unit the stock card rejects cannot be saved. Keep the last usable quantity while it is being corrected.
            if (previousUnit && master && MaintenanceStore.partUnitFactor(next, master.unit) === null) return;
            if (previousUnit && MaintenanceStore.partUnitFactor(previousUnit, next) === null
                && (countIn.value !== '' || priceInput.value !== '' || row.dataset.priceMode === 'review')) {
                countIn.value = '';
                priceInput.value = '';
                row.dataset.priceMode = used() ? 'used' : 'review';
                unitNotice.textContent = used() ? '単位が変わりました。使用数量を再入力してください。' : `単位が ${previousUnit} から ${next} に変わりました。数量を入力し、今回の単価を入力するか「マスター単価を使う」を選んでください。`;
                unitNotice.hidden = false;
                const editor = row.querySelector('details.part-price-editor');
                if (editor) editor.open = true;
            }
            previousUnit = next;
        };
        let matchedMaster;
        row.setPartUnit = (value, master = store.getPartMaster(nameIn.value, modelIn.value)) => {
            matchedMaster = master;
            const selected = this.getMaintenancePartUnit(value);
            const units = new Set(['個', 'g', selected, this.getMaintenancePartUnit(master?.unit ?? value)]);
            unitIn.replaceChildren(...Array.from(units, u => new Option(u, u)));
            unitIn.value = selected;
            checkUnitChange();
        };
        row.setPartUnit(unit);
        row.validateStockUnit = () => {
            const master = store.getPartMaster(nameIn.value, modelIn.value);
            try {
                if (master) MaintenanceStore.stockQuantity(master, 1, unitIn.value);
                unitIn.setCustomValidity('');
            } catch (error) {
                unitIn.setCustomValidity(error.message);
            }
        };
        let updatePriceLabel = () => {};
        const updatePrice = () => {
            updateBalances();
            const editor = row.querySelector('.part-price-editor');
            if (editor) editor.hidden = used();
            priceInput.readOnly = useMaster.disabled = used();
            if (used()) {
                priceInput.value = '0';
                row.dataset.priceMode = 'used';
                priceInput.setCustomValidity('');
            } else if (['master', 'reference'].includes(row.dataset.priceMode)) {
                const masterPrice = nameIn.value
                    ? this.getHistoryPartPrice({ name: nameIn.value, model: modelIn.value, unit: unitIn.value }).price : null;
                priceInput.value = masterPrice ?? '';
            }
            updatePriceLabel();
        };
        const onPriceEdit = () => {
            if (used()) { updatePrice(); return; }
            row.dataset.priceMode = 'manual';
            updatePriceLabel();
        };
        condition.addEventListener('change', () => {
            if (used() && row.dataset.priceMode !== 'used') {
                unusedPrice = { key: unitPriceKey(), mode: row.dataset.priceMode, value: priceInput.value };
            } else if (!used() && row.dataset.priceMode === 'used') {
                const original = unusedPrice?.key === unitPriceKey() ? unusedPrice : null;
                row.dataset.priceMode = original?.mode || 'master';
                priceInput.value = original?.value ?? '';
            }
            row.refreshPartPrice();
        });
        priceInput.addEventListener('input', onPriceEdit);
        priceInput.addEventListener('change', onPriceEdit);
        row.refreshPartPrice = () => { row.validateStockUnit(); updatePrice(); };
        const useMaster = document.createElement('button');
        useMaster.type = 'button'; useMaster.className = 'secondary-btn part-use-master-price'; useMaster.textContent = 'マスター単価を使う';
        useMaster.onclick = () => {
            row.dataset.priceMode = 'master';
            updatePrice();
            row.dispatchEvent(new Event('input', { bubbles: true }));
        };
        if (hidePrice) {
            const details = document.createElement('details'); details.className = 'part-price-editor';
            const summary = document.createElement('summary');
            const label = document.createElement('label'); label.textContent = '今回の単価（円）';
            const input = row.querySelector('.p-price'); input.type = 'number'; input.min = '0'; input.step = 'any'; input.placeholder = '空欄はマスターで補完';
            label.append(input);
            const note = document.createElement('small'); note.textContent = '無償交換は0を入力。空欄は保存時のマスター単価で固定します。単価不明の場合は未確定です。';
            details.append(summary, label, useMaster, note); row.append(details);
            updatePriceLabel = () => {
                if (row.dataset.priceMode === 'review') summary.textContent = '今回の単価を確認してください';
                else if (input.value === '') summary.textContent = '今回の単価：空欄（保存時に補完）';
                else if (row.dataset.priceMode === 'reference') summary.textContent = `参考単価：${Number(input.value).toLocaleString()}円（保存時に固定）`;
                else summary.textContent = `今回の単価：${Number(input.value).toLocaleString()}円`;
            };
            details.addEventListener('toggle', updatePriceLabel); updatePriceLabel();
            if (row.dataset.priceMode === 'review') details.open = true;
        } else { const actions = document.createElement('div'); actions.className = 'part-price-editor'; actions.append(useMaster); row.append(actions); }
        const onPartIdentityInput = () => {
            delete row.partCorrectionSource;
            this.clearPendingPartMasterDeletion(row);
            const master = store.getPartMaster(nameIn.value, modelIn.value);
            if (master !== matchedMaster) row.setPartUnit(master?.unit || unitIn.value, master);
            row.refreshPartPrice();
        };
        nameIn.addEventListener('input', onPartIdentityInput);
        modelIn.addEventListener('input', onPartIdentityInput);
        unitIn.addEventListener('change', () => { checkUnitChange(); row.refreshPartPrice(); });
        const feedback = row.querySelector('.part-row-error');
        const updateErrors = () => {
            if (countIn.value !== '' && row.dataset.priceMode !== 'review') unitNotice.hidden = true;
            if (!feedback.hidden) this.validateMaintenancePartRow(row);
        };
        row.addEventListener('input', updateErrors);
        row.addEventListener('change', updateErrors);
        row.validateStockUnit();
        this.ensurePartMasterSearchDatalist();
        
        // Initial lookup if name provided
        if (name || used()) updatePrice();

        container.appendChild(row);
    }

    validateMaintenancePartRow(row) {
        const name = row.querySelector('.p-name');
        const model = row.querySelector('.p-model');
        const count = row.querySelector('.p-count');
        const unit = row.querySelector('.p-unit');
        const price = row.querySelector('.p-price');
        const started = name.value.trim() || model.value.trim() || count.value || price.value
            || count.validity.badInput || price.validity.badInput || unit.value !== '個';
        name.setCustomValidity(started && !name.value.trim() ? '部品名を入力してください。' : '');
        let countError = '';
        if (count.validity.badInput || count.validity.rangeUnderflow) countError = '数量は0以上の数値で入力してください。';
        else if (started && count.value === '') countError = '数量を入力してください。';
        count.setCustomValidity(countError);
        price.setCustomValidity(row.dataset.priceMode === 'review' ? '単位変更後の単価を入力するか「マスター単価を使う」を選んでください。' : '');
        row.validateStockUnit();
        const invalid = [name, count, unit, price].filter(field => !field.validity.valid);
        const feedback = row.querySelector('.part-row-error');
        feedback.textContent = invalid.map(field => field.validationMessage).join(' ');
        feedback.hidden = !invalid.length;
        return invalid[0];
    }

    readMaintenanceFormParts(rows) {
        const parts = [];
        let firstInvalid;
        for (const row of rows) {
            const invalid = this.validateMaintenancePartRow(row);
            if (invalid) {
                firstInvalid ||= invalid;
                continue;
            }
            const name = row.querySelector('.p-name').value.trim();
            if (!name) continue;
            const price = row.querySelector('.p-price').value;
            const used = row.querySelector('.p-stock-condition')?.value === 'used';
            parts.push({
                ...(used && { stockCondition: 'used' }),
                name: MaintenanceStore.toFullWidth(name),
                model: MaintenanceStore.toHalfWidthLower(row.querySelector('.p-model').value.trim()),
                count: Number(row.querySelector('.p-count').value),
                unit: row.querySelector('.p-unit').value,
                price: used ? 0 : price === '' ? null : Number(price)
            });
        }
        if (firstInvalid) {
            for (let section = firstInvalid.closest('details'); section; section = section.parentElement?.closest('details')) section.open = true;
            firstInvalid.focus();
            firstInvalid.reportValidity();
            return null;
        }
        if (parts.some(p => p.price == null)) MaintenanceStore.historyPriceRecorder(store.activeData)({ replacedParts: parts });
        return parts;
    }

    getPartMasterSearchLabel(part) {
        if (!part) return '';
        const model = part.model ? ` [${part.model}]` : '';
        const price = parseFloat(part.price);
        const priceText = !Number.isNaN(price) && price > 0 ? ` / ¥${price.toLocaleString()}` : '';
        return `${part.name || ''}${model}${priceText}`;
    }

    ensurePartMasterSearchDatalist() {
        let list = document.getElementById('list-part-master-options');
        if (!list) {
            list = document.createElement('datalist');
            list.id = 'list-part-master-options';
            document.body.appendChild(list);
        }
        const retired = store.getRetiredPartFilter();
        const parts = (store.activeData.partsMaster || [])
            .filter(part => part?.name && !retired(part.name, part.model))
            .sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'ja'));
        list.innerHTML = parts.map(part => `<option value="${this.escapeHtml(this.getPartMasterSearchLabel(part))}"></option>`).join('');
    }

    findPartMasterFromSearchValue(value) {
        const raw = String(value || '').trim();
        if (!raw) return null;
        const parts = this.collectPartSearchEntries().map(entry => entry.part);
        return parts.find(part => this.getPartMasterSearchLabel(part) === raw)
            || parts.find(part => {
                const label = `${part.name || ''}${part.model ? ` [${part.model}]` : ''}`;
                return label === raw;
            })
            || parts.find(part => String(part.name || '') === raw);
    }

    collectPartSearchEntries() {
        const entries = new Map();
        const retired = store.getRetiredPartFilter();
        const put = (part, source = 'master') => {
            if (!part?.name || retired(part.name, part.model)) return;
            const name = source === 'history' ? MaintenanceStore.toFullWidth(part.name || '') : (part.name || '');
            const model = source === 'history' ? MaintenanceStore.toHalfWidthLower(part.model || '') : (part.model || '');
            const key = `${name}::${model}`;
            const existing = entries.get(key);
            const next = {
                name,
                model,
                unit: part.unit || existing?.unit || '個',
                price: part.stockCondition !== 'used' && part.price != null && String(part.price).trim() !== '' && Number.isFinite(Number(part.price)) && Number(part.price) >= 0 ? Number(part.price) : (existing?.price ?? null),
                stock: part.stock ?? existing?.stock,
                usedStock: part.usedStock ?? existing?.usedStock,
                supplier: part.supplier || existing?.supplier || '',
                shelf: part.shelf || existing?.shelf || '',
                remarks: part.remarks || existing?.remarks || '',
                source: existing?.source === 'master' ? 'master' : source,
                usageCount: (existing?.usageCount || 0) + (source === 'history' ? 1 : 0)
            };
            entries.set(key, next);
        };
        (store.activeData.partsMaster || []).forEach(part => put(part, 'master'));
        (store.activeData.history || []).forEach(history => {
            (history.replacedParts || []).forEach(part => {
                put(part, 'history');
                const master = store.getPartMaster?.(part.name, part.model || '');
                if (master) put(master, 'master');
            });
        });
        return Array.from(entries.values()).map((part, index) => ({ part, index }));
    }

    getPartMasterSearchTerms(query) {
        const normalize = (value) => MaintenanceStore.toHalfWidthLower(String(value || '')
            .replace(/[＠]/g, '@')
            .replace(/[ｘＸ×]/g, 'x')
            .replace(/[（]/g, '(')
            .replace(/[）]/g, ')')
            .replace(/\s+/g, ' ')
            .trim());
        const raw = normalize(query);
        if (!raw) return [];
        const terms = [raw];
        const beforeAmount = raw
            .replace(/\s*@\s*[-+]?\d[\d,.]*/g, ' ')
            .replace(/\s*x\s*[-+]?\d*\.?\d+\s*(?:個|g|kg|本|枚|袋|箱)?/ig, ' ')
            .replace(/\s+/g, ' ')
            .trim();
        if (beforeAmount) terms.push(beforeAmount);
        const xMatch = raw.match(/^(.*?)(?:\s*x\s*[-+]?\d|x[-+]?\d|@)/i);
        if (xMatch?.[1]?.trim()) terms.push(xMatch[1].trim());
        raw.split(/[\s,，、/／;；()[\]@]+/).forEach(token => {
            const cleaned = token.replace(/^x[-+]?\d*\.?\d+$/i, '').trim();
            if (cleaned && !/^[-+]?\d*\.?\d+$/.test(cleaned) && !/^(個|g|kg|本|枚|袋|箱)$/i.test(cleaned)) {
                terms.push(cleaned);
            }
        });
        return [...new Set(terms.map(t => normalize(t)).filter(Boolean))];
    }

    getPartMasterSearchCandidates(query) {
        const normalize = (value) => MaintenanceStore.toHalfWidthLower(String(value || '').trim());
        const terms = this.getPartMasterSearchTerms(query);
        return this.collectPartSearchEntries()
            .map(item => {
                const text = normalize([
                    item.part.name,
                    item.part.model,
                    item.part.supplier,
                    item.part.shelf,
                    item.part.remarks
                ].filter(Boolean).join(' '));
                const name = normalize(item.part.name);
                const model = normalize(item.part.model);
                let score = 0;
                if (!terms.length) score = 1;
                terms.forEach((q, termIndex) => {
                    if (!q) return;
                    const bonus = termIndex === 0 ? 0 : 8;
                    if (name === q || model === q) score = Math.max(score, 100 + bonus);
                    else if (name.startsWith(q) || model.startsWith(q)) score = Math.max(score, 80 + bonus);
                    else if (name.includes(q) || model.includes(q)) score = Math.max(score, 65 + bonus);
                    else if (text.includes(q)) score = Math.max(score, 50 + bonus);
                    else if (q.includes(name) && name.length >= 2) score = Math.max(score, 45 + bonus);
                });
                return { ...item, score };
            })
            .filter(item => item.score > 0)
            .sort((a, b) => b.score - a.score || String(a.part.name || '').localeCompare(String(b.part.name || ''), 'ja'))
            .slice(0, 12);
    }

    renderPartMasterSearchResults(input, force = false) {
        if (!input) return;
        const row = input.closest('.part-row');
        const resultsEl = row?.querySelector('.part-master-replace-results');
        if (!row || !resultsEl) return;
        let query = input.value.trim();
        if (!query && force) {
            query = row.querySelector('.p-name')?.value?.trim() || '';
            input.value = query;
        }
        if (!query) {
            resultsEl.innerHTML = `<div class="part-master-replace-empty">部品名や型番を入力して検索してください。</div>`;
            return;
        }
        const candidates = this.getPartMasterSearchCandidates(query);
        this._partMasterSearchCandidates = candidates;
        resultsEl.innerHTML = candidates.length ? candidates.map(({ part, index }) => {
            const price = parseFloat(part.price);
            const stock = MaintenanceStore.inventoryNumber(part.stock, true);
            const sourceLabel = part.source === 'history' ? `履歴 ${Number(part.usageCount || 0).toLocaleString()}件` : '部品マスター';
            return `
                <button type="button" class="part-master-result" data-part-index="${index}" onclick="app.applyPartMasterSelectionButton(this)">
                    <span>
                        <b>${this.escapeHtml(part.name || '')}</b>
                        ${part.model ? `<em>${this.escapeHtml(part.model)}</em>` : ''}
                    </span>
                    <small>
                        ${this.escapeHtml(sourceLabel)}
                        / ${part.unit ? `${this.escapeHtml(part.unit)}` : '単位なし'}
                        ${!Number.isNaN(price) && price > 0 ? ` / ¥${price.toLocaleString()}` : ''}
                        ${stock != null ? ` / 未使用在庫 ${stock.toLocaleString()}` : ''}
                        ${part.source === 'master' ? ` / 中古 ${MaintenanceStore.partStockBalance(part, 'used')?.toLocaleString() ?? '要確認'}` : ''}
                    </small>
                </button>
            `;
        }).join('') : `<div class="part-master-replace-empty">一致する登録済み部品がありません。</div>`;
    }

    applyPartMasterSelectionButton(button) {
        const row = button?.closest('.part-row');
        const index = Number(button?.dataset?.partIndex);
        const selected = Number.isInteger(index) ? (this._partMasterSearchCandidates || []).find(item => item.index === index)?.part : null;
        if (!row || !selected) return;
        this.applyPartMasterToRow(row, selected);
    }

    applyPartMasterSelectionToRow(input) {
        if (!input) return;
        const row = input.closest('.part-row');
        if (!row) return;
        const selected = this.findPartMasterFromSearchValue(input.value);
        if (!selected) {
            this.renderPartMasterSearchResults(input, true);
            return;
        }
        this.applyPartMasterToRow(row, selected);
    }

    applyPartMasterToRow(row, selected) {
        if (store.isPartRetired(selected.name, selected.model)) {
            this.showToast('この部品は廃止済みです。ほかの部品を選んでください。', 'warning');
            return;
        }
        const nameInput = row.querySelector('.p-name');
        const modelInput = row.querySelector('.p-model');
        const unitInput = row.querySelector('.p-unit');
        const searchInput = row.querySelector('.p-master-search');
        const resultsEl = row.querySelector('.part-master-replace-results');
        const oldName = MaintenanceStore.toFullWidth(nameInput?.value || '');
        const oldModel = MaintenanceStore.toHalfWidthLower(modelInput?.value || '');
        const newName = selected.name || '';
        const newModel = selected.model || '';
        const changed = oldName !== MaintenanceStore.toFullWidth(newName) || oldModel !== MaintenanceStore.toHalfWidthLower(newModel);

        if (nameInput) nameInput.value = newName;
        if (modelInput) modelInput.value = newModel;
        if (unitInput) row.setPartUnit(selected.unit || unitInput.value);
        row.refreshPartPrice?.();
        if (searchInput) searchInput.value = '';
        if (resultsEl) resultsEl.innerHTML = '';
        row.dispatchEvent(new Event('input', { bubbles: true }));

        if (!changed) return;
        this.clearPendingPartMasterDeletion(row);
        // Re-selecting a candidate still corrects the original entry, not the last preview.
        const source = row.partCorrectionSource ||= { name: oldName, model: oldModel };
        if (!source.name) return;
        const master = store.getPartMaster(source.name, source.model);
        if (!master || MaintenanceStore.toHalfWidthLower(master.name) !== MaintenanceStore.toHalfWidthLower(source.name)
            || MaintenanceStore.toHalfWidthLower(master.model) !== source.model || store.getPartMaster(newName, newModel) === master) return;

        const label = master.model ? `${master.name} [${master.model}]` : master.name;
        if (!confirm(`履歴の保存時に元の部品マスター「${label}」も削除しますか？\n現在庫は未使用 ${master.stock ?? 0}${master.unit || '個'}、中古 ${master.usedStock ?? 0}${master.unit || '個'} です。キャンセルを選ぶと、この行の部品名だけを訂正します。`)) return;
        row.pendingPartMasterDeletion = { name: master.name, model: master.model || '', snapshot: JSON.stringify(master),
            replacementName: newName, replacementModel: newModel };
        const note = document.createElement('div');
        note.className = 'part-master-deletion-note';
        note.style.gridColumn = '1 / -1';
        note.append(`保存時に「${label}」を削除します。 `);
        const undo = document.createElement('button');
        undo.type = 'button';
        undo.className = 'secondary-btn';
        undo.textContent = '削除を取り消す';
        undo.onclick = () => this.clearPendingPartMasterDeletion(row);
        note.append(undo);
        row.querySelector('.part-master-replace-bar').append(note);
    }

    clearPendingPartMasterDeletion(row) {
        delete row.pendingPartMasterDeletion;
        row.querySelector('.part-master-deletion-note')?.remove();
    }

    assertPartUsageAvailable(parts, originalId) {
        if (!parts.length) return;
        const isRetired = store.getRetiredPartFilter();
        const retired = parts.filter(part => isRetired(part.name, part.model));
        if (!retired.length) return;
        const original = originalId == null ? null : store.activeData.history.find(h => String(h.id) === String(originalId));
        const usage = part => {
            const master = store.getPartMaster(part.name, part.model);
            const identity = MaintenanceStore.partIdentityKey(master?.name ?? part.name, master?.model ?? part.model);
            const measured = this.getHistoryPartUsage(part);
            return { key: JSON.stringify([identity, this.normalizeImportedPartUnit(measured.unit), MaintenanceStore.stockConditionOf(part)]), count: measured.count };
        };
        const remaining = new Map();
        for (const part of original?.replacedParts || []) {
            if (!isRetired(part.name, part.model)) continue;
            const { key, count } = usage(part);
            remaining.set(key, (remaining.get(key) || 0) + count);
        }
        for (const part of retired) {
            const { key, count } = usage(part);
            const allowed = remaining.get(key);
            if (allowed == null || count - allowed > Number.EPSILON * Math.max(1, count, allowed) * 4) {
                throw new Error(`廃止済みの部品「${part.name}${part.model ? ` [${part.model}]` : ''}」を新規使用・追加出庫できません。使用部品と数量を確認してください。`);
            }
            remaining.set(key, allowed - count);
        }
    }

    async saveMaintenanceWithParts(partRows, replacedParts, saveRecord, originalId = null) {
        const version = this._modalSnapshotVersion;
        const department = store.activeData;
        const pending = Array.from(partRows).map(row => {
            const intent = row.pendingPartMasterDeletion;
            return intent && row.querySelector('.p-name').value === intent.replacementName
                && row.querySelector('.p-model').value === intent.replacementModel ? intent : null;
        }).filter(Boolean);
        const count = await store.runAtomicSaveBatch(() => {
            if (version !== this._modalSnapshotVersion || department !== store.activeData) throw new Error('元の入力画面を開き直してください。');
            this.assertEditDepartment?.(document.getElementById('modal-container'));
            this.assertPartUsageAvailable(replacedParts, originalId);
            const deletions = new Set();
            for (const intent of pending) {
                const master = store.getPartMaster(intent.name, intent.model);
                if (!master) continue;
                if (JSON.stringify(master) !== intent.snapshot || replacedParts.some(p => store.getPartMaster(p.name, p.model) === master)) {
                    throw new Error(`元の部品「${intent.name}」の登録内容が変わったか、別の行で使用されています。「削除を取り消す」を押して内容を確認してください。`);
                }
                deletions.add(master);
            }
            const movementStart = department.partStockMovements?.length || 0;
            saveRecord();
            this.confirmMaintenanceStockIssues(movementStart);
            // Stock corrections must run while both master cards are still available.
            for (const master of deletions) store.hardDeletePart(master.name, master.model || '');
            return deletions.size;
        });
        if (count) {
            this.ensurePartMasterSearchDatalist();
            this.updateDataLists();
            this.showToast?.(`元の部品マスターを${count}件削除しました`, 'success');
        }
    }

    captureModalEditableState(type, container = document.getElementById('modal-container')) {
        const editableTypes = ['machine', 'sudden', 'complete', 'edit-history', 'history-bulk-edit', 'part-master', 'substitute'];
        if (!editableTypes.includes(type)) return null;
        const content = container?.querySelector('#modal-content');
        if (!content) return null;
        const fields = Array.from(content.querySelectorAll('input, select, textarea, [contenteditable="true"]'))
            .filter(field => String(field.type || '').toLowerCase() !== 'search' && !field.closest?.('.record-reuse'))
            .map(field => {
                const inputType = String(field.type || '').toLowerCase();
                let value;
                if (field.isContentEditable) value = field.innerHTML;
                else if (inputType === 'checkbox' || inputType === 'radio') value = !!field.checked;
                else if (inputType === 'file') value = Array.from(field.files || [])
                    .map(file => `${file.name}\u0000${file.size}\u0000${file.lastModified}`).join('\u0001');
                else if (field.multiple && field.selectedOptions) value = Array.from(field.selectedOptions)
                    .map(option => option.value).join('\u001f');
                else value = field.value;
                return {
                    id: field.id,
                    key: `${field.tagName || ''}|${inputType}|${field.id || ''}|${field.name || ''}`,
                    value
                };
            });
        const photos = ['sudden', 'complete', 'edit-history'].includes(type)
            ? (this._tempPhotos || []).map(photo => {
                if (!photo || typeof photo !== 'object') return [['value', photo]];
                return Object.keys(photo).sort().map(key => [key, photo[key] && typeof photo[key] === 'object'
                    ? JSON.stringify(photo[key]) : photo[key]]);
            })
            : [];
        return { type, fields, photos };
    }

    hasModalUnsavedChanges({ ignorePartIdentity = false } = {}) {
        const initial = this._modalInitialState;
        const container = document.getElementById('modal-container');
        if (container?.dataset.modalType === 'history-csv-builder') {
            const body = document.getElementById('history-csv-builder-body');
            return !!body && this.getHistoryCsvBuilderState(body) !== body.lastExportedInput;
        }
        if (!initial || !container || container.dataset.modalType !== initial.type) return false;
        const current = this.captureModalEditableState(initial.type, container);
        if (!current || current.fields.length !== initial.fields.length || current.photos.length !== initial.photos.length) return true;
        for (let i = 0; i < current.fields.length; i++) {
            if (ignorePartIdentity && ['pm-name', 'pm-model'].includes(current.fields[i].id)) continue;
            if (current.fields[i].key !== initial.fields[i].key || current.fields[i].value !== initial.fields[i].value) return true;
        }
        for (let i = 0; i < current.photos.length; i++) {
            const before = initial.photos[i];
            const after = current.photos[i];
            if (before.length !== after.length) return true;
            for (let j = 0; j < after.length; j++) {
                if (before[j][0] !== after[j][0] || before[j][1] !== after[j][1]) return true;
            }
        }
        return false;
    }

    requestCloseModal() {
        if (this._modalSaveInProgress || this._safeEditBusy || this._historyBulkEditSaving || this._oneOffDeleteInProgress) {
            this.showToast?.('保存中です。完了までお待ちください。', 'info');
            return false;
        }
        const container = document.getElementById('modal-container');
        if (this.hasModalUnsavedChanges() && !this.hasDurableEditDraft?.(container)) {
            const message = container.dataset.modalType === 'history-csv-builder'
                ? 'CSVに出力していない変更があります。入力を破棄して閉じますか？'
                : '未保存の変更があります。変更を破棄して閉じますか？';
            if (!confirm(message)) return false;
        }
        this.closeModal();
        return true;
    }

    closeModal() {
        if (this._tipsLookup) this.closeTipsNotePreview();
        document.getElementById('tips-related-new')?.close();
        document.getElementById('sudden-guide-reference')?.close();
        const closedType = document.getElementById('modal-container')?.dataset.modalType;
        this.endEditDraft?.(document.getElementById('modal-container'), { saved: !!this._modalSaveInProgress });
        this._modalSnapshotVersion = (this._modalSnapshotVersion || 0) + 1;
        this._modalInitialState = null;
        const container = document.getElementById('modal-container');
        if (container?.dataset.modalType === 'shift-notebook') {
            this.finishShiftNotebookEditing();
            this._skipShiftNoteFormatCommitOnce = true;
            this._activeShiftNoteEditor = null;
        }
        this._guidePageBreakResizeObserver?.disconnect?.();
        this._guidePageBreakResizeObserver = null;
        this.clearGuidePhotoTokenHighlights?.();
        document.getElementById('modal-overlay').classList.add('hidden');
        if (container) {
            delete container.dataset.modalType;
            container.className = 'modal-container';
        }
        const returnFocus = this._modalReturnFocus;
        this._modalReturnFocus = null;
        const focusTarget = returnFocus?.isConnected ? returnFocus : document.getElementById('app-settings-btn');
        if (typeof focusTarget?.focus === 'function') focusTarget.focus();
        this.onEquipmentModalClosed?.(closedType, !!this._modalSaveInProgress);
    }

    // Real-time price calculator for part master (supports "price/weightKG" format)
    calcPartMasterPrice(raw) {
        const unit = document.getElementById('pm-unit')?.value || '個';
        const parsed = MaintenanceStore.parsePartMasterPrice(raw, unit);
        const error = parsed ? '' : '単価は0以上の数値、または「金額/重量(kg)」で入力してください。重量は0より大きい数値を指定してください。';
        document.getElementById('pm-price-raw')?.setCustomValidity?.(error);
        const hint = document.getElementById('pm-price-hint');
        const hiddenPrice = document.getElementById('pm-price');
        if (hiddenPrice) hiddenPrice.value = parsed?.raw ? parsed.price : '';
        if (hint) hint.textContent = error;
        if (hint && parsed?.raw) {
            const perGram = parsed.weightKg && MaintenanceStore.partUnitFactor(unit, 'g') === 1;
            const format = perGram ? {minimumFractionDigits:4, maximumFractionDigits:20} : {maximumSignificantDigits:15};
            const price = parsed.price > 0 && parsed.price < 1e-20 ? String(parsed.price) : parsed.price.toLocaleString('ja-JP', format);
            const formula = !parsed.weightKg ? '' : perGram
                ? ` （¥${parsed.amount.toLocaleString('ja-JP')} ÷ ${parsed.weightKg}kg）`
                : ` （1${unit} = ${parsed.weightKg}kg）`;
            hint.textContent = `1${unit}あたり ¥${price}${formula}`;
        }
        return parsed;
    }

    applyEditedHistoryStock(record, parts, date) {
        if (!record.replacedParts?.length && !parts.length) return [];
        const detached = MaintenanceStore.detachedStockKeys(record, store.activeData);
        return ['unused', 'used'].flatMap(condition => this.applyHistoryStockForCondition(record, parts, date, condition, detached));
    }

    applyHistoryStockForCondition(record, parts, date, stockCondition, detached) {
        const balances = new Map();
        // Preserve an old, detached report without letting it issue more used items from a namesake.
        const unlinked = new Map();
        const trackUnlinked = (part, original) => {
            if (stockCondition !== 'used') return;
            const usage = this.getHistoryPartUsage(part);
            const key = JSON.stringify([MaintenanceStore.partIdentityKey(part.name, part.model), this.normalizeImportedPartUnit(usage.unit)]);
            const left = MaintenanceStore.addStockQuantities(unlinked.get(key) ?? 0, original ? usage.count : -usage.count);
            if (left < 0) throw Error('「' + part.name + '」の中古在庫を確認できません。登録済みの部品を選んでください。');
            unlinked.set(key, left);
        };
        const balanceFor = part => {
            if (detached.has(MaintenanceStore.partIdentityKey(part.name, part.model))) return null;
            const master = store.getPartMaster(part.name, part.model);
            if (!master) return null;
            if (!balances.has(master)) balances.set(master, { before: 0, after: 0, oldUnitMismatch: false });
            return { master, balance: balances.get(master) };
        };
        for (const part of record.replacedParts || []) {
            if (MaintenanceStore.stockConditionOf(part) !== stockCondition) continue;
            const item = balanceFor(part);
            if (!item) { trackUnlinked(part, true); continue; }
            const factor = MaintenanceStore.partUnitFactor(part.unit, item.master.unit);
            if (factor === null) item.balance.oldUnitMismatch = true;
            else item.balance.before = MaintenanceStore.addStockQuantities(item.balance.before,
                MaintenanceStore.scalePartMeasurement(Number(part.count ?? part.qty) || 0, factor));
        }
        for (const part of parts) {
            if (MaintenanceStore.stockConditionOf(part) !== stockCondition) continue;
            const item = balanceFor(part);
            if (!item) { trackUnlinked(part, false); continue; }
            item.balance.after = MaintenanceStore.addStockQuantities(item.balance.after,
                MaintenanceStore.stockQuantity(item.master, Number(part.count) || 0, part.unit));
        }
        const unverified = [];
        for (const [master, balance] of balances) {
            let delta = MaintenanceStore.addStockQuantities(balance.before, -balance.after);
            if (balance.oldUnitMismatch || delta > 0) {
                const moves = store.getPartStockMovements(master.name, master.model, stockCondition)
                    .filter(move => MaintenanceStore.isHistoryUsageMovement(record, move));
                const issued = Math.max(0, moves.reduce((sum, m) =>
                    MaintenanceStore.addStockQuantities(sum, -MaintenanceStore.stockQuantity(master, MaintenanceStore.partStockMovementDelta(m) ?? 0, m.unit)), 0));
                if (balance.oldUnitMismatch) {
                    delta = moves.length ? MaintenanceStore.addStockQuantities(issued, -balance.after) : 0;
                    if (!moves.length) unverified.push(master.name);
                } else {
                    // A report can predate the stock card or include usage imported without an issue.
                    delta = Math.min(delta, issued);
                }
                if (stockCondition === 'unused' && record.stockTracking !== 'ledger' && !record.importBatchId) {
                    const key = JSON.stringify([master.name, master.model || '']);
                    record.stockLedgerParts = [...new Set([...(record.stockLedgerParts || []), key])];
                }
            }
            if (delta) store.adjustStock(master.name, master.model, delta, {
                unit: master.unit, stockCondition, source: 'maintenance-edit', sourceId: record.id, date,
                reason: delta > 0 ? '履歴編集（使用数減少による戻し）' : '履歴編集（使用数増加による出庫）'
            });
        }
        return unverified;
    }

    async saveModalData(type) {
        if (this._modalSaveInProgress) return;
        this._modalSaveInProgress = true;
        let stockCorrectionField;
        try {
            const form = document.getElementById(`${type}-form`);
            const photoVersion = this._modalSnapshotVersion;
            while (form?.pendingProfilePhoto) {
                await form.pendingProfilePhoto;
                if (photoVersion !== this._modalSnapshotVersion) return;
            }
            const historyPhotoInput = form?.querySelector?.('input[data-history-photo-ready="1"]');
            while (historyPhotoInput) {
                const pending = [historyPhotoInput.pendingHistoryPhotos, ...Array.from(form.querySelectorAll('[data-history-photo-index]'), el => el.pendingPhotoRotation)].filter(Boolean);
                if (!pending.length) break;
                const results = await Promise.all(pending);
                if (results.includes(false) || photoVersion !== this._modalSnapshotVersion) return;
            }
            if (type === 'part-master' && this.checkPartRegistration()) {
                document.querySelector('#pm-existing-part button').focus();
                return;
            }
            const partPrice = type === 'part-master' ? this.calcPartMasterPrice(document.getElementById('pm-price-raw')?.value) : null;
            if (type === 'part-master' && !partPrice) {
                document.getElementById('pm-price-raw')?.reportValidity?.();
                document.getElementById('pm-price-raw')?.focus?.();
                return;
            }
            const prefix = { sudden: 's-', complete: 'c-', 'edit-history': 'e-' }[type];
            const partRows = prefix ? document.querySelectorAll('#s-parts-container .part-row') : [];
            const replacedParts = this.readMaintenanceFormParts(partRows);
            if (!replacedParts) return;
            const time = prefix && document.getElementById(prefix + 'work-time');
            if (time && !(type === 'edit-history' && time.value.trim() === '') && this.getWorkTimeRecordFacts({ workTime: time.value }).unknownTime) {
                time.closest('details')?.setAttribute('open', '');
                this.showToast?.('作業時間は0以上の数値で入力してください。', 'warning');
                time.focus();
                return;
            }
            if (type === 'machine') form.querySelectorAll('.task-row').forEach(row => this.updateTaskCyclePreview(row));
            if (type === 'part-master') {
                // Fractional balances can be entered directly. Anchor the unit step at the entered balance.
                const stockInput = document.getElementById('pm-stock');
                stockInput.syncReceipt?.();
            document.getElementById('pm-used-stock')?.validateBalance?.();
                document.getElementById('pm-target-stock')?.syncTarget?.();
                if (stockInput.step === '1') stockInput.defaultValue = stockInput.value;
            }
            if (form && !form.reportValidity()) return;
            this.assertEditDepartment?.(document.getElementById('modal-container'));
            this.setEditSaving?.(document.getElementById('modal-container'), true);
        if (type === 'shift-notebook') {
            const editing = this._editingShiftNotebook;
            if (!editing) return;
            this.saveShiftNotebook(editing.dateStr, editing.shift);
        } else if (type === 'machine') {
            const name = document.getElementById('f-machine-name').value;
            const model = document.getElementById('f-machine-model').value;
            const manufacturer = document.getElementById('f-machine-manufacturer').value;
            const lineNo = document.getElementById('f-machine-line-no').value;
            const remarks = document.getElementById('f-machine-remarks').value;
            const photo = document.getElementById('f-machine-photo-base64').value;
            const id = document.getElementById('f-machine-id').value;

            const { name: category, isNew: newCategory } = this.readMachineCategoryInput('f-');

            if (!name || !model) {
                alert('機械名と型式は必須です。');
                return;
            }

            // Tasks
            const taskRows = document.querySelectorAll('#f-tasks-container .task-row');
            const blankCycleRows = Array.from(taskRows).filter(row => {
                const content = row.querySelector('.t-content')?.value.trim();
                const period = row.querySelector('.t-period')?.value.trim();
                const start = row.querySelector('.t-start')?.value;
                return content && (!period || !start);
            });
            if (blankCycleRows.length > 0) {
                const undated = blankCycleRows.filter(row => !row.querySelector('.t-start').value).length;
                const single = blankCycleRows.length - undated;
                const summary = [undated && `開始日が空欄の${undated}件は「日程未定」で保存します。`,
                    single && `周期が空欄の${single}件は指定日に1回だけ予定します。`].filter(Boolean);
                const ok = confirm(summary.join('\n') + '\nこの内容で保存しますか？');
                if (!ok) return;
            }
            const departmentId = form?.dataset?.departmentId ?? store.data?.currentDepartmentId;
            await store.runAtomicSaveBatch(() => {
                if (departmentId !== store.data?.currentDepartmentId) throw new Error('元の部署で機械を開き直してください。');
                if (newCategory) store.addMachineCategory(category);
                let machineId = id;
                if (id) {
                    const machine = store.getMachines(true).find(item => String(item.id) === id);
                    if (!machine) throw new Error('対象の機械が見つかりません。');
                    machineId = machine.id;
                    store.updateMachine(machineId, { name, model, manufacturer, remarks, photo, category, lineNo });
                } else {
                    const newM = store.addMachine(name, model, remarks, photo, category, lineNo, manufacturer);
                    machineId = newM.id;
                }
                const removedTaskIds = new Set(form?.initialTaskIds);
                taskRows.forEach(row => {
                    const tId = row.querySelector('.t-id').value;
                    const content = row.querySelector('.t-content');
                    const period = row.querySelector('.t-period');
                    const start = row.querySelector('.t-start');
                    const workers = row.querySelector('.t-workers');
                    if (tId) removedTaskIds.delete(tId);
                    const taskContent = content.value.trim();
                    if (!taskContent) return;

                    if (!tId) {
                        const task = store.addTask(machineId, taskContent, period.value, start.value);
                        task.workers = this.splitWorkerText(workers?.value);
                        return;
                    }
                    const task = store.activeData.tasks.find(item => String(item.id) === tId && String(item.machineId) === String(machineId));
                    if (!task) return;
                    if (content.value !== content.defaultValue && task.content !== taskContent) {
                        store.freezeTaskContentInHistory(task.id, machineId);
                        MaintenanceStore.preserveTaskSkill(store.activeData, task);
                        task.content = taskContent;
                    }
                    if (workers && workers.value !== workers.defaultValue) task.workers = this.splitWorkerText(workers.value);
                    if (start.value !== start.defaultValue || period.value !== period.defaultValue) {
                        this.updateTaskScheduleFromEditor(task, start.value !== start.defaultValue ? start.value : (task.startDate || ''),
                            period.value !== period.defaultValue ? parseInt(period.value, 10) || 0 : task.periodDays);
                    }
                });

                // Only a row originally shown in this editor can have been removed by this edit.
                store.activeData.tasks = store.activeData.tasks.filter(t => {
                    if (!removedTaskIds.has(String(t.id)) || String(t.machineId) !== String(machineId) || store.isMaintenanceTaskArchived(t.id, t)) return true;
                    const selection = store.getMaintenanceTaskSelection(t.id, machineId);
                    store.freezeTaskContentInHistory(t.id, machineId, selection);
                    if (selection.matches.length > 1 || (parseInt(t.periodDays) || 0) <= 0) {
                        t.deleted = true;
                        return true;
                    }
                    return false;
                });
            });

            this.closeModal();
            this.updateDataLists(); // プルダウンを更新
            this.renderMachines();
            this.renderCalendar();
        } else if (type === 'sudden') {
            let machineId = document.getElementById('s-machine-id').value;
            const lineNo = document.getElementById('s-line-no').value;
            const date = document.getElementById('s-date').value;
            const symptom = document.getElementById('s-content').value;
            const cause = document.getElementById('s-cause').value;
            const treatment = document.getElementById('s-notes').value;
            const errorNo = document.getElementById('s-error-no').value;
            const durationField = document.getElementById('s-work-time');
            const workTime = durationField.value;
            const workTimeManualOverride = durationField.dataset?.manualOverride === 'true';
            const startTime = document.getElementById('s-start-time')?.value || '';
            const endTime = document.getElementById('s-end-time')?.value || '';
            const workerText = document.getElementById('s-workers').value;
            const isSingleMaintenance = !!document.getElementById('s-is-single-maintenance')?.checked;
            const isDokatei = !isSingleMaintenance && document.getElementById('s-is-dokatei').checked;
            const isNonProductionStop = !isSingleMaintenance && !isDokatei && !!document.getElementById('s-is-non-production-stop')?.checked;
            const category = document.getElementById('s-category').value;
            const { name: machineCategory, isNew: newCategory } = this.readMachineCategoryInput('s-');
            if (!this.confirmPartialMaintenanceTime('s')) return;
            
            const createNewMachine = machineId === 'NEW_MACHINE';
            let newName = '';
            let newModel = '';
            if (createNewMachine) {
                newName = document.getElementById('s-new-name').value;
                newModel = document.getElementById('s-new-model').value;
                if (!newName || !newModel) {
                    alert('新規登録する機械の名前と型式を入力してください。');
                    return;
                }
            }

            if (!machineId || !symptom) {
                alert(isSingleMaintenance ? '機械とメンテ内容は必須です。' : '機械と症状の内容は必須です。');
                return;
            }

            const workers = this.splitWorkerText(workerText);
            if (workers.length === 0) {
                alert('作業者は必須です。少なくとも1名入力してください。');
                const workersInput = document.getElementById('s-workers');
                if (workersInput) { workersInput.focus(); workersInput.style.border = '2px solid var(--danger)'; }
                return;
            }

            let newSuddenRecord = null;
            const pendingShiftRegistration = this._pendingShiftSuddenRegistration;
            try {
                await this.saveMaintenanceWithParts(partRows, replacedParts, () => {
                    const sourceRow = pendingShiftRegistration ? this.requireUnregisteredShiftSuddenRow(pendingShiftRegistration) : null;
                    if (newCategory) store.addMachineCategory(machineCategory);
                    if (createNewMachine) {
                        const newM = store.addMachine(newName, newModel, '', '', machineCategory, lineNo);
                        machineId = newM.id;
                    }
                    if (isSingleMaintenance) {
                        const oneOffTask = store.addTask(machineId, symptom, 0, date);
                        oneOffTask.deleted = true;
                        oneOffTask.singleMaintenanceFromSudden = true;
                        newSuddenRecord = store.addHistoryRecord({
                            taskId: oneOffTask.id,
                            taskContent: symptom,
                            machineId,
                            date,
                            notes: treatment || symptom,
                            cause: '',
                            errorContent: '',
                            errorNo: '',
                            workTime,
                            workTimeManualOverride,
                            startTime,
                            endTime,
                            workers,
                            replacedParts,
                            photos: this.getHistoryPhotosForSave(),
                            scheduledPeriodDays: 0,
                            isSingleMaintenance: true,
                            isSudden: false,
                            isDokatei: false,
                            isNonProductionStop: false,
                            category,
                            machineCategory,
                            lineNo,
                            isFirstTime: false
                        });
                    } else {
                        newSuddenRecord = store.addHistoryRecord({
                            machineId,
                            date,
                            notes: treatment,
                            cause: cause,
                            errorContent: symptom,
                            errorNo,
                            workTime,
                            workTimeManualOverride,
                            startTime,
                            endTime,
                            workers,
                            replacedParts,
                            photos: this.getHistoryPhotosForSave(),
                            isSudden: true,
                            isDokatei,
                            isNonProductionStop,
                            category,
                            machineCategory,
                            lineNo,
                            isFirstTime: document.querySelector('input[name="s-occurrence"]:checked')?.value === 'first',
                            recurrenceGroup: this.getCurrentRecurrenceMeta('s-', machineId)
                        });
                    }
                    if (sourceRow) {
                        sourceRow.suddenRegistered = true;
                        sourceRow.suddenHistoryId = newSuddenRecord.id;
                        this._pendingShiftSuddenRegistration = null;
                    }

                    // Update Master Category if it's missing or different (Sync back)
                    if (machineId && machineCategory && machineId !== 'NEW_MACHINE') {
                        const targetM = store.getMachines(true).find(m => String(m.id) === machineId);
                        if (targetM && targetM.category !== machineCategory) {
                            store.updateMachine(machineId, { category: machineCategory });
                        }
                    }

                    // Auto-deduct stock
                    replacedParts.forEach(p => {
                        store.adjustStock(p.name, p.model, -p.count, {
                            source: 'maintenance', stockCondition: p.stockCondition,
                            sourceId: newSuddenRecord?.id || '',
                            unit: p.unit,
                            date,
                            reason: 'メンテナンス使用'
                        });
                    });
                });
            } catch (error) {
                this._pendingShiftSuddenRegistration = pendingShiftRegistration;
                throw error;
            }

            this._tempPhotos = [];

            this.closeModal();
            this.updateDataLists(); // プルダウンを更新
            this.renderCalendar();
            this.renderMachines();
            this.renderHistory();
            this.renderDashboard();
        } else if (type === 'complete') {
            const taskId = document.getElementById('c-task-id').value;
            const machineId = document.getElementById('c-machine-id').value;
            const lineNo = document.getElementById('c-line-no').value;
            const updateMachine = document.getElementById('c-update-machine')?.checked === true;
            const date = document.getElementById('c-date').value;
            const scheduledDate = document.getElementById('c-scheduled-date')?.value || '';
            const notes = document.getElementById('c-notes').value || '定期メンテナンス完了';
            const { name: machineCategory, isNew: newCategory } = this.readMachineCategoryInput('c-');
            const workTime = document.getElementById('c-work-time').value;
            const workerText = document.getElementById('c-workers').value;
            const category = document.getElementById('c-category').value;

            const workers = this.splitWorkerText(workerText);
            if (workers.length === 0) {
                alert('作業者は必須です。少なくとも1名入力してください。');
                const workersInput = document.getElementById('c-workers');
                if (workersInput) { workersInput.focus(); workersInput.style.border = '2px solid var(--danger)'; }
                return;
            }

            const task = this.findScheduledTask(taskId, machineId);
            if (!this.isScheduledTaskOccurrenceDate(task, scheduledDate)) {
                alert('対象の予定日を、このメンテナンスの周期に該当する日付で指定してください。');
                document.getElementById('c-scheduled-date')?.focus();
                return;
            }
            this.assertScheduledCompletionAvailable(task, scheduledDate);
            await this.saveMaintenanceWithParts(partRows, replacedParts, () => {
                const currentTask = this.findScheduledTask(taskId, machineId);
                if (!currentTask || !this.matchesScheduledTaskMachine(currentTask, machineId) ||
                    !this.isCalendarTaskVisible(currentTask) || !this.isScheduledTaskOccurrenceDate(currentTask, scheduledDate)) {
                    throw new Error('対象の予定が変更されました。カレンダーで予定日を確認してください。');
                }
                this.assertScheduledCompletionAvailable(currentTask, scheduledDate);
                if (newCategory) store.addMachineCategory(machineCategory);
                const scheduledPeriodDays = this.getScheduledTaskOccurrencePeriodDays(currentTask, scheduledDate);
                const completedRecord = store.addHistoryRecord({
                    taskId: currentTask.id,
                    taskContent: currentTask.content,
                    ...(currentTask.skillKey ? { skillKey: currentTask.skillKey } : {}),
                    machineId,
                    date,
                    scheduledDate,
                    scheduledPeriodDays,
                    notes,
                    workTime,
                    workers,
                    replacedParts,
                    photos: this.getHistoryPhotosForSave(),
                    isSingleMaintenance: scheduledPeriodDays === 0,
                    isSudden: false,
                    isDokatei: false,
                    category,
                    machineCategory: machineCategory,
                    lineNo,
                    isFirstTime: document.querySelector('input[name="c-occurrence"]:checked')?.value === 'first'
                });

                if (updateMachine) {
                    const targetM = store.getMachines(true).find(m => String(m.id) === machineId);
                    const updates = {};
                    if (machineCategory && targetM && targetM.category !== machineCategory) updates.category = machineCategory;
                    if (lineNo && targetM && String(targetM.lineNo ?? '') !== lineNo) updates.lineNo = lineNo;
                    if (Object.keys(updates).length) store.updateMachine(targetM.id, updates);
                }

                // Auto-deduct stock
                replacedParts.forEach(p => {
                    store.adjustStock(p.name, p.model, -p.count, {
                        source: 'maintenance', stockCondition: p.stockCondition,
                        sourceId: completedRecord?.id || '',
                        unit: p.unit,
                        date,
                        reason: 'メンテナンス使用'
                    });
                });
            });

            this.closeModal();
            this.renderCalendar();
            if (this.currentView === 'machines') this.renderMachines();
            this.renderHistory();
            this.renderDashboard();
        } else if (type === 'edit-history') {
            const hId = document.getElementById('e-h-id').value;
            let unverifiedStock = [];
            let skillWarning;
            const machineId = document.getElementById('e-machine-id').value;
            const lineNo = document.getElementById('e-line-no').value;
            const date = document.getElementById('e-date').value;
            const symptomElement = document.getElementById('e-symptom') || document.getElementById('e-content');
            const symptom = symptomElement ? symptomElement.value : '';
            const notes = document.getElementById('e-notes').value;
            const cause = document.getElementById('e-cause').value;
            const errorNo = document.getElementById('e-error-no').value;
            const durationField = document.getElementById('e-work-time');
            const workTime = durationField.value;
            const workTimeManualOverride = durationField.dataset?.manualOverride === 'true';
            const startTime = document.getElementById('e-start-time')?.value || '';
            const endTime = document.getElementById('e-end-time')?.value || '';
            const workerText = document.getElementById('e-workers').value;
            const isDokatei = document.getElementById('e-is-dokatei').checked;
            const isNonProductionStop = !isDokatei && !!document.getElementById('e-is-non-production-stop')?.checked;
            const { name: machineCategory, isNew: newCategory } = this.readMachineCategoryInput('e-');
            if (!this.confirmPartialMaintenanceTime('e')) return;

            const workers = this.splitWorkerText(workerText);
            const category = document.getElementById('e-category').value;
            const original = store.activeData.history.find(x => String(x.id) === hId);
            if (original) {
                const stopType = isDokatei ? 'dokatei' : isNonProductionStop ? 'nonProductionStop' : '';
                const converting = !!stopType && this.isPlannedHistory(original);
                const originalTask = original.taskId;
                const originalDue = original.scheduledDate || original.date;
                if (converting && original.taskId != null && original.taskId !== '') {
                    const label = isDokatei ? 'ドカ停' : '非生産停止';
                    if (!confirm(`${label}の履歴として保存しますか？\n${this.getStopScheduleNotice(original)}`)) return;
                }
                const scheduledDateInput = document.getElementById('e-scheduled-date');
                const select = document.getElementById('e-task-id');
                const taskId = select ? (select.selectedOptions[0]?.dataset.unlinked ? null : select.value) : original.taskId;
                const plannedDate = scheduledDateInput?.value ?? original.scheduledDate;
                
                await this.saveMaintenanceWithParts(partRows, replacedParts, () => {
                    const index = store.activeData.history.findIndex(x => String(x.id) === hId);
                    const oldRecord = store.activeData.history[index];
                    if (!oldRecord) throw new Error('対象の履歴が見つかりません。履歴一覧を確認してください。');
                    const wasPlanned = this.isPlannedHistory(oldRecord);
                    if (stopType && (wasPlanned !== converting || (wasPlanned &&
                        (oldRecord.taskId !== originalTask || (oldRecord.scheduledDate || oldRecord.date) !== originalDue)))) {
                        throw new Error('点検予定との結び付きが変わりました。履歴を開き直して確認してください。');
                    }
                    const sameMachine = this.getHistoryMachineId(oldRecord) === machineId;
                    const selectedMachine = store.getMachines(true).find(machine => String(machine.id) === machineId);
                    if (!sameMachine && (!selectedMachine || selectedMachine.deleted)) throw new Error('対象機械を選び直してください。');
                    if (newCategory) store.addMachineCategory(machineCategory);
                    const schedule = !converting && (select || scheduledDateInput || (!sameMachine && oldRecord.taskId != null && oldRecord.taskId !== ''))
                        ? this.getEditedHistorySchedule(oldRecord, machineId, taskId, plannedDate, date) : {};
                    unverifiedStock = this.applyEditedHistoryStock(oldRecord, replacedParts, date);

                    const updated = {
                        ...oldRecord, historyType: this.getHistoryTypeKey(oldRecord), ...schedule,
                        ...(!sameMachine ? { machineName: selectedMachine.name, machineModel: selectedMachine.model || '', retiredMachineId: null } : {}),
                        machineId: sameMachine ? oldRecord.machineId : selectedMachine.id, date, notes, cause, errorContent: symptom, errorNo, workTime: workTime === '' ? null : Number(workTime), workTimeManualOverride, startTime, endTime, workers, replacedParts, category, machineCategory, lineNo,
                        isFirstTime: document.querySelector('input[name="e-occurrence"]:checked')?.value === 'first',
                        recurrenceGroup: this.getCurrentRecurrenceMeta('e-'),
                        photos: this.getHistoryPhotosForSave()
                    };
                    if (converting || (!oldRecord.isManualGuide && !wasPlanned)) {
                        this.setHistoryTroubleType(updated, stopType || 'sudden');
                    } else {
                        updated.isDokatei = isDokatei;
                        updated.isNonProductionStop = isNonProductionStop;
                    }
                    if (sameMachine && !wasPlanned && (store.activeData.skillEvaluations || store.activeData.skillEvaluationHistory?.length
                        || store.activeData.archivedTasks?.length || store.activeData.deletedSkillKeys?.length)) {
                        skillWarning = this.transferEditedHistorySkill(oldRecord, updated);
                    }
                    store.activeData.history[index] = updated;

                    // Update Master Category (Sync back)
                    if (selectedMachine && machineCategory && selectedMachine.category !== machineCategory
                        && (!sameMachine || oldRecord.machineCategory !== machineCategory)) {
                        store.updateMachine(selectedMachine.id, { category: machineCategory });
                    }
                    store.save();
                }, hId);
            } else {
                throw new Error('対象の履歴が見つかりません。履歴一覧を確認してください。');
            }

            this.updateDataLists();
            this.closeModal();
            this.renderCalendar();
            this.renderHistory();
            this.renderDashboard();
            if (this.currentView === 'machines') this.renderMachines();
            this._tempPhotos = [];
            if (this.currentView === 'workers') this.renderWorkers();
            if (skillWarning) this.showToast?.(skillWarning, 'warning');
            if (unverifiedStock.length) this.showToast?.(`単位を訂正しました。「${unverifiedStock.join('、')}」には元の出庫記録がないため、現在庫を実数と照合してください。`, 'warning');
        } else if (type === 'guide') {
            const field = document.getElementById('g-h-id');
            const hId = field.value;
            const draft = field.dataset.draft === 'true';
            const html = this.getGuideEditorHtml();
            const text = this.getGuideTextFromRichHtml(html);
            const title = document.getElementById('g-title')?.value.trim() || '';
            const author = document.getElementById('g-author').value;
            const fontSize = this.getGuideFontSize({ fontSize: document.getElementById('g-font-size')?.value });
            const changeNote = document.getElementById('g-change-note')?.value.trim() || '内容更新';
            const tags = document.getElementById('g-tags').value.split(/[,，、\s]+/).map(t => t.trim()).filter(Boolean);

            await store.runAtomicSaveBatch(() => {
                if (field.dataset.department !== String(store.data.currentDepartmentId)) throw new Error('元の部署で手順書を開き直してください。');
                const dept = store.activeData;
                const records = draft ? dept.manualGuideDrafts : dept.history;
                const record = records?.find(h => String(h.id) === hId);
                if (!record || (draft && dept.history.some(h => String(h.id) === hId))) throw new Error('対象の手順書が変わりました。一覧を開き直してください。');
                record.guide = this.prepareGuideWrite(record, {
                    title,
                    text,
                    html,
                    author,
                    tags,
                    fontSize,
                    updatedAt: new Date().toISOString(),
                    changeNote,
                    photos: (this._tempPhotos || []).map(photo => this.normalizeGuidePhoto(photo)).filter(photo => photo.src || photo.videoId),
                }, { draft, explicitNote: !!document.getElementById('g-change-note')?.value.trim() });
                if (draft) {
                    record.isManualGuide = true;
                    dept.history.push(record);
                    dept.manualGuideDrafts = records.filter(h => h !== record);
                }
            });

            this.renderHistory();
            this.renderGuides();
            if (this.currentView === 'workers') this.refreshSkillMatrix();
            if (draft) this.openGuideModal(hId);
        } else if (type === 'part-master') {
            const registering = form?.dataset?.registration === 'create';
            const nameInput = document.getElementById('pm-name'), modelInput = document.getElementById('pm-model');
            const name = registering ? nameInput.value.trim() : nameInput.value;
            const model = registering ? modelInput.value.trim() : modelInput.value;
            const supplier = document.getElementById('pm-supplier').value;
            const shelf = document.getElementById('pm-shelf')?.value || '';
            const remarks = document.getElementById('pm-remarks').value;
            const photo = document.getElementById('pm-photo-base64').value; // New
            const existingPartMaster = store.getPartMaster(name, model);
            const previousSeedKeys = new Set((existingPartMaster?.seeds || []).map(seed => MaintenanceStore.partIdentityKey(seed.name, seed.model)));
            const seedLines = (document.getElementById('pm-seeds')?.value || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
            const seeds = seedLines
                .map(line => this.parsePartAliasLine(line))
                .filter(seed => seed?.name && !(seed.name === name && (seed.model || '') === (model || '')))
                .map(seed => ({ name: seed.name, model: seed.model || '' }));
            const addedSeeds = seeds.filter(seed => !previousSeedKeys.has(MaintenanceStore.partIdentityKey(seed.name, seed.model)));
            const aliasChoices = [...(document.getElementById('pm-alias-stock-options')?.querySelectorAll('select') || [])]
                .filter(select => select.value === 'sum' || select.value === 'duplicate')
                .map(select => ({ name: select.dataset.name, model: select.dataset.model, unit: select.dataset.unit,
                    stock: Number(select.dataset.stock), usedStock: Number(select.dataset.usedStock || 0), mode: select.value }));

            const stockField = document.getElementById('pm-stock');
            const stock = Number(stockField.value);
            const originalStock = Number(stockField?.dataset?.originalStock ?? existingPartMaster?.stock ?? 0);
            const repair = document.getElementById('pm-stock-repair')?.checked;
            const stockEdited = stock !== originalStock || repair;
            const usedField = document.getElementById('pm-used-stock');
            const originalUsed = Number(usedField?.dataset?.originalStock ?? existingPartMaster?.usedStock ?? 0);
            const usedStock = Number(usedField?.value ?? originalUsed);
            const repairUsed = document.getElementById('pm-used-stock-repair')?.checked;
            const usedEdited = usedStock !== originalUsed || repairUsed;
            const receipt = stockField.readReceipt?.();
            const independent = document.getElementById('pm-receipt-order')?.value === 'manual';
            const minStock = document.getElementById('pm-min-stock').value;
            const unit = document.getElementById('pm-unit')?.value || '個';

            let deletedAliasCount = 0;
            await store.runAtomicSaveBatch(() => {
                this.assertEditDepartment?.(document.getElementById('modal-container'));
                if (form?.dataset?.departmentId != null && form.dataset.departmentId !== String(store.data.currentDepartmentId)) {
                    throw new Error('元の部署で部品カードを開き直してください。');
                }
                const current = MaintenanceStore.partMasterInGrams(store.getPartMaster(name, model));
                if (registering && current) {
                    this.checkPartRegistration();
                    throw new Error('この部品は既に登録されています。登録済みの部品を開いてください。');
                }
                if (form?.dataset?.registration === 'edit' && (!current || current.name !== name || (current.model || '') !== model)) {
                    throw new Error('対象の部品カードが変更されました。部品一覧から開き直してください。');
                }
                if (repair) {
                    if (aliasChoices.length) throw Error('現在庫の修正後に別名カードを統合してください。');
                    store.repairPartBalance(name, model, form.partBase.stock, stock);
                } else if (current && (stockEdited || aliasChoices.length) && MaintenanceStore.inventoryNumber(current.stock ?? 0, true) !== originalStock) {
                    throw new Error(`編集を始めた時点の在庫は ${originalStock}、最新の在庫は ${current.stock || 0} ${current.unit || '個'} です。カードを開き直して残数を確認してください。`);
                }
                if (repairUsed) {
                    if (aliasChoices.length) throw Error('中古在庫の修正後に別名カードを統合してください。');
                    store.repairPartBalance(name, model, form.partBase.usedStock, usedStock, 'used');
                } else if (current && (usedEdited || aliasChoices.length) && MaintenanceStore.partStockBalance(current, 'used') !== originalUsed) {
                    throw Error('編集中に中古在庫が変わりました。カードを開き直して残数を確認してください。');
                }
                if (!repair && current && stock > originalStock && !receipt && !independent && store.getOpenPartOrders?.(name, model).length) {
                    throw Error('入荷待ちの注文があります。部品カードを開き直して入庫先を選択してください。');
                }
                if (aliasChoices.length && current && (current.unit || '個') !== unit) {
                    throw new Error('正式カードと別名カードの在庫を同じ管理単位で確認してください。');
                }
                const updates = {
                    price: partPrice.price,
                    priceRaw: partPrice.raw,
                    manufacturer: document.getElementById('pm-manufacturer')?.value.trim() || '',
                    useLocation: document.getElementById('pm-use-location')?.value.trim() || '',
                    supplierContactId: document.getElementById('pm-supplier-contact')?.value || '',
                    supplier,
                    shelf,
                    remarks,
                    photo,
                    ...((registering || stockEdited) && !receipt && { stock }),
                    ...((usedEdited || (registering && usedStock)) && { usedStock }),
                    minStock: parseFloat(minStock),
                    targetStock: document.getElementById('pm-target-stock')?.valueAsNumber || null,
                    unit,
                    seeds
                };
                this.reconcilePartEditor(form, current, updates, aliasChoices.length);
                document.getElementById('pm-supplier-contact')?.validateSupplier?.(updates);
                store.updatePartMaster(name, model, updates);
                if (receipt) store.applyPartOrder(receipt);
                if (updates.seeds && addedSeeds.length) {
                    this.addSystemActivityLog?.('部品名寄せ', `${name}${model ? ` [${model}]` : ''} に ${addedSeeds.length}件の別名を追加`, {
                        canonical: { name, model },
                        aliases: addedSeeds,
                        level: 'info'
                    });
                }
                if (aliasChoices.length) {
                    const detail = store.mergePartAliasCards(name, model, aliasChoices);
                    deletedAliasCount = detail.deletedParts.length;
                    const logId = this.addSystemActivityLog('部品カード統合', `名寄せ元カード ${deletedAliasCount}件を統合`, detail);
                    const log = store.activeData.systemActivityLogs.find(item => item.id === logId);
                    log.restoreAction = `app.restoreDeletedPartMasterLog('${this.escapeJs(logId)}')`;
                }
            });
            if (deletedAliasCount > 0) this.showToast?.(`${deletedAliasCount}件の部品カードを統合しました`);
            this.closeModal();
            if (this.currentView === 'dashboard') this.renderDashboard();
            else if (this.currentView === 'calendar') this.renderCalendar();
            else this.renderAnalysis();
            return true;
        } else if (type === 'substitute') {
            const oldName = document.getElementById('sub-old-name').value;
            const oldModel = document.getElementById('sub-old-model').value;
            const newName = document.getElementById('sub-new-name').value;
            const newModel = document.getElementById('sub-new-model').value;
            const newPrice = document.getElementById('sub-new-price').value;

            const transferQuantity = Number(document.getElementById('sub-transfer-quantity')?.value || 0);
            const updates = { name: newName, model: newModel, price: newPrice === '' ? null : Number(newPrice),
                transferUsedQuantity: Number(document.getElementById('sub-transfer-used-quantity')?.value || 0),
                keepSourceAlert: !!document.getElementById('sub-keep-source-alert')?.checked };
            await store.runAtomicSaveBatch(() => {
                this.assertEditDepartment?.(document.getElementById('modal-container'));
                store.updatePartMaster(oldName, oldModel, updates, true, transferQuantity);
            });
            this.closeModal();
            this.updateDataLists();
            this.renderAnalysis();
        }
        if (form?.resumeCalendarDay) queueMicrotask(form.resumeCalendarDay);
        } catch (err) {
            if (err.code === 'STOCK_ISSUE_CANCELLED') {
                const master = store.getPartMaster(err.part.partName, err.part.partModel);
                const row = [...document.querySelectorAll('#s-parts-container .part-row')].find(item => {
                    if (item.querySelector('.p-stock-condition')?.value !== MaintenanceStore.stockConditionOf(err.part)) return false;
                    const name = MaintenanceStore.toFullWidth(item.querySelector('.p-name').value.trim());
                    const model = MaintenanceStore.toHalfWidthLower(item.querySelector('.p-model').value.trim());
                    return master ? store.getPartMaster(name, model) === master : name === err.part.partName && model === err.part.partModel;
                });
                if (row) {
                    const section = row.closest('details');
                    if (section) section.open = true;
                    stockCorrectionField = row.querySelector('.p-count');
                }
                return;
            }
            if (err.code === 'DUPLICATE_SCHEDULED_COMPLETION') {
                this.renderScheduledCompletionNotice(err.record, err.scheduledDate, true);
                return;
            }
            console.error('Save error:', err);
            if (this.showEditSaveError) this.showEditSaveError(err, document.getElementById('modal-container'));
            else alert('保存中にエラーが発生しました: ' + err.message);
        } finally {
            this.setEditSaving?.(document.getElementById('modal-container'), false);
            this._modalSaveInProgress = false;
            stockCorrectionField?.focus();
        }
    }

    updateDataLists() {
        const history = store.activeData.history || [];
        const machines = store.getMachines(true);
        const getUnique = (list) => [...new Set(list)].filter(Boolean).sort();

        // 1. Populate Datalists for Suggestions
        const retired = store.getRetiredPartFilter();
        const allParts = history.flatMap(h => h.replacedParts || []).filter(p => !retired(p.name, p.model));
        const partNames = getUnique(allParts.map(p => p.name));
        const partModels = getUnique(allParts.map(p => p.model));
        const nodes = getUnique(history.map(h => h.notes));
        const causes = getUnique(history.map(h => h.cause));
        const mNames = getUnique(machines.map(m => m.name));
        const mModels = getUnique(machines.map(m => m.model));
        const mCategories = getUnique(store.activeData.machineCategories || []);

        const inject = (id, vals) => {
            const el = document.getElementById(id);
            if (el) el.innerHTML = vals.map(v => `<option value="${this.escapeHtml(v)}">`).join('');
        };
        inject('list-part-names', partNames);
        inject('list-part-models', partModels);
        this.updateWorkerSuggestionList();
        inject('list-contents', nodes);
        inject('list-causes', causes);
        inject('list-m-names', mNames);
        inject('list-m-models', mModels);
        inject('list-machine-categories', mCategories);

        // 2. Populate Machine Filter Dropdown in History View
        const machineFilter = document.getElementById('hist-filter-machine');
        if (machineFilter) {
            const currentVal = machineFilter.value;
            const historyMachines = this.getHistoryFilterMachines();
            machineFilter.innerHTML = '<option value="">全機械</option>';
            historyMachines.forEach(m => {
                const opt = document.createElement('option');
                opt.value = m.id;
                opt.textContent = `${m.name} [${MaintenanceApp.toHalfWidthLower(m.model)}]`;
                machineFilter.appendChild(opt);
            });
            // 以前の選択がまだ存在すれば値を保持
            if (historyMachines.some(m => String(m.id) === currentVal)) {
                machineFilter.value = currentVal;
            }
        }

        // 3. Populate Line Filters in Ranking/Analysis View
        const lineSet = new Set();
        machines.forEach(m => { if (m.lineNo) lineSet.add(m.lineNo); });
        history.forEach(h => { if (h.lineNo) lineSet.add(h.lineNo); });
        const sortedLines = Array.from(lineSet).sort((a, b) => a - b);
        this.refreshRecordLineFilters(machines, history);

        const populateLines = (id) => {
            const el = document.getElementById(id);
            if (!el) return;
            const current = el.value;
            el.innerHTML = '<option value="all">全ライン</option>' + 
                sortedLines.map(l => `<option value="${l}">${this.getLineLabel(l)}</option>`).join('');
            el.value = current || 'all';
        };
        populateLines('ranking-filter-line');
        populateLines('analysis-filter-line');
    }


    openGuideModal(hId) {
        const draft = store.activeData.manualGuideDrafts?.find(x => String(x.id) === String(hId));
        const h = draft || store.activeData.history.find(x => String(x.id) === String(hId));
        if (!h) return this.showToast?.('対象の手順書が見つかりません。', 'warning');
        const machine = h.machineId === 'COMMON' ? { name:'全般・共通', model:'-' } : this.getHistoryMachine(h);
        const source = h.guide ? h : this.getHistoryGuideSource(h);
        const isRef = !!source && source !== h;
        const guide = source?.guide || { text: '', author: '', photos: [] };
        const versionLabel = this.getGuideVersionLabel(guide);
        const guideTitle = this.getGuideDisplayTitle?.(h, guide) || this.getHistoryDisplayText(h);
        const guideTitleCandidates = this.getGuideTitleCandidates?.(h, machine) || [];
        this._tempPhotos = (guide.photos || []).map((photo, index) => {
            const normalized = this.normalizeGuidePhoto(photo);
            if (!isRef || !normalized.src) return normalized;
            const item = this.getGuidePhotoRenderItem(normalized, source.id, index);
            return {
                ...normalized, attachmentKey: store.generateId(),
                marks: [...item.marks, ...item.managerMarks],
                globalMarks: [...(item.globalMarks || []), ...item.managerGlobalMarks]
            };
        }).filter(photo => photo.src || photo.videoId);

        this.openModal('guide', '作業手順書（ナレッジベース）', () => {
            const content = document.getElementById('modal-content');
            content.innerHTML = `
                <input type="hidden" id="g-h-id" value="${this.escapeHtml(hId)}" data-department="${this.escapeHtml(store.data.currentDepartmentId)}" data-draft="${!!draft}">
                ${draft ? '<p class="storage-duplicate-note">下書きは自動保存されます。「手順書を登録」で手順書一覧に追加します。</p>' : ''}
                ${!draft && h.guide ? '<p class="storage-duplicate-note">編集中も自動保存します。「変更ログ」から直前の確定版に戻せます。</p>' : ''}
                ${isRef ? `
                <div style="background:var(--secondary-light); color:var(--secondary); padding:10px 16px; border-radius:8px; margin-bottom:12px; font-size:0.75rem; border:1px solid var(--secondary); font-weight:800;">
                    <i class="fa-solid fa-circle-info"></i> 過去の同一作業から手順書を自動参照しています。今回用に編集して保存できます。
                </div>` : ''}
                <div style="background:var(--primary-light); padding:12px; border-radius:8px; margin-bottom:16px;">
                    <div style="font-size:0.8rem; font-weight:800; color:var(--primary)">対象</div>
                    <div style="display:flex; justify-content:space-between; gap:10px; align-items:center;">
                        <div style="font-size:1.1rem; font-weight:900;">${machine?.name || '不明'} [${machine?.model || '-'}]</div>
                        <span class="guide-version-pill">${this.escapeHtml(versionLabel)}</span>
                    </div>
                    <div style="font-weight:700;">元の履歴: ${this.escapeHtml(this.getHistoryDisplayText(h))}</div>
                </div>

                <div class="form-group" style="margin-bottom:16px;">
                    <label for="g-title">手順書タイトル</label>
                    <input type="text" id="g-title" placeholder="例: 搬送ベルトの交換手順" value="${this.escapeHtml(guideTitle)}" oninput="app.autoSaveGuideDraftFromModal()">
                    ${guideTitleCandidates.length ? `
                        <div style="display:flex; flex-wrap:wrap; gap:6px; margin-top:8px;">
                            ${guideTitleCandidates.map(candidate => `
                                <button type="button" class="tag-badge" style="cursor:pointer;" onclick="app.applyGuideTitleCandidate('${this.escapeJs(candidate)}')">
                                    <i class="fa-solid fa-wand-magic-sparkles"></i> ${this.escapeHtml(candidate)}
                                </button>
                            `).join('')}
                        </div>
                    ` : ''}
                    <div style="font-size:0.75rem; color:var(--text-light); margin-top:6px;">ここを変更すると、ナレッジDB上の手順書タイトルとして上書きされます。</div>
                </div>

                <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:16px;">
                    <div style="background:#f8fafc; padding:10px; border-radius:8px; border:1px solid #e2e8f0;">
                        <div style="font-size:0.7rem; font-weight:800; color:var(--text-light); margin-bottom:4px;"><i class="fa-solid fa-magnifying-glass"></i> 原因</div>
                        <div style="font-size:0.85rem; font-weight:700; white-space:pre-wrap;">${h.cause || '(未入力)'}</div>
                    </div>
                    <div style="background:#f8fafc; padding:10px; border-radius:8px; border:1px solid #e2e8f0;">
                        <div style="font-size:0.7rem; font-weight:800; color:var(--text-light); margin-bottom:4px;"><i class="fa-solid fa-screwdriver-wrench"></i> 処置内容</div>
                        <div style="font-size:0.85rem; font-weight:700; white-space:pre-wrap;">${h.notes || '(未入力)'}</div>
                    </div>
                </div>

                <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
                    <div class="form-group">
                        <label for="g-author">作成者</label>
                        <input type="text" id="g-author" placeholder="例: メンテナンス 田中" value="${this.escapeHtml(guide.author || '')}" list="list-workers" oninput="app.autoSaveGuideDraftFromModal()">
                    </div>
                    <div class="form-group">
                        <label for="g-tags">タグ (カンマ区切り)</label>
                        <input type="text" id="g-tags" placeholder="例: 油漏れ, センサー異常" value="${this.escapeHtml(this.getGuideTags(guide).join(', '))}" oninput="app.autoSaveGuideDraftFromModal()">
                    </div>
                </div>

                <div class="guide-edit-layout">
                    <div class="guide-edit-main">
                        <div class="form-group">
                            <div id="g-text-label" class="form-group-label">手順書・技術メモ</div>
                            <div class="guide-photo-token-help">右の写真ボタンで本文中に [[写真1]] を挿入できます。</div>
                            <div class="guide-text-controls">
                                <label>
                                    <span>文字サイズ</span>
                                    <input type="number" id="g-font-size" min="9" max="24" step="1" value="${this.getGuideFontSize(guide)}" oninput="app.updateGuideTextLayout(); app.autoSaveGuideDraftFromModal();">
                                    <b>pt</b>
                                </label>
                                <label>
                                    <span>書体</span>
                                    <select id="g-font-family">
                                        <option value="gothic">ゴシック</option>
                                        <option value="meiryo">メイリオ</option>
                                        <option value="mincho">明朝</option>
                                        <option value="maru">丸め</option>
                                        <option value="mono">等幅</option>
                                    </select>
                                </label>
                                <button type="button" class="guide-inline-format-btn" onclick="app.applyGuideTextInlineFormat('font')">選択書体</button>
                                <button type="button" class="guide-inline-format-btn" onclick="app.applyGuideTextInlineFormat('bold')">太字</button>
                                <label>
                                    <span>色</span>
                                    <input type="color" id="g-font-color" value="${this.getGuideFontColor(guide)}">
                                </label>
                                <button type="button" class="guide-inline-format-btn" onclick="app.applyGuideTextInlineFormat('color')">選択色</button>
                                <span id="g-line-char-count"></span>
                            </div>
                            <div class="guide-font-note">※ ゴシック以外の書体を使うと、印刷時の適切な改行ポイントがずれる場合があります。青線は印刷時の改ページ位置の目安です。</div>
                            <div class="guide-editor-page-wrap">
                                <div id="g-text" class="guide-detail-textarea guide-rich-editor" contenteditable="true" role="textbox" aria-multiline="true" aria-labelledby="g-text-label" spellcheck="false" data-placeholder="次回同じトラブルが起きた際の参考となる手順、重要なポイントなどを記入してください。" oninput="app.rememberGuideEditorSelection(); app.autoSaveGuideDraftFromModal(); app.updateGuidePageBreakGuides(); app.updateGuidePhotoTokenHighlights()" onkeyup="app.rememberGuideEditorSelection(); app.updateGuidePageBreakGuides(); app.updateGuidePhotoTokenHighlights()" onmouseup="app.rememberGuideEditorSelection()" onfocus="app.rememberGuideEditorSelection(); app.updateGuidePageBreakGuides(); app.updateGuidePhotoTokenHighlights()" onscroll="app.updateGuidePageBreakGuides()">${this.sanitizeGuideRichHtml(guide.html || this.getGuideRichHtmlFromText(guide.text || ''))}</div>
                                <div id="g-page-break-guides" class="guide-page-break-guides" aria-hidden="true"></div>
                            </div>
                        </div>

                        <div class="form-group">
                            <label for="g-change-note">今回の変更内容</label>
                            <input type="text" id="g-change-note" value="${this.escapeHtml(draft ? (draft.guide?.changeNote || '') : (isRef ? '' : guide.pendingChangeNote || ''))}" placeholder="例: 写真を追加、注意点を追記、手順2を修正">
                        </div>
                    </div>

                    <aside class="guide-photo-side">
                        <label for="g-photos">手順写真・参考資料</label>
                        <div class="attachment-input-actions">
                            <input type="file" id="g-photos" accept="image/*" multiple>
                            <button type="button" class="secondary-btn registered-video-attach-btn" onclick="app.openRegisteredVideoAttachmentPicker('guide')"><i class="fa-solid fa-video"></i> 登録動画</button>
                        </div>
                        <div class="guide-photo-compress-note"><i class="fa-solid fa-gauge-high"></i> 追加画像は選択中の設定で自動軽量化します。</div>
                        ${this.getGuideImageCompressionPresetHtml()}
                        <div id="g-photo-previews" class="guide-photo-previews"></div>
                    </aside>
                </div>
            `;
            if (!draft && source?.guide) this.insertRelatedTips?.(content.querySelector('#g-title').closest('.form-group'), 'guide', source.id);
            this.updateGuideTextLayout();
            this.setupGuidePageBreakResizeObserver();
            this.updateGuidePhotoTokenHighlights();

            this.renderGuidePhotoPreviews();

            const photoIn = document.getElementById('g-photos');
            photoIn.onchange = () => this.attachGuidePhotos(photoIn);

            if (draft) document.getElementById('modal-save-btn').textContent = '手順書を登録';
            document.getElementById('g-change-note').addEventListener('input', () => this.autoSaveGuideDraftFromModal());

            // Add Print button to footer
            const footer = document.querySelector('.modal-footer');
            const closeFooterBtn = footer?.querySelector('.secondary-btn[onclick="app.requestCloseModal()"]');
            if (closeFooterBtn) {
                closeFooterBtn.textContent = '閉じる';
                closeFooterBtn.title = '画面を閉じる';
            }
            footer.insertAdjacentHTML('afterbegin', `
                <button class="secondary-btn" style="margin-right:auto" onclick="app.printGuide('${hId}')">
                    <i class="fa-solid fa-print"></i> 印刷する
                </button>
                <button class="secondary-btn" ${draft ? 'hidden' : ''} onclick="app.openGuideVersionHistory('${hId}')">
                    <i class="fa-solid fa-clock-rotate-left"></i> 変更ログ
                </button>
                <div class="app-save-status modal-save-status saved" title="保存状態">
                    <i class="fa-solid fa-circle-check"></i><span>保存済み</span>
                </div>
            `);
        });
    }

    getGuideUpdateDateLabel(value) {
        const date = new Date(value || '');
        return Number.isFinite(date.getTime()) ? date.toLocaleString('ja-JP') : value || '-';
    }

    getGuideVersionNumber(guide) {
        const raw = String(guide?.version || '1.0').replace(/^v/i, '');
        const num = parseFloat(raw);
        return Number.isFinite(num) ? num : 1.0;
    }

    getGuideVersionLabel(guide) {
        return `v${this.getGuideVersionNumber(guide).toFixed(1)}`;
    }

    getNextGuideVersion(guide) {
        return Math.round((this.getGuideVersionNumber(guide) + 0.1) * 10) / 10;
    }

    getGuideFontSize(guide = {}) {
        return Math.max(9, Math.min(24, Number(guide.fontSize) || 11));
    }

    getGuideFontKey(guide = {}) {
        const key = String(guide.fontFamily || 'gothic');
        return ['gothic', 'meiryo', 'mincho', 'maru', 'mono'].includes(key) ? key : 'gothic';
    }

    getGuideFontFamilyCss(guide = {}) {
        const fonts = {
            gothic: '"Yu Gothic", "Meiryo", sans-serif',
            meiryo: '"Meiryo", sans-serif',
            mincho: '"Yu Mincho", "MS Mincho", serif',
            maru: '"Yu Gothic", "Meiryo", sans-serif',
            mono: '"MS Gothic", "Consolas", monospace'
        };
        return fonts[this.getGuideFontKey(guide)];
    }

    getGuideFontColor(guide = {}) {
        return /^#[0-9a-f]{6}$/i.test(guide.fontColor || '') ? guide.fontColor : '#111827';
    }

    joinGuidePhotoTokenMarkup(html) {
        if (!html.includes('[') || !html.includes('<')) return html;
        const template = document.createElement('template');
        template.innerHTML = html;
        let nodes = [], line = '', changed = false;
        const flush = () => {
            for (const match of Array.from(line.matchAll(/\[\[写真\d+\]\]/g)).reverse()) {
                const start = match.index, end = start + match[0].length;
                const first = nodes.findIndex(entry => entry.end > start);
                const last = nodes.findIndex(entry => entry.end >= end);
                if (first === last) continue;
                // Keep formatting outside the token and keep its digits in one text node.
                const head = nodes[first], tail = nodes[last];
                head.node.replaceData(start - head.start, head.end - start, match[0]);
                for (let i = first + 1; i < last; i++) nodes[i].node.data = '';
                tail.node.deleteData(0, end - tail.start);
                changed = true;
            }
            nodes = [];
            line = '';
        };
        const visit = node => {
            if (node.nodeType === Node.TEXT_NODE) {
                const start = line.length;
                line += node.data;
                nodes.push({ node, start, end: line.length });
                return;
            }
            const block = ['BR', 'DIV', 'P'].includes(node.nodeName);
            if (block) flush();
            node.childNodes.forEach(visit);
            if (block) flush();
        };
        visit(template.content);
        flush();
        return changed ? template.innerHTML : html;
    }

    sanitizeGuideRichHtml(html = '') {
        const template = document.createElement('template');
        template.innerHTML = String(html || '');
        const allowed = new Set(['DIV', 'P', 'BR', 'B', 'STRONG', 'SPAN', 'FONT']);
        const toSafeHexColor = (value = '') => {
            const text = String(value || '').trim();
            const shortHex = text.match(/^#([0-9a-fA-F]{3})$/);
            if (shortHex) {
                return `#${shortHex[1].split('').map(char => char + char).join('')}`;
            }
            const hex = text.match(/^#[0-9a-fA-F]{6}$/);
            if (hex) return text;
            const rgb = text.match(/^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i);
            if (!rgb) return '';
            const parts = rgb.slice(1).map(part => Math.max(0, Math.min(255, Number(part) || 0)));
            return `#${parts.map(part => part.toString(16).padStart(2, '0')).join('')}`;
        };
        const toSafeFontFamily = (value = '') => {
            const family = String(value || '').replace(/[<>{}]/g, '').trim();
            if (!family || /url|expression|javascript/i.test(family)) return '';
            return family;
        };
        const getStyleValue = (style = '', name = '') => {
            const match = String(style || '').match(new RegExp(`(?:^|;)\\s*${name}\\s*:\\s*([^;]+)`, 'i'));
            return match ? match[1].trim() : '';
        };
        const cleanNode = (node) => {
            Array.from(node.childNodes).forEach(child => {
                if (child.nodeType === Node.TEXT_NODE) return;
                if (child.nodeType !== Node.ELEMENT_NODE) {
                    child.remove();
                    return;
                }
                const originalStyle = child.getAttribute('style') || '';
                const originalColor = child.getAttribute('color') || '';
                const originalFace = child.getAttribute('face') || '';
                cleanNode(child);
                if (!allowed.has(child.tagName)) {
                    child.replaceWith(...Array.from(child.childNodes));
                    return;
                }
                let target = child;
                if (child.tagName === 'FONT') {
                    target = document.createElement('span');
                    target.append(...Array.from(child.childNodes));
                    child.replaceWith(target);
                }
                Array.from(target.attributes).forEach(attr => target.removeAttribute(attr.name));
                if (target.tagName === 'SPAN') {
                    const parts = [];
                    const color = toSafeHexColor(originalColor || getStyleValue(originalStyle, 'color'));
                    const family = toSafeFontFamily(originalFace || getStyleValue(originalStyle, 'font-family'));
                    if (color) parts.push(`color:${color}`);
                    if (family) parts.push(`font-family:${family}`);
                    if (parts.length) target.setAttribute('style', parts.join(';'));
                }
            });
        };
        cleanNode(template.content);
        return this.joinGuidePhotoTokenMarkup(template.innerHTML);
    }

    getGuideRichHtmlFromText(text = '') {
        return this.escapeHtml(text || '').replace(/\n/g, '<br>');
    }

    getGuideTextFromRichHtml(html = '') {
        const div = document.createElement('div');
        div.innerHTML = this.sanitizeGuideRichHtml(html);
        return (div.innerText || '').replace(/\u00a0/g, ' ').trim();
    }

    getGuideLineChars(fontSize = 11) {
        return Math.max(22, Math.min(72, Math.round(45 * 11 / Math.max(9, Number(fontSize) || 11))));
    }

    updateGuideTextLayout() {
        const textarea = document.getElementById('g-text');
        const sizeInput = document.getElementById('g-font-size');
        const countLabel = document.getElementById('g-line-char-count');
        if (!textarea || !sizeInput) return;
        const fontSize = this.getGuideFontSize({ fontSize: sizeInput.value });
        const chars = this.getGuideLineChars(fontSize);
        const wrap = textarea.closest('.guide-editor-page-wrap');
        textarea.style.setProperty('--guide-font-size', `${fontSize}pt`);
        textarea.style.setProperty('--guide-line-chars', chars);
        textarea.style.setProperty('--guide-editor-width', `${chars + 2}em`);
        textarea.style.setProperty('--guide-first-page-break', '878px');
        textarea.style.setProperty('--guide-page-height', '1074px');
        if (wrap) {
            wrap.style.setProperty('--guide-font-size', `${fontSize}pt`);
            wrap.style.setProperty('--guide-line-chars', chars);
            wrap.style.setProperty('--guide-editor-width', `${chars + 2}em`);
        }
        textarea.cols = chars;
        if (countLabel) countLabel.textContent = `${chars}字/行`;
        this.updateGuidePageBreakGuides();
    }

    setupGuidePageBreakResizeObserver() {
        const editor = document.getElementById('g-text');
        if (!editor || typeof ResizeObserver === 'undefined') return;
        this._guidePageBreakResizeObserver?.disconnect?.();
        this._guidePageBreakResizeObserver = new ResizeObserver(() => {
            window.requestAnimationFrame(() => this.updateGuidePageBreakGuides());
        });
        this._guidePageBreakResizeObserver.observe(editor);
    }

    updateGuidePageBreakGuides() {
        const editor = document.getElementById('g-text');
        const guideLayer = document.getElementById('g-page-break-guides');
        if (!editor || !guideLayer) return;
        this.updateGuidePhotoTokenHighlights();
        const firstBreak = 720;
        const pageHeight = 1074;
        const editorHeight = Math.max(1, editor.clientHeight || 0);
        const visibleHeight = Math.max(editorHeight, editor.scrollHeight || 0);
        const scrollTop = editor.scrollTop || 0;
        const photoBlocks = this.getGuideEditorPhotoBlocks(editor);
        const lineHeight = Number.parseFloat(getComputedStyle(editor).lineHeight) || 24;
        const calibrationOffset = lineHeight * 3;
        const photoLineCorrection = photoBlocks.length && !this._guidePhotoHeightsAligned ? lineHeight : 0;
        const lines = [];
        for (let top = firstBreak; top <= visibleHeight + scrollTop + pageHeight; top += pageHeight) {
            let adjustedTop = top;
            for (let pass = 0; pass < 4; pass++) {
                const photoShift = photoBlocks
                    .filter(block => block.top < adjustedTop)
                    .reduce((sum, block) => sum + block.extraHeight, 0);
                const nextTop = top - photoShift;
                if (Math.abs(nextTop - adjustedTop) < 1) break;
                adjustedTop = nextTop;
            }
            const rawY = adjustedTop + calibrationOffset + photoLineCorrection - (lineHeight / 2) - scrollTop;
            const y = 10 + Math.round((rawY - 10) / lineHeight) * lineHeight;
            if (y < 0 || y > editorHeight) continue;
            lines.push(`<div class="guide-page-break-line" style="top:${y}px;"></div>`);
        }
        if (!lines.length) {
            const fallbackRawTop = Math.max(140, Math.min(firstBreak, editorHeight - 90));
            const fallbackTop = 10 + Math.round((fallbackRawTop - 10) / lineHeight) * lineHeight;
            lines.push(`<div class="guide-page-break-line visible-sample" style="top:${fallbackTop}px;"></div>`);
        }
        guideLayer.innerHTML = lines.join('');
    }

    updateGuidePhotoTokenHighlights() {
        const editor = document.getElementById('g-text');
        if (!editor || !window.CSS?.highlights || typeof Highlight === 'undefined') return;
        const ranges = [];
        const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
            const node = walker.currentNode;
            const text = node.nodeValue || '';
            const pattern = /\[\[写真\d+\]\]/g;
            let match;
            while ((match = pattern.exec(text)) !== null) {
                const range = document.createRange();
                range.setStart(node, match.index);
                range.setEnd(node, match.index + match[0].length);
                ranges.push(range);
            }
        }
        CSS.highlights.set('guide-photo-token', new Highlight(...ranges));
    }

    clearGuidePhotoTokenHighlights() {
        if (window.CSS?.highlights) CSS.highlights.delete('guide-photo-token');
    }

    getGuideEditorPhotoBlocks(editor) {
        const photos = (this._tempPhotos || []).map(photo => this.normalizeGuidePhoto(photo));
        if (!editor || !photos.length) return [];
        const editorRect = editor.getBoundingClientRect();
        const lineHeight = Number.parseFloat(getComputedStyle(editor).lineHeight) || 24;
        const contentWidth = Math.max(1, editor.clientWidth - 24);
        const tokenBlocks = [];
        const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
            const node = walker.currentNode;
            const text = node.nodeValue || '';
            const pattern = /\[\[写真(\d+)\]\]/g;
            let match;
            while ((match = pattern.exec(text)) !== null) {
                const photoIndex = Number(match[1]) - 1;
                const photo = photos[photoIndex];
                if (!photo?.src) continue;
                const range = document.createRange();
                range.setStart(node, match.index);
                range.setEnd(node, match.index + match[0].length);
                const rect = range.getBoundingClientRect();
                range.detach?.();
                const tokenTop = rect.height
                    ? rect.top - editorRect.top + (editor.scrollTop || 0)
                    : 0;
                const size = this.getGuidePhotoNaturalSizeSync(photo.src);
                const aspect = Math.max(0.05, (size.height || 1) / Math.max(1, size.width || 1));
                const printSize = Math.max(20, Math.min(100, Number(photo.printSize) || 72));
                const isPending = !!size.pending;
                const estimatedHeightRaw = isPending
                    ? contentWidth * 0.42
                    : Math.min(420, contentWidth * (printSize / 100) * aspect);
                const estimatedHeight = estimatedHeightRaw * 0.95;
                tokenBlocks.push({
                    top: tokenTop,
                    height: estimatedHeight
                });
            }
        }
        const rowMap = new Map();
        tokenBlocks.forEach(block => {
            const key = Math.round(block.top / Math.max(1, lineHeight)) * Math.max(1, lineHeight);
            const current = rowMap.get(key) || { top: block.top, height: 0 };
            current.top = Math.min(current.top, block.top);
            current.height = Math.max(current.height, block.height);
            rowMap.set(key, current);
        });
        return Array.from(rowMap.values()).map(block => ({
            top: block.top,
            extraHeight: Math.max(0, block.height + 34 - lineHeight)
        }));
    }

    getGuideEditorHtml() {
        const editor = document.getElementById('g-text');
        return this.sanitizeGuideRichHtml(editor?.innerHTML || '');
    }

    normalizeGuideRevision(revision) {
        return {
            version: revision?.version || 'v1.0',
            updatedAt: revision?.updatedAt || '',
            title: String(revision?.title || '').trim(),
            author: revision?.author || '',
            changeNote: revision?.pendingChangeNote?.trim() || revision?.changeNote || '',
            text: revision?.text || '',
            html: this.sanitizeGuideRichHtml(revision?.html || this.getGuideRichHtmlFromText(revision?.text || '')),
            tags: this.getGuideTags(revision || {}),
            photos: Array.isArray(revision?.photos) ? revision.photos.map(photo => this.normalizeGuidePhoto(photo)) : [],
            fontSize: this.getGuideFontSize(revision)
        };
    }

    openGuideVersionHistory(hId) {
        const h = store.activeData.history.find(x => String(x.id) === String(hId));
        if (!h?.guide) return alert('まず手順書を保存してください。');
        const current = this.normalizeGuideRevision({
            ...h.guide,
            version: this.getGuideVersionLabel(h.guide),
            changeNote: h.guide.revisionPending ? (h.guide.pendingChangeNote?.trim() || '自動保存') : h.guide.changeNote
        });
        const editing = !!h.guide.revisionPending;
        const previous = (h.guide.revisions || []).map(r => this.normalizeGuideRevision(r))
            .sort((a, b) => this.getGuideVersionNumber(b) - this.getGuideVersionNumber(a));
        const revisions = [current, ...previous];

        this.openModal('guide-version-history', '手順書の変更ログ', () => {
            const content = document.getElementById('modal-content');
            content.innerHTML = `
                <div class="guide-version-list">
                    ${revisions.length <= 1 ? `
                        <div class="storage-duplicate-note">
                            <i class="fa-solid fa-circle-info"></i>
                            まだ戻せる版がありません。登録済みの手順書を編集すると、直前の確定版を1件残します。
                        </div>
                    ` : ''}
                    ${revisions.map((rev, idx) => {
                        const isCurrent = idx === 0;
                        return `
                            <article class="guide-version-card ${isCurrent ? 'current' : ''}">
                                <div class="guide-version-card-head">
                                    <span>${isCurrent && editing ? '編集中' : this.escapeHtml(rev.version)}</span>
                                    <b>${this.escapeHtml(this.getGuideUpdateDateLabel(rev.updatedAt))}</b>
                                    <em>${isCurrent ? (editing ? '自動保存' : '現在') : idx === 1 ? '直前の版' : '以前の版'}</em>
                                </div>
                                <div class="guide-version-meta">
                                    更新者: ${this.escapeHtml(rev.author || '不明')} / 変更内容: ${this.escapeHtml(rev.changeNote || '未入力')}
                                </div>
                                ${rev.title ? `<div class="guide-version-meta">タイトル: ${this.escapeHtml(rev.title)}</div>` : ''}
                                <div class="guide-version-preview">${this.escapeHtml(rev.text || '').slice(0, 180).replace(/\n/g, '<br>')}</div>
                                ${isCurrent ? '' : `
                                    <button type="button" class="secondary-btn" onclick="app.rollbackGuideVersion('${this.escapeJs(hId)}', '${this.escapeJs(rev.version)}')">
                                        <i class="fa-solid fa-rotate-left"></i> この版へ戻す
                                    </button>
                                `}
                            </article>
                        `;
                    }).join('')}
                </div>
            `;
            const saveBtn = document.getElementById('modal-save-btn');
            if (saveBtn) saveBtn.style.display = 'none';
            const back = document.querySelector('#modal-container .modal-footer .secondary-btn');
            const department = store.data.currentDepartmentId;
            if (back) {
                back.textContent = '手順書に戻る';
                back.onclick = () => {
                    if (store.data.currentDepartmentId === department) this.openGuideModal(hId);
                    else this.closeModal();
                };
            }
        });
    }

    async rollbackGuideVersion(hId, version) {
        const h = store.activeData.history.find(x => String(x.id) === String(hId));
        if (!h?.guide) return;
        const target = (h.guide.revisions || []).find(r => String(r.version) === String(version));
        if (!target) return alert('指定した版が見つかりません。');
        if (!confirm(`${version} の内容へ戻しますか？\n現在の内容は直前の版として1件残すので、変更ログから戻せます。`)) return;

        const department = store.data.currentDepartmentId;
        try {
            await store.runAtomicSaveBatch(() => {
                const record = store.activeData.history.find(item => String(item.id) === String(hId));
                const current = record?.guide;
                if (store.data.currentDepartmentId !== department || !current?.revisions?.includes(target)) {
                    throw new Error('手順書が更新されました。変更ログを開き直してください。');
                }
                const before = this.previousGuideSnapshot(record);
                const restored = this.normalizeGuideRevision(target);
                restored.photos.forEach((photo, i) => {
                    const saved = target.layers?.[i];
                    if (!saved || !photo.src) return;
                    const id = this.getGuidePhotoManagerId(record.id, photo, i);
                    // Preserve live annotations for an unchanged image. Restore them with a rotated or removed image.
                    if (before.photos.some((item, j) => item.src === photo.src && this.getGuidePhotoManagerId(record.id, item, j) === id)) return;
                    for (const [table, list] of [['photoManagerOverlays', saved.managerMarks], ['photoManagerEditorGlobals', saved.managerGlobalMarks]]) {
                        if (Array.isArray(list) && list.length) (store.activeData[table] ??= {})[id] = structuredClone(list);
                        else if (store.activeData[table]) delete store.activeData[table][id];
                    }
                });
                record.guide = {
                    ...restored,
                    title: target.title == null ? (current.title || '') : restored.title,
                    author: target.author == null ? (current.author || '') : restored.author,
                    version: `v${this.getNextGuideVersion(current).toFixed(1)}`,
                    updatedAt: new Date().toISOString(),
                    changeNote: `${version} に復元`,
                    revisions: [before]
                };
            });
        } catch (error) {
            this.showToast(`手順書を復元できませんでした。${error.message}`, 'error');
            return;
        }
        if (store.data.currentDepartmentId !== department) return;
        this.closeModal();
        this.openGuideModal(hId);
        this.renderGuides();
        this.renderHistory();
    }

    async printGuide(hId) {
        const h = store.activeData.history.find(x => String(x.id) === String(hId)) || store.activeData.manualGuideDrafts?.find(x => String(x.id) === String(hId));
        if (!h) return;
        const machine = h.machineId === 'COMMON' ? { name:'全般・共通', model:'-' } : this.getHistoryMachine(h);
        const source = h.guide ? h : this.getHistoryGuideSource(h);
        const guide = source?.guide;
        if (!guide) return alert('まず手順書を保存してください。');

        const printWindow = window.open('', '_blank');
        if (!printWindow) return this.showToast?.('手順書の印刷画面を開けませんでした。ポップアップの設定を確認してください。', 'error');
        const fontSize = this.getGuideFontSize(guide);
        const lineChars = this.getGuideLineChars(fontSize);
        const printLineChars = Math.max(22, lineChars - 4);
        const guideTitle = this.getGuideDisplayTitle?.(h, guide) || this.getHistoryDisplayText(h);
        const videoReference = photo => `<span class="guide-video-reference">参考動画「${this.escapeHtml(photo.name)}」</span>`;
        let guideContentHTML, photosHTML;
        try {
            [guideContentHTML, photosHTML] = await Promise.all([
                this.renderGuideTextWithPhotoTokens(guide, videoReference, source.id),
                this.renderGuideUnreferencedPhotosHtml(guide, videoReference, source.id)
            ]);
        } catch (error) {
            printWindow.close?.();
            this.showToast?.('注記付き写真を作成できなかったため、印刷を中止しました。', 'error');
            return;
        }

        printWindow.document.write(`
            <html>
                <head>
                    <title>作業手順書 - ${machine?.name}</title>
                    <style>
                        body { font-family: sans-serif; padding: 24px 36px; }
                        h1 { border-bottom: 2px solid #333; padding-bottom: 6px; margin: 0 0 14px; font-size: 24pt; line-height: 1.2; }
                        .meta { width: ${printLineChars}em; max-width: 100%; margin-bottom: 18px; padding: 4px 0 10px; border-bottom: 1px dashed #bbb; font-size: 11pt; line-height: 1.45; }
                        .meta-grid { display:grid; grid-template-columns:max-content max-content; gap:6px 32px; justify-content:start; }
                        .meta-wide { grid-column: span 2; }
                        .meta-notes { border-top: 1px dashed #ddd; padding-top: 6px; margin-top: 2px; }
                        .content { white-space: normal; line-height: 1.6; font-size: ${fontSize}pt; width: ${printLineChars}em; max-width: 100%; font-family: "Yu Gothic", "Meiryo", sans-serif; font-weight: 400; color: #111827; }
                        .guide-inline-photo { display: block; width: var(--guide-photo-size, 72%); max-width: 100%; max-height: 420px; margin: 14px 0 20px; border: 1px solid #ccc; object-fit: contain; }
                        .guide-inline-photo-row { display: flex; gap: 10px; align-items: flex-start; margin: 14px 0 20px; max-width: 100%; }
                        .guide-inline-photo-row .guide-inline-photo { flex: 0 1 var(--guide-photo-size, 72%); min-width: 0; max-width: var(--guide-photo-size, 72%); width: var(--guide-photo-size, 72%); max-height: 360px; margin: 0; }
                        .guide-video-reference { min-width: 0; max-width: 100%; overflow-wrap: anywhere; }
                        .guide-photo-rest { margin-top: 40px; display: flex; flex-wrap: wrap; align-items: flex-start; gap: 20px; }
                        .guide-photo-rest img { flex: none; max-width: 100%; height: auto; box-sizing: border-box; border: 1px solid #ccc; }
                        @media print { .no-print { display:none; } }
                    </style>
                </head>
                <body>
                    <div class="no-print" style="margin-bottom:20px;">
                        <button onclick="window.print()">印刷実行</button>
                    </div>
                    <h1>作業手順書: ${this.escapeHtml(guideTitle)}</h1>
                    <div class="meta">
                        <div class="meta-grid">
                            <div><strong>機械:</strong> ${this.escapeHtml(machine?.name || '')} [${this.escapeHtml(machine?.model || '')}]</div>
                            <div><strong>作成者:</strong> ${this.escapeHtml(guide.author || '不明')}</div>
                            <div><strong>記録日:</strong> ${this.escapeHtml(h.date || '')}</div>
                            <div><strong>手順書最終更新:</strong> ${this.escapeHtml(this.getGuideUpdateDateLabel(guide.updatedAt))}</div>
                            <div class="meta-wide"><strong>元の履歴:</strong> ${this.escapeHtml(this.getHistoryDisplayText(h))}</div>
                            <div class="meta-wide meta-notes">
                                <strong>【原因】:</strong> ${this.escapeHtml(h.cause || '(点検記録に未入力)')}
                            </div>
                            <div class="meta-wide">
                                <strong>【処置内容】:</strong> ${this.escapeHtml(h.notes || '(点検記録に未入力)')}
                            </div>
                        </div>
                    </div>
                    <div class="content">${guideContentHTML}</div>
                    ${photosHTML ? `<div class="guide-photo-rest">${photosHTML}</div>` : ''}
                </body>
            </html>
        `);
        printWindow.document.close();
    }

    getGuideReferencedPhotoNumbers(text = '') {
        const numbers = new Set();
        String(text || '').replace(/\[\[写真(\d+)\]\]/g, (_, rawNumber) => {
            const number = Number(rawNumber);
            if (Number.isFinite(number) && number > 0) numbers.add(number);
            return '';
        });
        return numbers;
    }

    async getGuidePrintablePhotoSrc(item = {}) {
        const src = this.getGuidePhotoSrc(item);
        if (!src || !this.guidePhotoHasAnnotations(item)) return src;
        await window.maintenanceLazyFeatures?.loadPhotoEffects?.();
        return this.renderPhotoManagerImageWithMarks({ ...item, source: 'guide', src });
    }

    async renderGuideTextWithPhotoTokens(guide = {}, renderVideo = null, recordId = null) {
        const department = store.activeData;
        const sourceHtml = this.sanitizeGuideRichHtml(guide.html || this.getGuideRichHtmlFromText(guide.text || ''));
        const photos = Array.isArray(guide.photos) ? guide.photos.map(photo => this.normalizeGuidePhoto(photo)) : [];
        const tokenPattern = /\[\[写真(\d+)\]\]/g;
        const tokenRunPattern = /(?:\[\[写真\d+\]\](?:\s|&nbsp;|<br\s*\/?>)*)+/g;
        let html = '';
        let lastIndex = 0;
        let match;
        const renderPhoto = async (photoIndex) => {
            const photo = photos[photoIndex];
            if (photo?.videoId && renderVideo) return renderVideo(photo);
            if (!photo?.src) {
                return `<span style="color:#b91c1c; font-weight:700;">[[写真${photoIndex + 1}]]</span>`;
            }
            const printableSrc = await this.getGuidePrintablePhotoSrc(this.getGuidePhotoRenderItem(photo, recordId, photoIndex, department));
            const printSize = Math.max(20, Math.min(100, Number(photo.printSize) || 72));
            return `<img class="guide-inline-photo" src="${this.escapeHtml(printableSrc)}" alt="写真${photoIndex + 1}" style="--guide-photo-size:${printSize}%;">`;
        };
        while ((match = tokenRunPattern.exec(sourceHtml)) !== null) {
            html += sourceHtml.slice(lastIndex, match.index);
            const numbers = Array.from(match[0].matchAll(tokenPattern))
                .map(token => Number(token[1]) - 1)
                .filter(index => Number.isFinite(index) && index >= 0);
            if (numbers.length > 1) {
                const images = [];
                for (const photoIndex of numbers) images.push(await renderPhoto(photoIndex));
                html += `<div class="guide-inline-photo-row">${images.join('')}</div>`;
            } else if (numbers.length === 1) {
                html += await renderPhoto(numbers[0]);
            } else {
                html += match[0];
            }
            lastIndex = match.index + match[0].length;
        }
        html += sourceHtml.slice(lastIndex);
        return html || '';
    }

    async renderGuideUnreferencedPhotosHtml(guide = {}, renderVideo = null, recordId = null) {
        const department = store.activeData;
        const referenced = this.getGuideReferencedPhotoNumbers(guide.html ? this.joinGuidePhotoTokenMarkup(guide.html) : guide.text || '');
        const parts = [];
        for (const [index, p] of (guide.photos || []).entries()) {
            if (referenced.has(index + 1)) continue;
            const photo = this.normalizeGuidePhoto(p);
            if (photo.videoId && renderVideo) parts.push(renderVideo(photo));
            else if (photo.src) parts.push(`<img src="${this.escapeHtml(await this.getGuidePrintablePhotoSrc(this.getGuidePhotoRenderItem(photo, recordId, index, department)))}" alt="写真${index + 1}" style="width:${Math.max(20, Math.min(100, Number(photo.printSize) || 72))}%;">`);
        }
        return parts.join('');
    }

    highlightText(text, query) {
        if (!query || !text) return text;
        const normQuery = MaintenanceStore.toHalfWidthLower(query);
        const terms = normQuery.split(/[\s　]+/).filter(Boolean);
        if (terms.length === 0) return text;
        
        const normText = MaintenanceStore.toHalfWidthLower(text);
        const ranges = [];
        
        terms.forEach(term => {
            let pos = normText.indexOf(term);
            while (pos !== -1) {
                ranges.push({ start: pos, end: pos + term.length });
                pos = normText.indexOf(term, pos + 1);
            }
        });

        if (ranges.length === 0) return text;

        // Merge overlapping ranges
        ranges.sort((a, b) => a.start - b.start);
        const merged = [];
        if (ranges.length > 0) {
            let cur = { ...ranges[0] };
            for (let i = 1; i < ranges.length; i++) {
                if (ranges[i].start < cur.end) {
                    cur.end = Math.max(cur.end, ranges[i].end);
                } else {
                    merged.push(cur);
                    cur = { ...ranges[i] };
                }
            }
            merged.push(cur);
        }

        // Apply highlights back to front
        let finalHtml = text;
        for (let i = merged.length - 1; i >= 0; i--) {
            const r = merged[i];
            const original = finalHtml.substring(r.start, r.end);
            finalHtml = finalHtml.substring(0, r.start) + `<span class="highlight">${original}</span>` + finalHtml.substring(r.end);
        }
        return finalHtml;
    }

    editMachine(id) {
        this.openMachineModal(id);
    }

    deleteMachine(id) {
        if (confirm('この機械を削除（アーカイブ）しますか？\n（復元は管理画面から可能です）')) {
            const machine = store.getMachines(true).find(m => String(m.id) === String(id));
            store.updateMachine(id, { deleted: true });
            this.recordAdminOperationLog?.('archive', '装置をアーカイブ', machine?.name || id, { view: 'machine', id });
            this.renderMachines();
            this.renderCalendar();
        }
    }

    async restoreMachine(id, button) {
        const findMachine = () => store.activeData.machines.find(m => String(m.id) === String(id));
        if (button?.disabled || !findMachine()?.deleted) return false;
        const departmentId = store.data.currentDepartmentId;
        if (button) button.disabled = true;
        let restored;
        try {
            restored = await store.runAtomicSaveBatch(() => {
                if (store.data.currentDepartmentId !== departmentId) throw new Error('元の部署で管理画面を開き直してください。');
                const machine = findMachine();
                if (!machine?.deleted) return null;
                store.updateMachine(id, { deleted: false });
                return machine;
            });
        } catch (error) {
            this.showToast?.(`装置を復元できませんでした。${error.message}`, 'error');
            return false;
        } finally {
            if (button) button.disabled = false;
        }
        if (!restored) return false;
        try {
            this.recordAdminOperationLog?.('restore', '装置を復元', restored.name || id, { view: 'machine', id: restored.id }, departmentId);
        } catch (error) {
            this.showToast?.(`装置を復元しました。操作ログの保存に失敗しました。${error.message}`, 'warning');
        }
        if (store.data.currentDepartmentId === departmentId) {
            if (document.querySelector('#modal-container[data-modal-type="workers-maint"]')) this.renderWorkerMaintenanceModal();
            this.renderMachines();
            this.renderCalendar();
        }
        return true;
    }
    }

    for (const name of Object.getOwnPropertyNames(MaintenanceAppMaintenanceFormMethods.prototype)) {
        if (name !== 'constructor') {
            MaintenanceApp.prototype[name] = MaintenanceAppMaintenanceFormMethods.prototype[name];
        }
    }
})();

