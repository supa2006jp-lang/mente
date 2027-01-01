// Recovery runs before the main UI is constructed. It never opens the selected
// backup for writing or clears an existing database.
(() => {
    'use strict';
    const DIRECTORY_KEY = 'maintenance_generation_directory_v1';
    const LATEST_DIRECTORY_KEY = 'maintenance_latest_directory_v1';
    const WORKING_FOLDER = 'maintenance_recovery_working_folder_v1';
    function rememberWorkingFolder(folder) {
        try {
            if (folder) localStorage.setItem(WORKING_FOLDER, folder);
            else localStorage.removeItem(WORKING_FOLDER);
        } catch (_) { /* the visible file-mode banner also gives the restart instructions */ }
    }
    const formatTime = value => value && Number.isFinite(Date.parse(value))
        ? new Date(value).toLocaleString('ja-JP') : '記録なし';
    const formatSnapshot = value => `${formatTime(value?.savedAt)}　更新番号 ${value?.saveSequence || '記録なし'}\n${formatCounts(value)}`;
    const token = () => (crypto.randomUUID?.() || [...crypto.getRandomValues(new Uint32Array(4))].join('-'));
    const formatCounts = value => value
        ? `${value.departments}部署・全体 ${value.total.toLocaleString()}件　機械 ${value.counts?.machines ?? '–'} / 履歴 ${value.counts?.history ?? '–'} / 写真 ${value.counts?.photos ?? '–'}`
        : '記録なし';
    const errorText = error => error?.message || String(error);
    const ensure = (ok, message) => { if (!ok) throw new Error(message); };
    const stamp = () => {
        const d = new Date();
        return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 19).replace('T', '_').replaceAll(':', '');
    };
    async function digest(blob) {
        const hash = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer());
        return [...new Uint8Array(hash)].map(n => n.toString(16).padStart(2, '0')).join('');
    }
    async function writeChecked(handle, blob, beforeCommit = () => {}, sourceHash = null) {
        const expected = sourceHash || await digest(blob);
        await beforeCommit();
        const writer = await handle.createWritable({ mode: 'exclusive' });
        try {
            await writer.write(blob);
            await beforeCommit();
            await writer.close();
        } catch (error) {
            try { await writer.abort(); } catch (_) {}
            throw error;
        }
        ensure(await digest(await handle.getFile()) === expected, '保存したファイルの再照合に失敗しました。元のバックアップを残してください。');
        return expected;
    }
    async function newFolderFile(parent, folder) {
        // Never overwrite an existing file, even if someone reuses the parent folder.
        const dir = await parent.getDirectoryHandle(folder, { create: true });
        const handle = await dir.getFileHandle('latest.json', { create: true });
        ensure(!(await handle.getFile()).size, '同じ保存先に既存のファイルがあります。');
        return handle;
    }
    function checkMediaKeys(entries) {
        for (const item of entries) {
            ensure(!item.key.startsWith('maintenance_') && !item.key.startsWith('image:'),
                'バックアップに予約済みのメディア名があります。');
        }
    }

    function parseBackup(app, text, name = 'latest.json') {
        const preview = app.getImportPreviewInfo(text, name, { verifyFullBackup: true });
        const parsed = store.hydratePackedImageData(JSON.parse(text));
        const data = parsed.mainData || parsed;
        store.assertImportedStateShape(data);
        const legacy = parsed.mainData ? parsed : {};
        store.initializeDepartmentSkills(data, legacy);
        const summary = store.getStoredDataSummary(data, 'backup');
        if (!(summary.total > 0)) {
            const error = new Error('全部署の記録が0件です。このファイルでは復元・上書きできません。別の日のバックアップを選んでください。');
            error.code = 'EMPTY_BACKUP';
            error.savedAt = summary.savedAt;
            throw error;
        }
        const media = app.inspectEmbeddedMedia(parsed.embeddedMedia);
        checkMediaKeys(media.entries);
        const partial = preview.backupMode === 'light' || (!media.present && preview.incomingMediaReferenceKeys.length);
        return { name, data, summary, partial: !!partial, manifest: parsed.embeddedMedia, mediaCount: media.count, tipsDrafts: parsed.tipsDrafts, editDrafts: parsed.editDrafts, memoDrafts: parsed.memoDrafts, stocktakeDrafts: parsed.stocktakeDrafts,
            workspacePreferences: !partial ? preview.workspacePreferences : null };
    }

    function prepareCopy(backup) {
        const next = new MaintenanceStore();
        next.DB_NAME = next.primaryDatabase + '_recovery_' + token();
        next.data = next.cloneStoredData(backup.data);
        next.normalizeData();
        next.initializeDepartmentSkills(next.data, {});
        next.assertImportedStateShape(next.data);
        next.data.settings = { ...next.data.settings, restoredFromAt: backup.summary.savedAt,
            restoredAt: new Date().toISOString(), initializedByUser: true };
        return next;
    }

    function changeDatabase(name, entry = null) {
        const selection = store.getDatabaseChoice();
        const rows = selection.entries.filter(row => !entry || row.name !== entry.name);
        if (entry) rows.unshift(entry);
        localStorage.setItem(store.databaseChoiceKey, JSON.stringify({ active: name, entries: rows }));
        ensure(store.getDatabaseChoice().active === name, '復元先を記録できませんでした。');
        rememberWorkingFolder(null);
    }

    async function restoreSeparateDatabase(app, backup, empty = false, choices = {}) {
        const next = prepareCopy(backup);
        const media = app.decodeEmbeddedMedia(backup.manifest);
        await app.ensureMediaRestoreCapacity(media, []);
        const { db } = await next.openAndReadDatabase(next.DB_NAME, true);
        try {
            // State, inline images, and media commit together. No changes to the
            // previous database or the selected JSON are needed for rollback.
            await new Promise((resolve, reject) => {
                const tx = db.transaction([next.STORE_NAME, next.MEDIA_STORE_NAME], 'readwrite');
                tx.oncomplete = resolve;
                tx.onabort = () => reject(tx.error || new Error('復元の書き込みが中断されました。'));
                try {
                    tx.objectStore(next.STORE_NAME).add(next.data, next.STORAGE_KEY);
                    for (const { key, value } of media) tx.objectStore(next.MEDIA_STORE_NAME).add(value, key);
                } catch (error) { tx.abort(); reject(error); }
            });
            const read = await next.readPrimary(db);
            ensure(JSON.stringify(read) === JSON.stringify(next.data), '復元した主データを照合できませんでした。');
            next.db = db;
            for (const { key, value } of media) {
                const saved = await next.loadMediaBlob(key);
                ensure(saved && saved.size === value.blob.size && await digest(saved) === await digest(value.blob),
                    '復元した音声・動画を照合できませんでした。');
            }
            const summary = next.getStoredDataSummary(read, 'indexeddb');
            ensure(empty || summary.total > 0, '復元後のデータが0件です。');
            // Only the checkpoint needs the ID lists, not the ledger selector.
            const display = MaintenanceStore.countsOnlySummary(summary);
            const entry = { name: next.DB_NAME, time: new Date().toISOString(), summary: display, empty };
            const additions = (backup.tipsDrafts || backup.editDrafts || backup.stocktakeDrafts || backup.memoDrafts) && await app.restoreBackupDrafts(backup, next);
            let settings;
            try {
                settings = app.restoreWorkspacePreferences?.(backup.workspacePreferences,next,choices);
                changeDatabase(next.DB_NAME, entry);
            } catch (error) {
                try { settings?.rollback(); } finally { await additions?.rollback(); }
                throw error;
            }
            next.rememberGoodState(summary);
            store.recordStorageEvent(empty ? '別の管理帳を新規作成' : '別の保存領域に復元・再照合済み', null, { current: summary.total });
            return entry;
        } finally { db.close(); }
    }

    async function restoreWorkingFile(app, backup, parent, choices = {}) {
        const next = prepareCopy(backup);
        const records = app.decodeEmbeddedMedia(backup.manifest);
        const folder = '管理帳_復旧_' + stamp() + '_' + token().slice(0, 8);
        const dir = await parent.getDirectoryHandle(folder, { create: true });
        const media = new Map(records.map(row => [row.key, row.value.blob]));
        let target = { dir, hash: null, previousHash: null };
        const file = {
            folder, media,
            async save(snapshot) {
                const payload = next.createOptimizedExport({ mainData: snapshot }, { mode: 'complete' });
                const packed = JSON.parse(payload);
                if (backup.manifest) packed.embeddedMedia = backup.manifest;
                const drafts = await app.collectTipsDraftBackup?.(next);
                if (drafts) packed.tipsDrafts = drafts;
                const edits = app.collectEditDraftBackup?.(next);
                if (edits) packed.editDrafts = edits;
                const memos = app.collectMemoDraftBackup?.(next);
                if (memos) packed.memoDrafts = memos;
                const counts = app.collectStocktakeBackup?.(next);
                if (counts) packed.stocktakeDrafts = counts;
                packed.workspacePreferences = app.collectWorkspacePreferences?.(next);
                const text = JSON.stringify(packed);
                const result = await saveBackupPair(app, target, text, { working: true });
                target = result.target;
                this.target = target;
                if (result.warning) app.showToast?.(result.warning, 'warning');
            }
        };
        const additions = (backup.tipsDrafts || backup.editDrafts || backup.stocktakeDrafts || backup.memoDrafts) && await app.restoreBackupDrafts(backup, next);
        let settings;
        try {
            settings = app.restoreWorkspacePreferences?.(backup.workspacePreferences,next,choices);
            await file.save(next.data);
        } catch (error) {
            try { settings?.rollback(); } finally { await additions?.rollback(); }
            throw error;
        }
        return { next, file };
    }

    function activateWorkingFile(result) {
        const { next, file } = result;
        store.db?.close();
        Object.assign(store, next);
        store.db = null;
        store.recoveryFile = file;
        rememberWorkingFolder(file.folder);
        store.startupStateSource = 'file';
        store.storageBaseline = store.getStoredDataSummary(store.data, 'file');
        store.lastSuccessfulSaveAt = store.data.settings.lastSuccessfulSaveAt;
        store._saveConcurrencyReady = true;
        store.startupSaveSafe = false;
        store.recordStorageEvent('復旧用の別ファイルで作業開始');
    }

    function assertExportable() {
        store.assertStorageWritable();
        ensure(!store.recoveryFile, '復旧用フォルダーの latest.json に保存されます。元のファイルには出力できません。');
        ensure(store._saveRequestedRevision === store._savePersistedRevision && !store._saveQueueRunning,
            '保存中または保存に失敗した変更があります。保存状態を確認してください。');
        const summary = store.getStoredDataSummary(store.data, store.getActiveSaveBackend());
        ensure(summary.total, '全部署の記録が0件です。バックアップを保護するため出力を止めました。');
        const drop = store.getStorageDrop(store.storageBaseline, summary);
        ensure(!drop, '件数、入力済み項目、記録IDの変化を検知したため出力を停止しました。' + drop);
        const rollback = store.getStorageRollback(store.storageBaseline, summary);
        ensure(!rollback, '前回の保存状態に一致しないため出力を停止しました。' + rollback);
        return store._saveRequestedRevision;
    }
    function checkRevision(revision) {
        ensure(assertExportable() === revision, '出力中にデータが変わりました。もう一度出力してください。');
    }

    async function verifyCurrentSource(revision) {
        checkRevision(revision);
        if (store.getActiveSaveBackend() === 'localStorage') {
            ensure(localStorage.getItem(store.STORAGE_KEY) === store._saveBases.localStorage, '別のタブで記録が更新されました。出力を停止しました。');
        } else {
            const saved = await store.readPrimary(store.db);
            ensure(JSON.stringify(saved ?? null) === store._saveBases.indexeddb, '保存先の内容が変わりました。出力を停止しました。');
        }
        checkRevision(revision);
    }
    async function readSlot(dir, name) {
        let handle;
        try { handle = await dir.getFileHandle(name); }
        catch (error) {
            if (error.name === 'NotFoundError') return { name, hash: null };
            throw error;
        }
        const file = await handle.getFile();
        return { name, handle, file, hash: file.size ? await digest(file) : null };
    }

    // Only compare against the hashes recorded after a successful readback.
    // An inspection must never create a missing file or adopt an external change.
    async function inspectBackupPair(target, requestRead = false) {
        const { dir } = target;
        const both = state => ({ latest: state, previous: state });
        const failure = error => {
            if (error?.name === 'NotAllowedError' || error?.name === 'SecurityError') return 'permission';
            if (error?.name === 'NotFoundError') return 'missing';
            return 'unreadable';
        };
        const inspect = async (name, expected) => {
            try {
                const slot = await readSlot(dir, name);
                if (!slot.handle) return !expected && name === 'previous.json' ? 'uncreated' : 'missing';
                if (!slot.hash) return 'empty';
                if (!expected) return 'unknown';
                return slot.hash === expected ? 'ok' : 'different';
            } catch (error) { return failure(error); }
        };
        const read = async () => {
            // Read in sequence so two large media backups don't occupy memory together.
            const latest = await inspect('latest.json', target.hash);
            const previous = await inspect('previous.json', target.previousHash);
            return { latest, previous };
        };
        try {
            const mode = { mode: 'read' };
            const permission = requestRead && dir.requestPermission
                ? await dir.requestPermission(mode) : await dir.queryPermission?.(mode);
            if (permission !== 'granted') return both('permission');
            // Never observe the intermediate state while a different tab rotates the pair.
            return navigator.locks?.request
                ? await navigator.locks.request('maintenance-latest-json-pair', { mode: 'shared' }, read)
                : await read();
        } catch (error) { return both(failure(error)); }
    }

    async function checkSlot(slot) {
        const file = await slot.handle.getFile();
        const current = file.size ? await digest(file) : null;
        ensure(current === slot.hash, `${slot.name} が保存中に変更されました。上書きを停止しました。`);
    }

    async function replaceSlot(dir, slot, blob, beforeClose, sourceHash = null) {
        // The picker grants access to the folder, not ownership of every file in it.
        const handle = slot.handle || await dir.getFileHandle(slot.name, { create: true });
        const hash = await writeChecked(handle, blob, async () => {
            await checkSlot({ ...slot, handle });
            await beforeClose();
        }, sourceHash);
        return { name: slot.name, handle, hash };
    }

    async function removeReserve(dir, reserve) {
        const file = await readSlot(dir, reserve.name);
        ensure(file.hash === reserve.hash && (!file.handle.isSameEntry || await file.handle.isSameEntry(reserve.handle)),
            '一時退避先が変わりました。');
        await dir.removeEntry(reserve.name);
    }

    function sameBackup(a, b) {
        if (a === b) return true;
        // Ignore only envelope metadata. Timestamps inside records and media are real edits.
        const content = text => {
            const parsed = JSON.parse(text);
            delete parsed.protectedIntegrity;
            delete parsed.backupFormat;
            delete parsed.backupIntegrity;
            if (parsed.imageExportMeta?.format === 'maintenance-image-assets-v1') delete parsed.imageExportMeta.createdAt;
            const settings = (parsed.mainData || parsed).settings;
            if (settings && typeof settings === 'object') {
                delete settings.lastSuccessfulSaveAt;
                delete settings.saveSequence;
            }
            return parsed;
        };
        const equal = (left, right) => {
            if (left === right) return true;
            if (!left || !right || typeof left !== 'object' || typeof right !== 'object'
                || Array.isArray(left) !== Array.isArray(right)) return false;
            const keys = Object.keys(left);
            return keys.length === Object.keys(right).length
                && keys.every(key => Object.hasOwn(right, key) && equal(left[key], right[key]));
        };
        return equal(content(a), content(b));
    }

    async function checkExistingBackup(app, text, { name, hash }, working) {
        try {
            const proof = await checkBackupIntegrity(text, name, hash);
            const backup = parseBackup(app, text, name);
            ensure(working || !backup.partial, '完全版ではありません。');
            return { summary: backup.summary, proof };
        } catch (error) {
            throw new Error(`${name} を復元用に確認できません。元のファイルを残し、別の保存先を選んでください。\n${errorText(error)}`);
        }
    }

    async function saveBackupPair(app, target, text, { working = false, revision } = {}) {
        const { dir } = target;
        const check = () => {
            if (!working) checkRevision(revision);
            else if (target.hash) store.assertStorageWritable();
        };
        const guard = async () => {
            check();
            if (!working) await verifyCurrentSource(revision);
        };
        const perform = async () => {
            check();
            const { summary, mediaCount, partial } = parseBackup(app, text);
            ensure(working || !partial, '二重保存には完全バックアップが必要です。');
            const latest = await readSlot(dir, 'latest.json');
            let previous = await readSlot(dir, 'previous.json');
            const conflict = ' が外部で変更されました。上書きせず、保存先と内容を確認してください。';
            ensure(target.hash === undefined || latest.hash === target.hash, 'latest.json' + conflict);
            if (latest.handle && previous.handle) {
                ensure(!await latest.handle.isSameEntry?.(previous.handle), '2つの保存先が同じです。別フォルダーを選んでください。');
            }
            let previousAt = null;
            let current, unchanged = false;
            let rotation = latest.file, rotationHash = latest.hash;
            if (latest.hash) {
                const original = await latest.file.text();
                const checked = await checkExistingBackup(app, original, latest, working);
                current = checked.summary;
                unchanged = sameBackup(original, text);
                // Preserve the exact bytes of a verified copy. Upgrade an old file only
                // when rotating it, with a deterministic digest so a retry recognizes it.
                if (!checked.proof && (!unchanged || (target.previousHash !== undefined && previous.hash !== target.previousHash))) {
                    rotation = new Blob([await sealBackup(original)], { type: 'application/json' });
                    rotationHash = await digest(rotation);
                }
            }
            // After a failed final write, previous may already contain the verified latest.
            ensure(target.previousHash === undefined || previous.hash === target.previousHash
                || (latest.hash && (previous.hash === latest.hash || previous.hash === rotationHash)), 'previous.json' + conflict);
            // A directory inherited from an older release may already have lost
            // a department in latest.json. Its only good copy can be previous.json.
            let highWater = target.highWater;
            const protectDepartments = (before, name) => {
                const empty = store.getContentLoss(before, summary);
                ensure(!empty, `${name} と比べて入力済み項目が一斉に空欄になったため、2ファイルの更新を停止しました。\n${empty}`);
                const loss = store.getDepartmentDrop(before, summary, 'backup');
                ensure(!loss, `${name} と比べて0件になる項目または記録IDの大量消失があるため、2ファイルの更新を停止しました。\n${loss}\n意図した変更なら、元の2ファイルを残して別のフォルダーに保存してください。`);
            };
            if (current) highWater = store.countReference(current, highWater);
            if (!unchanged && current) protectDepartments(current, latest.name);
            if (previous.hash) {
                let old = current;
                if (previous.hash !== latest.hash && previous.hash !== rotationHash) {
                    const original = await previous.file.text();
                    old = (await checkExistingBackup(app, original, previous, working)).summary;
                }
                previousAt = old.savedAt;
                highWater = store.countReference(old, highWater);
                if (!unchanged) protectDepartments(old, previous.name);
                if (target.previousHash === undefined) {
                    const small = store.getDepartmentDrop(old, summary, 'small');
                    ensure(confirm(`このフォルダーには previous.json があります。\n${formatSnapshot(old)}\n${small ? small + '\n' : ''}前回分の保存先として使用しますか？ 更新時にこのファイルも置き換わります。`),
                        'ファイルを変更せずに中止しました。');
                }
            }
            if (!unchanged) {
                const cumulative = store.getCumulativeDrop(highWater, summary);
                ensure(!cumulative, 'この保存先の過去の正常件数から半分以下になったため、2ファイルの更新を停止しました。\n'
                    + cumulative + '\n意図した削除なら、元のファイルを残して別のフォルダーに保存してください。');
            }
            if (current && !working && !unchanged) {
                const drop = store.getStorageDrop(current, summary);
                const rollback = store.getStorageRollback(current, summary);
                if (drop || rollback) {
                    ensure(confirm(`保存済み　${formatSnapshot(current)}\n今回　${formatSnapshot(summary)}\n${[drop, rollback].filter(Boolean).join('\n')}\n現在の latest.json を previous.json に退避して更新しますか？`),
                        '元ファイルを保持しました。');
                }
            }
            const output = unchanged ? null : await sealBackup(text);
            await guard();
            let reserve, warning = '', hash = latest.hash, size = latest.file?.size;
            try {
                if (!unchanged && latest.hash && rotationHash !== previous.hash) {
                    // Keep the older generation until BOTH new files have passed readback.
                    if (previous.hash) {
                        const name = 'previous-' + stamp() + '_' + token().slice(0, 8) + '.json';
                        const spare = await readSlot(dir, name);
                        ensure(!spare.handle, '一時退避先が使用中です。もう一度出力してください。');
                        reserve = await replaceSlot(dir, spare, previous.file, check, previous.hash);
                    }
                    previous = await replaceSlot(dir, previous, rotation, async () => {
                        await checkSlot(latest);
                        check();
                    }, rotationHash);
                }
                if (!unchanged) {
                    if (latest.hash) previousAt = current.savedAt;
                    const blob = new Blob([output], { type: 'application/json' });
                    size = blob.size;
                    const saved = await replaceSlot(dir, latest, blob, async () => {
                        if (previous.hash) await checkSlot(previous);
                        await guard();
                    });
                    hash = saved.hash;
                } else await checkSlot(latest);
                if (previous.hash) await checkSlot(previous);
            } catch (error) {
                // Repeated disk-full failures must not accumulate redundant large files.
                if (reserve) {
                    try {
                        const retained = await readSlot(dir, 'previous.json');
                        if (retained.hash === reserve.hash) {
                            await removeReserve(dir, reserve);
                            reserve = null;
                        }
                    } catch (_) { /* Without proof that both copies match, retain the rescue file. */ }
                }
                const note = reserve ? `\n旧 previous.json は ${reserve.name} に残しています。` : '';
                throw new Error(`二重保存を完了できませんでした。${errorText(error)}${note}`);
            }
            if (reserve) {
                try {
                    await removeReserve(dir, reserve);
                } catch (_) { warning = `一時退避した ${reserve.name} は残しています。`; }
            }
            const stored = unchanged ? current : summary;
            // An identical re-export confirms the new revision without rotating either file.
            const savedTarget = { dir, hash, latestAt: stored.savedAt, previousHash: previous.hash, previousAt,
                highWater: store.countReference(stored, highWater),
                coveredAt: summary.savedAt, coveredSequence: summary.saveSequence };
            if (!working) {
                try {
                    await store.runMediaWriteTransaction(os => os.put(savedTarget, LATEST_DIRECTORY_KEY),
                        '保存先を次回用に記録できませんでした。');
                } catch (_) { warning += '次回は保存先フォルダーを選び直してください。'; }
            }
            return { target: savedTarget, unchanged, size, summary: stored, mediaCount, warning };
        };
        return navigator.locks?.request ? navigator.locks.request('maintenance-latest-json-pair', perform) : perform();
    }

    // The file carries its own checksum for recovery on another PC. Keep a
    // separate hash of the final bytes on this PC, without saving a directory handle.
    const protectedName = name => /^protected(?:-[\d_-]+[a-f\d]*)?(?: \(\d+\))?\.json$/i.test(name || '');
    function protectedStatus() {
        const last = store.readProtectedReceipts()[0];
        if (!last) return { warning: false, text: 'この管理帳には手動保管の照合記録がありません。' };
        const checkedAt = Number.isFinite(Date.parse(last.checkedAt)) ? last.checkedAt : last.at;
        const age = Math.floor((Date.now() - Date.parse(checkedAt)) / 86400000);
        const warning = age >= 30;
        const text = `最終保管 ${formatTime(last.at)} ・ ${last.total.toLocaleString()}件　最終照合 ${formatTime(checkedAt)}`
            + (warning ? `\n手動保管の確認から${age}日経過しました。正常な内容を確認して再保管してください。` : '');
        return { warning, text };
    }
    function saveReceipt(seal, hash, total) {
        const row = { id: seal.id, hash, total, at: seal.createdAt, checkedAt: new Date().toISOString() };
        const other = store.readProtectedReceipts().filter(item => item.id !== seal.id);
        try {
            localStorage.setItem(store.protectedReceiptKey, JSON.stringify([row, ...other.slice(0, 13)]));
        } catch (_) {
            alert('保管版の照合は完了しましたが、ブラウザーの容量不足などで照合記録を保存できませんでした。ファイル内の照合情報は利用できます。');
        }
    }
    async function sealProtected(text) {
        const raw = JSON.parse(text);
        const seal = raw.protectedIntegrity = { version: 1, id: token(), createdAt: new Date().toISOString() };
        seal.sha256 = await digest(new Blob([JSON.stringify(raw)]));
        return { text: JSON.stringify(raw), seal };
    }
    async function checkProtected(text, name, hash = null, raw = JSON.parse(text)) {
        if (!Object.hasOwn(raw, 'protectedIntegrity')) return protectedName(name) ? {
            legacy: true, message: '照合情報がありません。旧版または変更されたファイルです。保管時の内容との一致は確認できません。'
        } : null;
        const seal = raw.protectedIntegrity;
        const failure = '手動保管版の照合に失敗しました。破損または内容変更の可能性があります。日付付きの旧版や別のバックアップを選んでください。';
        ensure(seal?.version === 1 && typeof seal.id === 'string' && seal.id && Number.isFinite(Date.parse(seal.createdAt)), failure);
        const expected = seal.sha256;
        delete seal.sha256;
        ensure(expected === await digest(new Blob([JSON.stringify(raw)])), failure);
        seal.sha256 = expected;
        const receipt = store.readProtectedReceipts().find(item => item.id === seal.id);
        if (receipt) ensure(receipt.hash === (hash || await digest(new Blob([text]))), failure);
        return { seal, known: !!receipt, message: receipt ? '保管時の照合記録とファイル内のSHA-256が一致しました。'
            : 'ファイル内のSHA-256は一致しました。この管理帳に保存時の照合記録はありません。' };
    }

    // Cover the entire JSON payload, including embedded media and the version
    // marker. The digest travels with the file even when IndexedDB is unavailable.
    const backupFormat = 'maintenance-backup-v1';
    async function sealBackup(text) {
        const raw = JSON.parse(text);
        if (await checkBackupIntegrity(text, '', null, raw)) return text;
        raw.backupFormat = backupFormat;
        const seal = raw.backupIntegrity = { version: 1, algorithm: 'SHA-256' };
        seal.sha256 = await digest(new Blob([JSON.stringify(raw)]));
        return JSON.stringify(raw);
    }
    async function checkBackupIntegrity(text, name, hash = null, raw = JSON.parse(text)) {
        if (!Object.hasOwn(raw, 'backupFormat') && !Object.hasOwn(raw, 'backupIntegrity')) {
            return checkProtected(text, name, hash, raw);
        }
        const failure = 'バックアップの照合に失敗しました。破損または内容変更の可能性があります。別のバックアップを選んでください。';
        const seal = raw.backupIntegrity;
        ensure(raw.backupFormat === backupFormat && !Object.hasOwn(raw, 'protectedIntegrity')
            && seal?.version === 1 && seal.algorithm === 'SHA-256' && typeof seal.sha256 === 'string', failure);
        const expected = seal.sha256;
        delete seal.sha256;
        const payload = JSON.stringify(raw);
        seal.sha256 = expected;
        ensure(expected === await digest(new Blob([payload])), failure);
        ensure(!protectedName(name), '手動保管版の照合に失敗しました。元のファイル名で確認してください。');
        return { kind: 'backup', seal, message: 'ファイル内のSHA-256が一致しました。' };
    }

    function waitBeforeProtection(btn) {
        if (!btn || !store._saveQueueRunning) return;
        const label = btn.textContent;
        btn.disabled = true;
        btn.textContent = '管理帳を保存中…';
        store.waitForSaveQueueIdle().then(() => {
            btn.textContent = label;
            btn.disabled = false;
        });
    }

    // This directory is chosen afresh for every manual action. It must never
    // become a remembered target for the pair or the rotating generations.
    async function saveProtected(app) {
        if (app._backupExportInProgress) return;
        app._backupExportInProgress = true;
        let reserve;
        try {
            const revision = assertExportable();
            ensure(window.showDirectoryPicker, '手動保管にはフォルダー保存に対応したEdgeまたはChromeを使用してください。');
            let dir;
            try { dir = await window.showDirectoryPicker({ mode: 'readwrite', id: 'maintenance-protected' }); }
            catch (error) {
                if (error.name === 'AbortError') return;
                throw error;
            }
            const guard = () => verifyCurrentSource(revision);
            const perform = async () => {
                await guard();
                const old = await readSlot(dir, 'protected.json');
                ensure(!old.handle || old.hash, 'protected.json が空です。上書きせず、別のフォルダーに保管してください。');
                const original = old.hash ? await old.file.text() : null;
                const { proof, summary: before } = original ? await checkExistingBackup(app, original, old, false) : {};
                ensure(!proof?.legacy || !store.readProtectedReceipts().length,
                    '手動保管版の照合情報がありません。上書きせず、別のフォルダーに保管してください。');
                const base = store.exportAsJSON({ optimizeImages: true, mode: 'complete' });
                ensure(!store.lastExportWarnings?.length, '読み取れない項目があるため手動保管を中止しました。');
                const unsigned = await app.buildCompleteBackupJson(base);
                const { text, seal } = await sealProtected(unsigned);
                const { summary, partial, mediaCount } = parseBackup(app, text, old.name);
                ensure(!partial, '音声・動画本体が不足しているため手動保管を中止しました。');
                await guard();
                if (before) {
                    await checkSlot(old);
                    if (proof?.known && sameBackup(original, text)) {
                        saveReceipt(proof.seal, old.hash, before.total);
                        app.recordBackupRevision?.('protected', summary.saveSequence);
                        app.showToast?.('protected.json は保存済みの内容と同じです。ファイルは変更していません。', 'success');
                        return;
                    }
                    const risk = store.getStorageDrop(before, summary, { includeSmall: false }) || store.getStorageRollback(before, summary);
                    ensure(!risk, 'protected.json の更新を停止しました。\n' + risk
                        + '\n元の保管版を残し、意図した変更なら別のフォルダーに保管してください。');
                }
                const blob = new Blob([text], { type: 'application/json' });
                const notice = [proof?.message, store.getDepartmentDrop(before, summary, 'small')].filter(Boolean).join('\n');
                if (!await reviewProtected(dir.name, before, summary, mediaCount, app.formatExportBytes(blob.size), notice)) return;
                await guard();
                if (before) {
                    // A verified, permanent copy survives even a failed final readback.
                    const spare = await readSlot(dir, 'protected-' + stamp() + '_' + token().slice(0, 8) + '.json');
                    ensure(!spare.handle, '退避先に同名ファイルがあります。もう一度やり直してください。');
                    await checkSlot(old);
                    reserve = await replaceSlot(dir, spare, old.file, async () => {
                        await checkSlot(old);
                        await guard();
                    }, old.hash);
                } else {
                    ensure(!(await readSlot(dir, old.name)).handle, 'protected.json が作成されました。内容を確認し直してください。');
                }
                const saved = await replaceSlot(dir, old, blob, async () => {
                    if (reserve) await checkSlot(reserve);
                    await guard();
                });
                saveReceipt(seal, saved.hash, summary.total);
                app.recordBackupRevision?.('protected', summary.saveSequence);
                store.recordStorageEvent('手動保管版を保存・照合済み', null, { current: summary.total });
                app.showToast?.(`protected.json を保存・照合しました（${summary.total}件）。`
                    + (reserve ? '更新前の版も同じフォルダーに残しました。' : ''), 'success');
            };
            if (navigator.locks?.request) await navigator.locks.request('maintenance-protected-json', perform);
            else await perform();
        } catch (error) {
            store.recordStorageEvent('手動保管を中止', error);
            alert('手動保管を完了できませんでした。\n' + errorText(error)
                + (reserve ? '\n更新前の退避ファイルは ' + reserve.name + ' です。' : ''));
        } finally {
            app._backupExportInProgress = false;
            app.updateSaveStatus?.(app._saveStatusState || 'saved');
        }
    }

    // The index of folders owned by this installation is kept with the directory
    // handle. No directory scan or recursive removal is used for rotation.
    function readSetting(key) {
        if (!store.db || store.storageLock) return Promise.resolve(null);
        return new Promise((resolve, reject) => {
            const tx = store.db.transaction(store.MEDIA_STORE_NAME, 'readonly');
            const req = tx.objectStore(store.MEDIA_STORE_NAME).get(key);
            tx.oncomplete = () => resolve(req.result || null);
            tx.onabort = () => reject(tx.error || new Error('保存先の設定を開けませんでした。'));
        });
    }
    const readSchedule = () => readSetting(DIRECTORY_KEY);
    const readLatestTarget = () => readSetting(LATEST_DIRECTORY_KEY);
    function saveSchedule(schedule) {
        return store.runMediaWriteTransaction(os => os.put(schedule, DIRECTORY_KEY), '世代保存の設定を保存できませんでした。');
    }
    async function trimSchedule(schedule) {
        let kept = 0;
        for (const row of schedule.entries.slice(schedule.keep)) {
            if (!/^20\d\d-\d\d-\d\d_\d{6}_[a-f0-9]{8}$/.test(row.folder)) { kept++; continue; }
            try {
                const dir = await schedule.dir.getDirectoryHandle(row.folder);
                const handle = await dir.getFileHandle('latest.json');
                if (await digest(await handle.getFile()) !== row.hash) { kept++; continue; }
                store.assertStorageWritable();
                await dir.removeEntry('latest.json');
                try { await schedule.dir.removeEntry(row.folder); } catch (_) { /* retain any other files */ }
            } catch (error) {
                if (error.name !== 'NotFoundError') { kept++; continue; }
            }
            schedule.entries = schedule.entries.filter(record => record.folder !== row.folder);
        }
        return kept;
    }
    async function createGeneration(app, manual = false, configured = null) {
        if (!store.db || store.storageLock || store.recoveryFile) return;
        const perform = async () => {
            const schedule = configured || await readSchedule();
            if (!schedule) return;
            app._generationSchedule = schedule;
            if (!manual && !store.getStoredDataSummary(store.data).total) return;
            const permission = { mode: 'readwrite' };
            if (await schedule.dir.queryPermission(permission) !== 'granted') {
                ensure(manual && await schedule.dir.requestPermission(permission) === 'granted',
                    '世代保存先の許可が必要です。「今すぐ世代保存」で再許可してください。');
            }
            if (!manual && schedule.entries[0]?.folder.startsWith(stamp().slice(0, 10))) return;
            const revision = assertExportable();
            const unsigned = await app.buildCompleteBackupJson(store.exportAsJSON({ optimizeImages: true, mode: 'complete' }));
            ensure(!store.lastExportWarnings?.length, '読み取れない項目があるため世代保存を中止しました。');
            const text = await sealBackup(unsigned);
            const copy = parseBackup(app, text);
            ensure(!copy.partial, '音声・動画の本体を含む完全バックアップが必要です。');
            await verifyCurrentSource(revision);
            const folder = stamp() + '_' + token().slice(0, 8);
            const handle = await newFolderFile(schedule.dir, folder);
            const hash = await writeChecked(handle, new Blob([text], { type: 'application/json' }), () => checkRevision(revision));
            app.recordBackupRevision?.('generation', copy.summary.saveSequence);
            schedule.entries.unshift({ folder, hash, at: new Date().toISOString(), total: copy.summary.total });
            await saveSchedule(schedule);
            const kept = await trimSchedule(schedule);
            await saveSchedule(schedule);
            app._generationWarning = kept ? '他で変更されたか削除できない古いファイルは残しています。' : '';
            store.recordStorageEvent('世代保存・照合完了');
            if (manual) app.showToast?.(`${folder} に完全バックアップを保存しました`, 'success');
        };
        if (app._makingGeneration) return app._makingGeneration;
        app._makingGeneration = (async () => {
            try {
                if (navigator.locks?.request) await navigator.locks.request('maintenance-versions-' + store.DB_NAME, perform);
                else await perform();
            } catch (error) {
                app._generationWarning = errorText(error);
                store.recordStorageEvent('世代保存失敗', error);
                if (manual) alert('世代保存を完了できませんでした。\n' + errorText(error));
                else app.showToast?.('世代保存を確認してください。' + errorText(error), 'warning');
            } finally {
                app._makingGeneration = null;
                app._generationLoading = false;
                app.updateSaveStatus?.(app._saveStatusState);
            }
        })();
        return app._makingGeneration;
    }

    async function configureGenerations(app, keep) {
        try {
            store.assertStorageWritable();
            ensure(window.showDirectoryPicker, 'フォルダー保存に対応したEdgeまたはChromeで開いてください。');
            ensure(!app._makingGeneration, '世代保存の完了をお待ちください。');
            const parent = await window.showDirectoryPicker({ mode: 'readwrite', id: 'maintenance-backups' });
            const dir = await parent.getDirectoryHandle('メンテ管理帳_世代保存', { create: true });
            const old = await readSchedule();
            const entries = old && await old.dir.isSameEntry(dir) ? old.entries : [];
            const setting = { dir, keep, entries, parent: parent.name };
            await saveSchedule(setting);
            app._generationSchedule = setting;
            if (store.getStoredDataSummary(store.data).total) await createGeneration(app, true, setting);
            else app.updateSaveStatus?.(app._saveStatusState);
        } catch (error) {
            if (error.name !== 'AbortError') alert(errorText(error));
        }
    }

    function scheduleGeneration(app) {
        if (!store.db || store.recoveryFile || store.storageLock) return;
        clearTimeout(app._generationTimer);
        app._generationTimer = setTimeout(() => createGeneration(app), 2500);
    }

    // Build with textContent so filenames, department names and error text
    // from a local JSON file never become executable markup.
    function node(parent, tag, text, className) {
        const el = document.createElement(tag);
        if (text != null) el.textContent = text;
        if (className) el.className = className;
        parent.appendChild(el);
        return el;
    }
    function button(parent, label, action, primary = false) {
        const btn = node(parent, 'button', label, primary ? 'primary-btn' : 'secondary-btn');
        btn.type = 'button';
        btn.addEventListener('click', action);
        return btn;
    }
    function reviewProtected(folder, before, next, mediaCount, size, notice) {
        const dialog = node(document.body, 'dialog', null, 'storage-recovery protected-review');
        dialog.setAttribute('aria-labelledby', 'protected-title');
        node(dialog, 'small', '全部署の完全バックアップ　/　手動保管');
        node(dialog, 'h2', before ? '保管版を更新しますか？' : '保管版を作成しますか？').id = 'protected-title';
        node(dialog, 'p', `${folder}/protected.json　${size}\n保存日時 ${formatTime(next.savedAt)}　音声・動画本体 ${mediaCount}件`, 'recovery-note');
        if (before) node(dialog, 'p', `現在の保管版の保存日時　${formatTime(before.savedAt)}`);
        if (notice) node(dialog, 'p', notice, notice.includes('入れ替わ') || notice.includes('旧版') ? 'recovery-error' : 'recovery-note');
        const table = (parent, old, current) => {
            const list = node(parent, 'table');
            const head = node(node(list, 'thead'), 'tr');
            for (const label of ['項目', '保管版', '今回']) node(head, 'th', label).scope = 'col';
            const body = node(list, 'tbody');
            const row = (label, a, b) => {
                const line = node(body, 'tr', null, b < a ? 'protected-decrease' : '');
                node(line, 'th', label).scope = 'row';
                node(line, 'td', old ? a.toLocaleString() : '–');
                node(line, 'td', b.toLocaleString() + (b < a ? ' ↓' : ''));
            };
            if (current.departments) row('部署数', old?.departments, current.departments);
            row('全記録', old?.total, current.total);
            for (const [key, name] of Object.entries(MaintenanceStore.storageLabels)) {
                const a = old?.counts[key] || 0, b = current.counts[key];
                if (a || b) row(name, a, b);
            }
        };
        table(dialog, before, next);
        if (next.departments > 1) {
            const details = node(dialog, 'details');
            node(details, 'summary', '部署別の件数を確認');
            for (const dept of next.byDepartment) {
                node(details, 'h3', dept.name);
                table(details, before?.byDepartment.find(old => old.id === dept.id), dept);
            }
        }
        let input;
        if (before) {
            node(dialog, 'p', '更新前の保管版も日付付きで残します。どちらも自動削除されません。');
            const label = node(dialog, 'label', '件数を確認し、更新する場合は「更新」と入力してください。');
            input = node(label, 'input');
            input.autocomplete = 'off';
        } else node(dialog, 'p', '自動更新・自動削除は行いません。外部リンク先の動画は別途保管してください。');
        const actions = node(dialog, 'div', null, 'recovery-actions');
        button(actions, 'キャンセル', () => dialog.close());
        const submit = button(actions, before ? '保管版を更新' : '保管版を作成', () => dialog.close('save'), true);
        if (input) {
            submit.disabled = true;
            input.addEventListener('input', () => { submit.disabled = input.value.trim() !== '更新'; });
        }
        return new Promise(resolve => {
            dialog.addEventListener('close', () => {
                dialog.remove();
                resolve(dialog.returnValue === 'save' && (!input || input.value.trim() === '更新'));
            }, { once: true });
            dialog.showModal();
        });
    }

    function diagnostics(panel, app) {
        const tools = window.maintenanceRecoveryDiagnostics;
        if (tools) {
            const save = button(panel, '障害診断レポートを出力', async () => {
                save.disabled = true;
                try { await tools.download(app); }
                catch (_) { alert('診断ファイルを出力できませんでした。ダウンロード設定と保存先を確認してください。'); }
                finally { save.disabled = false; }
            });
            save.classList.add('recovery-report');
            node(panel, 'p', '接続履歴・件数・永続化の申請結果と履歴・容量の推移・バックアップ後の更新回数・一括診断結果をJSONで保存します。業務本文、部署名、保存先、エラー原文は含みません。', 'recovery-report-note');
        }
        const details = node(panel, 'details', null, 'recovery-diagnostics');
        node(details, 'summary', '接続・障害履歴と保存容量');
        const usage = node(details, 'p', 'ブラウザーの使用量を確認中…');
        const events = store.storageEvents || [];
        const render = () => events.map(item => [
            formatTime(item.at), item.phase, `接続 ${item.attempt}回目 / ${item.source}`,
            `前回 ${item.previous ?? '不明'}件 → 今回 ${item.current ?? '未確認'}件`,
            item.quota ? `使用 ${app.formatExportBytes(item.usage)} / 上限 ${app.formatExportBytes(item.quota)}` : '',
            item.reason
        ].filter(Boolean).join('　')).join('\n');
        (async () => {
            try {
                const value = await navigator.storage.estimate();
                usage.textContent = `ブラウザー使用量 約${app.formatExportBytes(value.usage)} / 上限 約${app.formatExportBytes(value.quota)}（Cドライブの空き容量とは異なります）`;
            } catch (_) { usage.textContent = 'ブラウザー保存容量を取得できません。'; }
        })();
        node(details, 'pre', render() || '障害の記録なし');
        if (events.length) button(details, '履歴をコピー', async () => {
            try { await navigator.clipboard.writeText(render()); app.showToast?.('履歴をコピーしました', 'success'); }
            catch (_) { alert('履歴の文字を選択してコピーしてください。'); }
        });
    }

    function setupPanel(app, panel) {
        const group = node(panel, 'section', null, 'recovery-settings');
        const schedule = app._generationSchedule;
        if (store.recoveryFile) {
            node(group, 'strong', `復旧ファイル　${store.recoveryFile.folder}/latest.json`);
        } else {
            node(group, 'strong', '手動保管版');
            const status = protectedStatus();
            node(group, 'p', status.text, status.warning ? 'recovery-error' : 'recovery-note').id = 'protected-copy-status';
            node(group, 'p', '全部署の完全版を毎回選んだフォルダーに保管します。自動更新・自動削除はしません。');
            const protect = button(group, 'protected.json を手動保管', () => saveProtected(app));
            protect.classList.add('protect-copy-action');
            waitBeforeProtection(protect);
            node(group, 'strong', '完全バックアップの世代保存');
            node(group, 'p', schedule
                ? `${schedule.parent}/${schedule.dir.name}　保存記録 ${schedule.entries.length} / ${schedule.keep}世代・前回 ${formatTime(schedule.entries[0]?.at)}`
                : '未設定。保存先を選ぶと、起動・保存後に1日1回、完全版を日付別に保存します。');
            if (app._generationWarning) node(group, 'p', app._generationWarning, 'recovery-error');
            const retention = node(group, 'select');
            retention.setAttribute('aria-label', '保存世代数');
            for (const n of [7, 14]) node(retention, 'option', n + '世代').value = n;
            retention.value = schedule?.keep || 7;
            button(group, schedule ? '保存先・世代数を変更' : '世代保存先を設定', () => configureGenerations(app, Number(retention.value)));
            if (schedule) {
                button(group, '今すぐ世代保存', () => createGeneration(app, true));
                button(group, '自動保存を解除', async () => {
                    if (!confirm('世代保存を解除しますか？ 保存済みのファイルは残ります。')) return;
                    try {
                        ensure(!app._makingGeneration, '世代保存の完了をお待ちください。');
                        await store.deleteMediaBlob(DIRECTORY_KEY);
                        app._generationSchedule = null;
                        app._generationWarning = '';
                        app.updateSaveStatus(app._saveStatusState);
                    } catch (error) { alert(errorText(error)); }
                });
            }
        }
        node(group, 'strong', '復元と保存先の切り替え');
        button(group, 'latest.json / previous.json / protected.json から復元', () => showProtection(app, 'manual'), true);
        if (window.maintenanceRecoveryDiagnostics) {
            button(group, 'バックアップを一括診断', () => {
                showProtection(app, 'manual');
                document.getElementById('recovery-scan').click();
            }).classList.add('scan-copy-action');
        }
        button(group, '保存先を選ぶ・新しい管理帳を作成', () => showProtection(app, 'manual'));
        diagnostics(group, app);
    }

    let startApp;
    function dialogShell() {
        const old = document.getElementById('storage-recovery');
        if (old) { old.replaceChildren(); return old; }
        const dialog = node(document.body, 'dialog', null, 'storage-recovery');
        dialog.id = 'storage-recovery';
        dialog.setAttribute('aria-labelledby', 'recovery-title');
        dialog.addEventListener('cancel', ev => ev.preventDefault());
        dialog.showModal();
        return dialog;
    }
    function dismiss(dialog) {
        dialog?.close();
        dialog?.remove();
    }
    function renderConnecting() {
        if (store.storageLock === 'connecting' && store.storageAttempts === 1) return;
        const dlg = dialogShell();
        node(dlg, 'small', 'メンテ管理帳　/　保存先の確認');
        node(dlg, 'h2', store.storageLock === 'disconnected' ? '接続が切れました' : '保存先に再接続しています').id = 'recovery-title';
        node(dlg, 'p', `接続 ${store.storageAttempts} 回目　データ確認が終わるまで書き込みを止めています。`);
        node(dlg, 'progress').removeAttribute('value');
    }

    function showProtection(app, reason, failure = null) {
        const dlg = dialogShell();
        const manual = reason === 'manual';
        const initial = reason === 'initial';
        const title = {
            initial: '管理帳を開始する', missing: '前回のデータを確認できません',
            working: '別フォルダーでの作業を再開',
            manual: 'バックアップから復元', unavailable: '保存先に接続できません',
            damaged: 'データの一部を読み取れません', drop: '件数・入力済み項目・記録IDの変化を検出しました',
            rollback: '前回より古いデータを検出しました',
            disconnected: '保存先との接続が切れました'
        }[reason] || '保存データを確認してください';
        node(dlg, 'small', initial || manual ? 'メンテ管理帳　/　保存データ' : 'データ保護中　/　書き込み停止');
        node(dlg, 'h2', title).id = 'recovery-title';
        let folder;
        try { folder = localStorage.getItem(WORKING_FOLDER); } catch (_) {}
        if (folder && !manual) node(dlg, 'p', `前回は別フォルダーで復旧しました。最新の編集を引き継ぐには「${folder}」内の latest.json を選択してください。`, 'recovery-note');
        node(dlg, 'p', initial ? '初めて使う場合は「新しく始める」を押してください。以前のデータや、ほかのパソコンで出力したファイルがある場合は「以前のデータを復元」を選びます。'
            : reason === 'working' ? 'ブラウザーの保存先に復元するか、別フォルダーで作業を続けられます。'
            : manual ? '元の管理帳と選んだファイルを残し、別の保存領域に復元します。復元に成功すると画面を再読み込みします。'
            : '元のデータが残っている可能性があります。自動保存・編集・上書き・画像の整理を停止しました。');
        if (!initial && !manual && reason !== 'working') {
            node(dlg, 'p', `接続 ${store.storageAttempts}回　前回の正常保存 ${formatSnapshot(store.lastKnownGood)}`, 'recovery-note');
            if (store.readProtectedReceipts().length) node(dlg, 'p', 'protected.json　' + protectedStatus().text, 'recovery-note');
            if (failure || store.storageWarning) node(dlg, 'p', errorText(failure || store.storageWarning), 'recovery-error');
        }
        const buttons = node(dlg, 'div', null, 'recovery-actions');
        const list = node(dlg, 'section', null, 'recovery-scan');
        const message = node(dlg, 'p', '', 'recovery-error');
        message.setAttribute('role', 'alert');
        const preview = node(dlg, 'section', null, 'recovery-preview');
        let busy = false;
        const run = async fn => {
            if (busy) return;
            busy = true;
            message.textContent = '';
            dlg.querySelectorAll('button,input').forEach(el => el.disabled = true);
            try { await fn(); }
            catch (error) {
                if (error.name !== 'AbortError' || !errorText(error).toLowerCase().includes('user')) {
                    message.textContent = errorText(error);
                    store.recordStorageEvent('復元・切替を中止', error);
                } else message.textContent = '';
            } finally {
                busy = false;
                dlg.querySelectorAll('button,input').forEach(el => el.disabled = false);
            }
        };
        const reload = () => {
            if (window.app && !confirm('画面を再読み込みすると未保存の入力は失われます。入力を控えましたか？')) return;
            location.reload();
        };
        if (!manual && reason !== 'working') button(buttons, '再接続', reason === 'disconnected' ? reconnect : reload, !initial);
        const input = node(buttons, 'input');
        input.type = 'file';
        input.hidden = true;
        input.accept = '.json,application/json';
        input.id = 'recovery-json-input';
        const choose = button(buttons, initial ? '以前のデータを復元' : 'latest.json / previous.json / protected.json を選んで復元', () => input.click(), !initial);
        choose.id = 'recovery-choose';
        const fileNote = node(dlg, 'p', '最新は latest.json、ひとつ前は previous.json です。両方が使えないときは、手動保管した protected.json や日付付きの保管版を選べます。日時と件数を確認してください。', 'recovery-note');
        if (initial) {
            const start = button(buttons, '新しく始める', () => run(async () => {
                await store.startEmptyLedger();
                dismiss(dlg);
                startApp();
            }), true);
            start.id = 'recovery-start-new';
            buttons.prepend(start);
        }
        if (manual) button(buttons, '閉じる', () => dismiss(dlg));
        if (reason === 'working') button(buttons, '元の管理帳に戻る', () => {
            if (!confirm('別フォルダーでの変更は元の管理帳には反映されません。復旧ファイルを残して元の管理帳を開きますか？')) return;
            rememberWorkingFolder(null);
            location.reload();
        });
        const showFile = async (file, row = null, recheck = null) => {
            preview.replaceChildren();
            message.textContent = 'ファイルを確認しています…';
            const text = await file.text();
            const proof = await checkBackupIntegrity(text, file.name);
            const backup = parseBackup(app, text, file.name);
            message.textContent = '';
            node(preview, 'h3', '復元する内容の確認');
            if (row) {
                node(preview, 'strong', row.label);
                if (row.status !== 'ok') node(preview, 'p', '要確認　' + window.maintenanceRecoveryDiagnostics.messages[row.status], 'recovery-error');
            }
            if (proof) node(preview, 'p', proof.message, proof.legacy ? 'recovery-error' : 'recovery-note');
            else if (!row?.verified) node(preview, 'p', '未照合の旧形式です。保存日時と内容を確認してから復元してください。', 'recovery-note');
            node(preview, 'p', `${file.name}　保存日時 ${formatTime(backup.summary.savedAt)}\n${formatCounts(backup.summary)}\n音声・動画本体 ${backup.mediaCount}件`);
            for (const { name, counts } of backup.summary.byDepartment) {
                node(preview, 'div', `${name}　機械 ${counts.machines}件　履歴 ${counts.history}件　発注 ${counts.partOrders}件　入荷 ${counts.partReceipts}件　ToDo ${counts.localTodos}件`);
            }
            if (backup.tipsDrafts?.drafts.length) node(preview, 'p', `TIPSの下書き ${backup.tipsDrafts.drafts.length}件を、登録済みカードとは別に復元します。`);
            if (backup.stocktakeDrafts?.drafts.length) node(preview, 'p', '棚卸の途中入力も復元します。実棚数は確認後に確定してください。');
                if (backup.memoDrafts?.drafts.length) node(preview, 'p', `日別メモの下書き ${backup.memoDrafts.drafts.length}件も復元します。`);
                if (backup.editDrafts?.drafts.length) node(preview, 'p', `入力途中の下書き ${backup.editDrafts.drafts.length}件も復元します。`);
            if (backup.partial) node(preview, 'p', '軽量版または旧形式です。省略された画像・音声・動画は復元できません。', 'recovery-error');
            node(preview, 'p', 'ファイルにある時点まで戻します。それ以降の入力や、外部リンク先の動画本体は含まれません。');
            const readChoices = app.mountWorkspaceRestoreChoices?.(preview, backup.workspacePreferences);
            const actions = node(preview, 'div', null, 'recovery-actions');
            button(actions, 'この内容で復元', () => run(async () => {
                if (!confirm(`${backup.name} を別の保存領域に復元します。切り替えると未保存の入力は失われます。続けますか？`)) return;
                message.textContent = '復元中です。確認が終わるまで画面を閉じないでください。';
                if (recheck) await recheck();
                try { await restoreSeparateDatabase(app, backup, false, readChoices?.()); }
                catch (error) {
                    throw new Error(`${errorText(error)}\n元のファイルを残しています。接続できない場合は「別フォルダーで復旧」を使えます。`);
                }
                message.textContent = '照合が完了しました。管理帳を開きます。';
                location.reload();
            }), true).id = 'recovery-confirm';
            if (window.showDirectoryPicker) {
                button(actions, '別フォルダーで復旧', () => run(async () => {
                    if (!confirm('選んだフォルダーの下に新しい作業用ファイルを作ります。以降の編集はそこに保存します。再起動時は作業用の latest.json を選び直してください。未保存の入力は失われます。')) return;
                    const parent = await window.showDirectoryPicker({ mode: 'readwrite', id: 'maintenance-recovery' });
                    message.textContent = '作業用のファイルを保存・照合しています…';
                    if (recheck) await recheck();
                    const result = await restoreWorkingFile(app, backup, parent, readChoices?.());
                    await store.waitForSaveQueueIdle();
                    activateWorkingFile(result);
                    dismiss(dlg);
                    if (!window.app) startApp();
                    else {
                        app._latestJsonTarget = null;
                        app._latestJsonStartIn = null;
                        app._lastLatestJsonExport = null;
                        app._lastLatestJsonVerified = null;
                        app._pairWarning = '';
                        app.markBackupFilesVerified(result.file.target);
                        app._generationSchedule = null;
                        app._generationWarning = '';
                        app._saveStatusAlternateCandidate = null;
                        app._latestJsonForcePicker = true;
                        app.closeModal?.();
                        app.currentDate = new Date();
                        app.updateDepartmentUI();
                        app.switchView('calendar');
                        app.updateSaveStatus('saved');
                        showFileBanner();
                    }
                })).id = 'recovery-folder';
                node(preview, 'p', 'IndexedDBが使えない場合は別フォルダーで作業できます。次回はその中の latest.json を選び直します。新しい音声・動画の追加・削除はできません。');
            } else {
                node(preview, 'p', '別フォルダーでの復旧にはフォルダー選択に対応したEdgeまたはChromeが必要です。');
            }
        };
        input.onchange = () => run(async () => {
            const file = input.files[0];
            input.value = '';
            if (!file) return;
            list.replaceChildren();
            await showFile(file);
        });
        window.maintenanceRecoveryDiagnostics?.setupScan(app, { buttons, list, preview, run, showFile, node, button, formatTime });
        if (['drop', 'rollback'].includes(reason) && store.storageBaseline?.total) {
            node(dlg, 'p', '現在の読み込み結果　' + formatSnapshot(store.storageBaseline), 'recovery-note');
            button(dlg, '確認した内容を新しい基準にする', () => run(async () => {
                if (prompt('日時、更新番号、部署の件数と記録IDに問題がなく、入力内容の消失もない場合のみ「確認」と入力してください。現在の読み込み結果を今後の基準として保存し、編集を再開します。') !== '確認') return;
                await store.acceptReviewedState();
                dismiss(dlg);
                startApp();
            }));
        }
        const choice = store.getDatabaseChoice();
        const candidates = node(dlg, 'details', null, 'recovery-diagnostics');
        node(candidates, 'summary', '保存済みの候補を確認');
        for (const [source, row] of Object.entries(store.storageCandidates)) {
            node(candidates, 'p', `${source}　${formatTime(row.savedAt)}\n${formatCounts(row)}`);
            if (row.total && store.db && (store.startupStateSource !== source || reason === 'damaged')) {
                button(candidates, `${source} に切り替え`, () => run(async () => {
                    if (!confirm('保存内容は両方残ります。未保存の入力を破棄して開き直しますか？')) return;
                    await store.selectStorageCandidate(source);
                    location.reload();
                }));
            }
        }
        if (!store.db) node(candidates, 'p', '現在のIndexedDBは開けないため比較できません。');
        const others = [{ name: store.primaryDatabase }, ...choice.entries];
        for (const row of others) {
            if (row.name === choice.active) continue;
            const label = row.name === store.primaryDatabase ? '元の管理帳' : `${row.empty ? '新規作成' : '復元'} ${formatTime(row.time)}`;
            node(candidates, 'p', label + '\n' + formatCounts(store.readSafetySetting('maintenance_last_good_v1:' + row.name, row.summary)));
            button(candidates, 'この管理帳に切り替える', () => run(async () => {
                if (!confirm('未保存の入力は破棄されます。今の保存済みデータを残して切り替えますか？')) return;
                changeDatabase(row.name);
                location.reload();
            }));
        }
        if ((manual || reason === 'missing') && !store.recoveryFile && store.db) {
            button(candidates, '新しい管理帳を作成', () => run(async () => {
                if (prompt('今の管理帳は残ります。新しい空の管理帳を作る場合は「新規」と入力してください。') !== '新規') return;
                await restoreSeparateDatabase(app, { data: new MaintenanceStore().data, summary: {} }, true);
                location.reload();
            }));
        }
        if (reason === 'disconnected') {
            node(dlg, 'p', '入力中の内容はこの画面の後ろに残っています。接続先の内容が変わったときは、再読み込み前に控えてください。');
            button(dlg, '入力中の文字を確認', () => {
                const values = [...document.querySelectorAll('input:not([type]),input[type=text],textarea,[contenteditable=true]')]
                    .filter(el => !dlg.contains(el) && el.getClientRects().length)
                    .map(el => el.value || el.innerText).filter(Boolean);
                node(dlg, 'pre', values.join('\n') || '表示中の入力はありません。', 'recovery-note');
            });
            button(dlg, '再読み込み', reload);
        }
        diagnostics(dlg, app);
        if (initial) {
            // 初めての人が迷わないよう、復旧用の操作はひとつの折りたたみにまとめる。
            const help = document.createElement('details');
            help.className = 'recovery-help';
            node(help, 'summary', '以前のデータが見つからないとき');
            node(help, 'p', '開いたアドレスとブラウザーのプロファイルが、前回と同じか確認してください。');
            const tools = node(help, 'div', null, 'recovery-actions');
            [...buttons.querySelectorAll('button')].filter(el => el.id !== 'recovery-start-new' && el.id !== 'recovery-choose').forEach(el => tools.append(el));
            const rest = [];
            for (let el = candidates; el; el = el.nextElementSibling) rest.push(el);
            help.append(fileNote, ...rest);
            dlg.append(help);
        }
    }

    async function reconnect() {
        window.app?.refreshStorageOverview?.();
        renderConnecting();
        try {
            await store.reconnectDatabase();
            dismiss(document.getElementById('storage-recovery'));
            if (window.app) {
                const dirty = store._saveRequestedRevision !== store._savePersistedRevision;
                window.app.updateSaveStatus(dirty ? 'dirty' : window.app._saveStatusState || 'saved');
                window.app.showToast?.('接続とデータの一致を確認しました。未保存の入力はもう一度保存してください。', 'success');
            }
        } catch (error) {
            showProtection(window.app || Object.create(MaintenanceApp.prototype), 'disconnected', error);
        }
    }
    function showFileBanner() {
        if (!store.recoveryFile) return;
        const msg = document.getElementById('recovery-working-file') || node(document.body, 'div', '', 'recovery-file-banner');
        msg.id = 'recovery-working-file';
        msg.textContent = `別フォルダーで復旧中　次回も ${store.recoveryFile.folder}/latest.json を選択してください。音声・動画の追加・削除不可`;
    }
    window.maintenanceRecovery = {
        connect(start) {
            startApp = start;
            store.onStorageProgress = renderConnecting;
            store.onStorageProtection = reconnect;
        },
        ready() {
            try {
                if (localStorage.getItem(WORKING_FOLDER) && (!store.storageLock || store.storageLock === 'initial')) {
                    store.storageLock = 'working';
                    store.startupSaveSafe = false;
                }
            } catch (_) {}
            if (store.storageLock) showProtection(Object.create(MaintenanceApp.prototype), store.storageLock);
            else {
                dismiss(document.getElementById('storage-recovery'));
                startApp();
            }
        },
        started(app) {
            showFileBanner();
            if (store.db && !store.recoveryFile) {
                if (protectedStatus().warning) app.showToast?.('手動保管の確認から30日以上経過しました。保存状態から確認してください。', 'warning');
                readSchedule().then(schedule => {
                    if (app._generationLoading && !store.recoveryFile && !app._generationSchedule) app._generationSchedule = schedule;
                }).catch(error => { app._generationWarning = errorText(error); })
                    .finally(() => {
                        app._generationLoading = false;
                        app.refreshStorageOverview?.();
                    });
            }
            scheduleGeneration(app);
            document.addEventListener('visibilitychange', () => {
                if (document.visibilityState === 'visible' && !app._generationSchedule?.entries?.[0]?.folder.startsWith(stamp().slice(0, 10))) {
                    scheduleGeneration(app);
                }
            });
            window.addEventListener('maintenance-save-status', event => {
                if (event.detail?.status === 'saved') scheduleGeneration(app);
            });
        },
        setupPanel, parseBackup, digest, assertExportable, checkRevision, verifyCurrentSource, saveBackupPair, readLatestTarget, inspectBackupPair,
        createGeneration, saveProtected, checkProtected, sealBackup, checkBackupIntegrity,
        protectedStatus, waitBeforeProtection, restoreSeparateDatabase, restoreWorkingFile
    };
})();
