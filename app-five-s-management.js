(function () {
    if (typeof MaintenanceApp === 'undefined') return;
    class MaintenanceFiveSMethods extends MaintenanceApp {
    collectFiveSNotebookRows(period = 'all', photosOnly = false, summaryOnly = false) {
        this.reconcileStoredShiftTodoFeedback();
        const range = this.getNotebookSearchDateRange(period);
        const notebooks = store.activeData.shiftNotebooks || {};
        const results = [];
        Object.keys(notebooks).sort().forEach(dateStr => {
            if (range.start && (dateStr < range.start || dateStr > range.end)) return;
            const dayData = notebooks[dateStr] || {};
            const addRows = (rows = [], shift, shiftLabel, members = [], shared = false) => {
                rows.forEach((row, index) => {
                    if (!row?.fiveS) return;
                    if (summaryOnly) {
                        results.push({ dateStr, shift, rowId:row.id ?? '', shared });
                        return;
                    }
                    const attachments = Array.isArray(row.photos) ? row.photos : [];
                    const photos = attachments.flatMap((raw, photoIndex) => {
                        const photo = this.normalizeShiftNotebookPhoto(raw);
                        return photo.src ? [{ ...photo, photoIndex, attachmentKey: this.getNotebookPhotoAttachmentKey(raw, photoIndex) }] : [];
                    });
                    if (photosOnly && photos.length === 0) return;
                    const html = row.html || this.shiftNoteTextToHtml(row.text || '');
                    const text = row.text || this.stripShiftNoteHtml(html).trim();
                    results.push({
                        dateStr,
                        shift,
                        shiftLabel,
                        members,
                        group: row.group || '未設定',
                        tag: row.tag || '通常',
                        text,
                        html,
                        photos,
                        photoCount: attachments.length,
                        photoCompareMarks: row.photoCompareMarks || [],
                        fiveSAssigneeId: row.fiveSAssigneeId || '',
                        index,
                        sourceIndex: index,
                        sourceRow: row,
                        rowId: row.id ?? '',
                        shared
                    });
                });
            };

            const sharedRows = Array.isArray(dayData.sharedRows) ? dayData.sharedRows : [];
            if (sharedRows.length) addRows(sharedRows, 'early', { stamp: '共', name: '共通' }, [], true);
            ['early', 'late', 'night'].forEach(shift => {
                const data = this.getShiftNotebookRowsAndMembers(dayData[shift]);
                addRows(data.rows, shift, this.getShiftNotebookLabel(shift), data.members, false);
            });
        });
        if (summaryOnly) return results;
        return results.sort((a, b) => b.dateStr.localeCompare(a.dateStr) || a.shift.localeCompare(b.shift) || a.index - b.index);
    }

    fiveSReviewedRows(rows, now = new Date()) {
        const byRow = new Map();
        for (const todo of store.activeData.localTodos || []) {
            const id = String(todo?.shiftRequestSource?.rowId ?? '');
            if (!id) continue;
            if (!byRow.has(id)) byRow.set(id, []);
            byRow.get(id).push(todo);
        }
        const monthStart = this.getLocalDateString(now).slice(0,7) + '-01';
        return rows.map(row => {
            const related = this.getFiveSRowRelatedTodos(row, byRow.get(String(row.rowId)) || []);
            const todoStatus = this.getFiveSRowTodoStatus(row, related);
            const late = related.filter(todo => this.getKanbanDeadlineStatus(todo, now) === 'overdue');
            const firstLate = late.map(todo => this.getKanbanDeadline(todo)).sort((a,b) => a.overdueAt - b.overdueAt)[0];
            const review = {
                previous: !!todoStatus.openCount && row.dateStr < monthStart && MaintenanceStore.validOrderDay(row.dateStr),
                overdue: !!firstLate,
                reissue: todoStatus.key === 'rejected',
                unrequested: todoStatus.key === 'none'
            };
            return { ...row, related, todoStatus, review, overdueLabel: firstLate
                ? `期限超過 ${firstLate.date}${firstLate.time ? ' ' + firstLate.time : ''}${late.length > 1 ? ' ほか' + (late.length-1) + '件' : ''}` : '' };
        });
    }

    getFiveSRowRelatedTodos(row = {}, candidates = store.activeData.localTodos || []) {
        const rowId = String(row.rowId ?? '');
        if (!rowId) return [];
        return candidates.filter(todo => {
            const source = todo.shiftRequestSource || {};
            return String(source.rowId ?? '') === rowId
                && source.dateStr === row.dateStr
                && (typeof source.shared !== 'boolean' || row.shared === source.shared)
                && (source.shift === row.shift || row.shared);
        });
    }

    getFiveSRowTodoStatus(row = {}, todos = this.getFiveSRowRelatedTodos(row)) {
        if (!todos.length) {
            return { key: 'none', label: '未依頼', count: 0, openCount: 0, doneCount: 0 };
        }
        const done = todo => (todo.status || (todo.done ? 'done' : 'todo')) === 'done';
        const openTodos = todos.filter(todo => !todo.archived && !done(todo));
        const doneCount = todos.filter(done).length;
        if (!openTodos.length) {
            const complete = doneCount === todos.length;
            return { key: complete ? 'done' : 'archived', label: complete ? '完了' : '履歴へ移動', count: todos.length, openCount: 0, doneCount };
        }
        const hasProgress = openTodos.some(todo => (todo.status || 'todo') === 'progress');
        const reissueCount = openTodos.filter(todo => todo.isRequest && this.getKanbanRequestRecipients(todo).needsReissue).length;
        if (reissueCount) {
            return { key: 'rejected', label: '再依頼待ち', count: todos.length, openCount: openTodos.length, doneCount, reissueCount };
        }
        return {
            key: hasProgress ? 'progress' : 'requested',
            label: hasProgress ? '対応中' : '依頼中',
            count: todos.length,
            openCount: openTodos.length,
            doneCount
        };
    }

    renderFiveSAssigneeSelect(row = {}) {
        const workers = this.getShiftCoreWorkerOptions();
        const selected = row.fiveSAssigneeId || '';
        if (!workers.length) {
            return '<span class="five-s-assignee-empty"><i class="fa-solid fa-user"></i> 担当者未登録</span>';
        }
        const selectedName = selected ? this.getKanbanTodoWorkerName(selected) : '';
        return `
            <label class="five-s-assignee-select ${selected ? 'compact' : ''}" title="${selected ? `5S担当: ${this.escapeHtml(selectedName)}` : '5S担当を選択'}">
                <i class="fa-solid fa-user-check"></i>
                ${selected ? '' : '<span>担当</span>'}
                <select ${this._fiveSAssigneeSaving ? 'disabled' : ''} onchange="app.updateFiveSRowAssignee('${this.escapeJs(row.dateStr || '')}', '${this.escapeJs(row.shift || '')}', '${this.escapeJs(row.rowId ?? '')}', ${row.sourceIndex}, ${row.shared}, this.value)">
                    <option value="" ${selected ? '' : 'selected'}>未設定</option>
                    ${workers.map(worker => `<option value="${this.escapeHtml(worker.id)}" ${selected === worker.id ? 'selected' : ''}>${this.escapeHtml(worker.name)}</option>`).join('')}
                </select>
            </label>
        `;
    }

    updateFiveSRowAssignee(dateStr, shift, rowId = '', sourceIndex = -1, shared = false, workerId = '') {
        return this.saveFiveSAssignees([{ dateStr, shift, rowId, sourceIndex, shared }], workerId, false);
    }

    getCurrentFiveSManagementRows() {
        const period = document.getElementById('fiveS-filter-period')?.value || 'all';
        const photosOnly = !!document.getElementById('fiveS-filter-photos')?.checked;
        const pendingOnly = !!document.getElementById('fiveS-filter-pending')?.checked;
        const filters = this.getFiveSManagementFilters();
        const rows = this.fiveSReviewedRows(this.collectFiveSNotebookRows(period, photosOnly))
            .filter(row => this.matchesFiveSManagementFilters(row, filters));
        return pendingOnly ? rows.filter(row => row.todoStatus.openCount > 0) : rows;
    }

    renderFiveSBulkAssigneeControl(rows = []) {
        const workers = this.getShiftCoreWorkerOptions();
        const unsetCount = rows.filter(row => !row.fiveSAssigneeId).length;
        const disabled = this._fiveSAssigneeSaving || !workers.length || !rows.length;
        return `
            <div class="five-s-bulk-assignee">
                <b><span>${unsetCount}</span>件の担当未設定</b>
                <select id="fiveS-bulk-assignee-select" ${disabled ? 'disabled' : ''}>
                    <option value="">表示中の担当を選択</option>
                    ${workers.map(worker => `<option value="${this.escapeHtml(worker.id)}">${this.escapeHtml(worker.name)}</option>`).join('')}
                </select>
                <button type="button" class="secondary-btn" onclick="app.bulkUpdateVisibleFiveSAssignee()" ${disabled ? 'disabled' : ''}>
                    一括変更
                </button>
            </div>
        `;
    }

    bulkUpdateVisibleFiveSAssignee() {
        if (this._fiveSAssigneeSaving) return;
        const workerId = document.getElementById('fiveS-bulk-assignee-select')?.value || '';
        if (!workerId) {
            alert('担当者を選んでください。');
            return;
        }
        const rows = this.getCurrentFiveSManagementRows();
        if (!rows.length) {
            alert('変更できる5S履歴がありません。');
            return;
        }
        return this.saveFiveSAssignees(rows, workerId, true);
    }

    async saveFiveSAssignees(rows, workerId, bulk) {
        if (this._fiveSAssigneeSaving) return false;
        const department = store.activeData;
        const departmentId = store.data.currentDepartmentId;
        this._fiveSAssigneeSaving = true;
        document.querySelectorAll('.five-s-photo-save-toast').forEach(notice => notice.remove());
        document.querySelectorAll('.five-s-assignee-select select, .five-s-bulk-assignee select, .five-s-bulk-assignee button')
            .forEach(control => { control.disabled = true; });
        let failure;
        try {
            await store.runAtomicSaveBatch(() => {
                if (store.activeData !== department) throw new Error('対象の部署を開き直してください。');
                const worker = workerId && this.getShiftCoreWorkerOptions().find(w => String(w.id) === String(workerId));
                if (workerId && !worker) throw new Error('選択した担当者が見つかりません。');
                for (const row of rows) {
                    const source = this.resolveFiveSNotebookRowSource(row.dateStr, row.shift, row.rowId, row.sourceIndex, row.shared);
                    if (!source?.row.fiveS) throw new Error('対象の5S履歴が見つかりません。');
                    source.row.fiveSAssigneeId = worker ? worker.id : '';
                }
            });
        } catch (error) {
            failure = error;
        } finally {
            this._fiveSAssigneeSaving = false;
            if (this.currentView === 'fiveS') this.renderFiveSManagement();
        }
        const sameView = this.currentView === 'fiveS' && store.data.currentDepartmentId === departmentId;
        if (failure) {
            const select = sameView && bulk && document.getElementById('fiveS-bulk-assignee-select');
            if (select) select.value = workerId;
            alert(`5S担当を保存できませんでした。\n${failure.message}\n${bulk ? '表示中の履歴を確認して、もう一度「一括変更」を押してください。' : 'もう一度担当者を選択してください。'}`);
            return false;
        }
        if (sameView) this.showFiveSAssigneeSavedNotice(bulk ? `${rows.length}件の5S担当を変更しました` : '5S担当を保存しました');
        return true;
    }

    resolveFiveSNotebookRowSource(dateStr, shift, rowId = '', sourceIndex = -1, shared = false) {
        const dayData = store.activeData.shiftNotebooks?.[dateStr];
        if (!dayData) return null;
        const rows = shared
            ? (Array.isArray(dayData.sharedRows) ? dayData.sharedRows : [])
            : this.getShiftNotebookRowsAndMembers(dayData[shift]).rows;
        const indexNumber = Number(sourceIndex);
        const row = rowId != null && rowId !== ''
            ? rows.find(item => item?.id != null && String(item.id) === String(rowId))
            : (Number.isFinite(indexNumber) ? rows[indexNumber] : null);
        if (!row) return null;
        if (row.id == null || row.id === '') {
            row.id = `sr-${Date.now()}-${Math.random().toString(36).slice(2)}`;
            store.save();
        }
        return { dayData, rows, row, rowId: row.id };
    }

    bindFiveSReissue(form, row, todo) {
        const department = store.data.currentDepartmentId;
        const select = form.querySelector('select'), submit = form.querySelector('button'), status = form.querySelector('small');
        const rejected = this.getKanbanRequestRecipients(todo).rejected;
        const choices = () => this.getShiftCoreWorkerOptions().filter(w => w.id && !['default','all','__all__'].includes(w.id)
            && !rejected.includes(w.id));
        const targets = choices();
        const identity = JSON.stringify(todo);
        // A failed atomic save restores fresh row objects. Check stable identifiers
        // and displayed values so that a retry works, even after rollback.
        const rowStamp = r => JSON.stringify([r?.id, r?.fiveSAssigneeId, r?.group, r?.text, r?.html]);
        const original = rowStamp(row.sourceRow);
        const source = { ...todo.shiftRequestSource };
        const title = todo.title || '無題';
        form.querySelector('strong').textContent = title;
        select.setAttribute('aria-label',title + 'の再依頼先');
        form.querySelector('span').textContent = '辞退　' + rejected.map(id => this.getKanbanTodoWorkerName(id)).join('、');
        for (const candidate of targets) select.add(new Option(candidate.name,candidate.id));
        if (!targets.length) {
            select.disabled = true;
            status.textContent = '他の基幹社員がいません。元の依頼先に再依頼する場合はToDoを開いてください。';
        } else if (row.fiveSAssigneeId && !rejected.includes(row.fiveSAssigneeId)) {
            status.textContent = '個別に設定した5S担当は変わりません。';
        }
        select.onchange = () => { submit.disabled = !select.value; };
        const live = () => department === store.data.currentDepartmentId && this.currentView === 'fiveS' && form.isConnected;
        form.onsubmit = async event => {
            event.preventDefault();
            if (submit.disabled || !live()) return;
            const chosen = targets.find(w => String(w.id) === select.value);
            if (!chosen) return;
            select.disabled = submit.disabled = true;
            status.textContent = '保存中…';
            let saved, stale = false;
            try {
                await store.runAtomicSaveBatch(() => {
                    const data = store.activeData;
                    const found = data.localTodos.filter(t => t.id === todo.id);
                    const current = found[0];
                    const day = data.shiftNotebooks?.[row.dateStr];
                    const rows = row.shared ? day?.sharedRows || [] : this.getShiftNotebookRowsAndMembers(day?.[row.shift]).rows;
                    const matching = rows.filter(r => r?.id != null && String(r.id) === String(row.rowId));
                    const origin = this.findShiftNotebookRowByTodoSource(source);
                    if (!live() || !origin?.fiveS || matching.length !== 1 || matching[0] !== origin
                        || rowStamp(origin) !== original || found.length !== 1
                        || !choices().some(w => w.id === chosen.id && w.name === chosen.name)
                        || JSON.stringify(current) !== identity || !current.isRequest
                        || !this.getKanbanRequestRecipients(current).needsReissue
                        || !this.getFiveSRowRelatedTodos(row,[current]).length) {
                        stale = true;
                        throw new Error('依頼内容または再依頼先が変更されています。');
                    }
                    const now = new Date().toISOString();
                    const from = rejected.map(id => this.getKanbanTodoWorkerName(id)).join('、');
                    this.setKanbanTodoAssignees(current,[chosen.id]);
                    current.updatedAt = now;
                    current.changeLog = [{ at:now, by:'5S管理', action:'再依頼', fields:['担当者', from + ' → ' + chosen.name] },
                        ...(Array.isArray(current.changeLog) ? current.changeLog : [])].slice(0,50);
                    if (!origin.fiveSAssigneeId || rejected.includes(origin.fiveSAssigneeId)) this.syncFiveSAssigneeFromTodoRequest(current);
                    this.appendShiftTodoFeedback(current,'overwrite',data,this.kanbanTodoWorkerId,'stored');
                    this.addKanbanTodoLog('5Sから再依頼「' + title + '」 ' + from + ' → ' + chosen.name,data,now);
                    saved = current;
                });
            } catch {
                if (live()) {
                    status.textContent = stale ? '依頼または社員が変更されています。5S管理を開き直してください。'
                        : '保存できませんでした。もう一度お試しください。';
                    select.disabled = submit.disabled = stale;
                }
                return;
            }
            if (department !== store.data.currentDepartmentId) return;
            this.copySavedKanbanFeedbackToEditor(saved);
            this.updateTodoRequestCountBadge();
            if (this.currentView === 'fiveS') {
                this.renderFiveSManagement();
                document.getElementById('fiveS-filter-review')?.focus({preventScroll:true});
                this.showToast?.(chosen.name + 'さんに再依頼しました。');
            }
        };
    }

    openFiveSTodoRequest(dateStr, shift, rowId = '', sourceIndex = -1, shared = false) {
        const source = this.resolveFiveSNotebookRowSource(dateStr, shift, rowId, sourceIndex, shared);
        if (!source) {
            alert('5S履歴の元行が見つかりませんでした。');
            return;
        }
        const row = source.row;
        const rowText = row.text || this.stripShiftNoteHtml(row.html || '').trim();
        const groupName = row.group || '未設定';
        const selectedWorkerIds = new Set(row.fiveSAssigneeId ? [row.fiveSAssigneeId] : []);
        const shiftLabel = shared ? { stamp: '共', name: '共通' } : this.getShiftNotebookLabel(shift);
        const title = this.buildFiveSTodoTitle(row, rowText, groupName);
        const description = [
            `日付: ${dateStr} / シフト: ${shiftLabel.name} / グループ: ${groupName}`,
            '',
            rowText || '内容なし'
        ].join('\n');
        const workers = this.getShiftCoreWorkerOptions();
        const groups = this.getShiftCoreGroupOptions();
        const defaultGroupIndex = Math.max(0, groups.findIndex(group => group.name === groupName));
        if (workers.length === 0) {
            alert('基幹社員が登録されていません。連絡帳の人名管理で基幹社員を登録してください。');
            return;
        }
        document.getElementById('shift-row-request-overlay')?.remove();
        document.body.insertAdjacentHTML('beforeend', `
            <div id="shift-row-request-overlay" class="shift-row-request-overlay" onclick="if(event.target === this) app.closeShiftRowTodoRequest()">
                <div class="shift-row-request-card">
                    <div class="shift-row-request-header">
                        <h3>5S履歴からToDo作成</h3>
                        <button type="button" onclick="app.closeShiftRowTodoRequest()"><i class="fa-solid fa-xmark"></i></button>
                    </div>
                    <input type="hidden" id="shift-request-row-id" value="${this.escapeHtml(source.rowId)}">
                    <input type="hidden" id="shift-request-existing-todo-id" value="">
                    <input type="hidden" id="shift-request-date" value="${this.escapeHtml(dateStr || '')}">
                    <input type="hidden" id="shift-request-shift" value="${this.escapeHtml(shift || '')}">
                    <label class="shift-request-field">タイトル
                        <input type="text" id="shift-request-title" value="${this.escapeHtml(title)}">
                    </label>
                    <label class="shift-request-field">内容
                        <textarea id="shift-request-desc" rows="5">${this.escapeHtml(description)}</textarea>
                    </label>
                    <label class="shift-request-field">依頼者（任意）
                        <select id="shift-request-requester">
                            <option value="" selected>現在のToDo作業員（${this.escapeHtml(this.getKanbanTodoWorkerName(this.kanbanTodoWorkerId))}）</option>
                            ${workers.map(worker => `<option value="${this.escapeHtml(worker.id)}">${this.escapeHtml(worker.name)}</option>`).join('')}
                        </select>
                    </label>
                    <label class="shift-request-field">優先度（任意）
                        <select id="shift-request-priority">
                            <option value="low" selected>低</option>
                            <option value="medium">中</option>
                            <option value="high">高</option>
                        </select>
                    </label>
                    <div class="shift-request-group-box">
                        <div class="shift-request-box-title">班を選択</div>
                        ${groups.length ? groups.map((group, index) => `
                            <label class="shift-request-check">
                                <input type="checkbox" class="shift-request-group" value="${index}" ${!selectedWorkerIds.size && index === defaultGroupIndex ? 'checked' : ''}>
                                <span>${this.escapeHtml(group.name)}</span>
                                <small>${group.memberIds.map(id => this.getKanbanTodoWorkerName(id)).join(', ')}</small>
                            </label>
                        `).join('') : '<div class="shift-request-empty">基幹社員を含む班がありません</div>'}
                    </div>
                    <div class="shift-request-member-box">
                        <div class="shift-request-box-title">個別に選択</div>
                        ${workers.map(worker => `
                            <label class="shift-request-check">
                                <input type="checkbox" class="shift-request-member" value="${this.escapeHtml(worker.id)}" ${selectedWorkerIds.has(worker.id) ? 'checked' : ''}>
                                <span>${this.escapeHtml(worker.name)}</span>
                            </label>
                        `).join('')}
                    </div>
                    <div class="shift-row-request-actions">
                        <button type="button" class="secondary-btn" onclick="app.closeShiftRowTodoRequest()">閉じる</button>
                        <button type="button" class="primary-btn" onclick="app.createShiftRowTodoRequest()">依頼する</button>
                    </div>
                </div>
            </div>
        `);
        document.getElementById('shift-request-title')?.focus();
        document.getElementById('shift-row-request-overlay')._groups = groups;
    }

    renderFiveSStatusLabels(row = {}, relatedTodos = [], pairs = this.getFiveSPhotoComparePairs(row.photos)) {
        const labels = [];
        if (!row.fiveSAssigneeId) {
            labels.push({ key: 'warn', icon: 'fa-user-slash', text: '担当未設定' });
        }
        if (row.review?.previous) labels.push({ key: 'warn', icon: 'fa-calendar-days', text: '前月以前の未完了' });
        if (row.overdueLabel) labels.push({ key: 'danger', icon: 'fa-clock', text: row.overdueLabel });
        if (!relatedTodos.length) {
            labels.push({ key: 'warn', icon: 'fa-list-check', text: '未依頼（ToDo未作成）' });
        } else if ((row.todoStatus?.openCount || 0) > 0) {
            labels.push({ key: 'danger', icon: 'fa-circle-exclamation', text: `未完了あり ${row.todoStatus.openCount}` });
        }
        if (!(row.photos || []).length) {
            labels.push({ key: 'muted', icon: 'fa-image', text: '写真なし' });
        } else if (!pairs.some(pair => pair.before && pair.after)) {
            labels.push({ key: 'warn', icon: 'fa-code-compare', text: '前後ペアなし' });
        }
        if (!labels.length) return '';
        return `
            <div class="five-s-status-labels" aria-label="5S状態ラベル">
                ${labels.map(label => `
                    <span class="five-s-status-label ${this.escapeHtml(label.key)}">
                        <i class="fa-solid ${this.escapeHtml(label.icon)}"></i>
                        ${this.escapeHtml(label.text)}
                    </span>
                `).join('')}
            </div>
        `;
    }

    renderFiveSCompactText(row = {}) {
        const sourceHtml = row.html ? this.sanitizeShiftNoteHtml(row.html) : this.escapeHtml(row.text || '本文なし');
        const holder = document.createElement('div');
        holder.innerHTML = sourceHtml;
        const request = holder.querySelector('.shift-todo-feedback.request')?.textContent?.trim() || '';
        const progress = holder.querySelector('.shift-todo-feedback.progress')?.textContent?.trim() || '';
        const done = holder.querySelector('.shift-todo-feedback.done')?.textContent?.trim() || '';
        const deleted = holder.querySelector('.shift-todo-feedback.deleted')?.textContent?.trim() || '';
        holder.querySelectorAll('.shift-todo-feedback, .shift-todo-arrow, .shift-todo-five-s-link').forEach(el => el.remove());
        let text = this.stripShiftNoteHtml(holder.innerHTML).replace(/\s+/g, ' ').trim() || (row.text || '').trim() || '本文なし';
        if (text.length > 90) text = `${text.slice(0, 90)}...`;
        const todoSteps = [
            request ? '依頼' : '',
            progress ? '対応中' : '',
            done ? '完了' : '',
            deleted ? '削除' : ''
        ].filter(Boolean);
        const todoHtml = todoSteps.length ? `<span class="five-s-compact-todo">ToDo: ${this.escapeHtml(todoSteps.join('→'))}</span>` : '';
        return `${this.escapeHtml(text)}${todoHtml}`;
    }

    getFiveSPendingCounts(rows) {
        const pendingRows = rows.filter(row => row.todoStatus.openCount > 0);
        return { records: pendingRows.length, todos: pendingRows.reduce((count, row) => count + row.todoStatus.openCount, 0) };
    }

    renderFiveSConditionBar({ range, filters, photosOnly, pendingOnly, rows, pending }) {
        const shiftLabels = {
            all: '全シフト',
            shared: '共通',
            day: '昼勤',
            night: '夜勤'
        };
        const chips = [
            range?.label || '全期間',
            shiftLabels[filters.shift] || filters.shift || '全シフト',
            filters.assignee === '__unset__'
                ? '5S担当未設定'
                : (filters.assignee && filters.assignee !== 'all' ? `5S担当: ${this.getKanbanTodoWorkerName(filters.assignee)}` : '5S担当すべて')
        ];
        if (filters.group) chips.push(`グループ: ${filters.group}`);
        if (filters.query) chips.push(`検索: ${filters.query}`);
        if (photosOnly) chips.push('写真あり');
        if (pendingOnly) chips.push('未完了ToDoのみ');
        if (filters.review && filters.review !== 'all') chips.push(document.getElementById('fiveS-filter-review').selectedOptions[0].textContent);
        const photoCount = rows.reduce((sum, row) => sum + row.photos.length, 0);
        return `
            <div class="five-s-condition-bar">
                <div class="five-s-condition-main">
                    <div class="five-s-condition-period">
                        <i class="fa-regular fa-calendar"></i>
                        <span>表示条件</span>
                        <b>${this.escapeHtml(range?.label || '全期間')}</b>
                    </div>
                    <div class="five-s-condition-chips">
                        ${chips.map(chip => `<span>${this.escapeHtml(chip)}</span>`).join('')}
                    </div>
                </div>
                <div class="five-s-condition-summary">
                    <b>${rows.length.toLocaleString()}</b><span>件</span>
                    <b>${photoCount.toLocaleString()}</b><span>枚</span>
                    <b>${pending.todos.toLocaleString()}</b><span>件の未完了ToDo</span>
                    <button type="button" class="secondary-btn" onclick="app.clearFiveSManagementFilters()">
                        <i class="fa-solid fa-filter-circle-xmark"></i> 条件リセット
                    </button>
                </div>
            </div>
        `;
    }

    clearFiveSManagementFilters(selectedPeriod = 'all', render = true) {
        const period = document.getElementById('fiveS-filter-period');
        const photos = document.getElementById('fiveS-filter-photos');
        const pending = document.getElementById('fiveS-filter-pending');
        const shift = document.getElementById('fiveS-filter-shift');
        const assignee = document.getElementById('fiveS-filter-assignee');
        const group = document.getElementById('fiveS-filter-group');
        const query = document.getElementById('fiveS-filter-query');
        if (period) period.value = selectedPeriod;
        if (photos) photos.checked = false;
        if (pending) pending.checked = false;
        const review = document.getElementById('fiveS-filter-review');
        if (review) review.value = 'all';
        if (shift) shift.value = 'all';
        if (assignee) assignee.value = 'all';
        if (group) group.value = '';
        if (query) query.value = '';
        if (render) this.renderFiveSManagement();
    }

    renderFiveSManagement() {
        this._fiveSPhotoObserver?.disconnect();
        const period = document.getElementById('fiveS-filter-period')?.value || 'all';
        const photosOnly = !!document.getElementById('fiveS-filter-photos')?.checked;
        const pendingOnly = !!document.getElementById('fiveS-filter-pending')?.checked;
        const range = this.getNotebookSearchDateRange(period);
        const baseRows = this.collectFiveSNotebookRows(period, photosOnly);
        this.updateFiveSAssigneeFilterOptions(baseRows);
        const filters = this.getFiveSManagementFilters();
        const allRows = this.fiveSReviewedRows(baseRows)
            .filter(row => this.matchesFiveSManagementFilters(row, filters));
        const rows = pendingOnly ? allRows.filter(row => row.todoStatus.openCount > 0) : allRows;
        const summary = document.getElementById('fiveS-summary');
        const list = document.getElementById('fiveS-list');
        this.renderFiveSJumpOriginNotice();
        if (summary) {
            const photoCount = rows.reduce((sum, row) => sum + row.photos.length, 0);
            const pending = this.getFiveSPendingCounts(allRows);
            const doneCount = allRows.filter(row => row.todoStatus.key === 'done').length;
            summary.innerHTML = `
                ${this.renderFiveSConditionBar({ range, filters, photosOnly, pendingOnly, rows, pending })}
                <div><b>${this.escapeHtml(range.label)}</b></div>
                <div><span>${rows.length}</span>件の5S履歴</div>
                <div><span>${photoCount}</span>枚の写真</div>
                <div>未完了ToDo <span>${pending.todos}</span>件（5S記録${pending.records}件）</div>
                <div>完了した5S記録 <span>${doneCount}</span>件</div>
                ${this.renderFiveSBulkAssigneeControl(rows)}
            `;
        }
        this.renderFiveSMonthlyReport();
        if (!list) return;
        if (!rows.length) {
            list.innerHTML = '<div class="five-s-empty">該当する5S履歴はありません。</div>';
            this.highlightFiveSManagementRow(list);
            return;
        }
        const previews = [];
        const notebookTargets = [], reissues = [];
        const renderFiveSCard = (row, options = {}) => {
            const renderImage = (photo, label) => {
                const index = previews.push({ row, photo }) - 1;
                return `<img data-five-s-preview="${index}" alt="${this.escapeHtml(photo.caption || label)}">`;
            };
            const relatedTodos = row.related || this.getFiveSRowRelatedTodos(row);
            const todoJumpTarget = relatedTodos.find(todo => todo.isRequest && this.getKanbanRequestRecipients(todo).needsReissue)
                || relatedTodos.find(todo => !todo.archived && todo.status !== 'done')
                || relatedTodos.find(todo => !todo.archived) || relatedTodos[0];
            const todoAssigneeLabel = todoJumpTarget ? this.getKanbanTodoAssigneeLabel(todoJumpTarget, 3) : '';
            const todoJumpLabel = todoJumpTarget ? this.getKanbanTodoJumpLabel(todoJumpTarget, relatedTodos.length) : '';
            const relatedTodoIds = relatedTodos.map(todo => todo.id).filter(id => id != null && id !== '').join(' ');
            const todoOptionsHtml = relatedTodos.length > 1 ? `
                <div class="five-s-todo-options">
                    ${relatedTodos.map(todo => `
                        <button type="button" onclick="app.openKanbanTodoFromSearch('${this.escapeJs(todo.id)}', false)">
                            <i class="fa-solid fa-arrow-up-right-from-square"></i>
                            <span>${this.escapeHtml(this.getKanbanTodoJumpLabel(todo))}</span>
                        </button>
                    `).join('')}
                </div>
            ` : '';
            const pairs = this.getFiveSPhotoComparePairs(row.photos);
            const previewPairs = pairs.slice(0, 3);
            const previewIndexes = new Set(previewPairs.flatMap(({ before, after }) => [before?.index, after?.index]));
            const otherPhotos = row.photos.filter((photo, index) => !previewIndexes.has(index));
            const compareHtml = this.renderFiveSPhotoCompare(row, previewPairs, renderImage);
            const photoDataAttrs = `data-five-s-photo-date="${this.escapeHtml(row.dateStr || '')}" data-five-s-photo-shift="${this.escapeHtml(row.shift || '')}" data-five-s-photo-row-id="${this.escapeHtml(row.rowId ?? '')}" data-five-s-photo-source-index="${this.escapeHtml(row.sourceIndex)}" data-five-s-photo-shared="${row.shared ? 'true' : 'false'}"`;
            const photosHtml = otherPhotos.length ? `
                <div class="five-s-photos">
                    <div class="five-s-photo-section-title"><i class="fa-solid fa-images"></i> 写真編集</div>
                    ${otherPhotos.map(photo => `
                        <figure class="five-s-photo-open" ${photoDataAttrs} title="写真編集を開く">
                            <span class="five-s-photo-edit-badge"><i class="fa-solid fa-pen"></i> 編集</span>
                            ${renderImage(photo, '5S写真')}
                            ${photo.marks?.length ? `<span class="five-s-photo-mark-badge"><i class="fa-solid fa-pen"></i> 注記あり</span>` : ''}
                            ${photo.caption ? `<figcaption>${this.escapeHtml(photo.caption)}</figcaption>` : ''}
                        </figure>
                    `).join('')}
                </div>
            ` : '';
            const statusTitle = row.todoStatus.count
                ? `ToDo ${row.todoStatus.count}件 / 未完了 ${row.todoStatus.openCount}件 / 完了 ${row.todoStatus.doneCount}件`
                : 'この5S履歴から作成したToDoはありません';
            const statusLabelsHtml = this.renderFiveSStatusLabels(row, relatedTodos, pairs);
            return `
                <article class="five-s-card ${options.pinned ? 'five-s-card-pinned' : ''} ${row.fiveSAssigneeId ? '' : 'five-s-card-assignee-unset'} ${row.todoStatus.key === 'done' ? 'five-s-card-done' : ''}" data-five-s-row-id="${this.escapeHtml(String(row.rowId ?? ''))}" data-five-s-date="${this.escapeHtml(row.dateStr || '')}" data-five-s-shift="${this.escapeHtml(row.shift || '')}" data-five-s-todo-ids="${this.escapeHtml(relatedTodoIds)}">
                    ${options.pinned ? '<div class="five-s-pinned-label"><i class="fa-solid fa-thumbtack"></i> 移動先の対象</div>' : ''}
                    <div class="five-s-card-main">
                        <div class="five-s-meta">
                            <span class="five-s-stamp">5S</span>
                            ${row.todoStatus.key === 'none' ? '' : `<span class="five-s-todo-status ${this.escapeHtml(row.todoStatus.key)}" title="${this.escapeHtml(statusTitle)}">${this.escapeHtml(row.todoStatus.label)}</span>`}
                            <b>${this.escapeHtml(row.dateStr)}</b>
                            <span class="shift-notebook-badge ${this.escapeHtml(row.shift)}">${this.escapeHtml(row.shiftLabel.stamp)}</span>
                            <span class="shift-row-group-badge">${this.escapeHtml(row.group)}</span>
                            ${row.shared ? '<span class="shift-row-group-badge">貫通</span>' : ''}
                            ${todoJumpTarget ? `<span class="five-s-todo-assignees" title="ToDo担当: ${this.escapeHtml(todoAssigneeLabel)}"><i class="fa-solid fa-user-check"></i> ${this.escapeHtml(todoAssigneeLabel)}</span>` : ''}
                            ${this.renderFiveSAssigneeSelect(row)}
                            ${statusLabelsHtml}
                        </div>
                        <div class="five-s-text">${this.renderFiveSCompactText(row)}</div>
                        ${relatedTodos.filter(todo => todo.isRequest && this.getKanbanRequestRecipients(todo).needsReissue).map(todo => `
                            <form class="five-s-reissue" data-reissue="${reissues.push({row,todo})-1}">
                                <div><strong></strong><span></span></div>
                                <select required><option value="">再依頼先を選択</option></select>
                                <button type="submit" class="primary-btn" disabled>再依頼する</button>
                                <small role="status"></small>
                            </form>`).join('')}
                        ${photosHtml}
                        ${compareHtml}
                    </div>
                    <div class="five-s-card-actions">
                        <button type="button" class="secondary-btn compact-icon-btn" title="ToDo作成" onclick="app.openFiveSTodoRequest('${this.escapeJs(row.dateStr)}', '${this.escapeJs(row.shift)}', '${this.escapeJs(row.rowId)}', ${row.sourceIndex}, ${row.shared})">
                            <i class="fa-solid fa-list-check"></i><span>ToDo</span>
                        </button>
                        ${todoJumpTarget ? `<button type="button" class="secondary-btn five-s-todo-jump-btn" onclick="app.openKanbanTodoFromSearch('${this.escapeJs(todoJumpTarget.id)}', false)">
                            <i class="fa-solid fa-arrow-up-right-from-square"></i> ${this.escapeHtml(todoJumpLabel)}
                        </button>` : ''}
                        ${todoOptionsHtml}
                        <button type="button" class="secondary-btn compact-icon-btn" title="連絡帳へ" data-five-s-notebook="${notebookTargets.push(row) - 1}">
                            <i class="fa-solid fa-book-open"></i><span>連絡帳</span>
                        </button>
                    </div>
                </article>
            `;
        };
        const targetRow = this.getFiveSManagementHighlightRow(rows);
        const pinnedHtml = targetRow ? `<div class="five-s-pinned-wrap">${renderFiveSCard(targetRow, { pinned: true })}</div>` : '';
        list.innerHTML = `${pinnedHtml}${rows.map(row => renderFiveSCard(row)).join('')}`;
        for (const form of list.querySelectorAll('.five-s-reissue')) {
            const { row, todo } = reissues[Number(form.dataset.reissue)];
            this.bindFiveSReissue(form,row,todo);
        }
        for (const button of list.querySelectorAll('[data-five-s-notebook]')) {
            const target = notebookTargets[Number(button.dataset.fiveSNotebook)];
            button.onclick = () => this.openFiveSNotebookRow(target);
        }
        this.loadFiveSPhotoPreviews(list, previews);
        this.bindFiveSPhotoOpeners();
        this.highlightFiveSManagementRow(list);
    }

    openFiveSNotebookRow({ dateStr, shift, shared, rowId, sourceRow }) {
        const day = store.activeData.shiftNotebooks?.[dateStr];
        const rows = shared ? day?.sharedRows || [] : this.getShiftNotebookRowsAndMembers(day?.[shift]).rows;
        const row = rowId === '' ? rows.find(item => item === sourceRow) : rows.find(item => String(item?.id) === String(rowId));
        if (!row?.fiveS) {
            this.showToast('この5S記録は移動または削除されました。', 'warning');
            return this.renderFiveSManagement();
        }
        const index = this.getShiftNotebookRowsForShift(day, shift).rows.indexOf(row);
        return this.openShiftNotebookModal(dateStr, shift, index);
    }

    async getFiveSPhotoSrc(row, photo, department, { embed = false } = {}) {
        const id = this.getNotebookPhotoManagerId(row.dateStr, row.shift, row.shared, row.rowId || row.sourceIndex, photo.attachmentKey, photo.src);
        const item = this.applyPhotoManagerAnnotations({ id, source: 'shift', src: photo.src, marks: photo.marks,
            globalMarks: row.photoCompareMarks, photoIndex: photo.photoIndex, photoCount: row.photoCount }, department);
        if (!item.annotated && (!embed || /^data:image\/(?:jpe?g|png|gif|webp);base64,/i.test(item.src))) return item.src;
        await window.maintenanceLazyFeatures.loadPhotoEffects();
        return this.renderPhotoManagerImageWithMarks(item);
    }

    loadFiveSPhotoPreviews(list, previews) {
        if (!previews.length) return;
        const department = store.activeData;
        const load = async img => {
            const { row, photo } = previews[Number(img.dataset.fiveSPreview)];
            try {
                const src = await this.getFiveSPhotoSrc(row, photo, department);
                if (img.isConnected && store.activeData === department) img.src = src;
            } catch {
                img.alt = '注記付き写真を表示できませんでした';
            }
        };
        const images = list.querySelectorAll('img[data-five-s-preview]');
        if (typeof IntersectionObserver !== 'function') return images.forEach(load);
        this._fiveSPhotoObserver = new IntersectionObserver((entries, observer) => {
            for (const { target, isIntersecting } of entries) {
                if (!isIntersecting) continue;
                observer.unobserve(target);
                if (target.isConnected) load(target);
            }
        });
        images.forEach(img => this._fiveSPhotoObserver.observe(img));
    }

    bindFiveSPhotoOpeners() {
        document.querySelectorAll('.five-s-photo-open').forEach(el => {
            if (el.dataset.boundFiveSPhotoOpen === 'true') return;
            el.dataset.boundFiveSPhotoOpen = 'true';
            el.addEventListener('click', (event) => {
                event.preventDefault();
                event.stopPropagation();
                this.openFiveSPhotoEditor(
                    el.dataset.fiveSPhotoDate || '',
                    el.dataset.fiveSPhotoShift || '',
                    el.dataset.fiveSPhotoRowId || '',
                    Number(el.dataset.fiveSPhotoSourceIndex || -1),
                    el.dataset.fiveSPhotoShared === 'true'
                );
            });
        });
    }

    getFiveSManagementHighlightRow(rows) {
        const rowId = String(this._fiveSHighlightRowId ?? '');
        const source = this._fiveSHighlightSource || {};
        const todoId = String(this._fiveSHighlightTodoId ?? '');
        const matchesSource = row => (!source.dateStr || row.dateStr === source.dateStr)
            && (!source.shift || row.shift === source.shift || row.shared)
            && (typeof source.shared !== 'boolean' || row.shared === source.shared);
        if (rowId) {
            const exact = rows.find(row => String(row.rowId) === rowId && matchesSource(row));
            if (exact) return exact;
        }
        if (todoId) return rows.find(row => this.getFiveSRowRelatedTodos(row).some(todo => String(todo.id) === todoId));
        if (!rowId && source.dateStr && source.shift) return rows.find(matchesSource);
    }

    renderFiveSPhotoCompare(row, pairs, renderImage) {
        if (!pairs.length) return '';
        const photoDataAttrs = `data-five-s-photo-date="${this.escapeHtml(row.dateStr || '')}" data-five-s-photo-shift="${this.escapeHtml(row.shift || '')}" data-five-s-photo-row-id="${this.escapeHtml(row.rowId ?? '')}" data-five-s-photo-source-index="${this.escapeHtml(row.sourceIndex)}" data-five-s-photo-shared="${row.shared ? 'true' : 'false'}"`;
        return `
            <div class="five-s-photo-compare five-s-photo-open" ${photoDataAttrs} title="写真編集を開く">
                <div class="five-s-photo-compare-grid">
                    ${pairs.map(pair => `
                        ${this.renderFiveSPhotoCompareTile(pair, (photo, label) => renderImage(row.photos[photo.index], label))}
                    `).join('')}
                </div>
            </div>
        `;
    }

    openFiveSPhotoEditor(dateStr, shift, rowId = '', sourceIndex = -1, shared = false) {
        const source = this.resolveFiveSNotebookRowSource(dateStr, shift, rowId, sourceIndex, shared);
        if (!source) {
            alert('連絡帳の写真が見つかりませんでした。');
            return;
        }
        const photos = (source.row.photos || [])
            .map((rawPhoto, index) => {
                const photo = this.normalizeShiftNotebookPhoto(rawPhoto);
                if (!photo.src) return null;
                return {
                    ...photo,
                    index,
                    attachmentKey: this.getNotebookPhotoAttachmentKey(rawPhoto, index),
                    role: this.inferShiftPhotoCompareRole(photo.caption || ''),
                    setKey: this.getShiftPhotoCompareSetKey(photo.caption || ''),
                    numbers: this.getShiftPhotoCompareNumbers(photo.caption || ''),
                    orderNumber: this.getShiftPhotoCompareNumbers(photo.caption || '')[0] ?? null,
                    pairNumber: this.getShiftPhotoCompareNumbers(photo.caption || '').length >= 2 ? this.getShiftPhotoCompareNumbers(photo.caption || '')[0] : null,
                    pairStep: this.getShiftPhotoCompareNumbers(photo.caption || '').length >= 2 ? this.getShiftPhotoCompareNumbers(photo.caption || '')[1] : null
                };
            })
            .filter(Boolean);
        if (!photos.length) {
            alert('表示する写真がありません。');
            return;
        }
        const shiftLabel = shared ? { name: '共通' } : this.getShiftNotebookLabel(shift);
        const departmentId = store.data.currentDepartmentId;
        const groupName = source.row.group || '未設定';
        this.openShiftPhotoCompareWithPhotos(photos, {
            source: 'fiveS',
            imageEditKey: `fiveS:${dateStr}:${shift}:${source.rowId}:${shared}`,
            title: `5S写真編集: ${dateStr} / ${shiftLabel.name} / ${groupName}`,
            row: null,
            globalMarks: source.row.photoCompareMarks || [],
            onSync: (context) => {
                if (store.data.currentDepartmentId !== departmentId) throw new Error('編集中の部署が切り替わりました。');
                const current = this.resolveFiveSNotebookRowSource(dateStr, shift, source.rowId, sourceIndex, shared);
                if (!current) throw new Error('編集中の連絡帳の行が見つかりません。');
                const edited = new Map(context.photos.map(photo => [photo.attachmentKey, photo]));
                current.row.photos = current.row.photos.map((original, index) => {
                    const photo = edited.get(this.getNotebookPhotoAttachmentKey(original, index));
                    if (!photo) return original;
                    return { ...(typeof original === 'string' ? {} : original), src: photo.src,
                        caption: photo.caption || '', marks: this.compactShiftPhotoCompareMarkImages(photo.marks) };
                });
                current.row.photoCompareMarks = this.compactShiftPhotoCompareMarkImages(context.globalMarks);
                const saved = store.save();
                if (document.getElementById('fiveS-list')) this.renderFiveSManagement();
                return saved;
            },
            onClose: () => this.showFiveSPhotoSavedNotice()
        });
    }

    renderFiveSPhotoCompareTile(pair, renderImage) {
        const renderSide = (photo, label) => {
            if (!photo?.src) {
                return `<div class="five-s-photo-compare-side missing"><span>${this.escapeHtml(label)}</span><div>${this.escapeHtml(label)}なし</div></div>`;
            }
            return `
                <div class="five-s-photo-compare-side">
                    <span>${this.escapeHtml(label)}</span>
                    ${renderImage(photo, label)}
                </div>
            `;
        };
        return `
            <div class="five-s-photo-compare-pair-tile">
                ${renderSide(pair.before, '対応前')}
                ${renderSide(pair.after, '対応後')}
            </div>
        `;
    }

    getFiveSPhotoComparePairs(photos = []) {
        const groups = new Map();
        (photos || []).forEach((raw, index) => {
            const photo = this.normalizeShiftNotebookPhoto(raw);
            if (!photo.src) return;
            const caption = photo.caption || '';
            let role = this.inferShiftPhotoCompareRole(caption);
            let key = 'caption:' + this.getShiftPhotoCompareSetKey(caption);
            if (role === 'neutral') {
                // The notebook also offers 1/2 and numbered 1-1/1-2 caption pairs.
                const preset = MaintenanceStore.toHalfWidthLower(caption).match(/^(?:(\d{1,3})-)?([12])$/);
                if (!preset) return;
                role = preset[2] === '1' ? 'before' : 'after';
                key = 'number:' + (preset[1] || '');
            }
            if (role !== 'before' && role !== 'after') return;
            if (!groups.has(key)) groups.set(key, { before: [], after: [] });
            groups.get(key)[role].push({ ...photo, index });
        });
        const pairs = [];
        for (const { before, after } of groups.values()) {
            for (let i = 0; i < Math.max(before.length, after.length); i++) {
                pairs.push({ before: before[i] || null, after: after[i] || null });
            }
        }
        return pairs;
    }

    renderFiveSMonthlyReport() {
        const summary = document.getElementById('fiveS-summary');
        if (!summary) return;
        let report = document.getElementById('fiveS-monthly-report');
        if (!report) {
            report = document.createElement('div');
            report.id = 'fiveS-monthly-report';
            report.className = 'five-s-monthly-report';
            summary.after(report);
        }
        const rows = this.fiveSReviewedRows(this.collectFiveSNotebookRows('this_month', false));
        if (!rows.length) {
            report.innerHTML = `
                <div class="five-s-monthly-head">
                    <b><i class="fa-solid fa-chart-line"></i> 今月の5Sレポート</b>
                    <span>今月の5S履歴はまだありません</span>
                </div>
            `;
            return;
        }
        const total = rows.length;
        const photoRows = rows.filter(row => row.photos.length > 0).length;
        const photoCount = rows.reduce((sum, row) => sum + row.photos.length, 0);
        const pairCounts = rows.map(row => this.getFiveSPhotoComparePairs(row.photos).filter(pair => pair.before && pair.after).length);
        const photoPairCount = pairCounts.reduce((sum, count) => sum + count, 0);
        const photoPairRows = pairCounts.filter(count => count > 0).length;
        const doneRows = rows.filter(row => row.todoStatus.key === 'done').length;
        const pending = this.getFiveSPendingCounts(rows);
        const completionRate = Math.round((doneRows / total) * 100);
        const groupCounts = new Map();
        const assigneeCounts = new Map();
        const fiveSAssigneeCounts = new Map();
        rows.forEach(row => {
            groupCounts.set(row.group || '未設定', (groupCounts.get(row.group || '未設定') || 0) + 1);
            const fiveSAssigneeName = row.fiveSAssigneeId ? this.getKanbanTodoWorkerName(row.fiveSAssigneeId) : '未設定';
            fiveSAssigneeCounts.set(fiveSAssigneeName, (fiveSAssigneeCounts.get(fiveSAssigneeName) || 0) + 1);
            this.getFiveSRowRelatedTodos(row).forEach(todo => {
                (todo.assignedTo || []).forEach(id => {
                    const name = this.getKanbanTodoWorkerName(id);
                    assigneeCounts.set(name, (assigneeCounts.get(name) || 0) + 1);
                });
            });
        });
        const topGroups = Array.from(groupCounts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 3);
        const topAssignees = Array.from(assigneeCounts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 3);
        const topFiveSAssignees = Array.from(fiveSAssigneeCounts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 3);
        report.innerHTML = `
            <div class="five-s-monthly-head">
                <b><i class="fa-solid fa-chart-line"></i> 今月の5Sレポート</b>
                <span>完了率 ${completionRate}% / 未完了ToDo ${pending.todos}件（5S記録${pending.records}件）</span>
            </div>
            <div class="five-s-monthly-grid">
                <div><span>5S履歴</span><b>${total}</b></div>
                <div><span>完了</span><b>${doneRows}</b></div>
                <div><span>写真付き</span><b>${photoRows}</b><small>${photoCount}枚</small></div>
                <div><span>前後ペア</span><b>${photoPairCount}</b><small>${photoPairRows}件</small></div>
                <div><span>5S担当者</span><b>${this.escapeHtml(topFiveSAssignees.map(([name, count]) => `${name} ${count}`).join(' / ') || '未設定')}</b></div>
                <div><span>多いグループ</span><b>${this.escapeHtml(topGroups.map(([name, count]) => `${name} ${count}`).join(' / ') || 'なし')}</b></div>
                <div><span>ToDo依頼先</span><b>${this.escapeHtml(topAssignees.map(([name, count]) => `${name} ${count}`).join(' / ') || '未設定')}</b></div>
            </div>
        `;
    }

    renderFiveSJumpOriginNotice() {
        const summary = document.getElementById('fiveS-summary');
        if (!summary) return;
        let notice = document.getElementById('fiveS-jump-origin');
        if (!notice) {
            notice = document.createElement('div');
            notice.id = 'fiveS-jump-origin';
            notice.className = 'five-s-jump-origin';
            summary.before(notice);
        }
        const origin = this._fiveSJumpOrigin;
        if (!origin) {
            notice.hidden = true;
            notice.innerHTML = '';
            return;
        }
        notice.hidden = false;
        const history = (typeof this.getJumpHistory === 'function' ? this.getJumpHistory() : (this._jumpHistory || [])).slice(0, 4);
        const historyHtml = history.length ? `
            <div class="five-s-jump-history">
                <span>移動履歴</span>
                ${history.map((entry, index) => `
                    <button type="button" onclick="app.openJumpHistoryEntry(${index})" title="${this.escapeHtml(this.getJumpHistoryLabel(entry))}">
                        ${this.escapeHtml(this.getJumpHistoryLabel(entry))}
                    </button>
                `).join('')}
            </div>
        ` : '';
        notice.innerHTML = `
            <div class="five-s-jump-origin-main">
                <div>
                    <i class="fa-solid fa-arrow-right-to-bracket"></i>
                    <b>ToDoから移動</b>
                    <span>${this.escapeHtml(origin.title || '無題のToDo')}</span>
                    <small>${this.escapeHtml(origin.status || '未完了')} / ${this.escapeHtml(origin.assignees || '未設定')}</small>
                </div>
                <div class="five-s-jump-origin-actions">
                    ${origin.todoId ? `<button type="button" onclick="app.openKanbanTodoFromSearch('${this.escapeJs(origin.todoId)}', false, { recordJump: false })"><i class="fa-solid fa-arrow-left"></i> ToDoへ戻る</button>` : ''}
                </div>
            </div>
            ${historyHtml}
            <button type="button" class="five-s-jump-origin-close" onclick="app._fiveSJumpOrigin = null; app.renderFiveSJumpOriginNotice()" title="案内を閉じる">
                <i class="fa-solid fa-xmark"></i>
            </button>
        `;
    }

    buildFiveSTodoTitle(row = {}, rowText = '', groupName = '未設定') {
        const text = String(rowText || '').split(/\r?\n/)[0].trim();
        const main = text || '内容確認';
        const photoCount = Array.isArray(row.photos) ? row.photos.length : 0;
        const photoLabel = photoCount ? ` 写真${photoCount}枚` : '';
        return `5S: ${groupName} ${main}${photoLabel}`.slice(0, 80);
    }

    highlightFiveSManagementRow(list) {
        if (!String(this._fiveSHighlightRowId ?? '') && !this._fiveSHighlightSource?.dateStr && !String(this._fiveSHighlightTodoId ?? '')) return;
        const card = list.querySelector('.five-s-card-pinned');
        this._fiveSHighlightRowId = '';
        this._fiveSHighlightSource = null;
        this._fiveSHighlightTodoId = '';
        if (!card) {
            this.showToast('移動先の5S記録は一覧に見つかりませんでした。', 'warning');
            return;
        }
        card.classList.add('five-s-card-highlight');
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => card.classList.remove('five-s-card-highlight'), 6000);
    }

    getFiveSManagementFilters() {
        return {
            review: document.getElementById('fiveS-filter-review')?.value || 'all',
            shift: document.getElementById('fiveS-filter-shift')?.value || 'all',
            assignee: document.getElementById('fiveS-filter-assignee')?.value || 'all',
            group: document.getElementById('fiveS-filter-group')?.value.trim() || '',
            query: document.getElementById('fiveS-filter-query')?.value.trim() || ''
        };
    }

    updateFiveSAssigneeFilterOptions(rows = []) {
        const select = document.getElementById('fiveS-filter-assignee');
        if (!select) return;
        const current = select.value || 'all';
        const ids = Array.from(new Set((rows || []).map(row => row.fiveSAssigneeId || '').filter(Boolean)));
        select.innerHTML = `
            <option value="all">5S担当すべて</option>
            <option value="__unset__">5S担当未設定</option>
            ${ids.map(id => `<option value="${this.escapeHtml(id)}">${this.escapeHtml(this.getKanbanTodoWorkerName(id))}</option>`).join('')}
        `;
        select.value = Array.from(select.options).some(option => option.value === current) ? current : 'all';
    }

    matchesFiveSManagementFilters(row = {}, filters = {}) {
        if (filters.review && filters.review !== 'all' && !row.review?.[filters.review]) return false;
        if (filters.shift && filters.shift !== 'all') {
            if (filters.shift === 'shared') {
                if (!row.shared) return false;
            } else if (row.shift !== filters.shift || row.shared) {
                return false;
            }
        }
        if (filters.assignee && filters.assignee !== 'all') {
            if (filters.assignee === '__unset__') {
                if (row.fiveSAssigneeId) return false;
            } else if (row.fiveSAssigneeId !== filters.assignee) {
                return false;
            }
        }
        if (filters.group && !this.matchesSearchTerms(row.group || '', this.getSearchTerms(filters.group))) return false;
        if (filters.query) {
            const photoText = (row.photos || []).map(photo => photo.caption || '').filter(Boolean).join(' ');
            const assigneeName = row.fiveSAssigneeId ? this.getKanbanTodoWorkerName(row.fiveSAssigneeId) : '';
            const searchable = `${row.dateStr || ''} ${row.shiftLabel?.name || ''} ${row.shiftLabel?.stamp || ''} ${(row.members || []).join(' ')} ${row.group || ''} ${row.tag || ''} ${assigneeName} ${row.text || ''} ${photoText}`;
            if (!this.matchesSearchTerms(searchable, this.getSearchTerms(filters.query))) return false;
        }
        return true;
    }

    async exportFiveSManagementExcel() {
        const department = store.activeData;
        const rows = this.getCurrentFiveSManagementRows();
        if (!rows.length) {
            alert('出力する5S履歴がありません。');
            return;
        }
        const esc = value => this.escapeHtml(value ?? '');
        const boundary = `----=_NextPart_5S_${Date.now()}`;
        const imageParts = [];
        const maxPhotos = rows.reduce((max, row) => Math.max(max, row.photos.length), 0);
        const maxPhotoColumns = Math.max(1, Math.min(8, maxPhotos));
        const hasContinuation = maxPhotos > maxPhotoColumns;
        const locations = new Map();
        const extMap = { 'image/jpeg': 'jpg', 'image/jpg': 'jpg', 'image/png': 'png', 'image/gif': 'gif', 'image/webp': 'webp' };
        try {
            for (const [rowIndex, row] of rows.entries()) {
                for (const [index, photo] of row.photos.entries()) {
                    const src = await this.getFiveSPhotoSrc(row, photo, department, { embed: true });
                    if (store.activeData !== department) throw new Error('部署が切り替わりました。');
                    const match = String(src || '').match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/i);
                    if (!match) throw new Error(`${row.dateStr}の写真${index + 1}を読み込めませんでした。`);
                    const mime = match[1].toLowerCase();
                    const location = `5s_photo_${rowIndex + 1}_${index + 1}.${extMap[mime] || 'jpg'}`;
                    locations.set(photo, location);
                    imageParts.push({ location, mime, data: match[2] });
                }
            }
        } catch (error) {
            this.showToast(`写真付きExcelを出力できませんでした。${error.message || ''}`, 'error');
            return;
        }
        const photoCell = (photo, index) => {
            const location = locations.get(photo);
            if (!location) return '<td class="photo-col"></td>';
            return `
                <td class="photo-col" align="center" valign="middle">
                    ${hasContinuation ? `<small>写真${index + 1}</small>` : ''}
                    <p class="photo-box" align="center"><img src="${location}" width="34" style="width:34px;"></p>
                </td>
            `;
        };
        const recordRows = rows.map(row => {
            const lineCount = Math.max(1, Math.ceil(row.photos.length / maxPhotoColumns));
            const span = lineCount > 1 ? ` rowspan="${lineCount}"` : '';
            const metadata = `
                <td class="date-col"${span}>${esc(row.dateStr)}</td>
                <td class="shift-col"${span}>${esc(row.shiftLabel.name)}</td>
                <td class="group-col"${span}>${esc(row.group)}</td>
                <td class="type-col"${span}>${esc(row.fiveSAssigneeId ? this.getKanbanTodoWorkerName(row.fiveSAssigneeId) : '未設定')}</td>
                <td class="type-col"${span}>${esc(row.tag)}</td>
                <td class="type-col"${span}>${esc([row.todoStatus.label, row.overdueLabel].filter(Boolean).join(' ／ '))}</td>
                <td class="text-col"${span}>${esc(row.text).replace(/\n/g, '<br>')}</td>`;
            return Array.from({ length: lineCount }, (_, line) => {
                const cells = Array.from({ length: maxPhotoColumns }, (_, column) => {
                    const index = line * maxPhotoColumns + column;
                    return photoCell(row.photos[index], index);
                });
                return `<tr class="record-row">${line === 0 ? metadata : ''}${cells.join('')}</tr>`;
            }).join('');
        }).join('');
        const html = `
            <html>
            <head>
                <meta charset="UTF-8">
                <style>
                    @page { margin: 0.35in; mso-page-orientation: landscape; }
                    body { font-family: "Yu Gothic", "Meiryo", sans-serif; }
                    table.five-s-export {
                        border-collapse: collapse;
                        table-layout: fixed;
                        width: ${678 + (maxPhotoColumns * 74)}px;
                    }
                    .five-s-export th {
                        background: #15803d;
                        color: #ffffff;
                        font-weight: 700;
                        text-align: center;
                        vertical-align: middle;
                        border: 1px solid #166534;
                        height: 28px;
                    }
                    .five-s-export td {
                        border: 1px solid #94a3b8;
                        vertical-align: middle;
                        padding: 6px;
                        mso-number-format: "\\@";
                        white-space: normal;
                    }
                    .date-col { width: 88px; text-align: center; }
                    .shift-col { width: 56px; text-align: center; }
                    .group-col { width: 88px; }
                    .type-col { width: 58px; text-align: center; }
                    .text-col { width: 330px; line-height: 1.35; }
                    .photo-col {
                        width: 74px;
                        min-width: 74px;
                        text-align: center;
                        vertical-align: middle;
                        white-space: nowrap;
                        padding-top: 14px;
                        padding-bottom: 14px;
                    }
                    .record-row {
                        height: 46pt;
                        mso-height-source: userset;
                    }
                    .photo-col img {
                        display: inline-block;
                        margin: 0 auto;
                    }
                    .photo-box {
                        width: 100%;
                        height: 42px;
                        line-height: 42px;
                        text-align: center;
                        vertical-align: middle;
                        margin: 0;
                    }
                    .photo-box img {
                        vertical-align: middle;
                    }
                    .date-col, .shift-col, .group-col, .type-col {
                        white-space: nowrap;
                    }
                </style>
            </head>
            <body>
                <table class="five-s-export">
                    <colgroup>
                        <col class="date-col">
                        <col class="shift-col">
                        <col class="group-col">
                        <col class="type-col">
                        <col class="type-col">
                        <col class="type-col">
                        <col class="text-col">
                        ${Array.from({ length: maxPhotoColumns }, () => '<col class="photo-col">').join('')}
                    </colgroup>
                    <thead>
                        <tr>
                            <th>日付</th><th>シフト</th><th>グループ</th><th>5S担当</th><th>区分</th><th>対応状況</th><th>内容</th>
                            ${hasContinuation ? `<th colspan="${maxPhotoColumns}">写真</th>` : Array.from({ length: maxPhotoColumns }, (_, i) => `<th>写真${i + 1}</th>`).join('')}
                        </tr>
                    </thead>
                    <tbody>${recordRows}</tbody>
                </table>
            </body>
            </html>
        `;
        const mhtml = [
            'MIME-Version: 1.0',
            `Content-Type: multipart/related; boundary="${boundary}"`,
            '',
            `--${boundary}`,
            'Content-Type: text/html; charset="UTF-8"',
            'Content-Transfer-Encoding: 8bit',
            'Content-Location: 5S_history.html',
            '',
            html,
            ...imageParts.flatMap(part => [
                '',
                `--${boundary}`,
                `Content-Type: ${part.mime}`,
                'Content-Transfer-Encoding: base64',
                `Content-Location: ${part.location}`,
                '',
                part.data.replace(/(.{76})/g, '$1\n')
            ]),
            '',
            `--${boundary}--`
        ].join('\r\n');
        const blob = new Blob([mhtml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `5S_history_${this.getLocalDateString()}.xls`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    exportFiveSManagementSimpleExcel() {
        const period = document.getElementById('fiveS-filter-period')?.value || 'all';
        const photosOnly = !!document.getElementById('fiveS-filter-photos')?.checked;
        const pendingOnly = !!document.getElementById('fiveS-filter-pending')?.checked;
        const filters = this.getFiveSManagementFilters();
        const rows = this.fiveSReviewedRows(this.collectFiveSNotebookRows(period, photosOnly))
            .filter(row => this.matchesFiveSManagementFilters(row, filters))
            .filter(row => !pendingOnly || row.todoStatus.openCount > 0);
        if (!rows.length) {
            alert('出力する5S履歴がありません。');
            return;
        }
        const esc = value => this.escapeHtml(value ?? '');
        const html = `
            <html>
            <head>
                <meta charset="UTF-8">
                <style>
                    table { border-collapse: collapse; font-family: "Yu Gothic", "Meiryo", sans-serif; }
                    th { background: #15803d; color: #fff; font-weight: 700; text-align: center; }
                    th, td { border: 1px solid #94a3b8; padding: 6px 8px; vertical-align: middle; mso-number-format: "\\@"; }
                    td.text { width: 420px; white-space: normal; }
                    td.center { text-align: center; }
                </style>
            </head>
            <body>
                <table>
                    <thead>
                        <tr>
                            <th>日付</th>
                            <th>シフト</th>
                            <th>グループ</th>
                            <th>5S担当</th>
                            <th>区分</th>
                            <th>対応状況</th>
                            <th>未完了ToDo</th>
                            <th>写真枚数</th>
                            <th>内容</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rows.map(row => `
                            <tr>
                                <td class="center">${esc(row.dateStr)}</td>
                                <td class="center">${esc(row.shiftLabel.name)}</td>
                                <td>${esc(row.group)}</td>
                                <td class="center">${esc(row.fiveSAssigneeId ? this.getKanbanTodoWorkerName(row.fiveSAssigneeId) : '未設定')}</td>
                                <td class="center">${esc(row.tag || '通常')}</td>
                                <td class="center">${esc([row.todoStatus.label, row.overdueLabel].filter(Boolean).join(' ／ '))}</td>
                                <td class="center">${esc(row.todoStatus.openCount)}</td>
                                <td class="center">${esc(row.photos.length)}</td>
                                <td class="text">${esc(row.text || this.stripShiftNoteHtml(row.html || '') || '本文なし').replace(/\n/g, '<br>')}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </body>
            </html>
        `;
        const blob = new Blob(['\ufeff', html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `5S履歴_写真なし_${this.getLocalDateString()}.xls`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    }
    for (const name of Object.getOwnPropertyNames(MaintenanceFiveSMethods.prototype)) {
        if (name !== 'constructor') MaintenanceApp.prototype[name] = MaintenanceFiveSMethods.prototype[name];
    }
})();
