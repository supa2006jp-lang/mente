(function () {
    if (typeof MaintenanceApp === 'undefined') return;

    function monthOfTimestamp(value) {
        if (!value) return '';
        if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value.slice(0, 7);
        const date = new Date(value);
        return Number.isFinite(date.getTime()) ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}` : '';
    }

    function doneBoardEntryTime(todo) {
        const completed = new Date(todo.completedAt || todo.updatedAt || todo.createdAt || 0).getTime() || 0;
        const restored = new Date(todo.restoredAt || 0).getTime() || 0;
        return Math.max(completed, restored);
    }

    function kanbanDeadlineFields(todo) {
        const legacy = String(todo.deadline || todo.dueDate || '');
        const date = String(todo.deadlineDate || todo.dueDate || legacy).slice(0, 10);
        const rawTime = todo.deadlineTime ?? (legacy.slice(0, 10) === date ? legacy.slice(11, 16) : '');
        return { date, time: /^([01]\d|2[0-3]):[0-5]\d$/.test(rawTime) ? rawTime : '' };
    }

    function setKanbanDeadline(todo, date, time) {
        todo.deadlineDate = date;
        todo.deadlineTime = date ? time : '';
        todo.deadline = todo.deadlineTime ? `${date}T${todo.deadlineTime}` : date;
        if (Object.hasOwn(todo, 'dueDate')) todo.dueDate = date;
    }

    function daysInMonth(month) {
        const [year, number] = month.split('-').map(Number);
        return new Date(year, number, 0).getDate();
    }

    function recurringDay(date) {
        if (!/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(date || '')) return null;
        const day = Number(date.slice(-2));
        return day === 31 || day === daysInMonth(date.slice(0, 7)) ? 'last' : day;
    }

    function recurringDate(month, day) {
        if (!day) return '';
        const last = daysInMonth(month);
        return `${month}-${String(day === 'last' ? last : Math.min(day, last)).padStart(2, '0')}`;
    }

    function hasTodoId(id) {
        return id != null && id !== '';
    }

    function sameTodoId(a, b) {
        return hasTodoId(a) && hasTodoId(b) && String(a) === String(b);
    }

    // A different task or a new run of a completed task can use this card.
    // Compare the source identity too, so the same title on another card is fine.
    function duplicateTipTask(modal, title) {
        const source = modal?._tipsSource;
        if (!source || modal._tipsDepartment !== store.data.currentDepartmentId) return false;
        const edit = modal._tipsEdit;
        if (edit && modal.querySelector('#kt-task-status').value === 'done') return false;
        const normalize = value => String(value || '').normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();
        const key = normalize(title);
        return !!key && (store.activeData?.localTodos || []).some(task => task?.tipsSource?.id === source.id
            && task.tipsSource.createdAt === source.createdAt && !task.archived && (!edit || String(task.id) !== edit.id)
            && (task.status || (task.done ? 'done' : 'todo')) !== 'done' && normalize(task.title) === key);
    }

    const tipTaskWarning = 'このカードに同じタイトルの未完了ToDoがあります。別の作業はタイトルを変えて登録してください。';

    function todoTipButton(app, todo) {
        if (!todo?.tipsSource?.id) return '';
        return `<button type="button" class="kt-mini-badge kt-tips-link" data-todo-tip="${app.escapeHtml(String(todo.id))}"
            onclick="event.stopPropagation(); app.openTipsFromTodo(this)"><i class="fa-regular fa-note-sticky" aria-hidden="true"></i> 元のTIPS</button>`;
    }

    const moveRetriesKey = 'maintenance-kanban-move-retries-v1';

    function occurrenceMonth(todo) {
        const { date } = kanbanDeadlineFields(todo);
        return todo.recurringMonth || (hasTodoId(todo.sourceRecurringId) && monthOfTimestamp(todo.createdAt))
            || (recurringDay(date) ? date.slice(0, 7) : '')
            || monthOfTimestamp(todo.createdAt || todo.completedAt || todo.updatedAt);
    }

    class MaintenanceAppTodoMethods extends MaintenanceApp {
    isPendingKanbanTodo(todo) {
        return !todo.archived && (todo.status || (todo.done ? 'done' : 'todo')) !== 'done';
    }

    getPendingTodoRequestCount() {
        const todos = store.activeData?.localTodos || [];
        return todos.filter(todo => todo.isRequest && this.isPendingKanbanTodo(todo)).length;
    }

    compareKanbanTodosForBoard(a, b) {
        const priorityRank = { high: 3, medium: 2, normal: 2, low: 1 };
        const aDeadline = this.getKanbanDeadline(a);
        const bDeadline = this.getKanbanDeadline(b);
        const aTime = aDeadline.date ? aDeadline.overdueAt : Infinity;
        const bTime = bDeadline.date ? bDeadline.overdueAt : Infinity;
        if (aTime !== bTime) return aTime - bTime;

        const priorityOrder = (priorityRank[b.priority] || 2) - (priorityRank[a.priority] || 2);
        if (priorityOrder) return priorityOrder;
        return String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || ''));
    }

    getPendingTodoRequests() {
        const todos = store.activeData?.localTodos || [];
        return todos
            .filter(todo => todo.isRequest && this.isPendingKanbanTodo(todo))
            .sort((a, b) => this.compareKanbanTodosForBoard(a, b));
    }

    updateTodoRequestCountBadge() {
        const badge = document.getElementById('todo-request-count-badge');
        if (!badge) return;
        const count = this.getPendingTodoRequestCount();
        badge.textContent = String(count);
        badge.hidden = count === 0;
        badge.title = `未処理の依頼事項: ${count}件`;
    }

    openPendingTodoRequestPanel(selectedRequests, title = '未処理の依頼事項') {
        this.ensureKanbanTodoState();
        const requests = selectedRequests ?? this.getPendingTodoRequests();
        this.openKanbanPanel(title, `
            <div class="kt-request-panel-list">
                ${requests.map(todo => {
                    const assignees = this.getKanbanTodoAssigneeLabel(todo, Infinity);
                    const requester = todo.requestedBy ? this.getKanbanTodoWorkerName(todo.requestedBy) : '未設定';
                    const statusLabel = this.getKanbanTodoRequestProgress(todo).label;
                    const deadline = todo.deadlineDate ? `${todo.deadlineDate}${todo.deadlineTime ? ` ${todo.deadlineTime}` : ''}` : '期限なし';
                    return `
                        <button type="button" class="kt-request-panel-item" data-request-id="${this.escapeHtml(todo.id)}" onclick="app.openPendingTodoRequest(this.dataset.requestId)">
                            <span class="kt-request-panel-title">${this.escapeHtml(todo.title || '無題')}</span>
                            <span class="kt-request-panel-meta">${this.escapeHtml(statusLabel)} / 依頼先: ${this.escapeHtml(assignees)} / 依頼者: ${this.escapeHtml(requester)}</span>
                            <span class="kt-request-panel-deadline"><i class="fa-solid fa-clock"></i> ${this.escapeHtml(deadline)}</span>
                        </button>
                    `;
                }).join('') || '<p class="kt-muted">該当する依頼はありません</p>'}
            </div>
        `);
    }

    openPendingTodoRequest(todoId) {
        const todo = (store.activeData.localTodos || []).find(item => String(item.id) === String(todoId));
        if (!todo) return;
        const firstAssignee = this.getKanbanRequestRecipients(todo).active[0] || todo.requestedBy || '__all__';
        this.closeKanbanTodoModal();
        this.changeKanbanTodoWorker(firstAssignee);
        this.switchView('todos');
        setTimeout(() => {
            this.highlightKanbanTodoCard(todo.id);
            this.openKanbanTodoModal(todo.status || 'todo', todo.id);
        }, 90);
    }

    openKanbanRequestDashboard() {
        this.ensureKanbanTodoState();
        const now = new Date();
        const requests = this.getPendingTodoRequests();
        const assignedRequests = requests.filter(todo => !this.getKanbanRequestRecipients(todo).needsReissue);
        const reissueCount = requests.length - assignedRequests.length;
        const todoCount = assignedRequests.filter(todo => (todo.status || 'todo') === 'todo').length;
        const progressCount = assignedRequests.filter(todo => (todo.status || 'todo') === 'progress').length;
        const overdueCount = requests.filter(todo => this.getKanbanDeadlineStatus(todo, now) === 'overdue').length;
        const workerCounts = new Map();
        assignedRequests.forEach(todo => {
            const assignees = this.getKanbanRequestRecipients(todo).active;
            (assignees.length ? assignees : ['__unset__']).forEach(id => {
                workerCounts.set(id, (workerCounts.get(id) || 0) + 1);
            });
        });
        const workerRows = Array.from(workerCounts.entries())
            .sort((a, b) => b[1] - a[1] || this.getKanbanTodoWorkerName(a[0]).localeCompare(this.getKanbanTodoWorkerName(b[0]), 'ja'))
            .map(([workerId, count]) => `
                <button type="button" class="kt-request-worker-row" onclick="app.changeKanbanTodoWorker('${this.escapeJs(workerId === '__unset__' ? '__all__' : workerId)}'); app.closeKanbanTodoModal(); app.switchView('todos')">
                    <span>${this.escapeHtml(workerId === '__unset__' ? '未設定' : this.getKanbanTodoWorkerName(workerId))}</span>
                    <b>${count}件</b>
                </button>
            `).join('');

        this.openKanbanPanel('依頼ダッシュボード', `
            <div class="kt-request-dashboard">
                <div class="kt-request-dashboard-stats">
                    <div class="kt-request-stat-card"><span>未完了</span><b>${requests.length}</b></div>
                    <div class="kt-request-stat-card"><span>未処理</span><b>${todoCount}</b></div>
                    <div class="kt-request-stat-card"><span>進行中</span><b>${progressCount}</b></div>
                    ${reissueCount ? `<div class="kt-request-stat-card"><span>再依頼待ち</span><b>${reissueCount}</b></div>` : ''}
                    <div class="kt-request-stat-card danger"><span>期限切れ</span><b id="kt-request-overdue-count">${overdueCount}</b></div>
                </div>
                <section class="kt-request-dashboard-section">
                    <h3>担当者別</h3>
                    <div class="kt-request-worker-list">
                        ${workerRows || '<p class="kt-muted">対応中の担当者はいません</p>'}
                    </div>
                </section>
                <section class="kt-request-dashboard-section">
                    <h3>依頼一覧</h3>
                    <div class="kt-request-panel-list">
                        ${requests.map(todo => {
                            const assignees = this.getKanbanTodoAssigneeLabel(todo, Infinity);
                            const requester = todo.requestedBy ? this.getKanbanTodoWorkerName(todo.requestedBy) : '未設定';
                            const statusLabel = this.getKanbanTodoRequestProgress(todo).label;
                            const deadline = todo.deadlineDate ? `${todo.deadlineDate}${todo.deadlineTime ? ` ${todo.deadlineTime}` : ''}` : '期限なし';
                            const priority = { low: '低', medium: '中', high: '高' }[todo.priority || 'low'] || (todo.priority || '低');
                            return `
                                <button type="button" class="kt-request-panel-item" onclick="app.openPendingTodoRequest('${this.escapeJs(todo.id)}')">
                                    <span class="kt-request-panel-title">${this.escapeHtml(todo.title || '無題')}</span>
                                    <span class="kt-request-panel-meta">${this.escapeHtml(statusLabel)} / 優先度: ${this.escapeHtml(priority)} / 依頼先: ${this.escapeHtml(assignees)} / 依頼者: ${this.escapeHtml(requester)}</span>
                                    <span class="kt-request-panel-deadline"><i class="fa-solid fa-clock"></i> ${this.escapeHtml(deadline)}</span>
                                </button>
                            `;
                        }).join('') || '<p class="kt-muted">未完了の依頼はありません</p>'}
                    </div>
                </section>
            </div>
        `);
        this.scheduleKanbanDeadlineRefresh(now);
    }

    ensureKanbanTodoState() {
        const d = store.activeData;
        if (!Array.isArray(d.localTodos)) d.localTodos = [];
        if (!Array.isArray(d.localTodoLogs)) d.localTodoLogs = [];
        this.syncKanbanTodoWorkersWithCoreMembers(d);

        d.localTodos.forEach(todo => {
            if (!todo.status) todo.status = todo.done ? 'done' : 'todo';
            if (!todo.priority || todo.priority === 'normal') todo.priority = 'medium';
            if ((!todo.deadlineDate || todo.deadlineTime == null) && (todo.deadline || todo.dueDate)) {
                const deadline = hasTodoId(todo.sourceRecurringId) ? kanbanDeadlineFields(todo) : this.getKanbanDeadline(todo);
                todo.deadlineDate = deadline.date;
                todo.deadlineTime = deadline.time;
            }
            if (!Array.isArray(todo.assignedTo)) todo.assignedTo = [];
            if (!Array.isArray(todo.rejectedBy)) todo.rejectedBy = [];
            todo.description = todo.description || '';
            if (todo.archived && !todo.archivedAt) {
                // Earlier manual moves stored their timestamp in updatedAt until the history text was edited.
                const editedInHistory = Array.isArray(todo.changeLog) && todo.changeLog.some(entry => entry.action === '履歴本文更新' && entry.at === todo.updatedAt);
                if (todo.updatedAt && !editedInHistory) {
                    todo.archivedAt = todo.updatedAt;
                } else {
                    const move = d.localTodoLogs.find(log => log.text === `履歴へ移動: 「${todo.title || '無題'}」`
                        && (!todo.completedAt || log.time >= todo.completedAt) && (!todo.updatedAt || log.time <= todo.updatedAt));
                    if (move && !d.localTodos.some(item => item !== todo && (item.title || '無題') === (todo.title || '無題'))) {
                        todo.archivedAt = move.time;
                    }
                }
            }
            if ((todo.status || '') === 'done' && !todo.completedAt) todo.completedAt = todo.updatedAt || todo.createdAt || new Date().toISOString();
        });

        const validWorkerIds = new Set(['__all__', ...d.localTodoWorkers.map(w => w.id)]);
        this.refreshDepartmentPreferences?.();
        const savedWorker = this.readPreference(this.departmentPreferenceKey('kanbanTodoWorkerId'));
        this.kanbanTodoWorkerId = validWorkerIds.has(this.kanbanTodoWorkerId)
            ? this.kanbanTodoWorkerId
            : (validWorkerIds.has(savedWorker) ? savedWorker : d.localTodoWorkers[0]?.id || '__all__');
        return d;
    }

    getKanbanWorkerIdForCoreMemberName(name) {
        return `shift-core-${encodeURIComponent(String(name || '').trim())}`;
    }

    syncKanbanTodoWorkersWithCoreMembers(d = store.activeData) {
        if (!Array.isArray(d.localTodoWorkers)) d.localTodoWorkers = [];
        if (!Array.isArray(d.localTodos)) d.localTodos = [];
        const types = d.shiftNotebookMemberTypes || {};
        const names = this.getShiftNotebookPresetMemberNames ? this.getShiftNotebookPresetMemberNames()
            : [...new Set((d.shiftNotebookGroupPresets || []).flatMap(group => group.members || []).map(name => String(name).trim()).filter(Boolean))];
        if (!names.length && !d.localTodoPastWorkers?.length) {
            if (d.localTodoWorkers.length === 0) d.localTodoWorkers = [{ id: 'default', name: '共通・未設定' }];
            return;
        }
        const known = [...(d.localTodoPastWorkers || []), ...d.localTodoWorkers];
        const byName = new Map(known.map(worker => [worker.name, worker]));
        const taken = new Set(known.map(worker => worker.id));
        d.localTodoWorkers = names.filter(name => types[name] !== 'support').map(name => {
            if (byName.has(name)) return byName.get(name);
            // Reusing a previous name must not reuse its old ToDo assignments.
            const prefix = this.getKanbanWorkerIdForCoreMemberName(name);
            let id = prefix, n = 1;
            while (taken.has(id)) id = prefix + '-' + (++n);
            taken.add(id);
            return {id,name};
        });
        const activeIds = new Set(d.localTodoWorkers.map(worker => worker.id));
        d.localTodoPastWorkers = [...new Map(known.map(worker => [worker.id, worker])).values()]
            .filter(worker => !activeIds.has(worker.id));
    }

    kanbanAgeDays(todo, now = new Date()) {
        const created = todo.createdAt;
        if (!created) return null;
        const raw = String(created);
        const day = raw.slice(0,10);
        if (/^\d{4}-\d\d-\d\d/.test(raw) && !MaintenanceStore.validOrderDay(day)) return null;
        const start = raw === day && MaintenanceStore.validOrderDay(day) ? day : MaintenanceStore.toLocalDateString(new Date(created));
        const days = (Date.parse(MaintenanceStore.toLocalDateString(now)) - Date.parse(start)) / 86400000;
        return Number.isFinite(days) && days >= 0 ? days : null;
    }

    matchesKanbanNoDeadline(todo, now) {
        const filter = this.kanbanNoDeadlineFilter;
        if (!filter || filter === 'all') return true;
        if (!this.isPendingKanbanTodo(todo) || kanbanDeadlineFields(todo).date) return false;
        const age = this.kanbanAgeDays(todo,now);
        if (filter === 'unknown') return age === null;
        return filter === 'none' || (age !== null && age >= Number(filter));
    }

    changeKanbanNoDeadline(value) {
        this.kanbanNoDeadlineFilter = ['none','7','30','unknown'].includes(value) ? value : 'all';
        if (this.kanbanNoDeadlineFilter !== 'all') this.kanbanOverdueOnly = false;
        this.saveBoardFilters();
        this.renderKanbanLocalTodos();
    }

    openKanbanDeadline(button) {
        const card = button.closest('article');
        const todo = store.activeData.localTodos.find(row => String(row.id) === card?.dataset.todoId);
        if (!card?.isConnected || !todo || !this.isPendingKanbanTodo(todo)) return;
        const old = document.getElementById('kt-todo-modal-overlay');
        this.openKanbanTodoModal(todo.status || 'todo', todo.id);
        const date = document.getElementById('kt-task-deadline-date');
        if (date && !old?.contains(date)) {
            date.focus();
            date.scrollIntoView({block:'center'});
        }
    }

    renderKanbanLocalTodos() {
        const now = new Date();
        const d = this.ensureKanbanTodoState();
        const board = document.getElementById('kt-list-todo');
        if (!board) return;
        this.reconcileStoredShiftTodoFeedback?.();
        this.syncKanbanRecurringTodos(now);
        this.autoArchiveCompletedKanbanTodos();

        const workerSelect = document.getElementById('kt-worker-select');
        if (workerSelect) {
            workerSelect.innerHTML = `<option value="__all__" ${this.kanbanTodoWorkerId === '__all__' ? 'selected' : ''}>全員を表示</option>`
                + d.localTodoWorkers.map(w => `<option value="${this.escapeHtml(w.id)}" ${w.id === this.kanbanTodoWorkerId ? 'selected' : ''}>${this.escapeHtml(w.name)}</option>`).join('');
        }
        document.getElementById('kt-overdue-only-btn')?.classList.toggle('active', this.kanbanOverdueOnly);
        document.getElementById('kt-overdue-only-btn')?.setAttribute('aria-pressed', String(!!this.kanbanOverdueOnly));
        const noDeadline = document.getElementById('kt-no-deadline');
        if (noDeadline) {
            noDeadline.value = this.kanbanNoDeadlineFilter || 'all';
            noDeadline.classList.toggle('active', noDeadline.value !== 'all');
        }
        const priorityFilter = document.getElementById('kt-priority-filter');
        if (priorityFilter) priorityFilter.value = this.kanbanTodoPriorityFilter || 'all';
        const requesterOnlyBtn = document.getElementById('kt-requester-only-btn');
        if (requesterOnlyBtn) {
            requesterOnlyBtn.classList.toggle('active', !!this.kanbanRequesterOnly);
            requesterOnlyBtn.setAttribute('aria-pressed', String(!!this.kanbanRequesterOnly));
            requesterOnlyBtn.innerHTML = this.kanbanRequesterOnly
                ? '<i class="fa-solid fa-paper-plane"></i> 依頼中のみ'
                : '<i class="fa-regular fa-paper-plane"></i> 依頼中';
        }
        const filterBanner = document.getElementById('kt-filter-banner');
        if (filterBanner) {
            const filters = [];
            if (noDeadline && noDeadline.value !== 'all') filters.push(this.escapeHtml(noDeadline.selectedOptions[0].textContent) + '・未完了のみ（古い順）');
            if (this.kanbanOverdueOnly) filters.push('<i class="fa-solid fa-triangle-exclamation"></i> 期限切れのみ表示中');
            if (this.kanbanRequesterOnly) filters.push('<i class="fa-solid fa-paper-plane"></i> 自分が依頼したものだけ表示中');
            if (this.kanbanTodoWorkerId === '__all__') filters.push('<i class="fa-solid fa-users"></i> 全員を表示中');
            if ((this.kanbanTodoPriorityFilter || 'all') !== 'all') {
                const priorityLabel = { high: '高', medium: '中', low: '低' }[this.kanbanTodoPriorityFilter] || this.kanbanTodoPriorityFilter;
                filters.push(`<i class="fa-solid fa-filter"></i> 優先度 ${priorityLabel} のみ`);
            }
            if (this.kanbanTodoWorkerId !== '__all__') filters.unshift('担当者 ' + this.escapeHtml(this.getKanbanTodoWorkerName(this.kanbanTodoWorkerId)));
            filterBanner.hidden = filters.length === 0;
            filterBanner.innerHTML = filters.join('<span class="kt-filter-sep"></span>');
            if (this.kanbanTodoWorkerId !== '__all__' || this.kanbanOverdueOnly || this.kanbanRequesterOnly || (noDeadline && noDeadline.value !== 'all')
                || (this.kanbanTodoPriorityFilter || 'all') !== 'all') {
                const clear = document.createElement('button');
                clear.id = 'kt-clear-filters'; clear.type = 'button'; clear.className = 'secondary-btn';
                clear.textContent = '全員・全条件に戻す';
                clear.onclick = () => { this.resetBoardFilters(); workerSelect?.focus(); };
                filterBanner.append(clear);
            }
            this.refreshSearchConditionSummary?.();
        }
        const shell = document.querySelector('.kt-board-shell');
        shell?.classList.toggle('kt-compact-cards', !!this.kanbanTodoCompactCards);
        const densityBtn = document.getElementById('kt-density-btn');
        if (densityBtn) {
            densityBtn.classList.toggle('active', !!this.kanbanTodoCompactCards);
            densityBtn.textContent = this.kanbanTodoCompactCards ? '標準表示' : 'コンパクト';
        }
        this.renderKanbanWorkloadSummary(d, now);
        this.renderKanbanOverduePin(d, now);
        this.renderKanbanRevealNotice();

        const logList = document.getElementById('kt-log-list');
        if (logList) {
            logList.innerHTML = d.localTodoLogs.slice(0, 6).map(log => `
                <li><span>${this.escapeHtml(this.formatKanbanTodoTime(log.time))}</span>${this.escapeHtml(log.text || '')}</li>
            `).join('') || '<li class="kt-muted">まだログはありません</li>';
        }

        const statusLabels = { todo: 'TO DO', progress: '処理中', done: '処理済' };
        const origin = this._todoBoardOrigin;
        const revealId = origin?.department === store.data.currentDepartmentId ? String(origin.todoId) : null;
        ['todo', 'progress', 'done'].forEach(status => {
            const list = document.getElementById(`kt-list-${status}`);
            if (!list) return;
            const items = d.localTodos
                .filter(todo => (todo.status || 'todo') === status)
                .filter(todo => (!todo.archived && String(todo.id) === revealId) ||
                    (this.isKanbanTodoVisible(todo) && this.isKanbanRequesterOnlyVisible(todo) &&
                    this.isKanbanTodoPriorityVisible(todo) && this.matchesKanbanNoDeadline(todo,now)
                        && (!this.kanbanOverdueOnly || this.getKanbanDeadlineStatus(todo, now) === 'overdue')))
                .sort((a, b) => {
                    const ageOrder = this.kanbanNoDeadlineFilter && this.kanbanNoDeadlineFilter !== 'all'
                        ? (this.kanbanAgeDays(b,now) ?? -1) - (this.kanbanAgeDays(a,now) ?? -1) : 0;
                    return ageOrder || this.compareKanbanTodosForBoard(a,b);
                });
            document.getElementById(`kt-count-${status}`)?.replaceChildren(document.createTextNode(String(items.length)));
            const emptyText = this.kanbanOverdueOnly ? '期限切れタスクはありません' : `${statusLabels[status]} は空です`;
            list.innerHTML = items.length ? items.map(todo => this.renderKanbanTodoCard(todo, now)).join('') : `<div class="kt-empty">${emptyText}</div>`;
        });
        const historyCountBadge = document.getElementById('kt-history-count-badge');
        if (historyCountBadge) {
            historyCountBadge.textContent = String(d.localTodos.filter(todo => todo.archived).length);
        }
        this.updateTodoRequestCountBadge();
        this.scheduleKanbanDeadlineRefresh(now);
        if (document.querySelector('.kt-board-shell.kt-fit-mode')) {
            clearTimeout(this._kanbanFitTimer);
            this._kanbanFitTimer = setTimeout(() => this.adjustKanbanTodoFit(), 60);
        }
    }

    toggleKanbanTodoDensity() {
        this.kanbanTodoCompactCards = !this.kanbanTodoCompactCards;
        localStorage.setItem('kanban_todo_compact_cards', String(this.kanbanTodoCompactCards));
        this.renderKanbanLocalTodos();
    }

    renderKanbanWorkloadSummary(d = this.ensureKanbanTodoState(), now = new Date()) {
        const container = document.getElementById('kt-workload-summary');
        if (!container) return;
        const workers = d.localTodoWorkers || [];
        if (!workers.length) {
            container.innerHTML = '';
            return;
        }
        container.innerHTML = workers.map(worker => {
            const related = (d.localTodos || []).filter(todo => {
                if (todo.archived || (todo.rejectedBy || []).includes(worker.id)) return false;
                const assigned = todo.assignedTo || [];
                return assigned.includes(worker.id) || assigned.includes('all') || (!assigned.length && todo.requestedBy === worker.id);
            });
            const pending = related.filter(todo => (todo.status || 'todo') !== 'done');
            const overdue = pending.filter(todo => this.getKanbanDeadlineStatus(todo, now) === 'overdue');
            const progress = pending.filter(todo => (todo.status || 'todo') === 'progress');
            return `
                <button type="button" class="kt-workload-card ${overdue.length ? 'danger' : ''} ${this.kanbanTodoWorkerId === worker.id ? 'active' : ''}" onclick="app.changeKanbanTodoWorker('${this.escapeJs(worker.id)}')">
                    <span>${this.escapeHtml(worker.name)}</span>
                    <b>未完了 ${pending.length}</b>
                    <small>期限切れ ${overdue.length} / 処理中 ${progress.length}</small>
                </button>
            `;
        }).join('');
    }

    renderKanbanOverduePin(d = this.ensureKanbanTodoState(), now = new Date()) {
        const container = document.getElementById('kt-overdue-pin');
        if (!container) return;
        if (this.kanbanNoDeadlineFilter && this.kanbanNoDeadlineFilter !== 'all') {
            container.hidden = true;
            container.replaceChildren();
            return;
        }
        const overdue = (d.localTodos || [])
            .filter(todo => !todo.archived && (todo.status || 'todo') !== 'done')
            .filter(todo => this.isKanbanTodoVisible(todo))
            .filter(todo => this.isKanbanTodoPriorityVisible(todo))
            .filter(todo => this.getKanbanDeadlineStatus(todo, now) === 'overdue')
            .sort((a, b) => this.compareKanbanTodosForBoard(a, b))
            .slice(0, 6);
        container.hidden = overdue.length === 0;
        container.innerHTML = overdue.length ? `
            <div class="kt-overdue-pin-head"><i class="fa-solid fa-triangle-exclamation"></i><b>期限切れ固定</b><span>${overdue.length}件を先頭に表示</span></div>
            <div class="kt-overdue-pin-list">
                ${overdue.map(todo => `
                    <button type="button" onclick="app.openKanbanTodoModal('${this.escapeJs(todo.status || 'todo')}', '${this.escapeJs(todo.id)}')">
                        <b>${this.escapeHtml(todo.title || '無題')}</b>
                        <span>${this.escapeHtml([todo.deadlineDate, todo.deadlineTime].filter(Boolean).join(' '))} / ${this.escapeHtml(this.getKanbanTodoAssigneeLabel(todo, 2))}</span>
                    </button>
                `).join('')}
            </div>
        ` : '';
    }

    toggleKanbanTodoFit() {
        const shell = document.querySelector('.kt-board-shell');
        const button = document.getElementById('kt-fit-btn');
        const board = document.querySelector('.kt-kanban');
        if (!shell || !board) return;
        if (shell.classList.contains('kt-fit-mode')) {
            shell.classList.remove('kt-fit-mode');
            shell.style.removeProperty('--kt-fit-scale');
            board.style.removeProperty('height');
            board.style.removeProperty('width');
            button?.classList.remove('active');
            if (button) button.innerHTML = '<i class="fa-solid fa-compress"></i> Fit';
            return;
        }
        shell.classList.add('kt-fit-mode');
        button?.classList.add('active');
        if (button) button.innerHTML = '<i class="fa-solid fa-up-right-and-down-left-from-center"></i> Reset';
        this.adjustKanbanTodoFit();
    }

    saveBoardFilters() {
        for (const [key, value] of [
            ['kanbanTodoWorkerId', this.kanbanTodoWorkerId ?? '__all__'],
            ['kanban_todo_priority_filter', this.kanbanTodoPriorityFilter || 'all'],
            ['kanban_overdue_only', !!this.kanbanOverdueOnly],
            ['kanban_no_deadline', this.kanbanNoDeadlineFilter || 'all'],
            ['kanban_requester_only', !!this.kanbanRequesterOnly]
        ]) this.writePreference(this.departmentPreferenceKey(key), value);
    }

    resetBoardFilters(render = true) {
        this.kanbanTodoWorkerId = '__all__';
        this.kanbanOverdueOnly = this.kanbanRequesterOnly = false;
        this.kanbanNoDeadlineFilter = 'all';
        this.kanbanTodoPriorityFilter = 'all';
        this.saveBoardFilters();
        if (render) this.renderKanbanLocalTodos();
    }

    toggleKanbanOverdueOnly(force = null) {
        this.kanbanOverdueOnly = force === null ? !this.kanbanOverdueOnly : !!force;
        if (this.kanbanOverdueOnly) this.kanbanNoDeadlineFilter = 'all';
        this.saveBoardFilters();
        document.getElementById('kt-overdue-only-btn')?.classList.toggle('active', this.kanbanOverdueOnly);
        this.renderKanbanLocalTodos();
    }

    toggleKanbanRequesterOnly(force = null) {
        this.kanbanRequesterOnly = force === null ? !this.kanbanRequesterOnly : !!force;
        this.writePreference(this.departmentPreferenceKey('kanban_requester_only'), String(!!this.kanbanRequesterOnly));
        this.renderKanbanLocalTodos();
    }

    changeKanbanTodoPriorityFilter(priority = 'all') {
        this.kanbanTodoPriorityFilter = ['all', 'high', 'medium', 'low'].includes(priority) ? priority : 'all';
        this.writePreference(this.departmentPreferenceKey('kanban_todo_priority_filter'), this.kanbanTodoPriorityFilter);
        this.renderKanbanLocalTodos();
    }

    adjustKanbanTodoFit() {
        const shell = document.querySelector('.kt-board-shell.kt-fit-mode');
        const board = shell?.querySelector('.kt-kanban');
        const viewport = document.querySelector('.viewport');
        if (!shell || !board || !viewport) return;
        shell.style.setProperty('--kt-fit-scale', '1');
        board.style.removeProperty('height');
        board.style.removeProperty('width');
        requestAnimationFrame(() => {
            const shellRect = shell.getBoundingClientRect();
            const boardRect = board.getBoundingClientRect();
            const viewportRect = viewport.getBoundingClientRect();
            const availableHeight = Math.max(260, viewportRect.bottom - boardRect.top - 10);
            const availableWidth = Math.max(420, shellRect.width - 12);
            const neededHeight = Math.max(board.scrollHeight, boardRect.height);
            const neededWidth = Math.max(board.scrollWidth, boardRect.width);
            const scale = Math.max(0.35, Math.min(1, availableHeight / neededHeight, availableWidth / neededWidth));
            shell.style.setProperty('--kt-fit-scale', scale.toFixed(3));
            board.style.height = `${Math.ceil(neededHeight * scale)}px`;
            board.style.width = scale < 1 ? `${Math.ceil(100 / scale)}%` : '';
        });
    }

    getKanbanRecurringPlan(todos, month) {
        const series = new Map(), repairs = [], additions = [];
        for (const todo of todos) {
            const hasSource = hasTodoId(todo.sourceRecurringId);
            if (!hasSource && (!todo.isRecurring || !hasTodoId(todo.id))) continue;
            const id = String(hasSource ? todo.sourceRecurringId : todo.id);
            if (!series.has(id)) series.set(id, []);
            series.get(id).push(todo);
        }
        for (const [id, members] of series) {
            members.sort((a, b) => occurrenceMonth(b).localeCompare(occurrenceMonth(a))
                || String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
            const latest = members[0];
            const root = members.find(todo => sameTodoId(todo.id, id)) || members[members.length - 1];
            const originalDay = root.recurringDay || recurringDay(kanbanDeadlineFields(root).date);
            for (const todo of members) {
                const { date, time } = kanbanDeadlineFields(todo);
                if (!hasTodoId(todo.sourceRecurringId) || !recurringDay(date)) continue;
                const dueMonth = date.slice(0, 7);
                if (Number(date.slice(-2)) > daysInMonth(dueMonth)) {
                    repairs.push({ todo, before: date, date: recurringDate(dueMonth, 'last'), time });
                }
            }
            const lastMonth = occurrenceMonth(latest);
            const finished = latest.status === 'done' || latest.status === 'archived' || (!latest.status && latest.done);
            if (!latest.isRecurring || !finished || !lastMonth || lastMonth >= month
                || members.some(todo => todo.lastRecurringMonth === month)) continue;
            const completedMonth = monthOfTimestamp(latest.completedAt || latest.updatedAt || latest.createdAt);
            // Closing last month's task this month still leaves this month's occurrence due.
            if (completedMonth > month) continue;
            const { date, time } = kanbanDeadlineFields(latest);
            const dueMonth = date.slice(0, 7);
            let day = recurringDay(date);
            if (day && originalDay && recurringDate(dueMonth, day) === recurringDate(dueMonth, originalDay)) day = originalDay;
            if (day && latest.recurringDay) day = latest.recurringDay;
            additions.push({ source: latest, id, day, date: recurringDate(month, day), time });
        }
        return { repairs, additions };
    }

    syncKanbanRecurringTodos(now = new Date()) {
        const department = store.data.currentDepartmentId;
        this._recurringTodoSaves ??= new Map();
        if (this._recurringTodoSaves.has(department)) return this._recurringTodoSaves.get(department);
        const month = this.getLocalDateString(now).slice(0, 7);
        if (store.storageLock) return;
        const activeLedger = store.DB_NAME;
        const plan = this.getKanbanRecurringPlan(store.activeData.localTodos || [], month);
        if (!plan.repairs.length && !plan.additions.length) return;
        const save = store.runAtomicSaveBatch(() => {
            if (store.data.currentDepartmentId !== department || activeLedger !== store.DB_NAME) return false;
            const todos = store.activeData.localTodos;
            const { repairs, additions } = this.getKanbanRecurringPlan(todos, month);
            const deadline = (date, time) => date && time ? `${date}T${time}` : date;
            for (const { todo, before, date, time } of repairs) {
                if (todo.dueDate && String(todo.dueDate).slice(0, 10) === before) todo.dueDate = date;
                todo.deadlineDate = date;
                todo.deadlineTime = time;
                todo.deadline = deadline(date, time);
            }
            const timestamp = now.toISOString();
            for (const { source, id, day, date, time } of additions) {
                todos.unshift({
                    ...source, id: `kt-${store.generateId()}`, sourceRecurringId: id, recurringMonth: month, recurringDay: day,
                    status: 'todo', done: false, archived: false, completedAt: '', archivedAt: '', restoredAt: '', completionComment: '',
                    rejectedBy: [], changeLog: [], shiftRequestFeedbackProgress: false, shiftRequestFeedbackDone: false,
                    shiftRequestSource: null, shiftRequestStatusAt: '', shiftRequestStatusBy: '',
                    assignedTo: [...(source.assignedTo || [])], createdAt: timestamp, updatedAt: timestamp, lastRecurringMonth: '',
                    deadlineDate: date, deadlineTime: time, deadline: deadline(date, time), ...(source.dueDate ? { dueDate: date } : {})
                });
                source.lastRecurringMonth = month;
            }
            if (additions.length) this.addKanbanTodoLog(`定期タスクを補充: ${additions.map(item => item.source.title || '無題').join('、')}`);
            return repairs.length > 0 || additions.length > 0;
        }).catch(error => {
            this.showToast?.(`定期ToDoを保存できませんでした。${error.message}`, 'warning');
            return false;
        }).finally(() => this._recurringTodoSaves.delete(department)).then(changed => {
            if (changed && store.data.currentDepartmentId === department && activeLedger === store.DB_NAME) {
                if (this.currentView === 'calendar') {
                    this.renderCalendar();
                    document.querySelector('#modal-overlay:not(.hidden) #modal-content')?.refreshCalendarDay?.();
                }
                if (this.currentView === 'todos') this.renderKanbanLocalTodos();
                if (this.currentView === 'dashboard') this.renderDashboard();
            }
            return changed;
        });
        this._recurringTodoSaves.set(department, save);
        return save;
    }

    getKanbanAutoArchiveCandidates(todos, now) {
        const week = 7 * 24 * 60 * 60 * 1000;
        const done = todos.filter(todo => !todo.archived && todo.status === 'done')
            .sort((a, b) => doneBoardEntryTime(a) - doneBoardEntryTime(b));
        return done.filter((todo, index) => {
            const entered = doneBoardEntryTime(todo);
            return index < done.length - 5 || (entered > 0 && now - entered >= week);
        });
    }

    autoArchiveCompletedKanbanTodos(retry = false) {
        const todos = this.getKanbanAutoArchiveCandidates(this.ensureKanbanTodoState().localTodos, Date.now());
        const candidates = todos.filter(todo => {
            const state = this._kanbanArchiveStates?.get(todo);
            return !state || (retry && !state.pending);
        });
        if (!candidates.length) return;
        const save = this.saveKanbanTodoArchive(candidates, true);
        if (retry && this.currentView === 'todos') this.renderKanbanLocalTodos();
        return save;
    }

    async saveKanbanTodoArchive(todos, automatic) {
        const data = store.data, departmentId = data.currentDepartmentId;
        const time = new Date(), at = time.toISOString(), logId = `kt-log-${store.generateId()}`;
        const selected = new Map(todos.map(todo => [String(todo.id), doneBoardEntryTime(todo)]));
        const matches = todo => todo.status === 'done' && !todo.archived && selected.get(String(todo.id)) === doneBoardEntryTime(todo);
        const states = this._kanbanArchiveStates ??= new WeakMap();
        const state = { pending: true, automatic };
        for (const todo of todos) states.set(todo, state);
        const onBoard = () => store.data === data && data.currentDepartmentId === departmentId && this.currentView === 'todos';
        if (!automatic && onBoard()) this.renderKanbanLocalTodos();
        try {
            await store.save({ stagedChange: {
                validate: snapshot => {
                    if (data !== store.data || snapshot.currentDepartmentId !== departmentId) throw new Error('作業中の部署が変わりました。');
                    const items = snapshot.deptData[departmentId].localTodos;
                    const eligible = automatic ? this.getKanbanAutoArchiveCandidates(items, time.getTime()) : items;
                    if (eligible.filter(matches).length !== selected.size) throw new Error('処理済みのカードが変更されました。');
                },
                apply: snapshot => {
                    const department = snapshot.deptData[departmentId];
                    const items = department?.localTodos?.filter(matches) || [];
                    if (!items.length) return;
                    for (const todo of items) {
                        todo.archived = true;
                        todo.archivedAt = at;
                        if (!automatic) todo.updatedAt = at;
                    }
                    const titles = items.map(todo => todo.title || '無題');
                    const message = automatic ? `完了タスクを自動で履歴へ移動: ${titles.join('、')}` : `履歴へ移動: 「${titles[0]}」`;
                    this.addKanbanTodoLog(message, department, at, logId);
                }
            } });
        } catch (error) {
            state.pending = false;
            state.error = error.message;
            if (onBoard()) this.renderKanbanLocalTodos();
            return false;
        }
        for (const todo of todos) states.delete(todo);
        if (onBoard()) {
            this.renderKanbanLocalTodos();
            if (automatic) this.showKanbanAutoArchiveNotice(todos.length);
        }
        return true;
    }

    renderKanbanTodoCard(todo, now = new Date()) {
        const priorityLabels = { low: '低', medium: '中', high: '高' };
        const deadlineStatus = this.getKanbanDeadlineStatus(todo, now);
        const deadlineLabel = todo.deadlineDate ? `${todo.deadlineDate}${todo.deadlineTime ? ` ${todo.deadlineTime}` : ''}` : '';
        const requestToLabel = todo.isRequest ? this.getKanbanTodoRequestTargetLabel(todo) : '';
        const requestFromLabel = todo.isRequest ? this.getKanbanTodoWorkerName(todo.requestedBy) : '';
        const isRequesterSide = this.isKanbanTodoRequesterSide(todo);
        const requestProgress = this.getKanbanTodoRequestProgress(todo);
        const requestUpdate = this.getKanbanTodoRequesterUpdate(todo, isRequesterSide);
        const hasShiftSource = !!(todo.isRequest && todo.shiftRequestSource?.dateStr && todo.shiftRequestSource?.shift);
        const hasFiveSSource = hasShiftSource && this.isKanbanTodoFiveSRequest(todo);
        const cardDescription = String(todo.description || '').split(/\r?\n/)[0];
        const archiveNotice = this.getKanbanDoneArchiveNotice(todo);
        const withoutDate = !deadlineLabel && this.isPendingKanbanTodo(todo);
        const age = withoutDate ? this.kanbanAgeDays(todo,now) : null;
        const archive = todo.status === 'done' && this._kanbanArchiveStates?.get(todo);
        const sourceClass = hasFiveSSource ? 'source-five-s' : (hasShiftSource ? 'source-shift' : 'source-normal');
        const completionCommentHtml = todo.status === 'done' && todo.completionComment
            ? `<div class="kt-completion-comment"><i class="fa-solid fa-check"></i> ${this.escapeHtml(todo.completionComment)}</div>`
            : '';
        const move = this.getKanbanMove(todo);
        const showMove = move && move.actor === this.kanbanTodoWorkerId;
        const navigationStamps = [
            todoTipButton(this, todo),
            hasShiftSource ? `<button type="button" class="kt-mini-badge notebook" onclick="event.stopPropagation(); app.openShiftNotebookFromTodoCard('${this.escapeJs(todo.id)}')" title="該当の連絡帳へ移動"><i class="fa-solid fa-book-open"></i> 連絡帳</button>` : '',
            hasFiveSSource ? `<button type="button" class="kt-mini-badge five-s" onclick="event.stopPropagation(); app.openFiveSManagementFromTodoCard('${this.escapeJs(todo.id)}')" title="該当の5S管理へ移動"><i class="fa-solid fa-broom"></i> 5S管理</button>` : ''
        ].join('');
        return `
            <article class="kt-task-card priority-${this.escapeHtml(todo.priority || 'medium')} ${sourceClass} ${todo.isRecurring ? 'type-recurring' : ''} ${todo.isRequest ? 'type-request' : ''} ${isRequesterSide ? 'requester-side' : ''} deadline-${deadlineStatus}"
                data-todo-id="${this.escapeHtml(todo.id)}" draggable="${isRequesterSide ? 'false' : 'true'}"
                ${isRequesterSide ? '' : `ondragstart="app.dragKanbanTodo(event, '${this.escapeJs(todo.id)}')"`}
                onclick="app.openKanbanTodoModal('${this.escapeJs(todo.status || 'todo')}', '${this.escapeJs(todo.id)}')">
                <div class="kt-card-top">
                    ${isRequesterSide ? '<span class="kt-view-only-stamp">確認用</span>' : ''}
                    <span class="kt-priority-badge">${priorityLabels[todo.priority] || '中'}</span>
                    ${todo.isRequest ? `<span class="kt-request-progress ${this.escapeHtml(requestProgress.key)}">${this.escapeHtml(requestProgress.label)}</span>` : ''}
                    ${todo.isRecurring ? '<span class="kt-mini-badge recurring">定期</span>' : ''}
                    ${todo.isRequest ? `<span class="kt-mini-badge request">依頼先: ${this.escapeHtml(requestToLabel)}</span><span class="kt-mini-badge requester">依頼者: ${this.escapeHtml(requestFromLabel)}</span>` : ''}
                    ${requestUpdate}
                    ${navigationStamps}
                    ${isRequesterSide && requestProgress.key !== 'rejected' ? '<span class="kt-requesting-stamp">依頼中</span>' : ''}
                </div>
                <div class="kt-card-title">${this.escapeHtml(todo.title || '無題のタスク')}</div>
                ${cardDescription ? `<div class="kt-card-desc">${this.escapeHtml(cardDescription).slice(0, 80)}</div>` : ''}
                ${completionCommentHtml}
                ${showMove && move.pending ? '<span role="status">移動を保存中…</span>' : ''}
                ${showMove && !move.pending && !isRequesterSide ? `<div role="alert">移動を保存できませんでした。${this.escapeHtml(move.error)}
                    <button type="button" class="secondary-btn kt-move-retry" data-status="${this.escapeHtml(move.status)}" onclick="event.stopPropagation(); app.moveKanbanTodo(this.closest('article').dataset.todoId, this.dataset.status, true)">移動を再試行</button></div>` : ''}
                ${archive?.pending ? '<span role="status">履歴への移動を保存中…</span>' : ''}
                ${archive?.error ? `<div role="alert">履歴へ移動できませんでした。${this.escapeHtml(archive.error)}
                    <button type="button" class="secondary-btn kt-archive-retry" onclick="event.stopPropagation(); ${archive.automatic ? 'app.autoArchiveCompletedKanbanTodos(true)' : 'app.archiveKanbanTodo(this.closest(\'article\').dataset.todoId)'}">履歴への移動を再試行</button></div>` : ''}
                ${withoutDate ? `<div class="kt-no-date${age >= 7 ? ' kt-aging' : ''}">
                    <span>期限なし · ${age === null ? '登録日不明' : age ? '登録から' + age + '日' : '本日登録'}</span>
                    <button type="button" onclick="event.stopPropagation();app.openKanbanDeadline(this)">期限を設定</button>
                </div>` : ''}
                <div class="kt-card-meta">
                    ${deadlineLabel ? `<span><i class="fa-solid fa-clock"></i> ${this.escapeHtml(deadlineLabel)}</span>` : withoutDate ? '' : '<span class="kt-muted">期限なし</span>'}
                    ${archiveNotice}
                    <span class="kt-card-actions">
                        ${hasShiftSource ? `<button type="button" class="kt-card-calendar" onclick="event.stopPropagation(); app.openShiftNotebookFromTodoCard('${this.escapeJs(todo.id)}')" title="依頼元の連絡帳へ戻る"><i class="fa-solid fa-calendar-days"></i></button>` : ''}
                        ${!isRequesterSide && todo.status === 'done' ? `<button type="button" class="kt-card-archive" ${archive?.pending ? 'disabled' : ''} onclick="event.stopPropagation(); app.archiveKanbanTodo('${this.escapeJs(todo.id)}')" title="履歴へ移動"><i class="fa-solid fa-box-archive"></i></button>` : ''}
                        ${!isRequesterSide ? `<button type="button" class="kt-card-delete" onclick="event.stopPropagation(); app.deleteKanbanTodo('${this.escapeJs(todo.id)}')" title="削除"><i class="fa-solid fa-trash-can"></i></button>` : ''}
                    </span>
                </div>
            </article>
        `;
    }

    isKanbanTodoRequesterSide(todo) {
        if (!todo?.isRequest || !todo.requestedBy) return false;
        const workerId = this.kanbanTodoWorkerId;
        if (!workerId || workerId === '__all__') return false;
        if (String(todo.requestedBy) !== String(workerId)) return false;
        const assigned = todo.assignedTo || [];
        return !assigned.includes(workerId) && !assigned.includes('all');
    }

    isKanbanRequesterOnlyVisible(todo) {
        if (!this.kanbanRequesterOnly) return true;
        if (!todo?.isRequest || (todo.status || 'todo') === 'done') return false;
        const workerId = this.kanbanTodoWorkerId;
        if (!workerId || workerId === '__all__') return true;
        return String(todo.requestedBy || '') === String(workerId);
    }

    getKanbanRequestRecipients(todo) {
        const assigned = Array.isArray(todo?.assignedTo) ? todo.assignedTo : [];
        const ids = assigned.includes('all') ? [...new Set([
            ...(store.activeData.localTodoWorkers || []).map(worker => worker.id), ...assigned.filter(id => id !== 'all')
        ])] : assigned;
        const declined = new Set(todo?.rejectedBy || []);
        const rejected = ids.filter(id => declined.has(id));
        const active = ids.filter(id => !declined.has(id));
        return { rejected, active, needsReissue: rejected.length > 0 && !active.length && this.isPendingKanbanTodo(todo) };
    }

    getKanbanTodoAssignment(todo) {
        const assigned = Array.isArray(todo?.assignedTo) ? todo.assignedTo : [];
        const { active, rejected, needsReissue } = todo?.isRequest
            ? this.getKanbanRequestRecipients(todo) : { active: assigned, rejected: [], needsReissue: false };
        const everyone = assigned.includes('all') && !rejected.length;
        const names = active.map(id => this.getKanbanTodoWorkerName(id)).filter(Boolean);
        return { names, everyone, needsReissue };
    }

    getKanbanTodoRequestProgress(todo) {
        const { rejected, needsReissue } = this.getKanbanRequestRecipients(todo);
        const status = todo?.status || (todo?.done ? 'done' : 'todo');
        const label = needsReissue ? '再依頼待ち' : '依頼先: ' + ({ progress: '処理中', done: '完了' }[status] || '未着手');
        const names = rejected.map(id => this.getKanbanTodoWorkerName(id)).join('、');
        return { key: needsReissue ? 'rejected' : status, label: names ? `${label}（拒否: ${names}）` : label };
    }

    getKanbanTodoRequesterUpdate(todo, isRequesterSide = false) {
        if (!isRequesterSide) return '';
        const status = todo?.status || 'todo';
        const hasComment = !!String(todo?.completionComment || '').trim();
        const hasProgress = status !== 'todo';
        const hasChangeLog = Array.isArray(todo?.changeLog) && todo.changeLog.length > 0;
        if (!hasComment && !hasProgress && !hasChangeLog) return '';
        const label = status === 'done' ? '完了更新' : (status === 'progress' ? '進捗更新' : '更新あり');
        return `<span class="kt-request-update-stamp"><i class="fa-solid fa-bell"></i> ${this.escapeHtml(label)}</span>`;
    }

    getKanbanDoneArchiveNotice(todo) {
        if ((todo.status || '') !== 'done') return '';
        const dayMs = 24 * 60 * 60 * 1000;
        const weekMs = 7 * dayMs;
        const entryTime = doneBoardEntryTime(todo);
        if (!entryTime) return '<span class="kt-archive-countdown" title="処理済は基本7日後に過去履歴へ移動します"><i class="fa-solid fa-box-archive"></i> 履歴化まであと7日</span>';
        const remainingMs = weekMs - (Date.now() - entryTime);
        const daysLeft = Math.max(0, Math.ceil(remainingMs / dayMs));
        const label = daysLeft <= 0 ? '次回履歴へ移動' : `履歴化まであと${daysLeft}日`;
        return `<span class="kt-archive-countdown" title="処理済は基本7日後に過去履歴へ移動します。処理済が6件以上ある場合は古いものから先に移動します。"><i class="fa-solid fa-box-archive"></i> ${this.escapeHtml(label)}</span>`;
    }

    isKanbanTodoFiveSRequest(todo) {
        if (todo?.shiftRequestSource?.rowId == null || todo.shiftRequestSource.rowId === '') return false;
        const row = this.findShiftNotebookRowByTodoSource?.(todo.shiftRequestSource);
        return row ? !!row.fiveS : String(todo.title || '').startsWith('5S対応:');
    }

    openShiftNotebookFromTodoCard(todoId) {
        const todo = (store.activeData.localTodos || []).find(item => sameTodoId(item.id, todoId));
        const source = todo?.shiftRequestSource;
        if (!source?.dateStr || !source?.shift) {
            alert('依頼元の連絡帳が見つかりません。');
            return;
        }
        this.closeKanbanTodoModal();
        this.switchView('calendar');
        this.openShiftNotebookModal(source.dateStr, source.shift);
        setTimeout(() => {
            const row = Array.from(document.querySelectorAll('#shift-notebook-rows .shift-notebook-row'))
                .find(item => sameTodoId(item.dataset.shiftRowId, source.rowId));
            row?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            row?.classList.add('shift-row-source-highlight');
            setTimeout(() => row?.classList.remove('shift-row-source-highlight'), 10000);
        }, 120);
    }

    openFiveSManagementFromTodoCard(todoId) {
        const todo = (store.activeData.localTodos || []).find(item => String(item.id) === String(todoId));
        const source = todo?.shiftRequestSource;
        if (source?.rowId == null || source.rowId === '') {
            alert('該当の5S管理が見つかりません。');
            return;
        }
        this._fiveSHighlightRowId = String(source.rowId);
        this._fiveSHighlightSource = { ...source };
        this._fiveSHighlightTodoId = String(todo.id);
        this._fiveSJumpOrigin = {
            todoId: todo.id,
            title: todo.title || '無題のToDo',
            status: this.getKanbanTodoStatusLabel(todo),
            assignees: this.getKanbanTodoAssigneeLabel(todo, 3)
        };
        this.addJumpHistory({
            kind: 'fiveS',
            todoId: todo.id,
            from: 'ToDo',
            to: '5S管理',
            label: todo.title || '無題のToDo'
        });
        const origin = this._todoBoardOrigin;
        if (origin?.source === 'fiveS' && origin.department === store.data.currentDepartmentId && String(origin.todoId) === String(todo.id)) {
            this.closeKanbanTodoModal();
            this.switchView('fiveS');
            return;
        }
        if (typeof this.openFiveSManagementFromShiftNotebook === 'function') {
            this.openFiveSManagementFromShiftNotebook(null);
            return;
        }
        this.closeModal();
        const alreadyFiveS = this.currentView === 'fiveS';
        this.switchView('fiveS');
        if (alreadyFiveS) this.renderFiveSManagement();
    }

    getKanbanTodoStatusLabel(todo) {
        if (todo?.isRequest && this.getKanbanRequestRecipients(todo).needsReissue) return '再依頼待ち';
        const status = todo?.status || (todo?.done ? 'done' : 'todo');
        if (status === 'progress') return '対応中';
        if (status === 'done') return '完了';
        return '未完了';
    }

    getKanbanTodoAssigneeLabel(todo, limit = 2) {
        const { names, everyone } = this.getKanbanTodoAssignment(todo);
        if (everyone) return '全員';
        if (!names.length) return '未設定';
        const visible = names.slice(0, limit).join(', ');
        return names.length > limit ? `${visible} 他${names.length - limit}` : visible;
    }

    getKanbanTodoJumpLabel(todo, total = 1) {
        const status = this.getKanbanTodoStatusLabel(todo);
        const assignees = this.getKanbanTodoAssigneeLabel(todo);
        return `${status}ToDoへ: ${assignees}${total > 1 ? ` (${total})` : ''}`;
    }

    addJumpHistory(entry = {}) {
        if (!hasTodoId(entry.todoId) || !entry.to) return;
        const history = this.getJumpHistory();
        const item = {
            ...entry,
            time: new Date().toISOString()
        };
        this._jumpHistory = [
            item,
            ...history.filter(old => !(sameTodoId(old.todoId, item.todoId) && old.to === item.to))
        ].slice(0, 5);
    }

    getJumpHistory() {
        const now = Date.now();
        const ttl = 10 * 60 * 1000;
        const history = Array.isArray(this._jumpHistory) ? this._jumpHistory : [];
        this._jumpHistory = history.filter(entry => {
            const time = entry.time ? new Date(entry.time).getTime() : 0;
            return time && !Number.isNaN(time) && now - time <= ttl;
        });
        return this._jumpHistory;
    }

    getJumpHistoryLabel(entry = {}) {
        const time = entry.time ? new Date(entry.time) : null;
        const stamp = time && !Number.isNaN(time.getTime())
            ? `${time.getHours()}:${String(time.getMinutes()).padStart(2, '0')}`
            : '';
        return `${stamp ? `${stamp} ` : ''}${entry.from || ''}→${entry.to || ''}: ${entry.label || '無題'}`;
    }

    openJumpHistoryEntry(index) {
        const entry = this.getJumpHistory()[Number(index)];
        if (!hasTodoId(entry?.todoId)) return;
        if (entry.to === '5S管理') {
            this.openFiveSManagementFromTodoCard(entry.todoId);
            return;
        }
        if (entry.to === 'ToDo') {
            this.openKanbanTodoFromSearch(entry.todoId, false, { recordJump: false });
        }
    }

    showKanbanTodoJumpNotice(todo, workerLabel = '') {
        document.querySelectorAll('.kanban-jump-toast').forEach(el => el.remove());
        const toast = document.createElement('div');
        toast.className = 'kanban-jump-toast';
        toast.innerHTML = `<i class="fa-solid fa-location-dot"></i><span>${this.escapeHtml(workerLabel || this.getKanbanTodoAssigneeLabel(todo))}のToDoリストへ移動しました</span>`;
        document.body.appendChild(toast);
        requestAnimationFrame(() => toast.classList.add('show'));
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 220);
        }, 2600);
    }

    showKanbanAutoArchiveNotice(count = 0) {
        document.querySelectorAll('.kanban-jump-toast').forEach(el => el.remove());
        const toast = document.createElement('div');
        toast.className = 'kanban-jump-toast kanban-auto-archive-toast';
        toast.innerHTML = `<i class="fa-solid fa-box-archive"></i><span>処理済ToDo ${count}件を過去履歴へ移動しました</span>`;
        document.body.appendChild(toast);
        requestAnimationFrame(() => toast.classList.add('show'));
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 220);
        }, 3200);
    }

    openKanbanTodoFromSearch(todoId, openDetail = true, options = {}) {
        const todo = (store.activeData.localTodos || []).find(item => String(item.id) === String(todoId));
        if (!todo) return;
        const fromView = options.fromView || this.currentView;
        const department = store.data.currentDepartmentId;
        if (fromView === 'fiveS') {
            this._todoBoardOrigin = { source: 'fiveS', department, todoId: todo.id };
        } else {
            this._todoBoardOrigin = null;
            const recipients = this.getKanbanRequestRecipients(todo);
            const workerId = (recipients.rejected.length ? recipients.active[0] : (todo.assignedTo || [])[0])
                || todo.requestedBy || this.kanbanTodoWorkerId || '__all__';
            this.changeKanbanTodoWorker(workerId === 'all' ? '__all__' : workerId);
            if (options.notice !== false) this.showKanbanTodoJumpNotice(todo, this.getKanbanTodoWorkerName(workerId));
        }
        if (options.recordJump !== false && fromView && fromView !== 'todos') {
            this.addJumpHistory({
                kind: 'todo',
                todoId: todo.id,
                from: fromView === 'fiveS' ? '5S管理' : fromView === 'shift-notebook' ? '連絡帳' : '画面',
                to: 'ToDo',
                label: todo.title || '無題のToDo'
            });
        }
        this.switchView('todos');
        setTimeout(() => {
            if (this.currentView !== 'todos' || store.data.currentDepartmentId !== department ||
                (fromView === 'fiveS' && (this._todoBoardOrigin?.source !== 'fiveS' || this._todoBoardOrigin.todoId !== todo.id))) return;
            if (todo.archived) {
                this.openKanbanTodoHistoryDetail(todo.id);
                return;
            }
            this.highlightKanbanTodoCard(todo.id);
            if (openDetail) this.openKanbanTodoModal(todo.status || 'todo', todo.id);
        }, 80);
    }

    renderKanbanRevealNotice() {
        const shell = document.querySelector('.kt-board-shell');
        if (!shell) return;
        let notice = document.getElementById('kt-five-s-return-notice');
        if (!notice) {
            notice = document.createElement('div');
            notice.id = 'kt-five-s-return-notice';
            notice.className = 'kt-five-s-return-notice';
            const board = shell.querySelector('.kt-kanban');
            if (board) board.before(notice);
            else shell.appendChild(notice);
        }
        const origin = this._todoBoardOrigin;
        const todo = origin?.department === store.data.currentDepartmentId &&
            store.activeData.localTodos.find(item => sameTodoId(item.id, origin.todoId));
        if (!todo || (origin.source === 'history' && todo.archived)) {
            this._todoBoardOrigin = null;
            notice.hidden = true;
            notice.innerHTML = '';
            return;
        }
        const fromFiveS = origin.source === 'fiveS';
        const history = fromFiveS ? this.getJumpHistory().slice(0, 4) : [];
        const historyHtml = history.length ? `
            <div class="kt-jump-history">
                <span>移動履歴</span>
                ${history.map((entry, index) => `
                    <button type="button" onclick="app.openJumpHistoryEntry(${index})" title="${this.escapeHtml(this.getJumpHistoryLabel(entry))}">
                        ${this.escapeHtml(this.getJumpHistoryLabel(entry))}
                    </button>
                `).join('')}
            </div>
        ` : '';
        notice.hidden = false;
        notice.innerHTML = `
            <div class="kt-five-s-return-main">
                <div>
                    <i class="fa-solid fa-arrow-right-to-bracket"></i>
                    <b>${fromFiveS ? '5S管理から移動・対象のToDoを一時表示' : '過去履歴から戻したToDoを一時表示'}</b>
                    <span>${this.escapeHtml(todo.title || '無題のToDo')}</span>
                    <small>${this.escapeHtml(this.getKanbanTodoStatusLabel(todo))} / ${this.escapeHtml(this.getKanbanTodoAssigneeLabel(todo, 3))}</small>
                </div>
                ${fromFiveS ? `<button type="button" onclick="app.openFiveSManagementFromTodoCard('${this.escapeJs(origin.todoId)}')">
                    <i class="fa-solid fa-broom"></i> 5S管理へ戻る
                </button>` : ''}
            </div>
            ${historyHtml}
            <button type="button" class="kt-five-s-return-close" onclick="app._todoBoardOrigin = null; app.renderKanbanLocalTodos()" title="一時表示を終了">
                <i class="fa-solid fa-xmark"></i>
            </button>
        `;
    }

    getKanbanTodoWorkerName(id, d = store.activeData) {
        if (id === '__all__' || id === 'all') return '全員';
        if (!id || id === '__unset__') return '未設定';
        const worker = (d.localTodoWorkers || []).find(w => w.id === id) || (d.localTodoPastWorkers || []).find(w => w.id === id);
        if (worker) return worker.name;
        if (String(id).startsWith('shift-core-')) {
            try { return decodeURIComponent(id.slice('shift-core-'.length)); } catch { /* Keep the original ID visible. */ }
        }
        return `以前の担当者（${id}）`;
    }

    getKanbanWorkerOptions(selected = []) {
        const workers = [...(store.activeData.localTodoWorkers || [])];
        for (const id of new Set(selected)) {
            if (id && !workers.some(worker => worker.id === id)) workers.push({ id, name: this.getKanbanTodoWorkerName(id) });
        }
        return workers;
    }

    getUpdatedKanbanAssignees(existing, selected) {
        return [...existing.filter(id => selected.includes(id)), ...selected.filter(id => !existing.includes(id))];
    }

    setKanbanTodoAssignees(todo, selected, reissued = []) {
        const previous = this.getKanbanRequestRecipients(todo).rejected;
        const assigned = this.getUpdatedKanbanAssignees(todo.assignedTo || [], selected);
        todo.assignedTo = assigned;
        const remaining = this.getKanbanRequestRecipients(todo).rejected;
        todo.rejectedBy = todo.isRequest ? remaining.filter(id => previous.includes(id) && !reissued.includes(id)) : [];
        return assigned;
    }

    getKanbanTodoRequestTargetLabel(todo) {
        return this.getKanbanTodoAssigneeLabel(todo, Infinity);
    }

    formatKanbanTodoTime(value) {
        if (!value) return '';
        const d = new Date(value);
        if (Number.isNaN(d.getTime())) return '';
        return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    }

    getKanbanDeadline(todo) {
        const { date, time } = kanbanDeadlineFields(todo);
        const boundary = new Date(`${date}T00:00:00`);
        if (!date || !Number.isFinite(boundary.getTime()) || this.getLocalDateString(boundary) !== date) {
            return { date: '', time: '', overdueAt: NaN };
        }
        if (time) {
            const [hours, minutes] = time.split(':').map(Number);
            boundary.setHours(hours, minutes, 0, 1);
        } else {
            boundary.setDate(boundary.getDate() + 1);
        }
        return { date, time, overdueAt: boundary.getTime() };
    }

    getKanbanDeadlineStatus(todo, now = new Date()) {
        if (!this.isPendingKanbanTodo(todo)) return '';
        const { date, overdueAt } = this.getKanbanDeadline(todo);
        if (!date) return '';
        if (now.getTime() >= overdueAt) return 'overdue';
        if (date === this.getLocalDateString(now)) return 'today';
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        return date === this.getLocalDateString(tomorrow) ? 'tomorrow' : '';
    }

    getNextKanbanDeadlineChange(now, todos) {
        const midnight = new Date(now);
        let next = midnight.setHours(24, 0, 0, 0);
        for (const todo of todos) {
            if (!this.isPendingKanbanTodo(todo)) continue;
            const { overdueAt } = this.getKanbanDeadline(todo);
            if (overdueAt > now.getTime() && overdueAt < next) next = overdueAt;
        }
        return next;
    }

    scheduleKanbanDeadlineRefresh(now) {
        clearTimeout(this._kanbanDeadlineTimer);
        if (this.currentView !== 'todos' && !document.getElementById('kt-request-overdue-count')) return;
        const next = this.getNextKanbanDeadlineChange(now, store.activeData.localTodos || []);
        this._kanbanDeadlineTimer = setTimeout(() => {
            const refreshedAt = new Date();
            const counter = document.getElementById('kt-request-overdue-count');
            if (counter) counter.textContent = String(this.getPendingTodoRequests().filter(todo => this.getKanbanDeadlineStatus(todo, refreshedAt) === 'overdue').length);
            if (this.currentView === 'todos') this.renderKanbanLocalTodos();
            else if (counter) this.scheduleKanbanDeadlineRefresh(refreshedAt);
        }, Math.max(0, next - new Date().getTime()));
    }

    isKanbanTodoVisible(todo) {
        if (todo.archived) return false;
        const workerId = this.kanbanTodoWorkerId;
        if (workerId === '__all__') return true;
        if ((todo.rejectedBy || []).includes(workerId)) return false;
        const assigned = todo.assignedTo || [];
        if (assigned.includes('all') || assigned.includes(workerId)) return true;
        if (assigned.length === 0) return (todo.requestedBy || '') === workerId;
        return !!todo.isRequest && todo.requestedBy === workerId;
    }

    isKanbanTodoPriorityVisible(todo) {
        const filter = this.kanbanTodoPriorityFilter || 'all';
        if (filter === 'all') return true;
        const priority = todo.priority === 'normal' ? 'medium' : (todo.priority || 'medium');
        return priority === filter;
    }

    addKanbanTodoLog(text, department = this.ensureKanbanTodoState(), time = new Date().toISOString(), id = `kt-log-${store.generateId()}`) {
        department.localTodoLogs = [{ id, time, text }, ...(department.localTodoLogs || [])].slice(0, 200);
    }

    changeKanbanTodoWorker(workerId) {
        const d = this.ensureKanbanTodoState();
        this.kanbanTodoWorkerId = d.localTodoWorkers.some(worker => worker.id === workerId) ? workerId : '__all__';
        this.writePreference(this.departmentPreferenceKey('kanbanTodoWorkerId'), this.kanbanTodoWorkerId);
        this.renderKanbanLocalTodos();
    }

    dragKanbanTodo(event, id) {
        event.dataTransfer.setData('text/plain', id);
        event.dataTransfer.effectAllowed = 'move';
    }

    dropKanbanTodo(event, status) {
        event.preventDefault();
        const id = event.dataTransfer.getData('text/plain');
        if (id) return this.moveKanbanTodo(id, status);
    }

    syncKanbanTodoStatusToNotebook(todo, previousStatus, targetScope = 'both', department = store.activeData, actor = this.kanbanTodoWorkerId) {
        if (!todo.shiftRequestSource || previousStatus === todo.status) return;
        todo.shiftRequestStatusBy = actor || '';
        todo.shiftRequestStatusAt = todo.updatedAt;
        todo.shiftRequestFeedbackDone = todo.status === 'done';
        todo.shiftRequestFeedbackProgress = todo.status === 'progress';
        this.appendShiftTodoFeedback(todo, todo.status === 'todo' ? 'reopened' : todo.status, department, actor, targetScope);
    }

    copySavedKanbanFeedbackToEditor(todo) {
        if (!todo?.shiftRequestSource) return;
        const row = this.findShiftNotebookRowByTodoSource(todo.shiftRequestSource, store.activeData);
        if (row) this.copyShiftTodoFeedback(todo, store.activeData, row.html, 'editor');
    }

    kanbanMoveKey(id) {
        return JSON.stringify([store.data.currentDepartmentId, String(id)]);
    }

    getKanbanMove(todo) {
        if (this._kanbanMoveData !== store.data) {
            this._kanbanMoveData = store.data;
            try { this._kanbanMoves = new Map(JSON.parse(sessionStorage.getItem(moveRetriesKey) || '[]')); }
            catch { this._kanbanMoves = new Map(); }
        }
        const move = this._kanbanMoves.get(this.kanbanMoveKey(todo.id));
        return move && move.from === todo.status && move.title === todo.title && move.updatedAt === (todo.updatedAt || '') ? move : null;
    }

    saveKanbanMoveRetries() {
        try {
            const entries = Array.from(this._kanbanMoves, ([key, { pending, ...retry }]) => [key, retry]);
            if (entries.length) sessionStorage.setItem(moveRetriesKey, JSON.stringify(entries));
            else sessionStorage.removeItem(moveRetriesKey);
        } catch { /* The in-memory retry remains available if session storage is full. */ }
    }

    async moveKanbanTodo(id, status, retry = false) {
        if (!['todo', 'progress', 'done'].includes(status)) return false;
        const data = store.data, departmentId = data.currentDepartmentId;
        const find = department => department?.localTodos?.find(item => sameTodoId(item.id, id));
        const original = find(this.ensureKanbanTodoState());
        if (!original || original.archived || original.status === status) return false;
        const from = original.status, actor = this.kanbanTodoWorkerId;
        const key = this.kanbanMoveKey(id);
        const last = this.getKanbanMove(original);
        if (this._kanbanMoves.get(key)?.pending) return false;
        const matches = last?.status === status && last.actor === actor;
        if (retry && !matches) return false;
        let comment;
        if (status === 'done') {
            comment = retry ? last.comment : this.askKanbanCompletionComment(original, matches ? last.comment : original.completionComment);
            if (comment === null) return false;
        }
        const move = { from, status, actor, comment, title: original.title, updatedAt: original.updatedAt || '', pending: true };
        this._kanbanMoves.set(key, move);
        if (this.currentView === 'todos') this.renderKanbanLocalTodos();
        const time = new Date().toISOString(), logId = `kt-log-${store.generateId()}`;
        const label = { todo: 'TO DO', progress: '処理中', done: '処理済' }[status];
        const log = `「${original.title || '無題'}」を${label}へ移動`;
        try {
            if (original.shiftRequestSource) await window.maintenanceLazyFeatures?.loadNotebook();
            await store.save({ stagedChange: {
                validate: state => {
                    const todo = find(state.deptData[departmentId]);
                    if (data !== store.data || state.currentDepartmentId !== departmentId || !todo || todo.archived || todo.status !== from) {
                        throw new Error('部署またはToDoの状態が変わりました。現在のカードを確認してください。');
                    }
                },
                apply: state => {
                    const department = state.deptData[departmentId];
                    const todo = find(department);
                    if (!todo || todo.archived || todo.status !== from) return;
                    todo.status = status;
                    todo.done = status === 'done';
                    todo.completedAt = todo.done ? time : '';
                    todo.updatedAt = time;
                    if (todo.done) todo.completionComment = comment;
                    this.syncKanbanTodoStatusToNotebook(todo, from, 'stored', department, actor);
                    this.addKanbanTodoLog(log, department, time, logId);
                }
            } });
        } catch (error) {
            move.pending = false;
            move.error = error.message;
            if (data === store.data) this.saveKanbanMoveRetries();
            if (data === store.data && departmentId === data.currentDepartmentId) this.renderKanbanLocalTodos();
            return false;
        }
        if (data === store.data) {
            this._kanbanMoves.delete(key);
            this.saveKanbanMoveRetries();
        }
        if (data === store.data && departmentId === data.currentDepartmentId) {
            this.copySavedKanbanFeedbackToEditor(find(store.activeData));
            this.updateTodoRequestCountBadge();
            this.renderKanbanLocalTodos();
            if (document.getElementById('fiveS-list')) this.renderFiveSManagement();
        }
        return true;
    }

    askKanbanCompletionComment(todo, existing = todo?.completionComment) {
        const value = prompt('完了コメント（任意）\nOKで完了します。キャンセルで元の状態に戻ります。', existing || '');
        return value === null ? null : String(value).trim();
    }

    openKanbanTodoModal(status = 'todo', id = '', isRecurring = false, isRequest = false, tip = null) {
        const d = this.ensureKanbanTodoState();
        const todo = id != null && id !== '' ? d.localTodos.find(item => String(item.id) === String(id)) : null;
        if (tip && hasTodoId(id) && (!todo || todo.archived || todo.tipsSource?.id !== tip.source.id
            || todo.tipsSource.createdAt !== tip.source.createdAt || d.localTodos.filter(t => sameTodoId(t.id, id)).length !== 1)) {
            return this.showToast('対象のToDoが変わりました。カードを開き直してください。', 'warning');
        }
        const originWorker = tip?.owner && d.localTodoWorkers.find(worker => worker.name === tip.owner);
        const defaultAssignedTo = this.kanbanTodoWorkerId && this.kanbanTodoWorkerId !== '__all__'
            ? [this.kanbanTodoWorkerId]
            : [];
        const current = todo || {
            id: '',
            title: tip?.title || '',
            description: tip?.description || '',
            priority: 'medium',
            status,
            deadlineDate: '',
            deadlineTime: '',
            isRecurring,
            isRequest,
            assignedTo: originWorker ? [originWorker.id] : defaultAssignedTo,
            requestedBy: this.kanbanTodoWorkerId,
            rejectedBy: []
        };
        const receivedRequest = current.isRequest && current.requestedBy && current.requestedBy !== this.kanbanTodoWorkerId;
        const recipients = this.getKanbanRequestRecipients(current);
        const canReject = receivedRequest && recipients.active.includes(this.kanbanTodoWorkerId) && this.isPendingKanbanTodo(current);
        const canReissue = current.isRequest && this.isPendingKanbanTodo(current)
            && [current.requestedBy, '__all__'].includes(this.kanbanTodoWorkerId);
        const fontScale = this.getKanbanTodoModalFontScale();
        if (this.closeKanbanTodoModal() === false) return;
        // A linked task may start inside a native search reader. Keep its original
        // editor and focus intact behind this modal, including while saving.
        const tag = tip ? 'dialog' : 'div';
        document.body.insertAdjacentHTML('beforeend', `
            <${tag} id="kt-todo-modal-overlay" class="kt-modal-overlay active" onclick="if(event.target === this) app.closeKanbanTodoModal()">
                <div class="kt-modal kt-todo-modal kt-font-${fontScale}">
                    <div class="kt-modal-header">
                        <h2>${todo ? 'タスク編集' : tip ? 'TIPSからToDoに登録' : (isRequest ? '依頼を追加' : 'タスク追加')}</h2>
                        <div class="kt-modal-header-actions">
                            <div class="kt-font-size-controls" aria-label="文字サイズ">
                                <button type="button" class="${fontScale === 'small' ? 'active' : ''}" onclick="app.setKanbanTodoModalFontScale('small')" title="文字を小さく">A-</button>
                                <button type="button" class="${fontScale === 'normal' ? 'active' : ''}" onclick="app.setKanbanTodoModalFontScale('normal')" title="標準サイズ">A</button>
                                <button type="button" class="${fontScale === 'large' ? 'active' : ''}" onclick="app.setKanbanTodoModalFontScale('large')" title="文字を大きく">A+</button>
                            </div>
                            <button type="button" class="kt-modal-close-btn" onclick="app.closeKanbanTodoModal()"><i class="fa-solid fa-xmark"></i></button>
                        </div>
                    </div>
                    ${tip ? `<div class="kt-tips-origin"><b><i class="fa-solid fa-link" aria-hidden="true"></i> ${this.escapeHtml(tip.label || '元のTIPSと関連付けます')}</b>
                        <span>${todo ? '状態や期限を変更して保存すると、このカードの関連ToDoが更新されます。' : 'タイトルと詳細は変更できます。写真は登録後に「元のTIPS」から確認できます。'}</span></div>` : todoTipButton(this, todo)}
                    <input type="hidden" id="kt-task-id" value="${this.escapeHtml(current.id)}">
                    ${tip && todo ? `<label class="kt-field kt-tip-progress">状態
                        <select id="kt-task-status">
                            <option value="todo" ${current.status === 'todo' ? 'selected' : ''}>未着手</option>
                            <option value="progress" ${current.status === 'progress' ? 'selected' : ''}>進行中</option>
                            <option value="done" ${current.status === 'done' ? 'selected' : ''}>完了</option>
                        </select>
                    </label>` : `<input type="hidden" id="kt-task-status" value="${this.escapeHtml(current.status || status)}">`}
                    <label class="kt-field">タイトル
                        <input type="text" id="kt-task-title" value="${this.escapeHtml(current.title || '')}" placeholder="タスク名">
                        ${tip ? '<span id="kt-tip-task-warning" role="alert" hidden></span>' : ''}
                    </label>
                    <label class="kt-field">詳細
                        <textarea id="kt-task-desc" rows="8" placeholder="作業メモ・チェック内容">${this.escapeHtml(current.description || '')}</textarea>
                    </label>
                    ${Array.isArray(current.changeLog) && current.changeLog.length ? `
                        <div class="kt-change-log-box">
                            <b>変更履歴</b>
                            ${current.changeLog.slice(0, 6).map(log => `<span>${this.escapeHtml(this.formatKanbanTodoTime(log.at) || log.at || '')} / ${this.escapeHtml(log.by || '')} / ${this.escapeHtml(log.action || '')}${Array.isArray(log.fields) && log.fields.length ? `: ${this.escapeHtml(log.fields.join(', '))}` : ''}</span>`).join('')}
                        </div>
                    ` : ''}
                    <div class="kt-detail-tools">
                        <button type="button" onclick="app.insertKanbanDetailCheckmark()">✅</button>
                        <button type="button" onclick="app.insertKanbanDetailTimestamp()">時刻</button>
                        <button type="button" onclick="app.insertKanbanDetailTemplate()">テンプレ</button>
                        <button type="button" onclick="app.insertKanbanDetailSeparator()">区切り</button>
                    </div>
                    <div class="kt-form-grid">
                        <label class="kt-field">優先度
                            <select id="kt-task-priority">
                                <option value="low" ${current.priority === 'low' ? 'selected' : ''}>低</option>
                                <option value="medium" ${!current.priority || current.priority === 'medium' ? 'selected' : ''}>中</option>
                                <option value="high" ${current.priority === 'high' ? 'selected' : ''}>高</option>
                            </select>
                        </label>
                        <label class="kt-field">期限日
                            <input type="date" id="kt-task-deadline-date" value="${this.escapeHtml(current.deadlineDate || '')}">
                        </label>
                        <label class="kt-field">時刻
                            <input type="time" id="kt-task-deadline-time" value="${this.escapeHtml(current.deadlineTime || '')}">
                        </label>
                    </div>
                    <div class="kt-check-row">
                        <label><input type="checkbox" id="kt-task-recurring" ${current.isRecurring ? 'checked' : ''}> 毎月の定期タスク</label>
                        <label><input type="checkbox" id="kt-task-request" ${current.isRequest ? 'checked' : ''} ${receivedRequest ? 'disabled' : ''}> 依頼タスク</label>
                    </div>
                    <div class="kt-request-box">
                        <div class="kt-request-title">${tip ? '担当者・依頼先' : '依頼先'}</div>
                        ${this.renderKanbanWorkerCheckboxes(current.assignedTo || [])}
                        ${recipients.rejected.length ? `<p>${this.escapeHtml(this.getKanbanTodoRequestProgress(current).label)}</p>` : ''}
                        ${canReissue && recipients.rejected.length ? `<div class="kt-check-row">${recipients.rejected.map(id => `<label><input type="checkbox" name="kt-reissue" value="${this.escapeHtml(id)}"> ${this.escapeHtml(this.getKanbanTodoWorkerName(id))}に再依頼</label>`).join('')}</div>` : ''}
                    </div>
                    <div class="kt-modal-actions">
                        ${canReject && !tip ? `<button type="button" class="danger-btn" onclick="app.rejectKanbanTodo('${this.escapeJs(current.id)}')">拒否</button>` : ''}
                        ${todo && !tip ? '<button type="button" class="danger-btn" onclick="app.deleteKanbanTodoFromModal()">削除</button>' : ''}
                        <span></span>
                        <button type="button" class="secondary-btn" onclick="app.closeKanbanTodoModal()">閉じる</button>
                        <button type="button" class="primary-btn" onclick="app.saveKanbanTodoFromModal()">保存</button>
                    </div>
                </div>
            </${tag}>
        `);
        const modal = document.getElementById('kt-todo-modal-overlay');
        if (tip) {
            modal._tipsSource = tip.source;
            modal._tipsCreated = tip.onSaved;
            modal._tipsDepartment = store.data.currentDepartmentId;
            if (todo) modal._tipsEdit = { id: String(todo.id), snapshot: JSON.stringify(todo) };
            const title = modal.querySelector('#kt-task-title');
            const warning = modal.querySelector('#kt-tip-task-warning');
            const save = modal.querySelector('button[onclick*="saveKanbanTodoFromModal"]');
            title.setAttribute('aria-describedby', warning.id);
            modal._checkTipTask = () => {
                const duplicate = duplicateTipTask(modal, title.value);
                warning.hidden = !duplicate;
                warning.textContent = duplicate ? tipTaskWarning : '';
                title.setAttribute('aria-invalid', String(duplicate));
                save.disabled = duplicate;
                return duplicate;
            };
            title.addEventListener('input', modal._checkTipTask);
            if (todo) modal.querySelector('#kt-task-status').addEventListener('change', modal._checkTipTask);
            // A restored draft sets input values directly without firing input.
            modal.addEventListener('click', event => {
                if (event.composedPath().some(el => el.classList?.contains('edit-safety-note'))) modal._checkTipTask();
            });
            modal._checkTipTask();
            modal.setAttribute('aria-label', todo ? '関連ToDoを編集' : 'TIPSからToDoに登録');
            // Keep Escape inside the top dialog; a native close request can
            // otherwise close both this task and the underlying TIPS reader.
            modal.addEventListener('keydown', event => {
                if (event.key !== 'Escape' || event.isComposing) return;
                event.preventDefault();
                event.stopPropagation();
                if (!event.repeat) this.closeKanbanTodoModal();
            });
            modal.oncancel = event => { event.preventDefault(); this.closeKanbanTodoModal(); };
            modal.showModal();
        }
        this.startEditDraft?.(modal, 'todo');
        document.getElementById('kt-task-title')?.focus();
    }

    getKanbanTodoModalFontScale() {
        const saved = localStorage.getItem('kanbanTodoModalFontScale') || 'normal';
        return ['small', 'normal', 'large'].includes(saved) ? saved : 'normal';
    }

    setKanbanTodoModalFontScale(scale) {
        if (!['small', 'normal', 'large'].includes(scale)) scale = 'normal';
        localStorage.setItem('kanbanTodoModalFontScale', scale);

        const modal = document.querySelector('.kt-todo-modal');
        if (!modal) return;
        modal.classList.remove('kt-font-small', 'kt-font-normal', 'kt-font-large');
        modal.classList.add(`kt-font-${scale}`);
        modal.querySelectorAll('.kt-font-size-controls button').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('onclick')?.includes(`'${scale}'`));
        });
    }

    renderKanbanWorkerCheckboxes(selected = []) {
        this.ensureKanbanTodoState();
        return `
            <label class="kt-worker-check all"><input type="checkbox" value="all" ${selected.includes('all') ? 'checked' : ''}> 全員</label>
            ${this.getKanbanWorkerOptions(selected.filter(id => id !== 'all')).map(w => `
                <label class="kt-worker-check"><input type="checkbox" value="${this.escapeHtml(w.id)}" ${selected.includes(w.id) ? 'checked' : ''}> ${this.escapeHtml(w.name)}</label>
            `).join('')}
        `;
    }

    async saveKanbanTodoFromModal() {
        if (this._safeEditBusy) return;

        const id = document.getElementById('kt-task-id')?.value || '';
        const title = (document.getElementById('kt-task-title')?.value || '').trim();
        if (!title) {
            document.getElementById('kt-task-title')?.focus();
            return;
        }
        const statusField = document.getElementById('kt-task-status');
        const nextStatus = statusField?.value || 'todo';
        const original = id ? store.activeData.localTodos.find(item => String(item.id) === id) : null;
        const initialStatus = original?.status || (original?.done ? 'done' : 'todo');
        const modal = document.getElementById('kt-todo-modal-overlay');
        if (modal?._checkTipTask?.()) {
            modal.querySelector('#kt-task-title').focus();
            return false;
        }
        let completionComment;
        if (nextStatus === 'done' && initialStatus !== 'done') {
            completionComment = this.askKanbanCompletionComment(original, modal.dataset.completionComment ?? original?.completionComment);
            if (completionComment === null) {
                statusField.value = initialStatus;
                statusField.dispatchEvent(new Event('change', { bubbles: true }));
                return false;
            }
            modal.dataset.completionComment = completionComment;
        }
        let feedbackTodo;
        return this.commitFormEdit(modal, () => {
        const d = this.ensureKanbanTodoState();
        const overlay = document.getElementById('kt-todo-modal-overlay');
        const source = modal?._tipsSource;
        const tipEdit = modal?._tipsEdit;
        if (source && (overlay !== modal || id !== (tipEdit?.id ?? '') || modal._tipsDepartment !== store.data.currentDepartmentId
            || !this.resolveTodoTip(source))) {
            throw new Error('元のTIPSが削除されたか、表示対象外です。部署とTIPSの表示対象を確認してください。');
        }
        if (tipEdit) {
            // Validate again inside the atomic write. A failed save can replace the
            // objects with a snapshot, so compare values rather than references.
            const matches = d.localTodos.filter(task => sameTodoId(task.id, tipEdit.id));
            if (matches.length !== 1 || matches[0].archived || JSON.stringify(matches[0]) !== tipEdit.snapshot
                || !['todo', 'progress', 'done'].includes(nextStatus)) {
                throw new Error('関連ToDoが変更されました。カードを開き直して現在の内容を確認してください。');
            }
        }
        if (source && duplicateTipTask(modal, title)) throw new Error(tipTaskWarning);
        const checked = Array.from(overlay.querySelectorAll('.kt-worker-check input:checked'), el => el.value);
        const now = new Date().toISOString();
        let todo = id ? d.localTodos.find(item => String(item.id) === id) : null;
        if (id && (!todo || (todo.status || 'todo') !== initialStatus)) throw new Error('ToDoの状態が変わりました。現在の内容を確認してください。');
        const existing = todo?.assignedTo || [];
        const assignable = new Set(['all', ...existing, ...d.localTodoWorkers.map(worker => worker.id)]);
        if (checked.some(id => !assignable.has(id))) throw new Error('担当区分が更新されました。現在の基幹社員から担当者を選び直してください。');
        const reissued = todo && [todo.requestedBy, '__all__'].includes(this.kanbanTodoWorkerId)
            ? Array.from(overlay.querySelectorAll('input[name="kt-reissue"]:checked'), el => el.value) : [];
        const wasNew = !todo;
        const previousStatus = todo?.status || '';
        const previousTodo = todo ? {
            title: todo.title || '',
            description: todo.description || '',
            priority: todo.priority || '',
            status: todo.status || '',
            deadlineDate: todo.deadlineDate || '',
            deadlineTime: todo.deadlineTime || '',
            assignedTo: [...(todo.assignedTo || [])]
        } : null;
        if (!todo) {
            todo = { id: `kt-${Date.now()}-${Math.random().toString(36).slice(2)}`, createdAt: now, requestedBy: this.kanbanTodoWorkerId, rejectedBy: [] };
            if (source) todo.tipsSource = { id: source.id, createdAt: source.createdAt };
            d.localTodos.unshift(todo);
        }
        todo.title = title;
        todo.description = document.getElementById('kt-task-desc')?.value || '';
        todo.priority = document.getElementById('kt-task-priority')?.value || 'medium';
        todo.status = nextStatus;
        todo.done = todo.status === 'done';
        if (todo.status === 'done' && previousStatus !== 'done') {
            todo.completedAt = now;
            todo.completionComment = completionComment;
        }
        if (todo.status !== 'done') todo.completedAt = '';
        setKanbanDeadline(todo, document.getElementById('kt-task-deadline-date')?.value || '',
            document.getElementById('kt-task-deadline-time')?.value || '');
        todo.isRecurring = !!document.getElementById('kt-task-recurring')?.checked;
        if (todo.isRecurring && (wasNew || previousTodo?.deadlineDate !== todo.deadlineDate)) {
            todo.recurringDay = recurringDay(todo.deadlineDate);
        }
        todo.isRequest = !!document.getElementById('kt-task-request')?.checked;
        const originallyRejected = todo.rejectedBy || [];
        const assigned = this.setKanbanTodoAssignees(todo, checked, reissued);
        todo.updatedAt = now;
        const changedFields = [];
        if (!wasNew && previousTodo) {
            if (previousTodo.title !== todo.title) changedFields.push('タイトル');
            if (previousTodo.description !== todo.description) changedFields.push('詳細');
            if (previousTodo.priority !== todo.priority) changedFields.push('優先度');
            if (previousTodo.status !== todo.status) changedFields.push('状態');
            if (previousTodo.deadlineDate !== todo.deadlineDate || previousTodo.deadlineTime !== todo.deadlineTime) changedFields.push('期限');
            if (previousTodo.assignedTo.join(',') !== assigned.join(',')) changedFields.push('担当者');
            for (const id of reissued.filter(id => originallyRejected.includes(id) && (assigned.includes(id) || assigned.includes('all')))) {
                changedFields.push(`${this.getKanbanTodoWorkerName(id)}に再依頼`);
            }
        }
        if (!Array.isArray(todo.changeLog)) todo.changeLog = [];
        todo.changeLog.unshift({
            at: now,
            by: this.getKanbanTodoWorkerName(this.kanbanTodoWorkerId),
            action: wasNew ? '作成' : '更新',
            fields: wasNew ? ['新規作成'] : changedFields
        });
        todo.changeLog = todo.changeLog.slice(0, 50);
        this.addKanbanTodoLog(`${wasNew ? '作成' : '更新'}: 「${todo.title}」`);
        this.syncKanbanTodoStatusToNotebook(todo, previousStatus, 'stored');
        if (todo.shiftRequestSource && (todo.status !== previousStatus || changedFields.includes('担当者'))) {
            if (todo.status === previousStatus) this.appendShiftTodoFeedback(todo, 'sync', d, this.kanbanTodoWorkerId, 'stored');
            feedbackTodo = todo;
        }
        }, () => {
        this.copySavedKanbanFeedbackToEditor(feedbackTodo);
        this.finishEditDraft?.(modal);
        this.closeKanbanTodoModal();
        if (modal?._deadlineReturn) return;
        if (modal?._tipsSource) {
            modal._tipsCreated?.();
            this.showToast?.(modal._tipsEdit ? '関連ToDoを更新しました。' : 'ToDoに登録しました。', 'success');
            this.updateTodoRequestCountBadge();
            if (this.currentView !== 'todos') return;
        }
        this.renderKanbanLocalTodos();
        if (document.getElementById('fiveS-list')) this.renderFiveSManagement();
        });
    }

    closeKanbanTodoModal() {
        if (this._safeEditBusy && !this._safeEditCommitted) return false;
        if (this.canCloseEditDraft?.(document.getElementById('kt-todo-modal-overlay')) === false) return false;
        const todoModal = document.getElementById('kt-todo-modal-overlay');
        this.endEditDraft?.(todoModal);
        if (todoModal?.open) todoModal.close();
        todoModal?.remove();
        document.getElementById('kt-panel-overlay')?.remove();
        todoModal?._deadlineReturn?.();
    }

    deleteKanbanTodoFromModal() {
        const id = document.getElementById('kt-task-id')?.value || '';
        if (id) return this.deleteKanbanTodo(id, { closeModal: true });
    }

    deleteKanbanTodo(id, options = {}) {
        if (!hasTodoId(id)) return;
        const data = store.data;
        const departmentId = data.currentDepartmentId;
        const getDepartment = () => store.data === data && data.deptData[departmentId];
        const modal = options.closeModal ? document.getElementById('kt-todo-modal-overlay') : null;
        let todo, index, previousHtml;
        const refresh = () => {
            const department = getDepartment();
            if (department !== store.activeData) return;
            if (previousHtml !== undefined) {
                const row = this.findShiftNotebookRowByTodoSource(todo.shiftRequestSource, department);
                if (row) this.copyShiftTodoFeedback(todo, department, row.html, 'editor');
            }
            this.updateTodoRequestCountBadge();
            if (this.currentView === 'calendar') {
                this.renderCalendar();
                document.querySelector('#modal-overlay:not(.hidden) #modal-content')?.refreshCalendarDay?.();
            } else if (this.currentView === 'dashboard') this.renderDashboard();
            else this.renderKanbanLocalTodos();
        };
        const offerUndo = () => this.showUndoNotice(`${todo.title || '無題'}を削除しました`, async () => {
            const saved = await this.commitFormEdit(null, () => {
                const department = getDepartment();
                if (!department) throw new Error('元の部署を開いてください。');
                if (department.localTodos.some(item => sameTodoId(item.id, id))) return;
                department.localTodos.splice(Math.min(index, department.localTodos.length), 0, todo);
                if (previousHtml !== undefined) this.copyShiftTodoFeedback(todo, department, previousHtml, 'stored');
                this.addKanbanTodoLog(`削除を取り消し: 「${todo.title || '無題'}」`, department);
            }, () => {
                refresh();
                if (getDepartment() === store.activeData) setTimeout(() => this.highlightKanbanTodoCard(id), 80);
            });
            if (!saved && getDepartment()) offerUndo();
        }, null, document.body, 'todo-undo');

        return this.commitFormEdit(modal, () => {
            const department = getDepartment();
            if (!department || department !== store.activeData) throw new Error('削除するToDoの部署を開いてください。');
            this.ensureKanbanTodoState();
            index = department.localTodos.findIndex(item => sameTodoId(item.id, id));
            if (index < 0) throw new Error('削除するToDoが見つかりません。');
            [todo] = department.localTodos.splice(index, 1);
            if (todo.shiftRequestSource) {
                const row = this.findShiftNotebookRowByTodoSource(todo.shiftRequestSource, department);
                if (row) {
                    previousHtml = row.html || '';
                    this.appendShiftTodoFeedback(todo, 'deleted', department, this.kanbanTodoWorkerId, 'stored');
                }
            }
            this.addKanbanTodoLog(`削除: 「${todo.title || '無題'}」`, department);
        }, () => {
            if (modal && modal === document.getElementById('kt-todo-modal-overlay')) {
                this.finishEditDraft(modal);
                this.closeKanbanTodoModal();
            }
            refresh();
            offerUndo();
        });
    }

    highlightKanbanTodoCard(todoId) {
        const card = Array.from(document.querySelectorAll('.kt-task-card'))
            .find(el => el.dataset.todoId === String(todoId));
        card?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        card?.classList.add('kt-task-card-jump');
        setTimeout(() => card?.classList.remove('kt-task-card-jump'), 4000);
    }

    archiveKanbanTodo(id) {
        const todo = this.ensureKanbanTodoState().localTodos.find(item => sameTodoId(item.id, id));
        if (!todo || todo.archived || todo.status !== 'done' || this._kanbanArchiveStates?.get(todo)?.pending) return;
        return this.saveKanbanTodoArchive([todo], false);
    }

    rejectKanbanTodo(id) {
        const modal = document.getElementById('kt-todo-modal-overlay');
        const worker = this.kanbanTodoWorkerId;
        const department = store.data.currentDepartmentId;
        return this.commitFormEdit(modal, () => {
            const todo = this.ensureKanbanTodoState().localTodos.find(item => sameTodoId(item.id, id));
            if (department !== store.data.currentDepartmentId || !todo?.isRequest || !this.isPendingKanbanTodo(todo)
                || todo.requestedBy === worker || !this.getKanbanRequestRecipients(todo).active.includes(worker)) {
                throw new Error('依頼先または進捗が変わりました。依頼内容を確認してください。');
            }
            todo.rejectedBy.push(worker);
            todo.updatedAt = new Date().toISOString();
            this.addKanbanTodoLog(`${this.getKanbanTodoWorkerName(worker)}が依頼「${todo.title || '無題'}」を拒否`);
        }, () => {
            this.finishEditDraft(modal);
            this.closeKanbanTodoModal();
            this.renderKanbanLocalTodos();
        });
    }

    insertKanbanTextAtCursor(text) {
        const textarea = document.getElementById('kt-task-desc');
        if (!textarea) return;
        const start = textarea.selectionStart ?? textarea.value.length;
        const end = textarea.selectionEnd ?? textarea.value.length;
        textarea.value = textarea.value.slice(0, start) + text + textarea.value.slice(end);
        textarea.focus();
        textarea.selectionStart = textarea.selectionEnd = start + text.length;
    }

    insertKanbanDetailCheckmark() {
        this.insertKanbanTextAtCursor('✅ ');
    }

    insertKanbanDetailTimestamp() {
        const now = new Date();
        this.insertKanbanTextAtCursor(`【${now.getMonth() + 1}/${now.getDate()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}】`);
    }

    insertKanbanDetailSeparator() {
        this.insertKanbanTextAtCursor('\n------------------------------\n');
    }

    insertKanbanDetailTemplate() {
        this.insertKanbanTextAtCursor('\n【状況】\n【確認】\n【対応】\n【結果】\n');
    }

    openKanbanWorkerPanel() {
        const d = this.ensureKanbanTodoState();
        this.openKanbanPanel('作業員管理', `
            <div class="kt-worker-panel">
                <div class="kt-worker-sync-note">
                    ToDoの作業員は連絡帳の「基幹社員」と同期しています。追加・名前変更・削除は連絡帳の人名管理から行ってください。
                    <button type="button" class="secondary-btn" onclick="app.closeKanbanTodoModal(); app.openShiftMemberTypeManageModal()">人名管理を開く</button>
                </div>
                ${d.localTodoWorkers.map(w => `
                    <div class="kt-worker-row">
                        <span>${this.escapeHtml(w.name)}</span>
                        <small>基幹社員</small>
                    </div>
                `).join('')}
            </div>
        `);
    }

    addKanbanTodoWorker() {
        alert('ToDoの作業員は連絡帳の基幹社員と同期しています。連絡帳の人名管理で追加してください。');
    }

    deleteKanbanTodoWorker(id) {
        alert('ToDoの作業員は連絡帳の基幹社員と同期しています。連絡帳の人名管理で削除またはサポート社員へ変更してください。');
    }

    openKanbanLogPanel() {
        const d = this.ensureKanbanTodoState();
        this.openKanbanPanel('ログ履歴', `
            <div class="kt-log-history">
                ${d.localTodoLogs.map(log => `<div><b>${this.escapeHtml(this.formatKanbanTodoTime(log.time))}</b><span>${this.escapeHtml(log.text || '')}</span></div>`).join('') || '<p class="kt-muted">ログはありません</p>'}
            </div>
        `);
    }

    toggleKanbanTodoHistory(open = true) {
        if (!open) return this.closeKanbanTodoModal();
        const d = this.ensureKanbanTodoState();
        const filters = this._kanbanHistoryFilters || {};
        this.openKanbanPanel('過去履歴', `
            <div class="kt-history-filters">
                <input type="text" id="kt-history-search" value="${this.escapeHtml(filters.query || '')}" placeholder="タイトル・詳細・担当者で検索..." oninput="app.renderKanbanTodoHistoryList()">
                <select id="kt-history-source-filter" onchange="app.renderKanbanTodoHistoryList()">
                    <option value="all" ${(!filters.source || filters.source === 'all') ? 'selected' : ''}>すべて</option>
                    <option value="shift" ${filters.source === 'shift' ? 'selected' : ''}>連絡帳由来</option>
                    <option value="fiveS" ${filters.source === 'fiveS' ? 'selected' : ''}>5S由来</option>
                    <option value="request" ${filters.source === 'request' ? 'selected' : ''}>依頼のみ</option>
                </select>
                <select id="kt-history-priority-filter" onchange="app.renderKanbanTodoHistoryList()">
                    <option value="all" ${(!filters.priority || filters.priority === 'all') ? 'selected' : ''}>優先度すべて</option>
                    <option value="high" ${filters.priority === 'high' ? 'selected' : ''}>高のみ</option>
                    <option value="medium" ${filters.priority === 'medium' ? 'selected' : ''}>中のみ</option>
                    <option value="low" ${filters.priority === 'low' ? 'selected' : ''}>低のみ</option>
                </select>
                <input type="date" id="kt-history-date-from" value="${this.escapeHtml(filters.dateFrom || '')}" onchange="app.renderKanbanTodoHistoryList()" title="履歴移動日 開始">
                <input type="date" id="kt-history-date-to" value="${this.escapeHtml(filters.dateTo || '')}" onchange="app.renderKanbanTodoHistoryList()" title="履歴移動日 終了">
                <button type="button" class="secondary-btn kt-history-reset-btn" onclick="app.resetKanbanTodoHistoryFilters()">リセット</button>
            </div>
            <div id="kt-history-count" class="kt-history-count"></div>
            <div class="kt-history-list">
                <div id="kt-history-results"></div>
            </div>
        `, 'kt-history-list-panel');
        this.renderKanbanTodoHistoryList();
    }

    getKanbanTodoHistoryFiltersFromDom() {
        const saved = this._kanbanHistoryFilters || {};
        return {
            query: document.getElementById('kt-history-search')?.value ?? saved.query ?? '',
            source: document.getElementById('kt-history-source-filter')?.value ?? saved.source ?? 'all',
            priority: document.getElementById('kt-history-priority-filter')?.value ?? saved.priority ?? 'all',
            dateFrom: document.getElementById('kt-history-date-from')?.value ?? saved.dateFrom ?? '',
            dateTo: document.getElementById('kt-history-date-to')?.value ?? saved.dateTo ?? ''
        };
    }

    resetKanbanTodoHistoryFilters() {
        this._kanbanHistoryFilters = { query: '', source: 'all', priority: 'all', dateFrom: '', dateTo: '' };
        ['kt-history-search', 'kt-history-date-from', 'kt-history-date-to'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });
        const source = document.getElementById('kt-history-source-filter');
        const priority = document.getElementById('kt-history-priority-filter');
        if (source) source.value = 'all';
        if (priority) priority.value = 'all';
        this.renderKanbanTodoHistoryList();
    }

    getFilteredKanbanTodoHistory(filters = this._kanbanHistoryFilters || {}) {
        const d = this.ensureKanbanTodoState();
        const query = MaintenanceStore.toHalfWidthLower(filters.query || '');
        const sourceFilter = filters.source || 'all';
        const priorityFilter = filters.priority || 'all';
        const dateFrom = filters.dateFrom || '';
        const dateTo = filters.dateTo || '';
        return d.localTodos
            .filter(todo => todo.archived)
            .filter(todo => {
                const source = todo.shiftRequestSource || {};
                const isShift = !!(source.dateStr && source.shift);
                const isFiveS = this.isKanbanTodoFiveSRequest?.(todo);
                if (sourceFilter === 'shift' && !isShift) return false;
                if (sourceFilter === 'fiveS' && !isFiveS) return false;
                if (sourceFilter === 'request' && !todo.isRequest) return false;
                const priority = todo.priority === 'normal' ? 'medium' : (todo.priority || 'medium');
                if (priorityFilter !== 'all' && priority !== priorityFilter) return false;
                if (dateFrom || dateTo) {
                    const archivedAt = new Date(todo.archivedAt || '');
                    if (!Number.isFinite(archivedAt.getTime())) return false;
                    const archivedDate = this.getLocalDateString(archivedAt);
                    if ((dateFrom && archivedDate < dateFrom) || (dateTo && archivedDate > dateTo)) return false;
                }
                if (!query) return true;
                const haystack = MaintenanceStore.toHalfWidthLower([
                    todo.title || '',
                    todo.description || '',
                    todo.completionComment || '',
                    this.getKanbanTodoRequestTargetLabel(todo),
                    todo.deadlineDate || ''
                ].join(' '));
                return haystack.includes(query);
            })
            .sort((a, b) => String(b.archivedAt || b.updatedAt || '').localeCompare(String(a.archivedAt || a.updatedAt || '')));
    }

    renderKanbanTodoHistoryList() {
        const target = document.getElementById('kt-history-results');
        if (!target) return;
        this._kanbanHistoryFilters = this.getKanbanTodoHistoryFiltersFromDom();
        const total = this.ensureKanbanTodoState().localTodos.filter(todo => todo.archived).length;
        const archived = this.getFilteredKanbanTodoHistory(this._kanbanHistoryFilters);
        this._kanbanHistoryResultIds = archived.map(todo => String(todo.id));
        const countEl = document.getElementById('kt-history-count');
        if (countEl) countEl.textContent = `${total}件中 ${archived.length}件表示`;
        target.innerHTML = archived.map(todo => {
            const source = todo.shiftRequestSource || {};
            const priorityLabels = { low: '低', medium: '中', normal: '中', high: '高' };
            const priorityKey = todo.priority === 'normal' ? 'medium' : (todo.priority || 'medium');
            const priorityBadge = `<span class="kt-history-priority priority-${this.escapeHtml(priorityKey)}">優先度 ${this.escapeHtml(priorityLabels[todo.priority] || priorityLabels[priorityKey] || '中')}</span>`;
            const sourceBadge = this.isKanbanTodoFiveSRequest?.(todo)
                ? '<span class="kt-history-source five-s">5S</span>'
                : (source.dateStr && source.shift ? '<span class="kt-history-source shift">連絡帳</span>' : '');
            return `
                <article class="kt-history-card priority-${this.escapeHtml(priorityKey)}" onclick="app.openKanbanTodoHistoryDetail('${this.escapeJs(todo.id)}')">
                    <div class="kt-history-card-main">
                        <b>${sourceBadge}${priorityBadge}${this.escapeHtml(todo.title || '無題')}</b>
                        <span>${this.escapeHtml(todo.deadlineDate || '期限なし')} / ${this.escapeHtml(this.getKanbanTodoRequestTargetLabel(todo))} / 履歴: ${this.escapeHtml(this.formatKanbanTodoTime(todo.archivedAt) || '-')}</span>
                    </div>
                    <button type="button" class="secondary-btn kt-history-restore-btn" title="処理済へ戻す" onclick="event.stopPropagation(); app.restoreKanbanTodo('${this.escapeJs(todo.id)}')">戻す</button>
                    ${todo.completionComment ? `<small>${this.escapeHtml(todo.completionComment)}</small>` : ''}
                </article>
            `;
        }).join('') || '<p class="kt-muted">条件に合う履歴はありません</p>';
    }

    openKanbanTodoHistoryDetail(id) {
        const d = this.ensureKanbanTodoState();
        const todo = d.localTodos.find(item => sameTodoId(item.id, id));
        if (!todo) return;
        const priorityLabels = { low: '低', medium: '中', high: '高' };
        const statusLabels = { todo: '未着手', progress: '処理中', done: '完了' };
        const historyIds = Array.isArray(this._kanbanHistoryResultIds) && this._kanbanHistoryResultIds.length
            ? this._kanbanHistoryResultIds
            : this.getFilteredKanbanTodoHistory(this._kanbanHistoryFilters || {}).map(item => String(item.id));
        const historyIndex = historyIds.indexOf(String(id));
        const prevHistoryId = historyIndex > 0 ? historyIds[historyIndex - 1] : '';
        const nextHistoryId = historyIndex >= 0 && historyIndex < historyIds.length - 1 ? historyIds[historyIndex + 1] : '';
        const historyPosition = historyIndex >= 0 ? `${historyIndex + 1} / ${historyIds.length}` : '';
        const assignedTo = this.getKanbanTodoRequestTargetLabel(todo);
        const requestedBy = todo.requestedBy ? this.getKanbanTodoWorkerName(todo.requestedBy) : '未設定';
        const source = todo.shiftRequestSource || {};
        const sourceLabel = source.dateStr && source.shift
            ? `${source.dateStr} / ${this.getShiftNotebookLabel(source.shift).name}`
            : 'なし';
        this.openKanbanPanel('履歴詳細', `
            <div class="kt-history-detail">
                <div class="kt-history-detail-title">${this.escapeHtml(todo.title || '無題')}</div>
                <div class="kt-history-detail-nav">
                    <button type="button" class="secondary-btn" ${prevHistoryId ? `onclick="app.openKanbanTodoHistoryDetail('${this.escapeJs(prevHistoryId)}')"` : 'disabled'}>前へ</button>
                    <span>${this.escapeHtml(historyPosition || '履歴詳細')}</span>
                    <button type="button" class="secondary-btn" ${nextHistoryId ? `onclick="app.openKanbanTodoHistoryDetail('${this.escapeJs(nextHistoryId)}')"` : 'disabled'}>次へ</button>
                </div>
                <div class="kt-history-detail-grid">
                    <span>状態</span><b>${this.escapeHtml(statusLabels[todo.status] || todo.status || '未設定')}</b>
                    <span>元の優先度</span><b><span class="kt-history-priority priority-${this.escapeHtml(todo.priority === 'normal' ? 'medium' : (todo.priority || 'medium'))}">優先度 ${this.escapeHtml(priorityLabels[todo.priority] || priorityLabels[todo.priority === 'normal' ? 'medium' : (todo.priority || 'medium')] || '中')}</span></b>
                    <span>期限</span><b>${this.escapeHtml(todo.deadlineDate || '期限なし')}${todo.deadlineTime ? ` ${this.escapeHtml(todo.deadlineTime)}` : ''}</b>
                    <span>依頼先</span><b>${this.escapeHtml(assignedTo)}</b>
                    <span>依頼者</span><b>${this.escapeHtml(requestedBy)}</b>
                    <span>完了日時</span><b>${this.escapeHtml(this.formatKanbanTodoTime(todo.completedAt) || '-')}</b>
                    <span>履歴移動</span><b>${this.escapeHtml(this.formatKanbanTodoTime(todo.archivedAt) || '-')}</b>
                    <span>依頼元</span><b>${todo.tipsSource?.id ? todoTipButton(this, todo) : this.escapeHtml(sourceLabel)}</b>
                    <span>完了コメント</span><b>${this.escapeHtml(todo.completionComment || '-')}</b>
                </div>
                <div class="kt-history-detail-desc-edit">
                    <div class="kt-history-detail-desc-label">詳細本文</div>
                    <textarea id="kt-history-detail-desc-input">${this.escapeHtml(todo.description || '')}</textarea>
                </div>
                <div class="kt-history-detail-actions">
                    <button type="button" class="secondary-btn" onclick="app.toggleKanbanTodoHistory(true)">一覧へ戻る</button>
                    ${source.dateStr && source.shift ? `<button type="button" class="secondary-btn" onclick="app.openShiftNotebookFromTodoCard('${this.escapeJs(todo.id)}')"><i class="fa-solid fa-calendar-days"></i> 依頼元へ</button>` : ''}
                    <button type="button" class="primary-btn" onclick="app.saveKanbanTodoHistoryDescription('${this.escapeJs(todo.id)}')">本文を保存</button>
                    <label class="kt-history-restore-control">
                        <span>戻し先</span>
                        <select id="kt-history-restore-status">
                            <option value="done" selected>処理済</option>
                            <option value="progress">処理中</option>
                            <option value="todo">未着手</option>
                        </select>
                    </label>
                    <button type="button" class="primary-btn" onclick="app.restoreKanbanTodo('${this.escapeJs(todo.id)}', document.getElementById('kt-history-restore-status')?.value || 'done')">戻す</button>
                </div>
            </div>
        `, 'kt-history-detail-panel');
    }

    async saveKanbanTodoHistoryDescription(id) {
        return this.commitFormEdit(document.getElementById('kt-history-detail-desc-input')?.parentElement, () => {
        const d = this.ensureKanbanTodoState();
        const todo = d.localTodos.find(item => sameTodoId(item.id, id));
        if (!todo?.archived) throw new Error('更新するToDo履歴が見つかりません。');
        todo.description = document.getElementById('kt-history-detail-desc-input')?.value || '';
        todo.updatedAt = new Date().toISOString();
        if (!Array.isArray(todo.changeLog)) todo.changeLog = [];
        todo.changeLog.unshift({
            at: todo.updatedAt,
            by: this.getKanbanTodoWorkerName(this.kanbanTodoWorkerId),
            action: '履歴本文更新',
            fields: ['詳細']
        });
        todo.changeLog = todo.changeLog.slice(0, 50);
        this.addKanbanTodoLog(`履歴本文更新: 「${todo.title || '無題'}」`);
        }, () => this.showToast?.('履歴本文を保存しました', 'success'));
    }

    restoreKanbanTodo(id, status = 'done') {
        const departmentId = store.data.currentDepartmentId;
        const panel = document.querySelector('#kt-panel-overlay .kt-panel');
        const view = this.currentView;
        const nextStatus = ['todo', 'progress', 'done'].includes(status) ? status : 'done';
        const statusLabels = { todo: '未着手', progress: '処理中', done: '処理済' };
        let todo, syncFeedback;
        return this.commitFormEdit(panel, () => {
            if (departmentId !== store.data.currentDepartmentId) throw new Error('復元するToDoの部署を開いてください。');
            const department = this.ensureKanbanTodoState();
            todo = department.localTodos.find(item => sameTodoId(item.id, id));
            if (!todo?.archived) throw new Error('復元するToDoが過去履歴に見つかりません。');
            const previousStatus = todo.status || (todo.done ? 'done' : 'todo');
            const now = new Date().toISOString();
            todo.archived = false;
            todo.archivedAt = '';
            todo.restoredAt = now;
            todo.status = nextStatus;
            todo.done = nextStatus === 'done';
            if (!todo.done) todo.completedAt = '';
            else if (previousStatus !== 'done' || !todo.completedAt) todo.completedAt = now;
            todo.updatedAt = now;
            syncFeedback = todo.shiftRequestSource && previousStatus !== nextStatus;
            this.syncKanbanTodoStatusToNotebook(todo, previousStatus, 'stored');
            this.addKanbanTodoLog(`履歴から復元（${statusLabels[nextStatus]}）: 「${todo.title || '無題'}」`, department);
        }, () => {
            if (departmentId !== store.data.currentDepartmentId) return;
            if (syncFeedback) this.copySavedKanbanFeedbackToEditor(todo);
            this.updateTodoRequestCountBadge();
            if (view !== this.currentView || (panel && !panel.isConnected)) return;
            this.closeKanbanTodoModal();
            this._todoBoardOrigin = { source: 'history', department: departmentId, todoId: todo.id };
            this.switchView('todos');
            this.renderKanbanLocalTodos();
            this.highlightKanbanTodoCard(todo.id);
        });
    }

    openKanbanPanel(title, bodyHtml, panelClass = '') {
        document.getElementById('kt-panel-overlay')?.remove();
        document.body.insertAdjacentHTML('beforeend', `
            <div id="kt-panel-overlay" class="kt-modal-overlay active" onclick="if(event.target === this) app.closeKanbanTodoModal()">
                <div class="kt-modal kt-panel ${this.escapeHtml(panelClass)}">
                    <div class="kt-modal-header">
                        <h2>${this.escapeHtml(title)}</h2>
                        <button type="button" onclick="app.closeKanbanTodoModal()"><i class="fa-solid fa-xmark"></i></button>
                    </div>
                    ${bodyHtml}
                </div>
            </div>
        `);
    }

    ensureLocalTodos() {
        if (!store.activeData.localTodos) store.activeData.localTodos = [];
        return store.activeData.localTodos;
    }

    setTodoFilter(filter) {
        this.todoFilter = filter || 'active';
        this.renderLocalTodos();
    }

    addLocalTodo() {
        const titleInput = document.getElementById('todo-title-input');
        const dateInput = document.getElementById('todo-date-input');
        const priorityInput = document.getElementById('todo-priority-input');
        const title = (titleInput?.value || '').trim();
        if (!title) {
            titleInput?.focus();
            return;
        }
        const todos = this.ensureLocalTodos();
        todos.unshift({
            id: `todo-${Date.now()}-${Math.random().toString(36).slice(2)}`,
            title,
            dueDate: dateInput?.value || '',
            priority: priorityInput?.value || 'normal',
            done: false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        });
        if (titleInput) titleInput.value = '';
        store.save();
        this.renderLocalTodos();
        titleInput?.focus();
    }

    toggleLocalTodo(id) {
        const todo = this.ensureLocalTodos().find(item => sameTodoId(item.id, id));
        if (!todo) return;
        todo.done = !todo.done;
        todo.updatedAt = new Date().toISOString();
        store.save();
        this.renderLocalTodos();
    }

    editLocalTodo(id) {
        const todo = this.ensureLocalTodos().find(item => sameTodoId(item.id, id));
        if (!todo) return;
        const title = prompt('ToDoの内容を変更', todo.title || '');
        if (title === null) return;
        const trimmed = title.trim();
        if (!trimmed) return;
        todo.title = trimmed;
        todo.updatedAt = new Date().toISOString();
        store.save();
        this.renderLocalTodos();
    }

    deleteLocalTodo(id) {
        const todos = this.ensureLocalTodos();
        const todo = todos.find(item => sameTodoId(item.id, id));
        if (!todo) return;
        store.activeData.localTodos = todos.filter(item => !sameTodoId(item.id, id));
        store.save();
        this.renderLocalTodos();
        this.showUndoNotice(`ToDo「${todo.title || '無題'}」を削除しました`, () => {
            store.activeData.localTodos.push(todo);
            store.save();
            this.renderLocalTodos();
        }, null, document.body, 'todo-undo');
    }

    updateLocalTodoField(id, field, value) {
        const todo = this.ensureLocalTodos().find(item => sameTodoId(item.id, id));
        if (!todo || !['dueDate', 'priority'].includes(field)) return;
        if (field === 'dueDate') {
            const { time } = kanbanDeadlineFields(todo);
            todo.dueDate = value || '';
            setKanbanDeadline(todo, todo.dueDate, time);
        } else todo.priority = value || '';
        todo.updatedAt = new Date().toISOString();
        store.save();
        this.renderLocalTodos();
    }

    renderLocalTodos() {
        const list = document.getElementById('todo-list');
        if (!list) return;
        const filter = this.todoFilter || 'active';
        this.todoFilter = filter;
        ['active', 'all', 'done'].forEach(key => {
            document.getElementById(`todo-filter-${key}`)?.classList.toggle('active', filter === key);
        });
        const query = MaintenanceStore.toHalfWidthLower(document.getElementById('todo-search-input')?.value || '');
        const today = new Date();
        const priorityLabels = { high: '高', normal: '通常', low: '低' };
        const todos = this.ensureLocalTodos()
            .filter(todo => filter === 'all' || (filter === 'done' ? todo.done : !todo.done))
            .filter(todo => !query || MaintenanceStore.toHalfWidthLower(`${todo.title || ''} ${todo.dueDate || ''} ${priorityLabels[todo.priority] || ''}`).includes(query))
            .sort((a, b) => Number(a.done) - Number(b.done) || (a.dueDate || '9999-99-99').localeCompare(b.dueDate || '9999-99-99') || (b.createdAt || '').localeCompare(a.createdAt || ''));

        if (todos.length === 0) {
            list.innerHTML = `
                <div class="todo-empty">
                    <i class="fa-solid fa-list-check"></i>
                    <div>${query ? '該当するToDoはありません' : 'ToDoはありません'}</div>
                </div>
            `;
            return;
        }

        list.innerHTML = todos.map(todo => {
            const overdue = this.getKanbanDeadlineStatus(todo, today) === 'overdue';
            return `
                <article class="todo-item ${todo.done ? 'done' : ''} ${overdue ? 'overdue' : ''}">
                    <button type="button" class="todo-check" onclick="app.toggleLocalTodo('${this.escapeJs(todo.id)}')" title="${todo.done ? '未完了に戻す' : '完了にする'}">
                        <i class="fa-solid ${todo.done ? 'fa-check' : 'fa-circle'}"></i>
                    </button>
                    <div class="todo-main">
                        <div class="todo-title">${this.escapeHtml(todo.title || '')}</div>
                        <div class="todo-meta">
                            <span class="todo-priority ${todo.priority || 'normal'}">${priorityLabels[todo.priority] || '通常'}</span>
                            <label>期限 <input type="date" value="${this.escapeHtml(todo.dueDate || '')}" onchange="app.updateLocalTodoField('${this.escapeJs(todo.id)}', 'dueDate', this.value)"></label>
                            ${overdue ? '<span class="todo-overdue">期限超過</span>' : ''}
                        </div>
                    </div>
                    <select class="todo-priority-select" onchange="app.updateLocalTodoField('${this.escapeJs(todo.id)}', 'priority', this.value)">
                        <option value="high" ${todo.priority === 'high' ? 'selected' : ''}>高</option>
                        <option value="normal" ${!todo.priority || todo.priority === 'normal' ? 'selected' : ''}>通常</option>
                        <option value="low" ${todo.priority === 'low' ? 'selected' : ''}>低</option>
                    </select>
                    <button type="button" class="icon-btn" onclick="app.editLocalTodo('${this.escapeJs(todo.id)}')" title="編集"><i class="fa-solid fa-pen"></i></button>
                    <button type="button" class="icon-btn todo-delete" onclick="app.deleteLocalTodo('${this.escapeJs(todo.id)}')" title="削除"><i class="fa-solid fa-trash-can"></i></button>
                </article>
            `;
        }).join('');
    }

    // --- Calendar Implementation ---
    }

    for (const name of Object.getOwnPropertyNames(MaintenanceAppTodoMethods.prototype)) {
        if (name !== 'constructor') {
            MaintenanceApp.prototype[name] = MaintenanceAppTodoMethods.prototype[name];
        }
    }
})();
