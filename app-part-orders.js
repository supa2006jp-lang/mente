(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const partLabel = part => part.name + (part.model ? ' [' + part.model + ']' : '');
    const amount = (quantity, unit) => quantity == null ? '要確認' : quantity + ' ' + unit;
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

    const orderNumber = order => '#' + String(order.id).replace(/^po-/, '');
    P.partOrderNumber = orderNumber;
    const partKey = part => JSON.stringify([part.name, part.model || '']);
    const ordererLabel = order => order.orderedBy ? '発注者 ' + order.orderedBy : '';

    function fillOrderers(select) {
        const names = store.getPartOrdererNames();
        select.replaceChildren(new Option(names.length ? '未指定' : '選択できる社員なし', ''));
        for (const name of names) select.add(new Option(name, name));
        select.disabled = !names.length;
        if (select.disabled) {
            const hint = element(select.closest('.po-place-fields'), 'small',
                '設定の「連絡帳 人名管理」で基幹社員を登録できます。');
            hint.id = 'po-orderer-hint';
            select.setAttribute('aria-describedby', hint.id);
        }
    }

    function gapNotice(parent, forecast, unit) {
        if (!forecast?.required) return;
        element(parent, 'strong', (forecast.incoming ? '入荷後の見込 ' : '現在庫 ') + amount(forecast.projected, unit)
            + ' ／ 目標 ' + amount(forecast.target, unit) + ' まであと ' + amount(forecast.required, unit), 'po-gap');
    }

    function orderInfo(parent, order, byReceipt) {
        const { remaining, label, overdue } = MaintenanceStore.partOrderStatus(order);
        const box = element(parent, 'div', null, 'po-summary');
        element(box, 'strong', label + (overdue ? '・納期超過' : ''), overdue ? 'po-danger' : 'po-state');
        element(box, 'span', order.date + ' 発注　' + amount(order.quantity, order.unit) + '　' + orderNumber(order));
        if (order.orderedBy) element(box, 'span', ordererLabel(order), 'po-ordered-by');
        element(box, 'span', '入荷済 ' + amount(order.received, order.unit) + ' ／ 未入荷 ' + amount(remaining, order.unit));
        if (order.detachedPart) element(box, 'small', '削除済み部品の履歴（参照のみ）', 'po-danger');
        if (byReceipt && order.received) {
            const entries = byReceipt(order);
            const details = entries.map(m => MaintenanceStore.partStockMovementDay(m) + ' ' + amount(MaintenanceStore.receiptQuantity(m), order.unit));
            const opening = order.received - entries.reduce((sum, m) => sum + MaintenanceStore.receiptQuantity(m), 0);
            if (opening > 0) details.unshift('明細なし ' + amount(opening, order.unit));
            if (details.length) element(box, 'small', '入荷内訳　' + details.join(' ／ '));
        }
        if (order.cancelledOn) {
            element(box, 'span', order.cancelledOn + ' 取消　' + amount(order.quantity - order.received, order.unit));
        } else if (remaining) {
            element(box, 'span', '入荷予定 ' + (order.dueDate || '未定'), overdue ? 'po-danger' : '');
        }
        const destination = [...new Set([order.supplier, order.contact, order.phone, order.mobile, order.email, order.fax && 'FAX ' + order.fax].filter(Boolean))].join('　');
        if (destination) element(box, 'small', '発注時　' + destination);
        return box;
    }

    P.renderSupplierOrders = function (parent, orders) {
        const section = element(parent, 'section', null, 'po-vendor-orders');
        element(section, 'h3', 'この業者の発注状況（全担当者）');
        if (!orders.length) {
            element(section, 'small', 'この業者への発注記録はありません。');
            return;
        }
        const history = [...orders].reverse().sort((a, b) => String(b.date).localeCompare(String(a.date)));
        const pending = history.filter(o => MaintenanceStore.partOrderStatus(o).remaining);
        const late = pending.filter(o => MaintenanceStore.partOrderStatus(o).overdue);
        const closed = history.filter(o => !MaintenanceStore.partOrderStatus(o).remaining);
        const tabs = element(section, 'div', null, 'po-vendor-filters');
        const result = element(section, 'div', null, 'po-vendor-results');
        result.setAttribute('aria-live', 'polite');
        const byReceipt = store.getPartReceiptIndex();
        const filters = [['発注合計', history], ['未入荷', pending], ['納期超過', late], ['入荷済み・取消', closed]];
        for (const [label, rows] of filters) {
            const tab = button(tabs, label + ' ' + rows.length + '件', () => {
                for (const b of tabs.children) b.setAttribute('aria-pressed', String(b === tab));
                result.replaceChildren();
                result.scrollTop = 0;
                let shown = 0;
                const appendPage = () => {
                    const page = rows.slice(shown, shown + 20);
                    for (const row of page) {
                        const article = element(result, 'article');
                        element(article, 'b', partLabel(row));
                        orderInfo(article, row, byReceipt);
                    }
                    shown += page.length;
                    if (shown < rows.length) {
                        const more = button(result, '続きを表示（残り' + (rows.length - shown) + '件）', () => {
                            more.remove();
                            appendPage();
                        });
                    }
                };
                appendPage();
            }, 'po-vendor-tab');
            tab.disabled = !rows.length;
        }
        tabs.children[pending.length ? 1 : 0].click();
    };

    // Both views use the outstanding quantities, grouped by the promised day.
    function arrivalSchedule(parent, orders, unit, showStatus = false) {
        const today = MaintenanceStore.toLocalDateString();
        const byDay = new Map();
        let total = 0;
        for (const order of orders) {
            const { remaining } = MaintenanceStore.partOrderStatus(order, today);
            const day = MaintenanceStore.validOrderDay(order.dueDate) ? order.dueDate : '';
            byDay.set(day, (byDay.get(day) || 0) + remaining);
            total += remaining;
        }
        const days = [...byDay.keys()].filter(Boolean).sort();
        const late = days.length && days[0] < today;
        if (byDay.has('')) days.push('');
        const schedule = element(parent, 'div', null, 'po-arrivals');
        const heading = element(schedule, 'strong', null, 'po-arrival-total');
        if (showStatus) {
            const status = late ? '納期超過' : orders.some(o => o.received) ? '一部入荷' : '発注済み';
            element(heading, 'span', status + '・', late ? 'po-danger' : 'po-state');
        }
        element(heading, 'span', '入庫予定数 ' + amount(total, unit));
        for (const day of days) {
            const overdue = day && day < today;
            const line = element(schedule, 'div', null, 'po-arrival-day' + (overdue ? ' po-danger' : ''));
            const date = element(line, 'span', '予定日 ');
            if (day) element(date, 'time', day.replaceAll('-', '/')).dateTime = day;
            else date.append('未定');
            if (overdue && !showStatus) element(date, 'span', '納期超過', 'po-arrival-late');
            if (days.length > 1) element(line, 'b', amount(byDay.get(day), unit));
        }
    }

    P.setupPartStockReceipt = function (part, stockInput) {
        if (!part) return;
        const orders = store.getOpenPartOrders(part.name, part.model).map(order => ({ ...order }));
        if (!orders.length) return;
        const departmentId = store.data.currentDepartmentId;
        const box = element(stockInput.parentElement.parentElement, 'section', null, 'po-stock-choice');
        const label = element(box, 'label', '入荷待ち ' + orders.length + '件');
        label.htmlFor = 'pm-receipt-order';
        arrivalSchedule(box, orders, part.unit || '個');
        const select = element(box, 'select');
        select.id = label.htmlFor;
        select.add(new Option('増えた未使用在庫の入庫先を選択', ''));
        for (const order of orders) {
            const { remaining } = MaintenanceStore.partOrderStatus(order);
            select.add(new Option([order.date, '残り ' + amount(remaining, order.unit), order.supplier || '仕入先未設定',
                order.dueDate && '予定 ' + order.dueDate, ordererLabel(order), orderNumber(order)].filter(Boolean).join('　'), order.id));
        }
        select.add(new Option('発注とは別の入庫（発注残を変更しない）', 'manual'));
        const hint = element(box, 'small');
        hint.setAttribute('aria-live', 'polite');
        hint.id = 'pm-receipt-hint';
        select.setAttribute('aria-describedby', hint.id);
        const delta = () => MaintenanceStore.addStockQuantities(Number(stockInput.value), -Number(stockInput.dataset.originalStock));
        const selected = () => orders.find(order => order.id === select.value);
        stockInput.syncReceipt = () => {
            const quantity = delta();
            const increasing = stockInput.value !== '' && quantity > 0;
            select.required = increasing;
            select.disabled = !increasing;
            if (!increasing) select.value = '';
            const order = selected();
            const remaining = order && MaintenanceStore.partOrderStatus(order).remaining;
            const error = !order ? '' : !Number.isSafeInteger(quantity) ? '発注分の入荷数は整数にしてください。'
                : quantity > remaining ? '増加分が未入荷数を超えています。注文ごとに分けて入庫してください。' : '';
            select.setCustomValidity(error);
            const unit = part.unit || '個';
            hint.textContent = error || (!increasing ? '未使用在庫数を増やすと、入荷した注文を選択できます。'
                : order ? (order.supplier || '仕入先未設定') + ' ' + orderNumber(order) + ' に ' + amount(quantity, unit)
                    + ' を本日の入荷として記録します。入荷後の発注残 ' + amount(remaining - quantity, unit)
                : select.value === 'manual' ? '入庫のみ記録します。同じ入荷を発注リストで再登録しないでください。'
                : '増加分 ' + amount(quantity, unit) + ' を入荷した注文に充てる場合は、該当する注文を選んでください。');
        };
        stockInput.readReceipt = () => {
            const order = selected();
            return order && delta() > 0 ? { departmentId, action: 'receive', name: order.name, model: order.model,
                orderId: order.id, expectedReceived: order.received, expectedQuantity: order.quantity,
                unit: order.unit, date: MaintenanceStore.toLocalDateString(), quantity: delta() } : null;
        };
        stockInput.addEventListener('input', stockInput.syncReceipt);
        stockInput.addEventListener('change', stockInput.syncReceipt);
        select.onchange = stockInput.syncReceipt;
        stockInput.syncReceipt();
    };

    P.setupPartMasterTransactions = function (form) {
        const bar = form.querySelector('.pm-transactions');
        if (!bar || form.wasRetired) { bar?.remove(); return; }
        const { name, model = '', stockCardId } = form.partBase;
        const departmentId = store.data.currentDepartmentId;
        const pending = store.getOpenPartOrders(name, model);
        const balance = condition => {
            const n = MaintenanceStore.partStockBalance(form.partBase, condition);
            return amount(n, form.partBase.unit || '個');
        };
        const summary = element(bar, 'div', null, 'pm-balance');
        element(summary, 'span', '未使用 ' + balance('unused') + ' ／ 中古 ' + balance('used'));
        if (pending.length) {
            const remaining = pending.reduce((sum, o) => sum + MaintenanceStore.partOrderStatus(o).remaining, 0);
            element(summary, 'span', '未入荷 ' + amount(remaining, form.partBase.unit || '個'),
                pending.some(o => MaintenanceStore.partOrderStatus(o).overdue) ? 'po-danger' : 'po-state');
        }

        const launch = (trigger, afterSave) => {
            const part = store.data.currentDepartmentId === departmentId && store.getPartMaster(name, model);
            if (!part || part.name !== name || (part.model || '') !== model || part.stockCardId !== stockCardId
                || store.isPartRetired(name, model)) {
                this.showToast('部品または部署が変わりました。対象の部品を開き直してください。', 'error');
                return;
            }
            // A successful editor save closes its modal. Put the saved card back under the dialog.
            if (afterSave) this.openPartMasterModal(name, model);
            const editor = document.getElementById('part-master-form');
            const ordering = trigger.id === 'pm-place-order';
            const saved = message => {
                if (this.currentView === 'analysis') this.renderAnalysis();
                if (this.currentView === 'dashboard') this.renderDashboard();
                if (this.currentView === 'calendar' && !ordering) this.renderCalendar();
                if (editor?.isConnected && editor.closest('[data-modal-type="part-master"]')
                    && !editor.pendingProfilePhoto && !this.hasModalUnsavedChanges()) {
                    this.openPartMasterModal(name, model);
                    document.getElementById(trigger.id)?.focus();
                }
                this.showToast(message, 'success');
            };
            if (ordering) this.openPartOrderDialog(part, 'place', null, departmentId, '', { saved });
            else this.openPartStockEntry(part, { departmentId, saved });
        };
        const start = event => {
            const trigger = event.currentTarget;
            if (this.confirmPartEditorExit(() => launch(trigger, true), true, trigger.textContent)) return;
            launch(trigger, false);
        };
        button(bar, '発注を記録', start).id = 'pm-place-order';
        button(bar, '入出庫', start, 'pi-button pi-quiet').id = 'pm-stock-entry';
    };

    P.appendPartOrderAction = function (card, part, pending) {
        const departmentId = store.data.currentDepartmentId;
        const actions = element(card, 'div', null, 'po-card-actions');
        if (pending.length) {
            arrivalSchedule(actions, pending, part.unit || '個', true);
            gapNotice(actions, store.partOrderForecast(part, pending), part.unit || '個');
        }
        const buttons = pending.length ? element(actions, 'div', null, 'po-arrival-actions') : actions;
        if (pending.length) button(buttons, '入荷処理', () => this.openLowStockParts(part));
        else button(buttons, '発注を記録', () => this.openPartOrderDialog(part, 'place', null, departmentId));
        const stock = button(buttons, '入出庫', () => this.openPartStockEntry(part, { departmentId }), 'pi-button pi-quiet');
        stock.dataset.stockAction = 'manual';
        stock.setAttribute('aria-label', partLabel(part) + 'の入出庫を記録');
    };

    function correctionFields(form, part, order, entries, quantity, unit, receiptId) {
        const select = element(element(form, 'label', '訂正する入荷'), 'select');
        select.name = 'receiptId';
        select.required = true;
        for (const [index, entry] of entries.entries()) {
            const day = MaintenanceStore.partStockMovementDay(entry);
            const time = entry.occurredAt ? new Date(entry.occurredAt).toLocaleTimeString('ja-JP') : '';
            select.add(new Option((index + 1) + '. ' + day + ' ' + time + '　'
                + amount(MaintenanceStore.receiptQuantity(entry), unit), entry.id));
        }
        const date = element(element(form, 'label', '訂正後の入荷日'), 'input');
        date.name = 'receiptDay'; date.type = 'date'; date.required = true;
        date.min = order.date; date.max = MaintenanceStore.toLocalDateString();
        form.insertBefore(select.parentElement, quantity.parentElement);
        const hint = element(form, 'p', '', 'po-correction-preview');
        hint.setAttribute('aria-live', 'polite');
        const stock = MaintenanceStore.inventoryNumber(part.stock ?? 0, true);
        const original = () => entries[select.selectedIndex];
        const current = () => MaintenanceStore.receiptQuantity(original());
        const preview = () => {
            const value = quantity.valueAsNumber;
            const delta = value - current(), received = order.received + delta;
            const after = MaintenanceStore.addStockQuantities(stock, delta);
            const beforeDay = MaintenanceStore.partStockMovementDay(original());
            date.disabled = value === 0;
            const error = !date.disabled && (!date.value || date.value < date.min || date.value > date.max)
                ? '発注日から本日までの入荷日を指定してください。'
                : delta === 0 && beforeDay === date.value ? '入荷数または入荷日を変更してください。'
                : delta < 0 && after < 0 ? '訂正後に在庫が不足します。出庫履歴を確認してください。' : '';
            quantity.setCustomValidity(error);
            hint.textContent = error || (!Number.isSafeInteger(value) || value < 0 || value > Number(quantity.max)
                ? '0～' + quantity.max + ' の整数を指定してください。'
                : (value ? (beforeDay === date.value ? '入荷訂正' : '入荷日 ' + beforeDay + ' → ' + date.value)
                    : 'この入荷を取り消します') + '　現在庫 ' + stock + ' → ' + amount(after, unit)
                    + ' ／ ' + (order.cancelledOn ? '残数は取消済み' : '発注残 ' + amount(order.quantity - received, unit)));
        };
        select.onchange = () => {
            date.value = MaintenanceStore.partStockMovementDay(original());
            quantity.value = current();
            quantity.max = current() + order.quantity - order.received;
            preview();
        };
        date.oninput = date.onchange = quantity.oninput = preview;
        if (receiptId) select.value = receiptId;
        else select.selectedIndex = entries.length - 1;
        select.onchange();
        button(form, 'この入荷を取り消す（0にする）', () => { quantity.value = 0; preview(); quantity.focus(); });
        element(form, 'small', '「訂正を保存」で確定します。入荷日の集計を訂正し、現在庫には差額だけを反映します。');
        return () => {
            preview();
            return { receiptId: original().id, expectedReceipt: current(), expectedStock: stock,
                receiptDay: date.value, expectedReceiptDay: MaintenanceStore.partStockMovementDay(original()),
                expectedCorrection: original().lastCorrectionId || '', expectedCancelled: order.cancelledOn || '' };
        };
    }

    P.openPartOrderDialog = function (part, action, order, departmentId, filter = '', context = {}) {
        if (document.getElementById('part-order-dialog')) return;
        if (departmentId !== store.data.currentDepartmentId) return this.showToast('部署を確認してください。', 'error');
        const placing = action === 'place', cancel = action === 'cancel';
        const reschedule = action === 'reschedule', correcting = action === 'correct';
        if (order?.detachedPart) return this.showToast('削除済み部品の履歴は変更できません。', 'error');
        const entries = correcting ? store.getPartReceiptIndex()(order).filter(m => m.id).map(m => ({ ...m })) : [];
        if (correcting && (!entries.length || (context.receiptId && !entries.some(m => m.id === context.receiptId)))) {
            if (context.notify) return context.notify('対象の入荷明細が変更されています。履歴を開き直してください。', true);
            return this.showToast('訂正できる入荷明細がありません。', 'error');
        }
        const title = correcting ? '入荷の訂正・取り消し' : reschedule ? '入荷予定日を変更' : placing ? '発注を記録' : cancel ? '未入荷分を取り消す' : '入荷を記録';
        const row = this.getPartOrderGroups([part], [])[0].rows[0];
        if (placing && row.mismatch) {
            if (context.notify) return context.notify(partLabel(part) + 'の仕入先と業者一覧が一致しません。部品カードで連絡先を選び直してください。', true);
            this.openPartMasterModal(part.name, part.model || '');
            this.showToast('仕入先と業者一覧が一致しません。連絡先を選び直して保存してください。', 'error');
            document.getElementById('pm-supplier-contact')?.focus();
            return;
        }
        const pending = store.getOpenPartOrders(part.name, part.model);
        const vendor = (store.activeData.partSuppliers || []).find(c => c.id != null && c.id !== ''
            && String(c.id) === String(part.supplierContactId));
        const unit = part.unit || '個', today = MaintenanceStore.toLocalDateString();
        const successor = placing && store.partOrderSuccessor(part);
        const forecast = placing && (store.isPartLowStock(part) || part.targetStock) ? MaintenanceStore.partReorderGap(part, pending) : null;
        const base = { departmentId, action, name: part.name, model: part.model || '', unit,
            expectedContact: MaintenanceStore.orderContact(vendor),
            supplier: vendor?.name || part.supplier || '', contactId: String(part.supplierContactId ?? ''),
            expectedBasis: placing ? MaintenanceStore.partOrderBasis(part, pending) : undefined,
            knownOrders: pending.map(o => o.id), orderId: order?.id, expectedReceived: order?.received, expectedQuantity: order?.quantity, expectedDueDate: order?.dueDate || '' };
        const dialog = element(document.body, 'dialog', null, 'part-catalog-dialog');
        dialog.id = 'part-order-dialog';
        dialog.setAttribute('aria-labelledby', 'po-title');
        element(dialog, 'h2', title).id = 'po-title';
        element(dialog, 'h3', partLabel(part));
        if (placing) {
            element(dialog, 'p', [base.supplier || '仕入先未設定', row.contact, row.phone, row.mobile, row.email, row.fax && 'FAX ' + row.fax].filter(Boolean).join('　'));
            gapNotice(dialog, forecast, unit);
            if (row.warning) element(dialog, 'strong', row.warning + '。部品カードで発注先を確認してください。', 'po-danger');
            element(dialog, 'small', '登録しても業者には送信されません。未使用在庫は入荷時に増えます。');
        } else {
            orderInfo(dialog, order);
            if (!reschedule && !correcting) element(dialog, 'p', cancel ? '入荷済みの在庫と履歴はそのまま残ります。' :
                '現在庫 ' + amount(row.stock, unit) + '。今回受け取った数量だけを未使用在庫に入庫します。');
        }
        const form = element(dialog, 'form');
        const field = (name, type, label, value, parent = form) => {
            const input = element(element(parent, 'label', label), 'input');
            input.type = type; input.name = name; input.value = value;
            input.required = true;
            return input;
        };
        const remaining = order && MaintenanceStore.partOrderStatus(order).remaining;
        let quantity, date, due, orderedBy, confirmDuplicate, confirmOldModel, readCorrection;
        const successorKey = successor && MaintenanceStore.partIdentityKey(successor.name, successor.model);
        if (successor) {
            const warning = element(form, 'div', null, 'part-review-notice po-old-model');
            element(warning, 'strong', '旧型番です。切替先は ' + partLabel(successor) + ' です。');
            button(warning, '新型番で発注', () => {
                if (saving || !dialog.open) return;
                const latest = store.data.currentDepartmentId === departmentId && store.partOrderSuccessor(store.getPartMaster(part.name, part.model));
                if (!latest || MaintenanceStore.partIdentityKey(latest.name, latest.model) !== successorKey) {
                    message.textContent = '切替先が変わりました。部品一覧を確認してください。';
                    return;
                }
                dialog.close(); dialog.remove();
                this.openPartOrderDialog(latest, 'place', null, departmentId, filter, context);
            });
            confirmOldModel = element(element(warning, 'label', '切替先を確認し、旧型番で発注する'), 'input');
            confirmOldModel.name = 'confirmOldModel';
            confirmOldModel.type = 'checkbox'; confirmOldModel.required = true;
        }
        if (correcting) {
            quantity = field('quantity', 'number', '訂正後の入荷数（' + unit + '）', '');
            quantity.min = '0'; quantity.step = '1'; quantity.inputMode = 'numeric';
            readCorrection = correctionFields(form, part, { ...order }, entries, quantity, unit, context.receiptId);
        } else if (reschedule) {
            due = field('dueDate', 'date', '新しい入荷予定日（空欄で未定に戻す）', order.dueDate || '');
            due.required = false;
            due.min = order.date;
        } else if (!cancel) {
            const fields = placing ? element(form, 'div', null, 'po-place-fields') : form;
            quantity = field('quantity', 'number', (placing ? '発注数' : '今回の入荷数') + '（' + unit + '）', '', fields);
            quantity.min = '1'; quantity.step = '1'; quantity.inputMode = 'numeric';
            if (forecast?.required) quantity.value = forecast.required;
            if (placing) {
                orderedBy = element(element(fields, 'label', '発注者（基幹社員）'), 'select');
                orderedBy.name = 'orderedBy';
                orderedBy.autocomplete = 'off';
                fillOrderers(orderedBy);
            } else {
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
        const submit = element(actions, 'button', correcting ? '訂正を保存' : reschedule ? '予定日を保存' : cancel ? '未入荷分を取り消す' : placing ? '発注を登録' : '入庫する', 'primary-btn');
        submit.type = 'submit';
        let saving = false;
        dialog.oncancel = event => { if (saving) event.preventDefault(); };
        dialog.onclose = () => dialog.remove();
        form.onsubmit = async event => {
            event.preventDefault();
            if (saving || !dialog.open) return;
            const correction = readCorrection?.();
            if (!form.reportValidity()) return;
            const request = { ...base, ...correction, date: date?.value || today, dueDate: due?.value, quantity: quantity?.valueAsNumber,
                orderedBy: orderedBy?.value,
                confirmOldModel: confirmOldModel?.checked ? successorKey : '',
                confirmDuplicate: !!confirmDuplicate?.checked };
            saving = close.disabled = submit.disabled = true;
            message.textContent = '保存中…';
            try {
                await store.savePartOrder(request);
            } catch (error) {
                message.textContent = error.message || '保存できませんでした。';
                saving = close.disabled = submit.disabled = false;
                if (request.orderedBy && store.data.currentDepartmentId === departmentId
                    && !store.getPartOrdererNames().includes(request.orderedBy)) {
                    fillOrderers(orderedBy);
                    orderedBy.focus();
                }
                return;
            }
            dialog.close(); dialog.remove();
            if (store.data.currentDepartmentId !== departmentId) return;
            if (this.currentView === 'calendar') this.renderCalendar();
            if (context.saved) return context.saved(placing ? '発注を登録しました。' : reschedule ? '入荷予定日を更新しました。'
                : action === 'receive' ? amount(request.quantity, unit) + ' を入庫しました。' : '入荷明細を更新しました。');
            if (this.currentView === 'analysis') this.renderAnalysis();
            if (this.currentView === 'dashboard') this.renderDashboard();
            if (document.getElementById('modal-container')?.dataset.modalType === 'low-stock-parts') this.openLowStockParts(part, filter);
            this.showToast(correcting ? (request.quantity ? '入荷記録を訂正しました。' : '入荷を取り消しました。') : reschedule ? '入荷予定日を更新しました。' : placing ? '発注を登録しました。' : cancel ? '未入荷分を取り消しました。' : amount(request.quantity, unit) + ' を入庫しました。');
        };
        dialog.showModal();
        (dialog.querySelector('.po-old-model button') || quantity || due || close).focus();
    };

    const filters = {
        needed: '在庫不足・未発注', short: '入荷後も不足', ordered: '発注済み・入荷待ち', partial: '一部入荷',
        overdue: '納期超過', today: '本日入荷済み'
    };

    P.getPartOrderSummary = function (low, today) {
        const orders = store.activeData.partOrders || [];
        const pending = store.getOpenPartOrders();
        const byPart = store.getOpenPartOrderIndex(pending);
        const receipts = new Map(), gaps = new Map(), byReceipt = store.getPartReceiptIndex();
        for (const order of orders) {
            const sum = byReceipt(order).reduce((total, move) => MaintenanceStore.partStockMovementDay(move) === today
                ? total + MaintenanceStore.receiptQuantity(move) : total, 0);
            if (sum) receipts.set(order.id, sum);
        }
        const retired = store.getRetiredPartFilter();
        const short = (store.activeData.partsMaster || []).filter(part => {
            const related = byPart(part);
            if (!related.length) return false;
            const gap = store.partOrderForecast(part, related, retired);
            if (gap?.required) gaps.set(partKey(part), gap);
            return !!gap?.required;
        });
        return { receipts, byReceipt, pending, gaps, short,
            needed: low.filter(part => !byPart(part).length),
            ordered: pending.filter(order => !order.received),
            partial: pending.filter(order => order.received > 0),
            overdue: pending.filter(order => MaintenanceStore.partOrderStatus(order, today).overdue),
            today: orders.filter(order => receipts.has(order.id))
        };
    };

    P.renderPartOrderOverview = function (parent, summary) {
        parent.replaceChildren();
        for (const [key, label] of Object.entries(filters)) {
            const count = summary[key].length;
            const link = button(parent, '', () => this.openLowStockParts(null, key), 'po-filter');
            link.dataset.orderFilter = key;
            element(link, 'span', label);
            element(link, 'b', count + '件');
            link.disabled = !count;
        }
        element(parent, 'small', '未発注・入荷後も不足は部品数、ほかは注文数。納期超過は内数で、本日入荷には分納も含みます。');
    };

    P.prependCalendarDeliveries = function (content, deliveries, refresh) {
        const departmentId = store.data.currentDepartmentId;
        const section = document.createElement('section');
        section.className = 'calendar-delivery-list';
        content.prepend(section);
        element(section, 'h4', '部品の入荷予定');
        element(section, 'p', '実際に届いた分だけ「入荷処理」で登録してください。予定日には自動で入庫されません。');
        const saved = message => {
            if (section.isConnected && !section.closest('#modal-overlay.hidden')) refresh();
            this.showToast(message);
        };
        for (const { order, remaining, overdue } of deliveries) {
            const card = element(section, 'article', null, 'calendar-delivery-item' + (overdue ? ' is-overdue' : ''));
            const heading = element(card, 'div', null, 'calendar-delivery-title');
            element(heading, 'strong', partLabel(order));
            element(heading, 'strong', '未入荷 ' + amount(remaining, order.unit || '個'));
            if (overdue) element(card, 'strong', '納期超過', 'po-danger');
            element(card, 'div', (order.supplier || '仕入先未設定') + '　' + orderNumber(order));
            if (order.orderedBy) element(card, 'div', ordererLabel(order), 'po-ordered-by');
            element(card, 'div', '発注 ' + amount(order.quantity, order.unit) + ' ／ 入荷済 ' + amount(order.received, order.unit));
            const part = store.getPartMaster(order.name, order.model);
            if (!part || part.name !== order.name || (part.model || '') !== (order.model || '')
                || (part.unit || '個') !== order.unit || store.isPartRetired(part.name, part.model)) {
                element(card, 'small', '部品情報を発注リストで確認してください（参照のみ）。');
                continue;
            }
            // Pass the displayed values so a later edit cannot silently change the order being received.
            const snapshot = { ...order };
            const open = action => this.openPartOrderDialog(part, action, snapshot, departmentId, '', { saved });
            const actions = element(card, 'div', null, 'po-row-actions');
            button(actions, '入荷処理', () => open('receive'), 'primary-btn');
            button(actions, '予定日変更', () => open('reschedule'));
        }
    };

    P.openLowStockParts = function (focusPart, filter = '') {
        const departmentId = store.data.currentDepartmentId;
        const low = store.getLowStockParts();
        const summary = this.getPartOrderSummary(low, MaintenanceStore.toLocalDateString());
        const orders = filter === 'short' ? summary.pending.filter(o => summary.gaps.has(partKey(o)))
            : filter === 'needed' ? [] : filter ? summary[filter] : summary.pending;
        const waiting = orders.filter(o => !o.detachedPart).map(order => store.getPartMaster(order.name, order.model)).filter(Boolean);
        const shortage = new Set(low);
        const selected = !filter ? low : filter === 'needed' ? summary.needed : [];
        const parts = [...new Set([...selected, ...waiting])];
        const groups = this.getPartOrderGroups(parts, orders.filter(o => !o.detachedPart));
        const closed = filter ? [] : (store.activeData.partOrders || []).filter(o => !MaintenanceStore.partOrderStatus(o).remaining).reverse();
        const shown = new Set(groups.flatMap(group => group.rows.flatMap(row => row.orders)));
        const missing = orders.filter(order => !shown.has(order));
        const addCorrection = (parent, order, part) => {
            if (order.detachedPart || !order.received || !part || part.name !== order.name || (part.model || '') !== order.model
                || (part.unit || '個') !== order.unit || store.isPartRetired(part.name, part.model)
                || !summary.byReceipt(order).some(m => m.id)) return;
            button(parent, '入荷訂正・取消', () => this.openPartOrderDialog(part, 'correct', order, departmentId, filter));
        };
        this.openModal('low-stock-parts', '発注リスト', () => {
            const content = document.getElementById('modal-content');
            const totals = element(content, 'div', null, 'po-totals');
            if (filter) {
                element(totals, 'strong', filters[filter] + ' ' + summary[filter].length + '件');
                button(totals, '発注リスト全体へ', () => this.openLowStockParts());
            } else {
                element(totals, 'strong', '在庫不足 ' + low.length + '件');
                element(totals, 'strong', '入荷待ち ' + orders.length + '件', 'po-state');
                if (summary.short.length) button(totals, '入荷後も不足 ' + summary.short.length + '件', () => this.openLowStockParts(null, 'short'), 'po-gap');
                if (summary.overdue.length) element(totals, 'strong', '納期超過 ' + summary.overdue.length + '件', 'po-danger');
            }
            if (!parts.length && !missing.length) element(content, 'p', filter ? '該当する部品はありません。' : '現在、在庫不足の部品はありません。');
            if (missing.length) {
                const warning = element(content, 'section', null, 'part-review-notice');
                element(warning, 'strong', '現在の部品カードに紐付かない注文（参照のみ）');
                for (const order of missing) {
                    element(warning, 'h4', partLabel(order));
                    orderInfo(warning, order, summary.byReceipt);
                }
            }
            if (shown.size > new Set(orders.map(order => JSON.stringify([order.name, order.model]))).size) {
                element(content, 'p', '発注判定には未使用在庫だけを使います。Excelの現在庫・下限数・追加必要数は、部品ごとに先頭の注文行にだけ出力します。', 'po-export-note');
            }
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
                for (const label of ['部品名・型番', '現在庫', '下限数', '棚番', '担当者', '連絡先', '発注・入荷状況']) {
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
                    element(tr, 'td', amount(row.stock, row.unit), shortage.has(part) || row.stock == null || row.stock < 0 ? 'po-danger' : '');
                    element(tr, 'td', amount(row.minStock, row.unit));
                    element(tr, 'td', row.shelf || '—');
                    const contact = element(tr, 'td', row.contact || '—');
                    const details = element(tr, 'td', row.phone || row.email || (row.fax ? '' : '—'));
                    if (row.fax) element(details, 'div', 'FAX ' + row.fax);
                    if (row.mobile) element(details, 'div', row.mobile);
                    if (row.phone && row.email) element(details, 'div', row.email);
                    if (row.warning) element(contact, 'strong', row.warning, 'po-danger');
                    const state = element(tr, 'td');
                    if (!row.orders.length) element(state, 'strong', '未発注');
                    const forecast = summary.gaps.get(partKey(part)) || (!row.orders.length && MaintenanceStore.partReorderGap(part, []));
                    if (forecast?.required) gapNotice(state, forecast, row.unit);
                    else if (row.customTarget) element(state, 'small', '補充目標 ' + amount(row.targetStock, row.unit));
                    for (const order of row.orders) {
                        const box = orderInfo(state, order, summary.byReceipt);
                        if (filter === 'today') element(box, 'b', '本日入荷 ' + amount(summary.receipts.get(order.id), order.unit), 'po-state');
                        const buttons = element(box, 'div', null, 'po-row-actions');
                        addCorrection(buttons, order, part);
                        if (!MaintenanceStore.partOrderStatus(order).remaining) continue;
                        button(buttons, '入荷処理', () => this.openPartOrderDialog(part, 'receive', order, departmentId, filter), 'primary-btn');
                        button(buttons, '予定日変更', () => this.openPartOrderDialog(part, 'reschedule', order, departmentId, filter));
                        button(buttons, '残数取消', () => this.openPartOrderDialog(part, 'cancel', order, departmentId, filter));
                    }
                    if (filter !== 'today') button(state, row.orders.length ? '追加発注' : '発注を記録',
                        () => this.openPartOrderDialog(part, 'place', null, departmentId, filter));
                }
            }
            if (closed.length) {
                const history = element(content, 'details', null, 'po-history');
                element(history, 'summary', '入荷済み・取消履歴（' + closed.length + '件）');
                history.ontoggle = () => {
                    if (!history.open || history.childElementCount > 1) return;
                    for (const entry of closed) {
                        element(history, 'h4', partLabel(entry));
                        const box = orderInfo(history, entry, summary.byReceipt);
                        addCorrection(box, entry, store.getPartMaster(entry.name, entry.model));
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
            try { await this.exportPartOrderWorkbook(groups, summary); }
            catch (error) { this.showToast('発注リストの出力に失敗しました。' + error.message, 'error'); }
            finally { download.disabled = false; }
        };
    };
})();
