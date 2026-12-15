(function () {
    if (typeof MaintenanceApp === 'undefined') return;

    class MaintenanceAppCalendarDetailMethods extends MaintenanceApp {
    calendarDayLabel(dateStr) {
        const date = new Date(dateStr + 'T12:00:00');
        return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日（${'日月火水木金土'[date.getDay()]}）`;
    }

    calendarEquipmentLabel(item, machine = this.getHistoryMachine(item)) {
        const line = String(item.lineNo ?? '').trim() || String(machine?.lineNo ?? '').trim();
        const model = MaintenanceApp.isModelBlank(machine?.model) ? '' : machine.model;
        const equipment = [machine?.name, model && `[${model}]`].filter(Boolean).join(' ') || '対象機械なし';
        return [line && this.getLineLabel(line), equipment].filter(Boolean).join(' ／ ');
    }

    calendarLineCaption() {
        return !this.calLineFilter || this.calLineFilter === 'all' ? '全ライン' : this.getLineLabel(this.calLineFilter);
    }

    calendarRecordLabel(item) {
        return ({ periodic: '定期完了', singleMaintenance: '単発完了', dokatei: 'ドカ停', nonProductionStop: '非生産停止' })[this.getHistoryTypeKey(item)] || '突発';
    }

    // Use the calendar's date indexes, including historical line assignments and
    // unfinished installments. Memos and deliveries apply to the whole department.
    getCalendarAgendaDays(year, month) {
        const cache = this.buildCalendarRenderCache();
        this.indexCalendarScheduledTasks(year, month, cache);
        const arrivals = this.indexCalendarDeliveries(`${year}-${String(month + 1).padStart(2, '0')}-`);
        const machines = new Map(store.getMachines(true).map(machine => [String(machine.id), machine]));
        const owners = this.getScheduledTaskOwners();
        const today = this.getLocalDateString();
        const days = [];
        for (const [date, planned] of cache.scheduledByDate) {
            const entries = [];
            const label = this.calendarDayLabel(date);
            const add = (kind, tag, name, info, extra = '', late = false) => {
                const key = [date, label, tag, name, info, extra].join(' ').normalize('NFKC').toLowerCase();
                entries.push({ kind, tag, name, info, key, late });
            };
            for (const task of planned) {
                const machine = machines.get(String(task.machineId));
                if (!this.matchesCalendarLineFilter(task, machine)) continue;
                const single = this.getScheduledTaskOccurrencePeriodDays(task, date) <= 0;
                add('plan', single ? '単発' : '定期', task.content || '予定', this.calendarEquipmentLabel(task, machine),
                    date < today ? '予定 未完了 期限切れ' : '予定 未完了', date < today);
            }
            for (const { order, remaining, overdue } of arrivals.get(date) || []) {
                const part = [order.name || '部品名未設定', order.model && `[${order.model}]`].filter(Boolean).join(' ');
                const info = [order.supplier, order.orderedBy].filter(Boolean).join(' ／ ');
                add('delivery', '入荷', `${part}　${remaining}${order.unit || '個'}`, info,
                    [order.id, order.orderNumber, '入荷予定', overdue && '納期超過'].filter(Boolean).join(' '), overdue);
            }
            for (const record of cache.historyByDate.get(date) || []) {
                if (record.isManualGuide) continue;
                const machine = this.getHistoryMachineFromMap(record, machines, owners);
                if (!this.matchesCalendarLineFilter(record, machine)) continue;
                const workers = Array.isArray(record.workers) ? record.workers.join('、') : record.workers;
                add('history', this.calendarRecordLabel(record), this.getHistoryDisplayText(record),
                    [this.calendarEquipmentLabel(record, machine), workers].filter(Boolean).join(' ／ '), '記録');
            }
            const memo = String(store.activeData.memos?.[date] ?? '').trim();
            if (memo) add('memo', 'メモ', memo, '');
            if (entries.length) days.push({ date, label, entries });
        }
        return days;
    }

    openCalendarAgenda(previous = null) {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        const line = this.calLineFilter;
        const department = store.data.currentDepartmentId;
        const saved = previous && previous.year === year && previous.month === month && previous.line === line
            && previous.department === department ? previous : {};
        const days = this.getCalendarAgendaDays(year, month);
        const today = this.getLocalDateString();
        const categories = { all: 'すべて', plan: '予定', delivery: '入荷', history: '記録', memo: 'メモ' };
        let selected = saved.selected || 'all';
        this.openModal('calendar-agenda', `${year}年${month + 1}月の一覧`, () => {
            const body = document.getElementById('modal-content');
            const tools = document.createElement('div');
            tools.className = 'calendar-agenda-tools';
            tools.innerHTML = `
                <div class="calendar-agenda-search">
                    <input type="search" placeholder="設備名・型番・部品名・メモなど" aria-label="この月の一覧を検索">
                    <button type="button" class="calendar-agenda-reset">条件クリア</button>
                </div>
                <div class="calendar-agenda-kinds" role="group" aria-label="表示する種類">
                    ${Object.entries(categories).map(([key, label]) =>
                        `<button type="button" data-kind="${key}">${label} <b></b></button>`).join('')}
                </div>
                <div class="calendar-agenda-scope">
                    <span>${this.escapeHtml(this.calendarLineCaption())}${line && line !== 'all' ? '（入荷・メモは部署共通）' : ''}</span>
                    <strong role="status"></strong>
                </div>`;
            body.before(tools);
            const query = tools.querySelector('input');
            query.value = saved.query || '';
            const reset = tools.querySelector('.calendar-agenda-reset');
            const kinds = Array.from(tools.querySelectorAll('[data-kind]'));
            const render = () => {
                const terms = query.value.normalize('NFKC').toLowerCase().split(/\s+/).filter(Boolean);
                const totals = { all: 0, plan: 0, delivery: 0, history: 0, memo: 0 };
                const results = document.createDocumentFragment();
                let count = 0;
                for (const { date, label, entries } of days) {
                    const matches = entries.filter(entry => {
                        if (!terms.every(term => entry.key.includes(term))) return false;
                        totals.all++;
                        totals[entry.kind]++;
                        return selected === 'all' || selected === entry.kind;
                    });
                    if (!matches.length) continue;
                    count++;
                    const row = document.createElement('button');
                    row.type = 'button';
                    row.className = 'calendar-agenda-day';
                    row.dataset.date = date;
                    const d = new Date(date + 'T12:00:00');
                    const weekday = '日月火水木金土'[d.getDay()];
                    if (date === today) row.setAttribute('aria-current', 'date');
                    const titles = matches.slice(0, 2).map(item => {
                        const tag = item.late ? (item.kind === 'delivery' ? '納期超過' : '期限切れ') : item.tag;
                        return `<span class="calendar-agenda-preview"><span class="calendar-label ${item.late ? 'late' : item.kind}">${tag}</span>
                            <span>${this.escapeHtml(item.name)}${item.info ? `<small>${this.escapeHtml(item.info)}</small>` : ''}</span></span>`;
                    });
                    row.innerHTML = `<span class="calendar-agenda-date"><time datetime="${date}">${d.getDate()}<small>（${weekday}）</small></time>${date === today ? '<small>今日</small>' : ''}</span>
                        <span class="calendar-agenda-items">${titles.join('')}</span>
                        <span class="calendar-agenda-count">${matches.length}件 <i class="fa-solid fa-chevron-right" aria-hidden="true"></i></span>`;
                    row.title = label + 'の詳細を開く';
                    row.onclick = () => this.openDayQuickMenu(date, {
                        year, month, line, department, selected, query: query.value, scroll: body.scrollTop,
                        date, section: selected === 'all' ? matches[0].kind : selected
                    });
                    results.appendChild(row);
                }
                for (const button of kinds) {
                    button.querySelector('b').textContent = totals[button.dataset.kind];
                    button.setAttribute('aria-pressed', String(button.dataset.kind === selected));
                }
                reset.disabled = !query.value && selected === 'all';
                tools.querySelector('[role="status"]').textContent = `${count}日分・${totals[selected]}件`;
                if (!count) {
                    const empty = document.createElement('p');
                    empty.className = 'calendar-agenda-empty';
                    empty.textContent = !days.length ? 'この月には予定・入荷・記録・メモがありません。' : '条件に合う項目がありません。';
                    results.appendChild(empty);
                }
                body.replaceChildren(results);
                body.scrollTop = 0;
            };
            for (const button of kinds) button.onclick = () => { selected = button.dataset.kind; render(); };
            query.oninput = render;
            reset.onclick = () => { query.value = ''; selected = 'all'; render(); query.focus(); };
            render();
            document.getElementById('modal-save-btn').classList.add('hidden');
            document.querySelector('#modal-container .modal-footer .secondary-btn').textContent = '閉じる';
        });
        const content = document.getElementById('modal-content');
        if (saved.date) {
            content.scrollTop = saved.scroll || 0;
            const match = [...content.querySelectorAll('button[data-date]')].find(node => node.dataset.date === saved.date);
            match?.focus({ preventScroll: true });
            match?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
        }
    }

    matchesCalendarLineFilter(item, machine) {
        if (!this.calLineFilter || this.calLineFilter === 'all') return true;
        const lineNo = String(item.lineNo ?? '').trim() || (machine || this.getHistoryMachine(item))?.lineNo;
        return String(lineNo ?? '').trim() === String(this.calLineFilter);
    }

    renderCompactCalendarItems(container, dateStr, history, scheduled, memoValue, targetDate, today) {
        const oneOffScheduled = scheduled.filter(s => this.getScheduledTaskOccurrencePeriodDays(s, dateStr) <= 0);
        const periodicScheduled = scheduled.filter(s => this.getScheduledTaskOccurrencePeriodDays(s, dateStr) > 0);
        const groups = [
            {
                type: 'sudden',
                label: '突',
                title: '突発対応',
                items: history.filter(h => this.getHistoryTypeKey(h) === 'sudden'),
                className: 'sudden'
            },
            {
                type: 'dokatei',
                label: 'ド',
                title: 'ドカ停',
                items: history.filter(h => this.getHistoryTypeKey(h) === 'dokatei'),
                className: 'dokatei'
            },
            {
                type: 'nonProductionStop',
                label: '非',
                title: '非生産停止',
                items: history.filter(h => this.getHistoryTypeKey(h) === 'nonProductionStop'),
                className: 'non-production-stop'
            },
            {
                type: 'done',
                label: '完',
                title: '完了済みメンテ',
                items: history.filter(h => this.isPlannedHistory(h)),
                className: 'done'
            },
            {
                type: 'oneOffPlanned',
                label: '単',
                title: targetDate < today ? '未完了の単発メンテ' : '単発メンテ予定',
                items: oneOffScheduled,
                className: 'one-off-planned'
            },
            {
                type: 'planned',
                label: targetDate < today ? '未' : '定',
                title: targetDate < today ? '未完了定期メンテ' : '定期メンテ予定',
                items: periodicScheduled,
                className: targetDate < today ? 'unfinished' : 'planned'
            },
            {
                type: 'memo',
                label: 'メ',
                title: 'メモ',
                items: [{ value: memoValue || '' }],
                className: 'memo'
            }
        ];

        groups.forEach(group => {
            if (group.items.length === 0) return;
            const chip = document.createElement('button');
            chip.type = 'button';
            const hasMemo = group.type === 'memo' && !!String(memoValue || '').trim();
            chip.className = `compact-event-chip ${group.className}${group.type === 'memo' ? ` calendar-memo-icon-chip ${hasMemo ? 'has-memo' : 'empty-memo'}` : ''}`;
            chip.title = group.type === 'memo'
                ? (hasMemo ? 'メモを編集\n' + memoValue : 'メモを追加')
                : [`${group.title} ${group.items.length}件を確認`, ...group.items.slice(0, 4).map(item => {
                    const scheduled = group.type === 'planned' || group.type === 'oneOffPlanned';
                    return this.calendarEquipmentLabel(item) + '　' + (scheduled ? item.content || '予定' : this.getHistoryDisplayText(item));
                })].join('\n');
            chip.setAttribute('aria-label', this.calendarDayLabel(dateStr) + ' ' + chip.title.split('\n')[0]);
            if (group.type === 'oneOffPlanned' && targetDate < today) chip.classList.add('is-late');
            chip.innerHTML = group.type === 'memo'
                ? `
                    <span class="compact-event-circle"><i class="fa-solid fa-note-sticky"></i></span>
                    ${hasMemo ? `<i class="fa-solid fa-xmark calendar-day-memo-delete" title="メモを削除" onclick="event.stopPropagation(); app.deleteDayMemo('${dateStr}');"></i>` : ''}
                `
                : `
                    <span class="compact-event-circle">${group.label}</span>
                    <span class="compact-event-count">×${group.items.length}${group.type === 'oneOffPlanned' && targetDate < today ? '！' : ''}</span>
                `;
            chip.onclick = (e) => {
                e.stopPropagation();
                if (group.type === 'memo') {
                    this.openCalendarMemoEditor(dateStr, chip);
                    return;
                }
                this.openCompactCalendarDetails(dateStr, group.type);
            };
            container.appendChild(chip);
        });
    }

    openCalendarMemoEditor(dateStr, anchorEl, options = {}) {
        const current = this._calendarMemoEditor;
        if (current) {
            if (dateStr === this._calendarMemoEditorDate && !current.memoSave) {
                current.querySelector('.calendar-memo-editor-text').focus();
                return;
            }
            current.nextMemo = { dateStr, anchorEl, options };
            return this.saveCalendarMemoEditor(this._calendarMemoEditorDate);
        }

        const memoValue = (store.activeData.memos || {})[dateStr] || '';
        const title = this.calendarDayLabel(dateStr);
        const isToday = dateStr === this.getLocalDateString();
        this._calendarMemoEditorReturnToDayMenu = !!options.returnToDayMenu;
        const prevInfo = this.getCalendarMemoNeighborInfo(dateStr, -1);
        const nextInfo = this.getCalendarMemoNeighborInfo(dateStr, 1);
        const popover = document.createElement('div');
        popover.className = 'calendar-memo-editor-popover';
        popover.dataset.departmentId = String(store.data.currentDepartmentId);
        popover.setAttribute('role', 'dialog');
        popover.setAttribute('aria-label', title + 'のメモ');
        popover.calendarList = options.calendarList;
        popover.innerHTML = `
            <div class="calendar-memo-editor-head">
                <div>
                    <span class="calendar-memo-editor-label"><i class="fa-solid fa-note-sticky"></i> カレンダーメモ</span>
                    <strong class="calendar-memo-editor-title">${this.escapeHtml(title)}</strong>
                </div>
                <div class="calendar-memo-editor-head-actions">
                    <button type="button" class="icon-btn calendar-memo-editor-prev" title="前日のメモ" ${prevInfo.dateStr ? '' : 'disabled'}>
                        <i class="fa-solid fa-chevron-left"></i><span>前日</span><small>${this.escapeHtml(prevInfo.hasMemo ? 'メモあり' : '未入力')}</small>
                    </button>
                    <button type="button" class="icon-btn calendar-memo-editor-today" title="今日のメモ" ${isToday ? 'disabled' : ''}>
                        <i class="fa-solid fa-calendar-day"></i><span>今日へ</span>
                    </button>
                    <button type="button" class="icon-btn calendar-memo-editor-next" title="翌日のメモ" ${nextInfo.dateStr ? '' : 'disabled'}>
                        <small>${this.escapeHtml(nextInfo.hasMemo ? 'メモあり' : '未入力')}</small><span>翌日</span><i class="fa-solid fa-chevron-right"></i>
                    </button>
                    <button type="button" class="icon-btn calendar-memo-editor-close" title="変更を保存して閉じる" aria-label="変更を保存して閉じる">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
            </div>
            <textarea class="calendar-memo-editor-text" aria-label="メモの内容" placeholder="この日のメモを入力"></textarea>
            <div class="calendar-memo-editor-actions">
                <span class="calendar-memo-editor-status" aria-live="polite"></span>
                <button type="button" class="secondary-btn calendar-memo-editor-delete">
                    <i class="fa-solid fa-trash-can"></i> 削除
                </button>
                <button type="button" class="secondary-btn calendar-memo-editor-discard">
                    <i class="fa-solid fa-ban"></i> 保存せず閉じる
                </button>
                ${this._calendarMemoEditorReturnToDayMenu ? `
                    <button type="button" class="secondary-btn calendar-memo-editor-return">
                        <i class="fa-solid fa-arrow-left"></i> 保存して日付メニューへ戻る
                    </button>
                ` : ''}
                <button type="button" class="primary-btn calendar-memo-editor-save">
                    <i class="fa-solid fa-floppy-disk"></i> 保存
                </button>
            </div>
        `;

        document.body.appendChild(popover);
        this._calendarMemoEditor = popover;
        this._calendarMemoEditorDate = dateStr;
        this.positionCalendarMemoEditor(popover, anchorEl);

        const textarea = popover.querySelector('.calendar-memo-editor-text');
        const saveBtn = popover.querySelector('.calendar-memo-editor-save');
        const closeBtn = popover.querySelector('.calendar-memo-editor-close');
        const deleteBtn = popover.querySelector('.calendar-memo-editor-delete');
        const prevBtn = popover.querySelector('.calendar-memo-editor-prev');
        const nextBtn = popover.querySelector('.calendar-memo-editor-next');
        const todayBtn = popover.querySelector('.calendar-memo-editor-today');
        const discardBtn = popover.querySelector('.calendar-memo-editor-discard');
        const returnBtn = popover.querySelector('.calendar-memo-editor-return');

        // Set the value through the DOM. An initial newline in textarea markup is otherwise lost.
        textarea.value = String(memoValue);
        popover.savedText = textarea.value;
        textarea.focus({ preventScroll: true });
        textarea?.setSelectionRange(textarea.value.length, textarea.value.length);
        saveBtn?.addEventListener('click', () => this.saveCalendarMemoEditorInPlace(dateStr));
        closeBtn?.addEventListener('click', () => this.saveCalendarMemoEditor(dateStr));
        prevBtn?.addEventListener('click', () => this.moveCalendarMemoEditorDate(dateStr, -1));
        nextBtn?.addEventListener('click', () => this.moveCalendarMemoEditorDate(dateStr, 1));
        todayBtn?.addEventListener('click', () => this.openTodayCalendarMemoEditor(dateStr));
        discardBtn?.addEventListener('click', () => {
            this.closeCalendarMemoEditor();
            this.focusCalendarMemoTrigger(dateStr);
        });
        returnBtn?.addEventListener('click', () => this.saveCalendarMemoEditorAndReturnToDayMenu(dateStr));
        deleteBtn?.addEventListener('click', () => this.deleteDayMemo(dateStr));
        textarea.addEventListener('input', () => {
            clearTimeout(this._calendarMemoEditorStatusTimer);
            const changed = textarea.value !== popover.savedText;
            const status = popover.querySelector('.calendar-memo-editor-status');
            status.textContent = changed ? '未保存' : '';
            status.classList.toggle('visible', changed);
            status.classList.toggle('pending', changed);
        });
        popover.addEventListener('keydown', e => {
            if (e.isComposing || e.keyCode === 229) return;
            if (e.key === 'Escape' || ((e.ctrlKey || e.metaKey) && e.key === 'Enter')) {
                e.preventDefault();
                e.stopPropagation();
                this.saveCalendarMemoEditor(dateStr);
            }
            if (e.key === 'Tab') {
                const fields = [...popover.querySelectorAll('button:enabled,textarea:enabled')];
                const first = fields[0], last = fields.at(-1);
                if (e.target === (e.shiftKey ? first : last)) {
                    e.preventDefault();
                    (e.shiftKey ? last : first)?.focus();
                }
            }
        });

        this._calendarMemoEditorOutsideHandler = (e) => {
            if (popover.contains(e.target) || anchorEl?.contains(e.target)) return;
            // A memo icon handles its date switch or deletion after pointerup.
            if (e.target.closest?.('.calendar-day-memo, .calendar-memo-icon-chip')) return;
            // Leave the focus on the control the user is clicking.
            this.commitCalendarMemoEditor(dateStr, { outside: true });
        };
        document.addEventListener('pointerdown', this._calendarMemoEditorOutsideHandler);
        if (options.moved) {
            popover.querySelector('.calendar-memo-editor-title')?.classList.add('date-changed');
        }
    }

    getCalendarMemoNeighborInfo(dateStr, direction) {
        const [year, month, day] = String(dateStr || '').split('-').map(Number);
        if (!year || !month || !day) return { dateStr: '', hasMemo: false };
        const target = new Date(year, month - 1, day, 12);
        target.setDate(target.getDate() + direction);
        if (target.getFullYear() < 1000 || target.getFullYear() > 9999) return { dateStr: '', hasMemo: false };
        const neighborDateStr = `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, '0')}-${String(target.getDate()).padStart(2, '0')}`;
        return {
            dateStr: neighborDateStr,
            hasMemo: !!String((store.activeData.memos || {})[neighborDateStr] || '').trim()
        };
    }

    moveCalendarMemoEditorDate(dateStr, direction) {
        if (dateStr !== this._calendarMemoEditorDate) return;
        const target = this.getCalendarMemoNeighborInfo(dateStr, direction).dateStr;
        if (target) return this.openCalendarMemoEditor(target, null, { moved: true, returnToDayMenu: this._calendarMemoEditorReturnToDayMenu, calendarList: this._calendarMemoEditor.calendarList });
    }

    openTodayCalendarMemoEditor(dateStr) {
        if (dateStr !== this._calendarMemoEditorDate) return;
        return this.openCalendarMemoEditor(this.getLocalDateString(), null, { moved: true, returnToDayMenu: this._calendarMemoEditorReturnToDayMenu, calendarList: this._calendarMemoEditor.calendarList });
    }

    positionCalendarMemoEditor(popover, anchorEl) {
        popover.style.left = '50%';
        popover.style.top = '50%';
        popover.style.transform = 'translate(-50%, -50%)';
    }

    saveCalendarMemoEditor(dateStr, forcedValue = null) {
        return this.commitCalendarMemoEditor(dateStr, { forcedValue });
    }

    saveCalendarMemoEditorInPlace(dateStr) {
        return this.commitCalendarMemoEditor(dateStr, { keepOpen: true });
    }

    saveCalendarMemoEditorAndReturnToDayMenu(dateStr) {
        return this.commitCalendarMemoEditor(dateStr, { returnToDayMenu: true });
    }

    focusCalendarMemoTrigger(dateStr) {
        if (this.currentView !== 'calendar' || this._calendarMemoEditor) return;
        const date = document.querySelector(`#calendar-days .day-number[data-date="${dateStr}"]`);
        const icon = date?.closest('.day-cell')?.querySelector('.calendar-day-memo, .calendar-memo-icon-chip');
        const button = icon?.getClientRects().length ? icon : date;
        button?.focus({ preventScroll: true });
        button?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
    }

    commitCalendarMemoEditor(dateStr, { forcedValue = null, keepOpen = false, returnToDayMenu = false, outside = false } = {}) {
        const editor = this._calendarMemoEditor;
        if (!editor || this._calendarMemoEditorDate !== dateStr) return false;
        if (editor.memoSave) return editor.memoSave;
        const field = editor.querySelector('.calendar-memo-editor-text');
        const raw = forcedValue === null ? field.value : String(forcedValue);
        const value = raw.trim() ? raw : '';
        const finish = changed => {
            if (this._calendarMemoEditor !== editor) return;
            const next = editor.nextMemo;
            if (keepOpen && !next) {
                editor.querySelector('.edit-save-error')?.remove();
                editor.savedText = field.value;
                this.showCalendarMemoEditorStatus(changed ? (value ? '保存済み' : '未入力に戻しました') : '変更なし');
            } else {
                this.closeCalendarMemoEditor();
            }
            let redraw = changed;
            if (next?.options.moved) {
                const [year, month] = next.dateStr.split('-').map(Number);
                if (this.currentDate?.getFullYear() !== year || this.currentDate.getMonth() !== month - 1) {
                    this.currentDate = new Date(year, month - 1, 1);
                    redraw = true;
                }
            }
            if (redraw) this.renderCalendar();
            if (changed && typeof this.renderDashboard === 'function' && document.getElementById('dashboard-widgets')) this.renderDashboard();
            if (next) this.openCalendarMemoEditor(next.dateStr, next.anchorEl, next.options);
            else if (returnToDayMenu) this.openDayQuickMenu(dateStr, editor.calendarList);
            else if (!outside && !keepOpen) this.focusCalendarMemoTrigger(dateStr);
        };
        // Reading a note or browsing adjacent days must never rewrite its contents.
        if (forcedValue === null && raw === editor.savedText && !this._safeEditBusy
            && String(store.data.currentDepartmentId) === editor.dataset.departmentId) {
            finish(false);
            return Promise.resolve(true);
        }
        this.showCalendarMemoEditorStatus('保存中…');
        editor.memoSave = this.commitFormEdit(editor, () => {
            if (String(store.data.currentDepartmentId) !== editor.dataset.departmentId) throw new Error('メモを開いた部署に戻って保存してください。');
            store.activeData.memos ||= {};
            if (value) store.activeData.memos[dateStr] = value;
            else delete store.activeData.memos[dateStr];
        }, () => finish(true)).finally(() => {
            delete editor.memoSave;
            delete editor.nextMemo;
        });
        return editor.memoSave;
    }

    showCalendarMemoEditorStatus(text) {
        const status = this._calendarMemoEditor?.querySelector('.calendar-memo-editor-status');
        if (!status) return;
        status.classList.remove('pending');
        status.textContent = text;
        status.classList.add('visible');
        clearTimeout(this._calendarMemoEditorStatusTimer);
        this._calendarMemoEditorStatusTimer = setTimeout(() => {
            status.classList.remove('visible');
        }, 1800);
    }

    closeCalendarMemoEditor() {
        if (this._safeEditBusy && !this._safeEditCommitted) return;
        clearTimeout(this._calendarMemoEditorStatusTimer);
        if (this._calendarMemoEditorOutsideHandler) {
            document.removeEventListener('pointerdown', this._calendarMemoEditorOutsideHandler);
            this._calendarMemoEditorOutsideHandler = null;
        }
        if (this._calendarMemoEditor) {
            this._calendarMemoEditor.remove();
            this._calendarMemoEditor = null;
            this._calendarMemoEditorDate = null;
        }
    }

    toggleCompactMemo(dateStr) {
        if (this.expandedCompactMemos.has(dateStr)) {
            this.expandedCompactMemos.delete(dateStr);
        } else {
            this.expandedCompactMemos.add(dateStr);
        }
        this.renderCalendar();
    }

    calendarDetailCard(item, dateStr, planned = false) {
        const machine = this.getHistoryMachine(item);
        const line = String(item.lineNo ?? '').trim() || String(machine?.lineNo ?? '').trim();
        const single = planned && this.getScheduledTaskOccurrencePeriodDays(item, dateStr) <= 0;
        const type = planned ? (single ? 'one-off-planned' : 'planned') : (this.isPlannedHistory(item) ? 'done' : this.getHistoryTypeKey(item));
        const icon = { planned: 'fa-wrench', 'one-off-planned': 'fa-calendar-day', done: 'fa-circle-check', sudden: 'fa-bolt-lightning',
            nonProductionStop: 'fa-circle-pause', dokatei: 'fa-triangle-exclamation' }[type];
        const machineLabel = machine ? `${machine.name || ''}${machine.model ? ` [${machine.model}]` : ''}` : '対象機械なし';
        const workers = Array.isArray(item.workers) ? item.workers : String(item.workers || '').split(',').map(s => s.trim()).filter(Boolean);
        const sub = !planned && workers.length ? machineLabel + ' / ' + workers.join(', ') : machineLabel;
        const title = planned ? item.content || '予定' : this.getHistoryDisplayText(item);
        const expired = planned && dateStr < this.getLocalDateString();
        const label = planned ? (single ? '単発予定' : '定期予定') + (expired ? '・期限切れ' : '') : this.calendarRecordLabel(item);
        const category = expired ? 'late' : planned ? 'plan' : type === 'done' ? 'history' : 'incident';
        const action = planned
            ? "app.openCompletionForm(this.dataset.id,this.dataset.day,'',this.dataset.machine)"
            : 'app.openHistoryEditForm(this.dataset.id)';
        return `<button type="button" class="compact-detail-card ${type}"
                data-id="${this.escapeHtml(String(item.id))}" data-day="${this.escapeHtml(dateStr)}"
                data-machine="${this.escapeHtml(String(item.machineId ?? ''))}" onclick="app.closeModal(); ${action}">
            <span class="compact-detail-icon" aria-hidden="true"><i class="fa-solid ${icon}"></i></span>
            <span class="compact-detail-main">
                <span class="calendar-label ${category}">${label}</span>
                ${line ? `<span class="calendar-detail-line">${this.escapeHtml(this.getLineLabel(line))}</span>` : ''}
                <span class="compact-detail-title">${this.escapeHtml(title)}</span>
                <span class="compact-detail-sub">${this.escapeHtml(sub)}</span>
            </span>
            <i class="fa-solid fa-chevron-right compact-detail-arrow" aria-hidden="true"></i>
        </button>`;
    }

    openCompactCalendarDetails(dateStr, type) {
        if (type === 'memo') return this.openCalendarMemoEditor(dateStr);
        this.openCalendarDayDetails(dateStr, false, type);
    }

    openCalendarDayDetails(dateStr, deliveriesOnly = false, category = '') {
        const titles = {
            sudden: '突発対応', dokatei: 'ドカ停', nonProductionStop: '非生産停止', done: '完了済みメンテ',
            planned: '定期メンテ予定', oneOffPlanned: '単発メンテ予定'
        };
        const deliveries = category ? [] : this.getCalendarDeliveries(dateStr);
        const cards = [];
        if (!deliveriesOnly) {
            for (const task of this.getScheduledTasksForDate(dateStr)) {
                if (!this.matchesCalendarLineFilter(task)) continue;
                const key = this.getScheduledTaskOccurrencePeriodDays(task, dateStr) <= 0 ? 'oneOffPlanned' : 'planned';
                if (!category || category === key) cards.push(this.calendarDetailCard(task, dateStr, true));
            }
            for (const item of this.getHistoryForDate(dateStr)) {
                if (!this.matchesCalendarLineFilter(item)) continue;
                const key = this.isPlannedHistory(item) ? 'done' : this.getHistoryTypeKey(item);
                if (!category || category === key) cards.push(this.calendarDetailCard(item, dateStr));
            }
            const memo = String(store.activeData.memos?.[dateStr] ?? '');
            if (!category && memo.trim()) {
                cards.push(`<button type="button" class="compact-detail-card memo" title="メモを編集">
                    <span class="compact-detail-icon" aria-hidden="true"><i class="fa-solid fa-note-sticky"></i></span>
                    <span class="compact-detail-main">
                        <span class="compact-detail-title">カレンダーメモ</span>
                        <span class="compact-detail-sub">${this.escapeHtml(memo)}</span>
                    </span>
                    <i class="fa-solid fa-pen compact-detail-arrow" aria-hidden="true"></i>
                </button>`);
            }
        }
        const title = deliveriesOnly ? '入荷予定' : titles[category] || '予定一覧';
        const modalType = category ? 'compact-calendar-details' : 'calendar-day-details';
        this.openModal(modalType, `${this.calendarDayLabel(dateStr)}　${title} ${cards.length + deliveries.length}件`, () => {
            const content = document.getElementById('modal-content');
            content.innerHTML = cards.length || deliveries.length
                ? `<div class="compact-detail-list">${cards.join('')}</div>`
                : '<p class="calendar-day-empty">表示できる項目はありません。</p>';
            const memo = content.querySelector?.('button.compact-detail-card.memo');
            if (memo) memo.onclick = () => {
                this.closeModal();
                this.openCalendarMemoEditor(dateStr, null, { returnToDayMenu: true });
            };
            if (deliveries.length) this.prependCalendarDeliveries(content, deliveries, () => {
                if (deliveriesOnly && !this.getCalendarDeliveries(dateStr).length) this.closeModal();
                else this.openCalendarDayDetails(dateStr, deliveriesOnly);
            });
            const footer = document.querySelector('#modal-container .modal-footer');
            if (footer) {
                footer.querySelector('.secondary-btn').textContent = '閉じる';
                footer.querySelector('#modal-save-btn').classList.add('hidden');
                const day = document.createElement('button');
                day.type = 'button';
                day.className = 'secondary-btn calendar-day-open';
                day.textContent = 'この日の詳細';
                day.onclick = () => this.openDayQuickMenu(dateStr);
                footer.prepend(day);
            }
        });
    }
    }

    for (const name of Object.getOwnPropertyNames(MaintenanceAppCalendarDetailMethods.prototype)) {
        if (name !== 'constructor') {
            MaintenanceApp.prototype[name] = MaintenanceAppCalendarDetailMethods.prototype[name];
        }
    }
})();
