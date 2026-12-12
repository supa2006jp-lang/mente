(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const partLabel = part => part.name + (part.model ? ' [' + part.model + ']' : '');
    const amount = (quantity, unit) => quantity + ' ' + unit;
    function element(parent, tag, text, className) {
        const el = document.createElement(tag);
        if (text != null) el.textContent = text;
        if (className) el.className = className;
        parent.append(el);
        return el;
    }
    function button(parent, text, action, className = 'secondary-btn') {
        const el = element(parent, 'button', text, className);
        el.type = 'button';
        el.onclick = action;
        return el;
    }

    function orderInfo(parent, order) {
        const { remaining, label, overdue } = MaintenanceStore.partOrderStatus(order);
        const box = element(parent, 'div', null, 'po-summary');
        element(box, 'strong', label + (overdue ? '・納期超過' : ''), overdue ? 'po-danger' : 'po-state');
        element(box, 'span', order.date + ' 発注　' + amount(order.quantity, order.unit));
        element(box, 'span', '入荷済 ' + amount(order.received, order.unit) + ' ／ 未入荷 ' + amount(remaining, order.unit));
        if (order.cancelledOn) {
            element(box, 'span', order.cancelledOn + ' 取消　' + amount(order.quantity - order.received, order.unit));
        } else if (remaining) {
            element(box, 'span', '入荷予定 ' + (order.dueDate || '未定'), overdue ? 'po-danger' : '');
        }
        const destination = [order.supplier, order.contact, order.phone].filter(Boolean).join('　');
        if (destination) element(box, 'small', '発注時　' + destination);
        return box;
    }

    P.appendPartOrderAction = function (card, part, pending) {
        const departmentId = store.data.currentDepartmentId;
        const actions = element(card, 'div', null, 'po-card-actions');
        if (pending.length) {
            const remaining = pending.reduce((n, order) => n + MaintenanceStore.partOrderStatus(order).remaining, 0);
            const late = pending.some(order => MaintenanceStore.partOrderStatus(order).overdue);
            const status = late ? '納期超過' : pending.some(order => order.received) ? '一部入荷' : '発注済み';
            element(actions, 'strong', status + '・未入荷 ' + amount(remaining, part.unit || '個'), late ? 'po-danger' : 'po-state');
            button(actions, '入荷処理', () => this.openLowStockParts(part));
        } else {
            button(actions, '発注を記録', () => this.openPartOrderDialog(part, 'place', null, departmentId));
        }
    };

    P.openPartOrderDialog = function (part, action, order, departmentId) {
        if (document.getElementById('part-order-dialog')) return;
        if (departmentId !== store.data.currentDepartmentId) return this.showToast('部署を確認してください。', 'error');
        const placing = action === 'place', cancel = action === 'cancel';
        const title = placing ? '発注を記録' : cancel ? '未入荷分を取り消す' : '入荷を記録';
        const row = this.getPartOrderGroups([part])[0].rows[0];
        if (placing && row.mismatch) {
            this.showToast('仕入先と登録した連絡先の法人名が異なります。部品カードで連絡先を選び直してください。', 'error');
            return;
        }
        const pending = row.orders;
        const vendor = (store.activeData.partSuppliers || []).find(c => c.id != null && c.id !== ''
            && String(c.id) === String(part.supplierContactId));
        const unit = part.unit || '個', today = MaintenanceStore.toLocalDateString();
        const base = { departmentId, action, name: part.name, model: part.model || '', unit,
            supplier: vendor?.name || part.supplier || '', contactId: String(part.supplierContactId ?? ''),
            knownOrders: pending.map(o => o.id), orderId: order?.id, expectedReceived: order?.received, expectedQuantity: order?.quantity };
        const dialog = element(document.body, 'dialog', null, 'part-catalog-dialog');
        dialog.id = 'part-order-dialog';
        dialog.setAttribute('aria-labelledby', 'po-title');
        element(dialog, 'h2', title).id = 'po-title';
        element(dialog, 'h3', partLabel(part));
        if (placing) {
            element(dialog, 'p', [base.supplier || '仕入先未設定', row.contact, row.phone].filter(Boolean).join('　'));
            if (row.warning) element(dialog, 'strong', row.warning + '。部品カードで発注先を確認してください。', 'po-danger');
            element(dialog, 'small', '登録しても業者には送信されません。在庫は入荷時に増えます。');
        } else {
            orderInfo(dialog, order);
            element(dialog, 'p', cancel ? '入荷済みの在庫と履歴はそのまま残ります。' :
                '現在庫 ' + amount(part.stock || 0, unit) + '。今回受け取った数量だけを入庫します。');
        }
        const form = element(dialog, 'form');
        const field = (name, type, label, value) => {
            const input = element(element(form, 'label', label), 'input');
            input.type = type; input.name = name; input.value = value;
            input.required = true;
            return input;
        };
        const remaining = order && MaintenanceStore.partOrderStatus(order).remaining;
        let quantity, date, due, confirmDuplicate;
        if (!cancel) {
            quantity = field('quantity', 'number', (placing ? '発注数' : '今回の入荷数') + '（' + unit + '）', '');
            quantity.min = '1'; quantity.step = '1'; quantity.inputMode = 'numeric';
            if (!placing) {
                quantity.max = String(remaining);
                button(form, '残りすべて（' + amount(remaining, unit) + '）', () => { quantity.value = remaining; quantity.focus(); });
            }
            date = field('date', 'date', placing ? '発注日' : '入荷日', today);
            date.max = today;
            if (placing) {
                due = field('dueDate', 'date', '入荷予定日（未定なら空欄）', '');
                due.required = false;
                date.oninput = () => { due.min = date.value; };
                date.oninput();
            } else date.min = order.date;
        }
        if (placing && pending.length) {
            const warning = element(form, 'div', null, 'part-review-notice');
            element(warning, 'strong', '重複発注に注意　' + pending.length + '件の入荷待ちがあります。');
            pending.forEach(entry => orderInfo(warning, entry));
            confirmDuplicate = element(element(warning, 'label', '確認して追加発注を記録する'), 'input');
            confirmDuplicate.type = 'checkbox'; confirmDuplicate.required = true;
        }
        const message = element(form, 'p', '', 'po-danger');
        message.setAttribute('role', 'alert');
        const actions = element(form, 'div', null, 'part-supplier-actions');
        const close = button(actions, '戻る', () => dialog.close());
        const submit = element(actions, 'button', cancel ? '未入荷分を取り消す' : placing ? '発注を登録' : '入庫する', 'primary-btn');
        submit.type = 'submit';
        let saving = false;
        dialog.oncancel = event => { if (saving) event.preventDefault(); };
        dialog.onclose = () => dialog.remove();
        form.onsubmit = async event => {
            event.preventDefault();
            if (saving || !dialog.open || !form.reportValidity()) return;
            const request = { ...base, date: date?.value || today, dueDate: due?.value, quantity: quantity?.valueAsNumber,
                confirmDuplicate: !!confirmDuplicate?.checked };
            saving = close.disabled = submit.disabled = true;
            message.textContent = '保存中…';
            try {
                await store.savePartOrder(request);
            } catch (error) {
                message.textContent = error.message || '保存できませんでした。';
                saving = close.disabled = submit.disabled = false;
                return;
            }
            dialog.close(); dialog.remove();
            if (store.data.currentDepartmentId !== departmentId) return;
            if (this.currentView === 'analysis') this.renderAnalysis();
            if (this.currentView === 'dashboard') this.renderDashboard();
            if (document.getElementById('modal-container')?.dataset.modalType === 'low-stock-parts') this.openLowStockParts(part);
            this.showToast(placing ? '発注を登録しました。' : cancel ? '未入荷分を取り消しました。' : amount(request.quantity, unit) + ' を入庫しました。');
        };
        dialog.showModal();
        (quantity || close).focus();
    };

    P.openLowStockParts = function (focusPart) {
        const departmentId = store.data.currentDepartmentId;
        const low = store.getLowStockParts(), pending = store.getOpenPartOrders();
        const waiting = pending.map(order => store.getPartMaster(order.name, order.model)).filter(Boolean);
        const shortage = new Set(low);
        const parts = [...new Set([...low, ...waiting])];
        const groups = this.getPartOrderGroups(parts);
        const closed = (store.activeData.partOrders || []).filter(o => !MaintenanceStore.partOrderStatus(o).remaining).reverse();
        const overdue = pending.filter(o => MaintenanceStore.partOrderStatus(o).overdue);
        this.openModal('low-stock-parts', '発注リスト', () => {
            const content = document.getElementById('modal-content');
            const summary = element(content, 'div', null, 'po-totals');
            element(summary, 'strong', '在庫不足 ' + low.length + '件');
            element(summary, 'strong', '入荷待ち ' + pending.length + '件', 'po-state');
            if (overdue.length) element(summary, 'strong', '納期超過 ' + overdue.length + '件', 'po-danger');
            if (!parts.length) element(content, 'p', '現在、在庫不足の部品はありません。');
            let focus;
            for (const group of groups) {
                const region = element(content, 'section', null, 'part-order-group');
                element(region, 'h4', group.supplier + '（' + group.rows.length + '件）');
                const scroll = element(region, 'div', null, 'part-order-table');
                scroll.tabIndex = 0;
                scroll.setAttribute('role', 'region');
                scroll.setAttribute('aria-label', group.supplier + 'の発注リスト');
                const table = element(scroll, 'table', null, 'data-table po-table');
                const header = element(element(table, 'thead'), 'tr');
                for (const label of ['部品名・型番', '現在庫', '下限数', '棚番', '担当者', '電話番号', '発注・入荷状況']) {
                    element(header, 'th', label).scope = 'col';
                }
                const body = element(table, 'tbody');
                for (const row of group.rows) {
                    const part = parts[row.index];
                    const tr = element(body, 'tr');
                    const item = element(tr, 'td');
                    const open = button(item, partLabel(row), () => this.openPartMasterModal(row.name, row.model));
                    open.dataset.stockPart = row.index;
                    if (focusPart?.name === row.name && (focusPart.model || '') === row.model) focus = tr;
                    element(tr, 'td', amount(row.stock, row.unit), shortage.has(part) ? 'po-danger' : '');
                    element(tr, 'td', amount(row.minStock, row.unit));
                    element(tr, 'td', row.shelf || '—');
                    const contact = element(tr, 'td', row.contact || '—');
                    element(tr, 'td', row.phone || '—');
                    if (row.warning) element(contact, 'strong', row.warning, 'po-danger');
                    const state = element(tr, 'td');
                    if (!row.orders.length) element(state, 'strong', '未発注');
                    for (const order of row.orders) {
                        const box = orderInfo(state, order);
                        const buttons = element(box, 'div', null, 'po-row-actions');
                        button(buttons, '入荷処理', () => this.openPartOrderDialog(part, 'receive', order, departmentId), 'primary-btn');
                        button(buttons, '残数取消', () => this.openPartOrderDialog(part, 'cancel', order, departmentId));
                    }
                    button(state, row.orders.length ? '追加発注' : '発注を記録',
                        () => this.openPartOrderDialog(part, 'place', null, departmentId));
                }
            }
            if (closed.length) {
                const history = element(content, 'details', null, 'po-history');
                element(history, 'summary', '入荷済み・取消履歴（' + closed.length + '件）');
                history.ontoggle = () => {
                    if (!history.open || history.childElementCount > 1) return;
                    for (const entry of closed) {
                        element(history, 'h4', partLabel(entry));
                        orderInfo(history, entry);
                    }
                };
            }
            if (focus) requestAnimationFrame(() => focus.scrollIntoView({ block: 'nearest' }));
            document.querySelector('#modal-container .modal-footer .secondary-btn').textContent = '閉じる';
        });
        const download = document.getElementById('modal-save-btn');
        if (!parts.length) { download.remove(); return; }
        download.textContent = 'Excel出力';
        download.onclick = async () => {
            if (download.disabled) return;
            download.disabled = true;
            try { await this.exportPartOrderWorkbook(groups); }
            catch (error) { this.showToast('発注リストの出力に失敗しました。' + error.message, 'error'); }
            finally { download.disabled = false; }
        };
    };
})();
