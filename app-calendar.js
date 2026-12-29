(function () {
    if (typeof MaintenanceApp === 'undefined') return;

    class MaintenanceAppCalendarMethods extends MaintenanceApp {
    setupCalendarControls() {
        const days = document.getElementById('calendar-days');
        if (!days || days.dataset.calendarControls) return;
        days.dataset.calendarControls = 'true';
        let preference;
        try { preference = localStorage.getItem('maintenance_calendar_span_v1'); } catch { /* This tab only. */ }
        this.calendarSpan = ['month', 'week', 'day'].includes(preference) ? preference
            : window.matchMedia?.('(max-width: 620px)').matches ? 'week' : 'month';
        for (const button of document.getElementById('view-calendar')?.querySelectorAll('[data-cal-span]') || []) {
            button.onclick = () => this.selectCalendarSpan(button.dataset.calSpan);
        }
        document.getElementById('cal-prev').onclick = () => this.moveCalendarSpan(-1);
        document.getElementById('cal-next').onclick = () => this.moveCalendarSpan(1);
        document.getElementById('cal-today').onclick = () => this.focusCalendarDate(new Date());
        document.getElementById('cal-background').onclick = () => this.toggleCalendarBackgroundMode();
        document.getElementById('cal-agenda').onclick = () => this.openCalendarAgenda();
        this.setupCalendarMonthPicker();
        days.addEventListener('keydown', event => {
            if (!event.target.matches('.day-number') || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
            const date = new Date(event.target.dataset.date + 'T12:00:00');
            const stride = this.calendarSpan === 'month' ? 7 : 1;
            const steps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -stride, ArrowDown: stride, Home: -date.getDay(), End: 6 - date.getDay() };
            if (Object.hasOwn(steps, event.key)) date.setDate(date.getDate() + steps[event.key]);
            else if (event.key === 'PageUp' || event.key === 'PageDown') {
                const day = date.getDate();
                date.setMonth(date.getMonth() + (event.key === 'PageUp' ? -1 : 1), 1);
                date.setDate(Math.min(day, new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()));
            } else return;
            event.preventDefault();
            this.focusCalendarDate(date);
        });

        // The header may wrap one frame after a change in zoom or monitor size.
        // Keep the selected date visible without moving focus away from other controls.
        const viewport = document.getElementById('content-viewport');
        if (viewport && typeof ResizeObserver === 'function') {
            const observer = new ResizeObserver(() => {
                const focused = document.activeElement;
                if (days.contains(focused) && focused.matches('.day-number')) this.revealCalendarCell(focused);
            });
            observer.observe(viewport);
            observer.observe(days);
        }

        const todoToggle = document.getElementById('cal-todo-toggle');
        this.calendarShowTodos = true;
        const todoKey = this.backupStatusKey('maintenance_calendar_todos_v1');
        try { this.calendarShowTodos = localStorage.getItem(todoKey) !== 'off'; } catch { /* Use the default. */ }
        if (todoToggle) {
            todoToggle.onclick = () => {
                this.calendarShowTodos = !this.calendarShowTodos;
                try { localStorage.setItem(todoKey, this.calendarShowTodos ? 'on' : 'off'); } catch { /* This tab only. */ }
                this.renderCalendar();
            };
        }

        const compactBtn = document.getElementById('calendar-compact-toggle');
        if (compactBtn) {
            const syncCompact = () => {
                compactBtn.classList.toggle('active', this.calendarCompactMode);
                compactBtn.setAttribute('aria-pressed', String(this.calendarCompactMode));
            };
            syncCompact();
            compactBtn.addEventListener('click', () => {
                this.calendarCompactMode = !this.calendarCompactMode;
                localStorage.setItem('calendar_compact_mode', String(this.calendarCompactMode));
                syncCompact();
                this.renderCalendar();
            });
        }

        // A shared PC can stay open overnight. Refresh date-dependent badges without
        // changing the selected month or discarding an editor that is still open.
        const refreshDay = () => {
            clearTimeout(this._calendarMidnightTimer);
            if (document.hidden) return;
            const now = new Date();
            const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
            this._calendarMidnightTimer = setTimeout(refreshDay, next - now);
            if (this.currentView === 'calendar' && this._calendarRenderedDay && this._calendarRenderedDay !== this.getLocalDateString(now)) {
                this.renderCalendar();
                document.querySelector('#modal-overlay:not(.hidden) #modal-content')?.refreshCalendarDay?.();
            }
        };
        document.addEventListener('visibilitychange', refreshDay);
        window.addEventListener('focus', refreshDay);
        refreshDay();
    }

    setupCalendarMonthPicker() {
        const picker = document.getElementById('calendar-month-picker');
        const field = picker.querySelector('#cal-picker-year');
        const months = picker.querySelector('.calendar-picker-months');
        const sync = () => {
            const year = field.valueAsNumber;
            const today = new Date();
            for (const button of months.children) {
                const month = Number(button.dataset.month);
                const current = year === this.currentDate.getFullYear() && month === this.currentDate.getMonth();
                button.setAttribute('aria-pressed', String(current));
                if (year === today.getFullYear() && month === today.getMonth()) button.setAttribute('aria-current', 'date');
                else button.removeAttribute('aria-current');
            }
            for (const button of picker.querySelectorAll('[data-year-step]')) {
                button.disabled = Number(button.dataset.yearStep) < 0 ? year <= 1000 : year >= 9999;
            }
        };
        for (let month = 0; month < 12; month++) {
            const button = document.createElement('button');
            button.type = 'button';
            button.dataset.month = month;
            button.textContent = (month + 1) + '月';
            button.onclick = () => {
                if (!field.reportValidity()) return;
                picker.close();
                const year = field.valueAsNumber;
                if (this.calendarSpan === 'month') return this.showCalendarMonth(year, month);
                const day = Math.min(this.currentDate.getDate(), new Date(year, month + 1, 0).getDate());
                this.showCalendarDate(new Date(year, month, day));
            };
            months.appendChild(button);
        }
        field.oninput = sync;
        for (const button of picker.querySelectorAll('[data-year-step]')) {
            button.onclick = () => {
                if (!field.reportValidity()) return;
                field.value = field.valueAsNumber + Number(button.dataset.yearStep);
                sync();
            };
        }
        document.getElementById('current-month-display').onclick = () => {
            field.value = this.currentDate.getFullYear();
            sync();
            picker.showModal();
            months.children[this.currentDate.getMonth()].focus();
        };
        picker.querySelector('[data-picker-close]').onclick = () => picker.close();
        picker.onclick = event => {
            if (event.target !== picker) return;
            const box = picker.getBoundingClientRect();
            if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) picker.close();
        };
    }

    selectCalendarSpan(span) {
        if (!['day', 'week', 'month'].includes(span)) return;
        try { localStorage.setItem('maintenance_calendar_span_v1', span); } catch { /* Keep the current choice. */ }
        if (span === this.calendarSpan) return;
        this.calendarSpan = span;
        this.showCalendarDate(this.currentDate);
    }

    calendarSpanDates() {
        const anchor = this.currentDate;
        const y = anchor.getFullYear(), m = anchor.getMonth(), d = anchor.getDate();
        const day = this.calendarSpan === 'day', week = this.calendarSpan === 'week';
        const count = day ? 1 : week ? 7 : new Date(y, m + 1, 0).getDate();
        const start = day ? d : week ? d - anchor.getDay() : 1;
        // Use local dates, including weeks that span two months or years.
        return Array.from({ length: count }, (_, i) => new Date(y, m, start + i))
            .filter(date => date.getFullYear() >= 1000 && date.getFullYear() <= 9999);
    }

    // Share the actual visible dates, including cross-year weeks, with every summary link.
    calendarSpanRange() {
        const mode = this.calendarSpan || 'month';
        const days = this.calendarSpanDates();
        const start = days[0], end = days[days.length - 1];
        const stamp = (date, withYear) => (withYear ? date.getFullYear() + '年' : '') + (date.getMonth() + 1) + '月' + date.getDate() + '日';
        const caption = mode === 'week' ? stamp(start, true) + '〜' + stamp(end, start.getFullYear() !== end.getFullYear())
            : mode === 'day' ? stamp(start, true) + '（' + '日月火水木金土'[start.getDay()] + '）'
            : start.getFullYear() + '年' + (start.getMonth() + 1) + '月';
        return { days, start, end, caption };
    }

    moveCalendarSpan(step) {
        const date = new Date(this.currentDate);
        if (this.calendarSpan === 'day' || this.calendarSpan === 'week') {
            date.setDate(date.getDate() + (this.calendarSpan === 'day' ? 1 : 7) * step);
            if (date.getFullYear() < 1000) date.setFullYear(1000, 0, 1);
            if (date.getFullYear() > 9999) date.setFullYear(9999, 11, 31);
            this.showCalendarDate(date);
        } else this.showCalendarMonth(date.getFullYear(), date.getMonth() + step);
    }

    showCalendarMonth(year, month) {
        this.showCalendarDate(new Date(year, month, 1));
    }

    showCalendarDate(date) {
        if (!(date.getFullYear() >= 1000 && date.getFullYear() <= 9999)) return;
        this.currentDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        this.renderCalendar();
        const view = document.getElementById('content-viewport');
        view.scrollTop = 0;
        view.scrollLeft = 0;
    }

    focusCalendarDate(date) {
        const year = date.getFullYear();
        const month = date.getMonth();
        if (!(year >= 1000 && year <= 9999)) return;
        if (year !== this.currentDate.getFullYear() || month !== this.currentDate.getMonth()
            || !document.querySelector('#calendar-days .day-number[data-date="' + this.getLocalDateString(date) + '"]')) {
            this.showCalendarDate(date);
        } else this.currentDate = new Date(year, month, date.getDate());
        const button = document.querySelector('#calendar-days .day-number[data-date="' + this.getLocalDateString(date) + '"]');
        if (!button) return;
        button.focus({ preventScroll: true });
        this.revealCalendarCell(button);
    }

    revealCalendarCell(button) {
        // Reveal the whole cell when possible. In a tall week, keep the date and the
        // first entries below the weekday heading, even on a low-height display.
        const view = document.getElementById('content-viewport');
        const cell = button.closest('.day-cell');
        const inset = parseFloat(getComputedStyle(view).scrollPaddingTop) || 0;
        const available = view.clientHeight - inset;
        const top = view.getBoundingClientRect().top;
        const bounds = cell.getBoundingClientRect();
        const fits = bounds.top >= top + inset && bounds.bottom <= top + view.clientHeight;
        // Leave room for the search header to finish wrapping after a display change.
        const block = cell.offsetHeight > available ? 'start' : fits ? 'nearest' : 'center';
        cell.scrollIntoView({ block, inline: 'nearest', behavior: 'instant' });
    }

    getCalendarBackgroundMode() {
        return localStorage.getItem('calendar_background_mode') === 'season' ? 'season' : 'anime';
    }

    toggleCalendarBackgroundMode() {
        const nextMode = this.getCalendarBackgroundMode() === 'anime' ? 'season' : 'anime';
        localStorage.setItem('calendar_background_mode', nextMode);
        this.renderCalendar();
        if (typeof this.showToast === 'function') {
            this.showToast(nextMode === 'anime' ? 'アニメ調背景に切り替えました' : '季節背景に切り替えました');
        }
    }

    renderCalendarBadgeText(badge, item, description, action) {
        const machine = this.getHistoryMachine(item);
        const line = String(item.lineNo ?? '').trim() || String(machine?.lineNo ?? '').trim();
        const category = String(item.machineCategory || machine?.category || '').slice(0, 1);
        const stamp = [line && this.getLineStampLabel(line), category].filter(Boolean).join('-');
        const model = MaintenanceApp.isModelBlank(machine?.model) ? machine?.name : machine.model;
        const label = [model, description].filter(Boolean).join('・');
        const content = document.createElement('span');
        content.className = 'calendar-event-body';
        if (stamp) {
            const colors = this.getLineColors(line) || this.getLineColors('');
            const tag = document.createElement('span');
            tag.className = 'calendar-event-line';
            tag.style.backgroundColor = colors.bg;
            tag.style.color = colors.text;
            tag.textContent = /^\d+$/.test(line) ? [line + '号', category].filter(Boolean).join('・') : stamp;
            content.appendChild(tag);
        }
        const text = document.createElement('span');
        text.className = 'calendar-event-text';
        text.textContent = label;
        content.appendChild(text);
        badge.appendChild(content);
        badge.title = [this.calendarEquipmentLabel(item, machine), description, action].filter(Boolean).join('\n');
    }

    buildCalendarRenderCache() {
        const historyByDate = new Map();
        const completionByTaskDate = new Map();
        const legacyCompletionByTask = new Map();
        let owners;
        const addCompletion = (index, key, machineId) => {
            if (!index.has(key)) index.set(key, new Set());
            index.get(key).add(String(machineId ?? ''));
        };
        for (const record of store.activeData.history || []) {
            if (record?.date) {
                if (!historyByDate.has(record.date)) historyByDate.set(record.date, []);
                historyByDate.get(record.date).push(record);
            }
            if (record?.taskId == null || record.taskId === '' || record.isManualGuide) continue;
            const taskId = String(record.taskId);
            let owner = String(record.machineId ?? '');
            if (!owner) {
                owners ??= this.getScheduledTaskOwners();
                if (owners.get(taskId) === null) continue;
                owner = owners.get(taskId) || '';
            }
            const completedDate = record.scheduledDate || record.date;
            if (completedDate) addCompletion(completionByTaskDate, JSON.stringify([taskId, String(completedDate)]), owner);
            if (!record.scheduledDate) addCompletion(legacyCompletionByTask, taskId, owner);
        }
        return {
            historyByDate,
            scheduledByDate: new Map(),
            completionByTaskDate,
            legacyCompletionByTask
        };
    }

    indexCalendarScheduledTasks(year, month, cache = this._calendarRenderCache) {
        const scheduledByDate = cache.scheduledByDate;
        const lastDate = new Date(year, month + 1, 0).getDate();
        if (Number.isFinite(lastDate)) {
            const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
            for (let day = 1; day <= lastDate; day++) {
                scheduledByDate.set(`${monthPrefix}${String(day).padStart(2, '0')}`, []);
            }
            const firstDate = `${monthPrefix}01`;
            const finalDate = `${monthPrefix}${String(lastDate).padStart(2, '0')}`;
            for (const task of this.getVisibleCalendarTasks()) {
                for (const dateStr of this.getTaskScheduledDatesBetween(task, firstDate, finalDate)) {
                    if (!scheduledByDate.has(dateStr)) continue;
                    if (this.isScheduledTaskOccurrenceDone(task, dateStr, undefined, cache)) continue;
                    scheduledByDate.get(dateStr).push(task);
                }
            }
        }
    }

    // Deliveries belong to the department, not an equipment line. Keep them
    // out of maintenance completion counts and the task drag/drop handlers.
    indexCalendarDeliveries(prefix = '', undated = null) {
        const byDate = new Map();
        const orders = store.activeData.partOrders || [];
        if (!orders.length) return byDate;
        const today = MaintenanceStore.toLocalDateString();
        for (const order of orders) {
            for (const { dueDate, quantity } of MaintenanceStore.partDeliveryPlan(order)) {
                if (!dueDate) {
                    undated?.push({ order, remaining: quantity, dueDate });
                    continue;
                }
                if (!dueDate.startsWith(prefix)) continue;
                if (!byDate.has(dueDate)) byDate.set(dueDate, []);
                byDate.get(dueDate).push({ order, remaining: quantity, overdue: dueDate < today, dueDate });
            }
        }
        return byDate;
    }

    getCalendarDeliveries(day) {
        return this.indexCalendarDeliveries(day).get(day) || [];
    }

    indexCalendarTodos(prefix = '', undated = null) {
        const days = new Map();
        if (this.calendarShowTodos === false) return days;
        const now = Date.now();
        for (const todo of store.activeData.localTodos || []) {
            if (todo?.id == null || todo.id === '' || !this.isPendingKanbanTodo(todo)) continue;
            const { date, time, overdueAt } = this.getKanbanDeadline(todo);
            if (date ? !date.startsWith(prefix) : !undated) continue;
            const { names, everyone, needsReissue } = this.getKanbanTodoAssignment(todo);
            const state = needsReissue ? '再依頼待ち' : todo.status === 'progress' ? '処理中' : '未処理';
            const info = [time, todo.isRequest && '依頼', state,
                everyone ? '全員' : names.join('、') || '担当未設定'].filter(Boolean).join(' ／ ');
            const entry = { todo, date, time, info, late: now >= overdueAt, title: todo.title || '無題のToDo' };
            if (!date) undated.push(entry);
            else {
                if (!days.has(date)) days.set(date, []);
                days.get(date).push(entry);
            }
        }
        for (const rows of days.values()) rows.sort((a, b) => this.compareKanbanTodosForBoard(a.todo, b.todo));
        return days;
    }

    calendarTodosFor(day) {
        return this.indexCalendarTodos(day).get(day) || [];
    }

    openCalendarTodo(entry, returnToDay) {
        return this.openDeadlineTodo(entry, 'calendar', returnToDay);
    }

    async openDeadlineTodo(entry, view, returnToDay) {
        const dashboard = view === 'dashboard';
        const department = store.activeData;
        const origin = document.activeElement;
        try {
            await Promise.all([window.maintenanceLazyFeatures?.loadNotebook(), window.maintenanceLazyFeatures?.loadPhotos()]);
        } catch {
            this.showToast('ToDoを読み込めませんでした。もう一度お試しください。', 'error');
            return;
        }
        if (department !== store.activeData || this.currentView !== view || (!dashboard && !this.calendarShowTodos)
            || document.getElementById('kt-todo-modal-overlay')) return;
        const matches = (department.localTodos || []).filter(row => String(row.id) === String(entry.todo.id));
        if (matches.length !== 1 || matches[0] !== entry.todo || !this.isPendingKanbanTodo(entry.todo)
            || this.getKanbanDeadline(entry.todo).date !== entry.date
            || (dashboard && (entry.todo.isRequest || this.getKanbanDeadlineStatus(entry.todo) !== 'today'))) {
            this.showToast('対象のToDoが変更されました。表示を確認してください。', 'warning');
            if (dashboard) return this.renderDashboard();
            this.renderCalendar();
            document.querySelector('#modal-overlay:not(.hidden) #modal-content')?.refreshCalendarDay?.();
            return;
        }
        if (returnToDay) {
            if (!origin?.isConnected || !this.requestCloseModal()) return;
        } else if (!document.getElementById('modal-overlay')?.classList.contains('hidden')) return;
        this.openKanbanTodoModal(entry.todo.status || 'todo', entry.todo.id);
        const modal = document.getElementById('kt-todo-modal-overlay');
        if (modal && !entry.date) {
            const date = modal.querySelector('#kt-task-deadline-date');
            date?.focus();
            date?.scrollIntoView({ block: 'center' });
        }
        if (modal) modal._deadlineReturn = () => {
            if (this.currentView !== view || department !== store.activeData) return;
            this.updateTodoRequestCountBadge();
            if (dashboard) {
                this.renderDashboard();
                const section = document.getElementById('today-due-regular');
                const next = [...(section?.querySelectorAll('[data-todo-id]') || [])].find(row => row.dataset.todoId === String(entry.todo.id));
                (next || section?.querySelector('summary') || document.querySelector('.today-action-head button'))?.focus({preventScroll:true});
                return;
            }
            this.renderCalendar();
            if (returnToDay) returnToDay();
            else {
                const cell = document.querySelector(`.day-number[data-date="${entry.date}"]`);
                (cell?.closest('.day-cell')?.querySelector('.calendar-todo') || cell)?.focus({ preventScroll: true });
            }
        };
    }

    renderCalendarTodoBadge(container, day, rows) {
        if (!rows?.length) return;
        const first = rows[0], count = rows.length;
        const badge = document.createElement('button');
        badge.type = 'button';
        badge.className = 'calendar-todo' + (first.late ? ' is-overdue' : '')
            + (this.calendarCompactMode ? ' compact-event-chip' : ' calendar-todo-card');
        badge.title = rows.map(row => [row.late ? '期限切れ' : 'ToDo', row.title, row.info].join('　')).join('\n');
        badge.setAttribute('aria-label', day + ' ToDo ' + count + '件 ' + badge.title);
        badge.setAttribute('aria-haspopup', 'dialog');
        if (this.calendarCompactMode) {
            badge.innerHTML = '<span class="compact-event-circle">To</span><span class="compact-event-count">×'
                + count + (first.late ? '！' : '') + '</span>';
        } else {
            const label = document.createElement('strong');
            label.textContent = (first.late ? 'ToDo 期限切れ' : 'ToDo') + (count > 1 ? ' ' + count + '件' : '');
            const title = document.createElement('span');
            title.textContent = [first.time, first.title].filter(Boolean).join(' ');
            badge.append(label, title);
        }
        badge.onclick = event => {
            event.stopPropagation();
            if (count === 1) this.openCalendarTodo(first);
            else this.openCalendarDayDetails(day, false, 'todo');
        };
        container.append(badge);
    }

    renderCalendarDeliveryBadge(container, day, entries) {
        if (!entries?.length) return;
        const late = entries[0].overdue;
        const count = entries.length;
        const label = late ? '入荷予定・納期超過' : '入荷予定';
        const quantity = ({ order, remaining }) => String(remaining) + (order.unit || '個');
        const partName = ({ order }) => (order.name || '部品名未設定') + (order.model ? ' [' + order.model + ']' : '');
        const badge = document.createElement('button');
        badge.type = 'button';
        badge.className = 'calendar-delivery' + (late ? ' is-overdue' : '')
            + (this.calendarCompactMode ? ' compact-event-chip' : ' calendar-delivery-card');
        badge.title = [label + ' ' + count + '件', ...entries.map(item =>
            partName(item) + '　未入荷 ' + quantity(item) + (item.order.supplier ? '　' + item.order.supplier : ''))].join('\n');
        badge.setAttribute('aria-label', day + ' ' + badge.title);
        const span = (parent, cls, text) => {
            const node = document.createElement('span');
            node.className = cls;
            node.textContent = text;
            parent.appendChild(node);
            return node;
        };
        if (this.calendarCompactMode) {
            span(badge, 'compact-event-circle', '入');
            span(badge, 'compact-event-count', '×' + count + (late ? '！' : ''));
        } else {
            const heading = span(badge, 'calendar-delivery-heading', '');
            const icon = span(heading, 'fa-solid fa-truck', '');
            icon.setAttribute('aria-hidden', 'true');
            span(heading, '', late ? '納期超過' : '入荷予定');
            if (count > 1) span(heading, 'calendar-delivery-total', count + '件');
            for (const item of entries.slice(0, 2)) {
                const line = span(badge, 'calendar-delivery-line', '');
                span(line, 'calendar-delivery-name', partName(item));
                span(line, 'calendar-delivery-qty', quantity(item));
            }
            if (count > 2) span(badge, 'calendar-delivery-more', 'ほか' + (count - 2) + '件');
        }
        badge.onclick = event => {
            event.stopPropagation();
            this.openCalendarDayDetails(day, true);
        };
        container.appendChild(badge);
    }

    renderCalendar() {
        // Always generate for the actual month, never for a month the user merely browsed.
        if (this.currentView === 'calendar') this.syncKanbanRecurringTodos?.();
        this.renderCalendarMoveFeedback();
        this.renderCalendarMemoDrafts?.();
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        const mode = this.calendarSpan || 'month';
        const narrow = mode !== 'month';
        const { days, start, end, caption } = this.calendarSpanRange();
        const periodLabel = document.getElementById('calendar-span-label');
        if (periodLabel) {
            periodLabel.hidden = !narrow;
            periodLabel.textContent = caption;
        }
        for (const button of document.getElementById('view-calendar')?.querySelectorAll('[data-cal-span]') || []) {
            button.setAttribute('aria-pressed', String(button.dataset.calSpan === mode));
        }
        
        const monthDisplay = document.getElementById('current-month-display');
        if (monthDisplay) {
            monthDisplay.textContent = `${year}年 ${month + 1}月`;
            monthDisplay.setAttribute('aria-label', monthDisplay.textContent + '、年月を選択');
            const unit = { month: '月', week: '週', day: '日' }[mode];
            for (const [id, name, date, limit] of [['cal-prev', '前の', start, '1000-01-01'], ['cal-next', '次の', end, '9999-12-31']]) {
                const control = document.getElementById(id);
                control.title = name + unit;
                control.setAttribute('aria-label', control.title);
                control.disabled = this.getLocalDateString(date) === limit;
            }
            const background = document.getElementById('cal-background');
            background.title = this.getCalendarBackgroundMode() === 'anime' ? '季節背景に切り替え' : 'アニメ調背景に切り替え';
            background.setAttribute('aria-label', background.title);
        }
        const calendarView = document.getElementById('view-calendar');
        if (calendarView) {
            calendarView.dataset.calendarSpan = mode;
            calendarView.classList.toggle('calendar-vertical', narrow);
            Array.from(calendarView.classList)
                .filter(name => name.startsWith('calendar-season-') || name.startsWith('calendar-bg-mode-'))
                .forEach(name => calendarView.classList.remove(name));
            calendarView.classList.add('calendar-season-bg', `calendar-season-${month + 1}`, `calendar-bg-mode-${this.getCalendarBackgroundMode()}`);
        }
        this.renderCalendarLegend();
        const showTodos = this.calendarShowTodos !== false;
        const toggle = document.getElementById('cal-todo-toggle');
        if (toggle) {
            toggle.setAttribute('aria-pressed', String(showTodos));
            toggle.querySelector('span').textContent = showTodos ? 'ON' : 'OFF';
        }

        const calContainer = document.getElementById('calendar-days');
        if (!calContainer) return;
        calContainer.closest('.calendar-grid-container')?.classList.toggle('compact-calendar-grid', !!this.calendarCompactMode);

        const lineFilter = document.getElementById('cal-filter-line');
        if (lineFilter) {
            this.refreshRecordLineFilters();
            lineFilter.classList.toggle('is-filtered', this.calLineFilter !== 'all');
        }

        calContainer.innerHTML = '';

        // Get first day of month (0 = Sunday)
        const firstDay = narrow ? 0 : start.getDay();
        const previousCache = this._calendarRenderCache;
        this._calendarRenderCache = this.buildCalendarRenderCache();
        try {
            this.indexCalendarScheduledTasks(start.getFullYear(), start.getMonth());
            if (end.getMonth() !== start.getMonth()) this.indexCalendarScheduledTasks(end.getFullYear(), end.getMonth());
            // Reuse the same pass over split orders for the grid and the all-month alerts.
            const undated = [];
            const deliveries = this.indexCalendarDeliveries('', undated);
            const todoDays = this.indexCalendarTodos('', undated);
            const unplanned = document.getElementById('cal-undated');
            if (unplanned) {
                const count = undated.length + this.calendarUndatedPlans().length;
                unplanned.hidden = !count;
                unplanned.textContent = '日付未定 ' + count + '件';
                unplanned.title = '定期メンテの開始日と、部署内の入荷予定日' + (showTodos ? '・ToDo期限' : '') + 'の未設定分';
                unplanned.onclick = () => this.openCalendarUndated();
            }
            if (this._calendarDeadlineTimer) clearTimeout(this._calendarDeadlineTimer);
            if (todoDays.size) {
                const now = new Date();
                const next = this.getNextKanbanDeadlineChange(now, store.activeData.localTodos);
                if (next < new Date(now).setHours(24, 0, 0, 0)) {
                    this._calendarDeadlineTimer = setTimeout(() => {
                        if (this.currentView !== 'calendar') return;
                        this.renderCalendar();
                        document.querySelector('#modal-overlay:not(.hidden) #modal-content')?.refreshCalendarDay?.();
                    }, Math.max(1, next - now.getTime()));
                }
            }
        
        // Blank cells before first day
        for (let i = 0; i < firstDay; i++) {
            const emptyCell = document.createElement('div');
            emptyCell.className = 'day-cell empty';
            calContainer.appendChild(emptyCell);
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        this._calendarRenderedDay = this.getLocalDateString(today);
        // Fill days
        const visibleDates = [];
        for (const targetDate of days) {
            const cell = document.createElement('div');
            cell.className = 'day-cell';
            const d = targetDate.getDate(), dayMonth = targetDate.getMonth() + 1;
            const dateStr = `${targetDate.getFullYear()}-${String(dayMonth).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            visibleDates.push(dateStr);
            const isToday = dateStr === this._calendarRenderedDay;
            if (isToday) cell.classList.add('today');

            // Detect Weekend
            const dayOfWeek = targetDate.getDay();
            const dayLabel = narrow ? `${dayMonth}/${d}（${'日月火水木金土'[dayOfWeek]}）${isToday ? '今日' : ''}` : d;
            if (dayOfWeek === 0) cell.classList.add('sun');
            if (dayOfWeek === 6) cell.classList.add('sat');

            cell.innerHTML = `
                <div class="day-top-row">
                    <button type="button" class="day-number" data-date="${dateStr}"${isToday ? ' aria-current="date"' : ''}
                          aria-label="${dayMonth}月${d}日${isToday ? ' 今日' : ''}の予定" title="この日の予定を開く">${dayLabel}</button>
                    <div class="shift-note-stamps" aria-label="連絡帳">
                        <button type="button" class="shift-note-stamp early" title="早番の連絡帳" data-shift="early">早</button>
                        <button type="button" class="shift-note-stamp late" title="遅番の連絡帳" data-shift="late">遅</button>
                        <button type="button" class="shift-note-stamp night" title="深夜の連絡帳" data-shift="night">深</button>
                    </div>
                </div>
                <button type="button" class="add-sudden-btn" title="突発を登録" aria-label="${dayMonth}月${d}日の突発を登録">+登録</button>
                <div class="events-container"></div>
            `;
            
            cell.onclick = () => {
                if (targetDate.getMonth() !== month) this.focusCalendarDate(targetDate);
                else this.currentDate = new Date(targetDate);
                this.openDayQuickMenu(dateStr);
            };
            if (narrow) {
                const top = cell.querySelector('.day-top-row');
                top.append(cell.querySelector('.add-sudden-btn'));
                top.querySelectorAll('.shift-note-stamp').forEach(btn => btn.setAttribute('aria-label', dayLabel + ' ' + btn.title));
            }

            const addBtn = cell.querySelector('.add-sudden-btn');
            addBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.openSuddenRecordModal(dateStr);
            });

            cell.querySelectorAll('.shift-note-stamp').forEach(btn => {
                const shiftData = store.activeData.shiftNotebooks?.[dateStr]?.[btn.dataset.shift];
                const shiftRows = Array.isArray(shiftData) ? shiftData : (shiftData?.rows || []);
                const shiftMembers = Array.isArray(shiftData?.members) && !shiftData?.inheritedMembers ? shiftData.members : [];
                const shiftAbsentMembers = Array.isArray(shiftData?.absentMembers) && !shiftData?.inheritedMembers ? shiftData.absentMembers : [];
                if (shiftRows.length > 0 || shiftMembers.length > 0 || shiftAbsentMembers.length > 0) btn.classList.add('has-note');
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.openShiftNotebookModal(dateStr, btn.dataset.shift);
                });
            });

            // Drag & Drop for cell (Drop Target)
            cell.ondragover = (e) => {
                e.preventDefault();
                if (!cell.classList.contains('empty')) cell.classList.add('drag-over');
            };
            cell.ondragleave = () => cell.classList.remove('drag-over');
            cell.ondrop = (e) => {
                e.preventDefault();
                cell.classList.remove('drag-over');
                try {
                    const data = JSON.parse(e.dataTransfer.getData('h-task') || '{}');
                    if (data.taskId != null && data.taskId !== '') this.handleTaskDrop(data.taskId, data.sourceDate, dateStr, data.machineId);
                } catch(err) { console.error('Drop error', err); }
            };

            const eventsContainer = cell.querySelector('.events-container');
            const dateHistory = this.getHistoryForDate(dateStr).filter(h => this.matchesCalendarLineFilter(h));
            const dateScheduled = this.getScheduledTasksForDate(dateStr).filter(s => this.matchesCalendarLineFilter(s));
            const memoData = store.activeData.memos || {};
            const memoValue = memoData[dateStr];

            this.renderCalendarDeliveryBadge(eventsContainer, dateStr, deliveries.get(dateStr));
                this.renderCalendarTodoBadge(eventsContainer, dateStr, todoDays.get(dateStr));
            if (this.calendarCompactMode) {
                eventsContainer.classList.add('compact-events');
                this.renderCompactCalendarItems(eventsContainer, dateStr, dateHistory, dateScheduled, memoValue, targetDate, today);
                calContainer.appendChild(cell);
                continue;
            }

            // Keep open work ahead of history when only three entries fit.
            dateScheduled.forEach(s => {
                const badge = document.createElement('button');
                badge.type = 'button';
                const isOneOff = this.getScheduledTaskOccurrencePeriodDays(s, dateStr) <= 0;
                badge.className = `event-badge success${isOneOff ? ' one-off-planned' : ''}`;
                const canMove = this.isTaskScheduleOccurrenceDraggable(s, dateStr);
                badge.draggable = canMove;
                if (canMove) {
                    badge.ondragstart = (e) => {
                        e.dataTransfer.setData('h-task', JSON.stringify({ taskId: s.id, machineId: s.machineId, sourceDate: dateStr }));
                        badge.classList.add('dragging');
                    };
                    badge.ondragend = () => badge.classList.remove('dragging');
                }

                this.renderCalendarBadgeText(badge, s, s.content || '予定',
                    canMove ? 'クリックして完了報告' : '過去の周期の予定は移動できません。クリックして完了報告');

                if (isOneOff) {
                    const oneOffStamp = document.createElement('span');
                    oneOffStamp.className = 'stamp-one-off';
                    oneOffStamp.textContent = '単';
                    badge.appendChild(oneOffStamp);
                }

                // Unfinished Stamp (If past today)
                if (targetDate < today) {
                    const unfStamp = document.createElement('span');
                    unfStamp.className = 'stamp-unfinished';
                    unfStamp.textContent = '未完';
                    badge.appendChild(unfStamp);
                }
                badge.onclick = (e) => {
                    e.stopPropagation();
                    this.openCompletionForm(s.id, dateStr, '', s.machineId);
                };
                eventsContainer.appendChild(badge);
            });

            // Recorded work
            dateHistory.forEach(h => {
                const badge = document.createElement('button');
                badge.type = 'button';
                const isSudden = !this.isPlannedHistory(h);
                badge.className = `event-badge ${isSudden ? 'sudden' : 'success'}`;
                
                const displayText = this.getHistoryDisplayText(h);
                
                const workers = Array.isArray(h.workers) ? h.workers : (typeof h.workers === 'string' ? h.workers.split(',').map(s => s.trim()) : []);
                const workerText = workers.length > 0 ? ` [${workers.join(', ')}]` : '';
                this.renderCalendarBadgeText(badge, h, displayText + workerText, 'クリックして編集');

                if (!isSudden) {
                    const doneStamp = document.createElement('span');
                    doneStamp.className = 'stamp-done';
                    doneStamp.textContent = '完';
                    badge.appendChild(doneStamp);
                }

                // Dokatei Stamp (Top-left)
                if (this.getHistoryTypeKey(h) === 'dokatei') {
                    const dokaStamp = document.createElement('span');
                    dokaStamp.className = 'stamp-dokatei';
                    dokaStamp.textContent = 'ドカ停';
                    badge.appendChild(dokaStamp);
                }

                badge.onclick = (e) => {
                    e.stopPropagation();
                    this.openHistoryEditForm(h.id);
                };
                eventsContainer.appendChild(badge);
            });

            // Calendar memo
            const hasMemo = !!String(memoValue || '').trim();
            const memoBox = document.createElement('button');
            memoBox.type = 'button';
            memoBox.className = `calendar-day-memo calendar-memo-icon-wrap ${hasMemo ? 'has-memo' : 'empty-memo'}`;
            memoBox.title = hasMemo ? 'メモを編集\n' + memoValue : 'メモを追加';
            memoBox.setAttribute('aria-label', this.calendarDayLabel(dateStr) + (hasMemo ? 'のメモを編集' : 'にメモを追加'));
            memoBox.innerHTML = `
                <i class="fa-solid fa-note-sticky"></i>
                ${hasMemo ? `<i class="fa-solid fa-xmark calendar-day-memo-delete" title="メモを削除" onclick="event.stopPropagation(); app.deleteDayMemo('${dateStr}');"></i>` : ''}
            `;
            memoBox.onclick = (e) => {
                e.stopPropagation();
                this.openCalendarMemoEditor(dateStr, memoBox);
            };
            eventsContainer.appendChild(memoBox);
            if (narrow) {
                const preview = document.createElement('span');
                preview.textContent = hasMemo ? String(memoValue).trim() : 'メモを追加';
                memoBox.append(preview);
            } else this.applyCalendarDayOverflow(eventsContainer, dateStr);
            
            calContainer.appendChild(cell);
        }

        this.updateCalendarStats(visibleDates, caption);
        this.renderCalendarPreparation(visibleDates);
        this.updateTelop(deliveries, todoDays);
        } finally {
            this._calendarRenderCache = previousCache || null;
        }
    }

    renderCalendarLegend() {
        const header = document.querySelector('#view-calendar .calendar-header');
        if (!header) return;
        let legend = document.getElementById('calendar-legend');
        if (!legend) {
            legend = document.createElement('div');
            legend.id = 'calendar-legend';
            legend.className = 'calendar-legend';
            const toolbar = document.querySelector('#view-calendar .calendar-span-toolbar');
            if (toolbar) toolbar.append(legend);
            else header.insertAdjacentElement('afterend', legend);
        }
        const collapsed = localStorage.getItem('calendar_legend_collapsed') === 'true';
        legend.classList.toggle('collapsed', collapsed);
        const symbols = this.calendarCompactMode ? `
                <span class="calendar-legend-item"><span class="compact-legend-mark sudden">突</span>突発</span>
                <span class="calendar-legend-item"><span class="compact-legend-mark dokatei">ド</span>ドカ停</span>
                <span class="calendar-legend-item"><span class="compact-legend-mark non-production-stop">非</span>非生産停止</span>
                <span class="calendar-legend-item"><span class="compact-legend-mark done">完</span>完了</span>
                <span class="calendar-legend-item"><span class="compact-legend-mark one-off-planned">単</span>単発</span>
                <span class="calendar-legend-item"><span class="compact-legend-mark planned">定</span>定期予定</span>
                <span class="calendar-legend-item"><span class="compact-legend-mark unfinished">未</span>期限切れ</span>
                <span class="calendar-legend-item"><span class="compact-legend-mark memo"><i class="fa-solid fa-note-sticky"></i></span>メモ</span>
            ` : `
                <span class="calendar-legend-item"><span class="calendar-legend-dot periodic"></span>定期予定</span>
                <span class="calendar-legend-item"><span class="calendar-legend-stamp one-off">単</span>単発予定</span>
                <span class="calendar-legend-item"><span class="calendar-legend-stamp done">完</span>完了</span>
                <span class="calendar-legend-item"><span class="calendar-legend-stamp unfinished">未完</span>期限切れ</span>
            `;
        legend.innerHTML = `
            <button type="button" class="calendar-legend-toggle" onclick="app.toggleCalendarLegend()" aria-expanded="${!collapsed}">
                <i class="fa-solid fa-circle-info"></i> 凡例
            </button>
            <div class="calendar-legend-items">
                ${symbols}
                <span class="calendar-legend-item"><span class="calendar-delivery-key">${this.calendarCompactMode ? '入' : '<i class="fa-solid fa-truck" aria-hidden="true"></i>'}</span>入荷予定</span>
            </div>
        `;
    }

    toggleCalendarLegend() {
        const next = localStorage.getItem('calendar_legend_collapsed') !== 'true';
        localStorage.setItem('calendar_legend_collapsed', String(next));
        this.renderCalendarLegend();
    }

    applyCalendarDayOverflow(eventsContainer, dateStr) {
        const items = Array.from(eventsContainer.children)
            .filter(child => child.classList.contains('event-badge')
                || (child.classList.contains('calendar-day-memo') && child.classList.contains('has-memo')));
        const maxVisible = 3;
        if (items.length <= maxVisible) return;
        items.slice(maxVisible).forEach(item => item.classList.add('calendar-day-overflow-hidden'));

        const moreBtn = document.createElement('button');
        moreBtn.type = 'button';
        moreBtn.className = 'calendar-day-more-btn';
        moreBtn.textContent = `+${items.length - maxVisible}件`;
        moreBtn.title = 'この日の予定をすべて表示\n' + items.slice(maxVisible, maxVisible + 5)
            .map(item => item.querySelector('.calendar-event-text')?.textContent || 'メモ').join('\n');
        moreBtn.setAttribute('aria-label', dateStr + ' ほか' + (items.length - maxVisible) + '件、すべての予定を表示');
        moreBtn.onclick = (e) => {
            e.stopPropagation();
            this.openCalendarDayDetails(dateStr);
        };
        eventsContainer.appendChild(moreBtn);
    }
    }

    for (const name of Object.getOwnPropertyNames(MaintenanceAppCalendarMethods.prototype)) {
        if (name !== 'constructor') {
            MaintenanceApp.prototype[name] = MaintenanceAppCalendarMethods.prototype[name];
        }
    }
})();
