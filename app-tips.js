/**
 * TIPS page - sticky notes for small memory assists.
 */
(function () {
    const proto = MaintenanceApp.prototype;

    // Start existing and new browsers in circle view. Only explicit choices in
    // this version use these keys, so an older tab cannot reset the new view.
    const displayModeKey = 'tips_display_mode_v2';
    const mapLayoutKey = 'tips_map_layout_v2';
    const circleCardLimit = 8;
    const displayMode = value => value === 'group' || value === 'time' ? value : 'map';
    const mapLayout = value => value === 'tree' ? 'tree' : 'circle';

    proto.ensureTipsState = function () {
        const d = store.activeData || {};
        if (!Array.isArray(d.tipsNotes)) d.tipsNotes = [];
        return d.tipsNotes;
    };

    // A missing owner denotes a shared note. Keep the department's original array for writes.
    const tipOwner = note => typeof note?.owner === 'string' ? note.owner.trim() : '';
    const tipMembers = () => store.getShiftNotebookPresetMemberNames({ coreOnly: true })
        .filter(name => !store.isWorkerArchived(name));
    const ownerKey = name => name == null ? '' : 'owner:' + name;

    // Including shared cards changes what is visible, never the default destination
    // for a new card or the scope of an implicit group-wide operation.
    const withShared = app => !!app._tipsOwnerScope && app._tipsSharedFor === app._tipsOwnerScope;
    const visibleOwner = (app, name, scope = app._tipsOwnerScope) =>
        scope == null || scope === name || (!name && withShared(app));
    const displayOwner = app => app._tipsOwnerScope == null ? '全員'
        : (app._tipsOwnerScope || '共通') + (withShared(app) ? '＋共通' : '');
    const primaryTips = app => app.ensureTipsState().filter(note =>
        app._tipsOwnerScope == null || tipOwner(note) === app._tipsOwnerScope);

    proto.toggleTipsShared = function (input) {
        const owner = this._tipsOwnerScope;
        if (!owner || this._tipsSaveInProgress || this._tipsDeleteInProgress
            || this._tipsOwnerDepartment !== store.data.currentDepartmentId) {
            input.checked = withShared(this);
            return;
        }
        this.closeTipsFloatingViews();
        this._tipsSelection = null;
        this._tipsSharedFor = input.checked ? owner : null;
        this.renderTips();
    };

    proto.getOwnerTips = function (notes = this.ensureTipsState()) {
        const name = this._tipsOwnerScope;
        return name == null ? notes : notes.filter(note => visibleOwner(this, tipOwner(note)));
    };

    // An open editor can still use its original attachments while a different destination is selected.
    proto.getTipsActionNote = function (id) {
        if (this._tipsLookup) return currentLookupNote(this, this._tipsLookup, id);
        const note = this.ensureTipsState().find(item => item.id === id);
        if (!note || visibleOwner(this, tipOwner(note))) return note;
        if (this._editingTipsId === id && this._tipsOwnerDepartment === store.data?.currentDepartmentId
            && this._tipsEditingOwner === tipOwner(note)) return note;
    };

    // Values in an inline handler are first read as an HTML attribute, then as a quoted JS string.
    proto.escapeTipsAction = function (value) {
        return this.escapeHtml(this.escapeJs(value));
    };

    proto.getTipsOwnerBadge = function (note, terms = []) {
        const name = tipOwner(note);
        return `<span class="tips-owner-tag${name ? '' : ' shared'}"><i class="fa-solid fa-${name ? 'user' : 'users'}" aria-hidden="true"></i>${this.highlightTipsText(name || '共通', terms)}</span>`;
    };

    // Keep editable drafts outside saved cards. Only an all-department complete backup carries them.
    // Each open editor owns one key. Never erase another tab's newer revision.
    const draftPrefix = 'maintenance_tips_draft_v1:';
    const draftPanel = () => document.getElementById('tips-compose-panel');
    const draftScope = () => JSON.stringify([store.DB_NAME, store.data.currentDepartmentId]);
    const draftPath = entry => [entry.group, entry.branch, entry.child].filter(Boolean).join(' / ') || '未分類';
    const draftSource = note => note && [note.id, note.createdAt || '', tipOwner(note), tipGroup(note),
        tipBranch(note), tipChild(note), String(note.body || '')];
    const sameDraftSource = (entry, note) => !!note && JSON.stringify(entry.source) === JSON.stringify(draftSource(note));

    // Draft attachments are stored separately from the ledger.
    // Keep the original photo store and keys so earlier drafts remain readable.
    // An immutable media key identifies a single file selection. Typing text
    // reuses that key without rewriting the attachments or another tab's revision.
    const draftFiles = new Map();
    const newDraftId = () => globalThis.crypto?.randomUUID?.() || Date.now() + '-' + Math.random().toString(36).slice(2);
    const draftPhotoDb = 'maintenance_tips_draft_photos_v1';
    let openingDraftDb;
    function openDraftDb() {
        if (openingDraftDb) return openingDraftDb;
        openingDraftDb = new Promise((resolve, reject) => {
            const request = indexedDB.open(draftPhotoDb, 1);
            request.onupgradeneeded = () => request.result.createObjectStore('photos');
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                const db = request.result;
                db.onversionchange = () => { db.close(); openingDraftDb = null; };
                db.onclose = () => { openingDraftDb = null; };
                resolve(db);
            };
        }).catch(error => { openingDraftDb = null; throw error; });
        return openingDraftDb;
    }

    async function draftPhotoRequest(method, key, record) {
        const db = await openDraftDb();
        return new Promise((resolve, reject) => {
            const tx = db.transaction('photos', method === 'get' ? 'readonly' : 'readwrite');
            const store = tx.objectStore('photos');
            const request = method === 'put' ? store.put(record, key) : store[method](key);
            tx.oncomplete = () => resolve(request.result);
            tx.onabort = () => reject(tx.error || new Error('下書きの添付を保存できません。'));
        });
    }

    const draftFileLists = ['_tipsLocalFiles', '_tipsPhotoManagerAttachments', '_tipsAudioDatabaseAttachments', '_tipsClonedAttachments', '_tipsAttachmentEdits'];
    function sameDraftFiles(a, b) {
        if (a === b) return true;
        if (!a || !b) return false;
        return draftFileLists.every(k => (a[k]?.length || 0) === (b[k]?.length || 0)
            && (a[k] || []).every((file, i) => file === b[k][i]));
    }
    function draftAttachments(app, files) {
        if (!files) return null;
        const result = {};
        let count = 0, hasFiles = false;
        for (const k of draftFileLists) {
            result[k] = (files[k] || []).slice();
            for (const item of result[k]) {
                if (!photoFile(app, k === '_tipsAttachmentEdits' ? item.after || item.before : item)) hasFiles = true;
                count++;
            }
        }
        if (!count) return null;
        if (result._tipsClonedAttachments.length) result._tipsCloningSourceId = files._tipsCloningSourceId;
        return { files: result, hasFiles };
    }

    function discardDraftPhotos(draft) {
        const id = draft?.entry.media;
        if (!id) return;
        try {
            if (JSON.parse(localStorage.getItem(draft.key))?.media === id) return;
        } catch { return; }
        draftPhotoRequest('delete', id).catch(() => {});
    }

    function draftStatus(host) {
        const status = host?.querySelector('.tips-autosave');
        if (!status) return;
        const draft = host._tipsDraft;
        const media = draftFiles.get(draft?.key)?.media;
        status.classList.toggle('error', !!host._tipsDraftError || media?.state === 'failed');
        if (host._tipsDraftError) status.textContent = '下書きを保存できません。閉じる前に本文をコピーしてください。';
        else if (!draft) status.textContent = '';
        else if (media?.state === 'saving') status.textContent = '下書きの添付を保存中です。画面を閉じずにお待ちください。';
        else if (media?.state === 'failed') status.textContent = '添付を保存できません。'
            + (draft.entry.media ? '前回保存した添付を保持しています。' : '') + 'このタブを閉じずに登録してください。';
        else status.textContent = (media ? (draft.entry.hasFiles ? '添付を含む' : '写真を含む') + '下書きをこの端末に保存済み' : 'この端末に下書き保存済み')
            + (draft.entry.files && (!media || draft.entry.partial) ? '（写真以外はこのタブのみ）' : '');
        if (host === draftPanel()) {
            const copy = document.querySelector('#tips-body-editor-modal .tips-autosave');
            if (copy) copy.textContent = status.textContent;
        }
    }

    // Publish the new media key only after IndexedDB commits. Typing and
    // switching between editors can change the text revision during the write.
    function writeDraftPhotos(app, host, draft, media, files) {
        const { key } = draft;
        const removeCandidate = () => discardDraftPhotos({ key, entry: { media: media.id } });
        const finish = stored => {
            const pending = draftFiles.get(key);
            if (pending?.media !== media) {
                if (stored) removeCandidate();
                return;
            }
            const active = pending.draft;
            media.state = 'failed';
            if (stored) {
                try {
                    if (localStorage.getItem(key) === active.raw) {
                        const previous = active.entry;
                        const entry = { ...previous, media: media.id, partial: pending.partial };
                        delete entry.photoPending;
                        delete entry.durablePhotos;
                        const raw = JSON.stringify(entry);
                        localStorage.setItem(key, raw);
                        pending.raw = active.raw = raw;
                        active.entry = entry;
                        media.state = 'saved';
                        if (previous.media !== media.id) discardDraftPhotos({ key, entry: previous });
                    }
                } catch { /* Keep the last complete attachment set if publishing failed. */ }
                if (media.state !== 'saved') removeCandidate();
            }
            const editor = pending.host || host;
            if (editor._tipsDraft === active) draftStatus(editor);
            else if (app.currentView === 'tips') renderTipsDrafts(app);
        };
        // Structured cloning preserves File contents, but not custom recording durations.
        const durations = files._tipsLocalFiles.map(file => Number(file.tipsDuration) || 0);
        media.write = draftPhotoRequest('put', media.id, { key, scope: draft.entry.scope, files, durations })
            .then(() => finish(true), () => finish(false));
    }

    function resumeWithPhotos(app, draft, resume) {
        const { entry, key, raw } = draft;
        if (pendingDraftFiles(draft)) return resume();
        if (entry.photoPending && !entry.media && !entry.body.trim()) {
            return app.showToast('添付の保存が完了していません。入力したタブを確認してください。', 'warning');
        }
        if (!entry.media) return resume();
        if (draft.loading) return;
        draft.loading = true;
        const data = store.data, owner = app._tipsOwnerScope;
        const valid = () => data === store.data && owner === app._tipsOwnerScope && entry.scope === draftScope()
            && readTipsDrafts(app).some(d => d.key === key && d.raw === raw);
        return draftPhotoRequest('get', entry.media).then(saved => {
            if (!valid()) return;
            if (!saved?.files || saved.key !== key || saved.scope !== entry.scope) throw new Error('missing photos');
            if (Array.isArray(saved.durations)) {
                (saved.files._tipsLocalFiles || []).forEach((file, i) => {
                    if (saved.durations[i] > 0) file.tipsDuration = saved.durations[i];
                });
            }
            if (entry.photoPending) {
                entry.photos = entry.durablePhotos;
                app.showToast('最後の添付変更は未保存です。前回保存した添付を復元します。', 'warning');
            }
            draftFiles.set(key, { data, raw, files: saved.files, fromDisk: true, media: { id: entry.media, state: 'saved' }, partial: entry.partial });
            return true;
        }).catch(() => {
            if (!valid()) return;
            if (entry.body.trim() && confirm('下書きの添付を読み込めません。元の下書きを残して本文だけ開きますか？')) {
                // The original can still be recovered if storage becomes available later.
                draft.textOnly = true;
                return true;
            }
            app.showToast('下書きの添付を読み込めません。下書きは残っています。空き容量やブラウザーの保存設定を確認してください。', 'warning');
        }).then(ready => {
            if (ready && valid()) return resume();
        }).finally(() => { draft.loading = false; delete draft.textOnly; });
    }

    function pendingDraftFiles(draft) {
        const saved = draftFiles.get(draft?.key);
        if (saved?.data === store.data && saved?.raw === draft?.raw) return saved?.files;
    }
    function formDraftFiles(app) {
        return {
            _tipsLocalFiles: [...(app._tipsLocalFiles || [])],
            _tipsPhotoManagerAttachments: [...(app._tipsPhotoManagerAttachments || [])],
            _tipsAudioDatabaseAttachments: [...(app._tipsAudioDatabaseAttachments || [])],
            _tipsClonedAttachments: [...(app._tipsClonedAttachments || [])],
            _tipsAttachmentEdits: [...(app._tipsAttachmentEdits || [])],
            _tipsCloningSourceId: app._tipsCloningSourceId || ''
        };
    }

    function readTipsDrafts(app, { database, strict = false } = {}) {
        const drafts = [];
        try {
            for (let i = 0; i < localStorage.length; ++i) {
                const key = localStorage.key(i);
                if (!key?.startsWith(draftPrefix)) continue;
                const raw = localStorage.getItem(key);
                let entry;
                try { entry = JSON.parse(raw); } catch { continue; }
                let location;
                try { location = JSON.parse(entry.scope); } catch { continue; }
                if (!Array.isArray(location) || location[0] !== (database?.DB_NAME || store.DB_NAME)) continue;
                const department = String(location[1]);
                if (database ? !Object.hasOwn(database.data.deptData, department) : entry.scope !== draftScope()) continue;
                if (!['form', 'add', 'edit', 'linked'].includes(entry.kind)
                    || !['owner','group','branch','child','body','at'].every(k => typeof entry[k] === 'string')
                    || (entry.source && !Array.isArray(entry.source))
                ) {
                    if (strict) throw new Error('読み取れないTIPSの下書きがあります。');
                    continue;
                }
                if (!database && !visibleOwner(app, entry.owner, lookupOwner(app))) continue;
                drafts.push({ key, raw, entry, department });
            }
        } catch (error) {
            if (strict) throw error;
            return [];
        }
        return drafts.sort((a, b) => b.entry.at.localeCompare(a.entry.at));
    }

    // Complete backups only. Never use a key, database name or app property from the input file.
    const draftFields = ['kind', 'at', 'owner', 'group', 'branch', 'child', 'body', 'source', 'links', 'linkSource',
        'files', 'hasFiles', 'photos', 'photoSource', 'quality', 'partial'];
    const portableEntry = entry => Object.fromEntries(draftFields.filter(k => entry[k] != null).map(k => [k, entry[k]]));
    const invalidDraft = () => { throw new Error('TIPSの下書きまたは添付の形式が正しくありません。元のバックアップを確認してください。'); };
    const draftFingerprint = (department, entry) => JSON.stringify([department, portableEntry(entry)]);

    function validateDraftAttachment(file) {
        if (!file || typeof file !== 'object' || Array.isArray(file)
            || (file.name != null && typeof file.name !== 'string')
            || (file.mediaKey != null && (typeof file.mediaKey !== 'string' || /^(?:maintenance_|image:)/.test(file.mediaKey)))
            || (file.dataUrl != null && (typeof file.dataUrl !== 'string' || (file.dataUrl && !/^data:[^,]*,/i.test(file.dataUrl))))
            || Object.keys(file).some(key => ['__proto__', 'prototype', 'constructor'].includes(key))) invalidDraft();
    }

    proto.inspectTipsDraftBackup = function (manifest, databaseData) {
        if (manifest == null) return [];
        if (manifest.version !== 1 || !Array.isArray(manifest.drafts) || !databaseData?.deptData) invalidDraft();
        for (const draft of manifest.drafts) {
            const entry = draft?.entry, files = draft?.files;
            if (!entry || typeof draft.department !== 'string' || !Object.hasOwn(databaseData.deptData, draft.department)
                || !['form','edit','add','linked'].includes(entry.kind) || !Number.isFinite(Date.parse(entry.at))
                || !['at','owner','group','branch','child','body'].every(key => typeof entry[key] === 'string')
                || ['hasFiles', 'files', 'partial'].some(k => entry[k] != null && typeof entry[k] !== 'boolean')
                || (entry.source != null && (!Array.isArray(entry.source)
                    || !entry.source.every(value => typeof value === 'string' || typeof value === 'number')))
                || Object.keys(entry).some(key => !draftFields.includes(key))
                || ['links', 'linkSource'].some(key => entry[key] && !Array.isArray(entry[key]))) invalidDraft();
            if (!files) {
                if (entry.files && !entry.partial) invalidDraft();
                continue;
            }
            if (!entry.files || !draftFileLists.every(key => Array.isArray(files[key]))
                || Object.keys(files).some(k => !draftFileLists.includes(k) && k !== '_tipsCloningSourceId')
                || (files._tipsCloningSourceId != null && typeof files._tipsCloningSourceId !== 'string')) invalidDraft();
            for (const local of files._tipsLocalFiles) {
                if (!local || typeof local.name !== 'string' || typeof local.type !== 'string'
                    || typeof local.bytes !== 'string' || !Number.isSafeInteger(local.size) || local.size < 0
                    || (local.lastModified != null && !Number.isFinite(local.lastModified))
                    || (local.duration != null && (!Number.isFinite(local.duration) || local.duration < 0))
                    || local.bytes.length !== 4 * Math.ceil(local.size / 3)
                    || !/^[A-Za-z0-9+/]*={0,2}$/.test(local.bytes)
                    || local.bytes.length / 4 * 3 - (local.bytes.endsWith('==') ? 2 : local.bytes.endsWith('=') ? 1 : 0) !== local.size) invalidDraft();
            }
            for (const key of draftFileLists.slice(1, -1)) files[key].forEach(validateDraftAttachment);
            for (const edit of files._tipsAttachmentEdits) {
                if (!Number.isInteger(edit?.index) || edit.index < 0) invalidDraft();
                validateDraftAttachment(edit.before);
                if (edit.after) validateDraftAttachment(edit.after);
            }
        }
        return manifest.drafts;
    };

    async function packDraftFiles(app, draft, estimate = false, onBroken = null) {
        const { key, entry } = draft;
        const pending = pendingDraftFiles(draft);
        const saved = pending ? { files: pending } : entry.media ? await draftPhotoRequest('get', entry.media) : null;
        if (!pending && entry.media && (!saved?.files || saved.key !== key || saved.scope !== entry.scope)) {
            throw new Error('TIPSの下書きの添付を読み取れません。下書きから再開し、添付をご確認ください。');
        }
        if (!saved) return null;
        // Copy each list without running the editor's photo classifier. A damaged
        // edit descriptor must not prevent recovery of an unrelated local file.
        const files = {};
        for (const list of draftFileLists) {
            const items = saved.files[list] ?? [];
            if (!Array.isArray(items)) {
                if (!onBroken) invalidDraft();
                onBroken();
                files[list] = [];
            } else files[list] = items.slice();
        }
        if (!draftFileLists.some(list => files[list].length)) return null;
        if (files._tipsClonedAttachments.length && saved.files._tipsCloningSourceId != null) {
            if (typeof saved.files._tipsCloningSourceId === 'string') files._tipsCloningSourceId = saved.files._tipsCloningSourceId;
            else if (onBroken) onBroken();
            else invalidDraft();
        }
        const local = [];
        for (const [i, file] of files._tipsLocalFiles.entries()) {
            try {
                if (!(file instanceof Blob)) invalidDraft();
                const duration = Number(file.tipsDuration || saved.durations?.[i]) || 0;
                if (!Number.isFinite(duration) || duration < 0) {
                    if (!onBroken) invalidDraft();
                    onBroken();
                }
                local.push({ name: file.name || '添付', type: file.type, size: file.size, lastModified: file.lastModified,
                    duration: Number.isFinite(duration) && duration >= 0 ? duration : 0,
                    bytes: estimate ? '' : await app.blobToBackupBase64(file) });
            } catch (error) {
                if (!onBroken) throw error;
                onBroken();
            }
        }
        files._tipsLocalFiles = local;
        return files;
    }

    // Only the explicit rescue download may omit a damaged attachment. Scheduled
    // and pre-import copies continue to require a complete, stable snapshot.
    async function tipsBackupRow(app, database, row, { estimate = false, warnings, mediaKeys } = {}) {
        const entry = portableEntry(row.entry);
        let lost = false;
        const markLost = () => { lost = true; };
        let files;
        try {
            files = await packDraftFiles(app, row, estimate, warnings ? markLost : null);
            if (files && warnings) {
                for (const key of draftFileLists.slice(1)) {
                    files[key] = files[key].filter(item => {
                        try {
                            if (key === '_tipsAttachmentEdits') {
                                if (!Number.isInteger(item?.index) || item.index < 0) invalidDraft();
                                validateDraftAttachment(item.before);
                                if (item.after) validateDraftAttachment(item.after);
                            } else validateDraftAttachment(item);
                            if (mediaKeys && [...app.getSeparateMediaReferenceKeys(item)].some(k => !mediaKeys.has(k))) invalidDraft();
                            return true;
                        } catch { markLost(); return false; }
                    });
                }
                if (!draftFileLists.some(key => files[key].length)) files = null;
            }
            if (!estimate && files) app.inspectTipsDraftBackup({version:1,drafts:[{department:row.department,entry,files}]},database.data);
        } catch (error) {
            if (!warnings) throw error;
            files = null;
            markLost();
        }
        if (row.entry.photoPending && !pendingDraftFiles(row)) {
            entry.photos = row.entry.durablePhotos;
            entry.partial = true;
        }
        if (entry.files && !files) entry.partial = true;
        if (lost || entry.partial && !files) {
            // Photo positions from the original set must never attach to different images.
            delete entry.photos;
            entry.partial = true;
        }
        if (warnings && entry.partial) {
            const department = database.data.departments.find(d => String(d.id) === row.department)?.name || '部署不明';
            warnings.push(department + '・TIPS「' + (entry.group || '未分類').slice(0,32) + '」の添付に未保存・読取不能の項目があります。本文と読める添付は残します。');
        }
        return { department:row.department, entry, ...(files ? {files} : {}) };
    }

    proto.estimateTipsDraftBytes = async function (warnings) {
        let bytes = 0;
        for (const row of readTipsDrafts(this, { database: store, strict: true })) {
            const body = await tipsBackupRow(this, store, row, {estimate:true,warnings});
            bytes += new Blob([JSON.stringify(body)]).size;
            for (const item of body.files?._tipsLocalFiles || []) bytes += Math.ceil(item.size / 3) * 4;
        }
        return bytes;
    };

    proto.collectTipsDraftBackup = async function (database = store, warnings, mediaKeys) {
        const scan = () => readTipsDrafts(this, { database, strict: true });
        const same = (a, b) => a.length === b.length && a.every((item, i) => item.key === b[i].key && item.raw === b[i].raw);
        await Promise.all(scan().map(d => draftFiles.get(d.key)?.media?.write));
        const rows = scan(), drafts = [];
        for (const row of rows) drafts.push(await tipsBackupRow(this, database, row, {warnings,mediaKeys}));
        if (!same(rows, scan())) throw new Error('TIPSの下書きが変更されました。もう一度バックアップしてください。');
        if (!drafts.length) return null;
        const manifest = { version: 1, drafts };
        this.inspectTipsDraftBackup(manifest, database.data);
        if (!warnings && drafts.some(d => d.entry.partial)) this.showToast?.('一部の下書きに未保存の添付があります。端末に残っている内容を保管します。', 'warning');
        return manifest;
    };

    function unpackDraftFiles(packed) {
        const files = Object.fromEntries(draftFileLists.map(key => [key, packed[key]]));
        if (packed._tipsCloningSourceId) files._tipsCloningSourceId = packed._tipsCloningSourceId;
        const durations = [];
        files._tipsLocalFiles = packed._tipsLocalFiles.map(item => {
            const parts = [];
            for (let i = 0; i < item.bytes.length; i += 1048576) {
                const binary = atob(item.bytes.slice(i, i + 1048576));
                const bytes = new Uint8Array(binary.length);
                for (let j = 0; j < binary.length; j++) bytes[j] = binary.charCodeAt(j);
                parts.push(bytes);
            }
            durations.push(Number(item.duration) || 0);
            return new File(parts, item.name, { type: item.type, lastModified: item.lastModified });
        });
        return { files, durations };
    }

    // Stage new drafts before replacing the ledger. A failed import may remove only its own unchanged additions.
    proto.restoreTipsDraftBackup = async function (manifest, database = store) {
        const drafts = this.inspectTipsDraftBackup(manifest, database.data);
        const written = [];
        const rollback = async () => {
            for (const { key, raw, media } of written) {
                const current = localStorage.getItem(key);
                if (current != null && current !== raw) continue;
                if (current === raw) localStorage.removeItem(key);
                if (media) await draftPhotoRequest('delete', media);
            }
            this.refreshEditDrafts?.();
        };
        if (drafts.length) {
            const existing = new Map();
            for (const row of readTipsDrafts(this, { database, strict: true })) {
                const hash = draftFingerprint(row.department, row.entry);
                if (!existing.has(hash)) existing.set(hash, []);
                existing.get(hash).push(row);
            }
            try {
                for (const draft of drafts) {
                    const { department, files } = draft;
                    const entry = portableEntry(draft.entry);
                    const matches = existing.get(draftFingerprint(department, entry)) || [];
                    let duplicate = false;
                    for (const candidate of matches) {
                        const saved = await packDraftFiles(this, candidate).catch(() => null);
                        if (localStorage.getItem(candidate.key) === candidate.raw
                            && JSON.stringify(saved) === JSON.stringify(files || null)) {
                            matches.splice(matches.indexOf(candidate), 1);
                            duplicate = true;
                            break;
                        }
                    }
                    if (duplicate) continue;
                    entry.scope = JSON.stringify([database.DB_NAME, database.data.departments?.find(d => String(d.id) === department)?.id ?? department]);
                    const key = draftPrefix + newDraftId();
                    if (localStorage.getItem(key) !== null) invalidDraft();
                    if (files) entry.media = newDraftId();
                    const raw = JSON.stringify(entry);
                    written.push({ key, raw, media: entry.media });
                    if (files) {
                        const unpacked = unpackDraftFiles(files);
                        await draftPhotoRequest('put', entry.media, { key, scope: entry.scope, ...unpacked });
                        const saved = await draftPhotoRequest('get', entry.media);
                        if (saved?.key !== key || saved.scope !== entry.scope
                            || !draftFileLists.every(k => saved.files?.[k]?.length === files[k].length)
                            || !files._tipsLocalFiles.every((item, index) => item.size === saved.files._tipsLocalFiles[index]?.size)) {
                            throw new Error('添付の保存を確認できませんでした。');
                        }
                    }
                    localStorage.setItem(key, raw);
                    if (localStorage.getItem(key) !== raw) throw new Error('下書きの保存を確認できませんでした。');
                }
                this.refreshEditDrafts?.();
            } catch (error) {
                await rollback();
                throw new Error('TIPSの下書きを復元できませんでした。保存先の空き容量もご確認ください。' + (error.message || ''));
            }
        }
        return { count: written.length, skipped: drafts.length - written.length, rollback };
    };

    // Move a draft only after the card write commits. Keep the user's own
    // unsaved destination, media revision and timestamp. Never rebase an edit
    // on another card, a changed body, a different owner or a different ledger.
    function trackMovedDrafts(app, notes) {
        const scope = draftScope(), data = store.data;
        const previous = new Map(notes.map(note => [note.id, {
            source: draftSource(note), group: note.group || '', branch: note.branch || '', child: tipChild(note)
        }]));
        return () => {
            if (!previous.size || data !== store.data || scope !== draftScope()) return;
            const drafts = readTipsDrafts(app).filter(d => d.entry.source && previous.has(d.entry.source[0]));
            if (!drafts.length) return;
            const current = new Map();
            for (const note of app.ensureTipsState()) {
                if (previous.has(note.id)) current.set(note.id, current.has(note.id) ? null : note);
            }
            let failed = false;
            for (const { key, raw, entry } of drafts) {
                const id = entry.source[0], note = current.get(id), old = previous.get(id);
                if (!note || JSON.stringify(entry.source) !== JSON.stringify(old.source)) continue;
                const source = draftSource(note);
                if ([1, 2, 6].some(i => source[i] !== old.source[i])) continue;
                const next = { ...entry, source };
                for (const field of ['group', 'branch', 'child']) {
                    if (entry[field] === old[field]) next[field] = field === 'child' ? tipChild(note) : note[field] || '';
                }
                try {
                    if (localStorage.getItem(key) !== raw) continue;
                    const updated = JSON.stringify(next);
                    localStorage.setItem(key, updated);
                    const pending = draftFiles.get(key);
                    if (pending?.raw === raw) pending.raw = updated;
                    for (const draft of [draftPanel()?._tipsDraft, pending?.draft]) {
                        if (draft?.key === key && draft.raw === raw) Object.assign(draft, { raw: updated, entry: next });
                    }
                } catch { failed = true; }
            }
            if (failed) app.showToast('カードは移動しましたが、下書きの保存先を更新できませんでした。', 'warning');
        };
    }

    function removeTipsDraft(draft) {
        if (!draft) return true;
        try {
            if (localStorage.getItem(draft.key) === draft.raw) localStorage.removeItem(draft.key);
            discardDraftPhotos(draft);
            if (draftFiles.get(draft.key)?.raw === draft.raw) draftFiles.delete(draft.key);
            window.app?.refreshEditDrafts?.();
            return true;
        } catch { return false; }
    }

    function finishTipsDraft(app, host, keep = false) {
        if (!host) return;
        const parked = keep && draftFiles.get(host._tipsDraft?.key);
        if (parked?.host === host) parked.host = null;
        if (!keep && !removeTipsDraft(host._tipsDraft)) app.showToast('この端末の下書きを削除できませんでした。', 'warning');
        host._tipsDraft = null;
        host._tipsDraftError = false;
        const status = host.querySelector('.tips-autosave');
        if (status) status.textContent = '';
    }

    function saveTextDraft(app, host, entry, files = null) {
        const current = host._tipsDraft;
        if (!entry) {
            finishTipsDraft(app, host);
            return;
        }
        try {
            const scope = draftScope();
            const owned = current?.entry.scope === scope && localStorage.getItem(current.key) === current.raw;
            const key = owned ? current.key : draftPrefix + newDraftId();
            const prior = owned && draftFiles.get(key);
            const reuse = prior?.raw === current?.raw && prior?.media && prior.media.state !== 'failed'
                && sameDraftFiles(prior.files, files);
            const payload = reuse ? null : draftAttachments(app, files);
            const media = reuse ? prior.media : payload ? { id: newDraftId(), state: 'saving' } : null;
            const partial = reuse && !!prior.partial;
            const meta = { ...entry, scope, at: new Date().toISOString() };
            if (media) {
                if (reuse ? current.entry.hasFiles : payload.hasFiles) meta.hasFiles = true;
                if (media.state === 'saved') Object.assign(meta, { media: media.id, partial });
                else {
                    meta.photoPending = true;
                    if (owned && current.entry.media) {
                        meta.media = current.entry.media;
                        meta.partial = current.entry.partial;
                        meta.durablePhotos = current.entry.photoPending ? current.entry.durablePhotos : current.entry.photos;
                    }
                }
            }
            const raw = JSON.stringify(meta);
            localStorage.setItem(key, raw);
            host._tipsDraft = { key, raw, entry: meta };
            if (!owned) app.refreshEditDrafts?.();
            if (entry.files && files) draftFiles.set(key, { data: store.data, raw, files, media, partial, host, draft: host._tipsDraft });
            else draftFiles.delete(key);
            if (payload) writeDraftPhotos(app, host, host._tipsDraft, media, payload.files);
            if (owned && !media) discardDraftPhotos(current);
            host._tipsDraftError = false;
        } catch {
            host._tipsDraftError = true;
        }
        draftStatus(host);
    }

    function saveTipsFormDraft(app) {
        const panel = draftPanel();
        if (!panel || app._tipsOwnerDepartment !== store.data.currentDepartmentId || app._tipsSaveInProgress) return;
        const value = id => document.getElementById(id).value;
        const editor = document.getElementById('tips-body-editor-textarea');
        if (editor && app._tipsBodyEditorSource?.department !== store.data.currentDepartmentId) return;
        const original = app._tipsEditSource;
        const entry = {
            photos: app._tipsPhotoLayout?.plan && packPhotoPlan(app, formPhotoFiles(app, app.getTipsActionNote(app._editingTipsId)), app._tipsPhotoLayout.plan),
            quality: app._tipsPhotoLayout?.quality,
            photoSource: original && app._tipsPhotoLayout?.plan ? original.photos : undefined,
            links: changedLinks(app) ? cleanLinks(app._tipsLinks) : undefined,
            linkSource: original && changedLinks(app) ? original.links : undefined,
            kind: 'form', owner: value('tips-owner'), group: value('tips-group-input'), branch: value('tips-branch-input'),
            child: app._tipsDraftChild || '', body: editor ? editor.value : value('tips-body-input'),
            source: original ? draftSource({ ...original, owner: app._tipsEditingOwner, circleChild: original.child }) : null,
            files: !!(app._tipsLocalFiles?.length || app._tipsPhotoManagerAttachments?.length
                || app._tipsAudioDatabaseAttachments?.length || app._tipsClonedAttachments?.length || app._tipsAttachmentEdits?.length)
        };
        const changed = original ? entry.owner !== app._tipsEditingOwner || entry.body !== (original.body || '')
            || entry.group !== (original.group || '') || entry.branch !== (original.branch || '') || entry.child !== (original.child || '')
            : !!(entry.body.trim() || entry.group.trim() || entry.branch.trim() || entry.child);
        saveTextDraft(app, panel, changed || entry.files || entry.photos || changedLinks(app) ? entry : null, entry.files ? formDraftFiles(app) : null);
        const expanded = document.querySelector('#tips-body-editor-modal .tips-autosave');
        if (expanded) expanded.textContent = panel.querySelector('.tips-autosave').textContent;
    }

    function restoreTipsDraft(app, draft) {
        const { entry } = draft;
        if (app._tipsSaveInProgress || app._tipsDeleteInProgress || entry.scope !== draftScope()
            || !visibleOwner(app, entry.owner)) return;
        if (!readTipsDrafts(app).some(d => d.key === draft.key && d.raw === draft.raw)) {
            renderTipsDrafts(app);
            return app.showToast('下書きが別の画面で変更されました。', 'warning');
        }
        if (app.hasUnsavedTipsDraft()) return app.showToast('入力中の内容を登録するか、クリアしてから復元してください。', 'warning');
        const source = entry.source && app.getOwnerTips().find(note => sameDraftSource(entry, note));
        if (entry.source && !source && !confirm('元のカードが変更されたか、表示対象外です。別の新規カードとして本文を復元しますか？')) return;
        const owner = entry.owner;
        if (owner && !tipMembers().includes(owner) && owner !== tipOwner(source || {})) {
            return app.showToast('保存先が名簿外です。基幹社員の設定を確認してください。', 'warning');
        }
        const pending = pendingDraftFiles(draft);
        if (source && entry.photoSource && photoSource(app, source) !== entry.photoSource) {
            return app.showToast('元の写真または説明が変わっています。下書きは残しています。', 'warning');
        }
        if (source && entry.linkSource && JSON.stringify(entry.linkSource) !== JSON.stringify(cleanLinks(source.tipsLinks))) {
            return app.showToast('元の関連先が変わっています。下書きの上書きを止めました。', 'warning');
        }
        if (source && pending?._tipsAttachmentEdits?.length && !editsMatch(source, pending._tipsAttachmentEdits)) {
            return app.showToast('元の添付が変わっています。下書きの上書きを止めました。', 'warning');
        }
        if (source) {
            if (!app.editTipsNote(source.id, false, true)) return;
        } else {
            app.clearTipsForm();
        }
        app._tipsDraftOwner = owner;
        app._tipsDraftChild = entry.child;
        document.getElementById('tips-group-input').value = entry.group;
        document.getElementById('tips-branch-input').value = entry.branch;
        document.getElementById('tips-body-input').value = entry.body;
        const partial = draftFiles.get(draft.key)?.fromDisk && draft.entry.partial;
        if (pending) {
            Object.assign(app, pending);
            if (!source && app._tipsAttachmentEdits?.length) {
                app._tipsPhotoManagerAttachments = [...(app._tipsPhotoManagerAttachments || []),
                    ...app._tipsAttachmentEdits.map(edit => edit.after).filter(Boolean)];
                app._tipsAttachmentEdits = [];
            }
        }
        app._tipsPhotoLayout = { quality: entry.quality,
            plan: draft.textOnly ? null : unpackPhotoPlan(app, formPhotoFiles(app, source), entry.photos) };
        if (entry.links) app._tipsLinks = cleanLinks(entry.links);
        draftPanel()._tipsDraft = draft.textOnly ? null : draft;
        document.getElementById('tips-local-drafts').open = false;
        app.renderTips();
        saveTipsFormDraft(app);
        app.focusTipsBodyInput();
        app.showToast(entry.files && !pending ? '本文を復元しました。追加中だった添付はもう一度選んでください。'
            : partial ? '読み取れた添付を復元しました。不足している添付を確認してください。' : '下書きを入力欄に復元しました。', 'info');
    }

    function draftAttachmentLabel(draft) {
        const { entry } = draft;
        if (entry.media || entry.photoPending) {
            const state = pendingDraftFiles(draft) && draftFiles.get(draft.key)?.media?.state;
            if (state === 'failed') return entry.media ? '　前回の添付を保持（変更分はこのタブのみ）' : '　添付はこのタブのみ（保存失敗）';
            if (entry.photoPending && !state) return entry.media ? '　前回保存した添付を復元できます' : '　添付の保存が未完了です';
            if (state === 'saving') return '　添付を保存中…';
            return (entry.hasFiles ? '　添付あり' : '　写真あり') + (entry.partial ? '（写真以外の添付はこのタブのみ）' : '');
        }
        return pendingDraftFiles(draft) ? '　添付あり（このタブのみ）' : entry.files ? '　追加中の添付は対象外' : '';
    }

    proto.listTipsInputDrafts = function () {
        if (!store.data?.deptData) return [];
        return readTipsDrafts(this).map(draft => ({ ...draft,
            label: [draft.entry.owner || '共通', draftPath(draft.entry)].join(' ／ ') + draftAttachmentLabel(draft) }));
    };

    proto.openTipsInputDraft = async function (draft, dialog) {
        // Opening the common list on a fresh calendar does not load the TIPS editor.
        // Wait for its data readers before changing the active form or leaving the dialog.
        if (!dialog?.open || dialog.dataset.opening) return;
        const data = store.data, scope = draftScope();
        dialog.dataset.opening = '1';
        try {
            const features = window.maintenanceLazyFeatures;
            if (features) await Promise.all([features.loadNotebook(), features.loadPhotos()]);
        } catch {
            return alert('TIPSを読み込めませんでした。下書きは残っています。もう一度お試しください。');
        } finally { delete dialog.dataset.opening; }
        if (!dialog.open || data !== store.data || scope !== draftScope()) return;
        if (this._tipsSaveInProgress || this._tipsDeleteInProgress || this._safeEditBusy || this._modalSaveInProgress
            || document.getElementById('kt-todo-modal-overlay') || !document.getElementById('modal-overlay')?.classList.contains('hidden')) {
            return alert('編集中の入力画面を閉じてから、下書きを開いてください。');
        }
        const current = () => readTipsDrafts(this).find(d => d.key === draft.key && d.raw === draft.raw);
        if (!current()) return alert('下書きか表示先が変わりました。下書き一覧を開き直してください。');
        const active = draftPanel()?._tipsDraft;
        const same = active?.key === draft.key && active.raw === draft.raw;
        const dirty = this._tipsOwnerDepartment === store.data.currentDepartmentId
            && (this.hasUnsavedTipsDraft() || this.isTipsBodyEditorDirty());
        if (!same && dirty) {
            if (!parkTipsEditor(this, true)) return;
            this.clearTipsForm(true);
        }
        dialog.close();
        this.switchView('tips');
        if (same) return this.focusTipsBodyInput();
        const fresh = current();
        if (fresh && this.currentView === 'tips') {
            return resumeWithPhotos(this, fresh, () => restoreTipsDraft(this, fresh));
        }
    };

    function renderTipsDrafts(app) {
        const panel = draftPanel();
        const area = document.getElementById('tips-local-drafts');
        if (!panel || !area) return;
        if (!panel._tipsDraftBound) {
            panel._tipsDraftBound = true;
            panel.addEventListener('input', event => {
                if (['tips-group-input','tips-branch-input','tips-body-input'].includes(event.target.id)) saveTipsFormDraft(app);
            });
            window.addEventListener('storage', event => {
                if (event.key?.startsWith(draftPrefix)) {
                    if (draftFiles.get(event.key)?.raw !== event.newValue) draftFiles.delete(event.key);
                    if (app.currentView === 'tips') renderTipsDrafts(app);
                }
            });
        }
        const drafts = readTipsDrafts(app).filter(d => d.key !== panel._tipsDraft?.key
            && d.key !== document.querySelector('#tips-related-new[open]')?._tipsDraft?.key
            && d.key !== document.getElementById('tips-child-dialog')?._tipsDraft?.key
            && d.key !== document.getElementById('tips-last-edit')?._tipsDraft?.key);
        area.hidden = !drafts.length;
        area.querySelector('summary').textContent = '下書きから再開　' + drafts.length + '件';
        const list = area.querySelector('div');
        list.replaceChildren();
        for (const draft of drafts) {
            const { entry } = draft;
            const row = document.createElement('div');
            const resume = document.createElement('button');
            const discard = document.createElement('button');
            const info = document.createElement('small');
            const excerpt = document.createElement('span');
            row.className = 'tips-local-draft';
            resume.type = discard.type = 'button';
            info.textContent = (entry.owner || '共通') + '　' + draftPath(entry) + '　' + app.formatTipsDateTime(entry.at)
                + (entry.kind === 'linked' ? '　関連先　' + (cleanLinks(entry.links)[0]?.label || '名称なし') : '')
                + (entry.source ? '　編集中' : '') + draftAttachmentLabel(draft);
            excerpt.textContent = entry.body.trim().slice(0, 90) || '本文未入力';
            resume.append(info, excerpt);
            resume.onclick = () => resumeWithPhotos(app, draft, () => restoreTipsDraft(app, draft));
            discard.textContent = '破棄';
            discard.onclick = () => {
                if (!confirm('この端末に保存した下書きを破棄しますか？')) return;
                if (!removeTipsDraft(draft)) app.showToast('下書きを削除できませんでした。', 'warning');
                renderTipsDrafts(app);
            };
            row.append(resume, discard);
            list.append(row);
        }
    }

    proto.renderTipsOwners = function (notes) {
        const filter = document.getElementById('tips-owner-filter');
        const field = document.getElementById('tips-owner');
        if (!filter || !field) return;
        const departmentId = store.data?.currentDepartmentId;
        if (this._tipsOwnerDepartment !== departmentId) {
            this._tipsDismissMoveUndo?.();
            this._tipsSelection = null;
            if (this._tipsOwnerDepartment != null) {
                this.closeTipsFloatingViews();
                this.clearTipsForm(true);
            }
            this._tipsOwnerDepartment = departmentId;
            this._tipsSharedFor = null;
            this._tipsOwnerScope = null;
            this._tipsDraftOwner = null;
        }
        const members = new Set(tipMembers());
        const counts = new Map();
        for (const note of notes) {
            const name = tipOwner(note);
            counts.set(name, (counts.get(name) || 0) + 1);
        }
        // If a name leaves the roster, its notes remain accessible for reassignment.
        const former = [...counts.keys()].filter(name => name && !members.has(name));
        const scope = this._tipsOwnerScope;
        if (scope && !members.has(scope) && !counts.has(scope)) this._tipsOwnerScope = null;
        const section = (select, label) => {
            const group = document.createElement('optgroup');
            group.label = label;
            select.append(group);
            return group;
        };
        const option = name => new Option((name || '共通') + '（' + (counts.get(name) || 0) + '件）', ownerKey(name));
        filter.replaceChildren(new Option('全員（' + notes.length + '件）', ''), option(''));
        field.replaceChildren(new Option('共通', ''));
        if (members.size) {
            const targets = section(filter, '基幹社員');
            const destinations = section(field, '基幹社員');
            for (const name of members) {
                targets.append(option(name));
                destinations.append(new Option(name, name));
            }
        }
        if (former.length) {
            const group = section(filter, '名簿外の既存TIPS');
            for (const name of former) group.append(option(name));
        }
        filter.value = ownerKey(this._tipsOwnerScope);
        const boardFilter = document.getElementById('tips-board-owner-filter');
        if (boardFilter) {
            boardFilter.replaceChildren(...Array.from(filter.children, option => option.cloneNode(true)));
            boardFilter.value = filter.value;
        }
        if (!withShared(this)) this._tipsSharedFor = null;
        for (const control of document.querySelectorAll('.tips-include-shared')) {
            control.hidden = !this._tipsOwnerScope;
            control.querySelector('input').checked = withShared(this);
            control.querySelector('output').textContent = (counts.get('') || 0) + '件';
        }
        const selected = this._tipsDraftOwner ?? (members.has(this._tipsOwnerScope) ? this._tipsOwnerScope : '');
        if (selected && !members.has(selected)) {
            const old = new Option(selected + '（名簿外）', selected);
            old.disabled = true;
            field.append(old);
        }
        field.value = selected;
        this._tipsDraftOwner = selected;
        field.onchange = () => {
            // Only the board follows the draft. Nothing is moved until the edit is saved.
            if (this._tipsSaveInProgress || this._tipsDeleteInProgress || departmentId !== store.data.currentDepartmentId) {
                field.value = this._tipsDraftOwner ?? '';
                return;
            }
            this._tipsDraftOwner = field.value;
            saveTipsFormDraft(this);
            if (this._tipsOwnerScope === field.value) return;
            this.closeTipsFloatingViews();
            this._tipsOwnerScope = field.value;
            this.resetTipsFilters(false);
        };
        const hint = document.getElementById('tips-owner-hint');
        hint.textContent = !members.size ? '設定の「連絡帳 人名管理」で基幹社員を登録できます。'
            : this._tipsOwnerScope && !members.has(this._tipsOwnerScope) ? '名簿外のTIPSです。「社員・共通へ移動」で保存先を変更できます。'
            : withShared(this) ? '共通のカードも表示中です。新規登録の保存先は変わりません。'
            : '個人のTIPSも「全員」から確認できます。';
    };

    function parkTipsEditor(app, dirty) {
        if (dirty) {
            const panel = draftPanel();
            const hasFiles = [app._tipsLocalFiles, app._tipsPhotoManagerAttachments,
                app._tipsAudioDatabaseAttachments, app._tipsClonedAttachments, app._tipsAttachmentEdits].some(files => files?.length);
            if (!confirm('未保存のTIPSを下書きに残して表示を切り替えますか？\n「下書きから再開」で戻せます。'
                + (hasFiles ? '\n添付もこの端末に保存します。保存完了までタブを閉じないでください。' : ''))) return false;
            saveTipsFormDraft(app);
            if (!panel?._tipsDraft || panel._tipsDraftError || panel._tipsDraft.entry.scope !== draftScope()) {
                app.showToast('下書きを保存できないため、切り替えを止めました。入力内容を確認してください。', 'warning');
                return false;
            }
        }
        if (document.getElementById('tips-body-editor-modal')) {
            // Do not overwrite the saved expanded text with the older textarea.
            app._tipsBodyEditorSource = null;
            app.closeTipsBodyEditor(null, true);
        }
        return true;
    }

    proto.switchTipsOwner = function (select) {
        const next = select.value ? select.value.slice('owner:'.length) : null;
        if (next === this._tipsOwnerScope) return;
        const cancel = () => { select.value = ownerKey(this._tipsOwnerScope); };
        if (this._tipsSaveInProgress || this._tipsDeleteInProgress || document.getElementById('tips-child-dialog')?.open) return cancel();
        const dirty = this.hasUnsavedTipsDraft() || this.isTipsBodyEditorDirty();
        if (!parkTipsEditor(this, dirty)) return cancel();
        this.closeTipsFloatingViews();
        this._tipsOwnerScope = next;
        this.clearTipsForm(true);
        this.resetTipsFilters(false);
        if (dirty) this.showToast('下書きを残しました。元の保存先の「下書きから再開」で戻せます。', 'success');
    };

    proto.normalizeTipsLabel = function (value = '') {
        return String(value || '')
            .normalize('NFKC')
            .trim()
            .replace(/\s+/g, '')
            .toLocaleLowerCase('ja-JP');
    };

    proto.collectTipsUniqueLabels = function (notes = [], key = 'group', display = null) {
        const labels = new Map();
        notes.forEach(note => {
            const label = display ? display(note) : (note?.[key] || '').trim();
            if (!label) return;
            const normalized = this.normalizeTipsLabel(label);
            if (!labels.has(normalized)) labels.set(normalized, label);
        });
        return [...labels.values()].sort((a, b) => a.normalize('NFKC').localeCompare(b.normalize('NFKC'), 'ja'));
    };

    proto.getTipsFileType = function (file = {}) {
        const name = String(file.name || '').toLowerCase();
        const type = String(file.type || '').toLowerCase();
        if (type.startsWith('image/') || /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(name)) return 'image';
        if (type.startsWith('video/')) return 'video';
        if (type.startsWith('audio/')) return 'audio';
        if (/\.(mp4|mov|m4v|avi|mkv|webm|ogv)$/i.test(name)) return 'video';
        if (/\.(mp3|wav|m4a|aac|ogg|oga|flac)$/i.test(name)) return 'audio';
        if (type === 'application/pdf' || /\.pdf$/i.test(name)) return 'pdf';
        if (/\.(xlsx|xls|xlsm|xlsb|ods|docx?|pptx?)$/i.test(name)) return 'office';
        return 'other';
    };

    proto.getTipsAttachmentIconClass = function (file = {}) {
        if (file.source === 'photoManager') return 'fa-images';
        const type = this.getTipsFileType(file);
        if (type === 'image') return 'fa-file-image';
        if (type === 'audio') return 'fa-file-audio';
        if (type === 'video') return 'fa-file-video';
        if (type === 'pdf') return 'fa-file-pdf';
        if (type === 'office') return 'fa-file-lines';
        return 'fa-paperclip';
    };

    proto.getTipsAudioMimeType = function (file = {}) {
        const current = String(file.type || '').toLowerCase();
        if (current.startsWith('audio/')) return current;
        const extension = String(file.name || '').toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] || '';
        return ({
            mp3: 'audio/mpeg',
            wav: 'audio/wav',
            m4a: 'audio/mp4',
            aac: 'audio/aac',
            ogg: 'audio/ogg',
            oga: 'audio/ogg',
            webm: 'audio/webm',
            flac: 'audio/flac'
        })[extension] || current || 'audio/mpeg';
    };

    proto.ensureTipsGroupColorStore = function () {
        const d = store.activeData || {};
        if (!d.tipsGroupColors || typeof d.tipsGroupColors !== 'object' || Array.isArray(d.tipsGroupColors)) d.tipsGroupColors = {};
        return d.tipsGroupColors;
    };

    proto.normalizeTipsColor = function (value = '') {
        const color = String(value || '').trim();
        return /^#[0-9a-f]{6}$/i.test(color) ? color.toLowerCase() : '';
    };

    proto.hexToTipsRgb = function (hex = '') {
        const color = this.normalizeTipsColor(hex);
        if (!color) return null;
        return { r: parseInt(color.slice(1, 3), 16), g: parseInt(color.slice(3, 5), 16), b: parseInt(color.slice(5, 7), 16) };
    };

    proto.rgbToTipsHex = function (rgb = {}) {
        const clamp = value => Math.max(0, Math.min(255, Math.round(Number(value) || 0)));
        return `#${[clamp(rgb.r), clamp(rgb.g), clamp(rgb.b)].map(value => value.toString(16).padStart(2, '0')).join('')}`;
    };

    proto.mixTipsColor = function (first = '#000000', second = '#ffffff', firstWeight = 0.5) {
        const a = this.hexToTipsRgb(first);
        const b = this.hexToTipsRgb(second);
        if (!a || !b) return first;
        const weight = Math.max(0, Math.min(1, Number(firstWeight)));
        return this.rgbToTipsHex({ r: a.r * weight + b.r * (1 - weight), g: a.g * weight + b.g * (1 - weight), b: a.b * weight + b.b * (1 - weight) });
    };

    proto.getTipsReadableTextColor = function (hex = '#2563eb') {
        return this.normalizeTipsColor(hex) ? this.mixTipsColor(hex, '#111827', 0.58) : '#1d4ed8';
    };

    proto.getTipsAutoCardColors = function (group = '') {
        const seed = this.normalizeTipsLabel(group || 'unclassified');
        let hash = 0;
        for (let i = 0; i < seed.length; i += 1) hash = ((hash << 5) - hash + seed.charCodeAt(i)) | 0;
        const palettes = [
            { bg: '#fffbeb', edge: '#f59e0b', chip: '#fef3c7', text: '#92400e' },
            { bg: '#f0fdf4', edge: '#22c55e', chip: '#dcfce7', text: '#166534' },
            { bg: '#eff6ff', edge: '#3b82f6', chip: '#dbeafe', text: '#1d4ed8' },
            { bg: '#fdf2f8', edge: '#ec4899', chip: '#fce7f3', text: '#be185d' },
            { bg: '#f5f3ff', edge: '#8b5cf6', chip: '#ede9fe', text: '#6d28d9' },
            { bg: '#ecfeff', edge: '#06b6d4', chip: '#cffafe', text: '#0e7490' }
        ];
        return palettes[Math.abs(hash) % palettes.length];
    };

    proto.getTipsGroupBaseColor = function (group = '') {
        const key = this.normalizeTipsLabel(group || 'unclassified');
        return this.normalizeTipsColor(this.ensureTipsGroupColorStore()[key] || '');
    };

    proto.getTipsPaletteFromBaseColor = function (base = '') {
        const edge = this.normalizeTipsColor(base);
        if (!edge) return null;
        return { bg: this.mixTipsColor(edge, '#ffffff', 0.10), edge, chip: this.mixTipsColor(edge, '#ffffff', 0.22), text: this.getTipsReadableTextColor(edge) };
    };

    proto.getTipsCardColors = function (note = {}) {
        const group = note.group || 'unclassified';
        return this.getTipsPaletteFromBaseColor(this.getTipsGroupBaseColor(group)) || this.getTipsAutoCardColors(group);
    };
    proto.getTipsCardStyle = function (note = {}) {
        const c = this.getTipsCardColors(note);
        return `--tips-card-bg:${c.bg};--tips-card-edge:${c.edge};--tips-chip-bg:${c.chip};--tips-chip-text:${c.text};`;
    };

    proto.getTipsHierarchyStyle = function (level = 'group', label = '', note = {}) {
        const groupLabel = note.group || label || '';
        const c = this.getTipsCardColors({ group: groupLabel });
        const styles = {
            group: {
                bg: c.bg,
                edge: c.edge,
                chip: c.chip,
                text: c.text
            },
            branch: {
                bg: `color-mix(in srgb, ${c.bg} 58%, ${c.edge})`,
                edge: c.edge,
                chip: `color-mix(in srgb, ${c.chip} 66%, ${c.edge})`,
                text: c.text
            },
            note: {
                bg: `color-mix(in srgb, ${c.bg} 62%, #ffffff)`,
                edge: `color-mix(in srgb, ${c.edge} 64%, #94a3b8)`,
                chip: `color-mix(in srgb, ${c.chip} 76%, #ffffff)`,
                text: c.text
            }
        };
        const style = styles[level] || styles.group;
        return `--tips-card-bg:${style.bg};--tips-card-edge:${style.edge};--tips-chip-bg:${style.chip};--tips-chip-text:${style.text};`;
    };

    proto.getTipsNoteHierarchyStyle = function (note = {}) {
        if (note.branch) return this.getTipsHierarchyStyle('branch', note.branch, note);
        return this.getTipsHierarchyStyle('group', note.group || '', note);
    };

    proto.getTipsSearchQuery = function () {
        const local = document.getElementById('tips-search-input')?.value.trim();
        const global = this.currentView === 'tips' && document.getElementById('global-search');
        return local || (global && !global.disabled ? global.value.trim() : '');
    };

    // Keep word boundaries between fields, but accept differences in width and spacing within a name.
    const tipGroup = note => String(note.group || '').trim() || '未分類';
    const tipBranch = note => String(note.branch || '').trim() || '分岐なし';
    // Only branches made explicitly on the circle are shown. Retired subBranch values stay untouched.
    const tipChild = note => typeof note?.circleChild === 'string' ? note.circleChild.trim() : '';
    const emptyBranches = () => Array.isArray(store.activeData?.tipsEmptyBranches) ? store.activeData.tipsEmptyBranches : [];
    const sameParent = (app, note, group, branch) => app.normalizeTipsLabel(tipGroup(note)) === group
        && app.normalizeTipsLabel(tipBranch(note)) === branch;
    const childKey = (app, note) => app.normalizeTipsLabel(tipChild(note));

    // Empty branches have no placeholder card. The first card takes over the branch name.
    function forgetEmptyBranches(entries) {
        if (entries.length) store.activeData.tipsEmptyBranches = emptyBranches().filter(item => !entries.includes(item));
    }

    function consumeEmptyBranch(app, note) {
        if (!tipChild(note)) return;
        const group = app.normalizeTipsLabel(tipGroup(note)), branch = app.normalizeTipsLabel(tipBranch(note));
        forgetEmptyBranches(emptyBranches().filter(item => item && sameParent(app, item, group, branch)
            && tipOwner(item) === tipOwner(note) && childKey(app, item) === childKey(app, note)));
    }

    // Moving the last card out does not mean the user asked to remove that branch.
    // Its parent, like other groups in TIPS, exists as long as it has a real card.
    function keepEmptyChildren(app, parent, names) {
        if (!names.length) return;
        const group = tipGroup(parent), branch = tipBranch(parent);
        const g = app.normalizeTipsLabel(group), b = app.normalizeTipsLabel(branch);
        const key = (owner, name) => JSON.stringify([owner, app.normalizeTipsLabel(name)]);
        const available = new Set(), taken = new Set();
        for (const note of app.ensureTipsState()) {
            if (!sameParent(app, note, g, b)) continue;
            available.add(tipOwner(note));
            taken.add(key(tipOwner(note), tipChild(note)));
        }
        for (const item of emptyBranches()) {
            if (item && sameParent(app, item, g, b)) taken.add(key(tipOwner(item), tipChild(item)));
        }
        const additions = [];
        for (const [owner, name] of names) {
            const id = key(owner, name);
            if (!name || !available.has(owner) || taken.has(id)) continue;
            additions.push({ group, branch, owner, circleChild: name });
            taken.add(id);
        }
        if (additions.length) store.activeData.tipsEmptyBranches = [...emptyBranches(), ...additions];
    }

    // Empty names are scoped to a person and a parent, not to the first card clicked.
    // Follow a moved parent only when its last card has actually left that location.
    function trackEmptyParents(app, moving) {
        if (!emptyBranches().length) return () => [];
        const key = item => JSON.stringify([tipOwner(item), app.normalizeTipsLabel(tipGroup(item)), app.normalizeTipsLabel(tipBranch(item))]);
        const paths = new Map(moving.map(note => [key(note), note]));
        const pending = emptyBranches().filter(item => item && paths.has(key(item)));
        return () => {
            if (!pending.length) return [];
            const occupied = new Set(app.ensureTipsState().map(key));
            const changes = [];
            for (const item of pending) {
                const path = key(item);
                if (occupied.has(path)) continue;
                const next = paths.get(path);
                const original = { ...item };
                Object.assign(item, { group: tipGroup(next), branch: tipBranch(next), owner: tipOwner(next) });
                changes.push({ item, original, snapshot: JSON.stringify(item) });
            }
            return changes;
        };
    }

    proto.getTipsChildBranches = function (notes, group, branch, showEmpty = true) {
        const groups = new Map();
        const add = (note, empty) => {
            const key = childKey(this, note);
            if (!key) return;
            if (!groups.has(key)) groups.set(key, { key, label: tipChild(note), notes: [], empty: [] });
            groups.get(key)[empty ? 'empty' : 'notes'].push(note);
        };
        for (const note of notes) add(note, false);
        if (showEmpty) for (const item of emptyBranches()) {
            if (item && visibleOwner(this, tipOwner(item))
                && sameParent(this, item, group, branch)) add(item, true);
        }
        return groups;
    };
    const attachmentLabels = { image: '画像', video: '動画', audio: '音声', office: 'Office', pdf: 'PDF', other: 'その他' };

    proto.getTipsSearchTerms = function (query) {
        return String(query || '').normalize('NFKC').split(/\s+/).filter(Boolean).map(term => this.normalizeTipsLabel(term));
    };

    // Legacy date-only and unzoned values use the ledger's Japanese wall time.
    // Use the same calendar day for the reader, keyword searches and period filters.
    const tipsClock = new Intl.DateTimeFormat('ja-JP', {
        timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    });
    function tipTime(value) {
        if (value == null || value === '') return '';
        if (typeof value === 'string' && /^\d{4}-\d\d-\d\d(?:[T ][\d:.]+)?$/.test(value)) {
            value = value.replace(' ', 'T') + (value.length === 10 ? 'T00:00:00+09:00' : '+09:00');
        }
        const date = new Date(value);
        return Number.isFinite(date.getTime()) ? tipsClock.format(date) : '';
    }

    function tipDateKeywords(value) {
        const time = tipTime(value);
        if (!time) return '';
        const [day, clock] = time.split(' '), [y, m, d] = day.split('/');
        const dates = [clock];
        for (const month of new Set([m, String(Number(m))])) {
            for (const date of new Set([d, String(Number(d))])) {
                dates.push([y, month, date].join('/'), [y, month, date].join('-'), y + '年' + month + '月' + date + '日');
            }
        }
        // normalizeTipsLabel removes whitespace. Keep numeric fields separated.
        return dates.join('・');
    }

    // Preserve a numeric break in "設備3 12/1 10時". Only date queries need it.
    // Ordinary searches still ignore spaces, even inside part numbers.
    function tipSearchField(value) {
        const text = String(value || '').normalize('NFKC').toLocaleLowerCase('ja-JP');
        return text.replace(/\s+/g, (gap, i) => /\d/.test(text[i - 1]) && /\d/.test(text[i + gap.length]) ? ' ' : '');
    }
    const tipCalendarTerm = term => /^(?:\d{4}[-/])?\d{1,4}[-/]\d{1,2}$|^(?:\d{4}年)?\d{1,2}月(?:\d{1,2}日?)?$/.test(term);
    const tipTermText = (text, term) => tipCalendarTerm(term) ? text : text.replaceAll(' ', '');

    function findTipTerm(text, term, from = 0) {
        let at = text.indexOf(term, from);
        if (at < 0) return -1;
        // Numeric calendar parts must have boundaries on both sides. Without
        // these checks 2/1 also finds 12/10 and 1月1日 finds 11月1日.
        if (!tipCalendarTerm(term)) return at;
        while (at >= 0) {
            if (!/\d/.test(text.charAt(at - 1))
                && (!/\d$/.test(term) || !/\d/.test(text.charAt(at + term.length)))) return at;
            at = text.indexOf(term, at + 1);
        }
        return -1;
    }

    const includesTipTerm = (text, term) => findTipTerm(tipTermText(text, term), term) >= 0;

    // A short part number like "01" should not match every card saved on
    // the first of the month. Only explicitly date-like terms use metadata.
    const tipDateTerm = term => /^\d{4}$|^\d{1,4}[-/:年月日時]/.test(term);
    function matchesTipTerms(note, text, terms, deletedAt) {
        let dates;
        return terms.every(term => {
            if (includesTipTerm(text, term)) return true;
            if (!note || !tipDateTerm(term)) return false;
            dates ??= [tipDateKeywords(note.createdAt), tipDateKeywords(note.updatedAt), deletedAt ? tipDateKeywords(deletedAt) : ''].join('\n');
            return includesTipTerm(dates, term);
        });
    }

    // Resolve photo-library names once per synchronous render or search.
    // Never retain a library snapshot across events, title changes or departments.
    const photoIndexes = new WeakMap();
    function withTipPhotoIndex(render) {
        return function (...args) {
            const previous = photoIndexes.get(this);
            if (previous && previous.data === store.activeData) return render.apply(this, args);
            photoIndexes.set(this, { data: store.activeData });
            try { return render.apply(this, args); }
            finally {
                if (previous) photoIndexes.set(this, previous);
                else photoIndexes.delete(this);
            }
        };
    }

    const photoCaption = file => typeof file?.tipsCaption === 'string' ? file.tipsCaption.trim() : '';
    function captionHtml(app, file, terms = []) {
        const caption = photoCaption(file);
        return caption ? `<strong class="tips-photo-caption">${app.highlightTipsText(caption, terms)}</strong>` : '';
    }
    function tipsTextFields(app, note, targets = new Map(), includeDates = true) {
        const fields = [
            ['保存先', tipOwner(note) || '共通'], ['グループ', tipGroup(note)], ['分岐', tipBranch(note)],
            ['分岐', tipChild(note)], ['本文', note.body]
        ];
        if (includeDates) fields.push(['作成日', tipDateKeywords(note.createdAt)], ['更新日', tipDateKeywords(note.updatedAt)]);
        for (const task of tipTasks(app, note)) fields.push(['関連ToDo', task.title]);
        for (const ref of cleanLinks(note.tipsLinks)) {
            // Resolve once per search, never cache across edits or departments.
            const current = resolveTipLink(app, ref, targets);
            for (const label of new Set([linkKinds[ref.type], current?.ref.label, ref.label])) {
                if (label) fields.push(['関連先', label]);
            }
            if (current?.details) fields.push(...current.details);
        }
        for (const [i, file] of tipFiles(note).entries()) {
            const type = app.getTipsFileType(file);
            for (const name of new Set([file.name, file.displayName, app.getTipsAttachmentDisplayName(file, i)])) fields.push(['添付名', name]);
            if (type === 'image') fields.push(['写真の説明', photoCaption(file)]);
            fields.push(['添付種別', type], ['添付種別', attachmentLabels[type]],
                ['容量', app.formatTipsFileSize(Number(file.size) || app.estimateTipsDataUrlBytes(file.dataUrl || ''))]);
        }
        return fields.filter(([, value]) => value);
    }
    proto.getTipsSearchText = withTipPhotoIndex(function (note, targets, includeDates = true) {
        // Keep separate fields apart even when the term ignores spaces.
        return tipsTextFields(this, note, targets, includeDates).map(([, value]) => tipSearchField(value)).join('\n');
    });

    // Lookups can run before the TIPS page has ever rendered. Never carry an
    // employee selection from the last department into the current one.
    const lookupOwner = app => app._tipsOwnerDepartment === store.data.currentDepartmentId ? app._tipsOwnerScope ?? null : null;
    proto.tipsScopeLabel = function () {
        const owner = lookupOwner(this);
        return owner == null ? '' : '（' + displayOwner(this) + '）';
    };
    function lookupCards(app) {
        const scope = lookupOwner(app);
        const cards = Array.isArray(store.activeData?.tipsNotes) ? store.activeData.tipsNotes : [];
        const ids = new Set(), ambiguous = new Set();
        for (const note of cards) {
            if (ids.has(note?.id)) ambiguous.add(note?.id);
            ids.add(note?.id);
        }
        return cards.filter(note => note?.id && !ambiguous.has(note.id) && visibleOwner(app, tipOwner(note), scope));
    }
    function lookupItem(note) {
        const owner = tipOwner(note), createdAt = note.createdAt || '';
        return {
            type: 'tips', typeLabel: 'TIPS', departmentId: store.data.currentDepartmentId, id: note.id,
            title: [tipGroup(note), note.branch, tipChild(note)].filter(Boolean).join(' › '),
            sub: owner || '共通', owner, createdAt, updatedAt: note.updatedAt || '',
            resultKey: 'tips:' + JSON.stringify([note.id, createdAt, owner])
        };
    }
    proto.collectTipsSearchResults = withTipPhotoIndex(function (query) {
        const terms = this.getTipsSearchTerms(query);
        if (!terms.length) return [];
        const results = [];
        const targets = new Map();
        const includeDates = terms.some(tipDateTerm);
        for (const note of lookupCards(this)) {
            const pending = new Set(terms), labels = new Set();
            let matchingLink;
            for (const [label, value] of tipsTextFields(this, note, targets, includeDates)) {
                const date = label === '作成日' || label === '更新日';
                const text = tipSearchField(value);
                for (const term of terms) {
                    if (date && !tipDateTerm(term)) continue;
                    if (!includesTipTerm(text, term)) continue;
                    pending.delete(term);
                    labels.add(label);
                    if (['関連先', '棚番', '仕入先', '設備ID'].includes(label) && !matchingLink) matchingLink = value;
                }
            }
            if (pending.size) continue;
            // Keep the card recognizable when its group and linked target share a name.
            const source = matchingLink && labels.size === 1 ? { body: matchingLink } : note;
            const snippet = this.getTipsMapExcerpt(source, terms, 170);
            results.push({ ...lookupItem(note), snippet, matchLabels: [...labels] });
        }
        return results;
    });

    // Search ignores width, case and spaces. Locate matches on that same string, then
    // map their offsets to the original text (including combined kana and surrogate pairs).
    proto.getTipsMatchRanges = function (text, terms = [], firstOnly = false) {
        if (!terms.length || !text) return [];
        const field = tipSearchField(text);
        const folded = field.replaceAll(' ', '');
        const hits = [];
        for (const term of new Set(terms)) {
            if (!term) continue;
            const haystack = tipCalendarTerm(term) ? field : folded;
            // Map spaced date offsets onto the same compact scale as ordinary hits.
            let gap = haystack.indexOf(' '), skipped = 0;
            for (let at = findTipTerm(haystack, term); at >= 0; at = findTipTerm(haystack, term, at + term.length)) {
                while (gap >= 0 && gap < at) {
                    skipped++;
                    gap = haystack.indexOf(' ', gap + 1);
                }
                const start = at - skipped;
                hits.push({ start, end: start + term.length });
                if (firstOnly) break;
            }
        }
        if (!hits.length) return [];
        hits.sort((a, b) => a.start - b.start);
        if (firstOnly) hits.length = 1;
        const ranges = [];
        for (const hit of hits) {
            const last = ranges.at(-1);
            if (last && hit.start < last.end) last.end = Math.max(last.end, hit.end);
            else ranges.push(hit);
        }
        if (folded === text) return ranges;

        let offset = 0, current = 0;
        const mapped = [];
        for (const { 0: unit, index } of text.matchAll(/.[\p{M}\uFF9E\uFF9F]*/gsu)) {
            const next = offset + unit.normalize('NFKC').replace(/\s+/g, '').toLowerCase().length;
            while (current < ranges.length && ranges[current].start < next) {
                const range = ranges[current];
                if (range.start >= offset) {
                    const last = mapped.at(-1);
                    if (!last || last.end <= index) mapped.push({ start: index, end: index });
                }
                mapped.at(-1).end = index + unit.length;
                if (range.end > next) break;
                current++;
            }
            if (current === ranges.length) break;
            offset = next;
        }
        return mapped;
    };

    // Consume plain text, never markup. The same writer also keeps matches across
    // line breaks and timestamp spans when the preview is formatted in pieces.
    proto.getTipsTextWriter = function (text, terms) {
        const ranges = this.getTipsMatchRanges(text, terms);
        if (!ranges.length) return part => this.escapeHtml(part);
        let offset = 0, next = 0;
        return part => {
            const end = offset + part.length;
            let result = '', cursor = offset;
            while (next < ranges.length && ranges[next].start < end) {
                const range = ranges[next];
                const start = Math.max(offset, range.start);
                result += this.escapeHtml(text.slice(cursor, start));
                cursor = Math.min(end, range.end);
                result += `<mark class="tips-search-hit">${this.escapeHtml(text.slice(start, cursor))}</mark>`;
                if (range.end > end) break;
                next++;
            }
            result += this.escapeHtml(text.slice(cursor, end));
            offset = end;
            return result;
        };
    };

    proto.highlightTipsText = function (text, terms) {
        return terms?.length ? this.getTipsTextWriter(text, terms)(text) : this.escapeHtml(text);
    };

    proto.getTipsMapExcerpt = function (note, terms, limit = 48) {
        const body = String(note.body || '').trim();
        const cover = !body && (tipFiles(note).find(file => file?.tipsCover) || tipFiles(note).find(file => photoFile(this, file)));
        let text = body || photoCaption(cover) || (tipFiles(note)[0] ? this.getTipsAttachmentDisplayName(note.attachments[0]) : '本文なし');
        let match = this.getTipsMatchRanges(text, terms, true)[0];
        if (!match && terms.length) {
            for (const [i, file] of (Array.isArray(note.attachments) ? note.attachments : []).entries()) {
                const name = [photoCaption(file), this.getTipsAttachmentDisplayName(file, i), file.name, file.displayName]
                    .find(value => value && terms.some(term => includesTipTerm(tipSearchField(value), term)));
                if (name) {
                    text = String(name);
                    match = this.getTipsMatchRanges(text, terms, true)[0];
                    break;
                }
            }
        }
        if (!match && terms.length) {
            for (const task of tipTasks(this, note)) {
                const title = String(task.title || '');
                match = this.getTipsMatchRanges(title, terms, true)[0];
                if (match) { text = title; break; }
            }
        }
        const start = match ? Math.max(0, match.start - (limit > 48 ? 16 : 3)) : 0;
        const prefix = start && /[\uDC00-\uDFFF]/.test(text[start]) ? start - 1 : start;
        const excerpt = Array.from(text.slice(prefix, prefix + limit * 2)).slice(0, limit).join('');
        return (prefix ? '…' : '') + excerpt + (prefix + excerpt.length < text.length ? '…' : '');
    };

    proto.toggleTipsFavoritesOnly = function () {
        const button = document.getElementById('tips-favorites-only');
        button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
        this.renderTips();
    };

    function updateTipsShortcuts(app, notes) {
        const stars = document.querySelector('#tips-favorites-only span');
        const bin = document.querySelector('#tips-trash-open span');
        if (stars) stars.textContent = notes.filter(note => note.favorite === true).length;
        if (bin) bin.textContent = visibleTipsTrash(app).length;
    }

    proto.resetTipsFilters = function (focus = true) {
        document.getElementById('tips-search-input').value = '';
        if (this._viewSearchQueries) this._viewSearchQueries.tips = '';
        const global = document.getElementById('global-search');
        if (this.currentView === 'tips' && global && !global.disabled) global.value = '';
        document.getElementById('tips-filter-group').value = '';
        document.getElementById('tips-filter-branch').value = '';
        document.getElementById('tips-filter-attachment').value = 'all';
        document.getElementById('tips-filter-todo').value = 'all';
        document.getElementById('tips-favorites-only')?.setAttribute('aria-pressed', 'false');
        this.renderTips();
        if (focus) document.getElementById('tips-search-input').focus({ preventScroll: true });
    };

    proto.formatTipsDateTime = function (value) {
        return tipTime(value) || this.escapeHtml(value || '');
    };

    proto.getTipsComposeBackground = function () {
        const value = String(localStorage.getItem('tips_compose_background') || '#ffffff').trim().toLowerCase();
        return /^#[0-9a-f]{6}$/.test(value) ? value : '#ffffff';
    };

    proto.applyTipsComposeBackground = function (color = this.getTipsComposeBackground()) {
        const safeColor = /^#[0-9a-f]{6}$/i.test(String(color || '')) ? String(color).toLowerCase() : '#ffffff';
        const panel = document.getElementById('tips-compose-panel');
        panel?.style.setProperty('--tips-compose-background', safeColor);
        const red = parseInt(safeColor.slice(1, 3), 16);
        const green = parseInt(safeColor.slice(3, 5), 16);
        const blue = parseInt(safeColor.slice(5, 7), 16);
        const luminance = (red * 299 + green * 587 + blue * 114) / 255000;
        panel?.classList.toggle('tips-compose-dark-background', luminance < 0.48);
        const picker = document.getElementById('tips-compose-custom-color');
        if (picker && picker.value.toLowerCase() !== safeColor) picker.value = safeColor;
        document.querySelectorAll('[data-tips-compose-color]').forEach(button => {
            const active = String(button.dataset.tipsComposeColor || '').toLowerCase() === safeColor;
            button.classList.toggle('active', active);
            button.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        const trigger = document.getElementById('tips-compose-color-btn');
        trigger?.style.setProperty('--tips-compose-current-color', safeColor);
    };

    proto.previewTipsComposeBackground = function (color = '') {
        const safeColor = /^#[0-9a-f]{6}$/i.test(String(color || '')) ? String(color).toLowerCase() : '#ffffff';
        localStorage.setItem('tips_compose_background', safeColor);
        this.applyTipsComposeBackground(safeColor);
    };

    proto.setTipsComposeBackground = function (color = '', closeMenu = true) {
        const safeColor = /^#[0-9a-f]{6}$/i.test(String(color || '')) ? String(color).toLowerCase() : '#ffffff';
        localStorage.setItem('tips_compose_background', safeColor);
        this.applyTipsComposeBackground(safeColor);
        if (closeMenu) this.closeTipsComposeColorMenu();
    };

    proto.resetTipsComposeBackground = function () {
        this.setTipsComposeBackground('#ffffff');
    };

    proto.toggleTipsComposeColorMenu = function (event = null) {
        event?.stopPropagation?.();
        const menu = document.getElementById('tips-compose-color-menu');
        const trigger = document.getElementById('tips-compose-color-btn');
        if (!menu) return;
        const willOpen = menu.hidden;
        menu.hidden = !willOpen;
        trigger?.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        if (willOpen) this.applyTipsComposeBackground();
    };

    proto.closeTipsComposeColorMenu = function () {
        const menu = document.getElementById('tips-compose-color-menu');
        if (menu) menu.hidden = true;
        document.getElementById('tips-compose-color-btn')?.setAttribute('aria-expanded', 'false');
    };

    proto.renderTips = withTipPhotoIndex(function () {
        if (this._tipsNoteDrag) this.endTipsNoteDrag();
        this._tipsCircleObserver?.disconnect();
        this._tipsCircleObserver = null;
        this.stopTipsInlineAudio?.();
        this.stopTipsSyntheticSpeech?.();
        const list = document.getElementById('tips-list');
        if (!list) return;
        const receipt = document.getElementById('tips-saved-outside');
        if (receipt) {
            receipt.hidden = true;
            receipt.querySelector('button').onclick = null;
        }
        const allNotes = this.ensureTipsState();
        this.renderTipsOwners(allNotes);
        this.refreshEditDrafts?.();
        renderTipsSearchReturn(this);
        renderTipsDrafts(this);
        const notes = this.getOwnerTips(allNotes);
        updateLinkReview(this);
        renderTipsRecent(this);
        updateTipsShortcuts(this, notes);
        resetCardOrderOnLoad(this);
        this.applyTipsComposeBackground();

        const mode = displayMode(this.tipsDisplayMode ?? localStorage.getItem(displayModeKey));
        this.tipsDisplayMode = mode;
        if (typeof this.tipsCompactMode !== 'boolean') {
            this.tipsCompactMode = localStorage.getItem('tips_compact_mode') === 'true';
        }
        document.getElementById('tips-view-group')?.classList.toggle('active', mode === 'group');
        document.getElementById('tips-view-time')?.classList.toggle('active', mode === 'time');
        document.getElementById('tips-view-map')?.classList.toggle('active', mode === 'map');
        document.getElementById('tips-compact-toggle')?.classList.toggle('active', this.tipsCompactMode);
        document.getElementById('tips-list')?.classList.toggle('compact', this.tipsCompactMode);
        document.getElementById('tips-list')?.classList.toggle('map-mode', mode === 'map');

        const countPill = document.getElementById('tips-count-pill');
        if (countPill) countPill.textContent = `${notes.length}件`;

        const groupList = document.getElementById('tips-group-list');
        if (groupList) {
            const groups = this.collectTipsUniqueLabels(notes, 'group');
            groupList.innerHTML = groups.map(group => `<option value="${this.escapeHtml(group)}"></option>`).join('');
        }
        const branchList = document.getElementById('tips-branch-list');
        if (branchList) {
            const branches = this.collectTipsUniqueLabels(notes, 'branch');
            branchList.innerHTML = branches.map(branch => `<option value="${this.escapeHtml(branch)}"></option>`).join('');
        }
        this.renderTipsFilterOptions(notes);

        this.renderTipsSelectedFiles();
        this.updateTipsEditStateUI();

        const terms = this.getTipsSearchTerms(this.getTipsSearchQuery());
        const filters = this.getTipsFilters();
        if (this.currentView === 'tips') this.refreshSearchConditionSummary?.();
        const now = new Date();
        const searchTargets = new Map();
        const filtered = (filters.sort === 'manual' ? this.getOwnerTips(manualCardOrder(this, allNotes)) : notes)
            .filter(note => {
                if (filters.favorites && note.favorite !== true) return false;
                if (filters.group && this.normalizeTipsLabel(tipGroup(note)) !== filters.group) return false;
                if (filters.branch && this.normalizeTipsLabel(tipBranch(note)) !== filters.branch) return false;
                if (!this.matchesTipsAttachmentFilter(note, filters.attachment)) return false;
                if (filters.todo !== 'all' && !tipTasks(this, note).some(task => filters.todo === 'overdue'
                    ? this.getKanbanDeadlineStatus(task, now) === 'overdue' : taskState(task) === filters.todo)) return false;
                if (!terms.length) return true;
                const text = this.getTipsSearchText(note, searchTargets, false);
                return matchesTipTerms(note, text, terms);
            });
        if (filters.sort !== 'manual') filtered.sort((a, b) => this.compareTipsNotes(a, b, filters.sort));

        this._tipsVisibleIds = new Set(filtered.map(note => note.id));
        this.syncTipsSelection(filtered);
        if (!filtered.length || mode !== 'map' || this.getTipsMapLayout() !== 'circle') this._tipsCircleSelection = null;
        const active = !!(filters.favorites || terms.length || filters.group || filters.branch || filters.attachment !== 'all' || filters.todo !== 'all');
        this.renderTipsStorageSummary(filtered, active ? notes.length : null);
        document.getElementById('tips-reset-filters').hidden = !active;
        if (!filtered.length) {
            list.innerHTML = `
                <div class="tips-empty">
                    <i class="fa-regular fa-note-sticky"></i>
                    <b>${notes.length ? '条件に合うTIPSがありません' : this._tipsOwnerScope == null ? 'まだTIPSがありません' : this.escapeHtml(this._tipsOwnerScope || '共通') + 'のTIPSはまだありません'}</b>
                    <span>${notes.length ? (filters.favorites && !notes.some(n => n.favorite === true) ? '「お気に入りのみ」を解除し、カードの☆を押して登録できます。' : '検索語や絞り込み条件を変更してください。') : '保存先を確認して、本文の入力やファイルの添付をしてください。'}</span>
                </div>
            `;
            return;
        }

        const duplicates = mode === 'map' ? null : this.getTipsAttachmentDuplicateIndex(notes);
        // The badge reaches its maximum contribution at five related cards.
        const related = mode === 'map' ? null : this.createTipsRelatedCounter(notes);
        const card = note => this.getTipsCardHtml(note, notes, duplicates, related(note, 5));
        if (mode === 'time') {
            list.innerHTML = `<div class="tips-time-grid">${filtered.map(card).join('')}</div>`;
            return;
        }

        if (mode === 'map') {
            list.innerHTML = this.getTipsMemoryMapHtmlV3(filtered);
            const grid = list.querySelector('.tips-map-circle-grid');
            if (grid) this.bindTipsCircleMap(grid);
            return;
        }

        const grouped = filtered.reduce((map, note) => {
            const group = (note.group || '未分類').trim() || '未分類';
            const key = this.normalizeTipsLabel(group) || '未分類';
            if (!map.has(key)) map.set(key, { label: group, items: [] });
            map.get(key).items.push(note);
            return map;
        }, new Map());
        const sortedGroups = [...grouped.values()].sort((a, b) => a.label.normalize('NFKC').localeCompare(b.label.normalize('NFKC'), 'ja'));
        list.innerHTML = sortedGroups.map(({ label: group, items }) => `
            <section class="tips-group-section">
                <header>
                    <h4><i class="fa-solid fa-layer-group"></i>${this.escapeHtml(group)}</h4>
                    <span>${items.length}件</span>
                    ${this.getTipsGroupMoveButton(group)}
                </header>
                <div class="tips-card-grid">
                    ${items.map(card).join('')}
                </div>
            </section>
        `).join('');
    });

    // A selection belongs to one board and contains only cards still visible on it.
    proto.setTipsSelectionMode = function (active) {
        if (this._tipsSaveInProgress || this._tipsDeleteInProgress) return;
        this._tipsSelection = active ? { scope: this._tipsOwnerScope, cards: new Map() } : null;
        this.renderTips();
        document.getElementById(this._tipsSelection ? 'tips-select-all' : 'tips-select-start')?.focus({ preventScroll: true });
    };

    proto.syncTipsSelection = function (visible) {
        const selectable = this.tipsDisplayMode !== 'map' && visible.length > 0;
        if (!selectable || this._tipsSelection?.scope !== this._tipsOwnerScope) this._tipsSelection = null;
        if (this._tipsSelection) {
            const byId = new Map(visible.map(note => [String(note.id ?? ''), note]));
            if (byId.has('') || byId.size !== visible.length) {
                this._tipsSelection = null;
                this.showToast('同じカード番号または番号のないカードがあります。選択を解除しました。', 'warning');
            } else this._tipsSelection.visible = byId;
        }
        const selection = this._tipsSelection;
        document.getElementById('tips-select-start').hidden = !selectable || !!selection;
        document.getElementById('tips-selection-bar').hidden = !selection;
        document.getElementById('tips-board').classList.toggle('tips-selecting', !!selection);
        if (!selection) {
            document.getElementById('tips-selection-move').disabled = true;
            document.getElementById('tips-selection-branch').disabled = true;
            document.getElementById('tips-selection-group').disabled = true;
            return;
        }
        let removed = 0;
        for (const [id, card] of selection.cards) {
            if (selection.visible.get(id) !== card.note || tipOwner(card.note) !== card.owner) {
                selection.cards.delete(id);
                removed++;
            }
        }
        this.updateTipsSelectionCount(removed);
    };

    proto.updateTipsSelectionCount = function (removed = 0) {
        const { cards, visible } = this._tipsSelection;
        const all = document.getElementById('tips-select-all');
        all.checked = cards.size === visible.size;
        all.indeterminate = !!cards.size && !all.checked;
        document.getElementById('tips-selection-count').textContent = cards.size + ' / ' + visible.size + '件を選択'
            + (removed ? '（対象外の' + removed + '件を解除）' : '');
        document.getElementById('tips-selection-move').disabled = cards.size === 0;
        document.getElementById('tips-selection-branch').disabled = cards.size === 0;
        document.getElementById('tips-selection-group').disabled = cards.size === 0;
    };

    proto.selectAllVisibleTips = function (checked) {
        if (!this._tipsSelection || this._tipsSaveInProgress) return;
        const { cards, visible } = this._tipsSelection;
        cards.clear();
        if (checked) for (const [id, note] of visible) cards.set(id, { note, owner: tipOwner(note) });
        for (const input of document.querySelectorAll('#tips-list .tips-card-choice input')) input.checked = checked;
        this.updateTipsSelectionCount();
    };

    proto.selectTipsCard = function (input) {
        const id = input.dataset.id;
        const note = this._tipsSelection?.visible.get(id);
        if (!note || !input.isConnected || this._tipsSaveInProgress) return;
        if (input.checked) this._tipsSelection.cards.set(id, { note, owner: tipOwner(note) });
        else this._tipsSelection.cards.delete(id);
        this.updateTipsSelectionCount();
    };

    proto.renderTipsFilterOptions = function (notes = []) {
        const configs = [
            { id: 'tips-filter-group', key: 'group', label: '全グループ' },
            { id: 'tips-filter-branch', key: 'branch', label: '全分岐' }
        ];
        configs.forEach(config => {
            const select = document.getElementById(config.id);
            if (!select) return;
            const current = select.value;
            const group = document.getElementById('tips-filter-group')?.value;
            const scoped = config.key === 'branch' && group
                ? notes.filter(note => this.normalizeTipsLabel(tipGroup(note)) === group) : notes;
            const labels = this.collectTipsUniqueLabels(scoped, config.key, config.key === 'group' ? tipGroup : tipBranch);
            select.innerHTML = `<option value="">${config.label}</option>${labels.map(label => {
                const value = this.normalizeTipsLabel(label);
                return `<option value="${this.escapeHtml(value)}">${this.escapeHtml(label)}</option>`;
            }).join('')}`;
            select.value = labels.some(label => this.normalizeTipsLabel(label) === current) ? current : '';
        });
    };

    function showEmptyTipsBranches(app) {
        const { favorites, attachment, todo } = app.getTipsFilters();
        return !favorites && !app.getTipsSearchQuery() && attachment === 'all' && todo === 'all';
    }

    proto.getTipsFilters = function () {
        return {
            group: document.getElementById('tips-filter-group')?.value || '',
            branch: document.getElementById('tips-filter-branch')?.value || '',
            attachment: document.getElementById('tips-filter-attachment')?.value || 'all',
            todo: document.getElementById('tips-filter-todo')?.value || 'all',
            favorites: document.getElementById('tips-favorites-only')?.getAttribute('aria-pressed') === 'true',
            sort: document.getElementById('tips-sort-select')?.value || 'createdDesc'
        };
    };

    proto.captureTipsSearch = function () {
        return { ...this.getTipsFilters(), owner: ownerKey(this._tipsOwnerScope),
            shared: withShared(this), query: this.getTipsSearchQuery() };
    };

    proto.restoreTipsSearch = function (preset) {
        const data = preset.tips || {};
        const fields = preset.fields || {};
        const owner = data.owner ?? fields['tips-board-owner-filter'] ?? fields['tips-owner-filter'] ?? '';
        const select = id => document.getElementById('tips-' + id);
        const canSelect = (field, value) => Array.from(field.options).some(option => option.value === value);
        if (this._tipsSaveInProgress || this._tipsDeleteInProgress || document.getElementById('tips-child-dialog')?.open) {
            this.showToast('TIPSの操作が終わってから検索条件を呼び出してください。', 'warning');
            return false;
        }
        this.renderTipsOwners(this.ensureTipsState());
        if (!canSelect(select('owner-filter'), owner)) {
            this.showToast('保存した表示先が見つからないため、検索条件を変更しませんでした。', 'warning');
            return false;
        }
        // Use the same draft protection as the two owner selectors. Never broaden a missing owner to everyone.
        this.switchTipsOwner({ value: owner });
        if (ownerKey(this._tipsOwnerScope) !== owner) return false;
        this.closeTipsFloatingViews();
        this._tipsSelection = null;
        this._tipsSharedFor = data.shared === true && this._tipsOwnerScope ? this._tipsOwnerScope : null;
        const notes = this.getOwnerTips();
        const unavailable = [];
        const restore = (id, key, fallback) => {
            const field = select(id);
            const value = data[key] ?? fields[field.id] ?? fallback;
            if (!canSelect(field, value)) unavailable.push(field.getAttribute('aria-label') || id);
            field.value = canSelect(field, value) ? value : fallback;
        };
        this.renderTipsFilterOptions(notes);
        restore('filter-group', 'group', '');
        this.renderTipsFilterOptions(notes);
        restore('filter-branch', 'branch', '');
        restore('filter-attachment', 'attachment', 'all');
        restore('filter-todo', 'todo', 'all');
        restore('sort-select', 'sort', 'createdDesc');
        select('search-input').value = String(data.query ?? fields['tips-search-input'] ?? preset.query ?? '');
        select('favorites-only').setAttribute('aria-pressed', String((data.favorites ?? fields['tips-favorites-only']) === true));
        this.renderTips();
        if (unavailable.length) {
            this.showToast('候補がなくなった条件を除いて復元しました（' + unavailable.join('・') + '）。', 'warning');
            return false;
        }
        return true;
    };

    proto.matchesTipsAttachmentFilter = function (note = {}, filter = 'all') {
        const attachments = Array.isArray(note.attachments) ? note.attachments : [];
        if (filter === 'all') return true;
        if (filter === 'with') return attachments.length > 0;
        if (filter === 'none') return attachments.length === 0;
        return attachments.some(file => this.getTipsFileType(file) === filter);
    };

    proto.getTipsNoteAttachmentBytes = function (note = {}) {
        const attachments = Array.isArray(note.attachments) ? note.attachments : [];
        return attachments.reduce((sum, file) => sum + (Number(file.size) || this.estimateTipsDataUrlBytes?.(file.dataUrl || '') || 0), 0);
    };

    // One identity rule for pending and saved files. A library reference can
    // survive conversion, and a renamed copy can have a different MIME header.
    function attachmentOrigin(file) {
        if (file?.photoManagerId) return 'pm:' + file.photoManagerId;
        if (file?.mediaKey) return 'media:' + file.mediaKey;
    }

    function attachmentKeys(file, pending) {
        const payload = file instanceof Blob ? pending?.get(file) : attachmentPayload(file);
        return [attachmentOrigin(file), payload].filter(Boolean);
    }

    proto.getTipsAttachmentKey = function (file = {}) {
        // The related-card score can also use legacy metadata. Never treat
        // a name and size alone as proof of a duplicate.
        return attachmentOrigin(file) || attachmentPayload(file) || `file:${file.name || ''}:${Number(file.size) || 0}`;
    };

    proto.getTipsAttachmentDuplicateIndex = function (notes = this.getOwnerTips()) {
        const owners = new Map();
        for (const note of notes || []) {
            for (const file of tipFiles(note)) {
                for (const key of attachmentKeys(file)) {
                    if (!owners.has(key)) owners.set(key, note);
                    else if (owners.get(key) !== note) owners.set(key, null);
                }
            }
        }
        return owners;
    };

    proto.getTipsNoteDuplicateAttachmentCount = function (note = {}, duplicateIndex = this.getTipsAttachmentDuplicateIndex()) {
        const seen = new Set();
        return tipFiles(note).filter(file => {
            const keys = attachmentKeys(file);
            const duplicate = keys.some(key => duplicateIndex.get(key) === null || seen.has(key));
            keys.forEach(key => seen.add(key));
            return duplicate;
        }).length;
    };

    proto.getTipsDaysSince = function (value = '') {
        const time = new Date(value || 0).getTime();
        if (!time) return 9999;
        return Math.max(0, (Date.now() - time) / 86400000);
    };

    // Build once per board render. Count a card just once even if several labels and files match.
    proto.createTipsRelatedCounter = function (notes) {
        const index = new Map();
        const keys = note => {
            const group = this.normalizeTipsLabel(note.group), branch = this.normalizeTipsLabel(note.branch);
            const values = [];
            if (group) values.push('g:' + group);
            if (branch) values.push('b:' + branch);
            if (Array.isArray(note.attachments)) {
                // Base64 content cannot collide with group or branch prefixes.
                for (const file of note.attachments) values.push(this.getTipsAttachmentKey(file));
            }
            return values;
        };
        for (const note of notes || []) {
            if (!note) continue;
            for (const key of keys(note)) {
                if (!index.has(key)) index.set(key, new Set());
                index.get(key).add(note.id);
            }
        }
        return (note, limit = Infinity) => {
            const ids = new Set();
            for (const key of keys(note)) {
                for (const id of index.get(key) || []) {
                    if (id !== note.id) ids.add(id);
                    if (ids.size >= limit) return ids.size;
                }
            }
            return ids.size;
        };
    };

    proto.getTipsRelatedCount = function (note = {}, notes = this.ensureTipsState()) {
        return this.createTipsRelatedCounter(notes)(note);
    };

    proto.getTipsHeatInfo = function (note = {}, notes = this.ensureTipsState(), related = this.getTipsRelatedCount(note, notes)) {
        const updatedDays = this.getTipsDaysSince(note.updatedAt || note.createdAt);
        const viewedDays = this.getTipsDaysSince(note.lastViewedAt || '');
        const attachments = Array.isArray(note.attachments) ? note.attachments : [];
        let score = 0;
        if (updatedDays <= 1) score += 34;
        else if (updatedDays <= 7) score += 24;
        else if (updatedDays <= 30) score += 12;
        if (viewedDays <= 1) score += 28;
        else if (viewedDays <= 7) score += 18;
        else if (viewedDays <= 30) score += 8;
        score += Math.min(18, attachments.length * 6);
        score += Math.min(20, related * 4);
        const level = score >= 62 ? 'hot' : score >= 36 ? 'warm' : score >= 16 ? 'cool' : 'cold';
        const label = level === 'hot' ? 'HOT' : level === 'warm' ? 'WARM' : level === 'cool' ? 'COOL' : 'COLD';
        return { score, level, label, related, viewedDays, updatedDays };
    };

    proto.getTipsHeatPanelHtml = function (notes = []) {
        const related = this.createTipsRelatedCounter(Array.isArray(notes) ? notes : []);
        const ranked = (Array.isArray(notes) ? notes : [])
            .map(note => ({ note, heat: this.getTipsHeatInfo(note, notes, related(note, 5)) }))
            .sort((a, b) => b.heat.score - a.heat.score);
        if (!ranked.length) return '';
        const hot = ranked.slice(0, 3);
        const cold = ranked
            .filter(item => item.heat.level === 'cold' || item.heat.updatedDays >= 60)
            .slice(-3)
            .reverse();
        const itemHtml = item => `
            <button type="button" onclick="app.editTipsNote('${this.escapeTipsAction(item.note.id)}')">
                <span class="tips-heat-dot ${this.escapeHtml(item.heat.level)}"></span>
                <b>${this.escapeHtml(item.note.group || '未分類')}</b>
                <small>${item.heat.score}pt</small>
            </button>
        `;
        return `
            <div class="tips-heat-panel">
                <div class="tips-heat-panel-head">
                    <span><i class="fa-solid fa-temperature-half"></i> 記憶の温度</span>
                    <small>更新・閲覧・添付・関連から自動判定</small>
                </div>
                <div class="tips-heat-lanes">
                    <section>
                        <b>温度高め</b>
                        <div>${hot.map(itemHtml).join('')}</div>
                    </section>
                    <section>
                        <b>見直し候補</b>
                        <div>${cold.length ? cold.map(itemHtml).join('') : '<span class="tips-heat-empty">候補なし</span>'}</div>
                    </section>
                </div>
            </div>
        `;
    };

    // Reading a preview must not edit the ledger, its dates or the backup.
    // Only references on this browser are retained. Resolve them again on open.
    const recentCache = new Map();
    const recentKey = () => 'maintenance_tips_recent_v1:' + draftScope();
    function readRecent() {
        const key = recentKey();
        if (recentCache.has(key)) return recentCache.get(key);
        try {
            const rows = JSON.parse(localStorage.getItem(key) || '[]');
            return Array.isArray(rows) ? rows.filter(r => r?.id && Number.isFinite(r.at)) : [];
        } catch { return recentCache.get(key) || []; }
    }
    function writeRecent(rows) {
        const key = recentKey();
        try {
            localStorage.setItem(key, JSON.stringify(rows));
            recentCache.delete(key);
        } catch { recentCache.set(key, rows); }
    }
    function rememberTipsRead(app, note) {
        if (!note?.id || app._tipsSelection) return;
        // Search and related-card readers also run before the board has initialized its owner filter.
        if (app._tipsOwnerDepartment !== store.data.currentDepartmentId
            && (!app._tipsLookup || currentLookupNote(app, app._tipsLookup, note.id) !== note)) return;
        const item = { id: note.id, owner: tipOwner(note), created: note.createdAt || '', at: Date.now() };
        writeRecent([item, ...readRecent().filter(r => r.id !== note.id)].slice(0, 100));
    }

    function tipsDialog(id, title) {
        document.getElementById(id)?.remove();
        const dialog = document.createElement('dialog');
        dialog.className = 'tips-tool-dialog';
        dialog.id = id;
        dialog.setAttribute('aria-labelledby', id + '-title');
        dialog.innerHTML = `<header><h2 id="${id}-title"></h2>
            <button type="button" data-back>閉じる</button></header>
            <div class="tips-tool-content"></div><p role="alert"></p>`;
        dialog.querySelector('h2').textContent = title;
        const back = dialog.querySelector('[data-back]');
        back.onclick = () => { if (!dialog.hasAttribute('aria-busy')) dialog.close(); };
        bindCardCancel(dialog, back);
        dialog.onclose = () => dialog.remove();
        document.body.append(dialog);
        return { dialog, box: dialog.querySelector('.tips-tool-content'), error: dialog.querySelector('[role=alert]') };
    }

    // Only references and a short fallback caption are saved in a TIPS.
    // Resolve against the current department again when the user opens one.
    const linkKinds = { part: '部品', machine: '設備', guide: '手順書' };
    const linkKey = ref => JSON.stringify([ref.type, ref.id]);
    const cleanLinks = values => {
        const found = new Map();
        for (const ref of Array.isArray(values) ? values : []) {
            if (!ref || !Object.hasOwn(linkKinds, ref.type) || typeof ref.id !== 'string' || !ref.id) continue;
            found.set(linkKey(ref), { type: ref.type, id: ref.id, label: String(ref.label || '').slice(0, 180) });
        }
        return [...found.values()];
    };
    const changedLinks = app => JSON.stringify(cleanLinks(app._tipsLinks)) !== JSON.stringify(app._tipsEditSource?.links || []);
    function saveLinks(note, values) {
        const links = cleanLinks(values);
        if (links.length) note.tipsLinks = links;
        else delete note.tipsLinks;
    }

    function linkTargets(app, type) {
        const list = new Map();
        const add = (id, name, extra, open, details = []) => {
            if (id == null || String(id) === '') return;
            const key = String(id);
            const label = String(name || linkKinds[type]).slice(0, 180);
            const ref = { type, id: key, label };
            list.set(key, list.has(key) ? null : { ref, details, search: app.normalizeTipsLabel([label, ...extra].join(' ')), open });
        };
        if (type === 'part') {
            const retired = store.getRetiredPartFilter();
            for (const item of store.activeData.partsMaster || []) {
                if (!item?.name || retired(item.name, item.model)) continue;
                const id = store.constructor.partIdentityKey(item.name, item.model);
                add(id, [item.name, item.model].filter(Boolean).join('　'), [item.shelf, item.shelfNo, item.supplier],
                    () => app.openPartMasterModal(item.name, item.model || ''),
                    [['棚番', item.shelf], ['棚番', item.shelfNo], ['仕入先', item.supplier]]);
            }
        } else if (type === 'machine') {
            for (const item of store.getMachines()) {
                add(item.id, [item.lineNo, item.name, item.model].filter(Boolean).join('　'), [item.id],
                    () => app.openMachineModal(item.id), [['設備ID', String(item.id)]]);
            }
        } else if (type === 'guide') {
            const machines = new Map(store.getMachines(true).map(m => [String(m.id), m]));
            const drafts = new Set((store.activeData.manualGuideDrafts || []).map(item => String(item.id)));
            for (const h of store.activeData.history || []) {
                if (!h.guide || store.isGuideArchived?.(h.id) || drafts.has(String(h.id))) continue;
                const title = app.getGuideDisplayTitle?.(h, h.guide) || h.guide.title || h.errorContent || '手順書';
                const machine = machines.get(String(h.machineId));
                add(h.id, [title, machine?.name, h.date].filter(Boolean).join('　'), [machine?.model, h.guide.author],
                    () => app.openGuideModal(h.id));
            }
        }
        return list;
    }

    function resolveTipLink(app, ref, cache = new Map()) {
        if (!cache.has(ref.type)) cache.set(ref.type, linkTargets(app, ref.type));
        const list = cache.get(ref.type);
        if (list.has(ref.id)) return list.get(ref.id);
        // Parts have a composite name/model identity. A consolidated or
        // renamed part may still refer to this key through its original names.
        if (ref.type === 'part') {
            const hits = (store.activeData.partsMaster || []).filter(part =>
                part?.seeds?.some(seed => store.constructor.partIdentityKey(seed.name, seed.model) === ref.id));
            if (hits.length === 1) return list.get(store.constructor.partIdentityKey(hits[0].name, hits[0].model));
        }
    }

    function refersTo(app, note, target, cache) {
        return cleanLinks(note.tipsLinks).some(ref => ref.type === target.type
            && resolveTipLink(app, ref, cache)?.ref.id === target.id);
    }

    // Use the same resolver as forward links, including retired, merged and
    // ambiguous parts. Never match solely on a title or a piece of body text.
    proto.insertRelatedTips = function (anchor, type, id) {
        if (!anchor || id == null) return;
        const target = { type, id: String(id) };
        const data = store.data, department = data.currentDepartmentId;
        const area = document.createElement('div'), add = document.createElement('button');
        area.className = 'tips-related-area';
        add.type = 'button';
        add.className = 'tips-related-add';
        add.innerHTML = '<i class="fa-solid fa-plus" aria-hidden="true"></i> TIPSを追加';
        const current = () => area.isConnected && !area.closest('#modal-overlay.hidden')
            && store.data === data && department === data.currentDepartmentId;
        const draw = () => {
            const cache = new Map();
            const link = resolveTipLink(this, target, cache);
            if (!link || link.ref.id !== target.id) return false;
            const cards = lookupCards(this).filter(note => refersTo(this, note, target, cache));
            cards.sort((a, b) => this.compareTipsNotes(a, b, 'updatedDesc'));
            const label = '関連TIPS' + this.tipsScopeLabel();
            const details = document.createElement(cards.length ? 'details' : 'span');
            if (cards.length) {
                const items = cards.map(lookupItem);
                details.className = 'tips-related';
                details.innerHTML = `<summary><i class="fa-solid fa-note-sticky" aria-hidden="true"></i>
                    <span>${this.escapeHtml(label)}</span><b>${items.length}件</b>
                    <i class="fa-solid fa-chevron-down" aria-hidden="true"></i></summary><div></div>`;
                const list = details.querySelector('div');
                details.ontoggle = () => {
                    if (!details.open || list.childElementCount) return;
                    items.forEach((item, index) => {
                        const button = document.createElement('button');
                        button.type = 'button';
                        button.innerHTML = '<span><small></small><b></b></span><i class="fa-solid fa-book-open" aria-hidden="true"></i>';
                        button.querySelector('small').textContent = item.sub + '　' + item.title;
                        button.querySelector('b').textContent = this.getTipsMapExcerpt(cards[index], [], 84);
                        addTipThumbnail(this, button, tipFiles(cards[index]));
                        button.onclick = () => this.openTipsLookup(button, items, index, { target });
                        list.append(button);
                    });
                };
                details.open = !!area.querySelector('details[open]');
            } else {
                details.className = 'tips-related-empty';
                details.textContent = label + '　0件';
            }
            area.replaceChildren(details, add);
            add.onclick = () => {
                if (!current()) return;
                const valid = () => {
                    if (!current()) return false;
                    const now = resolveTipLink(this, target)?.ref;
                    return now?.id === target.id && now.label === link.ref.label;
                };
                openLinkedCardForm(this, link.ref, valid, saved => {
                    if (!current()) return;
                    draw();
                    add.focus({ preventScroll: true });
                    const outside = !visibleOwner(this, tipOwner(saved), lookupOwner(this));
                    this.showToast('TIPSを追加しました（' + (tipOwner(saved) || '共通') + '）'
                        + (outside ? '。現在の表示対象外です。' : ''), 'success');
                    if (this.currentView === 'tips') this.renderTips();
                });
            };
            return true;
        };
        if (draw()) anchor.before(area);
    };

    // Keep the original editor, its draft and the main TIPS composer mounted.
    function openLinkedCardForm(app, ref, valid, onSaved) {
        if (app._tipsSaveInProgress || app._tipsDeleteInProgress || document.getElementById('tips-related-new')?.open) return;
        const stale = '関連先が変わりました。元の画面を開き直してください。';
        if (!valid()) return app.showToast(stale, 'warning');
        const { dialog, box, error } = tipsDialog('tips-related-new', 'TIPSを追加');
        box.innerHTML = `<form>
            <div class="tips-linked-source"><small><i class="fa-solid fa-link" aria-hidden="true"></i> 関連付ける${linkKinds[ref.type]}</small><strong></strong></div>
            <label>保存先<select name="owner"><option value="">共通</option></select></label>
            <button type="button" data-resume-linked hidden></button>
            <div class="tips-linked-path"><label>グループ<input type="text" name="group" maxlength="100" list="tips-link-groups" required></label>
                <label>分岐（任意）<input type="text" name="branch" maxlength="100" list="tips-link-branches" placeholder="例　交換方法"></label></div>
            <datalist id="tips-link-groups"></datalist><datalist id="tips-link-branches"></datalist>
            <label>本文<textarea name="body" rows="4" placeholder="注意点や作業のコツを入力。写真だけでも登録できます"></textarea></label>
            ${quickPhotoFields}
            <div class="tips-linked-draft">
                <small class="tips-autosave" role="status"></small>
                <button type="button" data-discard-linked hidden>下書きを破棄</button>
            </div>
            <p>元の画面の入力内容はそのまま残り、TIPSだけを保存します。</p>
            <button type="submit" data-commit>TIPSを保存</button>
        </form>`;
        const form = box.querySelector('form');
        const get = name => form.elements.namedItem(name);
        const owner = get('owner'), group = get('group'), branch = get('branch'), body = get('body');
        form.querySelector('strong').textContent = ref.label;
        const members = tipMembers();
        for (const name of members) owner.add(new Option(name, name));
        if (members.includes(lookupOwner(app))) owner.value = lookupOwner(app);
        const suggest = () => {
            const cards = (store.activeData.tipsNotes || []).filter(n => tipOwner(n) === owner.value);
            const fill = (field, values) => field.list.replaceChildren(...values.map(v => new Option(v, v)));
            fill(group, app.collectTipsUniqueLabels(cards, 'group'));
            fill(branch, app.collectTipsUniqueLabels(cards.filter(n =>
                app.normalizeTipsLabel(tipGroup(n)) === app.normalizeTipsLabel(group.value)), 'branch'));
        };
        group.value = linkKinds[ref.type];
        const back = dialog.querySelector('[data-back]');
        const resume = form.querySelector('[data-resume-linked]');
        const discard = form.querySelector('[data-discard-linked]');
        const startScope = draftScope();
        const data = store.data;
        const active = () => dialog.open && data === store.data && draftScope() === startScope;
        const photos = quickPhotos(app, dialog, saveDraft);
        const changed = () => !!(body.value.trim() || photos.count || branch.value.trim() || group.value !== linkKinds[ref.type]);
        dialog._tipsChanged = changed;
        const lookup = () => {
            // A text draft in the main editor, even for this same part, is independent.
            const previous = readTipsDrafts(app).find(({ entry }) => entry.kind === 'linked'
                && entry.owner === owner.value && cleanLinks(entry.links).some(link => linkKey(link) === linkKey(ref)));
            resume.hidden = !previous;
            if (!previous) return;
            resume.textContent = '下書きから再開　' + app.formatTipsDateTime(previous.entry.at)
                + '　' + (previous.entry.body.trim().slice(0, 36) || draftPath(previous.entry)) + draftAttachmentLabel(previous);
            resume.onclick = () => resumeWithPhotos(app, previous, () => {
                if (!active() || !valid() || changed() || previous.entry.owner !== owner.value || app._tipsSaveInProgress
                    || !readTipsDrafts(app).some(row => row.key === previous.key && row.raw === previous.raw)) {
                    return app.showToast('下書きか関連先が変わりました。画面を開き直してください。', 'warning');
                }
                group.value = previous.entry.group;
                branch.value = previous.entry.branch;
                body.value = previous.entry.body;
                dialog._tipsDraft = previous.textOnly ? null : previous;
                photos.reset(pendingDraftFiles(previous)?._tipsLocalFiles, previous.entry);
                suggest();
                saveDraft();
                body.focus();
            });
        };
        function saveDraft() {
            if (!active() || dialog.hasAttribute('aria-busy')) return;
            error.textContent = '';
            const dirty = changed();
            saveTextDraft(app, dialog, dirty ? {
                kind: 'linked', owner: owner.value, group: group.value, branch: branch.value, child: '',
                body: body.value, links: [ref], files: !!photos.count, ...photos.layout
            } : null, photos.count ? { _tipsLocalFiles: photos.files } : null);
            back.textContent = dirty ? '下書きを残して閉じる' : '閉じる';
            discard.hidden = !dirty;
            if (dirty) resume.hidden = true;
            else lookup();
        }
        owner.onchange = group.oninput = () => { suggest(); saveDraft(); };
        branch.oninput = body.oninput = saveDraft;
        suggest();
        lookup();
        back.onclick = () => {
            if (dialog.hasAttribute('aria-busy')) return;
            if (changed()) {
                saveDraft();
                if (dialog._tipsDraftError || !dialog._tipsDraft) return;
                const media = draftFiles.get(dialog._tipsDraft.key)?.media;
                if (media && media.state !== 'saved') return;
                app.showToast('下書きを残しました。同じ関連先かTIPSの「下書きから再開」で開けます。', 'info');
            }
            dialog.close();
        };
        discard.onclick = () => {
            if (!active() || dialog.hasAttribute('aria-busy') || !confirm('入力中のTIPSの下書きと写真を破棄しますか？')) return;
            finishTipsDraft(app, dialog);
            dialog.close();
        };
        // A parent modal can close independently. Its child draft must survive that close.
        dialog.addEventListener('close', () => {
            finishTipsDraft(app, dialog, true);
            if (app.currentView === 'tips') renderTipsDrafts(app);
        }, { once: true });
        form.onsubmit = async event => {
            event.preventDefault();
            if (!dialog.open || app._tipsSaveInProgress || app._tipsDeleteInProgress) return;
            const entry = { group: group.value.trim(), branch: branch.value.trim(), body: body.value.trim(), owner: owner.value };
            if (!entry.group) { group.focus(); error.textContent = 'グループを入力してください。'; return; }
            if (!entry.body && !photos.count) { body.focus(); error.textContent = '本文を入力するか写真を追加してください。'; return; }
            const validate = () => {
                if (!dialog.open || !valid()) throw new Error(stale);
                if (entry.owner && !tipMembers().includes(entry.owner)) throw new Error('保存先の社員を選び直してください。');
            };
            app._tipsSaveInProgress = true;
            dialog.setAttribute('aria-busy', 'true');
            form.inert = true;
            error.textContent = '';
            let saved;
            try {
                validate();
                try { entry.attachments = await photos.read(); }
                catch { throw new Error('写真を読み込めませんでした。写真を確認してください。'); }
                saved = await store.runAtomicSaveBatch(() => {
                    validate();
                    const card = insertTipsCard(app.ensureTipsState(), entry);
                    saveLinks(card, [ref]);
                    return card;
                });
            } catch (err) {
                error.textContent = '保存できませんでした。' + (err.message || '入力内容を確認してください。');
                return;
            } finally {
                app._tipsSaveInProgress = false;
                dialog.removeAttribute('aria-busy');
                form.inert = false;
            }
            finishTipsDraft(app, dialog);
            dialog.close();
            onSaved(saved);
        };
        dialog.showModal();
        body.focus();
    }

    function todoTipSource(note) {
        return { id: note.id, createdAt: note.createdAt || '' };
    }

    proto.resolveTodoTip = function (source) {
        if (!source?.id) return;
        return lookupCards(this).find(note => note.id === source.id && (note.createdAt || '') === source.createdAt);
    };

    const taskLabels = { todo: '未着手', progress: '進行中', done: '完了' };
    const taskState = task => task.status === 'progress' ? 'progress'
        : task.status === 'done' || (!task.status && task.done) ? 'done' : 'todo';

    // Share this join only within the current render, using the same source
    // identity and visibility checks as "元のTIPS". Never change the card itself.
    function tipTasks(app, note) {
        const cache = photoIndexes.get(app);
        if (cache?.tasks) return cache.tasks.get(note) || [];
        const index = new Map();
        const tasks = Array.isArray(store.activeData?.localTodos) ? store.activeData.localTodos : [];
        if (tasks.some(task => task?.tipsSource && !task.archived)) {
            const cards = new Map(lookupCards(app).map(card => [card.id, card]));
            for (const task of tasks) {
                const source = task?.tipsSource;
                if (!source || task.archived) continue;
                const card = cards.get(source.id);
                if (!card || (card.createdAt || '') !== source.createdAt) continue;
                if (!index.has(card)) index.set(card, []);
                index.get(card).push(task);
            }
        }
        if (cache) cache.tasks = index;
        return index.get(note) || [];
    }

    function taskSummary(tasks) {
        const counts = { todo: 0, progress: 0, done: 0 };
        for (const task of tasks) counts[taskState(task)]++;
        const state = counts.progress ? 'progress' : counts.todo ? 'todo' : 'done';
        const label = Object.keys(counts).filter(k => counts[k]).map(k => taskLabels[k] + counts[k] + '件').join('、');
        return { state, label: tasks.length ? 'ToDo　' + label : '' };
    }

    function taskBadge(app, note) {
        const tasks = tipTasks(app, note);
        const { state, label } = taskSummary(tasks);
        return `<strong data-tip-tasks="${app.escapeHtml(String(note.id))}" class="tips-task-badge ${state}" ${tasks.length ? '' : 'hidden'}
            title="${label}" aria-label="${label}">${tasks.length ? 'ToDo ' + taskLabels[state] + (tasks.length > 1 ? ' 他' + (tasks.length - 1) + '件' : '') : ''}</strong>`;
    }

    function taskDetails(app, note, terms = []) {
        const tasks = tipTasks(app, note);
        const canEdit = !app._tipsSelection && !app._tipsLookup?.fromTodo;
        const now = new Date();
        return `<div class="tips-task-details" ${tasks.length ? '' : 'hidden'} role="group" aria-label="関連ToDo">
            ${tasks.map(task => {
                const { date, time } = app.getKanbanDeadline(task);
                const overdue = app.getKanbanDeadlineStatus(task, now) === 'overdue';
                const title = String(task.title || '無題');
                return `<div><b class="tips-task-badge ${taskState(task)}">ToDo ${taskLabels[taskState(task)]}</b>
                    <span>${app.highlightTipsText(title, terms)}</span>
                    ${date ? `<small class="${overdue ? 'overdue' : ''}">${overdue ? '期限超過' : '期限'}　${app.escapeHtml([date, time].filter(Boolean).join(' '))}</small>` : ''}
                    ${canEdit && task.id != null && task.id !== '' ? `<button type="button" data-edit-tip-task="${app.escapeHtml(String(task.id))}"
                        aria-label="${app.escapeHtml(title)} のToDoを編集" aria-haspopup="dialog"><i class="fa-solid fa-pen" aria-hidden="true"></i> ToDoを編集</button>` : ''}
                </div>`;
            }).join('')}</div>`;
    }

    function refreshTipTasks(app, source, preview, taskId) {
        // Rollback may replace the original object before a successful retry.
        const note = app.resolveTodoTip(source);
        if (!note) return;
        const edited = taskId != null;
        const terms = app._tipsLookup ? app.getTipsSearchTerms(app._tipsLookup.query) : app.getTipsMapSearchTerms();
        const rebuild = app.currentView === 'tips' && !app._tipsLookup && (terms.length || app.getTipsFilters().todo !== 'all');
        if (rebuild) {
            // Editing a title or status can change which cards are visible. Keep
            // the reader open even when its card is no longer in the results.
            const list = document.getElementById('tips-map-node-notes');
            const trigger = app._tipsPreviewTrigger;
            const expanded = !preview.querySelector('.tips-note-preview-body.collapsed');
            const scroll = preview.querySelector('.tips-preview-scroll')?.scrollTop || 0;
            const row = refreshTipsList(app, list, note.id, '.tips-map-node-note-open');
            if (!preview.isConnected) return;
            const card = [...document.querySelectorAll('#tips-list [data-tip-tasks]')].find(b => b.dataset.tipTasks === String(note.id));
            app._tipsPreviewTrigger = row?.querySelector('.tips-map-node-note-open')
                || (trigger?.isConnected ? trigger : card?.closest('.tips-circle-node-wrap, .tips-note-card')?.querySelector('button.note, .tips-read-btn'))
                || document.querySelector('#tips-map-node-notes input[type=search]')
                || document.getElementById(app.getTipsFilters().todo === 'all' ? 'tips-search-input' : 'tips-filter-todo');
            app.openTipsNotePreview(note.id, { refresh: true, expandBody: expanded });
            preview = document.getElementById('tips-note-preview');
            if (!preview) return;
            preview.querySelector('.tips-preview-scroll').scrollTop = scroll;
        } else {
            const html = taskBadge(app, note);
            const { label } = taskSummary(tipTasks(app, note));
            for (const badge of document.querySelectorAll('[data-tip-tasks]')) {
                if (badge.dataset.tipTasks !== String(note.id)) continue;
                const circle = badge.closest('.tips-circle-node.note');
                if (circle) circle.setAttribute('aria-label', circle.title + 'を読む　' + label);
                badge.outerHTML = html;
            }
            if (!preview.isConnected) return;
            const details = preview.querySelector('.tips-task-details');
            const offset = details.scrollTop;
            details.outerHTML = taskDetails(app, note, terms);
            preview.querySelector('.tips-task-details').scrollTop = offset;
            prepareTipsTodo(app, preview, note);
        }
        const status = preview.querySelector('[data-tips-todo-status]');
        if (!status) return;
        status.hidden = false;
        status.textContent = edited ? '関連ToDoを更新しました' : 'ToDoに登録しました';
        if (rebuild && !app._tipsVisibleIds.has(note.id)) status.textContent += '（このカードは絞り込みの対象外になりました）';
        const target = edited && [...preview.querySelectorAll('[data-edit-tip-task]')].find(b => b.dataset.editTipTask === taskId);
        (target || preview.querySelector('[data-tips-todo]'))?.focus({ preventScroll: true });
    }

    function relatedTodo(id) {
        const matches = (store.activeData.localTodos || []).filter(todo => String(todo.id) === String(id));
        return matches.length === 1 ? matches[0] : null;
    }

    proto.openTipsFromTodo = function (trigger) {
        if (!trigger?.isConnected || this._tipsLookup) return;
        const id = trigger.dataset.todoTip;
        const source = relatedTodo(id)?.tipsSource;
        const note = this.resolveTodoTip(source);
        if (!note) {
            return this.showToast('元のカードが見つからないか、表示対象外です。TIPSの「カード表示」を確認してください。', 'warning');
        }
        this.openTipsLookup(trigger, [lookupItem(note)], 0, { fromTodo: id });
    };

    function prepareTipsTodo(app, preview, note) {
        const button = preview.querySelector('[data-tips-todo]');
        if (!button) return;
        const data = store.data, department = data.currentDepartmentId;
        const source = todoTipSource(note), snapshot = draftSource(note);
        const open = (id, expected) => {
            if (app._tipsSaveInProgress || app._tipsDeleteInProgress || app._safeEditBusy
                || document.getElementById('kt-todo-modal-overlay')) return;
            const current = app.resolveTodoTip(source);
            if (!preview.isConnected || data !== store.data || department !== data.currentDepartmentId
                || !current || app.getTipsActionNote(note.id) !== current || !sameDraftSource({ source: snapshot }, current)) {
                return app.showToast('カードが変わりました。開き直してください。', 'warning');
            }
            const task = id != null ? relatedTodo(id) : null;
            if (id != null && (!task || task.archived || app.resolveTodoTip(task.tipsSource) !== current
                || JSON.stringify(task) !== expected)) {
                return app.showToast('関連ToDoが変わりました。カードを開き直してください。', 'warning');
            }
            const body = String(note.body || '').trim();
            const first = body.split(/\r?\n/)[0] || app.getTipsMapExcerpt(note, [], 52);
            const title = Array.from(first).slice(0, 60).join('') || tipGroup(note);
            app.openKanbanTodoModal(task ? taskState(task) : 'todo', id ?? '', false, false, {
                source, title, description: body, owner: tipOwner(note),
                label: [tipOwner(note) || '共通', tipGroup(note), note.branch, tipChild(note)].filter(Boolean).join(' › '),
                onSaved() { refreshTipTasks(app, source, preview, id); }
            });
        };
        button.onclick = () => open();
        for (const edit of preview.querySelectorAll('[data-edit-tip-task]')) {
            const id = edit.dataset.editTipTask;
            const original = relatedTodo(id);
            if (!original) {
                edit.disabled = true;
                edit.title = 'ToDoを特定できません。ToDo画面で確認してください。';
                continue;
            }
            const expected = JSON.stringify(original);
            edit.onclick = () => open(id, expected);
        }
    }

    function currentLookupNote(app, lookup, id) {
        const item = lookup.items.find(row => row.id === id);
        if (!item || !lookup.trigger.isConnected || item.departmentId !== store.data.currentDepartmentId) return;
        const note = lookupCards(app).find(row => row.id === id);
        if (!note || tipOwner(note) !== item.owner || (note.createdAt || '') !== item.createdAt) return;
        if (lookup.fromTodo && app.resolveTodoTip(relatedTodo(lookup.fromTodo)?.tipsSource) !== note) return;
        if (lookup.target && !refersTo(app, note, lookup.target, new Map())) return;
        return note;
    }

    function renderTipsSearchReturn(app) {
        const state = app._tipsSearchReturn;
        if (state && (state.department !== store.data.currentDepartmentId
            || state.scope !== lookupOwner(app) || state.shared !== withShared(app))) app._tipsSearchReturn = null;
        for (const button of document.querySelectorAll('[data-tips-search-back]')) button.hidden = !app._tipsSearchReturn;
    }

    proto.returnToTipsSearch = function () {
        renderTipsSearchReturn(this);
        const state = this._tipsSearchReturn;
        if (!state || this._tipsSaveInProgress || this._tipsDeleteInProgress) return;
        this._tipsSearchReturn = null;
        renderTipsSearchReturn(this);
        this._restoreUnifiedSearchState = state.search;
        this.openShiftNotebookSearchResults(state.search.query, state.search.period);
    };

    proto.navigateTipsSearchResult = function (trigger, item, query, period, edit) {
        if (!item || this._tipsSaveInProgress || this._tipsDeleteInProgress) return;
        const note = currentLookupNote(this, { trigger, items: [item] }, item.id);
        if (!note || (note.updatedAt || '') !== item.updatedAt) {
            return this.showToast('カードが変更されています。もう一度検索してください。', 'warning');
        }
        if (this._tipsSelection) return this.showToast('カードの選択を終了してからお試しください。', 'info');
        const onBoard = this._tipsOwnerDepartment === store.data.currentDepartmentId;
        const same = onBoard && note.id === this._editingTipsId && this.matchesTipsEditSource(note);
        if (edit && onBoard && !same) {
            const dirty = this.hasUnsavedTipsDraft() || this.isTipsBodyEditorDirty();
            if (!parkTipsEditor(this, dirty)) return;
            this.clearTipsForm(true);
        }
        this.markUnifiedSearchResultOpened(item.resultKey);
        this.rememberUnifiedSearchReturn(query, period);
        const search = this._unifiedSearchReturn;
        this._unifiedSearchReturn = null;
        if (this._tipsLookup) this.closeTipsNotePreview();
        this.closeModal();
        if (this.currentView !== 'tips') this.switchView('tips');
        if (this.currentView !== 'tips' || !this.getOwnerTips().includes(note)) return;
        this._tipsSearchReturn = { search, department: item.departmentId, scope: lookupOwner(this), shared: withShared(this) };
        renderTipsSearchReturn(this);
        if (edit) this.editTipsNote(note.id, true);
        else showTipsInCircle(this, note);
    };

    // Keep the underlying search results or unsaved form intact. The native
    // dialog restricts focus to the reader and any attachment opened over it.
    proto.openTipsLookup = function (trigger, items, index, { query = '', period = 'all', target = null, fromTodo = null }) {
        const item = items[index];
        if (!item || this._tipsLookup || document.getElementById('tips-note-preview')) return;
        const lookup = { trigger, items, query, period, target, fromTodo };
        if (!currentLookupNote(this, lookup, item.id)) {
            return this.showToast('カードまたは関連先が変わっています。元の画面を開き直してください。', 'warning');
        }
        const reader = document.createElement('dialog');
        reader.id = 'tips-lookup-reader';
        reader.setAttribute('aria-label', 'TIPSの閲覧');
        reader.addEventListener('cancel', event => {
            event.preventDefault();
            if (reader.querySelector('#tips-attachment-viewer')) this.closeTipsAttachmentViewer();
            else this.closeTipsNotePreview();
        });
        reader.addEventListener('close', () => {
            if (this._tipsLookup === lookup) this.closeTipsNotePreview();
        });
        document.body.append(reader);
        reader.showModal();
        lookup.reader = reader;
        this._tipsLookup = lookup;
        try {
            this.openTipsNotePreview(item.id, { trigger, expandBody: true });
        } catch (error) {
            this.closeTipsNotePreview();
            throw error;
        }
    };

    function openTipsLinkPicker(app, refs, valid, choose, replace = null) {
        const { dialog, box, error } = tipsDialog('tips-link-picker', replace ? '関連先を付け替え' : '関連先を追加');
        box.innerHTML = `<div class="tips-link-query">
            <select aria-label="関連先の種類"><option value="part">部品</option><option value="machine">設備</option><option value="guide">手順書</option></select>
            <input type="search" placeholder="名前・型番などで検索" aria-label="関連先を検索"></div>
            <output></output><div class="tips-link-results"></div>`;
        const type = box.querySelector('select'), query = box.querySelector('input');
        if (replace) {
            type.value = replace.type;
            type.disabled = true;
            const from = document.createElement('p');
            from.textContent = '現在の関連先　' + (replace.label || '名称なし');
            box.prepend(from);
        }
        const cache = new Map();
        const registered = new Set(refs.map(value => linkKey(resolveTipLink(app, value, cache)?.ref || value)));
        const results = box.querySelector('.tips-link-results');
        let items = [];
        const draw = () => {
            const terms = app.getTipsSearchTerms(query.value);
            const matches = items.filter(item => terms.every(term => item.search.includes(term)));
            box.querySelector('output').textContent = matches.length + '件';
            results.replaceChildren();
            if (!matches.length) results.textContent = '一致する' + linkKinds[type.value] + 'がありません。';
            let count = 0;
            const more = document.createElement('button');
            more.type = 'button';
            more.textContent = 'さらに表示';
            const next = () => {
                more.remove();
                for (const { ref } of matches.slice(count, count + 50)) {
                    const choice = document.createElement('button');
                    choice.type = 'button';
                    choice.dataset.linkId = ref.id;
                    choice.disabled = registered.has(linkKey(ref));
                    choice.textContent = (choice.disabled ? '登録済み　' : replace ? '→ ' : '＋ ') + ref.label;
                    choice.onclick = () => {
                        const live = resolveTipLink(app, ref)?.ref;
                        if (!dialog.open || !valid() || app._tipsSaveInProgress || app._tipsDeleteInProgress
                            || !live || live.id !== ref.id || live.label !== ref.label || (replace && replace.type !== ref.type)) {
                            error.textContent = '関連先が変わりました。開き直してください。';
                            return;
                        }
                        if (replace && !confirm('「' + (replace.label || '名称なし') + '」を「' + ref.label + '」に付け替えますか？')) return;
                        dialog.close();
                        return choose(ref);
                    };
                    results.append(choice);
                    count++;
                }
                if (count < matches.length) results.append(more);
            };
            more.onclick = next;
            next();
        };
        const switchType = () => {
            items = [...linkTargets(app, type.value).values()].filter(Boolean)
                .sort((a, b) => a.ref.label.localeCompare(b.ref.label, 'ja', { numeric: true }));
            query.value = '';
            draw();
        };
        type.onchange = switchType;
        query.oninput = draw;
        switchType();
        dialog.showModal();
        query.focus();
    }

    // Check all cards in the current employee scope, independent of board filters.
    function reviewLinks(app) {
        const rows = [], cache = new Map();
        for (const note of lookupCards(app)) {
            const refs = cleanLinks(note.tipsLinks);
            for (const ref of refs) {
                if (!resolveTipLink(app, ref, cache)) rows.push({ note, ref, refs });
            }
        }
        return rows;
    }

    function updateLinkReview(app) {
        const button = document.getElementById('tips-link-review-open');
        const count = reviewLinks(app).length;
        button.hidden = !count;
        button.querySelector('span').textContent = count + '件';
    }

    proto.openTipsLinkReview = function () {
        if (this._tipsSaveInProgress || this._tipsDeleteInProgress || this.currentView !== 'tips') return;
        const data = store.data, department = data.currentDepartmentId;
        const scope = lookupOwner(this), shared = withShared(this);
        const { dialog, box, error } = tipsDialog('tips-link-review', 'リンク切れの確認');
        const valid = () => dialog.open && this.currentView === 'tips' && data === store.data
            && department === data.currentDepartmentId && scope === lookupOwner(this) && shared === withShared(this);
        const stale = 'カードまたは関連先が変わりました。最新の一覧を確認してください。';
        box.innerHTML = `<p><b></b>のカードを、検索や絞り込みに関係なく確認できます。付け替えや解除をしても本文や写真は残ります。</p>
            <output role="status"></output><div class="tips-link-issues"></div>`;
        box.querySelector('p b').textContent = displayOwner(this);
        const list = box.querySelector('.tips-link-issues');
        const draw = (message = '') => {
            const rows = reviewLinks(this);
            box.querySelector('output').textContent = message + (rows.length ? 'リンク切れ ' + rows.length + '件' : 'リンク切れはありません。');
            list.replaceChildren();
            for (const { note, ref, refs } of rows) {
                const id = note.id, source = draftSource(note), updated = note.updatedAt;
                const row = document.createElement('article');
                row.innerHTML = `<b></b><p></p><strong></strong><div>
                    <button type="button" data-replace>付け替え</button><button type="button" data-unlink>関連付けを外す</button></div>`;
                row.querySelector('b').textContent = (tipOwner(note) || '共通') + ' ｜ ' + lookupItem(note).title;
                row.querySelector('p').textContent = this.getTipsMapExcerpt(note, [], 85);
                row.querySelector('strong').textContent = linkKinds[ref.type] + '　' + (ref.label || '名称なし');
                const check = () => {
                    const card = lookupCards(this).find(item => item.id === id);
                    if (!valid() || !row.isConnected || !sameDraftSource({ source }, card)
                        || updated !== card.updatedAt || JSON.stringify(cleanLinks(card.tipsLinks)) !== JSON.stringify(refs)
                        || resolveTipLink(this, ref) || this._editingTipsId === id) throw new Error(stale);
                    return card;
                };
                const save = async replacement => {
                    if (!valid() || this._tipsSaveInProgress || this._tipsDeleteInProgress) return;
                    error.textContent = '';
                    this._tipsSaveInProgress = true;
                    dialog.setAttribute('aria-busy', 'true');
                    box.inert = true;
                    let result = '';
                    try {
                        await store.runAtomicSaveBatch(() => {
                            const card = check();
                            if (replacement) {
                                const live = resolveTipLink(this, replacement)?.ref;
                                if (replacement.type !== ref.type || !live || live.id !== replacement.id
                                    || live.label !== replacement.label || refersTo(this, card, replacement, new Map())) throw new Error(stale);
                            }
                            saveLinks(card, refs.map(item => linkKey(item) === linkKey(ref) ? replacement : item));
                            card.updatedAt = new Date().toISOString();
                        });
                        result = replacement ? '付け替えました。' : '関連付けを外しました。';
                    } catch (e) {
                        error.textContent = e.message === stale ? stale : '保存できませんでした。保存先を確認してもう一度お試しください。';
                    } finally {
                        this._tipsSaveInProgress = false;
                        dialog.removeAttribute('aria-busy');
                        box.inert = false;
                    }
                    if (!valid()) return;
                    this.renderTips();
                    draw(result);
                    (list.querySelector('button:enabled') || dialog.querySelector('[data-back]')).focus({ preventScroll: true });
                };
                row.querySelector('[data-replace]').onclick = () => openTipsLinkPicker(this, refs, valid, save, ref);
                row.querySelector('[data-unlink]').onclick = () => {
                    if (confirm('「' + (ref.label || '名称なし') + '」との関連付けだけを外しますか？')) return save(null);
                };
                if (this._editingTipsId === id) {
                    row.querySelector('div').textContent = 'このカードは編集中です。編集画面で関連付けを変更できます。';
                }
                list.append(row);
            }
        };
        draw();
        dialog.showModal();
    };

    function renderTipLinks(app, host, values, change = null, note = null) {
        const refs = cleanLinks(values);
        const data = store.data, department = data.currentDepartmentId;
        const valid = () => app.currentView === 'tips' && host.isConnected && data === store.data && department === data.currentDepartmentId;
        const cache = new Map();
        host.replaceChildren();
        if (change) {
            const add = document.createElement('button');
            add.type = 'button';
            add.dataset.addLink = '';
            add.innerHTML = '<i class="fa-solid fa-link" aria-hidden="true"></i> 部品・設備・手順書を関連付ける';
            add.onclick = () => {
                if (!valid() || app._tipsSaveInProgress || app._tipsDeleteInProgress) return;
                openTipsLinkPicker(app, refs, valid, ref => {
                    change([...refs, ref]);
                    host.querySelector('[data-add-link]')?.focus({ preventScroll: true });
                });
            };
            host.append(add);
        }
        refs.forEach((ref, index) => {
            const target = resolveTipLink(app, ref, cache);
            const item = document.createElement('button');
            item.type = 'button';
            item.dataset.linkKind = ref.type;
            const label = (target ? '' : 'リンク切れ　') + linkKinds[ref.type] + '　' + (target?.ref.label || ref.label || '名称なし');
            item.textContent = label + (change ? '　×' : target ? '　↗' : '');
            item.title = item.ariaLabel = change ? label + ' の関連付けを外す' : label + (target ? ' を開く' : '');
            item.disabled = !change && !target;
            item.onclick = () => {
                if (!valid() || app._tipsSaveInProgress || app._tipsDeleteInProgress) return;
                if (change) {
                    change(refs.filter((_, i) => i !== index));
                    host.querySelector('[data-add-link]')?.focus({ preventScroll: true });
                    return;
                }
                const current = app.getTipsActionNote(note.id);
                const live = resolveTipLink(app, ref);
                if (!live || !current || !cleanLinks(current.tipsLinks).some(value => linkKey(value) === linkKey(ref))) {
                    return app.showToast('関連先が見つかりません。カードを開き直してください。', 'warning');
                }
                app.closeTipsNotePreview();
                app.closeTipsMapNodeNotes();
                live.open();
            };
            host.append(item);
        });
    }

    function renderFormLinks(app) {
        const box = document.getElementById('tips-links');
        if (!box) return;
        renderTipLinks(app, box, app._tipsLinks, refs => {
            app._tipsLinks = refs;
            renderFormLinks(app);
            saveTipsFormDraft(app);
        });
    }

    const tipRevisions = note => Array.isArray(note?.tipsRevisions)
        ? note.tipsRevisions.filter(row => typeof row?.body === 'string').slice(0, 3) : [];

    // Called inside the same atomic write as the new body. Metadata-only
    // changes and new cards never use up a revision.
    function commitTipsBody(note, body) {
        if ((note.body || '') === body) return;
        note.tipsRevisions = [
            { body: String(note.body || ''), replacedAt: new Date().toISOString() },
            ...tipRevisions(note)
        ].slice(0, 3);
        note.body = body;
    }

    proto.openTipsRevisions = function (id) {
        const note = this.getTipsActionNote(id);
        const versions = tipRevisions(note);
        if (!note || !versions.length || this._tipsSelection) return;
        const data = store.data, department = data.currentDepartmentId, owner = tipOwner(note);
        const original = draftSource(note), snapshot = JSON.stringify(versions);
        const { dialog, box, error } = tipsDialog('tips-revisions', '本文の変更履歴');
        const describe = (heading, body) => {
            const article = document.createElement('article');
            article.innerHTML = '<h3></h3><p></p>';
            article.querySelector('h3').textContent = heading;
            article.querySelector('p').textContent = body || '（本文なし・添付のみ）';
            box.append(article);
            return article;
        };
        const path = document.createElement('small');
        path.textContent = [owner || '共通', tipGroup(note), note.branch, tipChild(note)].filter(Boolean).join(' › ');
        box.append(path);
        describe('現在の本文', note.body);
        const preview = document.getElementById('tips-note-preview');
        versions.forEach((version, i) => {
            const when = version.replacedAt ? this.formatTipsDateTime(version.replacedAt) + ' に更新' : '';
            const article = describe((i + 1) + 'つ前　' + when, version.body);
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = 'この本文に戻す';
            button.disabled = version.body === note.body || (!version.body.trim() && !hasAttachment(tipFiles(note)));
            if (button.disabled) button.textContent = version.body === note.body ? '現在と同じ本文です' : '添付がないため本文を空にできません';
            article.append(button);
            button.onclick = async () => {
                if (this._tipsSaveInProgress || this._tipsDeleteInProgress || button.disabled) return;
                const changed = 'カードが変わりました。開き直してください。';
                const editing = 'このカードを編集中です。更新か編集取消のあとに復元してください。';
                const hasChanges = () => this._editingTipsId === id && (this.hasUnsavedTipsDraft() || this.isTipsBodyEditorDirty());
                if (!sameDraftSource({ source: original }, this.getTipsActionNote(id))) return error.textContent = changed;
                if (hasChanges()) return error.textContent = editing;
                if (!confirm('本文だけを戻します。今の本文も履歴に残ります。よろしいですか？')) return;
                dialog.setAttribute('aria-busy', 'true');
                this._tipsSaveInProgress = true;
                try {
                    await store.runAtomicSaveBatch(() => {
                        const current = this.getTipsActionNote(id);
                        if (!dialog.open || this.currentView !== 'tips' || store.data !== data || department !== data.currentDepartmentId
                            || this.ensureTipsState().filter(n => n.id === id).length !== 1 || !current
                            || !sameDraftSource({ source: original }, current) || JSON.stringify(tipRevisions(current)) !== snapshot
                            || (!version.body.trim() && !hasAttachment(tipFiles(current)))) throw new Error(changed);
                        if (hasChanges()) throw new Error(editing);
                        commitTipsBody(current, version.body);
                        current.updatedAt = new Date().toISOString();
                    });
                } catch (e) {
                    error.textContent = [changed, editing].includes(e.message) ? e.message : '復元できませんでした。保存先を確認してください。';
                    return;
                } finally {
                    this._tipsSaveInProgress = false;
                    dialog.removeAttribute('aria-busy');
                }
                dialog.close();
                if (store.data !== data || department !== data.currentDepartmentId || this.currentView !== 'tips') return;
                if (this._editingTipsId === id && this._tipsEditSource) {
                    this._tipsEditSource.body = version.body;
                    document.getElementById('tips-body-input').value = version.body;
                    saveTipsFormDraft(this);
                }
                this.closeTipsMapNodeNotes();
                this.renderTips();
                if (preview?.isConnected) this.openTipsNotePreview(id, { refresh: true, expandBody: true });
                this.showToast('本文を復元しました。', 'success');
            };
        });
        dialog.showModal();
    };

    function showTipsInCircle(app, note) {
        app.toggleTipsRecent(false);
        app.tipsDisplayMode = 'map';
        try {
            localStorage.setItem(displayModeKey, 'map');
            localStorage.setItem(mapLayoutKey, 'circle');
        } catch (_) { /* The current view can still be rendered. */ }
        app.renderTips();
        if (!app._tipsVisibleIds.has(note.id)) {
            app.resetTipsFilters(false);
            app.showToast('このカードを表示するため、検索と絞り込みを解除しました。', 'info');
        }
        const focus = app.revealTipsCircleCard(branchPlace(app, note), note);
        if (!focus) return;
        document.querySelectorAll('.tips-jump-highlight').forEach(el => el.classList.remove('tips-jump-highlight'));
        focus.classList.add('tips-jump-highlight');
        focus.scrollIntoView({ block: 'center', inline: 'nearest' });
        setTimeout(() => focus.classList.remove('tips-jump-highlight'), 4500);
    }

    function renderTipsRecent(app) {
        const panel = document.getElementById('tips-recent-panel');
        if (!panel || panel.hidden) return;
        const owner = app._tipsOwnerScope;
        const source = store.data;
        const key = recentKey();
        const valid = () => source === store.data && key === recentKey() && owner === app._tipsOwnerScope;
        const notes = new Map(app.getOwnerTips().map(note => [note.id, note]));
        const find = row => {
            const note = notes.get(row.id);
            return note && row.owner === tipOwner(note) && row.created === (note.createdAt || '') ? note : null;
        };
        const entries = readRecent().filter(find).slice(0, 10);
        const label = displayOwner(app);
        panel.innerHTML = `<header><b>${app.escapeHtml(label)}　最近見たカード</b>
            <button type="button" data-clear>履歴を消去</button>
            <button type="button" data-close aria-label="最近見たカードを閉じる" title="閉じる"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button></header>
            <small>このブラウザーで開いた順に最大10件。検索・絞り込みは適用されません。</small>
            <div class="tips-recent-list"></div>`;
        const list = panel.querySelector('.tips-recent-list');
        if (!entries.length) list.textContent = 'まだ閲覧履歴がありません。';
        panel.querySelector('[data-close]').onclick = () => app.toggleTipsRecent(false);
        const clear = panel.querySelector('[data-clear]');
        clear.hidden = !entries.length;
        clear.onclick = () => {
            if (!valid() || !confirm(label + 'の閲覧履歴を消去しますか？ カードは残ります。')) return;
            writeRecent(owner == null ? [] : readRecent().filter(row => !visibleOwner(app, row.owner)));
            renderTipsRecent(app);
            panel.querySelector('[data-close]').focus();
        };
        for (const row of entries) {
            const note = find(row);
            const button = document.createElement('button');
            button.type = 'button';
            button.dataset.recentId = note.id;
            button.innerHTML = '<small></small><b></b><time></time>';
            button.querySelector('small').textContent = [tipOwner(note) || '共通', tipGroup(note), note.branch, tipChild(note)].filter(Boolean).join(' › ');
            button.querySelector('b').textContent = app.getTipsMapExcerpt(note, [], 52);
            button.querySelector('time').textContent = app.formatTipsDateTime(row.at);
            addTipThumbnail(app, button, tipFiles(note));
            button.onclick = () => {
                if (!valid() || !app.getOwnerTips().includes(note) || !find(row)) return renderTipsRecent(app);
                app.openTipsNotePreview(note.id, { trigger: button });
            };
            const item = document.createElement('div');
            item.className = 'tips-recent-entry';
            const jump = document.createElement('button');
            jump.type = 'button';
            jump.dataset.jump = note.id;
            jump.innerHTML = '<i class="fa-solid fa-location-crosshairs" aria-hidden="true"></i> サークルで表示';
            jump.setAttribute('aria-label', button.querySelector('b').textContent + ' をサークルで表示');
            jump.onclick = () => {
                if (!valid() || !app.getOwnerTips().includes(note) || !find(row)) return renderTipsRecent(app);
                if (app._tipsSelection) return app.showToast('選択を終了してからお試しください。', 'info');
                showTipsInCircle(app, note);
            };
            item.append(button, jump);
            list.append(item);
        }
    }

    proto.toggleTipsRecent = function (show) {
        const panel = document.getElementById('tips-recent-panel');
        const button = document.getElementById('tips-recent-open');
        panel.hidden = !(show ?? panel.hidden);
        button.setAttribute('aria-expanded', String(!panel.hidden));
        if (!panel.hidden) renderTipsRecent(this);
        else {
            panel.replaceChildren();
            button.focus({ preventScroll: true });
        }
    };

    proto.markTipsNoteViewed = function (noteId = '') {
        const note = this.getTipsActionNote(noteId);
        if (!note) return null;
        rememberTipsRead(this, note);
        note.lastViewedAt = new Date().toISOString();
        store.save();
        return note;
    };

    // Store a sequence of card IDs alongside the department, without touching
    // a card's body, owner or dates. The sequence permutes only its own slots
    // within each branch. New cards and unrelated branches keep their places.
    const cardOrderKey = (app, note) => JSON.stringify([app.normalizeTipsLabel(tipGroup(note)),
        app.normalizeTipsLabel(tipBranch(note)), childKey(app, note), note.favorite === true]);
    const savedCardOrder = () => Array.isArray(store.activeData.tipsCardOrder) ? store.activeData.tipsCardOrder : [];

    function manualCardOrder(app, notes) {
        const ranked = new Map(savedCardOrder().map((id, index) => [id, index]));
        const sorted = notes.slice().sort((a, b) => app.compareTipsNotes(a, b, 'createdDesc'));
        const groups = new Map();
        sorted.forEach((note, index) => {
            if (!ranked.has(note.id)) return;
            const key = cardOrderKey(app, note);
            if (!groups.has(key)) groups.set(key, []);
            groups.get(key).push(index);
        });
        for (const slots of groups.values()) {
            const assigned = slots.map(i => sorted[i]).sort((a, b) => ranked.get(a.id) - ranked.get(b.id));
            slots.forEach((index, i) => { sorted[index] = assigned[i]; });
        }
        return sorted;
    }

    function resetCardOrderOnLoad(app) {
        const select = document.getElementById('tips-sort-select');
        if (!select || app._tipsOrderData === store.data && app._tipsOrderDept === store.data.currentDepartmentId) return;
        if (savedCardOrder().length) select.value = 'manual';
        else if (select.value === 'manual') select.value = 'createdDesc';
        app._tipsOrderData = store.data;
        app._tipsOrderDept = store.data.currentDepartmentId;
    }

    function visibleOrderCards(app, modal) {
        const owned = new Map(app.getOwnerTips().map(n => [String(n.id), n]));
        if (modal) return [...modal.querySelectorAll('[data-tips-node-id]:not([hidden])')]
            .map(row => owned.get(row.dataset.tipsNodeId)).filter(Boolean);
        if (app.tipsDisplayMode === 'map') return app.getTipsVisibleMapNotes();
        return [...app._tipsVisibleIds].map(id => owned.get(String(id))).filter(Boolean);
    }

    function orderSiblings(app, source, modal) {
        const key = cardOrderKey(app, source);
        return visibleOrderCards(app, modal).filter(note => cardOrderKey(app, note) === key);
    }

    async function reorderTipsCards(app, source, target, modal, focus = '') {
        if (app._tipsDeleteInProgress || app._tipsSaveInProgress || app._tipsSelection || !source || !target || source === target) return;
        const siblings = orderSiblings(app, source, modal);
        const from = siblings.indexOf(source), to = siblings.indexOf(target);
        if (from < 0 || to < 0) {
            return app.showToast('同じ分岐の中で、★付き同士、または★なし同士を並べ替えられます。', 'info');
        }
        const next = siblings.slice();
        next.splice(from, 1);
        next.splice(to, 0, source);
        const context = { data: store.data, department: store.data.currentDepartmentId, scope: app._tipsOwnerScope };
        const key = cardOrderKey(app, source);
        const previous = savedCardOrder().slice();
        app._tipsSaveInProgress = true;
        try {
            await store.runAtomicSaveBatch(() => {
                const conflict = '表示中のカードが変わりました。';
                if (!isCurrentBranch(app, context) || app._tipsSelection || (modal && !modal.isConnected)
                    || key !== cardOrderKey(app, source) || JSON.stringify(savedCardOrder()) !== JSON.stringify(previous)) throw new Error(conflict);
                const current = orderSiblings(app, source, modal);
                if (siblings.length !== current.length || current.some((note, index) => siblings[index] !== note)) throw new Error(conflict);
                const changing = new Set(siblings);
                // Keep places for temporarily deleted cards, too, so that a restore
                // after a second reorder cannot push an unrelated card out.
                const all = [...app.ensureTipsState(), ...retainedTipsTrash().filter(row => !row.photo).map(row => row.note)];
                if (new Set(all.map(note => String(note.id))).size !== all.length) throw new Error(conflict);
                const known = new Set(previous);
                let i = 0;
                store.activeData.tipsCardOrder = manualCardOrder(app, all)
                    .filter(note => known.has(note.id) || changing.has(note))
                    .map(note => changing.has(note) ? next[i++].id : note.id);
            });
        } catch {
            return app.showToast('並べ替えを保存できませんでした。カードと保存先を確認してください。', 'warning');
        } finally {
            app._tipsSaveInProgress = false;
        }
        if (!isCurrentBranch(app, context)) return;
        document.getElementById('tips-sort-select').value = 'manual';
        refreshTipsList(app, modal, source.id, focus || '.tips-map-node-note-open');
        app.showToast('分岐内の並び順を保存しました', 'success');
    }

    function updateOrderArrows(app, modal) {
        const groups = new Map();
        const notes = new Map(app.getOwnerTips().map(note => [String(note.id), note]));
        modal.querySelectorAll('[data-tips-node-id]:not([hidden])').forEach(row => {
            const note = notes.get(row.dataset.tipsNodeId);
            if (!note) return;
            const key = cardOrderKey(app, note);
            if (!groups.has(key)) groups.set(key, []);
            groups.get(key).push(row);
        });
        for (const rows of groups.values()) rows.forEach((row, i) => {
            row.querySelector('.tips-order-up').disabled = i === 0;
            row.querySelector('.tips-order-down').disabled = i === rows.length - 1;
        });
    }

    proto.toggleTipsCardOrder = function (button) {
        const modal = button.closest('#tips-map-node-notes');
        const active = modal.classList.toggle('ordering');
        button.setAttribute('aria-pressed', String(active));
        button.querySelector('span').textContent = active ? '並べ替え完了' : '並べ替え';
        if (active) updateOrderArrows(this, modal);
    };

    proto.stepTipsCard = function (button, direction) {
        const modal = button.closest('#tips-map-node-notes.ordering');
        const row = button.closest('[data-tips-node-id]');
        if (!modal?.isConnected || !row || row.hidden || button.disabled) return;
        const note = this.getOwnerTips().find(n => String(n.id) === row.dataset.tipsNodeId);
        if (!note) return;
        const siblings = orderSiblings(this, note, modal);
        const index = siblings.indexOf(note) + direction;
        const focus = index === 0 ? '.tips-order-down' : index === siblings.length - 1 ? '.tips-order-up'
            : direction < 0 ? '.tips-order-up' : '.tips-order-down';
        return reorderTipsCards(this, note, siblings[index], modal, focus);
    };

    function clearOrderMarker(app) {
        app._tipsOrderMarker?.classList.remove('tips-order-before', 'tips-order-after');
        app._tipsOrderMarker = null;
    }

    function orderTarget(app, event) {
        const drag = app._tipsNoteDrag;
        if (!drag || !drag.source?.isConnected || drag.scope !== app._tipsOwnerScope) return;
        const target = event.currentTarget;
        const modal = target.closest('#tips-map-node-notes');
        if (!target.isConnected || target.hidden || drag.source.closest('#tips-map-node-notes') !== modal) return;
        const id = target.querySelector('.tips-favorite')?.dataset.cardId;
        const note = app.getOwnerTips().find(n => String(n.id) === id);
        // Let the section handle a circle card moving to another group.
        if (!note || (drag.circle && app.normalizeTipsLabel(tipGroup(note)) !== app.normalizeTipsLabel(tipGroup(drag.note)))) return;
        return { target, note, modal };
    }

    proto.overTipsOrder = function (event) {
        const hit = orderTarget(this, event);
        if (!hit) return;
        event.preventDefault();
        event.stopPropagation();
        const source = this._tipsNoteDrag.note;
        clearOrderMarker(this);
        if (hit.note === source || cardOrderKey(this, source) !== cardOrderKey(this, hit.note)) {
            event.dataTransfer.dropEffect = 'none';
            return;
        }
        event.dataTransfer.dropEffect = 'move';
        this._tipsOrderMarker = hit.target;
        const prior = this._tipsNoteDrag.source.compareDocumentPosition(hit.target) & Node.DOCUMENT_POSITION_PRECEDING;
        hit.target.classList.add(prior ? 'tips-order-before' : 'tips-order-after');
    };

    proto.leaveTipsOrder = function (event) {
        if (this._tipsOrderMarker === event.currentTarget && !event.currentTarget.contains(event.relatedTarget)) clearOrderMarker(this);
    };

    proto.dropTipsOrder = function (event) {
        const hit = orderTarget(this, event);
        if (!hit) return;
        event.preventDefault();
        event.stopPropagation();
        const source = droppedTipsNote(this, event.dataTransfer);
        this.endTipsNoteDrag();
        if (source) return reorderTipsCards(this, source, hit.note, hit.modal);
    };

    proto.compareTipsNotes = function (a = {}, b = {}, sort = 'createdDesc') {
        if ((a.favorite === true) !== (b.favorite === true)) return a.favorite === true ? -1 : 1;
        const createdA = new Date(a.createdAt || 0).getTime() || 0;
        const createdB = new Date(b.createdAt || 0).getTime() || 0;
        if (sort === 'createdAsc') return createdA - createdB;
        if (sort === 'updatedDesc') {
            const updatedA = new Date(a.updatedAt || a.createdAt || 0).getTime() || 0;
            const updatedB = new Date(b.updatedAt || b.createdAt || 0).getTime() || 0;
            return updatedB - updatedA;
        }
        if (sort === 'sizeDesc') {
            return this.getTipsNoteAttachmentBytes(b) - this.getTipsNoteAttachmentBytes(a) || createdB - createdA;
        }
        if (sort === 'group') {
            const groupDiff = this.normalizeTipsLabel(a.group || '未分類').localeCompare(this.normalizeTipsLabel(b.group || '未分類'), 'ja');
            if (groupDiff) return groupDiff;
            const branchDiff = this.normalizeTipsLabel(a.branch || '').localeCompare(this.normalizeTipsLabel(b.branch || ''), 'ja');
            if (branchDiff) return branchDiff;
        }
        return createdB - createdA;
    };

    proto.renderTipsStorageSummary = function (notes = [], totalCount = null) {
        const box = document.getElementById('tips-storage-summary');
        if (!box) return;
        const attachments = notes.flatMap(note => Array.isArray(note.attachments) ? note.attachments : []);
        const total = notes.reduce((sum, note) => sum + this.getTipsNoteAttachmentBytes(note), 0);
        const warn = total >= this.getTipsTotalAttachmentWarnBytes();
        box.classList.toggle('warn', warn);
        box.classList.toggle('filtered', totalCount !== null);
        box.innerHTML = `
            <span><i class="fa-regular fa-note-sticky" aria-hidden="true"></i>${totalCount == null ? notes.length + '件' : notes.length + '件表示 / 全' + totalCount + '件'}</span>
            <span><i class="fa-solid fa-paperclip"></i>${attachments.length}添付</span>
            <span><i class="fa-solid fa-database"></i>${this.escapeHtml(this.formatTipsFileSize(total))}</span>
            ${warn ? '<b><i class="fa-solid fa-triangle-exclamation"></i> 添付容量が大きくなっています</b>' : ''}
        `;
    };

    proto.getTipsPhotoManagerItemName = function (photoManagerId = '') {
        if (!photoManagerId || typeof this.collectPhotoManagerItems !== 'function') return '';
        const cache = photoIndexes.get(this);
        if (cache && !cache.items) {
            cache.items = new Map();
            for (const item of this.collectPhotoManagerItems()) {
                if (!cache.items.has(item.id)) cache.items.set(item.id, item);
            }
        }
        const item = cache ? cache.items.get(photoManagerId)
            : this.collectPhotoManagerItems().find(entry => entry.id === photoManagerId);
        if (!item) return '';
        return this.getPhotoManagerName?.(item) || item.defaultName || item.title || item.displayName || '';
    };

    proto.getTipsAttachmentDisplayName = function (file = {}, index = 0) {
        if (file.source === 'photoManager') {
            const photoName = this.getTipsPhotoManagerItemName(file.photoManagerId || '');
            if (photoName) {
                const extension = this.getTipsImageAttachmentExtension(file.dataUrl || '');
                return `${photoName}.${extension}`;
            }
        }
        const directName = String(file.name || file.displayName || '').trim();
        if (directName) return directName;
        return `添付${index + 1}`;
    };

    proto.getTipsFavoriteButton = function (note) {
        if (this._tipsSelection) return '';
        const pinned = note.favorite === true;
        const action = pinned ? 'お気に入りを解除' : 'お気に入りに追加';
        const name = String(note.body || note.attachments?.[0]?.name || 'カード').trim().slice(0, 32);
        return `<button type="button" class="tips-favorite" aria-pressed="${pinned}"
            data-card-id="${this.escapeHtml(String(note.id))}" data-card-owner="${this.escapeHtml(tipOwner(note))}"
            title="${action}" aria-label="${this.escapeHtml(name)}　${action}"
            onclick="event.stopPropagation(); app.toggleTipsFavorite(this)"><i class="${pinned ? 'fa-solid' : 'fa-regular'} fa-star" aria-hidden="true"></i></button>`;
    };

    // Rebuild a filtered list from the saved data. Keep its scroll, local search and
    // keyboard focus even if the card has moved, or is now outside the filter.
    function refreshTipsList(app, modal, noteId, control) {
        const view = modal?._tipsView;
        const live = view && modal.isConnected;
        const query = live && modal.querySelector('input[type="search"]').value;
        const filter = live && modal.querySelector('[data-tips-node-filter].active')?.dataset.tipsNodeFilter;
        const scroll = live && modal.querySelector('.tips-map-node-note-list').scrollTop;
        const ordering = live && modal.classList.contains('ordering');
        app.renderTips();
        if (!live || !modal.isConnected) return;
        const { key, normalized, label, groupKey, remainingOnly, child, target } = view;
        const match = app.getTipsVisibleMapNotes().some(note => {
            const group = app.normalizeTipsLabel(tipGroup(note));
            return (!groupKey || groupKey === group) && (key === 'group' ? group : app.normalizeTipsLabel(tipBranch(note))) === normalized;
        });
        if (!match) return app.closeTipsMapNodeNotes();
        const anchor = target && [...document.querySelectorAll('#tips-list [data-circle-target]')]
            .find(el => el.dataset.circleTarget === target);
        const trigger = anchor?.matches('button') ? anchor : anchor?.querySelector('button')
            || (target && app.getTipsCircleBranchButton({ groupKey, branchKey: normalized }));
        app.openTipsMapNodeNotes(key, normalized, label, groupKey, remainingOnly, trigger, child);
        const next = document.getElementById('tips-map-node-notes');
        if (!next || next === modal) return app.closeTipsMapNodeNotes();
        next.querySelector('input[type="search"]').value = query;
        app.setTipsMapNodeFilter(next.querySelector(`[data-tips-node-filter="${filter}"]`) ? filter : 'all');
        if (ordering) next.querySelector('[data-order-toggle]')?.click();
        const list = next.querySelector('.tips-map-node-note-list');
        list.scrollTop = scroll;
        const row = [...list.querySelectorAll('[data-tips-node-id]:not([hidden])')].find(el => el.dataset.tipsNodeId === String(noteId));
        const focus = row?.querySelector(control) || list.querySelector('[data-tips-node-id]:not([hidden]) .tips-map-node-note-open')
            || next.querySelector('input[type="search"]');
        focus.focus({ preventScroll: true });
        if (row && control) {
            const a = row.getBoundingClientRect(), b = list.getBoundingClientRect();
            if (a.top < b.top || a.bottom > b.bottom) row.scrollIntoView({ block: 'nearest' });
        }
        return row;
    }

    proto.toggleTipsFavorite = async function (button) {
        if (this._tipsSaveInProgress || this._tipsDeleteInProgress || !button?.isConnected || this._tipsSelection) return;
        const { cardId, cardOwner } = button.dataset;
        const data = store.data, department = data.currentDepartmentId, scope = this._tipsOwnerScope;
        const note = this.getOwnerTips().find(n => String(n.id) === cardId);
        const pinned = button.getAttribute('aria-pressed') === 'true';
        const valid = () => data === store.data && data.currentDepartmentId === department && scope === this._tipsOwnerScope
            && button.isConnected && note && tipOwner(note) === cardOwner && (note.favorite === true) === pinned
            && this.ensureTipsState().filter(n => String(n.id) === cardId).length === 1 && this.ensureTipsState().includes(note);
        const modal = document.getElementById('tips-map-node-notes');
        const preview = button.closest('#tips-note-preview');
        const from = this._tipsPreviewTrigger;
        const expanded = preview && !preview.querySelector('.tips-note-preview-body.collapsed');
        const offset = preview?.querySelector('.tips-preview-scroll')?.scrollTop;
        button.disabled = this._tipsSaveInProgress = true;
        try {
            await store.runAtomicSaveBatch(() => {
                if (!valid()) throw new Error('カードが変更されました。');
                if (pinned) delete note.favorite;
                else note.favorite = true;
            });
        } catch {
            return this.showToast('お気に入りを変更できませんでした。もう一度お試しください。', 'warning');
        } finally {
            button.disabled = this._tipsSaveInProgress = false;
        }
        if (!button.isConnected || data !== store.data || data.currentDepartmentId !== department || this._tipsOwnerScope !== scope) return;
        const row = refreshTipsList(this, modal, note.id, '.tips-favorite');
        const star = [...document.querySelectorAll('#tips-list .tips-favorite')].find(el => el.dataset.cardId === cardId);
        if (pinned && this.getTipsFilters().favorites) {
            if (preview?.isConnected) this.closeTipsNotePreview();
            if (!document.getElementById('tips-map-node-notes')) document.getElementById('tips-favorites-only')?.focus({ preventScroll: true });
            return this.showToast('お気に入りを解除しました', 'success');
        }
        if (preview?.isConnected) {
            this._tipsPreviewTrigger = row?.querySelector('.tips-map-node-note-open')
                || star?.closest('.tips-circle-node-wrap, .tips-note-card')?.querySelector('button.note, .tips-read-btn')
                || (from?.isConnected ? from : null);
            this.openTipsNotePreview(note.id, { expandBody: expanded });
            const next = document.getElementById('tips-note-preview');
            next.querySelector('.tips-preview-scroll').scrollTop = offset;
            next.querySelector('.tips-favorite')?.focus({ preventScroll: true });
        } else if (!modal) {
            if (star) {
                star.focus({ preventScroll: true });
                star.scrollIntoView({ block: 'nearest' });
            } else {
                this.getTipsCircleBranchButton({ groupKey: this.normalizeTipsLabel(tipGroup(note)),
                    branchKey: this.normalizeTipsLabel(tipBranch(note)) })?.focus({ preventScroll: true });
            }
        }
        this.showToast(pinned ? 'お気に入りを解除しました' : 'お気に入りを先頭に固定しました', 'success');
    };

    proto.getTipsOwnerMoveButton = function (note) {
        const owner = tipOwner(note);
        const label = owner ? '社員・共通へ移動' : '社員へ移動';
        return `<button type="button" class="tips-owner-move-btn" data-note-id="${this.escapeHtml(String(note.id))}"
                    data-owner="${this.escapeHtml(owner)}" title="グループと分岐はそのままで、保存先を変更"
                    onclick="event.stopPropagation(); app.openTipsOwnerMove(this)">
                    <i class="fa-solid fa-user" aria-hidden="true"></i> ${label}
                </button>`;
    };

    proto.getTipsGroupMoveButton = function (group) {
        const name = String(group || '').trim() || '未分類';
        return `<button type="button" class="tips-group-move-btn" data-group="${this.escapeHtml(name)}"
                    data-scope="${this.escapeHtml(ownerKey(this._tipsOwnerScope))}"
                    aria-label="${this.escapeHtml(name)} グループごと社員・共通へ移動" title="グループ内のカードをまとめて社員・共通へ移動"
                    onclick="event.stopPropagation(); app.openTipsOwnerMove(this)">
                    <i class="fa-solid fa-people-arrows" aria-hidden="true"></i> グループの保存先を変更
                </button>`;
    };

    proto.openTipsOwnerMove = function (trigger) {
        const previousDialog = document.getElementById('tips-owner-move');
        if (!trigger?.isConnected || this._tipsSaveInProgress || this._tipsDeleteInProgress || previousDialog?.open) return;
        previousDialog?.remove();
        const data = store.data, departmentId = data.currentDepartmentId;
        const scope = this._tipsOwnerScope;
        const { noteId, owner: previous, group: groupName } = trigger.dataset;
        const grouped = groupName != null;
        const selection = trigger.dataset.selection === 'true' ? this._tipsSelection : null;
        const batch = grouped || !!selection;
        const groupKey = this.normalizeTipsLabel(groupName);
        const sameDepartment = () => store.data === data && store.data.currentDepartmentId === departmentId
            && this._tipsOwnerDepartment === departmentId;
        const matchesGroup = note => (this.normalizeTipsLabel(note.group) || '未分類') === groupKey;
        // Use the full group, even when a search, branch or attachment filter hides part of it.
        const readCards = () => {
            if (!sameDepartment() || this._tipsOwnerScope !== scope) return [];
            const notes = this.ensureTipsState();
            if (selection) {
                if (this._tipsSelection !== selection || selection.scope !== scope) return [];
                const chosen = notes.filter(note => {
                    const entry = selection.cards.get(String(note.id));
                    return entry?.note === note && entry.owner === tipOwner(note)
                        && this._tipsVisibleIds.has(note.id) && visibleOwner(this, entry.owner);
                });
                return chosen.length === selection.cards.size ? chosen : [];
            }
            if (grouped) {
                if (!groupKey || trigger.dataset.scope !== ownerKey(scope)) return [];
                return notes.filter(matchesGroup);
            }
            if (!noteId || !visibleOwner(this, previous)) return [];
            return notes.filter(n => String(n.id) === noteId && tipOwner(n) === previous);
        };
        const cards = readCards().map(note => ({
            note, id: String(note.id ?? ''), owner: tipOwner(note),
            group: note.group, branch: note.branch, body: note.body, child: tipChild(note)
        }));
        const unique = () => {
            const ids = new Set(cards.map(card => card.id));
            if (!ids.size || ids.has('') || ids.size !== cards.length) return false;
            return this.ensureTipsState().filter(note => ids.has(String(note.id))).length === cards.length;
        };
        const candidates = cards.filter(c => grouped ? scope == null || c.owner === scope : visibleOwner(this, c.owner));
        const changed = '部署またはカードが変わりました。一覧から選び直してください。';
        if (grouped && withShared(this) && !candidates.length && cards.some(c => !c.owner)) {
            return this.showToast('共通のグループは、表示を「共通」に切り替えてから移動してください。', 'info');
        }
        if (!candidates.length || !unique() || (!batch && cards.length !== 1)) {
            this.showToast(changed, 'warning');
            this.renderTips();
            return;
        }
        const origins = new Map();
        for (const card of candidates) origins.set(card.owner, (origins.get(card.owner) || 0) + 1);
        const mixed = origins.size > 1 && !selection;
        const dialog = document.createElement('dialog');
        dialog.id = 'tips-owner-move';
        dialog.setAttribute('aria-labelledby', 'tips-owner-move-title');
        dialog.innerHTML = `
            <form class="${batch ? 'tips-move-group' : 'tips-move-single'}">
                <h2 id="tips-owner-move-title"><i class="fa-solid fa-${batch ? 'layer-group' : 'user'}" aria-hidden="true"></i> ${selection ? '選んだカードを社員・共通へ移動' : grouped ? 'グループごと社員・共通へ移動' : 'カードを社員・共通へ移動'}</h2>
                <div class="tips-move-content">
                    <div class="tips-move-card"><b></b><p></p><small></small></div>
                    ${mixed ? `<label for="tips-move-from">移動元</label>
                        <select id="tips-move-from" required autofocus></select>` : ''}
                    <label for="tips-move-to">移動先（社員・共通）</label>
                    <select id="tips-move-to" required ${mixed ? '' : 'autofocus'}></select>
                    ${batch ? `<p class="tips-move-summary" role="status"></p>
                        <details class="tips-move-list" hidden><summary></summary><ul></ul></details>` : ''}
                    <label class="tips-move-follow"><input type="checkbox" checked> 移動後に移動先のカードを表示</label>
                    <p class="tips-move-draft" hidden></p>
                    <p>本文・添付・グループはそのままです。個人のカードも「全員」から確認できます。</p>
                    <p class="tips-move-error" role="alert" hidden></p>
                </div>
                <footer>
                    <button type="button">キャンセル</button>
                    <button type="submit" disabled>移動する</button>
                </footer>
            </form>`;
        const q = selector => dialog.querySelector(selector);
        const from = q('#tips-move-from'), select = q('#tips-move-to'), follow = q('input');
        const cancel = q('[type="button"]'), submit = q('[type="submit"]');
        const error = q('.tips-move-error'), hint = q('.tips-move-draft');
        const warn = message => { error.textContent = message; error.hidden = !message; };
        if (mixed) {
            from.add(new Option('移動元を選択', ''));
            const add = owner => from.add(new Option((owner || '共通') + '（' + origins.get(owner) + '件）', ownerKey(owner)));
            if (origins.has('')) add('');
            for (const owner of origins.keys()) if (owner) add(owner);
            from.add(new Option('全員分（計' + candidates.length + '件）', 'all'));
        }
        const sourceKey = () => mixed ? from.value : origins.size > 1 ? 'all' : ownerKey(candidates[0].owner);
        const inSource = card => sourceKey() === 'all' || ownerKey(card.owner) === sourceKey();
        const nameOf = key => key.slice('owner:'.length);
        const selectedCards = () => candidates.filter(c => inSource(c) && ownerKey(c.owner) !== select.value);
        const editingIn = moving => moving.some(c => c.note.id === this._editingTipsId);
        const targets = () => ['', ...new Set(tipMembers().filter(Boolean))].filter(name => ownerKey(name) !== sourceKey());
        if (selection) {
            q('.tips-move-card b').textContent = '選択したカード　' + cards.length + '件';
            q('.tips-move-card p').textContent = [...origins].map(([name, count]) => (name || '共通') + ' ' + count + '件').join(' ／ ');
            q('.tips-move-card small').textContent = '選んだカードだけが対象です。';
        } else if (grouped) {
            q('.tips-move-card b').textContent = 'グループ名';
            q('.tips-move-card p').textContent = groupName;
            q('.tips-move-card small').textContent = mixed ? '複数の保存先に同じグループがあります。'
                : '移動元　' + (candidates[0].owner || '共通') + '（' + candidates.length + '件）';
        } else {
            const note = cards[0].note;
            q('.tips-move-card b').textContent = '移動元　' + (previous || '共通');
            q('.tips-move-card p').textContent = String(note.body || '').trim().slice(0, 160) || this.getTipsMapExcerpt(note, [], 160);
            const path = [note.group || '未分類', note.branch, tipChild(note)].filter(Boolean).join(' / ');
            q('.tips-move-card small').textContent = path + (note.attachments?.length ? '　添付 ' + note.attachments.length + '件' : '');
        }
        const review = () => {
            const moving = selectedCards();
            const editing = editingIn(moving);
            const draft = this.hasUnsavedTipsDraft();
            const otherDraft = !editing && (this._editingTipsId || draft);
            follow.parentElement.hidden = !!otherDraft;
            if (otherDraft && sourceKey()) follow.checked = false;
            hint.hidden = !(otherDraft || (editing && draft));
            hint.textContent = otherDraft ? '別の入力があるため、今の一覧と入力内容を残します。'
                : '編集中の変更は入力欄に残ります。変更も保存するには移動後に「更新」を押してください。';
            submit.disabled = !select.value || !moving.length;
            if (!batch) return;
            const hidden = moving.filter(card => !this._tipsVisibleIds.has(card.note.id)).length;
            const atDestination = cards.filter(card => ownerKey(card.owner) === select.value).length;
            const messages = [];
            if (selection) {
                if (atDestination) messages.push('移動先にある' + atDestination + '件はそのまま残します。');
                if (select.value) messages.push('「' + (nameOf(select.value) || '共通') + '」に' + moving.length + '件を移動します。');
            } else if (!sourceKey()) messages.push('別の人のカードも含める場合は「全員分」を選びます。');
            else {
                messages.push('分岐に関係なく、グループ内のカードを移動します。');
                if (hidden) messages.push('現在の絞り込みで非表示の' + hidden + '件も含みます。');
                if (atDestination) messages.push('移動先の同名グループ' + atDestination + '件と合わせて' + (atDestination + moving.length) + '件になります。');
            }
            q('.tips-move-summary').textContent = messages.join('');
            const detail = q('.tips-move-list');
            detail.hidden = !moving.length;
            q('summary').textContent = '対象のカードを確認（' + moving.length + '件）';
            q('ul').replaceChildren(...moving.map(({ note, owner }) => {
                const item = document.createElement('li');
                const body = String(note.body || '').trim();
                item.textContent = [owner || '共通', selection && tipGroup(note), note.branch, tipChild(note), body ? body.slice(0, 70) + (body.length > 70 ? '…' : '') : this.getTipsMapExcerpt(note, [], 70)].filter(Boolean).join(' ／ ');
                return item;
            }));
            submit.textContent = moving.length ? moving.length + '件を移動' : '移動する';
        };
        const populate = () => {
            select.replaceChildren(new Option('移動先を選択', ''));
            if (sourceKey()) for (const name of targets()) select.add(new Option(name || '共通', ownerKey(name)));
            select.disabled = select.options.length === 1;
            if (select.disabled && sourceKey()) warn('「設定」の「連絡帳 人名管理」で基幹社員を登録してください。');
            review();
        };
        populate();
        if (from) from.onchange = () => { warn(''); populate(); };
        select.onchange = () => { warn(''); review(); };
        let busy = false;
        dialog.oncancel = event => { if (busy) event.preventDefault(); };
        dialog.onclose = () => dialog.remove();
        cancel.onclick = () => dialog.close();
        q('form').onsubmit = async event => {
            event.preventDefault();
            if (busy || this._tipsSaveInProgress || this._tipsDeleteInProgress || !select.value || select.disabled) return;
            const source = sourceKey(), destination = nameOf(select.value);
            const moving = selectedCards();
            if (!source || !moving.length) return;
            const editing = editingIn(moving);
            const filters = { ...this.getTipsFilters(), query: this.getTipsSearchQuery() };
            const roster = '基幹社員の登録が変わりました。移動先を選び直してください。';
            const check = () => {
                if (!dialog.open || sourceKey() !== source || select.value !== ownerKey(destination)) return changed;
                const current = new Set(readCards());
                if (current.size !== cards.length || !unique() || cards.some(c => !current.has(c.note)
                    || String(c.note.id) !== c.id || tipOwner(c.note) !== c.owner
                    || c.note.group !== c.group || c.note.branch !== c.branch || tipChild(c.note) !== c.child || c.note.body !== c.body)) return changed;
                if (!targets().includes(destination)) return roster;
                return '';
            };
            const problem = check();
            if (problem) {
                warn(problem);
                if (problem === roster) populate();
                else {
                    submit.disabled = select.disabled = true;
                    if (from) from.disabled = true;
                }
                return;
            }
            let movedBranches = [];
            busy = this._tipsSaveInProgress = true;
            submit.disabled = cancel.disabled = select.disabled = follow.disabled = true;
            if (from) from.disabled = true;
            submit.textContent = '移動中…';
            try {
                await store.runAtomicSaveBatch(() => {
                    const problem = check();
                    if (problem) throw new Error(problem);
                    const followParents = trackEmptyParents(this, moving.map(card => card.note));
                    for (const { note } of moving) {
                        if (destination) note.owner = destination;
                        else delete note.owner;
                    }
                    movedBranches = followParents();
                });
            } catch (err) {
                // Failed writes restore the department and invalidate the original card references.
                dialog.close();
                this.renderTips();
                this.showToast([changed, roster].includes(err?.message) ? err.message : '移動できませんでした。保存先を確認して、もう一度お試しください。', 'error');
                return;
            } finally {
                busy = this._tipsSaveInProgress = false;
            }
            dialog.close();
            if (!sameDepartment()) return;
            this._tipsSelection = null;
            this.closeTipsFloatingViews();
            if (editing) this._tipsEditingOwner = destination;
            if (editing || follow.checked) this._tipsDraftOwner = destination;
            if (follow.checked) this._tipsOwnerScope = destination;
            this.renderTips();
            const reveal = follow.checked && moving.some(c => !this._tipsVisibleIds.has(c.note.id));
            if (reveal) this.resetTipsFilters(false);
            const label = selection ? '選んだカード' + moving.length + '件' : grouped ? '「' + groupName + '」の' + moving.length + '件' : 'カード';
            this.offerTipsMoveUndo(label, moving, destination, scope, follow.checked, reveal ? filters : null, movedBranches);
            const moved = grouped
                ? Array.from(document.querySelectorAll('#tips-list .tips-group-move-btn'))
                    .find(button => this.normalizeTipsLabel(button.dataset.group) === groupKey)
                : Array.from(document.querySelectorAll('#tips-list .tips-owner-move-btn'))
                    .find(button => button.dataset.noteId === moving[0].id);
            const filter = document.getElementById('tips-board-owner-filter');
            (moved || (filter?.offsetWidth ? filter : document.getElementById('tips-owner-filter')))?.focus({ preventScroll: true });
            if (follow.checked && moved) {
                const item = grouped ? moved : moved.closest('.tips-note-card, .tips-map-note');
                item?.scrollIntoView({ block: 'nearest' });
            }
        };
        document.body.append(dialog);
        dialog.showModal();
    };

    // Keep the exact membership of the last transfer. The destination can already contain a group of the same name.
    proto.offerTipsMoveUndo = function (label, moving, destination, scope, followed, cleared, movedBranches = []) {
        const data = store.data, department = data.currentDepartmentId;
        const original = new Map(moving.map(c => [c.id, { owner: c.owner, note: c.note }]));
        const notice = label + 'を「' + (destination || '共通') + '」へ移動しました。' + (cleared ? '絞り込みを解除しました。' : '');
        const sameDepartment = () => store.data === data && store.data.currentDepartmentId === department
            && this._tipsOwnerDepartment === department;
        const verify = () => {
            if (!sameDepartment() || this.currentView !== 'tips') throw new Error('部署または画面が変わりました。');
            const current = this.ensureTipsState().filter(n => original.has(String(n.id)));
            if (current.length !== original.size || current.some(n => original.get(String(n.id)).note !== n
                || tipOwner(n) !== destination) || new Set(current).size !== current.length) {
                throw new Error('移動後にカードが変更されています。');
            }
        };
        this.showTipsUndoNotice(notice, async () => {
            if (this._tipsSaveInProgress || this._tipsDeleteInProgress) throw new Error('ほかの保存が終わってから再試行してください。');
            verify();
            this._tipsSaveInProgress = true;
            let written = false;
            try {
                await store.runAtomicSaveBatch(() => {
                    verify();
                    for (const entry of movedBranches) {
                        entry.position = emptyBranches().indexOf(entry.item);
                        if (entry.position >= 0 && JSON.stringify(entry.item) === entry.snapshot) Object.assign(entry.item, entry.original);
                    }
                    for (const { note, owner } of original.values()) {
                        if (owner) note.owner = owner;
                        else delete note.owner;
                    }
                    written = true;
                });
            } catch (error) {
                // A failed write restores a cloned snapshot. Only rebind these exact cards for a retry.
                if (written && sameDepartment()) {
                    for (const entry of movedBranches) {
                        const item = emptyBranches()[entry.position];
                        if (item && JSON.stringify(item) === entry.snapshot) entry.item = item;
                    }
                    for (const note of this.ensureTipsState()) {
                        const entry = original.get(String(note.id));
                        if (entry && note.createdAt === entry.note.createdAt && tipOwner(note) === destination) entry.note = note;
                    }
                }
                throw error;
            } finally {
                this._tipsSaveInProgress = false;
            }
            if (!sameDepartment()) return;
            const editing = this._editingTipsId && original.get(String(this._editingTipsId));
            const free = !this._editingTipsId && !this.hasUnsavedTipsDraft();
            if (editing) {
                this._tipsEditingOwner = editing.owner;
                if (this._tipsDraftOwner === destination) this._tipsDraftOwner = editing.owner;
            }
            const back = followed && this._tipsOwnerScope === destination && (free || editing);
            if (back) {
                this._tipsOwnerScope = scope;
                if (free) this._tipsDraftOwner = null;
            }
            this.closeTipsFloatingViews();
            this.renderTips();
            const filters = this.getTipsFilters();
            if (back && cleared && !this.getTipsSearchQuery() && !filters.favorites && !filters.group && !filters.branch && filters.attachment === 'all' && filters.todo === 'all') {
                document.getElementById('tips-search-input').value = cleared.query;
                document.getElementById('tips-filter-group').value = cleared.group;
                this.renderTipsFilterOptions(this.getOwnerTips());
                document.getElementById('tips-filter-branch').value = cleared.branch;
                document.getElementById('tips-filter-attachment').value = cleared.attachment;
                document.getElementById('tips-filter-todo').value = cleared.todo;
                document.getElementById('tips-favorites-only')?.setAttribute('aria-pressed', String(!!cleared.favorites));
                this.renderTips();
            }
        }, true);
    };

    proto.getTipsCardHtml = function (note, notes = this.getOwnerTips(), duplicates, related) {
        const attachments = Array.isArray(note.attachments) ? note.attachments : [];
        const totalBytes = this.getTipsNoteAttachmentBytes(note);
        const duplicateCount = this.getTipsNoteDuplicateAttachmentCount(note, duplicates);
        const heat = this.getTipsHeatInfo(note, notes, related);
        const selecting = !!this._tipsSelection;
        const id = this.escapeHtml(String(note.id));
        return `
            <article class="tips-note-card ${this._editingTipsId === note.id ? 'editing' : ''}" data-tips-id="${id}" style="${this.getTipsCardStyle(note)}" draggable="${!selecting}" onclick="app.onTipsCardClick(event, '${this.escapeTipsAction(note.id)}')" ondragstart="app.startTipsNoteDrag(event, '${this.escapeTipsAction(note.id)}')" ondragend="app.endTipsNoteDrag()" ondragover="app.overTipsOrder(event)" ondragleave="app.leaveTipsOrder(event)" ondrop="app.dropTipsOrder(event)">
                ${selecting ? `<label class="tips-card-choice"><input type="checkbox" data-id="${id}" ${this._tipsSelection.cards.has(String(note.id)) ? 'checked' : ''}
                    aria-label="${this.escapeHtml([tipOwner(note) || '共通', tipGroup(note), this.getTipsMapExcerpt(note, [], 50)].join(' ／ '))} を選択"
                    onchange="app.selectTipsCard(this)">選択</label>` : ''}
                <div class="tips-note-top">
                    <div class="tips-note-badges">
                        ${this.getTipsOwnerBadge(note)}
                        <span class="tips-note-group">${this.escapeHtml(note.group || '未分類')}</span>
                        ${note.branch ? `<span class="tips-note-branch"><i class="fa-solid fa-code-branch"></i>${this.escapeHtml(note.branch)}</span>` : ''}
                        ${tipChild(note) ? `<span class="tips-note-branch"><i class="fa-solid fa-folder-open"></i>${this.escapeHtml(tipChild(note))}</span>` : ''}
                        ${taskBadge(this, note)}
                    <span class="tips-note-heat ${this.escapeHtml(heat.level)}"><i class="fa-solid fa-temperature-half"></i>${this.escapeHtml(heat.label)} ${heat.score}</span>
                    </div>
                    <time>${this.escapeHtml(this.formatTipsDateTime(note.createdAt))}</time>
                </div>
                <p class="tips-note-body">${this.renderTipsBodyHtml(note.body || '')}</p>
                ${attachments.length ? `
                    <div class="tips-note-file-meta">
                        <span><i class="fa-solid fa-database"></i>${this.escapeHtml(this.formatTipsFileSize(totalBytes))}</span>
                        ${duplicateCount ? `<b><i class="fa-solid fa-copy"></i>重複 ${duplicateCount}</b>` : ''}
                    </div>
                ` : ''}
                ${attachments.length ? `
                    <div class="tips-attachments">
                        ${attachments.map((file, index) => `
                            <span class="tips-attachment-pill">
                                <button type="button" class="tips-attachment-pill-open" onclick="event.stopPropagation(); app.openTipsAttachment('${this.escapeTipsAction(note.id)}', ${index})" title="${this.escapeHtml(this.getTipsAttachmentDisplayName(file, index))}">
                                    <i class="fa-solid ${this.getTipsAttachmentIconClass(file)}"></i>
                                    <span>${this.escapeHtml(this.getTipsAttachmentDisplayName(file, index))}</span>
                                </button>
                                <button type="button" class="tips-attachment-pill-delete" onclick="event.stopPropagation(); app.deleteTipsAttachmentFromCard('${this.escapeTipsAction(note.id)}', ${index})" title="この添付を削除">
                                    <i class="fa-solid fa-xmark"></i>
                                </button>
                            </span>
                        `).join('')}
                    </div>
                ` : ''}
                <div class="tips-note-actions">
                    <button type="button" class="tips-read-btn" title="入力内容を残して読む" onclick="event.stopPropagation(); app.openTipsNotePreview('${this.escapeTipsAction(note.id)}', { trigger: this })">
                        <i class="fa-solid fa-book-open" aria-hidden="true"></i> 読む
                    </button>
                ${this.getTipsFavoriteButton(note)}
                    ${this.getTipsOwnerMoveButton(note)}
                    ${this.getTipsSoundButtonHtml(note, 'tips-sound-action-btn')}
                    <button type="button" class="tips-icon-btn tips-duplicate-btn" title="複製して編集" onclick="event.stopPropagation(); app.duplicateTipsNoteForEdit('${this.escapeTipsAction(note.id)}')">
                        <i class="fa-solid fa-copy"></i>
                    </button>
                    <button type="button" class="tips-icon-btn" title="このTIPSを削除" onclick="event.stopPropagation(); app.deleteTipsNote('${this.escapeTipsAction(note.id)}')">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
            </article>
        `;
    };

    proto.getTipsMemoryMapHtml = function (notes = []) {
        const safeNotes = Array.isArray(notes) ? notes : [];
        const groups = new Map();
        safeNotes.forEach(note => {
            const groupLabel = (note.group || '未分類').trim() || '未分類';
            const groupKey = this.normalizeTipsLabel(groupLabel) || '未分類';
            const branchLabel = (note.branch || '分岐なし').trim() || '分岐なし';
            const branchKey = this.normalizeTipsLabel(branchLabel) || '分岐なし';
            if (!groups.has(groupKey)) {
                groups.set(groupKey, { label: groupLabel, branches: new Map(), notes: [] });
            }
            const group = groups.get(groupKey);
            if (!group.branches.has(branchKey)) {
                group.branches.set(branchKey, { label: branchLabel, notes: [] });
            }
            group.branches.get(branchKey).notes.push(note);
            group.notes.push(note);
        });

        const attachmentCount = safeNotes.reduce((sum, note) => sum + (Array.isArray(note.attachments) ? note.attachments.length : 0), 0);
        const branchCount = [...groups.values()].reduce((sum, group) => sum + group.branches.size, 0);
        const groupHtml = [...groups.values()]
            .sort((a, b) => a.label.normalize('NFKC').localeCompare(b.label.normalize('NFKC'), 'ja'))
            .map(group => {
                const groupBytes = group.notes.reduce((sum, note) => sum + this.getTipsNoteAttachmentBytes(note), 0);
                const branches = [...group.branches.values()]
                    .sort((a, b) => a.label.normalize('NFKC').localeCompare(b.label.normalize('NFKC'), 'ja'));
                return `
                    <section class="tips-map-group" style="${this.getTipsCardStyle(group.notes[0] || {})}">
                        <div class="tips-map-hub">
                            <span class="tips-map-hub-icon"><i class="fa-solid fa-layer-group"></i></span>
                            <div>
                                <b>${this.escapeHtml(group.label)}</b>
                                <small>${group.notes.length}件 / ${branches.length}分岐 / ${this.escapeHtml(this.formatTipsFileSize(groupBytes))}</small>
                            </div>
                        </div>
                        <div class="tips-map-branches">
                            ${branches.map(branch => `
                                <div class="tips-map-branch">
                                    <div class="tips-map-branch-label">
                                        <i class="fa-solid fa-code-branch"></i>
                                        <span>${this.escapeHtml(branch.label)}</span>
                                        <small>${branch.notes.length}件</small>
                                    </div>
                                    <div class="tips-map-note-row">
                                        ${branch.notes
                                            .slice()
                                            .sort((a, b) => this.compareTipsNotes(a, b, 'updatedDesc'))
                                            .map(note => this.getTipsMemoryMapNoteHtml(note))
                                            .join('')}
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </section>
                `;
            }).join('');

        return `
            <div class="tips-memory-map">
                ${groupHtml}
            </div>
        `;
    };

    proto.getTipsMemoryMapNoteHtml = function (note = {}) {
        const attachments = Array.isArray(note.attachments) ? note.attachments : [];
        const body = String(note.body || '').trim();
        const summary = body.length > 58 ? `${body.slice(0, 58)}...` : body;
        return `
            <article class="tips-map-note" draggable="true" ondragstart="app.startTipsNoteDrag(event, '${this.escapeTipsAction(note.id)}')" ondragend="app.endTipsNoteDrag()" ondragover="app.overTipsOrder(event)" ondragleave="app.leaveTipsOrder(event)" ondrop="app.dropTipsOrder(event)" onclick="app.editTipsNote('${this.escapeTipsAction(note.id)}')" title="クリックで編集">
                <div class="tips-map-note-head">
                    ${this.getTipsOwnerBadge(note)}
                    <span>${this.getTipsFavoriteButton(note)}<time>${this.escapeHtml(this.formatTipsDateTime(note.updatedAt || note.createdAt))}</time>${this.getTipsSoundButtonHtml(note, 'tips-sound-action-btn tips-map-note-sound-btn')}</span>
                </div>
                ${tipChild(note) ? `<span class="tips-note-branch"><i class="fa-solid fa-folder-open"></i>${this.escapeHtml(tipChild(note))}</span>` : ''}
                ${taskBadge(this, note)}
                <p>${this.escapeHtml(summary || this.getTipsMapExcerpt(note, [], 58))}</p>
                ${this.getTipsOwnerMoveButton(note)}
                ${attachments.length ? `
                    <div class="tips-map-attachments">
                        ${attachments.slice(0, 3).map((file, index) => `
                            <button type="button" onclick="event.stopPropagation(); app.openTipsAttachment('${this.escapeTipsAction(note.id)}', ${index})" title="${this.escapeHtml(this.getTipsAttachmentDisplayName(file, index))}">
                                <i class="fa-solid ${this.getTipsAttachmentIconClass(file)}"></i>
                                <span>${this.escapeHtml(this.getTipsAttachmentDisplayName(file, index))}</span>
                            </button>
                        `).join('')}
                        ${attachments.length > 3 ? `<small>+${attachments.length - 3}</small>` : ''}
                    </div>
                ` : ''}
            </article>
        `;
    };

    proto.ensureTipsMapState = function () {
        if (!(this._tipsMapCollapsedGroups instanceof Set)) {
            try {
                this._tipsMapCollapsedGroups = new Set(JSON.parse(localStorage.getItem('tips_map_collapsed_groups') || '[]'));
            } catch {
                this._tipsMapCollapsedGroups = new Set();
            }
        }
        if (!(this._tipsMapCollapsedBranches instanceof Set)) {
            try {
                this._tipsMapCollapsedBranches = new Set(JSON.parse(localStorage.getItem('tips_map_collapsed_branches') || '[]'));
            } catch {
                this._tipsMapCollapsedBranches = new Set();
            }
        }
    };

    proto.saveTipsMapState = function () {
        this.ensureTipsMapState();
        localStorage.setItem('tips_map_collapsed_groups', JSON.stringify([...this._tipsMapCollapsedGroups]));
        localStorage.setItem('tips_map_collapsed_branches', JSON.stringify([...this._tipsMapCollapsedBranches]));
    };

    proto.getTipsMemoryMapHtmlV2 = function (notes = []) {
        const safeNotes = Array.isArray(notes) ? notes : [];
        this.ensureTipsMapState();
        const sortedGroups = this.collectTipsMapGroups(safeNotes);
        const attachmentCount = safeNotes.reduce((sum, note) => sum + (Array.isArray(note.attachments) ? note.attachments.length : 0), 0);
        const branchCount = sortedGroups.reduce((sum, group) => sum + group.branches.size, 0);
        const groupHtml = sortedGroups.map(group => {
            const groupBytes = group.notes.reduce((sum, note) => sum + this.getTipsNoteAttachmentBytes(note), 0);
            const branches = [...group.branches.values()].sort((a, b) => a.label.normalize('NFKC').localeCompare(b.label.normalize('NFKC'), 'ja'));
            const groupCollapsed = this._tipsMapCollapsedGroups.has(group.key);
            return `
                <section class="tips-map-group ${groupCollapsed ? 'collapsed' : ''}" id="tips-map-group-${this.escapeHtml(group.key)}" style="${this.getTipsCardStyle(group.notes[0] || {})}">
                    <div class="tips-map-hub">
                        <span class="tips-map-hub-icon"><i class="fa-solid fa-layer-group"></i></span>
                        <div>
                            <b>${this.escapeHtml(group.label)}</b>
                            <small>${group.notes.length}件 / ${branches.length}分岐 / ${this.escapeHtml(this.formatTipsFileSize(groupBytes))}</small>
                        </div>
                        <div class="tips-map-label-actions">
                            <button type="button" class="tips-map-color-btn" onclick="app.openTipsGroupColorDialog('${this.escapeTipsAction(group.key)}', '${this.escapeTipsAction(group.label)}')" title="系統色を変更"><i class="fa-solid fa-palette"></i></button>
                            <button type="button" onclick="app.renameTipsMapLabel('group', '${this.escapeTipsAction(group.key)}', '${this.escapeTipsAction(group.label)}')" title="グループ名を変更"><i class="fa-solid fa-pen"></i></button>
                            <button type="button" onclick="app.toggleTipsMapGroup('${this.escapeTipsAction(group.key)}')" title="${groupCollapsed ? '開く' : '折りたたむ'}"><i class="fa-solid ${groupCollapsed ? 'fa-chevron-down' : 'fa-chevron-up'}"></i></button>
                        </div>
                    </div>
                    <div class="tips-map-branches">
                        ${branches.map(branch => {
                            const branchStateKey = `${group.key}::${branch.key}`;
                            const branchCollapsed = this._tipsMapCollapsedBranches.has(branchStateKey);
                            return `
                                <div class="tips-map-branch ${branchCollapsed ? 'collapsed' : ''}">
                                    <div class="tips-map-branch-label">
                                        <i class="fa-solid fa-code-branch"></i>
                                        <span>${this.escapeHtml(branch.label)}</span>
                                        <small>${branch.notes.length}件</small>
                                        <button type="button" onclick="app.renameTipsMapLabel('branch', '${this.escapeTipsAction(branch.key)}', '${this.escapeTipsAction(branch.label)}', '${this.escapeTipsAction(group.key)}')" title="分岐名を変更"><i class="fa-solid fa-pen"></i></button>
                                        <button type="button" onclick="app.toggleTipsMapBranch('${this.escapeTipsAction(group.key)}', '${this.escapeTipsAction(branch.key)}')" title="${branchCollapsed ? '開く' : '折りたたむ'}"><i class="fa-solid ${branchCollapsed ? 'fa-chevron-down' : 'fa-chevron-up'}"></i></button>
                                    </div>
                                    <div class="tips-map-note-row">
                                        ${branch.notes
                                            .slice()
                                            .sort((a, b) => this.compareTipsNotes(a, b, 'updatedDesc'))
                                            .map(note => this.getTipsMemoryMapNoteHtml(note))
                                            .join('')}
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </section>
            `;
        }).join('');

        return `
            <div class="tips-memory-map">
                <div class="tips-map-bulk-actions">
                    <button type="button" onclick="app.setTipsMapCollapseAll(false)">
                        <i class="fa-solid fa-up-right-and-down-left-from-center"></i> 全て開く
                    </button>
                    <button type="button" onclick="app.setTipsMapCollapseAll(true)">
                        <i class="fa-solid fa-down-left-and-up-right-to-center"></i> 全て閉じる
                    </button>
                </div>
                <div class="tips-map-minimap">
                    <b><i class="fa-solid fa-map"></i> ミニマップ</b>
                    <div>
                        ${sortedGroups.map(group => `
                            <button type="button" onclick="app.scrollToTipsMapGroup('${this.escapeTipsAction(group.key)}')" style="${this.getTipsHierarchyStyle('group', group.label, group.notes[0] || {})}">
                                <span>${this.escapeHtml(group.label)}</span>
                                <small>${group.notes.length}</small>
                            </button>
                        `).join('')}
                    </div>
                </div>
                ${groupHtml}
            </div>
        `;
    };

    proto.toggleTipsMapGroup = function (groupKey = '') {
        this.ensureTipsMapState();
        if (this._tipsMapCollapsedGroups.has(groupKey)) this._tipsMapCollapsedGroups.delete(groupKey);
        else this._tipsMapCollapsedGroups.add(groupKey);
        this.saveTipsMapState();
        this.renderTips();
    };

    proto.toggleTipsMapBranch = function (groupKey = '', branchKey = '') {
        this.ensureTipsMapState();
        const key = `${groupKey}::${branchKey}`;
        if (this._tipsMapCollapsedBranches.has(key)) this._tipsMapCollapsedBranches.delete(key);
        else this._tipsMapCollapsedBranches.add(key);
        this.saveTipsMapState();
        this.renderTips();
    };

    proto.setTipsMapCollapseAll = function (collapsed = false) {
        this.ensureTipsMapState();
        this._tipsMapCollapsedGroups.clear();
        this._tipsMapCollapsedBranches.clear();
        if (collapsed) {
            const groups = new Map();
            this.getOwnerTips().forEach(note => {
                const groupLabel = (note.group || '未分類').trim() || '未分類';
                const branchLabel = (note.branch || '分岐なし').trim() || '分岐なし';
                const groupKey = this.normalizeTipsLabel(groupLabel) || '未分類';
                const branchKey = this.normalizeTipsLabel(branchLabel) || '分岐なし';
                if (!groups.has(groupKey)) groups.set(groupKey, new Set());
                groups.get(groupKey).add(branchKey);
            });
            groups.forEach((branches, groupKey) => {
                this._tipsMapCollapsedGroups.add(groupKey);
                branches.forEach(branchKey => this._tipsMapCollapsedBranches.add(`${groupKey}::${branchKey}`));
            });
        }
        this.saveTipsMapState();
        this.renderTips();
    };

    proto.getTipsMapLayout = function () {
        return mapLayout(localStorage.getItem(mapLayoutKey));
    };

    proto.setTipsMapLayout = function (layout) {
        localStorage.setItem(mapLayoutKey, mapLayout(layout));
        this.renderTips();
    };

    // A filtered map inherits the original order until it is rearranged in that view.
    function circlePreferences(owner, create = false) {
        const data = store.activeData || {};
        if (owner == null) return data;
        const views = Array.isArray(data.tipsMapCircleViews) ? data.tipsMapCircleViews : [];
        const current = views.find(view => view?.owner === owner);
        if (current || !create) return current || data;
        const view = { owner };
        data.tipsMapCircleViews = [...views, view];
        return view;
    }

    proto.getTipsCircleGroupOrder = function () {
        const order = circlePreferences(this._tipsOwnerScope).tipsMapCircleGroupOrder;
        return Array.isArray(order) ? [...new Set(order.map(value => String(value || '')).filter(Boolean))] : [];
    };

    proto.sortTipsMapGroupsBySavedOrder = function (groups = []) {
        // Recompute automatic rankings from the current result without writing over the manual order.
        const mode = this.getTipsCircleSortMode();
        const rank = new Map(this.getTipsCircleGroupOrder().map((key, i) => [key, i]));
        const score = group => {
            if (mode === 'name') return 0;
            if (mode === 'count') return -group.notes.length;
            if (mode === 'updated') return -group.notes.reduce((latest, note) =>
                Math.max(latest, new Date(note.updatedAt || note.createdAt || 0).getTime() || 0), 0);
            if (mode === 'color') return this.getTipsGroupColorSortValue(group);
            return rank.get(group.key) ?? Number.MAX_SAFE_INTEGER;
        };
        const scores = new Map(groups.map(group => [group.key, score(group)]));
        return [...groups].sort((a, b) => scores.get(a.key) - scores.get(b.key)
            || a.label.normalize('NFKC').localeCompare(b.label.normalize('NFKC'), 'ja'));
    };

    proto.getTipsCircleSortMode = function () {
        const mode = String(circlePreferences(this._tipsOwnerScope).tipsMapCircleSortMode || 'custom');
        return ['custom', 'name', 'count', 'updated', 'color'].includes(mode) ? mode : 'custom';
    };

    proto.saveTipsCircleGroupOrder = function (order = [], mode = 'custom') {
        const view = circlePreferences(this._tipsOwnerScope, true);
        view.tipsMapCircleGroupOrder = [...new Set(order.map(value => String(value || '')).filter(Boolean))];
        view.tipsMapCircleSortMode = mode;
        store.save();
    };

    // Only reorder visible slots. A filtered auto-sort can differ from the full board's order.
    proto.reorderTipsCircleGroups = function (sourceKey, move) {
        const keys = this.collectTipsMapGroupsV4(this.getOwnerTips()).map(group => group.key);
        const shown = Array.from(document.querySelectorAll('#tips-list .tips-circle-group'), el => el.dataset.tipsCircleGroupKey);
        const visible = shown.length ? shown : [...keys];
        const from = visible.indexOf(sourceKey);
        const slots = new Set(visible);
        if (from < 0 || keys.filter(key => slots.has(key)).length !== visible.length || !move(visible, from)) return;
        let index = 0;
        this.saveTipsCircleGroupOrder(keys.map(key => slots.has(key) ? visible[index++] : key), 'custom');
        this.renderTips();
    };

    proto.moveTipsCircleGroup = function (groupKey = '', direction = 0) {
        this.reorderTipsCircleGroups(groupKey, (keys, from) => {
            const to = from + (Number(direction) < 0 ? -1 : 1);
            if (to < 0 || to >= keys.length) return false;
            [keys[from], keys[to]] = [keys[to], keys[from]];
            return true;
        });
    };

    proto.getTipsGroupColorSortValue = function (group = {}) {
        const rgb = this.hexToTipsRgb(this.getTipsCardColors({ group: group.label }).edge) || { r: 0, g: 0, b: 0 };
        const r = rgb.r / 255;
        const g = rgb.g / 255;
        const b = rgb.b / 255;
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const delta = max - min;
        let hue = 0;
        if (delta) {
            if (max === r) hue = ((g - b) / delta) % 6;
            else if (max === g) hue = (b - r) / delta + 2;
            else hue = (r - g) / delta + 4;
            hue = (hue * 60 + 360) % 360;
        }
        return hue * 1000000 + (max ? delta / max : 0) * 1000 + max;
    };

    proto.sortTipsCircleGroups = function (mode = 'custom') {
        const safeMode = ['custom', 'name', 'count', 'updated', 'color'].includes(mode) ? mode : 'custom';
        this.saveTipsCircleGroupOrder(this.getTipsCircleGroupOrder(), safeMode);
        this.renderTips();
        this.showToast(safeMode === 'custom' ? '手動の並び順に切り替えました' : 'サークルを自動整理しました', 'success');
    };
    proto.startTipsCircleGroupDrag = function (event, groupKey = '') {
        if (!groupKey || !event?.dataTransfer) return;
        if (this._tipsNoteDrag) this.endTipsNoteDrag();
        this._tipsCircleDragGroupKey = groupKey;
        this._tipsCircleDropBefore = true;
        const section = event.currentTarget?.closest?.('[data-tips-circle-group-key]');
        section?.classList?.add('dragging');
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', `tips-circle:${groupKey}`);
    };

    proto.dragOverTipsCircleGroup = function (event, targetKey = '') {
        if (this._tipsNoteDrag?.circle) {
            event.preventDefault();
            event.dataTransfer.dropEffect = 'move';
            document.querySelectorAll('.tips-circle-group.tips-note-drop-target').forEach(section => section.classList.remove('tips-note-drop-target'));
            event.currentTarget?.classList?.add('tips-note-drop-target');
            return;
        }
        const sourceKey = String(this._tipsCircleDragGroupKey || '');
        if (!sourceKey || !targetKey || sourceKey === targetKey) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        const section = event.currentTarget;
        const grid = section?.parentElement;
        const rect = section?.getBoundingClientRect?.();
        if (!rect) return;
        const siblings = Array.from(grid?.querySelectorAll?.('[data-tips-circle-group-key]') || []).filter(item => item !== section);
        const hasSameRowPeer = siblings.some(item => Math.abs(item.getBoundingClientRect().top - rect.top) < 12);
        const before = hasSameRowPeer ? event.clientX < rect.left + rect.width / 2 : event.clientY < rect.top + rect.height / 2;
        this._tipsCircleDropBefore = before;
        grid?.querySelectorAll?.('.drag-before, .drag-after')?.forEach(item => item.classList.remove('drag-before', 'drag-after'));
        section.classList.add(before ? 'drag-before' : 'drag-after');
    };

    proto.leaveTipsCircleGroupDrag = function (event) {
        event?.currentTarget?.classList?.remove('drag-before', 'drag-after', 'tips-note-drop-target');
    };

    proto.dropTipsCircleGroup = function (event, targetKey = '') {
        event.preventDefault();
        event.stopPropagation();
        if (this._tipsNoteDrag?.circle) {
            const note = droppedTipsNote(this, event.dataTransfer);
            this.endTipsNoteDrag();
            if (note) return this.moveTipsNoteToCircleGroup(note.id, targetKey);
            return;
        }
        const sourceKey = String(this._tipsCircleDragGroupKey || '');
        if (!sourceKey || !targetKey || sourceKey === targetKey) return this.endTipsCircleGroupDrag();
        const before = this._tipsCircleDropBefore;
        this.endTipsCircleGroupDrag();
        this.reorderTipsCircleGroups(sourceKey, (keys, from) => {
            if (!keys.includes(targetKey)) return false;
            keys.splice(from, 1);
            keys.splice(keys.indexOf(targetKey) + (before ? 0 : 1), 0, sourceKey);
            return true;
        });
    };

    proto.endTipsCircleGroupDrag = function () {
        this._tipsCircleDragGroupKey = '';
        this._tipsCircleDropBefore = true;
        document.querySelectorAll('.tips-circle-group.dragging, .tips-circle-group.drag-before, .tips-circle-group.drag-after')
            .forEach(section => section.classList.remove('dragging', 'drag-before', 'drag-after'));
    };
    proto.moveTipsNoteToCircleGroup = async function (noteId = '', targetKey = '') {
        const matches = () => this.ensureTipsState().filter(n => n.id === noteId);
        const note = this.getOwnerTips().find(item => item.id === noteId);
        const target = this.getOwnerTips().find(n => this.normalizeTipsLabel(tipGroup(n)) === targetKey);
        if (!note || !target || matches().length !== 1) return;
        if (this.normalizeTipsLabel(tipGroup(note)) === targetKey) return this.showToast('同じサークルです', 'info');
        const name = tipGroup(target), previous = note.group, context = moveContext(this, note);
        const affected = () => this.getOwnerTips().some(n => tipGroup(n) === name) ? matches() : [];
        if (!await this.saveTipsLabelChange('group', affected, name, null)) return false;
        if (!isCurrentBranch(this, context)) return true;
        const moved = { source: draftSource(note) }, updated = note.updatedAt;
        const movable = () => {
            const cards = matches();
            return isCurrentBranch(this, context) && cards.length === 1 && cards[0].updatedAt === updated
                && sameDraftSource(moved, cards[0]) ? cards : [];
        };
        this.showTipsUndoNotice('「' + (previous || '未分類') + '」から「' + name + '」に移動しました。', async () => {
            if (this._tipsSelection || !movable().length) throw new Error('移動後にカードまたは表示対象が変わりました。');
            if (!await this.saveTipsLabelChange('group', movable, previous, null)) throw new Error('カードと保存先を確認してください。');
        }, true);
        return true;
    };
    // Drop on a branch label to refile a card. Dropping on a card still
    // means reorder, and dropping on another group uses the group handler.
    const branchPlace = (app, note) => ({
        groupKey: app.normalizeTipsLabel(tipGroup(note)), branchKey: app.normalizeTipsLabel(tipBranch(note)),
        branch: note.branch || '', child: tipChild(note), childKey: childKey(app, note)
    });
    const samePlace = (a, b) => a.groupKey === b.groupKey && a.branchKey === b.branchKey && a.childKey === b.childKey;
    const placeName = path => [path.branch || '分岐なし', path.child].filter(Boolean).join(' / ');

    function branchDestinations(app, groupKey) {
        const group = app.collectTipsMapGroups(app.getOwnerTips()).find(item => item.key === groupKey);
        const destinations = [];
        for (const branch of group?.branches.values() || []) {
            const place = { groupKey, branchKey: branch.key, branch: branch.notes[0].branch || '', child: '', childKey: '' };
            destinations.push(place);
            for (const child of app.getTipsChildBranches(branch.notes, groupKey, branch.key).values()) {
                destinations.push({ ...place, child: child.label, childKey: child.key });
            }
        }
        return destinations;
    }

    function moveContext(app, note) {
        return { data: store.data, department: store.data.currentDepartmentId, scope: app._tipsOwnerScope,
            id: note.id, owner: tipOwner(note), created: note.createdAt, place: branchPlace(app, note) };
    }

    async function moveBetweenBranches(app, source, destination, context, fromList = null) {
        if (app._tipsSaveInProgress || app._tipsDeleteInProgress || !isCurrentBranch(app, context)
            || samePlace(context.place, destination) || destination.groupKey !== context.place.groupKey) return;
        const move = async (from, to, undo) => {
            if (app._tipsSaveInProgress || app._tipsDeleteInProgress || app._tipsSelection) {
                throw new Error('ほかの操作が終わってからお試しください。');
            }
            const conflict = 'カードまたは分岐が変わりました。開き直してください。';
            const followDrafts = trackMovedDrafts(app, [source]);
            let moved;
            app._tipsSaveInProgress = true;
            try {
                moved = await store.runAtomicSaveBatch(() => {
                    const matches = app.ensureTipsState().filter(note => String(note.id) === String(context.id));
                    const note = matches[0];
                    if (!isCurrentBranch(app, context) || matches.length !== 1 || tipOwner(note) !== context.owner
                        || note.createdAt !== context.created || (!undo && (source !== note || fromList && !fromList.isConnected))
                        || !samePlace(from, branchPlace(app, note))) throw new Error(conflict);
                    if (app._editingTipsId === note.id && (app.hasUnsavedTipsDraft() || !app.matchesTipsEditSource(note))) {
                        throw new Error('編集中のカードです。先に更新または編集取消をしてください。');
                    }
                    if (!undo && !branchDestinations(app, to.groupKey).some(p => samePlace(p, to)
                        && p.branch === to.branch && p.child === to.child)) throw new Error(conflict);
                    const previous = { group: note.group, branch: note.branch, owner: tipOwner(note) };
                    note.branch = to.branch;
                    if (to.child) note.circleChild = to.child;
                    else delete note.circleChild;
                    if (from.child) keepEmptyChildren(app, previous, [[context.owner, from.child]]);
                    consumeEmptyBranch(app, note);
                    note.updatedAt = new Date().toISOString();
                    return note;
                });
            } finally { app._tipsSaveInProgress = false; }
            followDrafts();
            if (!isCurrentBranch(app, context)) return;
            if (app._editingTipsId === moved.id && app._tipsEditSource) {
                const field = document.getElementById('tips-branch-input');
                if (field.value === from.branch) field.value = to.branch;
                app._tipsEditSource.branch = to.branch;
                app._tipsEditSource.child = app._tipsDraftChild = to.child;
            }
            if (fromList?.isConnected) app.closeTipsMapNodeNotes();
            const filter = document.getElementById('tips-filter-branch');
            if (filter.value === from.branchKey) filter.value = to.branchKey;
            app.renderTips();
            app.revealTipsCircleCard(to, moved);
            return moved;
        };
        try {
            if (!await move(context.place, destination, false)) return;
            app.showTipsUndoNotice('「' + placeName(destination) + '」へ移動しました。',
                () => move(destination, context.place, true), true);
            return true;
        } catch (error) {
            app.showToast('移動できませんでした。' + (error.message || '保存先を確認してください。'), 'warning');
            return false;
        }
    }

    // Refile only the visible, explicitly checked cards. Validate the whole
    // batch before changing anything, including when undoing the move.
    proto.openTipsBranchBatch = function (modal = null, candidates = null, across = false) {
        if (this._tipsSaveInProgress || this._tipsDeleteInProgress) return;
        const selection = this._tipsSelection;
        const rows = modal ? [...modal.querySelectorAll('[data-tips-node-id]:not([hidden])')] : [];
        const byId = new Map((candidates || []).map(note => [String(note.id), note]));
        const notes = modal ? rows.map(row => byId.get(row.dataset.tipsNodeId))
            : Array.from(selection?.cards.values() || [], card => card.note);
        if (!notes.length || notes.some(note => !note)) return this.showToast('対象のカードがありません。', 'info');
        const context = moveContext(this, notes[0]);
        const group = context.place.groupKey;
        const records = notes.map((note, i) => ({ note, updated: note.updatedAt, source: draftSource(note), from: { ...branchPlace(this, note), group: note.group }, row: rows[i] }));
        if (!across && records.some(r => r.from.groupKey !== group)) {
            return this.showToast('分岐へ移動するときは、同じグループ内のカードを選んでください。', 'info');
        }
        const destinations = () => this.collectTipsMapGroups(this.getOwnerTips());
        const groups = across ? destinations() : [];
        const single = across && notes.length === 1;
        const { dialog, box, error } = tipsDialog('tips-batch-branch', single ? '別グループへ移動'
            : across ? '別グループへまとめて移動' : '別の分岐へまとめて移動');
        box.innerHTML = `<p></p>
            <label class="tips-batch-all"><input type="checkbox"> 表示分を全選択 <output></output></label>
            <div class="tips-batch-list"></div>
            ${across ? `<label>移動先のグループ<select data-to-group><option value="">グループを選択</option></select></label>
                <label hidden>新しいグループの名前<input data-new-group type="text" maxlength="100" placeholder="例　設備ごとの注意点"></label>` : ''}
            <label>移動先の分岐<select data-to-branch><option value="">移動先を選択</option></select></label>
            <label hidden>新しい分岐の名前<input data-new-branch type="text" maxlength="100" placeholder="例　引き継ぎ"></label>
            <button type="button" data-commit>移動する</button>`;
        box.querySelector('p').textContent = across
            ? 'グループと分岐を指定します。保存先の社員・共通は変わりません。'
            : '「' + tipGroup(notes[0]) + '」内で移動します。保存先の社員は変わりません。';
        const list = box.querySelector('.tips-batch-list'), all = box.querySelector('input');
        const select = box.querySelector('[data-to-branch]'), field = box.querySelector('[data-new-branch]');
        const groupSelect = box.querySelector('[data-to-group]'), groupField = box.querySelector('[data-new-group]');
        const commit = box.querySelector('[data-commit]');
        const selectedGroup = () => {
            if (!across) return { key: group, label: tipGroup(notes[0]) };
            if (groupSelect.value === 'new') {
                const label = groupField.value.trim();
                return { key: this.normalizeTipsLabel(label), label, fresh: true };
            }
            return groups[groupSelect.value];
        };
        let options = [];
        const populate = () => {
            const choice = selectedGroup();
            select.replaceChildren(new Option('移動先を選択', ''));
            select.disabled = !choice;
            field.value = '';
            if (across) groupField.closest('label').hidden = !choice?.fresh;
            options = choice && !choice.fresh ? branchDestinations(this, choice.key) : [];
            if (!choice) return;
            const none = { groupKey: choice.key, branch: '', branchKey: this.normalizeTipsLabel('分岐なし'), child: '', childKey: '' };
            if (!options.some(p => samePlace(p, none))) options.push(none);
            options.forEach((place, i) => select.add(new Option(placeName(place), String(i))));
            select.add(new Option('＋ 新しい分岐を作る', 'new'));
            if (choice.fresh) select.value = '0';
        };
        if (across) {
            groups.forEach((g, i) => groupSelect.add(new Option(g.label, String(i))));
            groupSelect.add(new Option('＋ 新しいグループを作る', 'new'));
        }
        populate();
        const destination = () => {
            const choice = selectedGroup();
            const next = select.value === 'new' && field.value.trim()
                ? { branch: field.value.trim(), branchKey: this.normalizeTipsLabel(field.value), child: '', childKey: '' }
                : options[select.value];
            if (next && choice?.key) return { ...next, group: choice.label, groupKey: choice.key, newGroup: !!choice.fresh };
        };
        const checked = () => records.filter(r => r.input.checked);
        const refresh = () => {
            const selected = checked(), to = destination();
            field.closest('label').hidden = select.value !== 'new';
            all.checked = selected.length === records.length;
            all.indeterminate = !!selected.length && !all.checked;
            const count = to ? selected.filter(r => !samePlace(r.from, to)).length : 0;
            box.querySelector('output').textContent = selected.length + ' / ' + records.length + '件を選択';
            const choice = selectedGroup();
            const conflict = choice?.fresh && groups.some(g => choice.key === g.key);
            const exists = select.value === 'new' && to && options.some(p => samePlace(p, to));
            error.textContent = conflict ? '同じ名前のグループがあります。一覧から選んでください。'
                : exists ? '同じ名前の分岐があります。一覧から選んでください。'
                : selected.length && to && count < selected.length ? 'すでに移動先にあるカードはそのまま残ります。' : '';
            commit.disabled = !count || !!exists || !!conflict;
            commit.textContent = count ? count + '件を移動' : '移動する';
        };
        for (const record of records) {
            const label = document.createElement('label');
            label.innerHTML = '<input type="checkbox"><span><small></small><strong></strong></span>';
            record.input = label.querySelector('input');
            record.input.checked = single || !modal;
            if (single) {
                record.input.disabled = true;
                label.style.cursor = 'default';
                all.closest('label').style.display = 'none';
            }
            record.input.onchange = refresh;
            label.querySelector('small').textContent = (tipOwner(record.note) || '共通') + ' › ' + (across ? tipGroup(record.note) + ' › ' : '') + placeName(record.from);
            label.querySelector('strong').textContent = this.getTipsMapExcerpt(record.note, [], 70);
            list.append(label);
        }
        all.onchange = () => { records.forEach(r => r.input.checked = all.checked); refresh(); };
        select.onchange = () => { refresh(); if (select.value === 'new') field.focus(); };
        field.oninput = refresh;
        if (across) {
            groupSelect.onchange = () => {
                populate();
                refresh();
                if (groupSelect.value === 'new') groupField.focus();
            };
            groupField.oninput = refresh;
        }
        refresh();

        const stale = 'カードまたは分岐が変わりました。開き直してください。';
        const cardsById = () => {
            const matches = new Map();
            for (const note of this.ensureTipsState()) {
                const id = String(note.id);
                matches.set(id, matches.has(id) ? null : note);
            }
            return matches;
        };
        // Rolling back a failed write replaces every nested object with a copy.
        // Rebind only unchanged cards from this exact selection, never stale rows.
        const rebindAfterRollback = () => {
            if (!isCurrentBranch(this, context) || !dialog.open || this._tipsSelection !== selection) return;
            const matches = cardsById();
            for (const row of records) {
                const id = String(row.source[0]), note = matches.get(id);
                if (!sameDraftSource(row, note) || note.updatedAt !== row.updated) continue;
                const entry = selection?.cards.get(id);
                if (entry?.note === row.note) entry.note = note;
                if (selection?.visible.get(id) === row.note) selection.visible.set(id, note);
                row.note = note;
            }
        };
        const apply = async (moving, to, undo, fresh) => {
            if (this._tipsSaveInProgress || this._tipsDeleteInProgress || (undo && this._tipsSelection)) {
                throw new Error('ほかの操作が終わってからお試しください。');
            }
            const followDrafts = trackMovedDrafts(this, moving.map(row => row.note));
            let applied = false;
            this._tipsSaveInProgress = true;
            try {
                await store.runAtomicSaveBatch(() => {
                    if (!isCurrentBranch(this, context) || (!undo && (!dialog.open || this._tipsSelection !== selection))) throw new Error(stale);
                    const matches = cardsById();
                    if (!undo && across) {
                        const current = destinations().find(g => g.key === to.groupKey);
                        if (to.newGroup ? !!current : current?.label !== to.group) throw new Error(stale);
                    }
                    const places = branchDestinations(this, to.groupKey);
                    if (!undo && (fresh ? places.some(p => samePlace(p, to))
                        : (to.branch || to.child) && !places.some(p => samePlace(p, to) && p.branch === to.branch && p.child === to.child))) throw new Error(stale);
                    const batch = moving.map(row => {
                        const id = String(row.source[0]), note = matches.get(id);
                        if (!note || !sameDraftSource({ source: undo ? row.moved : row.source }, note)) throw new Error(stale);
                        if (!undo && (note !== row.note || !this._tipsVisibleIds.has(note.id)
                            || (modal ? !row.row.isConnected || row.row.hidden : selection.cards.get(id)?.note !== note))) throw new Error(stale);
                        if (this._editingTipsId === note.id) throw new Error('編集中のカードがあります。先に更新か編集取消をしてください。');
                        return { row, note, target: undo ? row.from : to, old: { group: note.group, branch: note.branch, child: tipChild(note), owner: tipOwner(note) } };
                    });
                    applied = true;
                    const at = new Date().toISOString();
                    for (const { row, note, target } of batch) {
                        if (across) {
                            if (target.group === undefined) delete note.group;
                            else note.group = target.group;
                        }
                        note.branch = target.branch;
                        if (target.child) note.circleChild = target.child;
                        else delete note.circleChild;
                        note.updatedAt = at;
                        if (!undo) row.moved = draftSource(note);
                        consumeEmptyBranch(this, note);
                    }
                    const parents = new Map();
                    for (const { old } of batch) if (old.child) {
                        const key = JSON.stringify([old.group, old.branch]);
                        if (!parents.has(key)) parents.set(key, { old, names: [] });
                        parents.get(key).names.push([old.owner, old.child]);
                    }
                    parents.forEach(({ old, names }) => keepEmptyChildren(this, old, names));
                });
            } catch (error) {
                if (applied && !undo) rebindAfterRollback();
                throw error;
            } finally { this._tipsSaveInProgress = false; }
            followDrafts();
            if (!isCurrentBranch(this, context)) return;
            if (!undo) {
                dialog.close();
                this._tipsSelection = null;
                if (modal?.isConnected) this.closeTipsMapNodeNotes();
            }
            this.renderTips();
            if (!undo) {
                const moved = moving[0].note;
                if (!this._tipsVisibleIds.has(moved.id)) this.getTipsSavedOutsideButton(moved);
                else if (this.tipsDisplayMode === 'map' && this.getTipsMapLayout() === 'circle') this.revealTipsCircleCard(to, moved);
                this.showTipsUndoNotice(moving.length + '件を「' + (across ? to.group + ' › ' : '') + placeName(to) + '」に移動しました。',
                    () => apply(moving, to, true, fresh), true);
            }
        };
        commit.onclick = async () => {
            const to = destination();
            if (commit.disabled || !to || dialog.hasAttribute('aria-busy')) return;
            const moving = checked().filter(r => !samePlace(r.from, to));
            if (!moving.length) return;
            dialog.setAttribute('aria-busy', 'true');
            box.inert = true;
            try { await apply(moving, to, false, select.value === 'new'); }
            catch (e) { error.textContent = '移動できませんでした。' + (e.message || '保存先を確認してください。'); }
            finally { dialog.removeAttribute('aria-busy'); box.inert = false; }
        };
        dialog.showModal();
        if (single) groupSelect.focus();
    };

    function bindBranchDrop(app, button, target) {
        const eligible = () => {
            const drag = app._tipsNoteDrag;
            return drag?.circle && drag.source?.isConnected && drag.place.groupKey === target.groupKey
                && !samePlace(drag.place, target);
        };
        button.ondragover = event => {
            if (!app._tipsNoteDrag?.circle) return;
            event.preventDefault();
            event.stopPropagation();
            clearOrderMarker(app);
            const accept = eligible();
            event.dataTransfer.dropEffect = accept ? 'move' : 'none';
            button.classList.toggle('tips-branch-target', !!accept);
        };
        button.ondragleave = event => {
            if (!button.contains(event.relatedTarget)) button.classList.remove('tips-branch-target');
        };
        button.ondrop = event => {
            if (!app._tipsNoteDrag?.circle) return;
            event.preventDefault();
            event.stopPropagation();
            const drag = app._tipsNoteDrag;
            const source = eligible() && button.isConnected && droppedTipsNote(app, event.dataTransfer);
            app.endTipsNoteDrag();
            if (source) return moveBetweenBranches(app, source, target, drag);
        };
    }

    function chooseTipsBranch(app, modal, note) {
        if (app._tipsSaveInProgress || app._tipsDeleteInProgress || !modal.isConnected
            || !app.getOwnerTips().includes(note) || document.getElementById('tips-branch-move')) return;
        const context = moveContext(app, note);
        const choices = branchDestinations(app, context.place.groupKey).filter(place => !samePlace(context.place, place));
        if (!choices.length) return app.showToast('移動先の分岐がありません。', 'info');
        const dialog = document.createElement('dialog');
        dialog.id = 'tips-branch-move';
        dialog.setAttribute('aria-labelledby', 'tips-branch-move-title');
        dialog.innerHTML = `<h2 id="tips-branch-move-title">別の分岐へ移動</h2><small></small><p></p>
            <label>移動先の分岐<select><option value="">分岐を選んでください</option></select></label>
            <footer><button type="button">戻る</button><button type="button" disabled>移動する</button></footer>`;
        dialog.querySelector('small').textContent = [context.owner || '共通', tipGroup(note), placeName(context.place)].join(' › ');
        dialog.querySelector('p').textContent = app.getTipsMapExcerpt(note, [], 75);
        const select = dialog.querySelector('select');
        const [back, submit] = dialog.querySelectorAll('button');
        choices.forEach((place, i) => select.add(new Option(placeName(place), String(i))));
        select.onchange = () => { submit.disabled = !select.value; };
        back.onclick = () => dialog.close();
        submit.onclick = async () => {
            if (submit.disabled || !select.value) return;
            submit.disabled = true;
            dialog.close();
            await moveBetweenBranches(app, note, choices[Number(select.value)], context, modal);
        };
        dialog.onclose = () => dialog.remove();
        document.body.append(dialog);
        dialog.showModal();
    }

    proto.collectTipsMapGroups = function (notes = []) {
        const groups = new Map();
        (Array.isArray(notes) ? notes : []).forEach(note => {
            const groupLabel = (note.group || '未分類').trim() || '未分類';
            const groupKey = this.normalizeTipsLabel(groupLabel) || '未分類';
            const branchLabel = (note.branch || '分岐なし').trim() || '分岐なし';
            const branchKey = this.normalizeTipsLabel(branchLabel) || '分岐なし';
            if (!groups.has(groupKey)) groups.set(groupKey, { key: groupKey, label: groupLabel, branches: new Map(), notes: [] });
            const group = groups.get(groupKey);
            if (!group.branches.has(branchKey)) group.branches.set(branchKey, { key: branchKey, label: branchLabel, notes: [] });
            group.branches.get(branchKey).notes.push(note);
            group.notes.push(note);
        });
        return [...groups.values()].sort((a, b) => a.label.normalize('NFKC').localeCompare(b.label.normalize('NFKC'), 'ja'));
    };

    proto.collectTipsMapGroupsV4 = function (notes = []) {
        return this.sortTipsMapGroupsBySavedOrder(this.collectTipsMapGroups(notes));
    };

    proto.getTipsMemoryMapHtmlV3 = function (notes = []) {
        const safeNotes = Array.isArray(notes) ? notes : [];
        this.ensureTipsMapState();
        const sortedGroups = this.collectTipsMapGroupsV4(safeNotes);
        const layout = this.getTipsMapLayout();
        const attachmentCount = safeNotes.reduce((sum, note) => sum + (Array.isArray(note.attachments) ? note.attachments.length : 0), 0);
        const branchCount = sortedGroups.reduce((sum, group) => sum + group.branches.size, 0);
        const bodyHtml = layout === 'circle'
            ? this.getTipsMemoryMapCircleHtml(sortedGroups)
            : this.getTipsMemoryMapTreeHtml(sortedGroups);
        return `
            <div class="tips-memory-map ${this.escapeHtml(layout)} ${this.tipsCompactMode ? 'compact' : ''}">
                <div class="tips-map-controls">
                <div class="tips-map-layout-toggle">
                    <button type="button" class="${layout === 'tree' ? 'active' : ''}" onclick="app.setTipsMapLayout('tree')">
                        <i class="fa-solid fa-sitemap"></i> 階層
                    </button>
                    <button type="button" class="${layout === 'circle' ? 'active' : ''}" onclick="app.setTipsMapLayout('circle')">
                        <i class="fa-regular fa-circle-dot"></i> サークル
                    </button>
                </div>
                ${layout === 'circle' && sortedGroups.length > 1 ? `
                    <label class="tips-circle-sort-controls">
                        <i class="fa-solid fa-arrow-down-a-z"></i>
                        <span>自動整理</span>
                        <select onchange="app.sortTipsCircleGroups(this.value)" aria-label="サークルの並び順">
                            <option value="custom" ${this.getTipsCircleSortMode() === 'custom' ? 'selected' : ''}>手動順</option>
                            <option value="name" ${this.getTipsCircleSortMode() === 'name' ? 'selected' : ''}>名前順</option>
                            <option value="count" ${this.getTipsCircleSortMode() === 'count' ? 'selected' : ''}>件数順</option>
                            <option value="updated" ${this.getTipsCircleSortMode() === 'updated' ? 'selected' : ''}>更新日時順</option>
                            <option value="color" ${this.getTipsCircleSortMode() === 'color' ? 'selected' : ''}>色順</option>
                        </select>
                    </label>
                ` : ''}
                ${layout === 'tree' ? `<div class="tips-map-bulk-actions">
                    <button type="button" onclick="app.setTipsMapCollapseAll(false)">
                        <i class="fa-solid fa-up-right-and-down-left-from-center"></i> 全て開く
                    </button>
                    <button type="button" onclick="app.setTipsMapCollapseAll(true)">
                        <i class="fa-solid fa-down-left-and-up-right-to-center"></i> 全て閉じる
                    </button>
                </div>` : ''}
                </div>
                ${layout === 'circle' && sortedGroups.length === 1 ? '' : `<div class="tips-map-minimap">
                    <b><i class="fa-solid fa-map"></i> ミニマップ</b>
                    <div>
                        ${sortedGroups.map(group => `
                            <button type="button" onclick="app.scrollToTipsMapGroup('${this.escapeTipsAction(group.key)}')" style="${this.getTipsHierarchyStyle('group', group.label, group.notes[0] || {})}">
                                <span>${this.escapeHtml(group.label)}</span>
                                <small>${group.notes.length}</small>
                            </button>
                        `).join('')}
                    </div>
                </div>`}
                ${bodyHtml}
            </div>
        `;
    };

    proto.getTipsMemoryMapTreeHtml = function (sortedGroups = []) {
        return sortedGroups.map(group => {
            const groupBytes = group.notes.reduce((sum, note) => sum + this.getTipsNoteAttachmentBytes(note), 0);
            const branches = [...group.branches.values()].sort((a, b) => a.label.normalize('NFKC').localeCompare(b.label.normalize('NFKC'), 'ja'));
            const groupCollapsed = this._tipsMapCollapsedGroups.has(group.key);
            return `
                <section class="tips-map-group ${groupCollapsed ? 'collapsed' : ''}" id="tips-map-group-${this.escapeHtml(group.key)}" style="${this.getTipsHierarchyStyle('group', group.label, group.notes[0] || {})}">
                    <div class="tips-map-hub">
                        <span class="tips-map-hub-icon"><i class="fa-solid fa-layer-group"></i></span>
                        <div>
                            <b>${this.escapeHtml(group.label)}</b>
                            <small>${group.notes.length}件 / ${branches.length}分岐 / ${this.escapeHtml(this.formatTipsFileSize(groupBytes))}</small>
                        </div>
                        <div class="tips-map-label-actions">
                            <button type="button" class="tips-map-color-btn" onclick="app.openTipsGroupColorDialog('${this.escapeTipsAction(group.key)}', '${this.escapeTipsAction(group.label)}')" title="系統色を変更"><i class="fa-solid fa-palette"></i></button>
                            <button type="button" onclick="app.renameTipsMapLabel('group', '${this.escapeTipsAction(group.key)}', '${this.escapeTipsAction(group.label)}')" title="グループ名を変更"><i class="fa-solid fa-pen"></i></button>
                            <button type="button" onclick="app.toggleTipsMapGroup('${this.escapeTipsAction(group.key)}')" title="${groupCollapsed ? '開く' : '折りたたむ'}"><i class="fa-solid ${groupCollapsed ? 'fa-chevron-down' : 'fa-chevron-up'}"></i></button>
                        </div>
                    </div>
                    <div class="tips-map-branches">
                        ${branches.map(branch => {
                            const branchKey = `${group.key}::${branch.key}`;
                            const branchCollapsed = this._tipsMapCollapsedBranches.has(branchKey);
                            return `
                                <div class="tips-map-branch ${branchCollapsed ? 'collapsed' : ''}" style="${this.getTipsHierarchyStyle('branch', branch.label, branch.notes?.[0] || {})}">
                                    <div class="tips-map-branch-label">
                                        <i class="fa-solid fa-code-branch"></i>
                                        <span>${this.escapeHtml(branch.label)}</span>
                                        <small>${branch.notes.length}件</small>
                                        <button type="button" onclick="app.renameTipsMapLabel('branch', '${this.escapeTipsAction(branch.key)}', '${this.escapeTipsAction(branch.label)}', '${this.escapeTipsAction(group.key)}')" title="分岐名を変更"><i class="fa-solid fa-pen"></i></button>
                                        <button type="button" onclick="app.toggleTipsMapBranch('${this.escapeTipsAction(group.key)}', '${this.escapeTipsAction(branch.key)}')" title="${branchCollapsed ? '開く' : '折りたたむ'}"><i class="fa-solid ${branchCollapsed ? 'fa-chevron-down' : 'fa-chevron-up'}"></i></button>
                                    </div>
                                    ${this.getTipsMapBranchBodyHtml(branch)}
                                </div>
                            `;
                        }).join('')}
                    </div>
                </section>
            `;
        }).join('');
    };

    proto.getTipsMapBranchBodyHtml = function (branch = {}) {
        if (!branch.notes?.length) return '';
        return `
            <div class="tips-map-note-row">
                ${(this.getTipsFilters().sort === 'manual' ? branch.notes : branch.notes.slice().sort((a, b) => this.compareTipsNotes(a, b, 'updatedDesc'))).map(note => this.getTipsMemoryMapNoteHtml(note)).join('')}
            </div>
        `;
    };

    // Circle folds are personal display preferences, independent of tree
    // folds and of the shared ledger. Search results always start expanded.
    function circleFolds(app) {
        const key = 'tips_circle_folds_v1:' + JSON.stringify([store.data.currentDepartmentId, app._tipsOwnerScope ?? null])
            + (withShared(app) ? ':shared' : '');
        const { group, branch, attachment, favorites, todo } = app.getTipsFilters();
        const query = app.getTipsSearchQuery();
        const filter = query || group || branch || attachment !== 'all' || favorites || todo !== 'all'
            ? JSON.stringify([query, group, branch, attachment, favorites, todo]) : '';
        let state = app._tipsCircleFolds;
        if (state?.key !== key) {
            let saved;
            try { saved = JSON.parse(localStorage.getItem(key)); } catch (_) { /* memory only */ }
            state = app._tipsCircleFolds = {
                key, saved: new Set(Array.isArray(saved) ? saved.filter(v => typeof v === 'string') : []),
                revealed: new Set()
            };
        }
        if (state.filter !== filter) {
            state.filter = filter;
            state.filtered = new Set();
            state.views = new Map();
            state.revealed.clear();
        }
        return state;
    }
    function isCircleFolded(state, key) {
        const [group, branch] = JSON.parse(key);
        const view = state.views.get(group);
        if (view) return view.changes.get(branch) ?? (view.only != null && view.only !== branch);
        return (state.filter ? state.filtered : state.saved).has(key) && !state.revealed.has(key);
    }
    // A temporary view sits above the user's saved folds. Returning to the
    // previous view works even after several focus changes and manual toggles.
    function setCircleView(app, root, only, reset = false) {
        if (!root?.isConnected || app.currentView !== 'tips') return;
        const group = root.dataset.tipsCircleGroupKey;
        const state = circleFolds(app);
        if (reset) state.views.delete(group);
        else state.views.set(group, { only, changes: new Map() });
        app.renderTips();
        const next = [...document.querySelectorAll('#tips-list [data-tips-circle-group-key]')]
            .find(node => node.dataset.tipsCircleGroupKey === group);
        const focus = next?.querySelector(reset ? '[data-circle-expand]' : '[data-circle-restore]');
        focus?.focus({ preventScroll: true });
        focus?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }

    function toggleCircleFold(app, button) {
        if (!button.isConnected || app.currentView !== 'tips') return;
        const key = button.closest('[data-circle-target]').dataset.circleTarget;
        const state = circleFolds(app);
        const target = state.filter ? state.filtered : state.saved;
        const wasFolded = isCircleFolded(state, key);
        const [group, branch] = JSON.parse(key);
        const view = state.views.get(group);
        if (view) view.changes.set(branch, !wasFolded);
        else {
            state.revealed.delete(key);
            if (wasFolded) target.delete(key);
            else target.add(key);
            if (!state.filter) {
                try { localStorage.setItem(state.key, JSON.stringify([...target])); } catch (_) { /* memory only */ }
            }
        }
        const top = button.getBoundingClientRect().top;
        app.renderTips();
        const node = [...document.querySelectorAll('#tips-list .tips-circle-node-wrap.branch')]
            .find(item => item.dataset.circleTarget === key);
        const next = node?.querySelector('.tips-fold-branch');
        if (!next) return;
        next.focus({ preventScroll: true });
        for (let parent = next.parentElement; parent; parent = parent.parentElement) {
            if (parent.scrollHeight > parent.clientHeight && /auto|scroll/.test(getComputedStyle(parent).overflowY)) {
                parent.scrollTop += next.getBoundingClientRect().top - top;
                break;
            }
        }
        next.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }

    proto.getTipsMemoryMapCircleHtml = function (sortedGroups = []) {
        return `<div class="tips-map-circle-grid">${sortedGroups.map((group, index) => this.getTipsMemoryMapCircleGroupHtmlV2(group, index, sortedGroups.length)).join('')}</div>`;
    };

    // Use fixed positions for the branches, but let CSS measure the cards.
    // The keys identify the path even after sorting, editing or reflow.
    proto.getTipsMemoryMapCircleGroupHtmlV2 = function (group, groupIndex = 0, groupCount = 1) {
        const branches = [...group.branches.values()].sort((a, b) => a.label.normalize('NFKC').localeCompare(b.label.normalize('NFKC'), 'ja'));
        const showEmpty = showEmptyTipsBranches(this);
        const children = new Map(branches.map(b => [b.key, this.getTipsChildBranches(b.notes, group.key, b.key, showEmpty)]));
        const nested = branches.some(b => children.get(b.key).size);
        const layout = branches.length === 1 ? 'single'
            : !nested && branches.length <= 4 && branches.every(b => b.notes.length <= 2) ? 'orbit' : 'fan';
        const label = group.label || '未分類';
        const key = this.escapeTipsAction(group.key);
        const name = this.escapeTipsAction(label);
        const terms = this.getTipsSearchTerms(this.getTipsSearchQuery());
        const showOwner = this._tipsOwnerScope == null || withShared(this);
        const pathKey = (...parts) => this.escapeHtml(JSON.stringify([group.key, ...parts]));
        const folds = circleFolds(this);
        const active = folds.views.get(group.key);
        if (active && (branches.length < 2 || (active.only != null && !group.branches.has(active.only)))) {
            folds.views.delete(group.key);
        }
        const view = folds.views.get(group.key);
        const focused = view && !view.changes.size ? view.only : null;
        const focusLabel = view?.changes.size ? '一時表示' : view && focused == null ? 'すべて展開中' : '分岐に集中';
        const focusControls = branches.length < 2 ? '' : `<div class="tips-circle-focus" role="group" aria-label="${this.escapeHtml(label)}の表示範囲">
            <select data-circle-focus aria-label="この分岐だけ開く" title="この分岐だけ開く">
                <option value="" disabled${focused == null ? ' selected' : ''}>${focusLabel}</option>
                ${branches.map(b => `<option value="${this.escapeHtml(b.key)}"${focused === b.key ? ' selected' : ''}>${this.escapeHtml(b.label)}（${b.notes.length}件）</option>`).join('')}
            </select>
            <button type="button" data-circle-expand>すべて開く</button>
            ${view ? '<button type="button" data-circle-restore><i class="fa-solid fa-rotate-left" aria-hidden="true"></i> 元に戻す</button>' : ''}
        </div>`;
        let armIndex = 0;
        const branchHtml = (branch, side) => {
            const folded = isCircleFolded(folds, JSON.stringify([group.key, branch.key]));
            const leavesId = 'tips-leaves-' + groupIndex + '-' + armIndex++;
            const action = this.escapeHtml(branch.label) + 'のカードを' + (folded ? '展開' : '折りたたむ');
            const open = (remaining, child = '') => `app.openTipsMapNodeNotes('branch', '${this.escapeTipsAction(branch.key)}', '${this.escapeTipsAction(branch.label)}', '${key}', ${remaining}, this, '${this.escapeTipsAction(child)}')`;
            const visible = branch.notes.slice(0, circleCardLimit);
            const card = note => {
                const body = String(note.body || '').trim();
                const title = this.getTipsMapExcerpt(note, terms);
                const owner = tipOwner(note);
                const caption = this.escapeHtml(showOwner ? `${owner || '共通'}　${title}` : title);
                const badge = showOwner
                    ? `<small class="tips-circle-owner${owner ? '' : ' shared'}"><i class="fa-solid fa-${owner ? 'user' : 'users'}" aria-hidden="true"></i>${this.highlightTipsText(owner || '共通', terms)}</small>`
                    : '<i class="fa-regular fa-note-sticky" aria-hidden="true"></i>';
                const id = this.escapeTipsAction(note.id);
                const sound = body || this.getTipsPrimaryAudioIndex(note) >= 0 ? this.getTipsSoundButtonHtml(note, 'tips-circle-audio-btn') : '';
                return `<div class="tips-circle-node-wrap note" ondragover="app.overTipsOrder(event)" ondragleave="app.leaveTipsOrder(event)" ondrop="app.dropTipsOrder(event)" data-circle-target="${pathKey(branch.key, note.id)}">
                    <button type="button" data-thumb-note="${this.escapeHtml(String(note.id))}" class="tips-circle-node note${showOwner ? ' with-owner' : ''}" draggable="true"
                        ondragstart="app.startTipsNoteDrag(event, '${id}', true)" ondragend="app.endTipsNoteDrag()"
                        onclick="app.openTipsNotePreview('${id}', { trigger: this })"
                        title="${caption}" aria-label="${caption}を読む${tipTasks(this, note).length ? '　' + taskSummary(tipTasks(this, note)).label : ''}">
                        ${badge}${taskBadge(this, note)}<span>${this.highlightTipsText(title, terms)}</span>
                    </button>
                    ${sound}
                    ${this.getTipsFavoriteButton(note)}
                </div>`;
            };
            // Keep the original eight-card cut-off and order, including the remaining-items list.
            const pending = new Map(children.get(branch.key));
            const shown = new Set(visible);
            const cluster = child => {
                pending.delete(child.key);
                const hint = child.notes.length ? `${child.notes.length}件のカードを表示` : 'カードを追加できます';
                return `<div class="tips-circle-child" data-circle-target="${pathKey(branch.key, 'child', child.key)}">
                    <button type="button" class="tips-circle-node child" data-child-label="${this.escapeHtml(child.label)}" data-tips-child="${this.escapeHtml(child.key)}"
                        onclick="${open(false, child.key)}" title="${this.escapeHtml(child.label)}　${hint}">
                        <i class="fa-solid fa-folder-open" aria-hidden="true"></i>
                        <span>${this.highlightTipsText(child.label, terms)}</span><small>${child.notes.length}</small>
                    </button>
                    ${child.notes.filter(note => shown.has(note)).map(card).join('')}
                </div>`;
            };
            const cards = folded ? '' : visible.map(note => {
                const name = childKey(this, note);
                if (!name) return card(note);
                return pending.has(name) ? cluster(pending.get(name)) : '';
            }).join('') + [...pending.values()].map(cluster).join('');
            const remaining = branch.notes.length - visible.length;
            return `<div class="tips-circle-arm ${side}${folded ? ' folded' : ''}">
                <div class="tips-circle-node-wrap branch" data-branch-label="${this.escapeHtml(branch.notes[0].branch || '')}" data-circle-target="${pathKey(branch.key)}">
                    <button type="button" class="tips-circle-node branch" onclick="${open(false)}" title="${this.escapeHtml(branch.label)} のカードを表示・追加。カードをここにドラッグして移動">
                        <i class="fa-solid fa-code-branch" aria-hidden="true"></i><span>${this.highlightTipsText(branch.label, terms)}</span><small>${branch.notes.length}</small>
                    </button>
                    <span class="tips-circle-branch-actions">
                        <button type="button" class="tips-circle-add" title="この分岐にカードを追加"
                            aria-label="${this.escapeHtml(label + ' › ' + branch.label)} にカードを追加" aria-haspopup="dialog">＋</button>
                        <button type="button" class="tips-fold-branch" aria-controls="${leavesId}" aria-expanded="${!folded}"
                            title="${action}" aria-label="${action}"><i class="fa-solid fa-chevron-${folded ? 'right' : 'down'}" aria-hidden="true"></i></button>
                    </span>
                </div>
                <div class="tips-circle-leaves" id="${leavesId}"${folded ? ' hidden' : ''}>${cards}
                    ${!folded && remaining ? `<button type="button" class="tips-circle-more" onclick="${open(true)}" data-circle-target="${pathKey(branch.key, null)}" title="${circleCardLimit + 1}件目から表示">ほか${remaining}件</button>` : ''}
                </div>
            </div>`;
        };
        let arms;
        if (layout === 'fan') {
            const wings = [[], []], sizes = [0, 0];
            for (const branch of branches) {
                const side = sizes[0] <= sizes[1] ? 0 : 1;
                wings[side].push(branchHtml(branch, side ? 'east' : 'west'));
                sizes[side] += Math.min(branch.notes.length, circleCardLimit + 1) + children.get(branch.key).size;
            }
            arms = wings.map((parts, i) => `<div class="tips-circle-wing ${i ? 'east' : 'west'}">${parts.join('')}</div>`).join('');
        } else {
            const slots = branches.length === 1 ? ['east'] : branches.length === 2 ? ['west', 'east'] : ['north', 'west', 'east', 'south'];
            arms = branches.map((branch, i) => branchHtml(branch, slots[i])).join('');
        }
        const reorder = groupCount > 1 ? `<div class="tips-circle-order-actions" role="group" aria-label="サークルの順番を変更">
            <button type="button" class="tips-circle-drag-handle" draggable="true" ondragstart="app.startTipsCircleGroupDrag(event, '${key}')" ondragend="app.endTipsCircleGroupDrag()" title="ドラッグして並べ替え" aria-label="${this.escapeHtml(label)}をドラッグして並べ替え"><i class="fa-solid fa-grip" aria-hidden="true"></i></button>
            <button type="button" onclick="app.moveTipsCircleGroup('${key}', -1)" ${groupIndex === 0 ? 'disabled' : ''} title="前へ移動" aria-label="前へ移動"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button>
            <button type="button" onclick="app.moveTipsCircleGroup('${key}', 1)" ${groupIndex === groupCount - 1 ? 'disabled' : ''} title="後へ移動" aria-label="後へ移動"><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>
        </div>` : '<div class="tips-circle-caption"><i class="fa-regular fa-circle-dot" aria-hidden="true"></i>サークル</div>';
        return `<section class="tips-circle-group ${layout}${nested ? ' has-children' : ''}" id="tips-map-group-${this.escapeHtml(group.key)}" data-tips-circle-group-key="${this.escapeHtml(group.key)}"
            aria-label="${this.escapeHtml(label)}" ondragover="app.dragOverTipsCircleGroup(event, '${key}')" ondragleave="app.leaveTipsCircleGroupDrag(event)" ondrop="app.dropTipsCircleGroup(event, '${key}')" style="${this.getTipsCardStyle({group: label})}">
            <div class="tips-circle-tools">
                ${reorder}
                ${focusControls}
                ${this.getTipsGroupMoveButton(label)}
                <details class="tips-circle-editor">
                    <summary><i class="fa-solid fa-pen" aria-hidden="true"></i>グループ編集</summary>
                    <div>
                        <button type="button" class="tips-map-color-btn" onclick="this.closest('details').open=false; app.openTipsGroupColorDialog('${key}', '${name}')" title="系統色を変更"><i class="fa-solid fa-palette" aria-hidden="true"></i>色変更</button>
                        <button type="button" onclick="this.closest('details').open=false; app.renameTipsMapLabelV2('group', '${key}', '${name}')" title="グループ名を変更"><i class="fa-solid fa-pen" aria-hidden="true"></i>名前変更</button>
                    </div>
                </details>
            </div>
            <div class="tips-circle-ring">
                <svg class="tips-circle-links" aria-hidden="true" preserveAspectRatio="none"></svg>
                <button type="button" class="tips-circle-center" data-circle-target="${pathKey()}" onclick="app.openTipsMapNodeNotes('group', '${key}', '${name}', '', false, this)" title="${this.escapeHtml(label)} のTIPSを表示">
                    <i class="fa-solid fa-layer-group" aria-hidden="true"></i><b>${this.highlightTipsText(label, terms)}</b><small>${group.notes.length}件</small>
                </button>
                ${arms}
            </div>
        </section>`;
    };

    // Build connections once per render. Use rendered coordinates so text wrapping,
    // browser zoom and a resized sidebar all keep the two ends on the right cards.
    function drawCircleLinks(ring) {
        const frame = ring.getBoundingClientRect();
        if (!frame.width || !frame.height || !ring.isConnected) return;
        const svg = ring.querySelector('.tips-circle-links');
        const flow = getComputedStyle(ring).getPropertyValue('--circle-flow').trim();
        const rect = el => {
            const b = el.getBoundingClientRect();
            return { x: b.left - frame.left + b.width / 2, y: b.top - frame.top + b.height / 2,
                w: b.width / 2, h: b.height / 2 };
        };
        const hub = rect(ring.querySelector('.tips-circle-center'));
        const curve = (a, b, vertical) => {
            if (vertical) {
                const sign = Math.sign(b.y - a.y);
                const from = a.y + sign * a.h, to = b.y - sign * b.h;
                const mid = (from + to) / 2;
                return `M${a.x},${from} C${a.x},${mid} ${b.x},${mid} ${b.x},${to}`;
            }
            const sign = Math.sign(b.x - a.x);
            const from = a.x + sign * a.w, to = b.x - sign * b.w;
            const mid = (from + to) / 2;
            return `M${from},${a.y} C${mid},${a.y} ${mid},${b.y} ${to},${b.y}`;
        };
        const lines = [];
        for (const arm of ring.querySelectorAll('.tips-circle-arm')) {
            const branch = rect(arm.querySelector('.tips-circle-node-wrap.branch'));
            const upright = flow === 'column' || (flow === 'orbit' && arm.matches('.north, .south'));
            if (flow === 'rail') {
                const x = Math.min(12, (branch.x - branch.w) / 2);
                lines.push(`M${hub.x - hub.w},${hub.y} H${x+6} q-6,0 -6,6 V${branch.y-6} q0,6 6,6 H${branch.x-branch.w}`);
            } else lines.push(curve(hub, branch, upright));
            for (const leaf of arm.querySelectorAll('.tips-circle-leaves > *')) {
                lines.push(curve(branch, rect(leaf), upright || flow === 'orbit'));
            }
        }
        svg.setAttribute('viewBox', `0 0 ${frame.width} ${frame.height}`);
        lines.forEach((line, i) => svg.children[i].setAttribute('d', line));
    }

    function addTipThumbnail(app, button, files) {
        const valid = f => comparablePhoto(app, f);
        const file = files.find(f => f?.tipsCover === true && valid(f)) || files.find(valid);
        if (!file) return;
        const img = document.createElement('img');
        img.className = 'tips-photo-thumb';
        img.loading = 'lazy';
        img.decoding = 'async';
        img.draggable = false;
        img.alt = '';
        img.onerror = () => img.remove();
        img.src = file.dataUrl;
        button.prepend(img);
    }

    proto.bindTipsCircleMap = function (grid) {
        const scope = JSON.stringify([store.data.currentDepartmentId, this._tipsOwnerScope]);
        const notes = new Map(this.getOwnerTips().map(note => [String(note.id), note]));
        for (const button of grid.querySelectorAll('[data-thumb-note]')) {
            addTipThumbnail(this, button, tipFiles(notes.get(button.dataset.thumbNote)));
        }
        for (const tools of grid.querySelectorAll('.tips-circle-focus')) {
            const root = tools.closest('.tips-circle-group');
            const select = tools.querySelector('[data-circle-focus]');
            select.onchange = () => setCircleView(this, root, select.value);
            tools.querySelector('[data-circle-expand]').onclick = () => setCircleView(this, root, null);
            const reset = tools.querySelector('[data-circle-restore]');
            if (reset) reset.onclick = () => setCircleView(this, root, null, true);
        }
        const parents = new Map(), wires = new Map(), children = new Map();
        const observer = this._tipsCircleObserver = new ResizeObserver(entries => {
            const rings = new Set(entries.map(entry => entry.target.closest('.tips-circle-ring')));
            for (const ring of rings) if (ring) drawCircleLinks(ring);
        });
        for (const ring of grid.querySelectorAll('.tips-circle-ring')) {
            const svg = ring.querySelector('.tips-circle-links');
            const hub = ring.querySelector('.tips-circle-center');
            const connect = (parent, node) => {
                const wire = document.createElementNS(svg.namespaceURI, 'path');
                svg.append(wire);
                parents.set(node, parent);
                wires.set(node, wire);
                if (!children.has(parent)) children.set(parent, []);
                children.get(parent).push(node);
            };
            for (const arm of ring.querySelectorAll('.tips-circle-arm')) {
                const branch = arm.querySelector('.tips-circle-node-wrap.branch');
                const [groupKey, branchKey] = JSON.parse(branch.dataset.circleTarget);
                const base = { groupKey, branchKey, branch: branch.dataset.branchLabel, child: '', childKey: '' };
                bindBranchDrop(this, branch.querySelector('button.branch'), base);
                const fold = branch.querySelector('.tips-fold-branch');
                fold.onclick = () => toggleCircleFold(this, fold);
                const add = branch.querySelector('.tips-circle-add');
                const context = circleBranchContext(this, groupKey, branchKey,
                    branch.closest('.tips-circle-group').getAttribute('aria-label'), base.branch);
                add.onclick = () => {
                    if (!add.isConnected || this._tipsNoteDrag || this._tipsSelection || !isCurrentBranch(this, context)) return;
                    this.composeTipsChildNote(context);
                };
                for (const child of arm.querySelectorAll('button.child')) {
                    bindBranchDrop(this, child, { ...base, childKey: child.dataset.tipsChild, child: child.dataset.childLabel });
                }
                connect(hub, branch);
                for (const leaf of arm.querySelectorAll('.tips-circle-leaves > *')) {
                    connect(branch, leaf);
                    if (leaf.matches('.tips-circle-child')) {
                        const cards = [...leaf.querySelectorAll('.tips-circle-node-wrap.note')];
                        for (const note of cards) parents.set(note, leaf);
                        children.set(leaf, cards);
                    }
                }
                observer.observe(arm);
            }
            observer.observe(ring);
        }
        let active, selected;
        const marked = [];
        const show = target => {
            if (target === active) return;
            for (const el of marked) el.classList.remove('on-route', 'route-end');
            marked.length = 0;
            active = target;
            if (!target) return;
            function mark(node) {
                marked.push(node);
                if (wires.has(node)) marked.push(wires.get(node));
            }
            for (let node = target; node; node = parents.get(node)) mark(node);
            if (target.matches('.branch, .tips-circle-child')) (children.get(target) || []).forEach(mark);
            for (const el of marked) el.classList.add('on-route');
            target.classList.add('route-end');
        };
        const select = target => {
            selected = target;
            this._tipsCircleSelection = target ? { scope, key: target.dataset.circleTarget } : null;
            show(target);
        };
        const last = this._tipsCircleSelection;
        if (last) {
            const nodes = last.scope === scope ? grid.querySelectorAll('[data-circle-target]') : [];
            select([...nodes].find(el => el.dataset.circleTarget === last.key) || null);
        }
        const nodeAt = el => {
            const node = el?.closest?.('[data-circle-target]');
            return node && grid.contains(node) ? node : null;
        };
        grid.addEventListener('pointerover', event => {
            const target = nodeAt(event.target);
            if (target && event.pointerType !== 'touch') show(target);
        });
        grid.addEventListener('pointerout', event => {
            if (nodeAt(event.target) && !nodeAt(event.relatedTarget)) show(nodeAt(document.activeElement) || selected);
        });
        grid.addEventListener('focusin', event => show(nodeAt(event.target) || selected));
        grid.addEventListener('focusout', event => show(nodeAt(event.relatedTarget) || selected));
        // Capture the path before opening the preview or playing audio.
        grid.addEventListener('click', event => {
            const target = nodeAt(event.target);
            if (target || event.target.closest('.tips-circle-ring')) select(target || null);
        }, true);
        grid.addEventListener('keydown', event => {
            if (event.key !== 'Escape') return;
            const menu = event.target.closest('details[open]');
            if (menu) {
                menu.open = false;
                menu.querySelector('summary').focus();
            } else select(null);
        });
    };

    proto.getTipsMemoryMapTreeHtml = function (sortedGroups = []) {
        return sortedGroups.map(group => {
            const groupBytes = group.notes.reduce((sum, note) => sum + this.getTipsNoteAttachmentBytes(note), 0);
            const branches = [...group.branches.values()].sort((a, b) => a.label.normalize('NFKC').localeCompare(b.label.normalize('NFKC'), 'ja'));
            const groupCollapsed = this._tipsMapCollapsedGroups.has(group.key);
            return `
                <section class="tips-map-group ${groupCollapsed ? 'collapsed' : ''}" id="tips-map-group-${this.escapeHtml(group.key)}" style="${this.getTipsHierarchyStyle('group', group.label, group.notes[0] || {})}">
                    <div class="tips-map-hub" onclick="app.openTipsMapNodeNotes('group', '${this.escapeTipsAction(group.key)}', '${this.escapeTipsAction(group.label)}')">
                        <span class="tips-map-hub-icon"><i class="fa-solid fa-layer-group"></i></span>
                        <div>
                            <b>${this.escapeHtml(group.label)}</b>
                            <small>${group.notes.length}件 / ${branches.length}分岐 / ${this.escapeHtml(this.formatTipsFileSize(groupBytes))}</small>
                        </div>
                        <div class="tips-map-label-actions">
                            <button type="button" class="tips-map-color-btn" onclick="event.stopPropagation(); app.openTipsGroupColorDialog('${this.escapeTipsAction(group.key)}', '${this.escapeTipsAction(group.label)}')" title="系統色を変更"><i class="fa-solid fa-palette"></i></button>
                            <button type="button" onclick="event.stopPropagation(); app.renameTipsMapLabel('group', '${this.escapeTipsAction(group.key)}', '${this.escapeTipsAction(group.label)}')" title="グループ名を変更"><i class="fa-solid fa-pen"></i></button>
                            <button type="button" onclick="event.stopPropagation(); app.toggleTipsMapGroup('${this.escapeTipsAction(group.key)}')" title="${groupCollapsed ? '開く' : '折りたたむ'}"><i class="fa-solid ${groupCollapsed ? 'fa-chevron-down' : 'fa-chevron-up'}"></i></button>
                        </div>
                        ${this.getTipsGroupMoveButton(group.label)}
                    </div>
                    <div class="tips-map-branches">
                        ${branches.map(branch => {
                            const branchKey = `${group.key}::${branch.key}`;
                            const branchCollapsed = this._tipsMapCollapsedBranches.has(branchKey);
                            return `
                                <div class="tips-map-branch ${branchCollapsed ? 'collapsed' : ''}" style="${this.getTipsHierarchyStyle('branch', branch.label, branch.notes?.[0] || {})}">
                                    <div class="tips-map-branch-label" onclick="app.openTipsMapNodeNotes('branch', '${this.escapeTipsAction(branch.key)}', '${this.escapeTipsAction(branch.label)}', '${this.escapeTipsAction(group.key)}')">
                                        <i class="fa-solid fa-code-branch"></i>
                                        <span>${this.escapeHtml(branch.label)}</span>
                                        <small>${branch.notes.length}件</small>
                                        <button type="button" onclick="event.stopPropagation(); app.renameTipsMapLabel('branch', '${this.escapeTipsAction(branch.key)}', '${this.escapeTipsAction(branch.label)}', '${this.escapeTipsAction(group.key)}')" title="分岐名を変更"><i class="fa-solid fa-pen"></i></button>
                                        <button type="button" onclick="event.stopPropagation(); app.toggleTipsMapBranch('${this.escapeTipsAction(group.key)}', '${this.escapeTipsAction(branch.key)}')" title="${branchCollapsed ? '開く' : '折りたたむ'}"><i class="fa-solid ${branchCollapsed ? 'fa-chevron-down' : 'fa-chevron-up'}"></i></button>
                                    </div>
                                    ${branchCollapsed ? '' : this.getTipsMapBranchBodyHtml(branch)}
                                </div>
                            `;
                        }).join('')}
                    </div>
                </section>
            `;
        }).join('');
    };

    proto.openTipsGroupColorDialog = function (groupKey = '', label = '') {
        const normalized = groupKey || this.normalizeTipsLabel(label || 'unclassified');
        const notes = this.getOwnerTips();
        const sample = notes.find(note => this.normalizeTipsLabel(note.group || '') === normalized) || { group: label };
        const current = this.getTipsGroupBaseColor(label) || this.getTipsAutoCardColors(label).edge;
        const swatches = ['#f59e0b', '#ef4444', '#ec4899', '#8b5cf6', '#3b82f6', '#06b6d4', '#22c55e', '#84cc16', '#64748b', '#111827'];
        document.getElementById('tips-group-color-modal')?.remove();
        document.body.insertAdjacentHTML('beforeend', `
            <div id="tips-group-color-modal" class="tips-group-color-modal" onclick="app.closeTipsGroupColorDialog(event)">
                <div class="tips-group-color-card" style="${this.getTipsHierarchyStyle('group', label, sample)}" onclick="event.stopPropagation()">
                    <header>
                        <div>
                            <b><i class="fa-solid fa-palette"></i> 系統色を変更</b>
                            <span>${this.escapeHtml(label || 'グループ')}</span>
                        </div>
                        <button type="button" onclick="app.closeTipsGroupColorDialog()" title="閉じる"><i class="fa-solid fa-xmark"></i></button>
                    </header>
                    <div class="tips-group-color-preview" id="tips-group-color-preview" style="${this.getTipsGroupColorPreviewStyle(current)}">
                        <span class="tips-map-hub-icon"><i class="fa-solid fa-layer-group"></i></span>
                        <b>${this.escapeHtml(label || 'グループ')}</b>
                        <small>この色を基準に階層の濃淡を作ります</small>
                    </div>
                    <label class="tips-group-color-picker">
                        <span>基準色</span>
                        <input type="color" id="tips-group-color-input" value="${this.escapeHtml(current)}" oninput="app.previewTipsGroupColor(this.value)">
                    </label>
                    <div class="tips-group-color-swatches">
                        ${swatches.map(color => `<button type="button" style="--swatch:${color}" onclick="app.setTipsGroupColorInput('${color}')" title="${color}"></button>`).join('')}
                    </div>
                    <footer>
                        <button type="button" class="secondary-btn" onclick="app.resetTipsGroupColor('${this.escapeTipsAction(normalized)}')">
                            <i class="fa-solid fa-rotate-left"></i> 自動色に戻す
                        </button>
                        <button type="button" class="primary-btn" onclick="app.saveTipsGroupColor('${this.escapeTipsAction(normalized)}')">
                            <i class="fa-solid fa-check"></i> 保存
                        </button>
                    </footer>
                </div>
            </div>
        `);
    };

    proto.getTipsGroupColorPreviewStyle = function (color = '') {
        const c = this.getTipsPaletteFromBaseColor(color) || this.getTipsAutoCardColors('preview');
        return `--tips-card-bg:${c.bg};--tips-card-edge:${c.edge};--tips-chip-bg:${c.chip};--tips-chip-text:${c.text};`;
    };

    proto.previewTipsGroupColor = function (color = '') {
        const preview = document.getElementById('tips-group-color-preview');
        if (preview) preview.setAttribute('style', this.getTipsGroupColorPreviewStyle(color));
    };

    proto.setTipsGroupColorInput = function (color = '') {
        const input = document.getElementById('tips-group-color-input');
        const safe = this.normalizeTipsColor(color);
        if (!input || !safe) return;
        input.value = safe;
        this.previewTipsGroupColor(safe);
    };

    proto.saveTipsGroupColor = function (groupKey = '') {
        const input = document.getElementById('tips-group-color-input');
        const color = this.normalizeTipsColor(input?.value || '');
        if (!groupKey || !color) return;
        this.ensureTipsGroupColorStore()[groupKey] = color;
        store.save();
        this.closeTipsGroupColorDialog();
        this.renderTips();
        this.showToast?.('系統色を変更しました', 'success');
    };

    proto.resetTipsGroupColor = function (groupKey = '') {
        if (!groupKey) return;
        delete this.ensureTipsGroupColorStore()[groupKey];
        store.save();
        this.closeTipsGroupColorDialog();
        this.renderTips();
        this.showToast?.('自動色に戻しました', 'success');
    };

    proto.closeTipsGroupColorDialog = function (event = null) {
        if (event && event.target?.id !== 'tips-group-color-modal') return;
        document.getElementById('tips-group-color-modal')?.remove();
    };

    proto.scrollToTipsMapGroup = function (groupKey = '') {
        document.getElementById(`tips-map-group-${groupKey}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    proto.saveTipsLabelChange = async function (key, affected, next, message) {
        if (this._tipsSaveInProgress || this._tipsDeleteInProgress || !['group', 'branch'].includes(key)) return false;
        const data = store.data, department = data.currentDepartmentId, scope = this._tipsOwnerScope;
        const before = new Map(affected().map(n => [n, { id: n.id, owner: tipOwner(n), group: n.group, branch: n.branch }]));
        const targets = [...before.keys()].filter(n => n[key] !== next);
        if (!targets.length) {
            this.showToast('変更対象はありません', 'info');
            return false;
        }
        const sameScope = () => store.data === data && data.currentDepartmentId === department && this._tipsOwnerScope === scope;
        const followDrafts = trackMovedDrafts(this, targets);
        this._tipsSaveInProgress = true;
        try {
            await store.runAtomicSaveBatch(() => {
                const current = new Set(sameScope() ? affected() : []);
                if (current.size !== before.size || [...before].some(([n, old]) => !current.has(n)
                    || old.id !== n.id || old.owner !== tipOwner(n) || old.group !== n.group || old.branch !== n.branch)) {
                    throw new Error('変更対象が変わりました。');
                }
                const followParents = trackEmptyParents(this, targets);
                const now = new Date().toISOString();
                for (const n of targets) {
                    if (next === undefined) delete n[key];
                    else n[key] = next;
                    n.updatedAt = now;
                }
                followParents();
            });
        } catch (error) {
            this.showToast('変更できませんでした。対象のカードと保存先を確認してください。', 'error');
            return false;
        } finally {
            this._tipsSaveInProgress = false;
        }
        if (!sameScope()) return false;
        followDrafts();
        const editing = targets.find(n => n.id === this._editingTipsId);
        const field = document.getElementById('tips-' + key + '-input');
        if (editing && field.value === (before.get(editing)[key] || '')) field.value = next || '';
        if (editing && this._tipsEditSource?.[key] === before.get(editing)[key]) this._tipsEditSource[key] = next;
        const filter = document.getElementById('tips-filter-' + key);
        const previous = before.get(targets[0]);
        const follow = filter.value === this.normalizeTipsLabel(key === 'group' ? tipGroup(previous) : tipBranch(previous));
        if (follow) {
            this.renderTipsFilterOptions(this.getOwnerTips());
            filter.value = this.normalizeTipsLabel(next || (key === 'group' ? '未分類' : '分岐なし'));
        }
        this.renderTips();
        if (message !== null) this.showToast(message || targets.length + '件の' + (key === 'group' ? 'グループ名' : '分岐名') + 'を変更しました', 'success');
        return true;
    };

    proto.renameTipsMapLabel = function (key = 'group', normalized = '', currentLabel = '', groupKey = '') {
        if (key !== 'group' && key !== 'branch' || key === 'branch' && !groupKey) return;
        const affected = () => primaryTips(this).filter(n => {
            const g = this.normalizeTipsLabel(tipGroup(n));
            return key === 'group' ? g === normalized : g === groupKey && this.normalizeTipsLabel(tipBranch(n)) === normalized;
        });
        const notes = affected();
        if (!notes.length) {
            if (withShared(this)) this.showToast('共通の名前を変更するには、表示を「共通」に切り替えてください。', 'info');
            return;
        }
        const name = key === 'branch' ? '「' + tipGroup(notes[0]) + '」の分岐名' : 'グループ名';
        const owner = this._tipsOwnerScope == null ? '全員' : this._tipsOwnerScope || '共通';
        const hidden = notes.filter(n => !this._tipsVisibleIds.has(n.id)).length;
        const count = notes.length + '件' + (hidden ? '、非表示の' + hidden + '件を含む' : '');
        const next = (prompt(name + 'を変更（' + owner + '・' + count + '）', currentLabel) || '').trim();
        if (!next || next === currentLabel) return;
        return this.saveTipsLabelChange(key, affected, next);
    };

    proto.renameTipsMapLabelV2 = proto.renameTipsMapLabel;

    // Existing named branches can still be reorganized or dissolved. New cards need only a body.
    proto.editTipsChildBranch = function (context, previousKey) {
        if (!isCurrentBranch(this, context) || this._tipsSaveInProgress || this._tipsDeleteInProgress
            || document.getElementById('tips-child-dialog')?.open) return;
        const { groupKey, branchKey, group, label, scope } = context;
        const within = note => sameParent(this, note, groupKey, branchKey);
        const read = () => primaryTips(this).filter(within);
        const notes = read();
        const children = this.getTipsChildBranches(notes, groupKey, branchKey);
        const previous = children.get(previousKey);
        if (!notes.length || !previous) {
            if (withShared(this)) this.showToast('共通の分岐を編集するには、表示を「共通」に切り替えてください。', 'info');
            return;
        }
        const previousOwners = new Set([...previous.notes, ...previous.empty].map(tipOwner));
        const rank = new Map(Array.from(this._tipsVisibleIds, (id, i) => [id, i]));
        notes.sort((a, b) => (rank.get(a.id) ?? Infinity) - (rank.get(b.id) ?? Infinity));
        const rows = notes.map(note => ({
            note, id: note.id, body: note.body, owner: tipOwner(note), child: tipChild(note),
            checked: childKey(this, note) === previousKey
        }));
        const hidden = rows.filter(row => !rank.has(row.id)).length;
        const pending = () => emptyBranches().filter(item => item && within(item) && (scope == null || tipOwner(item) === scope));
        const snapshot = JSON.stringify(pending());
        const conflict = 'カードまたは保存先が変わりました。分岐を開き直してください。';
        const valid = () => {
            if (!isCurrentBranch(this, context) || snapshot !== JSON.stringify(pending())) return false;
            const current = new Set(read());
            return current.size === rows.length && rows.every(row => current.has(row.note)
                && row.note.id === row.id && tipOwner(row.note) === row.owner
                && row.note.body === row.body && tipChild(row.note) === row.child);
        };
        document.getElementById('tips-child-dialog')?.remove();
        const dialog = document.createElement('dialog');
        dialog.id = 'tips-child-dialog';
        dialog.setAttribute('aria-labelledby', 'tips-child-title');
        dialog.innerHTML = `<form>
            <header>
                <small>${this.escapeHtml(group)}　›　${this.escapeHtml(label)}</small>
                <h2 id="tips-child-title"><i class="fa-solid fa-code-branch" aria-hidden="true"></i> 分岐を編集</h2>
            </header>
            <div class="tips-child-fields">
                <label for="tips-child-name">分岐名</label>
                <input id="tips-child-name" type="text" autocomplete="off" placeholder="例：班長、担当者" aria-describedby="tips-child-error" autofocus>
                <p class="tips-child-error" id="tips-child-error" role="alert"></p>
                <fieldset>
                    <legend>この分岐に入れるカード <span id="tips-child-total"></span></legend>
                    <p>チェックを外したカードは親の分岐に戻ります。</p>
                    ${rows.some(row => row.child && !row.checked) ? '<p>ほかの分岐のカードを選ぶと、この分岐に移動します。</p>' : ''}
                    ${previousOwners.size > 1 ? '<p>「全員」では、同じ名前の分岐をまとめて編集します。</p>' : ''}
                    ${hidden ? `<p>この親分岐の全${rows.length}件を表示しています（絞り込みで非表示の${hidden}件を含む）。</p>` : ''}
                    <div class="tips-child-choices">
                    ${rows.map(({ note, checked, child }) => `<label>
                        <input type="checkbox" ${checked ? 'checked' : ''}>
                        <span><small>${this.escapeHtml(tipOwner(note) || '共通')}${child ? '　›　' + this.escapeHtml(child) : ''}</small>
                        <span>${this.escapeHtml(this.getTipsMapExcerpt(note, [], 90))}</span></span>
                    </label>`).join('')}
                    </div>
                </fieldset>
            </div>
            <footer>
                <button type="button" data-child-remove>分岐を解除</button>
                <button type="button" data-child-cancel>キャンセル</button>
                <button type="submit">変更を保存</button>
            </footer>
        </form>`;
        const q = selector => dialog.querySelector(selector);
        const input = q('#tips-child-name'), checkbox = [...dialog.querySelectorAll('input[type=checkbox]')];
        input.value = previous.label;
        const update = () => {
            const count = checkbox.filter(el => el.checked).length;
            q('#tips-child-total').textContent = count + '件選択';
        };
        update();
        q('fieldset').onchange = update;
        input.oninput = () => {
            q('.tips-child-error').textContent = '';
            input.removeAttribute('aria-invalid');
        };
        q('[data-child-cancel]').onclick = () => dialog.close();
        dialog.onclose = () => dialog.remove();
        dialog.oncancel = event => { if (this._tipsSaveInProgress) event.preventDefault(); };
        document.body.append(dialog);
        dialog.showModal();
        input.focus();

        const save = async remove => {
            if (!dialog.open || this._tipsSaveInProgress || this._tipsDeleteInProgress) return;
            const name = input.value.trim(), key = this.normalizeTipsLabel(name);
            const warn = message => {
                q('.tips-child-error').textContent = message;
                input.setAttribute('aria-invalid', 'true');
                input.focus();
                q('.tips-child-fields').scrollTop = 0;
            };
            if (!valid()) return warn(conflict);
            if (!remove && !key) return warn('分岐名を入力してください。');
            if (!remove && previousKey !== key && children.has(key)) return warn('同じ分岐名があります。別の名前を入力してください。');
            if (remove && !confirm('「' + previous.label + '」を解除しますか？　カードは削除せず「' + label + '」に戻します。')) return;
            const chosen = new Set(remove ? [] : rows.filter((_, i) => checkbox[i].checked));
            const changes = rows.filter(row => chosen.has(row) ? row.child !== name : row.checked);
            const followDrafts = trackMovedDrafts(this, changes.map(row => row.note));
            const keep = changes.filter(row => row.child && !row.checked).map(row => [row.owner, row.child]);
            if (!remove) for (const member of previousOwners) keep.push([member, name]);
            const controls = [...dialog.querySelectorAll('input, button')];
            this._tipsSaveInProgress = true;
            controls.forEach(el => { el.disabled = true; });
            try {
                await store.runAtomicSaveBatch(() => {
                    if (!dialog.open || !valid()) throw new Error(conflict);
                    forgetEmptyBranches(previous.empty);
                    const now = new Date().toISOString();
                    for (const row of changes) {
                        if (chosen.has(row)) row.note.circleChild = name;
                        else delete row.note.circleChild;
                        row.note.updatedAt = now;
                    }
                    keepEmptyChildren(this, notes[0], keep);
                });
            } catch (error) {
                dialog.close();
                this.closeTipsMapNodeNotes();
                this.renderTips();
                this.showToast(error?.message === conflict ? conflict : '分岐を保存できませんでした。保存先を確認して再度お試しください。', 'error');
                return;
            } finally {
                this._tipsSaveInProgress = false;
            }
            dialog.close();
            followDrafts();
            if (!isCurrentBranch(this, context)) return;
            const editing = changes.find(row => row.id === this._editingTipsId);
            if (editing && this._tipsEditSource?.child === editing.child) {
                this._tipsEditSource.child = tipChild(editing.note);
                if (this._tipsDraftChild === editing.child) this._tipsDraftChild = tipChild(editing.note);
            } else if (!this._editingTipsId && this.normalizeTipsLabel(this._tipsDraftChild) === previousKey) {
                const draft = { group: document.getElementById('tips-group-input').value,
                    branch: document.getElementById('tips-branch-input').value };
                if (sameParent(this, draft, groupKey, branchKey) && previousOwners.has(this._tipsDraftOwner || '')) {
                    this._tipsDraftChild = remove ? '' : name;
                }
            }
            this.closeTipsMapNodeNotes();
            this.renderTips();
            const button = this.getTipsCircleBranchButton(context, remove ? '' : key);
            button?.focus({ preventScroll: true });
            button?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
            const message = remove ? '分岐を解除しました。カードは親の分岐に戻りました。'
                : '「' + name + '」を更新しました。';
            this.showToast(message + (button ? '' : '絞り込みを解除すると表示されます。'), 'success');
        };
        q('form').onsubmit = event => { event.preventDefault(); return save(false); };
        q('[data-child-remove]').onclick = () => save(true);
    };

    proto.getTipsCircleBranchButton = function (context, child = '') {
        const parts = [context.groupKey, context.branchKey];
        if (child) parts.push('child', child);
        const key = JSON.stringify(parts);
        return [...document.querySelectorAll('#tips-list [data-circle-target]')].find(item =>
            item.dataset.circleTarget === key)?.querySelector(child ? 'button.child' : 'button.branch');
    };

    function circleBranchContext(app, groupKey, branchKey, group, branch) {
        return { groupKey, branchKey, group, label: tipBranch({ branch }), branch: String(branch || '').trim(),
            scope: app._tipsOwnerScope, data: store.data, department: store.data.currentDepartmentId };
    }

    function isCurrentBranch(app, context) {
        return app.currentView === 'tips' && store.data === context.data
            && store.data.currentDepartmentId === context.department && app._tipsOwnerScope === context.scope;
    }

    // Both entry points create the same ordinary TIPS card. A named child is only
    // inherited when adding inside a previously saved folder, never from the body.
    function insertTipsCard(notes, { owner, group, branch, child, body, attachments = [] }) {
        const note = {
            id: `tips_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
            ...(owner ? { owner } : {}),
            group, branch,
            ...(child ? { circleChild: child } : {}),
            body, createdAt: new Date().toISOString(), attachments
        };
        notes.unshift(note);
        return note;
    }

    proto.composeTipsChildNote = function (context, selected) {
        const { groupKey, branchKey, scope } = context;
        const child = selected?.label || '';
        const destination = () => {
            if (!isCurrentBranch(this, context)) return null;
            let notes = this.getOwnerTips().filter(note => sameParent(this, note, groupKey, branchKey));
            if (!notes.length) return null;
            if (selected) {
                const folder = this.getTipsChildBranches(notes, groupKey, branchKey).get(selected.key);
                if (!folder || folder.label !== child) return null;
                notes = [...folder.notes, ...folder.empty];
            }
            const owners = new Set(notes.map(tipOwner));
            return scope ?? (owners.size === 1 ? tipOwner(notes[0]) : '');
        };
        this.openTipsCardTextDialog({ ...context, child }, destination);
    };

    proto.editTipsListedBody = function (button) {
        const row = button?.closest('[data-tips-node-id]');
        if (!row?.isConnected || row.hidden) return;
        const note = this.getOwnerTips().find(item => String(item.id) === row.dataset.tipsNodeId);
        if (!note) return this.showToast('カードが見つかりません。開き直してください。', 'warning');
        const original = { source: draftSource(note) };
        const context = { data: store.data, department: store.data.currentDepartmentId, scope: this._tipsOwnerScope,
            group: tipGroup(note), label: tipBranch(note), branch: note.branch || '', child: tipChild(note) };
        const destination = () => {
            const current = this.ensureTipsState().filter(item => item.id === note.id);
            return current.length === 1 && sameDraftSource(original, current[0]) ? tipOwner(current[0]) : null;
        };
        this.openTipsCardTextDialog(context, destination, { ...note });
    };

    // Nested native dialogs can share a close request when opened without a
    // distinct user activation. Apply Esc only to the dialog that has focus.
    function bindCardCancel(dialog, button) {
        dialog.addEventListener('keydown', event => {
            if (event.key !== 'Escape' || event.isComposing) return;
            event.preventDefault();
            event.stopPropagation();
            if (!event.repeat) button.click();
        });
        dialog.oncancel = event => { event.preventDefault(); button.click(); };
    }

    // An order references just the photographs. File slots used by audio,
    // manuals and other attachments do not move. Never put bytes in the plan.
    // A File has no durable id. Keep identical camera filenames distinct even
    // when an earlier photo is removed. Drafts below store source indices.
    const localPhotoIds = new WeakMap();
    let nextPhotoId = 0;
    function photoKey(file) {
        if (file._cloneId || file.id) return String(file._cloneId || file.id);
        if (!localPhotoIds.has(file)) localPhotoIds.set(file, ++nextPhotoId);
        return 'pending-' + localPhotoIds.get(file);
    }
    const photoSource = (app, note) => JSON.stringify(tipFiles(note).filter(f => photoFile(app, f))
        .map(file => [file.id, file.name, file.size, photoCaption(file)]));
    function photoRows(app, files, plan) {
        const counts = new Map(), source = [];
        files.forEach((file, index) => {
            if (!photoFile(app, file)) return;
            const name = photoKey(file);
            const n = counts.get(name) || 0;
            counts.set(name, n + 1);
            source.push({ key: name + ':' + n, index, file });
        });
        const byKey = new Map(source.map(row => [row.key, row]));
        const rows = [];
        for (const key of Array.isArray(plan?.order) ? plan.order : []) {
            if (byKey.has(key)) rows.push(byKey.get(key));
            byKey.delete(key);
        }
        rows.push(...byKey.values());
        const cover = rows.find(r => r.key === plan?.cover) || rows.find(r => r.file.tipsCover === true) || rows[0];
        return { source, rows, cover };
    }

    function packPhotoPlan(app, files, plan) {
        if (!plan) return;
        const { source, rows, cover } = photoRows(app, files, plan);
        if (!rows.length) return;
        return { order: rows.map(r => source.indexOf(r)), cover: source.indexOf(cover),
            reordered: !!plan.reordered,
            captions: plan.captions?.size ? source.map(r => plan.captions.get(r.key) ?? null) : undefined,
            sizes: source.map(r => Number(r.file.size) || 0) };
    }

    function unpackPhotoPlan(app, files, packed) {
        if (!packed || !Array.isArray(packed.order) || !Array.isArray(packed.sizes)) return;
        const { source } = photoRows(app, files);
        if (!source[packed.cover] || source.length !== packed.order.length
            || new Set(packed.order).size !== source.length
            || !packed.order.every(i => Number.isInteger(i) && source[i] && packed.sizes[i] === (Number(source[i].file.size) || 0))) return;
        const captions = new Map();
        if (Array.isArray(packed.captions)) source.forEach(({ key }, i) => {
            if (typeof packed.captions[i] === 'string') captions.set(key, packed.captions[i]);
        });
        return { order: packed.order.map(i => source[i].key), cover: source[packed.cover].key, captions, reordered: packed.reordered !== false };
    }

    function arrangePhotos(app, files, attachments, plan) {
        if (!plan) return attachments;
        const { source, rows, cover } = photoRows(app, files, plan);
        const result = attachments.slice();
        rows.forEach((row, i) => {
            const file = { ...attachments[row.index] };
            if (plan.captions?.has(row.key)) {
                const caption = plan.captions.get(row.key).trim();
                if (caption) file.tipsCaption = caption;
                else delete file.tipsCaption;
            }
            if (plan.reordered) {
                if (row === cover) file.tipsCover = true;
                else delete file.tipsCover;
            }
            result[source[i].index] = file;
        });
        return result;
    }

    // Resizing is opt-in. Work on copies at registration, never on the
    // original photo, its draft, or an existing unmodified attachment.
    async function optimizePhotos(app, files, quality) {
        if (!['standard', 'light'].includes(quality)) return files;
        const light = quality === 'light', limit = light ? 960 : 1600;
        const result = [];
        for (const file of files) {
            const data = file?.dataUrl || '';
            const match = /^data:image\/(jpe?g|png|webp);base64,/i.exec(data);
            if (!match || !photoFile(app, file)) { result.push(file); continue; }
            const jpeg = /^jp/i.test(match[1]);
            if (!jpeg) {
                const header = atob(data.slice(match[0].length, match[0].length + 4096));
                if (header.includes('acTL') || header.includes('ANIM')) { result.push(file); continue; }
            }
            const image = new Image();
            image.src = data;
            await image.decode();
            const canvas = document.createElement('canvas');
            const scale = Math.min(1, limit / Math.max(image.naturalWidth, image.naturalHeight));
            canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
            canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
            const type = jpeg ? 'image/jpeg' : 'image/webp';
            let encoded;
            try {
                canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
                encoded = canvas.toDataURL(type, light ? 0.72 : 0.86);
            } finally { canvas.width = canvas.height = 0; }
            if (!encoded.startsWith('data:' + type + ';base64,') || encoded.length >= data.length) {
                result.push(file);
                continue;
            }
            const name = jpeg ? file.name : (file.name || '写真').replace(/\.[^.]*$/, '') + '.webp';
            result.push({ ...file, name, type, size: app.estimateTipsDataUrlBytes(encoded), dataUrl: encoded });
        }
        return result;
    }

    function photoSettings(app, box, files, state, update, allowQuality, thumbs = null) {
        box._clearPhotos?.();
        box.replaceChildren();
        const { rows, cover } = photoRows(app, files, state.plan);
        box.hidden = !rows.length && !allowQuality;
        if (box.hidden) return;
        if (allowQuality) {
            const label = document.createElement('label');
            label.innerHTML = `新しい写真の画質<select data-quality>
                <option value="original">元の画質</option><option value="standard">標準（長辺 1600px）</option>
                <option value="light">軽量（長辺 960px）</option></select>`;
            const select = label.querySelector('select');
            select.value = state.quality || 'original';
            select.onchange = () => {
                if (app._tipsSaveInProgress) return;
                state.quality = select.value;
                update();
            };
            const hint = document.createElement('small');
            hint.textContent = '標準・軽量は登録時に容量を抑えます。原本と登録済みの写真は変わりません。';
            box.append(label, hint);
        }
        if (!rows.length) return;
        const urls = [];
        box._clearPhotos = () => urls.forEach(url => URL.revokeObjectURL(url));
        const tools = document.createElement('div');
        tools.className = 'tips-photo-tools';
        tools.innerHTML = `<b>${rows.length > 1 ? '写真の順番と表紙' : '写真'}</b>
            <div class="tips-photo-strip"></div>
            <div class="tips-photo-tools-actions">
                <button type="button" data-step="-1">← 前へ</button>
                <button type="button" data-step="1">次へ →</button>
                <button type="button" data-cover>表紙にする</button>
            </div><output></output>
            <label class="tips-caption-label"><span></span>
                <input type="text" data-photo-caption autocomplete="off" placeholder="例　交換前、交換後、取付方向">
            </label>`;
        const caption = tools.querySelector('[data-photo-caption]');
        const captionLabel = tools.querySelector('.tips-caption-label span');
        tools.querySelector('.tips-photo-tools-actions').hidden = rows.length < 2;
        caption.onkeydown = event => {
            if (!event.isComposing && event.key === 'Enter') event.preventDefault();
        };
        caption.oninput = () => {
            if (app._tipsSaveInProgress) return;
            const row = current();
            const plan = state.plan ||= { order: rows.map(r => r.key), cover: cover.key };
            const values = plan.captions ||= new Map();
            if (photoCaption(row.file) === caption.value.trim()) values.delete(row.key);
            else values.set(row.key, caption.value);
            if (!values.size && !plan.reordered) state.plan = null;
            update();
        };
        const strip = thumbs || tools.querySelector('.tips-photo-strip');
        if (thumbs) tools.querySelector('.tips-photo-strip').remove();
        const before = tools.querySelector('[data-step="-1"]'), after = tools.querySelector('[data-step="1"]');
        const mark = tools.querySelector('[data-cover]');
        const buttons = [];
        function select(row, focus) {
            const pos = rows.indexOf(row);
            state.selected = row.key;
            captionLabel.textContent = (rows.length > 1 ? (pos + 1) + '枚目の' : '') + '写真の説明（任意）';
            caption.value = state.plan?.captions?.get(row.key) ?? photoCaption(row.file);
            buttons.forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === pos)));
            before.disabled = pos === 0;
            after.disabled = pos === rows.length - 1;
            mark.disabled = row === cover;
            mark.textContent = row === cover ? '表紙に設定済み' : '表紙にする';
            tools.querySelector('output').textContent = (pos + 1) + ' / ' + rows.length + '枚　' + (row.file.name || '写真');
            if (focus) {
                buttons[pos].focus({ preventScroll: true });
                buttons[pos].scrollIntoView({ block: 'nearest', inline: 'nearest' });
            }
        }
        rows.forEach((row, i) => {
            const btn = thumbs ? strip.children[i].querySelector('img') : document.createElement('button');
            const label = (i + 1) + '枚目　' + (row.file.name || '写真') + (row === cover ? '（表紙）' : '');
            if (thumbs) {
                btn.tabIndex = 0;
                btn.setAttribute('role', 'button');
                btn.onkeydown = event => {
                    if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); event.stopPropagation(); btn.click(); }
                };
            } else {
                btn.type = 'button';
                const img = document.createElement('img');
                img.alt = '';
                if (row.file instanceof Blob) {
                    img.src = URL.createObjectURL(row.file);
                    urls.push(img.src);
                } else if (/^data:image\//i.test(row.file.dataUrl)) img.src = row.file.dataUrl;
                btn.append(img);
                strip.append(btn);
            }
            (thumbs ? btn.parentElement : btn).classList.toggle('tips-photo-cover', row === cover);
            btn.title = label;
            btn.setAttribute('aria-label', label);
            btn.onclick = () => select(row, false);
            buttons.push(btn);
        });
        const current = () => rows.find(r => r.key === state.selected) || rows[0];
        const change = step => {
            if (app._tipsSaveInProgress) return;
            const row = current(), at = rows.indexOf(row);
            if (!rows[at + step]) return;
            if (step) [rows[at], rows[at + step]] = [rows[at + step], row];
            state.plan = { ...state.plan, reordered: true, order: rows.map(r => r.key), cover: step ? cover.key : row.key };
            update(true);
        };
        before.onclick = () => change(-1);
        after.onclick = () => change(1);
        mark.onclick = () => change(0);
        box.append(tools);
        select(current(), !!state.refocus);
        state.refocus = false;
    }

    function formPhotoFiles(app, note) {
        return [...editedAttachments(note, app._tipsAttachmentEdits), ...(app._tipsLocalFiles || []),
            ...(app._tipsPhotoManagerAttachments || []), ...(app._tipsAudioDatabaseAttachments || []), ...(app._tipsClonedAttachments || [])];
    }

    function renderFormPhotos(app) {
        const box = document.getElementById('tips-photo-layout');
        if (!box) return;
        const note = app._editingTipsId ? app.ensureTipsState().find(row => row.id === app._editingTipsId) : null;
        const state = app._tipsPhotoLayout ||= {};
        const fresh = [...(app._tipsLocalFiles || []), ...(app._tipsPhotoManagerAttachments || []),
            ...(app._tipsAttachmentEdits || []).map(edit => edit.after)];
        photoSettings(app, box, formPhotoFiles(app, note), state, redraw => {
            if (redraw) {
                state.refocus = true;
                renderFormPhotos(app);
                app.renderTipsBodyEditorImagePreview();
            }
            saveTipsFormDraft(app);
        }, fresh.some(file => photoFile(app, file)));
    }

    // These photos belong only to this composer. Local files stay out of
    // localStorage, and are read into standard TIPS attachments at commit.
    const quickPhotoFields = `<section class="tips-quick-photos" aria-label="カードの写真">
        <div class="tips-quick-controls"><button type="button" data-add-photo><i class="fa-solid fa-camera" aria-hidden="true"></i> 写真を追加</button>
        <span>複数選択・貼り付け可</span></div>
        <input hidden type="file" accept="image/*" multiple aria-label="写真を選択">
        <div class="tips-quick-thumbs"></div><small role="status"></small>
        <div class="tips-photo-layout" hidden></div>
    </section>`;

    function quickPhotos(app, dialog, update, saved = []) {
        const section = dialog.querySelector('.tips-quick-photos');
        if (!section) return null;
        const input = section.querySelector('input'), add = section.querySelector('[data-add-photo]');
        const thumbnails = section.querySelector('.tips-quick-thumbs');
        const status = section.querySelector('small');
        const urls = new Map();
        let files = [], originals = [...saved];
        let state = {};
        const settings = section.querySelector('.tips-photo-layout');
        function clearUrls() {
            for (const url of urls.values()) URL.revokeObjectURL(url);
            urls.clear();
        }
        function draw() {
            clearUrls();
            thumbnails.replaceChildren();
            const all = [...originals, ...files];
            photoRows(app, all, state.plan).rows.forEach(({ file, index: i }) => {
                const card = document.createElement('div');
                const img = document.createElement('img');
                img.dataset.pending = String(i >= originals.length);
                const remove = document.createElement('button');
                if (i >= originals.length) urls.set(file, URL.createObjectURL(file));
                img.src = urls.get(file) || file.dataUrl;
                img.alt = img.title = file.name || '写真 ' + (i + 1);
                remove.type = 'button';
                remove.textContent = '×';
                remove.setAttribute('aria-label', img.alt + ' を外す');
                remove.onclick = () => {
                    if (app._tipsSaveInProgress) return;
                    if (i < originals.length) originals.splice(i, 1);
                    else files.splice(i - originals.length, 1);
                    draw();
                    update();
                    (thumbnails.querySelectorAll('button')[i] || add).focus();
                };
                card.append(img, remove);
                thumbnails.append(card);
            });
            photoSettings(app, settings, all, state, redraw => {
                if (redraw) { state.refocus = true; draw(); }
                update();
            }, !!files.length, thumbnails);
            const bytes = app.getTipsNoteAttachmentBytes({ attachments: all });
            status.textContent = all.length ? `写真 ${all.length}枚（${app.formatTipsFileSize(bytes)}）` : '';
            if (bytes >= app.getTipsLargeAttachmentBytes()) status.textContent += ' 容量が大きいのでご注意ください。';
        }
        const append = incoming => {
            if (app._tipsSaveInProgress || !dialog.open || !incoming?.length) return;
            const accepted = [...incoming].filter(file => file.size && (file.type ? file.type.startsWith('image/')
                : /\.(png|jpe?g|gif|webp|bmp|avif)$/i.test(file.name)));
            files.push(...accepted);
            draw();
            update();
            if (accepted.length !== incoming.length) status.textContent += ' 画像ファイルのみ選択できます。';
        };
        add.onclick = () => input.click();
        input.onchange = () => { append(input.files); input.value = ''; };
        dialog.addEventListener('paste', event => {
            if (!event.clipboardData?.files?.length) return;
            event.preventDefault();
            event.stopPropagation();
            append(event.clipboardData.files);
        });
        for (const type of ['dragover', 'drop']) dialog.addEventListener(type, event => {
            if (!event.dataTransfer?.types.includes('Files')) return;
            event.preventDefault();
            event.stopPropagation();
            if (type === 'drop') append(event.dataTransfer.files);
        });
        dialog.addEventListener('close', clearUrls, { once: true });
        draw();
        return {
            get changed() { return !!files.length || originals.length !== saved.length || !!state.plan; },
            get layout() { return { photos: state.plan && packPhotoPlan(app, [...originals, ...files], state.plan), quality: state.quality }; },
            get files() { return files.slice(); },
            get removed() { return saved.flatMap((file, i) => originals.includes(file) ? [] : [i]); },
            get count() { return originals.length + files.length; },
            reset(next = [], draft = {}) {
                files = [...next];
                state = { plan: unpackPhotoPlan(app, [...originals, ...files], draft.photos), quality: draft.quality || state.quality };
                draw();
            },
            async read() {
                const pending = files.slice();
                await Promise.all([...thumbnails.querySelectorAll('img[data-pending=true]')].map(img => img.decode()));
                const attachments = await optimizePhotos(app, await Promise.all(pending.map(file => app.readTipsFile(file))), state.quality);
                return arrangePhotos(app, [...originals, ...pending], [...originals, ...attachments], state.plan);
            }
        };
    }

    // Keep the next entry mounted while editing the preceding one. Never
    // infer the last card from a sorted/filtered board or the next destination.
    function correctLastCard(app, context, parent, note, onSaved) {
        if (app._tipsSaveInProgress || app._tipsDeleteInProgress || !parent.open || !isCurrentBranch(app, context)
            || document.getElementById('tips-last-edit')?.open) return;
        document.getElementById('tips-last-edit')?.remove();
        const dialog = document.createElement('dialog');
        dialog.id = 'tips-last-edit';
        dialog.setAttribute('aria-labelledby', 'tips-last-title');
        dialog.innerHTML = `<form><header><h2 id="tips-last-title">直前のカードを修正</h2>
            <small>${app.escapeHtml([tipOwner(note) || '共通', tipGroup(note), tipBranch(note), tipChild(note)].filter(Boolean).join(' › '))}</small></header>
            <div class="tips-child-fields"><label for="tips-last-body">本文</label><span class="tips-autosave" role="status"></span>
            <textarea id="tips-last-body" rows="5" autofocus></textarea>${quickPhotoFields}<p role="alert"></p></div>
            <footer><button type="button" data-back>戻る</button><button type="submit">修正を保存</button></footer></form>`;
        const field = dialog.querySelector('textarea'), back = dialog.querySelector('[data-back]');
        const error = dialog.querySelector('[role=alert]');
        const source = draftSource(note);
        const currentCard = () => {
            const matches = app.ensureTipsState().filter(n => n.id === note.id);
            const card = matches[0];
            return matches.length === 1 && sameDraftSource({ source }, card) && card.updatedAt === note.updatedAt
                && JSON.stringify(card.attachments) === JSON.stringify(note.attachments) && card;
        };
        const photos = quickPhotos(app, dialog, () => field.oninput(), note.attachments);
        field.defaultValue = note.body || '';
        const changed = () => field.value !== field.defaultValue || photos.changed;
        dialog._tipsChanged = changed;
        field.oninput = () => {
            error.textContent = '';
            const files = photos.files;
            const removals = photos.removed.map(index => ({ index, before: note.attachments[index], after: null }));
            saveTextDraft(app, dialog, changed() ? { kind: 'edit', owner: tipOwner(note), group: note.group,
                branch: note.branch, child: tipChild(note), source, photoSource: photoSource(app, note),
                body: field.value, ...photos.layout, files: !!(files.length || removals.length) } : null,
                { _tipsLocalFiles: files, _tipsAttachmentEdits: removals });
        };
        back.onclick = () => {
            if (app._tipsSaveInProgress || (changed() && !confirm('直前のカードへの修正を破棄しますか？'))) return;
            finishTipsDraft(app, dialog);
            dialog.close();
        };
        bindCardCancel(dialog, back);
        dialog.onclose = () => {
            dialog.remove();
            if (parent.open) parent.querySelector('textarea').focus();
        };
        field.onkeydown = event => {
            if (!event.isComposing && event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
                event.preventDefault();
                field.form.requestSubmit();
            }
        };
        field.form.onsubmit = async event => {
            event.preventDefault();
            if (!dialog.open || app._tipsSaveInProgress || app._tipsDeleteInProgress) return;
            const body = field.value.trim();
            if (!body && !photos.count) return error.textContent = '本文を入力するか写真を追加してください。';
            const controls = dialog.querySelectorAll('button, input, select');
            app._tipsSaveInProgress = field.readOnly = true;
            controls.forEach(el => { el.disabled = true; });
            let result;
            const conflict = '元のカードが変わりました。修正内容を確認してください。';
            try {
                const attachments = await photos.read();
                result = await store.runAtomicSaveBatch(() => {
                    if (!dialog.open || !parent.open || !isCurrentBranch(app, context) || app._editingTipsId === note.id) throw new Error(conflict);
                    const card = currentCard();
                    if (!card) throw new Error(conflict);
                    for (const index of photos.removed) retainDeletedAttachment(app, card, index, card.attachments[index]);
                commitTipsBody(card, body);
                    card.attachments = attachments;
                    card.updatedAt = new Date().toISOString();
                    return card;
                });
            } catch (e) {
                error.textContent = e.message === conflict ? conflict : '修正を保存できませんでした。写真と保存先を確認して再度お試しください。';
                error.scrollIntoView({ block: 'nearest' });
                return;
            } finally {
                app._tipsSaveInProgress = field.readOnly = false;
                controls.forEach(el => { el.disabled = false; });
            }
            finishTipsDraft(app, dialog);
            dialog.close();
            if (isCurrentBranch(app, context) && parent.open) onSaved(result);
        };
        document.body.append(dialog);
        dialog.showModal();
        field.focus();
    }

    // The list dialog never borrows the main editor's draft, IDs or pending attachments.
    proto.openTipsCardTextDialog = function (context, destination, editing = null) {
        if (this._tipsSaveInProgress || this._tipsDeleteInProgress || !isCurrentBranch(this, context)
            || document.getElementById('tips-child-dialog')?.open) return;
        const { group, branch, label, child } = context;
        let expected = destination();
        if (expected == null) return this.showToast('保存先が変わりました。サークルを開き直してください。', 'warning');
        const list = document.getElementById('tips-map-node-notes');
        document.getElementById('tips-child-dialog')?.remove();
        const dialog = document.createElement('dialog');
        dialog.id = 'tips-child-dialog';
        dialog.className = 'tips-add-card';
        dialog.setAttribute('aria-labelledby', 'tips-child-title');
        const path = this.escapeHtml([group, label, child].filter(Boolean).join('　›　'));
        dialog.innerHTML = `<form>
            <header>
                <small title="${path}">${path}</small>
                <h2 id="tips-child-title"><i class="fa-regular fa-${editing ? 'pen-to-square' : 'note-sticky'}" aria-hidden="true"></i> ${editing ? '本文を編集' : 'カードを追加'}</h2>
                ${editing ? `<span class="tips-add-owner">${this.escapeHtml(expected || '共通')}</span>` :
                    `<label class="tips-add-destination">保存先<select id="tips-card-owner" aria-label="保存先"></select></label>`}
            </header>
            <div class="tips-child-fields">
                <div class="tips-body-caption"><label for="tips-card-body">本文</label>
                    <button type="button" data-card-restore hidden>下書きを復元</button>
                    <span class="tips-autosave" role="status"></span>
                </div>
                <textarea id="tips-card-body" placeholder="ここに本文を入力" rows="5" aria-required="true" aria-describedby="tips-child-error" autofocus></textarea>
                    ${editing ? '' : quickPhotoFields + '<div class="tips-link-chips" data-quick-links></div>'}
                    ${editing ? '' : `<div class="tips-quick-actions">
                        <button type="button" data-card-last hidden><i class="fa-solid fa-pen" aria-hidden="true"></i> 直前を修正</button>
                        <button type="button" data-card-keep hidden>下書きに残して閉じる</button>
                    </div>`}
                <p class="tips-child-error" id="tips-child-error" role="alert"></p>
                <div class="tips-card-result" role="status"></div>
            </div>
            <footer>
                <button type="button" data-child-cancel>キャンセル</button>
                ${editing ? '' : '<button type="button" data-card-again>追加して続ける</button>'}
                <button type="submit"><i class="fa-solid fa-${editing ? 'check' : 'plus'}" aria-hidden="true"></i> ${editing ? '変更を保存' : '追加する'}</button>
            </footer>
        </form>`;
        const form = dialog.querySelector('form'), field = form.querySelector('textarea');
        const select = form.querySelector('#tips-card-owner');
        const message = form.querySelector('[role=alert]');
        const feedback = form.querySelector('.tips-card-result');
        const restore = form.querySelector('[data-card-restore]');
        const cancel = form.querySelector('[data-child-cancel]');
        const again = form.querySelector('[data-card-again]');
        const photos = quickPhotos(this, dialog, () => field.oninput());
        const linkBox = form.querySelector('[data-quick-links]');
        let links = [];
        const showLinks = refs => {
            if (!linkBox) return;
            links = cleanLinks(refs);
            renderTipLinks(this, linkBox, links, next => { showLinks(next); field.oninput(); });
        };
        showLinks([]);
        const last = form.querySelector('[data-card-last]'), keep = form.querySelector('[data-card-keep]');
        const owner = () => select ? select.value : expected;
        if (select) {
            const members = new Set(tipMembers());
            select.add(new Option('共通', ''));
            for (const person of members) select.add(new Option(person, person));
            if (expected && !members.has(expected)) {
                const old = new Option(expected + '（名簿外）', expected);
                old.disabled = true;
                select.add(old);
                message.textContent = '名簿外のため、保存先を選び直してください。';
            }
            select.value = expected;
        }
        const source = draftSource(editing);
        field.defaultValue = editing?.body || '';
        if (hasAttachment(tipFiles(editing))) field.setAttribute('aria-required', 'false');
        const changed = () => field.value !== field.defaultValue || !!photos?.changed || !!links.length;
        dialog._tipsChanged = changed;
        const lookupDraft = () => {
            const previous = readTipsDrafts(this).find(({ entry }) => entry.owner === owner()
                && (editing ? entry.kind === 'edit' && !entry.files && sameDraftSource(entry, editing)
                    : entry.kind === 'add' && entry.group === group && entry.branch === branch && entry.child === child));
            restore.hidden = !previous || changed();
            restore.onclick = () => previous && resumeWithPhotos(this, previous, () => {
                if (!dialog.open || !isCurrentBranch(this, context) || previous.entry.owner !== owner()
                    || changed() || !readTipsDrafts(this).some(d => d.key === previous.key && d.raw === previous.raw)) return;
                field.value = previous.entry.body;
                dialog._tipsDraft = previous.textOnly ? null : previous;
                photos?.reset(pendingDraftFiles(previous)?._tipsLocalFiles, previous.entry);
                showLinks(previous.entry.links);
                field.oninput();
                field.focus();
            });
        };
        const saveDraft = () => {
            if (!isCurrentBranch(this, context) || !dialog.open) return;
            saveTextDraft(this, dialog, changed() && (field.value.trim() || photos?.count || links.length)
                ? { kind: editing ? 'edit' : 'add', owner: owner(), group, branch, child, body: field.value, source, links: editing ? undefined : links, ...photos?.layout, files: !!photos?.count }
                    : null, photos?.count ? { _tipsLocalFiles: photos.files } : null);
            if (keep) keep.hidden = !changed() || !dialog._tipsDraft || dialog._tipsDraftError;
            if (changed()) restore.hidden = true;
            else lookupDraft();
        };
        let added = 0;
        if (keep) keep.onclick = () => {
            if (this._tipsSaveInProgress || !dialog.open || !isCurrentBranch(this, context)) return;
            saveDraft();
            if (!dialog._tipsDraft || dialog._tipsDraftError) return;
            finishTipsDraft(this, dialog, true);
            dialog.close();
            this.closeTipsMapNodeNotes();
            this.renderTips();
            this.showToast('下書きを残しました。「下書きから再開」で戻せます。', 'info');
        };
        const rememberLast = saved => {
            const snapshot = { ...saved, attachments: saved.attachments.map(file => ({ ...file })) };
            last.hidden = false;
            last.title = (tipOwner(saved) || '共通') + '　' + this.getTipsMapExcerpt(saved, [], 48);
            last.onclick = () => correctLastCard(this, context, dialog, snapshot, corrected => {
                rememberLast(corrected);
                feedback.textContent = '直前のカードを修正しました（保存先　' + (tipOwner(corrected) || '共通') + '）';
                this.renderTips();
            });
        };
        cancel.onclick = () => {
            if (this._tipsSaveInProgress || (changed() && !confirm('入力中の内容を破棄しますか？'))) return;
            finishTipsDraft(this, dialog);
            dialog.close();
            if (added && isCurrentBranch(this, context)) {
                refreshTipsList(this, list);
                if (!list) this.getTipsCircleBranchButton(context)?.closest('.tips-circle-arm')
                    ?.querySelector('.tips-circle-add')?.focus({ preventScroll: true });
            }
            else renderTipsDrafts(this);
        };
        bindCardCancel(dialog, cancel);
        dialog.onclose = () => dialog.remove();
        field.oninput = () => {
            message.textContent = feedback.textContent = '';
            field.removeAttribute('aria-invalid');
            field.setAttribute('aria-required', String(!photos?.count && !hasAttachment(tipFiles(editing))));
            if (added) cancel.textContent = changed() ? 'キャンセル' : '閉じる';
            saveDraft();
        };
        if (select) select.onchange = () => {
            message.textContent = feedback.textContent = '';
            saveDraft();
            field.focus();
        };
        field.onkeydown = event => {
            if (!event.isComposing && event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
                event.preventDefault();
                event.stopPropagation();
                form.requestSubmit();
            }
        };
        const submit = async repeat => {
            if (!dialog.open || document.getElementById('tips-last-edit')?.open || this._tipsSaveInProgress || this._tipsDeleteInProgress) return;
            const body = field.value.trim(), target = owner();
            const warn = text => {
                message.textContent = text;
                field.focus();
                message.scrollIntoView({ block: 'nearest' });
            };
            if (!body && !photos?.count && !hasAttachment(tipFiles(editing))) {
                field.setAttribute('aria-invalid', 'true');
                return warn('本文を入力してください。');
            }
            const conflict = editing ? '元のカードが変わりました。入力内容を確認して開き直してください。'
                : '保存先が変わりました。本文をコピーしてから開き直してください。';
            const mainEditing = () => editing && this._editingTipsId === editing.id;
            const mainBody = document.getElementById('tips-body-input');
            const valid = () => dialog.open && isCurrentBranch(this, context) && owner() === target
                && destination() === expected && (editing || !target || tipMembers().includes(target))
                && (!mainEditing() || (this.matchesTipsEditSource(editing)
                    && mainBody.value === field.defaultValue && !this.isTipsBodyEditorDirty()));
            if (mainEditing() && mainBody.value !== field.defaultValue) return warn('登録フォームで同じ本文を編集中です。先にそちらの内容を確認してください。');
            if (!valid()) return warn(conflict);
            const controls = form.querySelectorAll('button,select,input');
            this._tipsSaveInProgress = field.readOnly = true;
            controls.forEach(control => { control.disabled = true; });
            let saved;
            try {
                let attachments = [];
                if (photos?.count) {
                    try { attachments = await photos.read(); }
                    catch { return warn('写真を読み込めませんでした。ファイルを確認してください。'); }
                }
                saved = await store.runAtomicSaveBatch(() => {
                    if (!valid()) throw new Error(conflict);
                    if (editing) {
                        // A failed write replaces the department with a snapshot. Reacquire the
                        // validated card by ID so a retry never writes to a detached object.
                        const current = this.ensureTipsState().find(n => n.id === editing.id);
                        if (!body && !hasAttachment(tipFiles(current))) throw new Error(conflict);
                        commitTipsBody(current, body);
                        current.updatedAt = new Date().toISOString();
                        return current;
                    }
                    const note = insertTipsCard(this.ensureTipsState(), { owner: target, group, branch, child, body, attachments });
                    saveLinks(note, links);
                    consumeEmptyBranch(this, note);
                    return note;
                });
            } catch (error) {
                return warn(error?.message === conflict ? conflict : (editing ? '変更を保存できませんでした。' : '追加できませんでした。') + '本文は残っています。保存先を確認して再度お試しください。');
            } finally {
                this._tipsSaveInProgress = field.readOnly = false;
                controls.forEach(control => { control.disabled = false; });
            }
            finishTipsDraft(this, dialog);
            if (!dialog.open || !isCurrentBranch(this, context)) return dialog.close();
            if (editing) {
                if (mainEditing()) {
                    this._tipsEditSource.body = body;
                    mainBody.value = body;
                    saveTipsFormDraft(this);
                }
                dialog.close();
                refreshTipsList(this, list, saved.id, '.tips-list-edit');
                this.getTipsSavedOutsideButton(saved);
                return this.showToast('本文を更新しました', 'success');
            }
            ++added;
            if (repeat) {
                // A new owner can make the branch mixed. Keep the explicit choice.
                expected = destination();
                field.value = '';
                photos.reset();
                showLinks([]);
                field.setAttribute('aria-required', 'true');
                keep.hidden = true;
                rememberLast(saved);
                message.textContent = '';
                field.removeAttribute('aria-invalid');
                feedback.textContent = `${added}件追加しました（保存先　${target || '共通'}）`;
                cancel.textContent = '閉じる';
                this.renderTips();
                lookupDraft();
                field.focus();
                return;
            }
            dialog.close();
            this.closeTipsMapNodeNotes();
            this.renderTips();
            this.showToast('「' + (child || label) + '」にカードを追加しました（保存先　' + (target || '共通') + '）', 'success');
            if (visibleOwner(this, target, context.scope)) this.revealTipsCircleCard(context, saved);
        };
        if (again) again.onclick = () => submit(true);
        form.onsubmit = event => { event.preventDefault(); return submit(false); };
        document.body.append(dialog);
        lookupDraft();
        dialog.showModal();
        field.focus();
    };

    proto.revealTipsCircleCard = function (context, saved) {
        let focus = this.getTipsSavedOutsideButton(saved);
        if (!focus && this.getTipsCircleBranchButton(context)?.closest('.tips-circle-arm.folded')) {
            // A jump or a newly placed card is visible without overwriting the saved fold.
            const folds = circleFolds(this);
            const view = folds.views.get(context.groupKey);
            if (view) view.changes.set(context.branchKey, false);
            else folds.revealed.add(JSON.stringify([context.groupKey, context.branchKey]));
            this.renderTips();
        }
        if (!focus) {
            const path = JSON.stringify([context.groupKey, context.branchKey, saved.id]);
            focus = [...document.querySelectorAll('#tips-list .tips-circle-node-wrap.note')]
                .find(el => el.dataset.circleTarget === path)?.querySelector('button.note');
        }
        // A new card may be ninth or later when the user chose oldest or largest first.
        if (!focus) {
            const parent = this.getTipsCircleBranchButton(context);
            const more = parent?.closest('.tips-circle-arm')?.querySelector('.tips-circle-more');
            if (more) {
                more.click();
                focus = [...document.querySelectorAll('#tips-map-node-notes [data-tips-node-id]:not([hidden])')]
                    .find(row => row.dataset.tipsNodeId === String(saved.id))?.querySelector('.tips-map-node-note-open');
            }
            focus ||= parent;
        }
        focus?.focus({ preventScroll: true });
        focus?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        return focus;
    };

    proto.detachTipsDraftChild = function () {
        if (this._tipsSaveInProgress || this._tipsDeleteInProgress) return;
        this._tipsDraftChild = '';
        saveTipsFormDraft(this);
        this.updateTipsEditStateUI();
        document.getElementById('tips-branch-input')?.focus();
    };

    proto.getTipsMapSearchTerms = function (local = document.querySelector('#tips-map-node-notes .tips-map-node-search input')?.value) {
        return [...new Set([...this.getTipsSearchTerms(local), ...this.getTipsSearchTerms(this.getTipsSearchQuery())])];
    };

    proto.getTipsMapItemHeading = function (note, terms) {
        const path = [tipGroup(note), note.branch, tipChild(note)].filter(Boolean);
        return this.getTipsOwnerBadge(note, terms) + ' ' + path.map(name => this.highlightTipsText(name, terms)).join(' / ');
    };

    proto.getTipsMapItemBody = function (note, terms) {
        if (!String(note.body || '').trim() && !note.attachments?.length) return '本文なし';
        if (terms.length || String(note.body || '').trim()) return this.highlightTipsText(this.getTipsMapExcerpt(note, terms, 90), terms);
        if (hasPhoto(this, tipFiles(note))) return this.escapeHtml(this.getTipsMapExcerpt(note, [], 80));
        return '<i class="fa-solid fa-paperclip" aria-hidden="true"></i> ' + this.escapeHtml(this.getTipsMapExcerpt(note, [], 90))
            + (note.attachments.length > 1 ? '　ほか' + (note.attachments.length - 1) + '件' : '');
    };

    proto.getTipsVisibleMapNotes = function () {
        // renderTips inserts IDs in the selected sort order, including ties.
        const byId = new Map(this.getOwnerTips().map(note => [note.id, note]));
        const notes = Array.from(this._tipsVisibleIds, id => byId.get(id)).filter(Boolean);
        return this.getTipsMapLayout() === 'circle' || this.getTipsFilters().sort === 'manual' ? notes : notes.sort((a, b) => this.compareTipsNotes(a, b, 'updatedDesc'));
    };

    proto.openTipsMapNodeNotes = withTipPhotoIndex(function (key = 'branch', normalized = '', label = '', groupKey = '', remainingOnly = false, trigger = null, child = '') {
        if (key !== 'group' && key !== 'branch') return;
        const parentNotes = this.getTipsVisibleMapNotes().filter(note => {
            const group = this.normalizeTipsLabel(tipGroup(note));
            if (groupKey && group !== groupKey) return false;
            return (key === 'group' ? group : this.normalizeTipsLabel(tipBranch(note))) === normalized;
        });
        const canBranch = key === 'branch' && groupKey && trigger?.closest('.tips-circle-group') && parentNotes.length;
        const showEmpty = showEmptyTipsBranches(this);
        const children = canBranch ? this.getTipsChildBranches(parentNotes, groupKey, normalized, showEmpty) : new Map();
        const selected = children.get(child);
        if (child && !selected) return;
        const notes = selected ? selected.notes : parentNotes;
        const title = selected ? label + ' / ' + selected.label : label || 'TIPS一覧';
        const modalStyle = this.getTipsHierarchyStyle(key, label || normalized, parentNotes[0] || {});
        const terms = this.getTipsSearchTerms(this.getTipsSearchQuery());
        const searchTargets = new Map();
        const tail = remainingOnly && notes.length > circleCardLimit;
        const first = circleCardLimit + 1;
        const range = first === notes.length ? first : `${first}〜${notes.length}`;
        const count = tail ? `${range}件目 / 全${notes.length}件` : `${notes.length}件のTIPS`;
        document.getElementById('tips-map-node-notes')?.remove();
        document.body.insertAdjacentHTML('beforeend', `
            <div id="tips-map-node-notes" class="tips-map-node-notes" role="dialog" aria-label="${this.escapeHtml(title)}" onclick="app.closeTipsMapNodeNotes(event)">
                <div class="tips-map-node-notes-card" style="${modalStyle}" onclick="event.stopPropagation()">
                    <header>
                        <div>
                            <b title="${this.escapeHtml(title)}"><i class="fa-solid fa-list"></i>${this.escapeHtml(title)}</b>
                            <span id="tips-node-count" role="status">${count}</span>
                        </div>
                        <button type="button" onclick="app.closeTipsMapNodeNotes()" title="閉じる" aria-label="閉じる"><i class="fa-solid fa-xmark"></i></button>
                    </header>
                    ${canBranch ? '<nav class="tips-child-tools" aria-label="分岐の操作"></nav>' : ''}
                    <label class="tips-map-node-search">
                        <i class="fa-solid fa-magnifying-glass"></i>
                        <input type="search" aria-label="この一覧を検索（空白で複数語を指定）" placeholder="この一覧を検索" oninput="app.filterTipsMapNodeNotes(this.value)">
                    </label>
                    <div class="tips-map-node-filter" role="group" aria-label="本文・添付で絞り込み">
                        ${tail ? `<button type="button" class="active" data-tips-node-filter="remaining" onclick="app.setTipsMapNodeFilter('remaining')">${first === notes.length ? `${first}件目` : `${first}件目以降`}</button>` : ''}
                        <button type="button" class="${tail ? '' : 'active'}" data-tips-node-filter="all" onclick="app.setTipsMapNodeFilter('all')"><i class="fa-solid fa-border-all"></i> ${tail ? `全${notes.length}件を表示` : '全て'}</button>
                        <button type="button" data-tips-node-filter="body" onclick="app.setTipsMapNodeFilter('body')"><i class="fa-regular fa-note-sticky"></i> 本文あり</button>
                        <button type="button" data-tips-node-filter="attachment" onclick="app.setTipsMapNodeFilter('attachment')"><i class="fa-solid fa-paperclip"></i> 添付あり</button>
                        ${notes.length > 1 ? '<button type="button" data-order-toggle aria-pressed="false" onclick="app.toggleTipsCardOrder(this)" title="同じ分岐で★付き同士・★なし同士を移動"><i class="fa-solid fa-arrow-down-up-across-line" aria-hidden="true"></i> <span>並べ替え</span></button>' : ''}
                    </div>
                    <div class="tips-map-node-note-list">
                        ${notes.length ? notes.map((note, index) => `
                            <div class="tips-map-node-note-item" ${tail && index < circleCardLimit ? 'hidden' : ''} style="${this.getTipsNoteHierarchyStyle(note)}"
                                draggable="true" ondragstart="app.startTipsNoteDrag(event, '${this.escapeTipsAction(note.id)}')" ondragend="app.endTipsNoteDrag()" ondragover="app.overTipsOrder(event)" ondragleave="app.leaveTipsOrder(event)" ondrop="app.dropTipsOrder(event)"
                                data-tips-node-id="${this.escapeHtml(String(note.id))}"
                                data-tips-node-note-kind="${String(note.body || '').trim() ? (note.attachments?.length ? 'both' : 'body') : (note.attachments?.length ? 'attachment' : 'empty')}"
                                data-tips-node-note-search="${this.escapeHtml(this.getTipsSearchText(note, searchTargets, false))}">
                                <button type="button" class="tips-map-node-note-open" onclick="app.openTipsNotePreview('${this.escapeTipsAction(note.id)}', { trigger: this })">
                                    <span>
                                        <b>${this.getTipsMapItemHeading(note, terms)}</b>
                                        ${taskBadge(this, note)}
                                        <small>${Array.isArray(note.attachments) && note.attachments.length ? `<i class="fa-solid fa-paperclip"></i> ${note.attachments.length}件　` : ''}${this.escapeHtml(this.formatTipsDateTime(note.updatedAt || note.createdAt))}</small>
                                    </span>
                                    <p class="${String(note.body || '').trim() ? '' : 'tips-map-node-note-empty-body'}">${this.getTipsMapItemBody(note, terms)}</p>
                                </button>
                                <div class="tips-map-note-tools">
                                    <div class="tips-map-note-icons">
                                        ${this.getTipsFavoriteButton(note)}
                                        <button type="button" class="tips-list-edit" title="本文を編集" aria-label="${this.escapeHtml(this.getTipsMapExcerpt(note, [], 32))}　本文を編集"
                                            onclick="app.editTipsListedBody(this)"><i class="fa-solid fa-pen" aria-hidden="true"></i></button>
                                        ${this.getTipsSoundButtonHtml(note, 'tips-sound-action-btn tips-map-node-sound-btn')}
                                    </div>
                                    ${this.getTipsOwnerMoveButton(note)}
                                </div>
                                <div class="tips-order-tools">
                                    <button class="tips-order-up" type="button" aria-label="同じ分岐で上へ" onclick="app.stepTipsCard(this, -1)">↑</button>
                                    <button class="tips-order-down" type="button" aria-label="同じ分岐で下へ" onclick="app.stepTipsCard(this, 1)">↓</button>
                                </div>
                            </div>
                        `).join('') : `<p class="tips-map-node-empty">${selected ? 'カードがありません。「カードを追加」から登録できます。' : '該当するTIPSがありません'}</p>`}
                    </div>
                </div>
            </div>
        `);
        const modal = document.getElementById('tips-map-node-notes');
        modal.querySelectorAll('.tips-map-node-note-open').forEach((button, i) => {
            addTipThumbnail(this, button, tipFiles(notes[i]));
        });
        if (notes.length && trigger?.closest('.tips-circle-group')) {
            const transfers = document.createElement('div');
            transfers.className = 'tips-map-transfer';
            transfers.setAttribute('role', 'group');
            transfers.setAttribute('aria-label', 'グループ・分岐の変更');
            if (notes.length > 1) {
                const batch = document.createElement('button');
                batch.type = 'button';
                batch.dataset.batchBranch = '';
                batch.textContent = '別の分岐へ一括移動';
                batch.onclick = () => this.openTipsBranchBatch(modal, notes);
                transfers.append(batch);
            }
            const transfer = document.createElement('button');
            transfer.type = 'button';
            transfer.dataset.batchGroup = '';
            transfer.textContent = notes.length === 1 ? '別グループへ移動' : '別グループへ一括移動';
            transfer.title = '保存先の社員はそのままで、グループ・分岐を変更';
            transfer.onclick = () => this.openTipsBranchBatch(modal, notes, true);
            transfers.append(transfer);
            modal.querySelector('.tips-map-node-filter').append(transfers);
        }
        if (trigger?.closest('.tips-circle-group') && branchDestinations(this, groupKey || normalized).length > 1) {
            modal.querySelectorAll('.tips-map-note-tools').forEach((tools, i) => {
                const move = document.createElement('button');
                move.type = 'button';
                move.className = 'tips-branch-shift';
                move.title = '同じグループの別の分岐へ移動';
                move.innerHTML = '<i class="fa-solid fa-code-branch" aria-hidden="true"></i> 別の分岐へ移動';
                move.onclick = () => chooseTipsBranch(this, modal, notes[i]);
                tools.append(move);
            });
        }
        modal._tipsView = { key, normalized, label, groupKey, remainingOnly, child,
            target: trigger?.closest('[data-circle-target]')?.dataset.circleTarget };
        if (canBranch) {
            const tools = modal.querySelector('.tips-child-tools');
            const context = circleBranchContext(this, groupKey, normalized, tipGroup(parentNotes[0]), parentNotes[0].branch);
            const button = (action, text, icon, handler) => {
                const el = document.createElement('button');
                el.type = 'button';
                el.dataset.childAction = action;
                el.title = text;
                el.innerHTML = `<i class="fa-solid fa-${icon}" aria-hidden="true"></i><span>${this.escapeHtml(text)}</span>`;
                el.onclick = handler;
                tools.append(el);
            };
            const open = childKey => {
                const target = this.getTipsCircleBranchButton(context, childKey);
                if (target) target.click();
                else this.closeTipsMapNodeNotes();
            };
            if (selected) button('parent', label, 'arrow-left', () => open(''));
            button('compose', 'カードを追加', 'plus', () => this.composeTipsChildNote(context, selected));
            const circle = trigger.closest('.tips-circle-group');
            if (circle.querySelector('[data-circle-focus]')) {
                button('focus', 'この分岐だけ開く', 'crosshairs', () => {
                    if (!isCurrentBranch(this, context) || !circle.isConnected) return;
                    this.closeTipsMapNodeNotes();
                    setCircleView(this, circle, normalized);
                });
            }
            if (selected) {
                button('edit', '分岐を編集', 'pen', () => this.editTipsChildBranch(context, selected.key));
            } else {
                for (const item of children.values()) {
                    button('open', item.label + '　' + item.notes.length + '件', 'folder-open', () => open(item.key));
                }
            }
            modal.querySelector('.tips-map-node-notes-card').classList.add('with-branches');
        }
        modal.querySelectorAll('[data-tips-node-filter]').forEach(button => {
            button.setAttribute('aria-pressed', String(button.classList.contains('active')));
        });
        if (trigger) {
            modal.addEventListener('keydown', event => {
                if (event.key !== 'Escape' || event.isComposing || (event.target.type === 'search' && event.target.value)) return;
                event.preventDefault();
                event.stopPropagation();
                this.closeTipsMapNodeNotes();
            });
            this._tipsMapListTrigger = trigger;
            const focus = modal.querySelector('.tips-map-node-note-item:not([hidden]) .tips-map-node-note-open')
                || modal.querySelector('[data-child-action="compose"]');
            focus?.focus({ preventScroll: true });
        }
    });

    proto.filterTipsMapNodeNotes = function (value = '') {
        const terms = this.getTipsSearchTerms(value);
        const list = document.querySelector('#tips-map-node-notes .tips-map-node-note-list');
        if (!list) return;
        const activeFilter = document.querySelector('#tips-map-node-notes .tips-map-node-filter button.active')?.dataset?.tipsNodeFilter || 'all';
        const items = list.querySelectorAll('[data-tips-node-id]');
        const highlight = this.getTipsMapSearchTerms(value);
        const notes = new Map(this.getOwnerTips().map(note => [String(note.id), note]));
        let visible = 0;
        items.forEach((button, index) => {
            const haystack = button.getAttribute('data-tips-node-note-search') || '';
            const kind = button.getAttribute('data-tips-node-note-kind') || 'empty';
            const note = notes.get(button.dataset.tipsNodeId);
            const matchesText = matchesTipTerms(note, haystack, terms);
            const matchesFilter = activeFilter === 'all'
                || (activeFilter === 'remaining' && index >= circleCardLimit)
                || (activeFilter === 'body' && (kind === 'body' || kind === 'both'))
                || (activeFilter === 'attachment' && (kind === 'attachment' || kind === 'both'));
            button.hidden = !(matchesText && matchesFilter);
            if (button.hidden) return;
            visible++;
            if (note) {
                button.querySelector('.tips-map-node-note-open b').innerHTML = this.getTipsMapItemHeading(note, highlight);
                button.querySelector('.tips-map-node-note-open p').innerHTML = this.getTipsMapItemBody(note, highlight);
            }
        });
        const ordering = list.closest('#tips-map-node-notes.ordering');
        if (ordering) updateOrderArrows(this, ordering);
        list.classList.toggle('is-empty-filtered', !!items.length && !visible);
        document.getElementById('tips-node-count').textContent = terms.length || activeFilter !== 'all'
            ? visible + '件表示 / 全' + items.length + '件' : visible + '件のTIPS';
        list.scrollTop = 0;
    };

    proto.setTipsMapNodeFilter = function (filter = 'all') {
        const safe = ['all', 'body', 'attachment', 'remaining'].includes(filter) ? filter : 'all';
        document.querySelectorAll('#tips-map-node-notes .tips-map-node-filter [data-tips-node-filter]').forEach(button => {
            button.classList.toggle('active', button.dataset.tipsNodeFilter === safe);
            button.setAttribute('aria-pressed', String(button.dataset.tipsNodeFilter === safe));
        });
        this.filterTipsMapNodeNotes(document.querySelector('#tips-map-node-notes .tips-map-node-search input')?.value || '');
    };

    // Pan by a fraction of the room on each side, including when the photos
    // have different orientations. Never crop the originals or change the card.
    const comparablePhoto = (app, file) => photoFile(app, file) && /^data:image\/[a-z0-9.+-]+[;,]/i.test(file.dataUrl);

    function photoSourceLabel(app, note) {
        const group = [tipOwner(note) || '共通', tipGroup(note), note.branch, tipChild(note)].filter(Boolean).join(' › ');
        const time = tipTime(note.createdAt || note.updatedAt);
        return [time, group, app.getTipsMapExcerpt(note, [], 52)].filter(Boolean).join('　');
    }

    // Capture references only. Validate both cards again before showing their data.
    function comparisonSource(app, note, files) {
        const key = JSON.stringify(draftSource(note));
        const sources = files.map(file => file.dataUrl);
        return {
            note, files, label: photoSourceLabel(app, note),
            current: available => {
                if (!available.includes(note) || key !== JSON.stringify(draftSource(note))) return false;
                const latest = tipFiles(note).filter(file => comparablePhoto(app, file));
                return files.length === latest.length && files.every((file, i) =>
                    latest[i] === file && sources[i] === file.dataUrl);
            }
        };
    }

    function pickComparisonCard(app, left, preview, initialQuery = '', view = null) {
        const scope = lookupOwner(app), data = store.data, department = data.currentDepartmentId, shared = withShared(app);
        const stale = 'カードか写真が変わりました。元のカードを開き直してください。';
        const current = () => preview.isConnected && store.data === data && data.currentDepartmentId === department
            && lookupOwner(app) === scope && withShared(app) === shared && app.getTipsActionNote(left.note.id) === left.note;
        const available = lookupCards(app);
        if (!current() || !left.current(available)) return app.showToast(stale, 'warning');
        const { dialog, box, error } = tipsDialog('tips-compare-picker', '比較するカードを選択');
        box.innerHTML = `<div class="tips-compare-origin"><b>比較元</b><span></span></div>
            <label>写真のある別のカードを検索
                <input type="search" placeholder="本文・グループ・設備名・写真の説明など">
            </label>
            <output role="status"></output><div class="tips-compare-options"></div>
            <button type="button" data-show-more hidden>さらに表示</button>`;
        const reference = view && left.files[view.index];
        box.querySelector('.tips-compare-origin span').textContent = left.label + (reference
            ? '　' + (photoCaption(reference) || app.getTipsAttachmentDisplayName(reference, view.index)) + '　' + view.zoom + '%' : '');
        const input = box.querySelector('input'), list = box.querySelector('.tips-compare-options');
        const more = box.querySelector('[data-show-more]');
        input.value = initialQuery;
        const priority = note => app.normalizeTipsLabel(tipGroup(note)) === app.normalizeTipsLabel(tipGroup(left.note));
        const cards = available.filter(note => note !== left.note && tipFiles(note).some(file => comparablePhoto(app, file)))
            .sort((a, b) => Number(priority(b)) - Number(priority(a)) || app.compareTipsNotes(a, b, 'updatedDesc'));
        let matches, shown;
        const targets = new Map(), index = new Map();
        const append = () => {
            const first = shown;
            const live = new Set(current() ? lookupCards(app) : []);
            for (const note of matches.slice(shown, shown + 20)) {
                const photos = tipFiles(note).filter(file => comparablePhoto(app, file));
                if (!live.has(note) || !photos.length) {
                    list.replaceChildren();
                    more.hidden = true;
                    box.querySelector('output').textContent = '';
                    error.textContent = stale;
                    return;
                }
                const right = comparisonSource(app, note, photos);
                const button = document.createElement('button');
                button.type = 'button';
                button.innerHTML = '<img alt="" loading="lazy"><span><strong></strong><small></small></span><i class="fa-solid fa-chevron-right" aria-hidden="true"></i>';
                const img = button.querySelector('img');
                img.onerror = () => { img.hidden = true; };
                img.src = (photos.find(file => file.tipsCover) || photos[0]).dataUrl;
                button.querySelector('strong').textContent = app.getTipsMapExcerpt(note, app.getTipsSearchTerms(input.value), 70);
                button.querySelector('small').textContent = [tipOwner(note) || '共通', tipGroup(note), note.branch,
                    tipChild(note), tipTime(note.createdAt || note.updatedAt), photos.length + '枚'].filter(Boolean).join('　');
                button.onclick = () => {
                    const live = lookupCards(app);
                    if (!dialog.open || !button.isConnected || !current() || !left.current(live) || !right.current(live)) {
                        error.textContent = stale;
                        return;
                    }
                    dialog.close();
                    compareTipsPhotos(app, left, right, next => pickComparisonCard(app, left, preview, input.value, next), view);
                };
                list.append(button);
                shown++;
            }
            more.hidden = shown >= matches.length;
            if (first) list.children[first]?.focus();
            box.querySelector('output').textContent = !cards.length ? '表示中の社員・共通の範囲に、写真のある別のカードがありません。'
                : !shown ? '条件に合うカードがありません。' : shown + ' / ' + matches.length + '件　同じグループを先に表示';
        };
        const draw = withTipPhotoIndex(() => {
            if (!current()) { dialog.close(); return; }
            const terms = app.getTipsSearchTerms(input.value);
            matches = !terms.length ? cards : cards.filter(note => {
                if (!index.has(note)) index.set(note, app.getTipsSearchText(note, targets, false));
                return matchesTipTerms(note, index.get(note), terms);
            });
            list.replaceChildren();
            shown = 0;
            append();
        }).bind(app);
        more.onclick = withTipPhotoIndex(append).bind(app);
        input.oninput = draw;
        dialog.showModal();
        draw();
        input.focus();
    }

    function compareTipsPhotos(app, left, right = null, chooseAgain = null, view = null) {
        const { dialog, box } = tipsDialog('tips-compare', right ? '別のカードと写真を比較' : '写真を比較');
        box.innerHTML = `<div class="tips-compare-toolbar">
            <button type="button" data-less aria-label="写真を縮小">−</button>
            <input type="range" aria-label="左右の拡大率" min="100" max="400" step="10" value="100">
            <button type="button" data-more aria-label="写真を拡大">＋</button>
            <output aria-live="polite"></output>
            <button type="button" data-reset>全体表示</button>
            <button type="button" data-swap><i class="fa-solid fa-right-left" aria-hidden="true"></i> 左右入替</button>
            ${right ? '<button type="button" data-choose-again>比較先を変更</button>' : ''}
        </div>
        <div class="tips-compare-pair">
            ${['左', '右'].map(side => `<section>
                ${right ? '<strong class="tips-compare-source"><span></span></strong>' : ''}
                <label>${side}の写真<select></select></label>
                <div class="tips-compare-frame" tabindex="0" role="group" aria-label="${side}の写真。拡大中は矢印キーで移動">
                    <img draggable="false" alt=""><span role="status" hidden>写真を読み込めません</span>
                </div>
                <p></p>
            </section>`).join('')}
        </div>
        <p>左右を連動して拡大します。拡大後はドラッグか矢印キーで移動できます。</p>`;
        const range = box.querySelector('input'), less = box.querySelector('[data-less]'), more = box.querySelector('[data-more]');
        const clamp = value => Math.min(1, Math.max(-1, value));
        const sides = [...box.querySelectorAll('section')].map(section => ({
            select: section.querySelector('select'), frame: section.querySelector('.tips-compare-frame'),
            image: section.querySelector('img'), error: section.querySelector('[role=status]'), caption: section.querySelector('p')
        }));
        if (view) range.value = view.zoom;
        let x = view?.x || 0, y = view?.y || 0, drag = null;
        const paint = () => {
            const scale = range.valueAsNumber / 100;
            less.disabled = scale <= 1;
            more.disabled = scale >= 4;
            box.querySelector('output').textContent = range.value + '%';
            if (scale === 1) { x = y = 0; drag = null; }
            for (const side of sides) {
                const { frame, image } = side;
                frame.classList.toggle('magnified', scale > 1);
                const w = image.naturalWidth, h = image.naturalHeight;
                if (!w || !h) continue;
                const ratio = Math.min(frame.clientWidth / w, frame.clientHeight / h) * scale;
                side.dx = Math.max(0, w * ratio - frame.clientWidth) / 2;
                side.dy = Math.max(0, h * ratio - frame.clientHeight) / 2;
                image.style.width = w * ratio + 'px';
                image.style.height = h * ratio + 'px';
                image.style.transform = `translate(-50%,-50%) translate(${x * side.dx}px,${y * side.dy}px)`;
            }
        };
        const zoom = delta => { range.value = String(range.valueAsNumber + delta); paint(); };
        const show = withTipPhotoIndex((side, index, source = side.source) => {
            const { image, caption, select, error } = side;
            if (side.source !== source) {
                side.source = source;
                select.replaceChildren(...source.files.map((item, i) =>
                    new Option((i + 1) + '　' + (photoCaption(item) || app.getTipsAttachmentDisplayName(item, i)), String(i))));
                select.disabled = source.files.length < 2;
                if (right) {
                    const heading = select.closest('section').querySelector('.tips-compare-source span');
                    heading.textContent = heading.title = source.label;
                }
            }
            const file = source.files[index];
            const name = app.getTipsAttachmentDisplayName(file, index);
            select.selectedIndex = index;
            select.title = name;
            image.alt = photoCaption(file) || name;
            caption.textContent = photoCaption(file);
            caption.hidden = !caption.textContent;
            error.hidden = true;
            image.hidden = true;
            image.onload = () => { image.hidden = false; paint(); };
            image.onerror = () => { error.hidden = false; image.hidden = true; };
            image.src = file.dataUrl;
            side.index = index;
        }).bind(app);
        const swap = () => {
            const { source, index } = sides[0];
            show(sides[0], sides[1].index, sides[1].source);
            show(sides[1], index, source);
        };
        range.oninput = paint;
        less.onclick = () => zoom(-20);
        more.onclick = () => zoom(20);
        box.querySelector('[data-swap]').onclick = swap;
        if (right) box.querySelector('[data-choose-again]').onclick = () => {
            const reference = sides.find(side => side.source === left);
            dialog.close();
            chooseAgain({ index: reference.index, swapped: reference === sides[1], zoom: range.value, x, y });
        };
        box.querySelector('[data-reset]').onclick = () => { range.value = '100'; paint(); };
        for (const [i, side] of sides.entries()) {
            const { frame, select } = side;
            select.onchange = () => {
                if (!right && select.selectedIndex === sides[1 - i].index) swap();
                else show(side, select.selectedIndex);
            };
            frame.onpointerdown = event => {
                if (range.valueAsNumber <= 100 || !event.isPrimary || event.button || drag) return;
                frame.setPointerCapture(event.pointerId);
                drag = { id: event.pointerId, x, y, left: event.clientX, top: event.clientY };
            };
            frame.onpointermove = event => {
                if (event.pointerId !== drag?.id) return;
                const dx = side.dx || sides[1-i].dx, dy = side.dy || sides[1-i].dy;
                if (dx) x = clamp(drag.x + (event.clientX - drag.left) / dx);
                if (dy) y = clamp(drag.y + (event.clientY - drag.top) / dy);
                paint();
            };
            frame.onlostpointercapture = () => { drag = null; };
            frame.addEventListener('wheel', event => {
                if (event.ctrlKey || event.metaKey || !event.deltaY) return;
                event.preventDefault();
                zoom(event.deltaY < 0 ? 10 : -10);
            }, { passive: false });
            frame.onkeydown = event => {
                if (event.metaKey || event.ctrlKey || event.altKey) return;
                const direction = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[event.key];
                if (!direction || range.valueAsNumber <= 100) return;
                event.preventDefault();
                x = clamp(x + direction[0] / 5);
                y = clamp(y + direction[1] / 5);
                paint();
            };
            const source = right && i === (view?.swapped ? 0 : 1) ? right : left;
            const index = source === left && view ? view.index : Math.max(0, source.files.findIndex(file => file.tipsCover));
            show(side, right ? index : i, source);
        }
        dialog.showModal();
        paint();
        const observer = new ResizeObserver(paint);
        sides.forEach(side => observer.observe(side.frame));
        dialog.addEventListener('close', () => observer.disconnect(), { once: true });
    }

    proto.openTipsNotePreview = withTipPhotoIndex(function (noteId = '', options = {}) {
        const lookup = this._tipsLookup;
        const note = lookup ? currentLookupNote(this, lookup, noteId) : this.getOwnerTips().find(item => item.id === noteId);
        if (!note) {
            if (lookup) {
                this.closeTipsNotePreview();
                this.showToast('カードが変更されました。元の画面を開き直してください。', 'warning');
            }
            return;
        }
        document.getElementById('tips-compare-picker')?.close();
        document.getElementById('tips-compare')?.close();
        const previous = document.getElementById('tips-note-preview');
        if (!options.refresh) rememberTipsRead(this, note);
        if (!previous) this._tipsPreviewTrigger = options.trigger || document.activeElement;
        else this.stopTipsPreviewSound(previous);
        const attachments = Array.isArray(note.attachments) ? note.attachments : [];
        const hasImagePreview = file => this.getTipsFileType(file) === 'image' && file.dataUrl;
        const photos = attachments.filter(file => comparablePhoto(this, file));
        const contextIds = lookup ? lookup.items.map(item => item.id) : this.getTipsPreviewContextIds(note);
        const currentIndex = contextIds.indexOf(note.id);
        const prevId = currentIndex > 0 ? contextIds[currentIndex - 1] : '';
        const nextId = currentIndex >= 0 && currentIndex < contextIds.length - 1 ? contextIds[currentIndex + 1] : '';
        const longBody = String(note.body || '').length > 180 || String(note.body || '').split(/\r?\n/).length > 5;
        const terms = lookup ? this.getTipsSearchTerms(lookup.query) : this.getTipsMapSearchTerms();
        const expandBody = options.expandBody ?? (!!lookup || longBody && (terms.length > 0
            || !!this._tipsPreviewTrigger?.matches('.tips-read-btn, .tips-circle-node.note')));
        const fontSize = this.getTipsPreviewFontSize();
        previous?.remove();
        (lookup?.reader || document.body).insertAdjacentHTML('beforeend', `
            <div id="tips-note-preview" class="tips-note-preview" role="dialog" aria-modal="true" aria-label="TIPSの内容" tabindex="-1" onclick="app.closeTipsNotePreview(event)">
                <div class="tips-note-preview-card tips-preview-font-${this.escapeHtml(fontSize)}${expandBody ? ' tips-note-preview-card-expanded' : ''}" style="${this.getTipsNoteHierarchyStyle(note)}" onclick="event.stopPropagation()">
                    <header>
                        <div>
                            <b>${this.getTipsOwnerBadge(note, terms)} ${this.highlightTipsText(note.group || 'TIPS', terms)}</b>
                            <span>${[note.branch || '分類なし', tipChild(note)].filter(Boolean).map(name => this.highlightTipsText(name, terms)).join(' / ')} / ${this.escapeHtml(this.formatTipsDateTime(note.updatedAt || note.createdAt))}</span>
                        </div>
                        <button type="button" onclick="app.closeTipsNotePreview()" title="閉じる（Esc）" aria-label="閉じる"><i class="fa-solid fa-xmark"></i></button>
                    </header>
                    <div class="tips-note-preview-nav">
                        <button type="button" ${prevId ? '' : 'disabled'} title="前へ（←）" onclick="app.openTipsNotePreview('${this.escapeTipsAction(prevId)}', { direction: 'first' })"><i class="fa-solid fa-chevron-left"></i> 前へ</button>
                        <span>${currentIndex >= 0 ? `${currentIndex + 1} / ${contextIds.length}` : ''}</span>
                        <div class="tips-note-preview-size" title="文字サイズ">
                            ${['small', 'normal', 'large'].map(size => `
                                <button type="button" class="${fontSize === size ? 'active' : ''}" onclick="app.setTipsPreviewFontSize('${size}')">${size === 'small' ? '小' : size === 'large' ? '大' : '標準'}</button>
                            `).join('')}
                        </div>
                        <button type="button" ${nextId ? '' : 'disabled'} title="次へ（→）" onclick="app.openTipsNotePreview('${this.escapeTipsAction(nextId)}', { direction: 'last' })">次へ <i class="fa-solid fa-chevron-right"></i></button>
                    </div>
                    <div class="tips-preview-scroll" tabindex="0" role="region" aria-label="本文と添付">
                    ${lookup?.fromTodo ? '' : `<div class="tips-preview-tools">
                        ${lookup || this._tipsSelection ? '' : `<button type="button" data-edit-extras onclick="app.editTipsNoteFromPreview('${this.escapeTipsAction(note.id)}', true)"><i class="fa-solid fa-paperclip" aria-hidden="true"></i> 写真・関連先を編集</button>`}
                        ${!lookup && tipRevisions(note).length && !this._tipsSelection ? `<button type="button" data-history onclick="app.openTipsRevisions('${this.escapeTipsAction(note.id)}')"><i class="fa-solid fa-clock-rotate-left"></i> 本文の履歴（${tipRevisions(note).length}）</button>` : ''}
                        ${this._tipsSelection ? '' : '<button type="button" data-tips-todo><i class="fa-solid fa-list-check" aria-hidden="true"></i> ToDoに登録</button><span data-tips-todo-status role="status" hidden></span>'}
                    </div>`}
                    ${taskDetails(this, note, terms)}
                    <div class="tips-link-chips" data-preview-links></div>
                    <div class="tips-note-preview-body ${longBody && !expandBody ? 'collapsed' : ''}" id="tips-note-preview-body">${note.body ? this.renderTipsBodyHtml(note.body, terms) : this.highlightTipsText(this.getTipsMapExcerpt(note, [], 120), terms)}</div>
                    ${longBody ? `<button type="button" class="tips-note-preview-expand" onclick="app.toggleTipsNotePreviewFull()"><i class="fa-solid ${expandBody ? 'fa-down-left-and-up-right-to-center' : 'fa-up-right-and-down-left-from-center'}"></i> ${expandBody ? '折りたたむ' : '全文表示'}</button>` : ''}
                    ${attachments.length ? `
                        ${attachments.some(hasImagePreview) ? `
                            <div class="tips-note-preview-image-panel">
                                <div class="tips-note-preview-image-panel-head">
                                    <b><i class="fa-solid fa-images"></i> 添付画像プレビュー</b>
                                    <span>画像を押すとさらに拡大</span>
                                    ${photos.length >= 2 ? `<button type="button" data-compare-photos><i class="fa-solid fa-images" aria-hidden="true"></i> 写真を比較</button>` : ''}
                                    ${photos.length ? '<button type="button" data-compare-cards><i class="fa-solid fa-columns" aria-hidden="true"></i> 別のカードと比較</button>' : ''}
                                </div>
                                <div class="tips-note-preview-image-grid">
                                    ${attachments.map((file, index) => hasImagePreview(file) ? `
                                        <button type="button" onclick="app.openTipsAttachment('${this.escapeTipsAction(note.id)}', ${index})" title="${this.escapeHtml(this.getTipsAttachmentDisplayName(file, index))}">
                                            <img src="${this.escapeHtml(file.dataUrl)}" alt="${this.escapeHtml(this.getTipsAttachmentDisplayName(file, index))}">
                                            ${captionHtml(this, file, terms)}
                                        <span>${this.highlightTipsText(this.getTipsAttachmentDisplayName(file, index), terms)}</span>
                                        </button>
                                    ` : '').join('')}
                                </div>
                            </div>
                        ` : ''}
                        <div class="tips-note-preview-files">
                            ${attachments.map((file, index) => hasImagePreview(file) ? '' : `
                                <button type="button" onclick="app.openTipsAttachment('${this.escapeTipsAction(note.id)}', ${index})" title="${this.escapeHtml(this.getTipsAttachmentDisplayName(file, index))}">
                                    <i class="fa-solid ${this.getTipsAttachmentIconClass(file)}"></i>
                                    <span>${this.highlightTipsText(this.getTipsAttachmentDisplayName(file, index), terms)}</span>
                                </button>
                            `).join('')}
                        </div>
                    ` : ''}
                    </div>
                    <footer>
                        ${this.getTipsSoundButtonHtml(note, 'tips-sound-action-btn tips-preview-sound-btn')}
                    ${lookup ? '' : this.getTipsFavoriteButton(note)}
                        ${lookup || this._tipsSelection ? '' : this.getTipsOwnerMoveButton(note)}
                        <button type="button" onclick="app.copyTipsNotePreview('${this.escapeTipsAction(note.id)}', 'body', this)"><i class="fa-regular fa-copy"></i> 本文コピー</button>
                        <button type="button" onclick="app.copyTipsNotePreview('${this.escapeTipsAction(note.id)}', 'full', this)"><i class="fa-solid fa-copy"></i> 階層ごとコピー</button>
                        ${lookup && !lookup.target && !lookup.fromTodo ? `<button type="button" data-lookup-edit><i class="fa-solid fa-pen"></i> 編集</button>
                            <button type="button" data-lookup-circle><i class="fa-solid fa-location-crosshairs"></i> サークルで表示</button>` : ''}
                        ${lookup ? `<button type="button" data-lookup-back onclick="app.closeTipsNotePreview()"><i class="fa-solid fa-arrow-left"></i> ${lookup.fromTodo ? 'ToDoへ戻る' : lookup.target ? '元の画面へ戻る' : '検索結果へ戻る'}</button>`
                        : this._tipsSelection ? '' : `<button type="button" onclick="app.editTipsNoteFromPreview('${this.escapeTipsAction(note.id)}')"><i class="fa-solid fa-pen"></i> 編集</button>`}
                    </footer>
                </div>
            </div>
        `);
        const overlay = document.getElementById('tips-note-preview');
        if (photos.length) {
            const source = comparisonSource(this, note, photos);
            const department = store.data.currentDepartmentId;
            for (const button of overlay.querySelectorAll('[data-compare-photos], [data-compare-cards]')) {
                button.onclick = () => {
                    if (!overlay.isConnected || department !== store.data.currentDepartmentId
                        || this.getTipsActionNote(noteId) !== note || !source.current(lookupCards(this))) {
                        return this.showToast('写真が変更されました。カードを開き直してください。', 'warning');
                    }
                    if (button.hasAttribute('data-compare-cards')) pickComparisonCard(this, source, overlay);
                    else compareTipsPhotos(this, source);
                };
            }
        }
        prepareTipsTodo(this, overlay, note);
        if (lookup) {
            overlay.querySelector('[data-preview-links]').remove();
            if (!lookup.target && !lookup.fromTodo) {
                const item = lookup.items[currentIndex];
                this.markUnifiedSearchResultOpened(item.resultKey);
                for (const button of overlay.querySelectorAll('[data-lookup-edit],[data-lookup-circle]')) {
                    button.onclick = () => this.navigateTipsSearchResult(lookup.trigger, item, lookup.query, lookup.period, button.hasAttribute('data-lookup-edit'));
                }
            }
        } else renderTipLinks(this, overlay.querySelector('[data-preview-links]'), note.tipsLinks, null, note);
        overlay.onkeydown = event => {
            if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey
                || document.querySelector('#tips-attachment-viewer, #tips-owner-move[open]')) return;
            if (event.key === 'Tab') {
                const buttons = [...overlay.querySelectorAll('button:not(:disabled)')].filter(el => el.offsetWidth);
                const edge = event.shiftKey ? buttons[0] : buttons.at(-1);
                if (event.target === edge || (event.shiftKey && event.target === overlay)) {
                    event.preventDefault();
                    (event.shiftKey ? buttons.at(-1) : buttons[0])?.focus();
                }
                return;
            }
            if (!['Escape', 'ArrowLeft', 'ArrowRight'].includes(event.key)) return;
            event.preventDefault();
            event.stopPropagation();
            if (event.key === 'Escape') this.closeTipsNotePreview();
            else overlay.querySelector('.tips-note-preview-nav > button:' + (event.key === 'ArrowLeft' ? 'first' : 'last') + '-child')?.click();
        };
        const target = options.direction && overlay.querySelector('.tips-note-preview-nav > button:' + options.direction + '-child:enabled');
        (target || overlay).focus({ preventScroll: true });
        const content = overlay.querySelector('.tips-preview-scroll');
        const match = content.querySelector('.tips-search-hit');
        if (match) {
            // Small screens scroll the whole dialog under a sticky header.
            const viewport = content.scrollHeight > content.clientHeight ? content : content.closest('.tips-note-preview-card');
            const header = viewport === content ? 0 : viewport.querySelector('header').offsetHeight;
            const top = match.getBoundingClientRect().top - viewport.getBoundingClientRect().top;
            if (top > viewport.clientHeight * .75) viewport.scrollTop = top - header - (viewport.clientHeight - header) * .3;
        }
    });

    proto.getTipsPreviewContextIds = function (note = {}) {
        const recent = this._tipsPreviewTrigger?.closest?.('.tips-recent-list');
        if (recent) {
            const known = new Map(this.getOwnerTips().map(item => [String(item.id), item.id]));
            const ids = Array.from(recent.querySelectorAll('[data-recent-id]'), button => known.get(button.dataset.recentId)).filter(Boolean);
            return ids.includes(note.id) ? ids : [note.id];
        }
        if (!this._tipsVisibleIds.has(note.id)) return [note.id];
        // Group, date and attachment sorts have different orders. Follow the actual visible board.
        if (this._tipsPreviewTrigger?.matches('.tips-read-btn')) {
            const ids = Array.from(document.querySelectorAll('#tips-list [data-tips-id]'), el => el.dataset.tipsId);
            return ids.includes(note.id) ? ids : [note.id];
        }
        const notes = this.getTipsVisibleMapNotes();
        const list = document.querySelector('#tips-map-node-notes .tips-map-node-note-list');
        if (list) {
            const ids = new Map(notes.map(item => [String(item.id), item.id]));
            const visible = Array.from(list.querySelectorAll('[data-tips-node-id]:not([hidden])'),
                el => ids.get(el.dataset.tipsNodeId)).filter(id => id != null);
            return visible.includes(note.id) ? visible : [note.id];
        }
        const group = this.normalizeTipsLabel(tipGroup(note)), branch = this.normalizeTipsLabel(tipBranch(note));
        const child = childKey(this, note);
        const sameScope = notes
            .filter(item => sameParent(this, item, group, branch) && childKey(this, item) === child)
            .map(item => item.id);
        return sameScope.length ? sameScope : [note.id];
    };

    proto.getTipsPreviewFontSize = function () {
        const value = localStorage.getItem('tips_preview_font_size') || 'normal';
        return ['small', 'normal', 'large'].includes(value) ? value : 'normal';
    };

    proto.setTipsPreviewFontSize = function (size = 'normal') {
        const safe = ['small', 'normal', 'large'].includes(size) ? size : 'normal';
        localStorage.setItem('tips_preview_font_size', safe);
        const card = document.querySelector('#tips-note-preview .tips-note-preview-card');
        if (!card) return;
        card.classList.remove('tips-preview-font-small', 'tips-preview-font-normal', 'tips-preview-font-large');
        card.classList.add(`tips-preview-font-${safe}`);
        document.querySelectorAll('#tips-note-preview .tips-note-preview-size button').forEach(button => {
            button.classList.toggle('active', button.textContent.trim() === (safe === 'small' ? '小' : safe === 'large' ? '大' : '標準'));
        });
    };

    proto.toggleTipsNotePreviewFull = function () {
        const body = document.getElementById('tips-note-preview-body');
        const button = document.querySelector('.tips-note-preview-expand');
        if (!body || !button) return;
        const collapsed = body.classList.toggle('collapsed');
        body.closest('.tips-note-preview-card')?.classList.toggle('tips-note-preview-card-expanded', !collapsed);
        body.closest('.tips-preview-scroll')?.scrollTo(0, 0);
        button.innerHTML = collapsed
            ? '<i class="fa-solid fa-up-right-and-down-left-from-center"></i> 全文表示'
            : '<i class="fa-solid fa-down-left-and-up-right-to-center"></i> 折りたたむ';
    };

    proto.getTipsCopyText = function (note = {}, mode = 'body') {
        const body = String(note.body || '');
        if (mode === 'body') return body;
        const parts = [note.group, note.branch, tipChild(note)].filter(Boolean).join(' / ');
        return `${parts ? `${parts}\n` : ''}${body}`;
    };

    proto.copyTipsNotePreview = async function (noteId = '', mode = 'body', button = null) {
        const note = this._tipsLookup ? currentLookupNote(this, this._tipsLookup, noteId) : this.getOwnerTips().find(item => item.id === noteId);
        if (!note) return;
        const text = this.getTipsCopyText(note, mode);
        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(text);
            } else {
                const area = document.createElement('textarea');
                area.value = text;
                document.body.appendChild(area);
                area.select();
                document.execCommand('copy');
                area.remove();
            }
            this.showToast?.(mode === 'body' ? '本文をコピーしました' : '階層ごとコピーしました', 'success');
            if (button) {
                const before = button.innerHTML;
                button.classList.add('copied');
                button.innerHTML = '<i class="fa-solid fa-check"></i> コピー済み';
                window.setTimeout(() => {
                    button.classList.remove('copied');
                    button.innerHTML = before;
                }, 1400);
            }
        } catch (error) {
            this.showToast?.('コピーできませんでした', 'error');
        }
    };

    proto.stopTipsPreviewSound = function (panel) {
        if (panel.contains(this._tipsInlineAudio?.button) || panel.contains(this._tipsInlineAudioLoadingButton)) this.stopTipsInlineAudio();
        if (panel.contains(this._tipsSyntheticSpeech?.button)) this.stopTipsSyntheticSpeech();
    };

    proto.closeTipsNotePreview = function (event) {
        if (event && event.target?.id !== 'tips-note-preview') return;
        document.getElementById('tips-compare-picker')?.close();
        document.getElementById('tips-compare')?.close();
        const panel = document.getElementById('tips-note-preview');
        if (!panel && !this._tipsLookup) return;
        if (panel) {
            this.stopTipsPreviewSound(panel);
            panel.remove();
        }
        if (this._tipsLookup) {
            this.closeTipsAttachmentViewer();
            const { reader } = this._tipsLookup;
            this._tipsLookup = null;
            reader.close();
            reader.remove();
        }
        if (this._tipsPreviewTrigger?.dataset?.recentId) {
            const id = this._tipsPreviewTrigger.dataset.recentId;
            renderTipsRecent(this);
            this._tipsPreviewTrigger = [...document.querySelectorAll('#tips-recent-panel [data-recent-id]')]
                .find(button => button.dataset.recentId === id) || document.getElementById('tips-recent-open');
        }
        if (this._tipsPreviewTrigger?.isConnected) this._tipsPreviewTrigger.focus({ preventScroll: true });
        this._tipsPreviewTrigger = null;
    };

    proto.closeTipsMapNodeNotes = function (event) {
        if (event && event.target?.id !== 'tips-map-node-notes') return;
        document.getElementById('tips-branch-move')?.close();
        document.getElementById('tips-last-edit')?.close();
        document.getElementById('tips-child-dialog')?.close();
        document.getElementById('tips-map-node-notes')?.remove();
        if (this._tipsMapListTrigger?.isConnected) this._tipsMapListTrigger.focus({ preventScroll: true });
        this._tipsMapListTrigger = null;
    };

    proto.closeTipsFloatingViews = function () {
        document.querySelectorAll('dialog.tips-tool-dialog[open]').forEach(dialog => dialog.close());
        document.getElementById('tips-recycle')?.close();
        document.getElementById('tips-owner-move')?.close();
        this.closeTipsNotePreview();
        this.closeTipsMapNodeNotes();
        this.closeTipsAttachmentViewer();
    };

    proto.editTipsNoteFromPreview = function (noteId = '', extras = false) {
        const direct = !extras && this._tipsPreviewTrigger?.matches('.tips-circle-node.note')
            && !!String(this.getTipsActionNote(noteId)?.body || '').trim();
        if (!this.editTipsNote(noteId, !direct && !extras, !!direct || extras)) return;
        this._tipsPreviewTrigger = null;
        this.closeTipsFloatingViews();
        if (direct) this.openTipsBodyEditor(noteId, true);
        if (extras) {
            const target = document.querySelector('#tips-photo-layout:not([hidden]) [aria-pressed=true], #tips-photo-layout:not([hidden]) select')
                || document.querySelector('#tips-links [data-add-link]');
            target?.focus({ preventScroll: true });
            target?.scrollIntoView({ block: 'center', inline: 'nearest' });
        }
    };

    proto.renderTipsSelectedFiles = withTipPhotoIndex(function () {
        const box = document.getElementById('tips-selected-files');
        if (!box) return;
        renderFormPhotos(this);
        renderFormLinks(this);
        const local = this._tipsLocalFiles || [];
        const photos = this._tipsPhotoManagerAttachments || [];
        const audio = this._tipsAudioDatabaseAttachments || [];
        const clones = this._tipsClonedAttachments || [];
        const pending = [...local, ...photos, ...audio, ...clones];
        const current = draftPanel()?._tipsDraft;
        const withFiles = !!pending.length || !!this._tipsAttachmentEdits?.length;
        if ((withFiles || current?.entry.files) && (!withFiles || !sameDraftFiles(pendingDraftFiles(current), formDraftFiles(this)))) {
            saveTipsFormDraft(this);
        }
        if (!pending.length) {
            box.replaceChildren();
            return;
        }
        const chip = (file, index, action, kind = '', suffix = '') => {
            const name = this.escapeHtml(this.getTipsAttachmentDisplayName(file, index));
            const size = this.getTipsNoteAttachmentBytes({ attachments: [file] });
            return `<span class="tips-photo-manager-chip ${kind}${size >= this.getTipsLargeAttachmentBytes() ? ' warn' : ''}">
                <i class="fa-solid ${this.getTipsAttachmentIconClass(file)}" aria-hidden="true"></i>
                <b>${name}</b><small>${this.formatTipsFileSize(size)}${suffix}</small>
                <button type="button" onclick="${action}" aria-label="${name} を追加予定から外す" title="追加予定から外す">
                    <i class="fa-solid fa-xmark" aria-hidden="true"></i>
                </button></span>`;
        };
        const bytes = this.getTipsNoteAttachmentBytes({ attachments: pending });
        box.innerHTML = `<b class="tips-file-section-title"><i class="fa-solid fa-plus"></i>追加予定の添付　${pending.length}件（${this.formatTipsFileSize(bytes)}）</b>
            ${this.getTipsAttachmentWarningHtml(pending)}<div class="tips-duplicate-status" role="status"></div>
            ${local.map((f, i) => chip(f, i, `app.removeTipsLocalFile(${i})`, 'tips-local-file')).join('')}
            ${photos.map((f, i) => chip(f, i, `app.removeTipsPhotoManagerAttachment('${this.escapeTipsAction(f.id)}')`)).join('')}
            ${audio.map((f, i) => chip(f, i, `app.removeTipsAudioDatabaseAttachment('${this.escapeTipsAction(f.id)}')`, 'tips-audio-database-chip', '・DB参照')).join('')}
            ${clones.map((f, i) => chip(f, i, `app.removeTipsClonedAttachment('${this.escapeTipsAction(f._cloneId)}')`, 'tips-cloned-attachment-chip', '・複製')).join('')}`;
        checkPendingDuplicates(this, pending, box.querySelector('.tips-duplicate-status'));
    });

    proto.removeTipsLocalFile = function (index) {
        if (this._tipsSaveInProgress || !this._tipsLocalFiles?.[index]) return;
        this._tipsLocalFiles.splice(index, 1);
        this.renderTipsSelectedFiles();
        this.renderTipsBodyEditorImagePreview();
        const buttons = document.querySelectorAll('#tips-selected-files .tips-local-file button');
        (buttons[index] || buttons[index - 1] || document.getElementById('tips-file-input'))?.focus({ preventScroll: true });
    };

    proto.removeTipsClonedAttachment = function (id = '') {
        if (!Array.isArray(this._tipsClonedAttachments)) return;
        this._tipsClonedAttachments = this._tipsClonedAttachments.filter(item => item._cloneId !== id);
        this.renderTipsSelectedFiles();
    };

    // Keep the saved files in place while the form is being edited. Patches
    // refer to the original slot, including after a failed atomic save.
    const photoFile = (app, file) => !!file && app.getTipsFileType(file) === 'image';
    const hasPhoto = (app, files) => !!files?.some(file => photoFile(app, file));
    const tipFiles = note => Array.isArray(note?.attachments) ? note.attachments : [];
    const hasAttachment = files => !!files?.some(file => file?.dataUrl || file?.mediaKey || file?.photoManagerId);
    const missingTipContent = '本文を入力するか、写真やファイルを添付してください。';
    const sameAttachment = (a, b) => a === b || (!!a && !!b && JSON.stringify(a) === JSON.stringify(b));
    const editsMatch = (note, edits) => edits.every(edit =>
        Number.isInteger(edit.index) && edit.index >= 0 && edit.before && sameAttachment(tipFiles(note)[edit.index], edit.before));
    function editedAttachments(note, edits = []) {
        const files = tipFiles(note).slice();
        for (const edit of edits) files[edit.index] = edit.after;
        return files.filter(Boolean);
    }

    // A replacement inherits the selected slot even if its file name or size changes.
    function changePhotoEdits(app, note, edits) {
        const layout = app._tipsPhotoLayout;
        const plan = layout?.plan && packPhotoPlan(app, formPhotoFiles(app, note), layout.plan);
        app._tipsAttachmentEdits = edits;
        if (!plan) return;
        const files = formPhotoFiles(app, note);
        const sizes = photoRows(app, files).source.map(row => Number(row.file.size) || 0);
        if (plan.sizes.length === sizes.length) {
            // Order and cover follow the slot. An explanation belongs to the
            // particular photograph, including when a replacement is undone.
            const next = unpackPhotoPlan(app, files, { ...plan, sizes });
            if (next) layout.plan = { ...next, captions: layout.plan.captions };
        }
    }

    function stageAttachment(app, note, index, replacement) {
        const original = tipFiles(note)[index];
        const edits = app._tipsAttachmentEdits || [];
        if (!original || app._editingTipsId !== note.id || !app.matchesTipsEditSource(note) || !editsMatch(note, edits)) {
            app.showToast('元の添付が変わりました。カードを開き直してください。', 'warning');
            return false;
        }
        if (replacement && photoFile(app, replacement) && original.tipsCover === true) replacement.tipsCover = true;
        const next = edits.filter(edit => edit.index !== index);
        next.push({ index, before: { ...original }, after: replacement });
        changePhotoEdits(app, note, next);
        saveTipsFormDraft(app);
        app.renderTipsExistingFiles(note);
        app.renderTipsBodyEditorImagePreview();
        return true;
    }

    proto.undoTipsFileEdit = function (index) {
        if (this._tipsSaveInProgress || this._tipsDeleteInProgress) return;
        changePhotoEdits(this, this.getTipsActionNote(this._editingTipsId), (this._tipsAttachmentEdits || []).filter(edit => edit.index !== index));
        saveTipsFormDraft(this);
        this.renderTipsExistingFiles();
        this.renderTipsBodyEditorImagePreview();
        document.querySelectorAll('#tips-existing-files .tips-existing-file-row')[index]
            ?.querySelector('.tips-existing-file-open')?.focus({ preventScroll: true });
    };

    proto.renderTipsExistingFiles = withTipPhotoIndex(function (note = null) {
        const box = document.getElementById('tips-existing-files');
        if (!box) return;
        const editingNote = note || (this._editingTipsId ? this.ensureTipsState().find(item => item.id === this._editingTipsId) : null);
        renderFormPhotos(this);
        const attachments = tipFiles(editingNote);
        const edits = editingNote && editingNote.id === this._editingTipsId ? this._tipsAttachmentEdits || [] : [];
        box.hidden = !editingNote;
        if (!editingNote) {
            box.innerHTML = '';
            return;
        }
        box.innerHTML = `
            <b class="tips-file-section-title"><i class="fa-solid fa-paperclip"></i> 登録済み添付</b>
            ${edits.length ? '<span class="tips-pending-label" role="status">「更新」で添付の変更を確定します。編集取消で元に戻ります。</span>' : ''}
            ${attachments.length ? attachments.map((file, index) => {
                const edit = edits.find(item => item.index === index);
                if (edit) {
                    const next = edit.after;
                    return `<div class="tips-existing-file-row tips-pending-file">
                        <div><strong>${next ? '差し替え予定' : '削除予定'}</strong>
                        ${this.escapeHtml(this.getTipsAttachmentDisplayName(file, index))}
                        ${next ? ' → ' + this.escapeHtml(this.getTipsAttachmentDisplayName(next, index)) : ''}</div>
                        <button type="button" onclick="app.undoTipsFileEdit(${index})">元に戻す</button>
                    </div>`;
                }
                return `
                <div class="tips-existing-file-row">
                    <button type="button" class="tips-existing-file-open" onclick="app.openTipsAttachment('${this.escapeTipsAction(editingNote.id)}', ${index})" title="${this.escapeHtml(this.getTipsAttachmentDisplayName(file, index))}">
                        <i class="fa-solid ${this.getTipsAttachmentIconClass(file)}"></i>
                        <span>${this.escapeHtml(this.getTipsAttachmentDisplayName(file, index))}</span>
                        <small>${this.escapeHtml(this.formatTipsFileSize(file.size || 0))}</small>
                    </button>
                    <button type="button" class="tips-existing-file-replace" onclick="app.replaceTipsAttachment('${this.escapeTipsAction(editingNote.id)}', ${index})" title="この添付を差し替え">
                        <i class="fa-solid fa-arrow-right-arrow-left"></i>
                    </button>
                    <button type="button" class="tips-existing-file-delete" onclick="app.deleteTipsAttachment('${this.escapeTipsAction(editingNote.id)}', ${index})" title="この添付を削除">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
            `; }).join('') : '<span class="tips-existing-file-empty">登録済み添付はありません</span>'}
            ${attachments.length ? this.getTipsAttachmentTotalWarningHtml(attachments) : ''}
        `;
    });

    proto.getTipsLargeAttachmentBytes = function () {
        return 5 * 1024 * 1024;
    };

    proto.getTipsTotalAttachmentWarnBytes = function () {
        return 20 * 1024 * 1024;
    };

    proto.getTipsAttachmentWarningHtml = function (files = []) {
        const total = files.reduce((sum, file) => sum + (Number(file.size) || 0), 0);
        const large = files.filter(file => (Number(file.size) || 0) >= this.getTipsLargeAttachmentBytes());
        if (!large.length && total < this.getTipsTotalAttachmentWarnBytes()) return '';
        const messages = [];
        if (large.length) messages.push(`5MB以上の添付が${large.length}件あります`);
        if (total >= this.getTipsTotalAttachmentWarnBytes()) messages.push(`追加分の合計が${this.formatTipsFileSize(total)}あります`);
        return `<div class="tips-file-warning"><i class="fa-solid fa-triangle-exclamation"></i><span>${this.escapeHtml(messages.join(' / '))}</span></div>`;
    };

    // A newly selected File has no data URL yet. Compare its bytes with
    // existing attachments of the same size, not its name or MIME label.
    const pendingPayloads = new WeakMap();
    function attachmentPayload(file) {
        const url = file?.dataUrl;
        if (typeof url !== 'string' || !url) return;
        const comma = url.indexOf(',');
        if (comma < 0) return;
        const payload = url.slice(comma + 1);
        if (/;base64$/i.test(url.slice(0, comma))) return payload;
        // Older text attachments may be stored as percent-encoded data URLs.
        if (!/^data:/i.test(url)) return;
        try {
            const bytes = new TextEncoder().encode(decodeURIComponent(payload));
            let binary = '';
            for (let at = 0; at < bytes.length; at += 8192) binary += String.fromCharCode(...bytes.subarray(at, at + 8192));
            return btoa(binary);
        } catch { return; }
    }
    function readPendingPayload(file) {
        if (!pendingPayloads.has(file)) {
            const result = new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onerror = reader.onabort = () => reject(reader.error);
                reader.onload = () => resolve(attachmentPayload({ dataUrl: reader.result }));
                reader.readAsDataURL(file);
            });
            pendingPayloads.set(file, result);
            result.catch(() => pendingPayloads.delete(file));
        }
        return pendingPayloads.get(file);
    }

    function checkPendingDuplicates(app, files, host) {
        const visible = app.getOwnerTips().flatMap(note => note.id === app._editingTipsId
            ? editedAttachments(note, app._tipsAttachmentEdits || []) : tipFiles(note));
        const sizeOf = file => file instanceof Blob ? file.size
            : file?.dataUrl ? app.estimateTipsDataUrlBytes(file.dataUrl) : null;
        const sizes = new Map(), sources = new Set();
        for (const file of files) {
            const size = sizeOf(file), origin = attachmentOrigin(file);
            if (size != null) sizes.set(size, (sizes.get(size) || 0) + 1);
            if (origin) sources.add(origin);
        }
        // Skip unrelated files before reading or comparing potentially large data URLs.
        const candidates = visible.filter(file => {
            const size = sizes.size ? sizeOf(file) : null;
            if (sizes.has(size)) {
                sizes.set(size, sizes.get(size) + 1);
                return true;
            }
            return sources.has(attachmentOrigin(file));
        });
        const local = files.filter(file => file instanceof Blob && sizes.get(file.size) > 1);
        const update = payloads => {
            if (!host.isConnected) return;
            const known = new Set();
            const add = file => {
                const keys = attachmentKeys(file, payloads);
                const duplicate = keys.some(key => known.has(key));
                keys.forEach(key => known.add(key));
                return duplicate;
            };
            candidates.forEach(add);
            const count = files.filter(add).length;
            host.innerHTML = count ? `<div class="tips-file-warning duplicate"><i class="fa-solid fa-copy"></i><span>同じ添付がすでにあります（${count}件）</span></div>` : '';
        };
        if (!local.length) return update(new Map());
        host.textContent = '添付の重複を確認中…';
        Promise.all(local.map(async file => [file, await readPendingPayload(file)]))
            .then(pairs => update(new Map(pairs))).catch(() => {
                if (host.isConnected) host.textContent = '重複を確認できませんでした。追加予定の添付をご確認ください。';
            });
    }

    proto.getTipsAttachmentTotalWarningHtml = function (attachments = []) {
        const total = attachments.reduce((sum, file) => sum + (Number(file.size) || 0), 0);
        if (total < this.getTipsTotalAttachmentWarnBytes()) return '';
        return `<div class="tips-file-warning"><i class="fa-solid fa-database"></i><span>このTIPSの添付合計: ${this.escapeHtml(this.formatTipsFileSize(total))}</span></div>`;
    };

    proto.formatTipsFileSize = function (bytes = 0) {
        const size = Number(bytes) || 0;
        if (size >= 1024 * 1024) return `${(size / 1024 / 1024).toFixed(1)}MB`;
        if (size >= 1024) return `${Math.round(size / 1024)}KB`;
        return `${size}B`;
    };

    proto.getTipsDataUrlMimeType = function (dataUrl = '') {
        return String(dataUrl || '').match(/^data:([^;,]+)/i)?.[1] || 'image/jpeg';
    };

    proto.estimateTipsDataUrlBytes = function (dataUrl = '') {
        const value = String(dataUrl || '');
        const payload = value.slice(value.indexOf(',') + 1);
        if (!payload) return 0;
        if (/;base64,/i.test(value)) return Math.max(0, Math.floor(payload.length * 3 / 4) - (payload.endsWith('==') ? 2 : payload.endsWith('=') ? 1 : 0));
        try {
            return new Blob([decodeURIComponent(payload)]).size;
        } catch {
            return payload.length;
        }
    };

    proto.getTipsImageAttachmentExtension = function (dataUrl = '') {
        const type = this.getTipsDataUrlMimeType(dataUrl).toLowerCase();
        if (type.includes('png')) return 'png';
        if (type.includes('webp')) return 'webp';
        if (type.includes('gif')) return 'gif';
        if (type.includes('svg')) return 'svg';
        return 'jpg';
    };

    proto.createTipsPhotoManagerAttachment = function (item = {}, index = 0) {
        const src = item.src || '';
        const nameBase = this.getPhotoManagerName?.(item) || item.defaultName || item.title || item.displayName || item.name || '写真管理画像';
        const cleanName = String(nameBase).replace(/[\\/:*?"<>|]/g, '_').replace(/\s+/g, '_').slice(0, 80) || '写真管理画像';
        const extension = this.getTipsImageAttachmentExtension(src);
        return {
            id: `tips_photo_${Date.now()}_${index}_${Math.random().toString(36).slice(2, 8)}`,
            name: `${cleanName}.${extension}`,
            displayName: `${nameBase}.${extension}`,
            type: this.getTipsDataUrlMimeType(src),
            size: this.estimateTipsDataUrlBytes(src),
            dataUrl: src,
            source: 'photoManager',
            photoManagerId: item.id || ''
        };
    };

    proto.openTipsPhotoManagerPicker = function () {
        const input = document.getElementById('tips-photo-manager-input');
        if (!input) return this.showToast('写真管理の選択欄が見つかりません', 'error');
        if (typeof this.openImageSourceChoice !== 'function') {
            return this.showToast('写真管理から選択できません', 'warning');
        }
        input.multiple = true;
        this.openImageSourceChoice(input);
    };

    proto.addTipsPhotoManagerAttachments = function (items = []) {
        const selected = (items || []).filter(item => item?.src);
        if (!selected.length) return;
        if (!Array.isArray(this._tipsPhotoManagerAttachments)) this._tipsPhotoManagerAttachments = [];
        const existingKeys = new Set(this._tipsPhotoManagerAttachments.map(item => item.photoManagerId || item.dataUrl));
        const added = [];
        selected.forEach((item, index) => {
            const key = item.id || item.src;
            if (existingKeys.has(key)) return;
            const attachment = this.createTipsPhotoManagerAttachment(item, index);
            this._tipsPhotoManagerAttachments.push(attachment);
            existingKeys.add(key);
            added.push(attachment);
        });
        this.renderTipsSelectedFiles();
        this.showToast(added.length ? `写真管理画像を${added.length}件追加しました` : '選択済みの写真管理画像です', added.length ? 'success' : 'info');
    };

    proto.removeTipsPhotoManagerAttachment = function (id = '') {
        if (!Array.isArray(this._tipsPhotoManagerAttachments)) return;
        this._tipsPhotoManagerAttachments = this._tipsPhotoManagerAttachments.filter(item => item.id !== id);
        this.renderTipsSelectedFiles();
    };

    proto.getTipsPrimaryAudioIndex = function (note = {}) {
        return (Array.isArray(note.attachments) ? note.attachments : [])
            .findIndex(file => this.getTipsFileType(file) === 'audio' && (file.dataUrl || file.mediaKey));
    };

    proto.getTipsSoundButtonHtml = function (note = {}, className = 'tips-sound-action-btn') {
        const audioIndex = this.getTipsPrimaryAudioIndex(note);
        const label = String(note.body || '').trim().slice(0, 24) || 'このTIPS';
        return audioIndex >= 0
            ? `<button type="button" class="${this.escapeHtml(className)}" onclick="event.stopPropagation(); app.toggleTipsInlineAudio(this, '${this.escapeTipsAction(note.id)}', ${audioIndex})" title="添付音声を再生" aria-label="${this.escapeHtml(label)}の添付音声を再生"><i class="fa-solid fa-microphone"></i></button>`
            : `<button type="button" class="${this.escapeHtml(`${className} tips-synthetic-speech-btn`)}" onclick="event.stopPropagation(); app.toggleTipsSyntheticSpeech(this, '${this.escapeTipsAction(note.id)}')" title="本文を合成音声で読み上げ" aria-label="${this.escapeHtml(label)}を合成音声で読み上げ"><i class="fa-solid fa-music"></i></button>`;
    };

    proto.toggleTipsBodyEditorSound = function (button, noteId = '', audioIndex = -1) {
        if (Number(audioIndex) >= 0) {
            this.toggleTipsInlineAudio(button, noteId, Number(audioIndex));
            return;
        }
        const editorText = document.getElementById('tips-body-editor-textarea')?.value || '';
        this.toggleTipsSyntheticSpeech(button, noteId, editorText);
    };

    proto.copyTipsBodyEditorText = async function (button = null) {
        const text = document.getElementById('tips-body-editor-textarea')?.value || '';
        if (!text) {
            this.showToast?.('コピーする本文がありません', 'warning');
            return;
        }
        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(text);
            } else {
                const area = document.createElement('textarea');
                area.value = text;
                area.style.position = 'fixed';
                area.style.opacity = '0';
                document.body.appendChild(area);
                area.select();
                document.execCommand('copy');
                area.remove();
            }
            this.showToast?.('本文をコピーしました', 'success');
            if (button) {
                const before = button.innerHTML;
                button.classList.add('copied');
                button.innerHTML = '<i class="fa-solid fa-check"></i> コピー済み';
                window.setTimeout(() => {
                    button.classList.remove('copied');
                    button.innerHTML = before;
                }, 1400);
            }
        } catch (error) {
            this.showToast?.('本文をコピーできませんでした', 'error');
        }
    };

    proto.setTipsSoundProgress = function (button, ratio = 0) {
        if (!button) return;
        const percent = Math.max(0, Math.min(100, Number(ratio) * 100));
        button.style.setProperty('--tips-sound-progress', `${percent}%`);
        button.setAttribute('aria-valuenow', String(Math.round(percent)));
    };

    proto.resetTipsSyntheticSpeechButton = function (state = this._tipsSyntheticSpeech) {
        if (!state?.button) return;
        clearInterval(state.progressTimer);
        state.button.classList.remove('playing');
        state.button.title = '本文を合成音声で読み上げ';
        state.button.setAttribute('aria-label', state.originalAriaLabel || '本文を合成音声で読み上げ');
        state.button.removeAttribute('aria-valuenow');
        state.button.removeAttribute('role');
        this.setTipsSoundProgress(state.button, 0);
        const icon = state.button.querySelector('i');
        icon?.classList.remove('fa-stop');
        icon?.classList.add('fa-music');
    };

    proto.stopTipsSyntheticSpeech = function () {
        const state = this._tipsSyntheticSpeech;
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        clearInterval(state?.progressTimer);
        this.resetTipsSyntheticSpeechButton(state);
        this._tipsSyntheticSpeech = null;
    };

    proto.toggleTipsSyntheticSpeech = function (button, noteId = '', overrideText = '') {
        const current = this._tipsSyntheticSpeech;
        if (current?.noteId === noteId) {
            this.stopTipsSyntheticSpeech();
            return;
        }
        this.stopTipsInlineAudio();
        this.stopTipsSyntheticSpeech();
        if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
            this.showToast('このブラウザーでは合成音声を利用できません', 'error');
            return;
        }
        const note = this.getOwnerTips().find(item => item.id === noteId);
        const text = String(overrideText || note?.body || '').replace(/\s+/g, ' ').trim();
        if (!text) return this.showToast('読み上げる本文がありません', 'warning');
        const settings = this.getShiftPhotoCompareSpeechSettings?.()
            || { voiceURI: '', rate: 1, pitch: 1, intonation: 1, volume: 1 };
        const voices = window.speechSynthesis.getVoices?.() || [];
        const voice = voices.find(item => item.voiceURI === settings.voiceURI)
            || voices.find(item => String(item.lang || '').toLowerCase().startsWith('ja'))
            || voices.find(item => item.default)
            || voices[0];
        const segments = this.getShiftPhotoCompareSpeechSegments?.(text) || [text];
        const rate = Math.max(0.5, Math.min(2, Number(settings.rate) || 1));
        const originalAriaLabel = button?.getAttribute('aria-label') || '本文を合成音声で読み上げ';
        const state = {
            button, noteId, originalAriaLabel, remaining: segments.length, utterances: [],
            startedAt: performance.now(), estimatedDuration: Math.max(2, text.length / (5.2 * rate)), progressTimer: null
        };
        this._tipsSyntheticSpeech = state;
        if (button) {
            button.classList.add('playing');
            button.title = '読み上げを停止';
            button.setAttribute('aria-label', originalAriaLabel.replace('読み上げ', '停止'));
            button.setAttribute('role', 'progressbar');
            const icon = button.querySelector('i');
            icon?.classList.remove('fa-music');
            icon?.classList.add('fa-stop');
            this.setTipsSoundProgress(button, 0);
        }
        state.progressTimer = setInterval(() => {
            const elapsed = (performance.now() - state.startedAt) / 1000;
            this.setTipsSoundProgress(button, Math.min(0.95, elapsed / state.estimatedDuration));
        }, 120);
        const finishSegment = () => {
            if (this._tipsSyntheticSpeech !== state) return;
            state.remaining = Math.max(0, state.remaining - 1);
            const completedRatio = (segments.length - state.remaining) / Math.max(segments.length, 1);
            this.setTipsSoundProgress(button, completedRatio);
            if (state.remaining > 0) return;
            clearInterval(state.progressTimer);
            this.setTipsSoundProgress(button, 1);
            this.resetTipsSyntheticSpeechButton(state);
            this._tipsSyntheticSpeech = null;
        };
        segments.forEach(segment => {
            const utterance = new SpeechSynthesisUtterance(segment);
            utterance.lang = voice?.lang || 'ja-JP';
            if (voice) utterance.voice = voice;
            utterance.rate = rate;
            utterance.pitch = this.getShiftPhotoCompareSpeechSegmentPitch?.(segment, settings.pitch, settings.intonation)
                || Math.max(0.5, Math.min(2, Number(settings.pitch) || 1));
            utterance.volume = Number.isFinite(Number(settings.volume)) ? Math.max(0, Math.min(1, Number(settings.volume))) : 1;
            utterance.onend = finishSegment;
            utterance.onerror = finishSegment;
            state.utterances.push(utterance);
            window.speechSynthesis.speak(utterance);
        });
    };

    proto.resolveTipsAttachmentSource = async function (file = {}) {
        if (file.dataUrl) return { source: file.dataUrl, objectUrl: '' };
        if (!file.mediaKey) return { source: '', objectUrl: '' };
        const blob = await store.loadMediaBlob(file.mediaKey).catch(() => null);
        if (!blob) return { source: '', objectUrl: '' };
        const objectUrl = URL.createObjectURL(blob);
        return { source: objectUrl, objectUrl };
    };

    proto.resolveTipsAudioDuration = function (audio, fallbackDuration = 0, source = '') {
        const fallback = Number(fallbackDuration);
        if (Number.isFinite(fallback) && fallback > 0) return Promise.resolve(fallback);
        return new Promise(resolve => {
            let settled = false;
            let timer = 0;
            let audioContext = null;
            const cleanup = () => {
                clearTimeout(timer);
                audio.removeEventListener('loadedmetadata', inspect);
                audio.removeEventListener('durationchange', inspect);
                audioContext?.close?.().catch?.(() => {});
            };
            const finish = duration => {
                if (settled) return;
                settled = true;
                cleanup();
                const value = Number(duration);
                resolve(Number.isFinite(value) && value > 0 ? value : 0);
            };
            const inspect = () => {
                const duration = Number(audio.duration);
                if (Number.isFinite(duration) && duration > 0) finish(duration);
            };
            audio.addEventListener('loadedmetadata', inspect);
            audio.addEventListener('durationchange', inspect);
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (source && AudioContextClass) {
                fetch(source)
                    .then(response => response.arrayBuffer())
                    .then(buffer => {
                        if (settled) return null;
                        audioContext = new AudioContextClass();
                        return audioContext.decodeAudioData(buffer.slice(0));
                    })
                    .then(decoded => { if (decoded) finish(decoded.duration); })
                    .catch(() => {});
            }
            timer = setTimeout(() => finish(0), 5000);
            inspect();
        });
    };
    proto.resetTipsInlineAudioButton = function (button, originalAriaLabel = '') {
        if (!button) return;
        button.classList.remove('playing', 'loading', 'indeterminate');
        button.title = '添付音声を再生';
        button.setAttribute('aria-label', originalAriaLabel || '添付音声を再生');
        button.removeAttribute('aria-valuenow');
        button.removeAttribute('role');
        this.setTipsSoundProgress(button, 0);
        const icon = button.querySelector('i');
        icon?.classList.remove('fa-stop', 'fa-spinner', 'fa-spin');
        icon?.classList.add('fa-microphone');
    };

    proto.stopTipsInlineAudio = function () {
        this._tipsInlineAudioLoadToken = (Number(this._tipsInlineAudioLoadToken) || 0) + 1;
        if (this._tipsInlineAudioLoadingButton) {
            this.resetTipsInlineAudioButton(this._tipsInlineAudioLoadingButton, this._tipsInlineAudioLoadingAriaLabel || '');
            this._tipsInlineAudioLoadingButton = null;
            this._tipsInlineAudioLoadingAriaLabel = '';
        }
        const state = this._tipsInlineAudio;
        if (!state) return;
        try {
            state.audio.pause();
            state.audio.currentTime = 0;
        } catch (_) {}
        this.resetTipsInlineAudioButton(state.button, state.originalAriaLabel);
        if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
        this._tipsInlineAudio = null;
    };

    proto.toggleTipsInlineAudio = async function (button, noteId = '', attachmentIndex = 0) {
        this.stopTipsSyntheticSpeech();
        const current = this._tipsInlineAudio;
        if (current?.noteId === noteId && current?.attachmentIndex === Number(attachmentIndex) && !current.audio.paused) {
            this.stopTipsInlineAudio();
            return;
        }
        this.stopTipsInlineAudio();
        const note = this.getOwnerTips().find(item => item.id === noteId);
        const file = Array.isArray(note?.attachments) ? note.attachments[Number(attachmentIndex)] : null;
        if (!file || this.getTipsFileType(file) !== 'audio') {
            this.showToast('音声ファイルを再生できませんでした', 'error');
            return;
        }
        const originalAriaLabel = button?.getAttribute('aria-label') || '添付音声を再生';
        const loadToken = (Number(this._tipsInlineAudioLoadToken) || 0) + 1;
        this._tipsInlineAudioLoadToken = loadToken;
        this._tipsInlineAudioLoadingButton = button;
        this._tipsInlineAudioLoadingAriaLabel = originalAriaLabel;
        button?.classList.add('loading');
        const loadingIcon = button?.querySelector('i');
        loadingIcon?.classList.remove('fa-microphone');
        loadingIcon?.classList.add('fa-spinner', 'fa-spin');
        const resolved = await this.resolveTipsAttachmentSource(file);
        if (this._tipsInlineAudioLoadToken !== loadToken) {
            if (resolved.objectUrl) URL.revokeObjectURL(resolved.objectUrl);
            return;
        }
        this._tipsInlineAudioLoadingButton = null;
        this._tipsInlineAudioLoadingAriaLabel = '';
        if (!resolved.source) {
            this.resetTipsInlineAudioButton(button, originalAriaLabel);
            this.showToast('音声DBの音声データを読み込めませんでした', 'error');
            return;
        }
        const audio = new Audio(resolved.source);
        audio.preload = 'auto';
        const storedDuration = Number(file.duration);
        const state = { audio, button, noteId, attachmentIndex: Number(attachmentIndex), originalAriaLabel, objectUrl: resolved.objectUrl, duration: Number.isFinite(storedDuration) && storedDuration > 0 ? storedDuration : 0 };
        this._tipsInlineAudio = state;
        if (button) {
            button.classList.remove('loading');
            button.classList.add('playing');
            button.classList.toggle('indeterminate', !state.duration);
            button.title = '音声を停止';
            button.setAttribute('aria-label', originalAriaLabel.replace('再生', '停止'));
            button.setAttribute('role', 'progressbar');
            const icon = button.querySelector('i');
            icon?.classList.remove('fa-microphone', 'fa-spinner', 'fa-spin');
            icon?.classList.add('fa-stop');
        }
        this.resolveTipsAudioDuration(audio, state.duration, resolved.source).then(duration => {
            if (this._tipsInlineAudio !== state) return;
            state.duration = duration;
            button?.classList.toggle('indeterminate', !duration);
            if (duration) this.setTipsSoundProgress(button, audio.currentTime / duration);
        });
        const finish = () => {
            if (this._tipsInlineAudio?.audio === audio) this.stopTipsInlineAudio();
        };
        audio.ontimeupdate = () => {
            const nativeDuration = Number(audio.duration);
            const duration = Number.isFinite(nativeDuration) && nativeDuration > 0 ? nativeDuration : state.duration;
            if (Number.isFinite(duration) && duration > 0) {
                state.duration = duration;
                button?.classList.remove('indeterminate');
                this.setTipsSoundProgress(button, audio.currentTime / duration);
            }
        };
        audio.onended = finish;
        audio.onerror = () => {
            finish();
            this.showToast('音声ファイルを再生できませんでした', 'error');
        };
        const result = audio.play();
        if (result?.catch) result.catch(() => {
            finish();
            this.showToast('音声を再生できませんでした。ブラウザーの音声許可を確認してください', 'error');
        });
    };
    proto.openTipsAttachment = async function (noteId, attachmentIndex = 0) {
        const note = this.getTipsActionNote(noteId);
        const attachments = Array.isArray(note?.attachments) ? note.attachments : [];
        const safeIndex = Math.max(0, Math.min(Number(attachmentIndex) || 0, attachments.length - 1));
        const file = attachments[safeIndex];
        if (!file) return;
        const preview = document.getElementById('tips-note-preview');
        const request = this._tipsViewerRequest = {};
        if (!preview && !this._tipsSelection) this.markTipsNoteViewed(noteId);
        const resolved = await this.resolveTipsAttachmentSource(file);
        if (request !== this._tipsViewerRequest || preview !== document.getElementById('tips-note-preview')
            || this.getTipsActionNote(noteId) !== note || note.attachments?.[safeIndex] !== file) {
            if (resolved.objectUrl) URL.revokeObjectURL(resolved.objectUrl);
            return;
        }
        if (!resolved.source) {
            this.showToast(file.mediaKey ? '音声DBの音声データを読み込めませんでした' : '添付ファイルを開けませんでした', 'error');
            return;
        }
        const sourceUrl = resolved.source;
        this.closeTipsAttachmentViewer();
        this._tipsViewerTrigger = document.activeElement;
        this._tipsAttachmentObjectUrl = resolved.objectUrl || '';
        const type = String(file.type || '');
        const name = this.getTipsAttachmentDisplayName(file, safeIndex) || 'attachment';
        const lowerName = name.toLowerCase();
        const attachmentType = this.getTipsFileType(file);
        const isSpreadsheet = /\.(xlsx|xls|xlsm|xlsb|ods)$/i.test(lowerName);
        const isCsv = /\.csv$/i.test(lowerName) || type.includes('csv');
        let csv;
        let previewHtml = `
            <div class="tips-attachment-preview-empty">
                <i class="fa-solid ${this.getTipsAttachmentIconClass(file)}"></i>
                <b>${this.escapeHtml(name)}</b>
                <span>${this.escapeHtml(type || 'file')} / ${this.escapeHtml(this.formatTipsFileSize(file.size || 0))}</span>
            </div>
        `;

        if (attachmentType === 'image') {
            previewHtml = `<img class="tips-attachment-zoom-target tips-attachment-preview-image" src="${this.escapeHtml(sourceUrl)}" alt="${this.escapeHtml(name)}">`;
        } else if (attachmentType === 'audio') {
            previewHtml = `
                <div class="tips-attachment-audio">
                    <i class="fa-solid fa-file-audio"></i>
                    <b>${this.escapeHtml(name)}</b>
                    <span>${this.escapeHtml(this.formatTipsFileSize(file.size || 0))}</span>
                    <audio controls preload="metadata" src="${this.escapeHtml(sourceUrl)}">このブラウザでは音声を再生できません。</audio>
                </div>
            `;
        } else if (attachmentType === 'video') {
            previewHtml = `<video class="tips-attachment-zoom-target tips-attachment-preview-video" controls preload="metadata" playsinline src="${this.escapeHtml(sourceUrl)}">このブラウザーでは動画を再生できません。</video>`;
        } else if (attachmentType === 'pdf') {
            previewHtml = `<iframe class="tips-attachment-zoom-target tips-attachment-preview-frame" src="${this.escapeHtml(sourceUrl)}" title="${this.escapeHtml(name)}"></iframe>`;
        } else if (isSpreadsheet) {
            previewHtml = `
                <div class="tips-attachment-preview-empty">
                    <i class="fa-solid fa-file-excel"></i>
                    <b>Excelプレビューは無効です</b>
                    <span>Excelはダウンロードして確認してください。</span>
                </div>
            `;
        } else if (isCsv) {
            csv = {};
            csv.rows = this.parseTipsCsv(this.decodeTipsTextAttachment(sourceUrl, csv));
            previewHtml = `<div class="tips-sheet-preview">
                <div class="tips-csv-tools">
                    <label class="tips-csv-encoding">文字コード
                        <select aria-label="CSVの文字コード">
                            <option value="utf-8">UTF-8</option><option value="shift_jis">Shift_JIS</option>
                        </select>
                    </label>
                    <div class="tips-csv-pages" role="group" aria-label="CSVのページ">
                        <button type="button" data-csv-prev>前へ</button>
                        <output aria-live="polite"></output>
                        <button type="button" data-csv-next>次へ</button>
                    </div>
                </div>
                <div data-csv-table tabindex="0" role="region" aria-label="CSVの内容"></div>
            </div>`;
        } else if (type.startsWith('text/') || /\.(txt|log|md)$/i.test(name)) {
            const text = this.decodeTipsTextAttachment(sourceUrl);
            previewHtml = `<pre class="tips-attachment-zoom-target tips-attachment-preview-text">${this.escapeHtml(text)}</pre>`;
        }

        this._tipsAttachmentZoom = 1;
        const prevIndex = safeIndex <= 0 ? attachments.length - 1 : safeIndex - 1;
        const nextIndex = safeIndex >= attachments.length - 1 ? 0 : safeIndex + 1;
        const tabsHtml = attachments.length > 1 ? `
            <nav class="tips-preview-tabs" aria-label="添付ファイル切替">
                ${attachments.map((item, index) => `
                    <button type="button" class="${index === safeIndex ? 'active' : ''}" onclick="app.openTipsAttachment('${this.escapeTipsAction(noteId)}', ${index})" title="${this.escapeHtml(this.getTipsAttachmentDisplayName(item, index))}">
                        <i class="fa-solid ${this.getTipsAttachmentIconClass(item)}"></i>
                        <span>${this.escapeHtml(this.getTipsAttachmentDisplayName(item, index))}</span>
                    </button>
                `).join('')}
            </nav>
        ` : '';
        (this._tipsLookup?.reader || document.body).insertAdjacentHTML('beforeend', `
            <div id="tips-attachment-viewer" class="tips-attachment-viewer" role="dialog" aria-modal="true" aria-label="添付ファイル" onclick="app.closeTipsAttachmentViewer(event)">
                <div class="tips-attachment-viewer-card ${attachments.length > 1 ? 'has-tabs' : ''}" onclick="event.stopPropagation()">
                    <header>
                        <div>
                            <b><i class="fa-solid ${this.getTipsAttachmentIconClass(file)}"></i>${this.escapeHtml(name)}</b>
                            <span>${attachments.length > 1 ? `${safeIndex + 1}/${attachments.length} ・ ` : ''}${this.escapeHtml(this.formatTipsFileSize(file.size || 0))}</span>
                        </div>
                        <div class="tips-attachment-header-actions">
                            ${attachments.length > 1 ? `
                                <div class="tips-preview-nav">
                                    <button type="button" onclick="app.openTipsAttachment('${this.escapeTipsAction(noteId)}', ${prevIndex})" title="前の添付"><i class="fa-solid fa-chevron-left"></i></button>
                                    <span>${safeIndex + 1} / ${attachments.length}</span>
                                    <button type="button" onclick="app.openTipsAttachment('${this.escapeTipsAction(noteId)}', ${nextIndex})" title="次の添付"><i class="fa-solid fa-chevron-right"></i></button>
                                </div>
                            ` : ''}
                            ${attachmentType === 'audio' ? '' : `
                                <div class="tips-attachment-zoom-controls" aria-label="プレビュー拡大縮小">
                                    <button type="button" onclick="app.zoomTipsAttachment(-0.15)" title="縮小"><i class="fa-solid fa-minus"></i></button>
                                    <span id="tips-attachment-zoom-label">100%</span>
                                    <button type="button" onclick="app.zoomTipsAttachment(0.15)" title="拡大"><i class="fa-solid fa-plus"></i></button>
                                    <button type="button" onclick="app.resetTipsAttachmentZoom()" title="等倍"><i class="fa-solid fa-maximize"></i></button>
                                </div>
                            `}
                            <button type="button" class="tips-attachment-close" onclick="app.closeTipsAttachmentViewer()" title="閉じる（Esc）" aria-label="添付を閉じる">
                                <i class="fa-solid fa-xmark"></i>
                            </button>
                        </div>
                    </header>
                    ${tabsHtml}
                    <div class="tips-attachment-stage">${previewHtml}</div>
                    <div class="tips-viewer-undo" role="group" aria-label="添付の削除を取り消す"></div>
                    <footer>
                        ${attachmentType === 'image' ? captionHtml(this, file) : ''}
                        ${preview || this._tipsSelection ? '' : `<button type="button" class="tips-attachment-delete" onclick="app.deleteTipsAttachmentFromViewer('${this.escapeTipsAction(noteId)}', ${safeIndex})">
                            <i class="fa-solid fa-trash-can"></i> 削除
                        </button>`}
                        <a class="primary-btn tips-attachment-download" href="${this.escapeHtml(sourceUrl)}" download="${this.escapeHtml(name)}">
                            <i class="fa-solid fa-download"></i> ダウンロード
                        </a>
                    </footer>
                </div>
            </div>
        `);
        const viewer = document.getElementById('tips-attachment-viewer');
        viewer._tipsNote = note;
        viewer._tipsFile = file;
        if (csv) {
            const select = viewer.querySelector('.tips-csv-encoding select');
            const pages = viewer.querySelector('.tips-csv-pages');
            const prev = pages.querySelector('[data-csv-prev]'), next = pages.querySelector('[data-csv-next]');
            const table = viewer.querySelector('[data-csv-table]');
            const pageSize = 80;
            let start = 0;
            const showPage = offset => {
                const total = csv.rows.length;
                start = offset < total ? Math.max(0, offset) : 0;
                const rows = csv.rows.slice(start, start + pageSize);
                const end = start + rows.length;
                pages.hidden = total <= pageSize;
                const active = document.activeElement;
                prev.disabled = !start;
                next.disabled = end >= total;
                pages.querySelector('output').textContent = `${start + 1}〜${end} / ${total} 行`;
                // Repeat the original column names. Never use row 81 as a heading.
                if (start) rows.unshift(csv.rows[0]);
                table.innerHTML = this.getTipsTablePreviewHtml(rows, 'CSV', !pages.hidden);
                table.scrollTop = 0;
                this.applyTipsAttachmentZoom();
                if (active === prev && prev.disabled) next.focus({ preventScroll: true });
                if (active === next && next.disabled) prev.focus({ preventScroll: true });
            };
            prev.onclick = () => showPage(start - pageSize);
            next.onclick = () => showPage(start + pageSize);
            select.value = csv.encoding || 'utf-8';
            select.onchange = () => {
                csv.rows = this.parseTipsCsv(this.decodeTipsTextAttachment(sourceUrl, { encoding: select.value }));
                showPage(start);
            };
            showPage(0);
        }
        dockAttachmentNotices(viewer);
        this.bindTipsAttachmentViewerKeys(noteId, safeIndex, attachments.length);
        document.querySelector('#tips-attachment-viewer .tips-attachment-close')?.focus({ preventScroll: true });
        document.querySelector('#tips-attachment-viewer .tips-preview-tabs .active')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    };

    proto.bindTipsAttachmentViewerKeys = function (noteId, index = 0, total = 0) {
        if (this._tipsAttachmentKeydown) document.removeEventListener('keydown', this._tipsAttachmentKeydown);
        this._tipsAttachmentKeydown = event => {
            if (!document.getElementById('tips-attachment-viewer')) return;
            if (event.key === 'Escape') {
                event.preventDefault();
                this.closeTipsAttachmentViewer();
                return;
            }
            if (total <= 1 || event.ctrlKey || event.metaKey || event.altKey || event.target?.closest?.('video, audio, select, .tips-sheet-preview')) return;
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
            event.preventDefault();
            const next = event.key === 'ArrowLeft'
                ? (index <= 0 ? total - 1 : index - 1)
                : (index >= total - 1 ? 0 : index + 1);
            this.openTipsAttachment(noteId, next);
        };
        document.addEventListener('keydown', this._tipsAttachmentKeydown);
    };

    proto.deleteTipsAttachmentFromViewer = function (noteId, attachmentIndex = 0) {
        const note = this.getTipsActionNote(noteId);
        const attachments = Array.isArray(note?.attachments) ? note.attachments : [];
        const file = attachments[attachmentIndex];
        if (!file) return;
        const name = this.getTipsAttachmentDisplayName(file, attachmentIndex);
        if (!confirm(`添付「${name}」を削除しますか？`)) return;

        return this.deleteTipsAttachment(noteId, attachmentIndex, { fromViewer: true });
    };

    proto.zoomTipsAttachment = function (delta = 0) {
        const current = Number(this._tipsAttachmentZoom || 1);
        this._tipsAttachmentZoom = Math.max(0.5, Math.min(2.5, current + delta));
        this.applyTipsAttachmentZoom();
    };

    proto.resetTipsAttachmentZoom = function () {
        this._tipsAttachmentZoom = 1;
        this.applyTipsAttachmentZoom();
    };

    proto.applyTipsAttachmentZoom = function () {
        const zoom = Number(this._tipsAttachmentZoom || 1);
        const target = document.querySelector('#tips-attachment-viewer .tips-attachment-zoom-target');
        const label = document.getElementById('tips-attachment-zoom-label');
        const table = document.querySelector('#tips-attachment-viewer [data-csv-table] table');
        if (table) table.style.zoom = zoom;
        if (target) {
            target.style.transform = `scale(${zoom})`;
            target.style.transformOrigin = 'top left';
        }
        if (label) label.textContent = `${Math.round(zoom * 100)}%`;
    };

    proto.dataUrlToArrayBuffer = function (dataUrl = '') {
        const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
        const binary = atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
        return bytes.buffer;
    };

    proto.parseTipsCsv = function (text = '') {
        const rows = [];
        let row = [];
        let cell = '';
        let quoted = false;
        for (let i = 0; i < text.length; i += 1) {
            const char = text[i];
            const next = text[i + 1];
            if (char === '"' && quoted && next === '"') {
                cell += '"';
                i += 1;
            } else if (char === '"') {
                quoted = !quoted;
            } else if (char === ',' && !quoted) {
                row.push(cell);
                cell = '';
            } else if ((char === '\n' || char === '\r') && !quoted) {
                if (char === '\r' && next === '\n') i += 1;
                row.push(cell);
                rows.push(row);
                row = [];
                cell = '';
            } else {
                cell += char;
            }
        }
        if (cell || row.length || text.endsWith('"')) {
            row.push(cell);
            rows.push(row);
        }
        return rows;
    };

    proto.getTipsTablePreviewHtml = function (rows = [], sheetLabel = 'Sheet', paged = false) {
        const safeRows = Array.isArray(rows) ? rows : [];
        if (!safeRows.length) {
            return `
                <div class="tips-attachment-preview-empty">
                    <i class="fa-solid fa-table"></i>
                    <b>表示できるデータがありません</b>
                </div>
            `;
        }
        const width = Math.max(...safeRows.map(row => Array.isArray(row) ? row.length : 0), 1);
        return `
            <div class="tips-sheet-head">
                <b><i class="fa-solid fa-table"></i>${this.escapeHtml(sheetLabel)}</b>
                <span>${paged ? '先頭行を見出しとして表示' : safeRows.length + ' 行を表示'}</span>
            </div>
            <table>
                <tbody>
                    ${safeRows.map((row, rowIndex) => `
                        <tr>
                            ${Array.from({ length: width }).map((_, colIndex) => {
                                const Tag = rowIndex === 0 ? 'th' : 'td';
                                return `<${Tag}>${this.escapeHtml(row?.[colIndex] ?? '')}</${Tag}>`;
                            }).join('')}
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    };

    // Keep the live undo controls inside the viewer, above its footer. Reuse
    // the original buttons and timers across tab changes and viewer close.
    function dockAttachmentNotices(viewer) {
        const dock = viewer?.querySelector('.tips-viewer-undo');
        if (dock) {
            for (const notice of document.querySelectorAll('body > .tips-delete-undo-toast')) {
                if (notice._tipsNoteId === viewer._tipsNote.id && notice._tipsScope === draftScope()) dock.prepend(notice);
            }
        }
    }

    proto.closeTipsAttachmentViewer = function (event) {
        if (event && event.target?.id !== 'tips-attachment-viewer') return;
        this._tipsViewerRequest = null;
        const viewer = document.getElementById('tips-attachment-viewer');
        if (viewer) {
            const notices = viewer.querySelectorAll('.tips-viewer-undo .tips-delete-undo-toast');
            for (const notice of [...notices].reverse()) document.body.append(notice);
            viewer.remove();
            notices[0]?._stackNotices?.();
        }
        if (this._tipsViewerTrigger?.isConnected) this._tipsViewerTrigger.focus({ preventScroll: true });
        this._tipsViewerTrigger = null;
        if (this._tipsAttachmentObjectUrl) {
            URL.revokeObjectURL(this._tipsAttachmentObjectUrl);
            this._tipsAttachmentObjectUrl = '';
        }
        if (this._tipsAttachmentKeydown) {
            document.removeEventListener('keydown', this._tipsAttachmentKeydown);
            this._tipsAttachmentKeydown = null;
        }
    };

    proto.decodeTipsTextAttachment = function (dataUrl = '', csv = null) {
        try {
            const commaIndex = dataUrl.indexOf(',');
            if (commaIndex === -1) return '';
            const meta = dataUrl.slice(0, commaIndex);
            const payload = dataUrl.slice(commaIndex + 1);
            if (/;base64/i.test(meta)) {
                const binary = atob(payload);
                const bytes = new Uint8Array(binary.length);
                for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
                if (!csv) return new TextDecoder('utf-8').decode(bytes);
                if (!csv.encoding) {
                    const bom = bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf;
                    const sjis = /charset=["']?(?:shift[-_]?jis|sjis|windows-31j|cp932)\b/i.test(meta);
                    if (!sjis || bom) {
                        try {
                            const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
                            csv.encoding = 'utf-8';
                            return text;
                        } catch { /* Windows Excel CSV commonly uses code page 932. */ }
                    }
                    csv.encoding = 'shift_jis';
                }
                return new TextDecoder(csv.encoding).decode(bytes);
            }
            return decodeURIComponent(payload);
        } catch (error) {
            return 'プレビューを表示できませんでした。ダウンロードして確認してください。';
        }
    };

    proto.readTipsFile = function (file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = event => {
                let type = file.type || 'application/octet-stream';
                let dataUrl = String(event.target.result || '');
                if (this.getTipsFileType(file) === 'audio') {
                    type = this.getTipsAudioMimeType(file);
                    dataUrl = dataUrl.replace(/^data:[^;,]*/i, `data:${type}`);
                }
                resolve({
                    id: `tips_file_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
                    name: file.name,
                    type,
                    size: file.size || 0,
                    duration: Number.isFinite(Number(file.tipsDuration)) ? Math.max(0, Number(file.tipsDuration)) : 0,
                    dataUrl
                });
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    };

    proto.getTipsEditingImageAttachments = async function () {
        const editingNote = this._editingTipsId ? this.ensureTipsState().find(note => note.id === this._editingTipsId) : null;
        const existing = editedAttachments(editingNote, this._tipsAttachmentEdits);
        const photoAttachments = Array.isArray(this._tipsPhotoManagerAttachments) ? this._tipsPhotoManagerAttachments : [];
        const files = (this._tipsLocalFiles || []).filter(file => this.getTipsFileType(file) === 'image');
        const pendingFiles = [];
        for (const file of files) {
            try {
                pendingFiles.push(await this.readTipsFile(file));
            } catch (error) {
                console.warn('Failed to preview tips image attachment', error);
            }
        }
        const images = [...existing, ...pendingFiles, ...photoAttachments, ...(this._tipsClonedAttachments || [])]
            .filter(file => this.getTipsFileType(file) === 'image' && file.dataUrl);
        const source = formPhotoFiles(this, editingNote).filter(file => photoFile(this, file));
        return source.length === images.length ? arrangePhotos(this, source, images, this._tipsPhotoLayout?.plan) : images;
    };

    proto.revokeTipsBodyEditorObjectUrls = function () {
        (Array.isArray(this._tipsBodyEditorObjectUrls) ? this._tipsBodyEditorObjectUrls : []).forEach(url => {
            try { URL.revokeObjectURL(url); } catch {}
        });
        this._tipsBodyEditorObjectUrls = [];
    };

    proto.renderTipsBodyEditorImagePreview = async function () {
        const box = document.getElementById('tips-body-editor-image-preview');
        if (!box) return;
        const noteId = this._tipsBodyEditorNoteId || '';
        if (noteId) {
            const note = this.getTipsActionNote(noteId);
            const attachments = Array.isArray(note?.attachments) ? note.attachments : [];
            this.revokeTipsBodyEditorObjectUrls();
            const resolvedAttachments = await Promise.all(attachments.map(async file => {
                try {
                    const resolved = await this.resolveTipsAttachmentSource(file);
                    return { ...resolved, file };
                } catch {
                    return { source: '', objectUrl: '', file };
                }
            }));
            if (!document.getElementById('tips-body-editor-image-preview') || this._tipsBodyEditorNoteId !== noteId) {
                resolvedAttachments.forEach(item => {
                    if (item.objectUrl) try { URL.revokeObjectURL(item.objectUrl); } catch {}
                });
                return;
            }
            this._tipsBodyEditorObjectUrls = resolvedAttachments.map(item => item.objectUrl).filter(Boolean);
            box.hidden = !attachments.length;
            box.innerHTML = attachments.length ? `
                <div class="tips-body-editor-image-preview-head">
                    <b><i class="fa-solid fa-paperclip"></i> 登録済み添付</b>
                    <span>${attachments.length}件・音声と動画はこの画面で再生できます</span>
                </div>
                ${resolvedAttachments.some(item => this.getTipsFileType(item.file) === 'image' && item.source) ? `
                    <div class="tips-body-editor-image-preview-grid">
                        ${resolvedAttachments.map((item, index) => this.getTipsFileType(item.file) === 'image' && item.source ? `
                            <button type="button" class="tips-body-editor-attachment-image" onclick="app.openTipsAttachment('${this.escapeTipsAction(note.id)}', ${index})" title="${this.escapeHtml(this.getTipsAttachmentDisplayName(item.file, index))}">
                                <img src="${this.escapeHtml(item.source)}" alt="${this.escapeHtml(this.getTipsAttachmentDisplayName(item.file, index))}">
                                ${captionHtml(this, item.file)}
                                    <span>${this.escapeHtml(this.getTipsAttachmentDisplayName(item.file, index))}</span>
                            </button>
                        ` : '').join('')}
                    </div>
                ` : ''}
                ${resolvedAttachments.some(item => ['audio', 'video'].includes(this.getTipsFileType(item.file)) && item.source) ? `
                    <div class="tips-body-editor-media-list">
                        ${resolvedAttachments.map((item, index) => {
                            const mediaType = this.getTipsFileType(item.file);
                            if (!['audio', 'video'].includes(mediaType) || !item.source) return '';
                            const name = this.getTipsAttachmentDisplayName(item.file, index);
                            return `
                                <article class="${mediaType}">
                                    <div><i class="fa-solid ${this.getTipsAttachmentIconClass(item.file)}"></i><span>${this.escapeHtml(name)}</span><small>${this.escapeHtml(this.formatTipsFileSize(item.file.size || 0))}</small></div>
                                    ${mediaType === 'video'
                                        ? `<video controls preload="metadata" playsinline src="${this.escapeHtml(item.source)}">このブラウザーでは動画を再生できません。</video>`
                                        : `<audio controls preload="metadata" src="${this.escapeHtml(item.source)}">このブラウザーでは音声を再生できません。</audio>`}
                                </article>
                            `;
                        }).join('')}
                    </div>
                ` : ''}
                <div class="tips-body-editor-attachment-list">
                    ${attachments.map((file, index) => `
                        <button type="button" onclick="app.openTipsAttachment('${this.escapeTipsAction(note.id)}', ${index})" title="${this.escapeHtml(this.getTipsAttachmentDisplayName(file, index))}">
                            <i class="fa-solid ${this.getTipsAttachmentIconClass(file)}"></i>
                            <span>${this.escapeHtml(this.getTipsAttachmentDisplayName(file, index))}</span>
                            <small>${this.escapeHtml(this.formatTipsFileSize(file.size || 0))}</small>
                            <i class="fa-solid fa-up-right-from-square"></i>
                        </button>
                    `).join('')}
                </div>
            ` : '';
            return;
        }
        const images = await this.getTipsEditingImageAttachments();
        if (!document.getElementById('tips-body-editor-image-preview')) return;
        box.hidden = !images.length;
        box.innerHTML = images.length ? `
            <div class="tips-body-editor-image-preview-head">
                <b><i class="fa-solid fa-images"></i> 添付画像プレビュー</b>
                <span>webpも表示します</span>
            </div>
            <div class="tips-body-editor-image-preview-grid">
                ${images.map((file, index) => `
                    <figure>
                        <img src="${this.escapeHtml(file.dataUrl)}" alt="${this.escapeHtml(this.getTipsAttachmentDisplayName(file, index))}">
                        ${captionHtml(this, file)}
                            <figcaption>${this.escapeHtml(this.getTipsAttachmentDisplayName(file, index))}</figcaption>
                    </figure>
                `).join('')}
            </div>
        ` : '';
    };

    // Saving can wait for both attachment reads and the store's write queue. Compare
    // the fields the form will overwrite, not the last-view date or an attachment edit.
    proto.matchesTipsEditSource = function (note, asNew = false) {
        const source = this._tipsEditSource;
        return !!note && !!source && source.data === store.data && source.department === store.data.currentDepartmentId
            && note.id === source.id && note.createdAt === source.createdAt && tipOwner(note) === this._tipsEditingOwner
            && (asNew || JSON.stringify(cleanLinks(note.tipsLinks)) === JSON.stringify(source.links || []))
            && (asNew || (note.body === source.body && note.group === source.group && note.branch === source.branch
                && tipChild(note) === (source.child || '')));
    };

    proto.saveTipsNote = async function (options = {}) {
        if (this._tipsSaveInProgress || this._tipsDeleteInProgress) return;
        const bodyInput = document.getElementById('tips-body-input');
        const body = (bodyInput?.value || '').trim();
        this._tipsSaveInProgress = true;
        const data = store.data;
        const departmentId = store.data?.currentDepartmentId;
        const editingId = this._editingTipsId || '';
        const edits = (this._tipsAttachmentEdits || []).map(edit => ({ ...edit }));
        const layout = this._tipsPhotoLayout || {};
        const editingFiles = tipFiles(editingId ? this.ensureTipsState().find(note => note.id === editingId) : null).slice();
        const rawFiles = formPhotoFiles(this, { attachments: editingFiles });
        const cloningId = this._tipsCloningSourceId || '';
        const owner = document.getElementById('tips-owner')?.value || '';
        const controls = Array.from(document.querySelectorAll('#tips-compose-panel input, #tips-compose-panel textarea, #tips-compose-panel select, #tips-compose-panel button, #tips-owner-filter'));
        const previouslyDisabled = controls.map(control => !!control.disabled);
        controls.forEach(control => { control.disabled = true; });
        try {
            const saveAsNew = options === true || options?.asNew === true;
            const groupInput = document.getElementById('tips-group-input');
            const branchInput = document.getElementById('tips-branch-input');
            const group = (groupInput?.value || '').trim() || '未分類';
            const branch = (branchInput?.value || '').trim();
            const child = this._tipsDraftChild || '';

            const files = [...(this._tipsLocalFiles || [])];
            let attachments = [];
            try {
                attachments = await Promise.all(files.map(file => this.readTipsFile(file)));
            } catch (error) {
                console.error('Failed to read tips attachment', error);
                this.showToast('添付ファイルを読み込めませんでした', 'error');
                return;
            }
            const photoAttachments = Array.isArray(this._tipsPhotoManagerAttachments) ? this._tipsPhotoManagerAttachments : [];
            const audioDatabaseAttachments = Array.isArray(this._tipsAudioDatabaseAttachments) ? this._tipsAudioDatabaseAttachments : [];
            const clonedAttachments = Array.isArray(this._tipsClonedAttachments) ? this._tipsClonedAttachments : [];
            try {
                attachments.push(...photoAttachments.map(item => ({ ...item })));
                if (['standard', 'light'].includes(layout.quality)) {
                    attachments = await optimizePhotos(this, attachments, layout.quality);
                    for (const edit of edits) if (edit.after) [edit.after] = await optimizePhotos(this, [edit.after], layout.quality);
                }
            } catch {
                return this.showToast('写真を縮小できませんでした。元の画質で登録するか、写真を確認してください。', 'warning');
            }
            attachments.push(...audioDatabaseAttachments.map(item => ({ ...item })), ...clonedAttachments.map(({ _cloneId, ...item }) => item));

            if (store.data !== data || store.data?.currentDepartmentId !== departmentId || this._tipsOwnerDepartment !== departmentId) {
                this.showToast('部署が変わりました。TIPSを開き直してください。', 'error');
                return;
            }
            const notes = this.ensureTipsState();
            const existing = editingId ? notes.find(note => note.id === editingId) : null;
            const cloningSource = cloningId ? notes.find(note => note.id === cloningId) : null;
            const stillCurrent = () => store.data === data && store.data?.currentDepartmentId === departmentId
                && notes === this.ensureTipsState() && (this._editingTipsId || '') === editingId
                && (this._tipsCloningSourceId || '') === cloningId
                && (!editingId || (this.matchesTipsEditSource(existing, saveAsNew) && notes.includes(existing)
                    && notes.filter(note => note.id === editingId).length === 1 && editsMatch(existing, edits)
                    && (!layout.plan || (this._tipsEditSource.photos === photoSource(this, existing)
                    && tipFiles(existing).length === editingFiles.length
                        && editingFiles.every((file, i) => sameAttachment(file, tipFiles(existing)[i]))))))
                && (!cloningId || (cloningSource && notes.includes(cloningSource)));
            const conflict = '元のTIPSが変わったため保存を止めました。入力内容は残っています。';
            if (!stillCurrent()) {
                this.showToast(conflict, 'warning');
                return;
            }
            const kept = editedAttachments(existing, edits);
            if (!body && !hasAttachment(kept) && !hasAttachment(attachments)) {
                this.showToast(missingTipContent, 'warning');
                bodyInput?.focus();
                return;
            }
            const keepingOwner = existing && !saveAsNew && owner === tipOwner(existing);
            if (owner && !keepingOwner && !tipMembers().includes(owner)) {
                this.renderTipsOwners(notes);
                this.showToast('基幹社員の登録が変更されました。保存先を選び直してください。', 'warning');
                return;
            }
            const duplicateSource = (saveAsNew && existing) ? existing : cloningSource;
            if (duplicateSource) {
                const sourcePath = [duplicateSource.group || '未分類', duplicateSource.branch, tipChild(duplicateSource)].filter(Boolean).join(' / ');
                const sourceAttachmentCount = cloningSource ? clonedAttachments.length : kept.length;
                const message = '「' + sourcePath + '」を別のTIPSとして新規登録します。\n本文と添付' + sourceAttachmentCount + '件を複製します。\n元のTIPSは変更されません。登録しますか？';
                if (!confirm(message)) return;
            }
            let saved;
            try {
                saved = await store.runAtomicSaveBatch(() => {
                    if (!stillCurrent()) throw new Error(conflict);
                    if (!body && !hasAttachment(editedAttachments(existing, edits)) && !hasAttachment(attachments)) throw new Error(conflict);
                    if (owner && !keepingOwner && !tipMembers().includes(owner)) {
                        throw new Error('TIPSの保存先が変わりました。');
                    }
                    if (existing && !saveAsNew) {
                        const followParents = trackEmptyParents(this, [existing]);
                        const detached = !child && tipChild(existing) ? { group: existing.group, branch: existing.branch,
                            owner: tipOwner(existing), name: tipChild(existing) } : null;
                        if (owner) existing.owner = owner;
                        else delete existing.owner;
                        existing.group = group;
                        existing.branch = branch;
                        if (child) existing.circleChild = child;
                        else delete existing.circleChild;
                        followParents();
                        if (detached) keepEmptyChildren(this, detached, [[detached.owner, detached.name]]);
                        commitTipsBody(existing, body);
                        existing.updatedAt = new Date().toISOString();
                        for (const edit of edits) retainDeletedAttachment(this, existing, edit.index, edit.before);
                        existing.attachments = arrangePhotos(this, rawFiles, [...editedAttachments(existing, edits), ...attachments], layout.plan);
                    } else {
                        const existingAttachments = saveAsNew && existing
                            ? editedAttachments(existing, edits).map(item => ({ ...item }))
                            : [];
                        insertTipsCard(notes, { owner, group, branch, child, body,
                            attachments: arrangePhotos(this, rawFiles, [...existingAttachments, ...attachments], layout.plan) });
                    }
                    const written = existing && !saveAsNew ? existing : notes[0];
                    saveLinks(written, this._tipsLinks);
                    consumeEmptyBranch(this, written);
                    return written;
                });
            } catch (error) {
                if (error?.message === conflict) return this.showToast(conflict, 'warning');
                console.error('Failed to save TIPS', error);
                this.showToast('TIPSを保存できませんでした。入力内容は残しています', 'error');
                return;
            }
            if (store.data !== data || store.data?.currentDepartmentId !== departmentId) return;
            this.clearTipsForm();
            this.renderTips();
            const message = saveAsNew && existing ? '別のTIPSとして新規登録しました' : (existing ? 'TIPSを更新しました' : 'TIPSを登録しました');
            this.showToast(message + '（保存先　' + (owner || '共通') + '）', 'success');
            this.getTipsSavedOutsideButton(saved);
        } finally {
            controls.forEach((control, index) => { control.disabled = previouslyDisabled[index]; });
            this._tipsSaveInProgress = false;
        }
    };

    proto.getTipsSavedOutsideButton = function (saved) {
        const receipt = document.getElementById('tips-saved-outside');
        if (!receipt || !saved || this._tipsVisibleIds.has(saved.id) || this.getTipsActionNote(saved.id) !== saved) return null;
        const button = receipt.querySelector('button');
        receipt.hidden = false;
        button.onclick = () => {
            if (this.getTipsActionNote(saved.id) === saved) this.openTipsNotePreview(saved.id, { trigger: button, expandBody: true });
            else this.renderTips();
        };
        return button;
    };

    proto.addTipsNote = function () {
        return this.saveTipsNote();
    };

    proto.getTipsTimestampPattern = function () {
        return /(\(\d{4}\/\d{1,2}\/\d{1,2}(?: \d{1,2}:\d{2})?\)|\(\d{1,2}\/\d{1,2} \d{1,2}:\d{2}\)|\(\d{1,2}:\d{2}\))/g;
    };

    proto.renderTipsBodyHtml = function (body = '', terms = []) {
        const text = String(body);
        const render = this.getTipsTextWriter(text, terms);
        return text.split('\n').map((line, i) => {
            if (i) render('\n');
            const parts = line.split(this.getTipsTimestampPattern());
            const html = parts.map((part, j) => j % 2
                ? `<span class="tips-body-timestamp">${render(part)}</span>` : render(part)).join('');
            return parts.length > 1 ? `<span class="tips-body-timestamp-line">${html}</span>` : html;
        }).join('<br>');
    };

    proto.getTipsTimestampFormat = function () {
        const select = document.getElementById('tips-timestamp-format') || document.getElementById('tips-timestamp-format-editor');
        const value = select?.value || localStorage.getItem('tips_timestamp_format') || 'full';
        return ['full', 'short', 'time'].includes(value) ? value : 'full';
    };

    proto.setTipsTimestampFormat = function (value) {
        const safeValue = ['full', 'short', 'time'].includes(value) ? value : 'full';
        localStorage.setItem('tips_timestamp_format', safeValue);
        document.querySelectorAll('#tips-timestamp-format, #tips-timestamp-format-editor').forEach(select => {
            select.value = safeValue;
        });
    };

    proto.getTipsTimestampPosition = function () {
        const select = document.getElementById('tips-timestamp-position') || document.getElementById('tips-timestamp-position-editor');
        const value = select?.value || localStorage.getItem('tips_timestamp_position') || 'cursor';
        return ['cursor', 'line', 'end'].includes(value) ? value : 'cursor';
    };

    proto.setTipsTimestampPosition = function (value) {
        const safeValue = ['cursor', 'line', 'end'].includes(value) ? value : 'cursor';
        localStorage.setItem('tips_timestamp_position', safeValue);
        document.querySelectorAll('#tips-timestamp-position, #tips-timestamp-position-editor').forEach(select => {
            select.value = safeValue;
        });
    };

    proto.syncTipsTimestampControls = function () {
        this.setTipsTimestampFormat(this.getTipsTimestampFormat());
        this.setTipsTimestampPosition(this.getTipsTimestampPosition());
    };

    proto.getTipsTimestampText = function (format = null) {
        const now = new Date();
        const pad = (value) => String(value).padStart(2, '0');
        const minute = pad(now.getMinutes());
        const selectedFormat = format || this.getTipsTimestampFormat();
        if (selectedFormat === 'time') return `(${now.getHours()}:${minute})`;
        if (selectedFormat === 'short') return `(${now.getMonth() + 1}/${now.getDate()} ${now.getHours()}:${minute})`;
        return `(${now.getFullYear()}/${pad(now.getMonth() + 1)}/${pad(now.getDate())} ${now.getHours()}:${minute})`;
    };

    proto.insertTipsTimestamp = function (textareaId = 'tips-body-input') {
        const textarea = document.getElementById(textareaId);
        if (!textarea) return;
        const stamp = this.getTipsTimestampText();
        const start = typeof textarea.selectionStart === 'number' ? textarea.selectionStart : textarea.value.length;
        const end = typeof textarea.selectionEnd === 'number' ? textarea.selectionEnd : textarea.value.length;
        const before = textarea.value.slice(0, start);
        const after = textarea.value.slice(end);
        const position = this.getTipsTimestampPosition();
        let inserted = `　${stamp}`;
        let nextBefore = before;
        let nextAfter = after;
        if (position === 'end') {
            nextBefore = textarea.value;
            nextAfter = '';
            inserted = `${nextBefore && !nextBefore.endsWith('\n') ? '\n' : ''}　${stamp}`;
        } else if (position === 'line') {
            inserted = `${before && !before.endsWith('\n') ? '\n' : ''}　${stamp}${after && !after.startsWith('\n') ? '\n' : ''}`;
        } else {
            inserted = `　${stamp}${after && !/^[\s\n]/.test(after) ? ' ' : ''}`;
        }
        textarea.value = `${nextBefore}${inserted}${nextAfter}`;
        const caret = nextBefore.length + inserted.length;
        textarea.focus();
        if (typeof textarea.setSelectionRange === 'function') {
            textarea.setSelectionRange(caret, caret);
        }
        textarea.dispatchEvent(new Event('input', { bubbles: true }));
    };

    proto.openTipsBodyEditor = function (noteId = '', fromCircle = false) {
        if (this._tipsSaveInProgress || this._tipsDeleteInProgress) return;
        const note = noteId ? this.getTipsActionNote(noteId) : null;
        if (noteId && !note) return;
        if (note && note.id !== this._editingTipsId) {
            this.editTipsNote(note.id, false, fromCircle);
            if (this._editingTipsId !== note.id) return;
        }
        const bodyInput = document.getElementById('tips-body-input');
        if (!note && !bodyInput) return;
        this._tipsBodyEditorNoteId = note?.id || '';
        this._tipsCircleReturn = fromCircle ? document.querySelector('.tips-circle-node-wrap.note.route-end .tips-circle-node') : null;
        const sourceBody = bodyInput?.value ?? note?.body ?? '';
        this._tipsBodyEditorSource = { data: store.data, department: store.data.currentDepartmentId, body: note?.body, owner: tipOwner(note) };
        this._tipsBodyEditorInitialValue = sourceBody;
        const subtitle = note
            ? `${[note.group, note.branch, tipChild(note)].filter(Boolean).join(' / ') || '分類なし'}・本文の編集と添付の確認ができます`
            : '大きな入力欄で本文を編集できます';
        const audioIndex = note ? this.getTipsPrimaryAudioIndex(note) : -1;
        const soundButton = note ? `
            <button type="button" class="tips-sound-action-btn tips-body-editor-sound-btn${audioIndex < 0 ? ' tips-synthetic-speech-btn' : ''}" onclick="app.toggleTipsBodyEditorSound(this, '${this.escapeTipsAction(note.id)}', ${audioIndex})" title="${audioIndex >= 0 ? '添付音声を再生' : '本文を合成音声で読み上げ'}">
                <i class="fa-solid ${audioIndex >= 0 ? 'fa-microphone' : 'fa-music'}"></i>
                <span>${audioIndex >= 0 ? '添付音声を再生' : '本文を読み上げ'}</span>
            </button>
        ` : '';
        document.getElementById('tips-body-editor-modal')?.remove();
        document.body.insertAdjacentHTML('beforeend', `
            <div id="tips-body-editor-modal" class="tips-body-editor-modal" onclick="app.closeTipsBodyEditor(event)" onkeydown="app.handleTipsBodyEditorKeydown(event)">
                <div class="tips-body-editor-card" onclick="event.stopPropagation()">
                    <header>
                        <div>
                            <b><i class="fa-regular fa-note-sticky"></i> TIPS本文を拡大</b>
                            <span>${this.escapeHtml(subtitle)}</span>
                        <span class="tips-autosave" role="status"></span>
                        </div>
                        <div class="tips-body-editor-actions">
                            <select class="tips-body-timestamp-select" id="tips-timestamp-format-editor" onchange="app.setTipsTimestampFormat(this.value)" title="日時の形式">
                                <option value="full">年月日 時刻</option>
                                <option value="short">月日 時刻</option>
                                <option value="time">時刻のみ</option>
                            </select>
                            <select class="tips-body-timestamp-select" id="tips-timestamp-position-editor" onchange="app.setTipsTimestampPosition(this.value)" title="日時の入れ方">
                                <option value="cursor">カーソル</option>
                                <option value="line">新しい行</option>
                                <option value="end">末尾</option>
                            </select>
                            <button type="button" class="tips-body-timestamp-btn" onclick="app.insertTipsTimestamp('tips-body-editor-textarea')" title="現在日時を挿入">
                                <i class="fa-regular fa-clock"></i> 日時
                            </button>
                            <button type="button" class="tips-body-editor-close" onclick="app.closeTipsBodyEditor()" title="閉じる">
                                <i class="fa-solid fa-xmark"></i>
                            </button>
                        </div>
                    </header>
                    <textarea id="tips-body-editor-textarea" placeholder="忘れたくない内容を入力">${this.escapeHtml(sourceBody)}</textarea>
                    <div id="tips-body-editor-image-preview" class="tips-body-editor-image-preview" hidden></div>
                    <footer>
                        <div class="tips-body-editor-left-actions">
                            ${soundButton}
                            <button type="button" class="secondary-btn tips-body-editor-copy-btn" onclick="app.copyTipsBodyEditorText(this)" title="現在の本文をコピー">
                                <i class="fa-regular fa-copy"></i> 本文をコピー
                            </button>
                        </div>
                        ${note ? `<button type="button" class="tips-body-editor-delete-btn" onclick="app.deleteTipsBodyEditorNote()" title="このTIPSを削除"><i class="fa-solid fa-trash-can"></i></button>` : ''}
                        <button type="button" class="secondary-btn" onclick="app.closeTipsBodyEditor()">
                            <i class="fa-solid fa-xmark"></i> 閉じる
                        </button>
                        <button type="button" class="primary-btn" onclick="app.applyTipsBodyEditor()">
                            <i class="fa-solid fa-check"></i> ${note ? '本文を保存して閉じる' : '入力欄に反映'}
                        </button>
                    </footer>
                </div>
            </div>
        `);
        const editor = document.getElementById('tips-body-editor-textarea');
        editor.addEventListener('input', () => saveTipsFormDraft(this));
        this._tipsBodyEditorInitialValue = editor?.value ?? sourceBody;
        this.syncTipsTimestampControls();
        this.renderTipsBodyEditorImagePreview();
        window.setTimeout(() => {
            editor?.focus();
            const length = editor?.value?.length || 0;
            editor?.setSelectionRange?.(length, length);
        }, 60);
    };

    proto.applyTipsBodyEditor = async function () {
        if (this._tipsSaveInProgress || this._tipsDeleteInProgress) return;
        const editor = document.getElementById('tips-body-editor-textarea');
        if (!editor) return;
        const noteId = this._tipsBodyEditorNoteId || '';
        const source = this._tipsBodyEditorSource;
        const valid = () => source?.data === store.data && source.department === store.data.currentDepartmentId
            && editor === document.getElementById('tips-body-editor-textarea');
        if (!valid()) return this.showToast('部署が変わったため本文を反映できません。', 'warning');
        if (noteId) {
            const note = this.getTipsActionNote(noteId);
            const body = editor.value.trim();
            const unchanged = () => valid() && note && note === this.getTipsActionNote(noteId) && this._editingTipsId === noteId
                && note.body === source.body && tipOwner(note) === source.owner && this.matchesTipsEditSource(note);
            if (!unchanged()) return this.showToast('元のTIPSが変更されました。入力内容をコピーして開き直してください。', 'warning');
            if (!body && !hasAttachment(tipFiles(note))) {
                this.showToast(missingTipContent, 'warning');
                editor.focus();
                return;
            }
            this._tipsSaveInProgress = true;
            const buttons = document.querySelectorAll('#tips-body-editor-modal button:not(:disabled)');
            editor.readOnly = true;
            buttons.forEach(button => { button.disabled = true; });
            try {
                await store.runAtomicSaveBatch(() => {
                    if (!unchanged() || (!body && !hasAttachment(tipFiles(note)))) throw new Error('対象の本文または添付が変わりました。');
                    commitTipsBody(note, body);
                    note.updatedAt = new Date().toISOString();
                });
            } catch (error) {
                this.showToast('本文を保存できませんでした。入力内容は残しています。', 'error');
                return;
            } finally {
                editor.readOnly = false;
                buttons.forEach(button => { button.disabled = false; });
                this._tipsSaveInProgress = false;
            }
            if (!valid()) return;
            const bodyInput = document.getElementById('tips-body-input');
            if (this._editingTipsId === noteId && bodyInput) {
                this._tipsEditSource.body = body;
                bodyInput.value = body;
                bodyInput.dispatchEvent(new Event('input', { bubbles: true }));
            }
            this.closeTipsBodyEditor(null, true);
            this.renderTips();
            this.showToast('TIPS本文を更新しました', 'success');
            return;
        }
        const bodyInput = document.getElementById('tips-body-input');
        if (bodyInput) {
            bodyInput.value = editor.value;
            bodyInput.dispatchEvent(new Event('input', { bubbles: true }));
            bodyInput.focus();
        }
        this.closeTipsBodyEditor(null, true);
    };

    proto.isTipsBodyEditorDirty = function () {
        const editor = document.getElementById('tips-body-editor-textarea');
        if (!editor) return false;
        return editor.value !== String(this._tipsBodyEditorInitialValue || '');
    };

    proto.handleTipsBodyEditorKeydown = function (event) {
        if (event.isComposing) return;
        if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            if (document.getElementById('tips-attachment-viewer')) {
                this.closeTipsAttachmentViewer();
                return;
            }
            this.closeTipsBodyEditor();
            return;
        }
        if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            this.applyTipsBodyEditor();
        }
    };

    proto.deleteTipsBodyEditorNote = function () {
        const noteId = this._tipsBodyEditorNoteId || '';
        const note = this.getTipsActionNote(noteId);
        if (!note) return;
        const location = [note.group || '未分類', note.branch, tipChild(note)].filter(Boolean).join(' / ');
        return this.deleteTipsNote(noteId, `TIPS「${location}」を削除しますか？`);
    };

    proto.closeTipsBodyEditor = function (event = null, force = false) {
        if (event && event.target?.id !== 'tips-body-editor-modal') return;
        if (!force && this._tipsSaveInProgress) return;
        if (!force && this.isTipsBodyEditorDirty() && !confirm('本文に未保存の変更があります。変更を破棄して閉じますか？')) return;
        const sameDepartment = this._tipsBodyEditorSource?.department === store.data.currentDepartmentId;
        document.getElementById('tips-body-editor-modal')?.remove();
        if (sameDepartment) saveTipsFormDraft(this);
        this.stopTipsInlineAudio?.();
        this.stopTipsSyntheticSpeech?.();
        this.revokeTipsBodyEditorObjectUrls?.();
        this._tipsBodyEditorNoteId = '';
        this._tipsBodyEditorSource = null;
        if (this._tipsCircleReturn?.isConnected) this._tipsCircleReturn.focus({ preventScroll: true });
        this._tipsCircleReturn = null;
        this._tipsBodyEditorInitialValue = '';
    };

    proto.hasUnsavedTipsDraft = function () {
        if (document.querySelector('#tips-related-new[open]')?._tipsChanged?.()
            || document.getElementById('tips-last-edit')?._tipsChanged?.()
            || document.querySelector('#tips-child-dialog[open]')?._tipsChanged?.()) return true;
        const quick = document.querySelector('#tips-child-dialog[open] #tips-card-body');
        if (quick && quick.value !== quick.defaultValue) return true;
        const read = id => String(document.getElementById(id)?.value || '');
        const pendingFiles = this._tipsLocalFiles?.length || 0;
        const pendingAttachments = (this._tipsPhotoManagerAttachments?.length || 0)
            + (this._tipsAudioDatabaseAttachments?.length || 0)
            + (this._tipsClonedAttachments?.length || 0);
        if (pendingFiles || pendingAttachments || changedLinks(this) || this._tipsPhotoLayout?.plan || this._tipsCloningSourceId || this._tipsAttachmentEdits?.length) return true;
        const values = [
            read('tips-group-input'), read('tips-branch-input'),
            read('tips-body-input')
        ];
        const editing = this._editingTipsId
            ? this.ensureTipsState().find(note => note.id === this._editingTipsId) : null;
        if (editing) {
            if (read('tips-owner') !== tipOwner(editing) || (this._tipsDraftChild || '') !== tipChild(editing)) return true;
            return values.some((value, index) => value !== String([
                editing.group || '', editing.branch || '', editing.body || ''
            ][index]));
        }
        return !!this._tipsDraftChild || values.some(value => value.trim());
    };

    proto.requestClearTipsForm = function () {
        if (this._tipsSaveInProgress) return false;
        if (this.hasUnsavedTipsDraft()
            && !confirm('未保存のTIPSがあります。内容を破棄してクリアしますか？')) return false;
        this.clearTipsForm();
        return true;
    };

    proto.clearTipsForm = function (keepDraft = false) {
        finishTipsDraft(this, draftPanel(), keepDraft);
        this._tipsLinks = [];
        const receipt = document.getElementById('tips-saved-outside');
        if (receipt) receipt.hidden = true;
        this._tipsEditSource = null;
        this._tipsDraftOwner = null;
        this._tipsEditingOwner = null;
        this._tipsDraftChild = '';
        const owner = document.getElementById('tips-owner');
        if (owner) owner.value = this._tipsOwnerScope && tipMembers().includes(this._tipsOwnerScope) ? this._tipsOwnerScope : '';
        const groupInput = document.getElementById('tips-group-input');
        const branchInput = document.getElementById('tips-branch-input');
        const bodyInput = document.getElementById('tips-body-input');
        const fileInput = document.getElementById('tips-file-input');
        if (groupInput) groupInput.value = '';
        if (branchInput) branchInput.value = '';
        if (bodyInput) bodyInput.value = '';
        if (fileInput) fileInput.value = '';
        this._tipsPhotoLayout = {};
        this._tipsAttachmentEdits = [];
        this._tipsLocalFiles = [];
        this._tipsPhotoManagerAttachments = [];
        this._tipsAudioDatabaseAttachments = [];
        this._tipsClonedAttachments = [];
        this._tipsCloningSourceId = '';
        this._editingTipsId = '';
        document.querySelector('.tips-compose-panel')?.classList.remove('editing', 'cloning');
        this.updateTipsEditStateUI();
        this.renderTipsExistingFiles();
        this.renderTipsSelectedFiles();
    };

    proto.focusTipsBodyInput = function () {
        const bodyInput = document.getElementById('tips-body-input');
        if (!bodyInput) return;
        // Focus once. A delayed second focus used to steal the cursor from
        // the next field after a draft was resumed or a search result opened.
        bodyInput.focus({ preventScroll: true });
        const end = bodyInput.value.length;
        bodyInput.setSelectionRange?.(end, end);
        bodyInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };

    proto.editTipsNote = function (id, jumpToBody = false, preventScroll = false) {
        if (this._tipsSaveInProgress || this._tipsDeleteInProgress) return;
        const note = this.getOwnerTips().find(item => item.id === id);
        if (!note) return;
        if (id === this._editingTipsId && this.matchesTipsEditSource(note)) {
            const body = document.getElementById('tips-body-input');
            body?.focus({ preventScroll });
            if (jumpToBody) body?.scrollIntoView({ block: 'center' });
            return true;
        }
        if (this.hasUnsavedTipsDraft()
            && !confirm('未保存のTIPSがあります。内容を破棄して別のTIPSを編集しますか？')) return;
        finishTipsDraft(this, draftPanel());
        rememberTipsRead(this, note);
        note.lastViewedAt = new Date().toISOString();
        store.save();
        this._editingTipsId = id;
        this._tipsLinks = cleanLinks(note.tipsLinks);
        this._tipsEditSource = {
            data: store.data, department: store.data.currentDepartmentId, id, links: cleanLinks(note.tipsLinks), photos: photoSource(this, note),
            createdAt: note.createdAt, group: note.group, branch: note.branch, body: note.body, child: tipChild(note)
        };
        this._tipsEditingOwner = this._tipsDraftOwner = tipOwner(note);
        const groupInput = document.getElementById('tips-group-input');
        const branchInput = document.getElementById('tips-branch-input');
        const bodyInput = document.getElementById('tips-body-input');
        const fileInput = document.getElementById('tips-file-input');
        if (groupInput) groupInput.value = note.group || '';
        if (branchInput) branchInput.value = note.branch || '';
        this._tipsDraftChild = tipChild(note);
        if (bodyInput) {
            bodyInput.value = note.body || '';
            bodyInput.focus({ preventScroll });
        }
        if (fileInput) fileInput.value = '';
        this._tipsPhotoLayout = {};
        this._tipsAttachmentEdits = [];
        this._tipsLocalFiles = [];
        this._tipsPhotoManagerAttachments = [];
        this._tipsAudioDatabaseAttachments = [];
        this._tipsClonedAttachments = [];
        this._tipsCloningSourceId = '';
        document.querySelector('.tips-compose-panel')?.classList.remove('cloning');
        document.querySelector('.tips-compose-panel')?.classList.add('editing');
        this.renderTipsExistingFiles(note);
        this.renderTipsSelectedFiles();
        this.updateTipsEditStateUI(note);
        this.renderTips();
        if (jumpToBody) this.focusTipsBodyInput();
        return true;
    };

    proto.duplicateTipsNoteForEdit = function (id = '') {
        if (this._tipsSaveInProgress) return;
        const note = this.getOwnerTips().find(item => item.id === id);
        if (!note) return;
        if (this.hasUnsavedTipsDraft()
            && !confirm('未保存のTIPSがあります。内容を破棄して複製を始めますか？')) return;
        finishTipsDraft(this, draftPanel());
        this._editingTipsId = '';
        this._tipsEditSource = null;
        this._tipsCloningSourceId = id;
        this._tipsLinks = cleanLinks(note.tipsLinks);
        this._tipsDraftOwner = tipMembers().includes(tipOwner(note)) ? tipOwner(note) : '';
        const groupInput = document.getElementById('tips-group-input');
        const branchInput = document.getElementById('tips-branch-input');
        const bodyInput = document.getElementById('tips-body-input');
        const fileInput = document.getElementById('tips-file-input');
        if (groupInput) groupInput.value = note.group || '';
        if (branchInput) branchInput.value = note.branch || '';
        this._tipsDraftChild = tipChild(note);
        if (bodyInput) bodyInput.value = note.body || '';
        if (fileInput) fileInput.value = '';
        this._tipsPhotoLayout = {};
        this._tipsAttachmentEdits = [];
        this._tipsLocalFiles = [];
        this._tipsPhotoManagerAttachments = [];
        this._tipsAudioDatabaseAttachments = [];
        this._tipsClonedAttachments = (Array.isArray(note.attachments) ? note.attachments : []).map((item, index) => ({
            ...item,
            _cloneId: 'tips_clone_' + Date.now() + '_' + index
        }));
        document.querySelector('.tips-compose-panel')?.classList.remove('editing');
        document.querySelector('.tips-compose-panel')?.classList.add('cloning');
        this.renderTipsExistingFiles();
        this.renderTipsSelectedFiles();
        this.updateTipsEditStateUI();
        this.renderTips();
        this.focusTipsBodyInput();
        this.showToast('複製内容を新規登録フォームに読み込みました', 'info');
    };

    proto.cancelTipsEdit = function () {
        if (!this.requestClearTipsForm()) return;
        this.renderTips();
    };

    proto.deleteTipsAttachment = async function (noteId, attachmentIndex = 0, options = {}) {
        if (this._tipsDeleteInProgress || this._tipsSaveInProgress) return false;
        const index = Number(attachmentIndex);
        const note = this.getTipsActionNote(noteId);
        const file = Number.isInteger(index) && index >= 0 ? note?.attachments?.[index] : null;
        if (!file) return false;
        if (this._editingTipsId === noteId) {
            const changed = stageAttachment(this, note, index, null);
            if (changed && options.fromViewer) this.closeTipsAttachmentViewer();
            if (changed) this.showToast('削除予定にしました。「更新」で確定します。', 'info');
            return changed;
        }
        const wouldEmptyCard = () => !String(note.body || '').trim() && !hasAttachment(tipFiles(note).filter((_, i) => i !== index));
        if (wouldEmptyCard()) {
            this.showToast((photoFile(this, file) ? '最後の写真です。' : '最後の添付です。') + '本文か別の添付を追加するか、カードごと削除してください。', 'warning');
            return false;
        }
        let trashId = '';
        const dataRef = store.data;
        const departmentId = dataRef.currentDepartmentId;
        this._tipsDeleteInProgress = true;
        try {
            await store.runAtomicSaveBatch(() => {
                const current = this.ensureTipsState().find(item => item.id === noteId);
                if (store.data !== dataRef || dataRef.currentDepartmentId !== departmentId || current !== note
                    || this.getTipsActionNote(noteId) !== note || current?.attachments?.[index] !== file || wouldEmptyCard()) {
                    throw new Error('削除する添付が変更されました。');
                }
                trashId = retainDeletedAttachment(this, current, index, file);
                current.attachments.splice(index, 1);
                current.updatedAt = new Date().toISOString();
            });
        } catch (error) {
            console.error('TIPSの添付を削除できませんでした。', error);
            this.showToast(`添付を削除できませんでした。${error?.message || '保存先を確認してください。'}`, 'error');
            return false;
        } finally {
            this._tipsDeleteInProgress = false;
        }
        if (store.data !== dataRef || dataRef.currentDepartmentId !== departmentId) return true;
        const savedNote = this.ensureTipsState().find(item => item.id === noteId);
        this.renderTipsExistingFiles(this._editingTipsId === noteId ? savedNote : null);
        this.renderTips();
        if (options.fromViewer) {
            this.closeTipsAttachmentViewer();
            if (savedNote?.attachments?.length) {
                this.openTipsAttachment(noteId, Math.min(index, savedNote.attachments.length - 1));
            }
        }
        const label = photoFile(this, file) ? '写真' : '添付ファイル';
        const name = this.getTipsAttachmentDisplayName(file, index);
        const notice = this.showTipsDeleteUndoNotice((options.fromViewer ? label + '「' + name + '」' : label) + 'をごみ箱に移動しました（7日間）',
            async () => {
                const restored = await restoreDeletedTip(this, trashId, dataRef, departmentId,
                    row => row.note.id === noteId && sameAttachment(row.photo, file));
                const viewer = document.getElementById?.('tips-attachment-viewer');
                if (viewer && viewer._tipsNote?.id === noteId && this.getTipsActionNote(noteId) === restored) {
                    // Restoring changes the indices used by the tab and delete buttons.
                    const current = tipFiles(restored).indexOf(viewer._tipsFile);
                    await this.openTipsAttachment(noteId, current < 0 ? index : current);
                }
            });
        if (notice) {
            notice._tipsTrashId = trashId;
            notice._tipsNoteId = noteId;
            notice._tipsScope = draftScope();
            dockAttachmentNotices(document.getElementById?.('tips-attachment-viewer'));
        }
        return true;
    };

    proto.deleteTipsAttachmentFromCard = function (noteId, attachmentIndex = 0) {
        const note = this.getOwnerTips().find(item => item.id === noteId);
        const attachments = Array.isArray(note?.attachments) ? note.attachments : [];
        const file = attachments[attachmentIndex];
        if (!file) return;
        const name = this.getTipsAttachmentDisplayName(file, attachmentIndex);
        if (!confirm(`添付「${name}」を削除しますか？`)) return;
        return this.deleteTipsAttachment(noteId, attachmentIndex);
    };

    proto.replaceTipsAttachment = function (noteId, attachmentIndex = 0) {
        const note = this.getTipsActionNote(noteId);
        const original = note?.attachments?.[attachmentIndex];
        if (!original || this._editingTipsId !== noteId || this._tipsSaveInProgress || this._tipsDeleteInProgress) return;
        const data = store.data, department = data.currentDepartmentId;
        const editSource = this._tipsEditSource;
        const unchanged = () => data === store.data && department === data.currentDepartmentId
            && this.getTipsActionNote(noteId) === note && note.attachments?.[attachmentIndex] === original
            && editSource === this._tipsEditSource && this._editingTipsId === noteId;
        const input = document.createElement('input');
        input.type = 'file';
        input.onchange = async () => {
            const file = input.files?.[0];
            if (!file) return;
            if (file.size >= this.getTipsLargeAttachmentBytes()) {
                this.showToast(`大きい添付です: ${this.formatTipsFileSize(file.size)}`, 'warning');
            }
            if (this._tipsSaveInProgress || this._tipsDeleteInProgress || !unchanged()) {
                this.showToast('対象を確認して添付を選び直してください。', 'warning');
                return;
            }
            this._tipsSaveInProgress = true;
            try {
                const replacement = await this.readTipsFile(file);
                if (!unchanged()) {
                    this.showToast('対象のカードまたは添付が変わりました。改めて選び直してください。', 'warning');
                    return;
                }
                if (stageAttachment(this, note, attachmentIndex, replacement)) {
                    this.showToast('差し替え予定にしました。「更新」で確定します。', 'info');
                }
            } catch (error) {
                console.error('Failed to replace tips attachment', error);
                this.showToast('添付ファイルを差し替えできませんでした', 'error');
            } finally {
                this._tipsSaveInProgress = false;
                if (unchanged()) saveTipsFormDraft(this);
            }
        };
        input.click();
    };

    proto.getTipsLabelGroups = function (key = 'group') {
        const groups = new Map();
        primaryTips(this).forEach(note => {
            const label = (note?.[key] || '').trim();
            if (!label) return;
            const normalized = this.normalizeTipsLabel(label);
            if (!groups.has(normalized)) groups.set(normalized, { key: normalized, labels: new Map(), count: 0 });
            const group = groups.get(normalized);
            group.labels.set(label, (group.labels.get(label) || 0) + 1);
            group.count += 1;
        });
        return [...groups.values()]
            .map(group => ({
                key: group.key,
                count: group.count,
                labels: [...group.labels.entries()].map(([label, count]) => ({ label, count })),
                suggested: [...group.labels.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || ''
            }))
            .sort((a, b) => a.suggested.normalize('NFKC').localeCompare(b.suggested.normalize('NFKC'), 'ja'));
    };

    proto.openTipsLabelManager = function () {
        document.getElementById('tips-label-manager')?.remove();
        const sections = [
            { key: 'group', title: 'グループ名', icon: 'fa-layer-group' },
            { key: 'branch', title: 'グループ内分岐', icon: 'fa-code-branch' }
        ];
        document.body.insertAdjacentHTML('beforeend', `
            <div id="tips-label-manager" class="tips-label-manager" onclick="app.closeTipsLabelManager(event)">
                <div class="tips-label-manager-card" onclick="event.stopPropagation()">
                    <header>
                        <div>
                            <b><i class="fa-solid fa-tags"></i> 表記統一</b>
                            <span>${this.escapeHtml(this._tipsOwnerScope == null ? '全員' : this._tipsOwnerScope || '共通')}の全グループが対象です。絞り込みで非表示のカードも含みます。</span>
                        </div>
                        <button type="button" onclick="app.closeTipsLabelManager()" title="閉じる"><i class="fa-solid fa-xmark"></i></button>
                    </header>
                    <div class="tips-label-manager-body">
                        ${sections.map(section => this.getTipsLabelManagerSectionHtml(section)).join('')}
                    </div>
                </div>
            </div>
        `);
    };

    proto.getTipsLabelManagerSectionHtml = function (section) {
        const groups = this.getTipsLabelGroups(section.key);
        return `
            <section class="tips-label-section">
                <h4><i class="fa-solid ${section.icon}"></i>${this.escapeHtml(section.title)}</h4>
                ${groups.length ? groups.map(group => `
                    <div class="tips-label-row">
                        <div class="tips-label-variants">
                            ${group.labels.map(item => `<span>${this.escapeHtml(item.label)}<small>${item.count}</small></span>`).join('')}
                        </div>
                        <input type="text" value="${this.escapeHtml(group.suggested)}" data-tips-label-key="${this.escapeHtml(section.key)}" data-tips-label-normalized="${this.escapeHtml(group.key)}">
                        <button type="button" onclick="app.applyTipsLabelRename('${this.escapeTipsAction(section.key)}', '${this.escapeTipsAction(group.key)}')">
                            <i class="fa-solid fa-check"></i> 統一
                        </button>
                    </div>
                `).join('') : '<p class="tips-label-empty">登録済み表記はありません</p>'}
            </section>
        `;
    };

    proto.applyTipsLabelRename = async function (key = 'group', normalized = '') {
        if (key !== 'group' && key !== 'branch') return;
        const input = Array.from(document.querySelectorAll('[data-tips-label-key][data-tips-label-normalized]'))
            .find(el => el.dataset.tipsLabelKey === key && el.dataset.tipsLabelNormalized === normalized);
        const nextLabel = (input?.value || '').trim();
        if (!nextLabel) {
            this.showToast('統一後の表記を入力してください', 'warning');
            return;
        }
        const affected = () => primaryTips(this).filter(n => this.normalizeTipsLabel(n[key]) === normalized);
        if (await this.saveTipsLabelChange(key, affected, nextLabel) && input.isConnected) this.openTipsLabelManager();
    };

    proto.closeTipsLabelManager = function (event) {
        if (event && event.target?.id !== 'tips-label-manager') return;
        document.getElementById('tips-label-manager')?.remove();
    };

    proto.updateTipsEditStateUI = function (note = null) {
        const path = document.getElementById('tips-draft-child');
        if (path) {
            path.hidden = !this._tipsDraftChild;
            path.querySelector('b').textContent = this._tipsDraftChild || '';
        }
        const editingId = this._editingTipsId || '';
        const editingNote = note || (editingId ? this.ensureTipsState().find(item => item.id === editingId) : null);
        const cloningId = this._tipsCloningSourceId || '';
        const cloningNote = cloningId ? this.ensureTipsState().find(item => item.id === cloningId) : null;
        const saveBtn = document.getElementById('tips-save-btn');
        const saveAsNewBtn = document.getElementById('tips-save-as-new-btn');
        const cancelBtn = document.getElementById('tips-cancel-edit-btn');
        const deleteBtn = document.getElementById('tips-delete-edit-btn');
        const hint = document.getElementById('tips-editing-hint');
        const history = document.getElementById('tips-form-history');
        if (history) {
            history.hidden = !tipRevisions(editingNote).length;
            history.textContent = '本文の履歴（' + tipRevisions(editingNote).length + '）';
            history.onclick = () => this.openTipsRevisions(editingId);
        }
        this.renderTipsExistingFiles(editingNote);
        this.updateTipsEditMetaUI(editingNote);
        if (saveBtn) {
            saveBtn.innerHTML = editingNote
                ? '<i class="fa-solid fa-floppy-disk"></i> 更新'
                : '<i class="fa-solid fa-plus"></i> 登録';
        }
        if (cancelBtn) {
            cancelBtn.hidden = !(editingNote || cloningNote || this._tipsDraftChild);
            cancelBtn.innerHTML = cloningNote
                ? '<i class="fa-solid fa-xmark"></i> 複製取消'
                : '<i class="fa-solid fa-xmark"></i> ' + (editingNote ? '編集取消' : '追加取消');
        }
        if (deleteBtn) deleteBtn.hidden = !editingNote;
        if (saveAsNewBtn) saveAsNewBtn.hidden = !editingNote;
        if (hint) {
            hint.hidden = !(editingNote || cloningNote);
            hint.innerHTML = editingNote
                ? '<i class="fa-solid fa-pen-to-square"></i><span>編集中: ' + this.escapeHtml(editingNote.group || '未分類') + (editingNote.branch ? ' / ' + this.escapeHtml(editingNote.branch) : '') + '</span>'
                : (cloningNote ? '<i class="fa-solid fa-copy"></i><span>複製元: ' + this.escapeHtml(cloningNote.group || '未分類') + (cloningNote.branch ? ' / ' + this.escapeHtml(cloningNote.branch) : '') + '（元のTIPSは変更されません）</span>' : '');
        }
    };

    proto.updateTipsEditMetaUI = function (note = null) {
        const editingId = this._editingTipsId || '';
        const editingNote = note || (editingId ? this.ensureTipsState().find(item => item.id === editingId) : null);
        const meta = document.getElementById('tips-editing-meta');
        if (!meta) return;
        meta.hidden = !editingNote;
        meta.innerHTML = editingNote
            ? `<span><i class="fa-regular fa-calendar-plus"></i>登録日時: ${this.escapeHtml(this.formatTipsDateTime(editingNote.createdAt))}</span>${editingNote.updatedAt ? `<span><i class="fa-regular fa-clock"></i>更新日時: ${this.escapeHtml(this.formatTipsDateTime(editingNote.updatedAt))}</span>` : ''}`
            : '';
    };

    proto.setTipsDisplayMode = function (mode) {
        this.tipsDisplayMode = displayMode(mode);
        localStorage.setItem(displayModeKey, this.tipsDisplayMode);
        this.renderTips();
    };

    proto.toggleTipsCompactMode = function () {
        this.tipsCompactMode = !this.tipsCompactMode;
        localStorage.setItem('tips_compact_mode', String(this.tipsCompactMode));
        this.renderTips();
    };

    proto.onTipsCardClick = function (event, id) {
        if (this._tipsDragging) return;
        if (event?.target?.closest?.('button, a, label, input')) return;
        if (this._tipsSelection) {
            event.currentTarget?.querySelector('.tips-card-choice input')?.click();
            return;
        }
        this.editTipsNote(id);
    };

    proto.onTipsFileDragOver = function (event) {
        event.preventDefault();
        event.currentTarget?.classList.add('drag-over');
    };

    proto.onTipsFileDragLeave = function (event) {
        event.currentTarget?.classList.remove('drag-over');
    };

    proto.dropTipsFilesToForm = function (event) {
        event.preventDefault();
        event.currentTarget?.classList.remove('drag-over');
        const files = Array.from(event.dataTransfer?.files || []);
        if (!files.length) return;
        this.addTipsFilesToInput(files);
    };

    // A native file picker replaces its FileList on each selection. Keep the draft's
    // files together, including drops and recordings, until save or explicit discard.
    proto.addTipsFilesToInput = function (files = []) {
        if (!files.length || this._tipsSaveInProgress || this._tipsDeleteInProgress) return;
        this._tipsLocalFiles = [...(this._tipsLocalFiles || []), ...files];
        this.renderTipsSelectedFiles();
        this.renderTipsBodyEditorImagePreview();
        this.showToast(`${files.length}件のファイルを追加しました`, 'success');
    };

    proto.closeTipsAudioMenu = function () {
        this._tipsAudioMenuCleanup?.();
        this._tipsAudioMenuCleanup = null;
        document.querySelector('.tips-audio-menu')?.remove();
    };

    proto.openTipsAudioMenu = function (event = null) {
        this.closeTipsAudioMenu();
        const menu = document.createElement('div');
        menu.className = 'shift-photo-compare-animation-page-audio-menu tips-audio-menu';
        menu.innerHTML = `
            <div class="shift-photo-compare-animation-page-audio-info">
                <i class="fa-solid fa-headphones"></i>
                <span><strong>TIPSへ音声を添付</strong><small>追加方法を選択</small></span>
            </div>
            <button type="button" onclick="app.openTipsAudioRecordingDialog()"><i class="fa-solid fa-microphone-lines"></i><span>その場で録音</span></button>
            <button type="button" onclick="app.selectTipsAudioFile()"><i class="fa-solid fa-file-audio"></i><span>音声ファイルを使用</span></button>
            <button type="button" onclick="app.openTipsAudioDatabase()"><i class="fa-solid fa-database"></i><span>音声DBから登録</span></button>
        `;
        document.body.appendChild(menu);
        const anchor = event?.currentTarget?.getBoundingClientRect?.();
        const rect = menu.getBoundingClientRect();
        const preferredLeft = anchor ? anchor.left : (Number(event?.clientX) || 12);
        const preferredTop = anchor ? anchor.bottom + 6 : (Number(event?.clientY) || 12);
        menu.style.left = `${Math.max(8, Math.min(preferredLeft, window.innerWidth - rect.width - 8))}px`;
        menu.style.top = `${Math.max(8, Math.min(preferredTop, window.innerHeight - rect.height - 8))}px`;
        const close = closeEvent => {
            if (!menu.contains(closeEvent.target)) this.closeTipsAudioMenu();
        };
        setTimeout(() => document.addEventListener('pointerdown', close, true), 0);
        this._tipsAudioMenuCleanup = () => document.removeEventListener('pointerdown', close, true);
    };

    proto.selectTipsAudioFile = function () {
        this.closeTipsAudioMenu();
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'audio/*,.mp3,.wav,.m4a,.aac,.ogg,.oga,.webm,.flac';
        input.multiple = true;
        input.hidden = true;
        input.addEventListener('change', () => {
            const files = Array.from(input.files || []);
            input.remove();
            if (files.length) this.addTipsFilesToInput(files);
        }, { once: true });
        input.addEventListener('cancel', () => input.remove(), { once: true });
        document.body.appendChild(input);
        input.click();
    };

    proto.closeTipsAudioDatabase = function (event = null) {
        const dialog = document.getElementById('tips-audio-database');
        if (event && event.target !== event.currentTarget) return;
        dialog?.querySelectorAll('audio')?.forEach(audio => audio.pause());
        (dialog?._tipsAudioObjectUrls || []).forEach(url => URL.revokeObjectURL(url));
        dialog?.remove();
    };

    proto.openTipsAudioDatabase = async function () {
        this.closeTipsAudioMenu();
        this.closeTipsAudioDatabase();
        this.syncCurrentPageAudiosToPhotoManagerDatabase?.();
        const audios = typeof this.getPhotoManagerAudios === 'function' ? this.getPhotoManagerAudios() : [];
        document.body.insertAdjacentHTML('beforeend', `
            <div id="tips-audio-database" class="shift-photo-compare-animation-timeline-dialog shift-photo-compare-animation-audio-database tips-audio-database" onclick="app.closeTipsAudioDatabase(event)">
                <div class="shift-photo-compare-animation-timeline-dialog-panel" onclick="event.stopPropagation()">
                    <header><strong><i class="fa-solid fa-database"></i> 音声DBからTIPSへ添付</strong><button type="button" onclick="app.closeTipsAudioDatabase()" aria-label="閉じる"><i class="fa-solid fa-xmark"></i></button></header>
                    <div class="shift-photo-compare-animation-audio-database-search"><i class="fa-solid fa-magnifying-glass"></i><input type="search" placeholder="音声名・認識内容を検索" oninput="app.filterTipsAudioDatabase(this.value)" aria-label="音声DBを検索"><span>${audios.length}件</span></div>
                    <div class="shift-photo-compare-animation-audio-database-list">
                        ${audios.length ? audios.map(audio => `<article data-tips-audio-db-id="${this.escapeHtml(audio.id)}"><div><strong>${this.escapeHtml(audio.name || '音声')}</strong><small>${this.formatTipsFileSize(audio.size || 0)} / ${this.formatShiftPhotoCompareRecordedAudioDuration?.(audio.duration || 0) || '0:00'}</small>${audio.transcript ? `<div class="photo-manager-audio-transcript"><strong>${audio.transcriptManuallyEdited ? '認識内容（手動修正済み）' : '認識内容'}</strong><p>${this.escapeHtml(audio.transcript)}</p></div>` : ''}<audio controls preload="metadata"></audio></div><button type="button" onclick="app.useTipsAudioDatabase('${this.escapeTipsAction(audio.id)}')"><i class="fa-solid fa-paperclip"></i>TIPSへ添付</button></article>`).join('') : '<p class="empty">写真管理の「音声」から音声ファイルを登録してください。</p>'}
                        <p class="empty tips-audio-database-search-empty" hidden>該当する音声はありません。</p>
                    </div>
                    <div class="shift-photo-compare-animation-timeline-dialog-actions"><button type="button" class="secondary" onclick="app.closeTipsAudioDatabase()">キャンセル</button></div>
                </div>
            </div>
        `);
        const dialog = document.getElementById('tips-audio-database');
        if (!dialog) return;
        dialog._tipsAudioObjectUrls = [];
        for (const card of dialog.querySelectorAll('[data-tips-audio-db-id]')) {
            const audio = this.getPhotoManagerAudio?.(card.dataset.tipsAudioDbId);
            try {
                const blob = audio ? await store.loadMediaBlob(audio.mediaKey) : null;
                if (!blob || !dialog.isConnected) throw new Error('missing audio');
                const url = URL.createObjectURL(blob);
                dialog._tipsAudioObjectUrls.push(url);
                card.querySelector('audio').src = url;
            } catch (_) {
                card.classList.add('missing');
                const player = card.querySelector('audio');
                if (player) player.hidden = true;
            }
        }
    };

    proto.filterTipsAudioDatabase = function (query = '') {
        const dialog = document.getElementById('tips-audio-database');
        if (!dialog) return;
        const needle = String(query || '').trim().toLocaleLowerCase('ja').replace(/[\s\u3000]+/g, '');
        const cards = [...dialog.querySelectorAll('[data-tips-audio-db-id]')];
        let visible = 0;
        cards.forEach(card => {
            const audio = this.getPhotoManagerAudio?.(card.dataset.tipsAudioDbId);
            const haystack = `${audio?.name || ''} ${audio?.transcript || ''}`.toLocaleLowerCase('ja').replace(/[\s\u3000]+/g, '');
            const matched = !needle || haystack.includes(needle);
            card.hidden = !matched;
            if (matched) visible += 1;
        });
        const count = dialog.querySelector('.shift-photo-compare-animation-audio-database-search span');
        if (count) count.textContent = needle ? `${visible}/${cards.length}件` : `${visible}件`;
        const empty = dialog.querySelector('.tips-audio-database-search-empty');
        if (empty) empty.hidden = visible > 0 || !cards.length;
    };

    proto.useTipsAudioDatabase = async function (audioId = '') {
        const audio = this.getPhotoManagerAudio?.(audioId);
        if (!audio) return this.showToast('音声DBの登録情報が見つかりません', 'error');
        const blob = await store.loadMediaBlob(audio.mediaKey).catch(() => null);
        if (!blob) return this.showToast('音声DBの音声データを読み込めませんでした', 'error');
        if (!Array.isArray(this._tipsAudioDatabaseAttachments)) this._tipsAudioDatabaseAttachments = [];
        if (this._tipsAudioDatabaseAttachments.some(item => item.mediaKey === audio.mediaKey)) {
            this.closeTipsAudioDatabase();
            return this.showToast('この音声は追加済みです', 'info');
        }
        this._tipsAudioDatabaseAttachments.push({
            id: `tips_audio_db_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
            name: audio.name || '音声',
            type: audio.type || blob.type || 'audio/webm',
            size: audio.size || blob.size || 0,
            duration: Math.max(0, Number(audio.duration) || 0),
            source: 'audioDatabase',
            audioDatabaseId: audio.id,
            mediaKey: audio.mediaKey
        });
        this.renderTipsSelectedFiles();
        this.closeTipsAudioDatabase();
        this.showToast(`${audio.name || '音声'}をDB参照で追加しました`, 'success');
    };

    proto.removeTipsAudioDatabaseAttachment = function (id = '') {
        if (!Array.isArray(this._tipsAudioDatabaseAttachments)) return;
        this._tipsAudioDatabaseAttachments = this._tipsAudioDatabaseAttachments.filter(item => item.id !== id);
        this.renderTipsSelectedFiles();
    };
    proto.openTipsAudioRecordingDialog = function () {
        this.closeTipsAudioMenu();
        this.closeTipsAudioRecordingDialog();
        const body = String(document.getElementById('tips-body-input')?.value || '').trim();
        document.body.insertAdjacentHTML('beforeend', `
            <div id="tips-audio-recording-dialog" class="shift-photo-compare-animation-timeline-dialog shift-photo-compare-animation-recording-dialog tips-audio-recording-dialog">
                <div class="shift-photo-compare-animation-timeline-dialog-panel">
                    <header><strong><i class="fa-solid fa-microphone-lines"></i> TIPS用の音声を録音</strong><button type="button" onclick="app.closeTipsAudioRecordingDialog()" aria-label="閉じる"><i class="fa-solid fa-xmark"></i></button></header>
                    ${body ? `<div class="tips-audio-recording-target"><small>読み上げる内容</small><p>${this.escapeHtml(body)}</p></div>` : ''}
                    <div class="shift-photo-compare-recording-status" role="status"><i class="fa-solid fa-microphone"></i><span>録音を開始してください</span><time>0:00</time></div>
                    <div class="shift-photo-compare-recording-meter" aria-hidden="true"><span></span></div>
                    <audio class="shift-photo-compare-recording-preview" controls hidden></audio>
                    <div class="shift-photo-compare-recording-controls">
                        <button type="button" class="record" onclick="app.startTipsAudioRecording()"><i class="fa-solid fa-circle"></i><span>録音開始</span></button>
                        <button type="button" class="stop" onclick="app.stopTipsAudioRecording()" disabled><i class="fa-solid fa-stop"></i><span>停止</span></button>
                    </div>
                    <p>マイクの使用を許可してください。録音は低容量の音声形式でTIPSへ添付します。</p>
                    <div class="shift-photo-compare-animation-timeline-dialog-actions">
                        <button type="button" class="secondary" onclick="app.closeTipsAudioRecordingDialog()">キャンセル</button>
                        <button type="button" class="save-recording" onclick="app.attachTipsAudioRecording()" disabled><i class="fa-solid fa-paperclip"></i>この音声を添付</button>
                    </div>
                </div>
            </div>
        `);
        this._tipsAudioRecordingSession = {
            dialog: document.getElementById('tips-audio-recording-dialog'),
            recorder: null,
            stream: null,
            chunks: [],
            blob: null,
            previewUrl: '',
            startedAt: 0,
            timer: null,
            closed: false
        };
    };

    proto.startTipsAudioRecording = async function () {
        const session = this._tipsAudioRecordingSession;
        if (!session || session.closed) return;
        if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return this.showToast('このブラウザーではマイク録音を利用できません', 'error');
        try {
            session.stream?.getTracks?.().forEach(track => track.stop());
            session.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            if (session.closed) return session.stream.getTracks().forEach(track => track.stop());
            const mimeType = this.getShiftPhotoCompareRecordingMimeType?.() || '';
            session.recorder = mimeType
                ? new MediaRecorder(session.stream, { mimeType, audioBitsPerSecond: 48000 })
                : new MediaRecorder(session.stream, { audioBitsPerSecond: 48000 });
            session.chunks = [];
            session.blob = null;
            session.startedAt = Date.now();
            const status = session.dialog.querySelector('.shift-photo-compare-recording-status');
            status?.classList.add('recording');
            const label = status?.querySelector('span');
            if (label) label.textContent = '録音中';
            session.dialog.querySelector('.record')?.setAttribute('disabled', '');
            session.dialog.querySelector('.stop')?.removeAttribute('disabled');
            session.dialog.querySelector('.save-recording')?.setAttribute('disabled', '');
            session.timer = setInterval(() => {
                const seconds = (Date.now() - session.startedAt) / 1000;
                const time = status?.querySelector('time');
                if (time) time.textContent = this.formatShiftPhotoCompareRecordedAudioDuration?.(seconds) || `${Math.round(seconds)}秒`;
            }, 200);
            session.recorder.ondataavailable = dataEvent => {
                if (dataEvent.data?.size) session.chunks.push(dataEvent.data);
            };
            session.recorder.onstop = () => {
                clearInterval(session.timer);
                session.timer = null;
                session.stream?.getTracks?.().forEach(track => track.stop());
                session.stream = null;
                if (session.closed) return;
                session.blob = new Blob(session.chunks, { type: session.recorder.mimeType || mimeType || 'audio/webm' });
                session.duration = Math.max(0, (Date.now() - session.startedAt) / 1000);
                if (session.previewUrl) URL.revokeObjectURL(session.previewUrl);
                session.previewUrl = URL.createObjectURL(session.blob);
                const preview = session.dialog.querySelector('audio');
                preview.src = session.previewUrl;
                preview.hidden = false;
                status?.classList.remove('recording');
                const currentLabel = status?.querySelector('span');
                if (currentLabel) currentLabel.textContent = '録音完了';
                session.dialog.querySelector('.record')?.removeAttribute('disabled');
                const recordLabel = session.dialog.querySelector('.record span');
                if (recordLabel) recordLabel.textContent = '録り直す';
                session.dialog.querySelector('.stop')?.setAttribute('disabled', '');
                session.dialog.querySelector('.save-recording')?.removeAttribute('disabled');
            };
            session.recorder.start(250);
        } catch (error) {
            session.stream?.getTracks?.().forEach(track => track.stop());
            session.stream = null;
            this.showToast(error?.name === 'NotAllowedError' ? 'マイクの使用が許可されていません' : '録音を開始できませんでした', 'error');
        }
    };

    proto.stopTipsAudioRecording = function () {
        const recorder = this._tipsAudioRecordingSession?.recorder;
        if (recorder?.state === 'recording') recorder.stop();
    };

    proto.attachTipsAudioRecording = function () {
        const session = this._tipsAudioRecordingSession;
        if (!session?.blob?.size) return this.showToast('添付する録音がありません', 'warning');
        const text = String(document.getElementById('tips-body-input')?.value || '').trim().replace(/[\\/:*?"<>|\s]/g, '').slice(0, 6);
        const extension = session.blob.type.includes('mp4') ? 'm4a' : 'webm';
        const file = new File([session.blob], `${text || 'TIPS録音'}.${extension}`, { type: session.blob.type, lastModified: Date.now() });
        Object.defineProperty(file, 'tipsDuration', { value: Math.max(0, Number(session.duration) || 0), configurable: true });
        this.addTipsFilesToInput([file]);
        this.closeTipsAudioRecordingDialog();
    };

    proto.closeTipsAudioRecordingDialog = function () {
        const session = this._tipsAudioRecordingSession;
        if (!session) return document.getElementById('tips-audio-recording-dialog')?.remove();
        session.closed = true;
        clearInterval(session.timer);
        if (session.recorder?.state === 'recording') {
            try { session.recorder.stop(); } catch (_) {}
        }
        session.stream?.getTracks?.().forEach(track => track.stop());
        session.dialog?.querySelector('audio')?.pause?.();
        if (session.previewUrl) URL.revokeObjectURL(session.previewUrl);
        session.dialog?.remove();
        this._tipsAudioRecordingSession = null;
    };

    // A card can be dropped on the trash from any view. Only a circle card can
    // also move between groups. Never resolve an external drop by text alone.
    const tipsNoteType = 'application/x-tips-note-id';
    const tipsCircleNoteType = 'application/x-tips-circle-note-id';

    proto.startTipsNoteDrag = function (event, id, circle = false) {
        const note = this.getOwnerTips().find(n => n.id === id);
        if (!note || !id || !event.dataTransfer || this._tipsSelection || this._tipsSaveInProgress || this._tipsDeleteInProgress) {
            return event.preventDefault();
        }
        if (this._tipsNoteDrag) this.endTipsNoteDrag();
        const source = circle ? event.currentTarget?.closest('.tips-circle-node-wrap') : event.currentTarget;
        this._tipsNoteDrag = { note, circle, source, ...moveContext(this, note) };
        this._tipsDragging = true;
        if (circle) {
            event.stopPropagation();
            event.dataTransfer.setData(tipsCircleNoteType, id);
        }
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData(tipsNoteType, id);
        event.dataTransfer.setData('text/plain', circle ? `tips-note:${id}` : id);
        source?.classList.add(circle ? 'dragging-note' : 'dragging');
        document.getElementById('tips-trash')?.classList.add('ready');
        document.getElementById('tips-trash-open')?.classList.add('ready');
    };

    function droppedTipsNote(app, transfer) {
        const drag = app._tipsNoteDrag;
        if (!drag || !transfer || app._tipsSelection || app._tipsSaveInProgress || app._tipsDeleteInProgress
            || drag.data !== store.data || drag.department !== store.data.currentDepartmentId
            || drag.scope !== app._tipsOwnerScope || drag.owner !== tipOwner(drag.note)
            || !app.getOwnerTips().includes(drag.note)) return null;
        const id = String(drag.note.id);
        const cardId = transfer.getData(tipsNoteType) || (drag.circle && transfer.getData(tipsCircleNoteType));
        const matches = cardId ? cardId === id : transfer.getData('text/plain') === (drag.circle ? `tips-note:${id}` : id);
        return matches ? drag.note : null;
    }

    proto.endTipsNoteDrag = function () {
        const drag = this._tipsNoteDrag;
        if (!drag) return;
        clearOrderMarker(this);
        this._tipsNoteDrag = null;
        drag.source?.classList.remove(drag.circle ? 'dragging-note' : 'dragging');
        document.querySelectorAll('.tips-branch-target').forEach(item => item.classList.remove('tips-branch-target'));
        if (drag.circle) document.querySelectorAll('.tips-circle-group.tips-note-drop-target')
            .forEach(section => section.classList.remove('tips-note-drop-target'));
        document.getElementById('tips-trash')?.classList.remove('ready', 'over');
        document.getElementById('tips-trash-open')?.classList.remove('ready', 'over');
        window.setTimeout(() => { if (!this._tipsNoteDrag) this._tipsDragging = false; }, 0);
    };

    proto.onTipsTrashDragOver = function (event) {
        event.preventDefault();
        const active = !!this._tipsNoteDrag;
        if (event.dataTransfer) event.dataTransfer.dropEffect = active ? 'move' : 'none';
        event.currentTarget?.classList.toggle('over', active);
    };

    proto.onTipsTrashDragLeave = function (event) {
        if (!event.currentTarget?.contains(event.relatedTarget)) event.currentTarget?.classList.remove('over');
    };

    proto.dropTipsNoteToTrash = function (event) {
        event.preventDefault();
        const note = droppedTipsNote(this, event.dataTransfer);
        this.endTipsNoteDrag();
        if (note) return this.deleteTipsNote(note.id);
    };

    proto.deleteEditingTipsNote = function () {
        const id = String(this._editingTipsId || '');
        const note = id ? this.ensureTipsState().find(item => item.id === id) : null;
        if (!note) return this.showToast('削除するTIPSが選択されていません', 'warning');
        const location = [note.group || '未分類', note.branch, tipChild(note)].filter(Boolean).join(' / ');
        return this.deleteTipsNote(id, `編集中のTIPS「${location}」を削除しますか？`);
    };

    // Keep the original card and its attachments in the same department and
    // the same transaction. The ten-second undo and this dialog consume one entry.
    // Photos use the same seven-day clock, department and backup rules as
    // cards. Store the removed file once, without copying other attachments.
    // The original "photo" slot distinguishes a deleted file from a complete card,
    // including in older backups and in the store's card-order cleanup. Keep one
    // payload there, and derive the label and preview from its actual file type.
    const trashType = (app, entry) => entry.photo ? app.getTipsFileType(entry.photo) : 'card';
    function retainDeletedAttachment(app, note, index, file) {
        if (!file || typeof file !== 'object') throw new Error('添付ファイルを確認できません。');
        const dept = store.activeData;
        if (dept.tipsTrash == null) dept.tipsTrash = [];
        store.constructor.pruneTipsTrash?.(dept);
        const id = (photoFile(app, file) ? 'photo_' : 'file_') + Date.now() + '_' + Math.random().toString(36).slice(2);
        dept.tipsTrash.unshift({
            id, index, deletedAt: Date.now(), photo: file,
            note: { id: note.id, createdAt: note.createdAt, owner: tipOwner(note),
                group: tipGroup(note), branch: note.branch || '', circleChild: tipChild(note),
                body: String(note.body || '').slice(0, 90) }
        });
        return id;
    }

    function attachmentDestination(app, entry) {
        const origin = entry.note;
        const sameId = item => item?.id === origin.id && item.createdAt === origin.createdAt;
        const matches = app.ensureTipsState().filter(note => String(note.id) === String(origin.id));
        if (matches.length === 1 && sameId(matches[0]) && tipOwner(matches[0]) === tipOwner(origin)) return matches[0];
        if (!matches.length && retainedTipsTrash().some(row => !row.photo && sameId(row.note))) return 'trash';
        return null;
    }

    const trashLocation = note => [tipOwner(note) || '共通', tipGroup(note), tipBranch(note), tipChild(note)].filter(Boolean).join(' › ');

    function retainedTipsTrash() {
        const entries = store.activeData.tipsTrash;
        if (!Array.isArray(entries)) return [];
        return entries.filter(row => row?.id && row.note?.id && Number.isFinite(row.deletedAt)
            && (!store.constructor.tipsTrashExpiry || store.constructor.tipsTrashExpiry(row) > Date.now()));
    }

    function visibleTipsTrash(app) {
        return retainedTipsTrash().filter(row => visibleOwner(app, tipOwner(row.note)));
    }

    async function restoreDeletedTip(app, entryId, data, department, allowed = () => true, asNew = false) {
        if (app._tipsDeleteInProgress || app._tipsSaveInProgress) throw new Error('保存中です。少し待ってから再度お試しください。');
        app._tipsDeleteInProgress = true;
        let restored;
        try {
            await store.runAtomicSaveBatch(() => {
                if (store.data !== data || data.currentDepartmentId !== department) throw new Error('元の部署で操作してください。');
                const found = retainedTipsTrash().filter(item => item.id === entryId);
                if (found.length !== 1 || !allowed(found[0])) throw new Error('復元期限が過ぎたか、対象のカードが変わりました。');
                const entry = found[0], note = entry.note;
                const notes = app.ensureTipsState();
                if (entry.photo) {
                    const target = attachmentDestination(app, entry);
                    const file = entry.photo;
                    if (typeof file !== 'object' || Array.isArray(file)) throw new Error('添付ファイルを確認できません。');
                    if (target === 'trash') throw new Error('先に元のカードをごみ箱から復元してください。');
                    if (asNew && !target) {
                        const added = insertTipsCard(notes, { owner: tipOwner(note), group: tipGroup(note),
                            branch: note.branch, child: tipChild(note), attachments: [file],
                            body: photoFile(app, file) ? '' : app.getTipsAttachmentDisplayName(file, entry.index) });
                        consumeEmptyBranch(app, added);
                    restored = added;
                    } else {
                        if (!target || asNew) throw new Error('元のカードが変わりました。ごみ箱を開き直してください。');
                        if (target.id === app._editingTipsId && (app._tipsAttachmentEdits?.length || app._tipsPhotoLayout?.plan)) {
                            throw new Error('添付の編集中です。更新か編集取消のあとに復元してください。');
                        }
                        // Insert beside any replacement, retaining the existing cover and other files.
                        const files = tipFiles(target).slice();
                        const attachment = { ...file };
                        if (files.some(item => item.tipsCover === true)) delete attachment.tipsCover;
                        files.splice(Number.isSafeInteger(entry.index) ? Math.max(0, entry.index) : files.length, 0, attachment);
                        target.attachments = files;
                        target.updatedAt = new Date().toISOString();
                    restored = target;
                    }
                    store.activeData.tipsTrash = store.activeData.tipsTrash.filter(item => item !== entry);
                    return;
                }
                if (notes.some(n => String(n.id) === String(note.id))) throw new Error('同じIDのカードがあるため上書きできません。');
                const index = Number.isSafeInteger(entry.index) && entry.index >= 0 ? Math.min(entry.index, notes.length) : 0;
                notes.splice(index, 0, note);
                restored = note;
                consumeEmptyBranch(app, note);
                if (Array.isArray(entry.branches) && entry.branches.length) {
                    keepEmptyChildren(app, note, entry.branches.filter(Boolean).map(item => [tipOwner(note), tipChild(item)]));
                }
                store.activeData.tipsTrash = store.activeData.tipsTrash.filter(item => item !== entry);
            });
        } finally {
            app._tipsDeleteInProgress = false;
        }
        if (store.data === data && data.currentDepartmentId === department) app.renderTips();
        return restored;
    }

    proto.openTipsTrash = function () {
        if (this._tipsDeleteInProgress || this._tipsSaveInProgress || document.getElementById('tips-recycle')?.open) return;
        const data = store.data, department = data.currentDepartmentId, scope = this._tipsOwnerScope;
        document.getElementById('tips-recycle')?.remove();
        const dialog = document.createElement('dialog');
        dialog.id = 'tips-recycle';
        dialog.setAttribute('aria-labelledby', 'tips-recycle-title');
        dialog.innerHTML = `<header><h2 id="tips-recycle-title"><i class="fa-solid fa-trash-arrow-up" aria-hidden="true"></i> ごみ箱</h2>
            <button type="button" data-close>閉じる</button></header>
            <p><strong>${this.escapeHtml(displayOwner(this))}</strong>　削除から7日間、元の保存先に戻せます。</p>
            <div class="tips-recycle-filters">
                <input type="search" aria-label="ごみ箱を検索" placeholder="削除日・本文・保存先・ファイル名で検索" title="作成日・更新日・削除日も検索できます（例　12/1）">
                <select aria-label="削除した種類"><option value="all">すべて</option><option value="card">カード</option><option value="photo">写真</option>
                    <option value="files">写真以外の添付</option><option value="pdf">PDF</option>
                    <option value="office">Office</option><option value="video">動画</option>
                    <option value="audio">音声</option><option value="other">その他の添付</option></select>
                <output></output>
            </div>
            <div class="tips-recycle-list"></div><div role="status"></div>`;
        const list = dialog.querySelector('.tips-recycle-list'), status = dialog.querySelector('[role=status]');
        const close = dialog.querySelector('[data-close]');
        const current = () => dialog.open && data === store.data && department === data.currentDepartmentId && scope === this._tipsOwnerScope;
        const draw = withTipPhotoIndex(() => {
            const terms = this.getTipsSearchTerms(search.value);
            const all = visibleTipsTrash(this);
            const searchTargets = new Map();
            const entries = all.filter(entry => {
                const type = trashType(this, entry);
                if (kind.value === 'files') {
                    if (type === 'card' || type === 'image') return false;
                } else if (kind.value !== 'all' && kind.value !== (type === 'image' ? 'photo' : type)) return false;
                if (!terms.length) return true;
                const note = entry.photo ? { ...entry.note, attachments: [entry.photo] } : entry.note;
                const target = entry.photo && attachmentDestination(this, entry);
                const path = target && target !== 'trash' ? tipSearchField(trashLocation(target)) : '';
                return matchesTipTerms(note, this.getTipsSearchText(note, searchTargets, false) + '\n' + path, terms, entry.deletedAt);
            });
            dialog.querySelector('output').textContent = entries.length + ' / ' + all.length + '件';
            list.replaceChildren();
            if (!entries.length) list.textContent = all.length ? '条件に合う項目はありません。' : '復元できるカードや添付はありません。';
            for (const entry of entries) {
                const note = entry.note;
                const item = document.createElement('article');
                const destination = entry.photo && attachmentDestination(this, entry);
                const currentNote = destination && destination !== 'trash' ? destination : note;
                const description = trashLocation(currentNote);
                const previous = trashLocation(note);
                const asNew = !!entry.photo && !destination;
                const files = tipFiles(note).length;
                item.innerHTML = `<div><small>${this.escapeHtml(description)}${files ? '　添付 ' + files + '件' : ''}</small>
                    <b>${note.favorite === true ? '★ ' : ''}${this.escapeHtml(this.getTipsMapExcerpt(note, [], 90))}</b>
                    <small class="tips-recycle-times"><span>削除 ${this.formatTipsDateTime(entry.deletedAt)}</span><span>復元期限 ${this.formatTipsDateTime(store.constructor.tipsTrashExpiry(entry))}</span></small></div>
                    <button type="button">復元</button>`;
                const left = store.constructor.tipsTrashExpiry(entry) - Date.now();
                if (left <= 86400000) {
                    const limit = item.querySelector('.tips-recycle-times span:last-child');
                    limit.classList.add('tips-expiring');
                    limit.append('（残り' + (left < 3600000 ? Math.max(1, Math.ceil(left / 60000)) + '分' : Math.ceil(left / 3600000) + '時間') + '）');
                }
                if (entry.photo) {
                    const type = trashType(this, entry);
                    const label = type === 'image' ? '写真' : '添付';
                    item.classList.add(type === 'image' ? 'tips-photo-trash' : 'tips-file-trash');
                    const heading = item.querySelector('b');
                    heading.textContent = (type === 'image' ? label : attachmentLabels[type]) + '　'
                        + this.getTipsAttachmentDisplayName(entry.photo, entry.index);
                    const detail = document.createElement('small');
                    detail.textContent = destination === 'trash' ? '先に元のカードを復元してください。'
                        : asNew ? '元のカードがないか、保存先が変わったため別カードに復元します。'
                        : '元のカードに' + label + 'を戻します。現在の' + label + 'は残ります。';
                    heading.after(detail);
                    if (previous !== description) {
                        const moved = document.createElement('small');
                        moved.textContent = '削除時　' + previous;
                        item.querySelector('small').textContent = '復元先　' + description;
                        detail.before(moved);
                    }
                    item.querySelector('button').textContent = asNew ? '別カードで復元' : '復元';
                    if (type === 'image') addTipThumbnail(this, item, [entry.photo]);
                }
                const button = item.querySelector('button');
                button.onclick = async () => {
                    if (!current() || button.disabled || this._tipsDeleteInProgress || this._tipsSaveInProgress) return;
                    const next = [...list.children].indexOf(item);
                    button.disabled = true;
                    status.classList.remove('error');
                    status.textContent = '復元中…';
                    try {
                        const restored = await restoreDeletedTip(this, entry.id, data, department, row => current()
                            && row.deletedAt === entry.deletedAt && row.note.id === note.id && tipOwner(row.note) === tipOwner(note)
                            && sameAttachment(row.photo, entry.photo), asNew);
                        document.querySelectorAll('.tips-delete-undo-toast').forEach(notice => {
                            if (notice._tipsTrashId === entry.id) notice._dismissTipsNotice();
                        });
                        if (!current()) return;
                        draw();
                        status.textContent = trashLocation(restored) + (asNew ? ' に別カードで復元しました。'
                            : entry.photo ? ' に' + (photoFile(this, entry.photo) ? '写真' : '添付') + 'を復元しました。' : ' に復元しました。');
                        (list.children[Math.min(next, list.children.length - 1)]?.querySelector('button') || close).focus();
                    } catch (error) {
                        status.classList.add('error');
                        status.textContent = '復元できませんでした。' + (error?.message || '保存先を確認してください。');
                        button.disabled = false;
                    }
                };
                list.append(item);
            }
        }).bind(this);
        const search = dialog.querySelector('input'), kind = dialog.querySelector('select');
        search.oninput = kind.onchange = () => {
            status.textContent = '';
            status.classList.remove('error');
            draw();
        };
        close.onclick = () => dialog.close();
        dialog.onclose = () => dialog.remove();
        document.body.append(dialog);
        draw();
        dialog.showModal();
    };

    proto.deleteTipsNote = async function (id, question = '') {
        if (this._tipsDeleteInProgress || this._tipsSaveInProgress) return false;
        const notes = this.ensureTipsState();
        const index = notes.findIndex(note => note.id === id);
        if (index < 0 || notes[index] !== this.getTipsActionNote(id)) return false;
        const dirty = (this._editingTipsId === id && this.hasUnsavedTipsDraft())
            || (this._tipsBodyEditorNoteId === id && this.isTipsBodyEditorDirty());
        if (dirty || question) {
            const warning = dirty ? '7日間、ごみ箱から最後に保存した内容だけを復元できます。未保存の変更は失われます。' : '削除直後は10秒間取り消せます。ごみ箱からは7日間復元できます。';
            if (!confirm((question || '編集中のTIPSを削除しますか？') + '\n' + warning)) return false;
        }
        const deletedNote = notes[index];
        const trashId = 'trash_' + Date.now() + '_' + Math.random().toString(36).slice(2);
        let removedBranches = [];
        const dataRef = store.data;
        const departmentId = dataRef.currentDepartmentId;
        this._tipsDeleteInProgress = true;
        try {
            await store.runAtomicSaveBatch(() => {
                const current = this.ensureTipsState();
                const currentIndex = current.indexOf(deletedNote);
                if (store.data !== dataRef || dataRef.currentDepartmentId !== departmentId || currentIndex < 0
                    || this.getTipsActionNote(id) !== deletedNote || current.filter(n => n.id === id).length !== 1) {
                    throw new Error('削除するTIPSが変わりました。');
                }
                current.splice(currentIndex, 1);
                const parent = item => item && tipOwner(item) === tipOwner(deletedNote)
                    && sameParent(this, item, this.normalizeTipsLabel(tipGroup(deletedNote)), this.normalizeTipsLabel(tipBranch(deletedNote)));
                if (emptyBranches().length && !current.some(parent)) {
                    removedBranches = emptyBranches().filter(parent);
                    forgetEmptyBranches(removedBranches);
                } else if (tipChild(deletedNote)) {
                    keepEmptyChildren(this, deletedNote, [[tipOwner(deletedNote), tipChild(deletedNote)]]);
                }
                const dept = store.activeData;
                if (dept.tipsTrash == null) dept.tipsTrash = [];
                store.constructor.pruneTipsTrash?.(dept);
                dept.tipsTrash.unshift({ id: trashId, note: deletedNote, index: currentIndex,
                    deletedAt: Date.now(), branches: removedBranches });
            });
        } catch (error) {
            console.error('TIPSを削除できませんでした。', error);
            this.showToast(`TIPSを削除できませんでした。${error?.message || '保存先を確認してください。'}`, 'error');
            return false;
        } finally {
            this._tipsDeleteInProgress = false;
        }
        if (store.data !== dataRef || dataRef.currentDepartmentId !== departmentId) return true;
        if (this._tipsBodyEditorNoteId === id) this.closeTipsBodyEditor(null, true);
        if (this._editingTipsId === id) this.clearTipsForm();
        this.renderTips();
        const notice = this.showTipsDeleteUndoNotice('TIPSをごみ箱に移動しました（7日間）',
            () => restoreDeletedTip(this, trashId, dataRef, departmentId));
        if (notice) notice._tipsTrashId = trashId;
        return true;
    };

    proto.showTipsDeleteUndoNotice = function (messageText, undo) {
        return this.showTipsUndoNotice(messageText, undo);
    };

    proto.showTipsUndoNotice = function (messageText, undo, move = false) {
        if (move) this._tipsDismissMoveUndo?.();
        const notice = document.createElement('div');
        notice.className = 'shift-notebook-undo-toast history-delete-undo-toast tips-delete-undo-toast';
        if (move) {
            notice.id = 'tips-move-undo';
            notice.classList.remove('tips-delete-undo-toast');
        }
        notice.setAttribute('role', 'status');
        const stackNotices = () => {
            let offset = 22;
            document.querySelectorAll('.history-delete-undo-toast').forEach(item => {
                if (item.closest('.tips-viewer-undo')) return;
                if (item.matches('.tips-delete-undo-toast, #tips-move-undo')) item.style.bottom = offset + 'px';
                offset += item.offsetHeight + 6;
            });
        };
        notice._stackNotices = stackNotices;
        const message = document.createElement('span');
        message.textContent = messageText;
        const countdown = document.createElement('span');
        countdown.className = 'undo-countdown';
        countdown.setAttribute('aria-hidden', 'true');
        let remaining = move ? 20 : 10;
        countdown.textContent = remaining + '秒';
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = '取り消す';
        notice.append(message, countdown, button);
        (move ? document.getElementById('view-tips') : document.body).appendChild(notice);
        stackNotices();
        const sizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(stackNotices) : null;
        sizeObserver?.observe(notice);
        const returnFocus = document.activeElement;
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => notice.classList.add('show'));
        else notice.classList.add('show');
        if (!move) button.focus();
        const interval = setInterval(() => {
            if ((move || notice.closest('.tips-viewer-undo')) && (notice.matches(':hover') || notice.contains(document.activeElement))) return;
            remaining -= 1;
            countdown.textContent = `${Math.max(0, remaining)}秒`;
            if (remaining <= 0) finish();
        }, 1000);
        const finish = () => {
            clearInterval(interval);
            const restoreFocus = notice.contains(document.activeElement);
            sizeObserver?.disconnect();
            notice.remove();
            stackNotices();
            if (this._tipsDismissMoveUndo === finish) this._tipsDismissMoveUndo = null;
            if (restoreFocus) returnFocus?.focus?.();
        };
        const close = document.createElement('button');
        close.type = 'button';
        close.className = 'tips-undo-dismiss';
        close.setAttribute('aria-label', '通知を閉じる');
        close.textContent = '×';
        close.onclick = finish;
        if (move) {
            this._tipsDismissMoveUndo = finish;
            notice.append(close);
        }
        button.addEventListener('click', async () => {
            if (button.disabled) return;
            clearInterval(interval);
            button.disabled = close.disabled = true;
            countdown.textContent = '保存中';
            try {
                await undo();
                finish();
                this.showToast?.(move ? '移動を取り消しました' : '削除を取り消しました', 'success');
            } catch (error) {
                console.error('TIPSの取り消しに失敗しました。', error);
                message.textContent = `取り消せませんでした。${error?.message || '保存先を確認してください。'}`;
                countdown.textContent = '';
                button.textContent = '再試行';
                button.disabled = close.disabled = false;
                if (!move) notice.append(close);
                button.focus();
            }
        });
        notice._dismissTipsNotice = finish;
        return notice;
    };

    document.addEventListener('click', event => {
        if (!event.target?.closest?.('.tips-compose-color-control')) window.app?.closeTipsComposeColorMenu?.();
    });

    document.addEventListener('change', event => {
        if (event.target?.id === 'tips-file-input') {
            const files = Array.from(event.target.files || []);
            event.target.value = '';
            window.app?.addTipsFilesToInput(files);
        }
    });

    document.addEventListener('DOMContentLoaded', () => {
        window.setTimeout(() => window.app?.syncTipsTimestampControls?.(), 0);
    });
})();
