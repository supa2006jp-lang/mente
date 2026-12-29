(function () {
    if (typeof MaintenanceApp === 'undefined') return;

    const completionSignature = moves => JSON.stringify(moves.map(({ record, from, to }) => [record.id, from, to]));

    class MaintenanceAppCalendarSupportMethods extends MaintenanceApp {
    handleTaskDrop(taskId, sourceDate, targetDate, machineId) {
        if (sourceDate === targetDate || this._calendarMoveSaving) return;
        const task = this.findScheduledTask(taskId, machineId);
        const proposal = this.calendarMoveProposal(task, sourceDate, targetDate);
        if (proposal.error) {
            this.showToast?.(proposal.error, 'warning');
            return;
        }
        if (confirm(proposal.confirmText)) return this.saveCalendarTaskMove(proposal.move);
    }

    calendarMoveProposal(task, sourceDate, targetDate) {
        if (!task || !this.isCalendarTaskVisible(task) || !this.isTaskScheduleOccurrenceDraggable(task, sourceDate)
            || this.isScheduledTaskOccurrenceDone(task, sourceDate, undefined, null)) {
            return { error: '対象の予定が変更されたか、すでに完了しています。カレンダーで確認してください。' };
        }
        const sourceTime = this.parseTaskScheduleDate(sourceDate);
        const targetTime = this.parseTaskScheduleDate(targetDate);
        if (sourceTime === null || targetTime === null || targetDate < '1000-01-01') return { error: '変更先の日付を入力してください。' };
        if (sourceDate === targetDate) return { error: '元の予定日とは別の日付を選んでください。' };
        const completions = this.getCalendarCompletionMoves(task, sourceDate, targetDate);
        if (completions.some(change => this.parseTaskScheduleDate(change.to) === null)) {
            return { error: '変更後の完了記録がカレンダーの表示範囲を超えます。' };
        }
        const conflict = this.getCalendarMoveTargetConflict(task, targetDate, completions, sourceDate);
        if (conflict) return { error: conflict };
        const days = (targetTime - sourceTime) / 86400000;
        const period = parseInt(task.periodDays, 10) || 0;
        const moveText = days > 0 ? days + '日後に移動' : Math.abs(days) + '日前へ移動';
        const question = period <= 0
            ? '単発予定「' + task.content + '」の日付を ' + moveText + ' しますか？'
            : '「' + task.content + '」のこの予定を ' + moveText + ' し、以降の周期を調整しますか？';
        const notes = [];
        if (period > 0) {
            // A forward jump can replace whole cycles even when the destination itself is empty.
            if (days < 0) notes.push('元の予定日より前に設定されていた予定は残ります。');
            const between = Math.floor((days - 1) / period);
            if (between > 0) notes.push('移動先までの間にある' + between + '回分の元の定期予定も組み直します。');
            const step = period * 86400000;
            const nextTime = targetTime + Math.max(1, Math.ceil((sourceTime - targetTime) / step)) * step;
            if (nextTime <= Date.UTC(9999, 11, 31)) {
                notes.push('新しい周期の次回予定は ' + new Date(nextTime).toISOString().slice(0, 10) + ' です。');
            }
        }
        if (this.isScheduledTaskOccurrenceDate(task, targetDate)) {
            notes.push(targetDate + ' には同じ点検の未完了予定があります。移動後はこの日の点検を1回として扱います。');
        }
        const dates = [...new Set(completions.map(change => change.from + ' → ' + change.to))];
        if (dates.length) notes.push('完了済みの' + completions.length + '件を次の予定日に引き継ぎます。実施日は保持されます。\n' + dates.join('\n'));
        const confirmText = [question, sourceDate + ' → ' + targetDate, ...notes].join('\n\n');
        const move = {
            department: store.data.currentDepartmentId, taskId: task.id, machineId: task.machineId, content: task.content, sourceDate, targetDate,
            schedule: JSON.stringify(this.getTaskScheduleSegments(task)), completions: completionSignature(completions)
        };
        return { move, confirmText, notes };
    }

    addCalendarMoveButton(primary, task, sourceDate, moved) {
        if (!this.isTaskScheduleOccurrenceDraggable(task, sourceDate)) return;
        const change = document.createElement('button');
        change.type = 'button';
        change.className = 'secondary-btn calendar-move-date';
        change.textContent = '予定日変更';
        change.onclick = () => this.openCalendarMoveDialog(task, sourceDate, moved);
        primary.after(change);
    }

    openCalendarMoveDialog(task, sourceDate, moved) {
        if (this._calendarMoveSaving || document.getElementById('calendar-move-dialog')) return;
        const department = store.data.currentDepartmentId;
        const schedule = JSON.stringify(this.getTaskScheduleSegments(task));
        const { id, machineId, content } = task;
        const dialog = document.createElement('dialog');
        dialog.id = 'calendar-move-dialog';
        dialog.setAttribute('aria-labelledby', 'calendar-move-title');
        dialog.innerHTML = `
            <form>
                <h3 id="calendar-move-title">メンテの予定日を変更</h3>
                <div class="calendar-move-work"><small></small><strong></strong><span></span></div>
                <label for="calendar-move-target">変更先の日付</label>
                <input id="calendar-move-target" type="date" required min="1000-01-01" max="9999-12-31">
                <div class="calendar-move-presets">
                    <button type="button" data-days="0">今日</button>
                    <button type="button" data-days="1">明日</button>
                    <button type="button" data-days="7">1週間後</button>
                </div>
                <p class="calendar-move-notes" role="status"></p>
                <div class="calendar-move-buttons">
                    <button type="button" class="secondary-btn">戻る</button>
                    <button type="submit" class="primary-btn">変更を確認</button>
                </div>
            </form>`;
        const form = dialog.querySelector('form');
        const input = form.querySelector('input');
        const status = form.querySelector('[role="status"]');
        const back = form.querySelector('.secondary-btn');
        const save = form.querySelector('.primary-btn');
        const period = parseInt(task.periodDays, 10) || 0;
        form.querySelector('small').textContent = this.calendarEquipmentLabel(task);
        form.querySelector('strong').textContent = content || 'メンテナンス';
        form.querySelector('.calendar-move-work span').textContent = this.calendarDayLabel(sourceDate)
            + (period > 0 ? '・' + period + '日周期' : '・単発');
        input.value = sourceDate;
        let busy = false;
        const preview = () => {
            const latest = this.findScheduledTask(id, machineId);
            const stale = department !== store.data.currentDepartmentId || !latest || latest.content !== content
                || JSON.stringify(this.getTaskScheduleSegments(latest)) !== schedule;
            const plan = stale ? { error: '対象の予定が変更されました。カレンダーから選び直してください。' }
                : this.calendarMoveProposal(latest, sourceDate, input.value);
            const summary = period > 0 ? 'この回以降も' + period + '日周期で変更します。' : 'この単発予定を移動します。';
            status.textContent = plan.error || [summary, ...plan.notes].join('\n');
            status.classList.toggle('is-error', !!plan.error && (stale || input.value !== sourceDate));
            save.disabled = !!plan.error;
            return plan;
        };
        input.oninput = preview;
        for (const button of form.querySelectorAll('[data-days]')) {
            const day = () => {
                const date = new Date();
                date.setDate(date.getDate() + Number(button.dataset.days));
                return this.getLocalDateString(date);
            };
            button.title = this.calendarDayLabel(day());
            button.onclick = () => {
                input.value = day();
                preview();
            };
        }
        back.onclick = () => dialog.close();
        dialog.oncancel = event => { if (busy) event.preventDefault(); };
        dialog.onclose = () => dialog.remove();
        form.onsubmit = async event => {
            event.preventDefault();
            if (busy) return;
            const plan = preview();
            if (plan.error || !confirm(plan.confirmText)) return;
            busy = true;
            for (const control of form.elements) control.disabled = true;
            status.textContent = '保存中…';
            const result = await this.saveCalendarTaskMove(plan.move, true);
            busy = false;
            if (result.error) {
                for (const control of form.elements) control.disabled = false;
                status.textContent = result.error;
                status.classList.add('is-error');
                save.focus();
                return;
            }
            dialog.close();
            dialog.remove();
            if (department === store.data.currentDepartmentId && this.currentView === 'calendar') {
                moved(plan.move.targetDate, '予定日を ' + plan.move.targetDate.replaceAll('-', '/') + ' に変更しました。');
            }
        };
        document.body.append(dialog);
        preview();
        dialog.showModal();
        input.focus();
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

    async saveCalendarTaskMove(move, inDialog = false) {
        if (!move || this._calendarMoveSaving || move.department !== store.data.currentDepartmentId) {
            return { error: '保存中の処理と選択中の部署を確認してください。' };
        }
        const { taskId, sourceDate, targetDate } = move;
        this._calendarMoveSaving = true;
        this.renderCalendarMoveFeedback();
        try {
            await store.runAtomicSaveBatch(() => {
                const task = this.findScheduledTask(taskId, move.machineId);
                const completions = task ? this.getCalendarCompletionMoves(task, sourceDate, targetDate) : [];
                const changed = move.department !== store.data.currentDepartmentId || !task || !this.isCalendarTaskVisible(task)
                    || task.content !== move.content || !this.isTaskScheduleOccurrenceDraggable(task, sourceDate)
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
            return { saved: true };
        } catch (error) {
            if (inDialog) {
                return { error: error.code === 'SCHEDULE_CHANGED' ? error.message : '保存できませんでした。元の予定は変わっていません。もう一度お試しください。' };
            }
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

    getCalendarOverdueDeliveries(deliveries = this.indexCalendarDeliveries()) {
        const late = [];
        for (const entries of deliveries.values()) {
            for (const entry of entries) if (entry.overdue) late.push(entry);
        }
        return late.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    }

    getCalendarOverdueTodos(days = this.indexCalendarTodos?.() || new Map()) {
        const late = [];
        for (const entries of days.values()) {
            for (const entry of entries) if (entry.late) late.push(entry);
        }
        return late.sort((a, b) => a.date.localeCompare(b.date));
    }

    updateTelop(deliveries, todoDays) {
        const text = document.getElementById('cal-telop-text');
        const button = document.getElementById('cal-telop-container');
        const arrivals = document.getElementById('cal-overdue-deliveries');
        if (!text || !button) return;
        const groups = this.getCalendarOverdueGroups();
        const tasks = groups.reduce((sum, group) => sum + group.dates.length, 0);
        const todos = this.getCalendarOverdueTodos(todoDays);
        const count = tasks + todos.length;
        const late = arrivals ? this.getCalendarOverdueDeliveries(deliveries) : [];
        const showCount = (control, label, number, first, caption, kind) => {
            control.title = caption + '\n' + first;
            control.setAttribute('aria-label', label + ' ' + number + '件。' + control.title);
            control.querySelector('.telop-text').innerHTML =
                '<strong>' + label + ' <span>' + number + '件</span></strong><span class="calendar-status-preview">'
                + this.escapeHtml(first) + '</span><i class="fa-solid fa-chevron-right" aria-hidden="true"></i>';
            control.onclick = () => this.openCalendarOverdueList(kind);
        };
        button.disabled = count === 0;
        button.hidden = !count && !!late.length;
        if (count) {
            button.classList.remove('all-clear');
            const { machine, task, dates } = groups[0] || {};
            const todo = todos[0];
            const first = todo && (!dates || todo.date < dates[0])
                ? [todo.date.replaceAll('-', '/'), todo.time, 'ToDo', todo.title].filter(Boolean).join(' ')
                : [dates[0].replaceAll('-', '/'), machine?.model || machine?.name, task.content].filter(Boolean).join(' ');
            const caption = todos.length ? `メンテ ${tasks}件・ToDo ${todos.length}件（全期間）` : '昨日までの未完了を表示（全期間）';
            const kind = !todos.length ? 'plan' : !tasks ? 'todo' : late.length ? 'due' : 'all';
            showCount(button, '期限切れ', count, first, caption, kind);
        } else {
            button.title = this.calendarShowTodos === false ? 'メンテの期限切れはありません（ToDo非表示）' : 'メンテ・ToDoの期限切れはありません';
            button.classList.add('all-clear');
            button.removeAttribute?.('aria-label');
            text.innerHTML = '<i class="fa-solid fa-circle-check" aria-hidden="true"></i> '
                + (this.calendarShowTodos === false ? 'メンテ期限切れなし' : '期限切れなし')
                + '<span class="sr-only">未完了の定期メンテナンスはありません</span>';
            button.onclick = null;
        }
        if (!arrivals) return;
        arrivals.hidden = !late.length;
        if (late.length) {
            const { order, dueDate, remaining } = late[0];
            const first = [dueDate.replaceAll('-', '/'), order.name, order.model, '未入荷 ' + remaining + (order.unit || '個')].filter(Boolean).join(' ');
            showCount(arrivals, '納期超過', late.length, first, '昨日までの未入荷を予定日別に表示（全期間・部署共通）', 'delivery');
        } else {
            arrivals.querySelector('.telop-text').replaceChildren();
            arrivals.removeAttribute('aria-label');
            arrivals.title = '';
            arrivals.onclick = null;
        }
    }

    getCalendarOverdueRows() {
        const rows = [];
        for (const { task, machine, dates } of this.getCalendarOverdueGroups(this.buildCalendarRenderCache())) {
            for (const date of dates) rows.push({ kind: 'plan', date, task, machine });
        }
        for (const todo of this.getCalendarOverdueTodos()) {
            rows.push({ kind: 'todo', date: todo.date, todo });
        }
        for (const delivery of this.getCalendarOverdueDeliveries()) {
            rows.push({ kind: 'delivery', date: delivery.dueDate, delivery });
        }
        return rows.sort((a, b) => a.date.localeCompare(b.date));
    }

    // Build the same searchable text as the monthly list, once per visible or searched occurrence.
    calendarOverdueEntry(row) {
        if (!row.entry) {
            row.entry = this.calendarAgendaEntries(row.date, row.task ? [row.task] : [],
                row.delivery ? [row.delivery] : [], [], '', () => row.machine, undefined, row.todo ? [row.todo] : [])[0];
        }
        return row.entry;
    }

    calendarOverdueCard(row, today, words, department, finish, afterChange) {
        const { date, task, delivery } = row;
        const item = document.createElement('article');
        item.className = 'calendar-overdue-row';
        item.dataset.kind = row.kind;
        const openDate = document.createElement('button');
        openDate.type = 'button';
        openDate.textContent = date.replaceAll('-', '/');
        openDate.title = this.calendarDayLabel(date) + 'をカレンダーで表示';
        const lag = document.createElement('span');
        const daysLate = (today - this.parseTaskScheduleDate(date)) / 86400000;
        lag.textContent = row.todo && daysLate === 0 ? '本日・時刻超過' : daysLate + '日超過';
        openDate.append(lag);
        openDate.setAttribute('aria-label', openDate.title + '、' + lag.textContent);
        openDate.onclick = () => {
            this.closeModal();
            this.focusCalendarDate(new Date(date + 'T12:00:00'));
        };
        const description = document.createElement('div');
        description.className = 'calendar-overdue-description';
        const entry = this.calendarOverdueEntry(row);
        const label = document.createElement('span');
        label.className = 'calendar-label ' + row.kind;
        label.textContent = entry.tag;
        const name = document.createElement('strong');
        const info = document.createElement('small');
        info.textContent = entry.info;
        description.append(label, name, info);
        item.append(openDate, description);
        if (row.todo) {
            name.textContent = entry.name;
            const open = document.createElement('button');
            open.className = 'secondary-btn';
            open.type = 'button';
            open.textContent = 'ToDoを開く';
            open.onclick = () => finish(item, row);
            item.append(open);
        } else if (task) {
            name.textContent = entry.name;
            label.after(info);
            const report = document.createElement('button');
            report.className = 'secondary-btn';
            report.type = 'button';
            report.textContent = '完了報告';
            report.onclick = () => finish(item, row);
            const actions = document.createElement('span');
            actions.className = 'calendar-task-actions';
            actions.append(report);
            item.append(actions);
            this.addCalendarMoveButton(report, task, date, (_, notice) => afterChange(item, notice));
        } else {
            const { order, remaining } = delivery;
            name.textContent = [order.name || '部品名未設定', order.model && '[' + order.model + ']'].filter(Boolean).join(' ');
            const quantity = document.createElement('b');
            quantity.textContent = '未入荷 ' + remaining + (order.unit || '個');
            info.before(quantity);
            this.appendCalendarDeliveryActions(item, order, date, department, notice => afterChange(item, notice));
        }
        if (words.length) this.markCalendarMatch(description, words);
        return item;
    }

    calendarPartPreparation(dates, today = this.getLocalDateString()) {
        const days = [...new Set(dates.filter(date => date >= today))].sort();
        const cache = this._calendarRenderCache || this.buildCalendarRenderCache();
        // A month grid may already be indexed. Fill any adjacent days just once.
        const missing = days.filter(day => !cache.scheduledByDate.has(day));
        if (missing.length) {
            for (const day of missing) cache.scheduledByDate.set(day, []);
            const wanted = new Set(missing);
            for (const task of this.getVisibleCalendarTasks()) {
                for (const day of this.getTaskScheduledDatesBetween(task, missing[0], missing.at(-1))) {
                    if (wanted.has(day) && !this.isScheduledTaskOccurrenceDone(task,day,undefined,cache)) {
                        cache.scheduledByDate.get(day).push(task);
                    }
                }
            }
        }
        const machines = new Map(store.getMachines().map(machine => [String(machine.id), machine]));
        const key = (machine, id) => JSON.stringify([String(machine), String(id)]);
        const scheduled = [], needed = new Set();
        for (const date of days) {
            for (const task of this.getScheduledTasksForDate(date, cache)) {
                const machine = machines.get(String(task.machineId));
                if (!this.matchesCalendarLineFilter(task, machine) || this.getScheduledTaskOccurrencePeriodDays(task, date) <= 0) continue;
                const id = key(task.machineId, task.id);
                needed.add(id);
                scheduled.push({ id, machine, task, date });
            }
        }
        if (!scheduled.length) return { days, parts: [] };
        // Use the latest completed occurrence, including a completion explicitly made without parts.
        // Do not copy an older exchange across a change in the task or its equipment.
        const latest = new Map(), owners = this.getScheduledTaskOwners();
        for (const record of store.activeData.history || []) {
            if (!record || record.isSudden || record.isManualGuide || record.taskId == null || record.taskId === ''
                || !record.date || record.date > today) continue;
            const id = key(this.getHistoryMachineId(record, owners), record.taskId);
            if (!needed.has(id) || !MaintenanceStore.validOrderDay(record.date)) continue;
            const last = latest.get(id);
            if (!last || record.date > last.date || (record.date === last.date && String(record.createdAt || '') > String(last.createdAt || ''))) latest.set(id, record);
        }
        const byPart = new Map(), identities = new Map();
        const index = MaintenanceStore.indexPartCards(store.activeData.partsMaster || []), retired = store.getRetiredPartFilter();
        for (const { id, machine, task, date } of scheduled) {
            const previous = latest.get(id);
            if (!Array.isArray(previous?.replacedParts)) continue;
            for (const source of previous.replacedParts) {
                if (!source?.name) continue;
                const part = this.getHistoryPartUsage(source);
                if (!part.count) continue;
                const { master, name, model } = this.getPartUsageIdentity(source, identities, index);
                const condition = MaintenanceStore.stockConditionOf(source);
                const factor = master && MaintenanceStore.partUnitFactor(part.unit, master.unit || '個');
                const unit = factor ? master.unit || '個' : part.unit || '個';
                const available = factor && ['unused','used'].includes(condition) && !retired(name, model)
                    && !index.duplicates.has(index.key(name, model)) ? MaintenanceStore.partStockBalance(master, condition) : null;
                const partId = JSON.stringify([name, model, condition, unit, available == null]);
                if (!byPart.has(partId)) byPart.set(partId, {
                    name, model, unit, condition, available, shelf: master?.shelf || '', required: 0, uses: [], shortOn: ''
                });
                const row = byPart.get(partId);
                const count = MaintenanceStore.scalePartMeasurement(part.count, factor || 1);
                row.required = MaintenanceStore.addStockQuantities(row.required, count);
                row.uses.push({ date, count, equipment: this.calendarEquipmentLabel(task, machine), task: task.content, previous: previous.date });
                if (!row.shortOn && row.available != null && row.required > row.available) row.shortOn = date;
            }
        }
        const parts = [...byPart.values()];
        for (const part of parts) part.shortage = part.shortOn ? MaintenanceStore.addStockQuantities(part.required, -part.available) : 0;
        parts.sort((a, b) => Number(!a.shortOn) - Number(!b.shortOn) || a.shortOn.localeCompare(b.shortOn)
            || Number(a.available != null) - Number(b.available != null));
        return { days, parts };
    }

    calendarPreparationForView(dates) {
        const today = this.getLocalDateString();
        if (!dates.length || dates.at(-1) < today) return { days:[], parts:[] };
        if ((this.calendarSpan || 'month') !== 'month') return this.calendarPartPreparation(dates,today);
        // Compare the same stock across each month boundary. Never show parts
        // used exclusively outside the selected month, nor reserve any stock.
        const first = this.parseTaskScheduleDate(dates[0]), last = this.parseTaskScheduleDate(dates.at(-1));
        const window = [...dates];
        for (let i = 1; i <= 7; i++) {
            for (const t of [first - 86400000*i,last + 86400000*i]) {
                const stamp = new Date(t).toISOString().split('T')[0];
                if (stamp.length === 10 && stamp >= '1000-01-01') window.push(stamp);
            }
        }
        const { days, parts } = this.calendarPartPreparation(window, today);
        const month = dates[0].slice(0,7);
        return { days, month, parts:parts.filter(r => r.uses.some(use => use.date.startsWith(month))) };
    }

    renderCalendarPreparation(dates) {
        const button = document.getElementById('cal-preparation');
        if (!button) return;
        const { parts, month } = this.calendarPreparationForView(dates);
        const short = parts.filter(row => row.shortOn).length;
        const missing = parts.filter(row => row.available == null).length;
        button.hidden = !parts.length;
        button.classList.toggle('is-short', !!(short || missing));
        button.textContent = '部品準備 ' + (short ? '不足 ' + short : missing ? '要確認 ' + missing : parts.length) + '件';
        button.title = (month ? '表示月と前後7日間の同じ部品' : '表示期間の定期メンテ') + '（本日以降）　不足 ' + short + '件 ／ 在庫要確認 ' + missing + '件';
        button.onclick = () => this.openCalendarPreparation();
    }

    openCalendarPreparation() {
        const list = this.openCalendarCheckList('calendar-preparation', '定期メンテの部品準備');
        const body = list.parentElement;
        const department = store.data.currentDepartmentId;
        const render = () => {
            if (!list.isConnected || body.closest('#modal-overlay.hidden') || department !== store.data.currentDepartmentId) return;
            const { days, parts, month } = this.calendarPreparationForView(this.calendarSpanRange().days.map(date => this.getLocalDateString(date)));
            list.replaceChildren();
            const add = (parent, tag, text) => {
                const node = document.createElement(tag);
                node.textContent = text;
                parent.append(node);
                return node;
            };
            if (!parts.length) return add(list, 'p', '対象の予定に前回の部品交換記録はありません。');
            const heading = add(list, 'strong', this.calendarLineCaption() + '　未完了分 ');
            add(heading, 'span', days.length === 1 ? days[0] : days[0] + ' ～ ' + days.at(-1));
            if (month) add(list,'p','表示月に使う部品は、月の前後7日間に予定している分も合算します（本日以降）。');
            add(list, 'p', '前回使った数量で見積もり、同じ部品は合算します。入荷待ちを含めず、新品と中古を別々に確認します。在庫数は変わりません。');
            for (const row of parts) {
                const item = add(list, 'article', '');
                const unknown = row.available == null;
                item.dataset.kind = row.shortage || unknown ? 'short' : 'ready';
                const info = add(item, 'div', '');
                const quality = { used:'中古', unused:'新品' }[row.condition] || '区分不明';
                add(info, 'strong', [row.name, row.model, quality, row.shelf && '棚 ' + row.shelf].filter(Boolean).join('　'));
                add(info, 'small', '必要 ' + row.required + row.unit + ' ／ 現在庫 ' + (unknown ? '要確認（部品・単位を確認）' : row.available + row.unit));
                if (month) {
                    const extra = row.uses.filter(u => !u.date.startsWith(month));
                    if (extra.length) {
                        const days = [...new Set(extra.map(u => u.date))].sort();
                        const when = days.length <= 2 ? days.join('、') : days[0] + '〜' + days.at(-1) + ' のうち' + days.length + '日';
                        const qty = extra.reduce((n,u) => MaintenanceStore.addStockQuantities(n,u.count),0);
                        add(info,'small','うち前後の月 ' + qty + row.unit + '（' + when + '）').className = 'cal-adjacent-uses';
                    }
                }
                const detail = add(info, 'details', '');
                add(detail, 'summary', '作業と前回の実績 ' + row.uses.length + '件');
                for (const use of row.uses) {
                    const line = add(detail, 'small', use.date + '　' + use.equipment);
                    add(line, 'span', [use.task, use.count + row.unit, '前回 ' + use.previous].join('　'));
                }
                if (row.shortage && !unknown) {
                    const shortage = add(item, 'b', row.shortOn + ' から不足 ／ ');
                    add(shortage, 'span', '合計 ' + row.shortage + row.unit + '不足').className = 'cal-shortage-total';
                } else add(item, 'b', unknown ? '要確認' : '在庫あり');
            }
        };
        body.refreshCalendarDay = render;
        render();
    }

    openCalendarCheckList(type, title) {
        this.openModal(type, title);
        document.getElementById('modal-save-btn').classList.add('hidden');
        document.querySelector('#modal-container .modal-footer .secondary-btn').textContent = '閉じる';
        const body = document.getElementById('modal-content');
        const list = document.createElement('section');
        list.className = 'cal-check-list';
        body.append(list);
        return list;
    }

    calendarUndatedPlans() {
        const machines = new Map(store.getMachines().map(machine => [String(machine.id),machine]));
        const plans = [];
        for (const task of this.getVisibleCalendarTasks(machines)) {
            if (task.startDate || !(Number(task.periodDays) > 0) || task.id == null || task.id === '') continue;
            const machine = machines.get(String(task.machineId));
            if (!this.matchesCalendarLineFilter(task,machine)) continue;
            // Historical, closed segments survive clearing a start date in the machine editor.
            if (this.getTaskScheduleSegments(task).some(s => !s.untilDate)) continue;
            plans.push({ task, machine });
        }
        return plans;
    }

    appendCalendarPlanStart(item, task, title, current, onSaved, pending) {
        const dept = store.data.currentDepartmentId;
        const { id, machineId } = task;
        const key = JSON.stringify([String(machineId),String(id)]);
        const original = JSON.stringify(task);
        const form = document.createElement('form');
        form.className = 'cal-plan-start';
        form.innerHTML = '<label>開始日<input type="date" required min="1000-01-01" max="9999-12-31"></label>'
            + '<button type="submit" class="primary-btn">開始日を設定</button><small role="status"></small>';
        const field = form.querySelector('input'), submit = form.querySelector('button'), status = form.querySelector('small');
        field.setAttribute('aria-label', title + 'の開始日');
        field.value = pending.get(key) || '';
        field.oninput = () => {
            pending.set(key,field.value);
            status.textContent = field.value && field.value < this.getLocalDateString()
                ? '過去の日を選ぶと、未完了の予定が期限切れになります。' : '';
        };
        item.append(form);
        const active = () => current() && form.isConnected && !form.closest('#modal-overlay.hidden') && dept === store.data.currentDepartmentId;
        form.onsubmit = async event => {
            event.preventDefault();
            if (submit.disabled || !active()) return;
            const start = field.value;
            if (this.parseTaskScheduleDate(start) == null || !field.checkValidity()) {
                field.focus(); field.reportValidity(); return;
            }
            field.disabled = submit.disabled = true;
            status.textContent = '保存中…';
            let stale = false;
            try {
                await store.runAtomicSaveBatch(() => {
                    const matches = (store.activeData.tasks || []).filter(t => String(t.id) === String(id) && String(t.machineId) === String(machineId));
                    const found = matches[0];
                    if (!active() || matches.length !== 1 || JSON.stringify(found) !== original
                        || !this.calendarUndatedPlans().some(row => row.task === found)) {
                        stale = true;
                        throw new Error('予定が変更されているか、同じ機械に同じIDの予定があります。');
                    }
                    this.updateTaskScheduleFromEditor(found, start, found.periodDays);
                    if (found.startDate !== start) throw new Error('開始日を反映できませんでした。');
                });
            } catch {
                if (active()) {
                    field.disabled = submit.disabled = false;
                    status.textContent = stale ? '予定を特定できません。機械台帳で最新の内容を確認してください。'
                        : '開始日を保存できませんでした。もう一度お試しください。';
                    field.focus();
                }
                return;
            }
            pending.delete(key);
            if (current()) this.renderCalendar();
            if (active()) {
                onSaved();
                this.showToast?.(title + 'の開始日を ' + start + ' に設定しました。');
            }
        };
    }

    openCalendarUndated(previous = {}) {
        const department = store.data.currentDepartmentId;
        const current = () => this.currentView === 'calendar' && department === store.data.currentDepartmentId;
        const list = this.openCalendarCheckList('calendar-undated', '日付未定の定期メンテ・入荷・ToDo');
        const pending = previous.pending || new Map();
        const body = list.parentElement;
        const tools = document.createElement('div');
        tools.className = 'calendar-agenda-tools';
        tools.innerHTML = `<div class="calendar-agenda-search">
            <input type="search" aria-label="日付未定を検索" placeholder="機械・作業・部品・仕入先・注文番号・ToDo・担当者">
            <button type="button" class="calendar-agenda-reset">条件クリア</button></div>
            <div class="calendar-agenda-scope"><span></span><strong role="status"></strong></div>`;
        body.prepend(tools);
        const input = tools.querySelector('input');
        input.value = previous.query || '';
        const more = document.createElement('button');
        more.type = 'button';
        more.className = 'secondary-btn calendar-overdue-more';
        body.append(more);
        const saved = index => ({ query: input.value, scroll: body.scrollTop, index, limit:list.children.length, pending });
        const render = (state = {}) => {
            if (!current() || !list.isConnected || body.closest('#modal-overlay.hidden')) return;
            const deliveries = [], todos = [];
            this.indexCalendarDeliveries('', deliveries);
            this.indexCalendarTodos('', todos);
            const words = this.calendarAgendaWords(input.value);
            const test = text => {
                const normalized = text.normalize('NFKC').toLowerCase();
                return words.every(word => normalized.includes(word));
            };
            const plans = this.calendarUndatedPlans();
            tools.querySelector('span').textContent = this.calendarLineCaption() + '　定期メンテ ' + plans.length
                + '件 ／ 部署内　入荷予定日未定 ' + deliveries.length + '件 ／ '
                + (this.calendarShowTodos === false ? 'ToDo非表示中' : '期限なしToDo ' + todos.length + '件');
            list.replaceChildren();
            let count = 0;
            const limit = Math.max(30, state.limit || 0);
            const add = (kind, title, info) => {
                const item = document.createElement('article');
                item.dataset.kind = kind;
                const text = document.createElement('div');
                const name = document.createElement('strong');
                name.textContent = title;
                const detail = document.createElement('small');
                detail.textContent = info;
                text.append(name, detail);
                item.append(text);
                list.append(item);
                return item;
            };
            for (const { task, machine } of plans) {
                const title = '定期メンテ　' + (task.content || '点検');
                const info = [this.calendarEquipmentLabel(task,machine),task.periodDays + '日周期',
                    this.splitWorkerText(task.workers).join('、')].filter(Boolean).join(' ／ ');
                if (!test(title + ' ' + info)) continue;
                const index = count++;
                if (index >= limit) continue;
                const item = add('plan',title,info);
                this.appendCalendarPlanStart(item,task,title,current,() => render(saved(index)),pending);
            }
            for (const { order, remaining } of deliveries) {
                const title = '入荷　' + [order.name || '部品名未設定', order.model, remaining + (order.unit || '個')].filter(Boolean).join('　');
                const info = [order.supplier, order.orderedBy, '発注 ' + order.date, '#' + order.id,
                    order.systemOrderNumber && 'システム発注番号 ' + order.systemOrderNumber].filter(Boolean).join(' ／ ');
                if (!test(title + ' ' + info)) continue;
                const index = count++;
                if (index >= limit) continue;
                const item = add('delivery', title, info);
                this.appendCalendarDeliveryActions(item, order, '', department, notice => {
                    render(saved(index));
                    this.showToast(notice);
                });
            }
            for (const entry of todos) {
                if (!test(entry.title + ' ' + entry.info)) continue;
                const index = count++;
                if (index >= limit) continue;
                const item = add('todo', 'ToDo　' + entry.title, entry.info);
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'secondary-btn';
                button.textContent = '期限を設定';
                button.onclick = () => {
                    const resume = saved(index);
                    if (current()) this.openCalendarTodo(entry, () => { if (current()) this.openCalendarUndated(resume); });
                };
                item.append(button);
            }
            more.hidden = count <= limit;
            more.textContent = 'さらに表示（残り' + Math.max(0,count - limit) + '件）';
            more.onclick = () => {
                render({ limit: limit + 30 });
                list.children[limit]?.querySelector('.cal-plan-start input, button:last-child')?.focus();
            };
            tools.querySelector('[role=status]').textContent = '該当 ' + count + '件';
            if (!count) list.textContent = words.length ? '条件に合う項目がありません。' : '日付未定の項目はありません。';
            if (state.index != null) {
                body.scrollTop = state.scroll;
                (list.children[Math.min(count - 1, state.index)]?.querySelector('.cal-plan-start input, button:last-child') || input).focus({ preventScroll:true });
            }
        };
        tools.querySelector('button').onclick = () => { input.value = ''; render(); input.focus(); };
        this.bindCalendarListSearch(input, () => render(), () => list.querySelector('.cal-plan-start input, button:last-child')?.focus());
        body.refreshCalendarDay = () => render({limit:list.children.length});
        render(previous);
    }

    openCalendarOverdueList(kind = 'plan', previous = null) {
        const department = store.data.currentDepartmentId;
        const line = this.calLineFilter;
        const current = () => this.currentView === 'calendar' && department === store.data.currentDepartmentId && line === this.calLineFilter;
        const labels = { all: 'すべて', plan: 'メンテ', delivery: '入荷' };
        if (this.calendarShowTodos !== false) labels.todo = 'ToDo';
        let rows = this.getCalendarOverdueRows();
        let newest = previous?.newest || false;
        this.openModal('calendar-overdue', '期限切れ・納期超過');
        const body = document.getElementById('modal-content');
        const tools = document.createElement('div');
        tools.className = 'calendar-agenda-tools calendar-overdue-tools';
        tools.innerHTML = `
            <div class="calendar-agenda-search">
                <input type="search" placeholder="設備・部品・ToDo・担当者・注文番号など" aria-label="期限切れ・納期超過を検索">
                <button type="button" class="calendar-agenda-reset">条件クリア</button>
            </div>
            <div class="calendar-agenda-kinds" role="group" aria-label="表示する種類と並び順">
                ${Object.entries(labels).map(([key, label]) =>
                    `<button type="button" data-kind="${key}">${label} <b></b></button>`).join('')}
                <button type="button" class="calendar-overdue-sort" title="予定日の並び順を切り替え"></button>
            </div>
            <div class="calendar-agenda-scope"><span></span><strong role="status"></strong></div>`;
        body.before(tools);
        const input = tools.querySelector('input');
        input.value = previous?.query || '';
        const reset = tools.querySelector('.calendar-agenda-reset');
        const sort = tools.querySelector('.calendar-overdue-sort');
        const kinds = tools.querySelectorAll('[data-kind]');
        const status = tools.querySelector('[role="status"]');
        tools.querySelector('.calendar-agenda-scope span').textContent = this.calendarLineCaption() + (labels.todo ? '・全期間（入荷・ToDoは部署共通）' : '・昨日までの全期間（入荷は部署共通）');
        const list = document.createElement('div');
        list.className = 'calendar-overdue-list';
        const empty = document.createElement('p');
        empty.className = 'calendar-agenda-empty';
        const more = document.createElement('button');
        more.type = 'button';
        more.className = 'secondary-btn calendar-overdue-more';
        body.append(list, empty, more);

        // An id alone does not distinguish machines, recurring dates or split deliveries.
        const key = row => JSON.stringify([row.kind, row.date, row.task?.machineId, row.task?.id ?? row.delivery?.order.id ?? row.todo?.todo.id]);
        let matches = [];
        let today = this.getLocalDateString();
        const remember = item => {
            const index = item ? Number(item.dataset.index) : -1;
            return { index, key: index >= 0 ? key(matches[index]) : null, scroll: body.scrollTop,
                count: list.children.length, newest, query: input.value };
        };
        const finish = (item, { task, date, todo }) => {
            if (!current()) return;
            const saved = remember(item);
            if (todo) return this.openCalendarTodo(todo, () => {
                if (current()) this.openCalendarOverdueList(kind, saved);
            });
            body.resumeCalendarDay = () => {
                if (current()) this.openCalendarOverdueList(kind, saved);
            };
            this.openCalendarDayEditor(() => this.openCompletionForm(task.id, date, '', task.machineId), '一覧に戻る');
        };
        const afterChange = (item, notice) => {
            if (item.isConnected && current() && !body.closest('#modal-overlay.hidden')) refresh(remember(item));
            this.showToast(notice);
        };
        const render = saved => {
            const words = this.calendarAgendaWords(input.value);
            const test = this.calendarAgendaFilter(input.value);
            const totals = { all: 0, plan: 0, delivery: 0, todo: 0 };
            matches = rows.filter(row => {
                if (words.length && !test(this.calendarOverdueEntry(row), row.date)) return false;
                totals.all++;
                totals[row.kind]++;
                return kind === 'all' || kind === row.kind || (kind === 'due' && row.kind !== 'delivery');
            });
            if (newest) matches.reverse();
            for (const button of kinds) {
                button.querySelector('b').textContent = totals[button.dataset.kind];
                const active = kind === 'due' ? ['plan', 'todo'].includes(button.dataset.kind) : button.dataset.kind === kind;
                button.setAttribute('aria-pressed', String(active));
            }
            sort.textContent = newest ? '新しい順' : '古い順';
            reset.disabled = !input.value && kind === 'all' && !newest;
            status.textContent = '該当 ' + matches.length + '件';
            empty.hidden = matches.length > 0;
            empty.textContent = !rows.length ? '期限切れ・納期超過はありません。'
                : words.length ? '条件に合う項目がありません。'
                : kind === 'todo' ? '期限切れのToDoはありません。'
                : kind === 'due' ? '期限切れのメンテ・ToDoはありません。'
                : kind === 'plan' ? '期限切れのメンテナンスはありません。' : '納期を過ぎた入荷予定はありません。';
            list.replaceChildren();
            const midnight = this.parseTaskScheduleDate(today);
            const append = limit => {
                const page = document.createDocumentFragment();
                const end = Math.min(limit, matches.length);
                for (let i = list.children.length; i < end; i++) {
                    const item = this.calendarOverdueCard(matches[i], midnight, words, department, finish, afterChange);
                    item.dataset.index = i;
                    page.append(item);
                }
                list.append(page);
                more.hidden = end === matches.length;
                more.textContent = 'さらに表示（残り' + (matches.length - end) + '件）';
            };
            more.onclick = () => {
                const start = list.children.length;
                append(start + 30);
                list.children[start]?.querySelector('button').focus();
            };
            let index = saved?.key ? matches.findIndex(row => key(row) === saved.key) : -1;
            if (index < 0 && saved?.index >= 0) index = Math.min(saved.index, matches.length - 1);
            append(Math.max(30, saved?.count || 0, index + 1));
            body.scrollTop = saved?.scroll || 0;
            const target = list.children[index]?.querySelector('button');
            if (target) {
                target.focus({ preventScroll: true });
                target.scrollIntoView({ block: 'nearest', behavior: 'instant' });
            } else if (saved?.key) (reset.disabled ? sort : reset).focus({ preventScroll: true });
        };
        const refresh = saved => {
            today = this.getLocalDateString();
            rows = this.getCalendarOverdueRows();
            render(saved);
        };
        body.refreshCalendarDay = () => {
            if (!current() || !body.isConnected || body.closest('#modal-overlay.hidden')) return;
            const dialog = document.querySelector('dialog[open]');
            if (dialog) {
                dialog.addEventListener('close', body.refreshCalendarDay, { once: true });
                return;
            }
            refresh(remember(document.activeElement.closest('.calendar-overdue-row')));
        };
        for (const button of kinds) button.onclick = () => { kind = button.dataset.kind; render(); };
        sort.onclick = () => { newest = !newest; render(); };
        reset.onclick = () => { input.value = ''; kind = 'all'; newest = false; render(); input.focus(); };
        this.bindCalendarListSearch(input, () => render(), () => list.querySelector('button')?.focus());
        document.getElementById('modal-save-btn').classList.add('hidden');
        document.querySelector('#modal-container .modal-footer .secondary-btn').textContent = '閉じる';
        render(previous);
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

    updateCalendarStats(visibleDates, caption = '') {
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
            summaryPeriod.textContent = (caption || year + '年' + (month + 1) + '月') + '・' + label;
            summaryPeriod.title = summaryPeriod.textContent;
        }

        const dates = visibleDates || Array.from({ length: lastDate }, (_, i) => `${year}-${String(month + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`);
        for (const dateStr of dates) {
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
