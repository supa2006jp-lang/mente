(function () {
    if (typeof MaintenanceApp === 'undefined') return;

    const normalizeSearchText = value => MaintenanceStore.toHalfWidthLower(String(value ?? '').normalize('NFKC'));
    const matchesSearchTerm = (term, text, duration = '') => {
        if (!/^(?:\d+(?:\.\d+)?|\.\d+)分$/.test(term)) return text.includes(term);
        return duration.split(' ', 1)[0] === `${Number(term.slice(0, -1))}分`;
    };

    class MaintenanceAppHistoryMethods extends MaintenanceApp {
    getHistoryTypeKey(h = {}) {
        h ||= {};
        if (h.isManualGuide) return 'guide';
        const hasTask = h.taskId != null && h.taskId !== '';
        if (hasTask && Number.isInteger(h.scheduledPeriodDays)) return h.scheduledPeriodDays > 0 ? 'periodic' : 'singleMaintenance';
        if (h.isSingleMaintenance) return 'singleMaintenance';
        if (hasTask) return h.historyType === 'singleMaintenance' ? 'singleMaintenance' : 'periodic';
        if (h.isDokatei) return 'dokatei';
        if (h.isNonProductionStop) return 'nonProductionStop';
        if (h.historyType === 'singleMaintenance') return 'singleMaintenance';
        if (h.historyType === 'periodic') return 'periodic';
        // Older CSV imports stored a task title without a schedule ID.
        if (!h.historyType && h.isSudden === false && h.taskContent && !h.errorContent) return 'periodic';
        return 'sudden';
    }

    isPlannedHistory(h) {
        return ['periodic', 'singleMaintenance'].includes(this.getHistoryTypeKey(h));
    }

    setHistoryTroubleType(record, type) {
        if (this.isPlannedHistory(record)) {
            record.taskContent ||= this.getHistoryDisplayText(record);
            record.errorContent ||= record.taskContent;
            delete record.taskId;
            delete record.scheduledDate;
            delete record.scheduledPeriodDays;
            delete record.skillKey;
        }
        record.historyType = 'sudden';
        record.isSudden = true;
        record.isSingleMaintenance = false;
        record.isDokatei = type === 'dokatei';
        record.isNonProductionStop = type === 'nonProductionStop';
    }

    getStopScheduleNotice(record) {
        if (record.taskId == null || record.taskId === '') return '点検予定との結び付きはありません。';
        const task = this.findScheduledTask(record.taskId, record.machineId);
        const date = this.getHistoryScheduledDate(record, task);
        const title = record.taskContent || task?.content || '点検';
        const unlink = `「${title}」${date ? `（予定日 ${date}）` : ''}の完了記録からこの履歴を外します。`;
        if (!task || !this.isCalendarTaskVisible(task) || !this.isScheduledTaskOccurrenceDate(task, date)) {
            return unlink + '現在の予定表に対応する点検日はありません。';
        }
        return unlink + (this.findScheduledTaskCompletion(task, date, undefined, record.id)
            ? 'この予定日は別の履歴で完了として集計します。' : 'この予定日は未完了になります。');
    }

    getHistoryMachineId(record, owners) {
        const id = String(record.machineId ?? '');
        if (id || record.taskId == null || record.taskId === '') return id;
        return String((owners ? owners.get(String(record.taskId)) : this.findScheduledTask(record.taskId)?.machineId) ?? '');
    }

    getHistoryMachine(record, registered, owners) {
        if (registered === undefined) {
            const id = this.getHistoryMachineId(record, owners);
            registered = id && store.getMachines(true).find(machine => String(machine.id) === id);
        }
        if (registered) return registered;
        if (!record.machineName && !record.machineModel) return null;
        return { id: this.getHistoryMachineId(record, owners), name: record.machineName || '不明', model: record.machineModel || '',
            category: record.machineCategory || '', lineNo: record.lineNo ?? '', deleted: true };
    }

    getHistoryEquipmentGroupKey(record) {
        const id = String(record.machineId ?? '');
        return JSON.stringify(id ? [id] : [record.machineName || '', record.machineModel || '', String(record.lineNo ?? '')]);
    }

    getHistoryMachineFromMap(record, machinesById, owners) {
        const id = this.getHistoryMachineId(record, owners);
        return this.getHistoryMachine(record, machinesById.get(id) || null, owners);
    }

    filterHistoryRecordsByLine(records, line, machines = store.getMachines(true), owners = this.getScheduledTaskOwners()) {
        if (line === 'all') return records;
        const machinesById = new Map(machines.map(machine => [String(machine.id), machine]));
        return records.filter(record => {
            const recordedLine = String(record.lineNo ?? '').trim();
            const machineLine = machinesById.get(this.getHistoryMachineId(record, owners))?.lineNo;
            return (recordedLine || String(machineLine ?? '').trim()) === String(line);
        });
    }

    isMissingHistoryMachine(record, hasRegisteredMachine) {
        if (hasRegisteredMachine) return false;
        if (record.machineId == null || record.machineId === '') return true;
        if (record.retiredMachineId !== undefined) {
            return record.retiredMachineId == null || String(record.retiredMachineId) !== String(record.machineId);
        }
        // Older permanent deletions saved the name and model together, including an empty model.
        return typeof record.machineName !== 'string' || typeof record.machineModel !== 'string'
            || !(record.machineName.trim() || record.machineModel.trim());
    }

    getHistoryFilterMachines() {
        const machines = new Map(store.getMachines(true).map(m => [String(m.id), m]));
        const owners = this.getScheduledTaskOwners();
        for (const h of store.activeData.history || []) {
            const id = this.getHistoryMachineId(h, owners);
            if (h.isManualGuide || !id || machines.has(id)) continue;
            const retired = this.getHistoryMachine(h, null, owners);
            if (retired) machines.set(id, retired);
        }
        return [...machines.values()];
    }

    normalizeHistoryPartMeasurement(part) {
        if (!part) return part;
        const unit = String(part.unit || '個').normalize('NFKC').trim().toLowerCase();
        if (!['kg', 'キログラム'].includes(unit)) return { ...part, unit: ['g', 'グラム'].includes(unit) ? 'g' : part.unit || '個' };
        const number = value => Number.isFinite(Number(value)) ? Number(value) : null;
        const count = number(part.count ?? part.qty ?? 0), price = part.price == null || String(part.price).trim() === '' ? null : number(part.price);
        return { ...part, count: count === null ? part.count : MaintenanceStore.scalePartMeasurement(count, 1000), unit: 'g',
            price: price === null ? part.price : price / 1000 };
    }

    async openCalendarDayEditor(open, backLabel = '日付に戻る') {
        const day = document.getElementById('modal-content');
        const resume = day.resumeCalendarDay;
        this.closeModal();
        const pending = open();
        if (!resume) return;
        // The first history edit after reloading loads the photo editor on demand.
        if (pending?.then) await pending;
        const form = document.querySelector('#modal-content :is(#complete-form, #edit-history-form, #sudden-form)');
        if (!form) {
            if (day.isConnected && document.getElementById('modal-overlay').classList.contains('hidden')) resume();
            return;
        }
        // Keep the return path on this form only. Opening any other form drops it.
        form.resumeCalendarDay = () => {
            if (form.isConnected && document.getElementById('modal-overlay').classList.contains('hidden')) resume();
        };
        const back = document.querySelector('#modal-container .modal-footer .secondary-btn');
        back.textContent = backLabel;
        back.onclick = () => {
            if (this.requestCloseModal()) form.resumeCalendarDay();
        };
    }

    openDayQuickMenu(dateStr, calendarList = null) {
        const scheduled = this.getScheduledTasksForDate(dateStr).filter(item => this.matchesCalendarLineFilter(item));
        const history = this.getHistoryForDate(dateStr).filter(item => this.matchesCalendarLineFilter(item));
        const deliveries = this.getCalendarDeliveries(dateStr);
        const todos = this.calendarTodosFor(dateStr);
        const memo = String(store.activeData.memos?.[dateStr] ?? '');
        const late = dateStr < this.getLocalDateString();
        const line = this.calendarLineCaption();
        const escape = value => this.escapeHtml(String(value ?? ''));
        this.openModal('day-menu', this.calendarDayLabel(dateStr), () => {
            const content = document.getElementById('modal-content');
            this.registerCalendarDayRefresh(content, () => this.openDayQuickMenu(dateStr, calendarList));
            if (calendarList) content.resumeCalendarDay = () => {
                if (this.currentView === 'calendar' && calendarList.department === store.data.currentDepartmentId &&
                    calendarList.line === this.calLineFilter) this.openDayQuickMenu(dateStr, calendarList);
            };
            const plans = scheduled.map(task => {
                const period = this.getScheduledTaskOccurrencePeriodDays(task, dateStr);
                const type = period > 0 ? '定期' : '単発';
                return `<article class="calendar-day-task">
                    <div>
                        <span class="calendar-label ${late ? 'late' : 'plan'}">${type}${late ? '・期限切れ' : ''}</span>
                        <strong>${escape(task.content || '予定')}</strong>
                        <small>${escape(this.calendarTaskLabel(task))}</small>
                    </div>
                    <button type="button" class="primary-btn" data-task="${escape(task.id)}" data-machine="${escape(task.machineId)}" data-day="${escape(dateStr)}"
                        onclick="app.openCalendarDayEditor(() => app.openCompletionForm(this.dataset.task, this.dataset.day, '', this.dataset.machine))">完了を記録</button>
                </article>`;
            });
            const records = history.map(record => {
                const workers = Array.isArray(record.workers) ? record.workers.join('、') : record.workers;
                const description = [this.calendarEquipmentLabel(record), workers].filter(Boolean).join(' ／ ');
                return `<button type="button" class="history-inline-action calendar-day-record" data-record="${escape(record.id)}"
                    onclick="app.openCalendarDayEditor(() => app.openHistoryEditForm(this.dataset.record))">
                    <span>
                        <span class="calendar-label ${this.isPlannedHistory(record) ? 'history' : 'incident'}">${this.calendarRecordLabel(record)}</span>
                        <strong>${escape(this.getHistoryDisplayText(record))}</strong>
                        <small>${escape(description)}</small>
                    </span>
                    <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
                </button>`;
            });
            content.innerHTML = `
                <section data-section="plan" data-day="${escape(dateStr)}">
                    <h4>メンテナンス予定 <span>${plans.length}件</span></h4>
                    ${plans.join('') || '<p class="calendar-day-empty">予定はありません。</p>'}
                </section>
                ${todos.length ? `<section data-section="todo">
                    <h4>ToDo期限 <span>${todos.length}件</span></h4>
                    ${this.calendarTodoCards(todos)}
                </section>` : ''}
                <section data-section="history">
                    <h4>作業記録 <span>${records.length}件</span></h4>
                    ${records.join('') || '<p class="calendar-day-empty">記録はありません。</p>'}
                </section>
                <section data-section="memo">
                    <h4>メモ</h4>
                    ${memo.trim() ? `<p class="calendar-day-note">${escape(memo)}</p>` : ''}
                    <button type="button" class="secondary-btn calendar-day-note-edit"><i class="fa-solid fa-note-sticky" aria-hidden="true"></i>
                        ${memo.trim() ? 'メモを編集' : 'メモを追加'}</button>
                </section>`;
            this.bindCalendarTodos(content, todos, () => this.openDayQuickMenu(dateStr, calendarList));
            content.querySelectorAll('.calendar-day-task .primary-btn').forEach((button, index) => {
                this.addCalendarMoveButton(button, scheduled[index], dateStr, (target, notice) => {
                    if (!button.isConnected || content.closest('#modal-overlay.hidden')) return;
                    if (calendarList) {
                        this.openDayQuickMenu(target, calendarList);
                        const match = [...document.querySelectorAll('#modal-content .calendar-day-task .primary-btn')].find(el =>
                            el.dataset.task === button.dataset.task && el.dataset.machine === button.dataset.machine);
                        match?.focus({ preventScroll: true });
                        match?.closest('.calendar-day-task').scrollIntoView({ block: 'nearest', behavior: 'instant' });
                    } else {
                        this.closeModal();
                        this.focusCalendarDate(new Date(target + 'T12:00:00'));
                    }
                    this.showToast(notice);
                });
            });
            content.querySelector('.calendar-day-note-edit').onclick = () => {
                this.closeModal();
                this.openCalendarMemoEditor(dateStr, null, { returnToDayMenu: true, calendarList });
            };
            if (deliveries.length) {
                this.prependCalendarDeliveries(content, deliveries, () => this.openDayQuickMenu(dateStr, calendarList));
                const section = content.querySelector('.calendar-delivery-list');
                section.dataset.section = 'delivery';
                section.querySelector('h4').textContent = '部品の入荷予定 ' + deliveries.length + '件';
                content.querySelector('[data-section="plan"]').after(section);
            }
            const tools = document.createElement('div');
            tools.className = 'calendar-day-tools';
            tools.innerHTML = `
                <div class="calendar-day-nav">
                    <button type="button" data-offset="-1"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i> 前日</button>
                    <button type="button" class="calendar-day-locate">この日を表示</button>
                    <button type="button" data-offset="1">翌日 <i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>
                </div>
                <span>${escape(line)}${this.calLineFilter && this.calLineFilter !== 'all' ? (todos.length ? '（入荷・ToDo・メモは部署共通）' : '（入荷・メモは部署共通）') : ''}</span>`;
            content.before(tools);
            for (const button of tools.querySelectorAll('[data-offset]')) {
                const neighbor = this.getCalendarMemoNeighborInfo(dateStr, Number(button.dataset.offset));
                button.disabled = !neighbor.dateStr;
                button.onclick = () => {
                    this.openDayQuickMenu(neighbor.dateStr, calendarList);
                    const next = document.querySelector(`.calendar-day-nav [data-offset="${button.dataset.offset}"]`);
                    if (!next?.disabled) next?.focus({ preventScroll: true });
                };
            }
            tools.querySelector('.calendar-day-locate').onclick = () => {
                this.closeModal();
                if (this.currentView !== 'calendar') this.switchView('calendar');
                this.focusCalendarDate(new Date(dateStr + 'T12:00:00'));
            };
            const footer = document.querySelector('#modal-container .modal-footer');
            const close = footer.querySelector('.secondary-btn');
            close.textContent = '閉じる';
            if (calendarList) {
                const back = document.createElement('button');
                back.type = 'button';
                back.className = 'secondary-btn calendar-agenda-back';
                back.textContent = '月一覧に戻る';
                back.onclick = () => this.openCalendarAgenda(calendarList);
                footer.prepend(back);
            }
            const sudden = document.createElement('button');
            sudden.type = 'button';
            sudden.className = 'primary-btn calendar-day-register';
            sudden.textContent = '突発対応を登録';
            sudden.onclick = () => this.openCalendarDayEditor(() => this.openSuddenRecordModal(dateStr));
            footer.appendChild(sudden);
            document.getElementById('modal-save-btn').classList.add('hidden');
        });
        this.revealCalendarAgendaMatches(dateStr, calendarList, scheduled, deliveries, history, memo, todos);
    }

    async deleteDayMemo(date) {
        const editor = this._calendarMemoEditor;
        if (!confirm('この日のメモを削除しますか？')) {
            editor?.querySelector('.calendar-memo-editor-text')?.focus();
            return false;
        }
        const department = store.data.currentDepartmentId;
        if (editor && this._calendarMemoEditorDate === date) {
            if (editor.memoSave) await editor.memoSave;
            if (this._calendarMemoEditor === editor) return this.saveCalendarMemoEditor(date, '');
        }
        try {
            await store.runAtomicSaveBatch(() => {
                if (department !== store.data.currentDepartmentId) throw new Error('メモを開いた部署に戻ってください。');
                if (store.activeData.memos) delete store.activeData.memos[date];
            });
            this.renderCalendar();
            if (typeof this.renderDashboard === 'function' && document.getElementById('dashboard-widgets')) {
                this.renderDashboard();
            }
            if (editor && this._calendarMemoEditor === editor) editor.querySelector('.calendar-memo-editor-text')?.focus();
            return true;
        } catch (error) {
            this.showToast?.(`メモを削除できませんでした。${error.message}`, 'error');
            return false;
        }
    }

    async saveDayMemo(date) {
        const txt = (document.getElementById('cal-day-memo')?.value || '').trim();
        return this.commitFormEdit(document.getElementById('modal-container'), () => {
        if (!store.activeData.memos) store.activeData.memos = {};
        if (txt) {
            store.activeData.memos[date] = txt;
        } else {
            delete store.activeData.memos[date];
        }
        }, () => {
        this.closeModal();
        this.renderCalendar();
        if (typeof this.renderDashboard === 'function' && document.getElementById('dashboard-widgets')) {
            this.renderDashboard();
        }
        });
    }

    openHistoryEditForm(historyId, focusTarget = null) {
        const h = store.activeData.history.find(x => String(x.id) === String(historyId));
        if (!h) return;

        const originalMachineId = this.getHistoryMachineId(h);
        const machines = store.getMachines(true).filter(machine => !machine.deleted || String(machine.id) === originalMachineId);
        const hasOriginalMachine = machines.some(machine => String(machine.id) === originalMachineId);
        const scheduledTask = !h.isSudden && h.taskId != null && h.taskId !== ''
            ? this.findScheduledTask(h.taskId, originalMachineId)
            : null;
        const scheduledDate = this.getHistoryScheduledDate(h, scheduledTask);
        this._tempPhotos = h.photos ? [...h.photos] : [];

        this.openModal('edit-history', 'メンテナンス記録の編集', () => {
            const content = document.getElementById('modal-content');
            content.innerHTML = `
                <form id="edit-history-form">
                    <input type="hidden" id="e-h-id" value="${this.escapeHtml(String(historyId))}">
                    ${this.getHistoryNeighborNavHtml(h)}
                    
                    <div class="form-group" style="background:#f1f5f9; padding:12px; border-radius:8px; border:1px solid #cbd5e1; margin-bottom:15px;">
                        <label style="font-weight:900; color:#475569;"><i class="fa-solid fa-list-ol"></i> 対応ライン番号 <span style="color:var(--danger)">*</span></label>
                        <select id="e-line-no" required style="height:44px; font-weight:900; color:var(--text-main); font-size:1rem; border:2.5px solid var(--border-dark);">
                            <option value="">-- ラインを選択してください --</option>
                            ${this.generateLineOptionsHTML(h.lineNo || '')}
                        </select>
                    </div>

                    <div class="form-group">
                        <label>対象の機械</label>
                        <div style="font-size:0.75rem; color:var(--primary); font-weight:800; margin-bottom:8px;">
                            <i class="fa-solid fa-circle-info"></i> 対象機械本体を選択すると、登録されたラインと装置区分が自動入力されます。
                        </div>
                        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:12px; margin-bottom:10px;">
                            <div class="form-group" style="margin-bottom:0">
                                <label for="e-machine-category">装置区分 (例: 包装機, 充填機) <span id="e-machine-category-required" style="color:var(--danger)">*</span></label>
                                <select id="e-machine-category" onchange="app.toggleNewCategoryField('e-')" required style="height:44px;">
                                    <option value="">-- 選択してください --</option>
                                    ${this.getMachineCategoryOptions(h.machineCategory || '')}
                                </select>
                                <input type="text" id="e-new-category-input" placeholder="新しい装置区分名を入力" style="display:none; margin-top:8px; border:2px solid var(--primary); padding:8px;" onblur="this.value = MaintenanceApp.toFullWidthUpper(this.value)">
                            </div>
                            <div class="form-group" style="margin-bottom:0">
                                <label style="font-size:0.75rem">対象機械本体 <span style="color:var(--danger)">*</span></label>
                                <select id="e-machine-id" onchange="app.onSuddenMachineChange(this.value, true)" required style="height:44px;">
                                    ${hasOriginalMachine ? '' : `<option value="${this.escapeHtml(originalMachineId)}" selected>${originalMachineId ? this.escapeHtml([h.machineName || originalMachineId, h.machineModel && '[' + h.machineModel + ']'].filter(Boolean).join(' ')) + '（登録解除済み）' : '機械を選択'}</option>`}
                                    ${machines.map(m => `<option value="${this.escapeHtml(String(m.id))}" ${String(m.id) === originalMachineId ? 'selected' : ''}>${this.escapeHtml(m.name || '')} [${this.escapeHtml(m.model || '')}]${m.deleted ? '（アーカイブ済み）' : ''}</option>`).join('')}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:16px;">
                        <div class="form-group">
                            <label>実施日 <span style="color:var(--danger)">*</span></label>
                            <input type="date" id="e-date" value="${h.date}" required>
                        </div>
                        <div class="form-group" style="display:flex; align-items:flex-end;">
                            <label style="display:flex; align-items:center; gap:8px; cursor:pointer; background:var(--background); padding:10px 16px; border-radius:var(--radius-md); border:1px solid var(--border); width:100%;">
                                <input type="checkbox" id="e-is-dokatei" ${h.isDokatei ? 'checked' : ''} style="width: auto;" onchange="if(this.checked) document.getElementById('e-is-non-production-stop').checked=false; app.updateHistoryScheduleFields()">
                                <span style="font-weight:800; color:var(--text-main); font-size:0.85rem;">ドカ停</span>
                            </label>
                        </div>
                    </div>

                    ${this.isPlannedHistory(h) ? `
                    <p id="e-stop-schedule-notice" class="schedule-feedback" role="status" hidden></p>
                    <div id="e-schedule-link" class="form-group" style="background:#eff6ff; padding:12px; border-radius:8px; border:1px solid #bfdbfe;">
                        <label for="e-task-id">完了にする点検予定</label>
                        <select id="e-task-id" onchange="app.updateHistoryScheduleFields()" required></select>
                        <div id="e-scheduled-date-fields">
                            <label for="e-scheduled-date" style="font-weight:800;">対象の予定日</label>
                            <input type="date" id="e-scheduled-date" value="${this.escapeHtml(scheduledDate)}" onchange="app.updateScheduledCompletionNotice()">
                            <small>実施日とは別に、完了にする回の予定日を指定できます。</small>
                        </div>
                        <div id="scheduled-completion-notice" class="schedule-feedback" role="status" hidden>
                            <span></span> <button type="button" class="secondary-btn">登録済みの記録を開く</button>
                        </div>
                    </div>
                    ` : ''}

                    <div class="form-group">
                        <label style="display:flex; align-items:center; gap:8px; cursor:pointer; background:#fffbeb; padding:10px 16px; border-radius:var(--radius-md); border:1px solid #fde68a;">
                            <input type="checkbox" id="e-is-non-production-stop" ${h.isNonProductionStop ? 'checked' : ''} style="width:auto;" onchange="if(this.checked) document.getElementById('e-is-dokatei').checked=false; app.updateHistoryScheduleFields()">
                            <span style="font-weight:800; color:#b45309; font-size:0.85rem;">非生産停止トラブル（生産は止まっていない突発メンテ）</span>
                        </label>
                    </div>

                    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:16px;">
                        <div class="form-group">
                            <label>エラー番号</label>
                            <input type="text" id="e-error-no" value="${this.escapeHtml(h.errorNo ?? '')}" placeholder="例: E-01" list="e-list-model-error-nos">
                            <div id="e-error-no-suggestions" class="suggestion-area"></div>
                        </div>
                        <div class="form-group">
                            <label>作業時間（分・未入力可）</label>
                            <input type="number" id="e-work-time" value="${this.escapeHtml(h.workTime ?? '')}" placeholder="未入力" min="0" step="any">
                        </div>
                    </div>

                    <div class="form-group">
                        <label>メンテナンス項目 <span style="color:var(--danger)">*</span></label>
                        <textarea id="e-symptom" class="sudden-detail-textarea" rows="6" placeholder="メンテナンス項目を入力してください" required oninput="app.updateHistorySmartAssist('e-', true, this.form.elements['e-h-id'].value)">${this.escapeHtml(h.errorContent || this.getHistoryDisplayText(h) || '')}</textarea>
                    </div>
                    <div id="e-history-assist-panel"></div>

                    <div class="form-group">
                        <label>作業者 (カンマ・読点区切り)</label>
                        <input type="text" id="e-workers" value="${this.escapeHtml(this.splitWorkerText(h.workers).join(', '))}" list="list-workers">
                        <div data-worker-input="e-workers" style="display:flex; flex-wrap:wrap; gap:6px; margin-top:8px;">
                            ${this.getWorkerSuggestionButtonsHtml()}
                        </div>
                    </div>

                    <div class="form-group">
                        <label>対応区分 (集計用セレクト) <span style="color:var(--danger)">*</span></label>
                        <select id="e-category" required>
                            <option value="">-- 選択してください --</option>
                            <option value="machine" ${h.category === 'machine' ? 'selected' : ''}>機械修理</option>
                            <option value="electric" ${h.category === 'electric' ? 'selected' : ''}>電気系修理</option>
                            <option value="adjust" ${h.category === 'adjust' ? 'selected' : ''}>調整・設定変更</option>
                            <option value="parts" ${h.category === 'parts' ? 'selected' : ''}>部品交換</option>
                            <option value="clean" ${h.category === 'clean' ? 'selected' : ''}>清掃・給油</option>
                            <option value="other" ${h.category === 'other' || !h.category ? 'selected' : ''}>その他</option>
                        </select>
                    </div>

                    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:16px;">
                        <div class="form-group">
                            <label>原因</label>
                            <textarea id="e-cause" class="sudden-detail-textarea" rows="9" placeholder="故障の根本原因" list="e-list-model-causes">${h.cause || ''}</textarea>
                            <div id="e-cause-suggestions" class="suggestion-area"></div>
                        </div>
                        <div class="form-group">
                            <label>処置・対応内容</label>
                            <textarea id="e-notes" class="sudden-detail-textarea" rows="9" placeholder="どのような修理・処置を行ったか" list="e-list-model-treatments">${h.notes || ''}</textarea>
                            <div id="e-notes-suggestions" class="suggestion-area"></div>
                        </div>
                    </div>
                    <datalist id="e-list-model-error-nos"></datalist>
                    <datalist id="e-list-model-contents"></datalist>
                    <datalist id="e-list-model-causes"></datalist>
                    <datalist id="e-list-model-treatments"></datalist>

                    ${this.getHistoryAttachmentFields('e')}

                    <div class="form-group">
                        <label>対応種別 <span style="font-size:0.7rem; color:var(--text-light); font-weight:400;">※「初回」のみスキルマップの集計対象になります</span></label>
                        <div onchange="app.updateHistorySmartAssist('e-', true)" style="display:flex; gap:16px; background:var(--background); padding:10px; border-radius:8px; border:1px solid var(--border);">
                            <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
                                <input type="radio" name="e-occurrence" value="first" ${h.isFirstTime !== false ? 'checked' : ''} style="width:auto;"> <span style="font-weight:800; color:var(--primary);">初回対応 (技術習得)</span>
                            </label>
                            <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
                                <input type="radio" name="e-occurrence" value="recurrence" ${h.isFirstTime === false ? 'checked' : ''} style="width:auto;"> <span style="font-weight:800; color:var(--text-light);">再発・繰り返し</span>
                            </label>
                        </div>
                        ${this.getRecurrencePickerHtml('e-')}
                    </div>
                    ${this.getRelatedHistoryLinksHtml(h)}

                    <div style="margin-top: 24px; border-top: 2px solid #94a3b8; padding-top: 16px;">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                            <label style="font-size:0.85rem; font-weight:700;">交換部品・資材</label>
                            <button type="button" class="secondary-btn" style="padding:4px 10px; font-size:0.75rem;" onclick="app.addPartRow(null, true)"><i class="fa-solid fa-plus"></i> 追加</button>
                        </div>
                        <div id="s-parts-container" style="display:flex; flex-direction:column; gap:8px;"></div>
                    </div>
                </form>
            `;

            // Pre-fill parts (Hide price in edit form)
            if (h.replacedParts) {
                h.replacedParts.forEach(p => this.addPartRow(p, true, { historical: true }));
            }
            
            // Photo Handler Setup (Initial render only)
            const previewContainer = document.getElementById('e-photo-previews');
            previewContainer.innerHTML = '';
            this._tempPhotos.forEach((photo, index) => {
                this.appendHistoryPhotoPreview(previewContainer, photo, 80, index);
            });

            // Custom footer for edit
            const footer = document.querySelector('.modal-footer');
            footer.innerHTML = `
                <button class="danger-btn" style="margin-right:auto" data-history-id="${this.escapeHtml(h.id)}" onclick="app.deleteHistoryEntry(this.dataset.historyId)">この記録を削除</button>
                <button type="button" class="secondary-btn" onclick="app.requestCloseModal()">キャンセル</button>
                <button class="primary-btn" id="modal-save-btn">上書き保存</button>
            `;
            const saveBtn = document.getElementById('modal-save-btn');
            if (saveBtn) saveBtn.onclick = () => this.saveModalData('edit-history');
            this.injectUnifiedSearchReturnButton?.();
            const workTimeField = document.getElementById('e-work-time');
            if (workTimeField) {
                const timeRow = document.createElement('div');
                const workTimeGroup = workTimeField.closest('.form-group');
                const sourceGrid = workTimeField.closest('div[style*="grid-template-columns"]');
                timeRow.style.cssText = 'display:grid; grid-template-columns:1fr 1fr 1fr; gap:16px;';
                timeRow.innerHTML = `
                    <div class="form-group">
                        <label>開始時間 <span style="font-size:0.7rem; color:var(--text-light); font-weight:400;">任意</span></label>
                        <input type="time" id="e-start-time" value="${h.startTime || ''}">
                    </div>
                    <div class="form-group">
                        <label>終了時間 <span style="font-size:0.7rem; color:var(--text-light); font-weight:400;">任意</span></label>
                        <input type="time" id="e-end-time" value="${h.endTime || ''}">
                    </div>
                `;
                if (workTimeGroup) timeRow.prepend(workTimeGroup);
                sourceGrid?.insertAdjacentElement('afterend', timeRow);
                timeRow.insertAdjacentHTML('afterend', '<div id="e-time-status" class="maintenance-time-status"></div>');
                this.setupEditHistoryTimeAutoCalc(h.workTimeManualOverride);
            }
            this.applySuddenRecordWideLayout?.('e');
            this.setupAutoResizeTextareas('#edit-history-form .sudden-detail-textarea');

            // Trigger initial suggestions for the selected machine
            this.onSuddenMachineChange(originalMachineId, true, true);
            if (focusTarget) {
                setTimeout(() => this.focusHistoryEditField(focusTarget), 120);
            }
        });
    }

    focusHistoryEditField(target) {
        const fieldMap = {
            title: 'e-symptom',
            symptom: 'e-symptom',
            cause: 'e-cause',
            notes: 'e-notes',
            action: 'e-notes'
        };
        const fieldId = fieldMap[target] || target;
        const field = document.getElementById(fieldId);
        if (!field) return;
        const group = field.closest('.form-group') || field;
        group.classList.remove('history-edit-field-focus');
        void group.offsetWidth;
        group.classList.add('history-edit-field-focus');
        field.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
        setTimeout(() => {
            field.focus({ preventScroll: true });
            if (typeof field.select === 'function') field.select();
        }, 260);
        setTimeout(() => group.classList.remove('history-edit-field-focus'), 2600);
    }

    setupEditHistoryTimeAutoCalc(manualOverride) {
        this.setupMaintenanceTimeAutoCalc('e', manualOverride);
    }

    setupSuddenTimeAutoCalc() {
        this.setupMaintenanceTimeAutoCalc('s');
    }

    setupMaintenanceTimeAutoCalc(prefix, manualOverride) {
        const field = document.getElementById(`${prefix}-work-time`);
        const start = document.getElementById(`${prefix}-start-time`);
        const end = document.getElementById(`${prefix}-end-time`);
        if (!field || !start || !end) return;
        if (typeof manualOverride === 'boolean') field.dataset.manualOverride = String(manualOverride);

        field.addEventListener('input', () => {
            field.dataset.manualOverride = 'true';
            this.updateMaintenanceTimeFields(prefix);
        });
        const timesChanged = () => this.updateMaintenanceTimeFields(prefix, true);
        start.addEventListener('input', timesChanged);
        end.addEventListener('input', timesChanged);
        this.updateMaintenanceTimeFields(prefix);
    }

    isManualWorkTime(value, clockMinutes, override) {
        if (typeof override === 'boolean') return override;
        return value != null && String(value).trim() !== '' && Number(value) !== clockMinutes;
    }

    updateMaintenanceTimeFields(prefix, recalculate = false) {
        const field = document.getElementById(`${prefix}-work-time`);
        const start = document.getElementById(`${prefix}-start-time`)?.value || '';
        const end = document.getElementById(`${prefix}-end-time`)?.value || '';
        if (!field) return;
        const minutes = this.calculateMinutesBetweenTimes(start, end);
        // Older records and drafts only stored the duration and the two clock times.
        field.dataset.manualOverride ??= String(this.isManualWorkTime(field.value, minutes));
        const manual = field.dataset.manualOverride === 'true';
        if (recalculate && !manual) field.value = minutes === null ? '' : String(minutes);

        const status = document.getElementById(`${prefix}-time-status`);
        if (!status) return;
        status.className = 'maintenance-time-status';
        status.replaceChildren();
        if (!!start !== !!end) {
            status.textContent = '開始時間と終了時間のどちらかだけが入力されています';
            status.classList.add('warning');
            return;
        }
        if (minutes === null) return;
        const overnight = this.isEndTimeNextDay(start, end);
        status.textContent = (manual ? `手入力を優先中（自動計算では${minutes}分）` : `自動計算: ${minutes}分`)
            + (overnight ? '（日またぎ計算中）' : '');
        if (overnight) status.classList.add('overnight');
        if (manual) {
            const reset = document.createElement('button');
            reset.type = 'button';
            reset.className = 'secondary-btn';
            reset.textContent = '時刻から再計算';
            reset.onclick = () => {
                field.dataset.manualOverride = 'false';
                this.updateMaintenanceTimeFields(prefix, true);
                field.dispatchEvent(new Event('change', { bubbles: true }));
                field.focus();
            };
            status.append(' ', reset);
        }
    }

    calculateMinutesBetweenTimes(startTime, endTime) {
        if (!startTime || !endTime) return null;
        const [startHour, startMinute] = startTime.split(':').map(Number);
        const [endHour, endMinute] = endTime.split(':').map(Number);
        if ([startHour, startMinute, endHour, endMinute].some(Number.isNaN)) return null;

        let startTotal = startHour * 60 + startMinute;
        let endTotal = endHour * 60 + endMinute;
        if (endTotal < startTotal) endTotal += 24 * 60;
        return endTotal - startTotal;
    }

    isEndTimeNextDay(startTime, endTime) {
        if (!startTime || !endTime) return false;
        const [startHour, startMinute] = startTime.split(':').map(Number);
        const [endHour, endMinute] = endTime.split(':').map(Number);
        if ([startHour, startMinute, endHour, endMinute].some(Number.isNaN)) return false;
        return (endHour * 60 + endMinute) < (startHour * 60 + startMinute);
    }

    confirmPartialMaintenanceTime(prefix) {
        const startTime = document.getElementById(`${prefix}-start-time`)?.value || '';
        const endTime = document.getElementById(`${prefix}-end-time`)?.value || '';
        if (!!startTime === !!endTime) return true;
        return confirm('開始時間と終了時間のどちらかだけが入力されています。このまま保存しますか？');
    }

    formatHistoryWorkTime(history) {
        if (this.getWorkTimeRecordFacts(history).unknownTime) return '未入力・要確認';
        const workTime = this.getRecordWorkMinutes(history);
        if (history?.startTime && history?.endTime) {
            return `${history.startTime}-${history.endTime} / ${workTime}分`;
        }
        return `${workTime}分`;
    }

    renderHistoryWorkTimeCell(history) {
        if (this.getWorkTimeRecordFacts(history).unknownTime) return '<b class="history-time-unknown">未入力・要確認</b>';
        const workTime = this.getRecordWorkMinutes(history);
        if (history?.startTime && history?.endTime) {
            return `
                <b title="${this.escapeHtml(`${history.startTime}-${history.endTime}`)}">${this.escapeHtml(`${workTime}分`)}</b>
                <small>${this.escapeHtml(`${history.startTime}-${history.endTime}`)}</small>
            `;
        }
        return `<b>${this.escapeHtml(`${workTime}分`)}</b>`;
    }

    renderHistoryDateCell(dateText, isRepeated = false, isGroupStart = false, groupCount = 1, isCollapsed = false) {
        const match = String(dateText || '').match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
        if (!match) return this.escapeHtml(dateText || '-');
        const [, year, month, day] = match;
        return `
            <div class="history-date-cell ${isRepeated ? 'same-date' : ''} ${isGroupStart ? 'group-start' : ''}">
                ${isRepeated ? '' : `<b>${this.escapeHtml(year)}</b>`}
                <span>${Number(month)}/${Number(day)}</span>
                ${isGroupStart && groupCount > 1 ? `<button type="button" class="history-date-count-toggle ${isCollapsed ? 'collapsed' : ''}" onclick="app.toggleHistoryDateGroup('${this.escapeJs(dateText)}', event)" title="${isCollapsed ? 'この日の履歴を展開' : 'この日の履歴を折りたたむ'}">${isCollapsed ? '+' : ''}${groupCount}件</button>` : ''}
            </div>
        `;
    }

    toggleHistoryDateGroup(dateText, event) {
        if (event) event.stopPropagation();
        if (!this.collapsedHistoryDates) this.collapsedHistoryDates = new Set();
        const key = String(dateText || '');
        if (!key) return;
        if (this.collapsedHistoryDates.has(key)) {
            this.collapsedHistoryDates.delete(key);
        } else {
            this.collapsedHistoryDates.add(key);
        }
        this.renderHistory();
    }

    getHistoryPrioritySignItems(history, recurrenceGroup, cost) {
        const signs = [];
        const workMinutes = this.getRecordWorkMinutes(history);
        if (recurrenceGroup?.count >= 3 || (recurrenceGroup?.count >= 2 && recurrenceGroup.avgIntervalDays && recurrenceGroup.avgIntervalDays <= 14)) {
            signs.push({ cls: 'recurrence', icon: 'fa-repeat', label: '高頻度' });
        }
        if ((cost?.total || 0) >= 5000) {
            signs.push({ cls: 'cost', icon: 'fa-yen-sign', label: '高コスト' });
        }
        const missingPartPrices = this.getHistoryMissingPartPrices(history);
        if (missingPartPrices.length) {
            signs.push({ cls: 'part-price', icon: 'fa-triangle-exclamation', label: `単価未設定: ${missingPartPrices.map(p => p.label).join(' / ')}` });
        }
        if (workMinutes >= 60) {
            signs.push({ cls: 'time', icon: 'fa-clock', label: '長時間' });
        }
        return { signs, missingPartPrices };
    }

    renderHistoryPrioritySigns(history, recurrenceGroup, cost) {
        const { signs, missingPartPrices } = this.getHistoryPrioritySignItems(history, recurrenceGroup, cost);
        if (!signs.length) return '';
        return `<span class="history-priority-signs">${signs.map(sign => {
            const actionable = sign.cls === 'part-price' && missingPartPrices[0];
            const tag = actionable ? 'button' : 'span';
            return `
            <${tag} ${actionable ? 'type="button" ' : ''}class="history-priority-sign ${sign.cls}${actionable ? ' history-inline-action' : ''}" title="${this.escapeHtml(sign.label)}"${actionable ? ` onclick="app.openMissingPartPriceMaster('${this.escapeJs(missingPartPrices[0].name)}', '${this.escapeJs(missingPartPrices[0].model)}', event)"` : ''}>
                <i class="fa-solid ${sign.icon}"></i>${this.escapeHtml(sign.label)}
            </${tag}>`;
        }).join('')}</span>`;
    }

    toggleHistoryBadgeFold(historyId, event = null) {
        if (event) event.stopPropagation();
        if (!this.expandedHistoryBadgeRows) this.expandedHistoryBadgeRows = new Set();
        const key = String(historyId || '');
        if (!key) return;
        if (this.expandedHistoryBadgeRows.has(key)) {
            this.expandedHistoryBadgeRows.delete(key);
        } else {
            this.expandedHistoryBadgeRows.add(key);
        }
        this.renderHistory();
    }

    renderHistoryFoldableBadges(history, recurrenceFrequency, cost) {
        const badgeHtml = [];
        const badgeLabels = [];
        badgeLabels.push(history.isFirstTime !== false ? '初回' : '再発');
        badgeHtml.push(history.isFirstTime !== false 
            ? `<span class="badge-occurrence first">初回</span>`
            : `<span class="badge-occurrence recurrence">再発</span>`
        );
        const frequencyHtml = this.renderHistoryRecurrenceFrequencyChip(recurrenceFrequency);
        if (frequencyHtml) {
            badgeHtml.push(frequencyHtml);
            badgeLabels.push(recurrenceFrequency?.frequencyLabel || '発生頻度');
        }
        const priorityHtml = this.renderHistoryPrioritySigns(history, recurrenceFrequency, cost);
        if (priorityHtml) badgeHtml.push(priorityHtml);
        const priorityItems = this.getHistoryPrioritySignItems(history, recurrenceFrequency, cost).signs;
        priorityItems.forEach(sign => badgeLabels.push(sign.label));
        const prioritySignCount = priorityItems.length;
        const totalBadges = 1 + (frequencyHtml ? 1 : 0) + prioritySignCount;
        const shouldFold = totalBadges >= 3;
        const key = String(history?.id || '');
        const isExpanded = !shouldFold || this.expandedHistoryBadgeRows?.has(key);
        const tooltip = badgeLabels.join(' / ');
        return `
            <span class="history-foldable-badges ${isExpanded ? 'expanded' : 'collapsed'}">
                ${isExpanded ? badgeHtml.join('') : ''}
                ${shouldFold ? `<button type="button" class="history-badge-fold-toggle" data-badge-tooltip="${this.escapeHtml(tooltip)}" onclick="app.toggleHistoryBadgeFold('${this.escapeJs(key)}', event)" title="${isExpanded ? 'バッジを折りたたむ' : this.escapeHtml(tooltip)}">${isExpanded ? '隠す' : `バッジ ${totalBadges}`}</button>` : ''}
            </span>
        `;
    }

    openMissingPartPriceMaster(name, model = '', event = null) {
        event?.preventDefault?.();
        event?.stopPropagation?.();
        this.openPartMasterModal(name, model);
        setTimeout(() => {
            const priceInput = document.getElementById('pm-price-raw') || document.getElementById('pm-price');
            if (!priceInput) return;
            priceInput.focus();
            priceInput.classList.add('history-missing-price-focus');
            priceInput.scrollIntoView({ block: 'center', behavior: 'smooth' });
            setTimeout(() => priceInput.classList.remove('history-missing-price-focus'), 2200);
        }, 80);
    }

    toggleHistoryFilterDetails() {
        const bar = document.querySelector('.history-filter-bar');
        if (!bar) return;
        const expanded = !bar.classList.contains('history-filters-expanded');
        localStorage.setItem('history_filters_expanded', expanded ? 'true' : 'false');
        this.updateHistoryFilterDetailsButton();
    }

    updateHistoryFilterDetailsButton() {
        const bar = document.querySelector('.history-filter-bar');
        const button = document.getElementById('history-filter-details-toggle');
        if (!bar || !button) return;
        const expanded = localStorage.getItem('history_filters_expanded') === 'true';
        bar.classList.toggle('history-filters-expanded', expanded);
        button.classList.toggle('active', expanded);
        button.innerHTML = expanded
            ? '<i class="fa-solid fa-chevron-up"></i> 詳細閉じる'
            : '<i class="fa-solid fa-sliders"></i> 詳細';
    }

    getHistoryWorkMinutes(history) {
        return this.getRecordWorkMinutes(history);
    }

    initializeHistorySortState() {
        if (this._historySortReady) return;
        const savedMode = localStorage.getItem('history_sort_mode');
        const savedDateDir = localStorage.getItem('history_date_sort_dir');
        this.historyMetricSortMode = ['date', 'time', 'cost', 'type'].includes(savedMode) ? savedMode : (this.historyMetricSortMode || 'date');
        this.historyDateSortDir = ['asc', 'desc'].includes(savedDateDir) ? savedDateDir : (this.historyDateSortDir || 'desc');
        this._historySortReady = true;
    }

    saveHistorySortState() {
        localStorage.setItem('history_sort_mode', this.historyMetricSortMode || 'date');
        localStorage.setItem('history_date_sort_dir', this.historyDateSortDir || 'desc');
    }

    getHistorySortLabel() {
        if (this.historyMetricSortMode === 'time') return '並び替え: 作業時間 多い順';
        if (this.historyMetricSortMode === 'cost') return '並び替え: コスト 高い順';
        if (this.historyMetricSortMode === 'type') return '並び替え: 区分順';
        return `並び替え: 日付 ${this.historyDateSortDir === 'asc' ? '古い順' : '新しい順'}`;
    }

    getHistorySortSelectValue() {
        if (this.historyMetricSortMode === 'time') return 'time_desc';
        if (this.historyMetricSortMode === 'cost') return 'cost_desc';
        if (this.historyMetricSortMode === 'type') return 'type_asc';
        return this.historyDateSortDir === 'asc' ? 'date_asc' : 'date_desc';
    }

    setHistorySortMode(value = 'date_desc') {
        if (value === 'date_asc') {
            this.historyMetricSortMode = 'date';
            this.historyDateSortDir = 'asc';
        } else if (value === 'time_desc') {
            this.historyMetricSortMode = 'time';
            this.historyDateSortDir = 'desc';
        } else if (value === 'cost_desc') {
            this.historyMetricSortMode = 'cost';
            this.historyDateSortDir = 'desc';
        } else if (value === 'type_asc') {
            this.historyMetricSortMode = 'type';
            this.historyDateSortDir = 'desc';
        } else {
            this.historyMetricSortMode = 'date';
            this.historyDateSortDir = 'desc';
        }
        this.saveHistorySortState();
        this.renderHistory();
    }

    toggleHistoryMetricSort(mode) {
        if (mode === 'date') {
            this.historyMetricSortMode = 'date';
            this.historyDateSortDir = this.historyDateSortDir === 'asc' ? 'desc' : 'asc';
        } else {
            this.historyMetricSortMode = this.historyMetricSortMode === mode ? 'date' : mode;
            this.historyDateSortDir = 'desc';
        }
        this.saveHistorySortState();
        this.renderHistory();
    }

    updateHistoryMetricSortButtons() {
        const dateBtn = document.getElementById('history-sort-date-btn');
        const timeBtn = document.getElementById('history-sort-time-btn');
        const costBtn = document.getElementById('history-sort-cost-btn');
        const dateIcon = document.getElementById('history-sort-date-icon');
        const timeIcon = document.getElementById('history-sort-time-icon');
        const costIcon = document.getElementById('history-sort-cost-icon');
        const isDateSort = !this.historyMetricSortMode || this.historyMetricSortMode === 'date';
        if (dateBtn) dateBtn.classList.toggle('active', isDateSort);
        if (dateIcon) dateIcon.className = `fa-solid ${this.historyDateSortDir === 'asc' ? 'fa-arrow-up-short-wide' : 'fa-arrow-down-wide-short'}`;
        if (timeBtn) timeBtn.classList.toggle('active', this.historyMetricSortMode === 'time');
        if (costBtn) costBtn.classList.toggle('active', this.historyMetricSortMode === 'cost');
        document.getElementById('history-visible-cost-total')?.classList.toggle('active', this.historyMetricSortMode === 'cost');
        const sortSelect = document.getElementById('hist-sort-mode');
        if (sortSelect) sortSelect.value = this.getHistorySortSelectValue();
        if (timeIcon) timeIcon.className = 'fa-solid fa-arrow-down-wide-short history-sort-dir-icon';
        if (costIcon) costIcon.className = 'fa-solid fa-arrow-down-wide-short history-sort-dir-icon';
    }

    getFilteredHistoryContext(searchQuery) {
        const mFilter = document.getElementById('hist-filter-machine');
        const tFilter = document.getElementById('hist-filter-type');
        const pFilter = document.getElementById('hist-filter-period');
        const globalSearch = (document.getElementById('global-search')?.value || '').toLowerCase();
        const query = searchQuery || globalSearch;

        const machineId = mFilter?.value;
        const lineVal = document.getElementById('hist-filter-line')?.value || 'all';
        const type = tFilter?.value;
        const period = pFilter?.value || 'this_month';
        const partsOnly = !!document.getElementById('hist-filter-parts')?.checked;
        const photosOnly = !!document.getElementById('hist-filter-photos')?.checked;
        const guideOnly = !!document.getElementById('hist-filter-guide')?.checked;

        let filtered = store.activeData.history ? store.activeData.history.filter(h => !h.isManualGuide) : [];
        const filterSteps = [{ label: '全履歴', count: filtered.length }];
        const equipmentIds = this.historyReturnContext?.equipmentRecordIds;
        if (equipmentIds) {
            const ids = new Set(equipmentIds);
            filtered = filtered.filter(h => ids.has(String(h.id)));
            filterSteps.push({ label: 'グラフの対象記録', count: filtered.length });
        }
        filtered = this.filterHistoryByPeriod(filtered, period, 'history');
        filterSteps.push({ label: period === 'all' ? '期間: 全期間' : `期間: ${document.getElementById('hist-filter-period')?.selectedOptions?.[0]?.textContent || period}`, count: filtered.length });

        const taskOwners = this.getScheduledTaskOwners();
        if (machineId) {
            filtered = filtered.filter(h => this.getHistoryMachineId(h, taskOwners) === String(machineId));
            const machine = this.getHistoryFilterMachines().find(m => String(m.id) === String(machineId));
            filterSteps.push({ label: `機械: ${machine?.name || machineId}`, count: filtered.length });
        }

        if (lineVal !== 'all') {
            filtered = this.filterHistoryRecordsByLine(filtered, lineVal, store.getMachines(true), taskOwners);
            filterSteps.push({ label: `ライン: ${this.getLineLabel(lineVal)}`, count: filtered.length });
        }

        if (this.modelFilter) {
            const normFilter = MaintenanceApp.toHalfWidthLower(this.modelFilter);
            filtered = filtered.filter(h => {
                const machine = this.getHistoryMachine(h);
                const mModel = MaintenanceApp.toHalfWidthLower(machine?.model || '');
                return mModel === normFilter;
            });
            filterSteps.push({ label: `型式: ${this.modelFilter}`, count: filtered.length });
        }

        if (this.workerFilter) {
            filtered = filtered.filter(h => this.splitWorkerText(h.workers).includes(this.workerFilter));
            filterSteps.push({ label: `作業者: ${this.workerFilter}`, count: filtered.length });
        }

        if (this.machineCategoryFilter) {
            const normCategory = MaintenanceStore.toHalfWidthLower(this.machineCategoryFilter);
            filtered = filtered.filter(h => {
                const machine = this.getHistoryMachine(h);
                const cat = this.getRecordedMachineCategory(h, machine);
                return MaintenanceStore.toHalfWidthLower(cat) === normCategory;
            });
            filterSteps.push({ label: `装置区分: ${this.machineCategoryFilter}`, count: filtered.length });
        }

        if (type === 'periodic') {
            filtered = filtered.filter(h => this.getHistoryTypeKey(h) === 'periodic');
            filterSteps.push({ label: '区分: 定期のみ', count: filtered.length });
        } else if (type === 'plannedBundle') {
            filtered = filtered.filter(h => this.isPlannedHistory(h));
            filterSteps.push({ label: '区分: 定期・単発メンテ', count: filtered.length });
        } else if (type === 'singleMaintenance') {
            filtered = filtered.filter(h => this.getHistoryTypeKey(h) === 'singleMaintenance');
            filterSteps.push({ label: '区分: 単発メンテのみ', count: filtered.length });
        } else if (type === 'suddenBundle') {
            filtered = filtered.filter(h => this.isCalendarSuddenResponseHistory
                ? this.isCalendarSuddenResponseHistory(h)
                : ((h.taskId == null || h.taskId === '') && !h.isManualGuide && (h.isSudden === true || h.isDokatei || h.isNonProductionStop)));
            filterSteps.push({ label: '区分: 突発+ドカ停+非生産停止', count: filtered.length });
        } else if (type === 'sudden') {
            filtered = filtered.filter(h => this.getHistoryTypeKey(h) === 'sudden');
            filterSteps.push({ label: '区分: 突発のみ', count: filtered.length });
        } else if (type === 'nonProductionStop') {
            filtered = filtered.filter(h => this.getHistoryTypeKey(h) === 'nonProductionStop');
            filterSteps.push({ label: '区分: 非生産停止のみ', count: filtered.length });
        } else if (type === 'dokatei') {
            filtered = filtered.filter(h => this.getHistoryTypeKey(h) === 'dokatei');
            filterSteps.push({ label: '区分: ドカ停のみ', count: filtered.length });
        }

        if (partsOnly) {
            filtered = filtered.filter(h => (h.replacedParts || []).length > 0);
            filterSteps.push({ label: '部品有', count: filtered.length });
        }
        if (photosOnly) {
            filtered = filtered.filter(h => (h.photos || []).some(photo => (photo?.source === 'photoManagerVideo' && photo?.videoId) || !!this.getHistoryPhotoSrc?.(photo)));
            filterSteps.push({ label: '添付有', count: filtered.length });
        }
        if (guideOnly) {
            const latest = this.getCurrentHistoryGuideIndex(taskOwners);
            filtered = filtered.filter(h => this.hasHistoryGuide(h, latest, taskOwners));
            filterSteps.push({ label: '手順有', count: filtered.length });
        }

        if (this.historyMissingDetailFilter) {
            const kind = this.historyMissingDetailFilter;
            filtered = filtered.filter(h => this.isTroubleHistoryForDetail(h) && !String(kind === 'cause' ? h.cause || '' : h.notes || '').trim());
            filterSteps.push({ label: kind === 'cause' ? '原因未入力' : '処置未入力', count: filtered.length });
        }

        if (this.historyRecurrenceFrequencyFilter?.ids?.length) {
            const idSet = new Set(this.historyRecurrenceFrequencyFilter.ids.map(String));
            filtered = filtered.filter(h => idSet.has(String(h.id)));
            const historyFilterLabel = this.historyRecurrenceFrequencyFilter.kind === 'single'
                ? `該当履歴: ${this.historyRecurrenceFrequencyFilter.label || '選択した履歴'}`
                : `再発グループ: ${this.historyRecurrenceFrequencyFilter.label || '同じグループ'}`;
            filterSteps.push({ label: historyFilterLabel, count: filtered.length });
        }

        const contentTitle = this.historyReturnContext?.contentTitle;
        if (contentTitle && query.toLowerCase() === contentTitle.toLowerCase()) {
            filtered = filtered.filter(h => (this.getHistoryDisplayText(h) || '内容なし') === contentTitle);
            filterSteps.push({ label: `内容: ${contentTitle}`, count: filtered.length });
        } else if (query) {
            const terms = this.getHistorySearchTerms(query);
            filtered = filtered.filter(h => this.matchesHistorySearch(this.getHistorySearchFields(h, this.getHistoryMachine(h)), terms));
            filterSteps.push({ label: `検索: ${query}`, count: filtered.length });
        }

        this.sortHistoryRows(filtered);
        return { filtered, filterSteps, period, machineId, lineVal, type, query, partsOnly, photosOnly, guideOnly };
    }

    sortHistoryRows(rows) {
        const sortByDate = () => {
            const dir = this.historyDateSortDir === 'asc' ? 1 : -1;
            rows.sort((a, b) => (new Date(a.date || '') - new Date(b.date || '')) * dir);
        };
        if (!this.historyMetricSortMode || this.historyMetricSortMode === 'date') {
            sortByDate();
            return;
        }
        if (this.historyMetricSortMode === 'time') {
            rows.sort((a, b) => this.getHistoryWorkMinutes(b) - this.getHistoryWorkMinutes(a) || new Date(b.date || '') - new Date(a.date || ''));
            return;
        }
        if (this.historyMetricSortMode === 'cost') {
            rows.sort((a, b) => this.calculateHistoryCost(b).total - this.calculateHistoryCost(a).total || new Date(b.date || '') - new Date(a.date || ''));
            return;
        }
        if (this.historyMetricSortMode === 'type') {
            const rank = (h) => {
                if (h.isDokatei) return 1;
                if (this.getHistoryTypeKey(h) === 'sudden') return 2;
                if (h.isNonProductionStop) return 3;
                if (this.getHistoryTypeKey(h) === 'singleMaintenance') return 4;
                if (this.isPlannedHistory(h)) return 5;
                return 9;
            };
            rows.sort((a, b) => rank(a) - rank(b) || new Date(b.date || '') - new Date(a.date || ''));
            return;
        }
        sortByDate();
    }

    getHistoryStockReversalParts(records, active = store.activeData, reviewLegacy = false) {
        return records.flatMap(record => {
            const movements = (active.partStockMovements || []).filter(move => MaintenanceStore.isHistoryUsageMovement(record, move));
            const verified = movements.flatMap(m => {
                const delta = MaintenanceStore.partStockMovementDelta(m);
                return delta ? [{ ...(m.stockCondition === 'used' && { stockCondition: 'used' }), name: m.partName, model: m.partModel, delta: -delta, unit: m.unit, sourceId: record.id }] : [];
            });
            if (!reviewLegacy || record.importBatchId || record.stockTracking === 'ledger' || movements.some(m => m.source === 'maintenance')) {
                return verified;
            }
            const tracked = new Set(record.stockLedgerParts || []);
            const detached = MaintenanceStore.detachedStockKeys(record, active);
            const quantities = new Map();
            const add = (name, model, count, unit, listedOnly = false) => {
                if (detached.has(MaintenanceStore.partIdentityKey(name, model))) return;
                const master = store.getPartMaster(name, model);
                if (!master || (listedOnly && !quantities.has(master)) || tracked.has(JSON.stringify([master.name, master.model || '']))) return;
                const factor = MaintenanceStore.partUnitFactor(unit || '個', master.unit || '個');
                if (factor === null || !Number.isFinite(count)) return;
                quantities.set(master, MaintenanceStore.addStockQuantities(quantities.get(master) || 0, MaintenanceStore.scalePartMeasurement(count, factor)));
            };
            for (const p of record.replacedParts || []) if (p.stockCondition !== 'used') add(p.name, p.model, Number(p.count ?? p.qty), p.unit);
            for (const p of verified) if (p.stockCondition !== 'used') add(p.name, p.model, -p.delta, p.unit, true);
            const parts = [...verified];
            for (const [master, delta] of quantities) {
                if (delta > 0) parts.push({ name: master.name, model: master.model || '', unit: master.unit || '個', delta, sourceId: record.id, unverified: true });
            }
            return parts;
        });
    }

    chooseHistoryStockReturn(parts, action) {
        const dialog = document.createElement('dialog');
        dialog.className = 'history-import-review history-stock-return';
        dialog.setAttribute('aria-label', '出庫記録のない部品の確認');
        const heading = document.createElement('h3');
        heading.textContent = '出庫記録のない部品の確認';
        const note = document.createElement('p');
        note.textContent = '実際に在庫から出庫した部品だけにチェックしてください。未選択の数量は在庫に戻しません。出庫記録がある分は自動で戻します。';
        dialog.append(heading, note);
        const checks = new Map();
        for (const part of parts.filter(p => p.unverified)) {
            const label = document.createElement('label'), check = document.createElement('input');
            check.type = 'checkbox';
            label.style.display = 'block';
            label.append(check, ` ${part.name}${part.model ? ` [${part.model}]` : ''}　${part.delta}${part.unit}を未使用在庫に戻す`);
            dialog.append(label);
            checks.set(part, check);
        }
        const footer = document.createElement('div'); footer.className = 'history-import-review-actions';
        const cancel = document.createElement('button'), submit = document.createElement('button');
        cancel.type = submit.type = 'button';
        cancel.className = 'secondary-btn'; submit.className = 'danger-btn';
        cancel.textContent = 'キャンセル'; submit.textContent = action;
        cancel.onclick = () => dialog.close(); submit.onclick = () => dialog.close('apply');
        footer.append(cancel, submit); dialog.append(footer); document.body.append(dialog);
        return new Promise(resolve => {
            dialog.addEventListener('close', () => {
                dialog.remove();
                resolve(dialog.returnValue === 'apply' ? parts.filter(p => !p.unverified || checks.get(p).checked) : null);
            }, { once: true });
            dialog.showModal();
        });
    }

    applyHistoryDeletionStockChanges(active, parts, source, reason, changes, requireMaster = false) {
        for (const part of parts) {
            let delta = MaintenanceStore.inventoryNumber(part.delta, true);
            if (!delta) continue;
            const master = part.master && active.partsMaster?.includes(part.master)
                ? part.master
                : store.getPartMaster(part.name, part.model);
            if (!master) {
                if (requireMaster) throw new Error(`部品「${part.name || ''}」の在庫を確認できません。`);
                continue;
            }
            delta = MaintenanceStore.stockQuantity(master, delta, part.unit);
            if (!delta) continue;
            const stockCondition = MaintenanceStore.stockConditionOf(part);
            const field = MaintenanceStore.partStockField(stockCondition);
            const before = MaintenanceStore.partStockBalance(master, stockCondition);
            const after = MaintenanceStore.addStockQuantities(before, delta);
            if (before == null || MaintenanceStore.inventoryNumber(after, true) == null || after === before) {
                throw Error('「' + master.name + '」の現在庫を部品カードで確認してください。');
            }
            if (stockCondition === 'used' && after < 0) throw Error('「' + master.name + '」の中古在庫が不足しています。');
            master[field] = after;
            const change = { master, ...(stockCondition === 'used' && { stockCondition }), name: master.name, model: master.model, unit: master.unit || '個', delta, movement: null };
            changes.push(change);
            change.movement = store.recordPartStockMovement(master, delta, before, after, {
                stockCondition, source, sourceId: part.sourceId, reason
            });
        }
    }

    rollbackHistoryDeletionStockChanges(active, changes) {
        for (const change of [...changes].reverse()) {
            const master = active.partsMaster?.includes(change.master)
                ? change.master
                : active.partsMaster?.find(part => part.name === change.name && part.model === change.model);
            const current = master && MaintenanceStore.partStockBalance(master, change.stockCondition);
            if (current != null) master[MaintenanceStore.partStockField(change.stockCondition)] = MaintenanceStore.addStockQuantities(current, -change.delta);
            if (change.movement && Array.isArray(active.partStockMovements)) {
                const index = active.partStockMovements.indexOf(change.movement);
                if (index !== -1) active.partStockMovements.splice(index, 1);
            }
        }
    }

    async deleteHistoryEntry(id) {
        if (this._historyDeleteInProgress) return;
        const active = store.activeData;
        let index = active.history.findIndex(record => String(record.id) === String(id));
        if (index < 0) return;
        const record = active.history[index];
        const dataRef = store.data;
        const departmentId = dataRef.currentDepartmentId;
        const linked = !record.isManualGuide && record.taskId != null && record.taskId !== '';
        const task = linked ? this.findScheduledTask(record.taskId, record.machineId) : null;
        const scheduleMachineId = record.machineId == null || record.machineId === '' ? task?.machineId : record.machineId;
        const scheduledDate = linked ? this.getHistoryScheduledDate(record, task) : '';
        const deleteButton = document.querySelector('.modal-footer .danger-btn');
        const stockChanges = [];
        let notebookLinks = [];
        let removed = false;
        this._historyDeleteInProgress = true;
        if (deleteButton) deleteButton.disabled = true;
        try {
            let parts = this.getHistoryStockReversalParts([record], active, true);
            if (parts.some(p => p.unverified)) {
                const reviewed = JSON.stringify([record, parts]);
                parts = await this.chooseHistoryStockReturn(parts, '選択した内容で履歴を削除');
                if (!parts) return;
                index = active.history.indexOf(record);
                if (store.activeData !== active || index < 0 || JSON.stringify([record, this.getHistoryStockReversalParts([record], active, true)]) !== reviewed) {
                    throw new Error('対象の履歴または出庫記録が変わりました。開き直して確認してください。');
                }
            } else if (!confirm('この記録を削除しますか？削除直後は取り消せます。')) return;
            this.applyHistoryDeletionStockChanges(
                active, parts, 'maintenance-delete', 'メンテナンス履歴削除（使用分を戻す）', stockChanges
            );
            notebookLinks = MaintenanceStore.clearSuddenHistoryLinks(active, historyId => historyId === String(record.id));
            active.history.splice(index, 1);
            removed = true;
            await store.save({ discardQueuedOnFailure: true });
        } catch (error) {
            if (removed && !active.history.some(item => String(item.id) === String(record.id))) {
                active.history.splice(Math.min(index, active.history.length), 0, record);
            }
            this.rollbackHistoryDeletionStockChanges(active, stockChanges);
            MaintenanceStore.restoreSuddenHistoryLinks(active, notebookLinks);
            console.error('履歴を削除できませんでした。', error);
            alert(`履歴を削除できませんでした。${error?.message || '保存先を確認してください。'}`);
            return;
        } finally {
            this._historyDeleteInProgress = false;
            if (deleteButton?.isConnected) deleteButton.disabled = false;
        }
        try {
            this.closeModal();
            this.refreshOpenShiftSuddenLinks?.(notebookLinks);
            this.renderCalendar();
            this.renderHistory();
            if (this.currentView === 'machines') this.renderMachines();
        } catch (displayError) {
            console.warn('履歴削除後の画面更新に失敗しました。', displayError);
        }
        this.showHistoryDeleteUndoNotice(record, () => this.undoHistoryDeletion({
            dataRef, departmentId, index, record, scheduledDate, scheduleMachineId, stockChanges, notebookLinks
        }));
    }

    getHistoryUndoCompletions(record, scheduledDate, machineId) {
        if (!scheduledDate || machineId == null || machineId === '') return [];
        const task = this.findScheduledTask(record.taskId, machineId) || { id: record.taskId, machineId };
        const uniqueOwner = this.findScheduledTask(record.taskId)?.machineId;
        return store.activeData.history.filter(item => {
            const owner = String(item.machineId ?? '') || String(uniqueOwner ?? '');
            return owner === String(machineId) && this.findScheduledTaskCompletion(task, scheduledDate, [item], record.id);
        });
    }

    chooseHistoryUndoCompletion(record, scheduledDate, conflicts) {
        const dialog = document.createElement('dialog');
        dialog.className = 'history-import-review history-undo-conflict';
        const heading = document.createElement('h3');
        heading.textContent = '同じ予定の完了履歴を選択';
        dialog.setAttribute('aria-label', heading.textContent);
        const explanation = document.createElement('p');
        explanation.textContent = `${scheduledDate} の予定には別の完了履歴があります。削除した履歴に戻すと、下記の現在の履歴${conflicts.length}件を取り除き、使用部品の在庫も合わせて戻します。`;
        const list = document.createElement('div'); list.className = 'history-import-review-list';
        dialog.append(heading, explanation, list);
        const appendRecord = (label, item) => {
            const line = document.createElement('p'), title = document.createElement('b');
            title.textContent = label;
            const minutes = item.workTime == null || String(item.workTime).trim() === '' ? '時間未入力' : `${item.workTime}分`;
            line.append(title, document.createTextNode(`　${this.getHistoryDisplayText(item)} / 実施日 ${item.date} / ${minutes} / ${this.splitWorkerText(item.workers).join('、') || '作業者未入力'}${item.photos?.length ? ` / 添付${item.photos.length}件` : ''}${item.guide ? ' / 手順書あり' : ''}`));
            list.append(line);
        };
        appendRecord('削除した履歴', record);
        for (const item of conflicts) appendRecord('現在の履歴', item);
        const footer = document.createElement('div'); footer.className = 'history-import-review-actions';
        for (const [value, label] of [['current', '現在の履歴を残す'], ['restore', '削除した履歴に戻す'], ['cancel', '戻る']]) {
            const button = document.createElement('button');
            button.type = 'button'; button.className = value === 'restore' ? 'danger-btn' : 'secondary-btn';
            button.textContent = label; button.dataset.undoChoice = value;
            button.onclick = () => dialog.close(value); footer.append(button);
        }
        dialog.append(footer); document.body.append(dialog);
        return new Promise(resolve => {
            dialog.addEventListener('close', () => { dialog.remove(); resolve(dialog.returnValue || 'cancel'); }, { once: true });
            dialog.showModal();
        });
    }

    confirmMaintenanceStockIssues(movementStart, { undoDeletion = false } = {}) {
        const sources = undoDeletion ? ['maintenance-delete', 'maintenance-delete-undo'] : ['maintenance', 'maintenance-edit'];
        const balances = new Map();
        for (const move of (store.activeData.partStockMovements || []).slice(movementStart)) {
            if (!sources.includes(move.source)) continue;
            const key = JSON.stringify([move.partName, move.partModel, MaintenanceStore.stockConditionOf(move)]);
            const previous = balances.get(key);
            balances.set(key, { ...move, before: previous?.before ?? move.before });
        }
        const question = undoDeletion ? 'この在庫数で、削除した履歴を復元しますか？'
            : 'この数量で記録しますか？ 数量を訂正する場合は「キャンセル」を選んでください。';
        this.confirmMaintenanceStockBalances([...balances.values()], question);
    }

    confirmMaintenanceStockBalances(balances, question) {
        const shortages = balances.filter(move => move.after < 0 && move.after < move.before);
        if (!shortages.length) return;
        const used = shortages.find(move => move.stockCondition === 'used');
        if (used) throw Error('「' + used.partName + '」の中古在庫が不足しています。');
        const lines = shortages.map(({ partName, partModel, before, after, unit }) => {
            const issued = MaintenanceStore.addStockQuantities(before, -after);
            return `${partName}${partModel ? ` [${partModel}]` : ''}　現在庫 ${before}${unit}、出庫 ${issued}${unit}、不足 ${-after}${unit}（登録後 ${after}${unit}）`;
        });
        if (confirm(`部品の在庫が不足します。\n${lines.join('\n')}\n\n${question}`)) return;
        const error = new Error('出庫数量を確認してください。');
        error.code = 'STOCK_ISSUE_CANCELLED';
        error.part = shortages[0];
        throw error;
    }

    async undoHistoryDeletion({ dataRef, departmentId, index, record, scheduledDate, scheduleMachineId, stockChanges, notebookLinks = [] }) {
        if (store.data !== dataRef || store.data.currentDepartmentId !== departmentId) {
            throw new Error('作業中のデータが切り替わりました。元の部署に戻ってから操作してください。');
        }
        if (store.activeData.history.some(item => String(item.id) === String(record.id))) return;
        const conflicts = this.getHistoryUndoCompletions(record, scheduledDate, scheduleMachineId);
        const reviewed = JSON.stringify(conflicts);
        const conflictStock = this.getHistoryStockReversalParts(conflicts, store.activeData, true);
        let returned = conflictStock;
        if (conflicts.length) {
            const choice = await this.chooseHistoryUndoCompletion(record, scheduledDate, conflicts);
            if (choice !== 'restore') return choice;
            if (conflictStock.some(p => p.unverified)) {
                returned = await this.chooseHistoryStockReturn(conflictStock, '選択した内容で履歴を入れ替える');
                if (!returned) return 'cancel';
            }
        }
        // Resolve the return movements inside the save, after any pending card deletion has finished.
        const reversal = change => ({
            master: change.master, name: change.name, model: change.model,
            delta: -change.delta, unit: change.unit, stockCondition: change.stockCondition, sourceId: record.id
        });
        let replacedLinks = [];
        const outcome = await store.runAtomicSaveBatch(() => {
            if (store.data !== dataRef || store.data.currentDepartmentId !== departmentId) {
                throw new Error('作業中のデータが切り替わりました。元の部署に戻ってから操作してください。');
            }
            const active = store.activeData;
            const movementStart = active.partStockMovements?.length || 0;
            if (active.history.some(item => String(item.id) === String(record.id))) {
                throw new Error('履歴はすでに復元されています。');
            }
            const current = this.getHistoryUndoCompletions(record, scheduledDate, scheduleMachineId);
            if (JSON.stringify(current) !== reviewed) throw new Error('完了履歴が変わりました。もう一度、残す履歴を確認してください。');
            if (current.length) {
                const ids = new Set(current.map(item => String(item.id)));
                if (JSON.stringify(this.getHistoryStockReversalParts(current, active, true)) !== JSON.stringify(conflictStock)) throw new Error('対象の出庫記録が変わりました。もう一度確認してください。');
                this.applyHistoryDeletionStockChanges(active, returned,
                    'maintenance-delete', '同じ予定の完了履歴を入替（使用分を戻す）', []);
                replacedLinks = MaintenanceStore.clearSuddenHistoryLinks(active, id => ids.has(id));
                active.history = active.history.filter(item => !ids.has(String(item.id)));
            }
            let restored = record;
            if (scheduledDate) {
                const task = this.findScheduledTask(record.taskId, scheduleMachineId);
                if (!record.scheduledDate && this.getHistoryScheduledDate(record, task) !== scheduledDate) restored = { ...restored, scheduledDate };
                if (!String(record.machineId ?? '') && scheduleMachineId != null &&
                    String(this.findScheduledTask(record.taskId)?.machineId ?? '') !== String(scheduleMachineId)) {
                    restored = { ...restored, machineId: scheduleMachineId };
                }
            }
            const byId = new Map((active.partStockMovements || []).map(move => [move.id, move]));
            const detached = MaintenanceStore.detachedStockKeys(record, active);
            const parts = [];
            for (const change of [...stockChanges].reverse()) {
                const move = byId.get(change.movement?.id);
                if (change.movement?.id && !move) throw Error('出庫を戻した記録が変わりました。部品の在庫を確認してください。');
                if (move?.detachedPart) detached.add(MaintenanceStore.partIdentityKey(change.name, change.model));
                else parts.push(reversal(change));
            }
            if (detached.size) restored = { ...restored, detachedStockParts: [...detached] };
            active.history.splice(Math.min(index, active.history.length), 0, restored);
            MaintenanceStore.restoreSuddenHistoryLinks(active, notebookLinks);
            this.applyHistoryDeletionStockChanges(
                active, parts, 'maintenance-delete-undo', 'メンテナンス履歴削除を取り消す（在庫を再反映）',
                [], true
            );
            this.confirmMaintenanceStockIssues(movementStart, { undoDeletion: true });
        }).catch(error => {
            if (error.code === 'STOCK_ISSUE_CANCELLED') return 'cancel';
            throw error;
        });
        if (outcome === 'cancel') return 'cancel';
        try {
            this.refreshOpenShiftSuddenLinks?.([...notebookLinks, ...replacedLinks]);
            this.renderCalendar();
            this.renderHistory();
            if (this.currentView === 'machines') this.renderMachines();
        } catch (displayError) {
            console.warn('履歴復元後の画面更新に失敗しました。', displayError);
        }
    }

    showHistoryDeleteUndoNotice(record, undo) {
        const notice = document.createElement('div');
        notice.className = 'shift-notebook-undo-toast history-delete-undo-toast';
        notice.setAttribute('role', 'status');
        notice.style.bottom = `${22 + document.querySelectorAll('.history-delete-undo-toast').length * 64}px`;
        const message = document.createElement('span');
        message.textContent = '履歴を削除しました';
        const countdown = document.createElement('span');
        countdown.className = 'undo-countdown';
        countdown.setAttribute('aria-hidden', 'true');
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = '取り消す';
        notice.append(message, countdown, button);
        document.body.appendChild(notice);
        const returnFocus = document.activeElement;
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => notice.classList.add('show'));
        else notice.classList.add('show');
        button.focus();
        let timer, interval;
        const finish = () => {
            clearTimeout(timer);
            clearInterval(interval);
            const restoreFocus = document.activeElement === button;
            notice.remove();
            if (restoreFocus) returnFocus?.focus?.();
        };
        const startCountdown = () => {
            let remaining = 10;
            countdown.textContent = '10秒';
            interval = setInterval(() => { countdown.textContent = `${Math.max(0, --remaining)}秒`; }, 1000);
            timer = setTimeout(finish, 10000);
        };
        startCountdown();
        button.addEventListener('click', async () => {
            clearTimeout(timer);
            clearInterval(interval);
            button.disabled = true;
            countdown.textContent = '保存中';
            try {
                const choice = await undo();
                if (choice === 'cancel') {
                    button.disabled = false; button.focus(); startCountdown(); return;
                }
                finish();
                this.showToast?.(choice === 'current' ? '現在の完了履歴を残しました' : '履歴の削除を取り消しました', 'success');
            } catch (error) {
                console.error('履歴削除の取り消しに失敗しました。', error);
                message.textContent = `取り消せませんでした。${error?.message || '保存先を確認してください。'}`;
                countdown.textContent = '';
                button.textContent = '再試行';
                button.disabled = false;
                button.focus();
            }
        });
    }

    ensureHistorySelectionState() {
        if (!(this.selectedHistoryIds instanceof Set)) this.selectedHistoryIds = new Set();
    }

    toggleHistorySelection(id, checked) {
        this.ensureHistorySelectionState();
        if (checked) this.selectedHistoryIds.add(String(id));
        else this.selectedHistoryIds.delete(String(id));
        this.updateHistoryBulkBar();
    }

    toggleVisibleHistorySelection(checked) {
        this.ensureHistorySelectionState();
        (this.visibleHistoryIds || []).forEach(id => {
            if (checked) this.selectedHistoryIds.add(String(id));
            else this.selectedHistoryIds.delete(String(id));
        });
        document.querySelectorAll('.history-row-select').forEach(input => {
            input.checked = !!checked;
        });
        this.updateHistoryBulkBar();
    }

    clearHistorySelection() {
        this.ensureHistorySelectionState();
        this.selectedHistoryIds.clear();
        document.querySelectorAll('.history-row-select').forEach(input => input.checked = false);
        const all = document.getElementById('history-select-all');
        if (all) {
            all.checked = false;
            all.indeterminate = false;
        }
        this.updateHistoryBulkBar();
    }

    getSelectedHistoryRecords() {
        this.ensureHistorySelectionState();
        return (store.activeData.history || []).filter(h => this.selectedHistoryIds.has(String(h.id)) && !h.isManualGuide);
    }

    updateHistoryBulkBar() {
        this.ensureHistorySelectionState();
        const bar = document.getElementById('hist-bulk-bar');
        const visibleIds = this.visibleHistoryIds || [];
        const selectedVisibleCount = visibleIds.filter(id => this.selectedHistoryIds.has(String(id))).length;
        const selectedTotal = this.getSelectedHistoryRecords().length;
        const all = document.getElementById('history-select-all');
        if (all) {
            all.disabled = visibleIds.length === 0;
            all.checked = visibleIds.length > 0 && selectedVisibleCount === visibleIds.length;
            all.indeterminate = selectedVisibleCount > 0 && selectedVisibleCount < visibleIds.length;
        }
        if (!bar) return;
        const selectAllButton = `<button type="button" class="secondary-btn" onclick="app.toggleVisibleHistorySelection(true)" ${visibleIds.length ? '' : 'disabled'}><i class="fa-solid fa-check-double"></i> 表示中を全選択</button>`;
        bar.hidden = false;
        if (selectedTotal <= 0) {
            bar.className = 'history-bulk-bar empty';
            bar.innerHTML = `
                <div class="history-bulk-message">
                    <b><i class="fa-solid fa-list-check"></i> 複数の履歴をまとめて編集できます</b>
                    <span>左端のチェック欄で履歴を選ぶと、ライン・装置区分・作業区分・作業者などを一括変更できます。</span>
                </div>
                <div class="history-bulk-actions">
                    ${selectAllButton}
                    <button type="button" class="secondary-btn history-bulk-main-btn is-disabled" onclick="app.showHistoryBulkEditGuide()" aria-disabled="true"><i class="fa-solid fa-pen-to-square"></i> チェック後に一括編集</button>
                    <button type="button" class="secondary-btn" onclick="app.showHistoryBulkEditGuide()"><i class="fa-solid fa-hand-pointer"></i> チェック欄を表示</button>
                </div>
            `;
            return;
        }
        bar.className = 'history-bulk-bar ready';
        const readyClass = selectedTotal >= 2 ? 'is-ready' : 'is-single';
        bar.innerHTML = `
            <div class="history-bulk-message">
                <b><i class="fa-solid fa-check-square"></i> ${selectedTotal}件を選択中${selectedTotal > selectedVisibleCount ? `（表示外 ${selectedTotal - selectedVisibleCount}件を含む）` : ''}</b>
                <span>${selectedTotal >= 2 ? '複数選択されています。右の一括編集ボタンからまとめて変更できます。' : 'もう1件選ぶと複数履歴をまとめて変更できます。'}</span>
            </div>
            <div class="history-bulk-actions">
                ${selectAllButton}
                <button type="button" class="primary-btn history-bulk-main-btn ${readyClass}" onclick="app.openHistoryBulkEditModal()"><i class="fa-solid fa-pen-to-square"></i> 選択した${selectedTotal}件を一括編集</button>
                <button type="button" class="secondary-btn" onclick="app.clearHistorySelection()">選択解除</button>
            </div>
        `;
    }

    showHistoryBulkEditGuide() {
        const table = document.querySelector('#history-list-body')?.closest('table');
        table?.classList.add('history-bulk-guide-flash');
        setTimeout(() => table?.classList.remove('history-bulk-guide-flash'), 2200);
        const targets = document.querySelectorAll('.history-row-select, #history-select-all');
        targets.forEach(el => el.classList.add('selection-hint'));
        document.getElementById('history-select-all')?.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
        setTimeout(() => targets.forEach(el => el.classList.remove('selection-hint')), 2200);
        this.showToast?.('履歴一覧の左端チェックを選ぶと、一括編集できます', 'info');
    }

    openHistoryBulkEditModal() {
        const selected = this.getSelectedHistoryRecords();
        if (!selected.length) {
            this.showHistoryBulkEditGuide();
            alert('一括編集する履歴を、一覧の左端チェックで選択してください。');
            return;
        }
        const workers = store.getWorkers ? store.getWorkers().filter(w => !store.isWorkerArchived?.(w)) : [];
        this.openModal('history-bulk-edit', 'メンテナンス履歴の一括編集', () => {
            const content = document.getElementById('modal-content');
            content.innerHTML = `
                <div class="history-bulk-edit">
                    <div class="history-bulk-edit-note">
                        <b><i class="fa-solid fa-list-check"></i> ${selected.length}件をまとめて編集します</b>
                        <span>「変更する」にチェックした項目だけ反映されます。</span>
                    </div>
                    <div class="history-bulk-edit-grid">
                        <label class="history-bulk-field">
                            <span><input type="checkbox" id="bulk-use-line"> ラインを変更する</span>
                            <select id="bulk-line-no">${this.generateLineOptionsHTML()}</select>
                        </label>
                        <label class="history-bulk-field">
                            <span><input type="checkbox" id="bulk-use-machine-category"> 装置区分を変更する</span>
                            <select id="bulk-machine-category">${this.getMachineCategoryOptions('', false)}</select>
                        </label>
                        <label class="history-bulk-field">
                            <span><input type="checkbox" id="bulk-use-category"> 作業区分を変更する</span>
                            <select id="bulk-category">
                                <option value="machine">機械修理</option>
                                <option value="electric">電気系修理</option>
                                <option value="adjust">調整・設定変更</option>
                                <option value="parts">部品交換</option>
                                <option value="clean">清掃・給油</option>
                                <option value="other">その他</option>
                            </select>
                        </label>
                        <label class="history-bulk-field">
                            <span><input type="checkbox" id="bulk-use-occurrence"> 初回/再発を変更する</span>
                            <select id="bulk-occurrence">
                                <option value="first">初回</option>
                                <option value="recurrence">再発</option>
                            </select>
                        </label>
                        <label class="history-bulk-field">
                            <span><input type="checkbox" id="bulk-use-type"> 対応種別を変更する</span>
                            <select id="bulk-type">
                                <option value="sudden">突発</option>
                                <option value="nonProductionStop">非生産停止</option>
                                <option value="dokatei">ドカ停</option>
                            </select>
                        </label>
                        <label class="history-bulk-field wide">
                            <span><input type="checkbox" id="bulk-use-workers"> 作業者を変更する</span>
                            <div class="history-bulk-workers">
                                <select id="bulk-workers-mode">
                                    <option value="replace">置き換え</option>
                                    <option value="add">追記</option>
                                    <option value="remove">削除</option>
                                </select>
                                <input type="text" id="bulk-workers" placeholder="例: 山田, 田中" list="bulk-worker-list">
                                <datalist id="bulk-worker-list">${workers.map(w => `<option value="${this.escapeHtml(w)}"></option>`).join('')}</datalist>
                            </div>
                            <small id="bulk-workers-impact" role="status"></small>
                        </label>
                    </div>
                    <div class="history-bulk-preview">
                        ${selected.slice(0, 8).map(h => {
                            const machine = this.getHistoryMachine(h);
                            return `<span>${this.escapeHtml(h.date || '-')} / ${this.escapeHtml(machine?.name || '機械不明')} / ${this.escapeHtml(this.getHistoryDisplayText(h))}</span>`;
                        }).join('')}
                        ${selected.length > 8 ? `<span>ほか ${selected.length - 8}件</span>` : ''}
                    </div>
                </div>
            `;
            const footer = document.querySelector('.modal-footer');
            footer.innerHTML = `
                <button class="secondary-btn" id="modal-cancel">キャンセル</button>
                <button class="primary-btn" onclick="app.applyHistoryBulkEdit()"><i class="fa-solid fa-floppy-disk"></i> 一括更新</button>
            `;
            document.getElementById('modal-cancel').onclick = () => this.requestCloseModal();
            const updateWorkerImpact = () => {
                const removing = document.getElementById('bulk-use-workers').checked && document.getElementById('bulk-workers-mode').value === 'remove';
                const workers = this.splitWorkerText(document.getElementById('bulk-workers').value);
                document.getElementById('bulk-workers-impact').textContent = removing ? this.getWorkerRemovalNotice(selected, workers) : '';
            };
            const fields = content.querySelector('.history-bulk-edit-grid');
            fields.addEventListener('input', updateWorkerImpact);
            fields.addEventListener('change', updateWorkerImpact);
        });
    }

    getWorkerRemovalNotice(records, workers) {
        const count = records.filter(record => {
            const current = this.splitWorkerText(record.workers);
            return current.length && current.every(worker => workers.includes(worker));
        }).length;
        return count ? `削除すると作業者が0人になる履歴が${count}件あります。` : '';
    }

    splitWorkerText(text) {
        const values = Array.isArray(text) ? text : [text];
        return [...new Set(values.filter(w => typeof w === 'string').flatMap(w => w.split(/[,，、/／;；\r\n]+/)).map(w => w.trim()).filter(Boolean))];
    }

    async applyHistoryBulkEdit() {
        if (this._historyBulkEditSaving) return;
        const selected = this.getSelectedHistoryRecords();
        if (!selected.length) return alert('一括編集する履歴にチェックを入れてください。');
        const useLine = !!document.getElementById('bulk-use-line')?.checked;
        const useMachineCategory = !!document.getElementById('bulk-use-machine-category')?.checked;
        const useCategory = !!document.getElementById('bulk-use-category')?.checked;
        const useOccurrence = !!document.getElementById('bulk-use-occurrence')?.checked;
        const useType = !!document.getElementById('bulk-use-type')?.checked;
        const useWorkers = !!document.getElementById('bulk-use-workers')?.checked;
        if (!useLine && !useMachineCategory && !useCategory && !useOccurrence && !useType && !useWorkers) {
            alert('変更する項目にチェックを入れてください。');
            return;
        }
        const lineNo = document.getElementById('bulk-line-no')?.value || '';
        const machineCategory = document.getElementById('bulk-machine-category')?.value || '';
        const category = document.getElementById('bulk-category')?.value || 'other';
        const occurrence = document.getElementById('bulk-occurrence')?.value || 'first';
        const type = document.getElementById('bulk-type')?.value || 'sudden';
        const workersMode = document.getElementById('bulk-workers-mode')?.value || 'replace';
        const workers = this.splitWorkerText(document.getElementById('bulk-workers')?.value || '');
        if (useWorkers && workers.length === 0) {
            alert('作業者を入力してください。');
            return;
        }
        if (useMachineCategory && !machineCategory) {
            alert('装置区分を選択してください。');
            return;
        }
        const linked = useType ? selected.filter(h => h.taskId != null && h.taskId !== '' && this.isPlannedHistory(h)).length : 0;
        const impact = linked ? `\n${linked}件は点検予定の完了記録から外れます。ほかに完了記録がない予定は未完了になります。` : '';
        const workerImpact = useWorkers && workersMode === 'remove' ? this.getWorkerRemovalNotice(selected, workers) : '';
        const ok = confirm([`${selected.length}件の履歴を一括更新します。${impact}`, workerImpact, 'よろしいですか？'].filter(Boolean).join('\n'));
        if (!ok) return;

        const department = store.activeData;
        const reviewed = JSON.stringify(selected);
        this._historyBulkEditSaving = true;
        try {
            await store.runAtomicSaveBatch(() => {
                const current = this.getSelectedHistoryRecords();
                if (store.activeData !== department || JSON.stringify(current) !== reviewed) {
                    throw new Error('対象の履歴が変わりました。変更内容をもう一度確認してください。');
                }
                for (const h of current) {
                    if (useLine) h.lineNo = lineNo;
                    if (useMachineCategory) h.machineCategory = machineCategory;
                    if (useCategory) h.category = category;
                    if (useOccurrence) {
                        h.isFirstTime = occurrence === 'first';
                        if (h.isFirstTime) delete h.recurrenceGroup;
                    }
                    if (useType) this.setHistoryTroubleType(h, type);
                    if (useWorkers) {
                        const previous = this.splitWorkerText(h.workers);
                        if (workersMode === 'replace') h.workers = [...workers];
                        if (workersMode === 'add') h.workers = Array.from(new Set([...previous, ...workers]));
                        if (workersMode === 'remove') h.workers = previous.filter(w => !workers.includes(w));
                    }
                }
            });
            this.closeModal();
            this.clearHistorySelection();
            this.updateDataLists();
            this.renderHistory();
            this.renderCalendar();
            this.renderDashboard?.();
            this.showToast?.(`${selected.length}件を一括更新しました`, 'success');
        } catch (error) {
            console.error('History bulk edit save error:', error);
            alert('一括更新の保存に失敗しました: ' + error.message);
        } finally {
            this._historyBulkEditSaving = false;
        }
    }

    getHistoryImportLikeKey(record, machineId = record.machineId) {
        return [
            record.date || '',
            machineId ?? '',
            this.getHistoryDisplayText(record) || record.errorContent || record.notes || '',
            record.workTime == null || String(record.workTime).trim() === '' ? 'missing' : String(record.workTime)
        ].map(v => MaintenanceStore.toHalfWidthLower(String(v).trim())).join('__');
    }

    getHistoryQualityChecks() {
        const histories = (store.activeData.history || []).filter(h => !h.isManualGuide);
        const machines = store.getMachines(true);
        const machineMap = new Map(machines.map(m => [String(m.id), m]));
        const owners = this.getScheduledTaskOwners();
        const duplicateMap = new Map();
        const checks = [
            { key: 'missingMachine', label: '機械が見つからない履歴', icon: 'fa-industry', severity: 'danger', items: [] },
            { key: 'missingLine', label: 'ライン未設定', icon: 'fa-route', severity: 'warning', items: [] },
            { key: 'missingMachineCategory', label: '装置区分未設定', icon: 'fa-tag', severity: 'warning', items: [] },
            { key: 'missingWorkers', label: '作業者未入力', icon: 'fa-user-gear', severity: 'danger', items: [] },
            { key: 'missingContent', label: '内容未入力', icon: 'fa-file-lines', severity: 'danger', items: [] },
            { key: 'missingCause', label: '原因未入力（突発系）', icon: 'fa-magnifying-glass-chart', severity: 'info', items: [] },
            { key: 'missingNotes', label: '処置未入力（突発系）', icon: 'fa-screwdriver-wrench', severity: 'info', items: [] },
            { key: 'zeroTime', label: '作業時間0分', icon: 'fa-clock', severity: 'warning', items: [] },
            { key: 'missingTime', label: '作業時間未入力・不正値', icon: 'fa-circle-question', severity: 'warning', items: [] },
            { key: 'invalidDate', label: '日付不正・未入力', icon: 'fa-calendar-xmark', severity: 'danger', items: [] },
            { key: 'duplicateCandidate', label: '重複候補', icon: 'fa-clone', severity: 'info', groups: [] }
        ];
        const byKey = Object.fromEntries(checks.map(c => [c.key, c]));
        histories.forEach(h => {
            const machineId = this.getHistoryMachineId(h, owners);
            const registered = machineId && machineMap.get(machineId);
            const machine = this.getHistoryMachine(h, registered || null, owners);
            const line = String(h.lineNo ?? '') || String(machine?.lineNo ?? '');
            const category = h.machineCategory || machine?.category || '';
            const content = this.getHistoryDisplayText(h);
            const isTrouble = !this.isPlannedHistory(h);
            const dateOk = !!h.date && this.normalizeHistoryImportDate(h.date) === h.date;
            const item = {
                id: h.id,
                date: h.date || '日付なし',
                machineName: machine?.name || '機械不明',
                title: content || '内容なし',
                meta: `${line ? this.getLineLabel(line) : 'ライン未設定'} / ${category || '装置区分未設定'}`
            };
            if (this.isMissingHistoryMachine(h, !!registered)) byKey.missingMachine.items.push(item);
            if (!line) byKey.missingLine.items.push(item);
            if (!category) byKey.missingMachineCategory.items.push(item);
            if (!this.splitWorkerText(h.workers).length) byKey.missingWorkers.items.push(item);
            if (!content || content === '突発対応' || content === '定期メンテナンス') byKey.missingContent.items.push(item);
            if (isTrouble && !String(h.cause || '').trim()) byKey.missingCause.items.push(item);
            if (isTrouble && !String(h.notes || '').trim()) byKey.missingNotes.items.push(item);
            if (this.getWorkTimeRecordFacts(h).unknownTime) byKey.missingTime.items.push(item);
            else if (this.getRecordWorkMinutes(h) === 0) byKey.zeroTime.items.push(item);
            if (!dateOk) byKey.invalidDate.items.push(item);
            const key = this.getHistoryImportLikeKey(h, machineId);
            if (!duplicateMap.has(key)) duplicateMap.set(key, []);
            duplicateMap.get(key).push(item);
        });
        byKey.duplicateCandidate.groups = Array.from(duplicateMap.values()).filter(group => group.length > 1);
        const priority = {
            missingMachine: 1,
            invalidDate: 2,
            missingWorkers: 3,
            missingContent: 4,
            zeroTime: 5,
            missingLine: 6,
            missingMachineCategory: 7,
            missingCause: 8,
            missingNotes: 9,
            duplicateCandidate: 10
        };
        return checks.sort((a, b) => {
            const countA = a.groups ? a.groups.length : a.items.length;
            const countB = b.groups ? b.groups.length : b.items.length;
            const activeA = countA > 0 ? 0 : 1;
            const activeB = countB > 0 ? 0 : 1;
            if (activeA !== activeB) return activeA - activeB;
            return (priority[a.key] || 99) - (priority[b.key] || 99);
        });
    }

    renderHistoryQualityItem(item) {
        return `
            <button type="button" class="history-quality-item" onclick="app.closeModal(); app.openHistoryEditForm('${this.escapeJs(item.id)}')">
                <b>${this.escapeHtml(item.date)} / ${this.escapeHtml(item.machineName)}</b>
                <span>${this.escapeHtml(item.title)}</span>
                <small>${this.escapeHtml(item.meta)}</small>
            </button>
        `;
    }

    selectHistoryQualityItems(mapKey) {
        this.ensureHistorySelectionState();
        const ids = Array.from(new Set((this.historyQualitySelectMap?.[mapKey]?.ids || []).map(id => String(id))));
        if (!ids.length) {
            alert('選択できる履歴がありません。');
            return;
        }
        ids.forEach(id => this.selectedHistoryIds.add(id));
        const label = this.historyQualitySelectMap?.[mapKey]?.label || '品質チェック';
        this.closeModal();
        this.switchView('history');
        this.renderHistory();
        this.updateHistoryBulkBar();
        this.showToast?.(`${label} の ${ids.length}件を選択しました`, 'success');
    }

    selectAllHistoryQualityItems() {
        this.ensureHistorySelectionState();
        const allIds = Object.values(this.historyQualitySelectMap || {}).flatMap(entry => entry.ids || []);
        const ids = Array.from(new Set(allIds.map(id => String(id))));
        if (!ids.length) {
            alert('選択できる履歴がありません。');
            return;
        }
        ids.forEach(id => this.selectedHistoryIds.add(id));
        this.closeModal();
        this.switchView('history');
        this.renderHistory();
        this.updateHistoryBulkBar();
        this.showToast?.(`品質チェックの該当履歴 ${ids.length}件を選択しました`, 'success');
    }

    openHistoryQualityCheck() {
        const checks = this.getHistoryQualityChecks();
        const totalIssues = checks.reduce((sum, check) => sum + (check.groups ? check.groups.length : check.items.length), 0);
        const brokenReport = typeof this.getBrokenDataReport === 'function' ? this.getBrokenDataReport() : null;
        const brokenTotal = brokenReport && typeof this.getBrokenDataCount === 'function' ? this.getBrokenDataCount(brokenReport) : 0;
        this.historyQualitySelectMap = {};
        this.openModal('history-quality-check', 'データ品質チェック', () => {
            const content = document.getElementById('modal-content');
            content.innerHTML = `
                <div class="history-quality">
                    <div class="history-quality-head">
                        <div>
                            <b><i class="fa-solid fa-shield-halved"></i> 集計精度に影響しやすいデータを確認</b>
                            <span>項目をクリックすると対象の履歴編集を開きます。</span>
                        </div>
                        <strong class="${totalIssues ? 'has-issues' : 'ok'}">${totalIssues ? `${totalIssues}項目` : '問題なし'}</strong>
                    </div>
                    ${brokenReport ? `
                        <div class="history-quality-admin-link ${brokenTotal ? 'has-issues' : 'ok'}">
                            <div>
                                <b><i class="fa-solid fa-screwdriver-wrench"></i> 管理画面の壊れた参照</b>
                                <span>
                                    周期設定参照 ${brokenReport.archivedMaintenanceTasks.length}件 / 手順書参照 ${brokenReport.archivedGuides.length}件 / スキル除外参照 ${brokenReport.archivedTasks.length}件 / 機械不明履歴 ${brokenReport.missingMachineHistories.length}件
                                </span>
                            </div>
                            <div>
                                <button class="secondary-btn" onclick="app.openBrokenDataDetailModal()" ${brokenTotal ? '' : 'disabled'}>
                                    <i class="fa-solid fa-list-ul"></i> 詳細
                                </button>
                                <button class="secondary-btn" onclick="app.cleanupBrokenDataReferences()" ${(brokenReport.archivedMaintenanceTasks.length + brokenReport.archivedGuides.length + brokenReport.archivedTasks.length) ? '' : 'disabled'}>
                                    <i class="fa-solid fa-broom"></i> 自動修復
                                </button>
                            </div>
                        </div>
                    ` : ''}
                    <div class="history-quality-grid">
                        ${checks.map(check => {
                            const count = check.groups ? check.groups.length : check.items.length;
                            const ids = check.groups
                                ? check.groups.flatMap(group => group.map(item => item.id))
                                : check.items.map(item => item.id);
                            const mapKey = `quality_${check.key}`;
                            this.historyQualitySelectMap[mapKey] = { ids, label: check.label };
                            return `
                                <section class="history-quality-card ${check.severity}">
                                    <header>
                                        <i class="fa-solid ${check.icon}"></i>
                                        <b>${this.escapeHtml(check.label)}</b>
                                        <em>${count}</em>
                                    </header>
                                    <button type="button" class="history-quality-select-btn" onclick="app.selectHistoryQualityItems('${this.escapeJs(mapKey)}')" ${ids.length ? '' : 'disabled'}>
                                        <i class="fa-solid fa-check-square"></i> 該当履歴を選択
                                    </button>
                                    <div class="history-quality-list">
                                        ${count === 0 ? '<p>該当なし</p>' : ''}
                                        ${check.groups ? check.groups.slice(0, 10).map((group, idx) => `
                                            <div class="history-quality-duplicate">
                                                <strong>候補 ${idx + 1}: ${group.length}件</strong>
                                                ${group.map(item => this.renderHistoryQualityItem(item)).join('')}
                                            </div>
                                        `).join('') : check.items.slice(0, 12).map(item => this.renderHistoryQualityItem(item)).join('')}
                                        ${count > (check.groups ? 10 : 12) ? `<p>ほか ${count - (check.groups ? 10 : 12)}件</p>` : ''}
                                    </div>
                                </section>
                            `;
                        }).join('')}
                    </div>
                </div>
            `;
            const footer = document.querySelector('.modal-footer');
            footer.innerHTML = `
                <button class="secondary-btn" id="modal-cancel">閉じる</button>
                <button class="secondary-btn" onclick="app.selectAllHistoryQualityItems()" ${totalIssues ? '' : 'disabled'}><i class="fa-solid fa-check-double"></i> 問題履歴をすべて選択</button>
                <button class="primary-btn" onclick="app.closeModal(); app.openHistoryBulkEditModal()"><i class="fa-solid fa-list-check"></i> 選択履歴を一括編集</button>
            `;
            document.getElementById('modal-cancel').onclick = () => this.closeModal();
        });
    }

    isTroubleHistoryForDetail(h) {
        return !!h && !h.isManualGuide && !this.isPlannedHistory(h);
    }

    setHistoryMissingDetailFilter(kind, event) {
        if (event) {
            event.preventDefault();
            event.stopPropagation();
        }
        this.hideHistoryDetailPopover();
        this.historyMissingDetailFilter = this.historyMissingDetailFilter === kind ? null : kind;
        this.renderHistory();
        const label = kind === 'cause' ? '原因未入力' : '処置未入力';
        this.showToast?.(`${label}の履歴で絞り込みました`, 'info');
    }

    showHistoryDetailPopover(anchor, historyId, kind, event) {
        if (event && event.type !== 'click') return;
        if (event) {
            event.preventDefault();
            event.stopPropagation();
        }
        if (!anchor) return;
        const popoverKey = `${historyId}:${kind}`;
        if (this.historyDetailPopover && this.historyDetailPopoverKey === popoverKey) return;
        const label = kind === 'cause' ? '原因' : '処置';
        const fullText = anchor.dataset.detailFull || `${label}: ${anchor.textContent || ''}`;
        this.hideHistoryDetailPopover();
        const popover = document.createElement('div');
        popover.className = `history-detail-popover ${kind}`;
        popover.innerHTML = `
            <div class="history-detail-popover-head">
                <b>${this.escapeHtml(label)}</b>
                <button type="button" onclick="app.hideHistoryDetailPopover()" aria-label="閉じる"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="history-detail-popover-body">${this.escapeHtml(fullText.replace(new RegExp(`^${label}:\\s*`), ''))}</div>
            <div class="history-detail-popover-actions">
                <button type="button" class="primary-btn" onclick="app.hideHistoryDetailPopover(); app.openHistoryEditForm('${this.escapeJs(historyId)}', '${kind === 'cause' ? 'cause' : 'notes'}')">
                    <i class="fa-solid fa-pen-to-square"></i> 編集
                </button>
            </div>
        `;
        document.body.appendChild(popover);
        const rect = anchor.getBoundingClientRect();
        const width = Math.min(520, Math.max(320, window.innerWidth - 28));
        popover.style.width = `${width}px`;
        const popRect = popover.getBoundingClientRect();
        const left = Math.min(Math.max(14, rect.left), window.innerWidth - popRect.width - 14);
        const topCandidate = rect.top - popRect.height - 10;
        const top = topCandidate > 14 ? topCandidate : Math.min(rect.bottom + 10, window.innerHeight - popRect.height - 14);
        popover.style.left = `${left}px`;
        popover.style.top = `${Math.max(14, top)}px`;
        this.historyDetailPopover = popover;
        this.historyDetailPopoverKey = popoverKey;
        setTimeout(() => {
            const close = (e) => {
                if (!popover.contains(e.target) && e.target !== anchor) {
                    this.hideHistoryDetailPopover();
                    document.removeEventListener('mousedown', close);
                }
            };
            document.addEventListener('mousedown', close);
            this.historyDetailPopoverClose = close;
        }, 0);
    }

    hideHistoryDetailPopover() {
        if (this.historyDetailPopoverClose) {
            document.removeEventListener('mousedown', this.historyDetailPopoverClose);
            this.historyDetailPopoverClose = null;
        }
        if (this.historyDetailPopover) {
            this.historyDetailPopover.remove();
            this.historyDetailPopover = null;
        }
        this.historyDetailPopoverKey = null;
    }

    getHistoryTitleOutlineEnabled() {
        return this.historyTitleOutlineEnabled ?? (localStorage.getItem('history_title_outline_enabled') !== '0');
    }

    getHistoryTitleOutlineWeight() {
        const weight = this.historyTitleOutlineWeight || localStorage.getItem('history_title_outline_weight') || 'standard';
        return ['thin', 'standard', 'bold'].includes(weight) ? weight : 'standard';
    }

    getHistoryColorPreset() {
        const preset = this.historyColorPreset || localStorage.getItem('history_color_preset') || 'standard';
        return ['soft', 'standard', 'strong'].includes(preset) ? preset : 'standard';
    }

    getHistoryTypePalette() {
        const palettes = {
            soft: {
                periodicBg: '#ecfeff',
                periodicTitle: '#0284c7',
                singleBg: '#ecfeff',
                singleTitle: '#0284c7',
                suddenBg: '#dcfce7',
                suddenTitle: '#059669',
                nonProductionBg: '#fff7d6',
                dokateiBg: '#ffe4e6'
            },
            standard: {
                periodicBg: '#dff6ff',
                periodicTitle: '#0284c7',
                singleBg: '#dff6ff',
                singleTitle: '#0284c7',
                suddenBg: '#bbf7d0',
                suddenTitle: '#10b981',
                nonProductionBg: '#fef3c7',
                dokateiBg: '#fee2e2'
            },
            strong: {
                periodicBg: '#bae6fd',
                periodicTitle: '#0369a1',
                singleBg: '#bae6fd',
                singleTitle: '#0369a1',
                suddenBg: '#86efac',
                suddenTitle: '#047857',
                nonProductionBg: '#fde68a',
                dokateiBg: '#fecaca'
            }
        };
        return palettes[this.getHistoryColorPreset()] || palettes.standard;
    }

    renderHistory(searchQuery = '') {
        const body = document.getElementById('history-list-body');
        if (!body) return;
        this.ensureHistorySelectionState();
        this.initializeHistorySortState();
        const density = this.historyDensityMode || localStorage.getItem('history_density_mode') || 'standard';
        this.historyDensityMode = density;
        const titlePriorityMode = this.historyTitlePriorityMode ?? (localStorage.getItem('history_title_priority_mode') === '1');
        this.historyTitlePriorityMode = titlePriorityMode;
        this.historyTitleOutlineEnabled = this.getHistoryTitleOutlineEnabled();
        this.historyTitleOutlineWeight = this.getHistoryTitleOutlineWeight();
        this.historyColorPreset = this.getHistoryColorPreset();
        const typePalette = this.getHistoryTypePalette();
        document.querySelectorAll('#hist-density-mode [data-density-mode]').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.densityMode === density);
        });
        const table = body.closest('table');
        if (table) {
            table.classList.remove('history-density-standard', 'history-density-detail', 'history-density-compact');
            table.classList.add(`history-density-${density}`);
            table.classList.toggle('history-title-priority-mode', titlePriorityMode);
        }
        const titlePriorityToggle = document.getElementById('hist-title-priority-toggle');
        if (titlePriorityToggle) {
            titlePriorityToggle.classList.toggle('active', titlePriorityMode);
            titlePriorityToggle.title = titlePriorityMode ? '件名優先表示を解除' : '件名を広く表示する';
        }
        const titleOutlineToggle = document.getElementById('hist-title-outline-toggle');
        if (titleOutlineToggle) {
            titleOutlineToggle.checked = this.historyTitleOutlineEnabled;
        }
        const titleOutlineWeightSelect = document.getElementById('hist-title-outline-weight');
        if (titleOutlineWeightSelect) {
            titleOutlineWeightSelect.value = this.historyTitleOutlineWeight;
            titleOutlineWeightSelect.disabled = !this.historyTitleOutlineEnabled;
        }
        const colorPresetSelect = document.getElementById('hist-color-preset');
        if (colorPresetSelect) {
            colorPresetSelect.value = this.historyColorPreset;
        }
        const densityLabel = document.getElementById('hist-density-current-label');
        if (densityLabel) {
            const densityLabels = { standard: '標準', detail: '詳細', compact: 'コンパクト' };
            densityLabel.textContent = `表示: ${densityLabels[density] || '標準'}`;
        }
        this.syncLaborRateInputs(this.laborRate);
        this.updateHistoryFilterDetailsButton();
        this.updateHistoryMetricSortButtons();

        // Active filters banner
        const activeFiltersArea = document.getElementById('hist-active-filters');
        if (activeFiltersArea) {
            const returnHtml = !this._historyPreview && this.historyReturnContext?.groupBy ? `
                <div class="history-return-banner">
                    <span><i class="fa-solid fa-arrow-left"></i> ${this.escapeHtml(this.historyReturnContext.label || '作業時間集計から移動')}</span>
                    <button class="secondary-btn" style="padding:4px 12px; font-size:0.75rem;" onclick="app.returnToWorkTimeFromHistory()">作業時間集計へ戻る</button>
                </div>
            ` : '';
            if (this.modelFilter || this.workerFilter || this.machineCategoryFilter || this.historyMissingDetailFilter || this.historyRecurrenceFrequencyFilter || this.historyReturnContext) {
                const activeLabel = this.modelFilter
                    ? `型式: ${this.modelFilter}`
                    : (this.workerFilter
                        ? `作業員: ${this.workerFilter}`
                        : (this.machineCategoryFilter
                            ? `装置区分: ${this.machineCategoryFilter}`
                            : (this.historyRecurrenceFrequencyFilter
                                ? (this.historyRecurrenceFrequencyFilter.kind === 'single'
                                    ? `該当履歴: ${this.historyRecurrenceFrequencyFilter.label || '選択した履歴'}`
                                    : `再発グループ: ${this.historyRecurrenceFrequencyFilter.label || '同じグループ'}`)
                                : (this.historyMissingDetailFilter === 'cause'
                                    ? '原因未入力'
                                    : (this.historyMissingDetailFilter === 'notes' ? '処置未入力' : '作業時間集計からの絞り込み')))));
                activeFiltersArea.innerHTML = `
                    ${returnHtml}
                    <div style="background:var(--secondary-light); color:var(--secondary); padding:8px 16px; border-radius:8px; margin-bottom:12px; font-size:0.8rem; display:flex; justify-content:space-between; align-items:center;">
                        <span><i class="fa-solid fa-filter"></i> <b>${this.escapeHtml(activeLabel)}</b> で抽出中</span>
                        <button class="secondary-btn" style="padding:2px 10px; font-size:0.7rem;" onclick="app.clearModelFilter(); app.workerFilter=null; app.machineCategoryFilter=null; app.historyMissingDetailFilter=null; app.historyRecurrenceFrequencyFilter=null; app.historyReturnContext=null; app.renderHistory();">解除</button>
                    </div>
                `;
            } else {
                activeFiltersArea.innerHTML = '';
            }
            if (this._historyPreview) {
                const { source, workTime } = this._historyPreview;
                const from = { dashboard: 'ダッシュボード', worktime: '作業時間集計', ranking: '不具合頻度ランキング' }[source] || 'カレンダー';
                const original = '<button type="button" class="secondary-btn" onclick="app.returnFromHistoryPreview(false)">元の履歴条件に戻す</button>';
                const back = `<button type="button" class="secondary-btn" onclick="app.returnFromHistoryPreview(true)">${from}へ戻る</button>`;
                activeFiltersArea.insertAdjacentHTML('afterbegin', `<div class="history-return-banner calendar-history-return">
                    <span>${from}から一時表示中${source === 'worktime' && workTime?.label ? '　' + this.escapeHtml(workTime.label) : ''}</span>
                    ${source === 'worktime' ? back + original : original + back}
                </div>`);
            }
        }

        if (document.getElementById('hist-filter-line')) this.refreshRecordLineFilters();
        
        const { filtered, filterSteps, period, machineId, lineVal, type, query, partsOnly, photosOnly, guideOnly } = this.getFilteredHistoryContext(searchQuery);
        this._historyRenderedQuery = query;
        this.updateViewSubtitle('view-history', period);
        const recurrenceFrequencyByHistoryId = this.getHistoryRecurrenceFrequencyMap();
        const exportButton = document.getElementById('history-export-csv');
        if (exportButton) { exportButton.textContent = `表示中の${filtered.length}件をCSV出力`; exportButton.disabled = !filtered.length; }

        if (this.historyRecurrenceFrequencyFilter?.ids?.length && activeFiltersArea) {
            const idSet = new Set(this.historyRecurrenceFrequencyFilter.ids.map(String));
            const groupRows = (store.activeData.history || []).filter(h => idSet.has(String(h.id)) && !h.isManualGuide);
            const dates = groupRows.map(h => h.date).filter(Boolean).sort();
            const totals = this.getHistoryCostSummary(groupRows);
            const isSingleHistoryFilter = this.historyRecurrenceFrequencyFilter.kind === 'single';
            const label = this.historyRecurrenceFrequencyFilter.label || (isSingleHistoryFilter ? '選択した履歴' : '同じグループ');
            activeFiltersArea.innerHTML = `
                <div class="history-recurrence-filter-banner">
                    <div>
                        <span><i class="fa-solid ${isSingleHistoryFilter ? 'fa-clock-rotate-left' : 'fa-repeat'}"></i> ${isSingleHistoryFilter ? '該当履歴を表示中' : '再発グループで絞り込み中'}</span>
                        <b>${this.escapeHtml(label)}</b>
                    </div>
                    <div class="history-recurrence-filter-stats">
                        <span>${groupRows.length}件</span>
                        ${!totals.missingTimes || totals.missingTimes < groupRows.length ? `<span>${totals.missingTimes ? '判明分 ' : ''}${this.escapeHtml(this.formatMinutesAsHours(totals.minutes))}</span>` : ''}
                        ${totals.missingTimes ? `<span>作業時間未入力 ${totals.missingTimes}件</span>` : ''}
                        <span>${this.escapeHtml(this.formatKnownCost(totals.total, totals.missingTimes || totals.missingPrices))}</span>
                        ${totals.estimates ? `<span>人数未確定・概算 ${totals.estimates}件</span>` : ''}
                        ${totals.missingPrices ? `<span>部品単価未設定 ${totals.missingPrices}件</span>` : ''}
                        ${dates.length ? `<span>${this.escapeHtml(dates[0])} - ${this.escapeHtml(dates[dates.length - 1])}</span>` : ''}
                    </div>
                    <button class="secondary-btn" onclick="app.historyRecurrenceFrequencyFilter=null; app.renderHistory('')" type="button">解除</button>
                </div>
            `;
        }

        for (const id of Array.from(this.selectedHistoryIds)) {
            if (!(store.activeData.history || []).some(h => String(h.id) === id && !h.isManualGuide)) {
                this.selectedHistoryIds.delete(id);
            }
        }

        const totals = this.getHistoryCostSummary(filtered);
        this.renderHistoryFilterSummary(filtered, { period, machineId, lineVal, type, query, partsOnly, photosOnly, guideOnly, machineCategory: this.machineCategoryFilter, missingDetail: this.historyMissingDetailFilter, recurrenceFrequency: this.historyRecurrenceFrequencyFilter }, totals);
        const visibleCostTotalEl = document.getElementById('history-visible-cost-total');
        if (visibleCostTotalEl) {
            const incomplete = totals.missingTimes || totals.missingPrices;
            visibleCostTotalEl.textContent = this.formatKnownCost(totals.total, incomplete, true);
            visibleCostTotalEl.classList.toggle('has-labor-estimate', !!totals.estimates);
            const fullCostLabel = [`表示中 ${filtered.length}件 / 合計 ${this.formatKnownCost(totals.total, incomplete)}`,
                totals.estimates && `人数未確定・概算 ${totals.estimates}件（作業者未入力のため1人として計算）`,
                totals.missingTimes && `作業時間未入力 ${totals.missingTimes}件`,
                totals.missingPrices && `部品単価未設定 ${totals.missingPrices}件`].filter(Boolean).join(' / ');
            visibleCostTotalEl.title = fullCostLabel;
            visibleCostTotalEl.setAttribute('aria-label', fullCostLabel);
        }

        body.innerHTML = '';
        if (filtered.length === 0) {
            this.visibleHistoryIds = [];
            body.innerHTML = this.renderHistoryEmptyReason(filterSteps);
            this.updateHistoryBulkBar();
            return;
        }

        const historyDateCounts = filtered.reduce((map, item) => {
            const key = item.date || '';
            map[key] = (map[key] || 0) + 1;
            return map;
        }, {});
        const collapsedDates = this.collapsedHistoryDates || new Set();
        const taskOwners = this.getScheduledTaskOwners();
        const latestGuides = this.getCurrentHistoryGuideIndex(taskOwners);
        const seenDates = new Set();
        const displayRows = filtered.filter(item => {
            const key = item.date || '';
            const first = !seenDates.has(key);
            seenDates.add(key);
            return first || !collapsedDates.has(key);
        });
        this.visibleHistoryIds = displayRows.map(h => String(h.id));

        displayRows.forEach((h, index) => {
            const machine = this.getHistoryMachine(h, undefined, taskOwners);
            const tr = document.createElement('tr');
            tr.dataset.historyId = String(h.id);
            const isSameDateAsPrevious = index > 0 && displayRows[index - 1]?.date === h.date;
            const isDateGroupStart = index === 0 || !isSameDateAsPrevious;
            if (index > 0 && !isSameDateAsPrevious) tr.classList.add('history-date-group-start');
            if (this.pendingHistoryHighlightId && String(h.id) === String(this.pendingHistoryHighlightId)) {
                tr.classList.add('history-row-focus-highlight');
            }
            
            let rowBg = '#ffffff';
            const typeInfo = this.getHistoryTypeInfo(h);
            let badgeClass = typeInfo.key === 'singleMaintenance' ? 'badge-single-maintenance' : (typeInfo.key === 'periodic' ? 'badge-periodic' : 'badge-sudden');
            let badgeText = typeInfo.label;
            let titleColor = typeInfo.color;
            
            if (typeInfo.key === 'dokatei') {
                rowBg = typePalette.dokateiBg;
                badgeClass = 'badge-dokatei';
                badgeText = 'ドカ停';
                titleColor = 'var(--danger)';
            } else if (typeInfo.key === 'singleMaintenance') {
                rowBg = typePalette.singleBg;
                titleColor = typePalette.singleTitle;
            } else if (this.isPlannedHistory(h)) {
                rowBg = typePalette.periodicBg;
                titleColor = typePalette.periodicTitle;
            } else if (typeInfo.key === 'nonProductionStop') {
                rowBg = typePalette.nonProductionBg;
                badgeClass = 'badge-sudden';
            } else {
                rowBg = typePalette.suddenBg;
                titleColor = typePalette.suddenTitle;
            }
            tr.style.backgroundColor = rowBg;

            const guideSource = this.getHistoryGuideSource(h, latestGuides, taskOwners);
            const guideBtnClass = guideSource ? (h.isDokatei ? 'guide-dokatei' : (this.isPlannedHistory(h) ? 'guide-periodic' : 'guide-sudden')) : 'guide-none';
            
            const normMName = MaintenanceApp.toFullWidthUpper(machine ? machine.name : '不明');
            const normMModel = MaintenanceApp.toHalfWidthLower(machine ? machine.model : '');
            const isBlankModel = MaintenanceApp.isModelBlank(normMModel);
            const replacedParts = h.replacedParts || [];
            const workers = this.splitWorkerText(h.workers);
            const partsTitle = replacedParts.length
                ? replacedParts.map(p => `${p.stockCondition === 'used' ? '【中古】' : ''}${p.name || '部品名なし'}${p.model ? ` [${p.model}]` : ''} ${p.count ?? p.qty ?? 0}${this.formatHistoryPartUnit(p.unit)}`).join(' / ')
                : '';
            const pricedParts = this.getHistoryPartCostItems(h);
            const cost = this.calculateHistoryCost(h, pricedParts);
            const missingPartPrices = this.getHistoryMissingPartPrices(h, pricedParts);
            const laborLabel = cost.unknownTime ? '未確定' : this.formatCurrency(cost.labor);
            const partsLabel = this.formatKnownCost(cost.parts, cost.missingPriceCount);
            const matchLabels = this.getHistorySearchMatchLabels(h, machine, query);
            const isTroubleHistory = !this.isPlannedHistory(h);
            const causeText = String(h.cause || '').trim();
            const notesText = String(h.notes || '').trim();
            const recurrenceFrequency = recurrenceFrequencyByHistoryId.get(String(h.id));
            const isDateCollapsed = collapsedDates.has(h.date || '');
            const historyAttachments = (h.photos || []).map(photo => {
                if (photo?.source === 'photoManagerVideo' && photo?.videoId) {
                    const video = this.getPhotoManagerVideo?.(photo.videoId);
                    return {
                        type: 'video',
                        id: photo.videoId,
                        name: video?.name || photo.name || video?.fileName || '動画',
                        thumbnailUrl: video?.thumbnailUrl || photo.thumbnailUrl || '',
                        missing: !video
                    };
                }
                const src = this.getHistoryPhotoSrc?.(photo) || '';
                return src ? { type: 'image', src } : null;
            }).filter(Boolean);

            tr.innerHTML = `
                <td style="text-align:center;">
                    <input type="checkbox" class="history-row-select" ${this.selectedHistoryIds.has(String(h.id)) ? 'checked' : ''} onchange="app.toggleHistorySelection('${this.escapeJs(h.id)}', this.checked)" aria-label="履歴を選択">
                </td>
                <td style="font-weight:700">${this.renderHistoryDateCell(h.date, isSameDateAsPrevious, isDateGroupStart, historyDateCounts[h.date] || 1, isDateCollapsed)}</td>
                <td style="font-size:0.85rem">
                    <div style="display:flex; gap:10px; align-items:center;">
                        <div class="img-box history-machine-thumb" style="width:36px; height:36px; border-radius:0; border:1px solid #dbe3ef; flex-shrink:0; background:#ffffff;">
                            ${machine?.photo ? `<img src="${machine.photo}" style="object-fit:contain; border-radius:0;">` : (machine ? `<button type="button" class="machine-photo-placeholder small" onclick="app.openMachinePhotoChoice('${this.escapeJs(machine.id)}', event)" title="画像を選択"><i class="fa-solid fa-industry"></i></button>` : '<i class="fa-solid fa-industry" style="font-size:0.8rem; color:#cbd5e1;"></i>')}
                        </div>
                        <div style="flex:1; min-width:0;">
                            <div style="display:flex; gap:4px; align-items:center; margin-bottom:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                                ${this.getLineBadge(h.lineNo || machine?.lineNo)}
                                ${ (h.machineCategory || machine?.category) ? `<span style="font-size:0.65rem; color:var(--text-light); font-weight:800;"><i class="fa-solid fa-tag"></i> ${h.machineCategory || machine.category}</span>` : ''}
                            </div>
                            <div style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; width:100%; font-weight:700;" title="${normMName}">
                                <button type="button" class="history-inline-action history-machine-name-filter ${machine && document.getElementById('hist-filter-machine')?.value === String(machine.id) ? 'active' : ''}" onclick="app.toggleMachineFilter('${this.escapeJs(machine?.id ?? '')}', event)" title="この機械名で抽出">
                                    ${this.highlightText(normMName, query)}
                                    ${machine && document.getElementById('hist-filter-machine')?.value === String(machine.id) ? ' <i class="fa-solid fa-filter" style="font-size:0.6rem"></i>' : ''}
                                </button>
                            </div>
                            <div style="display:flex; align-items:center; gap:6px; min-width:0;">
                                <button type="button" class="history-inline-action history-model-label ${isBlankModel ? 'blank' : ''}" onclick="app.toggleModelFilter('${this.escapeJs(normMModel)}', event)" title="この型式で抽出">
                                    [${this.highlightText(normMModel, query)}]
                                    ${this.modelFilter === normMModel ? ' <i class="fa-solid fa-filter" style="font-size:0.6rem"></i>' : ''}
                                </button>
                                ${machine ? `
                                    <button type="button" class="history-machine-edit-btn" onclick="event.stopPropagation(); app.openMachineModal('${this.escapeJs(machine.id)}')" title="この機械の編集画面を開く" aria-label="機械編集">
                                        <i class="fa-solid fa-pen-to-square"></i>
                                    </button>
                                ` : ''}
                            </div>
                        </div>
                    </div>
                </td>
                <td class="history-content-cell" onclick="app.openHistoryEditForm('${this.escapeJs(h.id)}')" title="クリックして編集">
                    <div style="display:flex; justify-content:space-between; align-items:baseline; gap:8px;">
                        <div style="font-weight:900; color:${titleColor}; flex:1; display:flex; align-items:center; min-width:0; gap:6px;">
                            <button type="button" class="history-inline-action history-main-content ${this.historyTitleOutlineEnabled ? `history-main-content-outline outline-${this.historyTitleOutlineWeight}` : ''}" style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;" title="${this.escapeHtml(this.getHistoryDisplayText(h))}" onclick="event.stopPropagation(); app.openHistoryEditForm('${this.escapeJs(h.id)}', 'symptom')">${this.highlightText(this.getHistoryDisplayText(h), query)}</button>
                            ${this.renderHistoryFoldableBadges(h, recurrenceFrequency, cost)}
                        </div>
                        <div style="font-size:0.85rem; color:var(--text-light); font-weight:700; white-space:nowrap; display:flex; gap:4px; align-items:center; flex-shrink:0;">
                            <i class="fa-solid fa-user-gear" style="font-size:0.75rem; opacity:0.8;"></i> 
                            ${workers.map(w => {
                                const colors = this.getWorkerColors(w);
                                return `<button type="button" class="history-inline-action worker-badge" style="padding:2px 6px; border-radius:4px; background-color:${colors.bg}; color:${colors.text}; border:1px solid ${colors.border}; font-size:0.75rem; ${this.workerFilter === w ? 'outline:2px solid var(--primary);' : ''}" onclick="app.toggleWorkerFilter('${this.escapeJs(w)}', event)">${this.escapeHtml(w)}</button>`;
                            }).join('') || '-'}
                            ${this.workerFilter && workers.includes(this.workerFilter) ? ' <i class="fa-solid fa-filter" style="font-size:0.75rem; color:var(--primary)"></i>' : ''}
                        </div>
                    </div>
                    <div class="history-detail-lines">
                        ${causeText
                            ? `<div class="history-row-detail-text history-cause-detail has-value"><button type="button" class="history-inline-action history-row-detail-hit" data-detail-full="${this.escapeHtml(`原因: ${causeText}`)}" title="クリックで原因を表示" onclick="app.showHistoryDetailPopover(this, '${this.escapeJs(h.id)}', 'cause', event)"><span class="history-row-detail-label">原因</span><span class="history-row-detail-value">${this.highlightText(causeText, query)}</span></button></div>`
                            : (isTroubleHistory ? `<div class="history-row-detail-text history-cause-detail is-missing"><button type="button" class="history-inline-action history-row-detail-hit" data-detail-full="原因未入力" title="クリックで原因未入力だけ表示" onclick="app.setHistoryMissingDetailFilter('cause', event)"><span class="history-row-detail-label">原因</span><span class="history-row-detail-value">未入力</span></button></div>` : '')
                        }
                        ${notesText
                            ? `<div class="history-row-detail-text history-action-detail has-value"><button type="button" class="history-inline-action history-row-detail-hit" data-detail-full="${this.escapeHtml(`処置: ${notesText}`)}" title="クリックで処置を表示" onclick="app.showHistoryDetailPopover(this, '${this.escapeJs(h.id)}', 'notes', event)"><span class="history-row-detail-label">処置</span><span class="history-row-detail-value">${this.highlightText(notesText, query)}</span></button></div>`
                            : (isTroubleHistory ? `<div class="history-row-detail-text history-action-detail is-missing"><button type="button" class="history-inline-action history-row-detail-hit" data-detail-full="処置未入力" title="クリックで処置未入力だけ表示" onclick="app.setHistoryMissingDetailFilter('notes', event)"><span class="history-row-detail-label">処置</span><span class="history-row-detail-value">未入力</span></button></div>` : '')
                        }
                    </div>
                    ${matchLabels.length ? `
                        <div class="history-match-labels" title="検索語が一致した項目">
                            ${matchLabels.map(label => `<span>${this.escapeHtml(label)}</span>`).join('')}
                        </div>
                    ` : ''}
                </td>
                <td>
                    ${historyAttachments.length > 0 ? `
                        <div style="display:flex; flex-wrap:wrap; gap:4px; max-width:64px;">
                            ${historyAttachments.slice(0, 2).map(item => item.type === 'video' ? `
                                <button type="button" class="registered-video-history-thumb ${item.missing ? 'video-source-unavailable' : ''}" onclick="event.stopPropagation(); app.openRegisteredVideoAttachment('${this.escapeJs(item.id)}')" title="${this.escapeHtml(item.missing ? '登録元の動画が見つかりません' : item.name)}">
                                    ${item.thumbnailUrl ? `<img src="${this.escapeHtml(item.thumbnailUrl)}" alt="" data-video-thumbnail-id="${this.escapeHtml(item.id)}">` : `<i class="fa-solid ${item.missing ? 'fa-triangle-exclamation' : 'fa-play'}"></i>`}
                                </button>
                            ` : `
                                <div class="img-box history-attachment-thumb" style="width:30px; height:30px; border-radius:0; border:1px solid #dbe3ef; box-shadow:none; flex-shrink:0; background:#ffffff;">
                                    <img src="${item.src}" alt="添付画像" style="object-fit:contain; width:100%; height:100%; border-radius:0;">
                                </div>
                            `).join('')}
                            ${historyAttachments.length > 2 ? `<div style="font-size:0.6rem; color:var(--text-light); width:100%; text-align:center;">+${historyAttachments.length-2}</div>` : ''}
                        </div>
                    ` : '<span style="color:var(--text-light); font-size:0.75rem;">-</span>'}
                </td>
                <td style="text-align: center;"><button type="button" class="history-inline-action badge ${badgeClass}" style="padding:4px 6px; font-size:0.65rem; min-width:40px; ${h.isNonProductionStop ? 'background:#fef3c7; color:#92400e; border:1px solid #fcd34d;' : ''}" onclick="app.toggleTypeFilter('${typeInfo.key}', event)" title="この区分で抽出">${badgeText}</button></td>
                <td>
                    <div class="history-metric-cell time">
                        ${this.renderHistoryWorkTimeCell(h)}
                    </div>
                </td>
                <td>
                    <div class="history-metric-cell cost" title="人件費: ${this.escapeHtml(laborLabel)}（${cost.laborRate.toLocaleString()} 円／人時${cost.laborEstimated ? '・作業者未入力のため1人で概算' : ''}） / 部品代: ${this.escapeHtml(partsLabel)}">
                        <b>${this.escapeHtml(this.formatKnownCost(cost.total, cost.unknownTime || cost.missingPriceCount))}</b>
                        <small>人 ${this.escapeHtml(laborLabel)}</small>
                        ${cost.laborEstimated ? '<small class="labor-estimate">人数未確定<wbr>・概算</small>' : ''}
                        <small>部 ${this.escapeHtml(partsLabel)}</small>
                    </div>
                </td>
                <td class="history-parts-cell">
                    ${replacedParts.length ? `
                        <button type="button" class="history-parts-btn ${missingPartPrices.length ? 'missing-price' : ''}" onclick="${missingPartPrices.length ? `app.openMissingPartPriceMaster('${this.escapeJs(missingPartPrices[0].name)}', '${this.escapeJs(missingPartPrices[0].model)}', event)` : `app.openHistoryPartsDetail('${this.escapeJs(h.id)}')`}" title="${this.escapeHtml(missingPartPrices.length ? `単価未設定: ${missingPartPrices.map(p => p.label).join(' / ')}` : partsTitle)}" aria-label="交換部品の詳細を表示">
                            <i class="fa-solid fa-box-open"></i>
                            <span>${replacedParts.length}</span>
                            ${missingPartPrices.length ? '<i class="fa-solid fa-triangle-exclamation history-parts-price-alert"></i>' : ''}
                        </button>
                    ` : '<span style="color:var(--text-light); font-size:0.75rem;">-</span>'}
                </td>
                <td style="vertical-align: top;">
                    <div style="display:flex; flex-direction:column; gap:6px; align-items:center;">
                        ${(() => {
                            const isRef = guideSource && guideSource !== h;
                            if (guideSource) {
                                const target = h.guide && isRef ? guideSource.id : h.id;
                                return `
                                <button class="secondary-btn history-guide-icon-btn ${guideBtnClass}" style="${isRef ? 'opacity:0.8; border-style:dashed;' : ''}" onclick="app.openGuideModal('${this.escapeHtml(this.escapeJs(target))}')" title="手順を開く" aria-label="手順を開く">
                                    <i class="fa-solid fa-file-invoice"></i>
                                </button>`;
                            } else if (h.guide) {
                                return '<small>手順書はアーカイブ済み</small>';
                            } else {
                                return `
                                <button class="secondary-btn history-guide-icon-btn guide-none" onclick="app.openGuideModal('${h.id}')" title="手順を作成" aria-label="手順を作成">
                                    <i class="fa-solid fa-file-invoice"></i>
                                </button>`;
                            }
                        })()}
                        <button class="icon-btn" onclick="app.openHistoryEditForm('${h.id}')" style="width:100%; padding:4px; font-size:0.7rem; display:flex; justify-content:center; border:1px solid transparent; background:var(--background-alt); border-radius:4px;"><i class="fa-solid fa-pen-to-square"></i></button>
                    </div>
                </td>
            `;
            body.appendChild(tr);
        });
        if (this.pendingHistoryHighlightId) {
            const highlightId = String(this.pendingHistoryHighlightId);
            setTimeout(() => {
                const target = Array.from(document.querySelectorAll('tr[data-history-id]'))
                    .find(row => row.dataset.historyId === highlightId);
                target?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
            }, 80);
            setTimeout(() => {
                document.querySelectorAll('.history-row-focus-highlight').forEach(row => row.classList.remove('history-row-focus-highlight'));
                if (String(this.pendingHistoryHighlightId) === highlightId) this.pendingHistoryHighlightId = null;
            }, 3200);
        }
        this.updateHistoryBulkBar();
    }

    renderHistoryEmptyReason(filterSteps = []) {
        const firstZeroIndex = filterSteps.findIndex(step => step.count === 0);
        const firstZero = firstZeroIndex >= 0 ? filterSteps[firstZeroIndex] : null;
        const previous = firstZeroIndex > 0 ? filterSteps[firstZeroIndex - 1] : null;
        const remaining = filterSteps.filter(step => step.count > 0).slice(-3).reverse();
        const reason = firstZeroIndex === 0
            ? 'メンテナンス履歴はまだ登録されていません'
            : firstZero
            ? `${firstZero.label} で一致する履歴が0件になりました`
            : '現在の条件に一致する履歴がありません';
        const hint = previous
            ? `${previous.label} までは ${previous.count}件 あります`
            : 'カレンダーの「+登録」から記録すると、ここに一覧で表示されます';
        return `
            <tr>
                <td colspan="10" class="history-empty-cell">
                    <div class="history-empty-reason">
                        <div class="history-empty-icon"><i class="fa-solid fa-magnifying-glass-chart"></i></div>
                        <div class="history-empty-body">
                            <h4>履歴が見つかりません</h4>
                            <p>${this.escapeHtml(reason)}</p>
                            <div class="history-empty-hint"><i class="fa-solid fa-circle-info"></i> ${this.escapeHtml(hint)}</div>
                            ${remaining.length ? `
                                <div class="history-empty-steps">
                                    ${remaining.map(step => `<span>${this.escapeHtml(step.label)} <b>${step.count}件</b></span>`).join('')}
                                </div>
                            ` : ''}
                        </div>
                    </div>
                </td>
            </tr>
        `;
    }

    getHistoryGuideKey(h, owners) {
        const id = this.getHistoryMachineId(h, owners);
        return id ? JSON.stringify([id, this.getHistoryDisplayText(h)]) : null;
    }

    getCurrentHistoryGuideIndex(owners = this.getScheduledTaskOwners()) {
        const latest = new Map();
        for (const h of store.activeData.history || []) {
            if (!h.guide || store.isGuideArchived(h.id)) continue;
            const key = this.getHistoryGuideKey(h, owners);
            if (key === null) continue;
            const updated = Date.parse(h.guide.updatedAt) || Date.parse(h.date) || 0;
            const previous = latest.get(key);
            const version = this.getGuideVersionNumber(h.guide);
            if (!previous || updated > previous.updated || (updated === previous.updated && version >= previous.version)) {
                latest.set(key, { record: h, updated, version });
            }
        }
        return latest;
    }

    getHistoryGuideSource(h, latest, owners) {
        if (h.guide && !store.isGuideArchived(h.id)) return h;
        const key = this.getHistoryGuideKey(h, owners);
        return key === null ? null : (latest || this.getCurrentHistoryGuideIndex(owners)).get(key)?.record || null;
    }

    hasHistoryGuide(h, latest, owners) {
        return !!this.getHistoryGuideSource(h, latest, owners);
    }

    renderHistoryFilterSummary(filtered, filters, totals = this.getHistoryCostSummary(filtered)) {
        const area = document.getElementById('hist-filter-summary');
        if (!area) return;
        const typePalette = this.getHistoryTypePalette();
        const machine = filters.machineId ? this.getHistoryFilterMachines().find(m => String(m.id) === String(filters.machineId)) : null;
        const typeLabels = {
            periodic: '定期のみ',
            plannedBundle: '定期・単発メンテ',
            singleMaintenance: '単発メンテのみ',
            suddenBundle: '突発+ドカ停+非生産停止',
            sudden: '突発のみ',
            nonProductionStop: '非生産停止のみ',
            dokatei: 'ドカ停のみ'
        };
        const periodSelect = document.getElementById('hist-filter-period');
        const commonBadge = this.getCommonFilterBadgeHtml?.('history') || '';
        const chips = [];
        if (filters.period && filters.period !== 'all') chips.push(periodSelect?.selectedOptions?.[0]?.textContent || filters.period);
        if (machine) chips.push(`機械: ${machine.name || '名称なし'}`);
        if (filters.lineVal && filters.lineVal !== 'all') chips.push(`ライン: ${this.getLineLabel(filters.lineVal)}`);
        if (filters.type) chips.push(typeLabels[filters.type] || filters.type);
        if (this.modelFilter) chips.push(`型式: ${this.modelFilter}`);
        if (this.workerFilter) chips.push(`作業者: ${this.workerFilter}`);
        if (filters.machineCategory) chips.push(`装置区分: ${filters.machineCategory}`);
        if (filters.partsOnly) chips.push('部品有');
        if (filters.photosOnly) chips.push('添付有');
        if (filters.guideOnly) chips.push('手順有');
        if (filters.query) chips.push(`検索: ${filters.query}`);
        if (filters.missingDetail === 'cause') chips.push('原因未入力');
        if (filters.missingDetail === 'notes') chips.push('処置未入力');
        if (filters.recurrenceFrequency?.ids?.length) chips.push(`再発グループ: ${filters.recurrenceFrequency.label || '同じグループ'}`);
        chips.push(this.getHistorySortLabel());

        const { minutes: totalMinutes, missingTimes } = totals;
        const measured = filtered.length - missingTimes;
        const average = measured ? this.formatMinutesAsHours(Math.round(totalMinutes / measured * 10) / 10) : '—';
        const troubleHistories = filtered.filter(h => this.isTroubleHistoryForDetail(h));
        const causeFilled = troubleHistories.filter(h => String(h.cause || '').trim()).length;
        const notesFilled = troubleHistories.filter(h => String(h.notes || '').trim()).length;
        const rate = (value) => troubleHistories.length ? Math.round((value / troubleHistories.length) * 100) : null;
        const causeRate = rate(causeFilled);
        const notesRate = rate(notesFilled);
        area.innerHTML = `
            <div class="history-filter-summary">
                <div class="history-filter-chips">
                    ${commonBadge}
                    ${chips.length ? chips.map(chip => `<span>${this.escapeHtml(chip)}</span>`).join('') : '<span>絞り込みなし</span>'}
                    <button type="button" class="history-inline-action history-row-color-legend periodic ${filters.type === 'periodic' ? 'active' : ''}" onclick="app.toggleTypeFilter('periodic', event)" title="定期で抽出"><i style="background:${typePalette.periodicBg}"></i> 定期</button>
                    <button type="button" class="history-inline-action history-row-color-legend single-maintenance ${filters.type === 'singleMaintenance' ? 'active' : ''}" onclick="app.toggleTypeFilter('singleMaintenance', event)" title="単発メンテで抽出"><i style="background:${typePalette.singleBg}"></i> 単発メンテ</button>
                    <button type="button" class="history-inline-action history-row-color-legend sudden ${filters.type === 'sudden' ? 'active' : ''}" onclick="app.toggleTypeFilter('sudden', event)" title="突発で抽出"><i style="background:${typePalette.suddenBg}"></i> 突発</button>
                    <button type="button" class="history-inline-action history-row-color-legend non-production ${filters.type === 'nonProductionStop' ? 'active' : ''}" onclick="app.toggleTypeFilter('nonProductionStop', event)" title="非生産停止で抽出"><i style="background:${typePalette.nonProductionBg}"></i> 非生産停止</button>
                    <button type="button" class="history-inline-action history-row-color-legend dokatei ${filters.type === 'dokatei' ? 'active' : ''}" onclick="app.toggleTypeFilter('dokatei', event)" title="ドカ停で抽出"><i style="background:${typePalette.dokateiBg}"></i> ドカ停</button>
                    <span class="history-guide-legend has-guide"><i class="fa-solid fa-file-invoice"></i> 手順有</span>
                    <span class="history-guide-legend no-guide"><i class="fa-solid fa-file-invoice"></i> 手順無</span>
                    <span class="history-guide-legend ref-guide"><i class="fa-solid fa-file-invoice"></i> 関連手順</span>
                </div>
                <div class="history-quality-rate-strip">
                    <button type="button" class="history-quality-rate-card ${causeRate === null ? 'empty' : causeRate < 100 ? 'has-gap' : 'complete'}" onclick="app.setHistoryMissingDetailFilter('cause', event)" title="原因未入力だけ表示">
                        <span><i class="fa-solid fa-magnifying-glass-chart"></i> 原因入力率</span>
                        <b>${causeRate === null ? '—' : causeRate + '%'}</b>
                        <small>${troubleHistories.length ? `${causeFilled}/${troubleHistories.length}件` : '対象なし'}</small>
                    </button>
                    <button type="button" class="history-quality-rate-card ${notesRate === null ? 'empty' : notesRate < 100 ? 'has-gap' : 'complete'}" onclick="app.setHistoryMissingDetailFilter('notes', event)" title="処置未入力だけ表示">
                        <span><i class="fa-solid fa-screwdriver-wrench"></i> 処置入力率</span>
                        <b>${notesRate === null ? '—' : notesRate + '%'}</b>
                        <small>${troubleHistories.length ? `${notesFilled}/${troubleHistories.length}件` : '対象なし'}</small>
                    </button>
                </div>
                <div class="history-worktime-summary">
                    <b>${filtered.length}</b>件
                    <b>${missingTimes && !measured ? '—' : (missingTimes ? '判明分 ' : '') + this.escapeHtml(this.formatMinutesAsHours(totalMinutes))}</b>合計
                    <b>${this.escapeHtml(average)}</b>平均
                    ${missingTimes ? `<span>未入力 ${missingTimes}件</span>` : ''}
                </div>
            </div>
        `;
    }

    countRecentRecurrences(histories) {
        const today = this.parseTaskScheduleDate(this.getLocalDateString());
        const firstDay = today - 89 * 86400000;
        return histories.filter(record => {
            const day = this.parseTaskScheduleDate(record.date);
            return day !== null && day >= firstDay && day <= today;
        }).length;
    }

    getHistoryRecurrenceFrequencyMap() {
        const map = new Map();
        const groups = this.collectRecurrenceGroupSummaries?.() || [];
        groups.forEach(group => {
            if (!group || !Array.isArray(group.histories)) return;
            group.histories.forEach(history => {
                if (history?.id) map.set(String(history.id), group);
            });
        });
        const fallbackGroups = new Map();
        const excluded = this.getRecurrenceExcludedIds?.();
        (store.activeData.history || []).forEach(history => {
            if (!history?.id || history.isManualGuide || excluded?.has(String(history.id))) return;
            if (map.get(String(history.id))?.hasExplicitLinks) return;
            if (!this.getHistoryDisplayText(history) || (!this.isTroubleHistoryForDetail(history) && !history.recurrenceGroup)) return;
            const key = this.getHistoryFrequencyGroupKey(history);
            if (!fallbackGroups.has(key)) fallbackGroups.set(key, []);
            fallbackGroups.get(key).push(history);
        });
        fallbackGroups.forEach(histories => {
            const sorted = histories.slice().sort((a, b) => (a.date || '').localeCompare(b.date || ''));
            const firstDate = sorted[0]?.date || '';
            const latestDate = sorted[sorted.length - 1]?.date || '';
            const firstMs = firstDate ? new Date(firstDate).getTime() : NaN;
            const latestMs = latestDate ? new Date(latestDate).getTime() : NaN;
            const spanDays = Number.isFinite(firstMs) && Number.isFinite(latestMs) ? Math.max(0, Math.round((latestMs - firstMs) / 86400000)) : 0;
            const avgIntervalDays = histories.length >= 2 ? Math.max(1, Math.round(spanDays / (histories.length - 1))) : null;
            const monthlyRate = spanDays > 0 ? (histories.length / Math.max(1, spanDays / 30)) : histories.length;
            const summary = {
                count: histories.length,
                firstDate,
                latestDate,
                avgIntervalDays,
                recent90Count: this.countRecentRecurrences(histories),
                monthlyRate,
                frequencyLabel: histories.length >= 2 ? `約${avgIntervalDays}日に1回` : '単発',
                histories
            };
            histories.forEach(history => {
                const current = map.get(String(history.id));
                if (!current || summary.count > current.count) map.set(String(history.id), summary);
            });
        });
        return map;
    }

    normalizeHistoryFrequencyText(value = '') {
        return MaintenanceStore.toHalfWidthLower(value)
            .replace(/dansen/g, '断線')
            .replace(/koukan/g, '交換')
            .replace(/ore/g, '折れ')
            .replace(/ijou/g, '異常')
            .replace(/ion/g, '異音')
            .replace(/sensor/g, 'センサー')
            .replace(/[［\[][^］\]]*[］\]]/g, '')
            .replace(/\s+/g, '');
    }

    getHistoryFrequencyGroupKey(history) {
        const title = this.normalizeHistoryFrequencyText(this.getHistoryDisplayText(history));
        const detail = this.normalizeHistoryFrequencyText(`${history.errorContent || ''}${history.cause || ''}${history.notes || ''}`);
        const combined = `${title}${detail}`;
        const failureWords = ['過負荷停止', '断線', '異音', '警告', '停止', '破損', '漏れ', '詰まり', '折れ', '交換'];
        const failure = failureWords.find(word => combined.includes(word)) || '';
        let core = title || combined;
        failureWords.forEach(word => { core = core.replaceAll(word, ''); });
        core = core
            .replace(/駆動部|従動部|本体|部品|同部|原因|処置/g, '')
            .replace(/[0-9０-９]+号?ライン/g, '')
            .replace(/[^\wぁ-んァ-ン一-龥ー#]/g, '')
            .slice(0, 32);
        return `${history.machineId || ''}::${core || title || combined.slice(0, 32) || 'unknown'}::${failure || 'trouble'}`;
    }

    renderHistoryRecurrenceFrequencyChip(group) {
        if (!group) return '';
        const ids = (group.histories || []).map(history => String(history.id || '')).filter(Boolean);
        const payload = encodeURIComponent(JSON.stringify(ids));
        const label = group.count >= 2 ? `${group.frequencyLabel} (${group.count}件)` : '単発';
        const detail = [
            `発生頻度: ${group.frequencyLabel}`,
            `${group.count}件`,
            group.firstDate && group.latestDate ? `${group.firstDate} - ${group.latestDate}` : '',
            `直近90日 ${group.recent90Count || 0}件`,
            Number.isFinite(group.monthlyRate) ? `月換算 ${group.monthlyRate.toFixed(1)}件` : ''
        ].filter(Boolean).join(' / ');
        return `
            <button type="button" class="history-inline-action history-recurrence-frequency-chip ${group.count < 2 ? 'is-single' : ''}" title="${this.escapeHtml(detail)} / クリックで同じグループを表示" onclick="app.setHistoryRecurrenceFrequencyFilter('${this.escapeJs(payload)}', '${this.escapeJs(label)}', event)">
                <i class="fa-solid fa-chart-line"></i>
                <span>${this.escapeHtml(group.frequencyLabel)}</span>
            </button>
        `;
    }

    formatMinutesAsHours(minutes) {
        const value = parseFloat(minutes) || 0;
        const text = value.toLocaleString('ja-JP', { useGrouping: false, maximumSignificantDigits: 15 });
        const [whole, fraction] = text.split('.');
        if (Number(whole) < 60) return `${text}分`;
        const hours = Math.floor(Number(whole) / 60);
        const remaining = Number(whole) % 60;
        const mins = fraction ? `${remaining}.${fraction}` : String(remaining);
        return remaining || fraction ? `${hours}時間${mins}分` : `${hours}時間`;
    }

    formatCompactCurrency(value) {
        const amount = Math.round(parseFloat(value) || 0);
        if (Math.abs(amount) >= 10000) {
            const compact = Math.round((amount / 10000) * 10) / 10;
            return `¥${compact.toLocaleString()}万`;
        }
        return this.formatCurrency(amount);
    }

    getHistoryLaborRate(date) {
        this.refreshDepartmentPreferences?.();
        const schedule = store.activeData?.laborRateSchedule;
        if (!schedule) return this.laborRate ?? 3500;
        const day = date === undefined ? this.getLocalDateString() : String(date || '').slice(0, 10);
        return MaintenanceStore.laborRateOn(schedule, day);
    }

    syncLaborRateInputs(value) {
        // Older installations may still supply a single department-wide rate.
        const legacy = MaintenanceStore.parseLaborRate(value);
        if (legacy != null && legacy !== this.laborRate && !store.activeData?.laborRateSchedule) {
            if (this.writePreference(this.departmentPreferenceKey('maintenance_labor_rate'), legacy)) this.laborRate = legacy;
        }
        const rate = this.getHistoryLaborRate();
        for (const id of ['history-labor-rate', 'analysis-labor-rate']) {
            const output = document.getElementById(id);
            if (output) output.value = String(rate);
        }
        clearTimeout(this._nextLaborRateDay);
        const upcoming = store.activeData?.laborRateSchedule?.changes.at(-1);
        if (upcoming && upcoming.date > this.getLocalDateString()) {
            const now = new Date();
            this._nextLaborRateDay = setTimeout(() => this.syncLaborRateInputs(), new Date(now).setHours(24, 0, 0, 100) - now);
        }
    }

    // Compatibility for existing callers that configure the original flat-rate preference.
    // After the first dated change the ledger schedule always takes precedence.
    updateHistoryLaborRate(value) {
        this.syncLaborRateInputs(value);
        this.renderHistory();
    }

    updateAnalysisLaborRate(value) {
        this.syncLaborRateInputs(value);
        this.renderAnalysis();
    }

    openLaborRateSettings() {
        if (document.getElementById('labor-rate-editor')) return;
        this.refreshDepartmentPreferences();
        const departmentId = store.data.currentDepartmentId, database = store.DB_NAME;
        const old = store.activeData.laborRateSchedule ?? null;
        const expected = JSON.stringify(old);
        const schedule = old || { base: this.laborRate ?? 3500, changes: [] };
        if (!MaintenanceStore.validLaborRateSchedule(schedule)) return this.showToast('単価履歴の日付または金額に問題があります。', 'error');
        const today = this.getLocalDateString();
        const dialog = document.createElement('dialog');
        dialog.id = 'labor-rate-editor';
        dialog.setAttribute('aria-labelledby', 'labor-rate-heading');
        dialog.innerHTML = `
            <form>
                <header><div><h2 id="labor-rate-heading">人件費単価の履歴</h2><p></p></div>
                    <button type="button" class="secondary-btn" data-close>閉じる</button></header>
                <div class="rate-body">
                    <p>作業日に有効な単価を使います。最初の変更より前は従来の単価で計算します。</p>
                    <div class="rate-fields">
                        <label>適用開始日<input name="start" type="date" required autofocus></label>
                        <label>人件費単価（円／人時）<input name="rate" type="number" min="0" max="9007199254740991" step="any" required></label>
                    </div>
                    <p class="rate-impact" role="status"></p>
                    <h3>適用開始日と単価</h3><ul></ul>
                </div>
                <footer><span role="alert"></span><button type="submit" class="primary-btn">単価を登録</button></footer>
            </form>`;
        const form = dialog.querySelector('form');
        const start = form.elements.start, input = form.elements.rate;
        const submit = form.querySelector('[type=submit]'), alert = form.querySelector('[role=alert]');
        const price = rate => rate.toLocaleString('ja-JP', { maximumFractionDigits: 12 }) + ' 円／人時';
        const dept = store.data.departments.find(d => d.id === departmentId);
        const current = document.createElement('span');
        current.textContent = '現在 ' + price(this.getHistoryLaborRate());
        form.querySelector('header p').append(dept?.name || '選択中の部署', '　', current);
        let busy = false;
        const impact = date => {
            const until = schedule.changes.find(c => c.date > date)?.date;
            const count = (store.activeData.history || []).filter(h => !h.isManualGuide && h.date >= date && (!until || h.date < until)).length;
            return { count, text: (until ? date + ' から ' + until + ' の前日まで' : date + ' 以降') + 'の履歴 ' + count + '件が対象です。' };
        };
        const preview = () => {
            alert.textContent = '';
            const date = start.value;
            submit.textContent = schedule.changes.some(c => c.date === date) ? 'この日の単価を訂正' : '単価を登録';
            form.querySelector('.rate-impact').textContent = MaintenanceStore.validOrderDay(date)
                ? impact(date).text : '適用開始日を指定してください。';
        };
        const edit = date => {
            start.value = date;
            input.value = MaintenanceStore.laborRateOn(schedule, date);
            preview();
            if (dialog.open) { input.focus(); input.select(); }
        };
        const save = async (date, rate) => {
            if (busy) return;
            const removing = rate === null;
            const replacing = schedule.changes.some(c => c.date === date);
            const changes = schedule.changes.filter(c => c.date !== date);
            if (!removing) changes.push({ date, rate });
            changes.sort((a,b) => a.date.localeCompare(b.date));
            const next = { base: schedule.base, changes };
            const { count, text } = impact(date);
            if ((removing || replacing || count || date < today) &&
                !window.confirm((removing ? 'この日の設定を削除し、' : '') + price(MaintenanceStore.laborRateOn(next, date))
                    + ' を適用しますか？\n' + text)) return;
            busy = true;
            form.inert = true;
            try {
                await store.saveLaborRateSchedule({ database, departmentId, expected, schedule: next });
            } catch (error) {
                alert.textContent = error.message || '保存できませんでした。入力は残っています。';
                return;
            } finally { busy = false; form.inert = false; }
            dialog.close();
            this.syncLaborRateInputs();
            if (this.currentView === 'history') this.renderHistory(document.getElementById('global-search')?.value || '');
            else if (this.currentView === 'analysis') this.renderAnalysis();
            this.showToast('人件費単価の履歴を更新しました。', 'success');
        };
        const addRow = (date, rate) => {
            const row = document.createElement('li');
            const label = document.createElement('span'), value = document.createElement('b');
            label.textContent = date ? date + (date > today ? '（予定）' : '') : '従来単価';
            value.textContent = price(rate);
            row.append(label, value);
            if (date) {
                for (const [text, action] of [['訂正', () => edit(date)], ['削除', () => save(date, null)]]) {
                    const button = document.createElement('button');
                    button.type = 'button';
                    button.textContent = text;
                    button.setAttribute('aria-label', date + 'の設定を' + text);
                    button.onclick = action;
                    row.append(button);
                }
            }
            form.querySelector('ul').append(row);
        };
        for (const change of [...schedule.changes].reverse()) addRow(change.date, change.rate);
        addRow('', schedule.base);
        start.oninput = preview;
        form.onsubmit = event => {
            event.preventDefault();
            const rate = MaintenanceStore.parseLaborRate(input.value);
            if (rate === null || !MaintenanceStore.validOrderDay(start.value) || !form.reportValidity()) {
                alert.textContent = '適用開始日と0円以上の単価を入力してください。';
                return;
            }
            return save(start.value, rate);
        };
        form.querySelector('[data-close]').onclick = () => { if (!busy) dialog.close(); };
        dialog.oncancel = event => { if (busy) event.preventDefault(); };
        dialog.onclose = () => dialog.remove();
        edit(today);
        document.body.append(dialog);
        dialog.showModal();
    }

    getHistoryPartPrice(part, partIndex) {
        if (part?.stockCondition === 'used') return { price: 0, source: 'used' };
        const direct = MaintenanceStore.confirmedPrice(part?.price);
        if (direct !== null) return { price: direct, source: 'record' };
        const master = store.getPartMaster?.(part?.name || '', part?.model || '', partIndex);
        const price = MaintenanceStore.reportPartPrice(part, master);
        return { price, source: price === null ? 'missing' : 'master' };
    }

    getHistoryPartUsage(original) {
        const part = this.normalizeHistoryPartMeasurement(original);
        const count = Number(part.count ?? part.qty ?? 0);
        return { ...part, count: Number.isFinite(count) && count >= 0 ? count : 0 };
    }

    getPartUsageIdentity(original, cache, partIndex) {
        const sourceKey = JSON.stringify([original.name || '', original.model || '']);
        if (!cache.has(sourceKey)) {
            const master = store.getPartUsageMaster(original.name, original.model, partIndex);
            cache.set(sourceKey, {
                master,
                name: master ? master.name : MaintenanceStore.toFullWidth(original.name || ''),
                model: master ? master.model || '' : MaintenanceStore.toHalfWidthLower(original.model || '')
            });
        }
        return cache.get(sourceKey);
    }

    getHistoryPartCostItem(original, partIndex) {
        const part = this.getHistoryPartUsage(original);
        const resolved = this.getHistoryPartPrice(part, partIndex);
        return { ...part, price: resolved.price, priceSource: resolved.source, cost: part.count * (resolved.price ?? 0) };
    }

    getHistoryPartCostItems(history) {
        return (history?.replacedParts || []).map(original => this.getHistoryPartCostItem(original));
    }

    calculateHistoryPartCost(history, items = this.getHistoryPartCostItems(history)) {
        return items.reduce((sum, part) => sum + part.cost, 0);
    }

    getHistoryMissingPartPrices(history, items = this.getHistoryPartCostItems(history)) {
        return items.map(part => {
            const name = String(part?.name || '').trim();
            if (!name || part.count <= 0 || part.price !== null) return null;
            const model = String(part?.model || '').trim();
            return {
                name,
                model,
                label: `${name}${model ? ` [${model}]` : ''}`
            };
        }).filter(Boolean);
    }

    calculateHistoryCost(history, items = this.getHistoryPartCostItems(history)) {
        const facts = this.getWorkTimeRecordFacts(history);
        const workMinutes = facts.guideOnly ? 0 : facts.minutes;
        // Preserve the existing one-person estimate when no worker has been recorded.
        const workerCount = Math.max(facts.workers.length, 1);
        const laborMinutes = workMinutes * workerCount;
        const laborRate = this.getHistoryLaborRate(history?.date ?? '');
        const labor = (laborMinutes / 60) * laborRate;
        const laborEstimated = workMinutes > 0 && !facts.unknownTime && !facts.workers.length;
        const parts = this.calculateHistoryPartCost(history, items);
        return {
            labor, laborRate, laborEstimated,
            laborMinutes,
            workMinutes,
            unknownTime: facts.unknownTime,
            missingPriceCount: items.filter(part => part.count > 0 && part.price === null).length,
            workerCount,
            parts,
            total: labor + parts
        };
    }

    formatCurrency(value) {
        const amount = Math.round(parseFloat(value) || 0);
        return `¥${amount.toLocaleString()}`;
    }

    getHistoryCostSummary(records) {
        const totals = { total: 0, minutes: 0, missingTimes: 0, missingPrices: 0, estimates: 0 };
        for (const record of records) {
            const cost = this.calculateHistoryCost(record);
            totals.total += cost.total;
            totals.minutes += cost.workMinutes;
            if (cost.unknownTime) totals.missingTimes++;
            if (cost.laborEstimated) totals.estimates++;
            totals.missingPrices += cost.missingPriceCount;
        }
        return totals;
    }

    formatKnownCost(value, incomplete, compact = false) {
        const amount = compact ? this.formatCompactCurrency(value) : this.formatCurrency(value);
        return incomplete ? `判明分 ${amount}` : amount;
    }

    getRelatedHistoryLinksHtml(current) {
        const currentParts = new Set((current.replacedParts || []).map(p => `${p.name || ''}___${p.model || ''}`));
        const currentTitle = MaintenanceStore.toHalfWidthLower(this.getHistoryDisplayText(current));
        const owners = this.getScheduledTaskOwners();
        const machineId = this.getHistoryMachineId(current, owners);
        const related = (store.activeData.history || [])
            .filter(h => h.id !== current.id && !h.isManualGuide)
            .map(h => {
                let score = 0;
                const reasons = [];
                if (machineId && this.getHistoryMachineId(h, owners) === machineId) {
                    score += 3;
                    reasons.push('同じ機械');
                }
                const title = MaintenanceStore.toHalfWidthLower(this.getHistoryDisplayText(h));
                if (currentTitle && title && (title.includes(currentTitle) || currentTitle.includes(title))) {
                    score += 2;
                    reasons.push('似た内容');
                }
                const sharedParts = (h.replacedParts || []).filter(p => currentParts.has(`${p.name || ''}___${p.model || ''}`));
                if (sharedParts.length > 0) {
                    score += 2;
                    reasons.push('同じ部品');
                }
                return { h, score, reasons };
            })
            .filter(item => item.score > 0)
            .sort((a, b) => b.score - a.score || new Date(b.h.date || '') - new Date(a.h.date || ''))
            .slice(0, 5);

        if (related.length === 0) return '';
        return `
            <div class="related-history-panel">
                <div class="related-history-head">
                    <i class="fa-solid fa-link"></i> 関連履歴
                </div>
                <div class="related-history-list">
                    ${related.map(({ h, reasons }) => {
                        const machine = this.getHistoryMachine(h);
                        return `
                            <button type="button" class="related-history-card" onclick="app.openHistoryEditForm('${this.escapeJs(h.id)}')">
                                <span class="related-history-date">${this.escapeHtml(h.date || '日付なし')}</span>
                                <b>${this.escapeHtml(this.getHistoryDisplayText(h))}</b>
                                <small>${this.escapeHtml(machine?.name || '機械不明')} / ${this.escapeHtml(reasons.join('・'))}</small>
                            </button>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }

    formatHistoryPartUnit(unit) {
        if (!unit || unit === 'pcs') return '個';
        return unit;
    }

    openHistoryPartsDetail(historyId) {
        const h = (store.activeData.history || []).find(x => String(x.id) === String(historyId));
        if (!h) return;

        const machine = this.getHistoryMachine(h);
        const parts = h.replacedParts || [];
        this.openModal('history-parts-detail', '交換部品詳細', () => {
            const content = document.getElementById('modal-content');
            content.innerHTML = `
                <div class="history-parts-detail-head">
                    <div>
                        <span>日付</span>
                        <b>${this.escapeHtml(h.date || '-')}</b>
                    </div>
                    <div>
                        <span>機械</span>
                        <b>${this.escapeHtml(machine ? `${machine.name} [${machine.model || '-'}]` : '不明')}</b>
                    </div>
                    <div>
                        <span>内容</span>
                        <b>${this.escapeHtml(this.getHistoryDisplayText(h))}</b>
                    </div>
                </div>
                <div class="history-parts-detail-list">
                    ${parts.map(p => {
                        const count = p.count ?? p.qty ?? 0;
                        const unit = this.formatHistoryPartUnit(p.unit);
                        const price = this.getHistoryPartPrice(p).price;
                        const name = p.name || '';
                        const model = p.model || '';
                        return `
                            <button type="button" class="history-parts-detail-item history-parts-detail-link" onclick="app.closeModal(); app.openPartMasterModal('${this.escapeJs(name)}', '${this.escapeJs(model)}')" title="部品マスターを編集">
                                <div class="history-parts-detail-icon"><i class="fa-solid fa-box"></i></div>
                                <div>
                                    <b>${p.stockCondition === 'used' ? '【中古】' : ''}${this.escapeHtml(p.name || '部品名なし')}</b>
                                    <span>${this.escapeHtml(p.model || '型式なし')}</span>
                                </div>
                                <strong>${this.escapeHtml(String(count))}${this.escapeHtml(unit)}</strong>
                                ${price !== null ? `<em>¥${price.toLocaleString()}</em>` : '<em>単価未設定</em>'}
                                <i class="fa-solid fa-pen-to-square history-parts-edit-cue"></i>
                            </button>
                        `;
                    }).join('') || '<div style="color:var(--text-light); padding:16px;">交換部品はありません</div>'}
                </div>
            `;

            const saveBtn = document.getElementById('modal-save-btn');
            if (saveBtn) saveBtn.style.display = 'none';
        });
    }

    toggleModelFilter(model, event) {
        if (!model) return;
        if (event) event.stopPropagation();
        
        if (this.modelFilter === model) {
            this.modelFilter = null;
        } else {
            this.modelFilter = model;
        }
        this.renderHistory();
    }

    toggleMachineFilter(machineId, event) {
        if (!machineId) return;
        if (event) event.stopPropagation();
        
        const filter = document.getElementById('hist-filter-machine');
        if (!filter) return;

        if (filter.value === machineId) {
            filter.value = '';
        } else {
            filter.value = machineId;
        }
        this.renderHistory();
    }

    toggleLineFilter(lineNo, event) {
        if (!lineNo) return;
        if (event) event.stopPropagation();

        const filter = document.getElementById('hist-filter-line');
        if (!filter) return;

        const target = String(lineNo);
        const hasOption = Array.from(filter.options || []).some(option => option.value === target);
        if (!hasOption) {
            const opt = document.createElement('option');
            opt.value = target;
            opt.textContent = this.getLineLabel(target);
            filter.appendChild(opt);
        }

        filter.value = filter.value === target ? 'all' : target;
        this.historyRecurrenceFrequencyFilter = null;
        this.renderHistory();
    }

    toggleTypeFilter(type, event) {
        if (!type) return;
        if (event) event.stopPropagation();
        
        const filter = document.getElementById('hist-filter-type');
        if (!filter) return;

        if (filter.value === type) {
            filter.value = '';
        } else {
            filter.value = type;
        }
        this.historyRecurrenceFrequencyFilter = null;
        this.renderHistory();
    }

    toggleWorkerFilter(worker, event) {
        if (!worker) return;
        if (event) event.stopPropagation();
        
        if (this.workerFilter === worker) {
            this.workerFilter = null;
        } else {
            this.workerFilter = worker;
        }
        this.renderHistory();
    }

    setHistoryRecurrenceFrequencyFilter(encodedIds = '', label = '同じグループ', event) {
        if (event) event.stopPropagation();
        let ids = [];
        try {
            ids = JSON.parse(decodeURIComponent(encodedIds));
        } catch (error) {
            ids = [];
        }
        ids = Array.isArray(ids) ? ids.map(String).filter(Boolean) : [];
        if (!ids.length) return;

        const globalSearch = document.getElementById('global-search');
        const machineFilter = document.getElementById('hist-filter-machine');
        const lineFilter = document.getElementById('hist-filter-line');
        const typeFilter = document.getElementById('hist-filter-type');
        const periodFilter = document.getElementById('hist-filter-period');
        const partsFilter = document.getElementById('hist-filter-parts');
        const photosFilter = document.getElementById('hist-filter-photos');
        const guideFilter = document.getElementById('hist-filter-guide');

        if (globalSearch) globalSearch.value = '';
        if (machineFilter) machineFilter.value = '';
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
        this.historyRecurrenceFrequencyFilter = { ids, label };
        this.renderHistory('');
    }

    setHistoryDensityMode(mode = 'standard') {
        this.historyDensityMode = ['standard', 'detail', 'compact'].includes(mode) ? mode : 'standard';
        localStorage.setItem('history_density_mode', this.historyDensityMode);
        this.renderHistory();
    }

    toggleHistoryTitlePriorityMode() {
        this.historyTitlePriorityMode = !(this.historyTitlePriorityMode ?? (localStorage.getItem('history_title_priority_mode') === '1'));
        localStorage.setItem('history_title_priority_mode', this.historyTitlePriorityMode ? '1' : '0');
        this.renderHistory();
    }

    toggleHistoryTitleOutline(enabled) {
        this.historyTitleOutlineEnabled = !!enabled;
        localStorage.setItem('history_title_outline_enabled', this.historyTitleOutlineEnabled ? '1' : '0');
        this.renderHistory();
    }

    setHistoryTitleOutlineWeight(weight = 'standard') {
        this.historyTitleOutlineWeight = ['thin', 'standard', 'bold'].includes(weight) ? weight : 'standard';
        localStorage.setItem('history_title_outline_weight', this.historyTitleOutlineWeight);
        this.renderHistory();
    }

    setHistoryColorPreset(preset = 'standard') {
        this.historyColorPreset = ['soft', 'standard', 'strong'].includes(preset) ? preset : 'standard';
        localStorage.setItem('history_color_preset', this.historyColorPreset);
        this.renderHistory();
    }

    clearHistoryFilters(render = true) {
        const globalSearch = document.getElementById('global-search');
        const machineFilter = document.getElementById('hist-filter-machine');
        const lineFilter = document.getElementById('hist-filter-line');
        const typeFilter = document.getElementById('hist-filter-type');
        const partsFilter = document.getElementById('hist-filter-parts');
        const photosFilter = document.getElementById('hist-filter-photos');
        const guideFilter = document.getElementById('hist-filter-guide');
        if (globalSearch) globalSearch.value = '';
        if (machineFilter) machineFilter.value = '';
        if (lineFilter) lineFilter.value = 'all';
        if (typeFilter) typeFilter.value = '';
        if (partsFilter) partsFilter.checked = false;
        if (photosFilter) photosFilter.checked = false;
        if (guideFilter) guideFilter.checked = false;
        this.modelFilter = null;
        this.workerFilter = null;
        this.machineCategoryFilter = null;
        this.historyMissingDetailFilter = null;
        this.historyRecurrenceFrequencyFilter = null;
        this.historyReturnContext = null;
        if (render) this.renderHistory('');
    }

    // Totals from another screen temporarily override the controls, never the saved history period.
    beginHistoryPreview(source, dates) {
        const scope = this.periodStorageScope();
        if (this._historyPreview?.scope !== scope) {
            const controls = Array.from(document.querySelectorAll('#view-history [id^="hist-filter-"]'))
                .filter(node => node.matches('select,input')).map(node => [node.id, node.type === 'checkbox' ? node.checked : node.value]);
            const state = {};
            for (const key of ['modelFilter', 'workerFilter', 'machineCategoryFilter', 'historyMissingDetailFilter',
                'historyRecurrenceFrequencyFilter', 'historyReturnContext']) state[key] = this[key];
            this._historyPreview = { scope, controls, state, query: this._viewSearchQueries?.history || '' };
        }
        this._historyPreview.source = source;
        this._historyPreview.dates = { ...dates };
    }

    endHistoryPreview() {
        const saved = this._historyPreview;
        this._historyPreview = null;
        if (!saved || saved.scope !== this.periodStorageScope()) return;
        Object.assign(this, saved.state);
        this._viewSearchQueries.history = saved.query;
        const input = document.getElementById('global-search');
        if (input && this.currentView === 'history') input.value = saved.query;
        this.updateHistoryPeriodOptions();
        for (const [id, value] of saved.controls) {
            const node = document.getElementById(id);
            if (!node) continue;
            if (node.type === 'checkbox') node.checked = value;
            else if (node.tagName !== 'SELECT' || Array.from(node.options).some(o => o.value === value)) node.value = value;
            if (id === 'hist-filter-period') this.rememberPeriodChoice(node);
        }
    }

    returnFromHistoryPreview(backToSource) {
        const source = this._historyPreview?.source;
        if (!source) return;
        if (backToSource && source === 'worktime') return this.returnToWorkTimeFromHistory();
        this.endHistoryPreview();
        if (backToSource) {
            this.switchView(source);
            const focusId = source === 'calendar' ? 'current-month-display' : source + '-filter-period';
            document.getElementById(focusId)?.focus?.({ preventScroll: true });
        } else {
            this.renderHistory();
            this.refreshSearchConditionSummary?.();
            document.getElementById('hist-filter-period')?.focus();
        }
    }

    openHistoryStatFilter(type = 'suddenBundle') {
        const range = this.calendarSpanRange();
        const start = this.getLocalDateString(range.start), end = this.getLocalDateString(range.end);

        this.beginHistoryPreview('calendar', { since: '', start, end });
        this.updateHistoryPeriodOptions();

        const globalSearch = document.getElementById('global-search');
        const periodFilter = document.getElementById('hist-filter-period');
        const machineFilter = document.getElementById('hist-filter-machine');
        const lineFilter = document.getElementById('hist-filter-line');
        const typeFilter = document.getElementById('hist-filter-type');
        const partsFilter = document.getElementById('hist-filter-parts');
        const photosFilter = document.getElementById('hist-filter-photos');
        const guideFilter = document.getElementById('hist-filter-guide');

        if (globalSearch) globalSearch.value = '';
        if (periodFilter) periodFilter.value = 'custom_range';
        if (machineFilter) machineFilter.value = '';
        if (lineFilter) {
            const line = this.calLineFilter || 'all';
            if (line !== 'all' && !Array.from(lineFilter.options).some(option => option.value === line)) {
                lineFilter.add(new Option(this.getLineLabel(line), line));
            }
            lineFilter.value = line;
        }
        if (typeFilter) typeFilter.value = type === 'dokatei' ? 'dokatei' : 'suddenBundle';
        if (partsFilter) partsFilter.checked = false;
        if (photosFilter) photosFilter.checked = false;
        if (guideFilter) guideFilter.checked = false;
        this.modelFilter = null;
        this.workerFilter = null;
        this.machineCategoryFilter = null;
        this.historyMissingDetailFilter = null;
        this.historyRecurrenceFrequencyFilter = null;
        this.historyReturnContext = null;
        this._viewSearchQueries ||= Object.create(null);
        this._viewSearchQueries.history = '';

        this.switchView('history');
        this.renderHistory('');
    }

    getHistoryNeighborNavHtml(current) {
        const owners = this.getScheduledTaskOwners();
        const machineId = this.getHistoryMachineId(current, owners);
        if (!machineId) return '';
        const timeline = (store.activeData.history || [])
            .filter(h => !h.isManualGuide && this.getHistoryMachineId(h, owners) === machineId)
            .map(record => ({ record, key: this.getMachineHistorySortKey(record) }))
            .filter(entry => entry.key)
            .sort((a, b) => a.key.localeCompare(b.key));
        const index = timeline.findIndex(entry => String(entry.record.id) === String(current.id));
        if (index < 0) return '';
        const prev = timeline[index - 1]?.record;
        const next = timeline[index + 1]?.record;
        if (!prev && !next) return '';
        const btn = (history, label, icon) => history ? `
            <button type="button" class="history-neighbor-btn" onclick="app.openHistoryEditForm('${this.escapeJs(history.id)}')">
                <i class="fa-solid ${icon}"></i>
                <span>${label}</span>
                <b>${this.escapeHtml(this.getMachineHistoryDateTimeText(history))}</b>
                <small>${this.escapeHtml(this.getHistoryDisplayText(history))}</small>
            </button>
        ` : '<div></div>';
        return `
            <div class="history-neighbor-nav">
                ${btn(prev, '前回', 'fa-arrow-left')}
                ${btn(next, '次回', 'fa-arrow-right')}
            </div>
        `;
    }

    getWorkerColors(name) {
        const palette = [
            { bg: '#eff6ff', text: '#1e40af', border: '#bfdbfe' }, // Blue
            { bg: '#f0fdf4', text: '#166534', border: '#bbf7d0' }, // Green
            { bg: '#fff7ed', text: '#9a3412', border: '#fed7aa' }, // Orange
            { bg: '#faf5ff', text: '#6b21a8', border: '#e9d5ff' }, // Purple
            { bg: '#fff1f2', text: '#9f1239', border: '#fecdd3' }, // Pink
            { bg: '#f0f9ff', text: '#075985', border: '#bae6fd' }, // Sky
            { bg: '#fdf4ff', text: '#86198f', border: '#f5d0fe' }, // Fuchsia
            { bg: '#f5f5f4', text: '#44403c', border: '#e7e5e4' }  // Stone
        ];
        
        let hash = 0;
        for (let i = 0; i < name.length; i++) {
            hash = name.charCodeAt(i) + ((hash << 5) - hash);
        }
        const index = Math.abs(hash) % palette.length;
        return palette[index];
    }

    getHistoryDisplayText(h, withPlaceholder = true) {
        if (!h) return '';
        const recordItem = String(h?.errorContent || '').trim();
        if (recordItem) return recordItem;
        if (String(h.taskContent || '').trim()) return h.taskContent;
        const hasTask = h.taskId != null && h.taskId !== '';
        const content = hasTask ? this.findScheduledTask(h.taskId, h.machineId)?.content : h.notes;
        if (content || !withPlaceholder) return content || '';
        const type = this.getHistoryTypeKey(h);
        if (type === 'singleMaintenance') return '単発メンテナンス';
        return type === 'periodic' ? '定期メンテナンス' : '突発対応';
    }

    getHistorySearchFields(h, machine) {
        const parts = Array.isArray(h.replacedParts) ? h.replacedParts : [];
        const time = this.getWorkTimeRecordFacts(h);
        const values = (...items) => [...new Set(items.filter(Boolean))].join(' ');
        const type = this.getHistoryTypeInfo(h);
        const typeTerms = { periodic: '定期履歴 定期メンテナンス', singleMaintenance: '単発メンテナンス', nonProductionStop: '非生産停止', sudden: '突発対応' };
        return {
            '日付': h.date,
            '種別': values(type.label, typeTerms[type.key]),
            '機械名': values(machine?.name, h.machineName),
            '型式': values(machine?.model, h.machineModel),
            'ライン': values(h.lineNo, machine?.lineNo),
            '区分': values(h.category, h.machineCategory, machine?.category),
            '内容': values(this.getHistoryDisplayText(h), h.errorContent),
            '原因': h.cause,
            '処置': h.notes,
            '作業者': time.workers.join(' '),
            'エラー番号': h.errorNo,
            '部品': parts.map(part => part?.name).filter(Boolean).join(' '),
            '部品型番': parts.map(part => part?.model).filter(Boolean).join(' '),
            '作業時間': values(time.unknownTime ? '' : `${time.minutes}分`, h.startTime && h.endTime ? `${h.startTime}-${h.endTime}` : '')
        };
    }

    getHistorySearchTerms(query) {
        return normalizeSearchText(query).replace(/(^|\s)(\d+(?:\.\d+)?|\.\d+)\s+分(?=\s|$)/gu, '$1$2分').split(/\s+/).filter(Boolean);
    }

    matchesHistorySearch(fields, terms) {
        const text = normalizeSearchText(Object.values(fields).join(' '));
        return terms.every(term => matchesSearchTerm(term, text, fields['作業時間']));
    }

    getHistorySearchMatchLabels(h, machine, query, fields) {
        if (!query) return [];
        const terms = this.getHistorySearchTerms(query);
        return Object.entries(fields || this.getHistorySearchFields(h, machine)).filter(([label, value]) => {
            const text = normalizeSearchText(value);
            return terms.some(term => matchesSearchTerm(term, text, label === '作業時間' ? value : ''));
        }).map(([label]) => label);
    }

    getFiscalYear(dateStr) {
        if (!dateStr) return null;
        const d = new Date(dateStr);
        const year = d.getFullYear();
        const month = d.getMonth() + 1; // 1-indexed
        return month >= 4 ? year : year - 1;
    }

    // Inclusive local calendar dates. Share boundaries with the comparison panel.
    rolling30DayRange(period, today = this.getLocalDateString()) {
        const day = Date.parse(today + 'T00:00:00Z');
        const ago = n => new Date(day - n * 86400000).toISOString().slice(0, 10);
        return period === 'prev_30_days' ? [ago(59), ago(30)] : [ago(29), today];
    }

    historyDayForTotals(value, today) {
        const day = this.normalizeHistoryImportDate?.(value) ?? value;
        if (!day || !MaintenanceStore.validOrderDay(day)) return { day: '', group: 'undated' };
        return { day, group: day > today ? 'future' : 'actual' };
    }

    // Reports and their drill-downs share one cut-off. The normal history
    // screen still exposes undated and future entries so they can be fixed.
    actualHistoryRecords(history, details, today = this.getLocalDateString()) {
        const actual = [];
        for (const record of history) {
            if (record.isManualGuide) {
                // Only the work-time evidence panel needs the excluded guide count.
                // Keep its period and line filters without counting guides as work.
                if (details?.includeGuideEvidence) actual.push(record);
                continue;
            }
            const { group, day } = this.historyDayForTotals(record.date, today);
            if (group !== 'actual') {
                details?.[group]?.push(record);
                continue;
            }
            actual.push(day === record.date ? record : { ...record, date:day });
        }
        return actual;
    }

    filterHistoryByPeriod(history, period, view = this.currentView || 'history', details) {
        const source = view === 'history' ? this._historyPreview?.source : view;
        // The part cards count excluded quantities separately for new and used stock.
        // Keep their period controls shared with machine costs, including custom ranges.
        if (view === 'partUsage') view = 'analysis';
        const report = ['worktime', 'ranking', 'dashboard', 'analysis'].includes(source);
        const cutoff = report ? this.getLocalDateString() : '';
        if (report) history = this.actualHistoryRecords(history, details, cutoff);
        if (view === 'worktime') period = this.validWorkTimePeriod?.(period) || period;
        if (!period || period === 'all') return history;

        const todayVal = report ? new Date(cutoff + 'T12:00:00') : new Date();
        const formatDate = (d) => {
            const y = d.getFullYear();
            const m = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            return `${y}-${m}-${day}`;
        };
        const todayStr = formatDate(todayVal);
        const yestVal = new Date(todayVal); yestVal.setDate(yestVal.getDate() - 1);
        const yestStr = formatDate(yestVal);

        if (period === 'today') return history.filter(h => h.date === todayStr);
        if (period === 'yesterday') return history.filter(h => h.date === yestStr);
        if (period === 'yesterday_today') return history.filter(h => h.date === todayStr || h.date === yestStr);

        if (period === 'this_month') {
            const curMonthStr = todayStr.substring(0, 7);
            return history.filter(h => h.date && h.date.startsWith(curMonthStr));
        }
        if (period === 'last_month') {
            const lastMonthVal = new Date(todayVal.getFullYear(), todayVal.getMonth() - 1, 1);
            const lastMonthStr = formatDate(lastMonthVal).substring(0, 7);
            return history.filter(h => h.date && h.date.startsWith(lastMonthStr));
        }
        if (period === 'last_this_month') {
            const curMonthStr = todayStr.substring(0, 7);
            const lastMonthVal = new Date(todayVal.getFullYear(), todayVal.getMonth() - 1, 1);
            const lastMonthStr = formatDate(lastMonthVal).substring(0, 7);
            return history.filter(h => h.date && (h.date.startsWith(curMonthStr) || h.date.startsWith(lastMonthStr)));
        }
        if (period === 'last_30_days' || period === 'prev_30_days') {
            const [from, through] = this.rolling30DayRange(period, todayStr);
            return history.filter(h => h.date >= from && h.date <= through && MaintenanceStore.validOrderDay(h.date));
        }
        if (period === 'fiscal_year') {
            const currentFY = this.getFiscalYear(todayStr);
            return history.filter(h => this.getFiscalYear(h.date) === currentFY);
        }
        if (period === 'last_fiscal_year') {
            const lastFY = this.getFiscalYear(todayStr) - 1;
            return history.filter(h => this.getFiscalYear(h.date) === lastFY);
        }
        if (period === 'custom') {
            const startDate = this.getPeriodDateState(view).since;
            return startDate ? history.filter(h => h.date >= startDate) : history;
        }
        if (period === 'CUSTOM') {
            return history.filter(h => (!this.customStartDate || h.date >= this.customStartDate) && (!this.customEndDate || h.date <= this.customEndDate));
        }
        if (period === 'custom_range') {
            const start = this.getPeriodDateState(view).start;
            const end = this.getPeriodDateState(view).end;
            return history.filter(h => {
                if (!h.date) return false;
                if (start && h.date < start) return false;
                if (end && h.date > end) return false;
                return true;
            });
        }
        
        const fy = parseInt(period);
        if (!isNaN(fy)) return history.filter(h => this.getFiscalYear(h.date) === fy);
        
        return history;
    }

    updateHistoryPeriodOptions() {
        const hFilter = document.getElementById('hist-filter-period');
        const aFilter = document.getElementById('analysis-filter-period');
        const dFilter = document.getElementById('dashboard-filter-period');
        const rFilter = document.getElementById('ranking-filter-period');
        const wtFilter = document.getElementById('worktime-filter-period');
        
        const filters = [hFilter, aFilter, dFilter, rFilter, wtFilter].filter(f => f);
        if (filters.length === 0) return;
        
        const years = new Set();
        store.activeData.history.forEach(h => {
            const fy = this.getFiscalYear(h.date);
            if (fy) years.add(fy);
        });
        years.add(this.getFiscalYear(this.getLocalDateString()));
        const sortedYears = Array.from(years).sort((a,b) => b - a);

        const now = new Date();
        const currentMonth = now.getMonth() + 1;

        filters.forEach(filter => {
            const view = this.getPeriodView(filter);
            const currentVal = filter === wtFilter
                ? this.validWorkTimePeriod(this.readPreference(this.getWorkTimePeriodStorageKey()))
                : filter.value;
            const customDate = this.getPeriodDateState(view).since;
            const customLabel = customDate ? `指定日以降 (${customDate})` : '指定日以降...';
            
            const rangeStart = this.getPeriodDateState(view).start;
            const rangeEnd = this.getPeriodDateState(view).end;
            const rangeLabel = (rangeStart && rangeEnd) ? `指定範囲 (${rangeStart}〜${rangeEnd})` : '指定範囲 (開始〜終了)...';

            filter.innerHTML = `
                <option value="today">今日</option>
                <option value="yesterday">昨日</option>
                <option value="yesterday_today">昨日と今日</option>
                <option value="this_month">今月 (${currentMonth}月)</option>
                <option value="last_month">先月</option>
                <option value="last_this_month">先月と今月</option>
                <option value="fiscal_year">今年度 (4月〜)</option>
                <option value="last_fiscal_year">前年度</option>
                <option value="all">累計 (全ての記録)</option>
                <option value="custom">${customLabel}</option>
                <option value="custom_range">${rangeLabel}</option>
            `;
            sortedYears.forEach(y => {
                const opt = document.createElement('option');
                opt.value = y;
                opt.textContent = `${y}年度 (4月〜3月)`;
                filter.appendChild(opt);
            });
            // デフォルトは「先月と今月」。作業時間集計は保存済み期間を優先して復元する。
            if (!currentVal || (filter === wtFilter && !Array.from(filter.options).some(o => o.value === currentVal))) {
                filter.value = 'last_this_month';
            } else {
                filter.value = currentVal;
            }
            this.rememberPeriodChoice(filter);
        });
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

    getPeriodView(control) {
        return control?.dataset?.periodView || control?.closest?.('[id^="view-"]')?.id.slice(5)
            || ({ hist: 'history', worktime: 'worktime', analysis: 'analysis', ranking: 'ranking', dashboard: 'dashboard' })[control?.id?.split('-')[0]]
            || this.currentView || 'history';
    }

    periodStorageScope() {
        const id = typeof store === 'undefined' ? 'default' : String(store.data?.currentDepartmentId || 'default');
        return typeof store !== 'undefined' && store.DB_NAME && store.DB_NAME !== store.primaryDatabase
            ? JSON.stringify([store.DB_NAME, id]) : id;
    }

    getPeriodDateState(view = this.currentView || 'history') {
        const department = this.periodStorageScope();
        if (view === 'history' && this._historyPreview?.scope === department) return { ...this._historyPreview.dates };
        this._periodDatesByDepartment ||= Object.create(null);
        if (!this._periodDatesByDepartment[department]) {
            let saved = null, legacy = {};
            try {
                saved = JSON.parse(localStorage.getItem('maintenance-period-dates-v1:' + department) || 'null');
                if (typeof store === 'undefined' || !store.DB_NAME || store.DB_NAME === store.primaryDatabase)
                    legacy = { since: localStorage.getItem('customStartDate') || '', start: localStorage.getItem('customRangeStart') || '', end: localStorage.getItem('customRangeEnd') || '' };
            } catch (_) {}
            const state = Object.create(null);
            for (const name of ['history','worktime','analysis','ranking','dashboard','fiveS','calendar','machines','guides','all','compare-a','compare-b']) {
                const value = saved && typeof saved === 'object' ? saved[name] || {} : legacy;
                state[name] = Object.fromEntries(['since','start','end'].map(key => [key, this.normalizePeriodDateInput(value[key]) || '']));
                if (state[name].start > state[name].end) { state[name].start = ''; state[name].end = ''; }
            }
            this._periodDatesByDepartment[department] = state;
        }
        return { ...(this._periodDatesByDepartment[department][view] || { since:'', start:'', end:'' }) };
    }

    setPeriodDateState(value, view = this.currentView || 'history') {
        const next = { ...this.getPeriodDateState(view) };
        for (const key of ['since','start','end']) if (Object.prototype.hasOwnProperty.call(value, key)) {
            const date = value[key] ? this.normalizePeriodDateInput(value[key]) : '';
            if (value[key] && !date) throw new Error('日付を確認してください。');
            next[key] = date;
        }
        if (next.start && next.end && next.start > next.end) throw new Error('終了日は開始日以降を指定してください。');
        const department = this.periodStorageScope();
        if (view === 'history' && this._historyPreview?.scope === department) {
            this._historyPreview.dates = next;
            return { ...next };
        }
        this._periodDatesByDepartment[department][view] = next;
        try { localStorage.setItem('maintenance-period-dates-v1:' + department, JSON.stringify(this._periodDatesByDepartment[department])); }
        catch (_) { this.showToast?.('期間は適用しましたが、端末に保存できませんでした。', 'warning'); }
        return next;
    }

    rememberPeriodChoice(el) {
        if (el?.dataset && el.value) el.dataset.committedPeriod = el.value;
    }

    onPeriodChange(el, renderFn) {
        const view = this.getPeriodView(el), dates = this.getPeriodDateState(view);
        const selectedPeriod = el.value;
        const cancel = message => {
            const previous = el.dataset?.committedPeriod
                || (view === 'dashboard' && this.dashboardPeriod)
                || Array.from(el.options || []).find(option => option.defaultSelected)?.value
                || el.options?.[0]?.value;
            if (previous) el.value = previous;
            if (message) this.showToast?.(message, 'warning');
            return false;
        };
        const ask = (title, last) => prompt(title + 'を入力してください (YYYY-MM-DD / M/D):', last || this.getLocalDateString());
        if (selectedPeriod === 'custom' || selectedPeriod === 'custom_range' || selectedPeriod === 'CUSTOM') {
            const since = selectedPeriod === 'custom';
            const first = ask('開始日', since ? dates.since : dates.start);
            if (first == null) return cancel();
            const start = this.normalizePeriodDateInput(first);
            if (!start) return cancel('開始日を確認してください。期間は変更していません。');
            if (since) {
                this.setPeriodDateState({ since: start }, view);
            } else {
                const last = ask('終了日', dates.end);
                if (last == null) return cancel();
                const end = this.normalizePeriodDateInput(last);
                if (!end || start > end) return cancel('終了日は開始日以降の正しい日付を指定してください。');
                this.setPeriodDateState({ start, end }, view);
                if (selectedPeriod === 'CUSTOM') { this.customStartDate = start; this.customEndDate = end; }
            }
        }
        this.updateHistoryPeriodOptions();
        el.value = selectedPeriod;
        this.rememberPeriodChoice(el);
        if (view === 'dashboard') this.dashboardPeriod = selectedPeriod;
        this.rememberCommonTopFilter?.(el);
        renderFn();
        return true;
    }

    getPeriodDays(period, view = this.currentView || 'history') {
        const now = new Date();
        const todayStr = this.getLocalDateString(now);
        const dayMs = 24 * 60 * 60 * 1000;

        if (period === 'today' || period === 'yesterday') return 1;
        if (period === 'this_month') return (now.getDate());
        if (period === 'last_month') {
            const lastM = new Date(now.getFullYear(), now.getMonth(), 0);
            return lastM.getDate();
        }
        if (period === 'last_this_month') {
            const lastM = new Date(now.getFullYear(), now.getMonth(), 0);
            return lastM.getDate() + now.getDate();
        }
        if (period === 'last_30_days') return 30;
        if (period === 'prev_30_days') return 30;
        if (period === 'fiscal_year') {
            const fyStart = new Date(this.getFiscalYear(todayStr), 3, 1);
            return Math.ceil((now - fyStart) / dayMs) || 1;
        }
        if (period === 'last_fiscal_year') {
            const fyStart = new Date(this.getFiscalYear(todayStr) - 1, 3, 1);
            const fyEnd = new Date(this.getFiscalYear(todayStr), 2, 31);
            return Math.ceil((fyEnd - fyStart) / dayMs) + 1;
        }
        if (period === 'custom') {
            const startStr = this.getPeriodDateState(view).since;
            if (!startStr) return 1;
            const start = new Date(startStr);
            return Math.ceil((now - start) / dayMs) || 1;
        }
        if (period === 'custom_range') {
            const sStr = this.getPeriodDateState(view).start;
            const eStr = this.getPeriodDateState(view).end;
            if (!sStr || !eStr) return 1;
            const start = new Date(sStr);
            const end = new Date(eStr);
            return Math.ceil((end - start) / dayMs) + 1 || 1;
        }
        const fy = parseInt(period);
        if (!isNaN(fy)) return 365; // Default for historical years
        return 30;
    }

    getPeriodLabel(period, view = this.currentView || 'history') {
        const periodMap = { 
            'today': '今日',
            'yesterday': '昨日',
            'yesterday_today': '昨日・今日',
            'this_month': '今月', 
            'last_this_month': '先月と今月',
            'fiscal_year': '今年度', 
            'all': '累計', 
            'custom': '指定日以降', 
            'custom_range': '指定範囲', 
            'last_month': '先月', 
            'last_30_days': '直近30日間', 
            'prev_30_days': 'その前の30日間', 
            'last_fiscal_year': '前年度' 
        };
        let label = periodMap[period] || (isNaN(parseInt(period)) ? '不明' : `${period}年度`);
        
        if (period === 'custom') {
            const date = this.getPeriodDateState(view).since;
            if (date) label = `${date} 以降`;
        } else if (period === 'custom_range') {
            const s = this.getPeriodDateState(view).start;
            const e = this.getPeriodDateState(view).end;
            if (s && e) label = `${s} 〜 ${e}`;
        }
        return label;
    }

    updateViewSubtitle(viewId, period) {
        const view = document.getElementById(viewId);
        if (!view) return;
        this.rememberPeriodChoice(view.querySelector('select[id$="-filter-period"]'));
        const subtitle = view.querySelector('.subtitle');
        if (!subtitle) return;

        // Extract base text by removing any previously appended period info
        const baseTxt = subtitle.textContent.split(' 集計期間:')[0].split(' [')[0].split('【')[0].trim(); 
        const label = this.getPeriodLabel(period, viewId.replace('view-', ''));
        subtitle.innerHTML = `${baseTxt} <span class="period-badge-header" style="background:var(--primary-light); color:var(--primary); padding:3px 10px; border-radius:99px; margin-left:10px; font-size:0.75rem; border:1px solid var(--primary); font-weight:800; white-space:nowrap;"><i class="fa-solid fa-calendar-day" style="margin-right:4px;"></i>集計期間: ${label}</span>`;
    }
    }

    for (const name of Object.getOwnPropertyNames(MaintenanceAppHistoryMethods.prototype)) {
        if (name !== 'constructor') {
            MaintenanceApp.prototype[name] = MaintenanceAppHistoryMethods.prototype[name];
        }
    }
})();
