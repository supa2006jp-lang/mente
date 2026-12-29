(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const prefix = 'maintenance-edit-draft-v1:';
    const writer = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
    const controllers = new Map();
    const names = { todo: 'ToDo', 'edit-history': '履歴の編集', sudden: '突発対応', complete: '完了報告' };
    const fieldNames = { machines: '機械一覧', tasks: 'メンテナンス予定', history: 'メンテナンス履歴', photos: '添付写真', replacedParts: '使用部品', partsMaster: '部品マスター', localTodos: 'ToDo', departments: '部署一覧', settings: '設定', deptData: '部署データ', currentDepartmentId: '現在の部署', memos: '日別メモ' };
    const clone = value => JSON.parse(JSON.stringify(value));
    const el = (tag, text, parent) => { const node = document.createElement(tag); if (text) node.textContent = text; parent?.append(node); return node; };
    function button(parent, text, action) { const b = el('button', text, parent); b.type = 'button'; b.className = 'secondary-btn'; b.onclick = action; return b; }
    function download(value, name) {
        const url = URL.createObjectURL(new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' }));
        const a = el('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 30000);
    }
    function dialog(title) {
        const d = el('dialog', '', document.body); d.className = 'edit-safety-dialog';
        el('h3', title, d); button(d, '閉じる', () => d.close()); d.addEventListener('close', () => d.remove()); d.showModal(); return d;
    }
    // Untagged drafts predate ledger separation. Only the original ledger can see them.
    function inLedger(draft, database = store) {
        return (draft.database ?? database.primaryDatabase ?? store.primaryDatabase) === database.DB_NAME;
    }
    const resumeKey = 'maintenance-open-draft-after-switch-v1';
    function listDrafts(database = store) {
        const result = [];
        try {
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i); if (!key?.startsWith(prefix)) continue;
                try { const d = JSON.parse(localStorage.getItem(key)); if (d?.version === 1 && inLedger(d, database) && Object.hasOwn(names, d.type) && d.state && typeof d.department === 'string') result.push({ ...d, key }); } catch (_) {}
            }
        } catch (_) {}
        return result.sort((a, b) => b.at - a.at);
    }
    function draftField(draft, id) {
        return draft.state.fields?.find(field => field.key === 'id:' + id)?.value;
    }
    function draftScheduledDate(draft) {
        return draftField(draft, 'c-scheduled-date') ?? draftField(draft, 'c-date') ?? '';
    }
    function sameShiftSource(a, b) {
        if (!a || !b) return !a && !b;
        return a.departmentId === b.departmentId && a.dateStr === b.dateStr && a.bucket === b.bucket && a.rowId === b.rowId;
    }
    function fields(root) {
        return [...root.querySelectorAll('input,select,textarea')].filter(f => !f.closest('.edit-safety-note,.edit-save-error,.record-reuse') && !['file', 'search', 'password'].includes(f.type) && !f.closest('#s-parts-container'));
    }
    function fieldKey(f, i) { return f.id ? 'id:' + f.id : [f.tagName, f.type, f.name, f.value && ['radio', 'checkbox'].includes(f.type) ? f.value : '', i].join(':'); }
    function capture(c) {
        const duration = c.root.querySelector('#s-work-time,#e-work-time');
        const completionDate = c.type === 'complete' && c.root.querySelector('#c-date');
        return {
            ...(duration ? {
                workTimeManualOverride: duration.dataset.manualOverride === 'true',
                machineDefaults: [...c.root.querySelectorAll('[data-machine-default]')].filter(f => f.dataset.machineDefault === f.value).map(f => f.id)
            } : {}),
            ...(completionDate ? { occurrenceManual: completionDate.dataset.occurrenceManual === 'true' } : {}),
            fields: fields(c.root).map((f, i) => ({ key: fieldKey(f, i), value: ['checkbox', 'radio'].includes(f.type) ? f.checked : f.multiple ? [...f.selectedOptions].map(o => o.value) : f.value })),
            parts: [...c.root.querySelectorAll('#s-parts-container .part-row')].map(row => ({
                ...Object.fromEntries(['name', 'model', 'count', 'unit', 'price'].map(key => [key, row.querySelector('.p-' + key)?.value || ''])),
                ...(row.querySelector('.p-stock-condition')?.value === 'used' && { stockCondition: 'used' }),
                priceMode: row.dataset.priceMode
            })),
            photos: c.type === 'todo' ? [] : clone(window.app?._tempPhotos || []),
            ...(c.tipsSource ? { tipsSource: c.tipsSource } : {}),
            ...(c.shiftSource ? { shiftSource: c.shiftSource } : {})
        };
    }
    // Use the same portable record for a single draft and for full-ledger backups.
    // The local storage key and database identity never come from the imported file.
    function portableDraft({ type, entity, department, departmentName, at, baseSavedAt, state }) {
        return { version: 1, type, entity, department, departmentName, at: at ?? Date.now(), baseSavedAt: baseSavedAt ?? null, state };
    }
    const draftKey = () => prefix + writer + ':' + Math.random().toString(36).slice(2);
    const fingerprint = d => JSON.stringify([d.department, d.type, d.entity, d.state]);
    // A picker or input form may stay open while another tab edits this draft.
    function currentDraftRaw(draft) {
        try {
            const raw = localStorage.getItem(draft.key);
            const saved = raw && JSON.parse(raw);
            return saved && inLedger(saved) && saved.at === draft.at && fingerprint(saved) === fingerprint(draft) ? raw : null;
        } catch { return null; }
    }
    function discardDraft(draft) {
        if (!confirm('この下書きを削除しますか？保存済みの記録は残ります。')) return false;
        if (!currentDraftRaw(draft)) {
            alert('下書きが変更されています。下書き一覧を開き直してください。');
            return false;
        }
        localStorage.removeItem(draft.key);
        refreshDraftButton();
        return true;
    }
    const record = value => value != null && typeof value === 'object' && !Array.isArray(value);
    const text = value => typeof value === 'string';
    const identifier = value => (text(value) && value.length > 0) || Number.isFinite(value);
    function checkDraft(ok) {
        if (!ok) throw new Error('入力途中の下書きの形式が正しくありません。元のファイルを確認してください。');
    }
    function validPhoto(photo) {
        const image = text(photo) ? photo : photo?.src;
        if (image) return store.isImageDataUrl(image) && /^[a-z0-9+/]+={0,2}$/i.test(image.slice(image.indexOf(',') + 1));
        return record(photo) && (identifier(photo.photoManagerId)
            || (photo.source === 'photoManager' && identifier(photo.id))
            || (photo.source === 'photoManagerVideo' && identifier(photo.videoId)));
    }
    function validateDraft(d) {
        checkDraft(record(d) && d.version === 1 && text(d.type) && Object.hasOwn(names, d.type)
            && text(d.department) && d.department && text(d.entity) && record(d.state)
            && (d.departmentName == null || text(d.departmentName))
            && (d.at == null || (Number.isFinite(d.at) && Number.isFinite(new Date(d.at).getTime()))));
        const s = d.state;
        const keys = new Set();
        checkDraft(Array.isArray(s.fields) && Array.isArray(s.parts) && Array.isArray(s.photos));
        for (const field of s.fields) {
            checkDraft(record(field) && text(field.key) && !keys.has(field.key)
                && (text(field.value) || typeof field.value === 'boolean' || (Array.isArray(field.value) && field.value.every(text))));
            keys.add(field.key);
        }
        const identity = { todo: 'kt-task-id', complete: 'c-task-id', 'edit-history': 'e-h-id' }[d.type];
        if (identity) checkDraft(draftField(d, identity) === d.entity);
        if (d.type === 'complete' || d.type === 'edit-history') checkDraft(!!d.entity);
        if (d.type === 'sudden') checkDraft(!d.entity);
        const required = { todo: 'kt-task-title', complete: 'c-date', sudden: 's-content', 'edit-history': 'e-symptom' };
        checkDraft(text(draftField(d, required[d.type])));
        checkDraft(s.photos.every(validPhoto) && s.parts.every(part => record(part) && text(part.name)
            && ['model', 'unit', 'priceMode', 'stockCondition'].every(k => part[k] == null || text(part[k]))
            && ['count', 'price'].every(k => part[k] == null || text(part[k]) || Number.isFinite(part[k]))));
        if (s.tipsSource != null) checkDraft(d.type === 'todo' && !d.entity && identifier(s.tipsSource.id));
        if (s.shiftSource != null) checkDraft(d.type === 'sudden' && String(s.shiftSource.departmentId) === d.department
            && text(s.shiftSource.dateStr) && MaintenanceStore.validOrderDay(s.shiftSource.dateStr)
            && ['early', 'late', 'night', 'sharedRows'].includes(s.shiftSource.bucket) && identifier(s.shiftSource.rowId));
        return portableDraft(d);
    }
    P.inspectEditDraftBackup = function (manifest, data) {
        if (manifest == null) return [];
        checkDraft(manifest.version === 1 && Array.isArray(manifest.drafts) && record(data?.deptData));
        return manifest.drafts.map(raw => {
            const draft = validateDraft(raw);
            const dept = data.departments?.find(d => String(d.id) === draft.department);
            if (!dept || !Object.hasOwn(data.deptData, draft.department)
                || (draft.departmentName && draft.departmentName !== dept.name)) {
                throw new Error('下書きの部署名または部署IDが一致しません。取り込み先の管理帳と部署を確認してください。');
            }
            draft.departmentName = dept.name;
            return draft;
        });
    };
    P.collectEditDraftBackup = function (database = store) {
        const departments = new Map(database.data.departments.map(d => [String(d.id), d.name]));
        const drafts = listDrafts(database).filter(d => departments.has(d.department))
            .map(d => portableDraft({ ...d, departmentName: departments.get(d.department) }));
        if (!drafts.length) return null;
        const manifest = { version: 1, drafts };
        this.inspectEditDraftBackup(manifest, database.data);
        return manifest;
    };
    P.restoreEditDraftBackup = function (manifest, database = store) {
        const drafts = this.inspectEditDraftBackup(manifest, database.data);
        const existing = new Set(listDrafts(database).map(fingerprint));
        const additions = [];
        const rollback = () => {
            for (const [key, raw] of additions) if (localStorage.getItem(key) === raw) localStorage.removeItem(key);
            refreshDraftButton();
        };
        try {
            for (const draft of drafts) {
                const signature = fingerprint(draft);
                if (existing.has(signature)) continue;
                const key = draftKey(), raw = JSON.stringify({ ...draft, database: database.DB_NAME });
                if (localStorage.getItem(key) != null) throw new Error('下書きの保存先が重複しました。');
                localStorage.setItem(key, raw);
                additions.push([key, raw]);
                if (localStorage.getItem(key) !== raw) throw new Error('書き込みを確認できませんでした。');
                existing.add(signature);
            }
        } catch (error) {
            rollback();
            throw new Error('下書きを追加できませんでした。端末の空き容量を確認してください。' + error.message);
        }
        refreshDraftButton();
        return { count: additions.length, skipped: drafts.length - additions.length, rollback };
    };
    P.restoreBackupDrafts = async function (payload, database) {
        const tips = payload.tipsDrafts && await this.restoreTipsDraftBackup(payload.tipsDrafts, database);
        let edits, stocktake, memos;
        const rollback = async () => {
            try { memos?.rollback(); }
            finally {
                try { stocktake?.rollback(); }
                finally { try { edits?.rollback(); } finally { await tips?.rollback(); } }
            }
        };
        try {
            edits = payload.editDrafts && this.restoreEditDraftBackup(payload.editDrafts, database);
            stocktake = payload.stocktakeDrafts && this.restoreStocktakeBackup(payload.stocktakeDrafts, database);
            memos = payload.memoDrafts && this.restoreMemoDraftBackup(payload.memoDrafts, database);
            return { tips, edits, stocktake, memos, rollback };
        } catch (error) {
            await rollback();
            throw error;
        }
    };
    P.importEditDraftFile = function (raw, dialog) {
        if (this._fullImportInProgress || this._draftImportInProgress || store.storageLock || store.recoveryFile) {
            throw new Error('保存状態を確認してから、通常の管理帳で下書きを取り込んでください。');
        }
        // Legacy downloads from the input form include the department ID but no name or timestamp.
        const manifest = { version: 1, drafts: [raw] };
        const [draft] = this.inspectEditDraftBackup(manifest, store.data);
        const sample = ['kt-task-title', 'e-symptom', 's-content', 'c-notes', 'c-scheduled-date']
            .map(id => draftField(draft, id)).find(value => text(value) && value.trim());
        if (!confirm([draft.departmentName + ' ／ ' + names[draft.type], sample?.slice(0, 100),
            !raw.departmentName && '旧形式のため部署IDだけで照合しました。取り込み先を確認してください。',
            'この管理帳に下書きだけを追加しますか？ 登録済みの記録は変更しません。'].filter(Boolean).join('\n'))) return;
        const added = this.restoreEditDraftBackup(manifest);
        dialog?.close();
        this.openEditDrafts();
        this.showToast(added.count ? '下書きを追加しました。「開く」から復元できます。' : '同じ下書きがあるため追加していません。', 'info');
        return added;
    };
    function saveDraft(c) {
        if (!c || c.saving || c.finished || !c.root.isConnected) return true;
        try {
            const state = capture(c), serialized = JSON.stringify(state);
            // A restored draft already has a durable copy until the form changes.
            if (!c.key && c.originDraft && serialized === c.originDraft.state) {
                const unchanged = localStorage.getItem(c.originDraft.key) === c.originDraft.raw;
                if (c.last !== serialized || c.durable !== unchanged) {
                    c.status.textContent = unchanged ? '下書きを復元しました。変更すると自動保存します。'
                        : '元の下書きが変更されました。この画面の内容を残すにはファイルに出力してください。';
                    c.durable = unchanged;
                    c.last = serialized;
                }
                return unchanged;
            }
            if (serialized === c.initial) {
                if (c.key) localStorage.removeItem(c.key);
                c.last = ''; c.durable = false; c.status.textContent = '入力すると下書きを保存します。'; refreshDraftButton(); return true;
            }
            if (serialized === c.last && c.durable && localStorage.getItem(c.key)) return true;
            const d = { version: 1, database: c.database, type: c.type, entity: c.entity, department: c.department, departmentName: c.departmentName, at: Date.now(), baseSavedAt: c.baseSavedAt, state };
            c.key ||= draftKey();
            localStorage.setItem(c.key, JSON.stringify(d));
            c.last = serialized; c.durable = true;
            c.status.textContent = '下書き保存済み。このブラウザーで再開できます。';
            refreshDraftButton(); return true;
        } catch (_) {
            c.durable = false; c.status.textContent = '下書きを保存できません。入力画面を閉じず、保存領域の空き容量を確認してください。'; return false;
        }
    }
    function refreshDraftButton() {
        let b = document.getElementById('edit-drafts-button');
        if (!b) {
            const host = document.querySelector('.header-right'); if (!host) return;
            b = button(host, '', () => window.app.openEditDrafts()); b.id = 'edit-drafts-button';
        }
        const tips = window.app?.listTipsInputDrafts?.().length || 0;
        const n = listDrafts().length + tips + (window.app?.currentMemoDrafts?.().length || 0);
        b.textContent = n ? '下書き ' + n + '件' : '下書き'; b.hidden = false;
        b.title = '入力途中の下書きを開く・ファイルから復元（現在のTIPS表示先 ' + tips + '件）';
    }
    P.refreshEditDrafts = refreshDraftButton;
    P.startEditDraft = function (root, type) {
        if (!root || !names[type]) return;
        const old = controllers.get(root); if (old) this.endEditDraft(root);
        const entity = root.querySelector(type === 'todo' ? '#kt-task-id' : type === 'edit-history' ? '#e-h-id' : '#c-task-id')?.value || '';
        const department = String(store.data.currentDepartmentId);
        const note = el('div'); note.className = 'edit-safety-note'; note.setAttribute('role', 'status');
        const host = root.querySelector('.kt-todo-modal,#modal-content') || root; host.prepend(note);
        const status = el('span', '入力途中の内容をこのブラウザーに下書き保存します。', note);
        const c = { root, type, database: store.DB_NAME, entity, department, departmentName: store.data.departments?.find(d => String(d.id) === department)?.name || department, baseSavedAt: store.lastSuccessfulSaveAt, status };
        if (type === 'todo' && !entity && root._tipsSource) c.tipsSource = root._tipsSource;
        if (type === 'sudden' && this._pendingShiftSuddenRegistration) {
            const { departmentId, dateStr, bucket, rowId } = this._pendingShiftSuddenRegistration;
            c.shiftSource = { departmentId, dateStr, bucket, rowId };
        }
        c.initial = JSON.stringify(capture(c)); controllers.set(root, c);
        c.listener = () => saveDraft(c); root.addEventListener('input', c.listener); root.addEventListener('change', c.listener);
        c.timer = setInterval(c.listener, 1000); // Also capture photo rotations and programmatic field changes.
        const planned = root.querySelector('#c-scheduled-date');
        const requested = this._draftToRestore;
        const matches = draft => draft && inLedger(draft) && inLedger(c) && draft.type === type && draft.entity === entity && draft.department === department
            && (type !== 'todo' || JSON.stringify(draft.state.tipsSource) === JSON.stringify(c.tipsSource))
            && (type !== 'sudden' || sameShiftSource(draft.state.shiftSource, c.shiftSource))
            && (type !== 'complete' || String(this.findScheduledTask(entity, draftField(draft, 'c-machine-id'))?.machineId ?? '') === root.querySelector('#c-machine-id')?.value)
            && (type !== 'complete' || (planned?.value && draftScheduledDate(draft) === planned.value)
                || (draft === requested && !draftScheduledDate(draft)));
        const existing = requested || listDrafts().find(matches);
        this._draftToRestore = null;
        if (matches(existing)) {
            const target = type === 'complete' ? `予定日 ${draftScheduledDate(existing) || '未設定'} の下書き` : '下書き';
            status.textContent = `${target}があります（${new Date(existing.at).toLocaleString('ja-JP')} 保存）。`;
            if (existing.baseSavedAt !== store.lastSuccessfulSaveAt) status.textContent += ' 保存済みデータも更新されています。復元後に内容を確認してください。';
            const restore = button(note, '下書きを復元', () => {
                if (!matches(existing)) {
                    status.textContent = `この下書きの対象は予定日 ${draftScheduledDate(existing)} です。`;
                    return;
                }
                const raw = currentDraftRaw(existing.linkedDraft || existing);
                if (!raw) {
                    status.textContent = '下書きが変更されています。下書き一覧を開き直してください。';
                    return;
                }
                c.saving = true;
                const parts = root.querySelector('#s-parts-container');
                if (parts) {
                    const original = type === 'edit-history' && store.activeData.history.find(record => String(record.id) === entity);
                    parts.replaceChildren();
                    for (const part of existing.state.parts || []) {
                        let restored = part;
                        if (!part.priceMode && part.useMasterPrice && original?.replacedParts) {
                            // Older drafts stored the displayed reference as a number.
                            const key = MaintenanceStore.partIdentityKey(part.name, part.model);
                            const matches = original.replacedParts.filter(item => MaintenanceStore.partIdentityKey(item.name, item.model) === key);
                            if (matches.length && matches.every(item => String(item.price ?? '').trim() === '')) {
                                restored = { ...part, priceMode: 'reference' };
                            }
                        }
                        this.addPartRow(restored, true);
                    }
                }
                const values = new Map((existing.state.fields || []).map(f => [f.key, f.value]));
                // Apply select-dependent fields first, then restore exact values after their handlers run.
                for (let pass = 0; pass < 2; pass++) fields(root).forEach((f, i) => {
                    const value = values.get(fieldKey(f, i)); if (value === undefined) return;
                    if (['checkbox', 'radio'].includes(f.type)) f.checked = !!value;
                    else if (f.multiple) [...f.options].forEach(o => { o.selected = Array.isArray(value) && value.includes(o.value); });
                    else f.value = String(value);
                    if (!pass && f.tagName === 'SELECT') f.dispatchEvent(new Event('change', { bubbles: true }));
                });
                if (type === 'complete') {
                    if (!draftScheduledDate(existing)) planned.value = '';
                    const date = root.querySelector('#c-date');
                    // Earlier drafts stored the selected answer without its origin. Keep that choice.
                    date.dataset.occurrenceManual = String(existing.state.occurrenceManual ?? true);
                    date.dispatchEvent(new Event('change'));
                    this.updateScheduledCompletionNotice();
                }
                if (type === 'edit-history') this.updateHistoryScheduleFields();
                if (type === 'sudden' || type === 'edit-history') {
                    const prefix = type === 'sudden' ? 's' : 'e';
                    if (Array.isArray(existing.state.machineDefaults)) {
                        for (const suffix of ['line-no', 'machine-category']) {
                            const field = root.querySelector('#' + prefix + '-' + suffix);
                            if (existing.state.machineDefaults.includes(field.id)) field.dataset.machineDefault = field.value;
                            else delete field.dataset.machineDefault;
                        }
                    }
                    if (type === 'sudden') this.toggleSuddenSingleMaintenanceMode();
                    root.querySelector('#' + prefix + '-date')?.dispatchEvent(new Event('change', { bubbles: true }));
                    const duration = root.querySelector('#' + prefix + '-work-time');
                    if (duration) {
                        const manual = existing.state.workTimeManualOverride;
                        if (typeof manual === 'boolean') duration.dataset.manualOverride = String(manual);
                        else delete duration.dataset.manualOverride;
                        this.updateMaintenanceTimeFields(prefix);
                    }
                }
                if (type !== 'todo') {
                    this._tempPhotos = clone(existing.state.photos || []);
                    const preview = root.querySelector('#e-photo-previews,#s-photo-previews,#c-photo-previews');
                    if (preview) {
                        preview.replaceChildren();
                        this._tempPhotos.forEach((photo, index) => this.appendHistoryPhotoPreview(preview, photo, 80, index));
                    }
                }
                c.originDraft = { key: existing.key, raw, state: JSON.stringify(capture(c)) };
                c.key = null;
                c.last = ''; c.finished = false; c.saving = false; restore.remove(); discard.remove(); saveDraft(c);
            });
            const discard = button(note, 'この下書きを削除', () => {
                if (!discardDraft(existing.linkedDraft || existing)) return;
                restore.remove(); discard.remove(); status.textContent = '入力すると新しい下書きを保存します。';
            });
        }
        button(note, '下書きをファイルに出力', () => download(portableDraft({ ...c, state: capture(c) }), 'maintenance-draft.json'));
    };
    P.hasDurableEditDraft = function (root) { const c = controllers.get(root); return !!c && saveDraft(c) && !!c.durable; };
    P.canCloseEditDraft = function (root) {
        const c = controllers.get(root);
        return !c || saveDraft(c) || confirm('下書きを保存できていません。入力内容を破棄して閉じますか？');
    };
    P.finishEditDraft = function (root) {
        const c = controllers.get(root); if (!c) return;
        c.finished = true; if (c.key) localStorage.removeItem(c.key); refreshDraftButton();
        if (c.originDraft && localStorage.getItem(c.originDraft.key) === c.originDraft.raw) localStorage.removeItem(c.originDraft.key);
        refreshDraftButton();
    };
    P.endEditDraft = function (root, options = {}) {
        const c = controllers.get(root); if (!c) return;
        if (options.saved) this.finishEditDraft(root); else if (!options.keepSnapshot) saveDraft(c);
        clearInterval(c.timer); root.removeEventListener('input', c.listener); root.removeEventListener('change', c.listener); controllers.delete(root);
    };
    P.openEditDrafts = function () {
        const d = dialog('入力途中の下書き');
        d.classList.add('draft-manager');
        const heading = el('header');
        heading.append(d.querySelector('h3'), d.querySelector('button')); d.append(heading);
        const transfer = el('div', '', d);
        transfer.className = 'draft-transfer';
        const input = el('input', '', d);
        input.type = 'file'; input.accept = '.json'; input.hidden = true; input.id = 'edit-draft-file';
        button(transfer, '下書きファイルを取り込む', () => input.click()).className = 'primary-btn';
        el('p', 'ToDo・突発対応・完了報告・履歴編集の下書きを、登録済みの記録を変えずに追加します。', transfer);
        el('p', '下書きはこのブラウザーの管理帳ごとに保存されます。全部署の完全バックアップから戻す場合は、メニューの「取込」を選びます。', d);
        const tipsDrafts = this.listTipsInputDrafts?.() || [];
        const editDrafts = listDrafts();
        const memos = this.currentMemoDrafts?.() || [];
        if (!memos.length && !tipsDrafts.length && !editDrafts.length) el('p', '表示できる下書きはありません。', d).className = 'draft-empty';
        input.onchange = async () => {
            const file = input.files[0];
            if (!file) return;
            const database = store.DB_NAME, data = store.data;
            try {
                const raw = JSON.parse((await file.text()).replace(/^\uFEFF/, ''));
                if (database !== store.DB_NAME || data !== store.data || !d.open) return;
                if (raw?.mainData) throw new Error('全部署のバックアップは左下の「取込」で選択してください。');
                this.importEditDraftFile(raw, d);
            } catch (error) {
                alert(error instanceof SyntaxError ? '下書きのJSONファイルを選択してください。' : error.message);
            } finally { input.value = ''; }
        };
        for (const draft of memos) {
            const row = el('div','',d);
            row.className = 'edit-safety-note memo-input-draft';
            el('p','日別メモ ／ ' + draft.date + (draft.at ? ' ／ ' + new Date(draft.at).toLocaleString('ja-JP') : ''),row);
            el('p',draft.value.trim().slice(0,120) || '本文を空欄に変更',row);
            button(row,'開く',() => this.resumeMemoDraft(draft,d));
        }
        for (const draft of tipsDrafts) {
            const row = el('div', '', d);
            row.className = 'edit-safety-note tips-input-draft';
            el('p', ['TIPS', draft.label, this.formatTipsDateTime(draft.entry.at)].join(' ／ '), row);
            el('p', draft.entry.body.trim().slice(0, 120) || '本文未入力', row);
            button(row, '開く', () => this.openTipsInputDraft(draft, d));
        }
        for (const draft of editDrafts) {
            const row = el('div', '', d); row.className = 'edit-safety-note';
            el('p', `${draft.departmentName} / ${names[draft.type]} / ${new Date(draft.at).toLocaleString('ja-JP')}`, row);
            const source = draft.type === 'sudden' ? draft.state.shiftSource : null;
            if (source) {
                const shift = source.bucket === 'sharedRows' ? '貫通表示' : this.getShiftNotebookLabel?.(source.bucket)?.name;
                el('p', ['連絡帳', source.dateStr, shift].filter(Boolean).join(' / '), row);
            }
            if (draft.type === 'complete') {
                const task = this.findScheduledTask(draft.entity, draftField(draft, 'c-machine-id'), store.data.deptData?.[draft.department]?.tasks || []);
                el('p', `${task?.content || '定期点検'} / 予定日 ${draftScheduledDate(draft) || '未設定'}`, row);
            } else {
                el('p', String(draft.state.fields?.find(f => ['id:kt-task-title','id:e-symptom','id:s-content'].includes(f.key))?.value || '').slice(0, 120), row);
            }
            button(row, '開く', () => this.openSavedEditDraft(draft, d));
            button(row, 'ファイルに出力', () => download(portableDraft({ ...draft, departmentName: store.data.departments.find(dep => String(dep.id) === draft.department)?.name || draft.departmentName }), 'maintenance-draft.json'));
            button(row, '削除', () => { if (discardDraft(draft)) row.remove(); });
        }
    };
    P.resumeDraftAfterSwitch = function () {
        let target;
        try {
            const raw = sessionStorage.getItem(resumeKey);
            if (!raw) return;
            sessionStorage.removeItem(resumeKey);
            target = JSON.parse(raw);
        } catch { return; }
        if (target?.database !== store.DB_NAME || String(store.data.currentDepartmentId) !== target.department
            || !(Date.now() - target.time < 120000)) return;
        const draft = listDrafts().find(item => item.key === target.key && item.at === target.at);
        if (draft) return this.openSavedEditDraft(draft);
        this.showToast('下書きが変更されています。下書き一覧を確認してください。', 'warning');
    };
    P.openSavedEditDraft = async function (draft, d) {
        const source = draft.type === 'sudden' ? draft.state.shiftSource : null;
        if (this._safeEditBusy || this._modalSaveInProgress) return;
        if (!document.getElementById('modal-overlay')?.classList.contains('hidden') || document.getElementById('kt-todo-modal-overlay')) {
            alert('編集中の入力画面を閉じてから、下書きを開いてください。'); return;
        }
        if (!currentDraftRaw(draft)) {
            alert('下書きが変更されました。下書き一覧を開き直してください。'); return;
        }
        if (!Object.hasOwn(store.data.deptData || {}, draft.department)) { alert('元の部署がありません。下書きをファイルへ出力して確認してください。'); return; }
        const dept = store.data.deptData[draft.department];
        if (draft.type === 'complete' && !this.findScheduledTask(draft.entity, draftField(draft, 'c-machine-id'), dept.tasks || [])) {
            alert('元の機械と予定を特定できません。下書きをファイルへ出力して確認してください。'); return;
        }
        if (draft.entity && draft.type !== 'complete' && !((draft.type === 'todo' ? dept.localTodos : dept.history) || []).some(r => String(r.id) === draft.entity)) {
            alert('元の記録が削除されています。下書きをファイルへ出力して確認してください。'); return;
        }
        if (String(store.data.currentDepartmentId) !== draft.department) {
            const to = store.data.departments.find(dep => String(dep.id) === draft.department);
            if (!to || !confirm(`「${to.name}」に部署を切り替えて下書きを開きますか？`)) return;
            this._modalSaveInProgress = true;
            try {
                // Use the regular persisted switch. Carry just the chosen key across reload.
                if (!store.recoveryFile) sessionStorage.setItem(resumeKey, JSON.stringify({
                    database: store.DB_NAME, department: draft.department, time: Date.now(), key: draft.key, at: draft.at
                }));
                await this.persistDepartmentSelection(to.id);
            } catch (error) {
                try { sessionStorage.removeItem(resumeKey); } catch { /* storage unavailable */ }
                alert('部署を切り替えられませんでした。下書きは残っています。' + error.message);
                return;
            } finally { this._modalSaveInProgress = false; }
            if (!store.recoveryFile) { location.reload(); return; }
            // A temporary working file is only attached to this tab.
            this._viewSearchQueries = Object.create(null);
            this._unifiedSearchReturn = null;
            this.calLineFilter = 'all';
            this.updateDataLists();
            this.switchView('calendar', { force: true });
            this.updateTodoRequestCountBadge();
        }
        try {
            await window.maintenanceLazyFeatures?.loadNotebook();
            await window.maintenanceLazyFeatures?.loadPhotos();
        } catch {
            alert('入力画面を読み込めませんでした。下書き一覧からもう一度開いてください。'); return;
        }
        if ((d && !d.open) || !inLedger(draft) || String(store.data.currentDepartmentId) !== draft.department
            || this._modalSaveInProgress || document.getElementById('kt-todo-modal-overlay')
            || !document.getElementById('modal-overlay')?.classList.contains('hidden')) return;
        const sourceRow = source && this.getShiftSuddenSourceRow(source, draft.department);
        let requested = draft;
        if (source && !sourceRow) {
            if (!confirm('元の連絡帳の行が見つかりません。連絡帳と関連付けずに、この下書きを開きますか？')) return;
            requested = { ...draft, linkedDraft: draft, state: { ...draft.state, shiftSource: null } };
        }
        const registered = sourceRow && this.getShiftSuddenHistory(sourceRow.suddenHistoryId);
        d?.close();
        if (registered) {
            this._draftToRestore = null;
            this.openHistoryEditForm(registered.id);
            this.showToast?.('連絡帳の行に登録済みの履歴を開きました。下書きは保持されています。', 'info');
            return;
        }
        this._draftToRestore = requested;
        if (draft.type === 'todo') this.openKanbanTodoModal('todo', draft.entity, false, false,
            draft.state.tipsSource ? { source: draft.state.tipsSource } : null);
        else if (draft.type === 'edit-history') this.openHistoryEditForm(draft.entity);
        else if (draft.type === 'complete') {
            this.openCompletionForm(draft.entity, draftScheduledDate(draft), draftField(draft, 'c-date'), draftField(draft, 'c-machine-id'));
        }
        else if (sourceRow) this.openSuddenRecordModal(source.dateStr, { shiftSource: source, content: sourceRow.text || this.stripShiftNoteHtml(sourceRow.html || '') });
        else this.openSuddenRecordModal();
    };
    P.assertEditDepartment = function (root) {
        const c = controllers.get(root);
        if (c && (!inLedger(c) || c.department !== String(store.data.currentDepartmentId))) throw new Error('入力中に部署が切り替わりました。元の部署の下書きから再開してください。');
    };
    P.setEditSaving = function (root, saving) {
        if (!root) return;
        const c = controllers.get(root);
        if (saving) {
            if (c) { saveDraft(c); c.saving = true; }
            root._editDisabled = [...root.querySelectorAll('button,input,select,textarea')].map(f => [f, f.disabled]);
            root._editDisabled.forEach(([f]) => { f.disabled = true; });
        } else {
            root._editDisabled?.forEach(([f, disabled]) => { f.disabled = disabled; }); delete root._editDisabled;
            if (c) c.saving = false;
        }
    };
    P.commitFormEdit = async function (root, mutate, success) {
        if (this._safeEditBusy) return false;
        this._safeEditBusy = true;
        const c = controllers.get(root); if (c) { saveDraft(c); c.saving = true; }
        const controls = root ? [...root.querySelectorAll('button,input,select,textarea')].map(f => [f, f.disabled]) : [];
        controls.forEach(([f]) => { f.disabled = true; });
        try {
            this.assertEditDepartment(root);
            await window.maintenanceLazyFeatures?.loadNotebook();
            await store.runAtomicSaveBatch(mutate);
            this._safeEditCommitted = true; success?.(); return true;
        } catch (error) { this.showEditSaveError(error, root); return false; }
        finally { controls.forEach(([f, disabled]) => { f.disabled = disabled; }); if (c) c.saving = false; this._safeEditBusy = false; this._safeEditCommitted = false; }
    };
    P.showEditSaveError = function (error, root) {
        const host = root?.querySelector('.kt-todo-modal,#modal-content') || root || document.body;
        let panel = host.querySelector('.edit-save-error');
        if (!panel) { panel = el('div'); panel.className = 'edit-save-error'; panel.setAttribute('role', 'alert'); host.prepend(panel); }
        panel.replaceChildren();
        el('strong', '保存できませんでした。入力内容は残っています。', panel);
        el('p', error.code === 'INVALID_SAVE_SHAPE' ? 'データの形式に問題があります。問題箇所を確認・修正してから、もう一度保存してください。' : error.message, panel);
        if (error.code === 'INVALID_SAVE_SHAPE') button(panel, '問題箇所を確認・修正', () => this.openSaveStructureIssues(error));
        if (error.code === 'SHIFT_SUDDEN_ALREADY_REGISTERED') button(panel, '登録済みの履歴を開く', () => {
            if (this.requestCloseModal()) this.openHistoryEditForm(error.historyId);
        });
        if (error.code === 'SAVE_CONFLICT') button(panel, '下書きを残して最新版を開く', () => {
            const results = [...controllers.values()].map(c => saveDraft(c));
            if (results.includes(false)) { alert('下書きを保存できません。先に入力内容をファイルへ出力してください。'); return; }
            if (confirm('保存先の最新版を読み込みます。入力途中の内容は「下書き」から復元できます。続けますか？')) location.reload();
        });
        panel.scrollIntoView?.({ block: 'nearest' });
    };
    P.openSaveStructureIssues = function (error) {
        const d = dialog('保存できない箇所の確認');
        const candidate = store.cloneSaveSnapshot();
        const base = JSON.stringify(store.data);
        const issues = store.getStoredDataShapeIssues(candidate);
        el('p', '部署名・記録名を確認してください。項目を選ぶと、問題の値を確認して修正できます。元の内容は自動で書き換えません。', d);
        if (!issues.length) {
            el('p', '保存に失敗した変更は元に戻っています。入力画面の内容を確認して、もう一度保存してください。', d);
            for (const issue of error?.issues || []) el('p', issue, d);
            return;
        }
        let backup = false;
        button(d, '修正前のデータをファイルに退避', () => { download({ mainData: JSON.parse(base) }, 'maintenance-before-repair.json'); backup = true; });
        const feedback = el('p', '', d);
        for (const issue of issues) {
            const match = issue.match(/^部署 (.+?)\.([A-Za-z][\w]*(?:\[\d+\])?(?:\.[A-Za-z][\w]*(?:\[\d+\])?)?)/);
            let path = match ? ['deptData', match[1], ...match[2].replace(/\[(\d+)\]/g, '.$1').split('.')] : issue.startsWith('部署一覧') ? ['departments'] : issue.startsWith('設定') ? ['settings'] : issue.startsWith('現在の部署') ? ['currentDepartmentId'] : null;
            if (!path && issue === '部署データがありません') path = ['deptData'];
            if (!path && /^部署 (.+) がデータ形式ではありません$/.test(issue)) path = ['deptData', issue.match(/^部署 (.+) が/)[1]];
            const row = el('details', '', d); let label = issue;
            if (match) {
                const department = candidate.departments?.find?.(v => String(v.id) === match[1]);
                const item = path.length > 3 ? candidate.deptData?.[match[1]]?.[path[2]]?.[path[3]] : null;
                label = `${department?.name || match[1]} / ${fieldNames[path[2]] || path[2]}${/^\d+$/.test(path[3] || '') ? ' / ' + (Number(path[3]) + 1) + '件目' : ''}${item?.name || item?.errorContent || item?.title ? ' / ' + (item.name || item.errorContent || item.title) : ''} / ${fieldNames[path.at(-1)] || '記録の形式'}`;
            }
            el('summary', label, row); el('p', issue.replace(/\b(machines|tasks|history|photos|replacedParts|partsMaster|localTodos)\b/g, key => fieldNames[key]), row);
            if (!path || path.some(p => ['__proto__', 'constructor', 'prototype'].includes(p))) continue;
            let parent = candidate; for (const p of path.slice(0, -1)) parent = parent?.[p];
            if (!parent || typeof parent !== 'object') continue;
            el('p', '詳細修正（JSON形式）。一覧は [ ]、1件の記録や設定は { } で表します。必要な内容を残して修正してください。', row);
            const input = el('textarea', '', row); input.rows = 6; input.setAttribute('aria-label', label + 'の修正値'); input.value = JSON.stringify(parent[path.at(-1)], null, 2) ?? 'null';
            button(row, 'この修正を仮適用', () => { try { parent[path.at(-1)] = JSON.parse(input.value); feedback.textContent = `未修正の形式エラー: ${store.getStoredDataShapeIssues(candidate).length}件。最後に「修正内容を保存」を押してください。`; } catch (_) { feedback.textContent = 'JSONの形式が正しくありません。括弧や引用符を確認してください。'; } });
        }
        button(d, '修正内容を保存', async () => {
            if (!backup) { feedback.textContent = '先に修正前のデータをファイルに退避してください。'; return; }
            if (JSON.stringify(store.data) !== base) { feedback.textContent = '確認中にデータが変わりました。この画面を開き直してください。'; return; }
            const remaining = store.getStoredDataShapeIssues(candidate);
            if (remaining.length) { feedback.textContent = `まだ ${remaining.length}件の形式エラーがあります。`; return; }
            try {
                await store.runAtomicSaveBatch(() => { store.restoreSaveSnapshotInPlace(candidate, store.data); });
                feedback.textContent = '修正を保存しました。入力画面に戻って保存をやり直してください。';
            } catch (err) { feedback.textContent = err.message; }
        });
    };
    window.addEventListener('maintenance-save-status', event => {
        if (event.detail?.status !== 'error' || !window.app) return;
        const error = event.detail.error;
        if (!['SAVE_CONFLICT', 'INVALID_SAVE_SHAPE'].includes(error?.code)) return;
        const root = document.getElementById('kt-todo-modal-overlay') || (!document.getElementById('modal-overlay')?.classList.contains('hidden') ? document.getElementById('modal-container') : document.querySelector('main'));
        window.app.showEditSaveError(error, root);
    });
    window.addEventListener('pagehide', () => controllers.forEach(c => saveDraft(c)));
    window.addEventListener('storage', refreshDraftButton);
    document.addEventListener('DOMContentLoaded', () => {
        const style = el('style', '', document.head);
        style.textContent = '.edit-safety-note,.edit-save-error{padding:12px;margin:10px 0;border:1px solid #adc4da;border-radius:8px;background:#f1f6fc;color:#18334e;font-size:14px;line-height:1.6}.edit-save-error{border-color:#b45309;background:#fff7ed;color:#7c2d12}.edit-safety-note button,.edit-save-error button,.edit-safety-dialog button{margin:4px}.edit-safety-dialog{width:min(680px,94vw);max-height:85vh;overflow:auto;border:1px solid #64748b;border-radius:12px;padding:20px}.edit-safety-dialog textarea{width:100%;font-family:monospace}.edit-safety-dialog details{margin:10px 0;padding:10px;background:#f1f5f9}.edit-safety-dialog::backdrop{background:#0f172a66}';
        setTimeout(refreshDraftButton, 500);
    });
})();
