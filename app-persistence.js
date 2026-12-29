(function () {
    if (typeof MaintenanceApp === 'undefined') return;

    class MaintenanceAppPersistenceMethods extends MaintenanceApp {
    getSeparateMediaReferenceKeys(data = store.data) {
        const keys = new Set();
        const visited = new WeakSet();
        const visit = value => {
            if (!value || typeof value !== 'object' || visited.has(value)) return;
            visited.add(value);
            if (typeof value.recordedAudioKey === 'string' && value.recordedAudioKey) keys.add(value.recordedAudioKey);
            if (typeof value.mediaKey === 'string' && value.mediaKey
                && !['local-handle', 'url', 'youtube'].includes(value.sourceType)) keys.add(value.mediaKey);
            Object.values(value).forEach(visit);
        };
        for (const [deptId, dept] of Object.entries(data?.deptData || {})) {
            for (const video of dept?.photoManagerVideos || []) {
                if (video?.id != null && video.id !== '' && !video.sourceType) keys.add(`video:${deptId}:${String(video.id)}`);
            }
            visit(dept);
        }
        if (!data?.deptData) visit(data);
        return keys;
    }

    hasSeparateMediaReferences(data = store.data) {
        return this.getSeparateMediaReferenceKeys(data).size > 0;
    }

    async blobToBackupBase64(blob) {
        if (typeof FileReader !== 'undefined') {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => {
                    const result = String(reader.result || '');
                    const separator = result.indexOf(',');
                    if (separator < 0) reject(new Error('メディアをJSONへ変換できませんでした。'));
                    else resolve(result.slice(separator + 1));
                };
                reader.onerror = () => reject(reader.error || new Error('メディアを読み込めませんでした。'));
                reader.onabort = () => reject(new Error('メディアの読み込みが中断されました。'));
                reader.readAsDataURL(blob);
            });
        }
        if (typeof btoa !== 'function' || typeof blob?.arrayBuffer !== 'function') {
            throw new Error('メディアをJSONへ変換できないブラウザーです。');
        }
        const bytes = new Uint8Array(await blob.arrayBuffer());
        const chunks = [];
        for (let offset = 0; offset < bytes.length; offset += 24576) {
            const slice = bytes.subarray(offset, offset + 24576);
            let binary = '';
            for (const byte of slice) binary += String.fromCharCode(byte);
            chunks.push(btoa(binary));
        }
        return chunks.join('');
    }

    async collectCompleteBackupMediaEntries(dataSnapshot = store.data, { referencedOnly = false } = {}) {
        const referenceKeys = this.getSeparateMediaReferenceKeys(dataSnapshot);
        if (referencedOnly && !referenceKeys.size) return [];
        if (typeof store.loadMediaBlob !== 'function' || (!referencedOnly && typeof store.listMediaEntries !== 'function')) {
            if (referenceKeys.size) throw new Error('音声・動画の保存領域を確認できません。');
            return [];
        }
        if (!store.db && !store.recoveryFile && referenceKeys.size) {
            throw new Error('別保存の音声・動画領域を開けないため、完全バックアップを作成できません。保存状態を確認してください。');
        }
        const descriptors = referencedOnly ? Array.from(referenceKeys, key => ({ key })) : await store.listMediaEntries();
        const entries = [];
        for (const item of descriptors || []) {
            const key = String(item?.key || '');
            if (!key || key.startsWith(store.DURABLE_IMAGE_MEDIA_PREFIX || 'image:')) continue;
            const blob = await store.loadMediaBlob(key);
            // File handles and external URL links do not contain a local Blob.
            if (!blob) continue;
            entries.push({
                key,
                type: blob.type || item.type || 'application/octet-stream',
                size: blob.size,
                base64: await this.blobToBackupBase64(blob)
            });
        }
        const present = new Set(entries.map(entry => entry.key));
        const missing = [...referenceKeys].filter(key => !present.has(key));
        if (missing.length) {
            throw new Error(`参照中の音声・動画 ${missing.length}件が保存領域に見つかりません。完全バックアップを作成できません。`);
        }
        return entries;
    }

    backupDraftWarning(drafts, memos) {
        const extra = drafts.length > 3 ? [`ほか${drafts.length - 3}件`] : [];
        return [...drafts.slice(0,3), ...extra, this.memoDraftBackupWarning?.(memos)].filter(Boolean).join('\n');
    }

    async buildCompleteBackupJson(data, options) {
        const payload = typeof data === 'string' ? JSON.parse(data) : data;
        const entries = await this.collectCompleteBackupMediaEntries(payload.mainData || payload, options);
        // A department transfer, initialization file or lightweight export must not carry private drafts.
        const includeDrafts = payload.mainData?.deptData && !options?.referencedOnly && payload.type !== 'single_department_backup'
            && payload.type !== 'maintenance_initialization_json' && payload.imageExportMeta?.mode !== 'light';
        const warnings = options?.draftWarnings;
        const tipsDrafts = includeDrafts && await this.collectTipsDraftBackup?.(store,warnings,new Set(entries.map(item => item.key)));
        const editDrafts = includeDrafts && this.collectEditDraftBackup?.();
        const stockWarnings = warnings || [];
        const stocktakeDrafts = includeDrafts ? this.collectStocktakeBackup?.(store,stockWarnings) : undefined;
        if (!warnings && stockWarnings.length) throw new Error(stockWarnings.join('\n') + '\nデータ出力で救出用ファイルを保存できます。');
        const memoWarnings = options?.memoWarnings || [];
        const memoDrafts = includeDrafts && options?.includeMemoDrafts !== false ? this.collectMemoDraftBackup?.(store,memoWarnings) : null;
        if (memoWarnings.length && !options?.memoWarnings) this.showToast?.(this.memoDraftBackupWarning(memoWarnings),'warning');
        const workspacePreferences = includeDrafts ? this.collectWorkspacePreferences?.() : undefined;
        if (tipsDrafts) this.assertEmbeddedMediaReferences(this.getSeparateMediaReferenceKeys(tipsDrafts), entries.map(item => item.key));
        const rescueCount = warnings ? warnings.length + memoWarnings.length : 0;
        return JSON.stringify({ ...payload, embeddedMedia: { version: 1, entries }, draftRescueCount:rescueCount || undefined,
            tipsDrafts: tipsDrafts || undefined, editDrafts: editDrafts || undefined, stocktakeDrafts: stocktakeDrafts || undefined, memoDrafts: memoDrafts || undefined, workspacePreferences });
    }

    inspectEmbeddedMedia(manifest) {
        if (manifest == null) return { present: false, entries: [], count: 0, bytes: 0 };
        if (manifest.version !== 1 || !Array.isArray(manifest.entries)) {
            throw new Error('音声・動画バックアップの形式が正しくありません。');
        }
        const seen = new Set();
        let bytes = 0;
        for (const entry of manifest.entries) {
            if (!entry || typeof entry !== 'object' || typeof entry.key !== 'string'
                || !entry.key || entry.key.startsWith('maintenance_')
                || entry.key.startsWith(store.DURABLE_IMAGE_MEDIA_PREFIX || 'image:')
                || entry.key.length > 250 || seen.has(entry.key)
                || typeof entry.base64 !== 'string' || typeof entry.type !== 'string'
                || !Number.isSafeInteger(entry.size) || entry.size < 0 || entry.size > 100 * 1024 * 1024
                || entry.base64.length !== Math.ceil(entry.size / 3) * 4
                || !/^[A-Za-z0-9+/]*={0,2}$/.test(entry.base64)) {
                throw new Error('音声・動画バックアップに不正な項目があります。');
            }
            seen.add(entry.key);
            bytes += entry.size;
        }
        return { present: true, entries: manifest.entries, count: manifest.entries.length, bytes };
    }

    assertEmbeddedMediaReferences(referenceKeys, mediaKeys) {
        const included = new Set(mediaKeys);
        const missing = [...referenceKeys].filter(key => !included.has(key));
        if (missing.length) {
            throw new Error(`バックアップ内の主データが参照する音声・動画 ${missing.length}件の本体が含まれていません。`);
        }
    }

    decodeEmbeddedMedia(manifest) {
        const info = this.inspectEmbeddedMedia(manifest);
        if (!info.count) return [];
        if (typeof atob !== 'function') throw new Error('音声・動画を復元できないブラウザーです。');
        return info.entries.map(entry => {
            const parts = [];
            for (let offset = 0; offset < entry.base64.length; offset += 1048576) {
                const binary = atob(entry.base64.slice(offset, offset + 1048576));
                const bytes = new Uint8Array(binary.length);
                for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
                parts.push(bytes);
            }
            const blob = new Blob(parts, { type: entry.type });
            if (blob.size !== entry.size) throw new Error(`音声・動画「${entry.key}」の容量が一致しません。`);
            return { key: entry.key, value: { blob, size: blob.size, type: blob.type, updatedAt: Date.now() } };
        });
    }

    readMediaRecords(keys) {
        if (!keys.length) return Promise.resolve([]);
        if (!store.db) return Promise.reject(new Error('音声・動画の保存先を開けません。'));
        return new Promise((resolve, reject) => {
            try {
                const transaction = store.db.transaction(store.MEDIA_STORE_NAME, 'readonly');
                const objectStore = transaction.objectStore(store.MEDIA_STORE_NAME);
                const records = keys.map(key => ({ key, value: undefined }));
                keys.forEach((key, index) => {
                    const request = objectStore.get(key);
                    request.onsuccess = () => { records[index].value = request.result; };
                });
                transaction.oncomplete = () => resolve(records);
                transaction.onerror = () => reject(transaction.error || new Error('既存の音声・動画を読み込めませんでした。'));
                transaction.onabort = () => reject(transaction.error || new Error('既存の音声・動画を読み込めませんでした。'));
            } catch (error) { reject(error); }
        });
    }

    async ensureMediaRestoreCapacity(incoming, previous) {
        if (typeof navigator === 'undefined' || typeof navigator.storage?.estimate !== 'function') return;
        let estimate;
        try { estimate = await navigator.storage.estimate(); }
        catch (error) { console.warn('保存容量を確認できませんでした。', error); return; }
        const free = Number(estimate?.quota) - Number(estimate?.usage);
        if (!Number.isFinite(free)) return;
        const incomingBytes = incoming.reduce((sum, record) => sum + (record.value?.blob?.size || 0), 0);
        const previousBytes = previous.reduce((sum, record) => sum + (record.value?.blob?.size || 0), 0);
        const required = Math.max(0, incomingBytes - previousBytes);
        if (free < required) {
            throw new Error(`音声・動画の復元に必要な空き容量が不足しています（必要 約${this.formatExportBytes(required)}、空き 約${this.formatExportBytes(free)}）。`);
        }
    }

    writeMediaRecords(records) {
        store.assertStorageWritable?.();
        if (!records.length) return Promise.resolve();
        if (!store.db) return Promise.reject(new Error('音声・動画の保存先を開けません。'));
        return new Promise((resolve, reject) => {
            try {
                const transaction = store.db.transaction(store.MEDIA_STORE_NAME, 'readwrite');
                const objectStore = transaction.objectStore(store.MEDIA_STORE_NAME);
                records.forEach(record => {
                    if (record.value === undefined) objectStore.delete(record.key);
                    else objectStore.put(record.value, record.key);
                });
                transaction.oncomplete = () => resolve();
                transaction.onerror = () => reject(transaction.error || new Error('音声・動画を保存できませんでした。'));
                transaction.onabort = () => reject(transaction.error || new Error('音声・動画を保存できませんでした。'));
            } catch (error) { reject(error); }
        });
    }

    getImportPreviewInfo(jsonText, fileName = '', { verifyFullBackup = false } = {}) {
        const imported = JSON.parse(jsonText);
        if (!imported || typeof imported !== 'object' || Array.isArray(imported)) {
            throw new Error('JSONの全体がデータ形式ではありません。');
        }
        const packedImageIssues = store.getPackedImageDataIssues?.(imported) || [];
        if (packedImageIssues.length) {
            throw new Error(`画像データの形式に問題があります: ${packedImageIssues.slice(0, 3).join(' / ')}`);
        }
        const mediaBackup = this.inspectEmbeddedMedia(imported?.embeddedMedia);
        const dataToLoad = imported.mainData || imported;
        const drafts = imported.tipsDrafts ? this.inspectTipsDraftBackup(imported.tipsDrafts, imported.mainData) : [];
        const edits = imported.editDrafts != null ? this.inspectEditDraftBackup(imported.editDrafts, imported.mainData) : [];
        if (imported.memoDrafts != null && (!mediaBackup.present || imported.type === 'single_department_backup'
            || imported.type === 'maintenance_initialization_json' || imported.imageExportMeta?.mode === 'light')) {
            throw new Error('日別メモの下書きは全部署の完全バックアップから取り込んでください。');
        }
        const memoDrafts = imported.memoDrafts != null ? this.inspectMemoDraftBackup(imported.memoDrafts, imported.mainData) : [];
        const counts = imported.stocktakeDrafts != null ? this.inspectStocktakeBackup(imported.stocktakeDrafts, imported.mainData) : [];
        if (imported.stocktakeDrafts != null && (!mediaBackup.present || imported.type === 'single_department_backup'
            || imported.type === 'maintenance_initialization_json' || imported.imageExportMeta?.mode === 'light')) {
            throw new Error('棚卸の一時保存は全部署の完全バックアップから取り込んでください。');
        }
        if (edits.length && (imported.type === 'single_department_backup' || imported.type === 'maintenance_initialization_json'
            || imported.imageExportMeta?.mode === 'light')) throw new Error('この形式では入力途中の下書きを取り込めません。');
        if (drafts.length) {
            if (imported.type === 'single_department_backup' || imported.type === 'maintenance_initialization_json'
                || imported.imageExportMeta?.mode === 'light') throw new Error('この形式ではTIPSの下書きを取り込めません。');
            this.assertEmbeddedMediaReferences(this.getSeparateMediaReferenceKeys(imported.tipsDrafts), mediaBackup.entries.map(item => item.key));
        }
        const incomingDepartments = imported.type === 'single_department_backup' ? [imported.data]
            : dataToLoad.deptData ? Object.values(dataToLoad.deptData) : [dataToLoad];
        let legacyReceipts = 0;
        for (const department of incomingDepartments) {
            if (department?.partOrders?.length || department?.partStockMovements?.length) {
                legacyReceipts += MaintenanceStore.normalizePartOrders(department, true);
            }
        }
        if (imported?.type !== 'single_department_backup') {
            const dataIssues = store.getStoredDataShapeIssues?.(dataToLoad) || [];
            if (dataIssues.length) {
                throw new Error(`取込データの形式に問題があります: ${dataIssues.slice(0, 3).join(' / ')}`);
            }
        }
        store.getImportedSkillUpdates?.(imported);
        const incomingMediaReferenceKeys = [...this.getSeparateMediaReferenceKeys(dataToLoad)];
        if (mediaBackup.present) {
            this.assertEmbeddedMediaReferences(incomingMediaReferenceKeys, mediaBackup.entries.map(entry => entry.key));
        }
        const fullDepartmentBackup = imported.type !== 'single_department_backup' && !!(dataToLoad.deptData || dataToLoad.departments);
        if (verifyFullBackup) {
            if (!fullDepartmentBackup || imported.type === 'maintenance_initialization_json'
                || !store.isStoredRecord(dataToLoad.deptData) || !Object.keys(dataToLoad.deptData).length) {
                throw new Error('全部署のデータを含む復元用バックアップJSONを選択してください。');
            }
            const missing = (dataToLoad.departments || []).find(dept => !Object.hasOwn(dataToLoad.deptData, dept.id));
            if (missing) throw new Error(`部署「${missing.name || missing.id}」の復元用データがありません。`);
            store.assertImportedStateShape(dataToLoad);
        }
        const legacyState = !fullDepartmentBackup && imported.type !== 'single_department_backup'
            ? store.buildLegacyDepartmentImport(dataToLoad) : null;
        const projected = legacyState || dataToLoad;
        if (fullDepartmentBackup || legacyState) {
            if (!verifyFullBackup) store.normalizeImportedState?.(projected);
            store.initializeDepartmentSkills?.(projected, imported.mainData ? imported : {}, verifyFullBackup ? {} : store.data.deptData);
        }
        const currentDeptId = store.data.currentDepartmentId || 'dept_default';
        const incomingDeptId = projected.currentDepartmentId
            || Object.keys(projected.deptData || {})[0]
            || 'dept_default';
        const incomingDept = (imported.type === 'single_department_backup' && imported.data) || projected.deptData?.[incomingDeptId]
            || projected.deptData?.dept_default
            || dataToLoad
            || {};
        const currentDept = store.activeData || {};
        const countDept = (dept = {}, fallback = {}) => ({
            machines: (dept.machines || []).length,
            tasks: (dept.tasks || []).length,
            history: (dept.history || []).length,
            parts: (dept.partsMaster || []).length,
            partSuppliers: (dept.partSuppliers || []).length,
            partOrders: (dept.partOrders || []).length,
            partStockMovements: (dept.partStockMovements || []).length,
            categories: (dept.machineCategories || []).length,
            workers: store.getWorkers(dept).length,
            memos: Object.keys(dept.memos || {}).length,
            todos: (dept.localTodos || []).length,
            skillEvaluations: Object.values(dept.skillEvaluations ?? fallback.skillEvaluations ?? {}).reduce((sum, ratings) => sum + Object.keys(ratings || {}).length, 0),
            manualSkills: (dept.manualSkills ?? fallback.manualSkills ?? []).length
        });
        const incomingDeptName = (projected.departments || []).find(d => String(d.id) === String(incomingDeptId))?.name
            || imported.departmentName
            || '不明';
        const currentDeptName = store.data.departments.find(d => String(d.id) === String(currentDeptId))?.name || '現在の部署';
        const deptNameMismatch = !!(incomingDeptName && currentDeptName && incomingDeptName !== '不明' && currentDeptName !== '現在の部署' && incomingDeptName !== currentDeptName);
        let currentCounts = countDept(currentDept), incomingCounts = countDept(incomingDept, imported);
        const departmentDiff = [];
        if (fullDepartmentBackup) {
            const names = state => {
                const map = new Map((state.departments || []).map(dept => [String(dept.id), dept.name || String(dept.id)]));
                for (const id of Object.keys(state.deptData || {})) if (!map.has(id)) map.set(id, id);
                return map;
            };
            const before = names(store.data), after = names(dataToLoad);
            for (const id of new Set([...before.keys(), ...after.keys()])) {
                const dept = dataToLoad.deptData[id] || {};
                const previous = store.data.deptData?.[id] || {};
                departmentDiff.push({ id, beforeName: before.get(id) ?? null, afterName: after.get(id) ?? null,
                    currentCounts: countDept(previous), incomingCounts: countDept(dept) });
            }
            const total = side => Object.fromEntries(Object.keys(currentCounts).map(key => [key,
                departmentDiff.reduce((sum, dept) => sum + dept[side][key], 0)]));
            currentCounts = total('currentCounts');
            incomingCounts = total('incomingCounts');
        }
        let typeLabel = mediaBackup.present ? '音声・動画を含む完全バックアップ' : '全データJSON';
        let dangerLabel = '現在の全データを置き換えます';
        if (imported?.type === 'maintenance_initialization_json') {
            typeLabel = imported.initializationModeLabel || '初期化用JSON';
            dangerLabel = `初期化用JSON: ${typeLabel}`;
        } else if (legacyState) {
            typeLabel = '旧形式の部署データ';
            dangerLabel = `「${currentDeptName}」の設備・点検予定・履歴などを置き換えます。`
                + '部品・業者・発注・入出庫履歴も対象です。ファイルにない項目は空になります。'
                + (dataToLoad.settings ? 'ファイル内の共通設定も適用します。' : '');
        } else if (imported?.type === 'single_department_backup') {
            typeLabel = '部署単体バックアップ';
            dangerLabel = '全データ取込ではなく「部署取込」向けのファイルです';
        }
        if (legacyReceipts) {
            dangerLabel += '　入荷明細のない繰越分を含む注文が' + legacyReceipts + '件あります。繰越分は累計のみに残し、日別集計・入荷訂正の対象外とします。';
        }
        return {
            jsonText,
            fileName,
            sourceRevision: store._saveRequestedRevision,
            incomingDeptId,
            incomingDeptName,
            currentDeptName,
            deptNameMismatch,
            typeLabel,
            dangerLabel,
            isInitialJson: imported?.type === 'maintenance_initialization_json',
            isSingleDept: imported?.type === 'single_department_backup',
            isLegacyDepartment: !!legacyState,
            mediaBackup: { present: mediaBackup.present, count: mediaBackup.count, bytes: mediaBackup.bytes },
            draftRescueCount: Number.isSafeInteger(imported?.draftRescueCount) && imported.draftRescueCount > 0 ? imported.draftRescueCount : 0,
            tipsDraftCount: drafts.length, tipsPartialCount: drafts.filter(d => d.entry.partial).length,
            editDraftCount: edits.length, memoDraftCount:memoDrafts.length, stocktakeDraftCount: counts.reduce((n,d) => n + d.entries.length, 0),
            workspacePreferences: imported.mainData?.deptData && mediaBackup.present && imported.type !== 'single_department_backup'
                && imported.type !== 'maintenance_initialization_json' && imported.imageExportMeta?.mode !== 'light'
                ? this.inspectWorkspacePreferences?.(imported.workspacePreferences, imported.mainData) : null,
            incomingMediaReferenceKeys,
            backupSavedAt: dataToLoad.settings?.lastSuccessfulSaveAt || null,
            backupMode: imported.imageExportMeta?.mode || 'legacy',
            departmentDiff, currentCounts, incomingCounts
        };
    }

    renderImportDiffRows(preview) {
        const labels = [
            ['machines', '機械'], ['tasks', '周期設定'], ['history', '履歴'], ['parts', '部品'], ['partSuppliers', '業者連絡先'], ['partOrders', '部品発注'], ['partStockMovements', '入出庫履歴'],
            ['categories', '装置区分'], ['workers', '作業者候補'], ['memos', 'メモ'], ['todos', 'ToDo'],
            ['skillEvaluations', 'スキル評価'], ['manualSkills', '手動スキル']
        ];
        return labels.map(([key, label]) => {
            const current = preview.currentCounts[key] || 0;
            const incoming = preview.incomingCounts[key] || 0;
            const diff = incoming - current;
            const diffClass = diff > 0 ? 'plus' : (diff < 0 ? 'minus' : '');
            const isCriticalKey = ['machines', 'tasks', 'history', 'partSuppliers', 'partOrders', 'partStockMovements', 'skillEvaluations', 'manualSkills'].includes(key);
            const isDangerDrop = isCriticalKey && current > 0 && (incoming === 0 || incoming <= Math.floor(current * 0.5));
            const sign = diff > 0 ? '+' : '';
            return `
                <div class="admin-import-diff-row ${isDangerDrop ? 'danger-drop' : ''}">
                    <span>${label}${isDangerDrop ? '<small>要確認</small>' : ''}</span>
                    <b>${current}</b>
                    <i class="fa-solid fa-arrow-right-long"></i>
                    <strong>${incoming}</strong>
                    <em class="${diffClass}">${sign}${diff}</em>
                </div>
            `;
        }).join('');
    }

    openImportPreviewModal(preview) {
        this.pendingFullImportPreview = preview;
        this.openModal('full-import-preview', '取込前の確認', () => {
            const content = document.getElementById('modal-content');
            const departments = preview.departmentDiff || [];
            const removedNames = departments.filter(dept => dept.afterName === null).map(dept => dept.beforeName);
            content.innerHTML = `
                <div class="admin-import-preview">
                    <div class="admin-preview-alert danger">
                        <i class="fa-solid fa-triangle-exclamation"></i>
                        <div>
                            <b>${this.escapeHtml(preview.dangerLabel)}</b>
                            <span>${this.escapeHtml(preview.fileName || '選択ファイル')} / 取込前に現在のデータのバックアップを自動でダウンロードします。</span>
                        </div>
                    </div>
                    ${preview.isSingleDept ? `
                        <div class="admin-preview-note danger">
                            <b>注意</b>
                            <p>これは部署取込向けのファイルです。全データ取込で続行すると、形式が合わず失敗する可能性があります。</p>
                        </div>
                    ` : ''}
                    ${preview.deptNameMismatch ? `
                        <div class="admin-preview-note danger">
                            <b>部署名が違います</b>
                            <p>現在開いている部署は「${this.escapeHtml(preview.currentDeptName)}」、取込ファイル側は「${this.escapeHtml(preview.incomingDeptName)}」です。別部署のデータを読み込む可能性があります。</p>
                        </div>
                    ` : ''}
                    <div class="admin-import-summary">
                        <div><span>現在</span><b>${this.escapeHtml(preview.currentDeptName)}</b></div>
                        <div><span>取込後</span><b>${this.escapeHtml(preview.incomingDeptName)}</b></div>
                        <div><span>種類</span><b>${this.escapeHtml(preview.typeLabel)}</b></div>
                    </div>
                    <div class="admin-preview-note">
                        <b>別保存の音声・動画</b>
                        <p>${preview.mediaBackup?.present
                            ? `${preview.mediaBackup.count}件（約${this.formatExportBytes(preview.mediaBackup.bytes)}）を取込時に復元します。`
                            : 'このJSONには音声・動画の本体が含まれていません。旧形式の取込は続行できます。'}</p>
                    </div>
                    <div id="workspace-import-settings"></div>
                    ${preview.draftRescueCount ? `<div class="admin-preview-note" role="alert">
                        <b>救出用ファイル</b><p>出力時に下書き・添付の警告が${preview.draftRescueCount}件ありました。復元できる内容を確認してください。</p>
                    </div>` : ''}
                    ${preview.memoDraftCount ? `<div class="admin-preview-note">
                        <b>日別メモの下書き ${preview.memoDraftCount}件</b>
                        <p>カレンダーとダッシュボードの未保存メモです。同じ日の別の下書きは残し、同じ内容は重複させません。</p>
                        <button type="button" id="restore-only-memo-drafts" class="secondary-btn">日別メモの下書きだけを復元</button>
                    </div>` : ''}
                    ${preview.stocktakeDraftCount ? `<div class="admin-preview-note">
                        <b>棚卸の途中入力 ${preview.stocktakeDraftCount}件</b>
                        <p>部署別・新品と中古の区分別に復元します。同じ区分に一時保存がある場合は端末の入力を優先します。在庫は棚卸の確定まで変わりません。</p>
                        <button type="button" id="restore-only-stocktake-drafts" class="secondary-btn">棚卸の途中入力だけを復元</button>
                        <p>途中入力だけを復元する場合は、現在の在庫・棚番などが一致する明細が対象です。</p>
                    </div>` : ''}
                    ${preview.editDraftCount ? `<div class="admin-preview-note">
                        <b>入力途中の下書き ${preview.editDraftCount}件</b>
                        <p>ToDo・突発対応・完了報告・履歴編集が対象です。以前の下書きは残し、同じ内容は除外します。</p>
                        <button type="button" id="restore-only-edit-drafts" class="secondary-btn">入力途中の下書きだけを復元</button>
                    </div>` : ''}
                    ${preview.tipsDraftCount ? `<div class="admin-preview-note">
                        <b>TIPSの下書き ${preview.tipsDraftCount}件</b>
                        <p>登録済みのカードとは別に復元します。端末にある下書きは残し、同じ内容のものは重複させません。</p>
                        ${preview.tipsPartialCount ? `<p>うち${preview.tipsPartialCount}件は保存済みの添付だけを含みます。</p>` : ''}
                        <button type="button" id="restore-only-tips-drafts" class="secondary-btn">TIPSの下書きだけを復元</button>
                    </div>` : ''}
                    ${!preview.isInitialJson && !preview.isLegacyDepartment && preview.incomingCounts.skillEvaluations ? `
                        <div class="admin-preview-note">
                            <button type="button" class="secondary-btn" id="restore-only-skill-ratings">スキル評価だけを復元</button>
                            <p>現在の部署の手入力評価を比較して、変更する項目を選べます。</p>
                        </div>` : ''}
                    <div class="admin-import-diff">
                        ${departments.length ? '<b>全部署の合計</b>' : preview.isLegacyDepartment ? '<b>対象部署の件数</b>' : ''}
                        <div class="admin-import-diff-head">
                            <span>項目</span><b>現在</b><i></i><strong>取込後</strong><em>差分</em>
                        </div>
                        ${this.renderImportDiffRows(preview)}
                    </div>
                    ${removedNames.length ? `<p class="admin-preview-note danger"><b>取込で消える部署</b>　${this.escapeHtml(removedNames.join('、'))}</p>` : ''}
                    ${departments.map(dept => {
                        const name = dept.afterName ?? dept.beforeName;
                        const status = dept.afterName === null ? '削除' : dept.beforeName === null ? '追加'
                            : dept.beforeName !== dept.afterName ? '旧名称：' + dept.beforeName : '';
                        return `<details class="admin-import-diff"${dept.afterName === null ? ' open' : ''}>
                            <summary>${this.escapeHtml(name)}${status ? '（' + this.escapeHtml(status) + '）' : ''}　履歴 ${dept.currentCounts.history}件 → ${dept.incomingCounts.history}件</summary>
                            ${this.renderImportDiffRows(dept)}</details>`;
                    }).join('')}
                </div>
            `;
            this.setupWorkspaceImport?.(content.querySelector('#workspace-import-settings'), preview);
            const onlySkills = content.querySelector('#restore-only-skill-ratings');
            if (onlySkills) onlySkills.onclick = async () => {
                if (onlySkills.disabled || this._fullImportInProgress || this._draftImportInProgress) return;
                onlySkills.disabled = true;
                try {
                    await this.previewSkillRestore(preview.jsonText, preview.fileName, () =>
                        onlySkills.isConnected && document.getElementById('modal-container')?.dataset.modalType === 'full-import-preview'
                        && this.pendingFullImportPreview === preview && !this._fullImportInProgress && !this._draftImportInProgress);
                } catch (error) { alert(error.message); }
                finally { onlySkills.disabled = false; }
            };
            for (const onlyDrafts of content.querySelectorAll('#restore-only-edit-drafts, #restore-only-tips-drafts, #restore-only-stocktake-drafts, #restore-only-memo-drafts')) {
                onlyDrafts.onclick = async () => {
                    const tips = onlyDrafts.id === 'restore-only-tips-drafts';
                    const stocktake = onlyDrafts.id === 'restore-only-stocktake-drafts';
                    const memos = onlyDrafts.id === 'restore-only-memo-drafts';
                    if (onlyDrafts.disabled || this._fullImportInProgress || this._draftImportInProgress) return;
                    if (store.storageLock || store.recoveryFile) return alert('保存状態から復元を選んでください。');
                    if (!stocktake && !confirm('現在の記録を置き換えず、同じ部署の' + (tips ? 'TIPSの' : memos ? '日別メモの' : '入力途中の') + '下書きだけを追加しますか？')) return;
                    this._draftImportInProgress = onlyDrafts.disabled = true;
                    try {
                        const database = { data: store.data, DB_NAME: store.DB_NAME };
                        await this.inspectProtectedCopy(preview.jsonText, preview.fileName);
                        const source = JSON.parse(preview.jsonText);
                        const manifest = memos ? source.memoDrafts : stocktake ? source.stocktakeDrafts : tips ? source.tipsDrafts : source.editDrafts;
                        const sameDepartments = () => {
                            const names = data => new Map(data.departments.map(d => [String(d.id), d.name]));
                            const incoming = names(source.mainData), current = names(store.data);
                            return manifest.drafts.every(({ department }) => incoming.has(String(department))
                                && current.has(String(department)) && incoming.get(String(department)) === current.get(String(department)));
                        };
                        if (!sameDepartments()) throw new Error('部署名または部署IDが異なるため、下書きだけを追加できません。保存状態から別の管理帳に復元してください。');
                        for (const key of this.getSeparateMediaReferenceKeys(manifest)) {
                            if (!await store.loadMediaBlob(key)) throw new Error('参照する音声・動画がこの管理帳にありません。完全バックアップ全体から復元してください。');
                        }
                        const current = () => store.data === database.data && store.DB_NAME === database.DB_NAME
                            && !store.storageLock && !store.recoveryFile
                            && this.pendingFullImportPreview === preview && onlyDrafts.isConnected && sameDepartments();
                        if (!current()) return;
                        let plan;
                        if (stocktake) {
                            await store.waitForSaveQueueIdle();
                            if (!current()) return;
                            plan = this.planStocktakeDraftImport(manifest, database);
                            const details = plan.details.join('\n');
                            if (!plan.eligible) return alert('復元できる途中入力がありません。端末の記録は変更していません。\n\n' + details);
                            if (!confirm('棚卸の途中入力だけを' + plan.eligible + '件復元しますか？\n在庫数とほかの記録は変わりません。\n\n' + details)) return;
                            if (!current()) return;
                            const checked = this.planStocktakeDraftImport(manifest, database);
                            if (JSON.stringify(checked.manifest) !== JSON.stringify(plan.manifest)) {
                                throw new Error('確認中に在庫または途中入力が変わりました。もう一度確認してください。');
                            }
                        }
                        const restored = memos ? this.restoreMemoDraftBackup(manifest,database)
                            : stocktake ? this.restoreStocktakeBackup(plan.manifest, database)
                            : tips ? await this.restoreTipsDraftBackup(manifest, database)
                            : this.restoreEditDraftBackup(manifest, database);
                        if (!current()) { await restored.rollback(); return; }
                        if (memos) restored.show();
                        if (tips && this.currentView === 'tips') this.renderTips();
                        if (stocktake) {
                            this.showToast(`棚卸の途中入力を${restored.count}件復元しました（端末優先${plan.existing + restored.skipped}件・在庫等の変更${plan.changed}件を除外）。在庫数は変わりません。`, 'success');
                        } else this.showToast(`下書きを${restored.count}件追加しました（重複${restored.skipped}件）。`, 'success');
                        this.pendingFullImportPreview = null;
                        this.closeModal();
                    } catch (error) { alert(error.message || '下書きを復元できませんでした。'); }
                    finally { this._draftImportInProgress = onlyDrafts.disabled = false; }
                };
            }
            const footer = document.querySelector('.modal-footer');
            if (footer) {
                footer.innerHTML = `
                    <button class="secondary-btn" onclick="app.pendingFullImportPreview=null; app.closeModal()">キャンセル</button>
                    <button class="secondary-btn" onclick="app.exportAdminBackupJson?.()"><i class="fa-solid fa-shield"></i> 手動バックアップ</button>
                    <button class="danger-btn" onclick="app.confirmFullImportFromPreview()"><i class="fa-solid fa-upload"></i> バックアップして取込</button>
                `;
            }
        });
    }

    async confirmFullImportFromPreview() {
        if (store.storageLock || store.recoveryFile) return alert('保護中または別フォルダーでの復旧中は、保存状態から復元を選んでください。');
        const preview = this.pendingFullImportPreview;
        if (!preview || this._fullImportInProgress || this._draftImportInProgress) return;
        if ((preview.sourceRevision !== undefined && preview.sourceRevision !== store._saveRequestedRevision)
            || (preview.isLegacyDepartment && preview.incomingDeptId !== store.data.currentDepartmentId)) {
            const latest = this.getImportPreviewInfo(preview.jsonText, preview.fileName);
            const comparison = item => JSON.stringify([item.incomingDeptId, item.currentDeptName, item.currentCounts, item.departmentDiff]);
            if (comparison(latest) !== comparison(preview)) {
                this.openImportPreviewModal(latest);
                this.showToast?.('現在のデータが変わりました。更新された件数と部署を確認してください。', 'warning');
                return;
            }
        }
        const importBtn = document.querySelector('.modal-footer .danger-btn');
        const workspaceChoices = preview.readWorkspaceChoices?.() || {};
        if (preview.deptNameMismatch) {
            const mismatchOk = confirm(`部署名が違います。\n\n現在: ${preview.currentDeptName}\n取込ファイル: ${preview.incomingDeptName}\n\nこのまま全データ取込を続行しますか？`);
            if (!mismatchOk) return;
        }
        const removedNames = (preview.departmentDiff || []).filter(dept => dept.afterName === null).map(dept => dept.beforeName);
        const removedWarning = removedNames.length ? '取込で消える部署：' + removedNames.join('、') + '。' : '';
        const operation = preview.isLegacyDepartment ? preview.dangerLabel : '全データを取込ファイルで置き換えます。';
        const ok = this.requireDangerConfirm?.(
            operation,
            removedWarning + '現在のデータのバックアップを自動でダウンロードし、取込後に画面を再読み込みします。'
        ) ?? confirm(operation + '\n' + removedWarning + '現在データをバックアップしてから続行しますか？');
        if (!ok) return;
        this._fullImportInProgress = true;
        if (importBtn) {
            importBtn.disabled = true;
            importBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> 保存中...';
        }
        const backupFilename = `maintenance_before_import_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
        const backupDataRef = store.data;
        const backupSaveRevision = store._saveRequestedRevision;
        let previousMedia = [];
        let mediaWritten = false;
        let restoredDrafts = null, restoredSettings = null;
        let imported = false;
        try {
            await this.inspectProtectedCopy(preview.jsonText, preview.fileName);
            const incoming = preview.raw || JSON.parse(preview.jsonText);
            const manifest = incoming?.embeddedMedia;
            const mediaRecords = this.decodeEmbeddedMedia(manifest);
            if (this.inspectEmbeddedMedia(manifest).present) {
                const keys = preview.incomingMediaReferenceKeys
                    || [...this.getSeparateMediaReferenceKeys(incoming.mainData || incoming)];
                this.assertEmbeddedMediaReferences(keys, mediaRecords.map(record => record.key));
            }
            const backupJson = await this.buildCompleteBackupJson(
                store.exportAsJSON({ optimizeImages: true, mode: 'complete' })
            );
            this.assertSafetyBackupSourceUnchanged(backupDataRef, backupSaveRevision);
            try { this.downloadJsonText(backupFilename, backupJson); }
            catch (error) { throw new Error('取込前バックアップのダウンロードを開始できませんでした。' + (error?.message || '')); }
            this.recordAdminBackupLog?.('import', backupFilename);
            this.assertSafetyBackupSourceUnchanged(backupDataRef, backupSaveRevision);
            if (mediaRecords.length) {
                previousMedia = await this.readMediaRecords(mediaRecords.map(record => record.key));
                await this.ensureMediaRestoreCapacity(mediaRecords, previousMedia);
                this.assertSafetyBackupSourceUnchanged(backupDataRef, backupSaveRevision);
                await this.writeMediaRecords(mediaRecords);
                mediaWritten = true;
            }
            this.assertSafetyBackupSourceUnchanged(backupDataRef, backupSaveRevision);
            if (incoming.tipsDrafts || incoming.editDrafts || incoming.stocktakeDrafts || incoming.memoDrafts) {
                restoredDrafts = await this.restoreBackupDrafts(incoming,
                    { data: incoming.mainData, DB_NAME: store.DB_NAME });
                this.assertSafetyBackupSourceUnchanged(backupDataRef, backupSaveRevision);
            }
            restoredSettings = this.restoreWorkspacePreferences?.(preview.workspacePreferences,
                {data:incoming.mainData, DB_NAME:store.DB_NAME}, workspaceChoices);
            if (!await store.importFromJSON(preview.jsonText, {
                expectedDataRef: backupDataRef,
                expectedRevision: backupSaveRevision,
                throwOnError: true
            })) {
                throw new Error('主データを保存できませんでした。');
            }
            imported = true;
            try {
                this.recordAdminOperationLog?.('import', preview.isLegacyDepartment ? '旧形式の部署データを取込' : '全データ取込を実行', preview.fileName || preview.typeLabel || 'JSON', { tab: 'backup' });
            } catch (error) {
                console.warn('取込操作ログを保存できませんでした。', error);
            }
            try {
                localStorage.setItem('maintenance_pending_import_result', JSON.stringify({
                    at: new Date().toISOString(),
                    fileName: preview.fileName,
                    backupFilename,
                    typeLabel: preview.typeLabel,
                    incomingDeptName: preview.incomingDeptName,
                    incomingCounts: preview.incomingCounts,
                    currentCounts: preview.currentCounts,
                    settings: restoredSettings ? this.describeWorkspaceRestore(restoredSettings) : undefined,
                    tipsAdded: restoredDrafts?.tips?.count || 0, tipsSkipped: restoredDrafts?.tips?.skipped || 0,
                    stocktakeAdded: restoredDrafts?.stocktake?.count || 0, stocktakeSkipped: restoredDrafts?.stocktake?.skipped || 0,
                    memosAdded: restoredDrafts?.memos?.count || 0, memosSkipped: restoredDrafts?.memos?.skipped || 0,
                    editsAdded: restoredDrafts?.edits?.count || 0, editsSkipped: restoredDrafts?.edits?.skipped || 0,
                    mediaCount: mediaRecords.length
                }));
            } catch (error) {
                console.warn('取込結果の表示情報を保存できませんでした。', error);
            }
            this.pendingFullImportPreview = null;
            location.reload();
        } catch (error) {
            if (imported) {
                console.error('取込後の画面再読み込みに失敗しました。', error);
                alert('データの取込は完了しました。画面を手動で再読み込みしてください。');
                return;
            }
            let rollbackError = null;
            try { restoredSettings?.rollback(); }
            catch { alert('画面設定を元に戻せませんでした。現在の検索条件とカード配置をご確認ください。'); }
            if (restoredDrafts) {
                try { await restoredDrafts.rollback(); }
                catch { alert('追加された下書きが残っている可能性があります。下書き一覧をご確認ください。'); }
            }
            if (mediaWritten && !imported) {
                try { await this.writeMediaRecords(previousMedia); }
                catch (restoreError) { rollbackError = restoreError; }
            }
            if (importBtn) {
                importBtn.disabled = false;
                importBtn.innerHTML = '<i class="fa-solid fa-upload"></i> バックアップして取込';
            }
            console.error('全データの取込に失敗しました。', error);
            alert(`インポートに失敗しました。${error?.message || 'ファイル形式と保存先を確認してください。'}${rollbackError ? '\n元の音声・動画を戻せませんでした。取込前バックアップを保管してください。' : ''}`);
        } finally {
            this._fullImportInProgress = false;
        }
    }

    openPendingImportResultIfAny() {
        let result = null;
        try { result = JSON.parse(localStorage.getItem('maintenance_pending_import_result') || 'null'); } catch (e) {}
        if (!result) return;
        localStorage.removeItem('maintenance_pending_import_result');
        setTimeout(() => this.openImportResultModal(result), 400);
    }

    openImportResultModal(result) {
        this.openModal('full-import-result', '取込結果', () => {
            const content = document.getElementById('modal-content');
            content.innerHTML = `
                <div class="admin-import-result">
                    <div class="admin-preview-alert ok">
                        <i class="fa-solid fa-circle-check"></i>
                        <div>
                            <b>取込が完了しました</b>
                            <span>${this.escapeHtml(result.fileName || '選択ファイル')} / ${this.escapeHtml(result.typeLabel || 'JSON')}</span>
                        </div>
                    </div>
                    <div class="admin-import-summary">
                        <div><span>取込先</span><b>${this.escapeHtml(result.incomingDeptName || '不明')}</b></div>
                        <div><span>実行日時</span><b>${this.escapeHtml(this.formatAdminBackupTime?.(result.at) || result.at || '-')}</b></div>
                        <div><span>取込前バックアップ</span><b>${this.escapeHtml(result.backupFilename || '自動出力済み')}</b></div>
                    </div>
                    <div class="admin-preview-stats">
                        ${this.renderAdminPreviewStats?.(result.incomingCounts || {}) || ''}
                    </div>
                    <div class="admin-preview-note">
                        <b>読み込んだ内容</b>
                        ${result.settings ? '<p>' + this.escapeHtml(result.settings) + '</p>' : ''}
                        ${result.tipsAdded || result.tipsSkipped ? `<p>TIPSの下書き　復元 ${Number(result.tipsAdded)}件 ／ 重複を除外 ${Number(result.tipsSkipped)}件</p>` : ''}
                        ${result.stocktakeAdded || result.stocktakeSkipped ? `<p>棚卸の途中入力　復元 ${Number(result.stocktakeAdded)}件 ／ 端末の入力を優先して除外 ${Number(result.stocktakeSkipped)}件。「部品管理」→「在庫一覧・棚卸」から再開できます。</p>` : ''}
                    ${result.memosAdded || result.memosSkipped ? `<p>日別メモの下書き　復元 ${Number(result.memosAdded)}件 ／ 重複を除外 ${Number(result.memosSkipped)}件</p>` : ''}
                ${result.editsAdded || result.editsSkipped ? `<p>入力途中の下書き　復元 ${Number(result.editsAdded)}件 ／ 重複を除外 ${Number(result.editsSkipped)}件</p>` : ''}
                        <p>機械 ${result.incomingCounts?.machines || 0}件、履歴 ${result.incomingCounts?.history || 0}件、周期設定 ${result.incomingCounts?.tasks || 0}件、スキル評価 ${result.incomingCounts?.skillEvaluations || 0}件を読み込みました。</p>
                    </div>
                </div>
            `;
            const footer = document.querySelector('.modal-footer');
            if (footer) {
                footer.innerHTML = `
                    <button class="secondary-btn" onclick="app.closeModal(); app.openWorkerMaintenance()">管理画面を開く</button>
                    <button class="primary-btn" onclick="app.closeModal()">閉じる</button>
                `;
            }
        });
    }

    formatExportBytes(bytes = 0) {
        const value = Math.max(0, Number(bytes) || 0);
        if (value >= 1024 * 1024) return `${(value / 1024 / 1024).toFixed(value >= 10 * 1024 * 1024 ? 1 : 2)}MB`;
        if (value >= 1024) return `${(value / 1024).toFixed(1)}KB`;
        return `${Math.round(value)}B`;
    }

    getBackupExportAnalysis(scope = 'all') {
        const target = scope === 'dept' ? store.activeData : store.data;
        const images = store.analyzeImageStorage(target);
        const rawText = scope === 'dept' ? store.exportCurrentDeptAsJSON() : store.exportAsJSON();
        const originalSummary = store.getRemovableOriginalImageSummary(target);
        const unused = typeof this.getUnusedPhotoManagerLibraryItems === 'function'
            ? this.getUnusedPhotoManagerLibraryItems()
            : [];
        return {
            images,
            rawJsonBytes: new Blob([rawText]).size,
            originalSummary,
            unusedCount: unused.length,
            unusedBytes: unused.reduce((sum, item) => sum + store.estimateDataUrlBytes(item.src), 0)
        };
    }

    renderBackupCapacityRows(analysis) {
        const labels = {
            library: '写真管理', history: '履歴・手順書', notebook: '連絡帳・5S',
            originals: '編集用の元画像', recent: '最近使った画像', trash: 'ゴミ箱', other: 'その他の画像'
        };
        const order = ['library', 'history', 'notebook', 'originals', 'recent', 'trash', 'other'];
        return order.map(key => {
            const item = analysis.images.categories[key] || { count: 0, bytes: 0 };
            return `
                <div class="backup-capacity-row">
                    <span>${labels[key]}</span>
                    <b>${item.count}件</b>
                    <strong>${this.formatExportBytes(item.bytes)}</strong>
                </div>
            `;
        }).join('');
    }

    waitForBackupSource() {
        if (!store._saveQueueRunning || this.pendingBackupExportScope !== 'all' || this._backupExportInProgress) return;
        const complete = document.querySelector('.backup-export-choice.recommended');
        if (!complete || complete.disabled) return;
        // The modal can open before a background save starts. Wait for the
        // entire queue here so the picker itself stays in the user's click.
        complete.disabled = true;
        complete.setAttribute('aria-busy', 'true');
        store.waitForSaveQueueIdle().then(() => {
            complete.removeAttribute('aria-busy');
            complete.disabled = false;
            if (store._saveQueueRunning) this.waitForBackupSource();
        });
    }

    openBackupExportModal(scope = 'all') {
        const analysis = this.getBackupExportAnalysis(scope);
        this.pendingBackupExportScope = scope;
        this.openModal('backup-export-options', scope === 'dept' ? '部署データの出力' : 'JSONバックアップの出力', () => {
            const content = document.getElementById('modal-content');
            content.innerHTML = `
                <div class="backup-export-panel">
                    <div class="admin-preview-alert ok">
                        <i class="fa-solid fa-chart-pie"></i>
                        <div>
                            <b>現在の主データJSON容量 ${this.formatExportBytes(analysis.rawJsonBytes)}</b>
                            <span>画像 ${analysis.images.occurrences}個（実体 ${analysis.images.uniqueCount}個）／重複分 約${this.formatExportBytes(analysis.images.duplicateBytes)}</span>
                        </div>
                    </div>
                    <div class="backup-capacity-list">
                        <div class="backup-capacity-head"><span>保存場所</span><b>画像数</b><strong>画像実容量</strong></div>
                        ${this.renderBackupCapacityRows(analysis)}
                    </div>
                    ${scope === 'all' ? `<label class="backup-memo-choice">
                        <input id="backup-include-memos" type="checkbox" checked onchange="app.updateBackupExportEstimates('all')">
                        完全バックアップに全部署の日別メモの下書きを含める
                    </label><p id="backup-memo-warning" class="backup-memo-warning" role="status" hidden></p>` : ''}
                    <div class="backup-export-choices">
                        <button type="button" class="backup-export-choice recommended" onclick="app.exportOptimizedBackup('complete', '${scope}')">
                            <i class="fa-solid fa-box-archive"></i>
                            <span><b>完全バックアップ <em id="backup-complete-size">計算中…</em></b><small>${scope === 'all' ? '復旧用。写真・ゴミ箱・元画像、音声・動画本体と、全部署・全員のTIPSの下書き（保存済みの添付を含む）、ToDo・突発対応・完了報告・履歴編集の下書き、棚卸の途中入力を保管します。' : '写真・ゴミ箱・元画像を含みます。別保存の音声・動画本体とすべての下書きは部署出力の対象外です。'}</small></span>
                        </button>
                        <button type="button" class="backup-export-choice" onclick="app.exportOptimizedBackup('light', '${scope}')">
                            <i class="fa-solid fa-feather-pointed"></i>
                            <span><b>軽量バックアップ <em id="backup-light-size">計算中…</em></b><small>容量優先。最近使用・ゴミ箱・編集用元画像、別保存の音声・動画本体とすべての下書きを除外します。</small></span>
                        </button>
                    </div>
                    ${scope === 'all' ? `
                        <div class="backup-cleanup-panel">
                            <b>完全バックアップの二重保存</b>
                            <p>全部署の完全版には、名前を付けて保存した検索条件とダッシュボードのカード配置も含まれます。別のPCで取り込むときに、引き継ぐ設定を選べます。</p>
                            <p>最初にフォルダーを選びます。次に内容が変わったときは、前回分を previous.json に退避して照合し、最新分を latest.json に保存します。軽量版は別名でダウンロードします。</p>
                            <p>保存中は一時退避のための空き容量も必要です。日付別の完全バックアップは右上の保存状態から設定できます。</p>
                            <p>PCリンク動画と外部URL動画は参照先のファイル・URLが別途必要です。</p>
                            <button type="button" class="secondary-btn" onclick="app.changeLatestJsonSaveTarget()">保存先を変更</button>
                            <button type="button" class="secondary-btn" onclick="app.chooseLatestJsonBackupForVerification()">latest.json / previous.json / protected.json を検証</button>
                            <button type="button" class="secondary-btn" onclick="app.exportOptimizedBackup('complete', 'all', {downloadOnly:true})">完全版を別名でダウンロード</button>
                        </div>
                        <div class="backup-cleanup-panel">
                            <b>手動保管版</b>
                            <p id="protected-export-status"></p>
                            <p>全部署の完全版を、毎回選んだフォルダーに保管します。別ドライブも選べます。更新前の版は日付付きで残し、自動更新・自動削除はしません。</p>
                            <button type="button" class="secondary-btn" id="protected-export-button" onclick="window.maintenanceRecovery.saveProtected(app)">protected.json を手動保管</button>
                        </div>
                    ` : ''}
                    <div class="backup-cleanup-panel">
                        <b>保存データ自体を整理</b>
                        <p>ここで削除した内容は次回以降のJSONにも含まれません。必ず確認後に実行します。</p>
                        <div class="backup-cleanup-actions">
                            <button type="button" class="secondary-btn" onclick="app.openUnusedImagesFromBackup()">
                                <i class="fa-solid fa-broom"></i> 未使用画像 ${analysis.unusedCount}件（約${this.formatExportBytes(analysis.unusedBytes)}）
                            </button>
                            <button type="button" class="secondary-btn" onclick="app.confirmRemoveStoredOriginalImages('${scope}')">
                                <i class="fa-solid fa-images"></i> 元画像 ${analysis.originalSummary.count}件（約${this.formatExportBytes(analysis.originalSummary.bytes)}）
                            </button>
                            <button type="button" class="secondary-btn" onclick="app.closeModal(); app.openPhotoManagerTrashDialog?.()">
                                <i class="fa-solid fa-trash-restore"></i> ゴミ箱を確認
                            </button>
                        </div>
                    </div>
                </div>
            `;
            const footer = document.querySelector('.modal-footer');
            if (footer) footer.innerHTML = '<button class="secondary-btn" onclick="app.closeModal()">閉じる</button>';
            const status = document.getElementById('protected-export-status');
            if (status) status.textContent = window.maintenanceRecovery?.protectedStatus?.().text || '';
            if (status) window.maintenanceRecovery?.waitBeforeProtection?.(document.getElementById('protected-export-button'));
            this.waitForBackupSource();
            setTimeout(() => this.updateBackupExportEstimates(scope), 0);
        });
    }

    async updateBackupExportEstimates(scope = 'all') {
        let mediaBytes = 0;
        if (scope === 'all' && typeof store.listMediaEntries === 'function') {
            try {
                const media = await store.listMediaEntries();
                mediaBytes = (media || []).filter(entry => !String(entry?.key || '')
                    .startsWith(store.DURABLE_IMAGE_MEDIA_PREFIX || 'image:'))
                    .reduce((sum, entry) => sum + Math.ceil((Number(entry?.size) || 0) / 3) * 4, 0);
            } catch (error) {
                console.warn('音声・動画の容量を見積もれませんでした。', error);
            }
        }
        const calculate = async (mode, elementId) => {
            await new Promise(resolve => setTimeout(resolve, 20));
            const text = scope === 'dept'
                ? store.exportCurrentDeptAsJSON({ optimizeImages: true, mode })
                : store.exportAsJSON({ optimizeImages: true, mode });
            const memoWarnings = [], draftWarnings = [];
            const draftBytes = scope === 'all' && mode === 'complete'
                ? (await this.estimateTipsDraftBytes?.(draftWarnings) || 0) + new Blob([JSON.stringify(this.collectEditDraftBackup?.()) || '', JSON.stringify(this.collectStocktakeBackup?.(store,draftWarnings)) || '',
                    document.getElementById('backup-include-memos')?.checked === false ? '' : JSON.stringify(this.collectMemoDraftBackup?.(store,memoWarnings)) || '']).size : 0;
            const warning = document.getElementById('backup-memo-warning');
            if (mode === 'complete' && warning) {
                const detail = this.backupDraftWarning(draftWarnings,memoWarnings);
                warning.textContent = detail ? detail + '\n読み取れる内容を救出用ファイルに別名保存できます。元のバックアップは更新しません。' : '';
                warning.hidden = !detail;
                if (detail) {
                    const button = document.createElement('button');
                    button.type = 'button';
                    button.className = 'secondary-btn';
                    button.textContent = '救出用ファイルを別名保存';
                    button.onclick = () => this.exportOptimizedBackup('complete','all',{downloadOnly:true});
                    warning.append(document.createElement('br'),button);
                }
            }
            const element = document.getElementById(elementId);
            if (element) element.textContent = `予想 ${this.formatExportBytes(new Blob([text]).size + (mode === 'complete' ? mediaBytes + draftBytes : 0))}`;
        };
        try {
            await calculate('light', 'backup-light-size');
            await calculate('complete', 'backup-complete-size');
        } catch (error) {
            ['backup-light-size', 'backup-complete-size'].forEach(id => {
                const element = document.getElementById(id);
                if (element) element.textContent = '計算できません';
            });
            console.error('Backup size estimate failed', error);
        }
    }

    changeLatestJsonSaveTarget() {
        this._latestJsonForcePicker = true;
        this.showToast?.('次の完全バックアップで保存先フォルダーを選び直せます', 'info');
    }

    refreshBackupFiles(requestRead = false) {
        const target = this.getBackupTarget();
        if (!target?.dir || this._backupExportInProgress || store.storageLock) return;
        if (this._backupCheckInProgress?.target === target && !requestRead) return this._backupCheckInProgress.promise;
        const check = { target };
        this._backupCheckInProgress = check;
        check.promise = (async () => {
            let result;
            try {
                result = await window.maintenanceRecovery.inspectBackupPair(target, requestRead);
            } catch (_) {
                result = { latest: 'unreadable', previous: 'unreadable' };
            }
            // An export, a recovery or a folder switch may finish during the read.
            if (this._backupCheckInProgress !== check) return;
            this._backupCheckInProgress = null;
            if (target !== this.getBackupTarget()) return;
            this._backupFileCheck = { target, ...result, checkedAt: new Date().toISOString() };
            this.updateSaveStatus?.(this._saveStatusState || 'saved');
        })();
        this.refreshStorageOverview();
        return check.promise;
    }

    async getLatestJsonTarget() {
        const target = this._latestJsonForcePicker ? null : this._latestJsonTarget;
        const permission = { mode: 'readwrite' };
        if (target?.dir) {
            const dir = target.dir;
            if (dir.queryPermission && await dir.queryPermission(permission) !== 'granted'
                && await dir.requestPermission?.(permission) !== 'granted') {
                throw new Error('保存先フォルダーへの書き込み許可がありません。「保存先を変更」で選び直してください。');
            }
            return target;
        }
        if (typeof window.showDirectoryPicker !== 'function') return null;
        // A v78 file handle is only a starting location. It cannot authorize a sibling.
        const startIn = this._latestJsonTarget?.dir || this._latestJsonStartIn;
        const dir = await window.showDirectoryPicker({
            id: 'maintenance-latest-json', mode: 'readwrite', ...(startIn ? { startIn } : {})
        });
        if (!dir?.getFileHandle) throw new Error('保存先フォルダーを確認できません。');
        return { dir };
    }

    recordLatestJsonExport(kind, details = {}) {
        const value = { at: new Date().toISOString(), kind, ...details };
        this._lastLatestJsonExport = value;
        try {
            localStorage.setItem(this.backupStatusKey('maintenance_latest_json_export_v1'), JSON.stringify(value));
        } catch (_) { /* the export itself has already finished */ }
        this.updateSaveStatus?.(this._saveStatusState || 'saved');
    }

    recordLatestVerification(verified) {
        this._lastLatestJsonVerified = verified;
        try {
            localStorage.setItem(this.backupStatusKey('maintenance_latest_json_verified_v1'), JSON.stringify(verified));
        } catch (error) {
            console.warn('バックアップ検証日時を保存できませんでした。', error);
        }
        this.updateSaveStatus?.(this._saveStatusState || 'saved');
    }

    async inspectProtectedCopy(text, name) {
        if (!window.maintenanceRecovery?.checkBackupIntegrity) {
            const value = JSON.parse(text);
            if (!/^protected/i.test(name || '') && !['protectedIntegrity', 'backupFormat', 'backupIntegrity']
                .some(key => Object.hasOwn(value, key))) return null;
            throw new Error('バックアップの照合機能を読み込めません。ページを開き直してください。');
        }
        const integrity = await window.maintenanceRecovery.checkBackupIntegrity(text, name);
        if (integrity?.legacy) throw new Error(integrity.message + ' 保存状態から別の管理帳に復元してください。');
        return integrity;
    }

    async verifyLatestJsonBackupFile(file) {
        if (!file || typeof file.text !== 'function') throw new Error('検証するJSONファイルを選択してください。');
        if (!/^(?:latest(?:-\d+)?|(?:previous|protected)(?:-\d{4}-\d{2}-\d{2}_\d{6}_[a-f\d]{8})?)(?: \(\d+\))?\.json$/i.test(String(file.name || ''))) {
            throw new Error('latest.json、previous.json または protected.json を選択してください。');
        }
        if (this._latestJsonVerifyInProgress) throw new Error('別のバックアップを検証中です。');
        this._latestJsonVerifyInProgress = true;
        try {
            const text = await file.text();
            const integrity = await this.inspectProtectedCopy(text, file.name);
            const preview = this.getImportPreviewInfo(text, file.name || 'latest.json', { verifyFullBackup: true });
            const raw = JSON.parse(text);
            const summary = store.getStoredDataSummary(raw.mainData || raw, 'backup');
            if (!summary.total) throw new Error('記録が0件のため復元用バックアップとして使えません。');
            if (preview.backupMode === 'light') {
                throw new Error('軽量バックアップは一部の画像を省略しています。全部署の完全バックアップを選択してください。');
            }
            if (!preview.mediaBackup.present && preview.incomingMediaReferenceKeys.length) {
                throw new Error('音声・動画の本体が含まれていないため、完全な復元用バックアップとして検証できません。');
            }
            const verified = {
                at: new Date().toISOString(),
                fileName: String(file.name || 'latest.json'),
                size: Number(file.size) || new Blob([text]).size,
                savedAt: preview.backupSavedAt || null,
                total: summary.total,
                mediaCount: preview.mediaBackup.count,
                scope: 'all-departments',
                kind: preview.mediaBackup.present ? 'complete' : 'legacy'
            };
            // Checking an older file does not verify the current latest.json.
            if (integrity) verified.integrity = integrity.message;
            if ((!integrity || integrity.kind === 'backup') && /^latest/i.test(verified.fileName)) this.recordLatestVerification(verified);
            return verified;
        } finally {
            this._latestJsonVerifyInProgress = false;
        }
    }

    chooseLatestJsonBackupForVerification() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json,application/json';
        input.hidden = true;
        input.addEventListener('change', async () => {
            const file = input.files?.[0];
            input.remove();
            if (!file) return;
            try {
                const verified = await this.verifyLatestJsonBackupFile(file);
                this.showToast?.(verified.integrity || `${verified.fileName} を読み取り、復元用データを確認しました`, 'success');
            } catch (error) {
                console.error('Backup verification failed', error);
                alert(`バックアップを検証できませんでした。${error?.message || 'ファイルを確認してください。'}`);
            }
        }, { once: true });
        input.addEventListener('cancel', () => input.remove(), { once: true });
        document.body.appendChild(input);
        input.click();
    }

    async exportOptimizedBackup(mode = 'complete', scope = 'all', { downloadOnly = false } = {}) {
        if (this._backupExportInProgress) return;
        this._backupExportInProgress = true;
        const choiceButtons = Array.from(document.querySelectorAll('.backup-export-choice'));
        choiceButtons.forEach(button => { button.disabled = true; });
        const protection = window.maintenanceRecovery;
        const full = scope === 'all' && mode === 'complete';
        const includeMemoDrafts = document.getElementById?.('backup-include-memos')?.checked !== false;
        try {
            store.assertStorageWritable();
            const revision = scope === 'all' ? protection.assertExportable() : null;
            // Request permission in the click handler, before assembling a large backup.
            let target;
            if (full && !downloadOnly) {
                try { target = await this.getLatestJsonTarget(); }
                catch (error) {
                    if (error.name === 'AbortError') return;
                    throw error;
                }
            }
            const options = { optimizeImages: true, mode: mode === 'complete' ? 'complete' : 'light' };
            const base = scope === 'dept' ? store.exportCurrentDeptAsJSON(options) : store.exportAsJSON(options);
            const omissions = store.lastExportWarnings?.join('、');
            if (full && omissions) throw new Error('一部の項目を読み取れないため完全バックアップを中止しました。' + omissions);
            const memoWarnings = [], draftWarnings = [];
            let data = full ? await this.buildCompleteBackupJson(base,{includeMemoDrafts,memoWarnings,draftWarnings}) : base;
            const rescue = draftWarnings.length + memoWarnings.length > 0;
            if (rescue) {
                const warning = this.backupDraftWarning(draftWarnings,memoWarnings);
                if (!confirm(warning + '\n\n読み取れた内容を救出用ファイルとしてダウンロードしますか？\n端末の元データと latest.json・previous.json は変更しません。')) return;
                target = null;
            }
            if (target) {
                const result = await protection.saveBackupPair(this, target, data, { revision });
                this._latestJsonTarget = result.target;
                this.recordBackupRevision?.('latest', result.target.coveredSequence);
                this.markBackupFilesVerified?.(result.target);
                this._latestJsonStartIn = null;
                this._latestJsonForcePicker = false;
                const paired = !!result.target.previousHash;
                this._pairWarning = '';
                this.recordLatestJsonExport('file', { paired, previousAt: result.target.previousAt, latestAt: result.summary.savedAt });
                this.recordLatestVerification({
                    at: new Date().toISOString(), fileName: 'latest.json', size: result.size,
                    savedAt: result.summary.savedAt, total: result.summary.total, mediaCount: result.mediaCount,
                    scope: 'all-departments', kind: 'complete'
                });
                const message = result.unchanged ? '内容は前回と同じです。ファイルを照合し、前回分を維持しました。'
                    : paired ? 'latest.json を保存し、前回分を previous.json に残しました。'
                    : 'latest.json を保存しました。次の更新時に previous.json も作成します。';
                this.showToast?.(message, 'success');
                if (result.warning) alert(result.warning);
            } else {
                if (scope === 'all') {
                    if (full) data = await protection.sealBackup(data);
                    protection.parseBackup(this, data);
                    await protection.verifyCurrentSource(revision);
                }
                const deptName = store.data.departments.find(d => d.id === store.data.currentDepartmentId)?.name || 'dept';
                const stamp = new Date().toISOString().replace(/\D/g, '');
                const filename = scope === 'dept'
                    ? `maintenance_${deptName}_${options.mode}_${this.getLocalDateString()}.json`
                    : rescue ? `rescue-${stamp}.json` : full ? `latest-${stamp}.json` : `maintenance_light_${stamp}.json`;
                const blob = new Blob([data], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                try {
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = filename;
                    a.click();
                } finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
                if (rescue) {
                    alert(`救出用ファイル ${filename} のダウンロードを開始しました。\n完全バックアップの最終保存日は更新していません。`);
                } else if (full) {
                    this.recordLatestJsonExport('download', { filename });
                    const message = downloadOnly ? '別名保存を選択しました。' : 'フォルダーへの二重保存はこの環境では利用できません。';
                    alert(`${message}\n${filename} のダウンロードを開始しました。保存先を確認してください。latest.json と previous.json は更新していません。`);
                } else {
                    this.showToast?.(`${scope === 'dept' ? '部署データ' : '軽量版'}を出力しました（${this.formatExportBytes(blob.size)}）`, 'success');
                }
                if (omissions) alert('一部の項目を読み取れませんでした。' + omissions);
            }
            this.closeModal();
        } catch (error) {
            if (full) {
                store.recordStorageEvent?.('完全バックアップ出力中止', error);
                if (!downloadOnly) {
                    this._pairWarning = error?.message || '前回の二重保存に失敗しました。';
                    this.updateSaveStatus?.(this._saveStatusState || 'saved');
                }
            }
            console.error('バックアップの出力に失敗しました。', error);
            alert(`バックアップを出力できませんでした。\n${error?.message || 'データを確認して再試行してください。'}`);
        } finally {
            choiceButtons.forEach(button => { button.disabled = false; });
            this._backupExportInProgress = false;
            this.waitForBackupSource();
            if (full && !downloadOnly && this._pairWarning) this.refreshBackupFiles();
        }
    }

    openUnusedImagesFromBackup() {
        const unused = this.getUnusedPhotoManagerLibraryItems?.() || [];
        if (!unused.length) {
            alert('削除できる未使用画像はありません。');
            return;
        }
        this.closeModal();
        this.openPhotoManagerDeleteReview?.('unused', unused);
    }

    confirmRemoveStoredOriginalImages(scope = 'all') {
        const target = scope === 'dept' ? store.activeData : store.data;
        const summary = store.getRemovableOriginalImageSummary(target);
        if (!summary.count) {
            alert('削除できる編集用元画像はありません。');
            return;
        }
        const ok = confirm(`加工後の画像は残したまま、編集用の元画像 ${summary.count}件（約${this.formatExportBytes(summary.bytes)}）を完全削除します。\n元画像へ戻す操作はできなくなります。よろしいですか？`);
        if (!ok) return;
        const removed = store.removeStoredOriginalImages(target);
        this.showToast?.(`編集用元画像 ${removed}件を削除しました`, 'success');
        this.closeModal();
        this.openBackupExportModal(scope);
    }

    // --- Persistence Effects ---
    setupSideEffects() {
        this._latestJsonTarget = null;
        this._latestJsonForcePicker = false;
        this._latestJsonStartIn = null;
        window.maintenanceRecovery?.readLatestTarget().then(async target => {
            if (store.recoveryFile) return;
            if (!target?.dir) {
                const legacy = await store.loadMediaFileHandle('maintenance_latest_json_file');
                if (legacy?.kind === 'file' && /^latest\.json$/i.test(legacy.name)) this._latestJsonStartIn = legacy;
            } else if (!this._latestJsonTarget && !this._latestJsonForcePicker) {
                this._latestJsonTarget = target;
            }
        }).catch(error => {
            this._backupTargetError = '保存先の記録を読み込めませんでした。';
            console.warn(this._backupTargetError, error);
        }).finally(() => {
            this._backupTargetLoading = false;
            this.refreshBackupFiles();
            this.updateSaveStatus?.(this._saveStatusState || 'saved');
        });

        const importBtn = document.getElementById('btn-import-trigger');
        const fileInput = document.getElementById('btn-import');
        
        if (importBtn && fileInput) {
            importBtn.addEventListener('click', () => fileInput.click());
            fileInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = async (event) => {
                    const text = String(event.target.result).replace(/^\uFEFF/, '');
                    fileInput.value = '';
                    try {
                        // Single draft files are never ledger replacements.
                        if (/"type"\s*:\s*"(?:todo|complete|sudden|edit-history)"/.test(text.slice(0, 512))) {
                            const single = JSON.parse(text);
                            if (single?.version === 1 && single.state && !single.mainData) {
                                this.importEditDraftFile(single);
                                return;
                            }
                        }
                        await this.inspectProtectedCopy(text, file.name);
                        const preview = this.getImportPreviewInfo(text, file.name);
                        this.openImportPreviewModal(preview);
                    } catch (error) {
                        alert(`取込ファイルを確認できませんでした。${error?.message || 'ファイル形式を確認してください。'}`);
                    }
                };
                reader.readAsText(file);
            });
        }

        const exportBtn = document.getElementById('btn-export');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.openBackupExportModal('all'));
        }

        // --- Single Dept Export ---
        const exportDeptBtn = document.getElementById('btn-export-dept');
        if (exportDeptBtn) {
            exportDeptBtn.addEventListener('click', () => this.openBackupExportModal('dept'));
        }

        // --- Single Dept Import ---
        const importDeptTrigger = document.getElementById('btn-import-dept-trigger');
        const fileDeptInput = document.getElementById('btn-import-dept');
        if (importDeptTrigger && fileDeptInput) {
            importDeptTrigger.addEventListener('click', () => fileDeptInput.click());
            fileDeptInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (!file) return;

                const currentDeptName = store.data.departments.find(d => d.id === store.data.currentDepartmentId)?.name || '不明';
                const reader = new FileReader();
                reader.onload = async (event) => {
                    try {
                        await this.inspectProtectedCopy(event.target.result, file.name);
                    } catch (error) {
                        fileDeptInput.value = '';
                        alert('取込ファイルを確認できませんでした。' + error.message);
                        return;
                    }
                    let incomingDeptName = '不明';
                    try {
                        const imported = JSON.parse(event.target.result || '{}');
                        incomingDeptName = imported.departmentName || imported.mainData?.departments?.find?.(d => d.id === imported.mainData?.currentDepartmentId)?.name || '不明';
                    } catch (error) {}
                    if (incomingDeptName !== '不明' && currentDeptName !== '不明' && incomingDeptName !== currentDeptName) {
                        const mismatchOk = confirm(`部署名が違います。\n\n現在開いている部署: ${currentDeptName}\n取込ファイルの部署: ${incomingDeptName}\n\nこのまま「${currentDeptName}」へ上書きしますか？`);
                        if (!mismatchOk) {
                            fileDeptInput.value = '';
                            return;
                        }
                    }
                    if (!confirm(`現在開いている「${currentDeptName}」のデータのみを、選択したファイルの内容で上書きしますか？\n他の部署のデータには影響しません。`)) {
                        fileDeptInput.value = '';
                        return;
                    }
                    const result = await store.importToCurrentDeptFromJSON(event.target.result);
                    if (result.success) {
                        alert(`「${currentDeptName}」のデータを更新しました。`);
                        location.reload();
                    } else {
                        alert(result.message);
                    }
                };
                reader.readAsText(file);
                fileDeptInput.value = ''; // reset for next use
            });
        }

        // Worktime Memo Persistence (Per Department)
        const wtMemo = document.getElementById('worktime-memo');
        if (wtMemo) {
            const deptId = store.data.currentDepartmentId || 'default';
            const memoKey = `worktime_memo_${deptId}`;
            const isolated = store.recoveryFile || store.DB_NAME !== store.primaryDatabase;
            wtMemo.value = (!isolated ? localStorage.getItem(memoKey) : null) ?? store.activeData.worktimeMemo ?? '';
            wtMemo.addEventListener('input', (e) => {
                if (store.storageLock || store.data.currentDepartmentId !== deptId) return;
                if (!store.recoveryFile && store.DB_NAME === store.primaryDatabase) localStorage.setItem(memoKey, e.target.value);
                store.activeData.worktimeMemo = e.target.value;
                if (store.recoveryFile || store.DB_NAME !== store.primaryDatabase) store.save().catch(() => {});
            });
        }

        this.openPendingImportResultIfAny();
    }

    }

    for (const name of Object.getOwnPropertyNames(MaintenanceAppPersistenceMethods.prototype)) {
        if (name !== 'constructor') {
            MaintenanceApp.prototype[name] = MaintenanceAppPersistenceMethods.prototype[name];
        }
    }
})();
