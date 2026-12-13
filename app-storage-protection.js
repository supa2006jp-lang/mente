// Persistence is scoped to the origin and backup revisions to one ledger.
// Keep both histories out of the business data.
(() => {
    'use strict';
    const historyKey = 'maintenance_protection_history_v1';
    const backupKey = 'maintenance_backup_revision_v1';
    const labels = {
        checking: '確認中', requesting: '申請中', granted: '保護有効', 'not-granted': '通常保存',
        denied: '保護未許可', revoked: '保護解除', error: '要確認', unsupported: '要確認'
    };
    const hints = {
        checking: 'ブラウザーに保護状態を確認しています。',
        requesting: 'ブラウザーに永続化を申請しています。',
        granted: '容量不足時のブラウザーによる自動削除を防ぎます。接続障害に備えてバックアップも保管してください。',
        'not-granted': '永続化を要求すると、ブラウザーの容量不足による自動削除からの保護を申請できます。',
        denied: 'ブラウザーが申請を許可しませんでした。通常保存は続けられます。別の保存先に完全版を保管してください。',
        revoked: '以前有効だった保護が解除されました。内容を確認して完全版を保管し、再申請してください。',
        error: '保護状態を取得できませんでした。再確認し、完全バックアップも保管してください。',
        unsupported: 'このブラウザーでは保護状態を確認できません。完全バックアップを保管してください。'
    };
    const types = { latest: '最新版', protected: '手動保管', generation: '世代保存' };
    const stamp = () => new Date().toISOString();
    const validTime = value => typeof value === 'string' && Number.isFinite(Date.parse(value));
    const validBytes = n => Number.isSafeInteger(n) && n >= 0;
    const validSample = row => validBytes(row?.usage) && validBytes(row?.quota) && row.quota > 0;
    const validSequence = n => Number.isSafeInteger(n) && n > 0;
    const level = v => !v ? 'idle' : v.usage / v.quota >= .97 ? 'bad' : v.usage / v.quota >= .90 ? 'warn' : 'ok';
    const read = key => {
        try { return JSON.parse(localStorage.getItem(key)); }
        catch (_) { return null; }
    };
    function journal(app) {
        const data = app._historyTemporary ? app._protectionHistory : read(historyKey) || app._protectionHistory;
        return {
            events: Array.isArray(data?.events) ? data.events.filter(row => validTime(row?.at)
                && ['check','request'].includes(row.action) && Object.hasOwn(labels, row.state)).slice(0, 30) : [],
            samples: Array.isArray(data?.samples) ? data.samples.filter(row => validTime(row?.at) && validSample(row)).slice(0, 24) : []
        };
    }
    function keep(app, data) {
        app._protectionHistory = data;
        app._historyTemporary = true;
        if (store.storageLock) return;
        try {
            localStorage.setItem(historyKey, JSON.stringify(data));
            app._historyTemporary = false;
        } catch (_) { /* Retain the in-memory report even with a full browser quota. */ }
    }
    function applyState(app, state, action, requestedAt = null) {
        const history = journal(app);
        const prior = history.events.find(row => ['granted','not-granted','denied','revoked'].includes(row.state))?.state;
        if (state === 'not-granted') {
            if (prior === 'granted' || prior === 'revoked') state = 'revoked';
            else if (prior === 'denied') state = 'denied';
        }
        const changed = app._persistentStorageState !== state;
        app._persistentStorageState = state;
        app._persistenceCheckedAt = stamp();
        if (action === 'request' || state !== history.events[0]?.state) {
            history.events.unshift({ at: requestedAt || app._persistenceCheckedAt, action, state });
            history.events.length = Math.min(30, history.events.length);
            keep(app, history);
        }
        if (changed && state === 'revoked' && prior === 'granted') {
            app.showToast?.('保存領域の保護が解除されました。右上の保存状態からバックアップを確認してください。', 'warning');
        }
        if (changed || action === 'request') {
            app.refreshStorageOverview();
            const panel = globalThis.document?.getElementById?.('app-save-diagnostics');
            if (panel && !panel.hidden) app.renderSaveStatusDiagnostics();
        }
        return state;
    }

    Object.assign(MaintenanceApp.prototype, {
        async refreshPersistentStorageStatus() {
            if (this._persistentStorageRequestInProgress) return this._persistentStorageState;
            const check = this._persistenceCheck = {};
            const storage = globalThis.navigator?.storage;
            let state = 'unsupported';
            if (typeof storage?.persisted === 'function') {
                try { state = await storage.persisted() ? 'granted' : 'not-granted'; }
                catch (_) { state = 'error'; }
            }
            // A late check cannot replace a newer check or a user-initiated request.
            if (check !== this._persistenceCheck) return this._persistentStorageState;
            return applyState(this, state, 'check');
        },

        async requestPersistentStorage() {
            if (this._persistentStorageRequestInProgress) return;
            const storage = globalThis.navigator?.storage;
            if (typeof storage?.persist !== 'function') return applyState(this, 'unsupported', 'check');
            this._persistenceCheck = null;
            this._persistentStorageRequestInProgress = true;
            this._persistentStorageState = 'requesting';
            const requestedAt = stamp();
            let state;
            try {
                // Keep the browser permission request in the button's activation.
                const response = storage.persist();
                this.refreshStorageOverview();
                state = await response ? 'granted' : 'denied';
            } catch (_) { state = 'error'; }
            finally { this._persistentStorageRequestInProgress = false; }
            applyState(this, state, 'request', requestedAt);
            const panel = globalThis.document?.getElementById?.('app-save-diagnostics');
            if (panel && !panel.hidden) {
                const next = panel.querySelector?.('.app-save-persist-button') || document.getElementById('app-save-status');
                next?.focus?.({ preventScroll: true });
            }
            return state;
        },

        monitorStorageProtection() {
            this.refreshPersistentStorageStatus();
            let lastTick = Date.now();
            const recheck = () => {
                if (document.visibilityState === 'hidden') return;
                lastTick = Date.now();
                this.refreshPersistentStorageStatus();
                this.refreshBrowserCapacity();
                this.refreshBackupFiles?.();
            };
            document.addEventListener('visibilitychange', recheck);
            document.addEventListener('resume', recheck);
            window.addEventListener('focus', recheck);
            window.addEventListener('pageshow', event => { if (event.persisted) recheck(); });
            // Some PCs wake with the same tab still focused and visible.
            window.setInterval(() => {
                const now = Date.now();
                if (now - lastTick > 60000) recheck();
                lastTick = now;
            }, 20000);
        },

        recordCapacitySample(value) {
            if (!validSample(value)) return;
            const data = journal(this);
            const last = data.samples[0];
            if (last && Date.now() - Date.parse(last.at) < 3600000 && level(last) === level(value)
                && value.quota === last.quota) return;
            data.samples.unshift({ at: stamp(), usage: value.usage, quota: value.quota });
            data.samples.length = Math.min(data.samples.length, 24);
            keep(this, data);
        },

        recordBackupRevision(kind, sequence) {
            if (!Object.hasOwn(types, kind) || !validSequence(sequence) || store.recoveryFile) return;
            const key = this.backupStatusKey(backupKey);
            const point = { at: stamp(), kind, sequence };
            this._protectionPoint = { key, point };
            try { localStorage.setItem(key, JSON.stringify(point)); }
            catch (_) { /* The verified backup itself has already succeeded. */ }
        },

        getBackupRevision() {
            if (store.recoveryFile) return null;
            const key = this.backupStatusKey(backupKey);
            const memory = this._protectionPoint;
            const target = this._latestJsonTarget;
            const candidates = [read(key), memory?.key === key ? memory.point : null,
                { kind: 'latest', at: target?.coveredAt, sequence: target?.coveredSequence }];
            const point = candidates.filter(p => p && validTime(p.at) && validSequence(p.sequence) && Object.hasOwn(types, p.kind))
                .sort((a,b) => Date.parse(b.at) - Date.parse(a.at))[0];
            if (!point) return null;
            const current = store.storageLock ? store.lastKnownGood?.saveSequence
                : store.storageBaseline?.saveSequence ?? store.data?.settings?.saveSequence;
            const delta = validSequence(current) && current >= point.sequence ? current - point.sequence : null;
            return { at: new Date(point.at).toISOString(), kind: types[point.kind], sequence: point.sequence, delta };
        },

        getProtectionSummary(rows = this.getStorageOverview()) {
            const metric = name => rows.find(row => row.id === name);
            const files = this.getBackupFileStatus();
            const state = this._persistentStorageState || 'checking';
            const persistence = {
                value: labels[state], note: hints[state],
                level: ({ granted: 'ok', checking: 'idle', requesting: 'idle', 'not-granted': 'pending',
                    denied: 'warn', revoked: 'bad', error: 'bad', unsupported: 'bad' })[state]
            };
            const receipt = !store.recoveryFile && store.readProtectedReceipts?.()[0];
            const at = receipt && (receipt.checkedAt || receipt.at);
            const old = at && Date.now() - Date.parse(at) >= 30 * 86400000;
            const warnings = globalThis.window?.maintenanceRecoveryDiagnostics?.scanWarnings?.(this) || [];
            const protectedCopy = warnings.some(row => row.種類 === '手動保管') ? {
                value: '要注意', level: 'bad', note: '一括診断で異常を検出'
            } : {
                value: store.recoveryFile ? '対象外' : !receipt ? '未記録' : old ? '要更新' : '記録あり',
                level: store.recoveryFile ? 'idle' : !receipt || old ? 'warn' : 'ok',
                note: receipt ? '最終照合 ' + this.formatSaveStatusTime(at) : ''
            };
            const messages = [];
            const actions = new Set();
            let severity = 0;
            const flag = (risk, message, action) => {
                severity = Math.max(severity, risk);
                messages.push(message);
                if (action) actions.add(action);
            };
            const cannotSave = store.storageLock || this._saveStatusState === 'error' || (!store.db && !store.recoveryFile);
            if (cannotSave) flag(4, '保存先とエラーを確認してください。', 'scan');
            else if (store.recoveryFile) flag(3, '復旧用ファイルで作業中です。');
            else if (metric('db').level !== 'ok' || store.startupSaveSafe === false) flag(3, '本体の保存先と比較基準を確認してください。');
            if (warnings.length) {
                const types = [...new Set(warnings.map(row => row.種類))].join('・');
                flag(4, '一括診断で' + types + 'に異常が' + warnings.length + '件あります。該当の保存先を確認し、再診断してください。', 'scan');
            }
            if (this._saveStatusState === 'dirty') flag(2, '未保存の入力があります。');
            if (this._saveStatusState === 'saving') flag(1, '保存中です。');
            const quota = metric('quota');
            if (['bad','warn'].includes(quota.level)) flag(quota.level === 'bad' ? 4 : 3, 'ブラウザーの空きが少なくなっています。', 'capacity');
            if (quota.level === 'idle') flag(quota.value === '不明' ? 2 : 1, '容量を確認してください。', 'capacity');
            const canExport = !cannotSave && !store.recoveryFile && this._saveStatusState === 'saved'
                && store.startupSaveSafe !== false && (store.storageBaseline?.total ?? this.getSaveStatusCounts(store.data).total) > 0;
            const pair = [files.latest, files.previous];
            if (pair.some(row => row.level === 'bad') || this._pairWarning) {
                flag(4, 'バックアップの異常を確認してください。', 'scan');
            } else if (pair.some(row => row.level === 'warn')) {
                flag(3, '保存先のファイルを照合してください。', files.target?.dir ? 'verify' : 'scan');
            } else if (pair.some(row => row.state === 'checking') || files.busy) {
                flag(1, '保存先を照合中です。');
            } else if (files.latest.state === 'none' || files.latest.state === 'pending') {
                flag(3, files.latest.state === 'pending' ? '最新版に未反映の保存があります。' : '二重保存が未設定です。', canExport && 'export');
            } else if (files.previous.state === 'uncreated') {
                flag(2, '前回分は内容を変更して次に出力したときに作成されます。');
            } else if (this.getLatestJsonVerificationState().needsAction) {
                flag(2, '完全バックアップの保存日時と検証状況を確認してください。', 'scan');
            }
            if (state !== 'granted') {
                flag(state === 'revoked' ? 4 : persistence.level === 'idle' ? 1 : state === 'not-granted' ? 2 : 3,
                    state === 'revoked' ? 'ブラウザーの保護が解除されました。' : '永続化は「' + labels[state] + '」です。');
            }
            if (protectedCopy.level === 'warn') {
                flag(3, old ? '手動保管の照合から30日以上経過しています。' : '手動保管の記録がありません。', canExport && 'protect');
            }
            if (this._generationWarning) flag(3, '世代保存の設定を確認してください。', 'generation');
            const [value, tone] = [['良好','ok'],['確認中','idle'],['要確認','pending'],['要対策','warn'],['要注意','bad']][severity];
            return { value, tone, persistence, protectedCopy, actions: [...actions],
                message: messages.join(' ') || '保存先とバックアップの記録を確認しました。' };
        },

        renderStorageProtection(header, panel, rows) {
            const info = this.getProtectionSummary(rows);
            const element = (tag, cls, text) => {
                const el = document.createElement(tag);
                el.className = cls;
                if (text) el.textContent = text;
                return el;
            };
            if (header) {
                const strip = element('span', 'protection-strip is-' + info.tone);
                strip.append(element('strong', '', '総合 ' + info.value), element('span', '', '永続化 ' + info.persistence.value),
                    element('span', '', '保管 ' + info.protectedCopy.value));
                header.prepend(strip);
                const accessible = '総合判定 ' + info.value + ' / 永続化 ' + info.persistence.value
                    + ' / 手動保管 ' + info.protectedCopy.value + ' / ';
                header.setAttribute('aria-label', accessible + header.getAttribute('aria-label'));
                header.title = accessible + info.message + '\n' + header.title;
            }
            if (!panel) return;
            const group = element('div', 'protection-result is-' + info.tone);
            group.setAttribute('role', 'status');
            group.append(element('strong', '', '総合判定　' + (info.value === '要対策' ? '保護対策が必要' : info.value)),
                element('div', '', info.message));
            panel.prepend(group);
            const metric = (id, label, text, tone) => {
                const item = element('span', 'save-metric is-' + tone);
                item.dataset.metric = id;
                item.append(element('span', '', label), element('strong', '', text));
                panel.appendChild(item);
            };
            metric('persistence', '永続化', info.persistence.value, info.persistence.level);
            metric('protected', '保管', 'protected.json ・ ' + (info.protectedCopy.note || info.protectedCopy.value), info.protectedCopy.level);
            const point = this.getBackupRevision();
            const updates = point?.delta == null ? '不明' : point.delta.toLocaleString() + '回';
            panel.appendChild(element('div', 'protection-updates', '最終バックアップ以降の更新　' + updates
                + (point ? '（' + point.kind + ' ・ ' + this.formatSaveStatusTime(point.at) + '）' : '')));
            panel.appendChild(element('div', 'protection-note', info.persistence.note));
            const actions = element('div', 'protection-actions');
            const options = {
                export: ['完全バックアップを開く', '#btn-export'],
                protect: ['手動保管する', '.recovery-settings .protect-copy-action'],
                scan: ['一括診断する', '.recovery-settings .scan-copy-action'],
                verify: ['保存先を再確認', '#check-backup-files'],
                capacity: ['容量を再確認'],
                generation: ['世代保存の設定へ', '.recovery-settings select']
            };
            for (const action of info.actions) {
                const [text, selector] = options[action];
                const button = element('button', 'secondary-btn', text);
                button.type = 'button';
                button.dataset.protectionAction = action;
                button.addEventListener('click', () => {
                    if (action === 'capacity') return this.refreshBrowserCapacity();
                    const target = document.querySelector(selector);
                    if (action === 'generation') return target?.focus();
                    if (!target || target.disabled) return this.showToast?.('保存と確認が終わってから、もう一度お試しください。', 'warning');
                    if (action === 'export') this.closeSaveStatusDiagnostics();
                    target.click();
                });
                actions.appendChild(button);
            }
            if (info.actions.length) panel.appendChild(actions);
        },

        getProtectionHistory() {
            const history = journal(this);
            const request = history.events.find(row => row.action === 'request');
            const status = state => labels[state] || '未確認';
            const outcome = state => state === 'granted' ? '許可' : state === 'denied' ? '未許可' : '確認失敗';
            return {
                永続化: {
                    状態: status(this._persistentStorageState), 最終確認日時: this._persistenceCheckedAt || null,
                    最終要求日時: request ? new Date(request.at).toISOString() : null,
                    最終要求結果: request ? outcome(request.state) : null,
                    履歴: history.events.map(row => ({ 日時: new Date(row.at).toISOString(),
                        操作: row.action === 'request' ? '要求' : '確認', 状態: status(row.state) }))
                },
                ブラウザー容量の推移: history.samples.map(row => ({
                    日時: new Date(row.at).toISOString(), 使用バイト: row.usage, 上限バイト: row.quota,
                    空きバイト: Math.max(0, row.quota - row.usage)
                }))
            };
        }
    });
})();
