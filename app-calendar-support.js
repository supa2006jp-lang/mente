(function () {
    if (typeof MaintenanceApp === 'undefined') return;

    const completionSignature = moves => JSON.stringify(moves.map(({ record, from, to }) => [record.id, from, to]));

    class MaintenanceAppCalendarSupportMethods extends MaintenanceApp {
    handleTaskDrop(taskId, sourceDate, targetDate, machineId) {
        if (sourceDate === targetDate || this._calendarMoveSaving) return;
        const task = this.findScheduledTask(taskId, machineId);
        if (!task || !this.isCalendarTaskVisible(task) || !this.isTaskScheduleOccurrenceDraggable(task, sourceDate)
            || this.isScheduledTaskOccurrenceDone(task, sourceDate, undefined, null)) return;

        const sourceTime = this.parseTaskScheduleDate(sourceDate);
        const targetTime = this.parseTaskScheduleDate(targetDate);
        if (sourceTime === null || targetTime === null) return;
        const completions = this.getCalendarCompletionMoves(task, sourceDate, targetDate);
        const conflict = this.getCalendarMoveTargetConflict(task, targetDate, completions, sourceDate);
        if (conflict) {
            this.showToast?.(conflict, 'warning');
            return;
        }
        const diffDays = Math.round((targetTime - sourceTime) / 86400000);
        const isOneOff = (parseInt(task.periodDays) || 0) <= 0;
        const moveText = diffDays > 0 ? `${diffDays}日後に移動` : `${Math.abs(diffDays)}日前へ移動`;
        const confirmText = isOneOff
            ? `単発予定「${task.content}」の日付を ${moveText} しますか？`
            : `「${task.content}」のこの予定を ${moveText} し、以降の周期を調整しますか？`;

        const dates = [...new Set(completions.map(change => `${change.from} → ${change.to}`))];
        const impact = dates.length ? `\n\n完了済みの${completions.length}件を次の予定日に引き継ぎます。実施日は保持されます。\n${dates.join('\n')}` : '';
        const occupied = this.isScheduledTaskOccurrenceDate(task, targetDate)
            ? `\n\n${targetDate} には同じ点検の未完了予定があります。移動後はこの日の点検を1回として扱います。` : '';
        if (!confirm(confirmText + occupied + impact)) return;
        return this.saveCalendarTaskMove({
            department: store.data.currentDepartmentId, taskId: task.id, machineId: task.machineId, content: task.content, sourceDate, targetDate,
            schedule: JSON.stringify(this.getTaskScheduleSegments(task)), completions: completionSignature(completions)
        });
    }

    getCalendarCompletionMoves(task, sourceDate, targetDate) {
        const step = Number(task.periodDays) * 86400000;
        if (!(step > 0)) return [];
        const source = this.parseTaskScheduleDate(sourceDate), target = this.parseTaskScheduleDate(targetDate);
        // When a cycle is moved back, only the dragged occurrence precedes the cutover.
        const next = target + Math.max(1, Math.ceil((source - target) / step)) * step;
        const moves = [];
        for (const record of store.activeData.history || []) {
            if (record.isManualGuide || String(record.taskId ?? '') !== String(task.id) || !this.matchesScheduledTaskMachine(task, record.machineId)) continue;
            const from = this.getHistoryScheduledDate(record, task);
            const due = this.parseTaskScheduleDate(from);
            if (due === null || due <= source || (due - source) % step || !this.isScheduledTaskOccurrenceDate(task, from)) continue;
            const to = new Date(next + due - source - step).toISOString().slice(0, 10);
            if (to !== from) moves.push({ record, from, to });
        }
        return moves;
    }

    getCalendarMoveTargetConflict(task, targetDate, completions = [], sourceDate) {
        let conflictDate = this.findScheduledTaskCompletion(task, targetDate) ? targetDate : '';
        if (!conflictDate && completions.length) {
            const moving = new Set(completions.map(change => change.record));
            const targets = new Set(completions.map(change => change.to));
            for (const record of store.activeData.history || []) {
                if (record.isManualGuide || String(record.taskId ?? '') !== String(task.id) || !this.matchesScheduledTaskMachine(task, record.machineId)) continue;
                const date = record.scheduledDate || record.date;
                if (targets.has(date) && !moving.has(record)) { conflictDate = date; break; }
            }
        }
        if (conflictDate) return `${conflictDate} には「${task.content}」の完了記録があります。別の移動先を選んでください。`;
        if (targetDate < sourceDate && this.isScheduledTaskOccurrenceDate(task, targetDate)) {
            return `${targetDate} には「${task.content}」の未完了予定があります。別の移動先を選んでください。`;
        }
        return '';
    }

    async saveCalendarTaskMove(move) {
        if (!move || this._calendarMoveSaving || move.department !== store.data.currentDepartmentId) return;
        const { taskId, sourceDate, targetDate } = move;
        this._calendarMoveSaving = true;
        this.renderCalendarMoveFeedback();
        try {
            await store.runAtomicSaveBatch(() => {
                const task = this.findScheduledTask(taskId, move.machineId);
                const completions = task ? this.getCalendarCompletionMoves(task, sourceDate, targetDate) : [];
                const changed = move.department !== store.data.currentDepartmentId || !task || !this.isCalendarTaskVisible(task)
                    || JSON.stringify(this.getTaskScheduleSegments(task)) !== move.schedule
                    || this.isScheduledTaskOccurrenceDone(task, sourceDate, undefined, null);
                const conflict = changed ? '予定が変更されました。カレンダーで現在の予定を確認してください。'
                    : this.getCalendarMoveTargetConflict(task, targetDate, completions, sourceDate) ||
                        (completionSignature(completions) !== (move.completions || '[]') ? '完了記録が変更されました。移動後の予定日をもう一度確認してください。' : '');
                if (conflict) {
                    const error = new Error(conflict);
                    error.code = 'SCHEDULE_CHANGED';
                    throw error;
                }
                const movedPeriod = parseInt(task.periodDays, 10) || 0;
                if (movedPeriod <= 0) {
                    this.updateTaskScheduleFromEditor(task, targetDate, 0);
                    return;
                }
                const movesEarlier = targetDate < sourceDate;
                const previous = { ...task };
                for (const { record, to } of completions) record.scheduledDate = to;
                this.replaceTaskScheduleFromDate(task, sourceDate, targetDate, movedPeriod, movesEarlier ? sourceDate : targetDate);
                if (movesEarlier) {
                    // Keep earlier planned days. The dragged day alone is inserted
                    // before the cutover; the shifted cycle resumes at the cutover.
                    task.scheduleHistory.push({
                        startDate: targetDate,
                        periodDays: movedPeriod,
                        fromDate: targetDate,
                        untilDate: new Date(this.parseTaskScheduleDate(targetDate) + 86400000).toISOString().slice(0, 10)
                    });
                }
                const retained = this.retainCompletedTaskOccurrences(previous, task);
                for (const { record, date } of retained.legacyLinks) record.scheduledDate = date;
            });
            this._calendarMoveFailure = null;
        } catch (error) {
            this._calendarMoveFailure = error.code === 'SCHEDULE_CHANGED' ? null : move;
            if (!this._calendarMoveFailure) this.showToast?.(error.message, 'warning');
        } finally {
            this._calendarMoveSaving = false;
            this.renderCalendar();
            if (this.currentView === 'dashboard') this.renderDashboard();
        }
    }

    renderCalendarMoveFeedback() {
        const panel = document.getElementById('calendar-move-feedback');
        if (!panel) return;
        const failure = this._calendarMoveFailure;
        panel.hidden = !failure || failure.department !== store.data.currentDepartmentId;
        if (panel.hidden) return;
        panel.querySelector('span').textContent = `「${failure.content}」の予定を ${failure.sourceDate} から ${failure.targetDate} に移動できませんでした。元の日付に戻しました。`;
        const retry = panel.querySelector('button');
        retry.disabled = !!this._calendarMoveSaving;
        retry.onclick = () => this.saveCalendarTaskMove(failure);
    }

    parseTaskScheduleDate(value) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ''))) return null;
        const [year, month, day] = value.split('-').map(Number);
        const time = Date.UTC(year, month - 1, day);
        return new Date(time).toISOString().slice(0, 10) === value ? time : null;
    }

    getTaskScheduleSegments(task) {
        if (!task) return [];
        const oldSegments = Array.isArray(task.scheduleHistory) ? task.scheduleHistory : [];
        const rawSegments = [
            ...oldSegments,
            {
                startDate: task.startDate,
                periodDays: task.periodDays,
                fromDate: task.scheduleEffectiveDate || task.startDate
            }
        ];
        return rawSegments.filter(segment => {
            const start = this.parseTaskScheduleDate(segment.startDate);
            const from = this.parseTaskScheduleDate(segment.fromDate || segment.startDate);
            const until = segment.untilDate == null ? null : this.parseTaskScheduleDate(segment.untilDate);
            return start !== null && from !== null && (segment.untilDate == null || until !== null);
        }).map(segment => ({
            startDate: segment.startDate,
            periodDays: parseInt(segment.periodDays, 10) || 0,
            fromDate: segment.fromDate || segment.startDate,
            untilDate: segment.untilDate || null
        }));
    }

    isTaskScheduleSegmentDate(segment, targetTime) {
        const startTime = this.parseTaskScheduleDate(segment.startDate);
        const fromTime = this.parseTaskScheduleDate(segment.fromDate);
        const untilTime = segment.untilDate ? this.parseTaskScheduleDate(segment.untilDate) : null;
        if (targetTime < startTime || targetTime < fromTime || (untilTime !== null && targetTime >= untilTime)) return false;
        return segment.periodDays <= 0
            ? targetTime === startTime
            : ((targetTime - startTime) / 86400000) % segment.periodDays === 0;
    }

    isScheduledTaskOccurrenceDate(task, dateStr) {
        const targetTime = this.parseTaskScheduleDate(dateStr);
        return targetTime !== null && this.getTaskScheduleSegments(task).some(segment => this.isTaskScheduleSegmentDate(segment, targetTime));
    }

    getScheduledTaskOccurrencePeriodDays(task, dateStr) {
        const targetTime = this.parseTaskScheduleDate(dateStr);
        const segment = targetTime === null ? null
            : this.getTaskScheduleSegments(task).find(item => this.isTaskScheduleSegmentDate(item, targetTime));
        return Math.max(0, segment?.periodDays ?? (parseInt(task?.periodDays, 10) || 0));
    }

    isTaskScheduleOccurrenceDraggable(task, dateStr) {
        const targetTime = this.parseTaskScheduleDate(dateStr);
        if (targetTime === null || this.parseTaskScheduleDate(task?.startDate) === null) return false;
        const segments = this.getTaskScheduleSegments(task);
        const current = segments[segments.length - 1];
        if (!current || current.startDate !== task.startDate || !this.isTaskScheduleSegmentDate(current, targetTime)) return false;
        return !segments.slice(0, -1).some(segment => this.isTaskScheduleSegmentDate(segment, targetTime));
    }

    getTaskScheduledDatesBetween(task, fromDate, toDate) {
        const fromTime = this.parseTaskScheduleDate(fromDate);
        const toTime = this.parseTaskScheduleDate(toDate);
        if (fromTime === null || toTime === null || fromTime > toTime) return [];
        const dates = new Set();
        for (const segment of this.getTaskScheduleSegments(task)) {
            const startTime = this.parseTaskScheduleDate(segment.startDate);
            const activeFrom = Math.max(fromTime, startTime, this.parseTaskScheduleDate(segment.fromDate));
            const untilTime = segment.untilDate ? this.parseTaskScheduleDate(segment.untilDate) : Infinity;
            const activeTo = Math.min(toTime, untilTime - 86400000);
            if (activeFrom > activeTo) continue;
            if (segment.periodDays <= 0) {
                if (startTime >= activeFrom && startTime <= activeTo) dates.add(segment.startDate);
                continue;
            }
            const step = segment.periodDays * 86400000;
            for (let time = startTime + Math.ceil((activeFrom - startTime) / step) * step; time <= activeTo; time += step) {
                dates.add(new Date(time).toISOString().slice(0, 10));
            }
        }
        return [...dates].sort();
    }

    getNextTaskScheduledDate(task, onOrAfter) {
        const lower = this.parseTaskScheduleDate(onOrAfter);
        if (lower === null) return '';
        let next = null;
        for (const segment of this.getTaskScheduleSegments(task)) {
            const start = this.parseTaskScheduleDate(segment.startDate);
            const from = this.parseTaskScheduleDate(segment.fromDate);
            const until = segment.untilDate ? this.parseTaskScheduleDate(segment.untilDate) : Infinity;
            const activeFrom = Math.max(lower, start, from);
            const step = segment.periodDays > 0 ? segment.periodDays * 86400000 : 0;
            const candidate = step ? start + Math.ceil((activeFrom - start) / step) * step : start;
            if (candidate >= activeFrom && candidate < until && (next === null || candidate < next)) next = candidate;
        }
        return next === null ? '' : new Date(next).toISOString().slice(0, 10);
    }

    replaceTaskScheduleFromDate(task, cutoffDate, nextStartDate, nextPeriodDays, effectiveDate = nextStartDate) {
        const cutoff = this.parseTaskScheduleDate(cutoffDate);
        const nextStart = nextStartDate === '' ? null : this.parseTaskScheduleDate(nextStartDate);
        const effective = this.parseTaskScheduleDate(effectiveDate);
        if (cutoff === null || (nextStartDate !== '' && nextStart === null) || effective === null) return false;
        const closed = [];
        for (const segment of this.getTaskScheduleSegments(task)) {
            const originalUntil = segment.untilDate ? this.parseTaskScheduleDate(segment.untilDate) : Infinity;
            const until = Math.min(originalUntil, cutoff);
            if (this.parseTaskScheduleDate(segment.fromDate) >= until) continue;
            closed.push({
                startDate: segment.startDate,
                periodDays: segment.periodDays,
                fromDate: segment.fromDate,
                untilDate: new Date(until).toISOString().slice(0, 10)
            });
        }
        task.scheduleHistory = closed;
        task.startDate = nextStartDate;
        task.periodDays = parseInt(nextPeriodDays, 10) || 0;
        task.scheduleEffectiveDate = effectiveDate;
        return true;
    }

    retainCompletedTaskOccurrences(previous, schedule) {
        const before = this.getTaskScheduleSegments(previous);
        const after = this.getTaskScheduleSegments(schedule);
        const retained = new Map();
        const legacyLinks = [];
        for (const record of store.activeData.history || []) {
            if (record.isManualGuide || String(record.taskId ?? '') !== String(previous.id)
                || !this.matchesScheduledTaskMachine(previous, record.machineId)) continue;
            const date = this.getHistoryScheduledDate(record, previous);
            const time = this.parseTaskScheduleDate(date);
            if (time === null) continue;
            const segment = before.find(item => this.isTaskScheduleSegmentDate(item, time));
            if (!segment) continue;
            if (!record.scheduledDate && (date !== record.date || segment.periodDays === 0)) legacyLinks.push({ record, date });
            if (retained.has(date) || after.some(item => this.isTaskScheduleSegmentDate(item, time))) continue;
            // A one-day window retains the occurrence and its original cycle classification.
            retained.set(date, { startDate: date, fromDate: date, periodDays: segment.periodDays,
                untilDate: new Date(time + 86400000).toISOString().slice(0, 10) });
        }
        if (retained.size) schedule.scheduleHistory = [...(schedule.scheduleHistory || []), ...retained.values()];
        return { dates: [...retained.keys()].sort(), legacyLinks };
    }

    planTaskScheduleEdit(task, nextStartDate, nextPeriodDays) {
        const periodDays = parseInt(nextPeriodDays, 10) || 0;
        if (task.startDate === nextStartDate && (parseInt(task.periodDays, 10) || 0) === periodDays) return null;
        const schedule = { startDate: task.startDate, periodDays: task.periodDays, scheduleEffectiveDate: task.scheduleEffectiveDate };
        if (task.scheduleHistory) schedule.scheduleHistory = task.scheduleHistory;
        if ((!task.startDate && !this.getTaskScheduleSegments(task).length) || (!Number(task.periodDays) && !periodDays)) {
            Object.assign(schedule, { startDate: nextStartDate, scheduleEffectiveDate: nextStartDate, periodDays });
        } else {
            const today = this.getLocalDateString();
            if (!this.replaceTaskScheduleFromDate(schedule, today, nextStartDate, periodDays, today)) return null;
        }
        return { schedule, ...this.retainCompletedTaskOccurrences(task, schedule) };
    }

    updateTaskScheduleFromEditor(task, nextStartDate, nextPeriodDays) {
        const change = this.planTaskScheduleEdit(task, nextStartDate, nextPeriodDays);
        if (!change) return;
        Object.assign(task, change.schedule);
        for (const { record, date } of change.legacyLinks) record.scheduledDate = date;
    }

    isOneOffOccurrence(task, date) {
        return this.isScheduledTaskOccurrenceDate(task, date) && this.getScheduledTaskOccurrencePeriodDays(task, date) === 0;
    }

    removeOneOffScheduleDate(task, date) {
        const time = this.parseTaskScheduleDate(date);
        const followingDay = new Date(time + 86400000).toISOString().slice(0, 10);
        // A legacy schedule may have two overlapping segments for the same occurrence.
        const keepOtherDates = segment => {
            if (!this.isTaskScheduleSegmentDate(segment, time)) return [segment];
            if (segment.periodDays <= 0) return [];
            const remaining = [];
            if (segment.startDate < date && segment.fromDate < date) remaining.push({ ...segment, untilDate: date });
            if (!segment.untilDate || followingDay < segment.untilDate) remaining.push({ ...segment, fromDate: followingDay });
            return remaining;
        };
        const history = this.getTaskScheduleSegments({ scheduleHistory: task.scheduleHistory }).flatMap(keepOtherDates);
        const [current] = this.getTaskScheduleSegments({ ...task, scheduleHistory: [] });
        if (current && this.isTaskScheduleSegmentDate(current, time)) {
            const remaining = keepOtherDates(current);
            const continuing = remaining.pop();
            task.startDate = continuing?.startDate || '';
            task.scheduleEffectiveDate = continuing?.fromDate || '';
            history.push(...remaining);
        }
        task.scheduleHistory = history;
    }

    isLoneOneOffOccurrence(task, scheduledDate) {
        const targetTime = this.parseTaskScheduleDate(scheduledDate);
        const segments = this.getTaskScheduleSegments(task);
        return segments.length === 1 && segments[0].periodDays <= 0 && targetTime !== null
            && this.isTaskScheduleSegmentDate(segments[0], targetTime);
    }

    getScheduledTaskOwners() {
        const owners = new Map();
        for (const task of store.activeData.tasks || []) {
            if (task.id == null || task.id === '') continue;
            const id = String(task.id), owner = String(task.machineId ?? '');
            if (!owners.has(id)) owners.set(id, owner);
            else if (owners.get(id) !== owner) owners.set(id, null);
        }
        return owners;
    }

    findScheduledTask(taskId, machineId, tasks = store.activeData.tasks || []) {
        if (taskId == null || taskId === '') return;
        const id = String(taskId), owner = String(machineId ?? '');
        let match;
        for (const task of tasks) {
            if (String(task.id) !== id) continue;
            if (owner) {
                if (String(task.machineId ?? '') === owner) return task;
                continue;
            }
            if (match && String(match.machineId ?? '') !== String(task.machineId ?? '')) return;
            match ??= task;
        }
        return match;
    }

    matchesScheduledTaskMachine(task, machineId) {
        if (!task) return true;
        if (machineId == null || machineId === '') return this.getScheduledTaskOwners().get(String(task.id)) !== null;
        return task.machineId == null || task.machineId === '' || String(machineId) === String(task.machineId);
    }

    getHistoryScheduledDate(record, task) {
        if (record.scheduledDate) return record.scheduledDate;
        if (!task) return '';
        if (this.isScheduledTaskOccurrenceDate(task, record.date)) return record.date;
        const segments = this.getTaskScheduleSegments(task);
        return segments.length === 1 && segments[0].periodDays <= 0 ? segments[0].startDate : '';
    }

    findScheduledTaskCompletion(task, scheduledDate, history = store.activeData.history || [], excludeId = null) {
        if (task?.id == null || task.id === '' || !scheduledDate) return;
        const taskId = String(task.id);
        let loneOneOff;
        return history.find(record => {
            if (record?.taskId == null || record.taskId === '' || record.isManualGuide || String(record.taskId) !== taskId) return false;
            if (!this.matchesScheduledTaskMachine(task, record.machineId)) return false;
            if (excludeId != null && String(record.id) === String(excludeId)) return false;
            if (record.scheduledDate) return record.scheduledDate === scheduledDate;
            if (record.date === scheduledDate) return true;
            loneOneOff ??= this.isLoneOneOffOccurrence(task, scheduledDate);
            return loneOneOff;
        });
    }

    isScheduledTaskOccurrenceDone(task, scheduledDate, history = store.activeData.history || [],
        cache = history === store.activeData.history ? this._calendarRenderCache : null) {
        if (task?.id == null || task.id === '' || !scheduledDate) return false;
        if (!cache?.completionByTaskDate || !cache.legacyCompletionByTask) {
            return !!this.findScheduledTaskCompletion(task, scheduledDate, history);
        }
        const taskId = String(task.id);
        const matches = (index, key) => {
            if (!index.has(key)) return false;
            const machines = index.get?.(key);
            return !machines || task.machineId == null || task.machineId === '' || machines.has('') || machines.has(String(task.machineId));
        };
        return matches(cache.completionByTaskDate, JSON.stringify([taskId, String(scheduledDate)]))
            || (matches(cache.legacyCompletionByTask, taskId) && this.isLoneOneOffOccurrence(task, scheduledDate));
    }

    getNextUnfinishedTaskDate(task, onOrAfter, history, cache) {
        let date = this.getNextTaskScheduledDate(task, onOrAfter);
        while (date && this.isScheduledTaskOccurrenceDone(task, date, history, cache)) {
            const nextDay = new Date(this.parseTaskScheduleDate(date) + 86400000).toISOString().slice(0, 10);
            date = this.getNextTaskScheduledDate(task, nextDay);
        }
        return date;
    }

    getUnfinishedTaskDatesThrough(task, throughDate, history, cache) {
        const starts = this.getTaskScheduleSegments(task).map(s => s.fromDate > s.startDate ? s.fromDate : s.startDate);
        const first = starts.sort()[0];
        if (!first || first > throughDate) return [];
        return this.getTaskScheduledDatesBetween(task, first, throughDate)
            .filter(date => !this.isScheduledTaskOccurrenceDone(task, date, history, cache));
    }

    getCalendarOverdueGroups(cache = this._calendarRenderCache) {
        const yesterday = new Date(this.parseTaskScheduleDate(this.getLocalDateString()) - 86400000).toISOString().slice(0, 10);
        const machines = new Map(store.getMachines().map(machine => [String(machine.id), machine]));
        const groups = [];
        for (const task of this.getVisibleCalendarTasks(machines)) {
            const machine = machines.get(String(task.machineId));
            if (this.calLineFilter && this.calLineFilter !== 'all' && !this.matchesCalendarLineFilter(task, machine)) continue;
            const dates = this.getUnfinishedTaskDatesThrough(task, yesterday, store.activeData.history, cache);
            if (dates.length) groups.push({ task, machine, dates });
        }
        return groups.sort((a, b) => a.dates[0].localeCompare(b.dates[0]));
    }

    updateTelop() {
        const text = document.getElementById('cal-telop-text');
        const button = document.getElementById('cal-telop-container');
        if (!text || !button) return;
        const groups = this.getCalendarOverdueGroups();
        const count = groups.reduce((sum, group) => sum + group.dates.length, 0);
        button.disabled = count === 0;
        if (count) {
            const { machine, task, dates } = groups[0];
            const first = [dates[0].replaceAll('-', '/'), machine?.model || machine?.name, task.content].filter(Boolean).join(' ');
            button.classList.remove('all-clear');
            button.title = '昨日までの未完了を表示（全期間）\n' + first;
            text.innerHTML = '<strong>期限切れ ' + count + '件</strong><span class="calendar-status-preview">'
                + this.escapeHtml(first) + '</span><i class="fa-solid fa-chevron-right" aria-hidden="true"></i>';
            button.onclick = () => this.openCalendarOverdueList();
        } else {
            button.classList.add('all-clear');
            button.title = '昨日までの未完了はありません';
            text.innerHTML = '<i class="fa-solid fa-circle-check" aria-hidden="true"></i> 期限切れなし'
                + '<span class="sr-only">未完了の定期メンテナンスはありません</span>';
            button.onclick = null;
        }
    }

    openCalendarOverdueList() {
        const groups = this.getCalendarOverdueGroups(this.buildCalendarRenderCache());
        const rows = groups.flatMap(group => group.dates.map(date => ({ date, task: group.task, machine: group.machine })));
        if (!rows.length) {
            this.renderCalendar();
            return;
        }
        rows.sort((a, b) => a.date.localeCompare(b.date));
        const line = this.calLineFilter === 'all' ? '全ライン' : this.getLineLabel(this.calLineFilter);
        this.openModal('calendar-overdue', '期限切れ ' + rows.length + '件', () => {
            const body = document.getElementById('modal-content');
            const scope = document.createElement('p');
            scope.className = 'calendar-overdue-scope';
            scope.textContent = line + '　昨日までの未完了（単発・定期）';
            const list = document.createElement('div');
            list.className = 'calendar-overdue-list';
            const more = document.createElement('button');
            more.type = 'button';
            more.className = 'secondary-btn calendar-overdue-more';
            body.append(scope, list, more);
            let offset = 0;
            const appendPage = () => {
                const end = Math.min(offset + 30, rows.length);
                for (; offset < end; offset++) {
                    const { task, machine, date } = rows[offset];
                    const item = document.createElement('div');
                    item.className = 'calendar-overdue-row';
                    const openDate = document.createElement('button');
                    openDate.type = 'button';
                    openDate.textContent = date.replaceAll('-', '/');
                    openDate.title = 'カレンダーでこの日を表示';
                    openDate.onclick = () => {
                        this.closeModal();
                        this.focusCalendarDate(new Date(date + 'T12:00:00'));
                    };
                    const taskLine = String(task.lineNo ?? '').trim() || machine?.lineNo;
                    const description = document.createElement('div');
                    const equipment = document.createElement('small');
                    equipment.textContent = [this.getLineLabel(taskLine), machine?.name, machine?.model].filter(Boolean).join(' ／ ');
                    description.append(equipment, task.content || 'メンテナンス');
                    const finish = document.createElement('button');
                    finish.className = 'secondary-btn';
                    finish.type = 'button';
                    finish.textContent = '完了報告';
                    finish.onclick = () => {
                        this.closeModal();
                        this.openCompletionForm(task.id, date, '', task.machineId);
                    };
                    item.append(openDate, description, finish);
                    list.appendChild(item);
                }
                more.hidden = offset === rows.length;
                more.textContent = 'さらに表示（残り' + (rows.length - offset) + '件）';
            };
            more.onclick = appendPage;
            appendPage();
            document.getElementById('modal-save-btn').classList.add('hidden');
            document.querySelector('#modal-container .modal-footer .secondary-btn').textContent = '閉じる';
        });
    }

    getHistoryForDate(dateStr) {
        const cache = this._calendarRenderCache;
        const history = cache?.historyByDate ? (cache.historyByDate.get(dateStr) || []) : (store.activeData.history || []).filter(h => h.date === dateStr);
        return history.filter(h => !h.isManualGuide);
    }

    isCalendarTaskVisible(task, machine = store.getMachines(true).find(m => String(m.id) === String(task.machineId))) {
        return !!machine && !machine.deleted && !task.scheduleCancelled && !store.isMaintenanceTaskArchived(task.id, task)
            && (!task.deleted || (parseInt(task.periodDays, 10) || 0) <= 0);
    }

    *getVisibleCalendarTasks(machines = new Map(store.getMachines().map(m => [String(m.id), m]))) {
        for (const task of store.activeData.tasks || []) {
            if (this.isCalendarTaskVisible(task, machines.get(String(task.machineId)) || null)) yield task;
        }
    }

    getScheduledTasksForDate(dateStr, cache = this._calendarRenderCache) {
        if (cache?.scheduledByDate?.has(dateStr)) return cache.scheduledByDate.get(dateStr);
        const scheduled = [];
        for (const t of this.getVisibleCalendarTasks()) {
            if (this.isScheduledTaskOccurrenceDate(t, dateStr) && !this.isScheduledTaskOccurrenceDone(t, dateStr, undefined, cache)) scheduled.push(t);
        }
        if (cache?.scheduledByDate) cache.scheduledByDate.set(dateStr, scheduled);
        return scheduled;
    }

    isCalendarSuddenResponseHistory(h) {
        return this.isTroubleHistoryForDetail(h);
    }

    updateCalendarStats() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        const lastDate = new Date(year, month + 1, 0).getDate();

        let totalRemaining = 0;
        let dokateiCount = 0;
        let dokateiTime = 0;
        let scheduledDoneCount = 0;
        let suddenCount = 0;
        const indexedHistory = this._calendarRenderCache?.historyByDate;
        const line = this.calLineFilter || 'all';
        const matchesLine = item => line === 'all' || this.matchesCalendarLineFilter(item);
        const summaryPeriod = document.getElementById('calendar-summary-period');
        if (summaryPeriod) {
            const label = line === 'all' ? '全ライン' : this.getLineLabel(line);
            summaryPeriod.textContent = year + '年' + (month + 1) + '月・' + label;
            summaryPeriod.title = summaryPeriod.textContent;
        }

        for (let d = 1; d <= lastDate; d++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            const history = (indexedHistory ? (indexedHistory.get(dateStr) || []) : (store.activeData.history || []).filter(h => h.date === dateStr)).filter(h => !h.isManualGuide && matchesLine(h));
            scheduledDoneCount += history.filter(h => this.isPlannedHistory(h)).length;
            suddenCount += history.filter(h => this.isCalendarSuddenResponseHistory(h)).length;
            const scheduled = this.getScheduledTasksForDate(dateStr);
            totalRemaining += line === 'all' ? scheduled.length : scheduled.filter(matchesLine).length;
            const dokas = history.filter(h => this.getHistoryTypeKey(h) === 'dokatei');
            dokateiCount += dokas.length;
            dokateiTime += dokas.reduce((sum, h) => sum + (this.getRecordWorkMinutes(h)), 0);
        }

        document.getElementById('cal-stat-remaining').textContent = totalRemaining;
        document.getElementById('cal-stat-done').textContent = scheduledDoneCount;
        document.getElementById('cal-stat-sudden-count').textContent = suddenCount;
        document.getElementById('cal-stat-dokatei-count').textContent = dokateiCount;
        document.getElementById('cal-stat-dokatei-time').textContent = dokateiTime;
    }

    // Helper to highlight text based on a search query, case and width insensitive
    highlightText(text, query) {
        if (!text || !query) return text || '';
        const terms = MaintenanceStore.toHalfWidthLower(query).split(/\s+/).filter(t => t);
        if (terms.length === 0) return text;

        // Create a matching string without trimming to preserve character indices
        const norm = text.replace(/[！-～]/g, s => String.fromCharCode(s.charCodeAt(0) - 0xFEE0)).toLowerCase();
        
        let matches = [];
        terms.forEach(term => {
            const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const regex = new RegExp(escaped, 'gi');
            let m;
            while ((m = regex.exec(norm)) !== null) {
                matches.push({ start: m.index, end: m.index + m[0].length });
            }
        });

        if (matches.length === 0) return text;

        // Sort and merge overlapping match ranges
        matches.sort((a, b) => a.start - b.start);
        const merged = [];
        if (matches.length > 0) {
            let cur = { ...matches[0] };
            for (let i = 1; i < matches.length; i++) {
                if (matches[i].start <= cur.end) {
                    cur.end = Math.max(cur.end, matches[i].end);
                } else {
                    merged.push(cur);
                    cur = { ...matches[i] };
                }
            }
            merged.push(cur);
        }

        let highlighted = '';
        let lastPos = 0;
        merged.forEach(m => {
            highlighted += text.substring(lastPos, m.start);
            highlighted += `<span class="highlight">${text.substring(m.start, m.end)}</span>`;
            lastPos = m.end;
        });
        highlighted += text.substring(lastPos);

        return highlighted;
    }
    }

    for (const name of Object.getOwnPropertyNames(MaintenanceAppCalendarSupportMethods.prototype)) {
        if (name !== 'constructor') {
            MaintenanceApp.prototype[name] = MaintenanceAppCalendarSupportMethods.prototype[name];
        }
    }
})();
