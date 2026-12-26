(function () {
    if (typeof MaintenanceApp === 'undefined') return;

    class MaintenanceAppDepartmentMethods extends MaintenanceApp {
    // --- Department Management ---
    updateDepartmentUI() {
        this.refreshEditDrafts?.();
        const el = document.getElementById('current-dept-display');
        const departments = store.data.departments || [];
        const current = departments.find(d => d.id === store.data.currentDepartmentId);
        if (el && current) el.textContent = current.name;
    }

    async persistDepartmentSelection(id, name = '') {
        await store.save({ departmentChange: { id, name } });
        this.refreshDepartmentPreferences?.();
        this.updateDepartmentUI();
        await store.waitForSaveQueueIdle();
    }

    openDepartmentModal() {
        this.openModal('dept', '部署切替・登録', () => {
            const content = document.getElementById('modal-content');
            const departments = store.data.departments || [];
            const canDelete = departments.length > 1;
            
            content.innerHTML = `
                <fieldset class="dept-management-controls" style="padding:10px; margin:0; border:0; min-width:0;">
                    <p style="font-size:0.9rem; color:var(--text-light); margin-bottom:16px;">
                        切り替えたい部署を選択してください。名前変更・削除もここで行えます。データは部署ごとに独立して管理されます。
                    </p>
                    <div id="dept-list-container" style="display:flex; flex-direction:column; gap:10px; margin-bottom:24px; max-height:300px; overflow-y:auto; padding-right:4px;">
                        ${departments.map(d => `
                            <div class="dept-manage-row"
                                 data-id="${this.escapeHtml(d.id)}"
                                 style="display:grid; grid-template-columns:minmax(0, 1fr) auto auto; gap:8px; align-items:center; padding:10px; border:1px solid ${d.id === store.data.currentDepartmentId ? 'var(--primary)' : 'var(--border)'}; background:${d.id === store.data.currentDepartmentId ? 'var(--primary-light)' : 'white'}; border-radius:12px;">
                                <button class="nav-btn dept-item-btn"
                                        data-id="${this.escapeHtml(d.id)}"
                                        style="width:100%; padding:8px; border:none; background:transparent; text-align:left; cursor:pointer; color:var(--text-main); min-width:0;">
                                    <i class="fa-solid fa-building" style="margin-right:10px; color:${d.id === store.data.currentDepartmentId ? 'var(--primary)' : 'var(--text-light)'}"></i>
                                    <span style="font-weight:700;">${this.escapeHtml(d.name)}</span>
                                    ${d.id === store.data.currentDepartmentId ? '<span style="margin-left:8px; font-size:0.75rem; color:var(--primary); font-weight:900;">[選択中]</span>' : ''}
                                </button>
                                <button type="button" class="secondary-btn dept-rename-btn"
                                        data-id="${this.escapeHtml(d.id)}"
                                        style="padding:7px 10px; font-size:0.75rem; white-space:nowrap;">
                                    <i class="fa-solid fa-pen"></i> 名前
                                </button>
                                <button type="button" class="secondary-btn dept-delete-btn"
                                        data-id="${this.escapeHtml(d.id)}"
                                        ${canDelete ? '' : 'disabled'}
                                        title="${canDelete ? '部署を削除' : '最後の部署は削除できません'}"
                                        style="padding:7px 10px; font-size:0.75rem; white-space:nowrap; color:${canDelete ? 'var(--danger)' : 'var(--text-light)'}; border-color:${canDelete ? '#fecaca' : 'var(--border)'}; background:${canDelete ? '#fff7f7' : '#f8fafc'};">
                                    <i class="fa-solid fa-trash"></i> 削除
                                </button>
                            </div>
                        `).join('')}
                    </div>
                    
                    <div style="border-top:1px dashed var(--border); padding-top:20px;">
                        <label style="display:block; font-size:0.85rem; font-weight:700; margin-bottom:10px; color:var(--text-main);">
                            <i class="fa-solid fa-plus-circle" style="color:var(--primary);"></i> 新規部署を登録
                        </label>
                        <div style="display:flex; gap:10px; align-items:center;">
                            <input type="text" id="new-dept-name" placeholder="例: 製造第一課" 
                                   style="flex:1; padding:12px; border-radius:10px; border:1.5px solid var(--border); font-size:0.95rem; outline:none;"
                                   onfocus="this.style.borderColor='var(--primary)'" onblur="this.style.borderColor='var(--border)'">
                            <button id="btn-create-dept" class="primary-btn" style="width:auto; padding:12px 20px; font-size:0.9rem; white-space:nowrap;">作成・切替</button>
                        </div>
                        <p style="font-size:0.75rem; color:var(--text-light); margin-top:10px;">
                            ※部署を作成すると、その部署専用の空のデータセットが作成されます。
                        </p>
                    </div>
                    <p class="dept-switch-status" role="status" hidden></p>
                </fieldset>
            `;

            const controls = content.querySelector('.dept-management-controls');
            const status = content.querySelector('.dept-switch-status');
            const switchDepartment = async (id, name = '') => {
                if (this._modalSaveInProgress || this._departmentDeleteInProgress) return;
                this._modalSaveInProgress = true;
                controls.disabled = true;
                status.hidden = false;
                status.textContent = '部署の切替を保存中…';
                try {
                    await this.persistDepartmentSelection(id, name);
                } catch (error) {
                    this._modalSaveInProgress = false;
                    controls.disabled = false;
                    status.textContent = `部署を切り替えられませんでした。${error.message} もう一度お試しください。`;
                    this.showToast(status.textContent, 'error');
                    return;
                }
                if (name) alert(`新しく「${name}」部署を登録し、切り替えました。`);
                location.reload();
            };

            // Listeners for selection
            content.querySelectorAll('.dept-item-btn').forEach(btn => {
                btn.addEventListener('click', async () => {
                    const id = btn.dataset.id;
                    if (id === store.data.currentDepartmentId) {
                        this.closeModal();
                        return;
                    }
                    if (confirm(`部署を「${btn.querySelector('span').textContent}」に切り替えますか？`)) {
                        await switchDepartment(id);
                    }
                });
            });

            content.querySelectorAll('.dept-rename-btn').forEach(btn => {
                btn.addEventListener('click', async (event) => {
                    event.stopPropagation();
                    await this.renameDepartment(btn.dataset.id, btn);
                });
            });

            content.querySelectorAll('.dept-delete-btn').forEach(btn => {
                btn.addEventListener('click', async (event) => {
                    event.stopPropagation();
                    await this.deleteDepartment(btn.dataset.id);
                });
            });

            // Create new
            const createBtn = content.querySelector('#btn-create-dept');
            const input = content.querySelector('#new-dept-name');
            
            createBtn.onclick = async () => {
                const name = input.value.trim();
                if (!name) return alert('部署名を入力してください。');
                if (store.hasDepartmentName(name)) {
                    status.hidden = false;
                    status.textContent = '同じ名前の部署が既にあります。';
                    input.focus();
                    return;
                }
                
                await switchDepartment('dept_' + Date.now(), name);
            };
        });
    }

    async renameDepartment(id, button) {
        if (this._modalSaveInProgress || this._departmentDeleteInProgress) return;
        const departments = store.data.departments || [];
        const dept = departments.find(d => String(d.id) === String(id));
        if (!dept) return alert('部署が見つかりません。');

        const currentName = dept.name || '';
        const nextName = prompt('新しい部署名を入力してください。', button?.dataset.retryName || currentName);
        if (nextName === null) return;

        const name = nextName.trim();
        if (!name) return alert('部署名を入力してください。');
        if (name === currentName) return;
        if (store.hasDepartmentName(name, id)) {
            return alert('同じ名前の部署が既にあります。');
        }

        const controls = document.querySelector('.dept-management-controls');
        const status = controls?.querySelector('.dept-switch-status');
        this._modalSaveInProgress = true;
        if (controls) controls.disabled = true;
        if (status) { status.hidden = false; status.textContent = '部署名を保存中…'; }
        try {
            await store.save({ departmentChange: { type: 'rename', id, name, previousName: dept.name } });
        } catch (error) {
            if (button) button.dataset.retryName = name;
            const message = `部署名を保存できませんでした。${error.message}「名前」から再試行できます。`;
            if (status) status.textContent = message;
            this.showToast(message, 'error');
            return;
        } finally {
            this._modalSaveInProgress = false;
            if (controls) controls.disabled = false;
        }
        this.updateDepartmentUI();
        this.openDepartmentModal();
    }

    getNotebookPhotoAttachmentKey(photo, index) {
        return String(photo?.attachmentKey ?? index);
    }

    withNotebookPhotoAttachmentKey(photo, key, index) {
        if (!photo || key === String(index) || photo.attachmentKey === key) return photo;
        return typeof photo === 'string' ? { src: photo, attachmentKey: key } : { ...photo, attachmentKey: key };
    }

    expandShiftPhotoCompareMarkImageRefs(marks = []) {
        const list = (Array.isArray(marks) ? marks : []).filter(mark => mark && typeof mark === 'object').map(mark => {
            const copy = { ...mark };
            if (Array.isArray(copy.pages)) copy.pages = copy.pages.map(page => ({ ...page }));
            return copy;
        });
        const records = list.flatMap(mark => [mark, ...(Array.isArray(mark.pages) ? mark.pages : [])]);
        const fields = ['imageSrc', 'originalImageSrc', 'wallpaperSrc', 'fillSvgSrc'];
        const assets = new Map();
        for (const record of records) {
            for (const field of fields) {
                const id = record[`${field}AssetId`];
                if (id && /^data:image\//i.test(record[field] || '')) assets.set(String(id), record[field]);
            }
        }
        for (const record of records) {
            for (const field of fields) {
                const src = assets.get(String(record[`${field}Ref`] || ''));
                if (src && !/^data:image\//i.test(record[field] || '')) record[field] = src;
                delete record[`${field}AssetId`];
                delete record[`${field}Ref`];
            }
        }
        return list;
    }

    remapNotebookPhotoMarks(marks, oldKeys, newKeys) {
        if (!Array.isArray(marks) || !marks.length) return [];
        const indices = new Map(newKeys.map((key, index) => [key, index]));
        const nextIndex = index => indices.get(oldKeys[index]);
        // A deleted mark can hold the image bytes referenced by another photo's stamp.
        return this.expandShiftPhotoCompareMarkImageRefs(marks).flatMap(next => {
            for (const field of ['mosaicPhotoIndex', 'anchorPhotoIndex']) {
                if (!Number.isInteger(next[field]) || next[field] < 0) continue;
                const index = nextIndex(next[field]);
                if (index === undefined) return [];
                next[field] = index;
            }
            if (Array.isArray(next.photoFrames)) {
                next.photoFrames = next.photoFrames.flatMap(frame => {
                    const index = nextIndex(frame?.index);
                    return index === undefined ? [] : [{ ...frame, index }];
                });
            }
            return [next];
        });
    }

    *getDepartmentPhotoEntries(data) {
        const librarySources = new Set();
        const byId = new Map();
        for (const [index, photo] of (data.photoManagerLibrary || []).entries()) {
            if (!photo?.src) continue;
            const id = photo.id || this.buildPhotoManagerId?.(['library', index], photo.src);
            if (id) byId.set(String(id), photo);
            librarySources.add(photo.src);
            yield { source: 'library', photo, index, id };
        }
        for (const machine of data.machines || []) {
            if (machine?.photo) yield { source: 'machine', machine };
        }
        for (const part of data.partsMaster || []) {
            if (part?.photo) yield { source: 'part', part };
        }
        const imageSource = photo => {
            if (typeof photo === 'string') return photo;
            if (photo?.source === 'photoManagerVideo' || photo?.videoId) return '';
            return photo?.src || photo?.url || photo?.data || '';
        };
        for (const history of data.history || []) {
            for (const [index, rawPhoto] of (history.photos || []).entries()) {
                const refId = rawPhoto?.id || rawPhoto?.photoManagerId;
                const linkedPhoto = refId ? byId.get(String(refId)) : null;
                const src = imageSource(rawPhoto) || linkedPhoto?.src;
                if (src) yield { source: 'history', history, rawPhoto, index, src, linkedPhoto, referenceOnly: !!refId || librarySources.has(src) };
            }
            for (const [index, rawPhoto] of (history.guide?.photos || []).entries()) {
                const src = imageSource(rawPhoto);
                if (src) yield { source: 'guide', history, rawPhoto, index, src };
            }
        }
        for (const [dateStr, day] of Object.entries(data.shiftNotebooks || {})) {
            for (const key of ['sharedRows', 'early', 'late', 'night']) {
                const section = day?.[key];
                const rows = Array.isArray(section) ? section : Array.isArray(section?.rows) ? section.rows : [];
                for (const [rowIndex, row] of rows.entries()) {
                    for (const [photoIndex, rawPhoto] of (row?.photos || []).entries()) {
                        if (rawPhoto?.source === 'photoManagerVideo' || rawPhoto?.videoId) continue;
                        const refId = rawPhoto?.photoManagerId || (rawPhoto?.source === 'photoManager' && rawPhoto.id);
                        const linkedPhoto = refId ? byId.get(String(refId)) : null;
                        const src = imageSource(rawPhoto) || linkedPhoto?.src;
                        if (!src) continue;
                        const shared = key === 'sharedRows';
                        yield { source: 'shift', row, rawPhoto, photoIndex, rowIndex, dateStr, shared, shift: shared ? 'early' : key,
                            src, linkedPhoto, referenceOnly: rawPhoto?.source === 'photoManager' || !!refId || librarySources.has(src) };
                    }
                }
            }
        }
    }

    async deleteDepartment(id) {
        if (this._departmentDeleteInProgress) return;
        const departments = store.data.departments || [];
        const deptIndex = departments.findIndex(d => String(d.id) === String(id));
        if (deptIndex < 0) return alert('部署が見つかりません。');
        if (departments.length <= 1) return alert('最後の部署は削除できません。');

        const dept = departments[deptIndex];
        const deptData = store.data.deptData?.[id] || {};
        let photos = 0;
        for (const entry of this.getDepartmentPhotoEntries(deptData)) {
            if (!entry.referenceOnly) photos++;
        }
        const summary = [
            `機械: ${(deptData.machines || []).length}件`,
            `メンテ履歴: ${(deptData.history || []).length}件`,
            `定期タスク: ${(deptData.tasks || []).length}件`,
            `部品: ${(deptData.partsMaster || []).length}件`,
            `写真: ${photos}件（写真管理の表示対象）`
        ].join(' / ');

        const firstConfirm = confirm(`部署「${dept.name}」を削除しますか？\n\nこの部署のデータも削除されます。\n${summary}`);
        if (!firstConfirm) return;
        const secondConfirm = confirm(`本当に削除しますか？\n削除前に必要なら「部署出力」でバックアップしてください。\n\n削除する部署: ${dept.name}`);
        if (!secondConfirm) return;

        const deletedCurrent = String(store.data.currentDepartmentId) === String(id);
        this._departmentDeleteInProgress = true;
        try {
            await store.runAtomicSaveBatch(() => {
                const currentDepartments = store.data.departments || [];
                const currentIndex = currentDepartments.findIndex(item => String(item.id) === String(id));
                if (currentIndex < 0 || currentDepartments.length <= 1) {
                    throw new Error('削除する部署が見つからないか、最後の部署です。');
                }
                currentDepartments.splice(currentIndex, 1);
                if (store.data.deptData) delete store.data.deptData[id];
                if (deletedCurrent) {
                    store.data.currentDepartmentId = currentDepartments[0]?.id || 'dept_default';
                }
            });
        } catch (error) {
            console.error('部署を削除できませんでした。', error);
            alert(`部署を削除できませんでした。${error?.message || '保存先を確認してください。'}`);
            return;
        } finally {
            this._departmentDeleteInProgress = false;
        }
        if (deletedCurrent) {
            alert(`部署「${dept.name}」を削除しました。別の部署へ切り替えます。`);
            location.reload();
            return;
        }

        alert(`部署「${dept.name}」を削除しました。`);
        this.openDepartmentModal();
    }
    }

    for (const name of Object.getOwnPropertyNames(MaintenanceAppDepartmentMethods.prototype)) {
        if (name !== 'constructor') {
            MaintenanceApp.prototype[name] = MaintenanceAppDepartmentMethods.prototype[name];
        }
    }
})();
