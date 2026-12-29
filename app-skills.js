(function () {
    if (typeof MaintenanceApp === 'undefined') return;

    const modelKey = value => MaintenanceStore.toHalfWidthLower(String(value ?? ''));
    const normalizeRating = value => value === '◯' || value === '〇' ? '○' : value === '×' ? '✕' : value;

    const validMark = value => ['', '○', '△', '✕'].includes(normalizeRating(value));
    const ratingOf = (dept, worker, key) => {
        const evaluations = dept.skillEvaluations;
        const values = evaluations && Object.hasOwn(evaluations,worker) && evaluations[worker];
        return values && Object.hasOwn(values,key) ? normalizeRating(values[key] ?? '') : '';
    };
    const gradeText = value => normalizeRating(value) || '未評価';
    const skillScope = () => JSON.stringify([store.DB_NAME, store.data.currentDepartmentId]);
    const itemSpec = item => {
        const norm = v => String(v ?? '').normalize('NFKC').trim().replace(/^[-－]$/, '');
        return [norm(item?.model), norm(item?.lineNo)];
    };
    const specLabel = ([model,line]) => `型式 ${model || '未設定'} ／ ライン ${line || '未設定'}`;
    const displayItem = (items, key) => {
        const item = items[key];
        return item ? [item.machine, item.label].filter(Boolean).join(' ／ ') : String(key).replace('__', ' ／ ');
    };
    const add = (parent, tag, text, cls) => {
        const node = document.createElement(tag);
        if (text != null) node.textContent = text;
        if (cls) node.className = cls;
        parent.append(node);
        return node;
    };
    const actionButton = (parent, text, handler, cls = 'secondary-btn') => {
        const button = add(parent, 'button', text, cls);
        button.type = 'button';
        button.onclick = handler;
        return button;
    };

    class MaintenanceAppSkillMethods extends MaintenanceApp {
    // --- Skill Map ---
    getHistorySkillItem(h, findTask) {
        if (h.isManualGuide) {
            const key = h.errorContent ? `${h.machineId}__${h.errorContent}` : `guide:${h.id}`;
            return { key, content: this.getGuideDisplayTitle(h), machineId: h.machineId };
        }
        const plan = this.isPlannedHistory(h);
        const matchingTask = plan ? findTask(h.taskId, h.machineId) : null;
        const content = plan ? (matchingTask?.content || h.taskContent || '定期メンテナンス') : (h.errorContent || h.notes || '突発対応');
        const machineId = h.machineId == null || h.machineId === '' ? matchingTask?.machineId ?? h.machineId : h.machineId;
        const key = (plan && (matchingTask?.skillKey || h.skillKey)) || `${machineId}__${content}`;
        return { key, content, machineId };
    }

    transferEditedHistorySkill(original, updated, dept = store.activeData) {
        if (original.isManualGuide || updated.isManualGuide || this.isPlannedHistory(original) || this.isPlannedHistory(updated)
            || String(original.machineId) !== String(updated.machineId)) return;
        const findTask = MaintenanceStore.scheduledTaskLookup(dept.tasks);
        const keyOf = h => this.getHistorySkillItem(h, findTask).key;
        const from = keyOf(original), to = keyOf(updated);
        if (from === to) return;
        const hasRating = key => Object.values(dept.skillEvaluations || {}).some(row => row && Object.hasOwn(row, key))
            || dept.skillEvaluationHistory?.some(entry => entry.taskKey === key)
            || dept.archivedTasks?.includes(key) || dept.deletedSkillKeys?.includes(key);
        if (!hasRating(from)) return;
        const shared = key => (dept.history || []).some(h => h !== original && keyOf(h) === key)
            || (dept.tasks || []).some(task => (task.skillKey || `${task.machineId}__${task.content}`) === key);
        // A correction must not merge two independently assessed skills or remove a shared rating.
        if (shared(from) || shared(to) || hasRating(to)) return '評価がほかの作業と重なるため、自動で引き継ぎませんでした。スキルマップを確認してください。';
        MaintenanceStore.moveSkillKeys(dept, new Set([from]), to);
    }

    renderTaskSkillCandidates(row, task, refresh = false) {
        const picks = row.querySelector('.task-skill-picks'), form = row.closest('#machine-form');
        if (!picks || !form) return;
        const machine = form.querySelector('#f-machine-id').value;
        const content = row.querySelector('.t-content').value.trim();
        const field = row.querySelector('.t-workers');
        const valid = () => row.isConnected && form.dataset.departmentId === String(store.data.currentDepartmentId);
        const eligible = valid() && machine && content && Number(row.querySelector('.t-period').value) > 0
            && (!task || (String(task.machineId) === machine && String(task.content || '').trim() === content));
        const key = eligible ? String(task?.skillKey || machine + '__' + content) : '';
        if (!key || store.isTaskArchived(key)) {
            picks.hidden = true;
            picks.open = false;
            picks.querySelector('div').replaceChildren();
            delete picks.dataset.skillKey;
            return;
        }
        const selected = new Set(this.splitWorkerText(field.value));
        const markSelected = () => {
            for (const button of picks.querySelectorAll('button')) {
                button.disabled = selected.has(button.dataset.worker);
                button.textContent = (button.disabled ? '✓ ' : '＋ ') + button.dataset.worker;
            }
        };
        if (!refresh && picks.dataset.skillKey === key) return markSelected();

        const candidates = data => {
            const item = data.allTaskMap[key];
            if (!item || String(item.machineId) !== machine || store.isTaskArchived(key)) return [];
            return data.workers.flatMap(worker => {
                const grade = data.getEffectiveVal(worker, key);
                const experience = data.workerTasks[worker]?.[key];
                // Never promote △ or × to independent work on the basis of a past record.
                if (grade !== '○' && (grade || !experience?.count)) return [];
                return [{ worker, manual:grade === '○', experience }];
            }).sort((a,b) => Number(b.manual) - Number(a.manual) ||
                String(b.experience?.lastDate || '').localeCompare(a.experience?.lastDate || ''));
        };
        const load = () => form.taskSkills = this.getSkillMapData({forSearch:true,checkGuides:true});
        const data = !refresh && form.taskSkills || load();
        const people = candidates(data);
        picks.dataset.skillKey = key;
        const list = picks.querySelector('div');
        list.replaceChildren();
        picks.hidden = !people.length;
        if (!people.length) return;
        picks.ontoggle = () => {
            if (picks.open && valid()) this.renderTaskSkillCandidates(row, task, true);
        };
        const manual = people.filter(person => person.manual).length;
        const guide = data.guideChecks.get(key);
        const notice = guide && !guide.checked ? '　手順改訂・要再確認' : '';
        const heading = picks.querySelector('summary');
        heading.textContent = '担当候補　○ ' + manual + '人 ／ 経験者 ' + (people.length - manual) + '人';
        if (notice) add(heading, 'span', notice);
        for (const person of people) {
            const { worker, experience } = person;
            const line = add(list, 'div', null, 'task-skill-person');
            const button = actionButton(line, worker, () => {
                if (!valid() || button.disabled || !button.isConnected) return;
                const latest = candidates(load()).find(person => person.worker === worker);
                if (!latest || latest.manual !== person.manual || picks.dataset.skillKey !== key
                    || row.querySelector('.t-content').value.trim() !== content) {
                    this.renderTaskSkillCandidates(row, task, true);
                    return this.showToast('作業内容または評価が変更されました。候補を確認してください。', 'warning');
                }
                const names = this.splitWorkerText(field.value);
                if (!names.includes(worker)) field.value = [...names, worker].join(', ');
                field.dispatchEvent(new Event('input',{bubbles:true}));
                field.focus({preventScroll:true});
            });
            button.dataset.worker = worker;
            const label = person.manual ? '○ 単独可能（手入力）' : '自動○ 経験あり（単独可は未評価）';
            const info = add(line, 'small', label);
            if (experience) add(info, 'span', experience.count + '回 ／ 最終 ' + experience.lastDate);
        }
        markSelected();
    }

    // The check belongs to a revision of the work instructions, never to a person's grade.
    skillGuideChecks(items, history = store.activeData.history || [], findTask = MaintenanceStore.scheduledTaskLookup(store.activeData.tasks)) {
        const checks = new Map();
        for (const record of history) {
            const guide = record.guide;
            if (!guide || record.id == null || guide.revisionPending || record.hideFromSkillMap || store.isGuideArchived(record.id)) continue;
            const { key } = this.getHistorySkillItem(record, findTask);
            if (!items[key] || store.isTaskArchived(key)) continue;
            const at = Date.parse(guide.updatedAt);
            if (!Number.isFinite(at)) continue;
            const version = this.getGuideVersionNumber(guide);
            // A new first edition for the same work does not supersede an unrelated revision.
            if (version <= 1 && !guide.revisions?.length) continue;
            const reviewed = record.skillGuideReview;
            const checked = reviewed?.version === version && reviewed.updatedAt === guide.updatedAt;
            const group = checks.get(key) || { rows:[], checked:true, pending:0 };
            group.rows.push({ record, at, version, checked, updatedAt: guide.updatedAt });
            if (!checked) { group.checked = false; group.pending++; }
            checks.set(key, group);
        }
        for (const group of checks.values()) {
            group.rows.sort((a,b) => Number(a.checked)-Number(b.checked) || b.at-a.at);
        }
        return checks;
    }

    openSkillGuideCheck(onlyKey = null) {
        const data = this.getSkillMapData({ forSearch:true, checkGuides:true });
        const scope = skillScope();
        const rows = [...data.guideChecks].flatMap(([key, group]) => group.rows
            .filter(item => onlyKey == null ? !item.checked : key === onlyKey)
            .map(item => [key,item]));
        if (!rows.length) {
            this.refreshSkillMatrix();
            return this.showToast('再確認の対象が変わりました。最新の表示を確認してください。', 'warning');
        }
        this.openModal('skill-guide-check', '改訂した手順書の再確認', () => {
            const content = document.getElementById('modal-content');
            const footer = content.parentElement.querySelector('.modal-footer');
            footer.replaceChildren();
            actionButton(footer, '閉じる', () => this.closeModal());
            add(content, 'p', '手順書ごとに変更内容を確認します。確認済みにしても、個人の○△×や評価履歴は変わりません。', 'skill-review-note');
            const live = () => content.isConnected && scope === skillScope() && !content.closest('#modal-overlay.hidden');
            for (const [key, row] of rows) {
                const { record, checked, updatedAt, version } = row;
                const card = add(content, 'article', null, 'skill-guide-check');
                const item = data.allTaskMap[key];
                const title = this.getGuideDisplayTitle(record);
                add(card,'strong',[item?.machine, title].filter(Boolean).join(' ／ '));
                const work = record.isManualGuide ? record.errorContent : item?.label;
                add(card,'small', [work !== title && work,
                    this.getGuideVersionLabel(record.guide), this.getLocalDateString(new Date(row.at)) + ' 改訂',
                    checked ? '確認済み' : '要再確認'].filter(Boolean).join('　'));
                if (record.guide.changeNote) add(card,'b','変更点　' + record.guide.changeNote);
                const text = add(card,'p',record.guide.text || '本文や写真は手順書で確認してください。');
                text.tabIndex = 0;
                const buttons = add(card,'div');
                actionButton(buttons, '手順書を開く', () => {
                    if (live()) this.openGuideModal(record.id);
                });
                const button = actionButton(buttons, checked ? '要再確認に戻す' : 'この改訂を確認済みにする', async () => {
                    if (!live() || button.disabled) return;
                    button.disabled = true;
                    const ok = await this.saveDepartmentSkillChange(() => {
                        const group = this.getSkillMapData({forSearch:true,checkGuides:true}).guideChecks.get(key);
                        const matches = group?.rows.filter(row => row.record.id === record.id);
                        const current = matches?.length === 1 && matches[0];
                        if (!live() || !current || current.version !== version
                            || current.updatedAt !== updatedAt || current.checked !== checked) {
                            throw new Error('手順書が変更されています。内容を開き直してください。');
                        }
                        if (checked) delete current.record.skillGuideReview;
                        else current.record.skillGuideReview = { version, updatedAt, checkedAt:new Date().toISOString() };
                    });
                    if (!live()) return;
                    if (!ok) { button.disabled = false; return; }
                    card.remove();
                    this.refreshSkillMatrix();
                    if (!content.querySelector('.skill-guide-check')) this.closeModal();
                    this.showToast(checked ? '要再確認に戻しました。' : '改訂内容を確認済みにしました。');
                }, 'primary-btn');
            }
        });
    }

    skillRatingTerms(query) {
        // A mark may touch a person's name. Keep model numbers such as 10×20 intact.
        return MaintenanceStore.normalizePartText(query).replace(/[◯〇]/g, '○')
            .replace(/自動\s+○/g, '自動○').split(/\s+/).filter(Boolean)
            .flatMap(term => {
                const match = /^(自動○|経験あり|単独可能|未評価|[○△✕×])(.+)$|^(.+?)(自動○|経験あり|単独可能|未評価|[○△✕×])$/.exec(term);
                if (!match || term === '自動○') return [term];
                return match[1] ? [match[1], match[2]] : [match[3], match[4]];
            });
    }

    skillSearchWorkers(workers, query) {
        const tokens = this.skillRatingTerms(query);
        const phrase = ' ' + tokens.join(' ') + ' ';
        return workers.filter(name => phrase.includes(' ' + MaintenanceStore.normalizePartText(name).trim().replace(/\s+/g,' ') + ' '));
    }

    skillSearchRows(onlyKey, query = '', source = this.getSkillMapData({forSearch:true})) {
        const { workers, allTaskMap, workerTasks, getEffectiveVal } = source;
        // Match a person's name and grade on the same assessment, before grouping for display.
        const normalize = MaintenanceStore.normalizePartText;
        const words = new Set(this.skillRatingTerms(query));
        const auto = words.has('自動○') || words.has('経験あり');
        const grade = words.has('未評価') ? '未評価' : auto ? '自動○ 経験あり'
            : words.has('○') || words.has('単独可能') ? '○ 単独可能'
            : words.has('△') ? '△' : words.has('✕') || words.has('×') ? '✕' : '';
        const named = new Set(grade ? this.skillSearchWorkers(workers, query) : []);
        const rows = [];
        for (const [key,item] of Object.entries(allTaskMap)) {
            if ((onlyKey != null && onlyKey !== key) || store.isTaskArchived(key)) continue;
            const makeGroups = () => ({ '○ 単独可能':[], '△':[], '✕':[], '自動○ 経験あり':[] });
            const assessed = makeGroups();
            const groups = grade ? makeGroups() : assessed;
            if (grade === '未評価') groups['未評価'] = [];
            let matchedNames = 0;
            for (const worker of workers) {
                const val = getEffectiveVal(worker,key);
                const label = val === '○' ? '○ 単独可能' : val || (workerTasks[worker]?.[key]?.count ? '自動○ 経験あり' : '未評価');
                if (Object.hasOwn(assessed, label)) assessed[label].push(worker);
                if (!grade || (named.size && !named.has(worker))) continue;
                if (grade === label || (grade === '未評価' && !val)) {
                    groups[label].push(worker);
                    if (named.has(worker)) matchedNames++;
                }
            }
            if (matchedNames !== named.size) continue;
            const lines = (values, unrated = false) => Object.entries(values).filter(([,names]) => names.length)
                .map(([label,names]) => (unrated && label === '自動○ 経験あり' ? '未評価・' : '') + label + '　' + names.join('、'));
            const ratings = lines(groups, grade === '未評価');
            if (grade && !ratings.length && (workers.length || grade !== '未評価')) continue;
            if (!ratings.length) ratings.push('未評価');
            const line = item.lineNo ? this.getLineLabel(item.lineNo) : '';
            const model = item.model === '-' ? '' : item.model;
            const fields = { '作業名':item.label, '機械名':item.machine, '型式':model, 'ライン':line, '評価':ratings.join(' ／ ').replaceAll('✕','✕×') };
            const data = { id:key, resultKey:'skill:' + key, title:[item.machine,item.label].filter(Boolean).join(' ／ '),
                sub:[line,model].filter(Boolean).join('　'), ratings };
            // Read status and stale-row checks belong to the full skill, not just the matching people.
            const revisionFields = { ...fields, '評価': lines(assessed).join(' ／ ').replaceAll('✕','✕×') };
            rows.push({fields,data,revisionFields});
        }
        return rows;
    }

    getSkillMapData({ forSearch = false, checkGuides = !forSearch } = {}) {
        const source = store.getHistory({});
        const today = this.getLocalDateString();
        const dateIssues = { future: [], undated: [] };
        const history = source.filter(h => !h.hideFromSkillMap && (h.isManualGuide || h.isFirstTime !== false));
        const machinesById = new Map(store.getMachines(true).map(machine => [String(machine.id), machine]));
        const findTask = MaintenanceStore.scheduledTaskLookup(store.activeData.tasks);
        const deleted = new Set(store.activeData.deletedSkillKeys || []);

        const skillEvals = store.activeData.skillEvaluations || {};
        const ratingsAtRender = { skillEvaluations:skillEvals };

        const workerTasks = Object.create(null);
        const recordsBySkill = new Map();
        const deletedWorkers = new Set(store.activeData.deletedWorkers || []);
        const getEffectiveVal = (worker, taskKey) => {
            if (deletedWorkers.has(worker)) return '';
            return ratingOf(ratingsAtRender, worker, taskKey);
        };
        const pendingRated = new Map();
        const taskCategories = Object.create(null);
        const latestNotesMap = {};
        const taskTypeMap = {}; 
        const firstRespondersMap = {};
        const taskEarliestDateMap = {};

        history.forEach(h => {
            if (h.isManualGuide) return;
            const { key: taskKey, content, machineId } = this.getHistorySkillItem(h, findTask);
            const machine = this.getHistoryMachine(h, machinesById.get(String(machineId)) || null);
            const participants = this.splitWorkerText(h.workers);
            if (deleted.has(taskKey)) return;
            const { day, group } = this.historyDayForTotals(h.date, today);
            if (group !== 'actual') {
                if (participants.length) {
                    dateIssues[group].push(h);
                    pendingRated.set(taskKey, { label: content, machine: machine?.name || '不明', machineId, model: machine?.model || '',
                        lineNo: h.lineNo || machine?.lineNo, category: h.category || 'other', latestNotes: '日付要確認・経験の対象外', color:'var(--text-main)', isManual:false });
                }
                return;
            }
            for (const worker of participants) workerTasks[worker] ??= Object.create(null);
            if (participants.length) {
                if (!recordsBySkill.has(taskKey)) recordsBySkill.set(taskKey, []);
                recordsBySkill.get(taskKey).push(h);
            }
            if (!taskCategories[taskKey]) taskCategories[taskKey] = h.category || 'other';

            let typeColor = '#16a34a';
            if (h.isDokatei) typeColor = '#dc2626';
            else if (this.isPlannedHistory(h)) typeColor = '#1e3a8a';
            if (!taskTypeMap[taskKey] || typeColor !== '#1e3a8a') taskTypeMap[taskKey] = typeColor;

            if (!latestNotesMap[taskKey]) {
                const catLabels = { machine: '機械修理', electric: '電気系', adjust: '調整', parts: '部品交換', clean: '清掃・給油', other: 'その他' };
                const catText = catLabels[h.category] ? `\n[区分: ${catLabels[h.category]}]` : '';
                latestNotesMap[taskKey] = (h.notes || '') + catText;
            }

            participants.forEach(ww => {
                if (!workerTasks[ww][taskKey]) {
                    workerTasks[ww][taskKey] = { label: content, machine: machine?.name || '不明', machineId,
                        model: machine?.model || '', count: 0, lastDate: '', lineNo: h.lineNo || machine?.lineNo };
                }
                const experience = workerTasks[ww][taskKey];
                experience.count++;
                if (!experience.lastDate || day > experience.lastDate) experience.lastDate = day;
                if (!experience.firstDate || day < experience.firstDate) experience.firstDate = day;

                if (!taskEarliestDateMap[taskKey] || day < taskEarliestDateMap[taskKey]) {
                    taskEarliestDateMap[taskKey] = day;
                    firstRespondersMap[taskKey] = new Set([ww]);
                } else if (day === taskEarliestDateMap[taskKey]) {
                    if (firstRespondersMap[taskKey]) firstRespondersMap[taskKey].add(ww);
                }
            });
        });

        const ratedWorkers = Object.keys(skillEvals).filter(worker => Object.values(skillEvals[worker] || {}).some(Boolean));
        const coreMembers = store.getShiftNotebookPresetMemberNames({ coreOnly: true });
        const recordedWorkers = [...Object.keys(workerTasks), ...ratedWorkers].sort();
        const workers = [...new Set([...coreMembers, ...recordedWorkers])].filter(name => !store.isWorkerArchived(name));
        const allTaskMap = Object.create(null);
        Object.values(workerTasks).forEach(tasks => {
            Object.entries(tasks).forEach(([tk, info]) => {
                if (!allTaskMap[tk]) {
                    allTaskMap[tk] = { 
                        label: info.label, 
                        machine: info.machine, 
                        machineId: info.machineId,
                        model: info.model,
                        lineNo: info.lineNo,
                        availableSince: taskEarliestDateMap[tk],
                        latestNotes: latestNotesMap[tk] || '-',
                        color: taskTypeMap[tk] || 'var(--text-main)',
                        category: taskCategories[tk] || 'other',
                        isManual: false
                    };
                }
            });
        });

        for (const h of history) {
            if (!h.isManualGuide || !h.guide || store.isGuideArchived(h.id)) continue;
            const { key, content } = this.getHistorySkillItem(h, findTask);
            if (deleted.has(key) || allTaskMap[key]) continue;
            const machine = this.getHistoryMachine(h, machinesById.get(String(h.machineId)) || null);
            allTaskMap[key] = {
                label: content, guideId: h.id, machineId: h.machineId,
                machine: h.machineId === 'COMMON' ? '全般・共通' : machine?.name || '不明',
                model: machine?.model || '', lineNo: h.lineNo || machine?.lineNo,
                machineCategory: h.machineCategory || machine?.category || '', availableSince: h.date || '',
                latestNotes: h.guide.text || '-', category: h.category || 'other', color: '#7c3aed', isManual: false
            };
        }
        const manualSkills = store.activeData.manualSkills || [];
        manualSkills.forEach(ms => {
            const tk = ms.id;
            const timestamp = /^m_(\d+)$/.exec(tk);
            const created = new Date(ms.createdAt || (timestamp ? Number(timestamp[1]) : NaN));
            const catLabels = { machine: '機械修理', electric: '電気系', adjust: '調整', parts: '部品交換', clean: '清掃・給油', other: 'その他' };
            const catText = catLabels[ms.category] ? `\n[区分: ${catLabels[ms.category]}]` : '';
                allTaskMap[tk] = {
                    label: ms.label,
                    availableSince: Number.isFinite(created.getTime()) ? this.getLocalDateString(created) : '',
                    machine: ms.machine,
                    model: ms.model || '-',
                    machineCategory: ms.machineCategory || '',
                    lineNo: ms.lineNo || null,
                    latestNotes: (ms.notes || '-') + catText,
                    color: '#7c3aed',
                    category: ms.category || 'other',
                    isManual: true
                };
        });

        // A bad work date is not a reason to lose a deliberate assessment.
        for (const [key, item] of pendingRated) {
            if (!allTaskMap[key] && ratedWorkers.some(worker => getEffectiveVal(worker, key))) allTaskMap[key] = item;
        }

        // Global search uses all active skills, regardless of the current matrix filters.
        const guideChecks = checkGuides ? this.skillGuideChecks(allTaskMap, source, findTask) : null;
        if (forSearch) return { workers, allTaskMap, workerTasks, getEffectiveVal, guideChecks };

        let filteredTaskEntries = Object.entries(allTaskMap).filter(([tk, info]) => !store.isTaskArchived(tk));
        
        if (this.skillRiskFilter) {
            filteredTaskEntries = filteredTaskEntries.filter(([tk]) => !workers.some(w => getEffectiveVal(w, tk) === '○'));
        } else if (this.skillSoloFilter) {
            filteredTaskEntries = filteredTaskEntries.filter(([tk]) => {
                const count = workers.filter(w => getEffectiveVal(w, tk) === '○').length;
                return count === 1;
            });
        }

        if (this.skillModelFilter) {
            const selectedModel = modelKey(this.skillModelFilter);
            filteredTaskEntries = filteredTaskEntries.filter(([, info]) => modelKey(info.model) === selectedModel);
        }

        const searchWorkers = new Set();
        if (this.skillSearchQuery) {
            const query = this.skillSearchQuery;
            const terms = this.skillRatingTerms(query);
            for (const name of this.skillSearchWorkers(workers,query)) searchWorkers.add(name);
            // Use this snapshot so the matrix works before the notebook/search bundle loads.
            const rows = this.skillSearchRows(null, query, {workers, allTaskMap, workerTasks, getEffectiveVal});
            const matches = new Set();
            for (const { fields, data } of rows) {
                const info = allTaskMap[data.id];
                const text = MaintenanceStore.normalizePartText([...Object.values(fields),
                    info.machineCategory, info.latestNotes].filter(Boolean).join(' '));
                if (terms.every(term => text.includes(term))) matches.add(data.id);
            }
            filteredTaskEntries = filteredTaskEntries.filter(([key]) => matches.has(key));
        }

        const allTaskEntries = filteredTaskEntries.sort((a, b) => {
            if (this.skillSortMode === 'model') {
                return modelKey(a[1].model).localeCompare(modelKey(b[1].model));
            } else {
                const totalA = workers.reduce((s, w) => s + (workerTasks[w]?.[a[0]]?.count || 0), 0);
                const totalB = workers.reduce((s, w) => s + (workerTasks[w]?.[b[0]]?.count || 0), 0);
                return totalB - totalA;
            }
        });

        const visible = new Set(allTaskEntries.map(([key]) => key));
        const visibleWorkers = new Set(workers);
        const hidden = [];
        for (const worker of ratedWorkers) {
            for (const [key,value] of Object.entries(skillEvals[worker])) {
                if (!value || (visible.has(key) && visibleWorkers.has(worker) && validMark(value))) continue;
                const archived = !visibleWorkers.has(worker) || store.isTaskArchived(key);
                const filtered = Boolean(allTaskMap[key]) && !visible.has(key) && !store.isTaskArchived(key);
                const causes = [];
                if (!visibleWorkers.has(worker)) causes.push('作業者がアーカイブされています');
                if (store.isTaskArchived(key)) causes.push('項目が除外されています');
                if (filtered) causes.push('検索・型式・リスクなどの絞り込み対象外です');
                if (!validMark(value)) causes.push('評価記号を確認してください');
                hidden.push({ worker, key, value, archived, filtered, causes });
            }
        }
        if (hidden.length) {
            const missing = new Set(hidden.filter(row => !allTaskMap[row.key]).map(row => row.key));
            const reasons = new Map();
            for (const h of source) {
                if (!missing.size) break;
                const { key } = this.getHistorySkillItem(h, findTask);
                if (!missing.has(key)) continue;
                const reason = h.hideFromSkillMap ? '元の記録がスキルマップで非表示です'
                    : h.isManualGuide && store.isGuideArchived(h.id) ? '手順書がアーカイブされています'
                    : h.isFirstTime === false ? '再発として登録されています'
                    : !this.splitWorkerText(h.workers).length ? '元の記録に作業者がありません' : '';
                if (reason) { reasons.set(key,reason); missing.delete(key); }
            }
            for (const row of hidden) if (!allTaskMap[row.key]) {
                row.causes.push(reasons.get(row.key) || '対応する項目が見つかりません。元の履歴や手順書の名称を確認してください');
            }
        }
        return { workers, searchWorkers, allTaskEntries, skillEvals, workerTasks, recordsBySkill, firstRespondersMap,
            getEffectiveVal, allTaskMap, dateIssues, hidden, guideChecks, scope:skillScope() };
    }

    openSkillHistory(taskKey, label) {
        const records = this._lastSkillData?.recordsBySkill.get(taskKey) || [];
        this.openEvidenceRecords(records, `${label} の根拠となる履歴`);
    }

    renderWorkers() {
        const container = document.getElementById('workers-container');
        if (!container) return;
        container.style.cssText = 'display:block; width:100%;';
        this._lastSkillData = this.getSkillMapData();
        const { workers:allWorkers, searchWorkers, allTaskEntries, workerTasks, recordsBySkill, firstRespondersMap, getEffectiveVal, guideChecks } = this._lastSkillData;
        const workers = searchWorkers.size ? [...searchWorkers,...allWorkers.filter(name => !searchWorkers.has(name))] : allWorkers;
        if (!workers.length && !allTaskEntries.length) {
            container.innerHTML = '<div style="padding:40px; color:var(--text-light)">作業者がいません。「連絡帳 人名管理」で基幹社員に設定するか、メンテナンス記録に作業者名を入力してください。</div>';
            this.renderSkillActions(container);
            this.renderSkillStats();
            return;
        }
        const totalTasks = allTaskEntries.length;
        const highlight = value => this.highlightText(this.escapeHtml(value), this.skillSearchQuery);
        const actionArg = value => this.escapeHtml(this.escapeJs(value));
        const selectedModel = modelKey(this.skillModelFilter);

        container.innerHTML = `
            <div style="padding:12px; background:#f0f9ff; border-radius:10px; margin-bottom:16px; font-size:0.82rem; line-height:1.6; color:#0369a1; border:1px solid #bae6fd;">
                <div style="display:flex; align-items:center; gap:8px; font-weight:800; margin-bottom:4px;">
                    <i class="fa-solid fa-circle-info"></i> スキルマップの使い方
                </div>
                <div style="margin-bottom:8px;">
                    ・「連絡帳 人名管理」の基幹社員は、作業実績がなくても設定した順番で表示されます。<br>
                    ・本日までの有効な作業履歴があると青い<b>自動○</b>を表示します。手入力の評価が優先されます。<br>
                    ・単独で作業できると確認したら<b>○</b>を押します。習熟率・単独可能の判定には手入力の○を使います。<br>
                    ・同じ評価をもう一度押すと未評価に戻ります。作業履歴は残ります。<br>
                    ・「佐藤 △」のように氏名と評価で検索できます。「未評価」には手入力のない自動○も含みます。<br>
                    ・カレンダーで初回の作業を登録すると、スキルに追加されます。<br>
                    ・「全員表示」で列幅を縮めて一覧できます。不要な項目は「除外」で非表示にできます。<br>
                    ・<b>人名や習熟率をクリック</b>すると、その人の得意分野を分析したグラフを表示します。
                </div>
                <div style="font-size:0.75rem; color:var(--text-light); display:flex; gap:12px; align-items:center; flex-wrap:wrap; border-top:1px dashed #bae6fd; padding-top:8px;">
                    <span style="font-weight:900; color:#0369a1;">凡例:</span>
                    <span class="skill-experience">自動○　作業履歴あり</span>
                    <span style="color:#16a34a; font-weight:800; background:#dcfce7; padding:2px 10px; border-radius:99px; border:1px solid #bbf7d0;">○ 手入力・単独で実施可能</span>
                    <span style="color:#b45309; font-weight:800; background:#fef9c3; padding:2px 10px; border-radius:99px; border:1px solid #fef08a;">△ サポートがあれば可</span>
                    <span style="color:#dc2626; font-weight:800; background:#fee2e2; padding:2px 10px; border-radius:99px; border:1px solid #fecaca;">✕ 未習得</span>
                </div>
            </div>
            ${!workers.length ? '<p>基幹社員を登録するか、メンテナンス記録に作業者名を入力すると、評価を設定できます。</p>' : ''}
            <div class="skill-pane" style="--skill-columns:${workers.length || 1}; --grade-width:${this.skillFitAll ? 112 : 126}px; width:100%; overflow:auto; max-height:75vh; border:1px solid var(--border); border-radius:12px; background:#fff; position:relative;">
                <table style="width:100%; border-collapse:separate; border-spacing:0; font-size:${this.skillFitAll ? '0.72rem' : '0.82rem'};">
                    <thead>
                        <tr>
                            <th style="padding:12px 14px; text-align:left; color:#fff; font-weight:800; width:var(--work-width,320px); min-width:var(--work-width,320px); max-width:var(--work-width,320px); position:sticky; left:0; top:0; z-index:100; background:var(--primary); border-bottom:2px solid #1d4ed8; border-right:1px solid #1d4ed8;">作業内容 / 機械</th>
                            <th style="padding:12px 14px; text-align:left; color:#fff; font-weight:800; width:var(--notes-width,350px); min-width:var(--notes-width,350px); max-width:var(--notes-width,350px); position:sticky; left:var(--work-width,320px); top:0; z-index:100; background:var(--primary); border-bottom:2px solid #1d4ed8; border-right:1px solid #1d4ed8;">最新の処置・対応内容</th>
                            <th style="padding:10px 4px; text-align:center; color:#fff; font-weight:800; width:45px; position:sticky; top:0; z-index:90; background:var(--primary); border-bottom:2px solid #1d4ed8; border-right:1px solid #1d4ed8;">除外</th>
                            ${workers.map(w => {
                                const circleCountForWorker = allTaskEntries.filter(([tk]) => getEffectiveVal(w, tk) === '○').length;
                                const pct = totalTasks > 0 ? Math.round((circleCountForWorker / totalTasks) * 100) : 0;
                                const pctColor = pct >= 70 ? '#4ade80' : (pct >= 30 ? '#fde047' : '#fca5a5');
                                return `
                                <th class="${searchWorkers.has(w) ? 'skill-query-worker' : ''}" style="padding:10px 4px; text-align:center; color:#fff; font-weight:800; position:sticky; top:0; z-index:80; background:var(--primary); border-bottom:2px solid #1d4ed8; border-right:1px solid #60a5fa33; cursor:pointer;" data-worker="${this.escapeHtml(w)}" onclick="app.openWorkerRadarModal(this.dataset.worker)" title="${this.escapeHtml(w)} さんのスキル特性分析を開く">
                                    <div style="font-size:0.85rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; text-decoration:underline; text-underline-offset:3px;" title="${this.escapeHtml(w)}"><i class="fa-solid fa-chart-pie" style="font-size:0.7rem; opacity:0.8; margin-right:2px;"></i> ${this.escapeHtml(w)}</div>
                                    <div style="font-size:0.75rem; background:rgba(0,0,0,0.1); border-radius:4px; padding:2px 4px; margin-top:4px; font-weight:900; color:${pctColor};">習熟率: ${pct}%</div>
                                </th>`;
                            }).join('')}
                        </tr>
                    </thead>
                    <tbody>
                        ${allTaskEntries.map(([taskKey, info]) => {
                            const isGuide = info.guideId != null;
                            const check = guideChecks.get(taskKey);
                            const notes = isGuide ? this.getUnifiedSearchSnippet(info.latestNotes, this.skillSearchQuery, 100) : info.latestNotes;
                            const circleCount = workers.filter(w => getEffectiveVal(w, taskKey) === '○').length;
                            let rowBg = '#ffffff'; 
                            let labelSuffix = '';
                            if ((info.isManual || isGuide) && !workers.some(w => getEffectiveVal(w, taskKey))) {
                                labelSuffix = '<span class="badge">未評価</span>';
                            } else if (circleCount === 0) {
                                rowBg = '#ffcbd1'; // Denser Rose/Red
                                labelSuffix = ' <span style="color:#e11d48; font-size:0.6rem; border:1px solid #e11d48; padding:0 2px; border-radius:2px; font-weight:900; background:#fff; white-space:nowrap;"><i class="fa-solid fa-triangle-exclamation"></i> リスク</span>';
                            } else if (circleCount === 1) {
                                rowBg = '#ffe4b3'; // Denser Orange
                                labelSuffix = ' <span style="color:#ea580c; font-size:0.6rem; border:1px solid #ea580c; padding:0 2px; border-radius:2px; font-weight:900; background:#fff; white-space:nowrap;"><i class="fa-solid fa-user-shield"></i> 属人化</span>';
                            }
                            return `
                            <tr data-skill-row="${this.escapeHtml(taskKey)}" style="background:${rowBg}; border-bottom:1px solid var(--border); transition: background 0.2s;">
                                <td style="padding:8px 14px; vertical-align:middle; position:sticky; left:0; z-index:50; background:inherit; border-right:1px solid var(--border); width:var(--work-width,320px); min-width:var(--work-width,320px); max-width:var(--work-width,320px);">
                                    <div style="font-weight:700; font-size:0.82rem; color:${info.color}; display:flex; flex-wrap:wrap; align-items:center; gap:4px;">
                                        ${isGuide ? `<button type="button" class="history-inline-action" data-guide-id="${this.escapeHtml(info.guideId)}" onclick="app.openGuideModal(this.dataset.guideId)" title="手順書の全文を開く">${highlight(info.label)}</button>` :
                                            recordsBySkill.has(taskKey) ? `<button type="button" class="history-inline-action" data-skill-key="${this.escapeHtml(taskKey)}" onclick="app.openSkillHistory(this.dataset.skillKey, this.textContent)">${highlight(info.label)}</button>` :
                                            `<span>${highlight(info.label)}</span>`}
                                        ${labelSuffix}
                                        ${check ? `<button type="button" class="skill-guide-flag${check.checked ? ' is-checked' : ''}" data-skill-key="${this.escapeHtml(taskKey)}" onclick="app.openSkillGuideCheck(this.dataset.skillKey)">${check.checked ? '✓ 改訂確認済み' : '手順改訂・要再確認'}${check.rows.length > 1 ? ' ' + (check.checked ? check.rows.length : check.pending) + '件' : ''}</button>` : ''}
                                    </div>
                                    <div style="font-size:0.7rem; color:var(--text-light); overflow-wrap:anywhere; margin-top:2px;">
                                        ${this.getLineBadge(info.lineNo)}${highlight(info.machine)} [<span style="color:#ea580c; font-weight:700; cursor:pointer; text-decoration:underline; ${selectedModel && selectedModel === modelKey(info.model) ? 'background:#ffedd5; padding:0 4px; border-radius:4px; outline:1px solid #ea580c;' : ''}" onclick="app.toggleSkillModelFilter('${actionArg(info.model || '')}')" title="型式フィルタ">${highlight(info.model || '-')}</span>]
                                    </div>
                                </td>
                                <td style="padding:8px 14px; vertical-align:middle; position:sticky; left:var(--work-width,320px); z-index:50; background:inherit; border-right:1px solid var(--border); width:var(--notes-width,350px); min-width:var(--notes-width,350px); max-width:var(--notes-width,350px);">
                                    <div ${isGuide ? 'class="skill-guide-preview"' : ''} style="font-size:0.75rem; color:${info.isManual ? '#7c3aed' : 'var(--text-main)'}; font-weight:${info.isManual ? '700' : '400'}; line-height:1.3; white-space:pre-wrap; word-break:break-all;">${highlight(notes)}</div>
                                </td>
                                <td style="padding:8px 4px; text-align:center; vertical-align:middle; border-right:1px solid var(--border);">
                                    <button class="secondary-btn" style="padding:2px 4px; font-size:0.6rem; color:var(--text-light); border-radius:4px;" title="非表示にする（管理画面で復元できます）" aria-label="スキルを非表示にする" onclick="app.archiveSkillTask('${actionArg(taskKey)}', '${actionArg(`${info.label} [${info.machine}]`)}', ${!!info.isManual})">
                                        <i class="fa-solid fa-eye-slash"></i>
                                    </button>
                                </td>
                                ${workers.map(w => {
                                    const val = getEffectiveVal(w, taskKey);
                                    const experience = workerTasks[w]?.[taskKey];
                                    const auto = !val && experience?.count > 0;
                                    const hint = auto ? '自動○（作業履歴あり）。押すと手入力の単独可能に変更' : '単独可能';
                                    return `
                                        <td class="${searchWorkers.has(w) ? 'skill-query-worker' : ''}" style="padding:6px 1px; text-align:center; vertical-align:middle; transition:background.2s; border-right:1px solid #0000000a;">
                                            <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; min-height:45px;">
<div class="skill-toggle-group ${this.skillFitAll ? 'skill-toggle-group-fit' : ''}">
<button type="button" class="skill-chip ${val==='○'?'active':auto?'skill-auto-circle':''}" data-val="○" aria-pressed="${val === '○'}" onclick="app.saveSkillEval('${actionArg(w)}', '${actionArg(taskKey)}', '○')" title="${hint}" aria-label="${this.escapeHtml(w)}：${hint}">○</button>
<button type="button" class="skill-chip ${val==='△'?'active':''}" data-val="△" aria-pressed="${val === '△'}" onclick="app.saveSkillEval('${actionArg(w)}', '${actionArg(taskKey)}', '△')" title="要サポート" aria-label="${this.escapeHtml(w)}：要サポート">△</button>
<button type="button" class="skill-chip ${val==='✕'?'active':''}" data-val="✕" aria-pressed="${val === '✕'}" onclick="app.saveSkillEval('${actionArg(w)}', '${actionArg(taskKey)}', '✕')" title="未習得" aria-label="${this.escapeHtml(w)}：未習得">✕</button>
                                                </div>
                                                ${auto ? `<span class="skill-experience skill-auto-label" title="作業履歴 ${experience.count}件　最終 ${this.escapeHtml(experience.lastDate)}">自動○</span>` : ''}
                                                ${firstRespondersMap[taskKey]?.has(w) ? `<div style="font-size:${this.skillFitAll ? '0.45rem' : '0.55rem'}; color:#0369a1; font-weight:800; background:#e0f2fe; padding:${this.skillFitAll ? '0 1px' : '1px 4px'}; border-radius:2px; white-space:nowrap; border:1px solid #bae6fd; line-height:1; transform:${this.skillFitAll ? 'scale(0.9)' : 'none'};">初回対応者</div>` : ''}
                                            </div>
                                        </td>`;
                                }).join('')}
                            </tr>`;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        `;

        container.innerHTML += `<div id="skill-stats-container" style="margin-top:40px;"></div>`;

        this.renderSkillActions(container);
        this.renderSkillStats();
    }

    renderSkillStats() {
        const statsContainer = document.getElementById('skill-stats-drawer-content');
        if (!statsContainer) return;
        
        const { workers, allTaskEntries, getEffectiveVal } = this._lastSkillData || {};
        if (!workers) return;

        const totalTasks = allTaskEntries.length;
        const coveredTasks = allTaskEntries.filter(([tk]) => workers.some(w => getEffectiveVal(w, tk) === '○')).length;
        const globalCoverage = totalTasks > 0 ? (coveredTasks / totalTasks * 100).toFixed(1) : 0;
        const riskTasks = allTaskEntries.filter(([tk]) => workers.filter(w => getEffectiveVal(w, tk) === '○').length === 0).length;
        const soloTasks = allTaskEntries.filter(([tk]) => workers.filter(w => getEffectiveVal(w, tk) === '○').length === 1).length;

        const covVal = parseFloat(globalCoverage);
        const covColor = covVal >= 70 ? '#16a34a' : (covVal >= 30 ? '#d97706' : '#dc2626');

        statsContainer.innerHTML = `
            <div style="display:flex; flex-direction:column; gap:24px;">
                <!-- Summary Card -->
                <div class="card" style="padding:24px; text-align:center; background:white; border:4px solid ${covColor}; box-shadow:var(--shadow-lg);">
                    <div style="font-size:0.9rem; font-weight:800; color:var(--text-light); margin-bottom:14px;">全体のスキルカバー率</div>
                    <div style="font-size:4.2rem; font-weight:900; color:${covColor}; line-height:1; letter-spacing:-2px;">${globalCoverage}<span style="font-size:1.8rem; margin-left:4px;">%</span></div>
                    
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-top:24px;">
                        <div style="background:#fff1f2; color:#e11d48; padding:12px; border-radius:12px; border:1px solid #fecdd3;">
                            <div style="font-size:0.65rem; font-weight:800; text-transform:uppercase; margin-bottom:4px;">リスクスキル</div>
                            <div style="font-size:1.4rem; font-weight:950;">${riskTasks}<span style="font-size:0.7rem; margin-left:2px;">件</span></div>
                        </div>
                        <div style="background:#fff7ed; color:#ea580c; padding:12px; border-radius:12px; border:1px solid #ffedd5;">
                            <div style="font-size:0.65rem; font-weight:800; text-transform:uppercase; margin-bottom:4px;">属人化スキル</div>
                            <div style="font-size:1.4rem; font-weight:950;">${soloTasks}<span style="font-size:0.7rem; margin-left:2px;">件</span></div>
                        </div>
                    </div>
                    <div style="margin-top:20px; font-size:0.8rem; color:var(--text-light); font-weight:600;">
                        スキルマップ表示中の ${totalTasks} 項目中 <b>${coveredTasks}</b> 項目をカバー済
                    </div>
                </div>
            </div>
        `;
    }

    async archiveSkillTask(taskKey, label) {
        const key = String(taskKey);
        if (store.isTaskArchived(key) || !confirm(`「${label}」を非表示にしますか？\n評価と履歴を保ったまま、管理画面の「アーカイブ」から復元できます。`)) return;
        if (await this.saveDepartmentSkillChange(dept => {
            if (!store.isTaskArchived(key)) (dept.archivedTasks ??= []).push(key);
        })) this.renderWorkers();
    }

    openAddManualSkillModal() {
        this.openModal('add-skill', 'スキルの強制追加', () => {
            const content = document.getElementById('modal-content');
            content.innerHTML = `
                <div class="form-group">
                    <label>スキル名・内容（紫文字で表示）</label>
                    <input type="text" id="ms-label" placeholder="例: フォークリフト免許、安全管理者研修">
                </div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
                    <div class="form-group">
                        <label>対象機械名（任意）</label>
                        <input type="text" id="ms-machine" placeholder="例: Aコンベア、共通">
                    </div>
                    <div class="form-group">
                        <label>装置区分 (例: 包装機, 充填機)</label>
                        <select id="ms-machine-category" onchange="app.toggleNewCategoryField('ms-')">
                            <option value="">-- 指定なし --</option>
                            ${this.getMachineCategoryOptions()}
                        </select>
                        <input type="text" id="ms-new-category-input" placeholder="新しい装置区分名を入力" style="display:none; margin-top:8px; border:2px solid var(--primary); padding:8px;" onblur="this.value = MaintenanceApp.toFullWidthUpper(this.value)">
                    </div>
                    <div class="form-group">
                        <label>型式（任意）</label>
                        <input type="text" id="ms-model" placeholder="例: M-101">
                    </div>
                    <div class="form-group">
                        <label>ライン番号</label>
                        <select id="ms-line-no">
                            <option value="">-- 指定なし --</option>
                            ${this.generateLineOptionsHTML()}
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label>作業区分</label>
                    <select id="ms-category">
                        <option value="other">その他</option>
                        <option value="machine">機械修理</option>
                        <option value="electric">電気系</option>
                        <option value="adjust">調整</option>
                        <option value="parts">部品交換</option>
                        <option value="clean">清掃・給油</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>処置内容・補足（紫文字で表示）</label>
                    <textarea id="ms-notes" rows="4" placeholder="スキルの詳細な定義や取得条件など"></textarea>
                </div>
            `;
            const footer = document.querySelector('.modal-footer');
            if (footer) {
                footer.innerHTML = `
                    <button class="secondary-btn" onclick="app.closeModal()">キャンセル</button>
                    <button class="primary-btn" onclick="app.saveManualSkill()">強制登録する</button>
                `;
            }
        });
    }

    async saveManualSkill() {
        if (this._savingManualSkill) return;
        const label = document.getElementById('ms-label').value.trim();
        const machine = document.getElementById('ms-machine').value.trim() || '共通';
        const model = document.getElementById('ms-model').value.trim() || '-';
        const lineNo = document.getElementById('ms-line-no').value;
        const category = document.getElementById('ms-category').value;
        const { name: machineCategory, isNew: newCategory } = this.readMachineCategoryInput('ms-');
        const notes = document.getElementById('ms-notes').value.trim();

        if (!label) return alert('スキル名を入力してください');

        const skill = {
            id: 'm_' + Date.now(),
            label,
            machine,
            model,
            machineCategory,
            lineNo,
            notes,
            category,
            isManual: true
        };
        this._savingManualSkill = true;
        try {
            if (!await this.saveDepartmentSkillChange(dept => {
                if (newCategory) store.addMachineCategory(machineCategory);
                (dept.manualSkills ??= []).push(skill);
            })) return;
        } finally { this._savingManualSkill = false; }
        this.closeModal();
        this.renderWorkers();
    }

    async saveDepartmentSkillChange(change) {
        const departmentId = store.data.currentDepartmentId;
        try {
            await store.runAtomicSaveBatch(() => {
                if (departmentId !== store.data.currentDepartmentId) throw new Error('部署を選び直してください。');
                change(store.activeData);
            });
            return departmentId === store.data.currentDepartmentId;
        } catch (error) {
            this.showToast?.(`スキルを保存できませんでした。${error.message}`, 'error');
            return false;
        }
    }

    writeSkillRating(dept, worker, taskKey, value, action = 'rate', batch = null) {
        if (!worker || !taskKey || !validMark(value)) throw new Error('評価する人・項目・記号を選び直してください。');
        if (store.isWorkerDeleted(worker)) throw new Error('この作業者は削除されています。');
        if (dept.deletedSkillKeys?.includes(taskKey)) throw new Error('このスキル項目は削除されています。');
        const before = ratingOf(dept, worker, taskKey);
        if (!validMark(before)) throw new Error('元の評価記号が不明なため、記録を保護しました。');
        const after = normalizeRating(value);
        if (before === after) return;
        const evaluations = dept.skillEvaluations ??= {};
        const ratings = Object.hasOwn(evaluations, worker) ? { ...evaluations[worker] } : {};
        if (after) Object.defineProperty(ratings, taskKey, { value:after, writable:true, enumerable:true, configurable:true });
        else delete ratings[taskKey];
        Object.defineProperty(evaluations, worker, { value:ratings, writable:true, enumerable:true, configurable:true });
        MaintenanceStore.recordSkillEvaluation(dept, worker, taskKey, after, this.getLocalDateString(), { before, action, ...batch });
    }

    refreshSkillMatrix() {
        const previous = document.querySelector('#workers-container .skill-pane');
        const x = previous?.scrollLeft, y = previous?.scrollTop;
        this.renderWorkers();
        const pane = document.querySelector('#workers-container .skill-pane');
        if (pane && previous) { pane.scrollLeft = x; pane.scrollTop = y; }
    }

    async saveSkillEval(worker, taskKey, val) {
        taskKey = String(taskKey);
        const before = ratingOf(store.activeData, worker, taskKey);
        const next = before === normalizeRating(val) ? '' : normalizeRating(val);
        const ok = await this.saveDepartmentSkillChange(dept => {
            if (ratingOf(dept, worker, taskKey) !== before) throw new Error('別の変更があります。評価を確認してください。');
            MaintenanceStore.initializeSkillEvaluationHistory(dept, store.data.settings?.lastSuccessfulSaveAt);
            this.writeSkillRating(dept, worker, taskKey, next);
        });
        if (ok) this.refreshSkillMatrix();
        return ok;
    }

    latestSkillRatingEdit() {
        let latest;
        for (const row of store.activeData.skillEvaluationHistory || []) {
            const edit = row.ratingEdits?.at(-1);
            if (!edit || (latest && latest.at > edit.at)) continue;
            latest = { ...edit, worker:row.worker, key:row.taskKey, date:row.date, position:row.ratingEdits.length, scope:skillScope() };
        }
        if (latest?.restoreId) {
            // The ID and expected size travel with the edit history, including after reload.
            // Never turn a partially removed restore into a single-cell undo.
            latest.batch = [];
            const seen = new Set();
            for (const row of store.activeData.skillEvaluationHistory || []) {
                const edit = row.ratingEdits?.at(-1);
                if (edit?.restoreId !== latest.restoreId) continue;
                const key = JSON.stringify([row.worker, row.taskKey]);
                if (seen.has(key) || edit.restoreSize !== latest.restoreSize || edit.action !== 'restore'
                    || ratingOf(store.activeData,row.worker,row.taskKey) !== edit.after
                    || store.isWorkerArchived(row.worker) || store.isTaskArchived(row.taskKey)) return null;
                seen.add(key);
                latest.batch.push({ worker:row.worker, key:row.taskKey, before:edit.before, after:edit.after,
                    date:row.date, at:edit.at, position:row.ratingEdits.length });
            }
            if (latest.batch.length !== latest.restoreSize) return null;
        }
        return latest;
    }

    async undoSkillRating(expected) {
        if (!expected || expected.action === 'undo' || this._skillUndoBusy) return false;
        this._skillUndoBusy = true;
        try {
            const ok = await this.saveDepartmentSkillChange(dept => {
                if (JSON.stringify(this.latestSkillRatingEdit()) !== JSON.stringify(expected)
                    || ratingOf(dept, expected.worker, expected.key) !== expected.after) {
                    throw new Error('評価が変わりました。履歴を開き直してください。');
                }
                for (const edit of expected.batch || [expected]) {
                    this.writeSkillRating(dept, edit.worker, edit.key, edit.before, 'undo');
                }
            });
            if (ok) {
                this.refreshSkillMatrix();
                if (expected.batch) this.showToast?.(`復元した評価${expected.batch.length}件を元に戻しました`, 'success');
            }
            return ok;
        } finally { this._skillUndoBusy = false; }
    }

    renderSkillActions(container) {
        const data = this._lastSkillData;
        const bar = document.createElement('div');
        bar.className = 'skill-review-bar';
        const issueCount = data.dateIssues.future.length + data.dateIssues.undated.length;
        const check = actionButton(bar, '評価の確認' + (data.hidden.length ? ' ・ 非表示 ' + data.hidden.length + '件' : '')
            + (issueCount ? ' ・ 日付 ' + issueCount + '件' : ''), () => this.openSkillReview(false));
        check.id = 'skill-review-open';
        if (data.hidden.length || issueCount) check.classList.add('has-issues');
        const pending = [...data.guideChecks.values()].reduce((n, group) => n + group.pending, 0);
        if (pending) actionButton(bar, '手順改訂・要再確認 ' + pending + '件', () => this.openSkillGuideCheck(),
            'secondary-btn has-issues').id = 'skill-guide-checks';
        actionButton(bar, '評価履歴', () => this.openSkillReview(true)).id = 'skill-rating-history';
        const file = add(bar, 'input');
        file.type = 'file';
        file.hidden = true;
        file.accept = '.json,application/json';
        file.id = 'skill-restore-file';
        const restore = actionButton(bar, '評価だけ復元', () => file.click());
        restore.id = 'skill-restore-open';
        restore.title = '全データまたは部署のバックアップJSONから、現在の部署の評価を選んで復元';
        file.onchange = async () => {
            const source = file.files?.[0];
            file.value = '';
            if (!source) return;
            restore.disabled = true;
            try {
                const text = await source.text();
                if (!bar.isConnected || data.scope !== skillScope() || this.currentView !== 'workers') return;
                await this.previewSkillRestore(text, source.name, () => bar.isConnected && this.currentView === 'workers');
            } catch (error) { this.showToast(error.message,'error'); }
            finally { restore.disabled = false; }
        };
        const latest = this.latestSkillRatingEdit();
        if (latest && (latest.batch || latest.date === this.getLocalDateString()) && ratingOf(store.activeData,latest.worker,latest.key) === latest.after) {
            const note = add(bar, 'div', null, 'skill-last-edit');
            const label = latest.batch ? '一括復元' : latest.worker + '　' + displayItem(data.allTaskMap, latest.key);
            const change = latest.batch ? latest.batch.length + '件' : gradeText(latest.before) + ' → ' + gradeText(latest.after);
            const text = label + '　' + change;
            const info = add(note,'span', (latest.action === 'undo' ? '元に戻しました　' : '') + label);
            add(info,'b',change);
            info.title = text;
            info.setAttribute('role','status');
            if (latest.action !== 'undo') {
                const undo = actionButton(note, latest.batch ? 'まとめて元に戻す' : '元に戻す', () => {
                    if (!latest.batch || confirm(`直前に復元した評価${latest.batch.length}件をすべて元に戻しますか？`)) return this.undoSkillRating(latest);
                });
                undo.id = 'skill-undo';
                undo.title = text + ' を取り消す';
            }
        }
        const table = container.querySelector('.skill-pane');
        if (table) table.before(bar);
        else container.prepend(bar);
    }

    openSkillReview(log) {
        const data = this.getSkillMapData();
        const { hidden, dateIssues, allTaskMap } = data;
        const title = log ? '評価履歴' : '評価の確認';
        this.openModal('skill-review', title, () => {
            const content = document.getElementById('modal-content');
            const footer = content.parentElement.querySelector('.modal-footer');
            footer.replaceChildren();
            actionButton(footer,'閉じる',() => this.closeModal());
            const lead = add(content, 'section', null, 'skill-review-note');
            const live = () => data.scope === skillScope() && lead.isConnected
                && document.getElementById('modal-container')?.dataset.modalType === 'skill-review';
            const entries = [];
            if (log) {
                add(lead,'strong','手入力・復元・取り消しの記録');
                add(lead,'p','新しい順に表示します。旧版の記録は日付ごとの最終評価です。未評価は手入力がない状態で、実績があれば自動○が表示されます。');
                const names = { rate:'手入力', undo:'取り消し', restore:'復元' };
                for (const row of store.activeData.skillEvaluationHistory || []) {
                    const label = displayItem(allTaskMap,row.taskKey);
                    const common = { name:row.worker, label };
                    if (row.ratingEdits?.length) {
                        for (const edit of row.ratingEdits) {
                            const at = new Date(edit.at);
                            const time = at.toLocaleTimeString('ja-JP', { hour12:false });
                            entries.push({ ...common, order:edit.at, detail:row.date + ' ' + time + '　' + names[edit.action],
                                mark:gradeText(edit.before) + ' → ' + gradeText(edit.after) });
                        }
                    } else entries.push({ ...common, order:row.date, detail:row.date + '　保存時の評価', mark:gradeText(row.value) });
                }
                entries.reverse().sort((a,b) => b.order.localeCompare(a.order));
                const latest = this.latestSkillRatingEdit();
                if (latest?.action !== 'undo' && latest && ratingOf(store.activeData,latest.worker,latest.key) === latest.after) {
                    const name = latest.batch ? `一括復元 ${latest.batch.length}件` : latest.worker + ' ／ ' + displayItem(allTaskMap,latest.key);
                    actionButton(lead, latest.batch ? '一括復元を取り消す' : '直前の評価を元に戻す',async () => {
                        if (live() && confirm(latest.batch ? name + 'をすべて元に戻しますか？' : name + ' を「' + gradeText(latest.before) + '」に戻しますか？')
                            && await this.undoSkillRating(latest) && live()) this.openSkillReview(true);
                    });
                    add(lead,'small','対象　' + name);
                }
            } else {
                add(lead,'strong', '保存済みで表に出ていない評価　' + hidden.length + '件');
                add(lead,'p', 'この部署の手入力評価と、現在表示している行・人名を照合しました。ここで記録が削除されることはありません。');
                if (hidden.some(h => h.filtered)) actionButton(lead, '絞り込みを解除', () => {
                    if (!live()) return;
                    this.closeModal();
                    this.clearCurrentViewSearchAndFilters();
                });
                if (hidden.some(h => h.archived) || store.activeData.archivedTasks?.length) actionButton(lead,'除外・アーカイブを管理',() => {
                    if (!live()) return;
                    this.closeModal(); this.openWorkerMaintenance(); this.setAdminManagementTab('archive');
                });
                for (const [key, text] of [['future','未来日'],['undated','日付要確認']]) {
                    const rows = dateIssues[key];
                    if (rows.length) actionButton(lead, text + '・自動○の対象外 ' + rows.length + '件', () => {
                        if (live()) this.openEvidenceRecords(rows,text + 'の作業記録（経験の対象外）');
                    });
                }
                for (const row of hidden) entries.push({name:row.worker,label:displayItem(allTaskMap,row.key),
                    mark:gradeText(row.value), detail:row.causes.join('。')});
            }
            if (!entries.length) {
                add(content,'p',log ? 'まだ手入力の評価はありません。' : '表示されていない手入力の評価はありません。');
                return;
            }
            const query = add(content,'input',null,'skill-review-search');
            query.type = 'search'; query.placeholder = '人名・作業名・評価で検索';
            query.setAttribute('aria-label',query.placeholder);
            const summary = add(content,'small');
            summary.setAttribute('role','status');
            const list = add(content,'div',null,'skill-check-list');
            const draw = (count = 60) => {
                const term = query.value.normalize('NFKC').trim().toLowerCase();
                const results = entries.filter(e => [e.name,e.label,e.mark,e.detail].join(' ').normalize('NFKC').toLowerCase().includes(term));
                list.replaceChildren();
                summary.textContent = '該当 ' + results.length + '件';
                for (const e of results.slice(0,count)) {
                    const item = add(list,'article');
                    add(item,'strong',e.name); add(item,'b',e.mark);
                    add(item,'div',e.label); add(item,'small',e.detail);
                }
                if (count < results.length) actionButton(list,'続きを表示',() => draw(count + 60));
            };
            query.oninput = () => draw();
            draw();
        });
    }

    skillRestoreRows(raw) {
        const id = String(store.data.currentDepartmentId);
        const localName = store.data.departments.find(d => String(d.id) === id)?.name;
        const single = raw?.type === 'single_department_backup';
        const full = raw?.mainData ?? raw;
        const mismatch = () => { throw new Error('現在の部署とバックアップの部署が一致しません。台帳と部署を確認してください。'); };
        if (!localName || raw?.type === 'maintenance_initialization_json') mismatch();
        let incoming;
        if (single) {
            if (raw.departmentName !== localName || (raw.departmentId != null && String(raw.departmentId) !== id)) mismatch();
            incoming = raw.data;
        } else {
            if (!Array.isArray(full?.departments) || !store.isImportRecord(full.deptData)) {
                throw new Error('全部署または部署単体のバックアップJSONを選んでください。');
            }
            const matches = full.departments.filter(d => String(d?.id) === id);
            if (matches.length !== 1 || matches[0]?.name !== localName || !Object.hasOwn(full.deptData, id)) mismatch();
            incoming = full.deptData[id];
        }
        if (!store.isImportRecord(incoming)) throw new Error('部署データを確認できません。');
        // A legacy top-level map may combine multiple departments. Never borrow it across departments.
        const allowLegacy = single || (Object.keys(full.deptData).length === 1 && full.departments.length === 1);
        if (allowLegacy) {
            incoming.skillEvaluations ??= raw.skillEvaluations;
            incoming.manualSkills ??= raw.manualSkills;
        }
        if (!store.isImportRecord(incoming.skillEvaluations)) throw new Error('対象部署のスキル評価がありません。');
        store.getImportedSkillUpdates(incoming);
        const issues = store.getStoredDataShapeIssues({ currentDepartmentId:id, departments:[{id, name:localName}], deptData:{[id]:incoming} });
        if (issues.length) throw new Error('取込データを確認してください。' + issues[0]);
        MaintenanceStore.restoreRenamedTaskSkills(incoming);
        const { allTaskMap, workers } = this.getSkillMapData();
        const people = new Set(workers);
        const manual = new Map((incoming.manualSkills || []).map(skill => [String(skill.id),skill]));
        // Resolve scheduled work against the backup itself, never against today's tasks.
        const machines = new Map((incoming.machines || []).map(m => [String(m.id),m]));
        const findTask = MaintenanceStore.scheduledTaskLookup(incoming.tasks || []);
        const linked = new Map();
        for (const h of incoming.history || []) {
            if (h.hideFromSkillMap || (!h.isManualGuide && h.isFirstTime === false)) continue;
            const { key, machineId } = this.getHistorySkillItem(h, findTask);
            if (!allTaskMap[key] || allTaskMap[key].isManual || manual.has(key)) continue;
            const prev = linked.get(key);
            if (prev && String(prev.date || '') >= String(h.date || '')) continue;
            const machine = this.getHistoryMachine(h, machines.get(String(machineId)) || null);
            linked.set(key, { machineId, date:h.date, model:machine?.model, lineNo:h.lineNo || machine?.lineNo });
        }
        const current = store.activeData;
        const removedWorkers = new Set([...(current.deletedWorkers || []), ...(incoming.deletedWorkers || [])]);
        const removedKeys = new Set([...(current.deletedSkillKeys || []), ...(incoming.deletedSkillKeys || [])].map(String));
        const rows = [];
        let identical = 0;
        const values = incoming.skillEvaluations;
        for (const worker of new Set([...Object.keys(values), ...Object.keys(current.skillEvaluations || {})])) {
            const from = Object.hasOwn(values,worker) ? values[worker] : {};
            const to = Object.hasOwn(current.skillEvaluations || {}, worker) ? current.skillEvaluations[worker] : {};
            for (const key of new Set([...Object.keys(from), ...Object.keys(to)])) {
                const value = Object.hasOwn(from,key) ? normalizeRating(from[key]) : '';
                const before = Object.hasOwn(to,key) ? normalizeRating(to[key]) : '';
                if (!worker.trim() || !key.trim() || !validMark(value) || !validMark(before)) throw new Error('人名、作業名、評価記号を確認してください。');
                if (before === value) { if (value) identical++; continue; }
                const item = allTaskMap[key];
                const other = manual.get(key);
                const reference = other || linked.get(key) || (!item?.isManual && machines.get(String(item?.machineId)));
                const spec = itemSpec(item), fileSpec = itemSpec(reference);
                const reason = !value ? '現在の評価を保持' : removedKeys.has(key) || removedWorkers.has(worker) ? '削除済み'
                    : store.isWorkerArchived(worker) || store.isTaskArchived(key) ? '除外・アーカイブ中'
                    : !item ? '該当する作業なし'
                    : (other && (!item.isManual || item.label !== other.label || item.machine !== other.machine)) || (item.isManual && !other)
                        ? '手動スキルの内容が不一致'
                        : reference?.machineId != null && String(item.machineId ?? '') !== String(reference.machineId)
                        ? '対象の装置が不一致'
                    : reference && (spec[0] !== fileSpec[0] || spec[1] !== fileSpec[1])
                            ? `型式・ラインが不一致　現在（${specLabel(spec)}）／ ファイル（${specLabel(fileSpec)}）` : '';
                rows.push({ worker, key, spec, label:displayItem(allTaskMap,key), before, value, reason, newWorker:!people.has(worker) });
            }
        }
        return { rows, identical, localName, legacy: single && raw.departmentId == null };
    }

    async previewSkillRestore(text, fileName, active = () => true) {
        if (store.storageLock || store.recoveryFile) throw new Error('読み取り専用です。保存状態を確認してください。');
        const scope = skillScope(), original = store.data, revision = store._saveRequestedRevision;
        const current = () => skillScope() === scope && store.data === original && store._saveRequestedRevision === revision;
        await this.inspectProtectedCopy(text, fileName);
        if (!active()) return;
        if (!current()) throw new Error('台帳が変わりました。ファイルを選び直してください。');
        const {rows, identical, localName, legacy} = this.skillRestoreRows(JSON.parse(text));
        const selected = new Set();
        this.pendingFullImportPreview = null;
        this.openModal('skill-restore','スキル評価だけを復元',() => {
            const root = document.getElementById('modal-content');
            const note = add(root,'section',null,'skill-review-note');
            add(note,'strong',localName + ' ／ ' + fileName);
            if (legacy) add(note,'p','部署IDのない旧ファイルです。部署名が一致しています。作業と人名を確認してください。');
            add(note,'p','選んだ手入力評価だけを本日の変更として記録します。以前の履歴・作業記録・他部署のデータは変わりません。「未評価」は手入力がない状態で、自動○も含みます。');
            const available = rows.filter(row => !row.reason);
            add(note,'p',`選択可能 ${available.length}件　同じ評価 ${identical}件　変更対象外 ${rows.length - available.length}件`);
            const feedback = add(root,'div',null,'skill-restore-feedback');
            feedback.setAttribute('role','alert');
            const list = add(root,'div',null,'skill-check-list');
            const footer = root.parentElement.querySelector('.modal-footer');
            footer.replaceChildren();
            let busy = false, count = 60;
            const cancel = actionButton(footer,'キャンセル',() => { if (!busy) this.closeModal(); });
            const apply = actionButton(footer,'復元',async () => {
                if (busy || !selected.size) return;
                const chosen = [...selected];
                const changed = chosen.filter(row => row.before).length;
                if (!confirm(`「${localName}」の評価を${chosen.length}件復元しますか？\n空欄への追加 ${chosen.length - changed}件 ／ 既存評価の変更 ${changed}件\nほかのデータは変更しません。`)) return;
                busy = true;
                for (const c of root.querySelectorAll('input,button')) c.disabled = true;
                apply.disabled = cancel.disabled = true;
                try {
                    await store.runAtomicSaveBatch(() => {
                        if (!current() || !apply.isConnected || document.getElementById('modal-container')?.dataset.modalType !== 'skill-restore'
                            || store.storageLock || store.recoveryFile) throw new Error('台帳が変わりました。ファイルを選び直してください。');
                        const dept = store.activeData;
                        const { allTaskMap } = this.getSkillMapData();
                        for (const row of chosen) {
                            if (ratingOf(dept,row.worker,row.key) !== row.before || store.isWorkerArchived(row.worker)
                                || store.isTaskArchived(row.key) || !allTaskMap[row.key]
                                || displayItem(allTaskMap,row.key) !== row.label
                                || JSON.stringify(itemSpec(allTaskMap[row.key])) !== JSON.stringify(row.spec)) throw new Error('評価や作業が変わりました。再度確認してください。');
                        }
                        MaintenanceStore.initializeSkillEvaluationHistory(dept, store.data.settings?.lastSuccessfulSaveAt);
                        const batch = chosen.length > 1 ? { restoreId:store.generateId(), restoreSize:chosen.length } : null;
                        for (const row of chosen) this.writeSkillRating(dept,row.worker,row.key,row.value,'restore',batch);
                    });
                    if (apply.isConnected && document.getElementById('modal-container')?.dataset.modalType === 'skill-restore') this.closeModal();
                    if (skillScope() === scope && this.currentView === 'workers') this.refreshSkillMatrix();
                    this.showToast('選択した評価を' + chosen.length + '件復元しました。','success');
                } catch (error) {
                    feedback.textContent = '復元を中止しました。' + error.message;
                    feedback.scrollIntoView({block:'nearest'});
                    cancel.disabled = false;
                    busy = false;
                }
            },'primary-btn');
            apply.id = 'skill-restore-confirm';
            const update = () => {
                apply.textContent = '選択した' + selected.size + '件を復元';
                apply.disabled = !selected.size;
            };
            const draw = () => {
                list.replaceChildren();
                for (const row of rows.slice(0,count)) {
                    const item = add(list,'label');
                    const box = add(item,'input');
                    box.type = 'checkbox'; box.disabled = !!row.reason; box.checked = selected.has(row);
                    box.onchange = () => { if (box.checked) selected.add(row); else selected.delete(row); update(); };
                    const group = add(item,'div');
                    add(group,'strong',row.worker + '　' + row.label);
                    add(group,'div','現在 ' + gradeText(row.before) + '　→　ファイル ' + gradeText(row.value));
                    add(group,'small',row.reason || (row.newWorker ? '現在の表にない人名です。確認して選択' : row.before ? '手入力済み・選択すると変更' : '空欄に追加'));
                }
                if (!rows.length) add(list,'p','現在の評価とファイルの評価に差はありません。');
                if (count < rows.length) actionButton(list,'続きを表示',() => { count += 60; draw(); });
                update();
            };
            if (available.length) {
                actionButton(note,'空欄のみ一括選択',() => {
                    selected.clear();
                    for (const row of available) if (!row.before && !row.newWorker) selected.add(row);
                    draw();
                }).id = 'skill-restore-empty';
                actionButton(note,'選択を解除',() => { selected.clear(); draw(); });
            }
            draw();
        });
    }

    setSkillSortMode(mode) {
        this.skillSortMode = mode;
        this.renderWorkers();
    }

    toggleSkillModelFilter(model) {
        if (!model) return;
        if (modelKey(this.skillModelFilter) === modelKey(model)) {
            this.skillModelFilter = null;
        } else {
            this.skillModelFilter = model;
        }
        this.renderWorkers();
    }

    openWorkerRadarModal(workerName) {
        this.openModal('worker-radar', `${workerName} さんのスキル特性分析`, () => {
            const content = document.getElementById('modal-content');
            content.innerHTML = `
                <div style="text-align:center; padding:20px;">
                    <div style="width:100%; max-width:460px; margin:0 auto; height:400px; background:#fff; padding:15px; border-radius:16px; border:1px solid #e2e8h0; box-shadow:var(--shadow-sm);">
                        <canvas id="worker-radar-chart"></canvas>
                    </div>
                    <div id="worker-radar-score-list" class="worker-radar-score-list"></div>
                    <div id="worker-radar-breakdown" class="worker-radar-breakdown"></div>
                    <div style="margin-top:24px; font-size:0.85rem; color:var(--text-light); text-align:left; background:#eff6ff; padding:18px; border-radius:12px; border:1px solid #bae6fd;">
                        <p style="font-weight:900; color:var(--primary); margin-bottom:10px; font-size:0.9rem;"><i class="fa-solid fa-circle-info"></i> レーダーチャートの見方</p>
                        各項目のスコアは、その分野（作業区分）の全タスク数に対して、作業員がどれだけ習熟しているかを数値化したものです。<br>
                        <ul style="margin-top:8px; padding-left:20px;">
                            <li><b>○ (単独可能)</b> … 1.0点</li>
                            <li><b>△ (サポート要)</b> … 0.5点</li>
                        </ul>
                        自動○（経験あり）の段階では加点しません。○・△の評価を付けるとグラフに反映されます。
                    </div>
                </div>
            `;
            setTimeout(() => this.renderWorkerRadarChart('worker-radar-chart', workerName), 100);
        });
    }

    renderWorkerRadarChart(canvasId, workerName) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return;

        const { workers, allTaskEntries, skillEvals, workerTasks, getEffectiveVal } = this._lastSkillData || {};
        if (!allTaskEntries) return;

        const catLabels = { 
            machine: '機械修理', 
            electric: '電気系修理', 
            adjust: '調整・設定', 
            parts: '部品交換', 
            clean: '清掃・給油', 
            other: 'その他' 
        };
        const categories = Object.keys(catLabels);
        
        const getPoint = (val) => {
            if (val === '○') return 1.0;
            if (val === '△') return 0.5;
            return 0;
        };
        const getScoreForWorker = (targetWorker, catTasks) => {
            if (!catTasks.length) return { score: 0, points: 0 };
            const points = catTasks.reduce((sum, [tk]) => sum + getPoint(getEffectiveVal(targetWorker, tk)), 0);
            return { score: Math.round((points / catTasks.length) * 100), points };
        };

        const scoreRows = categories.map(cat => {
            const catTasks = allTaskEntries.filter(([tk, info]) => info.category === cat);
            if (catTasks.length === 0) return { cat, score: 0, points: 0, total: 0 };
            const result = getScoreForWorker(workerName, catTasks);
            return { cat, score: result.score, points: result.points, total: catTasks.length };
        });
        const scores = scoreRows.map(row => row.score);
        const teamScores = categories.map(cat => {
            const catTasks = allTaskEntries.filter(([tk, info]) => info.category === cat);
            if (!catTasks.length || !workers?.length) return 0;
            const totalScore = workers.reduce((sum, worker) => sum + getScoreForWorker(worker, catTasks).score, 0);
            return Math.round(totalScore / workers.length);
        });
        const scoreList = document.getElementById('worker-radar-score-list');
        if (scoreList) {
            scoreList.innerHTML = scoreRows.map(row => `
                <div class="${row.total > 0 && row.total < 3 ? 'low-data' : ''}">
                    <span>${catLabels[row.cat]}</span>
                    <b>${row.score}%</b>
                    <small>${row.points}/${row.total}${row.total > 0 && row.total < 3 ? ' / データ少' : ''}</small>
                </div>
            `).join('');
        }
        const breakdown = document.getElementById('worker-radar-breakdown');
        if (breakdown) {
            breakdown.innerHTML = categories.map(cat => {
                const catTasks = allTaskEntries.filter(([tk, info]) => info.category === cat);
                if (!catTasks.length) return '';
                const rows = catTasks.map(([tk, info]) => {
                    const val = getEffectiveVal(workerName, tk);
                    const manual = (skillEvals[workerName] || {})[tk];
                    const source = manual ? '手入力' : (workerTasks?.[workerName]?.[tk]?.count > 0 ? '自動○・経験あり（未評価）' : '未記録');
                    const label = info.label || tk.split('__')[0] || 'タスク';
                    return `
                        <li class="${val === '○' ? 'ok' : (val === '△' ? 'support' : 'none')}">
                            <b>${this.escapeHtml(val || (workerTasks?.[workerName]?.[tk]?.count ? "○" : "未"))}</b>
                            <span>${this.escapeHtml(label)}</span>
                            <em>${source}</em>
                        </li>
                    `;
                }).join('');
                return `
                    <details>
                        <summary>
                            <span>${catLabels[cat]}</span>
                            <b>${scoreRows.find(row => row.cat === cat)?.score || 0}%</b>
                        </summary>
                        <ul>${rows}</ul>
                    </details>
                `;
            }).join('');
        }

        new Chart(ctx, {
            type: 'radar',
            data: {
                labels: categories.map(c => catLabels[c]),
                datasets: [
                    {
                        label: `${workerName} さん`,
                        data: scores,
                        backgroundColor: 'rgba(37, 99, 235, 0.15)',
                        borderColor: 'rgb(37, 99, 235)',
                        borderWidth: 3,
                        pointBackgroundColor: 'rgb(37, 99, 235)',
                        pointBorderColor: '#fff',
                        pointRadius: 4,
                        pointHoverRadius: 6
                    },
                    {
                        label: 'チーム平均',
                        data: teamScores,
                        backgroundColor: 'rgba(100, 116, 139, 0.06)',
                        borderColor: 'rgba(100, 116, 139, 0.75)',
                        borderWidth: 2,
                        borderDash: [6, 4],
                        pointBackgroundColor: 'rgba(100, 116, 139, 0.85)',
                        pointBorderColor: '#fff',
                        pointRadius: 3,
                        pointHoverRadius: 5
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    r: {
                        angleLines: { color: '#e2e8f0' },
                        grid: { color: '#e2e8f0' },
                        min: 0,
                        max: 100,
                        ticks: { stepSize: 20, font: { size: 10, weight: '700' }, backdropColor: 'rgba(255,255,255,0.8)', color: '#475569' },
                        pointLabels: { font: { size: 12, weight: '900' }, color: '#475569' }
                    }
                },
                plugins: {
                    legend: { display: true, position: 'bottom', labels: { boxWidth: 14, font: { size: 11, weight: '700' } } }
                }
            }
        });
    }

    toggleSkillFit() {
        this.skillFitAll = !this.skillFitAll;
        const btn = document.getElementById('btn-skill-fit');
        if (btn) {
            btn.classList.toggle('active', this.skillFitAll);
            btn.innerHTML = this.skillFitAll ? '<i class="fa-solid fa-arrows-left-right"></i> スクロールに戻す' : '<i class="fa-solid fa-arrows-left-right-to-line"></i> 全員表示';
        }
        this.renderWorkers();
    }

    getSkillTrendData(selectedWorker, now = new Date()) {
        const { workers, workerTasks, allTaskEntries, skillEvals } = this._lastSkillData;
        const targetWorkers = selectedWorker ? [selectedWorker] : workers;
        const ratings = new Map(targetWorkers.map(worker => [worker, new Map()]));
        const snapshot = { skillEvaluations: skillEvals, skillEvaluationHistory: store.activeData.skillEvaluationHistory };
        MaintenanceStore.initializeSkillEvaluationHistory(snapshot, store.data.settings?.lastSuccessfulSaveAt);
        const changes = [...(snapshot.skillEvaluationHistory || [])].sort((a, b) => a.date.localeCompare(b.date));
        const firstRating = new Map();
        for (const change of changes) {
            if (!firstRating.has(change.taskKey)) firstRating.set(change.taskKey, change.date);
        }
        const today = this.getLocalDateString(now);
        const dataPoints = [];
        let nextChange = 0;
        for (let offset = 11; offset >= 0; offset--) {
            const monthEnd = new Date(now.getFullYear(), now.getMonth() - offset + 1, 0);
            const asOf = offset === 0 ? today : this.getLocalDateString(monthEnd);
            while (nextChange < changes.length && changes[nextChange].date <= asOf) {
                const { worker, taskKey, value } = changes[nextChange++];
                ratings.get(worker)?.set(taskKey, normalizeRating(value));
            }
            let total = 0, experienced = 0, qualified = 0;
            for (const [key, info] of allTaskEntries) {
                const firstEvaluation = firstRating.get(key);
                if ((info.availableSince || today) > asOf && (!firstEvaluation || firstEvaluation > asOf)) continue;
                total++;
                let hasExperience = false, canWorkAlone = false;
                for (const worker of targetWorkers) {
                    const first = workerTasks[worker]?.[key]?.firstDate;
                    const worked = !!first && first <= asOf;
                    const evaluation = ratings.get(worker).get(key);
                    hasExperience ||= worked;
                    canWorkAlone ||= evaluation === '○';
                    if (hasExperience && canWorkAlone) break;
                }
                if (hasExperience) experienced++;
                if (canWorkAlone) qualified++;
            }
            const rate = count => total ? Number((100 * count / total).toFixed(1)) : null;
            dataPoints.push({ label: `${monthEnd.getMonth() + 1}月`, experience: rate(experienced), qualified: rate(qualified) });
        }
        return dataPoints;
    }

    renderSkillTrendGraph(selectedWorker = null) {
        if (!this._lastSkillData) return;
        const { workers } = this._lastSkillData;
        const dataPoints = this.getSkillTrendData(selectedWorker);

        this.openModal('skill-trend', `スキル習得の成長推移 (${selectedWorker || 'チーム全体'})`, () => {
            const content = document.getElementById('modal-content');
            
            const workerBtns = [null, ...workers].map(w => {
                const label = w || 'チーム全体';
                const isActive = selectedWorker === w;
                const style = isActive 
                    ? 'background:var(--primary); color:white; border-color:var(--primary);' 
                    : 'background:white; color:var(--text-main); border-color:var(--border);';
                return `<button class="secondary-btn" style="padding:4px 12px; font-size:0.75rem; border-radius:99px; ${style}" 
                        data-worker="${this.escapeHtml(w || '')}" onclick="app.renderSkillTrendGraph(this.dataset.worker || null)">${this.escapeHtml(label)}</button>`;
            }).join('');

            content.innerHTML = `
                <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:16px; padding-bottom:16px; border-bottom:1px solid var(--border);">
                    <div style="font-size:0.75rem; font-weight:900; color:var(--text-light); width:100%; margin-bottom:8px;">分析対象の切り替え:</div>
                    ${workerBtns}
                </div>
                <div style="background:var(--primary-light); color:var(--primary); padding:10px; border-radius:8px; margin-bottom:20px; font-size:0.75rem; font-weight:700; line-height:1.4;">
                    <i class="fa-solid fa-circle-info"></i> 各月末（今月は今日）の対象スキルのうち、実施経験がある割合と、単独で作業できる割合です。実施経験率は作業履歴、単独可能率はその時点で「○」の評価が付いたスキルから計算します。
                </div>
                <div style="height:350px; width:100%;">
                    <canvas id="skillTrendChart"></canvas>
                </div>
            `;

            const ctx = document.getElementById('skillTrendChart').getContext('2d');
            new Chart(ctx, {
                type: 'line',
                data: {
                    labels: dataPoints.map(d => d.label),
                    datasets: [
                        { label: '実施経験率', data: dataPoints.map(d => d.experience), borderColor: '#2563eb', pointStyle: 'circle' },
                        { label: '単独可能率', data: dataPoints.map(d => d.qualified), borderColor: '#7c3aed', borderDash: [6, 4], pointStyle: 'triangle' }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: true, labels: { usePointStyle: true } },
                        tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}  ${ctx.parsed.y}%` } },
                        datalabels: { display: false }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            max: 100,
                            ticks: { callback: (v) => v + '%' }
                        }
                    }
                }
            });

            const footer = document.querySelector('.modal-footer');
            if (footer) footer.innerHTML = `<button class="secondary-btn" onclick="app.closeModal()">閉じる</button>`;
        });
    }
    }

    for (const name of Object.getOwnPropertyNames(MaintenanceAppSkillMethods.prototype)) {
        if (name !== 'constructor') {
            MaintenanceApp.prototype[name] = MaintenanceAppSkillMethods.prototype[name];
        }
    }
})();
