(function () {
    if (typeof MaintenanceApp === 'undefined') return;

    class MaintenanceAppCalendarMethods extends MaintenanceApp {
    setupCalendarControls() {
        const prevBtn = document.getElementById('cal-prev');
        const nextBtn = document.getElementById('cal-next');
        const compactBtn = document.getElementById('calendar-compact-toggle');

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                this.currentDate.setMonth(this.currentDate.getMonth() - 1, 1);
                this.renderCalendar();
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                this.currentDate.setMonth(this.currentDate.getMonth() + 1, 1);
                this.renderCalendar();
            });
        }

        if (compactBtn) {
            compactBtn.classList.toggle('active', this.calendarCompactMode);
            compactBtn.setAttribute('aria-pressed', String(this.calendarCompactMode));
            compactBtn.addEventListener('click', () => {
                this.calendarCompactMode = !this.calendarCompactMode;
                localStorage.setItem('calendar_compact_mode', String(this.calendarCompactMode));
                compactBtn.classList.toggle('active', this.calendarCompactMode);
                compactBtn.setAttribute('aria-pressed', String(this.calendarCompactMode));
                this.renderCalendar();
            });
        }

        const monthDisplay = document.getElementById('current-month-display');
        if (monthDisplay && monthDisplay.dataset.bgToggleBound !== 'true') {
            monthDisplay.classList.add('calendar-bg-toggle');
            monthDisplay.addEventListener('click', () => this.toggleCalendarBackgroundMode());
            monthDisplay.dataset.bgToggleBound = 'true';
        }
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

    updateCalendarBackgroundModeUI(monthDisplay) {
        if (!monthDisplay) return;
        const mode = this.getCalendarBackgroundMode();
        monthDisplay.classList.add('calendar-bg-toggle');
        if (monthDisplay.dataset.bgToggleBound !== 'true') {
            monthDisplay.addEventListener('click', () => this.toggleCalendarBackgroundMode());
            monthDisplay.dataset.bgToggleBound = 'true';
        }
        monthDisplay.dataset.bgMode = '切替';
        monthDisplay.title = mode === 'anime' ? 'クリックで季節背景に切り替え' : 'クリックでアニメ調背景に切り替え';
        monthDisplay.setAttribute('aria-label', `${monthDisplay.textContent} 背景切り替え`);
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
    indexCalendarDeliveries(prefix) {
        const byDate = new Map();
        const orders = store.activeData.partOrders || [];
        if (!orders.length) return byDate;
        const today = MaintenanceStore.toLocalDateString();
        for (const order of orders) {
            const day = order?.dueDate;
            if (typeof day !== 'string' || !day.startsWith(prefix) || order.detachedPart
                || !MaintenanceStore.validOrderDay(day)) continue;
            const { remaining, overdue } = MaintenanceStore.partOrderStatus(order, today);
            if (!(remaining > 0) || !Number.isFinite(remaining)) continue;
            if (!byDate.has(day)) byDate.set(day, []);
            byDate.get(day).push({ order, remaining, overdue });
        }
        return byDate;
    }

    getCalendarDeliveries(day) {
        return this.indexCalendarDeliveries(day).get(day) || [];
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
        this.renderCalendarMoveFeedback();
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        
        const monthDisplay = document.getElementById('current-month-display');
        if (monthDisplay) {
            monthDisplay.textContent = `${year}年 ${month + 1}月`;
            this.updateCalendarBackgroundModeUI(monthDisplay);
        }
        const calendarView = document.getElementById('view-calendar');
        if (calendarView) {
            Array.from(calendarView.classList)
                .filter(name => name.startsWith('calendar-season-') || name.startsWith('calendar-bg-mode-'))
                .forEach(name => calendarView.classList.remove(name));
            calendarView.classList.add('calendar-season-bg', `calendar-season-${month + 1}`, `calendar-bg-mode-${this.getCalendarBackgroundMode()}`);
        }
        this.renderCalendarLegend();

        const calContainer = document.getElementById('calendar-days');
        if (!calContainer) return;
        calContainer.closest('.calendar-grid-container')?.classList.toggle('compact-calendar-grid', !!this.calendarCompactMode);

        if (document.getElementById('cal-filter-line')) this.refreshRecordLineFilters();

        calContainer.innerHTML = '';

        // Get first day of month (0 = Sunday)
        const firstDay = new Date(year, month, 1).getDay();
        const lastDate = new Date(year, month + 1, 0).getDate();
        const previousCache = this._calendarRenderCache;
        this._calendarRenderCache = this.buildCalendarRenderCache();
        try {
        this.indexCalendarScheduledTasks(year, month);
            const deliveries = this.indexCalendarDeliveries(`${year}-${String(month + 1).padStart(2, '0')}-`);
        
        // Blank cells before first day
        for (let i = 0; i < firstDay; i++) {
            const emptyCell = document.createElement('div');
            emptyCell.className = 'day-cell empty';
            calContainer.appendChild(emptyCell);
        }

        // Fill days
        for (let d = 1; d <= lastDate; d++) {
            const cell = document.createElement('div');
            cell.className = 'day-cell';
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            const [y_c, m_c, d_c] = dateStr.split('-').map(Number);
            const targetDate = new Date(y_c, m_c - 1, d_c);
            targetDate.setHours(0,0,0,0);
            
            // Highlight today
            const today = new Date();
            today.setHours(0,0,0,0);
            if (today.getTime() === targetDate.getTime()) {
                cell.classList.add('today');
            }

            // Detect Weekend
            const dayOfWeek = (firstDay + d - 1) % 7;
            if (dayOfWeek === 0) cell.classList.add('sun');
            if (dayOfWeek === 6) cell.classList.add('sat');

            cell.innerHTML = `
                <div class="day-top-row">
                    <span class="day-number">${d}</span>
                    <div class="shift-note-stamps" aria-label="連絡帳">
                        <button type="button" class="shift-note-stamp early" title="早番の連絡帳" data-shift="early">早</button>
                        <button type="button" class="shift-note-stamp late" title="遅番の連絡帳" data-shift="late">遅</button>
                        <button type="button" class="shift-note-stamp night" title="深夜の連絡帳" data-shift="night">深</button>
                    </div>
                </div>
                <span class="add-sudden-btn" title="突発を登録">+登録</span>
                <div class="events-container"></div>
            `;
            
            cell.onclick = () => this.openDayQuickMenu(dateStr);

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
            if (this.calendarCompactMode) {
                eventsContainer.classList.add('compact-events');
                this.renderCompactCalendarItems(eventsContainer, dateStr, dateHistory, dateScheduled, memoValue, targetDate, today);
                calContainer.appendChild(cell);
                continue;
            }

            // 1. History (Completed)
            dateHistory.forEach(h => {
                const badge = document.createElement('div');
                const isSudden = !this.isPlannedHistory(h);
                badge.className = `event-badge ${isSudden ? 'sudden' : 'success'}`;
                
                const machine = this.getHistoryMachine(h);
                const lineNo = String(h.lineNo ?? '') || machine?.lineNo;
                const machineCategory = h.machineCategory || machine?.category || '';
                const categoryChar = machineCategory ? machineCategory.charAt(0) : '';
                
                let stampText = '';
                const lineStampLabel = lineNo ? this.getLineStampLabel(lineNo) : '';
                if (lineStampLabel && categoryChar) stampText = `${lineStampLabel}-${categoryChar}`;
                else if (lineStampLabel) stampText = lineStampLabel;
                else if (categoryChar) stampText = categoryChar;

                const colors = lineNo ? this.getLineColors(lineNo) : { bg: '#facc15', text: '#dc2626' };
                const combinedStamp = stampText ? `<span style="display:inline-flex; align-items:center; justify-content:center; background:${colors.bg}; color:${colors.text}; min-width:24px; padding:0 4px; height:18px; border-radius:3px; font-weight:950; font-size:0.75rem; margin-right:4px; border:1px solid ${colors.bg}; flex-shrink:0; vertical-align:middle;">${stampText}</span>` : '';
                
                const modelOrName = MaintenanceApp.isModelBlank(machine?.model) ? (machine?.name || '') : (machine?.model || '');
                const modelStr = modelOrName ? `${modelOrName}: ` : '';
                
                const displayText = this.getHistoryDisplayText(h);
                
                const workers = Array.isArray(h.workers) ? h.workers : (typeof h.workers === 'string' ? h.workers.split(',').map(s => s.trim()) : []);
                const workerText = workers.length > 0 ? ` [${workers.join(', ')}]` : '';
                badge.innerHTML = `<span style="text-overflow:ellipsis; overflow:hidden; display:flex; align-items:center;">${combinedStamp}${modelStr}${displayText}${workerText}</span>`;
                
                // Done Stamp (Always Periodic if h.taskId exists)
                if (this.isPlannedHistory(h)) {
                    const doneStamp = document.createElement('div');
                    doneStamp.className = 'stamp-done';
                    doneStamp.textContent = '完';
                    badge.appendChild(doneStamp);
                }

                // Dokatei Stamp (Top-left)
                if (h.isDokatei) {
                    const dokaStamp = document.createElement('div');
                    dokaStamp.className = 'stamp-dokatei';
                    dokaStamp.textContent = 'ドカ停';
                    badge.appendChild(dokaStamp);
                }

                badge.title = 'クリックして編集';
                badge.onclick = (e) => {
                    e.stopPropagation();
                    this.openHistoryEditForm(h.id);
                };
                eventsContainer.appendChild(badge);
            });

            // 2. Scheduled (Planned)
            dateScheduled.forEach(s => {
                const badge = document.createElement('div');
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

                const machine = this.getHistoryMachine(s);
                const lineNo = String(s.lineNo ?? '') || machine?.lineNo;
                const machineCategory = machine?.category || '';
                const categoryChar = machineCategory ? machineCategory.charAt(0) : '';

                let stampText = '';
                const lineStampLabel = lineNo ? this.getLineStampLabel(lineNo) : '';
                if (lineStampLabel && categoryChar) stampText = `${lineStampLabel}-${categoryChar}`;
                else if (lineStampLabel) stampText = lineStampLabel;
                else if (categoryChar) stampText = categoryChar;

                const colors = lineNo ? this.getLineColors(lineNo) : { bg: '#facc15', text: '#dc2626' };
                const combinedStamp = stampText ? `<span style="display:inline-flex; align-items:center; justify-content:center; background:${colors.bg}; color:${colors.text}; min-width:24px; padding:0 4px; height:18px; border-radius:3px; font-weight:950; font-size:0.75rem; margin-right:4px; border:1px solid ${colors.bg}; flex-shrink:0; vertical-align:middle;">${stampText}</span>` : '';
                const modelOrName = MaintenanceApp.isModelBlank(machine?.model) ? (machine?.name || '') : (machine?.model || '');
                const modelStr = modelOrName ? `${MaintenanceApp.toHalfWidthLower(modelOrName)}: ` : '';
                badge.innerHTML = `<span style="display:flex; align-items:center;">${combinedStamp}${this.escapeHtml(modelStr)}${this.escapeHtml(s.content || '')}</span>`;

                if (isOneOff) {
                    const oneOffStamp = document.createElement('div');
                    oneOffStamp.className = 'stamp-one-off';
                    oneOffStamp.textContent = '単';
                    badge.appendChild(oneOffStamp);
                }

                // Unfinished Stamp (If past today)
                if (targetDate < today) {
                    const unfStamp = document.createElement('div');
                    unfStamp.className = 'stamp-unfinished';
                    unfStamp.textContent = '未完';
                    badge.appendChild(unfStamp);
                }
                badge.title = canMove ? 'クリックして完了報告' : '過去の周期の予定は移動できません。クリックして完了報告';
                badge.onclick = (e) => {
                    e.stopPropagation();
                    this.openCompletionForm(s.id, dateStr, '', s.machineId);
                };
                eventsContainer.appendChild(badge);
            });

            // 3. Memo
            const hasMemo = !!String(memoValue || '').trim();
            const memoBox = document.createElement('div');
            memoBox.className = `calendar-day-memo calendar-memo-icon-wrap ${hasMemo ? 'has-memo' : 'empty-memo'}`;
            memoBox.title = hasMemo ? 'メモを編集' : 'メモを追加';
            memoBox.innerHTML = `
                <i class="fa-solid fa-note-sticky"></i>
                ${hasMemo ? `<i class="fa-solid fa-xmark calendar-day-memo-delete" title="メモを削除" onclick="event.stopPropagation(); app.deleteDayMemo('${dateStr}');"></i>` : ''}
            `;
            memoBox.onclick = (e) => {
                e.stopPropagation();
                this.openCalendarMemoEditor(dateStr, memoBox);
            };
            eventsContainer.appendChild(memoBox);
            this.applyCalendarDayOverflow(eventsContainer, dateStr);
            
            calContainer.appendChild(cell);
        }

        this.updateCalendarStats();
        this.updateTelop();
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
            header.insertAdjacentElement('afterend', legend);
        }
        const collapsed = localStorage.getItem('calendar_legend_collapsed') === 'true';
        legend.classList.toggle('collapsed', collapsed);
        legend.classList.toggle('compact-active', !!this.calendarCompactMode);
        const compactLegendHtml = this.calendarCompactMode ? `
            <div class="calendar-legend-items compact-legend-items">
                <span class="calendar-legend-item"><span class="compact-legend-mark sudden">突</span>突発</span>
                <span class="calendar-legend-item"><span class="compact-legend-mark dokatei">ド</span>ドカ停</span>
                <span class="calendar-legend-item"><span class="compact-legend-mark non-production-stop">非</span>非生産停止</span>
                <span class="calendar-legend-item"><span class="compact-legend-mark done">完</span>完了</span>
                <span class="calendar-legend-item"><span class="compact-legend-mark one-off-planned">単</span>単発</span>
                <span class="calendar-legend-item"><span class="compact-legend-mark planned">定</span>定期予定</span>
                <span class="calendar-legend-item"><span class="compact-legend-mark unfinished">未</span>期限切れ</span>
                <span class="calendar-legend-item"><span class="compact-legend-mark memo"><i class="fa-solid fa-note-sticky"></i></span>メモ</span>
            </div>
        ` : '';
        legend.innerHTML = `
            <button type="button" class="calendar-legend-toggle" onclick="app.toggleCalendarLegend()" aria-expanded="${!collapsed}">
                <i class="fa-solid fa-circle-info"></i> 凡例
            </button>
            <div class="calendar-legend-items">
                <span class="calendar-legend-item"><span class="calendar-legend-dot periodic"></span>定期予定</span>
                <span class="calendar-legend-item"><span class="calendar-legend-stamp one-off">単</span>単発予定</span>
                <span class="calendar-legend-item"><span class="calendar-legend-stamp done">完</span>完了</span>
                <span class="calendar-legend-item"><span class="calendar-legend-stamp unfinished">未完</span>期限切れ</span>
                <span class="calendar-legend-item"><span class="calendar-delivery-key">${this.calendarCompactMode ? '入' : '<i class="fa-solid fa-truck" aria-hidden="true"></i>'}</span>入荷予定</span>
            </div>
            ${compactLegendHtml}
        `;
    }

    toggleCalendarLegend() {
        const next = localStorage.getItem('calendar_legend_collapsed') !== 'true';
        localStorage.setItem('calendar_legend_collapsed', String(next));
        this.renderCalendarLegend();
    }

    applyCalendarDayOverflow(eventsContainer, dateStr) {
        const items = Array.from(eventsContainer.children)
            .filter(child => child.classList.contains('event-badge') || child.classList.contains('calendar-day-memo'));
        const maxVisible = 3;
        if (items.length <= maxVisible) return;
        items.slice(maxVisible).forEach(item => item.classList.add('calendar-day-overflow-hidden'));

        const moreBtn = document.createElement('button');
        moreBtn.type = 'button';
        moreBtn.className = 'calendar-day-more-btn';
        moreBtn.textContent = `+${items.length - maxVisible}件`;
        moreBtn.title = 'この日の予定をすべて表示';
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
