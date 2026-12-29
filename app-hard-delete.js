(function () {
    if (typeof MaintenanceApp === 'undefined') return;

    class MaintenanceAppHardDeleteMethods extends MaintenanceApp {
    // --- Hard Delete Actions (Permanent Deletion) ---
    async saveHardDelete(mutate, afterSave) {
        if (this._hardDeleteInProgress) return false;
        this._hardDeleteInProgress = true;
        try {
            await store.runAtomicSaveBatch(mutate);
        } catch (error) {
            console.error('完全削除を保存できませんでした。', error);
            const message = `削除を保存できませんでした。元の状態に戻しました。${error?.message || '保存先を確認してください。'}`;
            if (this.showToast) this.showToast(message, 'error');
            else alert(message);
            return false;
        } finally {
            this._hardDeleteInProgress = false;
        }
        try { afterSave?.(); }
        catch (error) { console.warn('削除後の表示を更新できませんでした。', error); }
        return true;
    }

    tryRecordHardDeleteLog(...args) {
        try { this.recordAdminOperationLog?.(...args); }
        catch (error) { console.warn('完全削除の操作ログを記録できませんでした。', error); }
    }

    async hardDeleteWorker(name) {
        const departmentId = store.data.currentDepartmentId;
        const detail = 'この部署の作業者一覧とスキル評価から削除します。過去の履歴には担当者名を残し、工数は「旧作業者合計」に含めます。この操作は取り消せません。';
        if (this.requireDangerConfirm?.(`作業員「${name}」を完全に削除しますか？`, detail) ?? confirm(`作業員「${name}」を完全に削除しますか？\n${detail}`)) {
            return this.saveHardDelete(() => {
                if (departmentId !== store.data.currentDepartmentId || !store.isWorkerArchived(name)) throw new Error('対象の部署と作業者の状態を確認してください。');
                store.hardDeleteWorker(name);
            }, () => {
                this.tryRecordHardDeleteLog('delete', '作業員を完全削除', name, { tab: 'archive', search: name });
                this.updateDataLists();
                this.renderWorkerMaintenanceModal();
                this.renderWorkers();
                if (this.currentView === 'worktime') this.renderWorkTime();
            });
        }
    }

    async hardDeleteTask(tk, label) {
        const ratings = Object.values(store.activeData.skillEvaluations || {}).filter(row => Object.hasOwn(row,tk) && row[tk]).length;
        const history = (store.activeData.skillEvaluationHistory || []).filter(entry => String(entry.taskKey) === String(tk)).length;
        const title = `スキルマップ項目「${label}」を完全に削除しますか？`;
        const warning = `手入力評価 ${ratings}件・評価履歴 ${history}件も削除されます。この操作は取り消せません。`;
        if (this.requireDangerConfirm?.(title, warning) ?? confirm(title + '\n' + warning)) {
            return this.saveHardDelete(() => store.hardDeleteTask(tk), () => {
                this.tryRecordHardDeleteLog('delete', 'スキル項目を完全削除', label, { tab: 'archive', search: label });
                this.renderWorkerMaintenanceModal();
                this.renderWorkers();
            });
        }
    }

    async hardDeletePart(name, model) {
        if (this.requireDangerConfirm?.(`部品「${name} [${model}]」を完全に削除しますか？`, 'マスターからも削除されます。この操作は取り消せません。') ?? confirm(`部品「${name} [${model}]」を完全に削除しますか？\nマスターからも削除されます。この操作は取り消せません。`)) {
            return this.saveHardDelete(() => store.hardDeletePart(name, model), () => {
                this.updateDataLists();
                this.tryRecordHardDeleteLog('delete', '部品を完全削除', `${name} [${model || '-'}]`, { tab: 'archive', search: name });
                this.renderWorkerMaintenanceModal();
                this.renderAnalysis();
            });
        }
    }

    async hardDeleteMaintenanceTask(id, content, department = store.activeData, machineId) {
        const title = `周期設定「${content}」を完全に削除しますか？`;
        const detail = 'この設定の未完了予定を取り消します。完了報告は履歴で確認できます。';
        if (this.requireDangerConfirm?.(title, detail) ?? confirm(`${title}\n${detail}`)) {
            return this.saveHardDelete(() => {
                if (store.activeData !== department) throw new Error('元の部署で予定を開き直してください。');
                store.hardDeleteMaintenanceTask(id, machineId);
            }, () => {
                this.tryRecordHardDeleteLog('delete', '周期設定を完全削除', content, { tab: 'archive', search: content });
                if (document.getElementById('modal-container')?.dataset.modalType === 'workers-maint') this.renderWorkerMaintenanceModal();
                this.renderMachines();
                this.renderCalendar();
                if (this.currentView === 'dashboard') this.renderDashboard();
            });
        }
    }

    async hardDeleteGuide(id, title) {
        if (this.requireDangerConfirm?.(`手順書「${title}」を完全に削除しますか？`, 'この操作は取り消せません。') ?? confirm(`手順書「${title}」を完全に削除しますか？\nこの操作は取り消せません。`)) {
            return this.saveHardDelete(() => store.hardDeleteGuide(id), () => {
                this.tryRecordHardDeleteLog('delete', '手順書を完全削除', title, { tab: 'archive', search: title });
                this.renderWorkerMaintenanceModal();
                this.renderGuides();
            });
        }
    }

    openManualGuideRegistration() {
        const machines = store.getMachines(true);
        this.openModal('manual-guide-init', '手順書の新規登録 (メンテ記録なし)', () => {
            const content = document.getElementById('modal-content');
            content.innerHTML = `
                <div style="padding: 10px;">
                    <div class="form-group" style="margin-bottom: 20px;">
                        <label style="display:block; margin-bottom:8px; font-weight:800;">対象の機械を選択</label>
                        <select id="m-guide-machine" class="form-control" style="width:100%; padding:12px; border-radius:10px; border:1px solid var(--border); font-size: 1.05rem; background:#f8fafc;">
                            <option value="">-- 指定なし (全般・共通手順) --</option>
                            ${machines.map(m => `<option value="${m.id}">${this.escapeHtml(m.name)} [${this.escapeHtml(m.model || '-')}]</option>`).join('')}
                        </select>
                    </div>
                    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:16px; margin-bottom: 20px;">
                        <div class="form-group">
                            <label style="display:block; margin-bottom:8px; font-weight:800;">手順の分類 (カテゴリ)</label>
                            <select id="m-guide-category" class="form-control" style="width:100%; padding:10px; border-radius:8px; border:1px solid var(--border); font-size: 1rem;">
                                <option value="作業手順">作業手順</option>
                                <option value="安全">安全</option>
                                <option value="5S">5S</option>
                                <option value="品質">品質</option>
                                <option value="工具・設備">工具・設備</option>
                                <option value="事務・その他">事務・その他</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label style="display:block; margin-bottom:8px; font-weight:800;">オプション</label>
                            <label style="display:flex; align-items:center; gap:8px; cursor:pointer; padding:10px; background:#f1f5f9; border-radius:8px; border:1px solid var(--border); font-size:0.85rem;">
                                <input type="checkbox" id="m-guide-hide-skill" style="width:18px; height:18px;">
                                <span>スキルマップに表示しない</span>
                            </label>
                        </div>
                    </div>
                    <div class="form-group" style="margin-bottom: 24px;">
                        <label style="display:block; margin-bottom:8px; font-weight:800;">作業内容・タイトル</label>
                        <input type="text" id="m-guide-title" class="form-control" placeholder="例: 搬送ベルトの交換手順" style="width:100%; padding:10px; border-radius:8px; border:1px solid var(--border); font-size: 1rem;">
                        <p style="font-size:0.75rem; color:var(--text-light); margin-top:8px;"><i class="fa-solid fa-circle-info"></i> ここで入力した内容が手順書のタイトルになります。</p>
                    </div>
                    <div style="text-align:right; margin-top: 30px;">
                        <button class="primary-btn" style="width:100%; padding:15px; font-size: 1.1rem; border-radius: 12px; display: flex; align-items: center; justify-content: center; gap: 10px;" onclick="app.submitManualGuideInit()">
                            次へ進んで手順を作成する <i class="fa-solid fa-chevron-right"></i>
                        </button>
                    </div>
                </div>
            `;
            
            const saveBtn = document.getElementById('modal-save-btn');
            if (saveBtn) saveBtn.style.display = 'none';
        });
    }

    submitManualGuideInit() {
        const machineId = document.getElementById('m-guide-machine').value;
        const title = document.getElementById('m-guide-title').value.trim();
        const guideCategory = document.getElementById('m-guide-category').value;
        const hideFromSkillMap = document.getElementById('m-guide-hide-skill').checked;
        
        if (!title) return alert('作業内容を入力してください。');

        const finalMachineId = machineId || 'COMMON';
        const newId = store.generateId();
        const date = this.getLocalDateString();
        const newHistory = {
            id: newId,
            machineId: finalMachineId,
            date: date,
            type: 'repair',
            errorContent: title,
            notes: '(手順書登録のために作成された記録)',
            workers: [],
            replacedParts: [],
            isManualGuide: true,
            guideCategory: guideCategory,
            hideFromSkillMap: hideFromSkillMap
        };

        const department = store.activeData;
        return this.commitFormEdit(document.getElementById('modal-container'), () => {
            if (store.activeData !== department) throw new Error('元の部署で手順書を開き直してください。');
            (department.manualGuideDrafts ??= []).push(newHistory);
        }, () => {
            this.renderGuides();
            this.openGuideModal(newId);
        });
    }

    async hardDeleteMachineCategory(name) {
        if (this.requireDangerConfirm?.(`装置区分「${name}」を完全に削除しますか？`, 'この操作は取り消せません。') ?? confirm(`装置区分「${name}」を完全に削除しますか？\nこの操作は取り消せません。`)) {
            return this.saveHardDelete(() => {
                store.activeData.archivedMachineCategories = store.activeData.archivedMachineCategories.filter(c => c !== name);
            }, () => {
                this.tryRecordHardDeleteLog('delete', '装置区分を完全削除', name, { tab: 'archive', search: name });
                this.renderWorkerMaintenanceModal();
                this.updateDataLists();
            });
        }
    }

    async hardDeleteMachine(id, name) {
        if (this.requireDangerConfirm?.(`装置「${name}」を完全に削除しますか？`, '装置に関連する周期設定も削除されます（履歴は残ります）。この操作は取り消せません。') ?? confirm(`装置「${name}」を完全に削除しますか？\n装置に関連する周期設定も削除されます（履歴は残ります）。\nこの操作は取り消せません。`)) {
            return this.saveHardDelete(() => store.hardDeleteMachine(id), () => {
                this.tryRecordHardDeleteLog('delete', '装置を完全削除', name, { tab: 'archive', search: name });
                this.updateDataLists();
                this.renderWorkerMaintenanceModal();
                this.renderMachines();
                this.renderCalendar();
            });
        }
    }

    async hardDeleteSuggestion(kind, value) {
        if (this.requireDangerConfirm?.(`サジェスト項目「${value}」をリストから完全に消去しますか？`, '今後再びサジェストの候補に現れるようになります。') ?? confirm(`サジェスト項目「${value}」をリストから完全に消去しますか？\n今後再びサジェストの候補に現れるようになります。`)) {
            return this.saveHardDelete(() => {
                if (store.activeData.archivedSuggestions?.[kind]?.includes(value)) store.toggleArchivedSuggestion(kind, value);
            }, () => {
                if (kind === 'workers') this.updateWorkerSuggestionList();
                this.tryRecordHardDeleteLog('delete', 'サジェストを完全削除', value, { tab: 'suggest', search: value });
                this.renderWorkerMaintenanceModal();
            });
        }
    }
    }

    for (const name of Object.getOwnPropertyNames(MaintenanceAppHardDeleteMethods.prototype)) {
        if (name !== 'constructor') {
            MaintenanceApp.prototype[name] = MaintenanceAppHardDeleteMethods.prototype[name];
        }
    }
})();
