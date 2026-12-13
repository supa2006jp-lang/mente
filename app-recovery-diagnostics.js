// This module is also used when the main application could not start.
// No scan writes to a directory, chooses a new save target, or opens a database.
(() => {
    'use strict';
    const generation = /^20\d\d-\d\d-\d\d_\d{6}_[a-f0-9]{8}$/i;
    const backupName = /^(latest(?:-\d+)?|(?:previous|protected)(?:-20\d\d-\d\d-\d\d_\d{6}_[a-f0-9]{8})?)(?: \(\d+\))?\.json$/i;
    const kindOf = name => backupName.test(name) ? name.split(/[ .-]/)[0].toLowerCase() : null;
    const time = value => typeof value === 'string' && Number.isFinite(Date.parse(value))
        ? new Date(value).toISOString() : null;
    const count = value => Number.isSafeInteger(value) && value >= 0 ? value : null;
    const sameFolder = async (dir, known) => {
        if (!dir || !known) return false;
        if (dir === known) return true;
        try { return !!(await dir.isSameEntry?.(known)); }
        catch (_) { return false; }
    };
    const messages = {
        ok: '完全版', partial: '軽量版・メディア不足', legacy: '照合情報のない旧保管版',
        drop: '件数・内容・記録IDの差が大きい', date: '保存日時を要確認',
        empty: '空ファイル', zero: '全記録が0件', invalid: '破損または復元対象外の形式',
        mismatch: '保存時の照合情報と不一致', unreadable: '読み取り不可', changed: '診断後に変更・読み取り不可'
    };

    // Only include files created by the backup/restore commands. Do not explore
    // arbitrary user subdirectories, even when the root is a whole drive.
    async function collectFolder(app, root) {
        const files = [];
        let skipped = 0;
        const target = app.getBackupTarget?.();
        const schedule = app._generationSchedule;
        async function visit(dir, prefix) {
            const pair = await sameFolder(dir, target?.dir) ? target : null;
            const scheduled = await sameFolder(dir, schedule?.dir);
            for await (const handle of dir.values()) {
                const name = handle.name;
                if (handle.kind === 'file' && kindOf(name)) {
                    const expected = name === 'latest.json' ? pair?.hash : name === 'previous.json' ? pair?.previousHash : null;
                    files.push({ handle, name, label: prefix + name, expected, kind: kindOf(name) });
                } else if (handle.kind === 'directory') {
                    try {
                        if (!prefix && name === 'メンテ管理帳_世代保存') {
                            await visit(handle, name + '/');
                        } else if (generation.test(name) || (!prefix && name.startsWith('管理帳_復旧_') && generation.test(name.slice('管理帳_復旧_'.length)))) {
                            const entry = scheduled && schedule.entries?.find(item => item.folder === name);
                            const latest = await handle.getFileHandle('latest.json');
                            files.push({ handle: latest, name: 'latest.json', label: prefix + name + '/latest.json',
                                expected: entry?.hash, kind: generation.test(name) ? 'generation' : 'working' });
                        }
                    } catch (_) { skipped++; }
                }
            }
        }
        await visit(root, '');
        return { files, skipped };
    }

    async function inspectFile(app, file) {
        const recovery = window.maintenanceRecovery;
        const result = { ...file, total: null, savedAt: null, verified: false, available: false };
        let bytes, text;
        try {
            bytes = await file.handle.getFile();
            if (!bytes.size) return { ...result, status: 'empty' };
            result.hash = await recovery.digest(bytes);
            if (file.expected && file.expected !== result.hash) return { ...result, status: 'mismatch' };
            text = await bytes.text();
        } catch (_) { return { ...result, status: 'unreadable' }; }
        let proof;
        try { proof = await recovery.checkProtected(text, file.name, result.hash); }
        catch (_) { return { ...result, status: 'mismatch' }; }
        try {
            const { summary, partial } = recovery.parseBackup(app, text, file.name);
            const savedAt = time(summary.savedAt);
            const changed = store.getStorageDrop(store.lastKnownGood, summary);
            const status = partial ? 'partial' : proof?.legacy ? 'legacy' : changed ? 'drop'
                : !savedAt || Date.parse(savedAt) > Date.now() + 300000 ? 'date' : 'ok';
            return { ...result, total: summary.total, savedAt, status, available: true,
                verified: !!(file.expected || proof?.seal) };
        } catch (error) {
            if (error.code === 'EMPTY_BACKUP') return { ...result, total: 0, savedAt: time(error.savedAt), status: 'zero' };
            return { ...result, status: 'invalid' };
        }
    }

    // One file at a time. The list keeps handles and digests, never decoded media
    // or ledger records. A selection is re-read and validated before preview.
    async function scan(app, source, progress = () => {}) {
        const { files, skipped } = Array.isArray(source)
            ? { files: source.filter(file => kindOf(file.name)).map(file => ({
                name: file.name, label: file.name, kind: kindOf(file.name), handle: { getFile: () => file }
            })), skipped: 0 }
            : await collectFolder(app, source);
        const rows = [];
        for (const file of files) {
            progress(rows.length + 1, files.length);
            rows.push(await inspectFile(app, file));
        }
        // On a PC without a local checkpoint a tiny but syntactically valid
        // snapshot must not outrank a substantially fuller backup.
        let peak = 0;
        for (const row of rows) if (row.status === 'ok') peak = Math.max(peak, row.total);
        for (const row of rows) {
            if (row.status === 'ok' && peak >= 5 && row.total * 2 <= peak) row.status = 'drop';
        }
        const rank = row => row.status === 'ok' ? 0 : row.available ? 1 : 2;
        rows.sort((a, b) => rank(a) - rank(b) || (b.savedAt || '').localeCompare(a.savedAt || '')
            || Number(b.verified) - Number(a.verified) || b.total - a.total || a.label.localeCompare(b.label));
        if (rows[0]?.status === 'ok') rows[0].recommended = true;
        return { rows, skipped };
    }

    async function reopen(row) {
        if (row.available) {
            try {
                const file = await row.handle.getFile();
                if (row.hash === await window.maintenanceRecovery.digest(file)) return file;
            } catch (_) { /* a moved or deleted file also requires a new scan */ }
        }
        throw new Error('診断後にファイルが変更されたか、読み取れなくなりました。もう一度診断してください。');
    }

    // Error messages may contain operator/department names, paths, and pieces
    // of an invalid JSON file. Only export known categories and typed values.
    const phases = new Set([
        '起動時の接続失敗', '起動時の再読込完了', '起動保護', '使用中の接続切断', 'IndexedDBに再接続',
        '再接続失敗', '再照合完了・編集再開', '再照合失敗', '保存失敗', '全件消失を検知・保存を停止',
        '記録の一斉空欄化を検知・保存を停止', '記録IDの大量変更を検知・保存を停止',
        '少数の記録IDの入れ替わり・保存を停止', '記録の減少を検知・保存を停止',
        '手動保管版を保存・照合済み', '手動保管を中止', '世代保存・照合完了', '世代保存失敗',
        '完全バックアップ出力中止', '別の管理帳を新規作成', '別の保存領域に復元・再照合済み',
        '復旧用の別ファイルで作業開始', '復元・切替を中止'
    ]);
    const errorTypes = new Set([
        'AbortError', 'DataError', 'DataCloneError', 'ConstraintError', 'InvalidStateError', 'NotReadableError',
        'NotFoundError', 'NotAllowedError', 'QuotaExceededError', 'SecurityError', 'TransactionInactiveError',
        'ReadOnlyError', 'UnknownError', 'VersionError', 'TimeoutError', 'SyntaxError', 'TypeError', 'Error'
    ]);
    function classify(reason) {
        if (typeof reason !== 'string' || !reason) return null;
        const type = reason.split(' / ', 1)[0];
        let category = 'その他';
        if (/disconnected|connection (?:was )?(?:lost|closed)|切断|接続が.+切れ/i.test(reason)) category = '接続切断';
        else if (/quota|disk full|no space|容量不足|空き容量|容量が不足/i.test(reason)) category = '容量関連';
        else if (/timeout|timed out|応答がありません/i.test(reason)) category = '応答待ち時間超過';
        else if (/別のタブ|他のタブ|blocked/i.test(reason)) category = 'タブ間競合';
        else if (/securityerror|notallowed|permission|許可/i.test(reason)) category = '権限関連';
        else if (/照合|一致|破損/.test(reason)) category = '照合関連';
        return { 種別: errorTypes.has(type) ? type : '不明', 分類: category };
    }
    const capacity = value => ({
        使用バイト: count(value?.usage), 上限バイト: count(value?.quota)
    });
    function describeEvent(row) {
        return {
            発生日時: time(row?.at), 処理: phases.has(row?.phase) ? row.phase : 'その他',
            接続試行番号: count(row?.attempt), エラー: classify(row?.reason),
            前回件数: count(row?.previous), 今回件数: count(row?.current),
            保存方式: ['indexeddb', 'localStorage', 'file', 'default'].includes(row?.source) ? row.source : null,
            ブラウザー容量: capacity(row)
        };
    }
    const fileStates = {
        ok: '一致', pending: '更新待ち', missing: 'ファイルなし', empty: '空ファイル', different: '不一致',
        permission: '許可が必要', unreadable: '読み取り不可', uncertain: '時点不明', unknown: '照合記録なし',
        unlinked: '保存先未接続', writeFailed: '保存失敗', checking: '確認中', none: '未出力', uncreated: '未作成'
    };
    const locks = {
        initial: '初回確認', missing: 'データ未確認', working: '別フォルダー復旧待ち',
        unavailable: '接続不可', damaged: '読み取り異常', drop: 'データ減少・内容変化',
        rollback: '旧データ検出', disconnected: '接続切断', connecting: '接続中'
    };
    const lookup = (table, key) => typeof key === 'string' && Object.hasOwn(table, key) ? table[key] : '未確認';
    const scans = new WeakMap();
    function rememberScan(app, result) {
        if (!result) { scans.delete(app); return; }
        const kinds = { latest: '最新', previous: '前回', protected: '手動保管', generation: '世代保存', working: '復旧用' };
        scans.set(app, {
            診断日時: new Date().toISOString(), 読取不可フォルダー数: count(result.skipped),
            結果: result.rows.map(row => ({
                種類: lookup(kinds, row.kind), 保存日時: time(row.savedAt), 件数: count(row.total),
                判定: lookup(messages, row.status), 照合済み: !!row.verified, 推奨: !!row.recommended
            }))
        });
    }
    async function buildReport(app) {
        let estimate;
        try { estimate = await navigator.storage?.estimate?.(); } catch (_) { /* optional on a broken profile */ }
        await app.refreshPersistentStorageStatus?.();
        app.recordCapacitySample?.(estimate);
        const point = app.getBackupRevision?.();
        const build = document.querySelector('meta[name="maintenance-build"]')?.content;
        const attempts = count(store.storageAttempts);
        const receipt = store.readProtectedReceipts()[0];
        const verified = app._lastLatestJsonVerified || store.readSafetySetting(app.backupStatusKey('maintenance_latest_json_verified_v1'));
        // Before startup completes, an inaccessible handle is not evidence that
        // a backup was never created. Keep historical verification separate.
        const pair = store.storageLock && !app._backupFileCheck ? null : app.getBackupFileStatus();
        const entries = app._generationSchedule?.entries;
        const events = Array.isArray(store.storageEvents) ? store.storageEvents.slice(0, 30) : [];
        const failure = store.lastStorageError || store.storageWarning;
        return {
            形式: 'メンテ管理帳 障害診断 v2', 出力日時: new Date().toISOString(),
            ...app.getProtectionHistory?.(),
            アプリ版: /^\d{8}-maintenance\d+$/.test(build) ? build : null,
            注記: '時刻はUTC。容量はブラウザーの推定値です。Cドライブの空き容量は取得していません。nullは記録なし、または取得不可です。',
            接続: {
                状態: store.storageLock ? lookup(locks, store.storageLock) : store.recoveryFile ? '復旧ファイル' : store.db ? '接続中（正常）' : '未接続',
                試行回数: attempts, うち再試行: attempts === null ? null : Math.max(0, attempts - 1),
                直近エラー: failure ? classify([failure.name, failure.message].join(' / ')) : null
            },
            本体: {
                前回正常保存日時: time(store.lastKnownGood?.savedAt), 前回正常件数: count(store.lastKnownGood?.total),
                読込件数: count(store.storageBaseline?.total), 比較基準の保存に警告: !!store.checkpointWarning
            },
            ブラウザー容量: capacity(estimate),
            バックアップ: {
                最終照合保存日時: point?.at ?? null, 最終照合保存の種類: point?.kind ?? null,
                照合時の更新番号: point?.sequence ?? null, 最終バックアップ以降の更新回数: point?.delta ?? null,
                更新回数の基準: store.storageLock ? '前回の正常保存まで' : '本体の保存済み更新番号まで',
                最新: lookup(fileStates, pair?.latest.state), 前回: lookup(fileStates, pair?.previous.state),
                二重保存の確認日時: time(pair?.checkedAt), 二重保存の警告: pair ? !!app._pairWarning : null,
                完全版の最終検証日時: time(verified?.at), 検証時の件数: count(verified?.total),
                手動保管日時: time(receipt?.at), 手動保管の件数: count(receipt?.total), 手動保管の照合日時: time(receipt?.checkedAt),
                世代保存数: count(entries?.length), 最終世代保存日時: time(entries?.[0]?.at),
                世代保存の警告: app._generationWarning ? true : entries ? false : null,
                一括診断: scans.get(app) || null
            },
            接続と障害の履歴: events.map(describeEvent)
        };
    }
    async function download(app) {
        const report = await buildReport(app);
        const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
        const link = document.createElement('a');
        link.download = 'maintenance-diagnostics-' + report.出力日時.replace(/\D/g, '') + '.json';
        link.href = URL.createObjectURL(blob);
        try { document.body.appendChild(link); link.click(); }
        finally { link.remove(); setTimeout(() => URL.revokeObjectURL(link.href), 10000); }
    }
    function setupScan(app, { buttons, list, preview, run, showFile, node, button, formatTime }) {
        const multiple = node(buttons, 'input');
        multiple.hidden = true;
        multiple.type = 'file';
        multiple.accept = '.json';
        multiple.multiple = true;
        const diagnose = async source => {
            preview.replaceChildren();
            list.replaceChildren();
            rememberScan(app, null);
            const status = node(list, 'p', 'バックアップを探しています…');
            status.setAttribute('role', 'status');
            let cancelled = false;
            const cancel = button(list, '診断を中止', () => { cancelled = true; });
            let result;
            try {
                result = await scan(app, source, (index, total) => {
                    if (cancelled || !list.isConnected) throw new Error('cancel');
                    status.textContent = '読み取り専用で診断中　' + index + ' / ' + total + ' ファイル';
                });
            } catch (_) {
                status.textContent = cancelled ? '診断を中止しました。' : 'フォルダーを読み取れません。アクセス許可を確認し、もう一度選んでください。';
                return;
            } finally { cancel.remove(); }
            if (cancelled || !list.isConnected) { status.textContent = '診断を中止しました。'; return; }
            rememberScan(app, result);
            const rows = result.rows;
            const found = rows.filter(row => row.available).length;
            status.textContent = rows.length ? rows.length + 'ファイルを診断　復元候補 ' + found + '件'
                : '対象のバックアップが見つかりません。保存先を選び直してください。';
            if (result.skipped) node(list, 'p', '読み取れない世代・復旧フォルダー　' + result.skipped + '件', 'recovery-error');
            if (!rows.length) return;
            node(list, 'p', rows.some(row => row.recommended) ? '推奨は、異常が見つからない完全版のうち保存日時が最も新しいものです。'
                : '推奨できる完全版はありません。別の保存先も確認してください。', 'recovery-scan-hint');
            const items = node(list, 'div', null, 'recovery-scan-items');
            for (const row of rows) {
                const item = node(items, 'div', null, 'recovery-scan-item');
                item.dataset.state = row.recommended ? 'best' : !row.available ? 'bad' : row.status === 'ok' ? 'ok' : 'warn';
                const body = node(item, 'div');
                node(body, 'strong', row.label);
                const size = row.total === null ? '件数不明' : row.total.toLocaleString() + '件';
                node(body, 'div', formatTime(row.savedAt) + '　' + size);
                const label = row.recommended ? '推奨' : !row.available ? '復元不可' : row.status === 'ok' ? '候補' : '要確認';
                const check = row.available ? row.verified ? '・照合済み' : '・形式確認のみ' : '';
                node(body, 'span', label + '　' + messages[row.status] + check);
                if (!row.available) continue;
                const recheck = async () => {
                    try { return await reopen(row); }
                    catch (error) {
                        row.status = 'changed';
                        row.verified = row.available = row.recommended = false;
                        rememberScan(app, result);
                        preview.replaceChildren();
                        list.replaceChildren();
                        throw error;
                    }
                };
                const select = button(item, '内容を確認', () => run(async () => {
                    preview.replaceChildren();
                    for (const el of items.querySelectorAll('[aria-current]')) el.removeAttribute('aria-current');
                    await showFile(await recheck(), row, recheck);
                    item.setAttribute('aria-current', 'true');
                    preview.scrollIntoView({ block: 'nearest' });
                }), row.recommended);
                select.setAttribute('aria-label', row.label + ' の内容を確認');
            }
        };
        multiple.onchange = () => {
            const files = Array.from(multiple.files);
            multiple.value = '';
            if (files.length) run(() => diagnose(files));
        };
        const choose = button(buttons, 'バックアップを一括診断', () => {
            if (!window.showDirectoryPicker) { multiple.click(); return; }
            run(async () => {
                let dir;
                try { dir = await window.showDirectoryPicker({ mode: 'read', id: 'maintenance-scan' }); }
                catch (error) { if (error.name === 'AbortError') return; throw error; }
                await diagnose(dir);
            });
        });
        choose.id = 'recovery-scan';
        choose.title = window.showDirectoryPicker ? 'フォルダーを選択して読み取り専用で確認' : '複数のバックアップJSONを選択して確認';
    }

    window.maintenanceRecoveryDiagnostics = { messages, scan, reopen, rememberScan, buildReport, download, setupScan };
})();
