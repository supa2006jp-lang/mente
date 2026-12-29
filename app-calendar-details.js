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

    calendarTaskLabel(task, machine) {
        const owners = this.splitWorkerText(task.workers).join('、');
        return [this.calendarEquipmentLabel(task, machine), owners && '担当者：' + owners].filter(Boolean).join(' ／ ');
    }

    calendarLineCaption() {
        return !this.calLineFilter || this.calLineFilter === 'all' ? '全ライン' : this.getLineLabel(this.calLineFilter);
    }

    calendarRecordLabel(item) {
        return ({ periodic: '定期完了', singleMaintenance: '単発完了', dokatei: 'ドカ停', nonProductionStop: '非生産停止' })[this.getHistoryTypeKey(item)] || '突発';
    }

    // The day view and the month must search the same fields. Keep the position
    // within each section, not a record ID (older equipment can share task IDs).
    calendarAgendaEntries(date, scheduled, deliveries, history, memo, machineFor = item => this.getHistoryMachine(item), today = this.getLocalDateString(), todos = []) {
        const entries = [];
        const label = this.calendarDayLabel(date);
        const add = (kind, index, tag, name, info, extra = '', late = false) => {
            const key = [date, label, tag, name, info, extra].join(' ').normalize('NFKC').toLowerCase();
            entries.push({ kind, index, tag, name, info, key, late });
        };
        scheduled.forEach((task, i) => {
            const tag = this.getScheduledTaskOccurrencePeriodDays(task, date) <= 0 ? '単発' : '定期';
            const info = this.calendarTaskLabel(task, machineFor(task));
            add('plan', i, tag, task.content || '予定', info,
                tag + '予定 未完了' + (date < today ? ' 期限切れ' : ''), date < today);
        });
        deliveries.forEach(({ order, remaining, overdue }, i) => {
            const part = [order.name || '部品名未設定', order.model && `[${order.model}]`].filter(Boolean).join(' ');
            const number = order.id ? '#' + String(order.id).replace(/^po-/, '') : '';
            const info = [order.supplier, order.orderedBy, number,
                order.systemOrderNumber && 'システム発注番号 ' + order.systemOrderNumber].filter(Boolean).join(' ／ ');
            add('delivery', i, '入荷', `${part}　${remaining}${order.unit || '個'}`, info,
                [order.id, order.orderNumber, '入荷予定 未入荷', overdue && '納期超過'].filter(Boolean).join(' '), overdue);
        });
        todos.forEach((item, i) => add('todo', i, 'ToDo', item.title, item.info,
            item.late ? 'ToDo 期限切れ' : 'ToDo 期限', item.late));
        history.forEach((record, i) => {
            const workers = Array.isArray(record.workers) ? record.workers.join('、') : record.workers;
            add('history', i, this.calendarRecordLabel(record), this.getHistoryDisplayText(record),
                [this.calendarEquipmentLabel(record, machineFor(record, true)), workers].filter(Boolean).join(' ／ '), '記録');
        });
        if (memo.trim()) add('memo', 0, 'メモ', memo.trim(), '');
        return entries;
    }

    calendarAgendaWords(query) {
        return query.normalize('NFKC').toLowerCase().split(/\s+/).filter(Boolean);
    }

    bindCalendarListSearch(query, render, firstResult) {
        query.oninput = render;
        query.onkeydown = event => {
            if (event.isComposing || event.keyCode === 229) {
                event.stopPropagation();
            } else if (event.key === 'Escape' && query.value) {
                event.stopPropagation();
                event.preventDefault();
                query.value = '';
                render();
            } else if (event.key === 'Enter') {
                event.preventDefault();
                firstResult();
            }
        };
    }

    calendarAgendaFilter(query) {
        const terms = this.calendarAgendaWords(query).map(word => {
            // Compare dates numerically so that "2/1" cannot also select the 10th–19th.
            const match = word.match(/^(?:(\d{4})\/)?(\d{1,2})\/(\d{1,2})$/)
                || word.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)
                || word.match(/^(?:(\d{4})年)?(\d{1,2})月(\d{1,2})日?$/);
            if (!match) return (entry) => entry.key.includes(word);
            const [, year, month, day] = match;
            const suffix = '-' + month.padStart(2, '0') + '-' + day.padStart(2, '0');
            // A fitting's size (e.g. 1/2) can also be a literal in the part name.
            const size = !year && word.includes('/') && new RegExp('(?:^|[^0-9])' + month + '/' + day + '(?![0-9])');
            return (entry, date) => date === (year || date.slice(0, 4)) + suffix || (size && size.test(entry.key));
        });
        return (entry, date) => terms.every(test => test(entry, date));
    }

    calendarTextMatch(text, words) {
        if (!words.length) return null;
        const folded = text.normalize('NFKC').toLowerCase();
        const word = words.find(part => folded.includes(part));
        if (!word) return null;
        const start = folded.indexOf(word);
        const end = start + word.length;
        if (folded.length === text.length) return { start, end };
        // Half-width voiced kana and compatibility characters can change length.
        let offset = 0, first;
        for (const { segment, index } of new Intl.Segmenter('ja').segment(text)) {
            offset += segment.normalize('NFKC').toLowerCase().length;
            if (offset > start && first === undefined) first = index;
            if (offset >= end) return { start: first, end: index + segment.length };
        }
        return null;
    }

    markCalendarMatch(card, words) {
        const marked = card.querySelector('mark.calendar-hit');
        if (!words.length || marked) return marked;
        const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
            const text = walker.currentNode;
            if (text.parentElement.closest('.po-row-actions, .calendar-day-task button')) continue;
            const match = this.calendarTextMatch(text.data, words);
            if (!match) continue;
            const mark = document.createElement('mark');
            mark.className = 'calendar-hit';
            const range = document.createRange();
            range.setStart(text, match.start);
            range.setEnd(text, match.end);
            range.surroundContents(mark);
            return mark;
        }
        return null;
    }

    // Memos and split deliveries belong to the department, not an equipment line.
    getCalendarAgendaDays(year, month) {
        const cache = this.buildCalendarRenderCache();
        this.indexCalendarScheduledTasks(year, month, cache);
        const arrivals = this.indexCalendarDeliveries(`${year}-${String(month + 1).padStart(2, '0')}-`);
        const todos = this.indexCalendarTodos(`${year}-${String(month + 1).padStart(2, '0')}-`);
        const machines = new Map(store.getMachines(true).map(machine => [String(machine.id), machine]));
        const owners = this.getScheduledTaskOwners();
        const machineFor = (item, recorded) => recorded ? this.getHistoryMachineFromMap(item, machines, owners)
            : machines.get(String(item.machineId));
        const today = this.getLocalDateString();
        const days = [];
        for (const [date, planned] of cache.scheduledByDate) {
            const scheduled = planned.filter(task => this.matchesCalendarLineFilter(task, machineFor(task)));
            const history = (cache.historyByDate.get(date) || []).filter(item =>
                !item.isManualGuide && this.matchesCalendarLineFilter(item, machineFor(item, true)));
            const memo = String(store.activeData.memos?.[date] ?? '');
            const entries = this.calendarAgendaEntries(date, scheduled, arrivals.get(date) || [], history, memo, machineFor, today, todos.get(date));
            if (entries.length) days.push({ date, label: this.calendarDayLabel(date), entries });
        }
        return days;
    }

    calendarAgendaMonthControls(year, month, move) {
        const controls = document.createElement('div');
        controls.className = 'calendar-agenda-months';
        controls.setAttribute('role', 'group');
        controls.setAttribute('aria-label', '月の切り替え');
        const now = new Date();
        const current = year === now.getFullYear() && month === now.getMonth();
        for (const [step, name, icon] of [[-1, '前月', 'left'], [0, '今月', ''], [1, '翌月', 'right']]) {
            const button = document.createElement('button');
            button.type = 'button';
            button.dataset.step = step;
            button.title = name;
            button.setAttribute('aria-label', name);
            button.innerHTML = icon ? `<i class="fa-solid fa-chevron-${icon}" aria-hidden="true"></i>` : name;
            button.disabled = step === 0 ? current : step < 0 ? year === 1000 && month === 0 : year === 9999 && month === 11;
            button.onclick = () => {
                const next = step ? new Date(year, month + step, 1) : new Date();
                move(next.getFullYear(), next.getMonth(), step);
            };
            controls.append(button);
        }
        document.getElementById('modal-title').after(controls);
        return controls;
    }

    openCalendarAgenda(previous = null) {
        const line = this.calLineFilter;
        const department = store.data.currentDepartmentId;
        const saved = previous && previous.line === line && previous.department === department ? previous : {};
        // Following a memo to the next month may have changed the grid behind the dialog.
        if (saved.date && (saved.year !== this.currentDate.getFullYear() || saved.month !== this.currentDate.getMonth())) {
            this.showCalendarMonth(saved.year, saved.month);
        }
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        let days = this.getCalendarAgendaDays(year, month);
        let today = this.getLocalDateString();
        const categories = { all: 'すべて', plan: '予定', delivery: '入荷', history: '記録', memo: 'メモ' };
        const hasTodos = days.some(day => day.entries.some(item => item.kind === 'todo'));
        if (hasTodos) categories.todo = 'ToDo';
        let selected = saved.selected === 'late' || Object.hasOwn(categories, saved.selected) ? saved.selected : 'all';
        this.openModal('calendar-agenda', `${year}年${month + 1}月の一覧`, () => {
            const body = document.getElementById('modal-content');
            const tools = document.createElement('div');
            tools.className = 'calendar-agenda-tools';
            tools.innerHTML = `
                <div class="calendar-agenda-search">
                    <input type="search" placeholder="担当者・設備名・部品名・注文番号・日付・メモなど" aria-label="この月の一覧を検索">
                    <button type="button" class="calendar-agenda-reset">条件クリア</button>
                </div>
                <div class="calendar-agenda-kinds" role="group" aria-label="表示する種類">
                    ${Object.entries(categories).map(([key, label]) =>
                        `<button type="button" data-kind="${key}">${label} <b></b></button>`).join('')}
                </div>
                <div class="calendar-agenda-scope">
                    <span>${this.escapeHtml(this.calendarLineCaption())}${line && line !== 'all' ? (hasTodos ? '（入荷・ToDo・メモは部署共通）' : '（入荷・メモは部署共通）') : ''}</span>
                    <strong role="status"></strong>
                </div>`;
            body.before(tools);
            const query = tools.querySelector('input');
            query.value = saved.query || '';
            const state = () => ({ year, month, line, department, selected, query: query.value });
            const months = this.calendarAgendaMonthControls(year, month, (y, m, step) => {
                this.showCalendarMonth(y, m);
                this.openCalendarAgenda({ ...state(), year: y, month: m });
                const button = document.querySelector(`.calendar-agenda-months [data-step="${step}"]:enabled`);
                (button || document.getElementById('modal-container')).focus({ preventScroll: true });
            });
            const reset = tools.querySelector('.calendar-agenda-reset');
            const footer = document.querySelector('#modal-container .modal-footer');
            footer.querySelector('#modal-save-btn').classList.add('hidden');
            footer.querySelector('.secondary-btn').textContent = '閉じる';
            const late = document.createElement('button');
            late.type = 'button';
            late.className = 'calendar-agenda-late';
            late.dataset.kind = 'late';
            late.title = '期限切れの予定・ToDoと納期超過の入荷をまとめて表示';
            late.innerHTML = '期限切れ・納期超過 <b></b>件';
            footer.prepend(late);
            const kinds = [...tools.querySelectorAll('[data-kind]'), late];
            const render = () => {
                const test = this.calendarAgendaFilter(query.value);
                const words = this.calendarAgendaWords(query.value);
                const preview = value => {
                    const text = String(value);
                    const hit = text.length > 16 && this.calendarTextMatch(text, words);
                    if (!hit || hit.start < 9) return this.escapeHtml(text);
                    const prefix = Array.from(text.slice(0, hit.start)).slice(-4).join('');
                    return '…' + this.escapeHtml(prefix + text.slice(hit.start));
                };
                const totals = { all: 0, plan: 0, delivery: 0, history: 0, memo: 0, todo: 0, late: 0 };
                const results = document.createDocumentFragment();
                let count = 0;
                for (const { date, label, entries } of days) {
                    const matches = entries.filter(entry => {
                        if (!test(entry, date)) return false;
                        totals.all++;
                        totals[entry.kind]++;
                        if (entry.late) totals.late++;
                        return this.calendarAgendaIncludes(entry, selected);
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
                    const other = matches.find(item => item.kind !== matches[0].kind);
                    const previews = other ? [matches[0], other] : matches.slice(0, 2);
                    const titles = previews.map(item => {
                        const tag = item.late ? (item.kind === 'delivery' ? '納期超過' : item.kind === 'todo' ? 'ToDo 期限切れ' : '期限切れ') : item.tag;
                        return `<span class="calendar-agenda-preview"><span class="calendar-label ${item.late ? 'late' : item.kind}">${tag}</span>
                            <span>${preview(item.name)}${item.info ? `<small>${preview(item.info)}</small>` : ''}</span></span>`;
                    });
                    row.innerHTML = `<span class="calendar-agenda-date"><time datetime="${date}">${d.getDate()}<small>（${weekday}）</small></time>${date === today ? '<small>今日</small>' : ''}</span>
                        <span class="calendar-agenda-items">${titles.join('')}</span>
                        <span class="calendar-agenda-count">${matches.length}件 <i class="fa-solid fa-chevron-right" aria-hidden="true"></i></span>`;
                    row.title = label + 'の詳細を開く';
                    row.onclick = () => this.openDayQuickMenu(date, { ...state(), date, scroll: body.scrollTop });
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
                    empty.textContent = !days.length ? 'この月には予定・入荷・記録・メモがありません。'
                        : selected === 'late' && !query.value.trim() ? 'この月に期限切れの予定・納期超過の入荷はありません。'
                            : '条件に合う項目がありません。';
                    results.appendChild(empty);
                }
                body.replaceChildren(results);
                body.scrollTop = 0;
            };
            for (const button of kinds) button.onclick = () => {
                selected = button === late && selected === 'late' ? 'all' : button.dataset.kind;
                render();
            };
            // Keep the actual search field (including an active IME composition).
            body.refreshCalendarDay = () => {
                if (department !== store.data.currentDepartmentId || line !== this.calLineFilter) return;
                const scroll = body.scrollTop;
                const active = body.contains(document.activeElement) && document.activeElement.dataset.date;
                const now = new Date();
                today = this.getLocalDateString(now);
                days = this.getCalendarAgendaDays(year, month);
                months.querySelector('[data-step="0"]').disabled = year === now.getFullYear() && month === now.getMonth();
                render();
                body.scrollTop = scroll;
                if (active) {
                    const row = [...body.querySelectorAll('[data-date]')].find(button => button.dataset.date === active);
                    row?.focus({ preventScroll: true });
                }
            };
            this.bindCalendarListSearch(query, render, () => body.querySelector('.calendar-agenda-day')?.click());
            reset.onclick = () => { query.value = ''; selected = 'all'; render(); query.focus(); };
            render();
        });
        if (saved.date) {
            const content = document.getElementById('modal-content');
            content.scrollTop = saved.scroll || 0;
            const rows = [...content.querySelectorAll('button[data-date]')];
            const match = rows.find(node => node.dataset.date >= saved.date) || rows.at(-1);
            match?.focus({ preventScroll: true });
            match?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
        }
    }

    calendarAgendaIncludes(entry, selected) {
        return selected === 'late' ? entry.late : selected === 'all' || selected === entry.kind;
    }

    // Only read-only day dialogs register this callback. Never replace a form or
    // remove the receipt dialog's underlying order while the user is typing.
    registerCalendarDayRefresh(body, reopen) {
        const department = store.data?.currentDepartmentId;
        body.refreshCalendarDay = () => {
            if (department !== store.data?.currentDepartmentId ||
                body !== document.querySelector('#modal-overlay:not(.hidden) #modal-content')) return;
            const dialog = document.querySelector('dialog[open]');
            if (dialog) {
                dialog.addEventListener('close', body.refreshCalendarDay, { once: true });
                return;
            }
            const host = document.getElementById('modal-container');
            const button = [...host.querySelectorAll('button')].indexOf(document.activeElement);
            const scroll = body.scrollTop;
            reopen();
            document.getElementById('modal-content').scrollTop = scroll;
            if (button >= 0) host.querySelectorAll('button')[button]?.focus({ preventScroll: true });
        };
    }

    revealCalendarAgendaMatches(date, state, scheduled, deliveries, history, memo, todos = []) {
        if (state?.date !== date || (state.selected === 'all' && !state.query.trim())) return;
        const body = document.getElementById('modal-content');
        const cards = {
            plan: body.querySelectorAll('.calendar-day-task'),
            delivery: body.querySelectorAll('.calendar-delivery-item'),
            todo: body.querySelectorAll('.calendar-day-todo'),
            history: body.querySelectorAll('.calendar-day-record'),
            memo: body.querySelectorAll('.calendar-day-note')
        };
        const test = this.calendarAgendaFilter(state.query);
        const words = this.calendarAgendaWords(state.query);
        const matches = this.calendarAgendaEntries(date, scheduled, deliveries, history, memo, undefined, undefined, todos)
            .filter(entry => this.calendarAgendaIncludes(entry, state.selected) && test(entry, date))
            .map(entry => cards[entry.kind][entry.index]).filter(Boolean);
        const controls = document.createElement('div');
        controls.className = 'calendar-day-matches';
        const status = document.createElement('span');
        status.setAttribute('role', 'status');
        controls.append(status);
        document.querySelector('.calendar-day-nav').after(controls);
        if (!matches.length) {
            status.textContent = '該当なし';
            return;
        }
        let position = Math.min(state.matchIndex || 0, matches.length - 1);
        const reveal = index => {
            matches[position].classList.remove('calendar-current-match');
            position = (index + matches.length) % matches.length;
            state.matchIndex = position;
            const card = matches[position];
            card.classList.add('calendar-current-match');
            status.textContent = matches.length > 1 ? `該当 ${position + 1} / ${matches.length}` : '該当 1件';
            const mark = this.markCalendarMatch(card, words);
            const bounds = card.getBoundingClientRect();
            const rect = mark && bounds.height > body.clientHeight - 12 ? mark.getBoundingClientRect() : bounds;
            const viewport = body.getBoundingClientRect();
            if (rect.top < viewport.top || rect.bottom > viewport.bottom) {
                body.scrollTop += rect.top - viewport.top - Math.max(6, (body.clientHeight - rect.height) / 2);
            }
        };
        if (matches.length > 1) {
            for (const [step, name, icon] of [[-1, '前の該当項目', 'up'], [1, '次の該当項目', 'down']]) {
                const button = document.createElement('button');
                button.type = 'button';
                button.title = name;
                button.setAttribute('aria-label', name);
                button.innerHTML = `<i class="fa-solid fa-chevron-${icon}" aria-hidden="true"></i>`;
                button.onclick = () => reveal(position + step);
                controls.append(button);
            }
        }
        reveal(position);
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

    dayMemoKeys(database,department) {
        const scope = JSON.stringify([database.DB_NAME,String(department)]);
        return { key:'maintenance.day-note.v1:' + scope, prefix:'maintenance.memo.v2:' + scope + ':',
            legacy:'maintenance.dashboard.memo.v1:' + scope };
    }

    inspectMemoDraftBackup(manifest, data) {
        if (!manifest || manifest.version !== 1 || !Array.isArray(manifest.drafts) || !Array.isArray(data?.departments)) {
            throw new Error('日別メモの下書きの形式を確認してください。');
        }
        const departments = new Map(data.departments.map(row => [String(row.id),row.name]));
        return manifest.drafts.map(row => {
            const id = row?.department;
            if (typeof id !== 'string' || !departments.has(id) || !Object.hasOwn(data.deptData || {},id)
                || departments.get(id) !== row.departmentName) throw new Error('メモ下書きの部署名または部署IDが一致しません。');
            const {date,value,base,at} = row;
            if (typeof date !== 'string' || !MaintenanceStore.validOrderDay(date) || typeof value !== 'string'
                || typeof base !== 'string' || !Number.isSafeInteger(at) || at < 0 || at > 8640000000000000) {
                throw new Error('メモ下書きの日付・本文・更新日時を確認してください。');
            }
            return { department:id, departmentName:row.departmentName, date,value,base,at };
        });
    }

    // Both the editor and the exporter must agree on which day owns a draft.
    readStoredMemoDraft(item, slotDay) {
        const value = item?.value ?? item?.text;
        const stamp = item?.at ?? 0;
        const at = typeof stamp === 'number' || typeof stamp === 'string' ? Number(stamp) : NaN;
        if (typeof value !== 'string' || typeof item?.base !== 'string'
            || typeof item.date !== 'string' || !MaintenanceStore.validOrderDay(item.date)
            || (slotDay !== undefined && slotDay !== item.date)
            || !Number.isSafeInteger(at) || at < 0 || at > 8640000000000000) return null;
        return { date:item.date, value, base:item.base, at };
    }

    memoDraftIdentity(row) {
        return JSON.stringify([row.department,row.date,row.value]);
    }

    // Read all departments and all tabs without opening an editor, deleting a slot
    // or starting autosave. A stale session mirror must not revive a deleted slot.
    collectMemoDraftBackup(database = store, warnings = []) {
        const unique = new Map();
        let slots = [];
        try { slots = Object.keys(localStorage).filter(key => key.startsWith('maintenance.memo.v2:')); }
        catch { slots = null; warnings.push('この端末の下書き保存領域'); }
        for (const dept of database.data.departments || []) {
            const department = String(dept.id);
            if (!Object.hasOwn(database.data.deptData || {}, department)) continue;
            const keys = this.dayMemoKeys(database,department);
            const notes = database.data.deptData[department].memos || {};
            const unreadable = new Set();
            const warn = date => warnings.push(dept.name + ' ' + (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : '日付不明'));
            const add = (item, slotDay) => {
                const stored = this.readStoredMemoDraft(item,slotDay);
                if (!stored) {
                    warn(slotDay || item?.date);
                    return false;
                }
                const {value,at} = stored;
                if ((notes[item.date] || '') === value) return;
                const row = {department,departmentName:dept.name,date:item.date,value,base:item.base,at};
                const id = this.memoDraftIdentity(row);
                if (!unique.has(id) || unique.get(id).at < row.at) unique.set(id,row);
            };
            for (const slot of slots || []) {
                if (!slot.startsWith(keys.prefix)) continue;
                const day = slot.slice(keys.prefix.length).split(':',1)[0];
                // Keep unreadable slots intact and rescue every other draft independently.
                try {
                    const raw = localStorage.getItem(slot);
                    if (raw != null && add(JSON.parse(raw),day) === false) unreadable.add(slot);
                } catch { unreadable.add(slot); warn(day); }
            }
            for (const key of [keys.key,keys.legacy]) {
                try {
                    const session = JSON.parse(sessionStorage.getItem(key) || '[]');
                    if (!Array.isArray(session)) warn();
                    else for (const item of session) if (!slots || !item?.durable) add(item);
                } catch (error) { if (error instanceof SyntaxError) warn(); }
            }
            const loaded = this._dayMemoDraftCache?.get(keys.key);
            if (loaded) for (const draft of [...loaded.map.values(), ...[...loaded.other.values()].flat()]) {
                // Rescue the still-open editor's copy only for that exact damaged slot.
                // A mirror of a slot deliberately deleted in another tab stays excluded.
                if (draft.unsaved || !slots || unreadable.has(draft.slot)) {
                    add(draft, draft.slot?.slice(keys.prefix.length).split(':',1)[0]);
                }
            }
        }
        if (!unique.size) return null;
        const result = { version:1, drafts:[...unique.values()] };
        this.inspectMemoDraftBackup(result,database.data);
        return result;
    }

    memoDraftBackupWarning(warnings) {
        if (!warnings?.length) return '';
        const examples = warnings.slice(0,3).join('、') + (warnings.length > 3 ? ' ほか' : '');
        return `日別メモの下書きに読み取れない項目が${warnings.length}件あります（${examples}）。読み取れた分だけを出力します。端末の元データは削除しません。`;
    }

    restoreMemoDraftBackup(manifest, database = store) {
        const drafts = this.inspectMemoDraftBackup(manifest,database.data);
        const known = new Set((this.collectMemoDraftBackup(database)?.drafts || []).map(row => this.memoDraftIdentity(row)));
        const added = [];
        const rollback = () => {
            for (const {slot,raw} of added) if (localStorage.getItem(slot) === raw) localStorage.removeItem(slot);
        };
        try {
            for (const row of drafts) {
                const {department,date,value,base,at} = row;
                const fingerprint = this.memoDraftIdentity(row);
                const saved = database.data.deptData[department].memos?.[date] || '';
                if (known.has(fingerprint) || saved === value) continue;
                const {key,prefix} = this.dayMemoKeys(database,department);
                const id = globalThis.crypto?.randomUUID?.() || Date.now() + '-' + Math.random().toString(36).slice(2);
                const slot = prefix + date + ':' + id;
                const raw = JSON.stringify({date,value,base,at});
                if (localStorage.getItem(slot) != null) throw new Error('保存先が重複しました。');
                localStorage.setItem(slot,raw);
                added.push({key,slot,raw,date,value,base,at,state:'recovered'});
                if (localStorage.getItem(slot) !== raw) throw new Error('書き込みを確認できませんでした。');
                known.add(fingerprint);
            }
        } catch (error) {
            rollback();
            throw new Error('メモ下書きを保存できませんでした。端末の空き容量を確認してください。' + error.message);
        }
        // Only the draft-only importer keeps the current page. Do not touch a live
        // editor while a full restore is pending or may still roll back.
        const show = () => {
            for (const item of added) {
                const entry = this._dayMemoDraftCache?.get(item.key);
                if (!entry) continue;
                if (entry.map.has(item.date)) {
                    if (!entry.other.has(item.date)) entry.other.set(item.date,[]);
                    entry.other.get(item.date).push(item);
                } else entry.map.set(item.date,item);
            }
            this.refreshEditDrafts?.();
            this.renderCalendarMemoDrafts();
            this.updateDashboardMemoSaveStatus?.();
        };
        return {count:added.length,skipped:drafts.length - added.length,rollback,show};
    }

    currentMemoDrafts() {
        if (!store.data?.currentDepartmentId || !store.activeData) return [];
        const entry = this.calendarDrafts();
        return [...entry.map.values(), ...[...entry.other.values()].flat()].filter(row => row.state === 'recovered'
            && (store.activeData.memos?.[row.date] || '') !== row.value).sort((a,b) => b.at-a.at);
    }

    resumeMemoDraft(item,dialog) {
        const entry = this.calendarDrafts();
        const current = entry.map.get(item.date);
        if (this._calendarMemoEditor || !current || current.state !== 'recovered' || !this.currentMemoDrafts().includes(item)) {
            return this.showToast('開いているメモを確認してから、下書き一覧を開き直してください。','warning');
        }
        if (item !== current) {
            const other = entry.other.get(item.date);
            const index = other.indexOf(item);
            other[index] = current;
            entry.map.set(item.date,item);
            this.mirrorMemoDrafts(entry);
        }
        dialog.close();
        this.switchView('calendar');
        this.openCalendarMemoEditor(item.date,null);
    }

    // Both editors use one map. Each draft has its own slot so that saving a
    // note never clears another date or a newer copy from a different tab.
    calendarDrafts(departmentId = store.data.currentDepartmentId) {
        const {key,prefix,legacy} = this.dayMemoKeys(store,departmentId);
        const cache = this._dayMemoDraftCache ??= new Map();
        if (cache.has(key)) return cache.get(key);
        const map = new Map();
        const entry = { key,map,departmentId,prefix,other:new Map(),failed:false,legacy };
        cache.set(key,entry);
        const notes = store.data.deptData?.[departmentId]?.memos || {};
        const loaded = [];
        let damaged = 0;
        const read = (item,slot,raw) => {
            const stored = this.readStoredMemoDraft(item,slot?.slice(prefix.length).split(':',1)[0]);
            if (!stored) { damaged++; return; }
            const { value } = stored;
            if (value === (notes[item.date] || '')) {
                if (slot && localStorage.getItem(slot) === raw) localStorage.removeItem(slot);
                return;
            }
            loaded.push({ ...stored, slot, raw, state:'recovered' });
        };
        let available = false;
        try {
            const slots = Object.keys(localStorage).filter(s => s.startsWith(entry.prefix));
            available = true;
            for (const slot of slots) {
                const raw = localStorage.getItem(slot);
                if (raw !== null) try { read(JSON.parse(raw),slot,raw); } catch { damaged++; }
            }
        } catch { entry.failed = true; }
        for (const name of [key,entry.legacy]) {
            try {
                const saved = JSON.parse(sessionStorage.getItem(name) || '[]');
                if (Array.isArray(saved)) for (const row of saved) {
                    if (!row?.durable || !available) read(row);
                }
            } catch { /* The persistent copy remains usable. */ }
        }
        if (damaged) this.showToast?.(`日別メモの下書き${damaged}件は日付や内容を確認できず、表示を保留しました。元の下書きは端末に残しています。`, 'warning');
        loaded.sort((a,b) => a.at - b.at);
        for (const item of loaded) {
            const previous = map.get(item.date);
            if (previous && previous.value === item.value && previous.base === item.base && !item.slot) continue;
            if (!item.slot) this.persistMemoSlot(entry,item);
            if (previous) {
                if (!entry.other.has(item.date)) entry.other.set(item.date,[]);
                entry.other.get(item.date).push(previous);
            }
            map.set(item.date,item);
            map.recoveredDate = item.date;
        }
        this.mirrorMemoDrafts(entry);
        return entry;
    }

    persistMemoSlot(entry, item) {
        try {
            // If another tab updated or discarded this version, fork rather than replace it.
            if (!item.slot || localStorage.getItem(item.slot) !== item.raw) {
                const id = globalThis.crypto?.randomUUID?.() || Date.now() + '-' + Math.random().toString(36).slice(2);
                item.slot = entry.prefix + item.date + ':' + id;
            }
            const raw = JSON.stringify({date:item.date, value:item.value, base:item.base, at:item.at});
            localStorage.setItem(item.slot,raw);
            item.raw = raw;
            item.unsaved = false;
        } catch { item.unsaved = true; }
    }

    mirrorMemoDrafts(entry) {
        const all = [...entry.other.values()].flat().concat([...entry.map.values()]);
        entry.failed = entry.map.unprotected = all.some(item => item.unsaved);
        try {
            if (all.length) sessionStorage.setItem(entry.key, JSON.stringify(all.map(item => ({
                date:item.date, text:item.value, base:item.base, at:item.at, durable:!item.unsaved
            }))));
            else sessionStorage.removeItem(entry.key);
            sessionStorage.removeItem(entry.legacy);
        } catch { /* The local copy is primary. */ }
        if (entry.failed && !this._dayMemoUnloadCheck) {
            this._dayMemoUnloadCheck = event => {
                if ([...this._dayMemoDraftCache.values()].some(d => d.failed && d.map.size)) {
                    event.preventDefault(); event.returnValue = '';
                }
            };
            window.addEventListener('beforeunload', this._dayMemoUnloadCheck);
        }
    }

    writeCalendarDraft(entry, date, text = null, base = '', state = 'recovered') {
        const old = entry.map.get(date);
        clearTimeout(old?.timer);
        if (text === null) {
            if (!old) return;
            try {
                if (old.slot && localStorage.getItem(old.slot) === old.raw) localStorage.removeItem(old.slot);
            } catch { this.showToast?.('下書きの保存先を確認できません。再起動時に内容を確認してください。','warning'); }
            entry.map.delete(date);
            if (entry.map.recoveredDate === date) delete entry.map.recoveredDate;
            const others = entry.other.get(date);
            if (others?.length) {
                entry.map.set(date,others.pop());
                entry.map.recoveredDate = date;
                if (!others.length) entry.other.delete(date);
            }
        } else {
            const draft = { date, value:text, base, state, at:Date.now(), slot:old?.slot, raw:old?.raw };
            this.persistMemoSlot(entry,draft);
            entry.map.set(date,draft);
            if (state === 'recovered') entry.map.recoveredDate = date;
        }
        this.mirrorMemoDrafts(entry);
        clearTimeout(this._memoBadgeTimer);
        this._memoBadgeTimer = setTimeout(() => this.refreshEditDrafts?.(), 350);
        return entry.map.get(date);
    }

    rotateMemoDraft(entry, date) {
        const others = entry.other.get(date);
        const current = entry.map.get(date);
        if (!others?.length || !current || current.state !== 'recovered') return;
        others.unshift(current);
        entry.map.set(date,others.pop());
        entry.map.recoveredDate = date;
        this.mirrorMemoDrafts(entry);
    }

    renderCalendarMemoDrafts() {
        const toolbar = document.querySelector('#view-calendar .calendar-span-toolbar');
        if (!toolbar) return;
        let box = toolbar.querySelector('.cal-memo-drafts');
        const pending = this.calendarDrafts();
        const items = [...pending.map.values()].filter(d => this._calendarMemoEditorDate !== d.date);
        if (!items.length) { box?.remove(); return; }
        if (!box) {
            box = document.createElement('div');
            box.className = 'cal-memo-drafts';
            toolbar.append(box);
        }
        box.replaceChildren();
        for (const {date} of items) {
            const button = document.createElement('button');
            button.type = 'button';
            const other = pending.other.get(date)?.length || 0;
            button.textContent = 'メモを再開 ' + date + (other ? '（' + (other + 1) + '件）' : '');
            button.onclick = () => {
                if (pending === this.calendarDrafts()) this.openCalendarMemoEditor(date, null);
            };
            box.append(button);
        }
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
        const drafts = popover.dayDrafts = this.calendarDrafts();
        let restored = drafts.map.get(dateStr);
        while (restored && restored.value === textarea.value && restored.state !== 'saving') {
            restored = this.writeCalendarDraft(drafts, dateStr);
        }
        if (restored?.state === 'pending' || restored?.state === 'error') {
            clearTimeout(restored.timer);
            restored.state = 'recovered';
        }
        if (restored) {
            textarea.value = restored.value;
            popover.draftBase = restored.base;
            popover.resumed = true;
            const status = popover.querySelector('.calendar-memo-editor-status');
            status.textContent = drafts.failed ? '一時保存不可・保存してください'
                : restored.base === popover.savedText ? '下書きを復元' : '保存内容に変更あり';
            if (drafts.other.get(dateStr)?.length) {
                const swap = document.createElement('button');
                swap.type = 'button'; swap.className = 'secondary-btn';
                swap.textContent = '別の下書き';
                swap.onclick = () => {
                    this.rotateMemoDraft(drafts,dateStr);
                    this.closeCalendarMemoEditor();
                    this.openCalendarMemoEditor(dateStr,anchorEl,options);
                };
                status.before(swap);
            }
            status.classList.add('visible','pending');
        }
        this.renderCalendarMemoDrafts();
        textarea.focus({ preventScroll: true });
        textarea?.setSelectionRange(textarea.value.length, textarea.value.length);
        saveBtn?.addEventListener('click', () => this.saveCalendarMemoEditorInPlace(dateStr));
        closeBtn?.addEventListener('click', () => this.saveCalendarMemoEditor(dateStr));
        prevBtn?.addEventListener('click', () => this.moveCalendarMemoEditorDate(dateStr, -1));
        nextBtn?.addEventListener('click', () => this.moveCalendarMemoEditorDate(dateStr, 1));
        todayBtn?.addEventListener('click', () => this.openTodayCalendarMemoEditor(dateStr));
        discardBtn?.addEventListener('click', () => {
            if (popover.resumed && !confirm('復元したメモの下書きを破棄しますか？保存済みのメモは残ります。')) return;
            this.writeCalendarDraft(drafts, dateStr);
            this.closeCalendarMemoEditor();
            if (popover.calendarList) this.openDayQuickMenu(dateStr, popover.calendarList);
            else this.focusCalendarMemoTrigger(dateStr);
        });
        returnBtn?.addEventListener('click', () => this.saveCalendarMemoEditorAndReturnToDayMenu(dateStr));
        deleteBtn?.addEventListener('click', () => this.deleteDayMemo(dateStr));
        textarea.addEventListener('input', () => {
            clearTimeout(this._calendarMemoEditorStatusTimer);
            const changed = textarea.value !== popover.savedText;
            const status = popover.querySelector('.calendar-memo-editor-status');
            // Keep an alternate draft separate while the user edits or clears this one.
            const retainSlot = changed || drafts.other.has(dateStr);
            this.writeCalendarDraft(drafts, dateStr, retainSlot ? textarea.value : null, popover.draftBase ?? popover.savedText);
            if (!changed) { popover.resumed = false; delete popover.draftBase; }
            status.textContent = changed ? (drafts.failed ? '一時保存不可・保存してください' : '未保存') : '';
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
        if (outside && editor.resumed) {
            this.closeCalendarMemoEditor();
            return false;
        }
        const committedDraft = editor.dayDrafts.map.get(dateStr);
        const finish = changed => {
            if (committedDraft === editor.dayDrafts.map.get(dateStr)) this.writeCalendarDraft(editor.dayDrafts, dateStr);
            if (this._calendarMemoEditor !== editor) return;
            editor.resumed = false;
            delete editor.draftBase;
            const next = editor.nextMemo;
            if (keepOpen && !next && !editor.dayDrafts.map.has(dateStr)) {
                editor.querySelector('.edit-save-error')?.remove();
                editor.savedText = field.value;
                this.showCalendarMemoEditorStatus(changed ? (value ? '保存済み' : '未入力に戻しました') : '変更なし');
            } else {
                this.closeCalendarMemoEditor();
            }
            let redraw = changed;
            if (next?.options.moved) {
                const [year, month, day] = next.dateStr.split('-').map(Number);
                if (this.currentDate?.getFullYear() !== year || this.currentDate.getMonth() !== month - 1
                    || (this.calendarSpan !== 'month' && this.currentDate.getDate() !== day)) {
                    this.currentDate = new Date(year, month - 1, day);
                    redraw = true;
                }
            }
            if (redraw) this.renderCalendar();
            if (changed && typeof this.renderDashboard === 'function' && document.getElementById('dashboard-widgets')) this.renderDashboard();
            if (next) this.openCalendarMemoEditor(next.dateStr, next.anchorEl, next.options);
            else if (returnToDayMenu || (editor.calendarList && !outside && !keepOpen)) this.openDayQuickMenu(dateStr, editor.calendarList);
            else if (!outside && !keepOpen) this.focusCalendarMemoTrigger(dateStr);
        };
        // Reading a note or browsing adjacent days must never rewrite its contents.
        if (forcedValue === null && raw === editor.savedText && !this._safeEditBusy
            && String(store.data.currentDepartmentId) === editor.dataset.departmentId) {
            finish(false);
            return Promise.resolve(true);
        }
        const current = String(store.activeData.memos?.[dateStr] ?? '');
        if (editor.dayDrafts !== this.calendarDrafts()) {
            this.showCalendarMemoEditorStatus('元の台帳と部署で開き直してください');
            delete editor.nextMemo;
            return false;
        }
        if (current !== (editor.draftBase ?? editor.savedText) && current !== value
            && !confirm(`保存済みの内容が変わっています。入力中のメモで上書きしますか？\n\n保存済みのメモ\n${current || '（空欄）'}`)) {
            delete editor.nextMemo;
            return false;
        }
        this.showCalendarMemoEditorStatus('保存中…');
        editor.memoSave = this.commitFormEdit(editor, () => {
            if (editor.dayDrafts !== this.calendarDrafts() || current !== String(store.activeData.memos?.[dateStr] ?? ''))
                throw Error('保存済みの内容が変わりました。もう一度確認してください。');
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
            this.renderCalendarMemoDrafts();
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
        const workers = this.splitWorkerText(item.workers);
        const sub = workers.length ? machineLabel + ' / ' + (planned ? '担当者：' : '') + workers.join('、') : machineLabel;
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

    calendarTodoCards(todos) {
        return todos.map(({ late, title, info }) => `<button type="button" class="calendar-day-todo">
            <span class="calendar-label ${late ? 'late' : 'todo'}">${late ? 'ToDo 期限切れ' : 'ToDo'}</span>
            <strong>${this.escapeHtml(title)}</strong>
            <small>${this.escapeHtml(info)}</small>
            <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
        </button>`).join('');
    }

    bindCalendarTodos(content, todos, reopen) {
        if (!todos.length) return;
        content.querySelectorAll('.calendar-day-todo').forEach((button, i) => {
            button.onclick = () => this.openCalendarTodo(todos[i], reopen);
        });
    }

    openCalendarDayDetails(dateStr, deliveriesOnly = false, category = '') {
        const titles = {
            sudden: '突発対応', dokatei: 'ドカ停', nonProductionStop: '非生産停止', done: '完了済みメンテ',
            planned: '定期メンテ予定', oneOffPlanned: '単発メンテ予定', todo: 'ToDo期限'
        };
        const deliveries = category ? [] : this.getCalendarDeliveries(dateStr);
        const todos = !deliveriesOnly && (!category || category === 'todo') ? this.calendarTodosFor(dateStr) : [];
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
        const count = cards.length + deliveries.length + todos.length;
        const modalType = category ? 'compact-calendar-details' : 'calendar-day-details';
        this.openModal(modalType, `${this.calendarDayLabel(dateStr)}　${title} ${count}件`, () => {
            const content = document.getElementById('modal-content');
            this.registerCalendarDayRefresh(content, () => this.openCalendarDayDetails(dateStr, deliveriesOnly, category));
            content.innerHTML = count
                ? `<div class="compact-detail-list">${this.calendarTodoCards(todos)}${cards.join('')}</div>`
                : '<p class="calendar-day-empty">表示できる項目はありません。</p>';
            this.bindCalendarTodos(content, todos, () => {
                if (category !== 'todo' || this.calendarTodosFor(dateStr).length) this.openCalendarDayDetails(dateStr, deliveriesOnly, category);
            });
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
